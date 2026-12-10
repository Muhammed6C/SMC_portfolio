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
            'titre_poste' => $this->titre_poste,
            'entreprise' => $this->entreprise,
            'lieu' => $this->lieu,
            'type_contrat' => $this->type_contrat,
            'date_debut' => $this->date_debut?->format('Y-m-d'),
            'date_fin' => $this->date_fin?->format('Y-m-d'),
            'en_cours' => (bool) $this->en_cours,
            'description' => $this->description,
            'realisations' => $this->realisations ?? [],
            'technologies' => $this->technologies ?? [],
            'ordre_affichage' => (int) $this->ordre_affichage,
        ];
    }
}
