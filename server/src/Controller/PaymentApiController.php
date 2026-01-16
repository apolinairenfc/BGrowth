<?php

namespace App\Controller;

use App\Entity\CartItem;
use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Stripe\StripeClient;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/payments')]
class PaymentApiController extends AbstractController
{
    private function validateUserToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return null;
        }
        return $tokenService->validateToken($token);
    }

    #[Route('/create-intent', name: 'api_payment_create_intent', methods: ['POST'])]
    public function createIntent(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateUserToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $secretKey = $_ENV['STRIPE_SECRET_KEY'] ?? null;
        if (!$secretKey) {
            return new JsonResponse(['error' => 'Stripe secret key not configured'], 500);
        }

        $cartItems = $em->getRepository(CartItem::class)->findBy(['user' => $user]);
        if (empty($cartItems)) {
            return new JsonResponse(['error' => 'Panier vide'], 400);
        }

        $amount = 0;
        foreach ($cartItems as $item) {
            $product = $item->getProduct();
            $variant = $item->getVariant();
            $price = (float)($variant?->getPriceOverride() ?? $product->getPrice());
            $amount += $price * $item->getQuantity();
        }

        $payload = json_decode($request->getContent(), true) ?? [];
        $shippingTotal = (float)($payload['shipping_total'] ?? 0);
        if ($shippingTotal < 0) {
            return new JsonResponse(['error' => 'Montant livraison invalide'], 400);
        }

        $amount += $shippingTotal;

        $amountCents = (int)round($amount * 100);
        if ($amountCents <= 0) {
            return new JsonResponse(['error' => 'Montant invalide'], 400);
        }

        $stripe = new StripeClient($secretKey);
        $intent = $stripe->paymentIntents->create([
            'amount' => $amountCents,
            'currency' => 'eur',
            'automatic_payment_methods' => ['enabled' => true],
            'metadata' => [
                'user_id' => (string)$user->getId(),
                'email' => $user->getEmail()
            ]
        ]);

        return $this->json([
            'client_secret' => $intent->client_secret
        ]);
    }
}
