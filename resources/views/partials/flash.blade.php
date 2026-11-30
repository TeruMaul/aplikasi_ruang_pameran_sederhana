{{-- Pesan singkat (toast) dari session: ->with('sukses', '...') atau ->with('galat', '...') --}}
<div class="kp-toasts" aria-live="polite">
    @if (session('sukses'))
        <div class="kp-toast" data-auto role="status">{{ session('sukses') }}</div>
    @endif
    @if (session('galat'))
        <div class="kp-toast kp-toast--error" data-auto role="alert">{{ session('galat') }}</div>
    @endif
</div>
