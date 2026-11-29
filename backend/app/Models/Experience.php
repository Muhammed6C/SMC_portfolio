<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    use HasFactory;

    protected $fillable = [
        'role_title',
        'company',
        'location',
        'employment_type',
        'start_date',
        'end_date',
        'is_current',
        'description',
        'achievements',
        'technologies',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'is_current' => 'boolean',
            'achievements' => 'array',
            'technologies' => 'array',
            'display_order' => 'integer',
        ];
    }

    public function scopeChronological($query)
    {
        return $query->orderBy('display_order')->orderBy('start_date', 'desc');
    }
}
