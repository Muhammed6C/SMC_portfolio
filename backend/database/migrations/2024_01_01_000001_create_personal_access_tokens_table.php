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
        Schema::create('jetons_acces_personnels', function (Blueprint $table) {
            $table->id();
            $table->string('type_entite');
            $table->unsignedBigInteger('id_entite');
            $table->index(['type_entite', 'id_entite']);
            $table->string('nom');
            $table->string('jeton', 64)->unique();
            $table->text('permissions')->nullable();
            $table->timestamp('derniere_utilisation_le')->nullable();
            $table->timestamp('expire_le')->nullable();
            $table->timestamp('cree_le')->nullable();
            $table->timestamp('mis_a_jour_le')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jetons_acces_personnels');
    }
};
