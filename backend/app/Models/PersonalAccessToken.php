<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\MorphTo;
use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;

class PersonalAccessToken extends SanctumPersonalAccessToken
{
    protected $table = 'jetons_acces_personnels';

    public const CREATED_AT = 'cree_le';
    public const UPDATED_AT = 'mis_a_jour_le';

    protected $fillable = [
        'nom',
        'jeton',
        'permissions',
        'expire_le',
    ];

    protected $hidden = [
        'jeton',
    ];

    protected $casts = [
        'permissions' => 'array',
        'derniere_utilisation_le' => 'datetime',
        'expire_le' => 'datetime',
    ];

    public function tokenable(): MorphTo
    {
        return $this->morphTo('tokenable', 'type_entite', 'id_entite');
    }

    public static function findToken($token): ?static
    {
        if (! str_contains($token, '|')) {
            return static::where('jeton', hash('sha256', $token))->first();
        }

        [$id, $plainTextToken] = explode('|', $token, 2);

        if (! ctype_digit($id)) {
            return null;
        }

        $instance = static::find($id);

        if ($instance && hash_equals($instance->jeton, hash('sha256', $plainTextToken))) {
            return $instance;
        }

        return null;
    }

    public function can($ability): bool
    {
        return in_array('*', $this->permissions ?? [], true)
            || in_array($ability, $this->permissions ?? [], true);
    }

    public function cant($ability): bool
    {
        return ! $this->can($ability);
    }
}
