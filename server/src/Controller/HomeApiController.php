<?php

namespace App\Controller;

use App\Repository\ProductRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;

class HomeApiController extends AbstractController
{
    #[Route('/api/home/featured-products', name: 'api_home_featured_products', methods: ['GET'])]
    public function getFeaturedProducts(ProductRepository $productRepository): JsonResponse
    {
        try {
            // Récupérer les 3 produits les plus vus
            $products = $productRepository->findMostViewed(3);

            $data = [];
            foreach ($products as $product) {
                $data[] = [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'description' => $product->getDescription(),
                    'price' => $product->getPrice(),
                    'image_url' => $product->getImageUrl(),
                    'view_count' => $product->getViewCount(),
                    'category' => $product->getCategory() ? [
                        'id' => $product->getCategory()->getId(),
                        'name' => $product->getCategory()->getName()
                    ] : null
                ];
            }

            return new JsonResponse($data);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    #[Route('/api/home/categories-products', name: 'api_home_categories_products', methods: ['GET'])]
    public function getCategoriesProducts(ProductRepository $productRepository): JsonResponse
    {
        try {
            // Récupérer les catégories parents avec leurs 3 produits les plus vus
            $categoriesData = $productRepository->findTopProductsByParentCategories(3);

            return new JsonResponse($categoriesData);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()], 500);
        }
    }
}
