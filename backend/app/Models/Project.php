<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'summary',
        'description',
        'thumbnail_path',
        'thumbnail_url',
        'demo_url',
        'github_url',
        'technologies',
        'featured',
        'display_order',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'technologies' => 'array',
            'featured' => 'boolean',
            'is_published' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    /**
     * Scope pour les projets visibles côté public
     */
    public function scopePublished($query)
    {
        return $query->where('is_published', true)->orderBy('display_order')->orderBy('created_at', 'desc');
    }

    /**
     * Scope pour les projets mis en avant
     */
    public function scopeFeatured($query)
    {
        return $query->where('featured', true)->where('is_published', true);
    }
}
