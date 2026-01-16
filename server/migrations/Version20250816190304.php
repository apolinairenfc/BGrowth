<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250816190304 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE orders CHANGE status status ENUM(\'pending\',\'paid\',\'shipped\',\'cancelled\') DEFAULT \'pending\'');
        $this->addSql('ALTER TABLE products CHANGE status status ENUM(\'available\', \'out_of_stock\') DEFAULT \'available\', CHANGE gender gender ENUM(\'Men\', \'Women\')');
        $this->addSql('ALTER TABLE reviews CHANGE rating rating TINYINT CHECK (rating BETWEEN 1 AND 5)');
        $this->addSql('ALTER TABLE users CHANGE gender gender ENUM(\'Men\', \'Women\')');

        // Align schema with db.sql: categories and subcategories
        $this->addSql('ALTER TABLE categories ADD description LONGTEXT DEFAULT NULL, ADD is_active TINYINT(1) DEFAULT 1 NOT NULL, ADD created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL');
        $this->addSql('CREATE TABLE subcategories (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(100) NOT NULL, description LONGTEXT DEFAULT NULL, category_id INT NOT NULL, is_active TINYINT(1) DEFAULT 1 NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, INDEX IDX_SUBCATEGORIES_CATEGORY (category_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE subcategories ADD CONSTRAINT FK_SUBCATEGORIES_CATEGORY FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE');

        // Replace legacy products.category_id with subcategory_id
        $this->addSql('ALTER TABLE products DROP FOREIGN KEY FK_B3BA5A5A12469DE2');
        $this->addSql('ALTER TABLE products DROP COLUMN category_id');
        $this->addSql('ALTER TABLE products ADD subcategory_id INT DEFAULT NULL');
        $this->addSql('CREATE INDEX IDX_B3BA5A5A5DC6FE57 ON products (subcategory_id)');
        $this->addSql('ALTER TABLE products ADD CONSTRAINT FK_B3BA5A5A5DC6FE57 FOREIGN KEY (subcategory_id) REFERENCES subcategories (id) ON DELETE SET NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE products DROP FOREIGN KEY FK_B3BA5A5A5DC6FE57');
        $this->addSql('DROP INDEX IDX_B3BA5A5A5DC6FE57 ON products');
        $this->addSql('ALTER TABLE products DROP subcategory_id');
        $this->addSql('ALTER TABLE products ADD category_id INT DEFAULT NULL');
        $this->addSql('CREATE INDEX IDX_B3BA5A5A12469DE2 ON products (category_id)');
        $this->addSql('ALTER TABLE products ADD CONSTRAINT FK_B3BA5A5A12469DE2 FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL');
        $this->addSql('ALTER TABLE users CHANGE gender gender VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE orders CHANGE status status VARCHAR(255) DEFAULT \'pending\'');
        $this->addSql('ALTER TABLE reviews CHANGE rating rating TINYINT(1) DEFAULT NULL');
        $this->addSql('ALTER TABLE categories DROP description, DROP is_active, DROP created_at');
        $this->addSql('ALTER TABLE subcategories DROP FOREIGN KEY FK_SUBCATEGORIES_CATEGORY');
        $this->addSql('DROP TABLE subcategories');
        $this->addSql('ALTER TABLE products CHANGE status status VARCHAR(255) DEFAULT \'available\', CHANGE gender gender VARCHAR(255) DEFAULT NULL');
    }
}
