<?php

namespace App\Database\Migrations;

use Illuminate\Database\Migrations\DatabaseMigrationRepository;

class FrenchMigrationRepository extends DatabaseMigrationRepository
{
    public function getRan()
    {
        return $this->table()
            ->orderBy($this->batchColumn(), 'asc')
            ->orderBy('migration', 'asc')
            ->pluck('migration')
            ->all();
    }

    public function getMigrations($steps)
    {
        return $this->table()
            ->where($this->batchColumn(), '>=', 1)
            ->orderBy($this->batchColumn(), 'desc')
            ->orderBy('migration', 'desc')
            ->limit($steps)
            ->get()
            ->all();
    }

    public function getMigrationsByBatch($batch)
    {
        return $this->table()
            ->where($this->batchColumn(), $batch)
            ->orderBy('migration', 'desc')
            ->get()
            ->all();
    }

    public function getLast()
    {
        return $this->table()
            ->where($this->batchColumn(), $this->getLastBatchNumber())
            ->orderBy('migration', 'desc')
            ->get()
            ->all();
    }

    public function getMigrationBatches()
    {
        $batchColumn = $this->batchColumn();

        return $this->table()
            ->orderBy($batchColumn, 'asc')
            ->orderBy('migration', 'asc')
            ->pluck($batchColumn, 'migration')
            ->all();
    }

    public function log($file, $batch)
    {
        $this->table()->insert([
            'migration' => $file,
            $this->batchColumn() => $batch,
        ]);
    }

    public function getLastBatchNumber()
    {
        return $this->table()->max($this->batchColumn());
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

    private function batchColumn(): string
    {
        return $this->getConnection()
            ->getSchemaBuilder()
            ->hasColumn($this->table, 'lot')
                ? 'lot'
                : 'batch';
    }
}
