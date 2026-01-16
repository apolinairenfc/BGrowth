<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin/orders')]
class AdminOrderApiController extends AbstractController
{
    private function validateAdminToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        
        if (!$token) {
            return null;
        }

        return $tokenService->validateAdminToken($token);
    }

    #[Route('', name: 'api_admin_order_list', methods: ['GET'])]
    public function list(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        // Paramètres de filtrage et pagination
        $status = $request->query->get('status');
        $page = max(1, (int)$request->query->get('page', 1));
        $limit = max(1, min(50, (int)$request->query->get('limit', 20)));
        $offset = ($page - 1) * $limit;

        $qb = $em->createQueryBuilder()
            ->select('o', 'u')
            ->from(Order::class, 'o')
            ->leftJoin('o.user', 'u')
            ->orderBy('o.createdAt', 'DESC');

        if ($status) {
            $qb->andWhere('o.status = :status')
               ->setParameter('status', $status);
        }

        // Compter le total
        $totalQb = clone $qb;
        $totalQb->select('COUNT(o.id)');
        $total = $totalQb->getQuery()->getSingleScalarResult();

        // Appliquer la pagination
        $qb->setFirstResult($offset)->setMaxResults($limit);
        $orders = $qb->getQuery()->getResult();

        $data = [];
        foreach ($orders as $order) {
            $orderItems = [];
            foreach ($order->getOrderItems() as $item) {
                $orderItems[] = [
                    'id' => $item->getId(),
                    'product_id' => $item->getProduct()->getId(),
                    'product_name' => $item->getProduct()->getName(),
                    'variant_label' => $item->getVariantLabel(),
                    'quantity' => $item->getQuantity(),
                    'price_unit' => $item->getPriceUnit()
                ];
            }

            $data[] = [
                'id' => $order->getId(),
                'user' => [
                    'id' => $order->getUser()->getId(),
                    'email' => $order->getUser()->getEmail(),
                    'firstname' => $order->getUser()->getFirstname(),
                    'lastname' => $order->getUser()->getLastname()
                ],
                'total_amount' => $order->getTotalAmount(),
                'status' => $order->getStatus(),
                'shipping_address' => $order->getShippingAddress(),
                'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
                'updated_at' => $order->getUpdatedAt()?->format('Y-m-d H:i:s'),
                'payment_intent_id' => $order->getPaymentIntentId(),
                'items_count' => count($orderItems),
                'items' => $orderItems
            ];
        }

        return $this->json([
            'orders' => $data,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => (int)$total,
                'total_pages' => ceil($total / $limit)
            ]
        ]);
    }

    #[Route('/{id}', name: 'api_admin_order_show', methods: ['GET'])]
    public function show(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $order = $em->getRepository(Order::class)->find($id);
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
                    'description' => $product->getDescription(),
                    'current_price' => $product->getPrice(),
                    'current_stock' => $product->getStockQuantity()
                ],
                'quantity' => $item->getQuantity(),
                'price_unit' => $item->getPriceUnit(),
                'variant_label' => $item->getVariantLabel(),
                'total_price' => (float)$item->getPriceUnit() * $item->getQuantity()
            ];
        }

        return $this->json([
            'id' => $order->getId(),
            'user' => [
                'id' => $order->getUser()->getId(),
                'email' => $order->getUser()->getEmail(),
                'firstname' => $order->getUser()->getFirstname(),
                'lastname' => $order->getUser()->getLastname(),
                'phone' => $order->getUser()->getPhone(),
                'address' => $order->getUser()->getAddress(),
                'city' => $order->getUser()->getCity(),
                'postal_code' => $order->getUser()->getPostalCode()
            ],
            'total_amount' => $order->getTotalAmount(),
            'status' => $order->getStatus(),
            'shipping_address' => $order->getShippingAddress(),
            'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s'),
            'updated_at' => $order->getUpdatedAt()?->format('Y-m-d H:i:s'),
            'payment_intent_id' => $order->getPaymentIntentId(),
            'items' => $orderItems
        ]);
    }

    #[Route('/{id}/status', name: 'api_admin_order_update_status', methods: ['PATCH'])]
    public function updateStatus(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $data = json_decode($request->getContent(), true);
        if (!isset($data['status'])) {
            return new JsonResponse(['error' => 'Status field required'], 400);
        }

        $validStatuses = [Order::STATUS_PENDING, Order::STATUS_PAID, Order::STATUS_SHIPPED, Order::STATUS_CANCELLED];
        if (!in_array($data['status'], $validStatuses)) {
            return new JsonResponse(['error' => 'Invalid status'], 400);
        }

        $order = $em->getRepository(Order::class)->find($id);
        if (!$order) {
            return new JsonResponse(['error' => 'Commande introuvable'], 404);
        }

        $oldStatus = $order->getStatus();
        $newStatus = $data['status'];

        // Logique métier pour les transitions de statut
        if ($oldStatus === Order::STATUS_CANCELLED) {
            return new JsonResponse(['error' => 'Impossible de modifier une commande annulée'], 400);
        }

        if ($oldStatus === Order::STATUS_SHIPPED && $newStatus === Order::STATUS_PENDING) {
            return new JsonResponse(['error' => 'Impossible de remettre en attente une commande expédiée'], 400);
        }

        // Si on annule une commande, remettre le stock
        if ($newStatus === Order::STATUS_CANCELLED && $oldStatus !== Order::STATUS_CANCELLED) {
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
        }

        $order->setStatus($newStatus);
        $order->setUpdatedAt(new \DateTime());
        $em->persist($order);
        $em->flush();

        return $this->json(['message' => 'Statut de la commande mis à jour']);
    }

    #[Route('/statistics', name: 'api_admin_order_statistics', methods: ['GET'])]
    public function statistics(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        // Statistiques des commandes
        $qb = $em->createQueryBuilder();
        
        // Total des commandes
        $totalOrders = $qb->select('COUNT(o.id)')
            ->from(Order::class, 'o')
            ->getQuery()
            ->getSingleScalarResult();

        // Commandes par statut
        $statusStats = $em->createQueryBuilder()
            ->select('o.status, COUNT(o.id) as count')
            ->from(Order::class, 'o')
            ->groupBy('o.status')
            ->getQuery()
            ->getResult();

        // Chiffre d'affaires total
        $totalRevenue = $em->createQueryBuilder()
            ->select('SUM(o.totalAmount)')
            ->from(Order::class, 'o')
            ->where('o.status != :cancelled')
            ->setParameter('cancelled', Order::STATUS_CANCELLED)
            ->getQuery()
            ->getSingleScalarResult();

        // Commandes du mois
        $monthlyOrders = $em->createQueryBuilder()
            ->select('COUNT(o.id)')
            ->from(Order::class, 'o')
            ->where('o.createdAt >= :start_of_month')
            ->setParameter('start_of_month', new \DateTime('first day of this month'))
            ->getQuery()
            ->getSingleScalarResult();

        return $this->json([
            'total_orders' => (int)$totalOrders,
            'monthly_orders' => (int)$monthlyOrders,
            'total_revenue' => round((float)$totalRevenue, 2),
            'orders_by_status' => $statusStats
        ]);
    }
}
