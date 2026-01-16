<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'order_shipment_items')]
class OrderShipmentItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: OrderShipment::class, inversedBy: 'shipmentItems')]
    #[ORM\JoinColumn(name: 'order_shipment_id', nullable: false)]
    private ?OrderShipment $orderShipment = null;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(name: 'product_id', nullable: true)]
    private ?Product $product = null;

    #[ORM\ManyToOne(targetEntity: ProductVariant::class)]
    #[ORM\JoinColumn(name: 'variant_id', nullable: true, onDelete: 'SET NULL')]
    private ?ProductVariant $variant = null;

    #[ORM\Column(name: 'product_name', type: 'string', length: 255)]
    private string $productName = '';

    #[ORM\Column(name: 'variant_label', type: 'string', length: 100, nullable: true)]
    private ?string $variantLabel = null;

    #[ORM\Column(type: 'integer')]
    private int $quantity = 0;

    #[ORM\Column(name: 'estimated_weight_kg', type: 'decimal', precision: 6, scale: 2)]
    private string $estimatedWeightKg = '0.50';

    #[ORM\Column(name: 'estimated_dimensions', type: 'json')]
    private array $estimatedDimensions = [];

    #[ORM\Column(name: 'created_at', type: 'datetime')]
    private ?\DateTimeInterface $createdAt = null;

    public function __construct()
    {
        $this->createdAt = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getOrderShipment(): ?OrderShipment
    {
        return $this->orderShipment;
    }

    public function setOrderShipment(?OrderShipment $orderShipment): static
    {
        $this->orderShipment = $orderShipment;
        return $this;
    }

    public function getProduct(): ?Product
    {
        return $this->product;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;
        return $this;
    }

    public function getVariant(): ?ProductVariant
    {
        return $this->variant;
    }

    public function setVariant(?ProductVariant $variant): static
    {
        $this->variant = $variant;
        return $this;
    }

    public function getProductName(): string
    {
        return $this->productName;
    }

    public function setProductName(string $productName): static
    {
        $this->productName = $productName;
        return $this;
    }

    public function getVariantLabel(): ?string
    {
        return $this->variantLabel;
    }

    public function setVariantLabel(?string $variantLabel): static
    {
        $this->variantLabel = $variantLabel;
        return $this;
    }

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function setQuantity(int $quantity): static
    {
        $this->quantity = $quantity;
        return $this;
    }

    public function getEstimatedWeightKg(): float
    {
        return (float)$this->estimatedWeightKg;
    }

    public function setEstimatedWeightKg(float $estimatedWeightKg): static
    {
        $this->estimatedWeightKg = number_format($estimatedWeightKg, 2, '.', '');
        return $this;
    }

    public function getEstimatedDimensions(): array
    {
        return $this->estimatedDimensions;
    }

    public function setEstimatedDimensions(array $estimatedDimensions): static
    {
        $this->estimatedDimensions = $estimatedDimensions;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeInterface
    {
        return $this->createdAt;
    }
}
