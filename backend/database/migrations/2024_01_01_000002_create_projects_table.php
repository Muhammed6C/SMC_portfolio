<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('projets', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->string('slug')->unique();
            $table->string('resume');
            $table->text('description')->nullable();
            $table->string('chemin_miniature')->nullable();
            $table->string('url_miniature')->nullable();
            $table->string('url_demo')->nullable();
            $table->string('url_github')->nullable();
            $table->jsonb('technologies')->nullable();
            $table->boolean('mis_en_avant')->default(false);
            $table->integer('ordre_affichage')->default(0);
            $table->boolean('est_publie')->default(true);
            $table->timestamp('cree_le')->nullable();
            $table->timestamp('mis_a_jour_le')->nullable();

            $table->index(['est_publie', 'ordre_affichage']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projets');
    }
};
