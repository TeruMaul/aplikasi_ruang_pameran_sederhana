{{-- Dialog konfirmasi (form dengan atribut data-konfirmasi) & lightbox gambar --}}
<div class="modal fade" id="modalKonfirmasi" tabindex="-1" aria-labelledby="konfirmasiJudul" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 400px">
        <div class="modal-content p-2">
            <div class="modal-body">
                <h3 class="modal-title fs-5" id="konfirmasiJudul">Apakah Anda yakin?</h3>
                <p class="mt-2 mb-0 text-secondary" id="konfirmasiIsi"></p>
            </div>
            <div class="modal-footer border-0 pt-0">
                <button type="button" class="btn btn-outline-kp" data-bs-dismiss="modal">Batal</button>
                <button type="button" class="btn btn-danger" id="konfirmasiOk">Ya, hapus</button>
            </div>
        </div>
    </div>
</div>

<div class="modal fade kp-lightbox" id="modalLightbox" tabindex="-1" aria-label="Gambar karya" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            <img id="lightboxImg" src="" alt="Gambar karya">
        </div>
    </div>
</div>
