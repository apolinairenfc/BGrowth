<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260116120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add product variants (size/flavor) and link to cart/order items';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("CREATE TABLE product_variants (id INT AUTO_INCREMENT NOT NULL, product_id INT NOT NULL, type VARCHAR(20) NOT NULL, value VARCHAR(100) NOT NULL, stock_quantity INT DEFAULT 0 NOT NULL, price_override NUMERIC(10, 2) DEFAULT NULL, created_at DATETIME NOT NULL, updated_at DATETIME DEFAULT NULL, INDEX IDX_33B6F7CB4584665A (product_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB");
        $this->addSql("ALTER TABLE product_variants ADD CONSTRAINT FK_33B6F7CB4584665A FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE");

        $this->addSql("ALTER TABLE cart_item ADD variant_id INT DEFAULT NULL");
        $this->addSql("ALTER TABLE cart_item ADD CONSTRAINT FK_F0FE2527A7F926E4 FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE SET NULL");
        $this->addSql("CREATE INDEX IDX_F0FE2527A7F926E4 ON cart_item (variant_id)");

        $this->addSql("ALTER TABLE order_items ADD variant_id INT DEFAULT NULL");
        $this->addSql("ALTER TABLE order_items ADD variant_label VARCHAR(100) DEFAULT NULL");
        $this->addSql("ALTER TABLE order_items ADD CONSTRAINT FK_62809DB0A7F926E4 FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE SET NULL");
        $this->addSql("CREATE INDEX IDX_62809DB0A7F926E4 ON order_items (variant_id)");

        $this->addSql("ALTER TABLE order_shipment_items ADD variant_id INT DEFAULT NULL");
        $this->addSql("ALTER TABLE order_shipment_items ADD variant_label VARCHAR(100) DEFAULT NULL");
        $this->addSql("ALTER TABLE order_shipment_items ADD CONSTRAINT FK_6E0CFDF3A7F926E4 FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE SET NULL");
        $this->addSql("CREATE INDEX IDX_6E0CFDF3A7F926E4 ON order_shipment_items (variant_id)");

        // Flavors for supplements
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Vanille', 40, NULL, NOW() FROM products WHERE name = 'Whey isolate'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Chocolat', 30, NULL, NOW() FROM products WHERE name = 'Whey isolate'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Fraise', 30, NULL, NOW() FROM products WHERE name = 'Whey isolate'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Nature', 50, NULL, NOW() FROM products WHERE name = 'Créatine monohydrate'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Citron', 50, NULL, NOW() FROM products WHERE name = 'Créatine monohydrate'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Tropical', 40, NULL, NOW() FROM products WHERE name = 'BCAA'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'flavor', 'Framboise', 40, NULL, NOW() FROM products WHERE name = 'BCAA'");

        // Sizes for clothing
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 14, NULL, NOW() FROM products WHERE name = 'T-shirt BGrowth Original'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 14, NULL, NOW() FROM products WHERE name = 'T-shirt BGrowth Original'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 14, NULL, NOW() FROM products WHERE name = 'T-shirt BGrowth Original'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 14, NULL, NOW() FROM products WHERE name = 'T-shirt BGrowth Original'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 14, NULL, NOW() FROM products WHERE name = 'T-shirt BGrowth Original'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 12, NULL, NOW() FROM products WHERE name = 'Débardeur No Excuses'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 12, NULL, NOW() FROM products WHERE name = 'Débardeur No Excuses'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 12, NULL, NOW() FROM products WHERE name = 'Débardeur No Excuses'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 12, NULL, NOW() FROM products WHERE name = 'Débardeur No Excuses'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 12, NULL, NOW() FROM products WHERE name = 'Débardeur No Excuses'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 10, NULL, NOW() FROM products WHERE name = 'Jogging Training'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 10, NULL, NOW() FROM products WHERE name = 'Jogging Training'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 10, NULL, NOW() FROM products WHERE name = 'Jogging Training'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 10, NULL, NOW() FROM products WHERE name = 'Jogging Training'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 10, NULL, NOW() FROM products WHERE name = 'Jogging Training'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 10, NULL, NOW() FROM products WHERE name = 'Short BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 10, NULL, NOW() FROM products WHERE name = 'Short BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 10, NULL, NOW() FROM products WHERE name = 'Short BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 10, NULL, NOW() FROM products WHERE name = 'Short BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 10, NULL, NOW() FROM products WHERE name = 'Short BGrowth'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 16, NULL, NOW() FROM products WHERE name = 'Casquette BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 16, NULL, NOW() FROM products WHERE name = 'Casquette BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 16, NULL, NOW() FROM products WHERE name = 'Casquette BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 16, NULL, NOW() FROM products WHERE name = 'Casquette BGrowth'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 16, NULL, NOW() FROM products WHERE name = 'Casquette BGrowth'");

        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XS', 20, NULL, NOW() FROM products WHERE name = 'Chaussettes montantes'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'S', 20, NULL, NOW() FROM products WHERE name = 'Chaussettes montantes'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'M', 20, NULL, NOW() FROM products WHERE name = 'Chaussettes montantes'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'L', 20, NULL, NOW() FROM products WHERE name = 'Chaussettes montantes'");
        $this->addSql("INSERT INTO product_variants (product_id, type, value, stock_quantity, price_override, created_at) SELECT id, 'size', 'XL', 20, NULL, NOW() FROM products WHERE name = 'Chaussettes montantes'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE order_shipment_items DROP FOREIGN KEY FK_6E0CFDF3A7F926E4');
        $this->addSql('ALTER TABLE order_items DROP FOREIGN KEY FK_62809DB0A7F926E4');
        $this->addSql('ALTER TABLE cart_item DROP FOREIGN KEY FK_F0FE2527A7F926E4');
        $this->addSql('DROP TABLE product_variants');
        $this->addSql('DROP INDEX IDX_F0FE2527A7F926E4 ON cart_item');
        $this->addSql('ALTER TABLE cart_item DROP variant_id');
        $this->addSql('DROP INDEX IDX_62809DB0A7F926E4 ON order_items');
        $this->addSql('ALTER TABLE order_items DROP variant_id');
        $this->addSql('ALTER TABLE order_items DROP variant_label');
        $this->addSql('DROP INDEX IDX_6E0CFDF3A7F926E4 ON order_shipment_items');
        $this->addSql('ALTER TABLE order_shipment_items DROP variant_id');
        $this->addSql('ALTER TABLE order_shipment_items DROP variant_label');
    }
}
