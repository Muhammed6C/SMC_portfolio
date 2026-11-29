<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ExperienceRequest;
use App\Http\Resources\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ExperienceController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $experiences = Experience::orderBy('display_order')->orderBy('start_date', 'desc')->get();

        return ExperienceResource::collection($experiences);
    }

    public function store(ExperienceRequest $request): JsonResponse
    {
        $experience = Experience::create($request->validated());

        return response()->json([
            'message' => 'Expérience ajoutée avec succès.',
            'data' => new ExperienceResource($experience),
        ], 201);
    }

    public function show(Experience $experience): JsonResponse
    {
        return response()->json([
            'data' => new ExperienceResource($experience),
        ]);
    }

    public function update(ExperienceRequest $request, Experience $experience): JsonResponse
    {
        $experience->update($request->validated());

        return response()->json([
            'message' => 'Expérience mise à jour avec succès.',
            'data' => new ExperienceResource($experience),
        ]);
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json([
            'message' => 'Expérience supprimée avec succès.',
        ]);
    }
}
