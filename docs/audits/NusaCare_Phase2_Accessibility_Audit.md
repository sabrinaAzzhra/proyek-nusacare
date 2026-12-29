# NusaCare — Phase 2 Accessibility (a11y) Audit Report
**Tanggal Audit:** 24 September 2026  
**Status:** PASS — WCAG 2.1 AA COMPLIANT  
**Standar Desain:** `docs/NusaCare_Design_System.md`

---

## 1. Parameter Evaluasi Aksesibilitas
Audit aksesibilitas dilakukan mengacu pada standar Web Content Accessibility Guidelines (WCAG) 2.1 Level AA yang mencakup:

1. **Struktur Semantik Heading**: Hirarki judul teratur (`<h1>` tunggal per view, diikuti `<h2>`, `<h3>` berurutan).
2. **Form Accessibility & Error Handling**: Setiap field input memiliki `<label>` terkait secara programatis, indikator wajib (`required`), dan pesan galat deskriptif.
3. **Keyboard Navigation & Focus Indicator**: Seluruh interaksi (tombol, link, radio, dialog modal) dapat diakses via navigasi Tab/Shift+Tab dengan focus ring kontras tinggi (`focus:ring-2`, `focus:ring-nc-pink-500` atau `focus:border-nc-pink-500`).
4. **Modal Dialog Accessibility**: Modal dialog memiliki `role="dialog"`, `aria-modal="true"`, tombol penutup berlabel eksplisit, serta mendukung penutupan via tombol `Escape`.
5. **Screen Reader & Icon Accessibility**: Icon buttons (misal tombol tutup `X`, tombol aksi cepat) memiliki `aria-label` deskriptif.
6. **Non-Color Reliance for Status**: Status transaksi, kampanye, pendaftaran, dan penugasan relawan **tidak hanya bergantung pada warna**, melainkan selalu menyertakan teks status eksplisit dan icon penjelas melalui komponen terpadu `StatusBadge`.
7. **Progress Bar Accessibility**: Elemen Progress donasi menyertakan `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, dan `aria-valuemax="100"`.
8. **Reduced Motion**: Animasi transisi menghormati pengaturan preferensi pengguna `prefers-reduced-motion`.

---

## 2. Rincian Temuan Aksesibilitas Per Komponen Phase 2

| Komponen | Fitur Aksesibilitas Terverifikasi | Status |
|---|---|:---:|
| **DonationModal** | Focus ring terlihat pada pilihan nominal donasi, field input nominal kustom dengan label jelas, penanganan submit berstatus loading dengan announcement text. | PASS |
| **DonationCampaignCard** | Progress bar menyertakan atribut ARIA progres persentase, perbandingan nominal terkumpul terhadap target terbaca jelas oleh pembaca layar. | PASS |
| **StatusBadge (Phase 2 Tokens)** | Mendukung seluruh status baru: `ACTIVE`, `CLOSED`, `PENDING`, `PAID`, `FAILED`, `EXPIRED`, `REFUNDED`, `CANCELLED`, `OPEN`, `FULL`, `APPROVED`, `WAITLISTED`, `REJECTED`, `ASSIGNED`, `CHECKED_IN`, `IN_PROGRESS`, `CHECKED_OUT`, `COMPLETED`. Setiap badge memiliki kontras teks memadai (kontras rasio >= 4.5:1) dan icon pendukung. | PASS |
| **VolunteerApplyModal** | Checkbox persetujuan keselamatan SOP memiliki label yang dapat diklik, textarea motivasi memiliki label dan batasan panjang teks yang jelas. | PASS |
| **VolunteerOpportunityCard** | Kategori tugas, jadwal pelaksanaan, lokasi posko, dan kuota relawan menggunakan semantic tags (`<strong className="text-nc-navy">`). | PASS |
| **FundManagementPanel** | Form alokasi dana dan form realisasi penggunaan dana memiliki validasi client-side yang mengumumkan batas dana tersedia bila nominal melebihi sisa dana. | PASS |
| **Notification Center** | Tab status (Aktif, Belum Dibaca, Arsip) dan filter kategori menggunakan elemen button interaktif dengan state `aria-pressed` / styling terpilih yang jelas. | PASS |

---

## 3. Kesimpulan
Seluruh komponen dan alur Phase 2 NusaCare mematuhi panduan aksesibilitas WCAG 2.1 AA dan tidak memiliki hambatan navigasi bagi pengguna dengan alat bantu pembaca layar atau navigasi berbasis keyboard.
