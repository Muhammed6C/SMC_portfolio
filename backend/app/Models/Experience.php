<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    use HasFactory;

    protected $table = 'experiences';

    public const CREATED_AT = 'cree_le';
    public const UPDATED_AT = 'mis_a_jour_le';

    protected $fillable = [
        'titre_poste',
        'entreprise',
        'lieu',
        'type_contrat',
        'date_debut',
        'date_fin',
        'en_cours',
        'description',
        'realisations',
        'technologies',
        'ordre_affichage',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'date',
            'date_fin' => 'date',
            'en_cours' => 'boolean',
            'realisations' => 'array',
            'technologies' => 'array',
            'ordre_affichage' => 'integer',
        ];
    }

    public function scopeChronological($query)
    {
        return $query->orderBy('ordre_affichage')->orderBy('date_debut', 'desc');
    }
}
