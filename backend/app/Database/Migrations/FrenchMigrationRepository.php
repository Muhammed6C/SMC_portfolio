<?php

namespace App\Database\Migrations;

use Illuminate\Database\Migrations\DatabaseMigrationRepository;

class FrenchMigrationRepository extends DatabaseMigrationRepository
{
    public function getRan()
    {
        return $this->table()
            ->orderBy('lot', 'asc')
            ->orderBy('migration', 'asc')
            ->pluck('migration')
            ->all();
    }

    public function getMigrations($steps)
    {
        return $this->table()
            ->where('lot', '>=', 1)
            ->orderBy('lot', 'desc')
            ->orderBy('migration', 'desc')
            ->limit($steps)
            ->get()
            ->all();
    }

    public function getMigrationsByBatch($batch)
    {
        return $this->table()
            ->where('lot', $batch)
            ->orderBy('migration', 'desc')
            ->get()
            ->all();
    }

    public function getLast()
    {
        return $this->table()
            ->where('lot', $this->getLastBatchNumber())
            ->orderBy('migration', 'desc')
            ->get()
            ->all();
    }

    public function getMigrationBatches()
    {
        return $this->table()
            ->orderBy('lot', 'asc')
            ->orderBy('migration', 'asc')
            ->pluck('lot', 'migration')
            ->all();
    }

    public function log($file, $batch)
    {
        $this->table()->insert([
            'migration' => $file,
            'lot' => $batch,
        ]);
    }

    public function getLastBatchNumber()
    {
        return $this->table()->max('lot');
    }

    public function createRepository()
    {
        $schema = $this->getConnection()->getSchemaBuilder();

        $schema->create($this->table, function ($table) {
            $table->increments('id');
            $table->string('migration');
            $table->integer('lot');
        });
    }
}
