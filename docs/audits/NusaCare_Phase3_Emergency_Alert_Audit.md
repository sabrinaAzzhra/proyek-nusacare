# NusaCare Phase 3 Audit: Emergency Alert Broadcast & Lifecycle
**Tanggal Audit:** 24 September 2026  
**Status Gate:** PASS (100% Terverifikasi)  
**Dokumen Sumber Kebenaran:**
- `NusaCare_Master_Concept_Business_Process.md` (Peringatan Dini & Otoritas Siaran)
- `NusaCare_Frontend_PRD.md` (Modul Emergency Alerting)
- `NusaCare_Navigation_Access_Blueprint.md` (Officer Alert Broadcasting & User Alert Feeds)

---

## 1. Persyaratan Bisnis & Konseptual (Requirements)
1. **Otoritas Mutlak Siaran Darurat (Strict Official Authority):**
   - Hanya petugas resmi berwenang dengan permission `emergency_alert.create` yang dapat menyusun dan menyiarkan peringatan dini darurat.
   - Sistem kecerdasan buatan (*Smart Engine*) maupun warga biasa DILARANG KERAS mempublikasikan siaran darurat secara sepihak tanpa verifikasi otoritas manusia.
2. **Keterkaitan Insiden & Wilayah Target:**
   - Setiap siaran darurat wajib mencantumkan:
     - Kasus Bencana terkait (`incidentId`)
     - Judul Peringatan Darurat
     - Pesan Instruksi Keselamatan
     - Wilayah Sasaran Terdampak (`targetArea`)
     - Tingkat Urgensi (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
3. **Siklus Hidup Peringatan Darurat (Alert Lifecycle):**
   - Tahapan: `DRAFT` ➔ `APPROVED` ➔ `SENT` ➔ `UPDATED` ➔ `RESOLVED`.
   - Draf yang belum pernah disetujui/dikirim DILARANG langsung ditransisikan ke status `RESOLVED`.
4. **Penyampaian Melalui Layer Notifikasi:**
   - Pengiriman siaran darurat menghasilkan notifikasi dengan kategori `Emergency` dan deep link ke halaman detail `/app/alerts/:id`.
   - Notifikasi berfungsi sebagai layer pengantaran (*delivery layer*), sedangkan alert pada backend tetap menjadi sumber kebenaran data (*source of truth*).
5. **Pelacakan Status Terbaca (Seen State):**
   - Mendukung pencatatan apakah pengguna telah membaca peringatan darurat tersebut (`isSeen` dan `seenCount`).

---

## 2. Implementasi Sistem (Current Implementation)
- **Tipe Domain:** `src/types/alerts.ts` mendefinisikan `AlertUrgency`, `EmergencyAlertStatus`, `EmergencyAlert`, dan `CreateEmergencyAlertDTO`.
- **Komponen Pengguna:**
  - `src/features/alerts/components/EmergencyAlertBanner.tsx`: Banner peringatan darurat merah menyala di beranda aplikasi pengguna jika ada alert berstatus `SENT` atau `CRITICAL`.
  - `src/app/(user)/app/alerts/page.tsx`: Feed daftar peringatan darurat terverifikasi lengkap dengan filter status aktif dan riwayat pencabutan.
  - `src/app/(user)/app/alerts/[id]/page.tsx`: Halaman detail peringatan dini dengan instruksi keselamatan posko dan tautan ke kasus bencana induk.
- **Komponen Petugas:**
  - `src/app/(officer)/officer/alerts/page.tsx`: Konsol siaran darurat dengan tab Aktif, Draf, dan Selesai/Dicabut.
  - `src/features/alerts/components/CreateAlertModal.tsx`: Form penyusunan alert dengan pratinjau langsung sebelum dikirim.
  - `src/features/alerts/components/AlertDetailModal.tsx`: Modal inspeksi dan pencabutan siaran darurat dengan catatan penyelesaian resmi.

---

## 3. Identifikasi Gap & Tindakan Perbaikan (Gap & Fix)
| ID Gap | Deskripsi Temuan Awal | Tindakan Perbaikan |
|---|---|---|
| GAP-ALT-01 | Belum tersedianya banner peringatan darurat kontekstual di halaman beranda pengguna. | Dibuat `EmergencyAlertBanner.tsx` yang secara otomatis muncul di beranda `/app` saat terdapat siaran aktif. |
| GAP-ALT-02 | Belum ada rute khusus bagi pengguna untuk melihat feed dan riwayat peringatan darurat. | Dibuat `/app/alerts` dan `/app/alerts/[id]` yang menampilkan instruksi keselamatan dan integrasi kasus bencana. |
| GAP-ALT-03 | Tombol penyelesaian siaran darurat di sisi petugas membutuhkan pencatatan catatan kondisi terkendali. | Diperbarui method `resolveAlert` untuk merekam `resolutionNote` dan mengirim notifikasi pencabutan status darurat ke warga. |

---

## 4. Pengujian Otomatis & Bukti Verifikasi (Test & Verification)
- **File Test:** `tests/Phase3_EmergencyAlert.test.tsx`
- **Kasus Uji Terverifikasi:**
  1. `creates, approves, broadcasts, and resolves an emergency alert linked to an incident` (PASS)
  2. `records user seen state for emergency alert` (PASS)
- **Hasil:** 2/2 Test PASSED, 0 Regression.
