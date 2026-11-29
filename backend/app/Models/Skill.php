<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'category',
        'proficiency',
        'icon_url',
        'icon_path',
        'display_order',
        'is_visible',
    ];

    protected function casts(): array
    {
        return [
            'proficiency' => 'integer',
            'display_order' => 'integer',
            'is_visible' => 'boolean',
        ];
    }

    public function scopeVisible($query)
    {
        return $query->where('is_visible', true)->orderBy('display_order');
    }
}
