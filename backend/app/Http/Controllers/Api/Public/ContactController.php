<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ContactMessageRequest;
use App\Models\Message;
use Illuminate\Http\JsonResponse;

class ContactController extends Controller
{
    /**
     * Enregistre un message envoyé depuis le formulaire de contact public.
     */
    public function store(ContactMessageRequest $request): JsonResponse
    {
        $message = Message::create([
            'nom_expediteur' => $request->validated('nom_expediteur'),
            'email_expediteur' => $request->validated('email_expediteur'),
            'sujet' => $request->validated('sujet'),
            'contenu' => $request->validated('contenu'),
            'adresse_ip' => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Votre message a bien été envoyé. Je vous répondrai dans les plus brefs délais.',
            'id' => $message->id,
        ], 201);
    }
}
