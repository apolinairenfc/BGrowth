<?php

namespace App\Controller;

use App\Entity\ShippingRule;
use App\Service\TokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Symfony\Component\Validator\Constraints as Assert;

#[Route('/api/admin/shipping-rules')]
class AdminShippingRulesController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private TokenService $tokenService,
        private ValidatorInterface $validator
    ) {
    }

    #[Route('', name: 'admin_shipping_rules_list', methods: ['GET'])]
    public function list(Request $request): JsonResponse
    {
        if (!$this->isAdmin($request)) {
            return new JsonResponse(['error' => 'Admin authentication required'], 401);
        }

        $rules = $this->entityManager->getRepository(ShippingRule::class)->findAll();
        $data = [];

        foreach ($rules as $rule) {
            $data[] = $this->serializeRule($rule);
        }

        return new JsonResponse($data);
    }

    #[Route('', name: 'admin_shipping_rules_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        if (!$this->isAdmin($request)) {
            return new JsonResponse(['error' => 'Admin authentication required'], 401);
        }

        $payload = json_decode($request->getContent(), true) ?? [];
        $errors = $this->validateRulePayload($payload);
        if (!empty($errors)) {
            return new JsonResponse(['errors' => $errors], 422);
        }

        $rule = new ShippingRule();
        $this->applyRulePayload($rule, $payload);
        $this->entityManager->persist($rule);
        $this->entityManager->flush();

        return new JsonResponse($this->serializeRule($rule), 201);
    }

    #[Route('/{id}', name: 'admin_shipping_rules_update', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        if (!$this->isAdmin($request)) {
            return new JsonResponse(['error' => 'Admin authentication required'], 401);
        }

        $rule = $this->entityManager->getRepository(ShippingRule::class)->find($id);
        if (!$rule) {
            return new JsonResponse(['error' => 'Rule not found'], 404);
        }

        $payload = json_decode($request->getContent(), true) ?? [];
        $errors = $this->validateRulePayload($payload, true);
        if (!empty($errors)) {
            return new JsonResponse(['errors' => $errors], 422);
        }

        $this->applyRulePayload($rule, $payload);
        $this->entityManager->persist($rule);
        $this->entityManager->flush();

        return new JsonResponse($this->serializeRule($rule));
    }

    #[Route('/{id}', name: 'admin_shipping_rules_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request): JsonResponse
    {
        if (!$this->isAdmin($request)) {
            return new JsonResponse(['error' => 'Admin authentication required'], 401);
        }

        $rule = $this->entityManager->getRepository(ShippingRule::class)->find($id);
        if (!$rule) {
            return new JsonResponse(['error' => 'Rule not found'], 404);
        }

        $this->entityManager->remove($rule);
        $this->entityManager->flush();

        return new JsonResponse(['status' => 'deleted']);
    }

    private function isAdmin(Request $request): bool
    {
        $authHeader = $request->headers->get('Authorization');
        $token = $this->tokenService->extractTokenFromHeader($authHeader);
        if (!$token) {
            return false;
        }

        return (bool)$this->tokenService->validateAdminToken($token);
    }

    private function validateRulePayload(array $payload, bool $partial = false): array
    {
        $errors = [];

        $constraint = new Assert\Collection([
            'is_active' => new Assert\Optional([new Assert\Type('bool')]),
            'countries_whitelist' => new Assert\Optional([new Assert\Type('array')]),
            'carriers_whitelist' => new Assert\Optional([new Assert\Type('array')]),
            'services_whitelist' => new Assert\Optional([new Assert\Type('array')]),
            'margin_percent' => new Assert\Optional([new Assert\Type('numeric')]),
            'free_shipping_threshold' => new Assert\Optional([new Assert\Type('numeric')]),
        ]);

        $violations = $this->validator->validate($payload, $constraint);
        foreach ($violations as $violation) {
            $errors[] = $violation->getPropertyPath() . ': ' . $violation->getMessage();
        }

        if (!$partial && empty($payload)) {
            $errors[] = 'Payload required';
        }

        return $errors;
    }

    private function applyRulePayload(ShippingRule $rule, array $payload): void
    {
        if (array_key_exists('is_active', $payload)) {
            $rule->setIsActive((bool)$payload['is_active']);
        }

        if (array_key_exists('countries_whitelist', $payload)) {
            $rule->setCountriesWhitelist($payload['countries_whitelist']);
        }

        if (array_key_exists('carriers_whitelist', $payload)) {
            $rule->setCarriersWhitelist($payload['carriers_whitelist']);
        }

        if (array_key_exists('services_whitelist', $payload)) {
            $rule->setServicesWhitelist($payload['services_whitelist']);
        }

        if (array_key_exists('margin_percent', $payload)) {
            $rule->setMarginPercent((float)$payload['margin_percent']);
        }

        if (array_key_exists('free_shipping_threshold', $payload)) {
            $rule->setFreeShippingThreshold((float)$payload['free_shipping_threshold']);
        }
    }

    private function serializeRule(ShippingRule $rule): array
    {
        return [
            'id' => $rule->getId(),
            'is_active' => $rule->isActive(),
            'countries_whitelist' => $rule->getCountriesWhitelist(),
            'carriers_whitelist' => $rule->getCarriersWhitelist(),
            'services_whitelist' => $rule->getServicesWhitelist(),
            'margin_percent' => $rule->getMarginPercent(),
            'free_shipping_threshold' => $rule->getFreeShippingThreshold(),
            'specificity_score' => $rule->getSpecificityScore(),
        ];
    }
}
