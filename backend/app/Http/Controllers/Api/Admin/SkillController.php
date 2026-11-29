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
        $skills = Skill::orderBy('category')->orderBy('display_order')->get();

        return SkillResource::collection($skills);
    }

    public function store(SkillRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('icon')) {
            $upload = $this->mediaStorage->upload($request->file('icon'), 'skills');
            $data['icon_path'] = $upload['path'];
            $data['icon_url'] = $upload['url'];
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

        if ($request->hasFile('icon')) {
            if ($skill->icon_path) {
                $this->mediaStorage->delete($skill->icon_path);
            }
            $upload = $this->mediaStorage->upload($request->file('icon'), 'skills');
            $data['icon_path'] = $upload['path'];
            $data['icon_url'] = $upload['url'];
        }

        $skill->update($data);

        return response()->json([
            'message' => 'Compétence mise à jour avec succès.',
            'data' => new SkillResource($skill),
        ]);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        if ($skill->icon_path) {
            $this->mediaStorage->delete($skill->icon_path);
        }

        $skill->delete();

        return response()->json([
            'message' => 'Compétence supprimée avec succès.',
        ]);
    }
}
