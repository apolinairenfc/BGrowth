<?php

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'order_shipments')]
#[ORM\HasLifecycleCallbacks]
class OrderShipment
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_LABEL_CREATED = 'label_created';
    public const STATUS_SHIPPED = 'shipped';
    public const STATUS_DELIVERED = 'delivered';
    public const STATUS_EXCEPTION = 'exception';
    public const STATUS_LABEL_FAILED = 'label_failed';

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Order::class)]
    #[ORM\JoinColumn(name: 'order_id', nullable: false)]
    private ?Order $order = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(name: 'user_id', nullable: false)]
    private ?User $user = null;

    #[ORM\Column(name: 'group_index', type: 'integer')]
    private int $groupIndex = 0;

    #[ORM\Column(name: 'address_snapshot', type: 'json')]
    private array $addressSnapshot = [];

    #[ORM\Column(name: 'parcels_snapshot', type: 'json')]
    private array $parcelsSnapshot = [];

    #[ORM\Column(name: 'strategy', type: 'string', length: 32)]
    private string $strategy = 'split_5kg';

    #[ORM\Column(name: 'selected_rate_id', type: 'string', length: 255, nullable: true)]
    private ?string $selectedRateId = null;

    #[ORM\Column(name: 'carrier', type: 'string', length: 100, nullable: true)]
    private ?string $carrier = null;

    #[ORM\Column(name: 'service', type: 'string', length: 100, nullable: true)]
    private ?string $service = null;

    #[ORM\Column(name: 'amount', type: 'decimal', precision: 10, scale: 2, nullable: true)]
    private ?string $amount = null;

    #[ORM\Column(name: 'currency', type: 'string', length: 3, options: ['default' => 'EUR'])]
    private string $currency = 'EUR';

    #[ORM\Column(name: 'est_days', type: 'integer', nullable: true)]
    private ?int $estDays = null;

    #[ORM\Column(name: 'shippo_shipment_id', type: 'string', length: 255, nullable: true)]
    private ?string $shippoShipmentId = null;

    #[ORM\Column(name: 'shippo_transaction_id', type: 'string', length: 255, nullable: true)]
    private ?string $shippoTransactionId = null;

    #[ORM\Column(name: 'tracking_number', type: 'string', length: 255, nullable: true)]
    private ?string $trackingNumber = null;

    #[ORM\Column(name: 'label_url', type: 'text', nullable: true)]
    private ?string $labelUrl = null;

    #[ORM\Column(name: 'status', type: 'string', length: 32, options: ['default' => 'pending'])]
    private string $status = 'pending';

    #[ORM\Column(name: 'shippo_raw', type: 'json', nullable: true)]
    private ?array $shippoRaw = null;

    #[ORM\Column(name: 'created_at', type: 'datetime')]
    private ?\DateTimeInterface $createdAt = null;

    #[ORM\Column(name: 'updated_at', type: 'datetime')]
    private ?\DateTimeInterface $updatedAt = null;

    #[ORM\OneToMany(mappedBy: 'orderShipment', targetEntity: OrderShipmentItem::class, cascade: ['persist', 'remove'])]
    private Collection $shipmentItems;

    #[ORM\OneToMany(mappedBy: 'orderShipment', targetEntity: TrackingEvent::class, cascade: ['persist', 'remove'])]
    private Collection $trackingEvents;

    public function __construct()
    {
        $this->shipmentItems = new ArrayCollection();
        $this->trackingEvents = new ArrayCollection();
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

    public function getOrder(): ?Order
    {
        return $this->order;
    }

    public function setOrder(?Order $order): static
    {
        $this->order = $order;
        return $this;
    }

    public function getUser(): ?User
    {
        return $this->user;
    }

    public function setUser(?User $user): static
    {
        $this->user = $user;
        return $this;
    }

    public function getGroupIndex(): int
    {
        return $this->groupIndex;
    }

    public function setGroupIndex(int $groupIndex): static
    {
        $this->groupIndex = $groupIndex;
        return $this;
    }

    public function getAddressSnapshot(): array
    {
        return $this->addressSnapshot;
    }

    public function setAddressSnapshot(array $addressSnapshot): static
    {
        $this->addressSnapshot = $addressSnapshot;
        return $this;
    }

    public function getParcelsSnapshot(): array
    {
        return $this->parcelsSnapshot;
    }

    public function setParcelsSnapshot(array $parcelsSnapshot): static
    {
        $this->parcelsSnapshot = $parcelsSnapshot;
        return $this;
    }

    public function getStrategy(): string
    {
        return $this->strategy;
    }

    public function setStrategy(string $strategy): static
    {
        $this->strategy = $strategy;
        return $this;
    }

    public function getSelectedRateId(): ?string
    {
        return $this->selectedRateId;
    }

    public function setSelectedRateId(?string $selectedRateId): static
    {
        $this->selectedRateId = $selectedRateId;
        return $this;
    }

    public function getCarrier(): ?string
    {
        return $this->carrier;
    }

    public function setCarrier(?string $carrier): static
    {
        $this->carrier = $carrier;
        return $this;
    }

    public function getService(): ?string
    {
        return $this->service;
    }

    public function setService(?string $service): static
    {
        $this->service = $service;
        return $this;
    }

    public function getAmount(): ?string
    {
        return $this->amount;
    }

    public function setAmount(?string $amount): static
    {
        $this->amount = $amount;
        return $this;
    }

    public function getCurrency(): string
    {
        return $this->currency;
    }

    public function setCurrency(string $currency): static
    {
        $this->currency = $currency;
        return $this;
    }

    public function getEstDays(): ?int
    {
        return $this->estDays;
    }

    public function setEstDays(?int $estDays): static
    {
        $this->estDays = $estDays;
        return $this;
    }

    public function getShippoShipmentId(): ?string
    {
        return $this->shippoShipmentId;
    }

    public function setShippoShipmentId(?string $shippoShipmentId): static
    {
        $this->shippoShipmentId = $shippoShipmentId;
        return $this;
    }

    public function getShippoTransactionId(): ?string
    {
        return $this->shippoTransactionId;
    }

    public function setShippoTransactionId(?string $shippoTransactionId): static
    {
        $this->shippoTransactionId = $shippoTransactionId;
        return $this;
    }

    public function getTrackingNumber(): ?string
    {
        return $this->trackingNumber;
    }

    public function setTrackingNumber(?string $trackingNumber): static
    {
        $this->trackingNumber = $trackingNumber;
        return $this;
    }

    public function getLabelUrl(): ?string
    {
        return $this->labelUrl;
    }

    public function setLabelUrl(?string $labelUrl): static
    {
        $this->labelUrl = $labelUrl;
        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;
        return $this;
    }

    public function getShippoRaw(): ?array
    {
        return $this->shippoRaw;
    }

    public function setShippoRaw(?array $shippoRaw): static
    {
        $this->shippoRaw = $shippoRaw;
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

    /**
     * @return Collection<int, OrderShipmentItem>
     */
    public function getShipmentItems(): Collection
    {
        return $this->shipmentItems;
    }

    public function addShipmentItem(OrderShipmentItem $item): static
    {
        if (!$this->shipmentItems->contains($item)) {
            $this->shipmentItems->add($item);
            $item->setOrderShipment($this);
        }
        return $this;
    }

    public function removeShipmentItem(OrderShipmentItem $item): static
    {
        if ($this->shipmentItems->removeElement($item)) {
            if ($item->getOrderShipment() === $this) {
                $item->setOrderShipment(null);
            }
        }
        return $this;
    }

    /**
     * @return Collection<int, TrackingEvent>
     */
    public function getTrackingEvents(): Collection
    {
        return $this->trackingEvents;
    }

    public function addTrackingEvent(TrackingEvent $event): static
    {
        if (!$this->trackingEvents->contains($event)) {
            $this->trackingEvents->add($event);
            $event->setOrderShipment($this);
        }
        return $this;
    }
}
