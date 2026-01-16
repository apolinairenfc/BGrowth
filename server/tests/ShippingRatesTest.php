<?php

namespace App\Tests;

use App\Service\Shipping\ShippoClient;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class ShippingRatesTest extends WebTestCase
{
    public function testShippingRatesReturnsRates(): void
    {
        $client = static::createClient();

        $fakeShippo = new class extends ShippoClient {
            public function __construct() {}
            public function createShipmentRates(array $addressFrom, array $addressTo, array $parcels): array
            {
                return [
                    'status' => 201,
                    'data' => [
                        'object_id' => 'shippo_test_shipment',
                        'rates' => [
                            [
                                'object_id' => 'rate_1',
                                'provider' => 'colissimo',
                                'servicelevel' => ['token' => 'colissimo_home'],
                                'amount' => '4.90',
                                'currency' => 'EUR',
                                'estimated_days' => 2,
                            ],
                        ],
                    ],
                ];
            }

            public function purchaseLabelFromRate(string $rateId): array
            {
                return ['status' => 200, 'data' => []];
            }

            public function getTracking(string $carrier, string $trackingNumber): array
            {
                return ['status' => 200, 'data' => []];
            }
        };

        self::getContainer()->set(ShippoClient::class, $fakeShippo);

        $payload = [
            'cart_subtotal' => 60,
            'shipping_groups' => [
                [
                    'address' => [
                        'name' => 'Test User',
                        'street1' => '1 Rue de Test',
                        'city' => 'Paris',
                        'zip' => '75001',
                        'country' => 'FR',
                        'phone' => '+33100000000',
                        'email' => 'test@example.com',
                    ],
                    'items' => [
                        ['product_name' => 'T-shirt', 'quantity' => 2],
                    ],
                ],
            ],
        ];

        $client->request('POST', '/api/shipping/rates', [], [], ['CONTENT_TYPE' => 'application/json'], json_encode($payload));
        $this->assertResponseIsSuccessful();

        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertNotEmpty($response['groups'][0]['rates']);
        $this->assertSame('rate_1', $response['groups'][0]['rates'][0]['rate_id']);
    }
}
