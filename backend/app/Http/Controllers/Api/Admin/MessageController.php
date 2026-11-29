<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\MessageResource;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MessageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $messages = Message::orderBy('created_at', 'desc')->get();

        return MessageResource::collection($messages);
    }

    public function show(Message $message): JsonResponse
    {
        if (!$message->is_read) {
            $message->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }

        return response()->json([
            'data' => new MessageResource($message),
        ]);
    }

    public function markAsRead(Message $message): JsonResponse
    {
        $message->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json([
            'message' => 'Message marqué comme lu.',
            'data' => new MessageResource($message),
        ]);
    }

    public function destroy(Message $message): JsonResponse
    {
        $message->delete();

        return response()->json([
            'message' => 'Message supprimé avec succès.',
        ]);
    }
}
