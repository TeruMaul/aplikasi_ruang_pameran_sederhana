<?php

namespace App\Http\Requests;

use App\Models\Karya;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreKaryaRequest extends FormRequest
{
    public function authorize(): bool
    {
        // TODO: ganti dengan cek login bila sudah ada, mis. return $this->user() !== null;
        return true;
    }

    /** upload.js mengirim tags sebagai JSON string, mis. ["alam","digital"]. */
    protected function prepareForValidation(): void
    {
        $raw = $this->input('tags');
        $tags = is_string($raw) ? json_decode($raw, true) : $raw;
        if (!is_array($tags)) {
            $tags = [];
        }

        $tags = collect($tags)
            ->filter(fn ($t) => is_scalar($t))
            ->map(fn ($t) => mb_substr(trim((string) $t), 0, 30))
            ->filter()
            ->unique()
            ->take(10)
            ->values()
            ->all();

        $this->merge(['tags' => $tags]);
    }

    public function rules(): array
    {
        return [
            'title'       => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:1000'],
            'category'    => ['required', Rule::in(Karya::CATEGORIES)],
            'tags'        => ['nullable', 'array', 'max:10'],
            'tags.*'      => ['string', 'max:30'],
            'file'        => [
                'required',
                'file',
                'max:' . Karya::MAX_SIZE_KB,
                'mimetypes:' . implode(',', Karya::ALLOWED_MIMES),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required'       => 'Judul wajib diisi (maksimal 100 karakter).',
            'title.max'            => 'Judul wajib diisi (maksimal 100 karakter).',
            'description.required' => 'Deskripsi wajib diisi (maksimal 1000 karakter).',
            'description.max'      => 'Deskripsi wajib diisi (maksimal 1000 karakter).',
            'category.required'    => 'Kategori tidak valid.',
            'category.in'          => 'Kategori tidak valid.',
            'file.required'        => 'File karya belum dipilih.',
            'file.file'            => 'Gagal menerima file.',
            'file.uploaded'        => 'Ukuran file melebihi batas.',
            'file.max'             => 'Ukuran file melebihi 50 MB.',
            'file.mimetypes'       => 'Format file tidak didukung. Gunakan JPG, PNG, GIF, WEBP, atau MP4.',
        ];
    }

    /** Pastikan file gambar benar-benar bisa dibaca sebagai gambar. */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->has('file')) {
                    return;
                }
                $file = $this->file('file');
                if (
                    $file && $file->isValid()
                    && str_starts_with((string) $file->getMimeType(), 'image/')
                    && @getimagesize($file->getRealPath()) === false
                ) {
                    $validator->errors()->add('file', 'File gambar rusak atau tidak valid.');
                }
            },
        ];
    }
}
