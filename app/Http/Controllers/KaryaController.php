<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreKaryaRequest;
use App\Models\Karya;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;
use Throwable;

class KaryaController extends Controller
{
    /** GET /unggah — halaman Unggah Karya. */
    public function create(): View
    {
        return view('karya.create');
    }

    /** POST /karya — dipanggil upload.js lewat XHR. */
    public function store(StoreKaryaRequest $request): JsonResponse
    {
        $data = $request->validated();
        $file = $request->file('file');

        $mime = (string) $file->getMimeType();
        $size = (int) $file->getSize();
        $originalName = mb_substr(basename($file->getClientOriginalName()), 0, 255);

        // Nama acak + ekstensi dari isi file → storage/app/public/karya
        $path = $file->store('karya', 'public');

        try {
            $karya = Karya::create([
                'user_id'       => $request->user()?->id,
                'title'         => $data['title'],
                'description'   => $data['description'],
                'category'      => $data['category'],
                'tags'          => $data['tags'] ?? [],
                'file_name'     => basename($path),
                'original_name' => $originalName,
                'mime_type'     => $mime,
                'file_size'     => $size,
            ]);
        } catch (Throwable $e) {
            Storage::disk('public')->delete($path); // rollback file
            report($e);

            return response()->json([
                'ok' => false,
                'message' => 'Gagal menyimpan data karya.',
            ], 500);
        }

        return response()->json([
            'ok'      => true,
            'message' => 'Karya berhasil diunggah.',
            'id'      => $karya->id,
            'url'     => $karya->url,
        ], 201);
    }
}
