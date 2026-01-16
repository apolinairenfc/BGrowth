<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'shipping_rules')]
#[ORM\HasLifecycleCallbacks]
class ShippingRule
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(name: 'is_active', type: 'boolean', options: ['default' => true])]
    private bool $isActive = true;

    #[ORM\Column(name: 'countries_whitelist', type: 'json', nullable: true)]
    private ?array $countriesWhitelist = null;

    #[ORM\Column(name: 'carriers_whitelist', type: 'json', nullable: true)]
    private ?array $carriersWhitelist = null;

    #[ORM\Column(name: 'services_whitelist', type: 'json', nullable: true)]
    private ?array $servicesWhitelist = null;

    #[ORM\Column(name: 'margin_percent', type: 'decimal', precision: 5, scale: 2, options: ['default' => 10])]
    private string $marginPercent = '10.00';

    #[ORM\Column(name: 'free_shipping_threshold', type: 'decimal', precision: 10, scale: 2, options: ['default' => 50])]
    private string $freeShippingThreshold = '50.00';

    #[ORM\Column(name: 'created_at', type: 'datetime')]
    private ?\DateTimeInterface $createdAt = null;

    #[ORM\Column(name: 'updated_at', type: 'datetime')]
    private ?\DateTimeInterface $updatedAt = null;

    public function __construct()
    {
        $this->createdAt = new \DateTime();
        $this->updatedAt = new \DateTime();
    }

    #[ORM\PreUpdate]
    public function setUpdatedAtValue(): void
    {
        $this->updatedAt = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): static
    {
        $this->isActive = $isActive;
        return $this;
    }

    public function getCountriesWhitelist(): ?array
    {
        return $this->countriesWhitelist;
    }

    public function setCountriesWhitelist(?array $countriesWhitelist): static
    {
        $this->countriesWhitelist = $countriesWhitelist;
        return $this;
    }

    public function getCarriersWhitelist(): ?array
    {
        return $this->carriersWhitelist;
    }

    public function setCarriersWhitelist(?array $carriersWhitelist): static
    {
        $this->carriersWhitelist = $carriersWhitelist;
        return $this;
    }

    public function getServicesWhitelist(): ?array
    {
        return $this->servicesWhitelist;
    }

    public function setServicesWhitelist(?array $servicesWhitelist): static
    {
        $this->servicesWhitelist = $servicesWhitelist;
        return $this;
    }

    public function getMarginPercent(): float
    {
        return (float)$this->marginPercent;
    }

    public function setMarginPercent(float $marginPercent): static
    {
        $this->marginPercent = number_format($marginPercent, 2, '.', '');
        return $this;
    }

    public function getFreeShippingThreshold(): float
    {
        return (float)$this->freeShippingThreshold;
    }

    public function setFreeShippingThreshold(float $freeShippingThreshold): static
    {
        $this->freeShippingThreshold = number_format($freeShippingThreshold, 2, '.', '');
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeInterface
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeInterface $createdAt): static
    {
        $this->createdAt = $createdAt;
        return $this;
    }

    public function getUpdatedAt(): ?\DateTimeInterface
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(\DateTimeInterface $updatedAt): static
    {
        $this->updatedAt = $updatedAt;
        return $this;
    }

    public function getSpecificityScore(): int
    {
        $score = 0;
        if (!empty($this->countriesWhitelist)) {
            $score += 1;
        }
        if (!empty($this->carriersWhitelist)) {
            $score += 2;
        }
        if (!empty($this->servicesWhitelist)) {
            $score += 3;
        }
        return $score;
    }
}
