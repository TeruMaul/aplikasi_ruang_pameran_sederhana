<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('karya', function (Blueprint $table) {
            $table->id();
            // Diisi dari user yang login nanti (null = belum ada sistem login)
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('title', 100);
            $table->string('description', 1000);
            $table->string('category', 30);
            $table->json('tags')->nullable();
            $table->string('file_name', 64);       // nama acak di server
            $table->string('original_name', 255);  // nama asli dari pengguna
            $table->string('mime_type', 50);
            $table->unsignedInteger('file_size');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('karya');
    }
};
