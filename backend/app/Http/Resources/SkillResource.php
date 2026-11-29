<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'proficiency' => (int) $this->proficiency,
            'icon_url' => $this->icon_url,
            'display_order' => (int) $this->display_order,
            'is_visible' => (bool) $this->is_visible,
        ];
    }
}
