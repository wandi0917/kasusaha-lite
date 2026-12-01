# Rekonsiliasi riwayat migrasi Supabase

Tanggal audit: 6 November 2026  
Proyek: `flvdudmdltjjdjkdngbv`  
Repositori: `wandi0917/kasusaha-lite`

## Hasil pemeriksaan

- Supabase mencatat 112 versi migrasi yang telah diterapkan; versi terbaru adalah `20261106121913`.
- Direktori `supabase/migrations` pada branch `main` berisi 33 file SQL.
- Sebanyak 32 file lokal cocok dengan versi yang sudah tercatat di Supabase.
- Sebanyak 80 versi migrasi remote belum memiliki file SQL pasangannya di repositori.
- Satu file lokal, `20261106115500_license_package_checkout_referral_capture.sql`, masih merupakan migrasi pending dan belum diterapkan ke Production.
- Nama file untuk beberapa migrasi yang tersedia telah diselaraskan dengan versi yang tercatat di Supabase. Ini hanya mengganti nama file, bukan menjalankan ulang SQL.

## Perbaikan entitlement yang diterapkan 6 November 2026

Dua migrasi tambahan telah diterapkan langsung melalui Supabase migration API setelah dry-run berurutan dalam transaksi `BEGIN/ROLLBACK`:

- Remote version `20261106113748`, name `20261106100000_fail_closed_store_product_cost_entitlement`; file repo `supabase/migrations/20261106113748_fail_closed_store_product_cost_entitlement.sql`.
- Remote version `20261106113750`, name `20261106113000_fail_closed_package_entitlement_helper_and_finance_rpcs`; file repo `supabase/migrations/20261106113750_fail_closed_package_entitlement_helper_and_finance_rpcs.sql`.

Perubahan ini tidak menghapus atau mengubah data bisnis. Perubahan memperketat fungsi harga modal, helper entitlement, posting jurnal, dan pelunasan piutang/utang agar entitlement yang tidak dapat dipastikan ditolak. Lisensi lama dengan `plan_code` kosong tetap mengikuti aturan kompatibilitas yang sudah ada. Verifikasi setelah penerapan menunjukkan kedua versi tercatat pada remote migration history dan definisi fungsi produksi sudah sesuai.

## Dampak

Aplikasi produksi tetap berjalan; kondisi ini tidak dengan sendirinya berarti skema database produksi rusak. Namun, repositori belum menjadi catatan migrasi lengkap. Menjalankan `supabase db push`, membuat project baru dari nol, atau merekonstruksi database hanya dari folder migrasi dapat gagal atau menghasilkan skema yang tidak setara.

## Aturan sementara

1. Jangan menjalankan `supabase db push` atau reset database dari folder migrasi saat ini.
2. Jangan membuat ulang 81 file yang hilang hanya berdasarkan nama migrasi. Nama tidak cukup untuk merekonstruksi SQL yang tepat.
3. Pulihkan SQL historis dari arsip/commit/backup yang tepercaya bila tersedia. Jika tidak, siapkan baseline schema terkontrol dari keadaan database saat ini, lalu dokumentasikan bahwa baseline tersebut bukan replay sejarah.
4. Sebelum menambah migrasi baru, pastikan versi file mengikuti versi remote berikutnya dan catat hasil penerapan melalui jalur migrasi yang sama.
5. Jangan mengubah atau menghapus baris riwayat migrasi Supabase secara manual untuk menyamarkan perbedaan.

## Perbaikan yang sudah dilakukan pada audit ini

- Menyamakan nama file migrasi yang tersedia dengan versi remote; file quick-sale guard kini memakai versi remote `20261106121913`.
- Menambahkan migrasi server timestamp dengan versi remote `20261105115528`.
- Menerapkan migrasi tersebut ke Supabase setelah pengujian aman dalam transaksi `BEGIN/ROLLBACK`.
- Memverifikasi kolom `server_recorded_at` tersedia, tidak ada nilai kosong, trigger aktif, dan belum ada usaha yang menyetujui atau memulai trial.

Status: perlu rekonstruksi/arsip tepercaya untuk 80 migrasi historis yang belum tersedia di repositori.
## Pembaruan setelah dua migrasi entitlement

Tiga file migrasi baru kini menjadi bagian `main` dan cocok dengan remote versions `20261106113748`, `20261106113750`, dan `20261106115240` (dua migrasi entitlement dan satu penguatan RLS stok). Karena jumlah file lokal dan jumlah migrasi remote sama-sama bertambah tiga, selisih migrasi historis tanpa SQL counterpart tetap 81. Tidak ada data bisnis yang dihapus atau diubah.

## Versi migrasi pending setelah entitlement

- Migrasi referral capture belum diterapkan ke Production. File lokalnya telah diberi versi baru `20261106115500_license_package_checkout_referral_capture.sql`, karena versi sebelumnya `20261105170000` lebih tua daripada remote latest `20261106115240`.
- Migrasi ini tetap kandidat dan hanya boleh diterapkan setelah baseline historis/staging dan pengujian Midtrans Sandbox selesai. Re-version file tidak menjalankan SQL dan tidak mengubah database.

## Pembaruan RLS store_products 6 November 2026

Remote version `20261106115240` memperketat policy SELECT/INSERT/UPDATE/DELETE pada `store_products` agar selalu memerlukan lisensi terverifikasi dan entitlement `basic_stock`, sambil mempertahankan batas Owner/Karyawan dan perangkat berbayar. Semua empat paket aktif saat ini memiliki `basic_stock=true`. Migrasi diterapkan setelah dry-run transaksi rollback; tidak ada baris produk yang diubah.

## Pending referral migration version after latest RLS migration

The referral-capture SQL remains unapplied. Its repository file is now versioned `20261106115500_license_package_checkout_referral_capture.sql`, after remote latest `20261106115240`. The provider-paid-time reconciliation migration remains a draft candidate and must be ordered after referral capture. No SQL was executed by this file rename.

## Koreksi catatan versi remote

Versi remote `20261106113750` adalah migrasi helper entitlement/finance; versi remote `20261106115240` adalah migrasi policy RLS store_products. Keduanya berbeda dan harus tetap dicatat sesuai nama file masing-masing. Remote history kini 112; 32 file SQL lokal cocok dengan remote; 80 versi historis belum memiliki file lokal; satu migrasi referral tetap pending.


## Pembaruan audit 6 November 2026 — quick-sale guard dan refund/payment hardening

- Remote version `20261106121913` tercatat dengan nama `guard_quick_sale_cost_details_by_entitlement`.
- File SQL lokal yang sebelumnya bernama `20261106120000_guard_quick_sale_cost_details_by_entitlement.sql` telah diselaraskan menjadi `20261106121913_guard_quick_sale_cost_details_by_entitlement.sql`. Isi SQL tidak berubah dan tidak ada SQL yang dijalankan pada saat rename.
- Edge Function Midtrans diperkuat melalui source deployment terpisah; perubahan Edge Function tidak menambah versi migrasi database.
- Migrasi referral capture `20261106115500` tetap belum diterapkan.
- Jangan menjalankan `supabase db push`, `db reset --remote`, atau mengubah riwayat remote sampai 80 SQL historis dapat dipulihkan atau baseline skema yang terkontrol disiapkan dan diuji.


## Rekonsiliasi audit 7 November 2026

Pemeriksaan read-only terbaru menemukan 121 versi migrasi tercatat pada Supabase dan 41 file SQL pada `main`. Enam migrasi terbaru sudah diterapkan pada database, tetapi prefix versi pada nama file lokal berbeda dari versi yang tercatat pada remote. Nama migrasi pada riwayat remote cocok dengan nama SQL dan objek produksi yang diverifikasi.

Untuk mencegah migrasi yang sudah diterapkan dianggap pending, enam file hanya diselaraskan nama filenya ke versi remote berikut:

| Versi remote | Nama migrasi |
|---|---|
| `20261107104118` | `transaction_cash_validation_and_stock_movement_ledger_20261107` |
| `20261107141421` | `protect_public_product_shipping_and_write_paths` |
| `20261107142427` | `preserve_customer_and_table_labels_for_open_bill_settlement` |
| `20261107142954` | `bind_marketplace_products_to_verified_business_entitlement` |
| `20261107143320` | `hide_unentitled_marketplace_listings` |
| `20261107143852` | `fix_public_marketplace_entitlement_evaluation` |

Perubahan ini hanya rename file: isi SQL tidak diubah, tidak ada migrasi dijalankan ulang, dan tidak ada data atau skema database yang diubah. Verifikasi read-only mengonfirmasi tabel pergerakan stok, RPC kasir dengan validasi uang diterima, RPC profil pengiriman penjual, RPC penyelesaian tagihan, kolom workspace produk marketplace, RPC penetapan produk ke usaha, helper entitlement listing publik, dan policy listing publik tersedia.

Setelah penyelarasan, seluruh 41 file lokal memiliki versi yang cocok dengan riwayat remote. Sebanyak 80 migrasi historis remote tetap belum memiliki file SQL lokal. Karena itu, **jangan jalankan `supabase db push`, reset, atau rekonstruksi database hanya dari folder ini** sampai arsip SQL historis dipulihkan atau baseline skema terkontrol dibuat dan diuji. Jangan menghapus atau mengedit riwayat migrasi remote secara manual.

## Pembaruan audit 8 November 2026 — retry pembayaran setelah status Seller

- Remote migration history kini mencatat 141 versi; versi terbaru adalah `20261108100705`, `allow_processed_order_states_for_payment_retries`.
- File SQL yang cocok telah diselaraskan menjadi `supabase/migrations/20261108100705_allow_processed_order_states_for_payment_retries.sql`.
- Migrasi ini hanya menjalankan `CREATE OR REPLACE FUNCTION` pada `issue_kasusaha_license` dan `record_license_partner_commission`; tidak mengubah atau menghapus baris transaksi, saldo, komisi, referral, maupun lisensi.
- Kedua fungsi mempertahankan pemeriksaan `paid_at`, provider Midtrans, penanda pemeriksaan pembayaran, dan event pembayaran terverifikasi. Status `processing` dan `completed` hanya diterima sebagai kelanjutan dari pembayaran yang sudah diverifikasi.
- Versi remote dan nama file repo sudah diverifikasi cocok setelah penerapan.

**Peringatan tetap berlaku:** rekonstruksi seluruh migrasi historis yang hilang belum selesai. Jangan menjalankan `supabase db push`, reset, atau menerapkan migrasi DDL baru sebelum arsip historis dipulihkan atau baseline schema terkontrol dibuat dan diuji. Periksa ulang riwayat remote dan file lokal sebelum migrasi berikutnya.


## Snapshot rekonsiliasi terbaru — 9 November 2026 (read-only)

Pemeriksaan ulang langsung terhadap branch `main` dan migration history Supabase Production pada 9 November 2026 menghasilkan:

- Supabase Production mencatat **146 versi migrasi**.
- Branch `main` berisi **59 file SQL** pada `supabase/migrations`.
- **58 dari 59** file lokal memiliki prefix versi yang cocok persis dengan migration history Production.
- **88 versi remote** belum memiliki file lokal dengan prefix versi yang sama.
- Satu file lokal yang belum memiliki pasangan versi remote persis adalah `20261108000000_kasusaha_lite_31_day_trial_entitlements.sql`.

Perbedaan ini tidak boleh ditafsirkan sebagai bukti bahwa objek database hilang. Migration history menyimpan nama migrasi, sedangkan file lokal menyimpan SQL; kesamaan fungsi atau objek tidak membuktikan bahwa isi SQL historis identik. File trial lokal tersebut membuat tabel `private.kasusaha_free_trials` dan beberapa fungsi terkait. Riwayat remote juga mencatat beberapa migrasi trial terpisah pada 7 November 2026. Hubungan antara file gabungan lokal dan rangkaian migrasi remote **belum dibuktikan secara byte-for-byte atau melalui arsip commit tepercaya**.

### Keputusan operasional

1. Tidak menjalankan `db push`, `db reset`, `migration repair`, atau DDL Production untuk mencoba menutup selisih ini.
2. Tidak mengganti prefix file trial `20261108000000` dengan versi migrasi trial remote berdasarkan kemiripan nama/fungsi saja.
3. Tidak membuat SQL historis pengganti berdasarkan nama migrasi.
4. Lanjutkan pencarian sumber historis tepercaya: commit/branch/tag lama, backup repository, atau arsip deployment. Jika tidak ditemukan, siapkan baseline schema terkontrol sebagai proyek terpisah dan validasi pada database staging kosong sebelum digunakan.
5. Sebelum migrasi baru, ambil snapshot ulang daftar versi remote dan file lokal; perubahan setelah snapshot ini dapat mengubah angka.

**Status per 9 November 2026:** rekonsiliasi belum selesai; tidak ada perubahan skema atau data Production pada pemeriksaan ini. Angka pada bagian historis di atas adalah snapshot tanggal pemeriksaan masing-masing dan tidak boleh dianggap sebagai angka terkini setelah tanggal tersebut.


## Batas cakupan pengujian otomatis — 9 November 2026

Commit `54414606d0f9b8b32ef7cfc290860923bc2d4a94` menjalankan workflow validasi statis dan browser test. Log workflow browser menunjukkan **98 pengujian lulus** pada desktop Chromium dan mobile Chromium. Pengujian ini bernilai untuk regresi UI dan pemeriksaan source, tetapi cakupannya perlu dibaca secara tepat:

- Workflow menjalankan server HTTP lokal dari checkout commit, bukan melakukan transaksi langsung pada website Production.
- Sebagian skenario Owner/Karyawan menggunakan fixture dan mock pada lapisan server/Supabase untuk menguji fungsi navigasi dan tampilan; itu bukan login dengan akun nyata.
- `tests/edge-function-source.spec.mjs` memeriksa pola/isi source Edge Function. Kelulusan tes tersebut bukan bukti bahwa webhook berhasil dipanggil oleh Midtrans atau Biteship pada lingkungan Production.
- Pengujian struk memeriksa HTML/layout dan escaping teks. Printer thermal fisik, koneksi Bluetooth/USB, pemotongan kertas, dan hasil cetak perangkat belum terverifikasi.
- Pengujian barcode memeriksa implementasi UI/kode dan alur yang disimulasikan; kamera fisik, izin browser, serta scanner Bluetooth/USB belum dibuktikan pada perangkat nyata.
- Backup restore yang diuji menolak berkas lokal dengan struktur tidak valid; itu bukan uji pemulihan backup Production ke database terisolasi.
- Belum ada workflow integrasi otomatis yang menjalankan skenario transaksi end-to-end terhadap Supabase staging dengan akun sintetis, pembayaran Sandbox, webhook, pengiriman, dan verifikasi ledger.

### Gerbang pengujian sebelum penjualan umum

1. Sediakan Supabase staging terpisah dan akun sintetis Owner, Employee, buyer, dan seller.
2. Tambahkan E2E integrasi yang benar-benar mengautentikasi dan menguji RLS/Edge Functions di staging; jangan gunakan data pelanggan Production.
3. Uji Midtrans Sandbox untuk settlement, pending, deny, expire, duplicate/out-of-order notification, refund, dan signature rejection.
4. Uji Biteship dengan alamat dan produk sintetis, termasuk quote, create shipment, webhook, status monotonik, dan kegagalan saldo/provider.
5. Uji laporan, stok, transaksi terbuka, idempotensi, dan rekonsiliasi ledger setelah setiap skenario.
6. Uji printer/scanner fisik dan pemulihan backup ke database terisolasi, lalu simpan bukti hasil.
7. Baru setelah seluruh gerbang lulus, pertimbangkan uji Production dengan nilai transaksi terkendali dan persetujuan eksplisit.

**Kesimpulan:** 98/98 browser tests lulus untuk cakupan lokal yang tercantum, tetapi tidak boleh dilaporkan sebagai 98 tes transaksi Production. Integrasi staging dan pengujian perangkat nyata tetap menjadi blocker.


## Pembaruan audit 14 November 2026 — arsip file trial yang belum direkonsiliasi

- File `20261108000000_kasusaha_lite_31_day_trial_entitlements.sql` tidak memiliki versi yang cocok pada migration history Production.
- Hubungan isi file gabungan tersebut dengan rangkaian migrasi remote trial belum dibuktikan byte-for-byte atau melalui arsip commit tepercaya.
- Untuk mencegah Supabase CLI memperlakukannya sebagai migrasi pending, sumber SQL dipindahkan ke `docs/archived-migrations/`; isinya dipertahankan tanpa perubahan.
- Script validasi aplikasi diarahkan ke salinan arsip agar regression checks tetap memeriksa sumber SQL historis.
- Perubahan ini tidak mengubah migration history, skema, fungsi, maupun data Production. Jangan menjalankan migrasi dari arsip.
- PR #221 ditutup karena penghapusan tanpa arsip menyebabkan CI gagal dan tidak mempertahankan sumber historis.


## Snapshot rekonsiliasi terbaru — 21 November 2026

Pemeriksaan read-only setelah integrasi PR #230 terhadap Supabase Production (flvdudmdltjjdjkdngbv) dan branch main pada commit c643f1d82301381dfa775ef5ebec73e955badaa5 menemukan:

- Migration history Production mencatat **147 versi**, versi terbaru 20261118064519.
- Direktori supabase/migrations berisi **59 file SQL**.
- **59 dari 59** file lokal sekarang memiliki prefix versi yang cocok dengan migration history Production.
- **88 versi remote** masih belum memiliki file SQL historis pasangannya di repositori.
- **Tidak ada file lokal pending** yang tidak cocok dengan versi remote.

### Perbaikan rename-only pada 21 November

File 20261114100000_preserve_disabled_plan_entitlements.sql diselaraskan menjadi 20261118064519_preserve_disabled_plan_entitlements_20261114100000.sql, mengikuti versi remote 20261118064519 dan nama migrasi remote preserve_disabled_plan_entitlements_20261114100000.

Isi SQL dipertahankan identik. Workflow regresi entitlement diperbarui untuk memakai nama file baru. Pengujian regresi SQL pada PostgreSQL terisolasi, validasi statis, lint Edge Functions, validasi aplikasi, dan browser navigation E2E berhasil pada PR #230 sebelum merge. Perubahan ini hanya mengubah nama file dan path pengujian; tidak ada SQL dijalankan pada Supabase Production dan tidak ada data atau skema yang diubah.

### Batas dan aturan tetap

- Angka 88 migrasi tanpa SQL pasangan berarti sejarah migrasi belum dapat direproduksi lengkap dari repository; bukan bukti bahwa 88 objek database hilang.
- Jangan membuat SQL pengganti hanya dari nama migrasi.
- Jangan menjalankan supabase db push, db reset, migration repair, atau DDL Production untuk menutup selisih tersebut.
- Pulihkan SQL historis dari arsip/commit/backup tepercaya. Jika tidak tersedia, siapkan baseline schema dari keadaan database saat ini di project staging terpisah dan validasi hasil restore sebelum dipakai.
- Ulangi rekonsiliasi setelah setiap perubahan migrasi. Prefix file harus cocok dengan remote version yang benar-benar diterapkan.

**Status 21 November 2026:** tidak ada file migration lokal yang tampak pending; 88 migrasi historis remote tetap belum memiliki SQL pasangan di repository. Tidak ada perubahan database Production dalam audit ini.


## Snapshot audit ulang 22 November 2026 — read-only

Pemeriksaan ulang langsung terhadap Supabase Production dan branch `main` menghasilkan:

- Supabase remote migration history: **147 versi**; versi terbaru `20261118064519`.
- Branch `main`: **59 file SQL** pada `supabase/migrations`.
- **59 file lokal cocok** dengan versi remote.
- **88 versi remote belum memiliki pasangan file SQL lokal**.
- Tidak ditemukan file SQL lokal yang belum tercatat pada remote.
- Tidak ada migrasi yang dijalankan, diubah, dihapus, atau diperbaiki melalui pemeriksaan ini.

Pembaruan ini menggantikan angka snapshot lama sebagai kondisi terbaru pada tanggal audit ini. Catatan historis di atas tetap dipertahankan sebagai rekam jejak tanggal pemeriksaan masing-masing.

### Pemeriksaan tambahan read-only

- Seluruh tabel publik yang diperiksa memiliki RLS aktif.
- Beberapa tabel memiliki RLS tanpa policy dan tanpa privilege langsung untuk `anon` maupun `authenticated`; pola ini konsisten dengan akses melalui fungsi backend pada tabel-tabel tersebut. Jangan menambahkan policy hanya untuk menghilangkan indikator kosong.
- Empat paket lisensi tercatat: Starter Rp49.000 aktif, Lite Rp99.000 aktif, Business Rp149.000 aktif, dan Professional Rp249.000 nonaktif.
- Ledger komisi marketplace yang tercatat berisi satu baris dengan dasar Rp12.000, tarif 2,5%, dan komisi Rp300. Nilai ini konsisten dengan komisi atas subtotal produk, bukan ongkir.
- Terdapat 99 entri jurnal yang diperiksa; seluruh entri yang memiliki baris jurnal seimbang debit dan kredit.
- Data order yang ada tidak membuktikan transaksi uang sungguhan; pengujian pembayaran Production tetap belum terverifikasi.

### Keputusan keselamatan

Jangan menjalankan `supabase db push`, reset, migration repair, atau DDL Production untuk menutup selisih 88 versi. Pulihkan SQL historis dari arsip tepercaya atau siapkan baseline skema terkontrol yang diuji pada database kosong/terisolasi. Tidak ada perubahan data bisnis atau skema Production pada snapshot audit ini.


## Snapshot rekonsiliasi terbaru — 24 November 2026

Pemeriksaan read-only setelah perbaikan identitas Karyawan:

- Supabase remote migration history: **148 versi**; versi terbaru `20261124093623`.
- Branch `main`: **60 file SQL** pada `supabase/migrations`.
- **60 dari 60 file lokal cocok** dengan versi remote.
- **88 versi remote historis** masih belum memiliki pasangan file SQL di repository.
- Tidak ada file lokal pending yang belum tercatat di remote.

### Migrasi identitas Karyawan yang diterapkan

Remote version `20261124093623`, name `fix_employee_cross_device_identity_history_20261124`, diterapkan melalui Supabase Migration API pada 24 November 2026. Migrasi mengganti dua fungsi resolver privat agar riwayat laporan dan predicate RLS dapat menghubungkan sesi melalui `employee_invite_code_users` untuk undangan yang sudah digunakan dan akun canonical yang masih memiliki aktivasi `paid`. Alias legacy tetap didukung.

Edge Function `employee-device-activation` kemudian dideploy sebagai version **51**, dengan `verify_jwt=true`. Tidak ada baris transaksi, saldo, komisi, pesanan, atau stok yang diubah oleh migrasi ini.

### Batas yang tetap berlaku

- 88 migrasi historis remote masih belum dapat direproduksi dari SQL di repository.
- Jangan menjalankan `supabase db push`, reset, atau migration repair untuk menutup selisih tersebut.
- Migrasi baru yang sudah diterapkan harus tercatat dengan versi remote dan file lokal yang cocok.
- Rekonsiliasi baseline penuh tetap diperlukan sebelum membangun database baru dari repository atau menjalankan rangkaian migrasi historis.

**Status 24 November 2026:** migration history remote dan file lokal cocok untuk seluruh 60 file yang tersedia; 88 versi historis tetap perlu dipulihkan dari arsip tepercaya atau digantikan dengan baseline schema terkontrol yang diuji pada project terisolasi.


## Rekonsiliasi ulang read-only — 1 Desember 2026

Pemeriksaan ulang terhadap riwayat Supabase dan branch main menemukan:
- Supabase mencatat **148** migrasi.
- Repositori memiliki **60** file SQL migrasi.
- Sebelum koreksi, 59 nama file cocok dengan versi remote dan satu file memakai prefix versi yang tidak cocok.
- Migrasi remote `20261124093623` bernama `fix_employee_cross_device_identity_history_20261124`, sedangkan file lokal memakai prefix `20261124091800`.
- Isi file lokal dibandingkan dengan definisi produksi untuk `private.kasusaha_employee_identity_user_ids(uuid)` dan `private.kasusaha_employee_same_identity_user(uuid,uuid)`; definisi fungsi cocok dengan SQL lokal.
- File tersebut hanya diganti namanya menjadi `20261124093623_fix_employee_cross_device_identity_history.sql`. Isi SQL tidak diubah dan **tidak ada migrasi yang dijalankan ulang**.

Setelah koreksi, 60 file lokal memiliki versi yang cocok dengan riwayat remote; **88** migrasi historis remote masih belum memiliki file SQL lokal. Ini tetap merupakan gap dokumentasi/reproducibility, bukan bukti bahwa database produksi sedang rusak. Jangan menjalankan `supabase db push`, reset, atau rekonstruksi dari folder migrasi parsial. Pulihkan SQL historis tepercaya atau siapkan baseline terkontrol sebelum membangun ulang proyek dari nol.
