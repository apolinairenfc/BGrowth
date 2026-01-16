<?php

namespace App\Service\Shipping;

use App\Entity\ShippingRule;
use Doctrine\ORM\EntityManagerInterface;

class ShippingRulesService
{
    public function __construct(
        private EntityManagerInterface $entityManager
    ) {
    }

    public function applyRules(array $rates, string $country, float $cartSubtotal): array
    {
        $activeRules = $this->entityManager->getRepository(ShippingRule::class)
            ->findBy(['isActive' => true]);

        $countryRules = array_filter($activeRules, fn (ShippingRule $rule) => $this->countryMatches($rule, $country));
        $filtered = [];

        foreach ($rates as $rate) {
            $carrier = strtolower((string)($rate['carrier'] ?? ''));
            $service = strtolower((string)($rate['service'] ?? ''));

            $matchingRules = array_filter($countryRules, fn (ShippingRule $rule) => $this->rateAllowed($rule, $carrier, $service));
            if (empty($matchingRules) && !empty($countryRules)) {
                continue;
            }

            $rule = $this->resolveRule($matchingRules, $country, $carrier, $service);

            $marginPercent = $rule ? $rule->getMarginPercent() : 10.0;
            $freeThreshold = $rule ? $rule->getFreeShippingThreshold() : 50.0;

            $originalAmount = (float)($rate['amount'] ?? 0);
            $amount = $originalAmount * (1 + ($marginPercent / 100));
            $amount = round($amount, 2);

            $isFree = $cartSubtotal >= $freeThreshold;
            if ($isFree) {
                $amount = 0.0;
            }

            $filtered[] = [
                'rate_id' => $rate['rate_id'] ?? null,
                'carrier' => $carrier,
                'service' => $service,
                'amount' => $amount,
                'currency' => $rate['currency'] ?? 'EUR',
                'est_days' => $rate['est_days'] ?? null,
                'is_free' => $isFree,
                'original_amount' => $originalAmount,
            ];
        }

        usort($filtered, static fn ($a, $b) => $a['amount'] <=> $b['amount']);

        if (empty($filtered) && !empty($rates)) {
            $fallback = array_slice($rates, 0, 3);
            foreach ($fallback as $rate) {
                $filtered[] = [
                    'rate_id' => $rate['rate_id'] ?? null,
                    'carrier' => strtolower((string)($rate['carrier'] ?? '')),
                    'service' => strtolower((string)($rate['service'] ?? '')),
                    'amount' => (float)($rate['amount'] ?? 0),
                    'currency' => $rate['currency'] ?? 'EUR',
                    'est_days' => $rate['est_days'] ?? null,
                    'is_free' => false,
                    'original_amount' => (float)($rate['amount'] ?? 0),
                ];
            }
        }

        return $filtered;
    }

    public function resolveRule(array $rules, string $country, string $carrier, string $service): ?ShippingRule
    {
        $bestRule = null;
        $bestScore = -1;

        foreach ($rules as $rule) {
            $score = $rule->getSpecificityScore();
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestRule = $rule;
            }
        }

        return $bestRule;
    }

    private function countryMatches(ShippingRule $rule, string $country): bool
    {
        $countries = $rule->getCountriesWhitelist();
        if (!empty($countries) && !in_array($country, array_map('strtoupper', $countries), true)) {
            return false;
        }

        return true;
    }

    private function rateAllowed(ShippingRule $rule, string $carrier, string $service): bool
    {
        $carriers = $rule->getCarriersWhitelist();
        if (!empty($carriers) && !in_array($carrier, array_map('strtolower', $carriers), true)) {
            return false;
        }

        $services = $rule->getServicesWhitelist();
        if (!empty($services) && !in_array($service, array_map('strtolower', $services), true)) {
            return false;
        }

        return true;
    }
}
