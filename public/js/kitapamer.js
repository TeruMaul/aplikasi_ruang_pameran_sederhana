/* ==========================================================================
   KitaPamer - satu file JavaScript untuk semua halaman (butuh Bootstrap JS)
   Isi: toast, like, salin tautan, dialog konfirmasi, lihat password, lightbox,
        unggah karya, edit profil, panel akun admin.
   ========================================================================== */
(function () {
  'use strict';

  var csrf = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Toast ---------- */
  function toast(pesan, galat) {
    var wadah = $('.kp-toasts');
    if (!wadah) { wadah = document.createElement('div'); wadah.className = 'kp-toasts'; document.body.appendChild(wadah); }
    var el = document.createElement('div');
    el.className = 'kp-toast' + (galat ? ' kp-toast--error' : '');
    el.setAttribute('role', 'status');
    el.textContent = pesan;
    wadah.appendChild(el);
    setTimeout(function () { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 300); }, 3800);
  }
  window.kpToast = toast;
  $$('.kp-toast[data-auto]').forEach(function (el) {
    setTimeout(function () { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 300); }, 3800);
  });

  /* ---------- Like (tanpa reload; kalau gagal kirim form biasa) ---------- */
  document.addEventListener('submit', function (e) {
    var f = e.target.closest ? e.target.closest('form[data-like]') : null;
    if (!f) return;
    e.preventDefault();
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        $$('form[data-like][data-karya="' + f.dataset.karya + '"]').forEach(function (form) {
          var b = $('.kp-like', form);
          b.classList.toggle('is-on', d.disukai);
          b.setAttribute('aria-pressed', d.disukai ? 'true' : 'false');
          b.classList.add('is-pop'); setTimeout(function () { b.classList.remove('is-pop'); }, 300);
          var c = $('[data-like-count]', form); if (c) c.textContent = d.label;
        });
      })
      .catch(function () { f.submit(); });
  });

  /* ---------- Salin tautan ---------- */
  $$('[data-copy-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var ok = function () { toast('Tautan disalin'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(ok, function () { window.prompt('Salin tautan ini:', url); });
      } else { window.prompt('Salin tautan ini:', url); }
    });
  });

  /* ---------- Dialog konfirmasi: <form data-konfirmasi="pesan" data-judul="..." data-ok="Hapus"> ---------- */
  var modalKonfirmasi = $('#modalKonfirmasi');
  var formTertunda = null;
  if (modalKonfirmasi) {
    var bsKonfirmasi = bootstrap.Modal.getOrCreateInstance(modalKonfirmasi);
    document.addEventListener('submit', function (e) {
      var f = e.target.closest ? e.target.closest('form[data-konfirmasi]') : null;
      if (!f || f.dataset.sudah === '1') return;
      e.preventDefault();
      formTertunda = f;
      $('#konfirmasiJudul').textContent = f.dataset.judul || 'Apakah Anda yakin?';
      $('#konfirmasiIsi').textContent = f.dataset.konfirmasi;
      $('#konfirmasiOk').textContent = f.dataset.ok || 'Ya, hapus';
      bsKonfirmasi.show();
    });
    $('#konfirmasiOk').addEventListener('click', function () {
      if (!formTertunda) return;
      formTertunda.dataset.sudah = '1';
      bsKonfirmasi.hide();
      formTertunda.submit();
    });
  }

  /* ---------- Lihat / sembunyikan password ---------- */
  $$('.kp-eye').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      if (!input) return;
      var tampil = input.type === 'password';
      input.type = tampil ? 'text' : 'password';
      btn.classList.toggle('active', tampil);
      btn.setAttribute('aria-label', tampil ? 'Sembunyikan kata sandi' : 'Lihat kata sandi');
    });
  });

  /* ---------- Lightbox gambar karya ---------- */
  var lb = $('#modalLightbox');
  if (lb) {
    $$('[data-lightbox]').forEach(function (img) {
      img.addEventListener('click', function () {
        $('#lightboxImg').src = img.currentSrc || img.src;
        bootstrap.Modal.getOrCreateInstance(lb).show();
      });
    });
  }

  /* ---------- Tombol komentar: buka/tutup form ---------- */
  var formKomentar = $('#formKomentar');
  var btnKomentar = $('#btnKomentar');
  if (formKomentar && btnKomentar) {
    var bsKomentar = bootstrap.Collapse.getOrCreateInstance(formKomentar, { toggle: false });
    btnKomentar.addEventListener('click', function () { bsKomentar.toggle(); });
    formKomentar.addEventListener('shown.bs.collapse', function () { var i = $('input[name="isi_komentar"]', formKomentar); if (i) i.focus(); btnKomentar.setAttribute('aria-expanded', 'true'); });
    formKomentar.addEventListener('hidden.bs.collapse', function () { btnKomentar.setAttribute('aria-expanded', 'false'); });
  }

  /* ---------- Unggah karya ---------- */
  var uf = $('#uploadForm');
  if (uf) {
    var dz = $('#dropzone'), fi = $('#fileInput'), maksMb = parseInt(uf.dataset.maksMb || '30', 10);
    var pImg = $('#previewImg'), pVid = $('#previewVideo'), pPh = $('#previewPlaceholder');
    var pText = $('#previewText'), pMeta = $('#previewMeta'), btnHapus = $('#removeFile'), fErr = $('#fileError');
    var blobUrl = null;

    var ukuran = function (b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; };
    var galatFile = function (pesan) { fErr.textContent = pesan || ''; fErr.classList.toggle('d-none', !pesan); };

    var reset = function () {
      fi.value = ''; if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
      pImg.classList.add('d-none'); pVid.classList.add('d-none'); pPh.classList.remove('d-none');
      pImg.removeAttribute('src'); pVid.removeAttribute('src');
      pText.textContent = 'Belum ada file yang dipilih'; pText.classList.remove('has-file');
      pMeta.classList.add('d-none'); btnHapus.classList.add('d-none');
    };

    var pilih = function (file) {
      galatFile('');
      if (!file) return reset();
      var ext = (file.name.split('.').pop() || '').toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4'].indexOf(ext) === -1) { reset(); return galatFile('Format file tidak didukung. Gunakan JPG, PNG, GIF, WEBP, atau MP4.'); }
      if (file.size > maksMb * 1048576) { reset(); return galatFile('Ukuran file melebihi ' + maksMb + ' MB.'); }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(file);
      pPh.classList.add('d-none');
      if (ext === 'mp4') { pImg.classList.add('d-none'); pVid.src = blobUrl; pVid.classList.remove('d-none'); }
      else { pVid.classList.add('d-none'); pImg.src = blobUrl; pImg.classList.remove('d-none'); }
      pText.textContent = file.name; pText.classList.add('has-file');
      pMeta.textContent = ukuran(file.size); pMeta.classList.remove('d-none'); btnHapus.classList.remove('d-none');
    };

    dz.addEventListener('click', function () { fi.click(); });
    dz.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } });
    fi.addEventListener('change', function () { pilih(fi.files[0]); });
    btnHapus.addEventListener('click', function () { reset(); galatFile(''); });
    ['dragenter', 'dragover'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add('dragover'); }); });
    ['dragleave', 'drop'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove('dragover'); }); });
    dz.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return;
      try { var dt = new DataTransfer(); dt.items.add(f); fi.files = dt.files; } catch (_) { /* browser lama */ }
      pilih(f);
    });

    var status = $('#formStatus'), bar = $('#progressFill'), progWrap = $('#progressWrap'), progText = $('#progressText');
    var btnKirim = $('#submitBtn'), labelKirim = $('#submitLabel');
    var tampilStatus = function (pesan) { status.textContent = pesan; status.classList.toggle('d-none', !pesan); };
    var hapusGalat = function () { $$('[data-error-for]', uf).forEach(function (el) { el.textContent = ''; el.classList.add('d-none'); }); $$('.is-invalid', uf).forEach(function (el) { el.classList.remove('is-invalid'); }); galatFile(''); tampilStatus(''); };

    uf.addEventListener('submit', function (e) {
      e.preventDefault();
      hapusGalat();
      if (!fi.files.length) { return galatFile('Pilih file karya terlebih dahulu.'); }
      var xhr = new XMLHttpRequest();
      xhr.open('POST', uf.action);
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.setRequestHeader('X-CSRF-TOKEN', csrf);
      btnKirim.disabled = true; labelKirim.textContent = 'Mengunggah…'; progWrap.classList.remove('d-none'); bar.style.width = '0';
      xhr.upload.addEventListener('progress', function (ev) {
        if (!ev.lengthComputable) return;
        var p = Math.round(ev.loaded / ev.total * 100); bar.style.width = p + '%'; progText.textContent = 'Mengunggah… ' + p + '%';
      });
      xhr.addEventListener('load', function () {
        var data = {}; try { data = JSON.parse(xhr.responseText); } catch (_) { }
        if (xhr.status >= 200 && xhr.status < 300 && data.redirect) { window.location.href = data.redirect; return; }
        btnKirim.disabled = false; labelKirim.textContent = 'Unggah Karya'; progWrap.classList.add('d-none');
        if (xhr.status === 422 && data.errors) {
          Object.keys(data.errors).forEach(function (k) {
            var el = $('[data-error-for="' + k + '"]', uf);
            if (el) { el.textContent = data.errors[k][0]; el.classList.remove('d-none'); }
            var input = uf.elements[k]; if (input && input.classList) input.classList.add('is-invalid');
          });
          tampilStatus('Periksa kembali isian yang ditandai merah.');
        } else if (xhr.status === 413) {
          tampilStatus('File terlalu besar untuk server. Perbesar upload_max_filesize dan post_max_size di php.ini.');
        } else {
          tampilStatus('Gagal mengunggah (kode ' + xhr.status + '). Coba lagi.');
        }
      });
      xhr.addEventListener('error', function () {
        btnKirim.disabled = false; labelKirim.textContent = 'Unggah Karya'; progWrap.classList.add('d-none'); tampilStatus('Koneksi terputus. Coba lagi.');
      });
      xhr.send(new FormData(uf));
    });
  }

  /* ---------- Profil: mode edit ---------- */
  var pf = $('#profilForm');
  if (pf) {
    var btnEdit = $('#btnEditProfil'), btnBatal = $('#btnBatalProfil'), grupFoto = $('#grupFoto');
    var modeEdit = function (edit) {
      $$('[data-editable]', pf).forEach(function (el) { el.disabled = !edit; });
      if (grupFoto) grupFoto.classList.toggle('d-none', !edit);
      btnBatal.classList.toggle('d-none', !edit);
      btnEdit.textContent = edit ? 'Simpan' : 'Edit';
      btnEdit.dataset.mode = edit ? 'simpan' : 'edit';
    };
    btnEdit.addEventListener('click', function () { if (btnEdit.dataset.mode === 'simpan') pf.requestSubmit(); else modeEdit(true); });
    btnBatal.addEventListener('click', function () { pf.reset(); modeEdit(false); });
    modeEdit(pf.dataset.editing === '1');
    var inputFoto = $('#inputFoto'), holder = $('#fotoHolder');
    if (inputFoto && holder) {
      inputFoto.addEventListener('change', function () {
        var f = inputFoto.files[0]; if (!f) return;
        holder.innerHTML = '';
        var img = document.createElement('img'); img.className = 'kp-profile-photo'; img.alt = 'Foto profil'; img.src = URL.createObjectURL(f);
        holder.appendChild(img);
      });
    }
  }

  /* ---------- Panel akun admin ---------- */
  var ma = $('#modalAkun');
  if (ma) {
    var bsAkun = bootstrap.Modal.getOrCreateInstance(ma);
    var fa = $('form', ma), metode = $('input[name="_method"]', fa), penanda = $('input[name="_modal"]', fa);
    var judul = $('#modalAkunJudul'), petunjuk = $('#petunjukPassword'), pw = fa.elements['password'];
    var atur = function (mode, id) {
      if (mode === 'tambah') {
        fa.action = fa.dataset.urlTambah; metode.disabled = true; penanda.value = 'tambah';
        judul.textContent = 'Tambah Akun'; petunjuk.textContent = 'Minimal 6 karakter.'; pw.required = true;
      } else {
        fa.action = fa.dataset.urlDasar + '/' + id; metode.disabled = false; penanda.value = 'edit-' + id;
        judul.textContent = 'Edit Akun'; petunjuk.textContent = 'Kosongkan jika tidak ingin mengganti password.'; pw.required = false;
      }
    };
    $$('[data-akun-tambah]').forEach(function (b) {
      b.addEventListener('click', function () {
        fa.reset(); $$('.is-invalid', fa).forEach(function (x) { x.classList.remove('is-invalid'); }); $$('.invalid-feedback', fa).forEach(function (x) { x.remove(); });
        atur('tambah'); bsAkun.show();
      });
    });
    $$('[data-akun-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = b.dataset;
        fa.reset(); $$('.is-invalid', fa).forEach(function (x) { x.classList.remove('is-invalid'); }); $$('.invalid-feedback', fa).forEach(function (x) { x.remove(); });
        fa.elements['name'].value = d.name; fa.elements['username'].value = d.username; fa.elements['level'].value = d.level;
        atur('edit', d.id); bsAkun.show();
      });
    });
    var buka = ma.dataset.buka; // dari server setelah validasi gagal: "tambah" atau "edit-5"
    if (buka) { atur(buka === 'tambah' ? 'tambah' : 'edit', buka.replace('edit-', '')); bsAkun.show(); }

    // pilih semua + tombol hapus terpilih
    var cekSemua = $('#cekSemua'), baris = $$('.cek-baris'), btnMassal = $('#btnHapusMassal');
    var segarkan = function () {
      var n = baris.filter(function (c) { return c.checked; }).length;
      if (btnMassal) { btnMassal.classList.toggle('d-none', n === 0); $('span', btnMassal).textContent = n; }
      if (cekSemua) cekSemua.checked = n > 0 && n === baris.filter(function (c) { return !c.disabled; }).length;
    };
    if (cekSemua) cekSemua.addEventListener('change', function () { baris.forEach(function (c) { if (!c.disabled) c.checked = cekSemua.checked; }); segarkan(); });
    baris.forEach(function (c) { c.addEventListener('change', segarkan); });
  }
})();
