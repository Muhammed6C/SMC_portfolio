# Architecture détaillée du projet Portfolio

## 1. Vue d'ensemble

Ce dépôt est un monorepo full-stack composé de deux applications indépendantes :

- **Frontend** : interface React/TypeScript servie par Vite.
- **Backend** : API REST Laravel servie par PHP-FPM et Nginx.
- **Base de données** : PostgreSQL.
- **Stockage des fichiers** : Cloudflare R2 via une API compatible S3.
- **Orchestration locale** : Docker Compose.
- **Administration** : interface protégée intégrée au frontend et authentifiée avec Laravel Sanctum.

Le frontend présente les projets, compétences, expériences et un formulaire de contact. L'espace d'administration permet de gérer le contenu et les messages reçus.

```text
Navigateur
   |
   | HTTP/HTTPS
   v
React + Vite
   |
   | Axios, JSON et FormData
   v
Nginx -> PHP-FPM -> Laravel API
                            |
               +------------+-------------+
               |                          |
               v                          v
          PostgreSQL                Cloudflare R2
          données métiers            images/médias
```

## 2. Structure du dépôt

```text
portfolio/
|-- docker-compose.yml       Orchestration des services locaux
|-- .env.example             Variables Docker et services externes
|-- README.md                Guide d'installation et de déploiement
|-- backend/
|   |-- app/
|   |   |-- Http/
|   |   |   |-- Controllers/ Contrôleurs publics et administrateurs
|   |   |   |-- Requests/    Validation des entrées
|   |   |   `-- Resources/   Formatage des réponses JSON
|   |   |-- Models/          Modèles Eloquent
|   |   `-- Services/        Service de stockage média
|   |-- bootstrap/app.php    Initialisation Laravel 13
|   |-- config/              CORS, stockage, administration
|   |-- database/
|   |   |-- migrations/      Schéma PostgreSQL
|   |   `-- seeders/         Création initiale de l'administrateur
|   |-- docker/              Nginx, Supervisor et point d'entrée
|   |-- routes/api.php       Routes publiques et protégées
|   `-- Dockerfile           Images dev et production
`-- frontend/
    |-- src/
    |   |-- components/      Navigation, mise en page, protection des routes
    |   |-- context/         Authentification frontend
    |   |-- pages/           Pages publiques et administration
    |   |-- services/        Client Axios et appels API
    |   `-- types/           Modèles TypeScript
    |-- package.json         Dépendances et scripts Vite
    `-- vercel.json          Proxy API et SPA fallback
```

## 3. Architecture frontend

### 3.1 Technologies

- React 18.
- TypeScript 5.
- Vite 5.
- React Router 6 pour la navigation côté client.
- Axios pour les appels HTTP et les intercepteurs.
- Tailwind CSS 3 pour le design et la mise en page.
- Lucide React pour les icônes.

Le point d'entrée est `src/main.tsx`, qui monte `<App />` dans l'élément DOM `root`. `src/App.tsx` centralise les routes.

### 3.2 Organisation de l'application

L'application possède deux grands ensembles de routes :

- **Partie publique** :
  - `/` : accueil.
  - `/projects` : liste des projets publiés.
  - `/skills` : compétences visibles.
  - `/experiences` : parcours professionnel.
  - `/contact` : formulaire d'envoi de message.
- **Partie administration** :
  - `/admin/login` : connexion.
  - `/admin/dashboard` : statistiques et accès aux sections.
  - `/admin/projects` : gestion des projets.
  - `/admin/skills` : gestion des compétences.
  - `/admin/experiences` : gestion des expériences.
  - `/admin/messages` : lecture et gestion des messages.

Les composants publics partagent `Navbar` et `Footer`. Les pages administratives utilisent `AdminLayout`, `AdminSidebar` et `ProtectedRoute`.

Sur la page d'accueil (`src/pages/Home.tsx`), `AboutSection` présente un récit en trois étapes. `AboutScene`, chargée à la demande, met en scène les modèles GLB du bureau et du rack ; elle adapte l'éclairage au thème et reste statique sur mobile ou lorsque la réduction des animations est activée. Un affichage de repli préserve le contenu si WebGL est indisponible.

### 3.3 Couche API frontend

Le module `src/services/api.ts` expose un client Axios unique :

- Base URL fournie par `VITE_API_BASE_URL`, sinon `/api`.
- Header `Accept: application/json`.
- Envoi automatique du Bearer token Sanctum depuis `localStorage`.
- Envoi d'erreurs 401 vers la page de connexion administrative.
- Séparation des méthodes publiques (`publicApi`) et administratives (`adminApi`).

Pour les projets et compétences avec fichiers, les mises à jour utilisent `FormData` avec `_method=PUT` afin de contourner les limites courantes des requêtes multipart lors des mises à jour.

### 3.4 Authentification frontend

`AuthContext` maintient l'utilisateur, le jeton et l'état de chargement.

1. Au démarrage, le contexte récupère le jeton sauvegardé.
2. Il appelle `/api/admin/me` pour valider la session.
3. En cas d'échec, les valeurs locales sont supprimées.
4. Après connexion, le jeton et l'utilisateur sont sauvegardés dans `localStorage`.
5. `ProtectedRoute` attend la validation initiale puis bloque l'accès aux routes `/admin`.
6. La déconnexion invalide le token côté API puis nettoie également l'état local.

Le contrôle React protège l'interface, mais l'autorité d'accès réelle reste Laravel : chaque route sensible est également protégée par `auth:sanctum`.

### 3.5 Types frontend

`src/types/index.ts` décrit les structures principales : `User`, `AuthResponse`, `Project`, `Skill`, `Experience`, `ContactMessagePayload` et `Message`. Ces types servent de contrat TypeScript pour les données reçues du backend.

## 4. Architecture backend

### 4.1 Technologie et démarrage

Le backend utilise :

- PHP 8.3.
- Laravel 13, conformément à `composer.json`.
- Laravel Sanctum pour les tokens personnels.
- Eloquent ORM pour l'accès aux données.
- PostgreSQL 16.
- Flysystem S3 pour Cloudflare R2.
- PHPUnit pour les tests PHP disponibles selon l'infrastructure du projet.

`bootstrap/app.php` charge exclusivement les routes API depuis `routes/api.php`, active l'API stateful et expose également la route de santé `/up` fournie par Laravel.

### 4.2 Couche HTTP

Le flux d'une requête suit généralement cette chaîne :

```text
Route
  -> Middleware Sanctum si administrateur
  -> FormRequest pour la validation
  -> Controller
  -> Model Eloquent
  -> Service média si nécessaire
  -> JsonResource ou JSON
```

Les contrôleurs sont séparés entre :

- `Api/Public` : données publiées et création de messages.
- `Api/Admin` : authentification et gestion complète du contenu.

Les `FormRequest` isole les règles de validation. Les `JsonResource` standardisent les objets retournés et évitent l'exposition directe des modèles Eloquent.

### 4.3 Routes API

#### Vérification

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/health` | Public | Vérifier que le service API fonctionne |

#### Partie publique

| Méthode | Route | Rôle |
|---|---|---|
| `GET` | `/api/v1/projects` | Lister les projets publiés |
| `GET` | `/api/v1/projects/{slug}` | Lire un projet publié par slug ou ID |
| `GET` | `/api/v1/skills` | Lister les compétences visibles |
| `GET` | `/api/v1/experiences` | Lister les expériences chronologiquement |
| `POST` | `/api/v1/contact` | Enregistrer un message de contact |

#### Authentification

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| `POST` | `/api/admin/login` | Public | Vérifier les identifiants et créer un token |
| `GET` | `/api/admin/me` | Sanctum | Lire le profil administrateur |
| `POST` | `/api/admin/logout` | Sanctum | Révoquer le token courant |

#### Administration

Les ressources suivantes sont protégées par `auth:sanctum` :

| Ressource | Opérations |
|---|---|
| `/api/admin/projects` | Liste, création, lecture, modification et suppression |
| `/api/admin/skills` | Liste, création, lecture, modification et suppression |
| `/api/admin/experiences` | Liste, création, lecture, modification et suppression |
| `/api/admin/messages` | Liste, lecture, marquage comme lu et suppression |

Les messages n'ont pas de routes de création ou de modification via l'administration ; ils proviennent du formulaire public.

### 4.4 Authentification Sanctum

Le seeder crée un utilisateur unique à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD`. `firstOrCreate` ne remplace pas le mot de passe d'un administrateur déjà existant.

Lors de la connexion :

1. `LoginRequest` valide email et mot de passe.
2. L'utilisateur est recherché par email.
3. Laravel vérifie le hash avec `Hash::check`.
4. Un `personal access token` Sanctum est créé.
5. Le frontend reçoit `token`, `token_type` et les données publiques de l'utilisateur.
6. Les requêtes suivantes transmettent `Authorization: Bearer <token>`.
7. La déconnexion supprime uniquement le token d'accès courant.

### 4.5 Modèles et schéma

#### Utilisateurs

La table `users` contient l'identité administrateur : nom, email unique, mot de passe hashé et horodatages.

#### Personal access tokens

La table `personal_access_tokens` appartient polymorphiquement à un utilisateur, avec nom du token, hash visible limité, capacités facultatives, date d'expiration et date de dernier usage.

#### Projets

La table `projects` contient :

- titre, résumé et description ;
- slug unique ;
- chemin et URL de la miniature ;
- URLs de démonstration et dépôt ;
- technologies sous forme JSONB ;
- indicateurs `featured` et `is_published` ;
- ordre d'affichage ;
- dates de création/modification.

Un projet publié est exposé via le scope `published`. Son `display_order` puis sa date déterminent l'ordre public.

#### Compétences

La table `skills` contient :

- nom et catégorie ;
- niveau de maîtrise de 0 à 100 ;
- URL ou chemin éventuel d'une icône ;
- ordre d'affichage ;
- visibilité publique.

Le scope `visible` renvoie uniquement les compétences actives et les trie par ordre d'affichage.

#### Expériences

La table `experiences` contient le poste, l'entreprise, la localisation, le type d'emploi, les dates, l'état courant, la description, les réalisations, les technologies et l'ordre d'affichage.

Les réalisations et technologies sont stockées en JSONB. Le scope `chronological` trie d'abord par ordre explicite, puis par date de début.

#### Messages

La table `messages` contient l'expéditeur, son adresse email, le sujet, le contenu, l'adresse IP, l'état de lecture et la date de lecture. Les messages sont triés du plus récent au plus ancien dans l'administration.

### 4.6 Validation

Exemples de règles importantes :

- Projet : titre, résumé et slug uniques, URLs valides, image limitée à 5 Mo et formats jpeg/png/webp/svg.
- Contact : nom requis, email valide, contenu entre 10 et 5000 caractères.
- Connexion : email et mot de passe requis avec format adapté.
- Les tableaux JSON de technologies, réalisations et technologies d'expérience doivent contenir des chaînes.

Les erreurs de validation Laravel sont retournées au format API et interceptables par le frontend.

## 5. Architecture du stockage média

`MediaStorageService` centralise les opérations de fichiers :

- génération d'un nom unique fondé sur le slug du nom d'origine, une chaîne aléatoire et l'extension ;
- stockage dans un sous-dossier comme `projects` ;
- visibilité publique ;
- calcul de l'URL publique à partir de `R2_URL` ;
- suppression du fichier ancien lors d'une mise à jour ou d'une suppression.

Le disque par défaut est configuré avec `FILESYSTEM_DISK=r2`. Le backend peut utiliser le disque `local` ou `public`, mais les chargements sont orientés vers R2 dans la configuration Docker.

Le chemin de stockage reste séparé de l'URL publique :

- `thumbnail_path` permet au backend de supprimer ou remplacer le fichier.
- `thumbnail_url` est l'adresse consommée directement par le frontend.

## 6. Infrastructure Docker

### 6.1 Services locaux

Docker Compose démarre quatre services applicatifs et optionnels :

| Service | Rôle | Accès local |
|---|---|---|
| `db` | PostgreSQL 16 Alpine | Port 5432 |
| `backend` | Laravel, Nginx et PHP-FPM | Port 8000 |
| `frontend` | React via le serveur Vite | Port 5173 |
| `pgadmin` | Interface PostgreSQL | Port 5050 |

Le réseau Docker `portfolio_network` permet aux conteneurs de communiquer par nom de service. PostgreSQL est nommé `db` depuis le backend.

### 6.2 Backend dans le conteneur

Le Dockerfile possède quatre étapes :

1. `base` : PHP 8.3-FPM, Nginx, Supervisor, Composer et extensions PostgreSQL/images.
2. `development` : PHP avec configuration de développement.
3. `vendor` : dépendances Composer sans développement pour la production.
4. `production` : sources finales, dépendances optimisées et configuration PHP production.

Nginx écoute sur le port 80, redirige les requêtes vers `public/index.php` et transmet les fichiers PHP à PHP-FPM sur `127.0.0.1:9000`. Supervisor maintient PHP-FPM et Nginx actifs.

En production ou sur plateforme cloud, `entrypoint.sh` adapte éventuellement Nginx au port fourni par `PORT`, prépare les dossiers de cache/storage et exécute le cache Laravel.

### 6.3 Frontend dans le conteneur

Le frontend utilise l'image Node 20 Alpine. Docker monte les sources locales, installe les dépendances puis exécute le serveur Vite sur `0.0.0.0:5173`.

`VITE_API_BASE_URL` est configurée sur `http://localhost:8000/api`. Vite possède également un proxy `/api` vers le backend via `VITE_BACKEND_LOCAL_URL` ou `http://localhost:8000`.

### 6.4 Persistance

Deux volumes Docker persistent les données :

- `postgres_data` : contenu PostgreSQL.
- `pgadmin_data` : configuration pgAdmin.

Le dossier backend est monté dans le conteneur pour permettre le développement avec rechargement des fichiers PHP. Le dossier `vendor` est isolé dans un volume anonyme.

## 7. CORS et exposition HTTP

La configuration CORS autorise :

- l'origine `FRONTEND_URL`;
- les origines locales sur le port 5173;
- les domaines Vercel correspondant au motif HTTPS;
- toutes les méthodes et tous les headers;
- les informations d'identification.

Nginx ajoute des headers de sécurité comme `X-Frame-Options`, `X-Content-Type-Options` et `X-XSS-Protection`.

## 8. Déploiement

### 8.1 Frontend sur Vercel

Le fichier `vercel.json` définit :

- un proxy `/api/:path*` vers l'URL Render du backend ;
- un fallback vers `/index.html` pour le routage SPA ;
- des headers de sécurité applicables à toutes les réponses.

Lors d'un changement d'URL backend, les destinations de `vercel.json` et `VITE_API_BASE_URL` doivent être mises à jour.

### 8.2 Backend sur un hébergement Docker

Le stage `production` du Dockerfile peut être utilisé sur un service Docker tel que Render. Nginx et PHP-FPM tournent ensemble dans le même conteneur supervisé.

Les variables suivantes doivent être configurées par la plateforme :

- `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`.
- `FRONTEND_URL`.
- paramètres PostgreSQL.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_URL`.
- `FILESYSTEM_DISK=r2`.

### 8.3 Base de données

Le déploiement nécessite les migrations Laravel. Un déploiement initial exécute :

```powershell
php artisan migrate --seed
```

Le seeder doit être exécuté avec des identifiants administrateur valides.

## 9. Flux fonctionnels principaux

### 9.1 Affichage d'un projet

1. La page React appelle `publicApi.getProjects`.
2. Axios envoie `GET /api/v1/projects`.
3. Laravel applique le scope `published`.
4. PostgreSQL retourne les projets triés.
5. `ProjectResource` transforme les données JSON.
6. React affiche les données et les URLs R2.

### 9.2 Envoi d'un message

1. L'utilisateur remplit la page Contact.
2. Axios envoie `POST /api/v1/contact`.
3. `ContactMessageRequest` valide les champs.
4. Le contrôleur crée un modèle `Message`.
5. L'adresse IP source est enregistrée.
6. Le frontend reçoit une confirmation.
7. Le message apparaît dans l'administration.

### 9.3 Modification d'un projet avec image

1. L'administrateur sélectionne ou saisit les données.
2. Le frontend construit un `FormData`.
3. La requête est protégée par le token Sanctum.
4. `ProjectRequest` valide les données et l'image.
5. `MediaStorageService` téléverse la nouvelle image vers R2.
6. L'ancien fichier est supprimé si nécessaire.
7. Le modèle `Project` est créé ou mis à jour.
8. `ProjectResource` retourne l'objet normalisé.

### 9.4 Lecture d'un message

Le contrôleur de message marque automatiquement `is_read=true` lors d'un affichage individuel. Une route dédiée permet également de changer l'état depuis la liste. La date de lecture est enregistrée dans `read_at`.

## 10. Sécurité

- Les mots de passe administrateur sont hashés avec bcrypt.
- Les routes administratives sont protégées côté serveur par Sanctum.
- Les jetons personnels peuvent être révoqués individuellement.
- Les formulaires sont validés par des `FormRequest`.
- Le backend limite les types et tailles d'images.
- L'adresse IP du formulaire de contact peut être enregistrée.
- Les secrets ne doivent jamais être commités.
- Les fichiers `.env` sont locaux ou gérés par les plateformes d'hébergement.
- Les origines CORS doivent rester restreintes aux domaines applicatifs.
- L'environnement de production désactive le débogage.

## 11. Variables d'environnement

À la racine :

- ports Docker ;
- paramètres PostgreSQL ;
- paramètres pgAdmin ;
- informations R2 ;
- URL backend/frontend.

Dans `backend/.env` :

- configuration Laravel ;
- identifiants administrateur ;
- clé application ;
- PostgreSQL ;
- session ;
- CORS et Sanctum ;
- R2.

Dans `frontend/.env` :

- `VITE_API_BASE_URL` ;
- `VITE_R2_PUBLIC_URL` ;
- métadonnées optionnelles du portfolio.

## 12. Scripts et commandes utiles

### Développement Docker

```powershell
docker compose up -d --build
docker compose exec backend composer install
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
npm run build
npm run lint
```

### Backend

```powershell
cd backend
composer install
php artisan migrate
php artisan migrate --seed
php artisan route:list
```

## 13. Points d'extension

Le projet peut évoluer selon ces axes :

- ajout d'une pagination aux listes publiques ;
- ajout d'une recherche et de filtres côté API ;
- ajout d'images pour les compétences ;
- stockage de plusieurs médias par projet ;
- expiration des jetons Sanctum ;
- ajout d'envoi d'e-mail et de file de messages ;
- ajout de rôles administrateurs ;
- tests automatisés backend et frontend ;
- CI/CD pour les migrations, builds et déploiements ;
- observabilité via logs structurés et suivi des erreurs ;
- remplacement ou ajout d'un CDN pour les médias.

## 14. Conventions architecturales

- Une ressource Eloquent ne doit pas être exposée directement : les réponses publiques passent par les `JsonResource`.
- Toute entrée externe doit être validée dans une `FormRequest`.
- Toute logique liée à R2 doit passer par `MediaStorageService`.
- La partie administrative doit toujours avoir un garde frontend et un middleware backend.
- Les vues React utilisent les types TypeScript comme contrat avec l'API.
- Les fichiers publics doivent être séparés des fichiers administratifs dans les URLs et routes.
- Les migrations sont la source de vérité pour le schéma PostgreSQL.

## 15. Incohérence de version observée

Les manifestes, le README et la description Composer identifient actuellement le backend comme Laravel 13. Toutefois, plusieurs textes statiques du frontend affichent encore « Laravel 11 », notamment dans le tableau de bord, le pied de page et la page d'accueil.

Cette mention correspond à une correction de contenu encore à effectuer : elle ne doit pas être utilisée comme référence technique. La version réellement déclarée dans `backend/composer.json` doit rester la source de vérité jusqu'à la mise à jour de ces affichages.
