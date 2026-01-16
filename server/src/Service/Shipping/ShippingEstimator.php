<?php

namespace App\Service\Shipping;

use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;

class ShippingEstimator
{
    private float $defaultWeightKg;
    private array $defaultDimensions;

    public function __construct(ParameterBagInterface $parameterBag)
    {
        $shipping = $parameterBag->get('shipping');
        $this->defaultWeightKg = (float)$shipping['defaults']['weight_kg'];
        $this->defaultDimensions = $shipping['defaults']['dimensions_cm'];
    }

    public function estimateItem(string $productName, int $quantity, ?string $variantLabel = null, ?int $variantId = null): array
    {
        $normalized = mb_strtolower($productName);

        $matches = [
            ['pattern' => '/t-?shirt|tee|shirt/', 'weight' => 0.2, 'dims' => ['length' => 30, 'width' => 25, 'height' => 2]],
            ['pattern' => '/hoodie|sweat/', 'weight' => 0.7, 'dims' => ['length' => 35, 'width' => 30, 'height' => 6]],
            ['pattern' => '/jean|pantalon/', 'weight' => 0.6, 'dims' => ['length' => 35, 'width' => 30, 'height' => 5]],
            ['pattern' => '/chaussure|sneaker/', 'weight' => 1.0, 'dims' => ['length' => 35, 'width' => 25, 'height' => 12]],
            ['pattern' => '/casque/', 'weight' => 0.4, 'dims' => ['length' => 20, 'width' => 18, 'height' => 12]],
            ['pattern' => '/pc|laptop|ordinateur/', 'weight' => 2.2, 'dims' => ['length' => 40, 'width' => 30, 'height' => 8]],
            ['pattern' => '/iphone|smartphone|t(?:e|\\x{00e9})l(?:e|\\x{00e9})phone/u', 'weight' => 0.25, 'dims' => ['length' => 18, 'width' => 10, 'height' => 5]],
            ['pattern' => '/livre|book/', 'weight' => 0.5, 'dims' => ['length' => 25, 'width' => 18, 'height' => 4]],
        ];

        $weight = $this->defaultWeightKg;
        $dims = $this->defaultDimensions;

        foreach ($matches as $rule) {
            if (preg_match($rule['pattern'], $normalized)) {
                $weight = $rule['weight'];
                $dims = $rule['dims'];
                break;
            }
        }

        return [
            'product_name' => $productName,
            'quantity' => $quantity,
            'weight_kg' => $weight,
            'dimensions_cm' => $dims,
            'variant_label' => $variantLabel,
            'variant_id' => $variantId,
        ];
    }
}
