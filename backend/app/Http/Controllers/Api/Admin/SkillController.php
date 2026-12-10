<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SkillRequest;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SkillController extends Controller
{
    public function __construct(
        protected MediaStorageService $mediaStorage
    ) {}

    public function index(): AnonymousResourceCollection
    {
        $skills = Skill::orderBy('categorie')->orderBy('ordre_affichage')->get();

        return SkillResource::collection($skills);
    }

    public function store(SkillRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('icone')) {
            $upload = $this->mediaStorage->upload($request->file('icone'), 'skills');
            $data['chemin_icone'] = $upload['path'];
            $data['url_icone'] = $upload['url'];
        }

        $skill = Skill::create($data);

        return response()->json([
            'message' => 'Compétence ajoutée avec succès.',
            'data' => new SkillResource($skill),
        ], 201);
    }

    public function show(Skill $skill): JsonResponse
    {
        return response()->json([
            'data' => new SkillResource($skill),
        ]);
    }

    public function update(SkillRequest $request, Skill $skill): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('icone')) {
            if ($skill->chemin_icone) {
                $this->mediaStorage->delete($skill->chemin_icone);
            }
            $upload = $this->mediaStorage->upload($request->file('icone'), 'skills');
            $data['chemin_icone'] = $upload['path'];
            $data['url_icone'] = $upload['url'];
        }

        $skill->update($data);

        return response()->json([
            'message' => 'Compétence mise à jour avec succès.',
            'data' => new SkillResource($skill),
        ]);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        if ($skill->chemin_icone) {
            $this->mediaStorage->delete($skill->chemin_icone);
        }

        $skill->delete();

        return response()->json([
            'message' => 'Compétence supprimée avec succès.',
        ]);
    }
}
