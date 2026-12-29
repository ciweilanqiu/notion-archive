# Ruang Archive — Feature Directory

> Peta utama untuk menemukan fitur, memahami statusnya, dan memilih ruang kerja yang tepat. Diperbarui: 29 Desember 2026.

## 1. Pusat kendali

| Area | Fungsi | Status | Buka |
| --- | --- | --- | --- |
| Ruang Command Center | Statistik GitHub aktual, status workflow, aktivitas commit, issue, PR, dan katalog 15 upstream project. Data diperbarui otomatis setiap 5 menit. | Aktif · read-only | [Dashboard](https://xyznemui.github.io/notion-archive/dashboard/) |
| Archive Portal | Pintu masuk arsip, pencarian dokumen, filter kategori, bookmark lokal, tema gelap/terang, dan command palette. | Aktif | [Portal](https://xyznemui.github.io/notion-archive/) |
| Interactive Workspace | Pembaca dokumen, outline heading, progress, catatan, anotasi kutipan, checklist, saved search, impor Markdown, ekspor/restore JSON, target baca, dan cache offline. | Aktif · data lokal browser | [Workspace](https://xyznemui.github.io/notion-archive/workspace.html) |

## 2. Kreator dan interaksi

| Area | Isi | Status | Buka |
| --- | --- | --- | --- |
| Ruang UI Lab | 24 demonstrasi UI: glass surface, cursor spotlight, 3D tilt, magnetic action, gradient, tabs, accordion, toast, modal, drawer, carousel, pricing toggle, progress, chart, skeleton, reorder list, copy snippet, validation, metrics, ripple, preference switch, accent picker, command palette, dan lainnya. | Aktif · demo browser | [UI Lab](https://xyznemui.github.io/notion-archive/showcase/) |
| Media Studio & Arcade | Preview gambar/GIF/video, sticker PNG transparan 512×512, ekspor WebM loop, Snake, Memory Match, Reaction Test, dan tutorial. | Aktif · pemrosesan lokal | [Media Studio](https://xyznemui.github.io/notion-archive/showcase/media-studio/) |
| Interactive Hub | 42 fitur browser dalam enam ruang: anime GIF discovery, produktivitas, developer utilities, design tools, creator studio, dan arcade. | Aktif · fitur browser | [Interactive Hub](https://xyznemui.github.io/notion-archive/showcase/interactive-hub/) |
| Media Gallery | Koleksi 10 media animasi yang ditautkan ke sumber dan kreator aslinya. | Aktif · media eksternal | [Galeri media](https://xyznemui.github.io/notion-archive/media/) |

## 3. Pengetahuan dan dokumentasi

| Kategori | Isi | Indeks |
| --- | --- | --- |
| Proyek | RUA dan DEWAWIBU WEB: overview, arsitektur, akun, membership, pembayaran, integrasi, keamanan, dan release readiness. | [Project index](../projects/README.md) |
| Cloudflare | Workers, Wrangler, D1, KV, R2, Durable Objects, Queues, Workflows, service bindings, scheduled workers, observability, security, incident response, dan learning labs. | [Cloudflare Learning Hub](../cloudflare/README.md) |
| Integrasi | OpenBSP API, contoh client/webhook, readiness diagnostic, dan batas integrasi antar-sistem. | [Integration index](../integrations/README.md) |
| Open-source portfolio | 15 upstream project dengan pinned commit, metadata lisensi, dan peta integrasi. | [Catalog](../projects/opensource/README.md) |
| Agent profiles | 12 profil peran untuk dokumentasi, arsitektur, QA, keamanan, media, integrasi, dan operasi. | [Agent profiles](../.github/agents/README.md) |
| Workspace exports | Catatan struktur database dan halaman Notion yang diekspor sesuai cakupan arsip. | [Workspace index](../workspace/README.md) |
| Source archive | Ekspor sumber Notion asli; bukan halaman ringkasan yang dikurasi. | [Archive index](../archive/README.md) |
| Ruang Knowledge Lab | Peta relasi dokumen, diff server-side, audit freshness, dan riwayat revisi yang tersimpan lintas perangkat. | Aktif · Cloudflare Worker + D1 · shared access key | [Knowledge Lab](https://xyznemui.github.io/notion-archive/showcase/knowledge-lab/) |

## 4. Otomasi dan pemeliharaan

| Sistem | Perilaku | Batas aman |
| --- | --- | --- |
| Daily upstream refresh | Berjalan setiap hari pukul 18.00 WIB; memperbarui submodule dan manifest, menjalankan validator, lalu membuka/memperbarui PR bila ada perubahan. | Tidak auto-merge kode upstream. Perubahan tetap perlu review. |
| Archive CI | Memeriksa struktur, syntax, feature validators, dan tes proyek yang terdaftar. | Lulus CI tidak berarti setiap fitur sudah diuji di semua browser/perangkat. |
| GitHub Pages | Merakit portal, workspace, dashboard, dokumentasi, katalog integrasi, dan showcase menjadi situs statis. | Tidak menjalankan backend aplikasi produksi. |
| Dependency audit | Memeriksa manifest/lockfile yang termasuk dalam cakupan arsip. | Dependency Review dapat melewatkan hosted scan bila GitHub Dependency Graph tidak aktif. |

## 5. Cara membaca status fitur

- **Aktif** — halaman atau fitur tersedia di situs.
- **Browser-only** — pemrosesan dan penyimpanan berlangsung di browser; tidak ada sinkronisasi server kecuali dinyatakan lain. Knowledge Lab sekarang server-backed dan menggunakan workspace cloud terautentikasi.
- **Read-only** — hanya mengambil dan menampilkan data; tidak mengubah konfigurasi GitHub.
- **Demo** — menunjukkan pola UI atau data contoh, bukan layanan produksi.
- **Dokumentasi** — panduan atau catatan; bukan bukti bahwa sistem terkait telah di-deploy.
- **Planned / Roadmap** — belum dianggap tersedia sampai implementasi dan QA tercatat.

## 6. Peta navigasi yang disarankan

1. Mulai dari [Archive Portal](https://xyznemui.github.io/notion-archive/) untuk mencari dan membaca dokumen.
2. Gunakan [Command Center](https://xyznemui.github.io/notion-archive/dashboard/) untuk memantau kondisi repositori dan otomasi.
3. Gunakan [Interactive Workspace](https://xyznemui.github.io/notion-archive/workspace.html) untuk membaca, mencatat, dan menyimpan progres secara lokal.
4. Buka [UI Lab](https://xyznemui.github.io/notion-archive/showcase/), [Media Studio](https://xyznemui.github.io/notion-archive/showcase/media-studio/), [Interactive Hub](https://xyznemui.github.io/notion-archive/showcase/interactive-hub/), atau [Knowledge Lab](https://xyznemui.github.io/notion-archive/showcase/knowledge-lab/) untuk alat kreatif dan pengelolaan pengetahuan.
5. Pilih [Project Index](../projects/README.md), [Cloudflare Learning Hub](../cloudflare/README.md), atau [Integration Index](../integrations/README.md) untuk pekerjaan teknis.

## 7. Prinsip organisasi

- Satu fungsi memiliki satu lokasi utama dan satu nama kanonis.
- Jangan memindahkan path yang sudah dipakai link, workflow, atau bookmark tanpa rencana migrasi dan redirect.
- Pisahkan produk aktif, demo, dokumentasi, eksperimen, dan roadmap.
- Pertahankan pemisahan runtime dan kredensial RUA dengan DEWAWIBU WEB.
- Simpan data pengguna Workspace di browser; jangan mengklaim sinkronisasi akun.
- Semua perubahan upstream harus melalui PR dan review lisensi, keamanan, serta kompatibilitas.
- Setiap fitur baru harus menambahkan dokumentasi, status, navigasi, dan validator bila relevan.

