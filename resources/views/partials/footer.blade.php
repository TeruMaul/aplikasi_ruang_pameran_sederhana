{{-- FOOTER: dipakai semua halaman lewat layouts/app.blade.php (tata letak dari desain tim) --}}
<footer class="kp-footer">
    <div class="kp-container">
        <div class="kp-footer__inner">
            <a href="{{ auth()->check() ? route('dashboard') : route('landing') }}" class="kp-footer__logo" aria-label="KitaPamer - beranda">
                @include('partials.logo')
            </a>

            <div class="kp-footer__about">
                <h4>About KitaPamer</h4>
                <p>KitaPamer adalah platform digital bagi mahasiswa Politeknik Negeri Batam untuk memamerkan dan
                    mengapresiasi karya kreatif melalui fitur suka dan komentar.</p>
            </div>

            <div class="kp-footer__contact">
                <h4>Kunjungi Kami:</h4>
                <a href="#" class="kp-footer__link">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                        <circle cx="12" cy="12" r="4"></circle>
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle>
                    </svg>
                    <span>@KitaPamer</span>
                </a>
                <a href="#" class="kp-footer__link">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <rect x="2" y="4" width="20" height="16" rx="4"></rect>
                        <path d="M10 9l5 3-5 3z" fill="#fff"></path>
                    </svg>
                    <span>@KitaPamerPBLTRPL108</span>
                </a>
                <a href="mailto:KitaPamer@gmail.com" class="kp-footer__link">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <rect x="2" y="4" width="20" height="16" rx="3"></rect>
                        <path d="M5 8l7 5 7-5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>
                    </svg>
                    <span>KitaPamer@gmail.com</span>
                </a>
            </div>
        </div>

        <p class="kp-footer__copy">Copyright © {{ date('Y') }} KitaPamer. All rights reserved.</p>
    </div>
</footer>
