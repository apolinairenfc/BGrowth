<?php

namespace App\Service;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

class TokenService
{
    private const TOKEN_EXPIRY = 86400; // 24 heures
    private array $blacklistedTokens = []; // En production, utiliser Redis ou DB

    public function __construct(
        private EntityManagerInterface $entityManager
    ) {}

    /**
     * Génère un token pour l'utilisateur
     */
    public function generateToken(User $user): string
    {
        $timestamp = time();
        $salt = bin2hex(random_bytes(16));
        $roles = implode(',', $user->getRoles()); // Convertir le tableau en string
        $tokenData = $user->getEmail() . ':' . $roles . ':' . $timestamp . ':' . $salt;
        
        return base64_encode($tokenData);
    }

    /**
     * Valide un token et retourne l'utilisateur s'il est valide
     */
    public function validateToken(string $token): ?User
    {
        if (in_array($token, $this->blacklistedTokens)) {
            return null;
        }

        $decoded = base64_decode($token);
        $parts = explode(':', $decoded);
        
        if (count($parts) !== 4) {
            return null;
        }

        [$email, $role, $timestamp, $salt] = $parts;
        
        // Vérifier l'expiration
        if (time() - (int)$timestamp > self::TOKEN_EXPIRY) {
            return null;
        }

        // Récupérer l'utilisateur
        $user = $this->entityManager->getRepository(User::class)->findOneBy(['email' => $email]);
        
        if (!$user || implode(',', $user->getRoles()) !== $role) {
            return null;
        }

        return $user;
    }

    /**
     * Valide qu'un utilisateur a le rôle ADMIN
     */
    public function validateAdminToken(string $token): ?User
    {
        $user = $this->validateToken($token);
        
        if (!$user || !in_array('ROLE_ADMIN', $user->getRoles())) {
            return null;
        }

        return $user;
    }

    /**
     * Extrait le token du header Authorization
     */
    public function extractTokenFromHeader(?string $authHeader): ?string
    {
        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            return null;
        }

        return substr($authHeader, 7);
    }

    /**
     * Ajoute un token à la blacklist (logout)
     */
    public function blacklistToken(string $token): void
    {
        $this->blacklistedTokens[] = $token;
        // TODO: En production, sauvegarder dans Redis ou DB
    }

    /**
     * Vérifie si un token est blacklisté
     */
    public function isTokenBlacklisted(string $token): bool
    {
        return in_array($token, $this->blacklistedTokens);
    }
}
