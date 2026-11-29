# Portfolio Dynamique Full-Stack & Administration

Plateforme web de portfolio personnel et panneau d'administration conçu selon les standards du génie logiciel moderne : architecture monorepo découplée, typage strict de bout en bout, persistance cloud résiliente et conteneurisation intégrale.

---

## 1. Vue d'ensemble de l'Architecture

Le projet adopte une approche **Monorepo à déploiement découplé** :

```
                        ┌───────────────────────────────┐
                        │      Utilisateur / Client     │
                        └───────────────┬───────────────┘
                                        │ HTTPS
                                        ▼
                        ┌───────────────────────────────┐
                        │        Vercel (Edge CDN)      │
                        │     Frontend React 18 / SPA   │
                        └───────────────┬───────────────┘
                                        │
                         Appels API     │ Proxy /api/*
                                        ▼
                        ┌───────────────────────────────┐
                        │        Render (Docker)        │
                        │    Backend Laravel 11 (API)   │
                        └───────┬───────────────┬───────┘
                                │               │
          SQL (Migrations/ORM)  │               │ S3 API (Assets/Médias)
                                ▼               ▼
            ┌───────────────────────┐       ┌───────────────────────┐
            │ Neon / Supabase PgSQL │       │     Cloudflare R2     │
            │   (PostgreSQL 16)     │       │   (Object Storage)    │
            └───────────────────────┘       └───────────────────────┘
```

### Justification des choix techniques

* **Pourquoi une architecture Monorepo ?**
  Elle centralise l'outillage, la gestion de versions et la documentation tout en maintenant une frontière étanche entre `frontend/` et `backend/`. En local, un simple `docker compose up` orchestre l'ensemble. En production, chaque pan de l'application est déployé indépendamment sur la plateforme la plus adaptée à ses spécificités (Vercel pour les assets statiques et le routage SPA ; Render pour le runtime conteneurisé PHP-FPM / Nginx).

* **Pourquoi PostgreSQL 16 ?**
  PostgreSQL apporte un typage strict, des performances relationnelles élevées, et un support natif du format `JSONB` pour indexer les collections technologiques et les listes de réalisations associées aux projets et aux expériences, éliminant ainsi le besoin de tables de liaison superflues tout en conservant une intégrité relationnelle irréprochable.

* **Pourquoi Cloudflare R2 ?**
  Les hébergeurs de conteneurs modernes (comme Render ou Fly.io) opèrent sur des systèmes de fichiers éphémères : tout fichier écrit sur le disque local est perdu lors d'un redémarrage ou d'un redéploiement. L'intégration de Cloudflare R2 (compatible S3) garantit la persistance des uploads (miniatures de projets, CV PDF) avec un coût nul sur la bande passante sortante (*zero egress fees*) et une latence de distribution minimale.

---

## 2. Structure du Monorepo

```
portfolio/
├── docker-compose.yml              # Orchestration locale (4 services)
├── .env.example                    # Variables globales partagées Docker
├── .gitignore                      # Règles d'exclusion Git globales
├── README.md                       # Documentation technique du projet
│
├── backend/                        # API RESTful Laravel 11
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   │   ├── Admin/          # Endpoints protégés (Auth, CRUD Projets, Skills, etc.)
│   │   │   │   └── Public/         # Endpoints publics (Consultation, Contact)
│   │   │   ├── Requests/           # FormRequests de validation stricte
│   │   │   └── Resources/          # API Resources (Transformation JSON)
│   │   ├── Models/                 # Modèles Eloquent (Project, Skill, Experience, Message, User)
│   │   └── Services/               # MediaStorageService (Abstraction Cloudflare R2)
│   ├── config/
│   │   ├── filesystems.php         # Définition du driver R2 compatible S3
│   │   └── cors.php                # Configuration CORS sécurisée
│   ├── database/migrations/        # Schémas PostgreSQL (projects, skills, messages, etc.)
│   ├── docker/
│   │   ├── nginx/default.conf      # Reverse proxy Nginx optimisé
│   │   ├── supervisor/             # Gestionnaire de processus PHP-FPM + Nginx
│   │   └── entrypoint.sh           # Script d'amorçage conteneur
│   ├── routes/api.php              # Définition des routes /v1/* et /admin/*
│   ├── .env.example                # Variables d'environnement Laravel & R2
│   └── Dockerfile                  # Multi-stage build (Dev & Prod Render)
│
└── frontend/                       # SPA React 18 + Vite + TypeScript
    ├── src/
    │   ├── components/layout/      # Navbar, Footer, AdminSidebar, ProtectedRoute
    │   ├── context/AuthContext.tsx # Gestion de session et tokens Sanctum
    │   ├── pages/
    │   │   ├── admin/              # Dashboard, CRUD Projets, Compétences, Boîte de réception
    │   │   └── public/             # Accueil, Projets, Compétences, Parcours, Contact
    │   ├── services/api.ts         # Client Axios centralisé avec intercepteurs
    │   └── types/                  # Interfaces et contrats TypeScript
    ├── vercel.json                 # Configuration SPA & Proxy API pour Vercel
    ├── tailwind.config.js          # Thème et design system Tailwind
    └── .env.example                # Variables d'environnement frontend
```

---

## 3. Démarrage Rapide en Local (Docker)

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et actif.
- Optionnel : Node 20+ et PHP 8.3 si vous souhaitez exécuter les outils hors conteneur.

### 1. Cloner et configurer l'environnement

```bash
# 1. Dupliquer les fichiers d'environnement
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Lancer la stack via Docker Compose

```bash
docker compose up -d --build
```

Cette commande initialise 4 conteneurs reliés sur un réseau isolé :
* **Frontend Vite :** `http://localhost:5173`
* **Backend API Laravel :** `http://localhost:8000` (Endpoint de santé : `http://localhost:8000/api/health`)
* **Base PostgreSQL 16 :** Port hôte `5432`
* **pgAdmin 4 :** `http://localhost:5050` (Identifiants définis dans `.env`)

### 3. Initialiser la base de données et l'administrateur

Exécutez les migrations PostgreSQL et le seeder dans le conteneur backend :

```bash
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
```

L'utilisateur administrateur par défaut sera créé :
* **Email :** `admin@portfolio.local`
* **Mot de passe :** `password123`

L'espace d'administration est accessible directement sur `http://localhost:5173/admin/login`.

---

## 4. Configuration de Cloudflare R2

Pour activer le stockage des médias sans impact sur le système de fichiers éphémère du backend :

1. Rendez-vous sur la console **Cloudflare Dashboard > R2**.
2. Créez un bucket nommé `portfolio-assets`.
3. Générez un jeton d'API R2 (autorisations : Lecture & Écriture).
4. Renseignez les identifiants dans `backend/.env` :

```env
FILESYSTEM_DISK=r2
R2_ACCESS_KEY_ID="votre_access_key_id"
R2_SECRET_ACCESS_KEY="votre_secret_access_key"
R2_BUCKET="portfolio-assets"
R2_ENDPOINT="https://<ACCOUNT_ID>.r2.cloudflarestorage.com"
R2_URL="https://pub-<HASH>.r2.dev"
```

Le service `App\Services\MediaStorageService` se charge automatiquement de nommer de façon unique les fichiers et de délivrer des URLs publiques sécurisées lors des créations et mises à jour de projets.

---

## 5. Guide de Déploiement en Production

### Backend sur Render
1. Créez un nouveau **Web Service** sur [Render](https://render.com).
2. Liez votre dépôt Git et pointez vers le répertoire `backend/`.
3. Choisissez l'environnement **Docker** (Render détectera automatiquement le `backend/Dockerfile` multi-stage avec le target `production`).
4. Configurez les variables d'environnement sur Render :
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY=base64:...`
   - `DB_CONNECTION=pgsql`
   - `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` (pointant vers Neon ou Supabase).
   - Les clés Cloudflare R2 (`R2_*`).
   - `FRONTEND_URL=https://votre-portfolio.vercel.app`

### Frontend sur Vercel
1. Importez le projet sur [Vercel](https://vercel.com) en définissant `frontend` comme **Root Directory**.
2. Le framework sera automatiquement reconnu comme **Vite**.
3. Dans `frontend/vercel.json`, ajustez la destination du proxy `/api/:path*` vers l'URL de votre service Render.
4. Renseignez la variable d'environnement :
   - `VITE_API_BASE_URL=/api`

---

## 6. Bonnes Pratiques & Maintenance

- **Sécurité :** Ne commitez jamais les fichiers `.env`. Les accès d'administration reposent sur des tokens Sanctum émis côté backend et stockés localement avec révocation immédiate à la déconnexion.
- **Sauvegardes BDD :** En production, activez les snapshots automatisés sur Neon ou Supabase.
- **Médias :** Lors de la suppression d'un projet via l'interface d'administration, le fichier lié sur Cloudflare R2 est automatiquement purgé pour éviter le stockage de données orphelines.
