# Backup Supabase KasUsaha Lite

Workflow ini membuat dump PostgreSQL dan salinan objek bucket Storage `product-photos` dari runner GitHub-hosted. Arsip digabung dan dienkripsi AES-256 sebelum diunggah sebagai GitHub Actions artifact.

## Prasyarat satu kali

Di GitHub, buka **Settings → Secrets and variables → Actions → New repository secret** pada repository `wandi0917/kasusaha-lite`. Buat empat repository secrets berikut:

| Nama secret | Isi |
|---|---|
| `SUPABASE_URL` | `https://flvdudmdltjjdjkdngbv.supabase.co` |
| `SUPABASE_DB_URL` | Connection URI database dari Supabase Dashboard → Connect → Session pooler. Gunakan password database yang benar dan `sslmode=require`. Jika password memiliki karakter khusus, URL-encode password sebelum membentuk URI. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key dari Supabase API settings. Ini kredensial sangat berkuasa; simpan hanya sebagai GitHub Actions secret dan jangan pernah menaruhnya di kode, issue, log, atau chat. |
| `BACKUP_PASSPHRASE` | Frasa sandi acak yang kuat, minimal 32 karakter. Simpan salinan frasa sandi ini secara terpisah di tempat aman. Tanpanya arsip tidak dapat dibuka. |

**Penting:** Jangan gunakan database password, service-role key, atau frasa sandi yang sama. Jangan pernah menaruh nilai secret ke file repository.

## Menjalankan backup

1. Setelah empat secrets disimpan, buka tab **Actions** repository.
2. Pilih **Encrypted Supabase backup**.
3. Klik **Run workflow**, pilih branch `main`, lalu jalankan.
4. Buka hasil run. Pastikan seluruh langkah berstatus hijau.
5. Unduh artifact `kasusaha-supabase-backup-...` sebelum masa simpan 7 hari berakhir.
6. Simpan ZIP/artifact terenkripsi di penyimpanan pribadi dengan akses terbatas. Artifact GitHub hanya penampung sementara, bukan arsip permanen.

Workflow dijadwalkan **setiap hari pukul 02.17 WIB** (19.17 UTC). Setelah setiap run terjadwal, periksa GitHub Actions dan pastikan run berstatus berhasil serta artifact terenkripsi tersedia. Artifact hanya disimpan 7 hari; unduh salinan secara berkala dan pindahkan ke penyimpanan privat dengan akses terbatas. Jangan menganggap jadwal berarti backup telah berhasil: keberhasilan tetap bergantung pada empat repository secrets yang valid dan run yang selesai tanpa error.

## Pemecahan masalah koneksi database

Jika langkah pemeriksaan koneksi atau `pg_dump` menampilkan `password authentication failed`, workflow belum membuat backup database. Pesan ini menunjukkan server menolak autentikasi database; mengganti format arsip atau passphrase tidak akan memperbaikinya.

Lakukan pemeriksaan berikut secara berurutan:

1. Buka Supabase Dashboard proyek ini → **Project Settings → Database**. Jika password database tidak lagi diketahui atau kredensial lama ditolak, reset password database dari dashboard.
2. Buka **Connect → Session pooler** dan salin URI koneksi yang ditampilkan untuk proyek ini. Pastikan username memakai format `postgres.<project-ref>`, host dan port sesuai URI Session Pooler yang diberikan dashboard, database `postgres`, dan opsi `sslmode=require`.
3. Perbarui hanya GitHub Actions secret `SUPABASE_DB_URL` dengan URI baru. Jika password mengandung karakter khusus seperti `@`, `:`, `/`, `#`, atau `%`, lakukan URL-encoding pada bagian password sebelum memasukkannya ke URI. Jangan melakukan encoding ganda terhadap URI yang sudah dibentuk.
4. Jangan menempelkan URI lengkap, password, service-role key, atau passphrase ke issue, commit, log, tangkapan layar publik, maupun percakapan. Periksa secret langsung di GitHub tanpa menampilkan nilainya.
5. Jalankan workflow diagnostik **Test Supabase database connection** secara manual terlebih dahulu. Jika koneksi berhasil, jalankan **Encrypted Supabase backup** secara manual.
6. Pastikan seluruh langkah backup berhasil dan artifact terenkripsi benar-benar tersedia. Kegagalan workflow diagnostik atau keberadaan jadwal harian saja bukan bukti backup berhasil.
7. Jika autentikasi tetap gagal, periksa log job GitHub Actions dan log autentikasi Supabase pada waktu percobaan. Jangan mengubah konfigurasi database, role, RLS, atau migration untuk mengatasi kegagalan password.

Mengganti password database dapat memengaruhi aplikasi atau alat lain yang menggunakan password database langsung. Sebelum reset, identifikasi konsumen koneksi tersebut dan perbarui kredensialnya melalui secret manager yang sesuai. Jangan mengubah kredensial aplikasi produksi secara serampangan.

## Verifikasi pemulihan (restore drill)

Backup belum dinyatakan dapat dipulihkan hanya karena file berhasil diunggah atau lolos pemeriksaan format. Lakukan uji pemulihan terpisah sebelum menyatakan proses backup siap produksi:

1. Unduh artifact terenkripsi dari GitHub Actions sebelum masa retensinya habis.
2. Siapkan proyek Supabase pengujian yang terpisah dari proyek produksi. Jangan gunakan database produksi sebagai target uji.
3. Dekripsi arsip menggunakan `BACKUP_PASSPHRASE` yang disimpan secara aman, lalu periksa isi arsip dan manifest.
4. Pulihkan dump ke proyek pengujian dengan prosedur PostgreSQL yang telah ditinjau. Perhatikan dependensi extension, role, dan konfigurasi Supabase yang mungkin memerlukan penyesuaian.
5. Verifikasi tabel penting, jumlah data yang relevan, relasi, dan objek pada bucket `product-photos`. Jangan hanya mengandalkan `pg_restore --list`, karena perintah tersebut memeriksa struktur arsip, bukan keberhasilan pemulihan aplikasi.
6. Catat tanggal, artifact yang diuji, hasil pemulihan, perbedaan yang ditemukan, dan tindakan koreksi.

Jangan melakukan restore ke proyek produksi sebagai bagian dari uji coba. Restore produksi hanya boleh dilakukan melalui prosedur pemulihan yang direncanakan dan mendapat persetujuan eksplisit.

## Isi dan batasan

- Database dibuat sebagai PostgreSQL custom dump menggunakan klien PostgreSQL 17.
- Isi objek bucket `product-photos` diunduh secara terpisah.
- Arsip dienkripsi AES-256 dan diverifikasi dapat didekripsi serta dibaca sebelum artifact diunggah.
- Workflow tidak menjalankan migrasi, tidak mengubah data produksi, dan tidak melakukan restore.
- Bucket yang dicadangkan saat ini hanya `product-photos`. Jika bucket baru ditambahkan, workflow harus ditinjau dan diperluas.
- File konfigurasi/migrasi/Edge Functions tetap tersedia dari riwayat Git repository; jangan pernah memasukkan secrets ke Git.
- Restore belum dianggap teruji sampai dump dipulihkan ke proyek Supabase terpisah dan objek Storage diverifikasi.

## Retensi dan keamanan

Artifact GitHub disimpan selama 7 hari. Repository ini bersifat publik, sehingga artifact juga mungkin dapat diunduh publik; karena itu hanya ciphertext terenkripsi yang diunggah. Jaga kerahasiaan `BACKUP_PASSPHRASE`. Jika frasa sandi hilang, backup tidak dapat dipulihkan. Gunakan hanya workflow dari branch `main`, dan jangan menambahkan trigger `pull_request` untuk pekerjaan yang memakai secrets.
