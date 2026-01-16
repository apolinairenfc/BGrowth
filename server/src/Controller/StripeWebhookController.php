<?php

namespace App\Controller;

use App\Entity\Order;
use Doctrine\ORM\EntityManagerInterface;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/stripe/webhook')]
class StripeWebhookController extends AbstractController
{
    #[Route('', name: 'api_stripe_webhook', methods: ['POST'])]
    public function handle(Request $request, EntityManagerInterface $em): Response
    {
        $payload = $request->getContent();
        $sigHeader = $request->headers->get('Stripe-Signature');
        $secret = $_ENV['STRIPE_WEBHOOK_SECRET'] ?? null;

        if (!$secret) {
            return new Response('Webhook secret not configured', Response::HTTP_BAD_REQUEST);
        }

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (SignatureVerificationException $e) {
            return new Response('Invalid signature', Response::HTTP_BAD_REQUEST);
        } catch (\UnexpectedValueException $e) {
            return new Response('Invalid payload', Response::HTTP_BAD_REQUEST);
        }

        if ($event->type === 'payment_intent.succeeded') {
            $paymentIntent = $event->data->object;
            $paymentIntentId = $paymentIntent->id ?? null;

            if ($paymentIntentId) {
                $order = $em->getRepository(Order::class)->findOneBy([
                    'paymentIntentId' => $paymentIntentId
                ]);

                if ($order && $order->getStatus() !== Order::STATUS_PAID) {
                    $order->setStatus(Order::STATUS_PAID);
                    $order->setUpdatedAt(new \DateTime());
                    $em->persist($order);
                    $em->flush();
                }
            }
        }

        return new Response('ok', Response::HTTP_OK);
    }
}
