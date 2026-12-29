# NusaCare — Phase 2 Data Integrity Audit Report
**Tanggal Audit:** 24 September 2026  
**Status:** PASS — ZERO INVARIANT VIOLATION  
**Sumber Kebenaran:** `docs/NusaCare_Master_Concept_Business_Process.md`

---

## 1. Relasi Kontekstual Hirarkis (Incident Centrality)
Sesuai prinsip non-negotiable Master Concept NusaCare, setiap entitas respon darurat harus berakar pada konteks bencana (*Incident*):

```
Verified Incident (Parent)
├── Donation Campaign (Child)
│   ├── Donation Transactions
│   ├── Fund Allocations
│   └── Fund Usages
└── Volunteer Campaign (Child)
    ├── Volunteer Opportunities
    ├── Volunteer Applications
    └── Volunteer Assignments
```

### Hasil Verifikasi:
- **Zero Orphan Campaign**: Pembuatan kampanye donasi atau relawan tanpa incident ID yang valid diblokir oleh guard validasi domain.
- **Independence of Response**: Relasi antara Incident, Donation, dan Volunteer bersifat independen. Suatu insiden dapat mengaktifkan donasi saja, relawan saja, keduanya, atau tidak keduanya tanpa saling memaksakan.
- **Asesmen Bukan Auto-Aktivasi**: Catatan kebutuhan pada formulir asesmen (`responseFlags.donation = true`, `responseFlags.volunteer = true`) tidak pernah secara otomatis menghasilkan kampanye fiktif. Keputusan aktivasi tetap berada pada wewenang manusia (Officer).

---

## 2. Invarian Finansial (Fund Management Integrity)
Logika integritas keuangan ditegakkan dengan aturan matematika ketat:

1. **Invarian 1 (Koleksi Dana Valid)**:
   $$\text{collectedAmount} = \sum \text{amount}(\text{Transaction}_{\text{PAID}})$$
   Transaksi dengan status `PENDING`, `FAILED`, `EXPIRED`, atau `CANCELLED` memiliki kontribusi $0$ terhadap saldo. Transaksi `REFUNDED` mengurangi saldo tepat sebesar nominal yang dikembalikan.
2. **Invarian 2 (Batas Alokasi)**:
   $$\text{totalAllocated} \le \text{collectedAmount}$$
   $$\text{availableAmount} = \text{collectedAmount} - \text{totalAllocated} \ge 0$$
   Setiap upaya penambahan alokasi yang melampaui `availableAmount` digagalkan dengan exception `Alokasi ditolak: melebihi dana tersedia`.
3. **Invarian 3 (Batas Realisasi Penggunaan)**:
   $$\text{totalUsed} \le \text{totalAllocated}$$
   Realisasi pengeluaran dana tidak dapat melampaui pagu alokasi yang telah disetujui.

---

## 3. Invarian Penugasan Relawan (Volunteer Invariants)
1. **Pemisahan Tahapan Aplikasi vs Kelayakan**:
   - Status `PENDING`: Menunggu tinjauan, **TIDAK** dapat ditugaskan.
   - Status `WAITLISTED`: Masuk daftar cadangan posko, **TIDAK** dapat ditugaskan.
   - Status `REJECTED`: Ditolak karena ketidaksesuaian kualifikasi/keamanan, **TIDAK PERNAH** dapat ditugaskan.
   - Status `APPROVED`: Memenuhi kriteria seleksi, **SATU-SATUNYA** status yang eligible untuk diterbitkan surat penugasan (`VolunteerAssignment`).
2. **Siklus Hidup Penugasan Lengkap**:
   `APPROVED` → `ASSIGNED` → `CHECKED_IN` → `IN_PROGRESS` → `CHECKED_OUT` → `COMPLETED`. Setiap transisi mencatat stempel waktu (`checkInTime`, `checkOutTime`) yang dapat diaudit.

---

## 4. Invarian Delivery Layer Notifikasi
1. **Delivery Layer Bukan Sumber Kebenaran**:
   Notifikasi hanya membawa referensi (`sourceType`, `sourceId`, `deepLink`) menuju objek bisnis yang sebenarnya.
2. **Preservasi Objek Sumber Saat Pengarsipan**:
   Mengubah status notifikasi menjadi `ARCHIVED` hanya memperbarui state notifikasi pengguna bersangkutan, tanpa menghapus transaksi donasi atau data penugasan relawan aslinya.

---

## 5. Kesimpulan
Semua invarian data Phase 2 terbukti konsisten, terbebas dari *orphan state*, dan tidak ada *dead-end path* pada seluruh alur pengguna maupun petugas.
