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
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:50'],
            'proficiency' => ['required', 'integer', 'between:0,100'],
            'icon' => ['nullable', 'image', 'mimes:svg,png,webp', 'max:2048'],
            'display_order' => ['nullable', 'integer'],
            'is_visible' => ['boolean'],
        ];
    }
}
