# NusaCare Phase 3 Audit: Security, Privacy & Scope Enforcement
**Tanggal Audit:** 24 September 2026  
**Status Gate:** PASS (100% Terverifikasi)  
**Dokumen Sumber Kebenaran:**
- `NusaCare_Navigation_Access_Blueprint.md` (RBAC & Jurisdiction Scoping Architecture)
- `NusaCare_Master_Concept_Business_Process.md` (Data Privacy & Audit Integrity)

---

## 1. Prinsip Keamanan & Otorisasi Terkunci
Arsitektur NusaCare menerapkan prinsip pengamanan berlapis:
$$\text{Role} \longrightarrow \text{Canonical Permission} \longrightarrow \text{Mandatory Scope Evaluation}$$

1. **Model Peran Tetap (5 Peran Resmi Tanpa Penambahan):**
   - Tepat 5 peran: `guest`, `user`, `officer`, `partner`, `admin`.
   - Tidak ada peran buatan seperti "Aid Requester", "Logistics Officer", atau "Alert Manager". Wewenang operasional dikendalikan melalui kombinasi Permission dan Scope penugasan.
2. **Perlindungan Privasi Data Sensitif (Privacy by Default):**
   - Halaman publik (`/app/aid`, `/app/explore`, `/app/incidents`) HANYA menampilkan ringkasan data yang aman untuk konsumsi publik.
   - Informasi pribadi pelapor/pemohon (nomor telepon, NIK, alamat spesifik rumah) disamarkan/disembunyikan dari publik dan hanya dapat diakses oleh petugas dengan izin `aid.manage`.
   - Catatan verifikasi internal posko dan catatan intelijen penanganan darurat tidak pernah dibocorkan ke sisi pengguna biasa.
3. **Penegakan Cakupan Wilayah (Mandatory Scope Enforcement):**
   - Petugas dengan cakupan wilayah provinsi (misal: Jawa Barat) DILARANG KERAS memverifikasi permohonan logistik, mempublikasikan update, atau menyiarkan alert untuk wilayah di luar yurisdiksinya (misal: Jawa Timur).
   - Pengujian otomatis membuktikan bahwa evaluasi otorisasi menolak mutasi di luar cakupan dengan alasan `di luar wewenang scope aktif Anda`.
4. **Otoritas Siaran & Mutasi di Tangan Manusia (Human-in-the-Loop):**
   - Sistem cerdas (AI) atau flag asesmen kebutuhan lapangan TIDAK PERNAH secara otomatis memverifikasi permohonan logistik, mengalokasikan donasi, maupun menyiarkan alert darurat. Keputusan operasional final wajib dieksekusi oleh petugas berwenang.

---

## 2. Matriks Uji Otorisasi & Scope Fase 3
| Skenario Pengujian | Aktor | Target Operasi | Hasil Evaluasi | Status |
|---|---|---|---|---|
| Kunjungan Peta & Insiden Publik | Guest | `/app/explore` (Peta Bencana) | `ALLOW` (Hanya Baca Publik) | PASS |
| Pembuatan Permohonan Bantuan | Guest | Submit Form Bantuan Posko | `DENY` (Wajib Login) | PASS |
| Pembuatan Permohonan Bantuan | Warga (User) | Submit Form Bantuan Posko Sendiri | `ALLOW` (Status `SUBMITTED`) | PASS |
| Verifikasi Permohonan Bantuan | Warga (User) | Eksekusi Verifikasi Logistik | `DENY` (`aid.manage` tidak dimiliki) | PASS |
| Penyiaran Peringatan Darurat | Warga (User) | Eksekusi Broadcast Siaran Darurat | `DENY` (`emergency_alert.create` tidak dimiliki) | PASS |
| Manajemen Bantuan Jawa Barat | Petugas (Scope Jabar) | Verifikasi Permohonan Logistik Jabar | `ALLOW` (Dalam Yurisdiksi) | PASS |
| Manajemen Bantuan Jawa Timur | Petugas (Scope Jabar) | Verifikasi Permohonan Logistik Jatim | `DENY` (Di Luar Yurisdiksi) | PASS |
| Siaran Darurat Jawa Barat | Petugas (Scope Jabar) | Broadcast Alert Darurat Jabar | `ALLOW` (Dalam Yurisdiksi) | PASS |
| Siaran Darurat Jawa Timur | Petugas (Scope Jabar) | Broadcast Alert Darurat Jatim | `DENY` (Di Luar Yurisdiksi) | PASS |
| Distribusi Lapangan Terjadwal | Mitra (Partner) | Pelaksanaan Distribusi Bantuan Terkoordinasi | `ALLOW` (`partner.distribution` & Scope Sesuai) | PASS |
| Broadcast Peringatan Darurat | Mitra (Partner) | Penyiaran Peringatan Dini Publik | `DENY` (Bukan Otoritas Mitra) | PASS |

---

## 3. Hasil Audit Keamanan & Privasi
- Seluruh 7 pengujian skenario keamanan pada `tests/Phase3_PermissionScope.test.tsx` lulus 100%.
- Tidak ada kebocoran endpoint atau data sensitif pelapor ke antarmuka pengguna biasa.
