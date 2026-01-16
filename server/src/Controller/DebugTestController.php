<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class DebugTestController extends AbstractController
{
    #[Route('/api/debug/simple', name: 'api_debug_simple', methods: ['GET'])]
    public function simple(): JsonResponse
    {
        return new JsonResponse(['status' => 'ok', 'message' => 'Debug endpoint works']);
    }
}
