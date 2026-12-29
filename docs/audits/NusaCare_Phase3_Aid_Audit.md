# NusaCare Phase 3 Audit: Aid Request & Verification
**Tanggal Audit:** 24 September 2026  
**Status Gate:** PASS (100% Terverifikasi)  
**Dokumen Sumber Kebenaran:**
- `NusaCare_Master_Concept_Business_Process.md` (Section Logistik Bencana)
- `NusaCare_Frontend_PRD.md` (Modul Permohonan Bantuan Posko)
- `NusaCare_Navigation_Access_Blueprint.md` (User & Officer Aid Routing)

---

## 1. Persyaratan Bisnis & Konseptual (Requirements)
1. **Pemisahan Laporan vs Permohonan Bantuan:**
   - Laporan (*Report*) bersifat informatif insidental ("Banjir terjadi di Desa X").
   - Permohonan Bantuan (*Aid Request*) bersifat operasional kebutuhan konkret logistik ("Kami membutuhkan 50 liter air bersih").
   - Permohonan bantuan wajib tertaut ke Incident yang relevan bila konteks insiden telah diketahui.
2. **Kategori Master Data Terstandar:**
   - Kategori bantuan wajib mengacu pada master data `AID_CATEGORIES` (`LOGISTICS_MEDIS`, `CLEAN_WATER`, `FOOD_BEVERAGE`, `READY_TO_EAT`, `CLOTHING_BLANKET`, `SHELTER_EQUIPMENT`, `BABY_KIDS_SUPPLIES`, `HYGIENE_KIT`, `RESCUE_EQUIPMENT`, `OTHER`).
   - Tidak boleh ada kategori hardcoded bebas di luar tipe domain.
3. **Siklus Hidup Permohonan (Lifecycle States):**
   - Jalur Utama: `SUBMITTED` ➔ `UNDER_REVIEW` ➔ `VERIFIED` ➔ `MATCHED` ➔ `ASSIGNED` ➔ `IN_DELIVERY` ➔ `DELIVERED` ➔ `RECEIVED`.
   - Jalur Alternatif/Terminal: `REJECTED`, `CANCELLED`, `EXPIRED`, `UNABLE_TO_FULFILL`.
4. **Pencegahan Transisi Ilegal (Illegal Transition Protection):**
   - Transisi meloncat tanpa melalui verifikasi dan pengantaran (misal `SUBMITTED` langsung ke `RECEIVED`) wajib ditolak secara ketat dengan exception terstruktur.
5. **Navigasi Terkunci:**
   - User mengakses permohonan melalui *My Activity* ➔ *My Aid Requests* (`/app/activity?tab=aid`) atau penemuan kebutuhan posko publik (`/app/aid`).
   - Petugas mengelola permohonan melalui *Officer Aid Management* (`/officer/aid`).

---

## 2. Implementasi Sistem (Current Implementation)
- **Tipe Domain:** `src/types/aid.ts` mendefinisikan `AidCategory`, `AidUrgency`, `AidRequestStatus`, `AidRequest`, dan `CreateAidRequestDTO`.
- **Lapisan Penyimpanan Data:** `src/lib/data/mockStore.ts` mengelola status lifecycle dengan method `createAidRequest`, `reviewAidRequest`, `verifyAidRequest`, `rejectAidRequest`, dan proteksi transisi ilegal.
- **Lapisan Repositori:**
  - Interface: `src/features/aid/repositories/aid.repository.ts` (`IAidRepository`)
  - Mock: `src/features/aid/repositories/aid.mock.repository.ts`
  - Real API: `src/features/aid/repositories/aid.api.repository.ts`
- **Komponen Antarmuka Pengguna:**
  - `src/features/aid/components/CreateAidRequestModal.tsx`: Form pencatatan permohonan dengan validasi kuantitas, satuan, urgensi, lokasi, deskripsi, dan lampiran.
  - `src/features/aid/components/AidRequestCard.tsx`: Kartu ringkasan bantuan dengan badge status, urgensi, dan relasi insiden.
  - `src/features/aid/components/AidDetailModal.tsx`: Modal inspeksi lengkap bagi pemohon dan petugas posko.
  - `src/app/(officer)/officer/aid/page.tsx`: Tabel operasional petugas dengan tab peninjauan, verifikasi, dan penolakan berreasoning.

---

## 3. Identifikasi Gap & Tindakan Perbaikan (Gap & Fix)
| ID Gap | Deskripsi Temuan Awal | Tindakan Perbaikan |
|---|---|---|
| GAP-AID-01 | Belum tersedianya modal form pencatatan permohonan bantuan bagi warga terdampak. | Dibuat `CreateAidRequestModal.tsx` dengan validasi lengkap 5 langkah status form (Idle ➔ Editing ➔ Validating ➔ Submitting ➔ Success). |
| GAP-AID-02 | Tab Bantuan di Halaman Insiden (`IncidentDetailView.tsx`) sebelumnya hanya placeholder shell. | Diintegrasikan hook `useAidRequests` dan modal penambahan bantuan langsung di tab *Logistik Bantuan* insiden. |
| GAP-AID-03 | Kemungkinan pemohon mengonfirmasi penerimaan saat status belum tiba di lokasi. | Ditambahkan validasi ketat di `mockStore.ts`: melempar exception `Transisi ilegal: Permohonan berstatus "SUBMITTED" belum dapat dikonfirmasi diterima. Status harus DELIVERED terlebih dahulu.` |

---

## 4. Pengujian Otomatis & Bukti Verifikasi (Test & Verification)
- **File Test:** `tests/Phase3_AidRequest.test.tsx`
- **Kasus Uji Terverifikasi:**
  1. `successfully creates an aid request linked to an incident` (PASS)
  2. `allows officer to transition request from SUBMITTED to UNDER_REVIEW then VERIFIED` (PASS)
  3. `allows officer to reject aid request with reason` (PASS)
  4. `strictly prevents illegal lifecycle transitions (SUBMITTED -> RECEIVED directly throws error)` (PASS)
- **Hasil:** 4/4 Test PASSED, 0 Regression.
