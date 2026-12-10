<?php

namespace App\Providers;

use App\Database\Migrations\FrenchMigrationRepository;
use App\Models\PersonalAccessToken;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);

        $this->app->booted(function () {
            $this->app->make('migrator');
            $this->app->singleton('migration.repository', function ($app) {
                $migrations = $app['config']['database.migrations'];
                $table = is_array($migrations)
                    ? ($migrations['table'] ?? 'migrations')
                    : (is_string($migrations) && $migrations !== '' ? $migrations : 'migrations');

                return new FrenchMigrationRepository($app['db'], $table);
            });
            $this->app->forgetInstance('migrator');

            Auth::viaRequest('sanctum', function (Request $request): ?User {
                $plainTextToken = $request->bearerToken();

                if (! $plainTextToken) {
                    return null;
                }

                $token = PersonalAccessToken::findToken($plainTextToken);

                if (! $token
                    || ($token->expire_le && $token->expire_le->isPast())) {
                    return null;
                }

                $expiration = config('sanctum.expiration');

                if ($expiration !== null
                    && (! $token->cree_le || $token->cree_le->lt(now()->subMinutes($expiration)))) {
                    return null;
                }

                $user = $token->tokenable;

                if (! $user instanceof User) {
                    return null;
                }

                $user->withAccessToken($token);
                $token->forceFill(['derniere_utilisation_le' => now()])->save();

                return $user;
            });
        });
    }
}
