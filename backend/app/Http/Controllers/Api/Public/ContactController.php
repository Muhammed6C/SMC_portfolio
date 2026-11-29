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
            'sender_name' => $request->validated('sender_name'),
            'sender_email' => $request->validated('sender_email'),
            'subject' => $request->validated('subject'),
            'content' => $request->validated('content'),
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Votre message a bien été envoyé. Je vous répondrai dans les plus brefs délais.',
            'id' => $message->id,
        ], 201);
    }
}
