<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ExperienceController extends Controller
{
    /**
     * Parcours chronologique professionnel et académique.
     */
    public function index(): AnonymousResourceCollection
    {
        $experiences = Experience::chronological()->get();

        return ExperienceResource::collection($experiences);
    }
}
