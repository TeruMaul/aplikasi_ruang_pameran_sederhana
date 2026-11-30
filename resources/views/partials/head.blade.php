<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<title>@yield('title', 'KitaPamer') - KitaPamer</title>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
{{-- Satu-satunya file CSS milik KitaPamer --}}
<link rel="stylesheet" href="{{ asset('css/kitapamer.css') }}?v={{ @filemtime(public_path('css/kitapamer.css')) }}">
<link rel="icon" href="{{ asset('images/logo.png') }}">
