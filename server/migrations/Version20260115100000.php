<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260115100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add shipping tables, order reference, and shipping rules';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("ALTER TABLE orders ADD reference VARCHAR(32) DEFAULT NULL, ADD subtotal_amount NUMERIC(10, 2) DEFAULT NULL, ADD shipping_amount NUMERIC(10, 2) DEFAULT NULL");
        $this->addSql("CREATE UNIQUE INDEX UNIQ_E52FFDEEREFERENCE ON orders (reference)");

        $this->addSql("CREATE TABLE shipping_rules (id INT AUTO_INCREMENT NOT NULL, is_active TINYINT(1) NOT NULL, countries_whitelist JSON DEFAULT NULL, carriers_whitelist JSON DEFAULT NULL, services_whitelist JSON DEFAULT NULL, margin_percent NUMERIC(5, 2) NOT NULL, free_shipping_threshold NUMERIC(10, 2) NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB");

        $this->addSql("CREATE TABLE order_shipments (id INT AUTO_INCREMENT NOT NULL, order_id INT NOT NULL, user_id INT NOT NULL, group_index INT NOT NULL, address_snapshot JSON NOT NULL, parcels_snapshot JSON NOT NULL, strategy VARCHAR(32) NOT NULL, selected_rate_id VARCHAR(255) DEFAULT NULL, carrier VARCHAR(100) DEFAULT NULL, service VARCHAR(100) DEFAULT NULL, amount NUMERIC(10, 2) DEFAULT NULL, currency VARCHAR(3) NOT NULL, est_days INT DEFAULT NULL, shippo_shipment_id VARCHAR(255) DEFAULT NULL, shippo_transaction_id VARCHAR(255) DEFAULT NULL, tracking_number VARCHAR(255) DEFAULT NULL, label_url LONGTEXT DEFAULT NULL, status VARCHAR(32) NOT NULL, shippo_raw JSON DEFAULT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, INDEX IDX_5E4C4F0B8D9F6D38 (order_id), INDEX IDX_5E4C4F0BA76ED395 (user_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB");
        $this->addSql("ALTER TABLE order_shipments ADD CONSTRAINT FK_5E4C4F0B8D9F6D38 FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE");
        $this->addSql("ALTER TABLE order_shipments ADD CONSTRAINT FK_5E4C4F0BA76ED395 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE");

        $this->addSql("CREATE TABLE order_shipment_items (id INT AUTO_INCREMENT NOT NULL, order_shipment_id INT NOT NULL, product_id INT DEFAULT NULL, product_name VARCHAR(255) NOT NULL, quantity INT NOT NULL, estimated_weight_kg NUMERIC(6, 2) NOT NULL, estimated_dimensions JSON NOT NULL, created_at DATETIME NOT NULL, INDEX IDX_6E0CFDF3490B7E52 (order_shipment_id), INDEX IDX_6E0CFDF34584665A (product_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB");
        $this->addSql("ALTER TABLE order_shipment_items ADD CONSTRAINT FK_6E0CFDF3490B7E52 FOREIGN KEY (order_shipment_id) REFERENCES order_shipments (id) ON DELETE CASCADE");
        $this->addSql("ALTER TABLE order_shipment_items ADD CONSTRAINT FK_6E0CFDF34584665A FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL");

        $this->addSql("CREATE TABLE tracking_events (id INT AUTO_INCREMENT NOT NULL, order_shipment_id INT NOT NULL, status VARCHAR(100) NOT NULL, status_details VARCHAR(255) DEFAULT NULL, location VARCHAR(255) DEFAULT NULL, occurred_at DATETIME NOT NULL, raw JSON DEFAULT NULL, INDEX IDX_B26E41A2490B7E52 (order_shipment_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB");
        $this->addSql("ALTER TABLE tracking_events ADD CONSTRAINT FK_B26E41A2490B7E52 FOREIGN KEY (order_shipment_id) REFERENCES order_shipments (id) ON DELETE CASCADE");

        $this->addSql("INSERT INTO shipping_rules (is_active, countries_whitelist, carriers_whitelist, services_whitelist, margin_percent, free_shipping_threshold, created_at, updated_at) VALUES (1, '[\"FR\"]', NULL, NULL, 10.00, 50.00, NOW(), NOW())");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DROP TABLE tracking_events");
        $this->addSql("DROP TABLE order_shipment_items");
        $this->addSql("DROP TABLE order_shipments");
        $this->addSql("DROP TABLE shipping_rules");
        $this->addSql("DROP INDEX UNIQ_E52FFDEEREFERENCE ON orders");
        $this->addSql("ALTER TABLE orders DROP reference, DROP subtotal_amount, DROP shipping_amount");
    }
}
