<?php

namespace App\Controller;

use App\Entity\Product;
use App\Entity\Subcategory;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/products')]
class AdminProductApiController extends AbstractController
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
    #[Route('', name: 'api_product_list', methods: ['GET'])]
    public function list(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $products = $em->getRepository(Product::class)->findAll();
        $data = [];
        foreach ($products as $product) {
            $data[] = [
                'id' => $product->getId(),
                'name' => $product->getName(),
                'description' => $product->getDescription(),
                'price' => $product->getPrice(),
                'image_url' => $product->getImageUrl(),
                'stock_quantity' => $product->getStockQuantity(),
                'weight' => $product->getWeight(),
                'is_on_sale' => $product->isOnSale(),
                'status' => $product->getStatus(),
                'created_at' => $product->getCreatedAt()?->format('Y-m-d H:i:s'),
                'gender' => $product->getGender(),
                'subcategory_id' => $product->getSubcategory()?->getId(),
            ];
        }
        return $this->json($data);
    }

    #[Route('', name: 'api_product_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        // Vérifier le token d'authentification
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $data = json_decode($request->getContent(), true);
        
        if (!$data) {
            return new JsonResponse(['error' => 'Invalid JSON data'], 400);
        }

        $product = new Product();
        $product->setName($data['name'] ?? null);
        $product->setDescription($data['description'] ?? null);
        $product->setPrice($data['price'] ?? null);
        $product->setImageUrl($data['image_url'] ?? null);
        $product->setStockQuantity($data['stock_quantity'] ?? 0);
        $product->setWeight($data['weight'] ?? null);
        $product->setIsOnSale($data['is_on_sale'] ?? false);
        $product->setStatus($data['status'] ?? Product::STATUS_AVAILABLE);
        $product->setGender($data['gender'] ?? null);
        // Subcategory
        if (!empty($data['subcategory_id'])) {
            $subcategory = $em->getRepository(Subcategory::class)->find($data['subcategory_id']);
            if ($subcategory) {
                $product->setSubcategory($subcategory);
            }
        }
        $em->persist($product);
        $em->flush();
        return $this->json(['message' => 'Produit créé', 'id' => $product->getId()], Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_product_show', methods: ['GET'])]
    public function show(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        // Vérifier le token d'authentification
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $product = $em->getRepository(Product::class)->find($id);
        if (!$product) {
            return $this->json(['message' => 'Produit introuvable'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'id' => $product->getId(),
            'name' => $product->getName(),
            'description' => $product->getDescription(),
            'price' => $product->getPrice(),
            'image_url' => $product->getImageUrl(),
            'stock_quantity' => $product->getStockQuantity(),
            'weight' => $product->getWeight(),
            'is_on_sale' => $product->isOnSale(),
            'status' => $product->getStatus(),
            'gender' => $product->getGender(),
            'subcategory_id' => $product->getSubcategory()?->getId(),
        ]);
    }

    #[Route('/{id}', name: 'api_product_update', methods: ['PUT', 'PATCH'])]
    public function update(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        // Vérifier le token d'authentification
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $product = $em->getRepository(Product::class)->find($id);
        if (!$product) {
            return $this->json(['message' => 'Produit introuvable'], Response::HTTP_NOT_FOUND);
        }
        $data = json_decode($request->getContent(), true);
        if (isset($data['name'])) $product->setName($data['name']);
        if (isset($data['description'])) $product->setDescription($data['description']);
        if (isset($data['price'])) $product->setPrice($data['price']);
        if (isset($data['image_url'])) $product->setImageUrl($data['image_url']);
        if (isset($data['stock_quantity'])) $product->setStockQuantity($data['stock_quantity']);
        if (isset($data['weight'])) $product->setWeight($data['weight']);
        if (isset($data['is_on_sale'])) $product->setIsOnSale($data['is_on_sale']);
        if (isset($data['status'])) $product->setStatus($data['status']);
        if (isset($data['gender'])) $product->setGender($data['gender']);
        if (isset($data['subcategory_id'])) {
            $subcategory = $em->getRepository(Subcategory::class)->find($data['subcategory_id']);
            if ($subcategory) {
                $product->setSubcategory($subcategory);
            }
        }
        $em->flush();
        return $this->json(['message' => 'Produit modifié']);
    }

    #[Route('/{id}', name: 'api_product_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        // Vérifier le token d'authentification
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $product = $em->getRepository(Product::class)->find($id);
        if (!$product) {
            return $this->json(['message' => 'Produit introuvable'], Response::HTTP_NOT_FOUND);
        }
        $em->remove($product);
        $em->flush();
        return $this->json(['message' => 'Produit supprimé']);
    }
}
