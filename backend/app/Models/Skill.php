<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    use HasFactory;

    protected $table = 'competences';

    public const CREATED_AT = 'cree_le';
    public const UPDATED_AT = 'mis_a_jour_le';

    protected $fillable = [
        'nom',
        'categorie',
        'niveau_maitrise',
        'url_icone',
        'chemin_icone',
        'ordre_affichage',
        'est_visible',
    ];

    protected function casts(): array
    {
        return [
            'niveau_maitrise' => 'integer',
            'ordre_affichage' => 'integer',
            'est_visible' => 'boolean',
        ];
    }

    public function scopeVisible($query)
    {
        return $query->where('est_visible', true)->orderBy('ordre_affichage');
    }
}
