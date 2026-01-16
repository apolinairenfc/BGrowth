<?php

namespace App\Controller;

use App\Repository\ProductRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class TestController extends AbstractController
{
    #[Route('/api/test', name: 'api_test', methods: ['GET'])]
    public function test(ProductRepository $productRepository): JsonResponse
    {
        try {
            // Récupérer un seul produit pour tester
            $product = $productRepository->findOneBy([]);
            
            if (!$product) {
                return new JsonResponse(['error' => 'Aucun produit trouvé']);
            }

            // Test 1: Vérifier si l'objet Product a bien la méthode getSubcategory
            $subcategory = $product->getSubcategory();
            
            $data = [
                'product_id' => $product->getId(),
                'product_name' => $product->getName(),
                'subcategory' => $subcategory ? $subcategory->getName() : null,
                'category' => $subcategory && $subcategory->getCategory() ? $subcategory->getCategory()->getName() : null,
                'test' => 'success'
            ];

            return new JsonResponse($data);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()], 500);
        }
    }
}
