<?php

namespace App\Service\Shipping;

use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;

class PackingService
{
    private float $maxParcelWeightKg;
    private array $defaultDimensions;

    public function __construct(
        private ShippingEstimator $estimator,
        ParameterBagInterface $parameterBag
    ) {
        $shipping = $parameterBag->get('shipping');
        $this->maxParcelWeightKg = (float)$shipping['max_parcel_weight_kg'];
        $this->defaultDimensions = $shipping['defaults']['dimensions_cm'];
    }

    public function buildParcels(array $items, string $strategy): array
    {
        $estimatedItems = [];
        $totalWeight = 0.0;

        foreach ($items as $item) {
            $productName = (string)($item['product_name'] ?? '');
            $quantity = (int)($item['quantity'] ?? 0);
            $estimate = $this->estimator->estimateItem(
                $productName,
                $quantity,
                $item['variant_label'] ?? null,
                isset($item['variant_id']) ? (int)$item['variant_id'] : null
            );
            $estimatedItems[] = $estimate;
            $totalWeight += $estimate['weight_kg'] * $quantity;
        }

        $totalWeight = max($totalWeight, 0.1);
        $parcels = [];

        if ($strategy === 'single_parcel') {
            $parcels[] = $this->formatParcel($totalWeight, $this->defaultDimensions);
        } else {
            $count = (int)ceil($totalWeight / $this->maxParcelWeightKg);
            $count = max($count, 1);
            $parcelWeight = round($totalWeight / $count, 2);

            for ($i = 0; $i < $count; $i++) {
                $parcels[] = $this->formatParcel($parcelWeight, $this->defaultDimensions);
            }
        }

        return [
            'parcels' => $parcels,
            'estimated_items' => $estimatedItems,
            'total_weight' => round($totalWeight, 2),
        ];
    }

    private function formatParcel(float $weightKg, array $dimensions): array
    {
        return [
            'length' => (string)$dimensions['length'],
            'width' => (string)$dimensions['width'],
            'height' => (string)$dimensions['height'],
            'distance_unit' => 'cm',
            'weight' => (string)max($weightKg, 0.1),
            'mass_unit' => 'kg',
        ];
    }
}
