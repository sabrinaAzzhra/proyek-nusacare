# NUSACARE — COMPLETE UI, FRONTEND, BACKEND & END-TO-END SYSTEM SPECIFICATION

> **Status:** Master implementation specification  
> **Purpose:** Menjadi dokumen kerja lengkap untuk membangun NusaCare dari sisi UI/UX, frontend, backend, database, API, authorization, business process, lifecycle, notification, audit, dan integrasi antarfitur.  
> **Basis:** `NusaCare_Frontend_PRD.md`, `NusaCare_Navigation_Access_Blueprint.md`, `NusaCare_Master_Concept_Business_Process.md`, `NusaCare_Design_System.md` bila tersedia, serta `docs/todo.md` sebagai kontrol checklist.
>
> **Catatan penting:** Dokumen ini tidak mengubah keputusan yang sudah dikunci pada dokumen sumber. Jika implementasi menemukan konflik dengan source-of-truth, source-of-truth harus menjadi acuan. Backend tetap menjadi authority untuk authorization, verification, payment settlement, final matching, status transition, audit integrity, dan keamanan data.

---

# 1. VISI PRODUK

NusaCare adalah platform nasional untuk koordinasi pelaporan bencana, verifikasi, incident management, assessment kebutuhan, donasi, relawan, permintaan bantuan, distribusi bantuan, field operations, emergency alert, official update, community discussion, analytics, transparency, dan governance.

Arsitektur bisnis utama:

```text
REPORT
  ↓
SCREENING
  ↓
MATCHING / EVIDENCE
  ↓
VERIFICATION
  ↓
INCIDENT
  ↓
ASSESSMENT
  ↓
RESPONSE DECISION
  ├── DONATION
  ├── VOLUNTEER
  ├── AID
  ├── FIELD OPERATIONS
  ├── OFFICIAL UPDATE
  └── EMERGENCY ALERT
  ↓
TRACKING
  ↓
RECOVERY
  ↓
CLOSURE REVIEW
  ↓
CLOSED
  ↓
TRANSPARENCY / FINAL REPORT
```

Prinsip paling penting:

- **Report ≠ Incident**
- **Reporter ≠ Victim**
- **Duplicate ≠ Deleted**
- **Related ≠ Duplicate**
- **Forum ≠ Official Incident Update**
- **Smart Engine membantu, bukan mengambil keputusan resmi**
- **Donation dan Volunteer independen**
- **Notification adalah delivery layer, bukan source of truth**
- **Backend adalah authority**
- **Semua aktivitas kritis mempunyai audit trail**

---

# 2. BATAS DOKUMEN

## 2.1 Yang dijelaskan

Dokumen ini menjelaskan:

1. UI/UX.
2. Information architecture.
3. Responsive behavior.
4. Frontend route.
5. Frontend state.
6. Component behavior.
7. Backend architecture.
8. Database domain model.
9. API contract.
10. Authentication.
11. Authorization.
12. Permission.
13. Scope.
14. Business rules.
15. Lifecycle.
16. Notification.
17. File/media handling.
18. Smart Disaster Engine.
19. Payment/donation flow.
20. Volunteer flow.
21. Aid flow.
22. Incident flow.
23. Forum.
24. Analytics.
25. Audit log.
26. Transparency.
27. Error handling.
28. Security.
29. Performance.
30. Testing.
31. Deployment readiness.

## 2.2 Yang tidak boleh dilakukan frontend

Frontend tidak boleh menjadi authority untuk:

- final verification;
- authorization;
- payment settlement;
- fraud decision;
- final incident approval;
- final matching;
- audit integrity;
- permission enforcement;
- file security;
- financial balance;
- official emergency publication.

Frontend hanya menampilkan state yang diberikan backend dan memberikan UX sesuai permission.

---

# 3. PLATFORM ROLES

NusaCare menggunakan tepat **5 role utama**.

## 3.1 Guest

Guest belum login.

Dapat:

- melihat landing page;
- melihat incident publik;
- melihat Disaster Map publik;
- melihat campaign publik;
- melihat volunteer opportunity publik;
- membaca official update;
- membaca forum publik.

Tidak dapat:

- membuat report;
- melakukan donation;
- apply volunteer;
- membuat aid request;
- membuat forum post;
- melakukan action yang membutuhkan identitas.

---

## 3.2 User

User adalah masyarakat yang telah mempunyai akun.

Satu akun dapat sekaligus:

- melaporkan bencana;
- berdonasi;
- menjadi volunteer;
- mengajukan bantuan;
- ikut forum;
- menerima notification;
- menerima emergency alert;
- melihat incident;
- melihat Disaster Map;
- melihat history aktivitas.

Tidak dibuat role terpisah untuk:

- Reporter;
- Donor;
- Volunteer;
- Aid Requester.

---

## 3.3 NusaCare Officer

Officer adalah role operasional internal.

Dengan permission yang sesuai dapat menangani:

- report screening/review;
- verification;
- incident;
- assessment;
- donation;
- volunteer;
- aid;
- field operations;
- emergency alert;
- official incident update;
- forum moderation;
- analytics.

Officer tidak otomatis memiliki semua permission.

---

## 3.4 Partner

Partner adalah organisasi eksternal yang bekerja sama dengan NusaCare.

Contoh:

- NGO;
- komunitas;
- organisasi sosial;
- kampus;
- perusahaan;
- organisasi lokal.

Partner hanya mendapatkan akses yang diberikan melalui permission dan scope/assignment.

Partner **tidak otomatis menjadi Officer**.

---

## 3.5 Super Admin

Super Admin berfokus pada governance platform:

- users;
- officers;
- partners;
- permissions;
- scopes;
- master data;
- global analytics;
- audit;
- system settings;
- security.

Super Admin bukan berarti menjalankan seluruh operasi incident sehari-hari.

---

# 4. AUTHORIZATION MODEL

Model akses:

```text
ROLE
  ↓
PERMISSION
  ↓
SCOPE
  ↓
RESOURCE / ACTION
```

## 4.1 Role

Menentukan kategori actor.

## 4.2 Permission

Menentukan action yang dapat dilakukan.

Permission harus menggunakan **exact canonical permission keys** dari Navigation & Access Blueprint dan source-of-truth terbaru. Jangan menambah key hanya karena frontend membutuhkan tombol baru.

## 4.3 Scope

Scope yang digunakan:

- National;
- Province;
- Regency/City;
- Incident;
- Campaign;
- Assignment.

Jangan membuat business scope baru seperti `all` atau `district` hanya untuk mempermudah implementation.

## 4.4 Backend authorization

Setiap endpoint sensitif harus melakukan:

```text
authenticate
→ identify role
→ check permission
→ check scope
→ check resource ownership/assignment
→ check business state
→ execute
→ audit
```

Frontend guard hanya UX layer.

---

# 5. INFORMATION ARCHITECTURE

## 5.1 Guest

Public navigation:

```text
Home
Disaster Map
Campaign
Forum

Login
Register
```

---

# 6. USER / CUSTOMER NAVIGATION

## 6.1 Desktop / PC

User pada desktop menggunakan dashboard layout dengan sidebar.

Suggested presentation:

```text
┌───────────────────────────────────────────────────────────────┐
│ NusaCare logo                         Search   Notification   │
├───────────────┬───────────────────────────────────────────────┤
│ Dashboard     │                                               │
│ Explore       │                 PAGE CONTENT                  │
│   Map         │                                               │
│   Incidents   │                                               │
│   Donations   │                                               │
│   Volunteer   │                                               │
│   Forum       │                                               │
│ My Activity   │                                               │
│ Notifications │                                               │
│ Profile       │                                               │
│ Settings      │                                               │
│ Logout        │                                               │
└───────────────┴───────────────────────────────────────────────┘
```

### Dashboard

Menjadi home/dashboard User pada PC.

Isi:

- emergency alert;
- quick actions;
- active disaster;
- recommended content;
- latest official updates;
- personal activity summary.

### Explore

Discovery area:

- Disaster Map;
- Incidents;
- Donation Campaigns;
- Volunteer Opportunities;
- Forum.

### My Activity

Aktivitas personal:

- My Reports;
- My Donations;
- My Volunteer;
- My Aid Requests;
- My Forum.

### Notifications

Pusat notification.

### Profile

Account dan personal profile.

### Settings

Pengaturan user.

### Logout

Keluar dari session.

> Struktur desktop di atas adalah presentasi responsive dari IA User. Jangan membuat fitur baru hanya karena desktop menggunakan sidebar.

---

# 7. USER MOBILE

Mobile menggunakan bottom navigation:

```text
┌────────┬──────────┬──────────┬──────────────┬─────────┐
│  Home  │ Explore  │ Activity │ Notifications │ Profile │
└────────┴──────────┴──────────┴──────────────┴─────────┘
```

## 7.1 Home

Home menampilkan:

1. Emergency Alert.
2. Quick Actions.
3. Active Disaster.
4. Recommended For You.
5. Latest Official Updates.

## 7.2 Quick Actions

Quick Actions:

```text
Laporkan Bencana
Donasi
Jadi Relawan
Minta Bantuan
```

Quick Action **bukan** bottom navigation.

## 7.3 Explore

Discovery:

- Disaster Map;
- Active Incidents;
- Donation Campaigns;
- Volunteer Opportunities;
- Forum.

## 7.4 Activity

Personal:

- My Reports;
- My Donations;
- My Volunteer;
- My Aid Requests;
- My Forum.

## 7.5 Notifications

Delivery layer:

- report notification;
- donation notification;
- volunteer notification;
- aid notification;
- incident notification;
- emergency notification.

## 7.6 Profile

Profile, volunteer profile, account settings, security, logout.

---

# 8. OFFICER SIDEBAR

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
Logout
```

Sidebar harus permission-aware.

Officer hanya melihat menu yang relevan dengan permission.

**Jangan gunakan guard `officer, admin` yang membuat Super Admin masuk otomatis ke Officer sidebar.**

---

# 9. PARTNER SIDEBAR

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
Logout
```

Partner hanya melihat assignment/scope yang diberikan.

---

# 10. SUPER ADMIN SIDEBAR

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
Logout
```

Super Admin menggunakan navigation sendiri.

---

# 11. FITUR YANG TIDAK MENJADI MENU GLOBAL

Fitur berikut adalah contextual features:

- Smart Disaster Engine;
- Potential Duplicate;
- Related Reports;
- Corroborating Evidence;
- Smart Volunteer Matching;
- Smart Recommendations;
- Smart Alert Assistance.

Fitur tersebut muncul di konteks object yang sedang dikerjakan.

Contoh:

```text
Reports/:id
  ├── Screening
  ├── Potential Duplicate
  ├── Related Reports
  └── Evidence
```

Bukan:

```text
Sidebar
└── Smart Engine
```

---

# 12. DESIGN SYSTEM

## 12.1 Typography

Font utama:

**Plus Jakarta Sans**

Hierarchy:

- Display;
- H1;
- H2;
- H3;
- Body;
- Small;
- Caption;
- Label.

## 12.2 Canonical colors

Pink:

```text
#E83E8C
```

Blue:

```text
#3B82F6
```

Purple:

```text
#A855F7
```

Gradient:

```css
linear-gradient(
  135deg,
  #E83E8C 0%,
  #A855F7 50%,
  #3B82F6 100%
)
```

Background:

```text
#F8FAFC
```

Surface:

```text
#FFFFFF
```

Border:

```text
#E2E8F0
```

Status:

```text
Success  #16A34A
Critical #DC2626
Pending  #7C3AED
Info     #06B6D4
Warning  #F59E0B
Additional #14B8A6
```

Jangan menggunakan `#E5EEF5` sebagai canonical NusaCare color.

## 12.3 Radius

```text
8
12
16
20
24
28
999 / pill
```

Default card radius:

```text
20px
```

## 12.4 Spacing

8px rhythm:

```text
4
8
12
16
20
24
32
40
48
64
80
```

## 12.5 Motion

Normal interaction:

```text
150–220ms
```

Larger transitions:

```text
280–450ms
```

Easing:

```text
cubic-bezier(0.22, 1, 0.36, 1)
```

Map marker pulse:

```text
1.8–2.4s
ease-in-out
infinite
```

Reduced motion wajib didukung.

---

# 13. GLOBAL UI STATE

Setiap screen yang mengambil data harus memiliki:

```text
LOADING
EMPTY
ERROR
SUCCESS
PERMISSION DENIED
PENDING
CLOSED
```

## Loading

Gunakan skeleton.

Jangan menampilkan halaman putih kosong.

## Button loading

Primary action berubah menjadi:

```text
[spinner] Processing...
```

Button disabled untuk mencegah double submit.

## Empty

Harus menjelaskan:

- apa yang kosong;
- kenapa kosong bila diketahui;
- apa yang dapat dilakukan user.

## Error

Harus menjelaskan:

- apa yang gagal;
- apakah data tersimpan;
- apakah user dapat retry.

Jangan menampilkan stack trace.

## Success

Gunakan:

- toast;
- inline feedback;
- state update;
- redirect;
- notification;

sesuai flow.

---

# 14. AUTHENTICATION UI + BACKEND

## 14.1 Landing

UI:

- NusaCare logo;
- value proposition;
- emergency information;
- public incident;
- public campaign;
- CTA Login/Register.

## 14.2 Register

Field minimum:

- name;
- email;
- phone;
- password;
- password confirmation.

Backend:

```text
POST /api/auth/register
```

Backend melakukan:

1. validation;
2. duplicate identity check;
3. password hashing;
4. create user;
5. create profile;
6. verification challenge;
7. audit;
8. response.

## 14.3 Login

```text
POST /api/auth/login
```

Backend:

- validate credential;
- check account status;
- rate limit;
- issue session/token;
- return user role/permission summary appropriate for UI;
- never trust role information from client.

## 14.4 Verification

```text
POST /api/auth/verify
```

Handle:

- OTP invalid;
- OTP expired;
- retry limit;
- resend;
- already verified.

## 14.5 Password reset

```text
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

Security:

- token expiry;
- one-time use;
- rate limiting;
- no account enumeration where applicable.

---

# 15. USER PROFILE

## UI

Profile terdiri dari:

### Personal Information

- photo;
- name;
- email;
- phone;
- address/profile area.

### Activity

- reports;
- donations;
- volunteer;
- aid;
- forum.

### Volunteer Profile

- skills;
- experience;
- availability;
- preferred task;
- relevant certification.

## API

```text
GET    /api/me
PATCH  /api/me
GET    /api/me/activity
GET    /api/me/volunteer-profile
PATCH  /api/me/volunteer-profile
```

Backend harus memvalidasi field ownership.

---

# 16. REPORT DISASTER — UI

Entry points:

- Home → Laporkan Bencana;
- Profile/Activity;
- relevant contextual CTA.

Form:

## Section A — Disaster Information

- Disaster Type;
- Date/Time;
- Address/Location Description;
- Event Description;
- Impact/Consequences;
- Photo;
- Optional Video.

Impact options:

- Rumah rusak;
- Rumah hancur;
- Jalan rusak;
- Jembatan rusak;
- Fasilitas umum rusak;
- Listrik terganggu;
- Komunikasi terganggu;
- Kendaraan rusak;
- Lahan pertanian rusak;
- Lainnya.

### Jangan meminta pada report:

- estimated victims;
- initial needs;
- access condition;
- immediate victim urgency;
- manual GPS point.

Alamat menjadi input utama. Backend dapat melakukan geocoding.

---

# 17. REPORT — BACKEND

Entity:

```text
Report
```

Minimum logical fields:

```text
id
report_number
reporter_user_id
disaster_type_id
occurred_at
address_description
event_description
impacts
status
location_lat
location_lng
location_precision
screening_status
created_at
updated_at
```

Catatan:

- `location_lat/lng` dapat berasal dari backend geocoding;
- jangan menganggap koordinat sebagai GPS manual user;
- simpan precision/source agar sistem tidak memberikan kesan lokasi lebih presisi daripada data sebenarnya.

Media disimpan sebagai child records:

```text
ReportMedia
```

---

# 18. REPORT FLOW

```text
FORM
 ↓
CLIENT VALIDATION
 ↓
UPLOAD MEDIA
 ↓
SUBMIT
 ↓
BACKEND VALIDATION
 ↓
CREATE REPORT
 ↓
SUBMITTED
 ↓
SCREENING
 ↓
UNDER_VERIFICATION
```

Frontend setelah submit harus menampilkan report number/status.

---

# 19. MEDIA UPLOAD

State:

```text
EMPTY
SELECTING
UPLOADING
UPLOADED
FAILED
REMOVING
```

UI setiap media:

- thumbnail;
- file name;
- file type;
- file size;
- upload progress;
- retry;
- remove.

Backend:

1. validate MIME;
2. validate size;
3. virus/security scan bila tersedia;
4. store private object;
5. create media metadata;
6. return media reference;
7. authorize access on download.

Jangan mengekspos storage path sensitif langsung.

---

# 20. AUTOMATED REPORT SCREENING

Backend service:

```text
Report Screening Service
```

Checks:

### Address Validation

- address completeness;
- geocoding availability;
- location consistency.

### Evidence Check

- file validity;
- media metadata;
- suspicious/invalid media.

### Report Matching

Compare:

- disaster type;
- spatial proximity;
- time window;
- textual similarity;
- existing incident;
- report cluster.

### Fraud/Anomaly Signals

Signals:

- spam frequency;
- repeated identical media;
- abnormal submission pattern;
- suspicious account behavior.

Output adalah **signal**, bukan final verification.

---

# 21. REPORT MATCHING

Result:

```text
NO_MATCH
POTENTIAL_DUPLICATE
RELATED_REPORT
RELATED_INCIDENT
```

Potential duplicate:

```text
new report
   ↓
candidate report/incident
   ↓
similarity evidence
   ↓
human/system rule review
```

Duplicate report tidak dihapus.

---

# 22. CORROBORATING EVIDENCE

Evidence pool dapat berisi:

- primary report;
- duplicate report;
- related report;
- additional report;
- photo;
- video;
- partner confirmation;
- field verification.

UI pada Officer:

```text
Evidence
├── Primary Report
├── Similar Reports
├── Related Reports
├── Media
├── Partner Evidence
└── Field Evidence
```

Setiap evidence harus menunjukkan:

- source;
- timestamp;
- relation;
- verification state;
- access level.

Public user tidak boleh melihat private evidence.

---

# 23. VERIFICATION UI

Officer membuka:

```text
/officer/reports/:id
```

Layout:

```text
Header
├── Report number
├── Status
├── Disaster type
└── Actions

Overview
Evidence
Potential Duplicate
Related
Screening Signals
Timeline
```

Actions:

```text
Verify
Request More Information
Reject
```

## Verify modal

Harus menampilkan:

- summary;
- evidence summary;
- confirmation;
- optional note.

## Request More Information

Field:

- requested evidence;
- message;
- deadline.

## Reject

Wajib confirmation.

Alasan harus mengikuti policy backend.

---

# 24. VERIFICATION BACKEND

Entity:

```text
VerificationCase
VerificationDecision
EvidenceRequest
```

Flow:

```text
UNDER_VERIFICATION
   ├── VERIFIED
   ├── NEEDS_MORE_INFORMATION
   └── REJECTED
```

Only verified report dapat menghasilkan Incident.

Backend harus transactionally:

```text
verification decision
+
incident creation
+
audit event
```

agar tidak terjadi state setengah jadi.

---

# 25. INCIDENT

Incident adalah kasus resmi setelah verification.

Data:

```text
incident_id
incident_number
source_report_id
disaster_type
location
occurred_at
description
impact_summary
status
scope
responsible_officer
created_at
updated_at
```

Lifecycle:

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

Tidak boleh langsung:

```text
RECOVERY → CLOSED
```

---

# 26. INCIDENT PUBLIC UI

Route:

```text
/app/incidents/:id
```

Tabs:

```text
Overview
Donation
Volunteer
Aid
Updates
Discussion
```

## Overview

- disaster type;
- location;
- occurrence;
- current status;
- public impact;
- public summary;
- map;
- response status.

Jangan tampilkan:

- reporter private identity;
- internal notes;
- private evidence;
- sensitive recipient data;
- internal smart signal.

---

# 27. INCIDENT OFFICER UI

Officer workspace:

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

Sidebar/detail actions harus permission-aware.

---

# 28. ASSESSMENT

Assessment hanya dilakukan setelah Incident tersedia.

Data:

## Impact

- affected people;
- displaced people;
- infrastructure;
- housing;
- public facilities;
- local observations.

## Needs

- food;
- water;
- medicine;
- clothing;
- shelter;
- baby supplies;
- logistics;
- transportation;
- manpower/volunteer;
- other.

## Priority

```text
Critical
High
Medium
Low
```

Lifecycle:

```text
PENDING
 ↓
IN_PROGRESS
 ↓
COMPLETED
```

Reassessment dapat dilakukan dan harus mempertahankan history/version.

---

# 29. RESPONSE DECISION

Setelah assessment, Officer menentukan:

```text
Donation: YES / NO
Volunteer: YES / NO
Aid Request: ENABLED / NOT_ENABLED
Emergency Alert: YES / NO
```

Tidak semua incident harus mempunyai seluruh channel.

---

# 30. DONATION CAMPAIGN

## UI public

Campaign detail:

- title;
- incident;
- purpose;
- target;
- collected;
- progress;
- transparency;
- campaign status;
- donate CTA.

## Backend

Entity:

```text
DonationCampaign
```

Fields:

```text
id
incident_id
title
description
target_amount
current_amount
purpose
starts_at
ends_at
status
created_by
approved_by
created_at
updated_at
```

Lifecycle:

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

Campaign tidak boleh aktif tanpa required approval/state validation.

---

# 31. DONATION CHECKOUT

UI:

1. amount;
2. payment method;
3. summary;
4. terms/confirmation;
5. processing;
6. result.

Backend:

```text
POST /api/donations/checkout
```

Flow:

```text
PENDING
 ↓
PAYMENT PROCESSOR
 ├── PAID
 ├── FAILED
 └── EXPIRED
```

Payment callback/webhook adalah source of truth untuk settlement.

Frontend tidak boleh mengubah transaction menjadi PAID sendiri.

---

# 32. FUND MANAGEMENT

Pisahkan:

```text
Donation Transaction
        ↓
Fund Allocation
        ↓
Fund Usage
```

Allocation menentukan dana digunakan untuk kebutuhan/campaign/response.

Usage mencatat realisasi.

Transparency menampilkan data yang memang public-safe.

---

# 33. VOLUNTEER CAMPAIGN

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

UI:

- role needed;
- skill;
- location;
- duration;
- capacity;
- requirements;
- apply CTA;
- campaign status.

---

# 34. VOLUNTEER APPLICATION

Flow:

```text
SUBMITTED
 ↓
APPROVED
```

atau:

```text
REJECTED
WAITLISTED
```

UI User:

- application form;
- status;
- reason if allowed;
- next step.

Backend harus memastikan User hanya dapat mengubah application miliknya sesuai state.

---

# 35. SMART VOLUNTEER MATCHING

Engine dapat mempertimbangkan:

- skills;
- availability;
- location/scope;
- campaign need;
- experience;
- constraints.

Output:

```text
MATCH SCORE / MATCH SIGNAL / RECOMMENDATION
```

Bukan keputusan final.

Officer tetap mempunyai authority untuk approval/assignment.

---

# 36. VOLUNTEER ASSIGNMENT

Lifecycle:

```text
ASSIGNED
 ↓
CHECKED_IN
 ↓
IN_PROGRESS
 ↓
CHECKED_OUT
 ↓
COMPLETED
```

`NO_SHOW` dapat menjadi outcome bila berlaku.

Jangan menambahkan `CANCELLED` sebagai canonical state kecuali backend/source-of-truth menetapkannya.

---

# 37. AID REQUEST

Aid Request berbeda dari Report.

Report:

> “Terjadi bencana.”

Aid Request:

> “Saya membutuhkan bantuan.”

## UI

Form:

- request type;
- quantity/description;
- address;
- contact;
- supporting evidence where required.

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

- REJECTED;
- CANCELLED;
- EXPIRED;
- UNABLE_TO_FULFILL.

---

# 38. AID TRACKING

Tracking:

```text
PLANNED
 ↓
PREPARING
 ↓
DISPATCHED
 ↓
IN_TRANSIT
 ↓
ARRIVED
 ↓
DELIVERED
 ↓
RECEIVED
```

Exception:

```text
ISSUE_REPORTED
```

Issue tidak boleh menghapus history.

---

# 39. AID USER UI

User melihat:

```text
Request status
Assigned provider
Current delivery status
Timeline
Estimated/available information
Contact/support
```

Private recipient data tidak boleh tampil ke public.

---

# 40. DISASTER MAP

Map adalah visualization layer.

## User map

UI:

- large map viewport;
- floating search;
- filter/status chips;
- incident markers;
- selected marker scale;
- bottom sheet;
- touch controls.

Marker:

- status;
- incident type;
- severity/priority if public-safe.

## Mobile

```text
Map
 ↓
Selected Marker
 ↓
Bottom Sheet
```

## Desktop

```text
Filter/Search rail
        +
Large map
        +
Incident detail drawer
```

## Accessibility

Map information juga harus tersedia sebagai list.

---

# 41. MAP BACKEND

Map endpoint harus mendukung:

- viewport bounds;
- filters;
- status;
- disaster type;
- region;
- pagination/cluster where applicable.

Untuk skala nasional:

```text
cluster
+
viewport query
+
lazy loading
```

Jangan load seluruh incident Indonesia ke browser.

---

# 42. EMERGENCY ALERT

Emergency Alert berbeda dari Notification.

Alert lifecycle:

```text
DRAFT
 ↓
APPROVED / PUBLISHABLE ACCORDING TO BACKEND
 ↓
SENT
 ↓
UPDATED
 ↓
RESOLVED
```

UI public:

- alert severity;
- title;
- location;
- time;
- instruction;
- source;
- update history.

Backend menentukan eligibility, authorization, publication, dan delivery.

---

# 43. OFFICIAL INCIDENT UPDATE

Official Update harus terpisah dari forum.

Update dapat berisi:

- current condition;
- response activity;
- road/access status;
- aid progress;
- volunteer progress;
- new official information.

Flow:

```text
Draft
 ↓
Review/Approval if required
 ↓
Published
 ↓
Notification
```

Forum tidak otomatis menjadi official update.

---

# 44. NOTIFICATION CENTER

Notification adalah delivery layer.

Kategori:

- Report;
- Donation;
- Volunteer;
- Aid;
- Incident;
- Emergency.

Status:

```text
UNREAD
READ
ARCHIVED
```

Notification harus menyimpan source reference:

```text
source_type
source_id
deep_link
```

Contoh:

```text
Report → /app/reports/:id
Volunteer → /app/volunteer/:id
Donation → /app/donations/:id
Incident → /app/incidents/:id
Alert → /app/alerts/:id
```

Jika object tidak lagi accessible:

```text
safe fallback page
```

---

# 45. FORUM

Dua context:

## General Forum

Untuk:

- edukasi;
- preparedness;
- pengalaman;
- diskusi umum.

## Incident Discussion

Discussion terikat pada incident tertentu.

Forum bukan source of truth resmi.

---

# 46. FORUM MODERATION

Officer dengan permission moderation dapat:

- review reports;
- hide;
- remove;
- escalate;
- handle spam;
- suspend posting sesuai policy.

Setiap moderation action:

```text
moderator
+
action
+
object
+
reason
+
timestamp
```

masuk audit.

---

# 47. SMART DISASTER ENGINE

Smart Engine adalah service layer.

Modules:

1. Report Matching.
2. Evidence Correlation.
3. Confidence Assistance.
4. Priority Assistance.
5. Volunteer Matching.
6. Recommendation.
7. Alert Assistance.

Engine menghasilkan:

```text
signal
confidence
recommendation
candidate
priority assistance
```

Engine tidak boleh:

- membuat verification final tanpa authority;
- mengubah financial settlement;
- memberikan access permission;
- membuat emergency publication tanpa governance;
- menghapus duplicate report;
- menggantikan Officer decision.

---

# 48. ANALYTICS

Officer Analytics:

- incidents;
- verification;
- donations;
- volunteers;
- aid;
- response.

Super Admin:

- global analytics;
- system-level analytics;
- governance metrics.

Analytics harus membaca operational data yang sudah authoritative.

Contoh metric:

```text
Report volume
Verification turnaround
Verified incident volume
Donation collected
Donation usage
Volunteer application
Volunteer assignment
Aid fulfillment
Response duration
```

Frontend tidak boleh menghitung ulang metric critical jika backend sudah menyediakan aggregate authoritative.

---

# 49. FIELD OPERATIONS

Field Operations bukan role baru.

Actor tetap:

- NusaCare Officer;
- Partner;

sesuai permission dan assignment.

Flow:

```text
Incident
 ↓
Field Task
 ↓
Assignment
 ↓
Accepted
 ↓
Field Activity
 ↓
Evidence / Update
 ↓
Review
 ↓
Timeline
```

---

# 50. AUDIT LOG

Audit wajib untuk:

- verification;
- incident creation;
- status changes;
- assessment;
- campaign approval;
- payment/fund management;
- volunteer assignment;
- aid status;
- emergency alert;
- official update;
- moderation;
- permission changes;
- scope changes;
- security-sensitive actions.

Audit fields:

```text
id
actor_id
actor_role
action
resource_type
resource_id
old_value
new_value
metadata
timestamp
```

Audit record tidak boleh diedit oleh normal application user.

---

# 51. TRANSPARENCY / FINAL REPORT

Final report setelah closure review.

Sections:

```text
Incident
Verification
Response
Donation
Volunteer
Aid
Evidence
Timeline
```

Public-safe version harus menyembunyikan:

- private personal information;
- internal notes;
- sensitive recipient information;
- security data;
- internal smart signals.

Final report harus versioned.

---

# 52. DATABASE DOMAIN MODEL

Logical entities:

```text
users
user_profiles
roles
permissions
role_permissions
user_roles
scopes
user_scopes
partner_organizations

reports
report_media
report_matches
verification_cases
verification_decisions
evidence
evidence_relations
evidence_requests

incidents
incident_status_history
assessments
assessment_versions
needs
response_decisions

donation_campaigns
donation_transactions
payment_events
fund_allocations
fund_usages

volunteer_campaigns
volunteer_applications
volunteer_assignments
volunteer_checkins

aid_requests
aid_fulfillments
aid_tracking_events

incident_updates
emergency_alerts
alert_deliveries

forum_posts
forum_comments
forum_reports
moderation_actions

notifications

map_locations

analytics_events
audit_logs

transparency_reports
transparency_report_versions
```

---

# 53. DATABASE RELATIONSHIPS

Core:

```text
User
 ├── Reports
 ├── Donations
 ├── Volunteer Applications
 ├── Aid Requests
 ├── Forum Posts
 └── Notifications

Report
 ├── Media
 ├── Matches
 ├── Evidence
 ├── Verification Case
 └── Incident (only after verified)

Incident
 ├── Assessment
 ├── Donation Campaigns
 ├── Volunteer Campaigns
 ├── Aid Requests
 ├── Updates
 ├── Alerts
 ├── Evidence
 ├── Field Tasks
 └── Transparency Report
```

---

# 54. API ARCHITECTURE

API menggunakan versioning:

```text
/api/v1
```

## Auth

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
POST /api/v1/auth/verify
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

## User

```text
GET   /api/v1/me
PATCH /api/v1/me
GET   /api/v1/me/activity
```

## Reports

```text
GET   /api/v1/reports
POST  /api/v1/reports
GET   /api/v1/reports/{id}
PATCH /api/v1/reports/{id}
POST  /api/v1/reports/{id}/evidence
```

## Verification

```text
GET  /api/v1/verification-cases
GET  /api/v1/verification-cases/{id}
POST /api/v1/verification-cases/{id}/verify
POST /api/v1/verification-cases/{id}/request-information
POST /api/v1/verification-cases/{id}/reject
```

## Incidents

```text
GET  /api/v1/incidents
GET  /api/v1/incidents/{id}
POST /api/v1/incidents
PATCH /api/v1/incidents/{id}
POST /api/v1/incidents/{id}/status
```

Creation must only happen through authorized backend workflow.

## Assessment

```text
GET  /api/v1/incidents/{id}/assessment
POST /api/v1/incidents/{id}/assessment
PATCH /api/v1/assessments/{id}
POST /api/v1/assessments/{id}/complete
POST /api/v1/assessments/{id}/reassess
```

## Donation

```text
GET  /api/v1/donation-campaigns
GET  /api/v1/donation-campaigns/{id}
POST /api/v1/donation-campaigns
POST /api/v1/donation-campaigns/{id}/checkout
GET  /api/v1/donations
GET  /api/v1/donations/{id}
```

Payment webhook:

```text
POST /api/v1/payments/webhook
```

Webhook harus idempotent.

## Volunteer

```text
GET  /api/v1/volunteer-campaigns
GET  /api/v1/volunteer-campaigns/{id}
POST /api/v1/volunteer-campaigns/{id}/apply
GET  /api/v1/volunteer/applications
POST /api/v1/volunteer/assignments/{id}/check-in
POST /api/v1/volunteer/assignments/{id}/check-out
```

## Aid

```text
POST /api/v1/aid-requests
GET  /api/v1/aid-requests
GET  /api/v1/aid-requests/{id}
POST /api/v1/aid-requests/{id}/cancel
GET  /api/v1/aid-requests/{id}/tracking
```

## Map

```text
GET /api/v1/map/incidents
```

Query:

```text
bbox
disaster_type
status
region
zoom
```

## Alerts

```text
GET  /api/v1/alerts
GET  /api/v1/alerts/{id}
POST /api/v1/alerts
POST /api/v1/alerts/{id}/publish
POST /api/v1/alerts/{id}/resolve
```

## Updates

```text
GET  /api/v1/incidents/{id}/updates
POST /api/v1/incidents/{id}/updates
```

## Notifications

```text
GET  /api/v1/notifications
POST /api/v1/notifications/{id}/read
POST /api/v1/notifications/read-all
```

## Forum

```text
GET  /api/v1/forum/posts
POST /api/v1/forum/posts
GET  /api/v1/forum/posts/{id}
POST /api/v1/forum/posts/{id}/comments
POST /api/v1/forum/posts/{id}/report
```

---

# 55. API RESPONSE STANDARD

Success:

```json
{
  "data": {},
  "meta": {},
  "message": "Success"
}
```

Validation error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some fields are invalid.",
    "fields": {}
  }
}
```

Permission:

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to perform this action."
  }
}
```

Not found:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found."
  }
}
```

Business-state conflict:

```json
{
  "error": {
    "code": "INVALID_STATE_TRANSITION",
    "message": "This action is not available in the current state."
  }
}
```

---

# 56. IDEMPOTENCY

Critical POST operations harus aman terhadap retry.

Contoh:

- donation checkout;
- payment webhook;
- verification decision;
- incident creation;
- aid fulfillment;
- status transition.

Gunakan idempotency key pada operation yang dapat terkirim ulang.

---

# 57. STATUS TRANSITION ENGINE

Jangan membiarkan frontend bebas mengirim status arbitrary.

Backend harus mempunyai transition rules.

Contoh:

```text
Incident:
VERIFIED → ASSESSMENT
ASSESSMENT → RESPONSE_READY
RESPONSE_READY → ACTIVE_RESPONSE
ACTIVE_RESPONSE → RECOVERY
RECOVERY → CLOSURE_REVIEW
CLOSURE_REVIEW → CLOSED
```

Jika frontend mengirim:

```text
RECOVERY → CLOSED
```

backend harus menolak jika transition tersebut tidak valid.

---

# 58. NOTIFICATION ARCHITECTURE

Business event:

```text
Report status changed
        ↓
Notification Service
        ↓
Notification record
        ↓
Delivery channel
```

Channel dapat berupa:

- in-app;
- email;
- push;
- SMS/other channel bila backend mendukung.

Notification service tidak mengubah business source.

---

# 59. EVENT-DRIVEN INTEGRATION

Gunakan domain events untuk perubahan penting.

Contoh:

```text
ReportSubmitted
ReportNeedsMoreInformation
ReportVerified
IncidentCreated
AssessmentCompleted
CampaignActivated
DonationPaid
VolunteerApproved
VolunteerAssigned
AidAssigned
AidDispatched
AidDelivered
IncidentUpdated
EmergencyAlertPublished
IncidentClosed
```

Event handler:

```text
event
 ├── notification
 ├── analytics
 ├── audit
 └── downstream workflow
```

Jangan membuat frontend sebagai event source of truth.

---

# 60. SECURITY

## Authentication

- secure session/token;
- expiry;
- refresh strategy;
- logout invalidation;
- rate limiting.

## Authorization

- backend permission;
- backend scope;
- object ownership;
- assignment check.

## File security

- MIME validation;
- size validation;
- private storage where necessary;
- signed access;
- malware/security scanning where available.

## Sensitive data

Jangan kirim data private jika screen tidak membutuhkannya.

## Logout

Frontend:

- clear sensitive client state;
- clear cached private data;
- redirect safely.

## Error

Jangan menampilkan:

- stack trace;
- SQL error;
- storage path;
- secret;
- internal service credentials.

---

# 61. RESPONSIVE DESIGN

## Mobile

User:

- single column;
- bottom nav;
- cards;
- sticky CTA where necessary;
- bottom sheet for suitable modal interaction;
- touch-friendly controls;
- map optimized for touch.

## Tablet

- adaptive two-column layout;
- bottom navigation may remain;
- forms may use two columns;
- dashboard density adjusted.

## Desktop

Operational role:

- fixed sidebar;
- tables;
- multi-panel detail;
- filters;
- drawers;
- dense operational workspace.

## Large desktop

- max content width;
- controlled whitespace;
- readable tables;
- stable sidebar;
- analytics readable at wide viewport.

Do not solve responsive problems hanya dengan:

```css
overflow: hidden;
```

atau menyembunyikan content penting.

---

# 62. ACCESSIBILITY

Wajib:

- keyboard navigation;
- correct tab order;
- focus-visible;
- semantic labels;
- form labels;
- error association;
- adequate contrast;
- status not communicated by color alone;
- icon accessible name;
- adequate touch target;
- reduced motion;
- map fallback list;
- modal focus trap;
- drawer focus behavior;
- Escape key behavior.

Semantic HTML lebih diutamakan daripada ARIA berlebihan.

---

# 63. PERFORMANCE

Baseline:

- lazy load halaman berat;
- pagination;
- virtualization bila diperlukan;
- debounce search;
- map clustering;
- map lazy loading;
- optimize images;
- optimize media preview;
- deduplicate network calls;
- route-based code splitting;
- lazy analytics charts;
- avoid unnecessary global rerender;
- skeleton instead of blank loading.

Jangan mengarang benchmark.

---

# 64. FRONTEND ROUTING

Public:

```text
/
/map
/incidents
/campaigns
/forum
/login
/register
```

User:

```text
/app
/app/explore
/app/map
/app/incidents/:id
/app/reports
/app/reports/:id
/app/donations
/app/donations/:id
/app/volunteer
/app/volunteer/:id
/app/aid
/app/aid/:id
/app/forum
/app/forum/:id
/app/notifications
/app/profile
```

Officer:

```text
/officer
/officer/reports
/officer/reports/:id
/officer/incidents
/officer/incidents/:id
/officer/assessments
/officer/donations
/officer/volunteers
/officer/aid
/officer/field-operations
/officer/map
/officer/alerts
/officer/updates
/officer/forum-moderation
/officer/analytics
```

Partner:

```text
/partner
/partner/incidents
/partner/incidents/:id
/partner/verification
/partner/assessment
/partner/volunteers
/partner/aid-distribution
/partner/field-updates
/partner/map
```

Super Admin:

```text
/admin
/admin/users
/admin/officers
/admin/partners
/admin/roles-permissions
/admin/scopes
/admin/incidents
/admin/campaigns
/admin/analytics
/admin/master-data
/admin/audit-log
/admin/settings
/admin/security
```

---

# 65. FRONTEND DATA FETCHING RULE

Untuk setiap screen:

```text
route
 ↓
auth context
 ↓
permission/scope context
 ↓
fetch authoritative data
 ↓
render
```

Mutation:

```text
user action
 ↓
client validation
 ↓
API
 ↓
backend validation
 ↓
business rule
 ↓
authorization
 ↓
transaction
 ↓
audit/event
 ↓
response
 ↓
UI update/refetch
```

Jika data authoritative berubah di backend, frontend harus invalidate/refetch sesuai kebutuhan.

---

# 66. CACHING

Public data yang aman:

- public incident;
- public campaign;
- public forum;
- map data;

dapat dicache dengan TTL.

Private data:

- profile;
- private reports;
- aid request;
- personal donation;
- volunteer application;

harus memiliki cache isolation.

Jangan sampai user A melihat cached data user B.

---

# 67. BUSINESS RULES — REPORT

1. Report dapat dibuat oleh User.
2. Report bukan Incident.
3. Reporter bukan otomatis victim.
4. Reporter tidak diwajibkan mengisi victim count.
5. Reporter tidak diwajibkan mengisi needs.
6. Reporter tidak diwajibkan mengisi access condition.
7. Reporter tidak diwajibkan memilih GPS manual.
8. Address description digunakan sebagai input.
9. Backend dapat melakukan geocoding.
10. Duplicate tidak dihapus.
11. Duplicate tidak otomatis membuat Incident baru.
12. Related tidak sama dengan duplicate.
13. Verification diperlukan sebelum Incident.

---

# 68. BUSINESS RULES — INCIDENT

1. Incident hanya berasal dari verified report/workflow resmi.
2. Incident mempunyai lifecycle.
3. Assessment setelah incident.
4. Response decision setelah assessment.
5. Incident dapat memiliki donation tanpa volunteer.
6. Incident dapat memiliki volunteer tanpa donation.
7. Incident dapat memiliki aid.
8. Incident dapat memiliki official updates.
9. Incident dapat memiliki emergency alert.
10. Incident tidak dihapus ketika closed.
11. Closure memerlukan closure review.
12. Final report dibuat setelah closure process.

---

# 69. BUSINESS RULES — DONATION

1. Donation campaign terkait dengan incident.
2. Campaign harus melalui lifecycle.
3. Donation transaction berbeda dari campaign.
4. Payment settlement berasal dari payment authority.
5. Failed transaction tidak menjadi valid donation balance.
6. Fund allocation berbeda dari fund usage.
7. Transparency membaca authoritative financial records.
8. Financial action harus audit logged.

---

# 70. BUSINESS RULES — VOLUNTEER

1. Volunteer adalah capability dari User.
2. Campaign mempunyai lifecycle.
3. Application berbeda dari assignment.
4. Application dapat approved/rejected/waitlisted.
5. Assignment memiliki check-in dan operational progress.
6. Matching adalah assistance.
7. Final assignment tetap governed oleh authorized actor.

---

# 71. BUSINESS RULES — AID

1. Aid Request berbeda dari Report.
2. Aid Request membutuhkan review.
3. Verified request dapat matched.
4. Fulfillment berbeda dari tracking.
5. Tracking tidak boleh menghapus history.
6. Delivered dan Received adalah state berbeda.
7. Recipient private data tidak ditampilkan public.

---

# 72. BUSINESS RULES — FORUM

1. Forum bukan source of truth.
2. Incident Discussion terikat incident.
3. Official Update adalah sumber resmi.
4. Moderation action harus audit logged.
5. User hanya dapat mengubah content miliknya sesuai policy/state.
6. Public/private visibility harus backend-enforced.

---

# 73. END-TO-END USER JOURNEY

## Journey A — Report

```text
Login
 ↓
Home
 ↓
Laporkan Bencana
 ↓
Form
 ↓
Upload Evidence
 ↓
Submit
 ↓
Report Detail
 ↓
Waiting Verification
 ↓
Notification
```

Jika verified:

```text
Report
 ↓
Incident Created
 ↓
Notification
 ↓
Incident Detail
```

---

# 74. END-TO-END DONATION JOURNEY

```text
Explore
 ↓
Donation Campaign
 ↓
Campaign Detail
 ↓
Donate
 ↓
Checkout
 ↓
Payment
 ↓
PAID
 ↓
Donation History
 ↓
Notification
```

Financial source of truth tetap backend/payment processor.

---

# 75. END-TO-END VOLUNTEER JOURNEY

```text
Explore
 ↓
Volunteer
 ↓
Opportunity Detail
 ↓
Apply
 ↓
Application Status
 ↓
Approved
 ↓
Assignment
 ↓
Check-in
 ↓
In Progress
 ↓
Check-out
 ↓
Completed
```

---

# 76. END-TO-END AID JOURNEY

```text
Home
 ↓
Minta Bantuan
 ↓
Aid Request
 ↓
Under Review
 ↓
Verified
 ↓
Matched
 ↓
Assigned
 ↓
In Delivery
 ↓
Delivered
 ↓
Received
```

User dapat melihat tracking dari Activity/Aid detail.

---

# 77. END-TO-END OFFICER JOURNEY

```text
Dashboard
 ↓
Reports Queue
 ↓
Open Report
 ↓
Review Evidence
 ↓
Potential Duplicate / Related
 ↓
Verify
 ↓
Incident
 ↓
Assessment
 ↓
Response Decision
 ↓
Donation / Volunteer / Aid / Field
 ↓
Official Update
 ↓
Monitoring
 ↓
Recovery
 ↓
Closure Review
 ↓
Final Report
```

---

# 78. END-TO-END PARTNER JOURNEY

```text
Partner Dashboard
 ↓
Assigned Incident
 ↓
Open Assignment
 ↓
Verification / Assessment / Aid / Volunteer
 ↓
Perform Assigned Work
 ↓
Submit Field Update/Evidence
 ↓
Officer/System Review
 ↓
Timeline Updated
```

Partner tidak dapat mengakses object di luar assignment/scope.

---

# 79. END-TO-END SUPER ADMIN JOURNEY

```text
Admin Dashboard
 ↓
Governance
 ├── Users
 ├── Officers
 ├── Partners
 ├── Roles & Permissions
 ├── Scope
 ├── Master Data
 ├── Audit
 ├── Security
 └── System Settings
```

Super Admin mengelola governance, bukan menjadi pengganti operational Officer.

---

# 80. ERROR & EDGE CASE MATRIX

## Network error

UI:

```text
Something went wrong.
Your data was not confirmed.
[Retry]
```

## Double submit

Backend idempotency.

## Session expired

```text
Session expired.
Please sign in again.
```

## Permission revoked during page

Backend returns 403.

Frontend:

- stop action;
- show permission message;
- invalidate stale UI.

## Resource closed

```text
This action is no longer available because the resource is closed.
```

## Resource deleted/not accessible

Use safe fallback.

## Upload failure

Keep other successful uploads and allow retry for failed file.

## Payment uncertain

Do not show FAILED simply because frontend timed out. Refetch transaction/payment status.

## Duplicate report

Do not delete user report.

---

# 81. NO-GAP RULES

Setiap workflow harus menjawab:

1. Siapa actor?
2. Object apa?
3. State awal?
4. Action?
5. Permission?
6. Scope?
7. Backend validation?
8. State baru?
9. Audit?
10. Notification?
11. Error?
12. Retry?
13. Pending timeout?
14. Next screen?
15. History?
16. Public/private visibility?

Jika salah satu tidak jelas, workflow belum dianggap selesai.

---

# 82. PENDING FLOW RULE

Semua proses pending harus memiliki salah satu:

- next action;
- reminder;
- escalation;
- expiry;
- retry;
- manual review queue.

Contoh:

```text
NEEDS_MORE_INFORMATION
 ↓
Evidence Request
 ↓
Waiting
 ├── Evidence Submitted → Review
 └── Expired → Close/Pending closure
```

---

# 83. SOURCE-OF-TRUTH RULE

## Backend authority

Backend adalah authority untuk:

- identity;
- authorization;
- permission;
- scope;
- report status;
- verification;
- incident;
- assessment;
- donation settlement;
- volunteer approval;
- aid state;
- emergency alert;
- official update;
- audit;
- financial state.

## Frontend authority hanya untuk UX state

Frontend boleh menyimpan:

- form draft;
- temporary upload state;
- local UI filter;
- modal state;
- optimistic UI bila aman.

Jangan menyimpan critical business truth sebagai client-only truth.

---

# 84. OBSERVABILITY

Backend perlu menyediakan:

- structured logs;
- request id;
- correlation id;
- error tracking;
- audit trail;
- metrics;
- event monitoring.

Contoh:

```text
request_id
user_id
role
permission
scope
resource
action
result
duration
error_code
timestamp
```

Jangan log password, token, payment secret, atau sensitive personal data.

---

# 85. TESTING STRATEGY

## Unit

Test:

- state transition;
- permission;
- scope;
- validation;
- calculation;
- matching;
- notification routing.

## Integration

Test:

```text
API
+
database
+
authorization
+
event
+
audit
```

## Frontend

Test:

- route;
- role guard;
- permission visibility;
- loading;
- empty;
- error;
- success;
- responsive;
- accessibility.

## E2E

Minimal critical flows:

1. Register/Login.
2. Report.
3. Verification.
4. Incident.
5. Assessment.
6. Donation.
7. Volunteer.
8. Aid.
9. Notification.
10. Forum.
11. Alert.
12. Officer flow.
13. Partner flow.
14. Super Admin governance.

---

# 86. PHASE AUDIT CONTROL

Gunakan:

```text
docs/todo.md
```

sebagai master checklist/control document.

Source-of-truth dokumen:

1. `NusaCare_Frontend_PRD.md`
2. `NusaCare_Navigation_Access_Blueprint.md`
3. `NusaCare_Master_Concept_Business_Process.md`
4. `NusaCare_Design_System.md`

`docs/todo.md` bukan source-of-truth kelima.

Checkbox phase hanya boleh `[x]` setelah:

- implementation;
- automated test;
- manual walkthrough;
- visual review;
- business process audit;
- lifecycle audit;
- role/permission/scope audit;
- responsive audit;
- accessibility audit;
- performance audit;
- security/privacy audit;
- integration/regression audit;
- report synchronization.

---

# 87. CURRENT AUDIT PHASES

Urutan audit:

```text
PHASE 7  — Full End-to-End Business Process Audit
PHASE 8  — End-to-End Lifecycle Audit
PHASE 9  — Cross-Feature Integration Audit
PHASE 10 — Role & Permission Matrix Test
PHASE 11 — Design System Compliance Audit
PHASE 12 — Final Responsive Audit
PHASE 13 — Accessibility Audit
PHASE 14 — Performance Audit
PHASE 15 — Security & Privacy Frontend Audit
PHASE 16 — Final User Journey Audit
```

Phase berikutnya tidak boleh dianggap selesai hanya karena code telah dibuat.

---

# 88. IMPLEMENTATION RULE FOR NEXT.JS

Recommended conceptual structure:

```text
app/
├── (public)/
├── app/
├── officer/
├── partner/
├── admin/
└── api/ only if appropriate for frontend BFF needs

components/
├── ui/
├── layout/
├── map/
├── forms/
├── incident/
├── donation/
├── volunteer/
├── aid/
├── forum/
└── notification/

features/
├── auth/
├── reports/
├── incidents/
├── assessments/
├── donations/
├── volunteers/
├── aid/
├── alerts/
├── forum/
└── analytics/

lib/
├── auth/
├── permissions/
├── api/
├── validation/
├── formatters/
└── constants/

tests/
docs/
```

Jangan memindahkan backend business logic ke client.

---

# 89. COMPONENT RULE

Reusable component harus digunakan untuk pola yang sama:

```text
StatusBadge
PermissionGate
ScopeGate
LoadingState
EmptyState
ErrorState
ConfirmDialog
Drawer
BottomSheet
DataTable
FilterBar
SearchInput
MediaUploader
Timeline
IncidentCard
CampaignCard
NotificationItem
```

Component reusable tidak boleh menyembunyikan business rule penting.

---

# 90. FORM RULE

Semua form:

```text
Initial
 ↓
Editing
 ↓
Validating
 ↓
Submitting
 ↓
Success / Error
```

Long form:

- unsaved changes warning;
- clear validation;
- preserve valid input after error;
- prevent accidental duplicate submission.

---

# 91. TABLE RULE

Operational dashboard:

- pagination;
- search;
- filter;
- sort;
- column visibility where appropriate;
- row action;
- bulk action only if explicitly authorized;
- empty;
- loading;
- error.

Mobile:

- convert table to cards/list when table density is not usable.

---

# 92. DETAIL PAGE RULE

Detail page harus memiliki:

```text
Header
Status
Summary
Primary Action
Secondary Actions
Content
Timeline/History
Related Objects
```

Actions:

- primary;
- secondary;
- danger.

Destructive action wajib confirmation.

---

# 93. MAP UX RULE

Map:

- full viewport where appropriate;
- search floating;
- filters;
- status chips;
- animated marker;
- selected marker scale;
- white detail sheet;
- touch controls;
- fallback list;
- cluster;
- lazy load.

Map tidak boleh menjadi satu-satunya cara melihat incident.

---

# 94. LOGOUT / DATA CLEAR

Saat logout:

```text
invalidate session
 ↓
clear auth state
 ↓
clear private cache
 ↓
clear sensitive persisted data
 ↓
redirect to public entry
```

Pastikan back button tidak mengembalikan halaman private yang masih aktif.

---

# 95. DEPLOYMENT ARCHITECTURE

Conceptual:

```text
Browser / Mobile Web
        ↓
CDN / Edge
        ↓
Next.js Frontend
        ↓
API Gateway / Backend API
        ↓
Application Services
 ├── Auth
 ├── Report
 ├── Verification
 ├── Incident
 ├── Assessment
 ├── Donation
 ├── Volunteer
 ├── Aid
 ├── Notification
 ├── Forum
 ├── Alert
 ├── Analytics
 └── Smart Engine
        ↓
Database
        ↓
Object Storage
        ↓
External Services
 ├── Payment
 ├── Geocoding
 ├── Push/Email
 └── Map provider
```

---

# 96. DATA CONSISTENCY

Critical operations harus transactional.

Contoh verification:

```text
BEGIN
  update verification case
  create verification decision
  create incident
  create audit
  emit event
COMMIT
```

Donation settlement:

```text
payment webhook
 ↓
verify signature
 ↓
idempotency check
 ↓
update transaction
 ↓
update authoritative balance
 ↓
audit
 ↓
event
```

Aid delivery:

```text
update tracking
 ↓
validate transition
 ↓
create tracking event
 ↓
audit
 ↓
notification
```

---

# 97. DATA RETENTION

Historical data diperlukan untuk:

- audit;
- analytics;
- transparency;
- incident history;
- legal/accountability requirements.

Jangan hard-delete operational history hanya karena object sudah closed.

Jika deletion diperlukan untuk privacy, gunakan policy backend dan preserve only what is legally/operationally necessary.

---

# 98. PRIVACY MODEL

Public:

- public incident summary;
- public map data;
- public campaign;
- public official updates;
- public-safe forum.

Authenticated User:

- own reports;
- own donations;
- own volunteer;
- own aid;
- own notifications.

Officer:

- operational data according to permission/scope.

Partner:

- assigned data only.

Super Admin:

- governance data according to policy.

Private reporter/victim information tidak boleh ditampilkan ke public.

---

# 99. FINAL ACCEPTANCE CRITERIA

NusaCare implementation dianggap complete hanya jika:

### Product

- [ ] Semua 5 role tersedia.
- [ ] Navigation sesuai role.
- [ ] User desktop memakai dashboard/sidebar presentation.
- [ ] User mobile memakai bottom navigation.
- [ ] Quick actions tidak menjadi primary navigation.
- [ ] Incident-centered architecture konsisten.

### Business

- [ ] Report ≠ Incident.
- [ ] Reporter ≠ Victim.
- [ ] Duplicate ≠ Deleted.
- [ ] Related ≠ Duplicate.
- [ ] Verified report diperlukan sebelum Incident.
- [ ] Assessment setelah Incident.
- [ ] Donation dan Volunteer independen.
- [ ] Forum bukan official update.
- [ ] Smart Engine assistive.
- [ ] Audit tersedia.

### Backend

- [ ] Authorization backend.
- [ ] Permission backend.
- [ ] Scope backend.
- [ ] State transition backend.
- [ ] Idempotency critical actions.
- [ ] Payment webhook.
- [ ] Audit log.
- [ ] Notification event.
- [ ] File security.
- [ ] Private data protection.

### Frontend

- [ ] Loading.
- [ ] Empty.
- [ ] Error.
- [ ] Success.
- [ ] Permission denied.
- [ ] Pending.
- [ ] Closed.
- [ ] Responsive.
- [ ] Accessibility.
- [ ] Performance.

### Integration

- [ ] Report → Verification.
- [ ] Verification → Incident.
- [ ] Incident → Assessment.
- [ ] Assessment → Response.
- [ ] Response → Donation.
- [ ] Response → Volunteer.
- [ ] Response → Aid.
- [ ] Response → Update.
- [ ] Response → Alert.
- [ ] Aid → Tracking.
- [ ] Incident → Recovery.
- [ ] Recovery → Closure Review.
- [ ] Closure Review → Closed.
- [ ] Closed → Transparency.

---

# 100. FINAL IMPLEMENTATION PRINCIPLE

NusaCare harus dibangun sebagai **satu sistem yang saling terhubung**, bukan kumpulan halaman terpisah.

Setiap feature harus memiliki:

```text
UI
 ↓
Route
 ↓
Permission
 ↓
Scope
 ↓
API
 ↓
Backend validation
 ↓
Business rule
 ↓
Database
 ↓
State transition
 ↓
Audit
 ↓
Event
 ↓
Notification
 ↓
Next workflow
```

Tidak boleh ada feature yang hanya selesai pada level UI.

Tidak boleh ada tombol yang tidak memiliki backend action yang jelas.

Tidak boleh ada backend action yang tidak memiliki permission/scope yang jelas.

Tidak boleh ada status yang tidak memiliki transition rule.

Tidak boleh ada pending state tanpa next step/expiry/escalation.

Tidak boleh ada data private yang muncul hanya karena frontend menerima object terlalu besar.

Tidak boleh ada smart recommendation yang mengambil alih keputusan resmi.

Tidak boleh ada Incident yang dibuat hanya karena Report masuk.

Tidak boleh ada financial state yang dianggap PAID hanya karena frontend menerima success screen.

Tidak boleh ada checkbox audit yang dicentang hanya karena test otomatis berhasil.

---

# 101. DEFINITION OF DONE

Sebuah feature baru dianggap **DONE** apabila:

```text
Requirement
    ↓
UI
    ↓
Responsive UI
    ↓
Accessibility
    ↓
Route
    ↓
Permission
    ↓
Scope
    ↓
API
    ↓
Backend validation
    ↓
Database
    ↓
Business rule
    ↓
Lifecycle
    ↓
Audit
    ↓
Notification
    ↓
Error handling
    ↓
Loading/empty/success
    ↓
Integration
    ↓
Test
    ↓
Manual walkthrough
    ↓
Visual review
    ↓
Regression
    ↓
Documentation
    ↓
TODO sync
```

Jika satu bagian penting belum ada, feature belum dianggap complete.

---

# 102. DOKUMEN ACUAN IMPLEMENTASI

Selalu cross-check perubahan dengan:

1. `NusaCare_Frontend_PRD.md`
2. `NusaCare_Navigation_Access_Blueprint.md`
3. `NusaCare_Master_Concept_Business_Process.md`
4. `NusaCare_Design_System.md`
5. `docs/todo.md` sebagai master checklist/control document.

**Jangan menganggap dokumen ini menggantikan source-of-truth.** Dokumen ini adalah consolidated implementation specification agar UI, frontend, backend, business process, lifecycle, authorization, dan integration dapat dibangun tanpa gap yang disengaja.

---

# 103. RINGKASAN ARSITEKTUR FINAL

```text
                         NUSACARE
                            │
             ┌──────────────┼──────────────┐
             │              │              │
          PUBLIC           USER       OPERATIONS
             │              │              │
          Guest          User       ┌───────┼────────┐
                                    │       │        │
                                  Officer Partner Super Admin
             │              │              │
             └──────────────┼──────────────┘
                            │
                      INCIDENT CORE
                            │
             ┌──────────────┼───────────────┐
             │              │               │
          REPORT        ASSESSMENT       RESPONSE
             │              │               │
       VERIFICATION         │       ┌───────┼────────┐
             │              │       │       │        │
             └────────── INCIDENT  DONATION VOLUNTEER AID
                                  │       │        │
                                  └───────┼────────┘
                                          │
                                  FIELD / UPDATES
                                          │
                                  ALERT / NOTIFICATION
                                          │
                                      RECOVERY
                                          │
                                  CLOSURE REVIEW
                                          │
                                       CLOSED
                                          │
                                   TRANSPARENCY
```

**NusaCare = Report → Verify → Incident → Assess → Respond → Track → Recover → Close → Transparently Report.**
