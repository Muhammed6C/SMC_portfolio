<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with an initial admin user.
     */
    public function run(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (!is_string($email) || $email === '' || !is_string($password) || $password === '') {
            throw new \RuntimeException('Set ADMIN_EMAIL and ADMIN_PASSWORD before running the seeder.');
        }

        User::firstOrCreate(
            ['email' => $email],
            [
                'nom' => 'Portfolio Administrator',
                'mot_de_passe' => Hash::make($password),
            ]
        );
    }
}
