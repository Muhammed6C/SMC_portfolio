# ==============================================================================
# Multi-stage Dockerfile pour Laravel 13 (PHP 8.3-FPM + Nginx + PostgreSQL)
# Conçu pour un développement local fluide et un déploiement optimisé sur Render
# ==============================================================================

# ------------------------------------------------------------------------------
# Étape 1 : Image de base commune
# ------------------------------------------------------------------------------
FROM php:8.3-fpm-alpine AS base

# Installation des dépendances système requises pour les extensions PHP et les outils
RUN apk add --no-cache \
    curl \
    git \
    nginx \
    supervisor \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    libzip-dev \
    oniguruma-dev \
    postgresql-dev \
    icu-dev \
    bash

# Configuration et installation des extensions PHP
RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        pdo_pgsql \
        pgsql \
        mbstring \
        zip \
        gd \
        intl \
        opcache \
        bcmath

# Installation de Composer depuis l'image officielle
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Configuration d'environnement de travail
WORKDIR /var/www/html

# Configuration Nginx & Supervisor
COPY docker/nginx/default.conf /etc/nginx/http.d/default.conf
COPY docker/supervisor/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# ------------------------------------------------------------------------------
# Étape 2 : Environnement de développement
# ------------------------------------------------------------------------------
FROM base AS development

# Configuration PHP pour le dev
RUN mv "$PHP_INI_DIR/php.ini-development" "$PHP_INI_DIR/php.ini"

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]

# ------------------------------------------------------------------------------
# Étape 3 : Stage de build des dépendances (Production)
# ------------------------------------------------------------------------------
FROM base AS vendor

WORKDIR /var/www/html

COPY composer.json composer.lock* ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# ------------------------------------------------------------------------------
# Étape 4 : Image finale de Production (Render / Cloud Container)
# ------------------------------------------------------------------------------
FROM base AS production

# Configuration PHP pour la production
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

# Copie des fichiers sources de l'application
COPY . /var/www/html
COPY --from=vendor /var/www/html/vendor /var/www/html/vendor

# Attribution des permissions aux dossiers de stockage et de cache
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

EXPOSE 80

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
