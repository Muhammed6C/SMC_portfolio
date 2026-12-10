<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    use HasFactory;

    protected $table = 'messages';

    public const CREATED_AT = 'cree_le';
    public const UPDATED_AT = 'mis_a_jour_le';

    protected $fillable = [
        'nom_expediteur',
        'email_expediteur',
        'sujet',
        'contenu',
        'adresse_ip',
        'est_lu',
        'lu_le',
    ];

    protected function casts(): array
    {
        return [
            'est_lu' => 'boolean',
            'lu_le' => 'datetime',
        ];
    }
}
