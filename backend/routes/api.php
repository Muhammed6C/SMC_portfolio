<?php

use Illuminate\Support\Facades\Route;

// Contrôleurs Publics
use App\Http\Controllers\Api\Public\ProjectController as PublicProjectController;
use App\Http\Controllers\Api\Public\SkillController as PublicSkillController;
use App\Http\Controllers\Api\Public\ExperienceController as PublicExperienceController;
use App\Http\Controllers\Api\Public\ContactController as PublicContactController;

// Contrôleurs Administration
use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\ProjectController as AdminProjectController;
use App\Http\Controllers\Api\Admin\SkillController as AdminSkillController;
use App\Http\Controllers\Api\Admin\ExperienceController as AdminExperienceController;
use App\Http\Controllers\Api\Admin\MessageController as AdminMessageController;

/*
|--------------------------------------------------------------------------
| API Routes - Portfolio Monorepo
|--------------------------------------------------------------------------
*/

// Health check endpoint (utilisé par Render et Docker)
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'portfolio-api',
        'timestamp' => now()->toIso8601String(),
    ]);
});

/*
|--------------------------------------------------------------------------
| 1. Routes Publiques (Accès libre pour le Portfolio)
|--------------------------------------------------------------------------
*/
Route::prefix('v1')->group(function () {
    // Projets
    Route::get('/projects', [PublicProjectController::class, 'index']);
    Route::get('/projects/{slug}', [PublicProjectController::class, 'show']);

    // Compétences techniques
    Route::get('/skills', [PublicSkillController::class, 'index']);

    // Parcours et expériences
    Route::get('/experiences', [PublicExperienceController::class, 'index']);

    // Formulaire de contact public
    Route::post('/contact', [PublicContactController::class, 'store']);
});

/*
|--------------------------------------------------------------------------
| 2. Routes Authentification & Administration (Laravel Sanctum)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->group(function () {
    // Connexion admin
    Route::post('/login', [AuthController::class, 'login']);

    // Espace protégé par token Sanctum
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        // CRUD complets pour l'administration
        Route::apiResource('projects', AdminProjectController::class);
        Route::apiResource('skills', AdminSkillController::class);
        Route::apiResource('experiences', AdminExperienceController::class);
        Route::apiResource('messages', AdminMessageController::class)->except(['store', 'update']);
        Route::patch('messages/{message}/read', [AdminMessageController::class, 'markAsRead']);
    });
});
