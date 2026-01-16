<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class SimpleTestController extends AbstractController
{
    #[Route('/api/simple-test', name: 'api_simple_test', methods: ['GET'])]
    public function simpleTest(): JsonResponse
    {
        return new JsonResponse(['message' => 'Test simple réussi']);
    }
}
