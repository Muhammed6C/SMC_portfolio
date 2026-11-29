<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
if (file_exists(__DIR__.'/../vendor/autoload.php')) {
    require __DIR__.'/../vendor/autoload.php';
    
    // Bootstrap Laravel and handle the request...
    (require_once __DIR__.'/../bootstrap/app.php')
        ->handleRequest(Request::capture());
} else {
    // Message fallback informatif avant initialisation Composer
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'initialized',
        'message' => 'Backend Laravel 13 initialisé. Exécutez "composer install" ou lancez "docker compose up".',
        'environment' => getenv('APP_ENV') ?: 'local',
        'timestamp' => date('c')
    ], JSON_PRETTY_PRINT);
}
