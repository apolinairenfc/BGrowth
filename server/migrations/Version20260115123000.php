<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260115123000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Update free shipping threshold to 50 EUR';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE shipping_rules SET free_shipping_threshold = 50.00 WHERE free_shipping_threshold = 80.00");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE shipping_rules SET free_shipping_threshold = 80.00 WHERE free_shipping_threshold = 50.00");
    }
}
