<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExperienceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'role_title' => $this->role_title,
            'company' => $this->company,
            'location' => $this->location,
            'employment_type' => $this->employment_type,
            'start_date' => $this->start_date?->format('Y-m-d'),
            'end_date' => $this->end_date?->format('Y-m-d'),
            'is_current' => (bool) $this->is_current,
            'description' => $this->description,
            'achievements' => $this->achievements ?? [],
            'technologies' => $this->technologies ?? [],
            'display_order' => (int) $this->display_order,
        ];
    }
}
