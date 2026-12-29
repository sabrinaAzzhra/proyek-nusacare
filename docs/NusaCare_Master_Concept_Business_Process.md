# NUSACARE
## Master Concept, Feature Specification, Roles, Permissions, Middleware, and End-to-End Business Process

**Document status:** LOCKED BASELINE / MASTER BLUEPRINT  
**Version:** 1.0  
**Project type:** National Disaster Response Super-App  
**Primary platform:** Mobile application + operational/admin web application  
**Primary purpose:** Reporting, verification, coordination of donations and volunteers, aid requests, aid tracking, community information, emergency alerts, disaster mapping, and disaster analytics across Indonesia.

---

# 1. EXECUTIVE SUMMARY

NusaCare adalah super-app respons bencana berskala nasional yang menghubungkan masyarakat, NusaCare Officer, organisasi mitra, dan administrator platform dalam satu ekosistem.

Konsep bisnis inti NusaCare adalah:

> **Report → Screen → Verify → Create Incident → Assess Needs → Activate Assistance → Respond → Track → Recover → Close → Report Transparently**

Objek utama sistem adalah **Incident/Kasus Bencana**, bukan orang yang pertama kali melaporkan.

Hal ini penting karena orang yang melaporkan bencana belum tentu merupakan korban, belum tentu mengetahui jumlah korban, belum tentu mengetahui kebutuhan bantuan, dan belum tentu memiliki kapasitas untuk mengelola donasi atau relawan.

Karena itu:

- **Report** adalah informasi awal dari masyarakat.
- **Incident** adalah kasus bencana resmi yang sudah diverifikasi NusaCare.
- **Assessment** adalah proses memperoleh gambaran kondisi, dampak, dan kebutuhan setelah incident terbentuk.
- **Donation Campaign** dan **Volunteer Campaign** adalah dua jalur bantuan yang dapat diaktifkan secara independen berdasarkan hasil assessment.
- **Aid Request** adalah permintaan bantuan spesifik dari pihak terdampak.
- **Aid Tracking** mengikuti perjalanan bantuan dari sumber sampai penerima.
- **Smart Disaster Engine** membantu proses pencocokan, pengelompokan, prioritas, rekomendasi, dan analisis.

NusaCare tidak mengasumsikan bahwa setiap bencana otomatis membutuhkan donasi dan relawan. Setiap bentuk bantuan harus didasarkan pada hasil assessment dan kebutuhan aktual.

---

# 2. TUJUAN NUSACARE

## 2.1 Tujuan utama

1. Mempermudah masyarakat melaporkan kejadian bencana.
2. Menyediakan mekanisme verifikasi agar laporan tidak langsung dianggap sebagai fakta resmi.
3. Mengubah laporan yang telah diverifikasi menjadi Incident yang dapat dikelola.
4. Menentukan kebutuhan bantuan melalui assessment.
5. Menyediakan penggalangan dana yang terhubung langsung ke incident.
6. Menyediakan recruitment dan assignment relawan yang terhubung langsung ke incident.
7. Memungkinkan korban atau pihak terkait mengajukan kebutuhan bantuan.
8. Memungkinkan bantuan dilacak dari awal sampai diterima.
9. Menyediakan Disaster Map untuk melihat kondisi incident di Indonesia.
10. Menyediakan Emergency Alert untuk informasi penting dan mendesak.
11. Menyediakan forum masyarakat untuk komunikasi dan informasi komunitas.
12. Menyediakan Disaster Analytics untuk evaluasi operasional dan pengambilan keputusan.
13. Menyediakan Smart Disaster Engine untuk membantu proses pengelolaan bencana.
14. Menyediakan transparansi dan audit trail atas aktivitas penting.

## 2.2 Prinsip bisnis

NusaCare menggunakan prinsip berikut:

### A. Report ≠ Incident
Tidak semua report otomatis menjadi incident.

### B. Verified Incident menjadi dasar tindakan resmi
Donation Campaign, Volunteer Campaign, dan operational response berasal dari incident yang telah diverifikasi.

### C. Reporter ≠ korban
Pelapor hanya menyampaikan kejadian berdasarkan informasi yang tersedia.

### D. Assessment memisahkan fakta awal dan kebutuhan operasional
Data korban, jumlah terdampak, kebutuhan bantuan, dan prioritas diperoleh pada tahap assessment, bukan diwajibkan pada form report.

### E. Donation dan Volunteer bersifat independen
Suatu incident dapat memiliki:

- donation saja,
- volunteer saja,
- keduanya,
- atau tidak keduanya.

### F. Duplicate report tidak dibuang
Duplicate digunakan untuk menghindari pembuatan incident ganda, tetapi tetap disimpan sebagai evidence.

### G. Forum bukan sumber fakta resmi
Informasi dari forum tidak otomatis menjadi official incident update.

### H. Smart system membantu, bukan menggantikan keputusan operasional
Smart Disaster Engine memberikan matching, confidence, rekomendasi, atau prioritas. Keputusan resmi tetap berada pada role yang berwenang.

### I. Semua aktivitas kritis memiliki status dan audit trail
Perubahan status penting harus dapat ditelusuri.

---

# 3. ROLE NUSACARE

Untuk menjaga sistem sederhana, NusaCare menggunakan 5 role utama.

## 3.1 Guest

Pengunjung yang belum login.

Dapat:

- melihat landing page,
- melihat Disaster Map publik,
- melihat incident publik,
- melihat donation campaign publik,
- melihat volunteer opportunity publik,
- membaca official incident updates,
- membaca forum publik sesuai aturan akses.

Tidak dapat:

- membuat report,
- mendaftar volunteer,
- membuat aid request,
- membuat posting forum,
- melakukan aktivitas yang membutuhkan identitas.

---

## 3.2 User

Role utama masyarakat. Satu akun User dapat menjalankan beberapa jenis aktivitas sekaligus.

User tidak dibagi lagi menjadi Reporter, Donor, Volunteer, atau Aid Requester.

User dapat:

- membuat report bencana,
- melihat daftar dan detail kampanye donasi beserta progres, jumlah donatur, alokasi, dan laporan penggunaan dana secara transparan,
- mendaftar menjadi volunteer,
- mengajukan aid request,
- ikut forum,
- menerima notification,
- menerima emergency alert,
- melihat Disaster Map,
- melihat campaign,
- melihat progress aid tracking,
- melihat riwayat aktivitas pribadi (laporan, relawan, bantuan, dan forum).

Contoh satu akun:

```text
Sabrina
 ├── Report bencana
 ├── Donate
 ├── Volunteer
 ├── Aid Request
 └── Forum
```

---

## 3.3 NusaCare Officer

Role internal operasional yang menggabungkan fungsi:

- incident verification,
- field operation,
- incident management,
- assessment,
- donation management,
- volunteer management,
- aid management,
- official incident update,
- emergency alert management,
- forum moderation,
- operational analytics.

Tidak semua Officer harus memiliki semua permission. Akses ditentukan melalui **permission** dan **scope**.

Contoh:

```text
Role: NusaCare Officer
Permission:
- Verification
- Incident Management
- Volunteer Management
Scope:
- Jawa Barat
```

Officer nasional dapat mempunyai scope nasional.

---

## 3.4 Partner

Organisasi eksternal yang bekerja sama dengan NusaCare.

Contoh:

- NGO,
- komunitas relawan,
- organisasi sosial,
- kampus,
- perusahaan,
- lembaga lokal,
- komunitas daerah.

Partner dapat diberi permission khusus untuk membantu:

- verifikasi,
- assessment,
- volunteer sourcing,
- distribusi bantuan,
- field update,
- aid fulfillment.

Partner tidak otomatis memiliki seluruh akses Officer.

---

## 3.5 Super Admin

Role tertinggi untuk pengelolaan platform.

Dapat:

- mengelola User,
- mengelola Officer,
- mengelola Partner,
- membuat dan mengubah permission,
- mengatur scope wilayah,
- mengelola kategori bencana,
- mengelola master data,
- mengelola system configuration,
- melihat seluruh analytics,
- mengelola audit,
- suspend atau restore account,
- mengelola notification configuration,
- mengelola security settings.

Super Admin tidak harus melakukan pekerjaan operasional harian. Fokusnya adalah governance dan platform management.

---

# 4. PERMISSION MODEL

Arsitektur akses NusaCare menggunakan:

> **Role → Permission → Scope**

## 4.1 Permission utama

### User permissions
- `report.create`
- `donation.create`
- `volunteer.apply`
- `aid_request.create`
- `forum.create`
- `forum.report`
- `incident.view`
- `campaign.view`
- `map.view`
- `notification.view`

### Officer permissions
- `report.review`
- `report.verify`
- `evidence.request`
- `incident.create`
- `incident.manage`
- `assessment.manage`
- `donation_campaign.create`
- `donation_campaign.manage`
- `donation_finance.manage`
- `volunteer_campaign.create`
- `volunteer.manage`
- `aid.manage`
- `aid_tracking.update`
- `incident_update.create`
- `emergency_alert.create`
- `forum.moderate`
- `analytics.operational.view`
- `field_task.manage`

### Partner permissions
Permission diberikan per organisasi dan per scope, misalnya:

- `partner.verification`
- `partner.assessment`
- `partner.volunteer`
- `partner.distribution`
- `partner.update`
- `partner.aid_fulfillment`

### Super Admin permissions
- `user.manage`
- `officer.manage`
- `partner.manage`
- `permission.manage`
- `scope.manage`
- `master_data.manage`
- `system_config.manage`
- `audit.view`
- `analytics.global.view`
- `security.manage`

---

# 5. SCOPE ACCESS

Scope menentukan wilayah atau objek yang dapat dikelola.

Possible scopes:

- National / seluruh Indonesia
- Province
- City/Regency
- Specific Incident
- Specific Campaign
- Specific assignment/task

Contoh:

```text
Officer A
Role: NusaCare Officer
Permission: Verification
Scope: Jawa Barat
```

Officer tidak dapat melakukan verification di luar scope tersebut kecuali permission dan assignment diperluas.

---

# 6. FEATURE INVENTORY NUSACARE

## Core Features

1. Register & Login
2. User Profile
3. Report Disaster
4. Automated Report Screening
5. Report Matching
6. Corroborating Evidence
7. Verification Process
8. Incident Management
9. Needs Assessment
10. Donation Campaign
11. Donation Transaction
12. Donation/Fund Management
13. Volunteer Campaign
14. Volunteer Matching
15. Volunteer Screening & Assignment
16. Aid Request
17. Aid Tracking

## Information & Smart Features

18. Disaster Map
19. Emergency Alert
20. Official Incident Update
21. Notification Center
22. Smart Disaster Engine
23. Disaster Analytics

## Community Features

24. Forum
25. Incident Discussion

## Governance & Operations

26. Partner Management
27. Field Operations
28. Transparency/Final Report
29. Audit Log
30. Moderation
31. Admin/System Management

---

# 7. MASTER BUSINESS OBJECTS

Objek inti yang perlu dipahami sebelum membangun database:

- User
- User Profile
- Role
- Permission
- Scope
- Partner Organization
- Report
- Evidence
- Report Match
- Verification Case
- Incident
- Assessment
- Need
- Donation Campaign
- Donation Transaction
- Fund Allocation
- Fund Usage
- Volunteer Campaign
- Volunteer Application
- Volunteer Assignment
- Aid Request
- Aid Fulfillment
- Aid Tracking Event
- Incident Update
- Emergency Alert
- Disaster Map Location
- Forum Post
- Forum Comment
- Notification
- Analytics Event
- Audit Log
- Transparency Report

---

# 8. GLOBAL INCIDENT-CENTERED MODEL

Semua modul respons berkaitan ke Incident.

```text
REPORT
   ↓
VERIFICATION
   ↓
INCIDENT
   ↓
ASSESSMENT
   ├── NEEDS
   ├── DONATION CAMPAIGN
   ├── VOLUNTEER CAMPAIGN
   ├── AID REQUESTS
   ├── INCIDENT UPDATES
   ├── EMERGENCY ALERTS
   ├── AID TRACKING
   └── FINAL REPORT
```

Donation Campaign dan Volunteer Campaign tidak berdiri sebagai entitas lepas dari incident.

---

# 9. FEATURE 1 — REGISTER & LOGIN

## Tujuan

Menyediakan identitas digital yang dapat digunakan di seluruh modul NusaCare.

## Register flow

```text
User
 ↓
Open Register
 ↓
Input identity
 ↓
Validate data
 ↓
OTP/email verification
 ↓
Create account
 ↓
Profile setup
 ↓
Account active
```

## Data minimum

- name
- email
- phone
- password/credential
- profile status

## Edge cases

- email sudah terdaftar,
- nomor HP sudah terdaftar,
- OTP expired,
- OTP salah,
- terlalu banyak percobaan,
- account suspended.

## Security

- password hashing,
- session/token management,
- rate limiting,
- account lock/temporary throttling,
- email/OTP verification.

---

# 10. FEATURE 2 — USER PROFILE

## Tujuan

Menjadi identitas tunggal untuk seluruh aktivitas User.

## Isi profile

### Personal
- name
- profile photo
- email
- phone
- address/profile area

### Activity history
- reports
- donations
- volunteer history
- aid requests
- forum activity

### Volunteer profile
Jika User ingin menjadi volunteer:

- skills,
- experience,
- availability,
- preferred tasks,
- relevant certifications if applicable.

## Flow update profile

```text
Open Profile
 ↓
Edit
 ↓
Validate
 ↓
Save
 ↓
Audit if sensitive field changed
```

---

# 11. FEATURE 3 — REPORT DISASTER

## Tujuan

Menerima laporan awal dari masyarakat tentang kejadian bencana.

## Prinsip

Form dibuat ringan. Reporter hanya mengisi data yang wajar diketahui.

## Data pelapor

- user id,
- name,
- contact from account.

## Data bencana

- disaster type,
- incident date/time,
- address description,
- event description,
- impact/consequence,
- photo,
- video if available.

## Impact examples

- rumah rusak,
- rumah hancur,
- jalan rusak,
- jembatan rusak,
- fasilitas umum rusak,
- listrik terganggu,
- komunikasi terganggu,
- kendaraan rusak,
- lahan pertanian rusak,
- other.

## Data yang TIDAK diwajibkan pada Report

- perkiraan jumlah korban,
- perkiraan kebutuhan awal,
- kondisi akses lokasi,
- pertanyaan apakah ada korban yang membutuhkan bantuan segera,
- titik GPS manual.

Alamat/deskripsi lokasi menjadi input utama. Sistem dapat melakukan geocoding di backend untuk kebutuhan peta jika layanan geocoding tersedia.

## Flow

```text
User
 ↓
Open Report
 ↓
Select disaster type
 ↓
Enter date/time
 ↓
Enter address
 ↓
Enter event description
 ↓
Select impact
 ↓
Upload evidence if available
 ↓
Submit
 ↓
Create Report
 ↓
Status = SUBMITTED
 ↓
Automated Report Screening
```

## Edge cases

- upload gagal,
- file tidak valid,
- alamat tidak dapat diproses,
- report dikirim ulang,
- koneksi terputus,
- user mencoba membuat duplicate report.

---

# 12. FEATURE 4 — AUTOMATED REPORT SCREENING

## Tujuan

Melakukan pemeriksaan awal sebelum laporan masuk ke human verification.

## Screening modules

### A. Address Validation

Memastikan alamat cukup usable untuk diproses.

### B. Content/Evidence Check

Mengecek kelengkapan teknis dan relevansi dasar dari file.

### C. Report Matching

Membandingkan dengan report dan incident yang sudah ada.

### D. Basic Fraud/Anomaly Signals

Menandai kondisi mencurigakan, misalnya spam berulang, file identik, atau pola pengiriman abnormal.

Automated screening **tidak boleh otomatis menyatakan bencana valid** hanya berdasarkan machine score.

## Output

- `POTENTIAL_DUPLICATE`
- `RELATED_REPORT`
- `NO_MATCH`
- `NEEDS_REVIEW`
- `TECHNICAL_ERROR`

---

# 13. FEATURE 5 — REPORT MATCHING

Report Matching menggabungkan dua fungsi yang sebelumnya terlihat terpisah.

## A. Potential Duplicate

Tujuan:

> Menentukan apakah report baru kemungkinan merupakan laporan terhadap kejadian yang sama.

Contoh:

- Sabrina: banjir di Jalan A.
- Andi: banjir di Jalan A.

Kemungkinan duplicate.

## B. Related Report / Related Incident

Tujuan:

> Menentukan apakah report berkaitan dengan kejadian lain, tanpa menganggapnya sebagai report yang sama.

Contoh:

- Desa A banjir.
- Desa B banjir.
- Desa C banjir.

Bisa menjadi bagian dari satu event yang lebih luas.

## Output

```text
NO MATCH
POTENTIAL DUPLICATE
RELATED REPORT
RELATED INCIDENT
```

---

# 14. FEATURE 6 — CORROBORATING EVIDENCE

## Definisi

Corroborating Evidence adalah kumpulan informasi pendukung yang membantu verifier menilai apakah suatu kejadian benar-benar terjadi.

Evidence dapat berupa:

- primary report,
- duplicate reports,
- related reports,
- additional reports,
- photos,
- videos,
- partner confirmation,
- field verification.

## Penting

Duplicate report tidak dibuang.

Duplicate hanya mencegah pembuatan Incident ganda.

Contoh:

```text
Incident Candidate
 ├── Primary Report
 ├── Duplicate Report A
 ├── Duplicate Report B
 ├── Related Report C
 ├── Photo 1
 ├── Photo 2
 └── Partner Confirmation
```

Semua dapat membentuk **Evidence Pool**.

---

# 15. FEATURE 7 — VERIFICATION PROCESS

## Actor

Human verifier berasal dari:

- NusaCare Officer dengan permission verification,
- Partner dengan verification permission jika ditugaskan,
- field personnel jika mempunyai authority yang sesuai.

## Verification Case

Setiap report yang perlu human review masuk ke Verification Case.

Verifier melihat:

- report data,
- evidence pool,
- duplicate matches,
- related reports,
- system screening signals,
- prior history jika relevan.

## Decision

### VERIFIED
Kejadian cukup terbukti untuk dibuat menjadi Incident.

### NEEDS MORE INFORMATION
Bukti belum cukup.

### REJECTED
Tidak memenuhi kriteria untuk menjadi incident resmi.

## Flow

```text
Report
 ↓
Verification Case
 ↓
Verifier review
 ├── VERIFIED → Create Incident
 ├── NEEDS MORE_INFO → Request Evidence
 └── REJECTED → Close Report
```

## Need More Information flow

```text
Verifier
 ↓
Request Evidence
 ↓
User/Partner/Field Officer
 ↓
Submit additional evidence
 ↓
Verification Case reopened
 ↓
Verifier decision
```

Jika tidak ada response sampai batas yang ditentukan:

`EXPIRED` atau `CLOSED_PENDING_EVIDENCE`.

---

# 16. FEATURE 8 — INCIDENT MANAGEMENT

## Definisi

Incident adalah kasus bencana resmi yang telah diverifikasi.

## Incident data

- incident id,
- disaster type,
- location/address,
- occurrence time,
- description,
- impacts,
- source report,
- evidence references,
- verification record,
- current status,
- responsible officer,
- regional scope.

## Incident lifecycle

```text
VERIFIED
 ↓
ASSESSMENT
 ↓
RESPONSE_READY
 ↓
ACTIVE_RESPONSE
 ↓
RECOVERY
 ↓
CLOSURE_REVIEW
 ↓
CLOSED
```

Incident tidak dihapus setelah closed karena data historis diperlukan untuk analytics, audit, dan transparency.

---

# 17. FEATURE 9 — NEEDS ASSESSMENT

## Tujuan

Mendapatkan kondisi operasional setelah incident verified.

## Actor

- NusaCare Officer dengan assessment permission,
- assigned Field Officer function,
- Partner dengan assessment permission.

## Assessment data

### Impact
- estimated affected people,
- estimated displaced people,
- infrastructure impact,
- housing impact,
- public facility impact,
- other local observations.

### Needs
- food,
- clean water,
- medicine,
- clothing,
- shelter items,
- baby supplies,
- logistics,
- transportation,
- manpower/volunteer,
- other.

### Priority
- Critical,
- High,
- Medium,
- Low.

## Flow

```text
Verified Incident
 ↓
Assessment Created
 ↓
Field/Officer/Partner gathers information
 ↓
Needs recorded
 ↓
Priority set
 ↓
Assessment approved
 ↓
Response decision
```

Assessment dapat diperbarui karena kebutuhan dapat berubah.

Setiap update menghasilkan version/history.

---

# 18. FEATURE 10 — RESPONSE DECISION

Setelah assessment, Incident Manager/OFFICER menentukan kebutuhan response.

Possible outputs:

```text
Donation = YES/NO
Volunteer = YES/NO
Aid Request Channel = ENABLED/NOT_ENABLED
Emergency Alert = YES/NO
```

Contoh:

### Incident A

- Donation: YES
- Volunteer: YES
- Aid Request: YES

### Incident B

- Donation: NO
- Volunteer: YES
- Aid Request: YES

### Incident C

- Donation: YES
- Volunteer: NO
- Aid Request: NO

Tidak semua incident mempunyai semua campaign.

---

# 19. FEATURE 11 — DONATION CAMPAIGN

## Tujuan

Menggalang dana berdasarkan kebutuhan yang telah dinilai.

## Campaign data

- campaign id,
- incident id,
- title,
- description,
- target amount,
- start date,
- end date if any,
- purpose/category,
- beneficiary description,
- required approvals,
- current amount,
- current status.

## Campaign lifecycle

```text
DRAFT
 ↓
PENDING_APPROVAL
 ↓
ACTIVE
 ↓
CLOSING
 ↓
CLOSED
```

## Campaign activation

Campaign hanya aktif jika:

- incident status memungkinkan response,
- assessment tersedia,
- kebutuhan dana jelas,
- officer yang berwenang menyetujui,
- finance controls siap.

---

# 20. FEATURE 12 — TRANSPARANSI PENGGUNAAN & PROGRESS DANA DONASI

## Flow User (Informasi & Transparansi)

```text
User / Public
 ↓
Open Donation Information Hub (/app/donations or /campaigns)
 ↓
Filter & Select Campaign -> Lihat Detail Kampanye
 ↓
Review Needs Breakdown, Progress Bar (<=100%), Donor Count
 ↓
Inspect Campaign Updates, Fund Allocations, Usage Report & Documentation
```

## Pengelolaan Officer (Dengan Validasi Permission & Scope)

Officer berwenang (`donation_campaign.manage` / `donation_finance.manage` sesuai scope) mengelola informasi kampanye, target dana, rincian kebutuhan, pembaruan kampanye, alokasi pos anggaran, laporan penggunaan dana + bukti penyaluran, serta pencatatan sumber pemasukan teraudit (tanpa input nominal sembarangan tanpa audit trail).

Pembayaran donasi langsung oleh User dan riwayat transaksi pembayaran pribadi tidak disediakan pada website NusaCare.

A transaction failure does not create a valid donation balance.

---

# 21. FEATURE 13 — DONATION/FUND MANAGEMENT

## Tujuan

Menghubungkan uang yang diterima dengan penggunaan yang tercatat.

## Fund Allocation

Dana dapat dialokasikan ke kebutuhan tertentu.

Contoh:

```text
Collected: Rp100M

Food: Rp40M
Water: Rp20M
Medicine: Rp20M
Logistics: Rp20M
```

## Fund Usage

Setiap penggunaan harus mempunyai:

- amount,
- category,
- description,
- transaction date,
- responsible officer,
- evidence/receipt if applicable.

## Flow

```text
Donation Received
 ↓
Available Funds
 ↓
Allocation
 ↓
Usage
 ↓
Evidence
 ↓
Transparency Update
```

---

# 22. FEATURE 14 — VOLUNTEER CAMPAIGN

## Tujuan

Memenuhi kebutuhan tenaga berdasarkan assessment.

Volunteer campaign dapat terdiri dari beberapa opportunity/task.

## Example

```text
Banjir Kabupaten X

Distribution       20 volunteers
Kitchen             10 volunteers
Driver               5 volunteers
Documentation        5 volunteers
```

## Lifecycle

```text
DRAFT
 ↓
ACTIVE
 ↓
RECRUITMENT_CLOSED
 ↓
IN_OPERATION
 ↓
COMPLETED
 ↓
CLOSED
```

Recruitment dapat ditutup walaupun keseluruhan incident belum closed.

---

# 23. FEATURE 15 — VOLUNTEER PROFILE & APPLICATION

User yang ingin volunteer melengkapi:

- skill,
- experience,
- availability,
- preferred task,
- relevant qualifications where applicable.

## Application flow

```text
User
 ↓
Browse opportunity
 ↓
Review requirement
 ↓
Apply
 ↓
Screening
 ↓
PENDING
 ↓
APPROVED / REJECTED / WAITLISTED
```

---

# 24. FEATURE 16 — SMART VOLUNTEER MATCHING

Smart Engine dapat membandingkan:

- skill,
- location,
- availability,
- preferred task,
- campaign requirement,
- current capacity.

Output:

> Recommended Volunteer Opportunity

Matching tidak langsung berarti diterima.

Final acceptance tetap melalui proses volunteer management sesuai kebutuhan operasi.

---

# 25. FEATURE 17 — VOLUNTEER ASSIGNMENT

Setelah approved:

```text
APPROVED
 ↓
ASSIGNED
 ↓
CHECK-IN
 ↓
IN_PROGRESS
 ↓
CHECK-OUT
 ↓
COMPLETED
```

Assignment memiliki:

- incident,
- opportunity,
- volunteer,
- task,
- location,
- date/time,
- coordinator,
- team,
- safety instructions.

No-show ditandai terpisah dan dapat mempengaruhi operational history sesuai aturan.

---

# 26. FEATURE 18 — AID REQUEST

## Definisi

Aid Request adalah permintaan bantuan spesifik, berbeda dari report bencana.

### Report
> “Banjir terjadi di Desa X.”

### Aid Request
> “Kami membutuhkan 50 liter air bersih.”

## Requester

Dapat berupa:

- User,
- field personnel,
- partner,
- authorized representative.

## Data

- incident id if known,
- request type,
- quantity,
- location/address,
- urgency,
- description,
- attachments if required.

## Lifecycle

```text
SUBMITTED
 ↓
UNDER_REVIEW
 ↓
VERIFIED
 ↓
MATCHED
 ↓
ASSIGNED
 ↓
IN_DELIVERY
 ↓
DELIVERED
 ↓
RECEIVED
```

Alternative:

- REJECTED
- CANCELLED
- EXPIRED
- UNABLE_TO_FULFILL

---

# 27. FEATURE 19 — AID TRACKING

Aid Tracking menghubungkan:

- donation,
- purchase/procurement record,
- logistics,
- volunteer assignment,
- aid request,
- recipient confirmation.

## Example flow

```text
Donation
 ↓
Funds Allocated
 ↓
Goods Procured
 ↓
Prepared
 ↓
Dispatched
 ↓
Assigned Volunteer/Delivery
 ↓
Arrived
 ↓
Received
```

Setiap milestone dapat menghasilkan tracking event.

## Tracking statuses

- PLANNED
- PREPARING
- DISPATCHED
- IN_TRANSIT
- ARRIVED
- DELIVERED
- RECEIVED
- ISSUE_REPORTED

---

# 28. FEATURE 20 — DISASTER MAP

## Tujuan

Memvisualisasikan incident di seluruh Indonesia.

Map menggunakan data lokasi hasil geocoding atau standardized location data dari report/incident, bukan meminta user memilih GPS secara manual.

## Map display

Marker/category dapat menunjukkan:

- bencana aktif,
- recovery,
- closed/historical jika ditampilkan,
- disaster type,
- status response,
- urgency/priority according to allowed public display.

## User flow

```text
Open Disaster Map
 ↓
Browse region
 ↓
Tap Incident
 ↓
View Incident Summary
 ↓
View donation / volunteer / aid / updates
```

---

# 29. FEATURE 21 — EMERGENCY ALERT

## Tujuan

Menyampaikan informasi mendesak kepada user yang relevan.

## Alert source

- verified incident,
- verified incident update,
- authorized operational change.

## Flow

```text
Incident/Update
 ↓
Alert Eligibility Check
 ↓
Officer creates/approves alert
 ↓
Target region/audience
 ↓
Notification sent
 ↓
User receives alert
 ↓
Alert marked as seen
```

## Lifecycle

- DRAFT
- APPROVED
- SENT
- UPDATED
- RESOLVED

Emergency alert bukan forum post dan bukan citizen-generated official alert.

---

# 30. FEATURE 22 — OFFICIAL INCIDENT UPDATE

## Purpose

Memberi update resmi selama incident berlangsung.

Actor:

- NusaCare Officer berizin,
- authorized Partner jika diperbolehkan.

Contoh:

> 16:30 — 300 paket bantuan telah didistribusikan.

## Flow

```text
Create Update
 ↓
Validate/approve according to permission
 ↓
Publish
 ↓
Notify relevant users
 ↓
Store in Incident Timeline
```

Official update berbeda dari forum discussion.

---

# 31. FEATURE 23 — NOTIFICATION CENTER

## Notification categories

### Report
- report received,
- under verification,
- more evidence requested,
- verified/rejected.

### Donation
- payment success/failure,
- campaign updates,
- relevant transparency updates.

### Volunteer
- application received,
- approved/rejected,
- assignment,
- schedule reminder,
- assignment change.

### Aid
- request received,
- verified,
- matched,
- delivered.

### Incident
- official update,
- campaign opened/closed,
- alert.

## Notification status

- UNREAD
- READ
- ARCHIVED

Notification harus memiliki deep link ke object yang relevan.

---

# 32. FEATURE 24 — FORUM

Forum memiliki dua ruang utama.

## A. General Forum

Topik:

- edukasi kebencanaan,
- preparedness,
- pengalaman,
- diskusi umum.

## B. Incident Discussion

Diskusi terkait satu incident.

Contoh:

> “Apakah jalan menuju desa sudah dapat dilalui?”

Forum bukan source of truth utama.

Informasi forum yang dianggap penting dapat diteruskan kepada Officer untuk diverifikasi dan, bila valid, dibuat sebagai official incident update.

---

# 33. FEATURE 25 — FORUM MODERATION

Officer dengan moderation permission dapat:

- hide post,
- remove post,
- review report,
- handle spam,
- handle abusive or harmful content,
- suspend posting where policy permits.

## Report flow

```text
User reports post
 ↓
Moderation queue
 ↓
Moderator review
 ↓
KEEP / HIDE / REMOVE / ESCALATE
```

Moderation action harus masuk audit log.

---

# 34. FEATURE 26 — SMART DISASTER ENGINE

Smart Disaster Engine adalah service layer yang digunakan oleh beberapa modul.

## Module A — Report Matching

Menghasilkan:

- potential duplicate,
- related report,
- related incident.

## Module B — Evidence Correlation

Mengelompokkan evidence untuk membantu verifier.

## Module C — Confidence Assistance

Memberikan signal tingkat keyakinan berdasarkan evidence tersedia.

Bukan keputusan final.

## Module D — Priority Assistance

Membantu memprioritaskan operational response berdasarkan assessment dan parameter yang ditentukan sistem.

## Module E — Volunteer Matching

Mencocokkan kebutuhan dengan volunteer.

## Module F — Recommendation

Merekomendasikan:

- campaign,
- volunteer opportunity,
- relevant incident,
- relevant update.

## Module G — Alert Assistance

Membantu menentukan kandidat alert berdasarkan incident state dan aturan.

---

# 35. FEATURE 27 — DISASTER ANALYTICS

Analytics berasal dari data operasional NusaCare.

## Incident Analytics

- jumlah incident,
- disaster type,
- geographic distribution,
- duration,
- active vs recovery vs closed.

## Verification Analytics

- volume report,
- verification turnaround,
- rejected report,
- request-more-information rate,
- duplicate/related pattern.

## Donation Analytics

- target,
- collected,
- usage,
- completion,
- campaign duration.

## Volunteer Analytics

- required,
- applications,
- acceptance,
- assignment,
- completion,
- no-show.

## Aid Analytics

- requests,
- verified requests,
- fulfilled,
- pending,
- delivery duration.

## Response Analytics

- report → verification time,
- verification → assessment time,
- assessment → campaign time,
- response completion.

---

# 36. FEATURE 28 — PARTNER MANAGEMENT

Super Admin dapat mendaftarkan Partner.

## Partner onboarding

```text
Partner applies/invited
 ↓
Review organization
 ↓
Verification
 ↓
Partner account created
 ↓
Assign permissions
 ↓
Assign regional scope
 ↓
Partner active
```

Partner dapat menerima assignment sesuai permission.

Partner access harus dapat dicabut tanpa menghapus historical records.

---

# 37. FEATURE 29 — FIELD OPERATIONS

Field Operations tidak dibuat sebagai role terpisah. Ini merupakan permission/function milik NusaCare Officer atau Partner yang ditugaskan.

## Field task flow

```text
Incident
 ↓
Create Field Task
 ↓
Assign Officer/Partner
 ↓
Task accepted
 ↓
Field visit/activity
 ↓
Upload evidence/update
 ↓
Submit
 ↓
Review
 ↓
Incident timeline updated
```

Field evidence dapat digunakan untuk:

- verification,
- assessment,
- aid tracking,
- official update.

---

# 38. FEATURE 30 — TRANSPARENCY / FINAL REPORT

Setelah incident masuk closure review, final report disiapkan.

Isi:

## Incident
- incident summary,
- location,
- timeline.

## Verification
- verification decision,
- verification metadata.

## Response
- response period,
- actions.

## Donation
- target,
- collected,
- used,
- remaining/disposition if applicable.

## Volunteer
- needed,
- accepted,
- completed.

## Aid
- request,
- fulfilled,
- delivered.

## Evidence
- selected photos,
- official updates,
- distribution evidence.

Final report bersifat versioned agar perubahan besar dapat dilacak.

---

# 39. FEATURE 31 — AUDIT LOG

Audit log wajib untuk aktivitas kritis.

## Contoh activity

- report status change,
- verification decision,
- incident creation,
- assessment update,
- campaign activation,
- fund usage,
- volunteer acceptance,
- aid status change,
- alert send,
- moderation action,
- permission change.

## Audit fields

- actor,
- role,
- action,
- object type,
- object id,
- old value where appropriate,
- new value where appropriate,
- timestamp,
- IP/device metadata according to privacy policy.

Audit log tidak boleh diubah oleh normal User.

---

# 40. INCIDENT MASTER FLOW — END TO END

```text
                    BENCANA TERJADI
                          ↓
                    USER REPORTS
                          ↓
               AUTOMATED SCREENING
                          ↓
                   REPORT MATCHING
                          ↓
        ┌─────────────────┼─────────────────┐
        ↓                 ↓                 ↓
  POTENTIAL DUP       RELATED          NO MATCH
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ↓
                    EVIDENCE POOL
                          ↓
                  VERIFICATION CASE
                          ↓
             ┌────────────┼─────────────┐
             ↓            ↓             ↓
          REJECT       MORE INFO      VERIFIED
             │            │             │
             │            ↓             ↓
             │      Additional      CREATE
             │       Evidence       INCIDENT
             │            │             │
             │            └──────┬──────┘
             │                   ↓
             │            NEEDS ASSESSMENT
             │                   ↓
             │            RESPONSE DECISION
             │                   ↓
             │       ┌───────────┼───────────┐
             │       ↓           ↓           ↓
             │   DONATION    VOLUNTEER    AID REQUEST
             │    CAMPAIGN    CAMPAIGN      CHANNEL
             │       ↓           ↓           ↓
             │     DONOR      MATCHING     REQUEST
             │       ↓           ↓           ↓
             │     FUNDS     ASSIGNMENT    FULFILLMENT
             │       └───────────┼───────────┘
             │                   ↓
             │             AID RESPONSE
             │                   ↓
             │             AID TRACKING
             │                   ↓
             │          OFFICIAL UPDATES
             │                   ↓
             │             EMERGENCY ALERT
             │                   ↓
             │               RECOVERY
             │                   ↓
             │            CLOSURE REVIEW
             │                   ↓
             │                CLOSED
             │                   ↓
             │          FINAL TRANSPARENCY
             │
             └──────────── CLOSED/REJECTED
```

---

# 41. REPORT LIFECYCLE

```text
SUBMITTED
 ↓
SCREENING
 ↓
UNDER_VERIFICATION
 ├── NEEDS_MORE_INFO → EVIDENCE_SUBMITTED → UNDER_VERIFICATION
 ├── VERIFIED → INCIDENT_CREATED
 └── REJECTED
```

---

# 42. INCIDENT LIFECYCLE

```text
VERIFIED
 ↓
ASSESSMENT
 ↓
RESPONSE_READY
 ↓
ACTIVE_RESPONSE
 ↓
RECOVERY
 ↓
CLOSURE_REVIEW
 ↓
CLOSED
```

Incident dapat memiliki internal sub-status, tetapi lifecycle utama dijaga sederhana.

---

# 43. DONATION LIFECYCLE

```text
DRAFT
 ↓
PENDING_APPROVAL
 ↓
ACTIVE
 ↓
CLOSING
 ↓
CLOSED
```

Donation transaction mempunyai lifecycle terpisah:

```text
PENDING
 ↓
PAID
 ↓
ALLOCATED
 ↓
USED
 ↓
REPORTED
```

---

# 44. VOLUNTEER LIFECYCLE

Campaign:

```text
DRAFT
 ↓
ACTIVE
 ↓
RECRUITMENT_CLOSED
 ↓
IN_OPERATION
 ↓
COMPLETED
 ↓
CLOSED
```

Application:

```text
SUBMITTED
 ↓
PENDING
 ↓
APPROVED / REJECTED / WAITLISTED
```

Assignment:

```text
ASSIGNED
 ↓
CHECKED_IN
 ↓
IN_PROGRESS
 ↓
COMPLETED
```

---

# 45. AID REQUEST LIFECYCLE

```text
SUBMITTED
 ↓
UNDER_REVIEW
 ↓
VERIFIED
 ↓
MATCHED
 ↓
ASSIGNED
 ↓
IN_DELIVERY
 ↓
DELIVERED
 ↓
RECEIVED
```

Alternative terminal state:

- REJECTED
- CANCELLED
- EXPIRED
- UNABLE_TO_FULFILL

---

# 46. GAP PREVENTION RULES

Bagian ini adalah aturan yang menjaga agar flow tidak memiliki gap.

## Rule 1
Tidak boleh membuka donation/volunteer campaign dari report yang belum verified.

## Rule 2
Report duplicate tidak membuat incident baru secara otomatis.

## Rule 3
Duplicate report tetap disimpan sebagai evidence.

## Rule 4
Related report tidak otomatis digabung menjadi satu incident tanpa review/logic yang sesuai.

## Rule 5
Forum post tidak otomatis menjadi official update.

## Rule 6
Aid Request tidak sama dengan disaster report.

## Rule 7
User tidak diwajibkan mengetahui jumlah korban ketika report.

## Rule 8
User tidak diwajibkan mengetahui kebutuhan bantuan ketika report.

## Rule 9
Emergency Alert berasal dari sumber resmi yang diizinkan.

## Rule 10
Donation transaction dan fund usage harus dipisahkan.

## Rule 11
Volunteer approval dan assignment adalah dua proses berbeda.

## Rule 12
Incident dapat selesai walaupun tidak semua user activity masih aktif, selama operational closure memenuhi syarat.

## Rule 13
Historical data tidak dihapus hanya karena incident closed.

## Rule 14
Permission harus dibatasi oleh scope.

## Rule 15
Aksi kritis wajib mempunyai audit trail.

## Rule 16
Smart engine memberikan recommendation, bukan final authority.

## Rule 17
Setiap proses pending harus mempunyai mekanisme timeout, escalation, atau closure.

## Rule 18
Setiap object utama memiliki status lifecycle yang jelas.

---

# 47. MIDDLEWARE ARCHITECTURE

Bagian ini adalah rekomendasi middleware untuk backend NusaCare, terutama jika menggunakan Laravel API.

Middleware ditempatkan berlapis. Tujuannya bukan hanya security, tetapi juga memastikan setiap request memenuhi aturan bisnis.

---

## 47.1 `auth`

Memastikan user sudah login untuk endpoint yang membutuhkan authentication.

Dipakai untuk:

- create report,
- donate,
- volunteer apply,
- aid request,
- forum create,
- operational endpoints.

Guest endpoints tidak memakai middleware auth.

---

## 47.2 `verified`

Memastikan account sudah melalui verification yang diwajibkan.

Contoh:

- donation,
- volunteer application,
- report,
- aid request.

---

## 47.3 `role`

Mengecek role utama.

Contoh:

```text
role:user
role:officer
role:partner
role:super-admin
```

Guest tidak dianggap authenticated role.

---

## 47.4 `permission`

Mengecek permission spesifik.

Contoh:

```text
permission:report.verify
permission:incident.manage
permission:donation_campaign.manage
permission:volunteer.manage
permission:aid.manage
```

Jangan hanya mengandalkan role.

---

## 47.5 `scope`

Memastikan actor hanya dapat mengakses resource sesuai wilayah atau object assignment.

Contoh:

```text
Officer scope = Jawa Barat
Incident = Jawa Timur
→ access denied unless elevated permission
```

---

## 47.6 `rate-limit`

Menghindari abuse, spam, brute force, dan flooding.

Terutama untuk:

- login,
- OTP,
- report,
- forum posting,
- donation creation,
- aid request,
- API endpoints.

Rate limit harus berbeda berdasarkan endpoint.

---

## 47.7 `csrf` / API security strategy

Untuk web session endpoints, CSRF protection digunakan.

Untuk mobile API, gunakan token-based authentication dengan strategi yang sesuai arsitektur API.

---

## 47.8 `sanitization / validation`

Semua input divalidasi server-side.

Termasuk:

- string,
- date,
- amount,
- file,
- enum,
- IDs,
- relationships.

Client-side validation tidak dianggap cukup.

---

## 47.9 `file-security`

File upload harus:

- valid mime type,
- size limit,
- safe filename/storage key,
- malware/security scanning where available,
- access control,
- private storage for sensitive evidence where appropriate.

---

## 47.10 `audit`

Middleware atau application service dapat mencatat event penting.

Contoh:

```text
POST /reports/{id}/verify
→ audit actor + old status + new status + timestamp
```

---

# 48. RECOMMENDED API MIDDLEWARE STACK

Contoh layer:

```text
Request
 ↓
HTTPS/TLS
 ↓
API Gateway / Web Server
 ↓
Rate Limit
 ↓
Authentication
 ↓
Account Verification
 ↓
Role Check
 ↓
Permission Check
 ↓
Scope Check
 ↓
Validation
 ↓
Controller
 ↓
Service Layer
 ↓
Business Rules
 ↓
Database / External Service
 ↓
Audit Event
 ↓
Response
```

Untuk proses kompleks, business logic jangan ditempatkan seluruhnya di controller.

---

# 49. RECOMMENDED SERVICE LAYER

Contoh service/module:

```text
AuthService
ReportService
ReportMatchingService
EvidenceService
VerificationService
IncidentService
AssessmentService
DonationCampaignService
DonationPaymentService
FundManagementService
VolunteerCampaignService
VolunteerMatchingService
VolunteerAssignmentService
AidRequestService
AidTrackingService
MapService
AlertService
NotificationService
ForumService
ModerationService
AnalyticsService
PartnerService
AuditService
SmartDisasterService
```

Ini membantu menjaga codebase tidak menjadi satu controller besar.

---

# 50. BUSINESS EVENTS

Event-driven behavior dapat digunakan untuk proses tertentu.

Contoh:

### `ReportSubmitted`
Trigger:
- screening,
- notification,
- audit.

### `ReportVerified`
Trigger:
- create incident,
- notify reporter,
- incident setup.

### `IncidentActivated`
Trigger:
- campaign activation workflow,
- map update,
- notification.

### `DonationPaid`
Trigger:
- update campaign progress,
- create finance record,
- donor notification.

### `VolunteerApproved`
Trigger:
- assignment workflow,
- notification.

### `AidDelivered`
Trigger:
- tracking update,
- recipient notification,
- incident progress.

### `IncidentClosed`
Trigger:
- final report generation,
- campaign closure validation,
- analytics finalization.

---

# 51. NOTIFICATION & ASYNC JOB RULES

Proses yang tidak harus blocking request dapat diproses asynchronous.

Contoh:

- send email/notification,
- media processing,
- geocoding,
- report matching,
- analytics aggregation,
- recommendation calculation,
- alert fan-out.

Alur:

```text
Request
 ↓
Create/Update primary data
 ↓
Dispatch Job
 ↓
Queue
 ↓
Worker
 ↓
External processing
 ↓
Store result
```

Jika job gagal, harus ada retry atau dead-letter strategy sesuai kebutuhan implementasi.

---

# 52. ERROR & EXCEPTION FLOW

Setiap fitur harus memiliki error state.

## General

- invalid input,
- unauthorized,
- forbidden,
- not found,
- conflict,
- server error,
- service unavailable.

## Report-specific

- file upload failure,
- duplicate submission,
- address parsing failure.

## Donation-specific

- payment failure,
- payment timeout,
- duplicate payment reference,
- campaign closed.

## Volunteer-specific

- opportunity full,
- application deadline passed,
- incompatible skill,
- assignment conflict.

## Aid-specific

- request duplicate,
- request expired,
- insufficient stock/capacity,
- delivery failed.

Semua error harus memberikan message yang aman dan tidak membocorkan informasi internal.

---

# 53. PENDING STATE & ESCALATION RULES

Tidak boleh ada proses menggantung tanpa mekanisme.

## Verification

`NEEDS_MORE_INFO`
→ reminder
→ escalation
→ expiry/closure.

## Donation

`PENDING_PAYMENT`
→ payment timeout.

## Volunteer

`PENDING_APPLICATION`
→ deadline.

## Aid

`VERIFIED/PENDING_MATCH`
→ escalation jika tidak tersedia responder.

## Incident

Jika assessment tidak diperbarui dalam periode tertentu, Officer/Regional scope menerima operational reminder.

---

# 54. SECURITY MODEL

Security minimum:

- password hashing,
- secure authentication token,
- role/permission authorization,
- scope authorization,
- rate limiting,
- secure file storage,
- encrypted transport,
- server-side validation,
- audit log,
- sensitive data minimization,
- least privilege,
- account suspension mechanism,
- payment provider security boundary.

NusaCare tidak menyimpan credential payment sensitif yang seharusnya ditangani oleh payment provider.

---

# 55. PRIVACY PRINCIPLES

Data yang digunakan harus mengikuti prinsip minimization.

Report tidak meminta data yang tidak diperlukan.

Contoh yang memang sengaja tidak diminta dari reporter:

- jumlah korban,
- kebutuhan awal,
- kondisi akses,
- GPS manual.

Data sensitif atau personal hanya ditampilkan kepada role yang memerlukan akses.

Public Incident page tidak perlu menampilkan data pribadi reporter secara berlebihan.

---

# 56. DATA OWNERSHIP LOGIC

## Report
Dimiliki oleh sistem NusaCare dan terhubung ke reporter.

## Incident
Official object yang dikelola oleh NusaCare.

## Donation Campaign
Child object dari Incident.

## Volunteer Campaign
Child object dari Incident.

## Aid Request
Child object dari Incident jika berkaitan dengan incident tertentu.

## Forum
Independent/community object tetapi dapat terhubung ke Incident.

## Official Update
Child object dari Incident.

---

# 57. PERMISSION MATRIX RINGKAS

| Aktivitas | Guest | User | Officer | Partner | Super Admin |
|---|---:|---:|---:|---:|---:|
| View public incident | ✅ | ✅ | ✅ | ✅ | ✅ |
| Report disaster | ❌ | ✅ | ✅ | ✅* | ✅ |
| Donate | ❌ | ✅ | ✅ | ✅ | ✅ |
| Apply volunteer | ❌ | ✅ | ✅ | ✅ | ✅ |
| Aid request | ❌ | ✅ | ✅ | ✅ | ✅ |
| Forum post | ❌ | ✅ | ✅ | ✅ | ✅ |
| Verify report | ❌ | ❌ | ✅ | ✅* | ✅ |
| Create incident | ❌ | ❌ | ✅ | ✅* | ✅ |
| Manage assessment | ❌ | ❌ | ✅ | ✅* | ✅ |
| Manage donation campaign | ❌ | ❌ | ✅ | ✅* | ✅ |
| Manage volunteer campaign | ❌ | ❌ | ✅ | ✅* | ✅ |
| Manage aid | ❌ | ❌ | ✅ | ✅* | ✅ |
| Create alert | ❌ | ❌ | ✅ | ❌/limited | ✅ |
| Moderate forum | ❌ | ❌ | ✅ | limited | ✅ |
| Manage platform | ❌ | ❌ | ❌ | ❌ | ✅ |

`*` tergantung permission dan scope yang diberikan.

---

# 58. BUSINESS RULES UNTUK DONATION

1. Hanya incident yang eligible yang dapat memiliki active donation campaign.
2. Campaign harus mempunyai target dan tujuan yang jelas.
3. Setiap donation transaction harus memiliki unique reference.
4. Payment status berasal dari sumber pembayaran yang authoritative.
5. Dana yang terkumpul harus dapat direkonsiliasi.
6. Penggunaan dana harus tercatat.
7. Campaign yang closed tidak menerima transaksi baru.
8. Jika target tercapai, campaign dapat masuk closing sesuai policy.
9. Perubahan finansial penting harus diaudit.
10. Final transparency report wajib tersedia setelah relevant incident/campaign closure.

---

# 59. BUSINESS RULES UNTUK VOLUNTEER

1. Volunteer opportunity harus terhubung ke incident.
2. Requirement skill dapat ditentukan.
3. Satu User tidak boleh menerima assignment yang bentrok waktu secara sistematis.
4. Approval berbeda dari assignment.
5. Assignment dapat diubah/dibatalkan oleh authorized Officer.
6. Attendance harus dicatat untuk operational accountability.
7. Volunteer history tersimpan.
8. Recruitment dapat ditutup tanpa menutup incident.

---

# 60. BUSINESS RULES UNTUK AID

1. Aid Request harus mempunyai jenis kebutuhan.
2. Jika memungkinkan, Aid Request terhubung ke Incident.
3. Request harus mempunyai status.
4. Request yang verified harus dapat dilacak sampai fulfillment atau closure.
5. Delivery event harus tercatat.
6. Recipient confirmation, jika tersedia, menjadi milestone penting.
7. Request yang tidak dapat dipenuhi harus memiliki reason.

---

# 61. BUSINESS RULES UNTUK FORUM

1. User harus login untuk membuat post/comment.
2. Public dapat membaca konten yang memang public.
3. Post dapat dilaporkan.
4. Moderator dapat menindak konten sesuai policy.
5. Forum content bukan automatic official evidence.
6. Informasi penting dapat dieskalasikan kepada Officer.

---

# 62. BUSINESS RULES UNTUK EMERGENCY ALERT

1. Alert tidak berasal dari user biasa sebagai official alert.
2. Alert harus mempunyai target audience/area.
3. Alert mempunyai status.
4. Alert dapat diperbarui atau diselesaikan.
5. Alert yang tidak relevan tidak boleh tetap aktif.
6. Pengiriman harus dapat diaudit.

---

# 63. BUSINESS RULES UNTUK DISASTER MAP

1. Public map hanya menampilkan data yang aman untuk dipublikasikan.
2. Incident tidak verified tidak ditampilkan sebagai official active incident.
3. Closed incident dapat dipakai sebagai historical layer.
4. Location standardization harus konsisten.
5. Private operational coordinates tidak boleh otomatis dipublikasikan.

---

# 64. BUSINESS RULES UNTUK SMART ENGINE

Smart engine harus:

- mencatat source data,
- menyimpan model/rules version bila diperlukan,
- dapat menjelaskan signal dasar kepada authorized operator,
- tidak melakukan irreversible critical decision sendiri.

Contoh:

```text
Smart Engine:
Potential Duplicate = 0.92

Officer:
Review evidence
→ final decision
```

Bukan:

```text
AI says duplicate
→ report deleted
```

---

# 65. FINAL UX MINDSET

NusaCare sebaiknya mempunyai 3 perspektif utama.

## Citizen

```text
Saya melihat bencana.
→ Report.

Saya ingin membantu.
→ Donate / Volunteer.

Saya membutuhkan bantuan.
→ Aid Request.

Saya ingin tahu kondisi.
→ Map / Alert / Update.
```

## Officer

```text
Ada laporan.
→ Verify.

Ada incident.
→ Assess.

Ada kebutuhan.
→ Activate response.

Ada bantuan.
→ Track.

Sudah selesai.
→ Close & report.
```

## Partner

```text
Ada incident di wilayah kami.
→ Accept assignment.

Bantu verifikasi.
→ Submit evidence.

Bantu volunteer.
→ Provide resources.

Bantu distribusi.
→ Update tracking.
```

---

# 66. FINAL NUSACARE CONCEPT

NusaCare adalah platform nasional yang menjadikan **Incident** sebagai pusat koordinasi respons bencana.

Alur final:

> **Masyarakat melaporkan → sistem melakukan screening dan matching → laporan diverifikasi → incident resmi dibuat → kondisi dan kebutuhan dinilai → donation/volunteer/aid response diaktifkan sesuai kebutuhan → bantuan dijalankan → progress dilacak → kondisi memasuki recovery → incident ditutup → transparansi dan analytics diselesaikan.**

## Lima role utama

1. **Guest**
2. **User**
3. **NusaCare Officer**
4. **Partner**
5. **Super Admin**

## Fitur utama

1. Register/Login
2. User Profile
3. Report Disaster
4. Automated Report Screening
5. Report Matching
6. Corroborating Evidence
7. Verification
8. Incident Management
9. Needs Assessment
10. Donation Campaign
11. Donation Transaction
12. Fund Management
13. Volunteer Campaign
14. Volunteer Matching
15. Volunteer Screening & Assignment
16. Aid Request
17. Aid Tracking
18. Disaster Map
19. Emergency Alert
20. Official Incident Update
21. Notification Center
22. Forum
23. Incident Discussion
24. Smart Disaster Engine
25. Disaster Analytics
26. Partner Management
27. Field Operations
28. Transparency/Final Report
29. Audit Log
30. Moderation
31. System Management

---

# 67. LOCKED ARCHITECTURAL PRINCIPLES

Dokumen ini menggunakan prinsip yang dianggap sebagai baseline desain NusaCare:

### 1. National scope
NusaCare dirancang untuk seluruh Indonesia, bukan hanya satu provinsi/kota.

### 2. Single user identity
Satu akun User dapat menjadi reporter, donor, volunteer, dan aid requester.

### 3. Incident-centered architecture
Semua tindakan respons utama terhubung ke Incident.

### 4. Verification before response
Donation dan volunteer tidak aktif hanya karena report masuk.

### 5. Assessment before activation
Kebutuhan response ditentukan setelah assessment.

### 6. Independent campaigns
Donation dan volunteer dapat aktif secara terpisah.

### 7. Duplicate reports are evidence
Duplicate tidak dihapus dari sistem hanya karena dianggap duplicate.

### 8. Human-in-the-loop
Critical decision tetap membutuhkan authority manusia yang sesuai.

### 9. Permission over role explosion
Role dibuat sederhana; detail akses dikontrol lewat permission dan scope.

### 10. Auditability
Aktivitas kritis harus dapat ditelusuri.

### 11. No orphaned process
Setiap status pending mempunyai timeout, escalation, atau closure.

### 12. Transparency
Financial activity, response progress, dan final result harus dapat ditelusuri sesuai level akses.

---

# 68. IMPLEMENTATION ORDER RECOMMENDATION

Agar pengembangan tidak terlalu berat sekaligus, implementasi dapat dibagi dalam fase.

## Phase 1 — Core

- Login/Register
- User Profile
- Report
- Screening
- Matching
- Verification
- Incident
- Assessment

## Phase 2 — Core Response

- Donation Campaign
- Donation Transaction
- Fund Management
- Volunteer Campaign
- Volunteer Application
- Volunteer Assignment
- Notification

## Phase 3 — Assistance

- Aid Request
- Aid Tracking
- Official Update
- Disaster Map
- Emergency Alert

## Phase 4 — Community & Intelligence

- Forum
- Moderation
- Smart Disaster Engine
- Disaster Analytics

## Phase 5 — National Scale & Governance

- Partner Management
- Regional Scope
- Advanced Audit
- Advanced analytics
- operational optimization

Urutan tersebut tidak mengubah business concept. Ini hanya strategi implementasi agar core business dapat stabil lebih dahulu.

---

# 69. ONE-LINE BUSINESS DEFINITION

> **NusaCare adalah super-app respons bencana nasional yang mengubah laporan masyarakat menjadi incident terverifikasi, kemudian mengoordinasikan kebutuhan, donasi, relawan, permintaan bantuan, penyaluran bantuan, informasi darurat, dan transparansi dalam satu ekosistem.**

---

# END OF MASTER BLUEPRINT

---

# 70. ADDENDUM — NOTIFICATION TARGETING, OFFICIAL SOURCES, & VOLUNTEER MONITORING FLOW

## 70.1 Notification Targeting Matrix (`Role -> Permission -> Scope`)
1. **Citizen Report**: dikirim ke `NusaCare Officer` aktif yang memiliki `report.verify` dan berada pada scope wilayah laporan (`national` atau cocok dengan provinsi/kabupaten). Officer di luar scope tidak menerima notifikasi laporan tersebut.
2. **BMKG Early Warning & BNPB/BPBD Information**: hasil sinkronisasi resmi (`BmkgService`, `officialDisasterSyncService`) dideduplikasi menggunakan `externalId`, disaring agar peringatan kedaluwarsa (`>24 jam` atau melewati `validUntil`) tidak disiarkan sebagai peringatan aktif, dipisahkan dari tabel/alur `Citizen Report`, serta **tidak otomatis dikonversi menjadi verified `Incident`**.
   - Jika endpoint `BNPB_API_URL` / `BPBD_API_URL` belum tersedia, status sinkronisasi dicatat jujur sebagai `UNAVAILABLE` dalam `external_source_logs`, dan petugas dapat mengimpor dataset JSON resmi tervalidasi (`ingestOfficialExternalDataset`).
3. **Volunteer Activity & Volunteer Application**:
   - Website berfungsi untuk **Informasi dan Pemantauan Relawan** (User/Guest read-only tanpa PII & tanpa formulir daftar web).
   - Backend pendaftaran (`POST /api/volunteers/applications`, `GET/PATCH /api/volunteers/applications/[id]`, tabel `volunteer_applications`) dipertahankan siap-pakai bagi integrasi aplikasi mobile mendatang dan memicu notifikasi ke Officer (`volunteer.manage`) serta pelamar saat status diproses (`PENDING -> APPROVED / REJECTED / WAITLISTED`).
   - Pembaruan progres kegiatan (`POST /api/volunteers/campaigns/[id]/updates`, tabel `volunteer_updates`) memicu notifikasi `Volunteer Activity` ke Officer & Partner terkait.
4. **System Notification & Email Failure Resilience**:
   - Pengiriman email memakai Brevo REST v3 (`BREVO_API_KEY`) atau SMTP (`nodemailer`) dan mencatat hasil `SENT | FAILED | SKIPPED` ke `notification_logs`.
   - Kegagalan email **tidak pernah menghapus** notifikasi in-app di website; sebaliknya kegagalan dicatat pada `notification_logs` dan dieskalasi ke `Super Admin` sebagai kategori `System Notification`.
   - Super Admin menerima notifikasi sistem prioritas tinggi / gangguan integrasi / kegagalan email, bukan seluruh notifikasi operasional rutin.

