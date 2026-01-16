<?php

/**
 * =====================================================
 * CONTRÔLEUR PRODUITS - ENDPOINT PUBLIC
 * =====================================================
 * Gère l'affichage public des produits avec filtres avancés
 * Endpoint: /products (utilisé par le frontend React)
 * Fonctionnalités: recherche, filtres, tri, pagination
 * =====================================================
 */

namespace App\Controller;

use App\Entity\Product;
use App\Entity\Category;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;

final class ProductController extends AbstractController
{
    #[Route('/api/products/suggest', name: 'api_products_suggest', methods: ['GET'])]
    public function suggest(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $query = trim((string)$request->query->get('q', ''));
        $limit = max(1, min(10, (int)$request->query->get('limit', 6)));

        if (mb_strlen($query) < 2) {
            return new JsonResponse([]);
        }

        $qb = $em->createQueryBuilder()
            ->select('p')
            ->from(Product::class, 'p')
            ->andWhere('LOWER(p.name) LIKE LOWER(:query)')
            ->andWhere('p.status = :status')
            ->setParameter('query', '%' . $query . '%')
            ->setParameter('status', Product::STATUS_AVAILABLE)
            ->orderBy('p.viewCount', 'DESC')
            ->addOrderBy('p.name', 'ASC')
            ->setMaxResults($limit);

        $products = $qb->getQuery()->getResult();
        $data = [];

        foreach ($products as $product) {
            $data[] = [
                'id' => $product->getId(),
                'name' => $product->getName(),
                'price' => $product->getPrice(),
                'image_url' => $product->getImageUrl(),
            ];
        }

        return new JsonResponse($data);
    }

    /**
     * Liste tous les produits avec filtres et pagination
     * 
     * Paramètres acceptés:
     * - name: recherche dans le nom (LIKE)
     * - category: filtre par ID de catégorie
     * - subcategory: filtre par ID de sous-catégorie (prioritaire)
     * - sort: tri (name_asc, name_desc, price_asc, price_desc, created_at_desc, popular)
     * - page: numéro de page (défaut: 1)
     * - limit: nombre d'éléments par page (défaut: 20, max: 50)
     * 
     * @param Request $request
     * @param EntityManagerInterface $em
     * @return JsonResponse
     */
    #[Route('/products', name: 'product_list', methods: ['GET'])]
    public function index(Request $request, EntityManagerInterface $em): JsonResponse
    {
        // Récupération et validation des paramètres de requête
        $name = $request->query->get('name');
        $category = $request->query->get('category');
        $subcategory = $request->query->get('subcategory');
        $sort = $request->query->get('sort', 'created_at_desc');
        $page = max(1, (int)$request->query->get('page', 1));
        $limit = max(1, min(50, (int)$request->query->get('limit', 20))); // Limite maximale de sécurité
        $offset = ($page - 1) * $limit;

        // Construction de la requête base avec jointures optimisées
        $qb = $em->createQueryBuilder()
            ->select('p', 's', 'c')  // Sélection avec jointures pour éviter N+1
            ->from(Product::class, 'p')
            ->leftJoin('p.subcategory', 's')
            ->leftJoin('s.category', 'c');

        // === FILTRES DE RECHERCHE ===
        
        // Filtre par nom (recherche partielle insensible à la casse)
        if ($name) {
            $qb->andWhere('LOWER(p.name) LIKE LOWER(:name)')
                ->setParameter('name', '%' . $name . '%');
        }

        // Filtre par sous-catégorie (prioritaire sur catégorie principale)
        if ($subcategory) {
            if (is_numeric($subcategory)) {
                $qb->andWhere('s.id = :subcategory')
                    ->setParameter('subcategory', $subcategory);
            }
        }
        // Filtre par catégorie principale (seulement si pas de sous-catégorie spécifiée)
        elseif ($category) {
            if (is_numeric($category)) {
                // Recherche par ID de catégorie
                $qb->andWhere('c.id = :category')
                    ->setParameter('category', $category);
            } else {
                // Recherche par nom de catégorie
                $qb->andWhere('LOWER(c.name) LIKE LOWER(:categoryName)')
                    ->setParameter('categoryName', '%' . $category . '%');
            }
        }

        // Tri
        switch ($sort) {
            case 'name_asc':
                $qb->orderBy('p.name', 'ASC');
                break;
            case 'name_desc':
                $qb->orderBy('p.name', 'DESC');
                break;
            case 'price_asc':
                $qb->orderBy('p.price', 'ASC');
                break;
            case 'price_desc':
                $qb->orderBy('p.price', 'DESC');
                break;
            case 'created_at_asc':
                $qb->orderBy('p.createdAt', 'ASC');
                break;
            case 'created_at_desc':
                $qb->orderBy('p.createdAt', 'DESC');
                break;
            case 'popular':
                $qb->orderBy('p.viewCount', 'DESC');
                break;
            default:
                $qb->orderBy('p.createdAt', 'DESC'); // Par défaut : plus récents en premier
        }

        // Compter le total pour la pagination
        $totalQb = clone $qb;
        $totalQb->select('COUNT(DISTINCT p.id)');
        $total = $totalQb->getQuery()->getSingleScalarResult();

        // Appliquer la pagination
        $qb->setFirstResult($offset)->setMaxResults($limit);
        $products = $qb->getQuery()->getResult();

        $data = [];
        foreach ($products as $product) {
            $variants = $product->getVariants();
            $hasVariants = $variants->count() > 0;
            $variantType = $hasVariants ? $variants->first()->getType() : null;
            $data[] = [
                'id' => $product->getId(),
                'name' => $product->getName(),
                'description' => $product->getDescription(),
                'price' => $product->getPrice(),
                'stock_quantity' => $product->getStockQuantity(),
                'status' => $product->getStatus(),
                'image_url' => $product->getImageUrl(),
                'created_at' => $product->getCreatedAt()?->format('Y-m-d H:i:s'),
                'is_on_sale' => $product->isOnSale(),
                'weight' => $product->getWeight(),
                'gender' => $product->getGender(),
                'view_count' => $product->getViewCount(),
                'has_variants' => $hasVariants,
                'variant_type' => $variantType,
                'subcategory' => $product->getSubcategory() ? [
                    'id' => $product->getSubcategory()->getId(),
                    'name' => $product->getSubcategory()->getName(),
                    'category' => $product->getSubcategory()->getCategory() ? [
                        'id' => $product->getSubcategory()->getCategory()->getId(),
                        'name' => $product->getSubcategory()->getCategory()->getName()
                    ] : null
                ] : null,
            ];
        }

        return $this->json([
            'products' => $data,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => (int)$total,
                'total_pages' => ceil($total / $limit),
                'has_next' => $page < ceil($total / $limit),
                'has_prev' => $page > 1
            ],
            'filters' => [
                'name' => $name,
                'category' => $category,
                'subcategory' => $subcategory,
                'sort' => $sort
            ]
        ]);
    }

    #[Route('/categories', name: 'category_list', methods: ['GET'])]
    public function listCategories(EntityManagerInterface $em): JsonResponse
    {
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
                'products_count' => $productsCount
            ];
        }

        return $this->json($data);
    }

    #[Route('/products/{id}', name: 'product_show', methods: ['GET'])]
    public function show(int $id, EntityManagerInterface $em): JsonResponse
    {
        $product = $em->getRepository(Product::class)->find($id);

        if (!$product) {
            return $this->json(['message' => 'Produit introuvable'], Response::HTTP_NOT_FOUND);
        }

        // Incrémenter le compteur de vues
        $product->incrementViewCount();
        $em->persist($product);
        $em->flush();

        $variantsData = [];
        $totalVariantStock = 0;
        foreach ($product->getVariants() as $variant) {
            $totalVariantStock += $variant->getStockQuantity();
            $variantsData[] = [
                'id' => $variant->getId(),
                'type' => $variant->getType(),
                'value' => $variant->getValue(),
                'stock_quantity' => $variant->getStockQuantity(),
                'price' => $variant->getPriceOverride() ?? $product->getPrice(),
            ];
        }

        return $this->json([
            'id' => $product->getId(),
            'name' => $product->getName(),
            'description' => $product->getDescription(),
            'price' => $product->getPrice(),
            'stock_quantity' => $variantsData ? $totalVariantStock : $product->getStockQuantity(),
            'status' => $product->getStatus(),
            'image_url' => $product->getImageUrl(),
            'created_at' => $product->getCreatedAt()?->format('Y-m-d H:i:s'),
            'is_on_sale' => $product->isOnSale(),
            'weight' => $product->getWeight(),
            'gender' => $product->getGender(),
            'view_count' => $product->getViewCount(),
            'variants' => $variantsData,
            'subcategory' => $product->getSubcategory() ? [
                'id' => $product->getSubcategory()->getId(),
                'name' => $product->getSubcategory()->getName(),
                'category' => $product->getSubcategory()->getCategory() ? [
                    'id' => $product->getSubcategory()->getCategory()->getId(),
                    'name' => $product->getSubcategory()->getCategory()->getName()
                ] : null
            ] : null,
        ]);
    }
}
