# Portfolio full-stack

Application de portfolio avec un site public, une API Laravel et une interface d'administration.

## Technologies

- **Frontend :** React 18, TypeScript et Vite
- **Backend :** Laravel 13, PHP 8.3+ et API REST
- **Base de données :** PostgreSQL 16
- **Stockage des médias :** Cloudflare R2, compatible S3
- **Développement local :** Docker Compose

## Démarrage local avec Docker

Prérequis : Docker Desktop avec Docker Compose.

Depuis la racine du dépôt, crée les fichiers d'environnement :

```powershell
Copy-Item .\.env.example .\.env
Copy-Item .\backend\.env.example .\backend\.env
```

Ouvre `backend/.env` et définis `ADMIN_EMAIL` et `ADMIN_PASSWORD` avec les identifiants locaux souhaités. Choisis un mot de passe robuste. Ces valeurs ne doivent pas être ajoutées au dépôt.

Dans `.env` à la racine, remplace également les valeurs locales de base de données et de pgAdmin si nécessaire. Elles ne sont destinées qu'au développement local.

Démarre les services et initialise Laravel :

```powershell
docker compose up -d --build
docker compose exec backend composer install
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
```

Le seeder crée l'administrateur à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `backend/.env`. Il s'arrête avec une erreur si ces variables ne sont pas définies.

| Service | Adresse |
|---|---|
| Portfolio et administration | http://localhost:5173 |
| Connexion à l'administration | http://localhost:5173/admin/login |
| API Laravel | http://localhost:8000 |
| Vérification de l'API | http://localhost:8000/api/health |
| PostgreSQL | localhost:5432 |
| pgAdmin | http://localhost:5050 |

Les routes publiques de l'API sont sous `/api/v1` (projets, compétences, expériences et contact). Les routes d'administration sont sous `/api/admin` et utilisent Laravel Sanctum.

## Cloudflare R2

Pour activer l'envoi et le stockage des médias, configure les variables `R2_*` dans le fichier `.env` à la racine lorsque tu utilises Docker Compose. Les identifiants R2 réels ne doivent jamais être commités. Les valeurs d'exemple ne permettent pas de se connecter à R2.

## Déploiement

- **Backend :** le dossier `backend/` contient le Dockerfile prévu pour un service Docker tel que Render.
- **Frontend :** le dossier `frontend/` peut être déployé sur Vercel. Le fichier `frontend/vercel.json` redirige `/api/*` vers le backend actuellement configuré ; adapte cette URL à ton service avant le déploiement.

En production, configure les variables secrètes directement sur les plateformes d'hébergement : `APP_KEY`, les paramètres de base de données, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL` et les identifiants R2 si utilisés. Définis `APP_ENV=production` et `APP_DEBUG=false`. N'utilise pas les identifiants ou mots de passe locaux des fichiers d'exemple.

Pour Neon, configure `DB_CONNECTION=pgsql` et `DATABASE_URL` (ou `DB_URL`) avec l'URL PostgreSQL fournie par Neon. Avec des variables séparées, configure `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` et `DB_SSLMODE=require`.

## Sécurité

- Ne pousse jamais les fichiers `.env` ; seuls les fichiers `.env.example` sont destinés au dépôt.
- Les fichiers `.env.example` contiennent des valeurs d'exemple à remplacer localement.
- Pour créer un nouvel administrateur, configure `ADMIN_EMAIL` et `ADMIN_PASSWORD` avant d'exécuter le seeder.
- `firstOrCreate` ne modifie pas le mot de passe d'un administrateur déjà existant ; réinitialise-le séparément si nécessaire.
