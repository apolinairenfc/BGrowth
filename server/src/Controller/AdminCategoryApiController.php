<?php

namespace App\Controller;

use App\Entity\Category;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin/categories')]
class AdminCategoryApiController extends AbstractController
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

    #[Route('', name: 'api_admin_category_list', methods: ['GET'])]
    public function list(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $categories = $em->getRepository(Category::class)->findAll();
        $data = [];

        foreach ($categories as $category) {
            $productsCount = 0;
            foreach ($category->getSubcategories() as $subcategory) {
                $productsCount += $subcategory->getProducts()->count();
            }

            $data[] = [
                'id' => $category->getId(),
                'name' => $category->getName(),
                'description' => $category->getDescription(),
                'is_active' => $category->isActive(),
                'products_count' => $productsCount
            ];
        }

        return $this->json($data);
    }

    #[Route('', name: 'api_admin_category_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $data = json_decode($request->getContent(), true);
        if (!$data || !isset($data['name'])) {
            return new JsonResponse(['error' => 'Name field required'], 400);
        }

        // Vérifier que le nom n'existe pas déjà
        $existingCategory = $em->getRepository(Category::class)->findOneBy(['name' => $data['name']]);
        if ($existingCategory) {
            return new JsonResponse(['error' => 'Category name already exists'], 400);
        }

        $category = new Category();
        $category->setName($data['name']);
        if (isset($data['description'])) {
            $category->setDescription($data['description']);
        }
        if (isset($data['is_active'])) {
            $category->setIsActive((bool)$data['is_active']);
        }

        $em->persist($category);
        $em->flush();

        return $this->json([
            'message' => 'Catégorie créée avec succès',
            'category' => [
                'id' => $category->getId(),
                'name' => $category->getName()
            ]
        ], Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_admin_category_show', methods: ['GET'])]
    public function show(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $category = $em->getRepository(Category::class)->find($id);
        if (!$category) {
            return new JsonResponse(['error' => 'Catégorie introuvable'], 404);
        }

        $products = [];
        foreach ($category->getSubcategories() as $subcategory) {
            foreach ($subcategory->getProducts() as $product) {
                $products[] = [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'price' => $product->getPrice(),
                    'stock_quantity' => $product->getStockQuantity(),
                    'status' => $product->getStatus()
                ];
            }
        }

        return $this->json([
            'id' => $category->getId(),
            'name' => $category->getName(),
            'description' => $category->getDescription(),
            'is_active' => $category->isActive(),
            'products_count' => count($products),
            'products' => $products
        ]);
    }

    #[Route('/{id}', name: 'api_admin_category_update', methods: ['PUT'])]
    public function update(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $category = $em->getRepository(Category::class)->find($id);
        if (!$category) {
            return new JsonResponse(['error' => 'Catégorie introuvable'], 404);
        }

        $data = json_decode($request->getContent(), true);
        if (!$data || !isset($data['name'])) {
            return new JsonResponse(['error' => 'Name field required'], 400);
        }

        // Vérifier que le nom n'existe pas déjà (sauf pour cette catégorie)
        $existingCategory = $em->getRepository(Category::class)->findOneBy(['name' => $data['name']]);
        if ($existingCategory && $existingCategory->getId() !== $category->getId()) {
            return new JsonResponse(['error' => 'Category name already exists'], 400);
        }

        $category->setName($data['name']);
        if (isset($data['description'])) {
            $category->setDescription($data['description']);
        }
        if (isset($data['is_active'])) {
            $category->setIsActive((bool)$data['is_active']);
        }
        $em->persist($category);
        $em->flush();

        return $this->json(['message' => 'Catégorie modifiée avec succès']);
    }

    #[Route('/{id}', name: 'api_admin_category_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $category = $em->getRepository(Category::class)->find($id);
        if (!$category) {
            return new JsonResponse(['error' => 'Catégorie introuvable'], 404);
        }

        // Vérifier que la catégorie n'a pas de produits associés
        $productsCount = 0;
        foreach ($category->getSubcategories() as $subcategory) {
            $productsCount += $subcategory->getProducts()->count();
        }
        if ($productsCount > 0) {
            return new JsonResponse([
                'error' => 'Impossible de supprimer une catégorie contenant des produits'
            ], 400);
        }

        $em->remove($category);
        $em->flush();

        return $this->json(['message' => 'Catégorie supprimée avec succès']);
    }
}
