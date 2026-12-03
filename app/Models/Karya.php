<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Karya extends Model
{
    public const CATEGORIES = [
        'ilustrasi', 'fotografi', 'seni-digital', 'lukisan',
        'desain-grafis', 'video', 'lainnya',
    ];

    /** MIME yang diizinkan (isi file, bukan ekstensi). */
    public const ALLOWED_MIMES = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4',
    ];

    public const MAX_SIZE_KB = 50 * 1024; // 50 MB

    protected $table = 'karya';

    protected $fillable = [
        'user_id', 'title', 'description', 'category', 'tags',
        'file_name', 'original_name', 'mime_type', 'file_size',
    ];

    protected $casts = [
        'tags' => 'array',
        'file_size' => 'integer',
    ];

    public function getUrlAttribute(): string
    {
        return Storage::disk('public')->url('karya/' . $this->file_name);
    }
}
