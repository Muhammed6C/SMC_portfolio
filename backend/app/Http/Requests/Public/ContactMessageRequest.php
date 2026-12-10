<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class ContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom_expediteur' => ['required', 'string', 'max:150'],
            'email_expediteur' => ['required', 'email', 'max:255'],
            'sujet' => ['nullable', 'string', 'max:255'],
            'contenu' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }
}
