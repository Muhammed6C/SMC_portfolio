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
            'nom' => $this->nom,
            'categorie' => $this->categorie,
            'niveau_maitrise' => (int) $this->niveau_maitrise,
            'url_icone' => $this->url_icone,
            'ordre_affichage' => (int) $this->ordre_affichage,
            'est_visible' => (bool) $this->est_visible,
        ];
    }
}
