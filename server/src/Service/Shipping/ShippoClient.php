<?php

namespace App\Service\Shipping;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Contracts\HttpClient\Exception\TransportExceptionInterface;
use Symfony\Contracts\HttpClient\Exception\ClientExceptionInterface;
use Symfony\Contracts\HttpClient\Exception\ServerExceptionInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\RequestStack;

class ShippoClient
{
    private const BASE_URL = 'https://api.goshippo.com/';

    public function __construct(
        private HttpClientInterface $httpClient,
        #[Autowire('%env(SHIPPO_TOKEN)%')] private string $shippoToken,
        private LoggerInterface $logger,
        private RequestStack $requestStack
    ) {
        // Configure SHIPPO_TOKEN in .env.local (shippo_test_...).
    }

    public function createShipmentRates(array $addressFrom, array $addressTo, array $parcels): array
    {
        $payload = [
            'address_from' => $addressFrom,
            'address_to' => $addressTo,
            'parcels' => $parcels,
            'async' => false,
        ];

        return $this->request('POST', 'shipments/', $payload);
    }

    public function purchaseLabelFromRate(string $rateId): array
    {
        $payload = [
            'rate' => $rateId,
            'label_file_type' => 'PDF',
            'async' => false,
        ];

        return $this->request('POST', 'transactions/', $payload);
    }

    public function getTracking(string $carrier, string $trackingNumber): array
    {
        $path = sprintf('tracks/%s/%s', rawurlencode($carrier), rawurlencode($trackingNumber));
        return $this->request('GET', $path);
    }

    private function request(string $method, string $path, ?array $payload = null): array
    {
        $requestId = $this->requestStack->getCurrentRequest()?->headers->get('X-Request-ID');
        $options = [
            'headers' => [
                'Authorization' => 'ShippoToken ' . $this->shippoToken,
                'Content-Type' => 'application/json',
            ],
        ];

        if ($payload !== null) {
            $options['json'] = $payload;
        }

        try {
            $response = $this->httpClient->request($method, self::BASE_URL . $path, $options);
            $status = $response->getStatusCode();
            $data = $response->toArray(false);

            if ($status < 200 || $status >= 300) {
                $this->logger->error('Shippo error', [
                    'status' => $status,
                    'path' => $path,
                    'response' => $data,
                    'request_id' => $requestId,
                ]);
            }

            return [
                'status' => $status,
                'data' => $data,
            ];
        } catch (TransportExceptionInterface | ClientExceptionInterface | ServerExceptionInterface $e) {
            $this->logger->error('Shippo transport error', [
                'path' => $path,
                'error' => $e->getMessage(),
                'request_id' => $requestId,
            ]);

            return [
                'status' => 500,
                'data' => ['error' => $e->getMessage()],
            ];
        }
    }
}
