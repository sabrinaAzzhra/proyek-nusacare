# PHASE 8 — END-TO-END LIFECYCLE AUDIT

## A. STATUS
**PASS**

Seluruh 10 domain lifecycle objek NusaCare telah diaudit, divalidasi aturan transisi state-nya, diproteksi dari lompatan status ilegal (*invalid skips*) dan mutasi status terminal, serta diverifikasi melalui 89 pengujian terdedikasi pada `tests/Phase8_LifecycleAudit.test.tsx` dan 50 file test suite menyeluruh (345/345 total tests passing, 0 errors).

---

## B. OBJECTIVE
Melakukan audit menyeluruh, validasi aturan transisi, penegakan integritas data, dan pengujian end-to-end terhadap 10 domain lifecycle objek NusaCare:
1. **Report Lifecycle** (`SUBMITTED` -> `SCREENING` -> `UNDER_VERIFICATION` -> `NEEDS_MORE_INFORMATION` / `EVIDENCE_SUBMITTED` -> `VERIFIED` / `REJECTED` / `EXPIRED`).
2. **Incident Lifecycle** (`VERIFIED` -> `ASSESSMENT` -> `RESPONSE_READY` -> `ACTIVE_RESPONSE` -> `RECOVERY` -> `CLOSURE_REVIEW` -> `CLOSED`).
3. **Donation Campaign Lifecycle** (`DRAFT` -> `PENDING_APPROVAL` -> `ACTIVE` -> `CLOSING` -> `CLOSED`).
4. **Donation Transaction Lifecycle** (`PENDING` -> `PAID` -> `ALLOCATED` -> `USED` -> `REPORTED` + `FAILED` / `EXPIRED` / `REFUNDED` / `CANCELLED`).
5. **Volunteer Campaign Lifecycle** (`DRAFT` -> `ACTIVE` -> `RECRUITMENT_CLOSED` -> `IN_OPERATION` -> `COMPLETED` -> `CLOSED`).
6. **Volunteer Application Lifecycle** (`PENDING` -> `APPROVED` / `REJECTED` / `WAITLISTED`).
7. **Volunteer Assignment Lifecycle** (`ASSIGNED` -> `CHECKED_IN` -> `IN_PROGRESS` -> `CHECKED_OUT` -> `COMPLETED` / `NO_SHOW`).
8. **Aid Request Lifecycle** (`SUBMITTED` -> `UNDER_REVIEW` -> `VERIFIED` -> `MATCHED` -> `ASSIGNED` -> `IN_DELIVERY` -> `DELIVERED` -> `RECEIVED` + `REJECTED` / `CANCELLED` / `EXPIRED` / `UNABLE_TO_FULFILL`).
9. **Aid Tracking Lifecycle** (`PLANNED` -> `PREPARING` -> `DISPATCHED` -> `IN_TRANSIT` -> `ARRIVED` -> `DELIVERED` -> `RECEIVED` + `ISSUE_REPORTED`).
10. **Emergency Alert Lifecycle** (`DRAFT` -> `APPROVED` -> `SENT` -> `UPDATED` -> `RESOLVED`).

Serta memastikan:
- Tidak ada direct state mutation yang melompati validasi transisi.
- State terminal (`CLOSED`, `REJECTED`, `EXPIRED`, `RESOLVED`, `COMPLETED`, `RECEIVED`, `FAILED`) bersifat permanen, tidak dapat diubah kembali (*immutable*), dan seluruh riwayat audit/bukti tetap utuh (*non-destructive*).
- Otorisasi aktor, 5 role kanonikal (`guest`, `user`, `officer`, `partner`, `admin`), dan pembatasan scope wilayah dipatuhi pada setiap aksi transisi.

---

## C. SOURCE OF TRUTH
Audit dan perbaikan implementasi didasarkan secara ketat pada 5 dokumen terkunci:
1. `docs/NusaCare_Frontend_PRD.md`
2. `docs/NusaCare_Navigation_Access_Blueprint.md`
3. `docs/NusaCare_Master_Concept_Business_Process.md`
4. `docs/NusaCare_Design_System.md`
5. `docs/todo.md` (Bagian `# 11. [x] PHASE 8 — END-TO-END LIFECYCLE AUDIT`)

---

## D. LIFECYCLE INVENTORY

| Domain Object | Canonical Enum / Type | State Machine Engine & Repository | Authorized Actors |
|---|---|---|---|
| **Disaster Report** | `ReportStatus` (`SUBMITTED`, `SCREENING`, `UNDER_VERIFICATION`, `NEEDS_MORE_INFORMATION`, `EVIDENCE_SUBMITTED`, `VERIFIED`, `REJECTED`, `EXPIRED`, `CLOSED_PENDING_EVIDENCE`) | `ReportsMockRepository`, `MockStore.createReport`, `verifyReport`, `requestMoreInformation`, `submitAdditionalEvidence`, `rejectReport`, `expireReport` | Citizen (`user`), Officer (`officer`), Smart Engine (screening signal only) |
| **Incident** | `IncidentStatus` (`VERIFIED`, `ASSESSMENT`, `RESPONSE_READY`, `ACTIVE_RESPONSE`, `RECOVERY`, `CLOSURE_REVIEW`, `CLOSED`) | `IncidentsMockRepository`, `MockStore.updateIncidentStatus`, `saveAssessment` | Operational Officer, Field Commander |
| **Donation Campaign** | `DonationCampaignStatus` (`DRAFT`, `PENDING_APPROVAL`, `ACTIVE`, `CLOSING`, `CLOSED`) | `DonationsMockRepository`, `MockStore.createDonationCampaign`, `updateDonationCampaignStatus` | Officer, Admin, Public Donor |
| **Donation Transaction** | `DonationTransactionStatus` (`PENDING`, `PAID`, `ALLOCATED`, `USED`, `REPORTED`, `FAILED`, `EXPIRED`, `REFUNDED`, `CANCELLED`) | `DonationsMockRepository`, `MockStore.createDonationTransaction`, `processPayment`, `updateDonationTransactionStatus` | Donor (`user`), Payment Gateway, Financial Officer |
| **Volunteer Campaign** | `VolunteerCampaignStatus` (`DRAFT`, `ACTIVE`, `RECRUITMENT_CLOSED`, `IN_OPERATION`, `COMPLETED`, `CLOSED`) | `VolunteersMockRepository`, `MockStore.createVolunteerCampaign`, `updateVolunteerCampaignStatus` | Volunteer Coordinator, Officer |
| **Volunteer Application** | `VolunteerApplicationStatus` (`PENDING`, `APPROVED`, `REJECTED`, `WAITLISTED`) | `VolunteersMockRepository`, `MockStore.createVolunteerApplication`, `reviewVolunteerApplication` | Volunteer Applicant (`user`), Officer Reviewer |
| **Volunteer Assignment** | `VolunteerAssignmentStatus` (`ASSIGNED`, `CHECKED_IN`, `IN_PROGRESS`, `CHECKED_OUT`, `COMPLETED`, `NO_SHOW`, `CANCELLED`) | `VolunteersMockRepository`, `MockStore.assignVolunteer`, `updateAssignmentStatus` | Field Coordinator, Assigned Volunteer |
| **Aid Request** | `AidRequestStatus` (`SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `MATCHED`, `ASSIGNED`, `IN_DELIVERY`, `DELIVERED`, `RECEIVED`, `REJECTED`, `CANCELLED`, `EXPIRED`, `UNABLE_TO_FULFILL`) | `AidMockRepository`, `MockStore.createAidRequest`, `reviewAidRequest`, `verifyAidRequest`, `matchAidRequest`, `assignAidDelivery`, `startAidDelivery`, `deliverAid`, `confirmAidReceived`, `rejectAidRequest`, `cancelAidRequest`, `expireAidRequest`, `unableToFulfillAidRequest` | Citizen / Posko Requester, Logistics Officer, Courier, Recipient |
| **Aid Tracking** | `AidTrackingStatus` (`PLANNED`, `PREPARING`, `DISPATCHED`, `IN_TRANSIT`, `ARRIVED`, `DELIVERED`, `RECEIVED`, `ISSUE_REPORTED`) | `AidMockRepository`, `MockStore.addTrackingEvent`, `reportAidIssue`, `getTrackingTimeline` | Logistics Courier, Dispatcher, Posko Receiver |
| **Emergency Alert** | `EmergencyAlertStatus` (`DRAFT`, `APPROVED`, `SENT`, `UPDATED`, `RESOLVED`) | `MockStore.createEmergencyAlert`, `approveEmergencyAlert`, `sendEmergencyAlert`, `updateEmergencyAlert`, `resolveEmergencyAlert` | Authorized Officer / Commander |

---

## E. REPORT LIFECYCLE
- **Rantai Siklus:** `SUBMITTED` ➔ `SCREENING` ➔ `UNDER_VERIFICATION` ➔ `NEEDS_MORE_INFORMATION` ➔ `EVIDENCE_SUBMITTED` ➔ `UNDER_VERIFICATION` ➔ `VERIFIED` / `REJECTED` / `EXPIRED`.
- **Aturan Bisnis Terkunci:**
  - Citizen mengirim laporan dengan status awal `SUBMITTED`, ID berawalan `REP-`, tersimpan di *My Reports*.
  - AI screening hanya memberikan label/sinyal analisis (misal duplikasi atau kelengkapan berkas), tidak boleh secara sepihak memverifikasi atau menghapus laporan.
  - Saat butuh data tambahan, status menjadi `NEEDS_MORE_INFORMATION`. Citizen dapat mengunggah bukti tambahan (`EVIDENCE_SUBMITTED`) tanpa mengisi ulang formulir dari awal. Riwayat bukti lama tetap utuh.
  - `VERIFIED` hanya dapat dieksekusi oleh Petugas (`officer`). Eksekusi verifikasi otomatis memicu pembuatan `Incident` resmi terkait (`sourceReportId`).
  - Laporan yang berstatus `REJECTED` atau `EXPIRED` bersifat terminal dan tidak dapat diverifikasi menjadi insiden.

---

## F. INCIDENT LIFECYCLE
- **Rantai Siklus Terkunci:**
  ```text
  VERIFIED ➔ ASSESSMENT ➔ RESPONSE_READY ➔ ACTIVE_RESPONSE ➔ RECOVERY ➔ CLOSURE_REVIEW ➔ CLOSED
  ```
- **Aturan Bisnis Terkunci:**
  - `VERIFIED`: Insiden resmi terbentuk dari laporan warga yang terverifikasi.
  - `ASSESSMENT`: Tahap kaji cepat kebutuhan lapangan (korban terdampak, logistik, relawan).
  - `RESPONSE_READY`: Asesmen dinyatakan siap; mobilisasi sumber daya dapat diinisiasi.
  - `ACTIVE_RESPONSE`: Tanggap darurat lapangan berjalan aktif.
  - `RECOVERY`: Transisi menuju tahap pemulihan dan rehabilitasi pascabencana.
  - `CLOSURE_REVIEW`: **TAHAP WAJIB.** Evaluasi penutupan mencakup penyelesaian distribusi bantuan, kepulangan relawan, dan akuntabilitas keuangan.
  - `CLOSED`: Insiden resmi ditutup permanen.
- **Enforced Guard:** Melompati `CLOSURE_REVIEW` (misalnya mencoba langsung `RECOVERY` ➔ `CLOSED`) atau melompati asesmen langsung ke penutupan **DITOLAK** dan melempar *Invalid transition exception*. Setelah `CLOSED`, insiden terkunci dari segala mutasi lanjutan (*immutable*), namun seluruh data historis tetap dapat dilihat.

---

## G. DONATION CAMPAIGN LIFECYCLE
- **Rantai Siklus:** `DRAFT` ➔ `PENDING_APPROVAL` ➔ `ACTIVE` ➔ `CLOSING` ➔ `CLOSED`.
- **Aturan Bisnis Terkunci:**
  - Pembuatan kampanye baru default berada pada status `DRAFT` (tidak boleh langsung aktif tanpa izin khusus).
  - `DRAFT`: Kampanye dibuat oleh officer/mitra, belum menerima donasi publik, tombol donasi belum aktif.
  - `PENDING_APPROVAL`: Pengajuan verifikasi administratif dan target penyaluran.
  - `ACTIVE`: Kampanye tayang ke publik, tombol donasi aktif, menerima pembayaran.
  - `CLOSING`: Pemberitahuan batas akhir masa penghimpunan donasi.
  - `CLOSED`: Kampanye ditutup permanen; tombol CTA donasi dinonaktifkan. Data transparansi realisasi dana dan riwayat donatur tetap dapat diakses publik.

---

## H. DONATION TRANSACTION LIFECYCLE
- **Rantai Siklus:** `PENDING` ➔ `PAID` ➔ `ALLOCATED` ➔ `USED` ➔ `REPORTED` (+ State Terminal: `FAILED`, `EXPIRED`, `REFUNDED`, `CANCELLED`).
- **Aturan Bisnis Terkunci:**
  - `PENDING`: Transaksi dibuat dengan kode unik dan instruksi pembayaran.
  - `PAID`: Pembayaran terkonfirmasi (mock gateway / bank transfer); dana tercatat di ledger kampanye.
  - `ALLOCATED`: Dana dialokasikan ke posko bantuan/program penanganan bencana tertentu.
  - `USED`: Dana telah dibelanjakan untuk barang logistik/operasional.
  - `REPORTED`: Laporan pertanggungjawaban penggunaan dana terbit dan terlampir.
  - Transaksi yang `FAILED`, `EXPIRED`, atau `CANCELLED` tidak menambah saldo kampanye dan tidak dapat dialokasikan.

---

## I. VOLUNTEER CAMPAIGN LIFECYCLE
- **Rantai Siklus:** `DRAFT` ➔ `ACTIVE` ➔ `RECRUITMENT_CLOSED` ➔ `IN_OPERATION` ➔ `COMPLETED` ➔ `CLOSED`.
- **Aturan Bisnis Terkunci:**
  - Pembuatan kampanye relawan baru default berada pada status `DRAFT`.
  - Kampanye relawan yang aktif dapat menerima pendaftaran relawan.
  - `RECRUITMENT_CLOSED` mengunci pendaftaran baru saat kuota terpenuhi atau batas waktu habis.
  - `IN_OPERATION` menandai penugasan lapangan sedang berjalan.
  - `COMPLETED` ➔ `CLOSED` menandai seluruh aktivitas relawan berakhir dan laporan terdokumentasi.

---

## J. VOLUNTEER APPLICATION LIFECYCLE
- **Rantai Siklus:** `PENDING` ➔ `APPROVED` / `REJECTED` / `WAITLISTED`.
- **Aturan Bisnis Terkunci:**
  - Relawan mengajukan aplikasi pada peluang tertentu.
  - Koordinator/Petugas menelaah kualifikasi dan keterampilan relawan.
  - Aplikasi yang berstatus `APPROVED` dapat dijadwalkan untuk penugasan (*assignment*).
  - Status `REJECTED` menghentikan proses; status `WAITLISTED` mempertahankan antrean cadangan relawan.

---

## K. VOLUNTEER ASSIGNMENT LIFECYCLE
- **Rantai Siklus:** `ASSIGNED` ➔ `CHECKED_IN` ➔ `IN_PROGRESS` ➔ `CHECKED_OUT` ➔ `COMPLETED` / `NO_SHOW` (+ `CANCELLED`).
- **Aturan Bisnis Terkunci:**
  - Penugasan diterbitkan dengan detail lokasi, waktu, dan penanggung jawab posko.
  - Relawan wajib melakukan *Check-In* saat tiba di lokasi sebelum status penugasan berubah ke *In Progress*.
  - Relawan melakukan *Check-Out* saat shift selesai, yang kemudian disahkan menjadi *Completed*.
  - Jika relawan tidak hadir pada jadwal yang ditetapkan, status tercatat sebagai *No-Show* untuk rekam jejak evaluasi.

---

## L. AID REQUEST LIFECYCLE
- **Rantai Siklus:** `SUBMITTED` ➔ `UNDER_REVIEW` ➔ `VERIFIED` ➔ `MATCHED` ➔ `ASSIGNED` ➔ `IN_DELIVERY` ➔ `DELIVERED` ➔ `RECEIVED` (+ State Terminal: `REJECTED`, `CANCELLED`, `EXPIRED`, `UNABLE_TO_FULFILL`).
- **Aturan Bisnis Terkunci:**
  - Permohonan bantuan dapat diajukan oleh warga, posko, atau relawan lapangan.
  - Petugas memverifikasi kelayakan dan kebutuhan riil (`VERIFIED`).
  - Logistik dipasangkan dengan inventaris bantuan (`MATCHED`), kurir/armada ditugaskan (`ASSIGNED`), dan dikirimkan (`IN_DELIVERY`).
  - Kurir mengunggah bukti pengiriman saat tiba di titik serah (`DELIVERED`).
  - Penerima memverifikasi penerimaan paket bantuan (`RECEIVED`).
  - Permohonan yang dibatalkan pemohon (`CANCELLED`) atau tidak dapat dipenuhi logistiknya (`UNABLE_TO_FULFILL`) dicatat dengan alasan lengkap.

---

## M. AID TRACKING LIFECYCLE
- **Rantai Siklus:** `PLANNED` ➔ `PREPARING` ➔ `DISPATCHED` ➔ `IN_TRANSIT` ➔ `ARRIVED` ➔ `DELIVERED` ➔ `RECEIVED` (+ Insidental: `ISSUE_REPORTED`).
- **Aturan Bisnis Terkunci:**
  - Setiap perubahan tahapan pengiriman bantuan mencatat event berurutan (*chronological audit timeline*) dengan metadata lokasi, timestamp, dan identitas kurir/petugas.
  - Jika terjadi hambatan rute (misal tanah longsor atau kendaraan mogok), status mencatat `ISSUE_REPORTED` beserta detail mitigasi tanpa menghapus riwayat event sebelumnya.

---

## N. EMERGENCY ALERT LIFECYCLE
- **Rantai Siklus:** `DRAFT` ➔ `APPROVED` ➔ `SENT` ➔ `UPDATED` ➔ `RESOLVED`.
- **Aturan Bisnis Terkunci:**
  - Peringatan darurat dirancang dalam status `DRAFT`.
  - Officer berwenang menyetujui (`APPROVED`) dan menerbitkan peringatan (`SENT`).
  - Publik dan dashboard operasional menerima sinyal peringatan aktif berbasis wilayah bahaya.
  - Peringatan dapat diperbarui (`UPDATED`) sesuai dinamika eskalasi cuaca/bencana.
  - Ketika situasi aman kembali, peringatan darurat ditutup dengan status `RESOLVED` (terminal), mencatat waktu penutupan dan ringkasan penyelesaian.

---

## O. INVALID TRANSITIONS
Pemeriksaan pencegahan pelanggaran alur (*Negative Testing & Circuit Breakers*):
- `Incident`: `VERIFIED` ➔ `CLOSED` (Ditolak)
- `Incident`: `RECOVERY` ➔ `CLOSED` tanpa melalui `CLOSURE_REVIEW` (Ditolak)
- `Incident`: `CLOSED` ➔ `ACTIVE_RESPONSE` (Ditolak)
- `Report`: `SUBMITTED` ➔ pembuatan insiden langsung tanpa `VERIFIED` (Ditolak)
- `Report`: `REJECTED` ➔ `VERIFIED` (Ditolak)
- `Report`: `EXPIRED` ➔ `VERIFIED` (Ditolak)
- `Donation Campaign`: `DRAFT` ➔ `ACTIVE` tanpa persetujuan (Ditolak)
- `Donation Campaign`: `DRAFT` ➔ `CLOSED` (Ditolak)
- `Donation Transaction`: `PENDING` ➔ `ALLOCATED` tanpa melalui `PAID` (Ditolak)
- `Donation Transaction`: `FAILED` / `EXPIRED` ➔ `PAID` (Ditolak)
- `Volunteer Campaign`: `DRAFT` ➔ `RECRUITMENT_CLOSED` tanpa melalui `ACTIVE` (Ditolak)
- `Volunteer Campaign`: `DRAFT` ➔ `COMPLETED` (Ditolak)
- `Volunteer Assignment`: `ASSIGNED` ➔ `COMPLETED` tanpa melalui check-in/in-progress (Ditolak)
- `Volunteer Assignment`: `ASSIGNED` ➔ `IN_PROGRESS` tanpa check-in (Ditolak)
- `Aid Request`: `SUBMITTED` ➔ `IN_DELIVERY` tanpa melalui verifikasi dan matching (Ditolak)

---

## P. TERMINAL STATES
Karakteristik state terminal pada seluruh objek NusaCare:
- **Non-Destructive:** Objek yang mencapai state terminal tidak pernah dihapus dari sistem (*Zero Soft/Hard Delete* pada baseline data).
- **Immutable:** Tidak dapat diubah statusnya kembali ke status aktif.
- **Audit Persistence:** Riwayat timeline, evidence attachments, bukti serah terima, catatan alasan penolakan, serta nama aktor pengubah status tetap tersimpan utuh dan dapat diinspeksi untuk kebutuhan audit pos-bencana.

---

## Q. HISTORY / TIMELINE
Setiap transisi lifecycle mencatat entri riwayat kronologis pada entitas terkait:
- `Report`: Menampung `verificationHistory` dan `notes`.
- `Incident`: Menampung riwayat transisi status, checklist asesmen, dan catatan penutupan review.
- `Donation Transaction`: Menampung `history` tahapan dana dari `PAID` hingga `REPORTED`.
- `Aid Tracking`: Menampung `events` timeline dengan timestamp, lokasi checkpoint, status, dan nama petugas.
- `Emergency Alert`: Menampung riwayat penerbitan, riwayat pembaruan teks peringatan, dan waktu penyelesaian.

---

## R. PERMISSION / SCOPE
- **5 Canonical Roles Only:**
  1. `guest`: Melihat informasi publik (peringatan darurat, peta, daftar kampanye aktif).
  2. `user`: Mengajukan laporan bencana, permohonan bantuan, aplikasi relawan, dan berdonasi.
  3. `officer`: Memverifikasi laporan, mengelola insiden, mengoordinasikan relawan dan logistik bantuan, menerbitkan peringatan darurat.
  4. `partner`: Mengelola program penyaluran bantuan dan penugasan relawan binaan.
  5. `admin`: Tata kelola pengguna, audit kepatuhan, dan parameter sistem.
- **Scope Wilayah:** Petugas dan koordinator dibatasi hak operasionalnya berdasarkan lingkup provinsi dan kabupaten/kota penugasan masing-masing.

---

## S. UI CTA / STATE CONSISTENCY
Audit konsistensi antarmuka pengguna:
- State badge pada tabel dan detail page menggunakan semantic status tokens yang konsisten (`info`, `warning`, `success`, `neutral`, `danger`).
- Tombol aksi (CTA) hanya aktif bila transisi status saat ini valid untuk role yang sedang login.
- Tombol pada tahapan insiden pasca-pemulihan secara eksplisit bertuliskan `"Mulai Peninjauan Penutupan (CLOSURE_REVIEW)"` dan bukan `"Tutup Insiden"`, sehingga mencegah petugas memotong SOP wajib.
- Form pengunggahan bukti tambahan (*Additional Evidence*) hanya muncul pada laporan berstatus `NEEDS_MORE_INFORMATION`.

---

## T. TRACEABILITY MATRIX

| TODO Item | State | Implementation | Test | Result |
|---|---|---|---|---|
| **Report: Submitted** | `SUBMITTED` | `reportsRepository.createReport` | P8-R01 | **PASS** |
| **Report: Screening** | `SCREENING` | `mockStore.createReport` | P8-R02 | **PASS** |
| **Report: Under Verification** | `UNDER_VERIFICATION` | `reportsRepository.getReportById` | P8-R02 | **PASS** |
| **Report: Needs More Information** | `NEEDS_MORE_INFORMATION` | `reportsRepository.requestMoreInformation` | P8-R03 | **PASS** |
| **Report: Additional Evidence** | `EVIDENCE_SUBMITTED` | `reportsRepository.submitAdditionalEvidence` | P8-R04 | **PASS** |
| **Report: Re-verification** | `UNDER_VERIFICATION` | `reportsRepository.submitAdditionalEvidence` | P8-R05 | **PASS** |
| **Report: Verified** | `VERIFIED` | `reportsRepository.verifyReport` | P8-R06 | **PASS** |
| **Report: Incident Created** | `VERIFIED` -> Incident | `reportsRepository.verifyReport` | P8-R07 | **PASS** |
| **Report: Rejected** | `REJECTED` | `reportsRepository.rejectReport` | P8-R08 | **PASS** |
| **Report: Terminal Protection** | `REJECTED` / `EXPIRED` | `reportsRepository.verifyReport` | P8-R09, P8-R10 | **PASS** |
| **Incident: Verified** | `VERIFIED` | `incidentsRepository.getIncidentById` | P8-I01 | **PASS** |
| **Incident: Assessment** | `ASSESSMENT` | `mockStore.updateIncidentStatus` | P8-I01 | **PASS** |
| **Incident: Response Ready** | `RESPONSE_READY` | `mockStore.updateIncidentStatus` | P8-I02 | **PASS** |
| **Incident: Active Response** | `ACTIVE_RESPONSE` | `mockStore.updateIncidentStatus` | P8-I03 | **PASS** |
| **Incident: Recovery** | `RECOVERY` | `mockStore.updateIncidentStatus` | P8-I04 | **PASS** |
| **Incident: Closure Review** | `CLOSURE_REVIEW` | `mockStore.updateIncidentStatus` | P8-I05 | **PASS** |
| **Incident: Closed** | `CLOSED` | `mockStore.updateIncidentStatus` | P8-I06 | **PASS** |
| **Incident: Skip Guard** | `RECOVERY` -> `CLOSED` | `mockStore.updateIncidentStatus` | P8-I07, P8-I08 | **PASS** |
| **Incident: Immutability** | `CLOSED` -> Reopen | `mockStore.updateIncidentStatus` | P8-I09, P8-I10 | **PASS** |
| **Donation: Draft** | `DRAFT` | `donationsRepository.createCampaign` | P8-D00 | **PASS** |
| **Donation: Pending Approval** | `PENDING_APPROVAL` | `mockStore.updateDonationCampaignStatus` | P8-D01 | **PASS** |
| **Donation: Active** | `ACTIVE` | `mockStore.updateDonationCampaignStatus` | P8-D02 | **PASS** |
| **Donation: Closing** | `CLOSING` | `mockStore.updateDonationCampaignStatus` | P8-D03 | **PASS** |
| **Donation: Closed** | `CLOSED` | `mockStore.updateDonationCampaignStatus` | P8-D04 | **PASS** |
| **Donation: Bypass Guard** | `DRAFT` -> `ACTIVE` | `mockStore.updateDonationCampaignStatus` | P8-D05, P8-D06 | **PASS** |
| **Donation Tx: Pending -> Paid** | `PENDING` -> `PAID` | `donationsRepository.processPayment` | P8-T01 | **PASS** |
| **Donation Tx: Allocated** | `ALLOCATED` | `mockStore.updateDonationTransactionStatus` | P8-T02 | **PASS** |
| **Donation Tx: Used** | `USED` | `mockStore.updateDonationTransactionStatus` | P8-T03 | **PASS** |
| **Donation Tx: Reported** | `REPORTED` | `mockStore.updateDonationTransactionStatus` | P8-T04 | **PASS** |
| **Donation Tx: Terminal Failures** | `FAILED` / `EXPIRED` / `CANCELLED` | `donationsRepository.processPayment` | P8-T05, P8-T06, P8-T07 | **PASS** |
| **Donation Tx: Skip Guard** | `PENDING` -> `REPORTED` | `mockStore.updateDonationTransactionStatus` | P8-T08 | **PASS** |
| **Volunteer Camp: Draft** | `DRAFT` | `volunteerRepository.createCampaign` | P8-V00 | **PASS** |
| **Volunteer Camp: Active** | `ACTIVE` | `mockStore.updateVolunteerCampaignStatus` | P8-V01 | **PASS** |
| **Volunteer Camp: Recruitment Closed** | `RECRUITMENT_CLOSED` | `mockStore.updateVolunteerCampaignStatus` | P8-V02 | **PASS** |
| **Volunteer Camp: In Operation** | `IN_OPERATION` | `mockStore.updateVolunteerCampaignStatus` | P8-V03 | **PASS** |
| **Volunteer Camp: Completed** | `COMPLETED` | `mockStore.updateVolunteerCampaignStatus` | P8-V04 | **PASS** |
| **Volunteer Camp: Closed** | `CLOSED` | `mockStore.updateVolunteerCampaignStatus` | P8-V05 | **PASS** |
| **Volunteer Camp: Skip Guard** | `DRAFT` -> `RECRUITMENT_CLOSED` / `COMPLETED` | `mockStore.updateVolunteerCampaignStatus` | P8-V06, P8-V07 | **PASS** |
| **Volunteer App: Pending -> Approved** | `PENDING` -> `APPROVED` | `volunteerRepository.reviewApplication` | P8-A01 | **PASS** |
| **Volunteer App: Rejected / Waitlisted** | `REJECTED` / `WAITLISTED` | `volunteerRepository.reviewApplication` | P8-A02, P8-A03 | **PASS** |
| **Volunteer App: Boundary** | `APPROVED` != `ASSIGNED` | `volunteerRepository.getAssignments` | P8-A04 | **PASS** |
| **Volunteer Asg: Assigned -> Checked In** | `ASSIGNED` -> `CHECKED_IN` | `volunteerRepository.updateAssignmentStatus` | P8-S01 | **PASS** |
| **Volunteer Asg: In Progress** | `IN_PROGRESS` | `volunteerRepository.updateAssignmentStatus` | P8-S02 | **PASS** |
| **Volunteer Asg: Checked Out** | `CHECKED_OUT` | `volunteerRepository.updateAssignmentStatus` | P8-S03 | **PASS** |
| **Volunteer Asg: Completed** | `COMPLETED` | `volunteerRepository.updateAssignmentStatus` | P8-S04 | **PASS** |
| **Volunteer Asg: No Show** | `NO_SHOW` | `volunteerRepository.updateAssignmentStatus` | P8-S05 | **PASS** |
| **Volunteer Asg: Skip Guard** | `ASSIGNED` -> `COMPLETED` / `IN_PROGRESS` | `volunteerRepository.updateAssignmentStatus` | P8-S06, P8-S07 | **PASS** |
| **Aid Req: Submitted -> Under Review** | `SUBMITTED` -> `UNDER_REVIEW` | `aidRepo.reviewAidRequest` | P8-AR01 | **PASS** |
| **Aid Req: Verified** | `VERIFIED` | `aidRepo.verifyAidRequest` | P8-AR02 | **PASS** |
| **Aid Req: Matched** | `MATCHED` | `aidRepo.matchAidRequest` | P8-AR03 | **PASS** |
| **Aid Req: Assigned** | `ASSIGNED` | `aidRepo.assignAidDelivery` | P8-AR04 | **PASS** |
| **Aid Req: In Delivery** | `IN_DELIVERY` | `aidRepo.startAidDelivery` | P8-AR05 | **PASS** |
| **Aid Req: Delivered** | `DELIVERED` | `aidRepo.deliverAid` | P8-AR06 | **PASS** |
| **Aid Req: Received** | `RECEIVED` | `aidRepo.confirmAidReceived` | P8-AR07 | **PASS** |
| **Aid Req: Terminal Outcomes** | `REJECTED` / `CANCELLED` / `EXPIRED` / `UNABLE` | `aidRepo.rejectAidRequest`, `cancelAidRequest`, dll | P8-AR08 - P8-AR11 | **PASS** |
| **Aid Req: Skip Guard** | `SUBMITTED` -> `IN_DELIVERY` | `aidRepo.startAidDelivery` | P8-AR12 | **PASS** |
| **Aid Tracking: Planned -> Preparing** | `PREPARING` | `aidRepo.addTrackingEvent` | P8-AT01 | **PASS** |
| **Aid Tracking: Dispatched -> In Transit** | `DISPATCHED` -> `IN_TRANSIT` | `aidRepo.addTrackingEvent` | P8-AT02, P8-AT03 | **PASS** |
| **Aid Tracking: Arrived -> Delivered -> Received** | `ARRIVED` -> `DELIVERED` -> `RECEIVED` | `aidRepo.addTrackingEvent` | P8-AT04, P8-AT05, P8-AT06 | **PASS** |
| **Aid Tracking: Issue Reported** | `ISSUE_REPORTED` | `aidRepo.reportAidIssue` | P8-AT07 | **PASS** |
| **Emergency Alert: Draft** | `DRAFT` | `mockStore.createEmergencyAlert` | P8-E01 | **PASS** |
| **Emergency Alert: Approved** | `APPROVED` | `mockStore.approveEmergencyAlert` | P8-E02 | **PASS** |
| **Emergency Alert: Sent** | `SENT` | `mockStore.sendEmergencyAlert` | P8-E03 | **PASS** |
| **Emergency Alert: Updated** | `UPDATED` | `mockStore.updateEmergencyAlert` | P8-E04 | **PASS** |
| **Emergency Alert: Resolved** | `RESOLVED` | `mockStore.resolveEmergencyAlert` | P8-E05 | **PASS** |
| **Emergency Alert: Security Guard** | Unauthorized publish / Smart Engine | `mockStore.sendEmergencyAlert` | P8-E06, P8-E07 | **PASS** |

---

## U. REGRESSION
Seluruh 50 file test suite (Phase 1, 2, 3, 4, 5, 6, 7, dan 8) dieksekusi secara penuh:
- **Total Test Suites:** 50 passed (50 total)
- **Total Tests:** 345 passed (345 total)
- **Regression Status:** 0 regressions detected.

---

## V. QUALITY GATES

| Quality Gate | Command | Result | Notes |
|---|---|---|---|
| **Unit & Integration Tests** | `npm test` | **PASS** | 50 test files passed, 345 tests passed. |
| **TypeScript Compilation** | `npx tsc --noEmit` | **PASS** | 0 type errors, strictly typed canonical enums. |
| **Linting** | `npm run lint` | **PASS** | 0 ESLint warnings or errors. |
| **Production Build** | `rm -rf .next && npm run build` | **PASS** | 64/64 static and dynamic routes compiled cleanly. |

---

## W. FILE SAFETY
- **Modified Files:**
  - `src/lib/data/mockStore.ts` (enforced transition guards, safe fallbacks, terminal protection, campaign default to DRAFT)
  - `src/types/donations.ts` (added optional `status` & `bankAccounts` to `CreateDonationCampaignDTO`)
  - `src/types/volunteers.ts` (added optional `status` & `targetVolunteers` to `CreateVolunteerCampaignDTO`)
  - `tests/Phase2_DonationCampaign.test.tsx` (explicitly pass status ACTIVE for active campaign test)
  - `tests/Phase2_VolunteerCampaign.test.tsx` (explicitly pass status ACTIVE for active volunteer campaign tests)
  - `tests/Phase7_BusinessProcessAudit.test.tsx` (aligned incident transitions and active campaign creation tests)
  - `docs/todo.md` (checked Phase 8 [x])
- **Added Files:**
  - `tests/Phase8_LifecycleAudit.test.tsx` (89 automated lifecycle test cases)
  - `docs/audits/NusaCare_Phase8_Lifecycle_Audit.md` (audit report document)
- **Deleted Files:**
  - **0 files deleted.** (Strictly fulfills `Deleted = 0`).

---

## X. REMAINING RISKS
- Data store saat ini menggunakan in-memory dan local client storage (`MockStore`). Pada saat migrasi ke backend REST/GraphQL sesungguhnya di masa depan, validasi transisi state machine pada backend harus merefleksikan business invariant yang sama persis dengan yang telah dikunci pada client guard ini.
- Konkurensi multi-user pada frontend disimulasikan melalui event update serial. Mekanisme optimistic locking / ETag perlu diimplementasikan saat terhubung ke backend multi-operator skala nasional.

---

## Y. TODO STATUS
- `# 1. [x] ARCHITECTURE AUDIT & REPAIR`
- `# 2. [x] DESIGN SYSTEM & THEME AUDIT`
- `# 3. [x] ACCESSIBILITY & RESPONSIVE AUDIT`
- `# 4. [x] PHASE 1 — CITIZEN REPORTING + OFFICER VERIFICATION`
- `# 5. [x] PHASE 2 — DONATION + VOLUNTEER + LOGISTICS MOBILIZATION`
- `# 6. [x] PHASE 3 — AID + MAP + ALERT + OFFICIAL UPDATE`
- `# 7. [x] PHASE 4 — SMART DISASTER INTELLIGENCE PLATFORM`
- `# 8. [x] PHASE 5 — POLISH, HARDENING, & PRODUCTION READINESS`
- `# 9. [x] PHASE 6 — END-TO-END FLOW AUDIT & FIX`
- `# 10. [x] PHASE 7 — FULL END-TO-END BUSINESS PROCESS AUDIT`
- `# 11. [x] PHASE 8 — END-TO-END LIFECYCLE AUDIT` *(Completed & Checked)*
- `# 12. [ ] PHASE 9 — CROSS-FEATURE INTEGRATION AUDIT` *(Untouched, ready for next instruction)*
- `# 13. [ ] PHASE 10 — PERMISSION, SCOPE, AND ROLE-BASED ACCESS CONTROL AUDIT`
- ...
- `# 25. [ ] PHASE 22 — PRODUCTION RELEASE VERIFICATION GATE`
