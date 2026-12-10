<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ExperienceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'titre_poste' => ['required', 'string', 'max:255'],
            'entreprise' => ['required', 'string', 'max:255'],
            'lieu' => ['nullable', 'string', 'max:255'],
            'type_contrat' => ['nullable', 'string', 'max:50'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['nullable', 'date', 'after_or_equal:date_debut'],
            'en_cours' => ['boolean'],
            'description' => ['nullable', 'string'],
            'realisations' => ['nullable', 'array'],
            'realisations.*' => ['string'],
            'technologies' => ['nullable', 'array'],
            'technologies.*' => ['string'],
            'ordre_affichage' => ['nullable', 'integer'],
        ];
    }
}
