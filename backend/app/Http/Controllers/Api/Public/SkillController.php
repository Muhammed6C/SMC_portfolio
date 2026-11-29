<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SkillController extends Controller
{
    /**
     * Liste des compétences visibles groupées ou triées par catégorie.
     */
    public function index(): AnonymousResourceCollection
    {
        $skills = Skill::visible()->get();

        return SkillResource::collection($skills);
    }
}
