# NUSACARE — FRONTEND PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Document status:** LOCKED FRONTEND BASELINE  
**Version:** 1.0  
**Project:** NusaCare — National Disaster Response Super App  
**Scope:** Frontend / UI / UX / client-side behavior only  
**Platforms:**  
- Mobile application for Guest/User-facing experience
- Web dashboard for NusaCare Officer, Partner, and Super Admin

---

# 1. PURPOSE OF THIS DOCUMENT

Dokumen ini adalah PRD khusus **frontend NusaCare** dan diturunkan dari dua dokumen yang sudah dikunci:

1. `NusaCare_Master_Concept_Business_Process.md`
2. `NusaCare_Navigation_Access_Blueprint.md`

Dokumen ini tidak mengubah business process, role, permission, scope, atau fitur yang sudah disepakati.

Frontend harus merepresentasikan business process berikut:

> **Report → Screen → Verify → Create Incident → Assess Needs → Activate Assistance → Respond → Track → Recover → Close → Report Transparently**

Objek utama frontend adalah **Incident**, sedangkan Report menjadi input awal dari masyarakat.

---

# 2. FRONTEND SCOPE

## 2.1 Yang termasuk dalam PRD

PRD ini mendefinisikan:

- screen/page;
- navigation;
- route;
- layout;
- component;
- data yang ditampilkan;
- field form;
- table/list column;
- filter/search;
- CTA/action;
- status badge;
- loading state;
- empty state;
- error state;
- success state;
- modal/drawer;
- detail page;
- permission-based visibility;
- scope-based visibility;
- client-side validation;
- upload behavior;
- frontend workflow;
- notification behavior;
- responsive behavior;
- accessibility;
- frontend state management requirements.

## 2.2 Yang tidak menjadi implementasi frontend

Frontend tidak menjadi source of truth untuk:

- final verification decision;
- authorization;
- financial settlement;
- fraud decision;
- matching final authority;
- incident approval;
- role/permission enforcement;
- audit integrity;
- payment confirmation;
- file security.

Frontend hanya:

1. menampilkan state yang diberikan backend;
2. mengirim action;
3. memberikan UX feedback;
4. menyembunyikan/menonaktifkan UI sesuai permission yang diketahui;
5. tetap menganggap backend sebagai authority terakhir.

---

# 3. LOCKED PRODUCT PRINCIPLES

## 3.1 Report ≠ Incident

User membuat Report.

Report dapat:

- rejected;
- need more information;
- verified;
- menjadi sumber pembuatan Incident.

Tidak semua Report menjadi Incident.

## 3.2 Reporter ≠ Victim

Form Report tidak meminta user mengisi informasi yang belum tentu diketahuinya.

Tidak ada field wajib untuk:

- estimasi korban;
- estimasi kebutuhan;
- kondisi akses;
- apakah ada korban membutuhkan bantuan segera;
- manual GPS point.

## 3.3 Incident adalah pusat context

Donation, Volunteer, Aid, Updates, Map, Discussion, Evidence, dan Timeline dapat terhubung ke Incident.

## 3.4 Donation dan Volunteer independen

Satu Incident dapat memiliki:

- Donation saja;
- Volunteer saja;
- keduanya;
- tidak keduanya.

Frontend tidak boleh menampilkan CTA campaign yang tidak aktif.

## 3.5 Duplicate ≠ deleted

Potential Duplicate tetap disimpan dan dapat menjadi evidence.

## 3.6 Related ≠ Duplicate

Related Report menunjukkan kemungkinan hubungan, bukan bukti bahwa report adalah record yang sama.

## 3.7 Forum ≠ Official Update

Forum adalah community discussion.

Official Incident Update adalah informasi resmi NusaCare.

## 3.8 Smart Disaster Engine membantu, bukan mengambil keputusan resmi

Frontend menampilkan:

- suggestion;
- confidence signal;
- recommendation;
- matching result;

tetapi keputusan final tetap dilakukan oleh role berwenang.

## 3.9 Role tidak terlalu banyak

Role final:

1. Guest
2. User
3. NusaCare Officer
4. Partner
5. Super Admin

Fungsi khusus diperoleh melalui permission dan scope.

---

# 4. ROLE & FRONTEND EXPERIENCE

## 4.1 Guest

Platform:
- Public web/mobile experience.

Fokus:
- membaca informasi;
- melihat Disaster Map;
- melihat Incident publik;
- melihat Campaign;
- membaca Forum publik.

Tidak dapat:
- report;
- donate;
- volunteer;
- aid request;
- posting forum.

---

## 4.2 User

Platform:
- Mobile-first app.

Aktivitas:
- Report Disaster;
- Donate;
- Volunteer;
- Aid Request;
- Forum;
- Notification;
- Emergency Alert;
- Disaster Map;
- Activity history;
- Profile.

Bottom navigation:

```text
Home
Explore
Activity
Notifications
Profile
```

---

## 4.3 NusaCare Officer

Platform:
- Operational web dashboard.

Sidebar:

```text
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

Notifications
Profile
Logout
```

Menu tampil berdasarkan permission.

---

## 4.4 Partner

Platform:
- Restricted operational web dashboard.

Sidebar:

```text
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

Notifications
Profile
Logout
```

Menu tampil berdasarkan permission.

---

## 4.5 Super Admin

Platform:
- Governance/admin web dashboard.

Sidebar:

```text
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

Notifications
Profile
Logout
```

---

# 5. FRONTEND INFORMATION ARCHITECTURE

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
│   ├── Explore
│   │   ├── Disaster Map
│   │   ├── Incidents
│   │   ├── Donations
│   │   ├── Volunteers
│   │   └── Forum
│   ├── Activity
│   │   ├── My Reports
│   │   ├── My Volunteer
│   │   ├── My Aid Requests
│   │   └── My Forum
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

# 6. GLOBAL FRONTEND RULES

## 6.1 Global header

Untuk mobile:
- NusaCare logo;
- current page/title when needed;
- notification shortcut;
- back button on child pages.

Untuk dashboard:
- breadcrumb;
- page title;
- scope selector where permitted;
- notification;
- profile menu.

## 6.2 Global status badge

Frontend menggunakan warna/label yang konsisten untuk status.

Contoh:

- Draft
- Pending
- Under Review
- Needs More Information
- Verified
- Rejected
- Active
- In Progress
- Recovery
- Closed
- Delivered
- Received

Jangan membuat istilah UI baru jika sudah ada status bisnis resmi.

## 6.3 Global action pattern

Primary CTA:
- satu action utama.

Secondary:
- edit;
- detail;
- cancel;
- back.

Danger:
- reject;
- remove;
- suspend;
- close.

Destructive action harus memakai confirmation modal.

## 6.4 Loading

Gunakan:
- skeleton untuk page/list;
- spinner untuk button action;
- progress indicator untuk upload.

Tidak boleh mengganti seluruh layar menjadi blank.

## 6.5 Empty state

Setiap list wajib memiliki empty state yang menjelaskan:

- belum ada data;
- filter terlalu sempit;
- belum ada assignment;
- belum ada activity.

## 6.6 Error

Error harus menjelaskan:
- apa yang gagal;
- apakah data sudah tersimpan;
- action yang dapat dicoba ulang.

Contoh:
> Upload gagal. File belum berhasil dikirim. Coba unggah kembali.

## 6.7 Success

Setelah action berhasil:
- toast/snackbar;
- update local state;
- redirect jika flow mengharuskan;
- notification jika event menghasilkan notification.

## 6.8 Unsaved changes

Untuk form panjang:
- warn before leaving;
- save draft jika workflow mendukung;
- jangan kehilangan upload/form input tanpa warning.

---

# 7. AUTHENTICATION SCREENS

## 7.1 Landing / Welcome

Data/content:
- logo;
- headline;
- short mission;
- public incident information;
- campaign preview;
- Disaster Map CTA;
- Forum CTA;
- Login;
- Register.

## 7.2 Register

Fields:
- name;
- email;
- phone;
- password;
- password confirmation.

UX:
1. fill;
2. validate;
3. submit;
4. OTP/email verification;
5. account active;
6. setup profile.

States:
- invalid field;
- email already registered;
- phone already registered;
- OTP wrong;
- OTP expired;
- too many attempts.

## 7.3 Login

Fields:
- email/phone;
- password.

Support:
- show/hide password;
- forgot password;
- login loading;
- account suspended.

## 7.4 Verification

Display:
- masked email/phone;
- OTP input;
- resend;
- countdown;
- error state.

## 7.5 Password reset

Flow:
```text
Forgot Password
→ Input identity
→ Verification
→ New password
→ Success
```

---

# 8. USER MOBILE — HOME

## 8.1 Layout

```text
Top bar
Emergency alert
Quick Actions
Active Disaster
Recommended For You
Latest Official Updates
Bottom Navigation
```

## 8.2 Emergency Alert Card

Data:
- alert title;
- disaster type;
- region;
- urgency;
- short message;
- timestamp;
- CTA View Alert.

Behavior:
- latest unresolved relevant alert appears at top;
- tap opens Alert Detail.

## 8.3 Quick Actions

Buttons:
- Laporkan Bencana;
- Informasi & Transparansi Donasi;
- Jadi Relawan;
- Minta Bantuan.

## 8.4 Active Disaster Card

Data:
- incident title;
- disaster type;
- location;
- status;
- response state;
- image;
- optional campaign indicators.

CTA:
- Lihat Detail.

## 8.5 Recommended For You

Smart recommendation card:
- recommended donation;
- recommended volunteer opportunity;
- relevant incident;
- relevant update.

Data:
- reason/relevance label;
- title;
- related incident;
- current status;
- CTA.

## 8.6 Latest Official Updates

Data:
- incident;
- update title;
- short content;
- time;
- source = official NusaCare.

CTA:
- View Incident.

---

# 9. USER MOBILE — EXPLORE

Explore tabs/sections:

```text
Disaster Map
Active Incidents
Donation Campaigns
Volunteer Opportunities
Forum
```

## 9.1 Active Incidents list

Card:
- image;
- disaster type;
- incident title;
- location;
- status;
- date/time;
- active assistance indicators.

Filters:
- disaster type;
- region;
- status.

Search:
- incident title;
- location.

## 9.2 Donation Campaign list

Card:
- campaign title;
- incident;
- target;
- collected/current progress;
- percentage;
- deadline if any;
- campaign status;
- image.

## 9.3 Volunteer Opportunity list

Card:
- opportunity name;
- incident;
- task;
- skills;
- number needed;
- schedule;
- location;
- application status if user already applied.

## 9.4 Forum

Sections:
- General Forum;
- Incident Discussion.

Card:
- author;
- title/content preview;
- time;
- comments;
- report option;
- related incident if any.

---

# 10. USER MOBILE — DISASTER MAP

## 10.1 Map screen

Elements:
- map;
- marker;
- legend;
- filter;
- search;
- current view/region.

Filters:
- disaster type;
- region;
- status.

## 10.2 Marker popup

Data:
- incident title;
- disaster type;
- region;
- status;
- response indicator.

CTA:
- View Incident.

## 10.3 Map loading/error

Loading:
- skeleton map/loading overlay.

Error:
> Map data could not be loaded.

Fallback:
- list view of incidents.

---

# 11. USER MOBILE — INCIDENT DETAIL

This is the public context page.

Header:
- incident title;
- disaster type;
- status;
- location;
- share button if allowed.

Tabs:

```text
Overview
Donation
Volunteer
Aid
Updates
Discussion
```

## 11.1 Overview

Display:
- incident title;
- disaster type;
- address;
- occurrence date/time;
- public description;
- public impact summary;
- current incident status;
- selected public media;
- current response summary.

Do not expose:
- private reporter data;
- internal moderation notes;
- internal evidence;
- sensitive recipient data.

## 11.2 Donation tab

If active:
- campaign title;
- target;
- collected;
- progress bar;
- purpose;
- official updates;
- transparency summary;
- Donate CTA.

If inactive:
- state:
  - not currently active;
  - not needed;
  - or not yet activated,
depending on server-provided public state.

## 11.3 Volunteer tab

Data:
- opportunity;
- task;
- skill requirement;
- volunteers needed;
- volunteers accepted/remaining if public;
- schedule;
- location;
- safety summary;
- user application status.

CTA:
- Apply.

## 11.4 Aid tab

Display only public-safe data:
- type of aid;
- quantity/need summary;
- request status;
- response status.

Do not display private recipient identity unless explicitly allowed by policy.

## 11.5 Updates tab

Each update:
- timestamp;
- title;
- body;
- author/source label;
- media if available.

## 11.6 Discussion tab

Display:
- post;
- author;
- time;
- comments;
- report action.

Clear label:
> Community Discussion

Do not call it official update.

---

# 12. USER MOBILE — REPORT DISASTER

## 12.1 Entry points

- Home quick action;
- Profile/Activity if appropriate;
- contextual CTA where allowed.

## 12.2 Form

### Section A — Disaster Information

Fields:
1. Disaster Type
2. Date/Time of Event
3. Address / Location Description
4. Event Description
5. Impact / Consequence
6. Photo
7. Video (optional)

### Impact options

- Rumah rusak
- Rumah hancur
- Jalan rusak
- Jembatan rusak
- Fasilitas umum rusak
- Listrik terganggu
- Komunikasi terganggu
- Kendaraan rusak
- Lahan pertanian rusak
- Lainnya

### Explicitly NOT included

- estimated victims;
- estimated needs;
- access condition;
- immediate-victim-needs question;
- manual GPS picker.

## 12.3 Client validation

Required:
- disaster type;
- event date/time;
- address;
- description;
- impact.

Optional:
- photo;
- video.

## 12.4 Media uploader

Show:
- file thumbnail;
- file name;
- size;
- upload progress;
- success/failure;
- remove action.

## 12.5 Preview

Before submit:
- all entered values;
- media preview;
- confirmation that report is based on user's observed information.

CTA:
- Submit Report.

## 12.6 Submission flow

```text
Fill
→ Validate
→ Preview
→ Submit
→ Loading
→ Success
→ My Report Detail
```

Success:
> Laporan berhasil dikirim dan sedang melalui proses screening.

---

# 13. USER MOBILE — MY REPORTS

List card:
- report ID;
- disaster type;
- location;
- date;
- status;
- submitted time.

Filters:
- all;
- screening;
- verification;
- needs more info;
- verified;
- rejected.

## Report Detail

Display:
- submitted data;
- evidence uploaded;
- current status;
- verification message where public;
- requested additional evidence;
- timeline.

If `NEEDS_MORE_INFORMATION`:
CTA:
> Upload Additional Evidence

---

# 14. USER — INFORMASI & TRANSPARANSI DONASI

## Donation Campaign Directory (`/app/donations` & `/campaigns`)

Display:
- campaign card with disaster category, location, status, banner image;
- collected amount, target amount, clamped progress bar (<= 100%), and donor count;
- search and status/disaster filters;
- CTA: Lihat Detail Kampanye (no direct payment or checkout flow).

## Donation Campaign Detail & Transparency (`/app/donations/:id` & `/campaigns/:id`)

Display:
- campaign title, disaster type, affected location, status, and period;
- condition & community needs description, beneficiary description, and purpose;
- target amount, collected amount, achievement percentage, donor count, clamped progress bar;
- breakdown of needs (`needsBreakdown`);
- campaign update timeline (`updates`);
- fund allocation summary & details (`allocations`);
- fund usage report (`usages`) and documentation/receipts (or explicit notice `Laporan penggunaan dana belum tersedia` when absent).

No checkout, nominal input, QRIS/VA payment, or personal transaction history is displayed to User.

---

# 15. USER — TRANSPARANSI DANA PENGGANTI MY DONATIONS

*(Use Case pembayaran donasi langsung dan riwayat transaksi donasi pribadi untuk aktor User telah dihapus dan digantikan sepenuhnya oleh halaman Informasi & Transparansi Kampanye Donasi di atas.)*

---

# 16. USER MOBILE — VOLUNTEER

## 16.1 Volunteer Opportunity Detail

Display:
- incident;
- opportunity title;
- task;
- description;
- skills;
- volunteers needed;
- schedule;
- location;
- instructions;
- safety information;
- current application status.

CTA:
- Apply.

## 16.2 Application form

Use volunteer profile data:
- skill;
- experience;
- availability;
- preferred task;
- qualification where applicable.

Allow user to update profile before submission.

## 16.3 Application status

States:
- Pending;
- Approved;
- Rejected;
- Waitlisted.

Each state needs an explanatory message.

---

# 17. USER MOBILE — VOLUNTEER ASSIGNMENT

After approval:

Display:
- assignment ID;
- incident;
- opportunity;
- task;
- location;
- date/time;
- coordinator;
- team;
- safety instructions;
- attendance state.

Actions:
- Check In;
- Check Out;
- view assignment;
- report issue if workflow provides it.

Lifecycle display:

```text
Assigned
→ Checked In
→ In Progress
→ Completed
```

No-show:
- show separate status.

---

# 18. USER MOBILE — AID REQUEST

## 18.1 Create Aid Request

Fields:
- related incident, if known;
- request type;
- quantity;
- location/address;
- urgency;
- description;
- attachment if required.

## 18.2 Request Type

Must use configured Aid Categories from system master data.

## 18.3 Request Detail

Show:
- request type;
- quantity;
- location summary;
- urgency;
- description;
- status;
- timeline;
- fulfillment/tracking if available.

Lifecycle UI:

```text
Submitted
→ Under Review
→ Verified
→ Matched
→ Assigned
→ In Delivery
→ Delivered
→ Received
```

Alternative:
- Rejected;
- Cancelled;
- Expired;
- Unable to Fulfill.

---

# 19. USER MOBILE — AID TRACKING

Tracking screen:

```text
Donation
→ Funds Allocated
→ Goods Procured
→ Prepared
→ Dispatched
→ In Transit
→ Arrived
→ Delivered
→ Received
```

Data per event:
- event label;
- timestamp;
- location if safe/public;
- actor/source label;
- note;
- proof/media if public.

---

# 20. USER MOBILE — NOTIFICATIONS

Notification list data:
- category;
- title;
- short message;
- timestamp;
- read/unread;
- deep-link target.

Categories:
- Report
- Donation
- Volunteer
- Aid
- Incident
- Emergency

Behavior:
- tap notification;
- mark read;
- navigate to source object;
- archive if supported.

Notification is not the source of truth. Source module remains authoritative.

---

# 21. USER MOBILE — PROFILE

Sections:

```text
Personal Information
Volunteer Profile
My Activity
Settings
Privacy & Security
Logout
```

## Personal Information

Display/edit:
- name;
- profile photo;
- email;
- phone;
- address/profile area.

## Volunteer Profile

Display/edit:
- skills;
- experience;
- availability;
- preferred tasks;
- qualification where applicable.

---

# 22. GENERAL FORUM FRONTEND

## 22.1 General Forum

List:
- post title;
- author;
- time;
- comment count;
- content preview.

Detail:
- author;
- timestamp;
- content;
- media if available;
- comments;
- report action.

Create Post:
- title;
- content;
- attachment if supported;
- submit.

## 22.2 Incident Discussion

Same structure but always displays:
- incident title;
- linked incident;
- discussion label.

The UI must not imply that community content is official information.

---

# 23. NUSACARE OFFICER — DASHBOARD

Platform:
- Desktop/web first.

## 23.1 Header

Display:
- NusaCare logo;
- page title;
- breadcrumbs;
- notification;
- profile;
- current scope where relevant.

## 23.2 Operational Cards

Cards:
1. Active Incidents
2. Pending Verification
3. Active Donation
4. Active Volunteer
5. Pending Aid Requests
6. Field Tasks

Each card:
- count;
- trend/context if API provides;
- click → filtered list.

Do not invent unsupported KPI percentages.

## 23.3 Operational Queue

Sections:
- Reports needing review;
- Incidents needing assessment;
- Aid requests needing action;
- Field tasks pending.

Each row:
- ID;
- type;
- location;
- age/wait time if provided;
- priority;
- status;
- action.

## 23.4 Recent Activity

Rows:
- timestamp;
- actor;
- action;
- object;
- status.

## 23.5 Smart Insights

Cards:
- potential duplicate cluster;
- related reports;
- corroborating evidence signal;
- recommended volunteer match;
- attention/recommendation.

Each smart insight:
- explanation;
- confidence/signal if provided;
- View Context CTA.

---

# 24. OFFICER — REPORTS

## 24.1 List

Tabs:
- All Reports
- Pending Review
- Need More Information
- Verified
- Rejected

Table columns:
- Report ID
- Disaster Type
- Location
- Submitted At
- Status
- Matching Signal
- Assigned/Queue
- Action

Filters:
- disaster type;
- region;
- date;
- status;
- matching signal.

Search:
- report ID;
- address;
- reporter where authorized.

## 24.2 Report Detail

Sections:
1. Reporter
2. Disaster Information
3. Impact
4. Uploaded Evidence
5. Automated Screening
6. Potential Duplicate
7. Related Reports
8. Corroborating Evidence
9. Verification History
10. Timeline/Audit where permitted

Primary actions:
- Verify
- Request More Information
- Reject

### Verify modal

Show:
- report summary;
- evidence summary;
- confirmation;
- optional note if workflow supports.

### Request More Information modal

Field:
- reason/request;
- evidence requested;
- deadline if supplied by workflow.

### Reject modal

Field:
- rejection reason;
- confirmation.

---

# 25. OFFICER — INCIDENTS

## 25.1 Incident List

Tabs:
- All;
- Active;
- Recovery;
- Closed.

Table columns:
- Incident ID
- Title
- Disaster Type
- Region
- Status
- Priority
- Donation status
- Volunteer status
- Aid status
- Last Update
- Action

Filters:
- disaster type;
- region;
- status;
- priority;
- assistance type.

## 25.2 Incident Detail

Locked tabs:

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

### Overview data
- incident ID;
- title;
- disaster type;
- address/location;
- occurrence time;
- status;
- priority;
- responsible officer;
- regional scope;
- source reports;
- current response summary.

### Assessment tab
- current assessment;
- impact;
- needs;
- priority;
- assessment version/history;
- reassessment status.

### Donation tab
- campaigns;
- current amount;
- target;
- fund state;
- campaign status.

### Volunteer tab
- opportunities;
- needed;
- applications;
- matching;
- assignments.

### Aid tab
- request count;
- verification;
- fulfillment;
- tracking.

### Map tab
- incident location;
- related incident context if permitted.

### Updates
- draft;
- published;
- history.

### Discussion
- incident forum.

### Evidence
- source reports;
- photos;
- videos;
- partner/field evidence.

### Timeline
- status changes;
- key workflow events;
- official updates;
- campaign changes;
- response milestones.

---

# 26. OFFICER — ASSESSMENTS

List tabs:
- Pending Assessment;
- In Progress;
- Completed;
- Reassessment.

Table:
- Incident ID;
- Incident;
- Region;
- Priority;
- Assigned;
- Created;
- Last Updated;
- Status.

## Assessment detail

Sections:
### Impact
- affected people;
- displaced people;
- infrastructure;
- housing;
- public facilities;
- other observations.

### Needs
- category;
- quantity;
- unit;
- priority;
- fulfillment state.

### Response decision
- Donation YES/NO;
- Volunteer YES/NO;
- Aid Request channel YES/NO;
- Emergency Alert YES/NO.

### History
- assessment version;
- author;
- timestamp.

---

# 27. OFFICER — DONATIONS

## 27.1 Campaigns

Tabs:
- Draft
- Pending Approval
- Active
- Closing
- Closed

Table:
- Campaign ID
- Campaign title
- Incident
- Target
- Collected
- Progress
- Start
- End
- Status
- Action

## 27.2 Campaign Detail

Data:
- campaign title;
- linked incident;
- description;
- target;
- collected;
- progress;
- purpose;
- beneficiary description;
- dates;
- approval status;
- current status.

Actions:
- create;
- edit;
- activate;
- pause if supported;
- close.

## 27.3 Transactions

Table:
- Donation ID
- Donor display identity as permitted
- Campaign
- Incident
- Amount
- Payment Method
- Transaction Reference
- Timestamp
- Status

Filters:
- campaign;
- incident;
- date;
- status.

## 27.4 Fund Management

Tables:
### Allocation
- category;
- allocated;
- remaining.

### Usage
- date;
- category;
- amount;
- description;
- responsible officer;
- evidence status.

## 27.5 Transparency

Display:
- target;
- collected;
- allocated;
- used;
- remaining/disposition if applicable;
- selected evidence;
- public transparency state.

---

# 28. OFFICER — VOLUNTEERS

## 28.1 Campaigns

Table:
- Opportunity ID
- Incident
- Task
- Skill
- Needed
- Applied
- Approved
- Remaining
- Schedule
- Status

## 28.2 Applications

Table:
- Applicant;
- Incident;
- Opportunity;
- Skills;
- Availability;
- Applied At;
- Status.

Actions:
- Approve;
- Reject;
- Waitlist.

## 28.3 Matching

Display:
- opportunity;
- required skill;
- recommended users;
- match signal;
- reason;
- availability.

Smart matching is recommendation only.

## 28.4 Assignments

Table:
- Assignment ID;
- Volunteer;
- Incident;
- Task;
- Schedule;
- Team;
- Check-in;
- Check-out;
- Status.

## 28.5 Volunteer History

Display:
- user;
- assignment;
- task;
- incident;
- completion;
- attendance/no-show.

---

# 29. OFFICER — AID MANAGEMENT

## 29.1 Aid Requests

Table:
- Request ID;
- Incident;
- Request type;
- Quantity;
- Location;
- Urgency;
- Created;
- Status.

## 29.2 Verification

Detail:
- request data;
- incident context;
- supporting attachment;
- requester information according to permission;
- verification action.

## 29.3 Matching

Display:
- request;
- needed item;
- available aid source;
- current fulfillment state;
- assigned source.

## 29.4 Distribution

Display:
- request;
- aid item;
- quantity;
- partner/volunteer;
- destination;
- schedule;
- delivery status.

## 29.5 Tracking

Timeline:
- Planned;
- Preparing;
- Dispatched;
- In Transit;
- Arrived;
- Delivered;
- Received;
- Issue Reported.

---

# 30. OFFICER — FIELD OPERATIONS

Tabs:
- Tasks
- Active Tasks
- Completed
- Field Reports

Task row:
- Task ID;
- Incident;
- task type;
- assignee;
- scheduled time;
- priority;
- status.

Task detail:
- objective;
- incident context;
- assignee;
- schedule;
- location;
- instructions;
- evidence requirement;
- submitted result.

Field Report:
- narrative;
- images/videos;
- timestamp;
- submitter;
- relation to incident.

---

# 31. OFFICER — DISASTER MAP

Dashboard map:
- all visible incidents within scope;
- marker clustering;
- disaster type filters;
- status filters;
- region filters;
- operational condition.

Click marker:
- incident summary drawer;
- open Incident CTA.

---

# 32. OFFICER — EMERGENCY ALERTS

Tabs:
- Active;
- Draft;
- Scheduled;
- Resolved;
- Alert History.

Table:
- Alert ID;
- Incident;
- Title;
- Region;
- Urgency;
- Status;
- Created;
- Sent;
- Action.

Alert form:
- related incident;
- alert title;
- message;
- target area;
- urgency;
- schedule if supported;
- supporting update/context.

Preview:
- mobile notification card;
- title;
- message;
- target label.

Actions:
- save draft;
- publish;
- update;
- resolve.

---

# 33. OFFICER — INCIDENT UPDATES

Tabs:
- Draft;
- Published;
- History.

Form:
- incident;
- title;
- content;
- media;
- publish state.

List:
- update ID;
- incident;
- title;
- author;
- published time;
- status.

---

# 34. OFFICER — FORUM MODERATION

Tabs:
- Reported Posts;
- Reported Comments;
- Hidden Content;
- Moderation History.

Table:
- report ID;
- content;
- reporter;
- reason;
- created;
- status.

Detail:
- original content;
- reporting reason;
- author;
- related incident;
- prior moderation actions.

Actions:
- Keep;
- Hide;
- Remove;
- Escalate where workflow supports it.

---

# 35. OFFICER — ANALYTICS

Tabs:
- Incident Analytics;
- Verification Analytics;
- Donation Analytics;
- Volunteer Analytics;
- Aid Analytics;
- Response Analytics.

## Incident Analytics

Display:
- incident count;
- disaster type distribution;
- geographic distribution;
- active/recovery/closed;
- duration.

## Verification Analytics

Display:
- report volume;
- turnaround;
- rejected;
- more-info rate;
- duplicate/related pattern.

## Donation Analytics

Display:
- target;
- collected;
- usage;
- completion;
- campaign duration.

## Volunteer Analytics

Display:
- required;
- applications;
- acceptance;
- assignments;
- completion;
- no-show.

## Aid Analytics

Display:
- requests;
- verified;
- fulfilled;
- pending;
- delivery duration.

## Response Analytics

Show:
- report → verification time;
- verification → assessment;
- assessment → campaign/response;
- response completion.

Analytics must respect officer scope.

---

# 36. PARTNER FRONTEND

## 36.1 Partner Dashboard

Cards/queue:
- Assigned Incidents;
- Pending Verification;
- Assessment Tasks;
- Volunteer Assignments;
- Aid Distribution Tasks;
- Pending Field Updates.

Each item:
- incident;
- task;
- due/time;
- status;
- action.

## 36.2 Assigned Incidents

Table:
- Incident ID;
- Incident;
- role/assignment;
- scope;
- task;
- status;
- last update.

Incident detail is restricted to partner's assignment/scope.

## 36.3 Verification

List:
- incident/report;
- evidence count;
- assignment status;
- due;
- result status.

Detail:
- report;
- evidence;
- related reports;
- action available based on permission.

## 36.4 Assessment

Form/data:
- impact;
- needs;
- priority;
- evidence;
- field observations.

## 36.5 Volunteers

Based on permission:
- opportunities;
- volunteer supply;
- assignments;
- coordination.

## 36.6 Aid & Distribution

Data:
- task;
- aid item;
- quantity;
- destination;
- schedule;
- status;
- proof.

## 36.7 Field Updates

Form:
- incident;
- update;
- timestamp;
- media;
- field status.

---

# 37. SUPER ADMIN FRONTEND

## 37.1 Admin Dashboard

Sections:
- platform-wide incident summary;
- account status;
- officer status;
- partner onboarding;
- global activity;
- system/security alerts where available;
- global analytics summary.

Do not duplicate the Officer operational queue unnecessarily.

## 37.2 Users

Tabs:
- All Users;
- Active;
- Suspended.

Table:
- user;
- contact;
- account status;
- joined;
- activity summary if permitted;
- action.

## 37.3 NusaCare Officers

Tabs:
- All;
- Active.

Table:
- officer;
- region/scope;
- permissions summary;
- status;
- action.

Detail:
- identity;
- permission;
- scope;
- assigned operational roles/functions;
- status.

## 37.4 Partners

Tabs:
- All;
- Pending Verification;
- Active;
- Suspended.

Table:
- organization;
- type;
- region;
- status;
- permissions;
- action.

Partner detail:
- organization information;
- verification;
- permissions;
- scope;
- assigned work.

## 37.5 Roles & Permissions

Screen sections:
- Roles;
- Permission list;
- role-permission assignment.

Final roles:
- Guest;
- User;
- NusaCare Officer;
- Partner;
- Super Admin.

Do not create operational sub-roles in the role list.

## 37.6 Scope Management

Display:
- entity;
- permission;
- scope type;
- scope value;
- active state.

Scope types:
- National;
- Province;
- Regency/City;
- Incident;
- Campaign;
- Assignment.

## 37.7 Incidents

Platform-wide table:
- Incident ID;
- title;
- type;
- region;
- priority;
- status;
- current response;
- created;
- updated.

Administrative detail:
- timeline;
- audit;
- access/assignment metadata.

## 37.8 Campaigns

Two sections:

```text
Donation
Volunteer
```

Campaign table:
- campaign;
- incident;
- owner;
- target/need;
- status;
- dates.

## 37.9 Global Analytics

Same logical domains as Officer Analytics, but platform-wide.

## 37.10 Master Data

Frontend CRUD for:
- Disaster Types;
- Impact Types;
- Aid Categories;
- Volunteer Skills;
- Region/Location;
- Campaign Categories;
- Other configured values.

Each list:
- name;
- status;
- created;
- updated;
- action.

## 37.11 Audit Log

Table:
- timestamp;
- actor;
- role;
- action;
- object type;
- object ID;
- result.

Detail:
- old value where available;
- new value where available;
- actor metadata according to policy.

## 37.12 System Settings

Sections:
- General;
- Notification;
- Security;
- File Upload;
- Verification Rules;
- Campaign Rules;
- Maintenance.

## 37.13 Security

Display:
- suspicious activity;
- account lock;
- session/security settings;
- rate limit configuration;
- platform security status according to available backend data.

---

# 38. FRONTEND ROUTING & ACCESS GUARDS

## 38.1 Public routes

Examples:

```text
/
 /map
 /incidents
 /campaigns
 /forum
 /login
 /register
```

## 38.2 User routes

```text
/app
/app/explore
/app/map
/app/incidents/:id
/app/incidents/:id/donation
/app/incidents/:id/volunteer
/app/incidents/:id/aid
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

## 38.3 Officer routes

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

## 38.4 Partner routes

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

## 38.5 Super Admin routes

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

Frontend must never rely on route hiding only. The backend must remain authority.

---

# 39. CLIENT-SIDE AUTHORIZATION

The frontend must implement three UI checks:

```text
Role
 ↓
Permission
 ↓
Scope
```

## 39.1 Role Guard

Example:
- User cannot access `/officer`;
- Partner cannot access `/admin`;
- Officer cannot access `/admin`.

## 39.2 Permission Guard

Example:
Officer without `report.verify`:
- cannot see Verify button.

Officer without `forum.moderate`:
- cannot see moderation actions.

## 39.3 Scope Guard

Example:
Officer with Verification permission for West Java:
- can see/process West Java objects;
- cannot act on East Java objects.

## 39.4 UX when denied

Do not silently fail.

Show:
> You don't have permission to access this action.

---

# 40. FORM STATE STANDARD

All forms should support:

```text
Idle
→ Editing
→ Validating
→ Submitting
→ Success
```

Error branch:

```text
Submitting
→ Validation Error
or
→ Server Error
```

Save/cancel:
- confirm before losing unsaved data.

---

# 41. TABLE STANDARD FOR WEB DASHBOARD

Every operational table should support as applicable:

- search;
- filter;
- sort;
- pagination;
- row action;
- bulk selection only if workflow supports it;
- column visibility only if needed;
- empty state;
- loading state;
- error state.

Do not add bulk actions merely for convenience unless business process permits them.

---

# 42. DETAIL PAGE STANDARD

Every operational object detail page should have:

1. Header
2. Status
3. Primary identifier
4. Summary
5. Context
6. Main information
7. Related objects
8. Timeline/history
9. Available actions
10. Permission/scope-aware controls

---

# 43. DATA DISPLAY PRINCIPLES

## 43.1 Public-safe data

Guest/User can see only data marked public.

Potentially sensitive:
- reporter contact;
- recipient identity;
- internal evidence;
- internal moderation notes;
- private finance records;
- internal confidence/system signals.

These are not exposed unless policy/permission allows.

## 43.2 Internal data

Officer/Partner sees information based on permission and scope.

## 43.3 Governance data

Super Admin sees platform-level data subject to security/privacy rules.

---

# 44. MAIN FRONTEND BUSINESS FLOWS

# 44.1 Report Disaster Flow

```text
User
→ Home
→ Laporkan Bencana
→ Fill Form
→ Client Validation
→ Preview
→ Submit
→ Loading
→ Success
→ My Report
→ Screening
```

If upload fails:
```text
Upload Error
→ Retry
→ Continue
```

If duplicate suspected:
```text
Submitted
→ Screening
→ Potential Duplicate
→ User still receives report ID/status
→ Officer reviews
```

Frontend must not tell the user:
> “Your report is a confirmed duplicate”

unless backend gives a final user-facing state.

---

# 44.2 Verification Flow

```text
Officer
→ Reports
→ Pending Review
→ Report Detail
→ Review Evidence
→ Review Matching
→ Decision
```

Branch:
```text
Verify
→ Incident Created
→ User Notification

Need More Info
→ Request Evidence
→ User Notification
→ User Uploads
→ Verification Reopens

Reject
→ Report Closed
→ User Notification
```

---

# 44.3 Incident Flow

```text
Verified Report
→ Incident
→ Assessment
→ Response Decision
→ Active Response
→ Updates/Tracking
→ Recovery
→ Closure Review
→ Closed
→ Final Transparency
```

Frontend must always show current stage clearly.

---

# 44.4 Donation Flow

```text
Incident
→ Donation Campaign Active
→ User opens campaign
→ Reviews purpose
→ Enters amount
→ Payment
→ Result
→ Donation History
→ Campaign progress updates
→ Transparency
```

Payment states:
- Pending;
- Success/Paid;
- Failed;
- Expired;
- Refunded/Cancelled where applicable.

---

# 44.5 Volunteer Flow

```text
Incident
→ Volunteer Campaign
→ Opportunity
→ User reviews requirements
→ Apply
→ Pending
→ Approved/Rejected/Waitlisted
→ Assignment
→ Check-in
→ In Progress
→ Check-out
→ Completed
```

Smart matching may recommend opportunities but does not replace approval.

---

# 44.6 Aid Request Flow

```text
User/authorized requester
→ Aid Request
→ Submit
→ Under Review
→ Verified
→ Matched
→ Assigned
→ In Delivery
→ Delivered
→ Received
```

---

# 44.7 Aid Tracking Flow

```text
Funds/Resource
→ Allocated
→ Procured
→ Prepared
→ Dispatched
→ In Transit
→ Arrived
→ Delivered
→ Received
```

Frontend should render this as a visual timeline.

---

# 44.8 Emergency Alert Flow

```text
Verified Incident/Official Update
→ Officer creates/approves alert
→ Target defined
→ Sent
→ User receives
→ Alert opened
→ Updated
→ Resolved
```

User sees:
- title;
- urgency;
- incident;
- target context;
- message;
- timestamp;
- action.

---

# 44.9 Forum Flow

```text
User
→ Forum
→ Create Post
→ Submit
→ Published
→ Community Discussion
```

Report moderation:

```text
User reports content
→ Moderation Queue
→ Officer reviews
→ Keep / Hide / Remove
→ Moderation History
```

---

# 44.10 Field Operation Flow

```text
Incident
→ Create Field Task
→ Assign Officer/Partner
→ Task accepted
→ Field activity
→ Upload evidence
→ Submit
→ Review
→ Incident timeline updated
```

---

# 44.11 Incident Closure Flow

Before showing closure completion UI:

Frontend should display checklist returned by backend, for example:
- response completed;
- campaigns closed/handled;
- aid requests handled or transferred;
- volunteer operations completed;
- final data ready;
- transparency report ready.

Then:

```text
Recovery
→ Closure Review
→ Closed
→ Final Transparency Report
```

---

# 45. NOTIFICATION DEEP-LINK RULE

Every actionable notification should point to its source object.

Examples:

```text
“Your report needs more information”
→ /app/reports/:id

“You were approved as volunteer”
→ /app/volunteer/:id

“Donation successful”
→ /app/donations/:id

“Incident updated”
→ /app/incidents/:id

“Emergency Alert”
→ /app/alerts/:id
```

If the object is no longer accessible:
- show safe fallback;
- explain that the resource is unavailable.

---

# 46. RESPONSIVE DESIGN

## Mobile

Primary for User.

Requirements:
- single-column;
- bottom navigation;
- sticky CTA when necessary;
- cards instead of tables;
- map optimized for touch;
- modal becomes bottom sheet where appropriate.

## Tablet

- two-column adaptive layout;
- bottom navigation may remain.

## Desktop

For operational dashboards:
- fixed sidebar;
- data table;
- multi-panel detail;
- filters;
- side drawer.

---

# 47. ACCESSIBILITY REQUIREMENTS

Minimum:
- keyboard navigation;
- visible focus state;
- semantic labels;
- adequate text contrast;
- form labels;
- error messages associated with inputs;
- screen-reader labels for icons;
- not relying only on color to indicate status;
- map information also available as list where practical;
- confirmation for destructive actions.

---

# 48. MEDIA UPLOAD UX

Used by:
- Report;
- Evidence;
- Assessment;
- Field Updates;
- Incident Updates;
- Aid proof;
- Forum if allowed.

Component states:
1. Empty
2. Selecting
3. Uploading
4. Uploaded
5. Failed
6. Removing

Display:
- thumbnail;
- file name;
- type;
- size;
- progress;
- retry;
- remove.

---

# 49. SEARCH & FILTER UX

Common filters:

### Incident
- type;
- region;
- status;
- priority.

### Report
- type;
- region;
- status;
- screening result.

### Donation
- campaign;
- status;
- date;
- incident.

### Volunteer
- task;
- skill;
- status;
- incident;
- schedule.

### Aid
- category;
- urgency;
- status;
- incident.

### User/Admin
- account status;
- role;
- scope.

Filters must be:
- clearable;
- displayed as active chips;
- reflected in URL on web dashboards where useful.

---

# 50. FRONTEND DATA CONTRACT EXPECTATIONS

Frontend components should consume data using stable object shapes.

## Report view model

```text
id
disasterType
occurredAt
address
description
impacts[]
media[]
status
screening
matching
verification
timeline[]
```

## Incident view model

```text
id
title
disasterType
address
occurredAt
status
priority
publicDescription
impactSummary
assessment
donationSummary
volunteerSummary
aidSummary
updates[]
discussionSummary
mapLocation
evidenceSummary
timeline[]
```

## Donation Campaign view model

```text
id
incidentId
title
description
targetAmount
collectedAmount
progress
purpose
beneficiaryDescription
startDate
endDate
status
transparencySummary
```

## Volunteer Opportunity view model

```text
id
incidentId
title
task
skills[]
needed
applied
approved
schedule
location
status
userApplicationStatus
```

## Aid Request view model

```text
id
incidentId
requestType
quantity
location
urgency
description
status
tracking[]
```

Frontend must tolerate missing optional fields without breaking layout.

---

# 51. FRONTEND STATE MANAGEMENT

Recommended state domains:

```text
Auth State
User Profile State
Permission/Scope State
Notification State
Report State
Incident State
Assessment State
Donation State
Volunteer State
Aid State
Forum State
Map State
Analytics State
Admin State
```

## Cache/invalidation principle

After mutation:
- update local view only when safe;
- otherwise refetch authoritative source.

Examples:
- successful donation → refresh donation detail/campaign progress;
- volunteer approval → refresh application;
- report verification → refresh report + incident;
- aid delivered → refresh tracking timeline.

---

# 52. FRONTEND PERFORMANCE REQUIREMENTS

- lazy-load heavy dashboard modules;
- paginate large tables;
- virtualize long lists where necessary;
- compress/resize image previews;
- avoid loading all map incidents at once;
- use marker clustering;
- debounce search;
- preserve filter state;
- cache read-heavy public data appropriately.

---

# 53. SECURITY UX REQUIREMENTS

Frontend should:
- never show private data unless allowed;
- never trust client-only role checks;
- clear sensitive state on logout;
- protect tokens according to platform architecture;
- avoid exposing internal error stack;
- mask sensitive values where required;
- confirm destructive action;
- show permission errors clearly.

---

# 54. ERROR STATES BY MODULE

## Report
- invalid address;
- upload failure;
- duplicate submit;
- server error.

## Donation
- payment failed;
- payment pending;
- campaign closed;
- invalid amount.

## Volunteer
- opportunity full;
- application already submitted;
- schedule conflict if backend returns it;
- assignment unavailable.

## Aid
- invalid request;
- request no longer active;
- unable to fulfill.

## Map
- map load failure;
- geocoded location unavailable;
- no incident found.

## Dashboard
- partial data unavailable;
- module error;
- permission denied.

---

# 55. EMPTY STATES BY MODULE

Examples:

### Reports
> Belum ada laporan.

### Pending Verification
> Tidak ada laporan yang menunggu verifikasi.

### Donation
> Belum ada campaign donation aktif.

### Volunteer
> Belum ada volunteer opportunity yang sesuai.

### Aid
> Belum ada aid request.

### Forum
> Belum ada diskusi.

### Notifications
> Semua notifikasi sudah dibaca.

### Incident
> Belum ada incident pada scope/filter ini.

Empty state must not look like a system error.

---

# 56. FRONTEND QA REQUIREMENTS

Setiap screen harus diuji minimal untuk:

### Permission
- Guest;
- User;
- Officer without permission;
- Officer with permission;
- Partner without permission;
- Partner with permission;
- Super Admin.

### Scope
- in-scope object;
- out-of-scope object.

### State
- loading;
- empty;
- success;
- error;
- pending;
- closed.

### Responsive
- mobile;
- tablet;
- desktop.

### Forms
- valid;
- invalid;
- missing required;
- upload fail;
- duplicate submit;
- network failure.

### Navigation
- back;
- deep link;
- refresh;
- expired session.

---

# 57. FRONTEND ACCEPTANCE CRITERIA — GLOBAL

A feature dianggap siap apabila:

1. screen dapat diakses hanya oleh actor yang sesuai;
2. permission/scope diterapkan pada CTA dan data;
3. semua data utama business object ditampilkan;
4. lifecycle state dapat divisualisasikan;
5. loading/empty/error tersedia;
6. action success memberikan feedback;
7. destructive action memerlukan confirmation;
8. deep link notification berfungsi;
9. mobile/desktop layout sesuai platform;
10. tidak ada fitur yang menjadi orphan tanpa parent context.

---

# 58. FRONTEND ACCEPTANCE CRITERIA — REPORT

- User dapat membuat Report dengan field yang benar;
- tidak ada field korban/kebutuhan/GPS manual yang tidak disepakati;
- upload foto/video memiliki state;
- preview sebelum submit tersedia;
- status Report terlihat di Activity;
- Needs More Information dapat men-trigger additional evidence flow;
- Report Detail menampilkan status dan timeline.

---

# 59. FRONTEND ACCEPTANCE CRITERIA — INCIDENT

- Verified Report dapat ditelusuri ke Incident;
- Incident memiliki semua tab yang dikunci;
- Donation/Volunteer hanya muncul jika aktif;
- Assessment terlihat sesuai permission;
- official updates terpisah dari discussion;
- timeline tersedia;
- public/private fields dipisahkan.

---

# 60. FRONTEND ACCEPTANCE CRITERIA — DONATION

- campaign detail menampilkan target dan progress;
- donor dapat mengisi nominal;
- payment states dapat ditampilkan;
- history tersedia;
- transparency dapat diakses;
- campaign closed tidak menampilkan Donate CTA aktif.

---

# 61. FRONTEND ACCEPTANCE CRITERIA — VOLUNTEER

- opportunity menunjukkan requirement;
- user dapat apply;
- status aplikasi terlihat;
- approval/assignment terlihat;
- check-in/check-out terlihat jika applicable;
- matching ditampilkan sebagai recommendation, bukan final decision.

---

# 62. FRONTEND ACCEPTANCE CRITERIA — AID

- request dapat dibuat oleh actor yang sesuai;
- status lifecycle terlihat;
- tracking timeline terlihat;
- private recipient information tidak bocor;
- terminal states ditangani.

---

# 63. FRONTEND ACCEPTANCE CRITERIA — OFFICER

- dashboard menampilkan operational queues;
- Reports mendukung verification;
- Incidents menjadi operational context;
- Assessment terhubung ke response decision;
- Donations terhubung ke Incident;
- Volunteers terhubung ke Incident;
- Aid terhubung ke Incident;
- Field Operations memiliki task lifecycle;
- Alerts dan official updates terpisah;
- Analytics mengikuti scope.

---

# 64. FRONTEND ACCEPTANCE CRITERIA — PARTNER

- partner hanya melihat assigned/scope data;
- permission-specific menus bekerja;
- assigned incident dapat dibuka;
- verification/assessment/distribution flow mengikuti assignment;
- field update dapat dikirim sesuai permission.

---

# 65. FRONTEND ACCEPTANCE CRITERIA — SUPER ADMIN

- user/officer/partner management tersedia;
- role list tetap lima role;
- permission dan scope dapat dikelola;
- master data tersedia;
- global analytics tersedia;
- audit log dapat dibaca;
- system/security settings tersedia.

---

# 66. LOCKED NAVIGATION SUMMARY

## User

```text
Home
Explore
Activity
Notifications
Profile
```

## Officer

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

## Partner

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

## Super Admin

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

# 67. FINAL FRONTEND BUSINESS MAP

```text
                    NUSACARE FRONTEND
                            │
          ┌─────────────────┴─────────────────┐
          │                                   │
       USER APP                         OPERATIONAL WEB
          │                                   │
   ┌──────┼────────┐            ┌─────────────┼─────────────┐
   │      │        │            │             │             │
 Report Donate Volunteer     Officer       Partner     Super Admin
   │      │        │            │             │             │
   └──────┼────────┘            └──────┬──────┴─────────────┘
          │                            │
          ▼                            ▼
       INCIDENT  ←───────────────── Operations
          │
       ASSESSMENT
          │
   ┌──────┼─────────────┐
   │      │             │
Donation Volunteer   Aid Request
   │      │             │
Funds  Assignment   Fulfillment
   └──────┼─────────────┘
          │
      Aid Tracking
          │
 Official Updates
          │
   Emergency Alert
          │
       Recovery
          │
       Closed
          │
 Final Transparency
          │
      Analytics
```

---

# 68. FINAL LOCKED FRONTEND PRINCIPLES

1. Frontend tidak mengubah business process NusaCare.
2. Incident tetap menjadi pusat context.
3. User menggunakan satu account untuk Report, Donation, Volunteer, Aid Request, dan Forum.
4. User mobile menggunakan bottom navigation lima tab.
5. Officer, Partner, dan Super Admin menggunakan web dashboard dengan sidebar masing-masing.
6. Role tetap lima: Guest, User, NusaCare Officer, Partner, Super Admin.
7. Operational sub-functions menggunakan permission, bukan role baru.
8. Permission selalu dibatasi scope.
9. Report form tidak menanyakan data korban/kebutuhan yang belum tentu diketahui reporter.
10. Report Matching membedakan Potential Duplicate dan Related Report.
11. Duplicate report tidak dihapus dan tetap dapat menjadi evidence.
12. Corroborating Evidence muncul dalam verification context, bukan sidebar global.
13. Smart Disaster Engine bekerja sebagai intelligence layer dan tidak menjadi menu global.
14. Donation dan Volunteer campaign hanya berasal dari Incident yang telah diverifikasi dan dinilai kebutuhannya.
15. Donation dan Volunteer dapat aktif secara independen.
16. Aid Request adalah proses berbeda dari Report.
17. Official Incident Update terpisah dari Forum.
18. Disaster Map menggunakan data lokasi yang diproses sistem; user tidak perlu manual GPS.
19. Emergency Alert hanya berasal dari sumber yang berwenang.
20. Notification mempunyai deep link tetapi bukan source of truth.
21. Analytics membaca data operasional dan mengikuti scope.
22. Audit trail dan status lifecycle harus selalu dapat ditelusuri pada object yang relevan.
23. Setiap screen wajib mempunyai loading, empty, error, success, dan permission state yang sesuai.
24. Tidak boleh ada orphan feature: setiap fitur harus memiliki actor, parent context, permission, lifecycle, dan output yang jelas.
25. Tidak boleh menambah role, menu, atau fitur baru di luar baseline yang sudah dikunci tanpa keputusan requirement baru.

---

# 69. DEFINITION OF DONE — FRONTEND BASELINE

Frontend NusaCare dianggap mencapai baseline apabila seluruh pengalaman berikut sudah tersedia:

```text
AUTH
→ LOGIN / REGISTER

USER
→ HOME
→ EXPLORE
→ DISASTER MAP
→ INCIDENT
→ REPORT
→ DONATION
→ VOLUNTEER
→ AID REQUEST
→ FORUM
→ ACTIVITY
→ NOTIFICATION
→ PROFILE

OFFICER
→ DASHBOARD
→ REPORTS
→ INCIDENTS
→ ASSESSMENTS
→ DONATIONS
→ VOLUNTEERS
→ AID
→ FIELD OPERATIONS
→ MAP
→ ALERTS
→ UPDATES
→ MODERATION
→ ANALYTICS

PARTNER
→ DASHBOARD
→ ASSIGNED INCIDENTS
→ VERIFICATION
→ ASSESSMENT
→ VOLUNTEERS
→ AID & DISTRIBUTION
→ FIELD UPDATES
→ MAP

SUPER ADMIN
→ DASHBOARD
→ USERS
→ OFFICERS
→ PARTNERS
→ ROLES & PERMISSIONS
→ SCOPES
→ INCIDENTS
→ CAMPAIGNS
→ GLOBAL ANALYTICS
→ MASTER DATA
→ AUDIT LOG
→ SYSTEM SETTINGS
→ SECURITY
```

---

# 70. SOURCE OF TRUTH

Frontend PRD ini mengikuti dan tidak mengubah:

- NusaCare Master Concept, Feature Specification, Roles, Permissions, Middleware, and End-to-End Business Process
- NusaCare Navigation & Access Blueprint

---

# 71. ADDENDUM — NOTIFICATION SYSTEM & VOLUNTEER INFORMATION / MONITORING

## 71.1 Website Volunteer Concept Change: Informasi dan Pemantauan Relawan
1. **Website Public & User (`Guest`, `User`)**:
   - Halaman `/volunteers`, `/volunteers/[id]`, `/app/volunteer`, dan `/app/volunteer/[id]` menampilkan **Informasi dan Pemantauan Kegiatan Relawan** (nama kegiatan, jenis bencana/kegiatan, lokasi, deskripsi, periode pelaksanaan, kebutuhan/keahlian, status, riwayat perkembangan, dokumentasi kegiatan, dan ringkasan hasil kegiatan).
   - Formulir pendaftaran relawan di website (`VolunteerApplyModal`) **dihapus** dan digantikan dengan catatan kesiapan pendaftaran melalui aplikasi mobile NusaCare.
   - Data pribadi relawan (`userEmail`, `userPhone`, kontak darurat) serta detail penugasan internal **dilarang ditampilkan** ke publik/User.
2. **Officer (`/officer/volunteers`)**:
   - Officer mengelola kegiatan terkait `Incident` maupun kegiatan kesiapsiagaan umum (`isGeneralActivity`), memperbarui informasi kegiatan, menambahkan perkembangan & dokumentasi (`/api/volunteers/campaigns/[id]/updates`), memproses pendaftaran yang masuk via API mobile (`/api/volunteers/applications/[id]`), mengelola penugasan internal, dan menutup lifecycle (`DRAFT -> ACTIVE -> RECRUITMENT_CLOSED -> IN_OPERATION -> COMPLETED -> CLOSED`).
3. **Partner (`/partner/volunteers/[id]`)**:
   - Partner dapat melihat dan mengirim pembaruan perkembangan serta dokumentasi pada kegiatan sesuai assignment, permission (`partner.volunteer`), dan scope.
4. **Super Admin (`/admin/volunteers`)**:
   - Super Admin memantau ringkasan statistik relawan dan jumlah pendaftar tanpa mengambil alih operasional Officer.

## 71.2 Multi-Role Notification Center & Header Bell
1. **Routes**:
   - `User`: `/app/notifications`
   - `NusaCare Officer`: `/officer/notifications`
   - `Partner`: `/partner/notifications`
   - `Super Admin`: `/admin/notifications`
2. **UI Components**:
   - `NotificationBellButton` pada `DashboardHeader` & `MobileShell` menampilkan badge unread count real-time dan popover pratinjau cepat.
   - `NotificationCenterView` menyediakan filter kategori resmi (`Citizen Report`, `BMKG Early Warning`, `BNPB/BPBD Information`, `Volunteer Activity`, `Volunteer Application`, `System Notification`), status `UNREAD` / `ARCHIVED`, detail inspector dengan deep link, tab Preferensi Channel (`notification_preferences`), dan tab Audit Log (`notification_logs` & `external_source_logs`) untuk Officer/Admin.
3. **Mobile Push Status**:
   - Integrasi push notification aplikasi mobile **ditunda** sampai kode aplikasi mobile tersedia; website berfokus pada In-App Website dan Email Delivery.


Perubahan terhadap role, navigation, business object, lifecycle, atau core feature harus diperlakukan sebagai **new requirement/change request**, bukan perubahan diam-diam pada implementasi frontend.