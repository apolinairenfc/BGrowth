DROP DATABASE IF EXISTS ECOMMERCE;
CREATE DATABASE ECOMMERCE;
USE ECOMMERCE;

-- Table USERS (mise à jour avec système de rôles JSON)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    postal_code VARCHAR(10),
    city VARCHAR(100),  
    gender ENUM('Men', 'Women'),
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    roles JSON NOT NULL DEFAULT ('["ROLE_USER"]')
);

-- Table CATEGORIES (catégories principales)
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table SUBCATEGORIES (sous-catégories)
CREATE TABLE subcategories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category_id INT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Table PRODUCTS (améliorée avec compteur de vues)
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url TEXT,
    stock_quantity INT DEFAULT 0,
    weight FLOAT,
    is_new BOOLEAN DEFAULT false,
    is_on_sale BOOLEAN DEFAULT false,
    status ENUM('available', 'out_of_stock') DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    subcategory_id INT,
    gender ENUM('Men', 'Women'),
    view_count INT DEFAULT 0,
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL
);

-- Table ORDERS
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2),
    shipping_address TEXT,
    payment_intent_id VARCHAR(255),
    status ENUM('pending','paid','shipped','cancelled') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table ORDER_ITEMS
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price_unit DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Table SHIPPING_METHODS
CREATE TABLE shipping_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    country VARCHAR(100),
    base_price DECIMAL(10,2),
    per_kg_price DECIMAL(10,2)
);

-- Table DISCOUNTS
CREATE TABLE discounts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    percentage DECIMAL(5,2),
    minimum_amount DECIMAL(10,2),
    start_date DATETIME,
    end_date DATETIME
);

-- Table REVIEWS
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating TINYINT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Table CART_ITEMS (pour gérer le panier utilisateur)
CREATE TABLE cart_item (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id)
);


-- Insertion des catégories principales
INSERT INTO categories (name, description) VALUES 
('Compléments alimentaires', 'Performance, récupération, santé'),
('Accessoires d\'entraînement', 'Amélioration de la performance & sécurité'),
('Accessoires "Checkers"', 'Pour shaker, transporter et consommer tes compléments'),
('Vêtements (Merch)', 'Style, identité et communauté'),
('Packs / Bundles', 'Packs pour augmenter le panier moyen');

-- Insertion des sous-catégories pour "Compléments alimentaires" (id=1)
INSERT INTO subcategories (name, category_id, description) VALUES
('Protéines', 1, 'Whey isolate, concentrée, végétale'),
('Créatine', 1, 'Monohydrate poudre et gélules'),
('Pré-Workout', 1, 'Boosters avec et sans caféine'),
('Acides aminés', 1, 'BCAA, EAA'),
('Santé / Récupération', 1, 'ZMA, Oméga 3, Multivitamines');

-- Insertion des sous-catégories pour "Accessoires d'entraînement" (id=2)
INSERT INTO subcategories (name, category_id, description) VALUES
('Ceintures', 2, 'Maintien lombaire'),
('Bandes de maintien', 2, 'Protection poignets/genoux'),
('Sangles', 2, 'Deadlift, rowing'),
('Gants', 2, 'Anti-callosités'),
('Serviettes', 2, 'Microfibre compacte');

-- Insertion des sous-catégories pour "Accessoires Checkers" (id=3)
INSERT INTO subcategories (name, category_id, description) VALUES
('Shakers classiques', 3, '500ml avec grille'),
('Shakers compartimentés', 3, 'Poudre + gélules'),
('Shakers électriques', 3, 'USB rechargeable'),
('Gourdes', 3, 'Acier inoxydable isotherme'),
('Boîtes à compléments', 3, 'Multi-cases');

-- Insertion des sous-catégories pour "Vêtements (Merch)" (id=4)
INSERT INTO subcategories (name, category_id, description) VALUES
('T-shirts', 4, 'Oversize BGrowth Original'),
('Débardeurs', 4, 'Dry-fit No Excuses'),
('Jogging', 4, 'Training/lifestyle logo brodé'),
('Shorts', 4, 'Modèle court ou long'),
('Casquettes', 4, 'Snapback/trucker'),
('Chaussettes', 4, 'Train Hard / Stay Sharp');

-- Insertion des sous-catégories pour "Packs / Bundles" (id=5)
INSERT INTO subcategories (name, category_id, description) VALUES
('Packs débutant', 5, 'Starter Muscu'),
('Packs sèche', 5, 'Prépa Sèche'),
('Packs complets', 5, 'Full BGrowth');

-- Compléments alimentaires
SELECT @protéines := id FROM subcategories WHERE name = 'Protéines';
SELECT @créatine := id FROM subcategories WHERE name = 'Créatine';
SELECT @preworkout := id FROM subcategories WHERE name = 'Pré-Workout';
SELECT @acides := id FROM subcategories WHERE name = 'Acides aminés';
SELECT @santé := id FROM subcategories WHERE name = 'Santé / Récupération';

-- Accessoires d'entraînement
SELECT @ceintures := id FROM subcategories WHERE name = 'Ceintures';
SELECT @bandes := id FROM subcategories WHERE name = 'Bandes de maintien';
SELECT @sangles := id FROM subcategories WHERE name = 'Sangles';
SELECT @gants := id FROM subcategories WHERE name = 'Gants';
SELECT @serviettes := id FROM subcategories WHERE name = 'Serviettes';

-- Accessoires "Checkers"
SELECT @shaker := id FROM subcategories WHERE name = 'Shakers classiques';
SELECT @shaker_comp := id FROM subcategories WHERE name = 'Shakers compartimentés';
SELECT @shaker_elec := id FROM subcategories WHERE name = 'Shakers électriques';
SELECT @gourde := id FROM subcategories WHERE name = 'Gourdes';
SELECT @boite := id FROM subcategories WHERE name = 'Boîtes à compléments';

-- Vêtements
SELECT @tshirt := id FROM subcategories WHERE name = 'T-shirts';
SELECT @debardeur := id FROM subcategories WHERE name = 'Débardeurs';
SELECT @jogging := id FROM subcategories WHERE name = 'Jogging';
SELECT @short := id FROM subcategories WHERE name = 'Shorts';
SELECT @casquette := id FROM subcategories WHERE name = 'Casquettes';
SELECT @chaussettes := id FROM subcategories WHERE name = 'Chaussettes';

-- Packs
SELECT @pack1 := id FROM subcategories WHERE name = 'Packs débutant';
SELECT @pack2 := id FROM subcategories WHERE name = 'Packs sèche';
SELECT @pack3 := id FROM subcategories WHERE name = 'Packs complets';


-- Compléments alimentaires
INSERT INTO products (name, description, price, image_url, stock_quantity, is_new, subcategory_id)
VALUES
('Whey isolate', 'Protéine à digestion rapide, idéale post-training.', 39.99, '/products/wheyisolate.png', 100, true, @protéines),
('Créatine monohydrate', 'Créatine en poudre pour la force et la récupération.', 19.99, '/products/creatine.png', 100, true, @créatine),
('Booster caféiné', 'Pré-workout avec caféine pour énergie et focus.', 24.90, '/products/booster-cafeine.png', 50, true, @preworkout),
('BCAA', 'Acides aminés à chaîne ramifiée (anti-catabolique).', 21.50, '/products/bcaa.png', 80, true, @acides),
('Multivitamines', 'Complexe de vitamines et minéraux pour la santé globale.', 15.00, '/products/multivitamines.png', 100, true, @santé);

-- Accessoires d'entraînement
INSERT INTO products (name, description, price, image_url, stock_quantity, is_new, subcategory_id)
VALUES
('Ceinture de musculation', 'Maintien lombaire pour les charges lourdes.', 29.90, '/products/ceinture.png', 30, true, @ceintures),
('Bandes de poignets', 'Protection et stabilité des articulations.', 14.90, '/products/bande.png', 50, true, @bandes),
('Sangles de tirage', 'Aide au grip pour deadlift, rowing, etc.', 12.90, '/products/sangle.png', 40, true, @sangles),
('Gants d\'entraînement', 'Protègent les mains, grip renforcé.', 17.90, '/products/gants.png', 60, true, @gants),
('Serviette microfibre', 'Compacte, légère et très absorbante.', 9.99, '/products/serviette.png', 100, true, @serviettes);

-- Accessoires "Checkers"
INSERT INTO products (name, description, price, image_url, stock_quantity, is_new, subcategory_id)
VALUES
('Shaker classique 500ml', 'Avec grille, idéal pour les shakes post-training.', 6.90, '/products/shaker-classique.png', 200, true, @shaker),
('Shaker compartimenté', 'Permet de transporter poudre et gélules.', 9.90, '/products/shaker-compartimente.png', 150, true, @shaker_comp),
('Shaker électrique USB', 'Rechargeable, mélange homogène sans effort.', 24.90, '/products/shakerusb.png', 40, true, @shaker_elec),
('Gourde BGrowth', 'Acier inoxydable, isotherme, 750ml.', 19.90, '/products/gourde.png', 80, true, @gourde),
('Boîte à compléments', 'Boîte multi-cases pour organiser ses doses.', 5.90, '/products/boite.png', 100, true, @boite);

-- Vêtements (Merch)
INSERT INTO products (name, description, price, image_url, stock_quantity, is_new, subcategory_id, gender)
VALUES
('T-shirt BGrowth Original', 'Oversize, 100% coton, style street gym.', 29.90, '/products/tshirt-bgrowth-original.png', 70, true, @tshirt, 'Men'),
('Débardeur No Excuses', 'Dry-fit, léger, idéal pour l\'été.', 19.90, '/products/debardeur-no-excuses.png', 60, true, @debardeur, 'Men'),
('Jogging Training', 'Confortable, logo brodé, coupe fuselée.', 39.90, '/products/jogging-training.png', 50, true, @jogging, 'Men'),
('Short BGrowth', 'Modèle court respirant, parfait pour l\'entraînement.', 24.90, '/products/short-bgrowth.png', 50, true, @short, 'Men'),
('Casquette BGrowth', 'Snapback noire, logo blanc brodé.', 17.90, '/products/casquette-bgrowth.png', 80, true, @casquette, 'Men'),
('Chaussettes montantes', 'Motif "Train Hard / Stay Sharp", coton épais.', 9.90, '/products/chaussettes-montantes.png', 100, true, @chaussettes, 'Men');

-- Packs / Bundles
INSERT INTO products (name, description, price, image_url, stock_quantity, is_new, subcategory_id)
VALUES
('Pack Starter Muscu', 'Whey + shaker + créatine + ceinture.', 79.90, '/products/pack-starter-muscu.png', 30, true, @pack1),
('Pack Prépa Sèche', 'Whey isolate + brûleur + short + serviette.', 99.90, '/products/pack-seche.png', 25, true, @pack2),
('Pack Full BGrowth', 'T-shirt + shaker électrique + multivitamines + gourde.', 129.90, '/products/pack-full.png', 20, true, @pack3);

-- Mise à jour des view_count pour avoir des données de test
UPDATE products SET view_count = 25 WHERE name = 'Whey isolate';
UPDATE products SET view_count = 18 WHERE name = 'T-shirt BGrowth Original';
UPDATE products SET view_count = 15 WHERE name = 'Shaker électrique USB';
UPDATE products SET view_count = 12 WHERE name = 'Pack Starter Muscu';
UPDATE products SET view_count = 10 WHERE name = 'Ceinture de musculation';
UPDATE products SET view_count = 8 WHERE name = 'Créatine monohydrate';
UPDATE products SET view_count = 6 WHERE name = 'Booster caféiné';
UPDATE products SET view_count = 5 WHERE name = 'Débardeur No Excuses';
UPDATE products SET view_count = 3 WHERE name = 'Shaker classique 500ml';

-- Données d'exemple pour les utilisateurs
INSERT INTO users (firstname, lastname, email, password, roles, is_verified, gender, phone, address, city, postal_code) VALUES
-- Admin par défaut (mot de passe: admin123)
('Admin', 'BGrowth', 'admin@bgrowth.com', '$2y$12$Ka8stDT7EV3maRvoF9Bk7eLapBlSBn9PkH37pI5hdtwpR4kdISxky', '["ROLE_ADMIN"]', true, 'Men', '0123456789', '123 Rue Admin', 'Paris', '75001'),

-- Utilisateurs de test (mot de passe: password123)
('Jean', 'Dupont', 'jean.dupont@example.com', '$2y$12$K5LI1GivrRFgLcLBb1eWY.EKvjsUf4q.q50336IaUt0LTgbaiM2rm', '["ROLE_USER"]', true, 'Men', '0123456790', '456 Rue Utilisateur', 'Lyon', '69000'),
('Marie', 'Martin', 'marie.martin@example.com', '$2y$12$K5LI1GivrRFgLcLBb1eWY.EKvjsUf4q.q50336IaUt0LTgbaiM2rm', '["ROLE_USER"]', true, 'Women', '0123456791', '789 Avenue Client', 'Marseille', '13000'),
('Pierre', 'Bernard', 'pierre.bernard@example.com', '$2y$12$K5LI1GivrRFgLcLBb1eWY.EKvjsUf4q.q50336IaUt0LTgbaiM2rm', '["ROLE_USER"]', false, 'Men', '0123456792', '321 Boulevard Test', 'Toulouse', '31000');

-- Exemples d'avis clients
INSERT INTO reviews (user_id, product_id, rating, comment) VALUES
(2, 1, 5, 'Excellente protéine, se mélange très bien et goût vanille parfait !'),
(3, 1, 4, 'Très bon produit, rapport qualité prix correct.'),
(4, 2, 5, 'La créatine fonctionne très bien, je recommande !'),
(2, 5, 4, 'Très bon shaker, pratique avec les compartiments.'),
(3, 3, 5, 'Super booster, donne vraiment de l\'énergie pour les séances !');

-- Exemples de commandes
INSERT INTO orders (user_id, total_amount, shipping_address, status) VALUES
(2, 89.80, '456 Rue Utilisateur, 69000 Lyon', 'shipped'),
(3, 45.90, '789 Avenue Client, 13000 Marseille', 'paid'),
(4, 67.80, '321 Boulevard Test, 31000 Toulouse', 'pending');

-- Exemples d'articles de commandes
INSERT INTO order_items (order_id, product_id, quantity, price_unit) VALUES
-- Commande 1 (Jean Dupont)
(1, 1, 2, 39.99), -- 2x Whey isolate
(1, 5, 1, 9.90),  -- 1x Shaker compartimenté

-- Commande 2 (Marie Martin)  
(2, 3, 1, 24.90), -- 1x Booster caféiné
(2, 4, 1, 21.00), -- 1x BCAA

-- Commande 3 (Pierre Bernard)
(3, 2, 1, 19.99), -- 1x Créatine monohydrate
(3, 6, 1, 29.90), -- 1x Ceinture de musculation
(3, 8, 1, 17.90); -- 1x Gants d'entraînement
