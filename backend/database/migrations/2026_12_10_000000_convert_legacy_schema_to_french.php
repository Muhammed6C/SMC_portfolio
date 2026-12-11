<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLE_RENAMES = [
        'users' => 'utilisateurs',
        'personal_access_tokens' => 'jetons_acces_personnels',
        'projects' => 'projets',
        'skills' => 'competences',
    ];

    private const COLUMN_RENAMES = [
        'utilisateurs' => [
            'name' => 'nom',
            'email_verified_at' => 'email_verifie_le',
            'password' => 'mot_de_passe',
            'remember_token' => 'jeton_souvenir',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
        'jetons_acces_personnels' => [
            'tokenable_type' => 'type_entite',
            'tokenable_id' => 'id_entite',
            'name' => 'nom',
            'token' => 'jeton',
            'abilities' => 'permissions',
            'last_used_at' => 'derniere_utilisation_le',
            'expires_at' => 'expire_le',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
        'projets' => [
            'title' => 'titre',
            'summary' => 'resume',
            'thumbnail_path' => 'chemin_miniature',
            'thumbnail_url' => 'url_miniature',
            'demo_url' => 'url_demo',
            'github_url' => 'url_github',
            'featured' => 'mis_en_avant',
            'display_order' => 'ordre_affichage',
            'is_published' => 'est_publie',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
        'competences' => [
            'name' => 'nom',
            'category' => 'categorie',
            'proficiency' => 'niveau_maitrise',
            'icon_url' => 'url_icone',
            'icon_path' => 'chemin_icone',
            'display_order' => 'ordre_affichage',
            'is_visible' => 'est_visible',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
        'experiences' => [
            'role_title' => 'titre_poste',
            'location' => 'lieu',
            'employment_type' => 'type_contrat',
            'start_date' => 'date_debut',
            'end_date' => 'date_fin',
            'is_current' => 'en_cours',
            'achievements' => 'realisations',
            'display_order' => 'ordre_affichage',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
        'messages' => [
            'sender_name' => 'nom_expediteur',
            'sender_email' => 'email_expediteur',
            'ip_address' => 'adresse_ip',
            'is_read' => 'est_lu',
            'read_at' => 'lu_le',
            'created_at' => 'cree_le',
            'updated_at' => 'mis_a_jour_le',
        ],
    ];

    public function up(): void
    {
        $this->renameTables(self::TABLE_RENAMES);
        $this->renameColumns(self::COLUMN_RENAMES);
    }

    public function down(): void
    {
        $this->renameColumns(array_map('array_flip', self::COLUMN_RENAMES));
        $this->renameTables(array_flip(self::TABLE_RENAMES));
    }

    private function renameTables(array $renames): void
    {
        foreach ($renames as $from => $to) {
            if (Schema::hasTable($from) && ! Schema::hasTable($to)) {
                Schema::rename($from, $to);
            }
        }
    }

    private function renameColumns(array $renamesByTable): void
    {
        foreach ($renamesByTable as $tableName => $renames) {
            if (! Schema::hasTable($tableName)) {
                continue;
            }

            foreach ($renames as $from => $to) {
                if (! Schema::hasColumn($tableName, $from) || Schema::hasColumn($tableName, $to)) {
                    continue;
                }

                Schema::table($tableName, function (Blueprint $table) use ($from, $to) {
                    $table->renameColumn($from, $to);
                });
            }
        }
    }
};
