<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function __construct(
        protected MediaStorageService $mediaStorage
    ) {}

    /**
     * Liste complète de tous les projets (publiés ou non).
     */
    public function index(): AnonymousResourceCollection
    {
        $projects = Project::orderBy('ordre_affichage')->orderBy(Project::CREATED_AT, 'desc')->get();

        return ProjectResource::collection($projects);
    }

    /**
     * Création d'un nouveau projet avec gestion média Cloudflare R2.
     */
    public function store(ProjectRequest $request): JsonResponse
    {
        $data = $request->validated();
        
        // Génération automatique du slug si omis
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['titre']);
        }

        if ($request->hasFile('miniature')) {
            $upload = $this->mediaStorage->upload($request->file('miniature'), 'projects');
            $data['chemin_miniature'] = $upload['path'];
            $data['url_miniature'] = $upload['url'];
        }

        $project = Project::create($data);

        return response()->json([
            'message' => 'Projet créé avec succès.',
            'data' => new ProjectResource($project),
        ], 201);
    }

    /**
     * Affichage d'un projet spécifique.
     */
    public function show(Project $project): JsonResponse
    {
        return response()->json([
            'data' => new ProjectResource($project),
        ]);
    }

    /**
     * Mise à jour d'un projet et remplacement éventuel de l'image sur R2.
     */
    public function update(ProjectRequest $request, Project $project): JsonResponse
    {
        $data = $request->validated();

        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['titre']);
        }

        if ($request->hasFile('miniature')) {
            if ($project->chemin_miniature) {
                $this->mediaStorage->delete($project->chemin_miniature);
            }

            $upload = $this->mediaStorage->upload($request->file('miniature'), 'projects');
            $data['chemin_miniature'] = $upload['path'];
            $data['url_miniature'] = $upload['url'];
        }

        $project->update($data);

        return response()->json([
            'message' => 'Projet mis à jour avec succès.',
            'data' => new ProjectResource($project),
        ]);
    }

    /**
     * Suppression d'un projet et nettoyage de son média sur Cloudflare R2.
     */
    public function destroy(Project $project): JsonResponse
    {
        if ($project->chemin_miniature) {
            $this->mediaStorage->delete($project->chemin_miniature);
        }

        $project->delete();

        return response()->json([
            'message' => 'Projet supprimé avec succès.',
        ]);
    }
}
