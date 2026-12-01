# NovaByte

Boutique en ligne fullstack de matériel informatique, avec un **configurateur de PC** qui vérifie la compatibilité des composants. Réalisée pour le workshop *E-commerce fullstack avec React, Node.js, MongoDB et Stripe*.

| | |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios, Stripe Elements, CSS maison |
| Backend | Node.js, Express 5, Mongoose, Stripe, JWT, Zod, Helmet |
| Base | MongoDB Atlas |
| Tests | Jest + Supertest (backend), Jest + Testing Library (frontend) |
| DevOps | Docker, docker-compose, GitHub Actions, Render, Vercel |

![Accueil](docs/captures/accueil.png)

## Fonctionnalités

- **Catalogue** de 67 produits en 10 rayons : recherche, filtre par rayon, budget, stock, tri, pagination (état conservé dans l'URL).
- **Fiche produit** avec caractéristiques détaillées et produits du même rayon.
- **Panier persistant** en base (identifiant anonyme, expiration automatique après 7 jours), tiroir latéral, progression vers la livraison offerte.
- **Paiement Stripe** (PaymentElement) avec création de la commande en statut `pending`, puis confirmation par **webhook** signé.
- **Confirmation** qui attend le webhook (polling), gère succès, échec et paiement en cours.
- **Comptes JWT** et page **Mes commandes** avec frise de suivi.
- **Configurateur PC** : 7 emplacements, pièces incompatibles grisées avec la raison (socket, DDR4/DDR5, format de carte mère, longueur de GPU), calcul de la consommation et de l'alimentation recommandée, configurations prêtes à l'emploi.
- Thèmes sombre et clair, responsive, navigation clavier, `prefers-reduced-motion` respecté.
- **Avis clients** : note moyenne, répartition par étoiles, formulaire réservé aux clients connectés, badge « achat vérifié ».
- **Favoris** (liste de souhaits) liés au compte, accessibles depuis le cœur de chaque produit.
- **Codes promo** validés côté serveur (pourcentage, montant fixe, livraison offerte ; minimum d'achat, expiration, limite d'utilisation).
- **Espace administrateur** : tableau de bord (chiffre d'affaires sur 14 jours, panier moyen, meilleures ventes, stock faible), gestion des commandes (expédiée, livrée), gestion des produits (prix, stock, création, suppression).
- Stock décrémenté après paiement (bonus du module 11).

## Architecture

```
Navigateur (React) ──HTTP──> API Express ──> MongoDB Atlas
      │                          │
      └─ Stripe Elements         └─ Stripe API  <── webhook signé (payment_intent.succeeded)
```

```
backend/src
├─ config/        env, connexion MongoDB, client Stripe
├─ models/        Product, Cart (TTL), Order, User (favoris), Review, Coupon
├─ controllers/   product, cart, order, payment (webhook), auth, review, wishlist, admin
├─ middleware/    auth JWT, validation Zod, gestion d'erreurs
├─ routes/        définition des endpoints
├─ utils/         pricing (calcul des totaux), ApiError
└─ seed/          catalogue (products.js), jeu de données complet (dataset.js), insertion (seed.js)
frontend/src
├─ pages/         Home, Catalog, ProductDetail, Cart, Checkout, Confirmation, Orders, Builder, Auth, Wishlist, Admin
├─ components/    layout, cart, products, checkout, ui (illustrations SVG des produits)
├─ context/       Cart, Auth, Wishlist, Theme, Toast (React Context)
├─ services/      appels API typés (Axios)
└─ lib/           compat (moteur de compatibilité), specs, format, api, env
```

### Choix techniques

- **Prix recalculés côté serveur** : le client n'envoie que `cartId` et ses coordonnées. Le montant du `PaymentIntent` vient de la base.
- **Webhook idempotent** : `findOneAndUpdate({ status: 'pending' })` rend la transition `pending` → `paid` atomique ; un événement rejoué ne décrémente pas le stock deux fois.
- **Webhook avant `express.json()`** : Stripe exige le corps brut pour vérifier la signature.
- **Panier en base** plutôt qu'en session : il survit aux rechargements et n'exige pas de compte.
- **Illustrations SVG** générées par composant (`ProductArt`) : aucune image externe à héberger ni à charger.
- **Moteur de compatibilité pur** (`lib/compat.ts`) : fonctions sans effet de bord, entièrement testées.

## Installation

Prérequis : Node.js 20+, un cluster MongoDB Atlas, un compte Stripe en mode test, la Stripe CLI.

```bash
cp backend/.env.example backend/.env      # MONGODB_URI, JWT_SECRET, STRIPE_SECRET_KEY, CLIENT_URL
cp frontend/.env.example frontend/.env    # VITE_API_URL, VITE_STRIPE_PUBLISHABLE_KEY
npm run install:all
npm run seed                              # initialise TOUTE la base (produits, comptes, avis, commandes, codes promo)
stripe listen --forward-to localhost:5000/api/webhooks/stripe   # copier whsec_... dans backend/.env
npm run dev                               # API :5000 + frontend :5173
```

### Base de données et comptes de démonstration

`npm run seed` **vide puis remplit** la base avec un jeu de données complet et reproductible :

| Collection | Contenu |
|---|---|
| `products` | 67 produits, 10 rayons, caractéristiques techniques, notes calculées depuis les avis |
| `users` | 1 administrateur + 6 clients (mots de passe hachés avec bcrypt) |
| `reviews` | environ 230 avis, un par client et par produit, dont des achats vérifiés |
| `orders` | 45 commandes sur 30 jours, tous statuts (payée, expédiée, livrée, en attente, échouée) |
| `coupons` | `BIENVENUE10`, `RENTREE20` (dès 300 €), `MOINS25` (dès 200 €), `LIVRAISON`, `EXPIRE` (périmé, pour tester l'erreur) |
| `carts` | créée à l'usage, supprimée automatiquement après 7 jours (index TTL) |

| Compte | E-mail | Mot de passe |
|---|---|---|
| Administrateur | `admin@novabyte.fr` | `Admin123!` |
| Client (avec favoris) | `camille@example.com` | `Demo1234!` |

Carte de test : `4242 4242 4242 4242`, date future, CVC quelconque. Refus : `4000 0000 0000 0002`. 3D Secure : `4000 0025 0000 3155`.

### Scripts

| Commande | Effet |
|---|---|
| `npm run install:all` | installe les dépendances des trois `package.json` |
| `npm run dev` | lance backend et frontend simultanément |
| `npm run build` | build de production du frontend |
| `npm start` | démarre l'API en production |
| `npm run seed` | réinitialise le catalogue |
| `npm test` | tests backend puis frontend |
| `npm run docker:up` | lance l'ensemble avec Docker (base Mongo locale incluse) |

## API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/products` | liste filtrée et paginée (`q`, `category`, `maxPrice`, `inStock`, `sort`, `page`) |
| GET | `/api/products/categories` | nombre de produits par rayon |
| GET | `/api/products/:idOrSlug` | détail d'un produit |
| GET | `/api/cart/:cartId` | lire le panier |
| POST | `/api/cart/:cartId/items` | ajouter `{ productId, quantity }` |
| PATCH | `/api/cart/:cartId/items/:productId` | modifier la quantité |
| DELETE | `/api/cart/:cartId/items/:productId` | retirer une ligne |
| POST | `/api/orders/checkout` | crée la commande `pending` et le PaymentIntent |
| GET | `/api/orders/:id` | statut d'une commande (confirmation) |
| GET | `/api/orders/mine` | commandes de l'utilisateur connecté |
| POST / DELETE | `/api/cart/:cartId/coupon` | appliquer / retirer un code promo |
| GET / POST | `/api/products/:idOrSlug/reviews` | lire les avis / publier un avis (connecté) |
| GET / POST / DELETE | `/api/wishlist`, `/api/wishlist/:productId` | favoris (connecté) |
| GET | `/api/admin/stats` | chiffres du tableau de bord (admin) |
| GET / PATCH | `/api/admin/orders`, `/api/admin/orders/:id/status` | lister et faire avancer les commandes (admin) |
| GET / POST / PATCH / DELETE | `/api/admin/products` | gérer le catalogue (admin) |
| POST | `/api/webhooks/stripe` | webhook Stripe (corps brut, signature vérifiée) |
| POST | `/api/auth/register`, `/api/auth/login` | inscription, connexion (JWT) |
| GET | `/api/auth/me` | profil connecté |
| GET | `/api/health` | état du service |

## Tests

```bash
npm --prefix backend test    # 87 tests : prix et remises, produits, panier, codes promo, commande/paiement/webhook, auth, avis, favoris, admin, validité du jeu de données
npm --prefix frontend test   # 39 tests : compatibilité, composants, panier, codes promo, avis, favoris, accès admin, erreurs API
```

Stripe et MongoDB sont simulés (`jest.mock`) : les tests sont rapides, déterministes et sans réseau.

## Déploiement

Voir `docs/GUIDE_ETAPES.md` (étapes 9 à 11). En bref : backend sur **Render** (`render.yaml`), frontend sur **Vercel** (`frontend/vercel.json`), webhook Stripe de production pointant vers `/api/webhooks/stripe`, pipeline **GitHub Actions** (`.github/workflows/ci.yml`).

URLs de déploiement : *à compléter* (frontend : `...`, API : `...`).

## Captures d'écran

| | |
|---|---|
| ![Catalogue](docs/captures/catalogue.png) | ![Fiche produit](docs/captures/produit.png) |
| ![Panier](docs/captures/panier.png) | ![Paiement](docs/captures/paiement.png) |
| ![Confirmation](docs/captures/confirmation.png) | ![Configurateur](docs/captures/configurateur.png) |
| ![Incompatibilités](docs/captures/configurateur-incompatibilite.png) | ![Mes commandes](docs/captures/commandes.png) |
| ![Code promo](docs/captures/code-promo.png) | ![Avis clients](docs/captures/avis-clients.png) |
| ![Favoris](docs/captures/favoris.png) | ![Admin : tableau de bord](docs/captures/admin-tableau-de-bord.png) |
| ![Admin : commandes](docs/captures/admin-commandes.png) | ![Admin : produits](docs/captures/admin-produits.png) |
| ![Thème clair](docs/captures/mode-clair.png) | ![Mobile](docs/captures/mobile-accueil.png) |

Les captures ont été réalisées avec une API simulée ; le formulaire de carte de la capture « paiement » illustre le rendu de Stripe Elements.

## Pistes d'amélioration

Remboursements via Stripe, e-mails de confirmation, comparateur de produits, import de produits par CSV.
