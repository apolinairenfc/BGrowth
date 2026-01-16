# PROJECTS_MAP

Priorite globale: P1 - Stabiliser le projet (runnable end-to-end) et aligner la doc avec le code.

## SharingVybz (BGrowth E-Commerce)
- Objectif (1 phrase) : Plateforme e-commerce fullstack pour vendre des complements et accessoires sportifs avec catalogue, panier, commandes et admin.
- Stack : Front (React + Vite + Tailwind), Back (Symfony 7 / PHP 8), DB (MySQL), Outils (Stripe test, Docker compose, localStorage).
- Etat actuel : Partiellement (serveur backend OK en local + Vite OK, mais login seed invalide, checkout Stripe simule, et auth admin via token manuel).
- Dependances : DB MySQL locale (DB `ECOMMERCE` + `db.sql`), serveur Symfony, Stripe test cote front, SMTP Mailtrap, localStorage pour panier invite.
- Ce qui est bien (3 points) :
  1) Catalogue complet avec filtres/tri/recherche, page produit, stock et vues populaires.
  2) Panier hybride (invite + connecte) avec sync, et creation de commande cote backend.
  3) Back-office API pour produits/categories/utilisateurs/commandes + systeme d'avis.
- Ce qui manque (3 points) :
  1) Login via `/api/login` ne fonctionne pas avec l'admin seed (hash/cred a clarifier).
  2) Paiement reel + generation de commande/facture unifiees (checkout Stripe est simule et ne pousse pas de commande).
  3) Livraison/frais de port, promos/discounts, export Excel et shipping non integres dans les controllers.
- Scope de rehab (si applicable) : "runnable + README + screenshots" (pas de nouvelles features).
- Tests effectues (local) :
  1) Backend OK: `/products`, `/products/{id}`, `/api/categories`, `/api/home/*`, `/api/reviews/product/{id}`.
  2) Auth bypass token OK: `/api/cart/*`, `/api/orders` (create/list/cancel), `/api/reviews` (create).
  3) Front OK: Vite repond sur `http://127.0.0.1:3000` (non valide en UI).
- Next steps (5 taches max, priorisees) :
  1) Aligner la config DB et la doc (MySQL vs Postgres) + fixer les creds login seed.
  2) Corriger les incoherences API/Front (pagination, champs avis, categorie produit).
  3) Unifier le flux checkout -> commande (guest ou user) et clarifier le statut de paiement.
  4) Extraire les secrets (Stripe, DB) dans `.env` non committe, et nettoyer les fichiers sensibles.
  5) Ajouter README runnable + captures (home, listing, fiche, panier, admin).
