<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Entity\OrderShipment;
use App\Entity\OrderShipmentItem;
use App\Entity\Product;
use App\Entity\ProductVariant;
use App\Service\TokenService;
use App\Service\Shipping\PackingService;
use App\Service\Shipping\ShippoClient;
use App\Service\Shipping\ShippingRulesService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;

#[Route('/api')]
class OrderShippingController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private TokenService $tokenService,
        private PackingService $packingService,
        private ShippoClient $shippoClient,
        private ShippingRulesService $rulesService,
        private ValidatorInterface $validator,
        private ParameterBagInterface $parameterBag
    ) {
    }

    #[Route('/orders/checkout', name: 'api_orders_checkout', methods: ['POST'])]
    public function checkout(Request $request): JsonResponse
    {
        $user = $this->validateUser($request);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $payload = json_decode($request->getContent(), true) ?? [];
        $shippingGroups = $payload['shipping_groups'] ?? [];
        $selectedRates = $payload['selected_rates'] ?? [];
        $cartSubtotal = (float)($payload['cart_subtotal'] ?? 0);
        $strategy = $payload['strategy'] ?? 'split_5kg';

        $errors = $this->validateCheckout($shippingGroups, $selectedRates);
        if (!empty($errors)) {
            return new JsonResponse(['errors' => $errors], 422);
        }

        $selectedRatesByGroup = [];
        foreach ($selectedRates as $rate) {
            $selectedRatesByGroup[(int)$rate['group_index']] = $rate['rate_id'];
        }

        $shippingConfig = $this->parameterBag->get('shipping');
        $addressFrom = $this->formatWarehouseAddress($shippingConfig['warehouse']);

        $order = new Order();
        $order->setUser($user);
        $order->setReference($this->generateReference());
        $order->setStatus(Order::STATUS_PENDING);
        $order->setCreatedAt(new \DateTime());
        $order->setUpdatedAt(new \DateTime());
        if (!empty($shippingGroups[0]['address'])) {
            $order->setShippingAddress(json_encode($shippingGroups[0]['address']));
        }

        $subtotalAmount = 0.0;
        $shippingTotal = 0.0;

        foreach ($shippingGroups as $index => $group) {
            $addressTo = $group['address'];
            $items = $this->normalizeItems($group['items']);
            $packing = $this->packingService->buildParcels($items, $strategy);
            $selectedRateId = $selectedRatesByGroup[$index] ?? null;
            $selectedRate = $payload['selected_rate'] ?? null;
            $shippoShipmentId = $group['shippo_shipment_id'] ?? null;

            if (!$selectedRate || ($selectedRate['rate_id'] ?? null) !== $selectedRateId) {
                $shippoResponse = $this->shippoClient->createShipmentRates(
                    $addressFrom,
                    $this->formatAddress($addressTo),
                    $packing['parcels']
                );

                if ($shippoResponse['status'] < 200 || $shippoResponse['status'] >= 300) {
                    return new JsonResponse([
                        'error' => 'Shippo shipment error',
                        'details' => $shippoResponse['data'],
                    ], 422);
                }

                $shippoShipmentId = $shippoResponse['data']['object_id'] ?? null;
                $normalizedRates = $this->normalizeShippoRates($shippoResponse['data']['rates'] ?? []);
                $rated = $this->rulesService->applyRules($normalizedRates, 'FR', $cartSubtotal);
                $selectedRate = $this->findRateById($rated, $selectedRateId);

                if (!$selectedRate) {
                    return new JsonResponse(['error' => "Selected rate not found for group {$index}"], 422);
                }
            }

            $shipment = new OrderShipment();
            $shipment->setOrder($order);
            $shipment->setUser($user);
            $shipment->setGroupIndex($index);
            $shipment->setAddressSnapshot($addressTo);
            $shipment->setParcelsSnapshot($packing['parcels']);
            $shipment->setStrategy($strategy);
            $shipment->setSelectedRateId($selectedRate['rate_id']);
            $shipment->setCarrier($selectedRate['carrier']);
            $shipment->setService($selectedRate['service']);
            $shipment->setAmount((string)$selectedRate['amount']);
            $shipment->setCurrency($selectedRate['currency'] ?? 'EUR');
            $shipment->setEstDays($selectedRate['est_days']);
            $shipment->setShippoShipmentId($shippoShipmentId);
            $shipment->setStatus(OrderShipment::STATUS_PENDING);
            $shipment->setShippoRaw([
                'shipment_id' => $shippoShipmentId,
                'selected_rate' => $selectedRate,
            ]);

            $shippingTotal += (float)$selectedRate['amount'];

            foreach ($packing['estimated_items'] as $estimate) {
                $shipmentItem = new OrderShipmentItem();
                $shipmentItem->setOrderShipment($shipment);
                $shipmentItem->setProductName($estimate['product_name']);
                $shipmentItem->setQuantity((int)$estimate['quantity']);
                $shipmentItem->setEstimatedWeightKg((float)$estimate['weight_kg']);
                $shipmentItem->setEstimatedDimensions($estimate['dimensions_cm']);
                $product = $this->resolveProduct($estimate['product_name'], $group['items']);
                if ($product) {
                    $shipmentItem->setProduct($product);
                }
                $variant = $this->resolveVariantById($estimate['variant_id'] ?? null);
                if ($variant) {
                    $shipmentItem->setVariant($variant);
                    $shipmentItem->setVariantLabel($this->formatVariantLabel($variant));
                } elseif (!empty($estimate['variant_label'])) {
                    $shipmentItem->setVariantLabel((string)$estimate['variant_label']);
                }
                $this->entityManager->persist($shipmentItem);
            }

            $order->addOrderShipment($shipment);
            $this->entityManager->persist($shipment);
        }

        foreach ($shippingGroups as $group) {
            foreach ($group['items'] as $item) {
                $variant = $this->resolveVariantFromItem($item);
                $product = $variant ? $variant->getProduct() : $this->resolveProductFromItem($item);
                if (!$product) {
                    return new JsonResponse(['error' => 'Unknown product for order item'], 422);
                }

                if (!$variant && $product->getVariants()->count() > 0) {
                    return new JsonResponse(['error' => "Veuillez choisir une option pour {$product->getName()}"], 400);
                }

                $quantity = (int)($item['quantity'] ?? 0);
                $availableStock = $variant ? $variant->getStockQuantity() : $product->getStockQuantity();
                if ($availableStock < $quantity) {
                    return new JsonResponse(['error' => "Stock insuffisant pour le produit: {$product->getName()}"], 400);
                }

                $orderItem = new OrderItem();
                $orderItem->setOrder($order);
                $orderItem->setProduct($product);
                $orderItem->setVariant($variant);
                $orderItem->setVariantLabel($variant ? $this->formatVariantLabel($variant) : ($item['variant_label'] ?? null));
                $orderItem->setQuantity($quantity);
                $orderItem->setPriceUnit($variant?->getPriceOverride() ?? $product->getPrice());
                $this->entityManager->persist($orderItem);

                if ($variant) {
                    $variant->setStockQuantity($availableStock - $quantity);
                    $this->entityManager->persist($variant);
                } else {
                    $product->setStockQuantity($availableStock - $quantity);
                    $this->entityManager->persist($product);
                }

                $subtotalAmount += (float)($variant?->getPriceOverride() ?? $product->getPrice()) * $quantity;
            }
        }

        $order->setSubtotalAmount((string)($cartSubtotal > 0 ? $cartSubtotal : $subtotalAmount));
        $order->setShippingAmount((string)$shippingTotal);
        $order->setTotalAmount((string)(($cartSubtotal > 0 ? $cartSubtotal : $subtotalAmount) + $shippingTotal));
        $this->entityManager->persist($order);
        $this->entityManager->flush();

        return new JsonResponse([
            'reference' => $order->getReference(),
            'status' => $order->getStatus(),
            'shipments' => $this->serializeShipments($order->getOrderShipments()),
        ], 201);
    }

    #[Route('/orders/{reference}/mark-paid', name: 'api_orders_mark_paid', methods: ['POST'], requirements: ['reference' => 'ORD-[0-9]{8}-[A-Z0-9]{4}'])]
    public function markPaid(string $reference, Request $request): JsonResponse
    {
        $user = $this->validateUser($request);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $order = $this->entityManager->getRepository(Order::class)
            ->findOneBy(['reference' => $reference, 'user' => $user]);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        $order->setStatus(Order::STATUS_PAID);

        foreach ($order->getOrderShipments() as $shipment) {
            if (!$shipment->getSelectedRateId()) {
                continue;
            }

            $transactionResponse = $this->shippoClient->purchaseLabelFromRate($shipment->getSelectedRateId());
            $raw = $shipment->getShippoRaw() ?? [];
            $raw['transaction'] = $transactionResponse;
            $shipment->setShippoRaw($raw);

            if ($transactionResponse['status'] >= 200 && $transactionResponse['status'] < 300) {
                $data = $transactionResponse['data'];
                $shipment->setShippoTransactionId($data['object_id'] ?? null);
                $shipment->setTrackingNumber($data['tracking_number'] ?? null);
                $shipment->setLabelUrl($data['label_url'] ?? null);

                $objectStatus = strtoupper((string)($data['status'] ?? $data['object_status'] ?? ''));
                if ($objectStatus === 'SUCCESS') {
                    $shipment->setStatus(OrderShipment::STATUS_LABEL_CREATED);
                } else {
                    $shipment->setStatus(OrderShipment::STATUS_LABEL_FAILED);
                }
            } else {
                $shipment->setStatus(OrderShipment::STATUS_LABEL_FAILED);
            }

            $this->entityManager->persist($shipment);
        }

        $this->entityManager->persist($order);
        $this->entityManager->flush();

        return new JsonResponse([
            'reference' => $order->getReference(),
            'status' => $order->getStatus(),
            'shipments' => $this->serializeShipments($order->getOrderShipments()),
        ]);
    }

    #[Route('/orders/{reference}', name: 'api_orders_show_reference', methods: ['GET'], requirements: ['reference' => 'ORD-[0-9]{8}-[A-Z0-9]{4}'])]
    public function showByReference(string $reference, Request $request): JsonResponse
    {
        $user = $this->validateUser($request);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $order = $this->entityManager->getRepository(Order::class)
            ->findOneBy(['reference' => $reference, 'user' => $user]);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        return new JsonResponse([
            'reference' => $order->getReference(),
            'status' => $order->getStatus(),
            'subtotal_amount' => $order->getSubtotalAmount(),
            'shipping_amount' => $order->getShippingAmount(),
            'total_amount' => $order->getTotalAmount(),
            'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
            'items' => $this->serializeOrderItems($order),
            'shipments' => $this->serializeShipments($order->getOrderShipments(), true),
        ]);
    }

    #[Route('/me/orders', name: 'api_me_orders', methods: ['GET'])]
    public function meOrders(Request $request): JsonResponse
    {
        $user = $this->validateUser($request);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $orders = $this->entityManager->getRepository(Order::class)
            ->findBy(['user' => $user], ['createdAt' => 'DESC']);

        $data = [];
        foreach ($orders as $order) {
            $data[] = [
                'reference' => $order->getReference(),
                'status' => $order->getStatus(),
                'subtotal_amount' => $order->getSubtotalAmount(),
                'shipping_amount' => $order->getShippingAmount(),
                'total_amount' => $order->getTotalAmount(),
                'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
            ];
        }

        return new JsonResponse($data);
    }

    #[Route('/me/shipments', name: 'api_me_shipments', methods: ['GET'])]
    public function meShipments(Request $request): JsonResponse
    {
        $user = $this->validateUser($request);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $shipments = $this->entityManager->getRepository(OrderShipment::class)
            ->findBy(['user' => $user], ['createdAt' => 'DESC']);

        $data = [];
        foreach ($shipments as $shipment) {
            $data[] = [
                'id' => $shipment->getId(),
                'order_reference' => $shipment->getOrder()->getReference(),
                'status' => $shipment->getStatus(),
                'carrier' => $shipment->getCarrier(),
                'service' => $shipment->getService(),
                'tracking_number' => $shipment->getTrackingNumber(),
                'label_url' => $shipment->getLabelUrl(),
                'amount' => $shipment->getAmount(),
                'currency' => $shipment->getCurrency(),
            ];
        }

        return new JsonResponse($data);
    }

    private function validateUser(Request $request): ?\App\Entity\User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $this->tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return null;
        }
        return $this->tokenService->validateToken($token);
    }

    private function validateCheckout(array $shippingGroups, array $selectedRates): array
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

        foreach ($shippingGroups as $index => $group) {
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

        foreach ($selectedRates as $rate) {
            if (!isset($rate['group_index'], $rate['rate_id'])) {
                $errors[] = 'selected_rates requires group_index and rate_id';
            }
        }

        return $errors;
    }

    private function generateReference(): string
    {
        $date = (new \DateTime())->format('Ymd');
        $suffix = strtoupper(bin2hex(random_bytes(2)));
        return sprintf('ORD-%s-%s', $date, $suffix);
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
                $variant = $this->resolveVariantById($variantId);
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

    private function normalizeShippoRates(array $rates): array
    {
        $normalized = [];
        foreach ($rates as $rate) {
            $serviceLevel = $rate['servicelevel'] ?? [];
            $normalized[] = [
                'rate_id' => $rate['object_id'] ?? null,
                'carrier' => strtolower((string)($rate['provider'] ?? ($rate['carrier'] ?? ''))),
                'service' => strtolower((string)($serviceLevel['token'] ?? ($serviceLevel['name'] ?? ($rate['service'] ?? '')))),
                'amount' => (float)($rate['amount'] ?? 0),
                'currency' => $rate['currency'] ?? 'EUR',
                'est_days' => $rate['estimated_days'] ?? null,
            ];
        }
        return $normalized;
    }

    private function findRateById(array $rates, ?string $rateId): ?array
    {
        foreach ($rates as $rate) {
            if ($rate['rate_id'] === $rateId) {
                return $rate;
            }
        }
        return null;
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

    private function resolveProduct(string $productName, array $items): ?Product
    {
        foreach ($items as $item) {
            if (($item['product_name'] ?? '') === $productName && isset($item['product_id'])) {
                return $this->entityManager->getRepository(Product::class)->find($item['product_id']);
            }
        }

        return $this->entityManager->getRepository(Product::class)->findOneBy(['name' => $productName]);
    }

    private function resolveProductFromItem(array $item): ?Product
    {
        if (isset($item['product_id'])) {
            return $this->entityManager->getRepository(Product::class)->find($item['product_id']);
        }

        if (isset($item['product_name'])) {
            return $this->entityManager->getRepository(Product::class)->findOneBy(['name' => $item['product_name']]);
        }

        return null;
    }

    private function resolveVariantFromItem(array $item): ?ProductVariant
    {
        if (!isset($item['variant_id'])) {
            return null;
        }

        $variant = $this->entityManager->getRepository(ProductVariant::class)->find($item['variant_id']);
        if (!$variant) {
            return null;
        }

        if (isset($item['product_id']) && $variant->getProduct()?->getId() !== (int)$item['product_id']) {
            return null;
        }

        return $variant;
    }

    private function resolveVariantById($variantId): ?ProductVariant
    {
        if (!$variantId) {
            return null;
        }

        return $this->entityManager->getRepository(ProductVariant::class)->find($variantId);
    }

    private function formatVariantLabel(ProductVariant $variant): string
    {
        $label = $variant->getType() === ProductVariant::TYPE_SIZE ? 'Taille' : 'Goût';
        return sprintf('%s: %s', $label, $variant->getValue());
    }

    private function serializeOrderItems(Order $order): array
    {
        $items = [];
        foreach ($order->getOrderItems() as $item) {
            $product = $item->getProduct();
            $items[] = [
                'product_id' => $product->getId(),
                'product_name' => $product->getName(),
                'variant_label' => $item->getVariantLabel(),
                'quantity' => $item->getQuantity(),
                'unit_price' => $item->getPriceUnit(),
            ];
        }
        return $items;
    }

    private function serializeShipments(iterable $shipments, bool $includeEvents = false): array
    {
        $data = [];
        foreach ($shipments as $shipment) {
            $itemData = [];
            foreach ($shipment->getShipmentItems() as $item) {
                $itemData[] = [
                    'product_name' => $item->getProductName(),
                    'variant_label' => $item->getVariantLabel(),
                    'quantity' => $item->getQuantity(),
                    'estimated_weight_kg' => $item->getEstimatedWeightKg(),
                    'estimated_dimensions' => $item->getEstimatedDimensions(),
                ];
            }

            $entry = [
                'id' => $shipment->getId(),
                'group_index' => $shipment->getGroupIndex(),
                'status' => $shipment->getStatus(),
                'carrier' => $shipment->getCarrier(),
                'service' => $shipment->getService(),
                'amount' => $shipment->getAmount(),
                'currency' => $shipment->getCurrency(),
                'tracking_number' => $shipment->getTrackingNumber(),
                'label_url' => $shipment->getLabelUrl(),
                'items' => $itemData,
            ];

            if ($includeEvents) {
                $events = [];
                foreach ($shipment->getTrackingEvents() as $event) {
                    $events[] = [
                        'status' => $event->getStatus(),
                        'details' => $event->getStatusDetails(),
                        'location' => $event->getLocation(),
                        'occurred_at' => $event->getOccurredAt()?->format('Y-m-d H:i:s'),
                    ];
                }
                $entry['tracking_events'] = $events;
            }

            $data[] = $entry;
        }

        return $data;
    }
}
