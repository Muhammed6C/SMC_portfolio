<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    /**
     * Liste des projets publiés (avec option de filtrage par mise en avant).
     */
    public function index(): AnonymousResourceCollection
    {
        $projects = Project::published()->get();

        return ProjectResource::collection($projects);
    }

    /**
     * Détails d'un projet par son slug ou son ID.
     */
    public function show(string $slug): JsonResponse
    {
        $project = Project::published()
            ->where(function ($query) use ($slug) {
                $query->where('slug', $slug)->orWhere('id', is_numeric($slug) ? (int)$slug : 0);
            })
            ->firstOrFail();

        return response()->json([
            'data' => new ProjectResource($project),
        ]);
    }
}
