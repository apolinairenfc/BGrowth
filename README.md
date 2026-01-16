# 🛍️ BGrowth (E-Commerce — Symfony + React)

Projet e-commerce full-stack (Symfony 7 / PHP 8 / MySQL + React/Vite) réalisé dans le cadre de Web@cadémie by Epitech — juin → août 2025.  
Initialement prévu en projet de groupe, je l’ai réalisé en solo (durée : 2 mois).  
Objectif : construire une plateforme e-commerce moderne (catalogue, recherche, panier, commandes, back-office admin), proche d’un vrai site marchand en termes de parcours utilisateur et de logique métier.

## Objectifs pédagogiques (E-Commerce)
- Concevoir une application web complète (front + API + base de données)
- Mettre en place une API REST avec authentification et rôles (user/admin)
- Travailler la modélisation relationnelle (produits, catégories/sous-catégories, commandes, panier…)
- Implémenter un catalogue (cards, page détail, filtres/tri/recherche)
- Développer un back-office admin (CRUD produits, catégories, gestion stock/statuts)
- Livrer un projet “prod-like” : structure claire, routes cohérentes, données d’exemple, configuration dev

## Fonctionnalités principales

### Visiteurs
- Catalogue produits (cards) + page détail
- Recherche + filtres (nom / catégorie / tri) + pagination
- Navigation par catégories/sous-catégories (sidebar)
- Variantes produits (goûts / tailles) sur la fiche produit
- Ajout au panier (localStorage si non connecté)

### Utilisateurs connectés
- Authentification (inscription/connexion)
- Panier (ajout, quantités, total) + synchronisation
- Commandes + historique
- Favoris (wishlist)
- Livraison Shippo (rates, multi-adresses, tracking)
- Paiement Stripe en mode test
- Facture PDF par commande
- Profil utilisateur modifiable

### Administrateurs
- CRUD produits (création / édition / suppression)
- CRUD catégories & sous-catégories
- Gestion stock + statut produit (disponible / rupture)
- Suivi des commandes et statuts
- Règles d’expédition (marge, whitelist transporteurs/services)

## Roadmap par sprints (énoncé)

### Sprint 1 (essentiels)
- Accueil / catalogue en cards + route API produits
- Page détail produit (GET /:id)
- CRUD Articles (admin)
- Auth user/admin
- Produits populaires (basé sur visites)
- Recherche avancée + tri

### Sprint 2
- Breadcrumbs (facultatif)
- Stock visible sur fiche produit (essentiel)
- CRUD Catégories (admin)
- Statut produit (stock/rupture)
- Autocomplete recherche (secondaire)
- Ajouter au panier (essentiel)

### Sprint 3
- Panier complet + accès navbar (essentiel)
- Indicateur panier (facultatif)
- Gestion stocks + recommander (secondaire)
- Variantes prix (facultatif)
- Frais de port réalistes via API (essentiel)
- Commander avec ou sans compte (essentiel)
- Gestion frais de port (admin) (secondaire)

### Sprint 4
- Comparer tarifs livraison (facultatif)
- Sauvegarde paiement/adresse (essentiel)
- Suivi commande + référence (essentiel)
- Rabais admin (essentiel)
- Promotions/nouveautés/mise en avant (secondaire)
- Livraison multi-adresses (essentiel)
- Emballage cadeau / seuil / périodes (facultatif)

### Sprint 5
- Paiement simplifié via CVV (essentiel)
- Factures PDF (essentiel)
- Export Excel admin (essentiel)
- Avis produits (secondaire)
- Compte : infos + suivi livraisons (essentiel)
- Restriction paiements (secondaire)

## Pré-requis
- PHP 8.1+
- Composer
- Node.js 16+
- MySQL 8 / MariaDB
- Symfony CLI (recommandé)

## Lancer en local (Quick Start — testé)
```bash
# 1) Base de données (MySQL local)
mysql -h 127.0.0.1 -u <user> -p'<password>' -e "CREATE DATABASE IF NOT EXISTS ECOMMERCE;"
mysql -h 127.0.0.1 -u <user> -p'<password>' ECOMMERCE < db.sql

# 2) Backend (Symfony)
cd server
composer install
cat > .env.local <<'EOF'
DATABASE_URL="mysql://<user>:<password>@127.0.0.1:3306/ECOMMERCE?charset=utf8mb4"
EOF
symfony server:start --no-tls --port=8000

# 3) Frontend (React)
cd ../client
npm install
npm run dev -- --host 127.0.0.1 --port 3000
```

Note : `db.sql` peut supprimer/recréer la base `ECOMMERCE`. Utiliser une DB dédiée.

## Variables d’environnement

### Backend (`server/.env.local`)
```
DATABASE_URL="mysql://user:password@127.0.0.1:3306/ECOMMERCE?charset=utf8mb4"
CORS_ALLOW_ORIGIN='^https?://(localhost|127\\.0\\.0\\.1)(:3000|:5173)?$'
MAILER_DSN="smtp://user:pass@smtp.example.test:2525"
SHIPPO_TOKEN=shippo_test_xxx
STRIPE_SECRET_KEY=sk_test_...
```

### Frontend (`client/.env.local`)
```
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Endpoints API (principaux)

### Catalogue
- `GET /products` — liste (filtres + pagination)
- `GET /products/{id}` — détail produit
- `GET /api/categories` — catégories
- `GET /api/categories/sidebar` — navigation sidebar

### Auth
- `POST /api/login`
- `POST /api/register`
- `GET /api/me`

### Panier / Commandes
- `GET /api/cart`
- `POST /api/cart/add`
- `POST /api/orders/checkout`
- `POST /api/orders/{reference}/mark-paid`
- `GET /api/orders`
- `GET /api/orders/{reference}`
- `GET /api/orders/{id}/invoice`

### Livraison (Shippo)
- `POST /api/shipping/rates`
- `POST /api/shipping/track/refresh`

## Structure du projet

### Backend (Symfony)
```
server/
├── src/
│   ├── Controller/
│   ├── Entity/
│   ├── Repository/
│   └── Service/
├── config/
├── migrations/
└── public/
```

### Frontend (React + Vite)
```
client/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── screens/
├── public/
└── package.json
```

## Base de données (tables)
- `users`
- `categories`
- `subcategories`
- `products`
- `product_variants`
- `cart_items`
- `orders`
- `order_items`
- `order_shipments`
- `order_shipment_items`
- `shipping_rules`
- `tracking_events`

## Notes
- Paiement Stripe en mode test (aucun encaissement réel).
- Livraison Shippo en mode test (rates + labels + tracking).
- Projet développé dans un contexte pédagogique avec une logique “prod-like”.

## Licence
Projet éducatif — usage interne Web@cadémie by Epitech.

🎓 Projet réalisé dans le cadre du cursus Web@cadémie by Epitech (2025–2026)
