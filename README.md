# 🛍️ BGrowth E-Commerce Platform

## 📋 Présentation du Projet

**BGrowth** est une plateforme e-commerce moderne dédiée aux compléments alimentaires et accessoires de sport. Le projet implémente une architecture fullstack avec un backend Symfony robuste et un frontend React moderne.

### 🎯 Objectifs Pédagogiques
- **Sprint 2 & 3** : Implémentation complète d'une plateforme e-commerce
- **Équipe** : Projet de groupe pour cours de développement web
- **Technologies** : Symfony 7, PHP 8, React, MySQL, token auth

## 🏗️ Architecture Technique

### Backend (Symfony 7)
```
server/
├── src/
│   ├── Controller/          # Contrôleurs API REST
│   │   ├── ProductController.php      # 🛍️ Catalogue public
│   │   ├── CategoryApiController.php  # 📂 Gestion catégories
│   │   ├── CartApiController.php      # 🛒 Panier utilisateur
│   │   ├── OrderApiController.php     # 📦 Commandes
│   │   └── AdminProductApiController.php # 👑 Administration
│   │
│   ├── Entity/              # Modèles de données
│   │   ├── User.php         # 👤 Utilisateurs et authentification
│   │   ├── Product.php      # 🛍️ Produits du catalogue
│   │   ├── Category.php     # 📂 Catégories hiérarchiques
│   │   ├── Order.php        # 📦 Commandes clients
│   │   └── CartItem.php     # 🛒 Articles du panier
│   │
│   └── Security/            # JWT et authentification
│
├── config/                  # Configuration Symfony
├── migrations/              # Migrations base de données
└── db.sql                   # Structure et données d'exemple
```

### Frontend (React + Vite)
```
client/
├── src/
│   ├── components/          # Composants réutilisables
│   │   ├── ProductSidebar.jsx    # 📂 Navigation catégories
│   │   └── BackgroundVideo.jsx   # 🎥 Vidéo d'arrière-plan
│   │
│   ├── pages/               # Pages principales
│   │   ├── AllProducts.jsx       # 🛍️ Catalogue avec filtres
│   │   ├── LoginPage.jsx         # 🔐 Connexion
│   │   └── RegisterPage.jsx      # 📝 Inscription
│   │
│   ├── services/            # Services API
│   │   └── api.js               # 🔌 Connexion backend
│   │
│   └── screens/             # Écrans complexes
│       └── HomeWebpage/         # 🏠 Page d'accueil
│
├── public/                  # Assets statiques
└── package.json            # Dépendances React
```

## 🚀 Installation et Lancement

### Prérequis
- **PHP 8.1+** avec extensions (pdo_mysql, json, etc.)
- **Composer** (gestionnaire de dépendances PHP)
- **Node.js 16+** et **npm/pnpm**
- **MySQL 8.0+** ou **MariaDB**

### ✅ Quick Start (testé en local)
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
cd client
npm run dev -- --host 127.0.0.1 --port 3000
```

> Note: `db.sql` supprime/recrée la base `ECOMMERCE`. Utiliser une DB dédiée.

### 🔧 Configuration Backend

1. **Installation des dépendances**
   ```bash
   cd server/
   composer install
   ```

2. **Configuration base de données**
   ```bash
   # Créer la base de données
   mysql -u root -p
   CREATE DATABASE bgrowth_ecommerce;
   
   # Importer la structure et les données
   mysql -u root -p bgrowth_ecommerce < db.sql
   ```

3. **Configuration environnement**
   ```bash
   # Copier et adapter le fichier d'environnement
   cp .env.example .env.local
   
   # Éditer .env.local avec vos paramètres
   DATABASE_URL="mysql://user:password@127.0.0.1:3306/bgrowth_ecommerce"
   MAILER_DSN="smtp://user:pass@smtp.example.test:2525"
   CORS_ALLOW_ORIGIN='^https?://(localhost|127\\.0\\.0\\.1)(:3000|:5173)?$'
   ```

4. **Démarrage du serveur**
   ```bash
   # Recommandé (stable en dev)
   symfony server:start --no-tls --port=8000
   # Alternative (PHP built-in server)
   php -S localhost:8000 -t public/
   ```

### ⚛️ Configuration Frontend

1. **Installation des dépendances**
   ```bash
   cd client/
   npm install
   # ou avec pnpm
   pnpm install
   ```

2. **Démarrage du serveur de développement**
   ```bash
   npm run dev
   # Accessible sur http://localhost:3000
   ```
   
   Variables front (dans `client/.env.local`) :
   ```
   VITE_API_BASE_URL=http://127.0.0.1:8000
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```

## 🔌 Endpoints API Principaux

### 🛍️ Catalogue Produits
- `GET /products` - Liste avec filtres et pagination
- `GET /products/{id}` - Détail d'un produit
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/sidebar` - Catégories pour navigation

### 🔐 Authentification
- `POST /api/login` - Connexion utilisateur
- `POST /api/register` - Inscription
- `GET /api/user/profile` - Profil utilisateur

### 🛒 Panier et Commandes
- `GET /api/cart` - Contenu du panier
- `POST /api/cart/add` - Ajouter au panier
- `POST /api/orders` - Créer une commande
- `GET /api/orders` - Historique commandes

## 🎨 Fonctionnalités Principales

### Pour les Visiteurs
- ✅ **Catalogue produits** avec recherche et filtres avancés
- ✅ **Navigation par catégories** hiérarchique (sidebar)
- ✅ **Pagination** et tri personnalisable
- ✅ **Page produit** avec détails complets

### Pour les Utilisateurs Connectés
- ✅ **Panier d'achat** persistant
- ✅ **Gestion des commandes** et historique
- ✅ **Profil utilisateur** modifiable
- ✅ **Système d'avis** sur les produits

### Pour les Administrateurs
- ✅ **Gestion produits** (CRUD complet)
- ✅ **Gestion catégories** hiérarchique
- ✅ **Suivi des commandes** et statuts
- ✅ **Gestion utilisateurs** et rôles

## 📸 Screenshots (à ajouter)
- `screenshots/home.png`
- `screenshots/listing.png`
- `screenshots/product-detail.png`
- `screenshots/cart.png`
- `screenshots/admin.png`

## 🗂️ Structure Base de Données

### Tables Principales
- **users** - Comptes utilisateurs (clients/admins)
- **categories** - Catégories principales (Compléments, Accessoires, etc.)
- **subcategories** - Sous-catégories (Protéines, Créatine, etc.)
- **products** - Catalogue produits complet
- **orders** - Commandes clients
- **order_items** - Détail des commandes
- **cart_items** - Articles dans les paniers
- **reviews** - Avis clients sur les produits

### Données d'Exemple Incluses
- 🥤 **24 produits** répartis dans 5 catégories
- 👤 **Comptes de test** (admin et clients)
- 📦 **Commandes d'exemple** avec statuts variés
- ⭐ **Avis clients** pour démonstration

## 🔒 Sécurité Implémentée

- **Token d'accès custom** pour l'API
- **Hachage bcrypt** des mots de passe
- **Validation** des données d'entrée
- **Protection CORS** configurée
- **Rôles utilisateurs** (ROLE_USER, ROLE_ADMIN)

## 🧪 Tests et Développement

### Comptes de Test
```
Admin:
Email: admin@bgrowth.com
Mot de passe: admin123

Client:
Email: client@test.com
Mot de passe: client123
```

### URLs de Développement
- **Backend**: http://localhost:8000
- **Frontend**: http://localhost:3000
- **API Documentation**: Voir API_DOCUMENTATION.md

## 📚 Documentation Technique

- **db.sql** - Structure et données de la base

## 🤝 Contribution

### Standards de Code
- **PHP**: PSR-12 + DocBlocks complets
- **JavaScript**: ESLint + Prettier
- **Commits**: Messages descriptifs en français
- **Branches**: Feature branches avec review

### Workflow Git
```bash
# Créer une branch pour nouvelle fonctionnalité
git checkout -b feature/nouvelle-fonctionnalite

# Faire les modifications et commit
git add .
git commit -m "feat: ajouter nouvelle fonctionnalité"

# Pousser et créer pull request
git push origin feature/nouvelle-fonctionnalite
```

## 🐛 Dépannage

### Problèmes Courants

**Erreur de connexion BDD**
```bash
# Vérifier que MySQL est démarré
sudo service mysql start

# Vérifier les paramètres dans .env.local
DATABASE_URL="mysql://user:pass@localhost:3306/bgrowth_ecommerce"
```

**Erreur CORS Frontend**
```bash
# Vérifier que le backend est sur port 8000
# Vérifier la configuration CORS dans config/packages/nelmio_cors.yaml
```

**Erreur CORS**
```bash
# Vérifier le port du front (3000) et la variable CORS_ALLOW_ORIGIN dans .env.local
```

## 📄 Licence

Projet éducatif - Usage interne Epitech Web Academy

---

**🎓 Projet réalisé dans le cadre du cursus Epitech Web Academy 2026**
