<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Service de gestion des fichiers et médias sur Cloudflare R2 (compatible S3).
 * Fournit une interface unifiée pour le stockage persistant sur hébergement éphémère.
 */
class MediaStorageService
{
    protected string $disk;

    public function __construct()
    {
        $this->disk = config('filesystems.default', 'r2');
    }

    /**
     * Upload un fichier vers Cloudflare R2 dans un sous-dossier spécifié.
     *
     * @param UploadedFile $file
     * @param string $folder Ex: 'projects', 'resumes', 'avatars'
     * @return array [ 'path' => string, 'url' => string, 'size' => int, 'mime' => string ]
     */
    public function upload(UploadedFile $file, string $folder = 'uploads'): array
    {
        $filename = sprintf(
            '%s_%s.%s',
            Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)),
            Str::random(10),
            $file->getClientOriginalExtension()
        );

        $path = $file->storeAs($folder, $filename, [
            'disk' => $this->disk,
            'visibility' => 'public',
        ]);

        return [
            'path' => $path,
            'url' => $this->getUrl($path),
            'filename' => $filename,
            'size' => $file->getSize(),
            'mime_type' => $file->getClientMimeType(),
        ];
    }

    /**
     * Supprime un fichier du stockage R2.
     *
     * @param string|null $path
     * @return bool
     */
    public function delete(?string $path): bool
    {
        if (empty($path)) {
            return false;
        }

        if (Storage::disk($this->disk)->exists($path)) {
            return Storage::disk($this->disk)->delete($path);
        }

        return false;
    }

    /**
     * Récupère l'URL publique accessible pour un chemin donné.
     *
     * @param string $path
     * @return string
     */
    public function getUrl(string $path): string
    {
        $r2Url = rtrim((string) config('filesystems.disks.r2.url'), '/');
        
        if (!empty($r2Url)) {
            return "{$r2Url}/{$path}";
        }

        return Storage::disk($this->disk)->url($path);
    }
}
