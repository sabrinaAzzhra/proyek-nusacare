# NusaCare — Phase 2 Security & Privacy Audit Report
**Tanggal Audit:** 24 September 2026  
**Status:** PASS — SECURED & ISOLATED  
**Sumber Kebenaran:** `docs/NusaCare_Master_Concept_Business_Process.md` & `docs/NusaCare_Frontend_PRD.md`

---

## 1. Audit Keamanan Modul Donasi & Finansial
1. **Tidak Ada Rahasia Pembayaran di Sisi Klien**:
   - Tidak ada API key privat, secret token payment gateway, atau kredensial perbankan yang diekspos di kode sumber frontend maupun bundle produksi.
   - Alur pembayaran simulasi di lingkungan pengembangan secara tegas diberi label demo (`Pengembangan / Demo Sandbox`), tanpa klaim palsu atas settlement bank riil.
2. **Integritas Transaksi Finansial**:
   - Transaksi yang berstatus `FAILED`, `EXPIRED`, atau `CANCELLED` tidak pernah dapat menambah saldo dana terkumpul.
   - Status transaksi hanya dapat diubah melalui alur berotoritas (`processPayment`).
3. **Isolasi Kontrol Manajemen Dana**:
   - Komponen `FundManagementPanel` dilindungi oleh pemeriksaan ganda: peran pengguna (`officer` atau `admin`), izin kanonikal (`donation_finance.manage`), serta cakupan wilayah tugas (*scope*).
   - Warga biasa (`role: user`) maupun Tamu (`guest`) tidak memiliki akses rute maupun kontrol interaktif ke pengelolaan alokasi dana dan pencatatan pengeluaran.

---

## 2. Audit Privasi Data Relawan
1. **Perlindungan Data Pribadi Pendaftar**:
   - Informasi kontak darurat relawan, nomor telepon pribadi, dan catatan motivasi hanya dapat dilihat oleh Officer berwenang pada modal seleksi (*screening*).
   - Tampilan publik formasi relawan (`VolunteerOpportunityCard`) hanya mengekspos rincian tugas posko, kualifikasi yang dibutuhkan, dan jadwal operasional tanpa membuka identitas atau nomor HP relawan yang telah mendaftar.
2. **Pencegahan Pendaftaran Ganda**:
   - Sistem memvalidasi kombinasi `userId` dan `opportunityId` untuk mencegah spamming pendaftaran yang tidak sah.
3. **Integritas Penugasan Lapangan**:
   - Guard sistem secara ketat memblokir penerbitan surat tugas kepada relawan yang belum disetujui (`PENDING`), ditolak (`REJECTED`), atau berstatus cadangan (`WAITLISTED`).

---

## 3. Audit Privasi Pusat Notifikasi
1. **Batas Kepemilikan Notifikasi (Recipient Boundary)**:
   - Setiap entri notifikasi terikat secara programatis pada `userId` penerima.
   - Pengambilan notifikasi (`getNotifications(userId)`) secara otomatis memfilter hanya notifikasi milik pengguna aktif.
   - Metode `markAsRead` dan `archiveNotification` memverifikasi kepemilikan dan melempar galat `Akses ditolak` apabila dicoba dimutasi oleh pengguna lain (telah dibuktikan pada pengujian otomatis `Phase2_Notification.test.tsx`).
2. **Deep-Link Authorization**:
   - Tautan langsung dalam notifikasi (misal menuju transaksi donasi atau penugasan relawan) tunduk pada kontrol akses halaman target saat diakses.

---

## 4. Kesimpulan
Implementasi Phase 2 menegakkan prinsip keamanan berlapis (*defense-in-depth*), pemisahan wewenang (*least privilege*), dan perlindungan privasi data warga sesuai ketentuan Master Concept NusaCare.
