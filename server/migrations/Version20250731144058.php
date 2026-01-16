<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250731144058 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE cart_item (id INT AUTO_INCREMENT NOT NULL, user_id INT NOT NULL, product_id INT NOT NULL, quantity INT NOT NULL, INDEX IDX_F0FE2527A76ED395 (user_id), INDEX IDX_F0FE25274584665A (product_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE cart_item ADD CONSTRAINT FK_F0FE2527A76ED395 FOREIGN KEY (user_id) REFERENCES users (id)');
        $this->addSql('ALTER TABLE cart_item ADD CONSTRAINT FK_F0FE25274584665A FOREIGN KEY (product_id) REFERENCES products (id)');
        $this->addSql('ALTER TABLE orders CHANGE status status ENUM(\'pending\',\'paid\',\'shipped\',\'cancelled\') DEFAULT \'pending\'');
        $this->addSql('ALTER TABLE products CHANGE status status ENUM(\'available\', \'out_of_stock\') DEFAULT \'available\', CHANGE gender gender ENUM(\'Men\', \'Women\')');
        $this->addSql('ALTER TABLE reviews CHANGE rating rating TINYINT CHECK (rating BETWEEN 1 AND 5)');
        $this->addSql('ALTER TABLE users CHANGE gender gender ENUM(\'Men\', \'Women\')');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE cart_item DROP FOREIGN KEY FK_F0FE2527A76ED395');
        $this->addSql('ALTER TABLE cart_item DROP FOREIGN KEY FK_F0FE25274584665A');
        $this->addSql('DROP TABLE cart_item');
        $this->addSql('ALTER TABLE reviews CHANGE rating rating TINYINT(1) DEFAULT NULL');
        $this->addSql('ALTER TABLE products CHANGE status status VARCHAR(255) DEFAULT \'available\', CHANGE gender gender VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE orders CHANGE status status VARCHAR(255) DEFAULT \'pending\'');
        $this->addSql('ALTER TABLE users CHANGE gender gender VARCHAR(255) DEFAULT NULL');
    }
}
