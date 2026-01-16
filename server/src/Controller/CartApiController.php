<?php

// src/Controller/CartApiController.php: Controller Pour L'ajout du Panier

namespace App\Controller;

use App\Entity\CartItem;
use App\Entity\Product;
use App\Entity\ProductVariant;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/cart')]
class CartApiController extends AbstractController
{
    private function validateUserToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) return null;
        return $tokenService->validateToken($token);
    }

    #[Route('', name: 'api_cart_list', methods: ['GET'])]
    public function list(EntityManagerInterface $em, Request $request, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $cartItems = $em->getRepository(CartItem::class)->findBy(['user' => $user]);
        $data = [];

        foreach ($cartItems as $item) {
            $product = $item->getProduct();
            $variant = $item->getVariant();
            $unitPrice = $this->resolveUnitPrice($product, $variant);
            $data[] = [
                'id' => $item->getId(),
                'product_id' => $product->getId(),
                'name' => $product->getName(),
                'price' => $unitPrice,
                'quantity' => $item->getQuantity(),
                'image_url' => $product->getImageUrl(),
                'variant_id' => $variant?->getId(),
                'variant_label' => $variant ? $this->formatVariantLabel($variant) : null,
                'variant' => $variant ? [
                    'id' => $variant->getId(),
                    'type' => $variant->getType(),
                    'value' => $variant->getValue(),
                    'stock_quantity' => $variant->getStockQuantity(),
                    'price_override' => $variant->getPriceOverride(),
                ] : null,
                'total_price' => (float)$unitPrice * $item->getQuantity(),
            ];
        }

        return $this->json($data);
    }

    #[Route('/add', name: 'api_cart_add', methods: ['POST'])]
    public function add(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $data = json_decode($request->getContent(), true);
        $productId = $data['product_id'] ?? null;
        $quantity = max(1, (int)($data['quantity'] ?? 1));
        $variantId = $data['variant_id'] ?? null;

        $product = $em->getRepository(Product::class)->find($productId);
        if (!$product) return new JsonResponse(['error' => 'Produit introuvable'], 404);

        $variant = null;
        if ($variantId !== null) {
            $variant = $em->getRepository(ProductVariant::class)->find($variantId);
            if (!$variant || $variant->getProduct()?->getId() !== $product->getId()) {
                return new JsonResponse(['error' => 'Variante introuvable'], 404);
            }
        }

        if ($variant === null && $product->getVariants()->count() > 0) {
            return new JsonResponse(['error' => 'Veuillez choisir une option avant d\'ajouter au panier'], 400);
        }

        $existingItem = $em->getRepository(CartItem::class)
            ->findOneBy(['user' => $user, 'product' => $product, 'variant' => $variant]);

        if ($existingItem) {
            $newQuantity = $existingItem->getQuantity() + $quantity;
            if ($variant && $newQuantity > $variant->getStockQuantity()) {
                return new JsonResponse(['error' => 'Stock insuffisant pour cette option'], 400);
            }
            if (!$variant && $newQuantity > $product->getStockQuantity()) {
                return new JsonResponse(['error' => 'Stock insuffisant pour ce produit'], 400);
            }
            $existingItem->setQuantity($newQuantity);
        } else {
            if ($variant && $quantity > $variant->getStockQuantity()) {
                return new JsonResponse(['error' => 'Stock insuffisant pour cette option'], 400);
            }
            if (!$variant && $quantity > $product->getStockQuantity()) {
                return new JsonResponse(['error' => 'Stock insuffisant pour ce produit'], 400);
            }
            $cartItem = new CartItem();
            $cartItem->setUser($user);
            $cartItem->setProduct($product);
            $cartItem->setVariant($variant);
            $cartItem->setQuantity($quantity);
            $em->persist($cartItem);
        }

        $em->flush();
        return $this->json(['message' => 'Produit ajouté au panier']);
    }

    #[Route('/remove/{id}', name: 'api_cart_remove', methods: ['DELETE'])]
    public function remove(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $item = $em->getRepository(CartItem::class)->find($id);
        if (!$item || $item->getUser() !== $user) {
            return new JsonResponse(['error' => 'Item introuvable ou interdit'], 404);
        }

        $em->remove($item);
        $em->flush();
        return $this->json(['message' => 'Produit retiré du panier']);
    }

    #[Route('/update/{id}', name: 'api_cart_update', methods: ['PUT'])]
    public function update(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $item = $em->getRepository(CartItem::class)->find($id);
        if (!$item || $item->getUser() !== $user) {
            return new JsonResponse(['error' => 'Item introuvable ou interdit'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $quantity = max(1, (int)($data['quantity'] ?? 1));

        $variant = $item->getVariant();
        if ($variant && $quantity > $variant->getStockQuantity()) {
            return new JsonResponse(['error' => 'Stock insuffisant pour cette option'], 400);
        }
        if (!$variant && $quantity > $item->getProduct()->getStockQuantity()) {
            return new JsonResponse(['error' => 'Stock insuffisant pour ce produit'], 400);
        }

        $item->setQuantity($quantity);
        $em->persist($item);
        $em->flush();

        return $this->json(['message' => 'Quantité mise à jour']);
    }

    #[Route('/clear', name: 'api_cart_clear', methods: ['DELETE'])]
    public function clear(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $cartItems = $em->getRepository(CartItem::class)->findBy(['user' => $user]);
        
        foreach ($cartItems as $item) {
            $em->remove($item);
        }
        
        $em->flush();
        return $this->json(['message' => 'Panier vidé']);
    }

    #[Route('/count', name: 'api_cart_count', methods: ['GET'])]
    public function count(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $cartItems = $em->getRepository(CartItem::class)->findBy(['user' => $user]);
        $totalItems = 0;
        $totalPrice = 0;

        foreach ($cartItems as $item) {
            $totalItems += $item->getQuantity();
            $unitPrice = $this->resolveUnitPrice($item->getProduct(), $item->getVariant());
            $totalPrice += (float)$unitPrice * $item->getQuantity();
        }

        return $this->json([
            'total_items' => $totalItems,
            'total_price' => round($totalPrice, 2),
            'items_count' => count($cartItems)
        ]);
    }

    private function resolveUnitPrice(Product $product, ?ProductVariant $variant): string
    {
        if ($variant && $variant->getPriceOverride() !== null) {
            return $variant->getPriceOverride();
        }
        return $product->getPrice() ?? '0.00';
    }

    private function formatVariantLabel(ProductVariant $variant): string
    {
        $label = $variant->getType() === ProductVariant::TYPE_SIZE ? 'Taille' : 'Goût';
        return sprintf('%s: %s', $label, $variant->getValue());
    }
}
