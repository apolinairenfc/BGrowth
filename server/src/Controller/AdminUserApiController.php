<?php

namespace App\Controller;

use App\Entity\User;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin/users')]
class AdminUserApiController extends AbstractController
{
    private function validateAdminToken(Request $request, TokenService $tokenService): ?User
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $tokenService->extractTokenFromHeader($authHeader);
        
        if (!$token) {
            return null;
        }

        return $tokenService->validateAdminToken($token);
    }

    #[Route('', name: 'api_admin_user_list', methods: ['GET'])]
    public function list(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        // Paramètres de recherche et pagination
        $search = $request->query->get('search');
        $role = $request->query->get('role');
        $page = max(1, (int)$request->query->get('page', 1));
        $limit = max(1, min(50, (int)$request->query->get('limit', 20)));
        $offset = ($page - 1) * $limit;

        $qb = $em->createQueryBuilder()
            ->select('u')
            ->from(User::class, 'u')
            ->orderBy('u.createdAt', 'DESC');

        // Recherche par email, prénom ou nom
        if ($search) {
            $qb->andWhere('LOWER(u.email) LIKE LOWER(:search) OR LOWER(u.firstname) LIKE LOWER(:search) OR LOWER(u.lastname) LIKE LOWER(:search)')
               ->setParameter('search', '%' . $search . '%');
        }

        // Filtre par rôle
        if ($role) {
            $qb->andWhere('JSON_CONTAINS(u.roles, :role) = 1')
               ->setParameter('role', '"ROLE_' . strtoupper($role) . '"');
        }

        // Compter le total
        $totalQb = clone $qb;
        $totalQb->select('COUNT(u.id)');
        $total = $totalQb->getQuery()->getSingleScalarResult();

        // Appliquer la pagination
        $qb->setFirstResult($offset)->setMaxResults($limit);
        $users = $qb->getQuery()->getResult();

        $data = [];
        foreach ($users as $userData) {
            $data[] = [
                'id' => $userData->getId(),
                'firstname' => $userData->getFirstname(),
                'lastname' => $userData->getLastname(),
                'email' => $userData->getEmail(),
                'phone' => $userData->getPhone(),
                'address' => $userData->getAddress(),
                'city' => $userData->getCity(),
                'postal_code' => $userData->getPostalCode(),
                'gender' => $userData->getGender(),
                'is_verified' => $userData->isVerified(),
                'created_at' => $userData->getCreatedAt()?->format('Y-m-d H:i:s'),
                'roles' => $userData->getRoles(),
                'orders_count' => $userData->getOrders()->count(),
                'reviews_count' => $userData->getReviews()->count()
            ];
        }

        return $this->json([
            'users' => $data,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => (int)$total,
                'total_pages' => ceil($total / $limit)
            ]
        ]);
    }

    #[Route('/{id}', name: 'api_admin_user_show', methods: ['GET'])]
    public function show(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $targetUser = $em->getRepository(User::class)->find($id);
        if (!$targetUser) {
            return new JsonResponse(['error' => 'Utilisateur introuvable'], 404);
        }

        // Récupérer les dernières commandes
        $recentOrders = [];
        foreach ($targetUser->getOrders()->slice(0, 5) as $order) {
            $recentOrders[] = [
                'id' => $order->getId(),
                'total_amount' => $order->getTotalAmount(),
                'status' => $order->getStatus(),
                'created_at' => $order->getCreatedAt()?->format('Y-m-d H:i:s')
            ];
        }

        return $this->json([
            'id' => $targetUser->getId(),
            'firstname' => $targetUser->getFirstname(),
            'lastname' => $targetUser->getLastname(),
            'email' => $targetUser->getEmail(),
            'phone' => $targetUser->getPhone(),
            'address' => $targetUser->getAddress(),
            'city' => $targetUser->getCity(),
            'postal_code' => $targetUser->getPostalCode(),
            'gender' => $targetUser->getGender(),
            'is_verified' => $targetUser->isVerified(),
            'created_at' => $targetUser->getCreatedAt()?->format('Y-m-d H:i:s'),
            'roles' => $targetUser->getRoles(),
            'orders_count' => $targetUser->getOrders()->count(),
            'reviews_count' => $targetUser->getReviews()->count(),
            'recent_orders' => $recentOrders
        ]);
    }

    #[Route('/{id}/roles', name: 'api_admin_user_update_roles', methods: ['PATCH'])]
    public function updateRoles(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $targetUser = $em->getRepository(User::class)->find($id);
        if (!$targetUser) {
            return new JsonResponse(['error' => 'Utilisateur introuvable'], 404);
        }

        $data = json_decode($request->getContent(), true);
        if (!isset($data['roles']) || !is_array($data['roles'])) {
            return new JsonResponse(['error' => 'Roles field required and must be an array'], 400);
        }

        // Valider les rôles
        $validRoles = ['ROLE_USER', 'ROLE_ADMIN'];
        $roles = [];
        foreach ($data['roles'] as $role) {
            if (in_array($role, $validRoles)) {
                $roles[] = $role;
            }
        }

        if (empty($roles)) {
            $roles = ['ROLE_USER']; // Par défaut
        }

        $targetUser->setRoles($roles);
        $em->persist($targetUser);
        $em->flush();

        return $this->json(['message' => 'Rôles mis à jour avec succès']);
    }

    #[Route('/{id}/verify', name: 'api_admin_user_verify', methods: ['PATCH'])]
    public function verify(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $targetUser = $em->getRepository(User::class)->find($id);
        if (!$targetUser) {
            return new JsonResponse(['error' => 'Utilisateur introuvable'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $isVerified = $data['is_verified'] ?? !$targetUser->isVerified();

        $targetUser->setIsVerified($isVerified);
        $em->persist($targetUser);
        $em->flush();

        $message = $isVerified ? 'Utilisateur vérifié' : 'Vérification de l\'utilisateur annulée';
        return $this->json(['message' => $message]);
    }

    #[Route('/{id}', name: 'api_admin_user_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        $targetUser = $em->getRepository(User::class)->find($id);
        if (!$targetUser) {
            return new JsonResponse(['error' => 'Utilisateur introuvable'], 404);
        }

        // Empêcher la suppression de son propre compte
        if ($targetUser->getId() === $user->getId()) {
            return new JsonResponse(['error' => 'Impossible de supprimer votre propre compte'], 400);
        }

        // Vérifier s'il y a des commandes associées
        if ($targetUser->getOrders()->count() > 0) {
            return new JsonResponse([
                'error' => 'Impossible de supprimer un utilisateur ayant des commandes'
            ], 400);
        }

        $em->remove($targetUser);
        $em->flush();

        return $this->json(['message' => 'Utilisateur supprimé avec succès']);
    }

    #[Route('/statistics', name: 'api_admin_user_statistics', methods: ['GET'])]
    public function statistics(Request $request, EntityManagerInterface $em, TokenService $tokenService): JsonResponse
    {
        $user = $this->validateAdminToken($request, $tokenService);
        if (!$user) {
            return new JsonResponse(['error' => 'Authentication required'], 401);
        }

        // Total des utilisateurs
        $totalUsers = $em->createQueryBuilder()
            ->select('COUNT(u.id)')
            ->from(User::class, 'u')
            ->getQuery()
            ->getSingleScalarResult();

        // Utilisateurs vérifiés
        $verifiedUsers = $em->createQueryBuilder()
            ->select('COUNT(u.id)')
            ->from(User::class, 'u')
            ->where('u.isVerified = true')
            ->getQuery()
            ->getSingleScalarResult();

        // Nouveaux utilisateurs ce mois
        $monthlyUsers = $em->createQueryBuilder()
            ->select('COUNT(u.id)')
            ->from(User::class, 'u')
            ->where('u.createdAt >= :start_of_month')
            ->setParameter('start_of_month', new \DateTime('first day of this month'))
            ->getQuery()
            ->getSingleScalarResult();

        // Utilisateurs par rôle
        $adminUsers = $em->createQueryBuilder()
            ->select('COUNT(u.id)')
            ->from(User::class, 'u')
            ->where('JSON_CONTAINS(u.roles, :role) = 1')
            ->setParameter('role', '"ROLE_ADMIN"')
            ->getQuery()
            ->getSingleScalarResult();

        return $this->json([
            'total_users' => (int)$totalUsers,
            'verified_users' => (int)$verifiedUsers,
            'monthly_users' => (int)$monthlyUsers,
            'admin_users' => (int)$adminUsers,
            'regular_users' => (int)$totalUsers - (int)$adminUsers
        ]);
    }
}
