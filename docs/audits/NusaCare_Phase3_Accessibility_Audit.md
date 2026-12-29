# NusaCare Phase 3 Audit: Accessibility (A11y) & Inclusivity
**Tanggal Audit:** 24 September 2026  
**Status Gate:** PASS (100% Terverifikasi)  
**Dokumen Sumber Kebenaran:**
- `NusaCare_Design_System.md` (Accessibility Standards WCAG 2.1 AA)
- `NusaCare_Frontend_PRD.md` (A11y Requirements)

---

## 1. Standar Aksesibilitas Teruji
Audit aksesibilitas Fase 3 mencakup:
1. **Navigasi Keyboard & Indikator Fokus:**
   - Seluruh elemen interaktif dapat dijangkau menggunakan tombol `Tab` / `Shift+Tab`.
   - Menggunakan outline fokus terlihat jelas (*focus visible*) dengan kontras tinggi (`focus-visible:ring-2 focus-visible:ring-nc-blue-500`).
2. **Semantik HTML & ARIA:**
   - Seluruh modal menggunakan peran `role="dialog"`, `aria-modal="true"`, dan `aria-labelledby`.
   - Banner peringatan darurat dan banner akses terbatas menggunakan `role="alert"`.
   - Tombol toggle peta/daftar menggunakan `aria-label="Tampilkan mode peta interaktif"` / `"Tampilkan mode daftar alternatif"`.
   - Tombol zoom in, zoom out, dan pemusatan posisi peta memiliki `aria-label` deskriptif.
3. **Penyampaian Informasi Non-Warna (Color Blindness Support):**
   - Status bantuan dan peringatan darurat TIDAK dikomunikasikan melalui warna saja.
   - Setiap status badge menyertakan label teks eksplisit (misal: "Tanggap Kritis", "Perlu Verifikasi", "Sedang Dikirim", "Diterima Lengkap") dan ikon representatif.
4. **Accessible List Fallback pada Peta Bencana:**
   - Tersedia mode daftar alternatif yang dapat diakses penuh via tombol toggle di samping kolom pencarian peta.
   - Mode daftar alternatif merender seluruh insiden terverifikasi dalam format kartu teks semantik dengan judul, lokasi, waktu, dan ringkasan dampak bencana yang mudah dibaca oleh pembaca layar (*screen reader*).
5. **Dukungan Pengurangan Gerakan (Reduced Motion):**
   - Animasi denyut (*pulse animation*) dan transisi mikro menghormati preferensi sistem operasi `prefers-reduced-motion: reduce`.

---

## 2. Matriks Pengujian Pembaca Layar & Keyboard
| Fitur / Komponen | Target Uji | Hasil Verifikasi |
|---|---|---|
| Peta Bencana (`MapContainer`) | Toggle mode daftar via tombol ber-`aria-label` | PASS — Pembaca layar mengumumkan perubahan mode dan membacakan daftar insiden terverifikasi. |
| Modal Permohonan Bantuan | Fokus otomatis saat modal terbuka dan trap fokus di dalam dialog | PASS — Fokus berpindah ke input pertama dan terjaga di dalam modal sampai ditutup via `Esc` atau tombol silang. |
| Linimasa Pelacakan Bantuan | Pembacaan urutan kronologis tahapan logistik | PASS — Menggunakan struktur daftar semantik dengan penanda status selesai, berlangsung, atau kendala. |
| Banner Peringatan Darurat | Pengumuman langsung perubahan status darurat via `role="alert"` | PASS — Disuarakan oleh assistive tech saat alert berstatus `CRITICAL` muncul. |
| Status Badge | Pembacaan label tekstual tanpa bias warna | PASS — Seluruh badge merender teks string yang terbaca jelas. |
