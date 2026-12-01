# NovaByte : guide d'étapes pour réaliser le workshop en autonomie

Ce guide vous mène de zéro à un site **déployé, testé et prêt pour la soutenance**. Chaque étape a un objectif, des actions précises et un moyen de vérifier que c'est réussi. Suivez l'ordre : chaque étape prépare la suivante.

**Ce qui a été vérifié avant livraison** : les 87 tests backend et les 39 tests frontend passent, le frontend compile sans erreur TypeScript, et le parcours complet (catalogue, panier, paiement, confirmation, commandes, configurateur) a été exécuté dans un navigateur avec une API simulée. **Ce qui n'a pas pu l'être** : la connexion à votre MongoDB Atlas, à votre compte Stripe et aux hébergeurs, car ces comptes sont les vôtres. Les étapes 2, 3, 9, 10 et 11 sont donc celles où vous validerez la chaîne réelle.

Les captures d'écran du dossier `docs/captures` viennent de cette exécution simulée : les champs de carte de la capture « paiement » sont une illustration de ce que Stripe affichera avec vos clés.

---

## Étape 0 : Préparer les outils et les comptes (30 min)

Installez : **Node.js 20 ou plus** (`node -v`), **Git**, un éditeur (VS Code), **Docker Desktop** (optionnel, étape 8) et la **Stripe CLI** (https://docs.stripe.com/stripe-cli).

Créez gratuitement : un compte **GitHub**, **MongoDB Atlas**, **Stripe** (restez en *mode test*), **Render** et **Vercel**.

Vérification : `node -v`, `git --version` et `stripe --version` répondent chacun une version.

## Étape 1 : Découvrir le projet (30 min)

Dézippez `novabyte.zip`, ouvrez le dossier dans VS Code et lisez l'arborescence :

```
novabyte/
├─ backend/    API Express : models, controllers, routes, middleware, seed, tests
├─ frontend/   React + TypeScript : pages, components, context, services, styles, tests
├─ docs/       captures d'écran et ce guide
├─ .github/workflows/ci.yml    pipeline GitHub Actions
├─ docker-compose.yml, render.yaml
└─ package.json                scripts racine (install:all, dev, test, seed...)
```

Lisez dans cet ordre pour comprendre le flux : `backend/src/models/*.js`, `backend/src/controllers/cartController.js`, `backend/src/controllers/orderController.js`, `backend/src/controllers/paymentController.js`, puis côté frontend `src/context/CartContext.tsx`, `src/pages/Checkout.tsx`, `src/pages/Confirmation.tsx`.

Le principe à retenir : **le serveur recalcule toujours les prix** depuis la base, et **c'est le webhook Stripe, pas le navigateur, qui confirme le paiement**. C'est la question que le jury posera le plus souvent.

## Étape 2 : Créer la base MongoDB Atlas (20 min)

1. Atlas > *Create* un cluster gratuit (M0).
2. *Database Access* : créez un utilisateur avec mot de passe (évitez les caractères spéciaux, ou encodez-les).
3. *Network Access* : ajoutez `0.0.0.0/0` (nécessaire pour Render ; acceptable pour un projet pédagogique).
4. *Connect* > *Drivers* : copiez l'URI et ajoutez le nom de base `novabyte` avant le `?` :
   `mongodb+srv://USER:MOTDEPASSE@cluster0.xxxxx.mongodb.net/novabyte?retryWrites=true&w=majority`

Vérification : vous avez une URI complète sous la main.

## Étape 3 : Récupérer les clés Stripe (15 min)

1. Tableau de bord Stripe, bascule **Mode test** activée.
2. *Développeurs > Clés API* : notez la clé publiable `pk_test_...` et la clé secrète `sk_test_...`.
3. Dans un terminal : `stripe login`, puis laissez de côté (le webhook local se lance à l'étape 5).

Règle : la clé **secrète** ne va jamais dans le frontend ni sur GitHub.

## Étape 4 : Configurer les variables d'environnement (10 min)

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Éditez `backend/.env` : `MONGODB_URI` (étape 2), `JWT_SECRET` (une longue chaîne aléatoire), `STRIPE_SECRET_KEY` (`sk_test_...`), `CLIENT_URL=http://localhost:5173`. Laissez `STRIPE_WEBHOOK_SECRET` vide pour l'instant.

Éditez `frontend/.env` : `VITE_API_URL=http://localhost:5000/api` et `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`.

Vérification : `git status` ne doit **jamais** montrer un fichier `.env` (le `.gitignore` les exclut).

## Étape 5 : Installer, remplir la base, lancer (20 min)

```bash
npm run install:all     # racine + backend + frontend
npm run seed            # initialise toute la base : 67 produits, 7 comptes, avis, 45 commandes, codes promo
```

Ouvrez **deux terminaux** :

```bash
# Terminal 1 : écoute des webhooks Stripe et relais vers l'API locale
stripe listen --forward-to localhost:5000/api/webhooks/stripe
# copiez la valeur whsec_... affichée, collez-la dans backend/.env (STRIPE_WEBHOOK_SECRET)

# Terminal 2 : lance API + frontend ensemble (relancez après avoir modifié .env)
npm run dev
```

Comptes créés par le seed : **administrateur** `admin@novabyte.fr` / `Admin123!`, **client** `camille@example.com` / `Demo1234!` (avec quatre favoris).

Ouvrez http://localhost:5173. Vérification : la page d'accueil affiche les rayons et 4 produits ; `http://localhost:5000/api/health` répond `{"status":"ok"}`.

## Étape 6 : Dérouler le parcours complet (30 min)

Cochez chaque point, il servira de scénario de démonstration :

- [ ] Catalogue : recherche « RTX », filtre par rayon, budget maximum, tri, pagination
- [ ] Fiche produit : caractéristiques, quantité limitée par le stock
- [ ] Ajout au panier : le tiroir s'ouvre, le compteur de la barre se met à jour, le panier survit à un rechargement de page
- [ ] Livraison offerte dès 150 € : la barre de progression évolue
- [ ] Paiement avec la carte **4242 4242 4242 4242**, date future, CVC quelconque
- [ ] Page de confirmation : « Vérification de votre paiement », puis commande confirmée
- [ ] Dans Atlas, la commande passe de `pending` à `paid` et le stock du produit baisse
- [ ] Carte refusée **4000 0000 0000 0002** : la page propose de réessayer
- [ ] Authentification 3D Secure **4000 0025 0000 3155** : l'écran d'authentification apparaît
- [ ] Création de compte, connexion, page « Mes commandes » avec la frise de suivi
- [ ] Code promo : appliquer `BIENVENUE10` dans le panier (remise de 10 %), puis tester `EXPIRE` (message d'erreur) et `RENTREE20` avec un petit panier (minimum non atteint)
- [ ] Avis : se connecter, publier un avis sur un produit, constater la note moyenne mise à jour
- [ ] Favoris : cliquer sur le cœur, ouvrir « Mes favoris » depuis la barre de navigation
- [ ] Administration : se connecter avec le compte admin, consulter le tableau de bord, marquer une commande payée comme expédiée, modifier le prix et le stock d'un produit
- [ ] Configurateur PC : choisir un Ryzen puis constater que les cartes mères Intel sont grisées avec la raison

En cas de blocage du paiement : regardez le terminal 1 (`stripe listen`) ; vous devez voir `payment_intent.succeeded` suivi d'une réponse `200`.

## Étape 7 : Lancer les tests (15 min)

```bash
npm test                          # backend puis frontend
npm --prefix backend test         # 87 tests : prix, produits, panier, codes promo, paiement/webhook, auth, avis, favoris, admin, seed
npm --prefix frontend test        # 39 tests : compatibilité, composants, panier, codes promo, avis, favoris, accès admin
```

Apprenez à expliquer **pourquoi** on simule Stripe et MongoDB dans les tests (`jest.mock`) : tests rapides, déterministes, sans réseau et sans coût.

Pour montrer la couverture : `npm --prefix backend test -- --coverage`.

## Étape 8 : Conteneurisation avec Docker (optionnel, 20 min)

```bash
export VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...   # sous Windows PowerShell : $env:VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."
docker compose up --build
```

Le site est alors sur http://localhost:8080 et l'API sur http://localhost:5000. Le compose démarre une base Mongo locale : lancez `docker compose exec backend node src/seed/seed.js` pour la remplir.

## Étape 9 : Publier le code sur GitHub et activer la CI (20 min)

```bash
git init && git add . && git commit -m "NovaByte : version initiale"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/novabyte.git
git push -u origin main
```

Dans l'onglet **Actions**, le workflow *CI/CD* exécute les tests backend, les tests frontend + build, la construction des images Docker, puis le déploiement. Vérification : tous les jobs sont verts. Les jobs de déploiement ne font rien tant que le secret de l'étape 10 n'existe pas.

## Étape 10 : Déployer le backend sur Render (30 min)

1. Render > *New* > *Web Service* (ou *Blueprint*, qui lit `render.yaml`), dépôt GitHub, **Root Directory** `backend`, build `npm ci`, start `node src/server.js`.
2. Variables d'environnement : `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `CLIENT_URL` (mettez l'URL Vercel à l'étape 11, puis redéployez).
3. Vérifiez `https://VOTRE-API.onrender.com/api/health`.
4. **Webhook Stripe de production** : Stripe > *Développeurs > Webhooks* > *Ajouter un endpoint* : `https://VOTRE-API.onrender.com/api/webhooks/stripe`, événements `payment_intent.succeeded` et `payment_intent.payment_failed`. Copiez la **clé de signature** `whsec_...` dans `STRIPE_WEBHOOK_SECRET` sur Render. (Ce n'est pas la même valeur que celle de la Stripe CLI.)
5. Facultatif : *Settings > Deploy Hook* : copiez l'URL dans un secret GitHub nommé `RENDER_DEPLOY_HOOK_URL` pour que la CI déclenche le déploiement.

Remarque : l'offre gratuite de Render s'endort après inactivité ; le premier appel peut prendre une minute. Réveillez-la avant la soutenance.

## Étape 11 : Déployer le frontend sur Vercel (15 min)

1. Vercel > *Add New Project* > importez le dépôt, **Root Directory** `frontend` (preset Vite détecté).
2. Variables : `VITE_API_URL=https://VOTRE-API.onrender.com/api` et `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`.
3. Déployez, puis copiez l'URL obtenue dans `CLIENT_URL` sur Render et redéployez le backend (sinon CORS bloque).

Vérification de bout en bout (c'est le module 10) : produits visibles, ajout au panier, paiement 4242, confirmation, statut `paid` dans Atlas.

## Étape 12 : Préparer le rendu (1 h)

Le dépôt GitHub doit contenir tout le code, un README, et votre court **rapport de retour d'expérience**. Le `README.md` fourni décrit l'architecture et les installations ; **ajoutez-y** vos URLs de déploiement. Dans le rapport, parlez de ce qui vous a bloqué et de la façon dont vous l'avez résolu : le barème valorise l'autonomie.

Correspondance avec les modules du sujet, à citer à l'oral :

| Module | Où le trouver |
|---|---|
| 1 Initialisation | `package.json` racine, `backend/`, `frontend/`, scripts npm |
| 2 Modèles | `backend/src/models/` (Product, Cart avec expiration TTL, Order, User) |
| 3 API produits et panier | `routes/index.js`, `productController.js`, `cartController.js` |
| 4 Stripe | `orderController.js` (PaymentIntent), `paymentController.js` (webhook signé, idempotent) |
| 5 Tests backend | `backend/tests/` (Jest + Supertest, Stripe simulé) |
| 6 Frontend React | `frontend/src/`, Axios dans `lib/api.ts` et `services/` |
| 7 Composants | `pages/`, `components/`, état du panier dans `CartContext.tsx`, `CheckoutForm.tsx` (Stripe Elements) |
| 8 Tests frontend | `frontend/src/__tests__/` (Testing Library + Jest) |
| 9 CI/CD | `.github/workflows/ci.yml`, Dockerfiles, `docker-compose.yml` |
| 10 Déploiement | étapes 10 et 11 ci-dessus |
| 11 Bonus | stock décrémenté par le webhook, « Mes commandes », JWT, configurateur PC, avis, favoris, codes promo, espace administrateur |

## Étape 13 : Soutenance : démonstration de 5 minutes

1. (30 s) Présenter l'idée : un magasin de matériel informatique avec un configurateur qui vérifie la compatibilité.
2. (1 min) Catalogue : recherche, filtres, fiche produit.
3. (1 min 30) Configurateur : choisir un processeur AM5, montrer les cartes mères Intel grisées, charger la base « Gamer 1440p », ajouter au panier.
4. (1 min 30) Paiement avec la carte test, confirmation, puis montrer dans Atlas la commande `paid` et le stock réduit.
5. (1 min) Se connecter en administrateur : tableau de bord, marquer la commande comme expédiée, puis voir le statut côté client dans « Mes commandes ».
6. (30 s) Montrer GitHub Actions vert et l'URL déployée.

Questions probables et réponses courtes :

- *Pourquoi ne pas faire confiance au prix envoyé par le navigateur ?* Il est modifiable ; le serveur relit le panier et recalcule (`computeTotals`).
- *Pourquoi un webhook ?* L'utilisateur peut fermer l'onglet après avoir payé ; Stripe notifie le serveur de façon fiable et signée.
- *Que se passe-t-il si Stripe renvoie deux fois le même événement ?* La transition `pending` vers `paid` est atomique : la seconde ne trouve plus de commande `pending`, le stock n'est pas décrémenté deux fois.
- *Où passent les données de carte ?* Directement dans l'iframe Stripe ; elles ne touchent jamais notre serveur.
- *Pourquoi le panier a-t-il une date d'expiration ?* Index TTL MongoDB : les paniers abandonnés sont supprimés automatiquement après 7 jours.

## Base de données : ce que contient le seed

`npm run seed` **vide puis remplit** toutes les collections : `products` (67), `users` (1 admin et 6 clients), `reviews` (environ 230), `orders` (45 sur 30 jours, tous les statuts), `coupons` (5). Les données sont générées avec un générateur pseudo-aléatoire fixe : vous obtenez toujours le même résultat. Le fichier `backend/src/seed/dataset.js` construit les données en mémoire et un test vérifie qu'elles respectent tous les schémas Mongoose.

Codes promo de démonstration : `BIENVENUE10` (10 %), `RENTREE20` (20 % dès 300 €), `MOINS25` (25 € dès 200 €), `LIVRAISON` (port offert), `EXPIRE` (périmé).

Attention : relancer le seed **efface** vos commandes et comptes. Ne le lancez pas sur une base de production contenant de vraies données.

## Étape 14 : Planning conseillé sur 10 jours

| Jours | Travail |
|---|---|
| 1 | Étapes 0 à 5 : comptes, lecture du code, premier lancement |
| 2 | Étape 6 : parcours complet, modification des modèles et du seed à votre goût |
| 3-4 | Relire et refaire à la main l'API et le webhook, étape 7 (tests backend) |
| 5 | Stripe CLI, scénarios de carte refusée et 3D Secure |
| 6-7 | Frontend : personnalisation du design, étape 7 (tests frontend) |
| 8 | Étapes 8, 9 : Docker et CI |
| 9 | Étapes 10, 11 : déploiement |
| 10 | Étapes 12, 13 : rapport et répétition de la démonstration |

## Dépannage

| Symptôme | Cause probable et correction |
|---|---|
| `MongooseServerSelectionError` | IP non autorisée dans Atlas (étape 2), ou mot de passe mal encodé dans l'URI |
| Erreur CORS dans la console | `CLIENT_URL` du backend ne correspond pas exactement à l'URL du frontend (sans `/` final) |
| Le bouton de paiement ne s'affiche pas, message sur la clé Stripe | `VITE_STRIPE_PUBLISHABLE_KEY` absente ; relancez `npm run dev` après modification du `.env` |
| Commande reste `pending` après paiement | Webhook non reçu : `stripe listen` n'est pas lancé, ou `STRIPE_WEBHOOK_SECRET` ne correspond pas |
| `Webhook Error: No signatures found` | Le corps a été parsé en JSON avant la vérification : la route webhook doit rester déclarée **avant** `express.json()` dans `app.js` |
| Page blanche en rechargeant une route sur Vercel | Fichier `vercel.json` manquant (réécriture vers `index.html`) |
| Premier appel API très lent en production | Render gratuit réveille le service ; patientez ou appelez `/api/health` avant la démo |
| Les tests frontend échouent sur `import.meta` | Le mock de `src/lib/env.ts` dans `jest.config.cjs` a été supprimé ou renommé |
