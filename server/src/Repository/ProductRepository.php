<?php

namespace App\Repository;

use App\Entity\Category;
use App\Entity\Product;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Product>
 */
class ProductRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Product::class);
    }

    /**
     * Récupère les produits les plus vus
     */
    public function findMostViewed(int $limit = 3): array
    {
        return $this->createQueryBuilder('p')
            ->leftJoin('p.subcategory', 's')
            ->where('p.status = :status')
            ->setParameter('status', 'available')
            ->orderBy('p.viewCount', 'DESC')
            ->addOrderBy('p.id', 'ASC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    /**
     * Récupère les produits les plus vus d'une catégorie parent (via les sous-catégories)
     */
    public function findMostViewedByCategory(int $categoryId, int $limit = 3): array
    {
        return $this->createQueryBuilder('p')
            ->leftJoin('p.subcategory', 's')
            ->leftJoin('s.category', 'c')
            ->where('p.status = :status')
            ->andWhere('c.id = :categoryId')
            ->setParameter('status', 'available')
            ->setParameter('categoryId', $categoryId)
            ->orderBy('p.viewCount', 'DESC')
            ->addOrderBy('p.id', 'ASC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    /**
     * Récupère les catégories avec leurs produits les plus vus
     */
    public function findTopProductsByParentCategories(int $limitPerCategory = 3): array
    {
        $categories = $this->getEntityManager()
            ->getRepository(Category::class)
            ->findAll();

        $data = [];
        foreach ($categories as $category) {
            $products = $this->findMostViewedByCategory($category->getId(), $limitPerCategory);
            $serializedProducts = [];

            foreach ($products as $product) {
                $serializedProducts[] = [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'description' => $product->getDescription(),
                    'price' => $product->getPrice(),
                    'imageUrl' => $product->getImageUrl(),
                    'view_count' => $product->getViewCount()
                ];
            }

            $data[] = [
                'id' => $category->getId(),
                'name' => $category->getName(),
                'description' => $category->getDescription(),
                'products' => $serializedProducts
            ];
        }

        return $data;
    }

//    /**
//     * @return Product[] Returns an array of Product objects
//     */
//    public function findByExampleField($value): array
//    {
//        return $this->createQueryBuilder('p')
//            ->andWhere('p.exampleField = :val')
//            ->setParameter('val', $value)
//            ->orderBy('p.id', 'ASC')
//            ->setMaxResults(10)
//            ->getQuery()
//            ->getResult()
//        ;
//    }

//    public function findOneBySomeField($value): ?Product
//    {
//        return $this->createQueryBuilder('p')
//            ->andWhere('p.exampleField = :val')
//            ->setParameter('val', $value)
//            ->getQuery()
//            ->getOneOrNullResult()
//        ;
//    }
}
