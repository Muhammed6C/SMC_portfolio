<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom_expediteur' => $this->nom_expediteur,
            'email_expediteur' => $this->email_expediteur,
            'sujet' => $this->sujet,
            'contenu' => $this->contenu,
            'est_lu' => (bool) $this->est_lu,
            'lu_le' => $this->lu_le?->toIso8601String(),
            'cree_le' => $this->cree_le?->toIso8601String(),
        ];
    }
}
