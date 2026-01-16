<?php

namespace App\Controller;

use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[Route('/api/me')]
class ProfileApiController extends AbstractController
{
    #[Route('', name: 'api_me_show', methods: ['GET'])]
    public function show(Request $request, TokenService $tokenService): JsonResponse
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return new JsonResponse(['error' => 'Token manquant'], 401);
        }

        $user = $tokenService->validateToken($token);
        if (!$user) {
            return new JsonResponse(['error' => 'Token invalide ou expiré'], 401);
        }

        return new JsonResponse([
            'id' => $user->getId(),
            'firstname' => $user->getFirstname(),
            'lastname' => $user->getLastname(),
            'email' => $user->getEmail(),
            'roles' => $user->getRoles(),
        ]);
    }

    #[Route('', name: 'api_me_update', methods: ['PATCH'])]
    public function update(
        Request $request,
        TokenService $tokenService,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return new JsonResponse(['error' => 'Token manquant'], 401);
        }

        $user = $tokenService->validateToken($token);
        if (!$user) {
            return new JsonResponse(['error' => 'Token invalide ou expiré'], 401);
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return new JsonResponse(['error' => 'Payload invalide'], 400);
        }

        $currentPassword = $data['current_password'] ?? null;
        if (!$currentPassword || !is_string($currentPassword)) {
            return new JsonResponse(['error' => 'Mot de passe actuel requis'], 422);
        }

        if (!$passwordHasher->isPasswordValid($user, $currentPassword)) {
            return new JsonResponse(['error' => 'Mot de passe actuel incorrect'], 401);
        }

        $firstname = isset($data['firstname']) ? trim((string)$data['firstname']) : null;
        $lastname = isset($data['lastname']) ? trim((string)$data['lastname']) : null;
        $email = isset($data['email']) ? trim((string)$data['email']) : null;

        $errors = [];
        if ($firstname !== null && $firstname === '') {
            $errors[] = 'Le prénom est requis';
        }
        if ($lastname !== null && $lastname === '') {
            $errors[] = 'Le nom de famille est requis';
        }
        if ($email !== null) {
            if ($email === '') {
                $errors[] = "L'email est requis";
            } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors[] = "L'email n'est pas valide";
            }
        }

        if ($errors) {
            return new JsonResponse(['errors' => $errors], 422);
        }

        if ($email && $email !== $user->getEmail()) {
            $existing = $entityManager->getRepository(User::class)->findOneBy(['email' => $email]);
            if ($existing) {
                return new JsonResponse(['error' => 'Cet email est déjà utilisé'], 409);
            }
            $user->setEmail($email);
        }

        if ($firstname !== null) {
            $user->setFirstname($firstname);
        }
        if ($lastname !== null) {
            $user->setLastname($lastname);
        }

        $entityManager->persist($user);
        $entityManager->flush();

        return new JsonResponse([
            'message' => 'Profil mis à jour',
            'user' => [
                'id' => $user->getId(),
                'firstname' => $user->getFirstname(),
                'lastname' => $user->getLastname(),
                'email' => $user->getEmail(),
                'roles' => $user->getRoles(),
            ],
        ]);
    }
}
