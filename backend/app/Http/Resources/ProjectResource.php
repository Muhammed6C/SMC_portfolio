<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'slug' => $this->slug,
            'resume' => $this->resume,
            'description' => $this->description,
            'url_miniature' => $this->url_miniature,
            'url_demo' => $this->url_demo,
            'url_github' => $this->url_github,
            'technologies' => $this->technologies ?? [],
            'mis_en_avant' => (bool) $this->mis_en_avant,
            'ordre_affichage' => (int) $this->ordre_affichage,
            'est_publie' => (bool) $this->est_publie,
            'cree_le' => $this->cree_le?->toIso8601String(),
            'mis_a_jour_le' => $this->mis_a_jour_le?->toIso8601String(),
        ];
    }
}
