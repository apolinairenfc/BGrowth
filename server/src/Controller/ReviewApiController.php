<?php

namespace App\Controller;

use App\Entity\Review;
use App\Entity\Product;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/reviews')]
class ReviewApiController extends AbstractController
{
    private function validateUserToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) return null;
        return $tokenService->validateToken($token);
    }

    #[Route('/product/{productId}', name: 'api_review_list_by_product', methods: ['GET'])]
    public function listByProduct(int $productId, EntityManagerInterface $em): JsonResponse
    {
        $product = $em->getRepository(Product::class)->find($productId);
        if (!$product) {
            return new JsonResponse(['error' => 'Produit introuvable'], 404);
        }

        $reviews = $em->getRepository(Review::class)->findBy(
            ['product' => $product], 
            ['createdAt' => 'DESC']
        );

        $data = [];
        $totalRating = 0;
        $ratingCounts = [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0];

        foreach ($reviews as $review) {
            $totalRating += $review->getRating();
            $ratingCounts[$review->getRating()]++;

            $data[] = [
                'id' => $review->getId(),
                'rating' => $review->getRating(),
                'comment' => $review->getComment(),
                'created_at' => $review->getCreatedAt()?->format('Y-m-d H:i:s'),
                'user' => [
                    'id' => $review->getUser()->getId(),
                    'firstname' => $review->getUser()->getFirstname(),
                    'lastname' => substr($review->getUser()->getLastname() ?? '', 0, 1) . '.'
                ]
            ];
        }

        $averageRating = count($reviews) > 0 ? round($totalRating / count($reviews), 1) : 0;

        return $this->json([
            'reviews' => $data,
            'statistics' => [
                'total_reviews' => count($reviews),
                'average_rating' => $averageRating,
                'rating_distribution' => $ratingCounts
            ]
        ]);
    }

    #[Route('', name: 'api_review_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return new JsonResponse(['error' => 'Invalid JSON data'], 400);
        }

        // Validation des données
        if (!isset($data['product_id']) || !isset($data['rating'])) {
            return new JsonResponse(['error' => 'product_id and rating are required'], 400);
        }

        $productId = (int)$data['product_id'];
        $rating = (int)$data['rating'];
        $comment = $data['comment'] ?? null;

        if ($rating < 1 || $rating > 5) {
            return new JsonResponse(['error' => 'Rating must be between 1 and 5'], 400);
        }

        $product = $em->getRepository(Product::class)->find($productId);
        if (!$product) {
            return new JsonResponse(['error' => 'Produit introuvable'], 404);
        }

        // Vérifier que l'utilisateur n'a pas déjà laissé un avis pour ce produit
        $existingReview = $em->getRepository(Review::class)->findOneBy([
            'user' => $user,
            'product' => $product
        ]);

        if ($existingReview) {
            return new JsonResponse(['error' => 'Vous avez déjà laissé un avis pour ce produit'], 400);
        }

        // Créer l'avis
        $review = new Review();
        $review->setUser($user);
        $review->setProduct($product);
        $review->setRating($rating);
        $review->setComment($comment);
        $review->setCreatedAt(new \DateTime());

        $em->persist($review);
        $em->flush();

        return $this->json([
            'message' => 'Avis créé avec succès',
            'review' => [
                'id' => $review->getId(),
                'rating' => $review->getRating(),
                'comment' => $review->getComment(),
                'created_at' => $review->getCreatedAt()->format('Y-m-d H:i:s')
            ]
        ], Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_review_update', methods: ['PUT'])]
    public function update(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $review = $em->getRepository(Review::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (!$review) {
            return new JsonResponse(['error' => 'Avis introuvable'], 404);
        }

        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return new JsonResponse(['error' => 'Invalid JSON data'], 400);
        }

        if (isset($data['rating'])) {
            $rating = (int)$data['rating'];
            if ($rating < 1 || $rating > 5) {
                return new JsonResponse(['error' => 'Rating must be between 1 and 5'], 400);
            }
            $review->setRating($rating);
        }

        if (isset($data['comment'])) {
            $review->setComment($data['comment']);
        }

        $em->persist($review);
        $em->flush();

        return $this->json(['message' => 'Avis modifié avec succès']);
    }

    #[Route('/{id}', name: 'api_review_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $review = $em->getRepository(Review::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (!$review) {
            return new JsonResponse(['error' => 'Avis introuvable'], 404);
        }

        $em->remove($review);
        $em->flush();

        return $this->json(['message' => 'Avis supprimé avec succès']);
    }

    #[Route('/user', name: 'api_review_list_by_user', methods: ['GET'])]
    public function listByUser(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) return new JsonResponse(['error' => 'Authentication required'], 401);

        $reviews = $em->getRepository(Review::class)->findBy(
            ['user' => $user], 
            ['createdAt' => 'DESC']
        );

        $data = [];
        foreach ($reviews as $review) {
            $product = $review->getProduct();
            $data[] = [
                'id' => $review->getId(),
                'rating' => $review->getRating(),
                'comment' => $review->getComment(),
                'created_at' => $review->getCreatedAt()?->format('Y-m-d H:i:s'),
                'product' => [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'image_url' => $product->getImageUrl()
                ]
            ];
        }

        return $this->json($data);
    }
}
