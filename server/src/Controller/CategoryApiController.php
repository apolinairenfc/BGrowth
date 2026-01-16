<?php

namespace App\Controller;

use App\Entity\Category;
use App\Entity\Product;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class CategoryApiController extends AbstractController
{
    private EntityManagerInterface $entityManager;

    public function __construct(EntityManagerInterface $entityManager)
    {
        $this->entityManager = $entityManager;
    }

    #[Route('/api/categories', name: 'api_categories', methods: ['GET'])]
    public function getCategories(): JsonResponse
    {
        $categories = $this->entityManager
            ->getRepository(Category::class)
            ->findAll();

        $serializedCategories = [];
        foreach ($categories as $category) {
            $subcategories = [];
            $categoryProducts = []; // Collecter tous les produits de la catégorie
            $productCount = 0; // Compteur pour limiter à 3 produits
            
            foreach ($category->getSubcategories() as $subcategory) {
                $subcategories[] = [
                    'id' => $subcategory->getId(),
                    'name' => $subcategory->getName(),
                    'description' => $subcategory->getDescription()
                ];
                
                // Ajouter les produits de cette sous-catégorie (limité à 3 par catégorie)
                foreach ($subcategory->getProducts() as $product) {
                    if ($productCount >= 3) {
                        break 2; // Sortir des deux boucles (produits et sous-catégories)
                    }
                    
                    $categoryProducts[] = [
                        'id' => $product->getId(),
                        'name' => $product->getName(),
                        'description' => $product->getDescription(),
                        'price' => $product->getPrice(),
                        'imageUrl' => $product->getImageUrl(),
                        'isNew' => $product->isNew(),
                        'isOnSale' => $product->isOnSale(),
                        'stockQuantity' => $product->getStockQuantity(),
                        'status' => $product->getStatus(),
                        'subcategory_id' => $subcategory->getId(),
                        'subcategory_name' => $subcategory->getName()
                    ];
                    $productCount++;
                }
            }

            $serializedCategories[] = [
                'id' => $category->getId(),
                'name' => $category->getName(),
                'description' => $category->getDescription(),
                'subcategories' => $subcategories,
                'products' => $categoryProducts
            ];
        }

        return new JsonResponse($serializedCategories);
    }

    #[Route('/api/categories/sidebar', name: 'api_categories_sidebar', methods: ['GET'])]
    public function getCategoriesForSidebar(): JsonResponse
    {
        $categories = $this->entityManager
            ->getRepository(Category::class)
            ->findAll();

        $serializedCategories = [];
        foreach ($categories as $category) {
            $subcategories = [];
            $totalProductCount = 0;
            
            foreach ($category->getSubcategories() as $subcategory) {
                $productCount = $subcategory->getProducts()->count();
                $totalProductCount += $productCount;
                
                $subcategories[] = [
                    'id' => $subcategory->getId(),
                    'name' => $subcategory->getName(),
                    'description' => $subcategory->getDescription(),
                    'product_count' => $productCount
                ];
            }

            $serializedCategories[] = [
                'id' => $category->getId(),
                'name' => $category->getName(),
                'description' => $category->getDescription(),
                'subcategories' => $subcategories,
                'product_count' => $totalProductCount
            ];
        }

        return new JsonResponse($serializedCategories);
    }
}
