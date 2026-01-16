<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'shipping_methods')]
class ShippingMethod
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $name = null;

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $country = null;

    #[ORM\Column(name: 'base_price', type: 'decimal', precision: 10, scale: 2, nullable: true)]
    private ?string $basePrice = null;

    #[ORM\Column(name: 'per_kg_price', type: 'decimal', precision: 10, scale: 2, nullable: true)]
    private ?string $perKgPrice = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(?string $name): static
    {
        $this->name = $name;
        return $this;
    }

    public function getCountry(): ?string
    {
        return $this->country;
    }

    public function setCountry(?string $country): static
    {
        $this->country = $country;
        return $this;
    }

    public function getBasePrice(): ?string
    {
        return $this->basePrice;
    }

    public function setBasePrice(?string $basePrice): static
    {
        $this->basePrice = $basePrice;
        return $this;
    }

    public function getPerKgPrice(): ?string
    {
        return $this->perKgPrice;
    }

    public function setPerKgPrice(?string $perKgPrice): static
    {
        $this->perKgPrice = $perKgPrice;
        return $this;
    }
}
