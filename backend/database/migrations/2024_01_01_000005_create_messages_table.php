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
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->string('nom_expediteur');
            $table->string('email_expediteur');
            $table->string('sujet')->nullable();
            $table->text('contenu');
            $table->string('adresse_ip', 45)->nullable();
            $table->boolean('est_lu')->default(false);
            $table->timestamp('lu_le')->nullable();
            $table->timestamp('cree_le')->nullable();
            $table->timestamp('mis_a_jour_le')->nullable();

            $table->index(['est_lu', 'cree_le']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
