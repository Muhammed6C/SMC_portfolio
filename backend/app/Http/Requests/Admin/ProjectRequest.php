<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $projectId = $this->route('project')?->id ?? $this->route('project');

        return [
            'titre' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('projets', 'slug')->ignore($projectId)],
            'resume' => ['required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'miniature' => ['nullable', 'image', 'mimes:jpeg,png,webp,svg', 'max:5120'],
            'url_demo' => ['nullable', 'url', 'max:255'],
            'url_github' => ['nullable', 'url', 'max:255'],
            'technologies' => ['nullable', 'array'],
            'technologies.*' => ['string'],
            'mis_en_avant' => ['boolean'],
            'ordre_affichage' => ['integer'],
            'est_publie' => ['boolean'],
        ];
    }
}
