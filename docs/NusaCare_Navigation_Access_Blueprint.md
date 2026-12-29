# NusaCare — Navigation & Access Blueprint

**Status:** LOCKED
**Scope:** Navigation, information architecture, role access, permissions, sidebar/bottom navigation, dan penempatan seluruh fitur yang telah disepakati.
**Project:** NusaCare — National Disaster Response Super App

---

## 1. Dokumen Ini untuk Apa

Dokumen ini menjadi acuan utama untuk rancangan **navigasi dan akses NusaCare** setelah business process NusaCare dikunci.

Dokumen ini hanya menggunakan konsep yang sudah disepakati dan tidak mengubah business process utama. Fokus dokumen:

- struktur navigasi setiap role;
- menu utama dan submenu;
- fungsi setiap menu;
- kemampuan setiap role;
- hubungan antara menu dan fitur;
- penempatan fitur smart yang bekerja di belakang layar;
- permission dan scope;
- batas akses antar-role;
- struktur halaman detail Incident;
- aturan agar navigasi tidak menimbulkan overlap atau gap.

---

# 2. Prinsip Dasar Navigasi NusaCare

## 2.1 Incident adalah pusat konteks operasional

Seluruh proses bencana berpusat pada **Incident** yang sudah diverifikasi.

Relationship utamanya:

```text
Report
  ↓
Verification
  ↓
Incident
  ↓
Assessment
  ↓
Donation / Volunteer / Aid
  ↓
Response
  ↓
Recovery
  ↓
Closed
```

Karena itu banyak fitur tidak perlu mempunyai menu global sendiri. Fitur tersebut lebih tepat ditampilkan di dalam detail Incident atau modul yang relevan.

## 2.2 Tidak semua fitur menjadi menu sidebar

Sidebar hanya berisi **modul kerja utama**.

Fitur internal seperti:

- duplicate detection;
- related report matching;
- corroborating evidence;
- smart volunteer matching;
- smart recommendation;
- audit trail pada object;

tidak dijadikan menu global terpisah.

## 2.3 User memakai mobile-first navigation

Citizen/User menggunakan **bottom navigation**, bukan sidebar penuh.

## 2.4 Operational role memakai web dashboard

NusaCare Officer, Partner, dan Super Admin menggunakan dashboard web dengan sidebar karena aktivitas mereka lebih banyak bersifat management dan operational.

## 2.5 Role tidak dibuat terlalu banyak

Role final yang digunakan:

1. Guest
2. User
3. NusaCare Officer
4. Partner
5. Super Admin

Role operasional khusus seperti Incident Verifier, Field Officer, Volunteer Coordinator, Donation/Finance Manager, dan Forum Moderator **tidak dibuat sebagai role akun terpisah**.

Fungsinya diberikan melalui **permission** kepada NusaCare Officer atau Partner.

---

# 3. Role Final NusaCare

## 3.1 Guest

Pengunjung yang belum login.

Fokus:

- melihat informasi publik;
- melihat incident publik;
- melihat Disaster Map;
- melihat campaign;
- membaca forum;
- diarahkan login/register ketika melakukan aktivitas yang membutuhkan akun.

## 3.2 User

Citizen/public user yang sudah mempunyai akun NusaCare.

Satu akun dapat melakukan berbagai aktivitas:

- Report Disaster;
- Donate;
- Volunteer;
- Aid Request;
- Forum;
- menerima Notification dan Emergency Alert.

Tidak dibuat akun terpisah untuk Reporter, Donor, Volunteer, atau Aid Requester.

## 3.3 NusaCare Officer

Role operasional internal NusaCare.

Dapat diberikan permission untuk:

- verification;
- incident management;
- assessment;
- donation management;
- volunteer management;
- aid management;
- field operations;
- emergency alert;
- incident update;
- forum moderation;
- analytics.

Permission menentukan apa yang dapat dilakukan Officer. Scope menentukan pada wilayah/objek apa permission tersebut berlaku.

## 3.4 Partner

Organisasi eksternal yang bekerja sama dengan NusaCare, misalnya organisasi sosial, komunitas relawan, NGO, kampus, atau organisasi mitra lainnya.

Partner hanya mendapatkan permission dan incident/task yang diberikan kepadanya.

## 3.5 Super Admin

Role dengan kontrol tertinggi terhadap platform.

Fokus utama:

- account management;
- officer management;
- partner management;
- permission management;
- scope management;
- master data;
- global analytics;
- audit;
- system settings;
- security;
- governance platform.

Super Admin bukan berarti harus melakukan seluruh pekerjaan operasional incident sehari-hari. Pekerjaan operasional dilakukan oleh Officer sesuai permission.

---

# 4. Permission dan Scope

## 4.1 Model akses

Model authorization utama:

```text
ROLE
  ↓
PERMISSION
  ↓
SCOPE
```

### Role
Menentukan kelompok akses.

### Permission
Menentukan tindakan yang boleh dilakukan.

### Scope
Menentukan ruang lingkup objek yang dapat diakses.

## 4.2 Contoh

```text
Role: NusaCare Officer
Permission: Verification
Scope: Jawa Barat
```

Artinya Officer dapat melakukan verification sesuai aturan permission, tetapi hanya pada scope Jawa Barat.

Contoh lain:

```text
Role: NusaCare Officer
Permission: Donation Management
Scope: Incident #NC-2026-00125
```

Officer dapat mengelola donation yang terkait incident tersebut.

## 4.3 Scope yang digunakan

Scope yang disiapkan secara konseptual:

- National;
- Province;
- Regency/City;
- Incident;
- Campaign;
- Assignment.

Scope harus selalu diperiksa oleh authorization middleware sebelum action sensitif dijalankan.

---

# 5. Navigasi Guest

Guest tidak membutuhkan sidebar.

## Public Navigation

```text
NusaCare Logo

Home
Disaster Map
Campaign
Forum

[Login]
[Register]
```

## 5.1 Home

Guest dapat melihat:

- informasi NusaCare;
- incident aktif yang bersifat publik;
- campaign donasi aktif;
- volunteer opportunity;
- informasi darurat publik;
- CTA Login/Register.

Guest tidak dapat melakukan action yang memerlukan identitas akun.

## 5.2 Disaster Map

Guest dapat:

- melihat incident publik;
- melihat status incident;
- filter jenis bencana;
- filter wilayah;
- membuka detail incident publik.

Guest tidak dapat mengelola incident.

## 5.3 Campaign

Guest dapat melihat:

- Donation Campaign;
- Volunteer Opportunity.

Ketika Guest menekan Donate atau Join Volunteer, sistem mengarahkan ke login/register jika fitur tersebut membutuhkan authenticated user.

## 5.4 Forum

Guest hanya mempunyai akses **read-only** pada konten forum yang memang dipublikasikan untuk publik.

Guest tidak dapat membuat post/comment.

---

# 6. Navigasi User — Mobile App

User menggunakan bottom navigation lima item.

```text
┌────────┬──────────┬──────────┬──────────────┬─────────┐
│  Home  │ Explore  │ Activity │ Notification │ Profile │
└────────┴──────────┴──────────┴──────────────┴─────────┘
```

---

# 7. User → Home

Home adalah pusat aktivitas User.

## 7.1 Emergency Alert

Jika ada alert yang relevan, bagian paling atas dapat menampilkan emergency information.

Contoh:

> Emergency Alert — Banjir terdeteksi di wilayah X.

User dapat membuka detail alert.

## 7.2 Quick Actions

Quick action utama:

```text
[ Laporkan Bencana ]
[ Donasi ]
[ Jadi Relawan ]
[ Minta Bantuan ]
```

Quick action mengarahkan ke feature flow masing-masing.

## 7.3 Active Disaster

Menampilkan incident yang sedang aktif atau relevan.

## 7.4 Recommended For You

Hasil rekomendasi Smart Disaster Engine dapat muncul di sini, misalnya:

- campaign yang relevan;
- volunteer opportunity yang sesuai;
- incident yang relevan;
- informasi bantuan yang relevan.

Recommendation tidak menjadi decision authority; hanya membantu discovery.

## 7.5 Latest Official Update

Menampilkan official Incident Update dari NusaCare.

Official update harus dibedakan dari forum discussion.

---

# 8. User → Explore

Explore menjadi pusat discovery informasi.

```text
Explore
│
├── Disaster Map
├── Active Incidents
├── Donation Campaigns
├── Volunteer Opportunities
└── Forum
```

## 8.1 Disaster Map

User dapat melihat incident publik dan membuka detailnya.

## 8.2 Active Incidents

Menampilkan incident yang masih relevan untuk publik.

## 8.3 Donation Campaigns

Menampilkan campaign donasi aktif.

## 8.4 Volunteer Opportunities

Menampilkan kesempatan volunteer yang dapat diikuti user.

## 8.5 Forum

Menampilkan community discussion sesuai policy publikasi.

---

# 9. User → Disaster Map

Disaster Map menampilkan incident dalam bentuk visual geografis.

User dapat:

- melihat incident;
- melihat jenis bencana;
- melihat status incident;
- filter wilayah;
- filter jenis bencana;
- membuka Incident Detail.

Lokasi yang ditampilkan pada map berasal dari data alamat yang diproses sistem. User tidak diwajibkan memilih titik GPS pada saat membuat report.

---

# 10. User → Incident Detail

Incident Detail adalah halaman pusat untuk publik.

Struktur tab yang dikunci:

```text
Overview
Donation
Volunteer
Aid
Updates
Discussion
```

## Overview

- incident title;
- disaster type;
- location/address;
- public incident description;
- current status;
- public evidence/media yang memang boleh ditampilkan;
- high-level response information.

## Donation

Jika donation campaign aktif:

- campaign information;
- target;
- progress;
- purpose;
- transparency information;
- Donate CTA.

Jika tidak aktif:

- status bahwa donation belum dibuka/tidak dibutuhkan sesuai public information.

## Volunteer

Jika volunteer campaign aktif:

- opportunity;
- required skills;
- number needed;
- schedule;
- task summary;
- Join/Apply CTA.

## Aid

Informasi bantuan yang dapat dipublikasikan:

- aid needs;
- public request status;
- response status.

Data pribadi penerima tidak ditampilkan sembarangan.

## Updates

Official updates dari NusaCare.

## Discussion

Incident forum/community discussion.

Forum tidak otomatis menjadi official incident information.

---

# 11. User → Donation

Donation Campaign diakses dari:

- Home;
- Explore;
- Incident Detail.

## Campaign Detail

Menampilkan:

- title;
- related Incident;
- description;
- target dana;
- progress;
- intended use;
- status;
- official updates;
- transparency information.

CTA:

```text
DONATE
```

## Donation Flow (Informasi & Transparansi)

```text
Open Campaign Directory (/app/donations or /campaigns)
  ↓
Filter & Inspect Campaign Card (Progress <= 100%, Donor Count)
  ↓
Lihat Detail Kampanye (/app/donations/:id or /campaigns/:id)
  ↓
Review Needs Breakdown, Campaign Updates, Fund Allocations & Usage Reports
```

---

# 12. User → Volunteer

Volunteer Opportunity diakses dari:

- Home;
- Explore;
- Incident Detail.

## Volunteer Detail

Menampilkan:

- incident;
- task;
- skill requirement;
- quantity needed;
- schedule;
- location;
- instructions;
- availability/status.

CTA:

```text
APPLY AS VOLUNTEER
```

Jika user berhasil mendaftar, status application masuk ke Activity.

---

# 13. User → Activity

Activity menampung semua aktivitas personal user.

```text
My Activity
│
├── My Reports
├── My Volunteer
├── My Aid Requests
└── My Forum
```

## 13.1 My Reports

User dapat melihat status:

- Submitted;
- Screening;
- Under Verification;
- Needs More Information;
- Verified;
- Rejected.

Jika report berstatus Needs More Information, user dapat membuka request dan mengirim evidence tambahan sesuai permintaan verifier.

## 13.2 Informasi & Transparansi Donasi (Terpisah dari My Activity)

Informasi kampanye donasi diakses melalui menu Explore → Donasi (`/app/donations`) atau `/campaigns` untuk meninjau daftar kampanye, persentase progres target, alokasi, dan laporan penggunaan dana. Fitur pembayaran donasi langsung dan riwayat transaksi pembayaran pribadi untuk User tidak tersedia.

## 13.3 My Volunteer

User dapat melihat:

- application;
- approval status;
- assignment;
- check-in/check-out jika applicable;
- completed history.

## 13.4 My Aid Requests

User dapat melihat:

- submitted;
- under review;
- verified;
- matched;
- assigned;
- in delivery;
- delivered;
- received;
- rejected/cancelled sesuai status.

## 13.5 My Forum

User dapat melihat post/comment yang dibuatnya.

---

# 14. User → Notification

Notification Center mengumpulkan seluruh notifikasi personal.

Kategori:

- Report;
- Verification;
- Donation;
- Volunteer;
- Assignment;
- Aid;
- Incident;
- Emergency.

Filter yang digunakan:

```text
All
Report
Donation
Volunteer
Aid
Incident
Emergency
```

Contoh:

> Laporan kamu sedang diverifikasi.

> Mohon upload bukti tambahan.

> Donasi berhasil.

> Kamu diterima sebagai volunteer.

> Kamu memiliki assignment baru.

> Permintaan bantuan telah ditugaskan.

> Ada official update pada Incident yang kamu ikuti.

---

# 15. User → Profile

```text
Profile
│
├── Personal Information
├── Volunteer Profile
├── My Activity
├── Settings
├── Privacy & Security
└── Logout
```

## Volunteer Profile

Dapat memuat:

- skills;
- experience;
- availability;
- volunteer history.

User tetap hanya mempunyai satu account.

---

# 16. User → Report Disaster

Report Disaster adalah action utama dan dapat diakses dari Home serta area relevan lainnya.

Form berisi:

### Reporter

- authenticated user identity;
- contact information yang tersedia dari account.

### Disaster

- disaster type;
- date/time of event;
- address/location description;
- event description;
- impact/consequence;
- photo;
- video jika tersedia.

Impact/consequence dapat berupa:

- rumah rusak;
- rumah hancur;
- jalan rusak;
- jembatan rusak;
- fasilitas umum rusak;
- listrik terganggu;
- komunikasi terganggu;
- kendaraan rusak;
- lahan pertanian rusak;
- lainnya.

Reporter **tidak diwajibkan** mengisi:

- estimasi jumlah korban;
- kebutuhan bantuan;
- kondisi akses lokasi;
- apakah ada korban yang membutuhkan segera.

Data-data tersebut ditentukan kemudian pada Assessment.

## Flow

```text
Home
  ↓
Laporkan Bencana
  ↓
Fill Form
  ↓
Preview
  ↓
Submit
  ↓
My Reports
  ↓
Automated Screening
```

---

# 17. NusaCare Officer — Sidebar Final

Officer menggunakan web dashboard.

```text
NUSACARE
────────────────────
Dashboard

REPORTING
  Reports
  Incidents
  Assessments

ASSISTANCE
  Donations
  Volunteers
  Aid Management

OPERATIONS
  Field Operations
  Disaster Map
  Emergency Alerts
  Incident Updates

COMMUNITY
  Forum Moderation

ANALYTICS
  Analytics

────────────────────
Notifications
Profile
Logout
```

Menu ditampilkan secara dinamis berdasarkan permission Officer.

---

# 18. Officer → Dashboard

Dashboard merupakan operational command center.

Komponen utama:

### Operational Cards

- Active Incidents;
- Pending Verification;
- Active Donation;
- Active Volunteer;
- Pending Aid Requests;
- Field Tasks sesuai scope.

### Operational Queue

Contoh:

- reports membutuhkan review;
- incident membutuhkan assessment;
- aid request membutuhkan action;
- field task belum selesai.

### Recent Activity

Contoh:

- report masuk;
- incident verified;
- campaign activated;
- volunteer accepted;
- aid delivered.

### Smart Insights

Hasil Smart Disaster Engine dapat muncul sebagai insight, misalnya:

- beberapa report berpotensi menjadi duplicate/related;
- beberapa report berpotensi mendukung incident;
- volunteer dengan kecocokan tinggi terhadap opportunity tertentu.

Smart insight bukan pengganti keputusan role berwenang.

---

# 19. Officer → Reports

Submenu:

```text
Reports
│
├── All Reports
├── Pending Review
├── Need More Information
├── Verified
└── Rejected
```

## Report Detail

Officer yang mempunyai permission dapat melihat:

- reporter;
- disaster type;
- date/time;
- address;
- description;
- impact;
- photo;
- video;
- screening result;
- potential duplicates;
- related reports;
- corroborating evidence;
- verification history;
- audit trail yang sesuai permission.

Action:

- Verify;
- Request More Information;
- Reject.

---

# 20. Officer → Report Matching, Duplicate, Related, Corroborating

Fitur-fitur ini **bukan sidebar menu**.

Mereka tampil di Report Detail dan Verification context.

## Potential Duplicate

Menunjukkan report yang diduga mewakili kejadian yang sama.

Tujuan:

- mencegah pembuatan incident ganda;
- tetap mempertahankan report sebagai evidence.

## Related Reports

Menunjukkan report yang tidak identik, tetapi berpotensi berhubungan dengan event/incident yang sama.

## Corroborating Evidence

Kumpulan evidence pendukung yang dapat memperkuat verifikasi, misalnya:

- citizen reports;
- photos;
- videos;
- partner confirmation;
- field evidence.

Duplicate report tidak dihapus hanya karena duplicate. Report tetap dapat menjadi bagian evidence pool.

---

# 21. Officer → Incidents

Submenu:

```text
Incidents
│
├── All Incidents
├── Active
├── Recovery
└── Closed
```

Incident Detail adalah pusat kerja operational.

Tab yang dikunci:

```text
Overview
Assessment
Donation
Volunteer
Aid
Map
Updates
Discussion
Evidence
Timeline
```

## Overview

- incident identity;
- disaster type;
- location;
- status;
- source/report relation;
- current response summary.

## Assessment

Mengarah ke assessment data dan kebutuhan.

## Donation

Mengelola campaign donation yang terhubung dengan incident.

## Volunteer

Mengelola volunteer campaign dan assignment.

## Aid

Mengelola aid request dan fulfillment.

## Map

Menampilkan konteks geografis incident.

## Updates

Official Incident Updates.

## Discussion

Incident community discussion.

## Evidence

Report/evidence context terkait incident.

## Timeline

Riwayat event penting pada incident.

---

# 22. Officer → Assessments

Submenu:

```text
Assessments
│
├── Pending Assessment
├── In Progress
├── Completed
└── Reassessment
```

Assessment dilakukan setelah incident verified.

Data assessment dapat mencakup:

- impact;
- affected area;
- rumah terdampak/rusak;
- korban/pengungsi bila tersedia secara terverifikasi;
- kerusakan;
- kebutuhan;
- priority;
- kebutuhan donation;
- kebutuhan volunteer;
- kebutuhan aid.

Assessment menjadi dasar keputusan response.

---

# 23. Officer → Donations

Sidebar:

```text
Donations
│
├── Campaigns
├── Transactions
├── Fund Management
└── Transparency
```

## Campaigns

Untuk membuat dan mengelola donation campaign.

Campaign harus terkait Incident.

Kemampuan sesuai permission:

- create;
- edit;
- activate;
- pause;
- close.

## Transactions

Menampilkan:

- pending;
- success;
- failed;
- payment information sesuai akses.

## Fund Management

Mengatur:

- allocation;
- usage;
- receipts/evidence;
- responsible action.

## Transparency

Menyediakan informasi penggunaan dana yang layak dipublikasikan.

---

# 24. Officer → Volunteers

Sidebar:

```text
Volunteers
│
├── Campaigns
├── Applications
├── Matching
├── Assignments
└── Volunteer History
```

## Campaigns

Membuat volunteer opportunity berdasarkan assessment.

Contoh:

- distribusi;
- driver;
- dapur umum;
- dokumentasi;
- skill lainnya sesuai kebutuhan.

## Applications

Status:

- pending;
- approved;
- rejected;
- waitlist.

## Matching

Menampilkan hasil Smart Volunteer Matching untuk membantu selection berdasarkan:

- skill;
- location;
- availability;
- incident requirement.

## Assignments

Mengelola:

- assignment;
- schedule;
- task;
- team;
- check-in;
- check-out;
- completion.

## Volunteer History

Melihat riwayat volunteer yang relevan sesuai permission.

---

# 25. Officer → Aid Management

Sidebar:

```text
Aid Management
│
├── Aid Requests
├── Verification
├── Matching
├── Distribution
└── Tracking
```

## Aid Requests

Menampilkan semua request sesuai scope.

## Verification

Memeriksa validitas request.

## Matching

Menghubungkan request dengan source bantuan/resource yang tersedia.

## Distribution

Mengatur fulfillment dan distribusi.

## Tracking

Melihat status:

- submitted;
- verified;
- matched;
- assigned;
- in delivery;
- delivered;
- received.

---

# 26. Officer → Field Operations

Sidebar:

```text
Field Operations
│
├── Tasks
├── Active Tasks
├── Completed
└── Field Reports
```

Digunakan untuk pekerjaan lapangan yang ditugaskan.

Field task dapat berupa:

- verification;
- assessment;
- monitoring;
- distribution;
- update collection.

Field officer tidak menjadi role terpisah; orang yang memiliki fungsi ini tetap NusaCare Officer dengan permission yang sesuai.

---

# 27. Officer → Disaster Map

Officer dapat melihat map dengan akses lebih luas sesuai scope.

Filter:

- disaster type;
- status;
- wilayah;
- operational condition.

Officer dapat membuka incident langsung dari map.

---

# 28. Officer → Emergency Alerts

Sidebar:

```text
Emergency Alerts
│
├── Active
├── Draft
├── Scheduled
├── Resolved
└── Alert History
```

Officer dengan permission yang sesuai dapat:

- create draft alert;
- menentukan target area;
- menentukan urgency;
- publish;
- update;
- resolve.

Alert harus mempunyai target dan konteks incident/update yang sesuai.

---

# 29. Officer → Incident Updates

Sidebar:

```text
Incident Updates
│
├── Draft
├── Published
└── History
```

Official Incident Update digunakan untuk menyampaikan informasi resmi NusaCare.

Contoh:

> 500 paket bantuan telah didistribusikan.

Official Update **bukan** forum post.

---

# 30. Officer → Forum Moderation

Sidebar:

```text
Forum Moderation
│
├── Reported Posts
├── Reported Comments
├── Hidden Content
└── Moderation History
```

Permission ini hanya untuk Officer yang diberi fungsi moderation.

Action dapat mencakup:

- review;
- hide;
- remove;
- resolve moderation report.

---

# 31. Officer → Analytics

Sidebar:

```text
Analytics
│
├── Incident Analytics
├── Verification Analytics
├── Donation Analytics
├── Volunteer Analytics
├── Aid Analytics
└── Response Analytics
```

Analytics adalah analitik operasional, bukan sekadar counter.

Contoh:

- distribution of incidents;
- verification performance;
- donation performance;
- volunteer fulfillment;
- aid fulfillment;
- response time.

Scope analytics mengikuti permission/scope officer.

---

# 32. Partner — Sidebar Final

Partner menggunakan dashboard web terbatas.

```text
NUSACARE
──────────────────
Dashboard

MY OPERATIONS
  Assigned Incidents
  Verification
  Assessment

ASSISTANCE
  Volunteers
  Aid & Distribution

FIELD
  Field Updates

MAP
  Disaster Map

──────────────────
Notifications
Profile
Logout
```

Menu hanya muncul jika Partner memiliki permission terkait.

---

# 33. Partner → Dashboard

Dashboard partner berisi pekerjaan yang benar-benar diberikan kepada partner.

Contoh:

- assigned incidents;
- pending verification tasks;
- assessment tasks;
- volunteer assignments;
- aid distribution tasks;
- pending field updates.

Tujuan dashboard:

> Menunjukkan pekerjaan partner yang harus dikerjakan saat ini.

---

# 34. Partner → Assigned Incidents

Partner hanya melihat incident yang relevan dengan assignment/scope partner.

Detail dapat mencakup:

- overview;
- assigned tasks;
- assessment;
- volunteer;
- aid;
- updates.

Partner tidak otomatis memperoleh akses seluruh incident nasional.

---

# 35. Partner → Verification

Partner yang mempunyai permission verification dapat:

- melihat assigned verification;
- memeriksa evidence;
- menambahkan supporting evidence;
- mengirim hasil verification sesuai workflow.

Partner tidak otomatis mempunyai authority lebih tinggi daripada governance/permission yang diberikan oleh NusaCare.

---

# 36. Partner → Assessment

Partner yang mempunyai permission dapat:

- mengisi assessment;
- mengupload evidence;
- mengisi kebutuhan;
- mengirim update kondisi lapangan.

Assessment yang berasal dari partner tetap mengikuti workflow NusaCare.

---

# 37. Partner → Volunteers

Partner yang mempunyai permission volunteer dapat:

- membantu menyediakan volunteer;
- melihat kebutuhan volunteer;
- membantu koordinasi;
- melihat assignment yang relevan.

---

# 38. Partner → Aid & Distribution

Partner dengan permission distribution dapat:

- menerima distribution task;
- melihat item/bantuan;
- melihat target recipient sesuai privacy policy;
- update delivery;
- upload proof;
- mark delivered.

---

# 39. Partner → Field Updates

Partner dapat mengirim field update.

Contoh:

> Jalan menuju Desa X sudah dapat dilewati kendaraan.

Field update masuk ke workflow NusaCare untuk diproses dan dipublikasikan sesuai permission dan verification process.

---

# 40. Partner → Disaster Map

Map partner berfokus pada incident yang terkait dengan scope atau assignment partner.

Partner tidak otomatis mendapatkan seluruh kontrol map internal NusaCare.

---

# 41. Super Admin — Sidebar Final

```text
NUSACARE ADMIN
────────────────────────
Dashboard

USER & ACCESS
  Users
  NusaCare Officers
  Partners
  Roles & Permissions
  Scope Management

OPERATIONS
  Incidents
  Campaigns

ANALYTICS
  Global Analytics

GOVERNANCE
  Master Data
  Audit Log

SYSTEM
  System Settings
  Security

────────────────────────
Notifications
Profile
Logout
```

---

# 42. Super Admin → Dashboard

Dashboard Super Admin berfokus pada kondisi platform secara nasional dan governance.

Dapat menampilkan:

- overall incident activity;
- account activity;
- platform health;
- pending governance actions;
- partner onboarding;
- officer/access status;
- global analytics summary;
- security/system alerts sesuai akses.

Super Admin Dashboard tidak harus menyalin Operational Dashboard Officer.

---

# 43. Super Admin → Users

Submenu:

```text
Users
├── All Users
├── Active
├── Suspended
└── User Details
```

Super Admin dapat sesuai policy:

- melihat user;
- melihat status account;
- suspend;
- activate;
- melakukan administrative review.

---

# 44. Super Admin → NusaCare Officers

Submenu:

```text
NusaCare Officers
├── All Officers
├── Active
├── Permissions
└── Scope
```

Super Admin dapat:

- membuat officer;
- update officer;
- menetapkan permission;
- menetapkan scope;
- suspend/activate.

---

# 45. Super Admin → Partners

Submenu:

```text
Partners
├── All Partners
├── Pending Verification
├── Active
├── Suspended
└── Partner Details
```

Partner onboarding:

```text
Application
  ↓
Review
  ↓
Verification
  ↓
Approved
  ↓
Assign Permission
  ↓
Assign Scope
  ↓
Active
```

---

# 46. Super Admin → Roles & Permissions

Super Admin mengelola model access control.

## Role

- Guest;
- User;
- NusaCare Officer;
- Partner;
- Super Admin.

## Permission

Contoh permission:

- Verification;
- Incident Management;
- Assessment;
- Donation Management;
- Volunteer Management;
- Aid Management;
- Field Operations;
- Emergency Alert;
- Incident Update;
- Forum Moderation;
- Analytics;
- lainnya sesuai modul yang sudah dikunci.

## Scope

- National;
- Province;
- Regency/City;
- Incident;
- Campaign;
- Assignment.

---

# 47. Super Admin → Scope Management

Digunakan untuk mengatur batas wilayah/objek akses.

Contoh:

```text
Officer A
Role: NusaCare Officer
Permission: Verification
Scope: West Java
```

atau:

```text
Partner X
Permission: Aid Distribution
Scope: Incident #NC-2026-00125
```

Scope harus diperiksa sebelum data/action diberikan.

---

# 48. Super Admin → Incidents

Super Admin dapat melakukan platform-wide oversight terhadap incident.

Fokus:

- melihat seluruh incident;
- memonitor status;
- memeriksa administrative issue;
- melihat timeline/audit sesuai policy.

Super Admin tidak harus menjalankan semua operational action secara manual jika Officer sudah memiliki permission.

---

# 49. Super Admin → Campaigns

Agar sidebar tetap ringkas, Donation Campaign dan Volunteer Campaign dikelompokkan di satu modul:

```text
Campaigns
├── Donation
└── Volunteer
```

Campaign selalu terkait dengan Incident.

Super Admin dapat melakukan platform oversight terhadap campaign sesuai authority.

---

# 50. Super Admin → Global Analytics

Global Analytics mempunyai cakupan nasional/platform-wide.

Berbeda dari Officer Analytics yang mengikuti scope operasionalnya.

Dapat mencakup:

- incident analytics;
- verification analytics;
- donation analytics;
- volunteer analytics;
- aid analytics;
- response analytics.

---

# 51. Super Admin → Master Data

```text
Master Data
│
├── Disaster Types
├── Impact Types
├── Aid Categories
├── Volunteer Skills
├── Region / Location
├── Campaign Categories
└── Other Configuration
```

Master data digunakan oleh form, filter, matching, analytics, dan operational workflow.

Perubahan master data harus tercatat pada audit log jika bersifat material.

---

# 52. Super Admin → Audit Log

Audit Log mencatat aktivitas penting pada sistem.

Contoh:

- siapa melakukan action;
- kapan;
- object apa;
- action apa;
- perubahan apa;
- actor/source yang relevan.

Contoh:

```text
Officer A
Verified Report #NC001
23 Sep 2026 10:21
```

atau:

```text
Finance Officer
Updated Fund Usage
Campaign #DON001
```

Audit Log bukan fitur workflow normal; ia adalah governance record.

---

# 53. Super Admin → System Settings

Submenu konseptual:

```text
System Settings
├── General
├── Notification
├── Security
├── File Upload
├── Verification Rules
├── Campaign Rules
└── Maintenance
```

Pengaturan di sini bersifat platform-level.

---

# 54. Super Admin → Security

Security module dapat meliputi:

- login security;
- password/security policy;
- session management;
- suspicious activity monitoring;
- rate limiting configuration;
- account lock controls;
- API/security configuration sesuai arsitektur.

---

# 55. Smart Disaster Engine — Penempatan di Navigasi

Smart Disaster Engine **tidak dijadikan menu sidebar utama**.

Engine bekerja di belakang modul-modul yang memang membutuhkan intelligence.

## 55.1 Di Reports

Output:

- potential duplicate;
- related report;
- evidence correlation;
- smart screening insight.

## 55.2 Di Incidents

Output:

- related incident context;
- smart operational insight;
- recommendation sesuai data dan policy.

## 55.3 Di Volunteers

Output:

- recommended volunteer matches.

## 55.4 Di Donations

Output:

- relevant campaign/recommendation sesuai data dan aturan sistem.

## 55.5 Di Dashboard

Output:

- smart insight;
- anomalies/attention items;
- operational recommendations.

## 55.6 Di Emergency Alerts

Engine dapat memberikan bantuan pemrosesan sesuai rule/system configuration, tetapi final authority tetap berada pada role yang berwenang.

---

# 56. Fitur yang Sengaja Tidak Menjadi Menu Global

Fitur berikut tetap ada tetapi ditempatkan di context yang benar.

| Fitur | Lokasi |
|---|---|
| Automated Report Screening | Reports → Report Detail / workflow |
| Duplicate Detection | Reports → Report Detail |
| Related Reports | Reports → Report Detail |
| Corroborating Evidence | Reports → Report Detail / Verification |
| Smart Disaster Engine | Background intelligence + Smart Insights |
| Volunteer Matching | Volunteers → Matching |
| Donation Transactions | Donations → Transactions |
| Fund Management | Donations → Fund Management |
| Official Incident Update | Incident / Incident Updates |
| Incident Discussion | Incident → Discussion |
| Audit Trail | Object Detail + Audit Log |
| Notification | Notification Center |
| Final Transparency Report | Incident → Final Report / transparency context |

---

# 57. Struktur Halaman Incident yang Dikunci

Karena Incident adalah pusat seluruh business process, halaman detail Incident harus menjadi salah satu halaman paling lengkap.

```text
INCIDENT #NC-2026-00125
Banjir Kabupaten X
Status: ACTIVE RESPONSE

[Overview]
[Assessment]
[Donation]
[Volunteer]
[Aid]
[Map]
[Updates]
[Discussion]
[Evidence]
[Timeline]
```

## Overview

Ringkasan incident.

## Assessment

Kondisi, dampak, kebutuhan, dan priority.

## Donation

Donation campaign yang terkait.

## Volunteer

Volunteer opportunity, application, matching, assignment sesuai akses.

## Aid

Aid request dan fulfillment.

## Map

Konteks lokasi/geospasial.

## Updates

Official updates.

## Discussion

Community/incident discussion.

## Evidence

Report dan evidence relation.

## Timeline

Riwayat proses incident.

---

# 58. Hubungan Navigasi dengan Business Process

Navigasi harus mengikuti urutan business process, bukan membuat fitur menjadi pulau-pulau terpisah.

```text
USER
 ↓
Report Disaster
 ↓
Reports
 ↓
Verification
 ↓
Incidents
 ↓
Assessment
 ↓
Donation / Volunteer / Aid
 ↓
Response & Field Operations
 ↓
Updates / Map / Alert / Tracking
 ↓
Recovery
 ↓
Closed / Transparency
 ↓
Analytics
```

Setiap modul harus dapat menelusuri kembali konteks Incident jika action tersebut berasal dari sebuah Incident.

---

# 59. Navigation Rule untuk Menghindari Gap

## Rule 1 — Setiap action harus punya parent context

Contoh:

Donation Campaign tidak boleh menjadi object yatim. Campaign harus memiliki `Incident` terkait.

Volunteer Opportunity juga harus memiliki `Incident` terkait.

Aid Request yang berkaitan dengan disaster response harus dapat ditelusuri ke konteks incident jika memang berasal dari incident tersebut.

## Rule 2 — Report bukan Incident

Report dapat:

- ditolak;
- membutuhkan informasi tambahan;
- diverifikasi;
- atau menjadi input untuk incident.

Tidak semua report otomatis menjadi incident.

## Rule 3 — Duplicate bukan deletion

Potential duplicate tidak langsung dihapus.

Report tetap dapat menjadi evidence dan dihubungkan ke Incident yang sama.

## Rule 4 — Related bukan duplicate

Related report belum tentu kejadian identik. Ia hanya mempunyai hubungan potensial.

## Rule 5 — Corroborating Evidence adalah evidence pendukung

Corroborating evidence bukan role baru atau menu global.

## Rule 6 — Smart Engine membantu, bukan mengambil alih governance

Smart Engine menghasilkan insight/recommendation. Final action mengikuti permission dan authority yang telah ditentukan.

## Rule 7 — Scope selalu membatasi akses

Role dan permission tanpa scope belum cukup untuk menentukan akses object operasional.

## Rule 8 — Official Update berbeda dari Forum

Official Incident Update adalah informasi resmi NusaCare.

Forum adalah community discussion.

Keduanya tidak boleh tercampur.

## Rule 9 — Notification bukan modul workflow utama

Notification menyampaikan event dari modul lain. Source of truth tetap berada pada modul asal.

## Rule 10 — Analytics membaca data operational

Analytics tidak menciptakan workflow baru. Ia membaca dan mengolah data operational yang sudah ada.

---

# 60. Matrix Akses Tingkat Modul

| Modul/Fitur | Guest | User | Officer | Partner | Super Admin |
|---|---:|---:|---:|---:|---:|
| Home/Public Info | ✓ | ✓ | ✓ | ✓ | ✓ |
| Disaster Map | Public | ✓ | ✓ | ✓* | ✓ |
| View Incident | Public* | ✓ | ✓ | ✓* | ✓ |
| Report Disaster | ✗ | ✓ | ✓ | ✓* | ✓ |
| Verify Report | ✗ | ✗ | ✓** | ✓** | ✓ |
| Assessment | ✗ | ✗ | ✓** | ✓* | ✓ |
| Donate | ✗ | ✓ | ✓ | ✓ | ✓ |
| Manage Donation | ✗ | ✗ | ✓** | ✓* | ✓ |
| Volunteer Application | ✗ | ✓ | ✓ | ✓ | ✓ |
| Manage Volunteer | ✗ | ✗ | ✓** | ✓* | ✓ |
| Aid Request | ✗ | ✓ | ✓ | ✓ | ✓ |
| Aid Management | ✗ | ✗ | ✓** | ✓* | ✓ |
| Emergency Alert Management | ✗ | ✗ | ✓** | ✗ | ✓ |
| Incident Update | ✗ | Read | ✓** | ✓* | ✓ |
| Forum Read | ✓* | ✓ | ✓ | ✓ | ✓ |
| Forum Post | ✗ | ✓ | ✓ | ✓ | ✓ |
| Forum Moderation | ✗ | ✗ | ✓** | ✗ | ✓ |
| Analytics | Limited/public | Personal | Operational | Limited | Global |
| Audit Log | ✗ | ✗ | Limited by policy | ✗ | ✓ |
| Roles & Permissions | ✗ | ✗ | ✗ | ✗ | ✓ |
| System Settings | ✗ | ✗ | ✗ | ✗ | ✓ |

`*` bergantung permission, scope, dan object visibility.

`**` hanya jika Officer memiliki permission yang sesuai.

---

# 61. Bottom Navigation User — Final

```text
HOME
EXPLORE
ACTIVITY
NOTIFICATIONS
PROFILE
```

Tidak menambahkan tab khusus Donation atau Volunteer karena kedua fitur tersebut sudah dapat ditemukan dengan cepat melalui Home dan Explore serta terhubung ke Incident.

---

# 62. Sidebar Officer — Final

```text
Dashboard

Reports
Incidents
Assessments

Donations
Volunteers
Aid Management

Field Operations
Disaster Map
Emergency Alerts
Incident Updates

Forum Moderation
Analytics

Notifications
Profile
```

---

# 63. Sidebar Partner — Final

```text
Dashboard

Assigned Incidents
Verification
Assessment

Volunteers
Aid & Distribution

Field Updates
Disaster Map

Notifications
Profile
```

Menu dapat disembunyikan/dinonaktifkan jika partner tidak memiliki permission tersebut.

---

# 64. Sidebar Super Admin — Final

```text
Dashboard

Users
NusaCare Officers
Partners
Roles & Permissions
Scope Management

Incidents
Campaigns

Global Analytics

Master Data
Audit Log

System Settings
Security

Notifications
Profile
```

---

# 65. Navigation UX Rules

## 65.1 Consistency

Nama menu harus konsisten di seluruh aplikasi.

Contoh gunakan `Incidents`, bukan bergantian antara `Disasters`, `Cases`, dan `Events` untuk object yang sama.

## 65.2 Context Awareness

Ketika user membuka Incident Detail, semua action utama harus bekerja dalam konteks Incident tersebut.

## 65.3 Permission-based Visibility

Menu operational dapat disembunyikan ketika user tidak memiliki permission yang relevan.

## 65.4 Scope-aware Data

Menu dapat tetap terlihat, tetapi hasil datanya harus mengikuti scope jika desain membutuhkan menu yang konsisten. Tidak boleh menampilkan data di luar authorization.

## 65.5 No Orphan Feature

Setiap fitur baru yang dimunculkan pada UI harus memiliki:

- source object;
- parent context;
- actor;
- permission;
- lifecycle;
- output/status.

## 65.6 Mobile Simplicity

User tidak dibebani sidebar dengan semua fitur operational. Fitur ditemukan melalui Home, Explore, Activity, Notification, dan Profile.

## 65.7 Operational Density

Officer/Partner/Super Admin memakai sidebar karena pekerjaan mereka membutuhkan filtering, queue, table, detail, dan management workflow.

---

# 66. Final Information Architecture

```text
NUSACARE
│
├── PUBLIC
│   ├── Home
│   ├── Disaster Map
│   ├── Campaign
│   └── Forum
│
├── USER APP
│   ├── Home
│   │   ├── Emergency Alert
│   │   ├── Quick Actions
│   │   ├── Active Disaster
│   │   ├── Recommended
│   │   └── Latest Updates
│   ├── Explore
│   │   ├── Disaster Map
│   │   ├── Incidents
│   │   ├── Donations
│   │   ├── Volunteers
│   │   └── Forum
│   ├── Activity
│   │   ├── Reports
│   │   ├── Donations
│   │   ├── Volunteer
│   │   ├── Aid Requests
│   │   └── Forum
│   ├── Notifications
│   └── Profile
│
├── OFFICER
│   ├── Dashboard
│   ├── Reports
│   ├── Incidents
│   ├── Assessments
│   ├── Donations
│   ├── Volunteers
│   ├── Aid Management
│   ├── Field Operations
│   ├── Disaster Map
│   ├── Emergency Alerts
│   ├── Incident Updates
│   ├── Forum Moderation
│   └── Analytics
│
├── PARTNER
│   ├── Dashboard
│   ├── Assigned Incidents
│   ├── Verification
│   ├── Assessment
│   ├── Volunteers
│   ├── Aid & Distribution
│   ├── Field Updates
│   └── Disaster Map
│
└── SUPER ADMIN
    ├── Dashboard
    ├── Users
    ├── NusaCare Officers
    ├── Partners
    ├── Roles & Permissions
    ├── Scope Management
    ├── Incidents
    ├── Campaigns
    ├── Global Analytics
    ├── Master Data
    ├── Audit Log
    ├── System Settings
    └── Security
```

---

# 67. Final Locked Decisions

Keputusan berikut dianggap **LOCKED** untuk tahap navigasi:

1. NusaCare mempunyai lima role utama: Guest, User, NusaCare Officer, Partner, Super Admin.
2. Reporter, Donor, Volunteer, dan Aid Requester bukan role akun terpisah.
3. Operational sub-roles seperti Verifier, Field Officer, Volunteer Coordinator, Finance, dan Moderator direpresentasikan melalui permission pada Officer/Partner.
4. Access control menggunakan Role → Permission → Scope.
5. User memakai bottom navigation lima tab: Home, Explore, Activity, Notifications, Profile.
6. Officer memakai operational sidebar.
7. Partner memakai restricted operational sidebar.
8. Super Admin memakai governance/system sidebar.
9. Incident menjadi pusat context untuk response workflow.
10. Duplicate, Related, dan Corroborating Evidence tidak menjadi menu global.
11. Smart Disaster Engine tidak menjadi menu global; engine bekerja di belakang modul relevan dan menghasilkan Smart Insights/Recommendations.
12. Donation dan Volunteer tidak menjadi bottom-nav wajib User.
13. Donation dan Volunteer diakses melalui Home, Explore, dan Incident Detail.
14. Incident Detail menjadi halaman pusat dengan Overview, Assessment, Donation, Volunteer, Aid, Map, Updates, Discussion, Evidence, Timeline.
15. Official Incident Update dibedakan dari Forum Discussion.
16. Notification menjadi delivery layer untuk event, bukan pengganti source module.
17. Analytics adalah layer pembacaan/analisis data operational, bukan workflow baru.
18. Menu harus mengikuti permission dan scope.
19. Tidak boleh ada fitur yang tidak mempunyai parent context, actor, permission, lifecycle, dan output yang jelas.
20. Struktur navigasi tidak boleh menambahkan role atau fitur baru di luar konsep NusaCare yang sudah dikunci tanpa keputusan baru.

---

# 68. Status Dokumen

**LOCKED — Navigation & Access Architecture**

Dokumen ini menjadi dasar untuk tahap berikutnya:

```text
Navigation & Access
        ↓
Sitemap / Information Architecture
        ↓
Use Case Diagram
        ↓
Activity Diagram
        ↓
ERD / Database
        ↓
API & Middleware Authorization
        ↓
UI/UX Wireframe
        ↓
Implementation
```

Setiap tahap berikutnya harus mempertahankan keputusan yang dikunci dalam dokumen ini kecuali ada perubahan requirement yang disepakati secara eksplisit.

---

# 69. Addendum — Pembaruan Navigasi & Akses Relawan serta Notifikasi

1. **Public Navigation (`PUBLIC_NAV_ITEMS`)**:
   - Ditambahkan menu `Relawan` → `/volunteers` (dan detail `/volunteers/[id]`) untuk Informasi & Pemantauan Kegiatan Relawan tanpa form pendaftaran web dan tanpa PII relawan.
2. **User Navigation (`USER_NAV_GROUPS`)**:
   - Menu User mempertahankan akses `Volunteer` sebagai halaman informasi kegiatan (`/app/volunteer` & `/app/volunteer/[id]`) serta `Notifications` (`/app/notifications`).
3. **Officer Sidebar (`OFFICER_NAV_GROUPS`)**:
   - Ditambahkan `Notifications` → `/officer/notifications` (dan kontrol integrasi sumber resmi BMKG/BNPB/BPBD pada `/officer/alerts`).
4. **Partner Sidebar (`PARTNER_NAV_GROUPS`)**:
   - Ditambahkan `Notifications` → `/partner/notifications` dan akses update perkembangan pada `/partner/volunteers/[id]` sesuai permission `partner.volunteer` & scope assignment.
5. **Super Admin Sidebar (`ADMIN_NAV_GROUPS`)**:
   - Ditambahkan `Relawan` → `/admin/volunteers` (monitoring read-only) dan `Notifications & Logs` → `/admin/notifications` (System Notification, email delivery logs, external source sync logs).

