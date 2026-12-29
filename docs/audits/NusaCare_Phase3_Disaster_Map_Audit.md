# NusaCare Phase 3 Audit: Disaster Map & Accessible List Fallback
**Tanggal Audit:** 24 September 2026  
**Status Gate:** PASS (100% Terverifikasi)  
**Dokumen Sumber Kebenaran:**
- `NusaCare_Master_Concept_Business_Process.md` (Peta Spasial Tanggap Darurat)
- `NusaCare_Frontend_PRD.md` (Spesifikasi Disaster Map & Marker Interaction)
- `NusaCare_Design_System.md` (Design Language Peta & Bottom Sheet)
- `NusaCare_Navigation_Access_Blueprint.md` (Peta Pengguna & Peta Petugas)

---

## 1. Persyaratan Bisnis & Konseptual (Requirements)
1. **Model Lokasi Berorientasi Data Terverifikasi (No Manual GPS Picker):**
   - Peta menampilkan lokasi insiden bencana berdasarkan koordinat geokoding data backend terverifikasi.
   - Tidak memaksa pengguna memilih titik koordinat GPS manual yang rawan keliru pada pelaporan.
2. **Desain Sesuai Panduan NusaCare Design System:**
   - Latar peta bernuansa lembut (*soft background*).
   - Kontrol pencarian mengambang (*floating search control*) di bagian atas.
   - Filter chips untuk jenis bencana (Semua, Kritis, Banjir, Gempa, Longsor).
   - Marker sirkular interaktif dengan warna status (kritis/peringatan) dan indikasi denyut (*pulse animation*).
   - Bottom sheet kontekstual berlatar putih dengan radius sudut halus dan aksi cepat ke detail insiden.
3. **Mode Aksesibilitas & List Fallback Wajib:**
   - Peta BUKAN satu-satunya media untuk memahami insiden bencana.
   - Wajib disediakan tombol toggle alternatif daftar (*list fallback*) dengan atribut ARIA yang lengkap (`aria-label`) bagi pengguna disabilitas atau perangkat berlayar terbatas/koneksi lambat.
4. **Peta Petugas Berbasis Cakupan Yurisdiksi (Scope-Aware Officer Map):**
   - Petugas dengan cakupan wilayah tertentu (misal: Jawa Barat) hanya melihat insiden di dalam yurisdiksinya.
   - Peta tidak boleh menjadi celah *bypass* otorisasi untuk mengakses data di luar wewenang tugas.

---

## 2. Implementasi Sistem (Current Implementation)
- **Komponen Inti Peta:**
  - `src/components/maps/MapContainer.tsx`: Viewport peta terintegrasi dengan pencarian, filter chips, tombol toggle fallback daftar, dan penyesuaian tinggi responsif (layar mobile vs desktop dashboard).
  - `src/components/maps/MapFilterChips.tsx`: Bilah pill filter horizontal dengan perhitungan jumlah insiden aktual.
  - `src/components/maps/DisasterMarker.tsx`: Marker sirkular dengan status visual kritis (*red pulse*) dan peringatan (*amber pulse*).
  - `src/components/maps/IncidentMapSheet.tsx`: Bottom sheet kontekstual yang menampilkan ringkasan kejadian, waktu, status, dan tombol aksi "Lihat Detail Insiden".
  - `src/components/maps/MapControls.tsx`: Kontrol zoom dan kompas pemusatan posisi peta.
- **Halaman Peta:**
  - Pengguna: Terpasang di tab *Jelajah Bencana* (`/app/explore`) dan beranda publik.
  - Petugas: `src/app/(officer)/officer/map/page.tsx` dengan banner cakupan yurisdiksi aktif dan parameter `scopeFilter={activeScope}`.

---

## 3. Identifikasi Gap & Tindakan Perbaikan (Gap & Fix)
| ID Gap | Deskripsi Temuan Awal | Tindakan Perbaikan |
|---|---|---|
| GAP-MAP-01 | Marker pada komponen peta awal menggunakan mock statis yang tidak terhubung dengan repository insiden. | Dihubungkan langsung dengan hook `useIncidents("ALL")` sehingga marker dan kartu menampilkan data aktual kasus bencana terverifikasi. |
| GAP-MAP-02 | Belum adanya fallback daftar untuk kepatuhan aksesibilitas layar sentuh dan pembaca layar. | Diimplementasikan mode daftar alternatif (`isListView`) dengan tombol toggle `MapIcon / List` dan aria-label yang jelas. |
| GAP-MAP-03 | Peta dashboard petugas berpotensi membocorkan insiden di luar yurisdiksi. | Ditambahkan penyaringan `scopeFilter` di dalam `MapContainer.tsx` yang memvalidasi `inc.scope?.name` dan `inc.address` terhadap cakupan petugas. |

---

## 4. Pengujian Otomatis & Bukti Verifikasi (Test & Verification)
- **File Test:** `tests/Phase3_DisasterMap.test.tsx`
- **Kasus Uji Terverifikasi:**
  1. `renders map viewport with search input, filter chips, and accessible list toggle` (PASS)
  2. `toggles accessible list fallback view when toggle button is clicked` (PASS)
  3. `filters incidents by keyword search in list fallback mode` (PASS)
  4. `enforces scope filtering for officer map (shows Jawa Barat incidents, filters others)` (PASS)
- **Hasil:** 4/4 Test PASSED, 0 Regression.
