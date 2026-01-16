<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'tracking_events')]
class TrackingEvent
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: OrderShipment::class, inversedBy: 'trackingEvents')]
    #[ORM\JoinColumn(name: 'order_shipment_id', nullable: false)]
    private ?OrderShipment $orderShipment = null;

    #[ORM\Column(type: 'string', length: 100)]
    private string $status = '';

    #[ORM\Column(name: 'status_details', type: 'string', length: 255, nullable: true)]
    private ?string $statusDetails = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $location = null;

    #[ORM\Column(name: 'occurred_at', type: 'datetime')]
    private ?\DateTimeInterface $occurredAt = null;

    #[ORM\Column(type: 'json', nullable: true)]
    private ?array $raw = null;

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

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;
        return $this;
    }

    public function getStatusDetails(): ?string
    {
        return $this->statusDetails;
    }

    public function setStatusDetails(?string $statusDetails): static
    {
        $this->statusDetails = $statusDetails;
        return $this;
    }

    public function getLocation(): ?string
    {
        return $this->location;
    }

    public function setLocation(?string $location): static
    {
        $this->location = $location;
        return $this;
    }

    public function getOccurredAt(): ?\DateTimeInterface
    {
        return $this->occurredAt;
    }

    public function setOccurredAt(\DateTimeInterface $occurredAt): static
    {
        $this->occurredAt = $occurredAt;
        return $this;
    }

    public function getRaw(): ?array
    {
        return $this->raw;
    }

    public function setRaw(?array $raw): static
    {
        $this->raw = $raw;
        return $this;
    }
}
