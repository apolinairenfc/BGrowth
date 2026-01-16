<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Entity\Product;
use App\Entity\CartItem;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Dompdf\Dompdf;
use Dompdf\Options;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Twig\Environment;

#[Route('/api/orders')]
class OrderApiController extends AbstractController
{
    private function validateUserToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) return null;
        return $tokenService->validateToken($token);
    }

    #[Route('', name: 'api_order_list', methods: ['GET'])]
    public function list(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $orders = $em->getRepository(Order::class)->findBy(['user' => $user], ['createdAt' => 'DESC']);
        $data = [];

        foreach ($orders as $order) {
            $orderItems = [];
            foreach ($order->getOrderItems() as $item) {
                $variantLabel = $item->getVariantLabel();
                $orderItems[] = [
                    'id' => $item->getId(),
                    'product_id' => $item->getProduct()->getId(),
                    'product_name' => $item->getProduct()->getName(),
                    'quantity' => $item->getQuantity(),
                    'price_unit' => $item->getPriceUnit(),
                    'variant_label' => $variantLabel,
                    'total_price' => (float)$item->getPriceUnit() * $item->getQuantity()
                ];
            }

            $data[] = [
                'id' => $order->getId(),
                'reference' => $order->getReference(),
                'total_amount' => $order->getTotalAmount(),
                'subtotal_amount' => $order->getSubtotalAmount(),
                'shipping_amount' => $order->getShippingAmount(),
                'status' => $order->getStatus(),
                'shipping_address' => $order->getShippingAddress(),
                'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
                'updated_at' => $order->getUpdatedAt()?->format('Y-m-d H:i:s'),
                'payment_intent_id' => $order->getPaymentIntentId(),
                'items' => $orderItems,
                'items_count' => count($orderItems)
            ];
        }

        return $this->json($data);
    }

    #[Route('/{id}', name: 'api_order_show', methods: ['GET'])]
    public function show(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $order = $em->getRepository(Order::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        $orderItems = [];
        foreach ($order->getOrderItems() as $item) {
            $product = $item->getProduct();
            $orderItems[] = [
                'id' => $item->getId(),
                'product' => [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'image_url' => $product->getImageUrl(),
                    'description' => $product->getDescription()
                ],
                'quantity' => $item->getQuantity(),
                'price_unit' => $item->getPriceUnit(),
                'variant_label' => $item->getVariantLabel(),
                'total_price' => (float)$item->getPriceUnit() * $item->getQuantity()
            ];
        }

        return $this->json([
            'id' => $order->getId(),
            'reference' => $order->getReference(),
            'total_amount' => $order->getTotalAmount(),
            'subtotal_amount' => $order->getSubtotalAmount(),
            'shipping_amount' => $order->getShippingAmount(),
            'status' => $order->getStatus(),
            'shipping_address' => $order->getShippingAddress(),
            'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
            'updated_at' => $order->getUpdatedAt()?->format('Y-m-d H:i:s'),
            'payment_intent_id' => $order->getPaymentIntentId(),
            'items' => $orderItems
        ]);
    }

    #[Route('/{id}/invoice', name: 'api_order_invoice', methods: ['GET'])]
    public function invoice(
        int $id,
        Request $request,
        EntityManagerInterface $em,
        TokenService $tokenService,
        Environment $twig
    ): Response {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $order = $em->getRepository(Order::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        if (!class_exists(Dompdf::class)) {
            return new JsonResponse(['error' => 'PDF generator not installed'], 501);
        }

        $items = [];
        $subtotal = 0.0;
        foreach ($order->getOrderItems() as $item) {
            $name = $item->getProduct()?->getName() ?? 'Produit';
            if ($item->getVariantLabel()) {
                $name = sprintf('%s (%s)', $name, $item->getVariantLabel());
            }
            $quantity = $item->getQuantity() ?? 0;
            $price = (float)($item->getPriceUnit() ?? 0);
            $total = $price * $quantity;
            $subtotal += $total;
            $items[] = [
                'name' => $name,
                'quantity' => $quantity,
                'price_unit' => $price,
                'total' => $total,
            ];
        }

        $shipping = (float)($order->getShippingAmount() ?? 0);
        $totalAmount = (float)($order->getTotalAmount() ?? ($subtotal + $shipping));

        $shippingAddress = $this->formatAddressLines($order->getShippingAddress());
        $customerName = trim(sprintf(
            '%s %s',
            $user->getFirstname() ?? '',
            $user->getLastname() ?? ''
        )) ?: $user->getEmail();

        $html = $twig->render('invoice/order.html.twig', [
            'order' => [
                'reference' => $order->getReference() ?? sprintf('CMD-%d', $order->getId()),
                'created_at' => $order->getCreatedAt(),
            ],
            'customer' => [
                'name' => $customerName,
                'email' => $user->getEmail(),
            ],
            'shipping_address' => $shippingAddress,
            'items' => $items,
            'totals' => [
                'subtotal' => $subtotal,
                'shipping' => $shipping,
                'total' => $totalAmount,
            ],
        ]);

        $options = new Options();
        $options->set('defaultFont', 'DejaVu Sans');
        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = sprintf('facture-%s.pdf', $order->getReference() ?? $order->getId());

        return new Response(
            $dompdf->output(),
            200,
            [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]
        );
    }

    #[Route('', name: 'api_order_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return new JsonResponse(['error' => 'Invalid JSON data'], 400);
        }

        // Vérifier que l'utilisateur a des articles dans son panier
        $cartItems = $em->getRepository(CartItem::class)->findBy(['user' => $user]);
        if (empty($cartItems)) {
            return new JsonResponse(['error' => 'Panier vide'], 400);
        }

        // Créer la commande
        $order = new Order();
        $order->setUser($user);
        $paymentStatus = $data['payment_status'] ?? '';
        $paymentIntentId = $data['payment_intent_id'] ?? null;
        if ($paymentStatus === Order::STATUS_PAID && !$paymentIntentId) {
            return new JsonResponse(['error' => 'payment_intent_id is required for paid orders'], 400);
        }
        $status = $paymentStatus === Order::STATUS_PAID ? Order::STATUS_PAID : Order::STATUS_PENDING;
        $order->setStatus($status);
        $order->setPaymentIntentId($paymentIntentId);
        $order->setShippingAddress($data['shipping_address'] ?? $user->getAddress());
        if (!$order->getReference()) {
            $order->setReference($this->generateReference());
        }
        $order->setCreatedAt(new \DateTime());
        $order->setUpdatedAt(new \DateTime());

        $totalAmount = 0;

        // Créer les OrderItems à partir du panier
        foreach ($cartItems as $cartItem) {
            $product = $cartItem->getProduct();
            $variant = $cartItem->getVariant();
            $availableStock = $variant ? $variant->getStockQuantity() : $product->getStockQuantity();

            if (!$variant && $product->getVariants()->count() > 0) {
                return new JsonResponse([
                    'error' => "Veuillez choisir une option pour le produit: {$product->getName()}"
                ], 400);
            }
            
            // Vérifier le stock
            if ($availableStock < $cartItem->getQuantity()) {
                return new JsonResponse([
                    'error' => "Stock insuffisant pour le produit: {$product->getName()}"
                ], 400);
            }

            $orderItem = new OrderItem();
            $orderItem->setOrder($order);
            $orderItem->setProduct($product);
            $orderItem->setVariant($variant);
            $orderItem->setVariantLabel($variant ? $this->formatVariantLabel($variant) : null);
            $orderItem->setQuantity($cartItem->getQuantity());
            $orderItem->setPriceUnit($variant?->getPriceOverride() ?? $product->getPrice());

            $itemTotal = (float)($variant?->getPriceOverride() ?? $product->getPrice()) * $cartItem->getQuantity();
            $totalAmount += $itemTotal;

            // Décrémenter le stock
            if ($variant) {
                $variant->setStockQuantity($availableStock - $cartItem->getQuantity());
                $em->persist($variant);
            } else {
                $product->setStockQuantity($availableStock - $cartItem->getQuantity());
                $em->persist($product);
            }

            $em->persist($orderItem);
        }

        $order->setTotalAmount((string)$totalAmount);
        $order->setSubtotalAmount((string)$totalAmount);
        $order->setShippingAmount('0.00');
        $em->persist($order);

        // Vider le panier
        foreach ($cartItems as $cartItem) {
            $em->remove($cartItem);
        }

        $em->flush();

        return $this->json([
            'message' => 'Commande créée avec succès',
            'order_id' => $order->getId(),
            'reference' => $order->getReference(),
            'total_amount' => $order->getTotalAmount()
        ], Response::HTTP_CREATED);
    }

    #[Route('/{id}/status', name: 'api_order_update_status', methods: ['PATCH'])]
    public function updateStatus(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $data = json_decode($request->getContent(), true);
        if (!isset($data['status'])) {
            return new JsonResponse(['error' => 'Status field required'], 400);
        }

        $validStatuses = [Order::STATUS_PENDING, Order::STATUS_PAID, Order::STATUS_SHIPPED, Order::STATUS_CANCELLED];
        if (!in_array($data['status'], $validStatuses)) {
            return new JsonResponse(['error' => 'Invalid status'], 400);
        }

        $order = $em->getRepository(Order::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        // Seul l'utilisateur peut annuler sa commande si elle est en attente
        if ($data['status'] === Order::STATUS_CANCELLED && $order->getStatus() === Order::STATUS_PENDING) {
            $order->setStatus($data['status']);
            $order->setUpdatedAt(new \DateTime());
            
            // Remettre le stock
            foreach ($order->getOrderItems() as $orderItem) {
                $product = $orderItem->getProduct();
                $variant = $orderItem->getVariant();
                if ($variant) {
                    $variant->setStockQuantity($variant->getStockQuantity() + $orderItem->getQuantity());
                    $em->persist($variant);
                } else {
                    $product->setStockQuantity($product->getStockQuantity() + $orderItem->getQuantity());
                    $em->persist($product);
                }
            }
            
            $em->persist($order);
            $em->flush();

            return $this->json(['message' => 'Commande annulée']);
        }

        return new JsonResponse(['error' => 'Action non autorisée'], 403);
    }

    private function generateReference(): string
    {
        $date = (new \DateTime())->format('Ymd');
        $suffix = strtoupper(bin2hex(random_bytes(2)));
        return sprintf('ORD-%s-%s', $date, $suffix);
    }

    private function formatAddressLines(?string $raw): array
    {
        if (!$raw) {
            return ['Adresse indisponible'];
        }

        $address = $raw;
        $trimmed = trim($raw);
        if ((str_starts_with($trimmed, '{') && str_ends_with($trimmed, '}')) ||
            (str_starts_with($trimmed, '[') && str_ends_with($trimmed, ']'))
        ) {
            try {
                $decoded = json_decode($trimmed, true, 512, JSON_THROW_ON_ERROR);
                $address = $decoded;
            } catch (\Throwable) {
                return [$raw];
            }
        }

        if (!is_array($address)) {
            return [$raw];
        }

        $lines = [];
        if (!empty($address['name'])) $lines[] = $address['name'];
        if (!empty($address['street1'])) {
            $lines[] = !empty($address['street2'])
                ? $address['street1'] . ', ' . $address['street2']
                : $address['street1'];
        }
        if (!empty($address['zip']) || !empty($address['city'])) {
            $lines[] = trim(($address['zip'] ?? '') . ' ' . ($address['city'] ?? ''));
        }
        if (!empty($address['country'])) $lines[] = $address['country'];
        if (!empty($address['phone'])) $lines[] = $address['phone'];

        return $lines ?: ['Adresse indisponible'];
    }

    private function formatVariantLabel(\App\Entity\ProductVariant $variant): string
    {
        $label = $variant->getType() === \App\Entity\ProductVariant::TYPE_SIZE ? 'Taille' : 'Goût';
        return sprintf('%s: %s', $label, $variant->getValue());
    }
}
