<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:100'],
            'categorie' => ['required', 'string', 'max:50'],
            'niveau_maitrise' => ['required', 'integer', 'between:0,100'],
            'icone' => ['nullable', 'image', 'mimes:svg,png,webp', 'max:2048'],
            'ordre_affichage' => ['nullable', 'integer'],
            'est_visible' => ['boolean'],
        ];
    }
}
