<?php

namespace App\Controller;

use App\Entity\OrderShipment;
use App\Entity\TrackingEvent;
use App\Entity\Product;
use App\Entity\ProductVariant;
use App\Service\TokenService;
use App\Service\Shipping\PackingService;
use App\Service\Shipping\ShippoClient;
use App\Service\Shipping\ShippingRulesService;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;

#[Route('/api/shipping')]
class ShippingController extends AbstractController
{
    public function __construct(
        private PackingService $packingService,
        private ShippoClient $shippoClient,
        private ShippingRulesService $rulesService,
        private EntityManagerInterface $entityManager,
        private TokenService $tokenService,
        private ValidatorInterface $validator,
        private ParameterBagInterface $parameterBag,
        private LoggerInterface $logger
    ) {
    }

    #[Route('/rates', name: 'api_shipping_rates', methods: ['POST'])]
    public function rates(Request $request): JsonResponse
    {
        $payload = json_decode($request->getContent(), true) ?? [];
        $shippingGroups = $payload['shipping_groups'] ?? [];
        $cartSubtotal = (float)($payload['cart_subtotal'] ?? 0);
        $strategy = $request->query->get('strategy', 'split_5kg');

        $errors = $this->validateShippingGroups($shippingGroups);
        if (!empty($errors)) {
            return new JsonResponse(['errors' => $errors], 422);
        }

        $shippingConfig = $this->parameterBag->get('shipping');
        $addressFrom = $this->formatWarehouseAddress($shippingConfig['warehouse']);

        $responseGroups = [];

        foreach ($shippingGroups as $index => $group) {
            $addressTo = $group['address'];
            $items = $this->normalizeItems($group['items']);

            $packing = $this->packingService->buildParcels($items, $strategy);

            $shippoResponse = $this->shippoClient->createShipmentRates(
                $addressFrom,
                $this->formatAddress($addressTo),
                $packing['parcels']
            );

            if ($shippoResponse['status'] < 200 || $shippoResponse['status'] >= 300) {
                $this->logger->error('Shippo shipment error', ['response' => $shippoResponse]);
                return new JsonResponse([
                    'error' => 'Shippo shipment error',
                    'details' => $shippoResponse['data'],
                ], 422);
            }

            $normalizedRates = $this->normalizeShippoRates($shippoResponse['data']['rates'] ?? []);
            $rated = $this->rulesService->applyRules($normalizedRates, 'FR', $cartSubtotal);

            $responseGroups[] = [
                'group_index' => $index,
                'parcels_count' => count($packing['parcels']),
                'strategy' => $strategy,
                'shippo_shipment_id' => $shippoResponse['data']['object_id'] ?? null,
                'rates' => $rated,
            ];
        }

        return new JsonResponse([
            'groups' => $responseGroups,
        ]);
    }

    #[Route('/track/refresh', name: 'api_shipping_track_refresh', methods: ['POST'])]
    public function refreshTracking(Request $request): JsonResponse
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $this->tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $user = $this->tokenService->validateToken($token);
        if (!$user) {
            return new JsonResponse(['error' => 'Invalid or expired token'], 401);
        }

        $payload = json_decode($request->getContent(), true) ?? [];
        $reference = $request->query->get('reference');
        $shipmentId = $payload['order_shipment_id'] ?? null;

        $shipments = [];
        if ($shipmentId) {
            $shipment = $this->entityManager->getRepository(OrderShipment::class)
                ->findOneBy(['id' => $shipmentId, 'user' => $user]);
            if ($shipment) {
                $shipments[] = $shipment;
            }
        } elseif ($reference) {
            $shipments = $this->entityManager->getRepository(OrderShipment::class)->findBy([
                'user' => $user,
                'order' => $this->entityManager->getRepository(\App\Entity\Order::class)->findOneBy(['reference' => $reference, 'user' => $user]),
            ]);
        }

        if (empty($shipments)) {
            return new JsonResponse(['error' => 'No shipments found'], 404);
        }

        $updated = [];

        foreach ($shipments as $shipment) {
            if (!$shipment->getTrackingNumber() || !$shipment->getCarrier()) {
                continue;
            }

            $trackingResponse = $this->shippoClient->getTracking(
                $shipment->getCarrier(),
                $shipment->getTrackingNumber()
            );

            $raw = $shipment->getShippoRaw() ?? [];
            $raw['tracking'] = $trackingResponse;
            $shipment->setShippoRaw($raw);

            $events = $this->extractTrackingEvents($trackingResponse['data'] ?? []);
            if (empty($events)) {
                $events = [[
                    'status' => 'in_transit',
                    'details' => 'Tracking pending',
                    'location' => null,
                    'occurred_at' => new \DateTime(),
                    'raw' => ['mock' => true],
                ]];
            }

            foreach ($events as $event) {
                $trackingEvent = new TrackingEvent();
                $trackingEvent->setOrderShipment($shipment);
                $trackingEvent->setStatus($event['status']);
                $trackingEvent->setStatusDetails($event['details']);
                $trackingEvent->setLocation($event['location']);
                $trackingEvent->setOccurredAt($event['occurred_at']);
                $trackingEvent->setRaw($event['raw']);
                $this->entityManager->persist($trackingEvent);
            }

            $this->syncShipmentStatusFromTracking($shipment, $trackingResponse['data'] ?? []);
            $updated[] = $shipment->getId();
        }

        $this->entityManager->flush();

        return new JsonResponse([
            'updated_shipments' => $updated,
        ]);
    }

    private function validateShippingGroups(array $groups): array
    {
        $errors = [];

        $groupConstraint = new Assert\Collection(
            fields: [
                'address' => new Assert\Collection(
                    fields: [
                        'name' => [new Assert\NotBlank()],
                        'street1' => [new Assert\NotBlank()],
                        'city' => [new Assert\NotBlank()],
                        'zip' => [new Assert\NotBlank()],
                        'country' => [new Assert\EqualTo('FR')],
                        'phone' => [new Assert\NotBlank()],
                        'email' => [new Assert\Optional([new Assert\Email()])],
                    ],
                    allowExtraFields: true
                ),
                'items' => new Assert\Count(min: 1),
            ],
            allowExtraFields: true
        );

        foreach ($groups as $index => $group) {
            $violations = $this->validator->validate($group, $groupConstraint);
            foreach ($violations as $violation) {
                $errors[] = sprintf('group[%d].%s: %s', $index, $violation->getPropertyPath(), $violation->getMessage());
            }

            foreach ($group['items'] ?? [] as $itemIndex => $item) {
                $quantity = (int)($item['quantity'] ?? 0);
                $productName = (string)($item['product_name'] ?? '');
                $productId = $item['product_id'] ?? null;
                if ($quantity <= 0) {
                    $errors[] = sprintf('group[%d].items[%d].quantity: must be > 0', $index, $itemIndex);
                }
                if (!$productName && !$productId) {
                    $errors[] = sprintf('group[%d].items[%d]: product_name or product_id required', $index, $itemIndex);
                }
            }
        }

        return $errors;
    }

    private function normalizeItems(array $items): array
    {
        $normalized = [];
        foreach ($items as $item) {
            $productName = (string)($item['product_name'] ?? '');
            $quantity = (int)($item['quantity'] ?? 0);
            $variantId = $item['variant_id'] ?? null;
            $variantLabel = $item['variant_label'] ?? null;

            if ($variantId && !$variantLabel) {
                $variant = $this->entityManager->getRepository(ProductVariant::class)->find($variantId);
                if ($variant) {
                    $variantLabel = $this->formatVariantLabel($variant);
                }
            }

            if (isset($item['product_id']) && !$productName) {
                $product = $this->entityManager->getRepository(Product::class)->find($item['product_id']);
                if ($product) {
                    $productName = $product->getName();
                }
            }

            if ($productName === '') {
                $productName = 'item';
            }

            $normalized[] = [
                'product_name' => $productName,
                'quantity' => max($quantity, 0),
                'variant_id' => $variantId,
                'variant_label' => $variantLabel,
            ];
        }

        return $normalized;
    }

    private function formatVariantLabel(ProductVariant $variant): string
    {
        $label = $variant->getType() === ProductVariant::TYPE_SIZE ? 'Taille' : 'Goût';
        return sprintf('%s: %s', $label, $variant->getValue());
    }

    private function normalizeShippoRates(array $rates): array
    {
        $normalized = [];
        foreach ($rates as $rate) {
            $serviceLevel = $rate['servicelevel'] ?? [];
            $normalized[] = [
                'rate_id' => $rate['object_id'] ?? null,
                'carrier' => $rate['provider'] ?? ($rate['carrier'] ?? ''),
                'service' => $serviceLevel['token'] ?? ($serviceLevel['name'] ?? ($rate['service'] ?? '')),
                'amount' => (float)($rate['amount'] ?? 0),
                'currency' => $rate['currency'] ?? 'EUR',
                'est_days' => $rate['estimated_days'] ?? null,
            ];
        }

        return $normalized;
    }

    private function formatWarehouseAddress(array $warehouse): array
    {
        return [
            'name' => $warehouse['name'],
            'street1' => $warehouse['street1'],
            'city' => $warehouse['city'],
            'zip' => $warehouse['zip'],
            'country' => $warehouse['country'],
            'phone' => $warehouse['phone'],
            'email' => $warehouse['email'],
        ];
    }

    private function formatAddress(array $address): array
    {
        return [
            'name' => $address['name'],
            'street1' => $address['street1'],
            'city' => $address['city'],
            'zip' => $address['zip'],
            'country' => $address['country'],
            'phone' => $address['phone'],
            'email' => $address['email'] ?? null,
        ];
    }

    private function extractTrackingEvents(array $trackingData): array
    {
        $events = [];
        $history = $trackingData['tracking_history'] ?? [];

        foreach ($history as $entry) {
            $events[] = [
                'status' => $entry['status'] ?? 'unknown',
                'details' => $entry['status_details'] ?? null,
                'location' => $entry['location'] ?? null,
                'occurred_at' => isset($entry['status_date']) ? new \DateTime($entry['status_date']) : new \DateTime(),
                'raw' => $entry,
            ];
        }

        return $events;
    }

    private function syncShipmentStatusFromTracking(OrderShipment $shipment, array $trackingData): void
    {
        $status = strtoupper((string)($trackingData['tracking_status']['status'] ?? ''));

        if ($status === 'DELIVERED') {
            $shipment->setStatus(OrderShipment::STATUS_DELIVERED);
        } elseif ($status === 'EXCEPTION') {
            $shipment->setStatus(OrderShipment::STATUS_EXCEPTION);
        } elseif ($status !== '') {
            $shipment->setStatus(OrderShipment::STATUS_SHIPPED);
        }
    }
}
