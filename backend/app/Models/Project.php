<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $table = 'projets';

    public const CREATED_AT = 'cree_le';
    public const UPDATED_AT = 'mis_a_jour_le';

    protected $fillable = [
        'titre',
        'slug',
        'resume',
        'description',
        'chemin_miniature',
        'url_miniature',
        'url_demo',
        'url_github',
        'technologies',
        'mis_en_avant',
        'ordre_affichage',
        'est_publie',
    ];

    protected function casts(): array
    {
        return [
            'technologies' => 'array',
            'mis_en_avant' => 'boolean',
            'est_publie' => 'boolean',
            'ordre_affichage' => 'integer',
        ];
    }

    /**
     * Scope pour les projets visibles côté public
     */
    public function scopePublished($query)
    {
        return $query->where('est_publie', true)->orderBy('ordre_affichage')->orderBy(self::CREATED_AT, 'desc');
    }

    /**
     * Scope pour les projets mis en avant
     */
    public function scopeFeatured($query)
    {
        return $query->where('mis_en_avant', true)->where('est_publie', true);
    }
}
