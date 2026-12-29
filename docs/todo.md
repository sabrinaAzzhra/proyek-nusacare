# NUSACARE — FRONTEND MASTER TODO / IMPLEMENTATION CHECKLIST

**Document Status:** MASTER IMPLEMENTATION CHECKLIST  
**Version:** 1.0  
**Project:** NusaCare — National Disaster Response Super App  
**Scope:** Frontend implementation + UI/UX + client-side behavior + integration audit  
**Source of Truth:**

1. `NusaCare_Frontend_PRD.md`
2. `NusaCare_Navigation_Access_Blueprint.md`
3. `NusaCare_Master_Concept_Business_Process.md`
4. `NusaCare_Design_System.md`

> **Important:** Dokumen ini adalah TODO/checklist implementasi. Tidak ada Phase yang dianggap selesai hanya karena kode sudah dibuat.

---

# 0. LOCKED PRODUCT BASELINE

## 0.1 Core business flow

```text
Report
  ↓
Screen
  ↓
Verify
  ↓
Create Incident
  ↓
Assess Needs
  ↓
Activate Assistance
  ↓
Respond
  ↓
Track
  ↓
Recover
  ↓
Close
  ↓
Report Transparently
```

## 0.2 Core principle

```text
REPORT ≠ INCIDENT
REPORTER ≠ VICTIM
DUPLICATE ≠ DELETED
RELATED ≠ DUPLICATE
FORUM ≠ OFFICIAL UPDATE
SMART ENGINE ≠ FINAL DECISION
```

## 0.3 Locked roles

1. Guest
2. User
3. NusaCare Officer
4. Partner
5. Super Admin

Tidak boleh membuat role baru untuk:
- Reporter
- Donor
- Volunteer
- Aid Requester
- Incident Verifier
- Field Officer
- Volunteer Coordinator
- Donation/Finance Manager
- Forum Moderator

Sub-function tersebut harus menggunakan **permission + scope** sesuai baseline.

## 0.4 Locked user navigation

```text
Home
Explore
Activity
Notifications
Profile
```

## 0.5 Locked Officer navigation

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

## 0.6 Locked Partner navigation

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

## 0.7 Locked Super Admin navigation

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

---

# 1. MASTER RULES — WAJIB DIIKUTI

## Rule 1 — Semua pekerjaan harus mengikuti 4 dokumen source of truth

- [ ] PRD frontend menjadi referensi utama untuk screen, component, data, route, state, dan frontend acceptance criteria.
- [ ] Navigation Blueprint menjadi referensi utama untuk role, navigation, sidebar/bottom-nav, information architecture, permission, dan scope.
- [ ] Master Concept menjadi referensi utama untuk business process, lifecycle, business rules, middleware boundary, audit, security, dan integration logic.
- [ ] Design System menjadi referensi utama untuk warna, typography, spacing, radius, shadow, button style, hover, loading, animation, map visual, responsive direction, dan folder/component architecture.
- [ ] Tidak boleh mengambil keputusan UI berdasarkan asumsi baru apabila sudah ada aturan di dokumen yang dikunci.
- [ ] Jika dua dokumen terlihat bertentangan, jangan memilih salah satunya secara diam-diam. Hentikan phase terkait dan lakukan requirement reconciliation terlebih dahulu.

## Rule 2 — Jangan pernah langsung mencentang Phase

Setiap Phase:

```text
Coding selesai
      ↓
Self Review
      ↓
Feature Audit
      ↓
Business Flow Audit
      ↓
Lifecycle Audit
      ↓
Role / Permission / Scope Audit
      ↓
Data Display Audit
      ↓
Design System Audit
      ↓
Responsive Audit
      ↓
Accessibility Audit
      ↓
Integration Audit
      ↓
Regression Audit
      ↓
Final QA
      ↓
BARU [x] PHASE
```

- [ ] Tidak boleh mengubah `[ ]` menjadi `[x]` hanya karena implementation/coding telah selesai.
- [ ] Tidak boleh menandai Phase selesai sebelum seluruh gate Phase lulus.
- [ ] Jika satu audit gagal, Phase tetap `[ ]`.

## Rule 3 — Setiap feature harus memiliki bukti selesai

Sebelum Phase dicentang:

- [ ] Route/screen tersedia.
- [ ] Component tersedia.
- [ ] Data utama ditampilkan.
- [ ] Action utama bekerja.
- [ ] Loading state bekerja.
- [ ] Empty state bekerja.
- [ ] Error state bekerja.
- [ ] Success state bekerja.
- [ ] Permission state bekerja.
- [ ] Scope state bekerja jika operational.
- [ ] Lifecycle/status ditampilkan.
- [ ] Navigation/deep link bekerja.
- [ ] Integrasi dengan parent object bekerja.
- [ ] Tidak ada dead button.
- [ ] Tidak ada dead link.
- [ ] Tidak ada placeholder yang terlihat seperti feature final.
- [ ] Tidak ada dummy data yang lolos ke production state tanpa label/dependency yang jelas.

## Rule 4 — Incident adalah pusat context

- [ ] Donation Campaign harus terhubung dengan Incident.
- [ ] Volunteer Campaign/Opportunity harus terhubung dengan Incident.
- [ ] Aid Request yang terkait disaster response harus dapat ditelusuri ke Incident bila context tersedia.
- [ ] Official Incident Update harus terhubung ke Incident.
- [ ] Incident Discussion harus terhubung ke Incident bila contextual.
- [ ] Evidence harus dapat ditelusuri ke Report/Verification/Incident.
- [ ] Timeline Incident harus mencatat event penting.
- [ ] Tidak boleh ada response object yang orphan dari Incident tanpa alasan bisnis yang memang sudah disetujui.

## Rule 5 — Verified Incident menjadi dasar response resmi

- [ ] Report biasa tidak boleh langsung membuka Donation Campaign.
- [ ] Report biasa tidak boleh langsung membuka Volunteer Campaign.
- [ ] Report biasa tidak boleh menjadi official Incident tanpa verification.
- [ ] Assessment dilakukan setelah Incident verified.
- [ ] Response activation berdasarkan Assessment.

## Rule 6 — Donation dan Volunteer independen

Satu Incident dapat mempunyai:

- [ ] Donation saja.
- [ ] Volunteer saja.
- [ ] Keduanya.
- [ ] Tidak keduanya.

Frontend:

- [ ] Tidak menampilkan Donate CTA jika campaign tidak aktif.
- [ ] Tidak menampilkan Apply Volunteer CTA jika opportunity tidak aktif.
- [ ] Tidak menganggap adanya Incident otomatis berarti donation/volunteer harus aktif.

## Rule 7 — Reporter tidak dipaksa mengetahui assessment

Form Report tidak boleh memasukkan kembali:

- [ ] Estimated victims.
- [ ] Estimated needs.
- [ ] Access condition.
- [ ] Immediate victim need.
- [ ] Manual GPS picker.

Data tersebut berada pada Assessment/operational flow.

## Rule 8 — Duplicate report tetap disimpan

- [ ] Potential duplicate tidak dihapus.
- [ ] Duplicate hanya membantu mencegah Incident ganda.
- [ ] Duplicate tetap dapat menjadi evidence.
- [ ] UI tidak menampilkan duplicate sebagai "hilang" atau "dihapus".

## Rule 9 — Related report tidak sama dengan duplicate

- [ ] Related report diberi label jelas.
- [ ] Tidak menggunakan wording seolah-olah record identik.
- [ ] Final relation tetap mengikuti backend/authorized operator.

## Rule 10 — Smart Disaster Engine adalah assistive layer

- [ ] Smart recommendation.
- [ ] Smart matching.
- [ ] Confidence signal.
- [ ] Priority signal.
- [ ] Evidence correlation.

Namun:

- [ ] Tidak melakukan final verification sendiri.
- [ ] Tidak otomatis menghapus report.
- [ ] Tidak otomatis menerima volunteer.
- [ ] Tidak otomatis mengalokasikan dana.
- [ ] Tidak otomatis menerbitkan official alert tanpa authority.
- [ ] Tidak menjadi decision authority.

## Rule 11 — Role → Permission → Scope

- [ ] Role menentukan kelompok akses.
- [ ] Permission menentukan action.
- [ ] Scope menentukan object/wilayah.
- [ ] UI mengikuti permission.
- [ ] UI mengikuti scope.
- [ ] Backend tetap menjadi authority terakhir.
- [ ] Hidden button tidak dianggap security.

## Rule 12 — Design System wajib menjadi sumber visual

- [ ] Plus Jakarta Sans.
- [ ] Pink `#E83E8C`.
- [ ] Blue `#3B82F6`.
- [ ] Purple `#A855F7`.
- [ ] Gradient Pink → Purple → Blue.
- [ ] Off-white background `#F8FAFC`.
- [ ] Navy primary text.
- [ ] Soft modern card.
- [ ] Rounded UI.
- [ ] Soft shadows.
- [ ] Modern hover.
- [ ] Focus-visible.
- [ ] Motion halus.
- [ ] Reduced motion.
- [ ] Loading screen memakai `public/docs/logo.png`.
- [ ] Map mengikuti visual reference yang sudah disepakati.
- [ ] Tidak menggunakan visual language yang keluar dari NusaCare brand.

## Rule 13 — No visual drift

- [ ] Tidak mengganti font per halaman.
- [ ] Tidak membuat pink/blue shade baru tanpa token.
- [ ] Tidak membuat radius random.
- [ ] Tidak membuat shadow random.
- [ ] Tidak membuat button style sendiri di feature.
- [ ] Tidak membuat status color sendiri.
- [ ] Tidak membuat icon style campur aduk.
- [ ] Tidak menggunakan gradient berlebihan sampai mengganggu readability.
- [ ] Critical/emergency tetap terlihat jelas tetapi tidak membuat seluruh app agresif merah.

## Rule 14 — Accessibility

Untuk setiap screen:

- [ ] Keyboard accessible.
- [ ] Focus-visible jelas.
- [ ] Label input jelas.
- [ ] Error terkait dengan field.
- [ ] Status tidak hanya dibedakan oleh warna.
- [ ] Icon memiliki accessible label bila diperlukan.
- [ ] Map punya fallback/list view.
- [ ] Reduced motion.
- [ ] Contrast sesuai.
- [ ] Touch target memadai.

## Rule 15 — Responsive

- [ ] Mobile.
- [ ] Tablet.
- [ ] Desktop.
- [ ] Large desktop.

User-first:
- [ ] Mobile-first.

Operational:
- [ ] Dashboard desktop-first tetapi tetap responsive.

## Rule 16 — Performance

- [ ] Lazy load halaman berat.
- [ ] Pagination list/table.
- [ ] Debounce search.
- [ ] Marker clustering untuk map.
- [ ] Optimasi gambar.
- [ ] Hindari request berulang.
- [ ] Hindari rendering seluruh dataset besar.
- [ ] Skeleton menggantikan blank loading.

## Rule 17 — Security boundary

Frontend tidak menjadi source of truth untuk:

- [ ] Authorization.
- [ ] Payment confirmation.
- [ ] Verification final.
- [ ] Finance settlement.
- [ ] Audit integrity.
- [ ] File security.
- [ ] Fraud decision.

## Rule 18 — No orphaned process

Setiap pending process wajib memiliki:

- [ ] status;
- [ ] next action;
- [ ] timeout/reminder/escalation/closure;
- [ ] recovery path.

## Rule 19 — Critical action confirmation

Gunakan confirmation untuk:

- [ ] Reject.
- [ ] Remove.
- [ ] Suspend.
- [ ] Close.
- [ ] Publish emergency alert.
- [ ] Critical permission change.
- [ ] Critical scope change.

## Rule 20 — Audit trail

Critical action harus dapat ditelusuri:

- [ ] actor;
- [ ] role;
- [ ] permission/context;
- [ ] object;
- [ ] action;
- [ ] timestamp;
- [ ] state change bila relevan.

## Rule 21 — Notification is not source of truth

- [ ] Notification memiliki deep link.
- [ ] Source object menjadi sumber data utama.
- [ ] Broken/deleted resource memiliki fallback.
- [ ] Notification state tidak mengubah business state secara mandiri.

## Rule 22 — Jangan menambah requirement diam-diam

- [ ] Tidak menambahkan fitur baru.
- [ ] Tidak menambah role baru.
- [ ] Tidak menambah menu baru.
- [ ] Tidak mengubah lifecycle.
- [ ] Tidak mengubah field bisnis.
- [ ] Tidak mengubah business rule.
- [ ] Tidak mengubah konsep national-scale.
- [ ] Tidak mengubah Incident-centered model.

## Rule 23 — Final audit sebelum checklist update

Setelah coding:

- [ ] Review diff.
- [ ] Review route.
- [ ] Review affected components.
- [ ] Review business flow.
- [ ] Review source-of-truth documents.
- [ ] Run test.
- [ ] Run manual walkthrough.
- [ ] Run visual review.
- [ ] Run role matrix test.
- [ ] Run regression.
- [ ] Catat defect.
- [ ] Fix defect.
- [ ] Ulangi audit setelah fix.
- [ ] Baru ubah checkbox Phase menjadi `[x]`.

---

# 2. PHASE STATUS CONVENTION

Gunakan:

```text
[ ] Phase belum selesai
[x] Phase selesai dan sudah diaudit
```

Jika ada subtask yang selesai sebelum Phase selesai:

```text
[x] Task selesai
[ ] Audit task selesai
[ ] Regression task selesai
[ ] Phase belum boleh [x]
```

Jika audit gagal:

```text
[x] Implementation
[ ] Business Flow Audit
[ ] Permission Audit
[ ] Design Audit
[ ] Regression Audit
```

Phase tetap:

```text
[ ] Phase
```

---

# 3. [x] PHASE 0 — FOUNDATION + DESIGN SYSTEM

## 3.1 Project foundation

- [x] Setup Next.js.
- [x] Setup TypeScript.
- [x] Setup App Router.
- [x] Setup linting.
- [x] Setup formatting.
- [x] Setup environment variables.
- [x] Setup error boundary.
- [x] Setup loading.
- [x] Setup not-found.
- [x] Setup metadata.
- [x] Setup API client abstraction.
- [x] Setup global state strategy.
- [x] Setup query/data fetching strategy.
- [x] Setup route groups.
- [x] Setup public/user/officer/partner/admin boundaries.

## 3.2 Folder architecture

```text
src/
├── app/
├── components/
├── features/
├── hooks/
├── lib/
├── types/
├── config/
└── styles/
```

- [x] `components/ui`.
- [x] `components/layout`.
- [x] `components/feedback`.
- [x] `components/maps`.
- [x] `components/charts`.
- [x] `components/navigation`.
- [x] `components/shared`.
- [x] `features/auth`.
- [x] `features/reports`.
- [x] `features/incidents`.
- [x] `features/assessments`.
- [x] `features/donations`.
- [x] `features/volunteers`.
- [x] `features/aid`.
- [x] `features/forum`.
- [x] `features/alerts`.
- [x] `features/notifications`.
- [x] `features/analytics`.
- [x] `features/field-operations`.
- [x] `features/partners`.
- [x] `features/administration`.

## 3.3 Design tokens

- [x] Colors.
- [x] Gradient.
- [x] Typography.
- [x] Spacing.
- [x] Radius.
- [x] Shadows.
- [x] Status colors.
- [x] Transition tokens.
- [x] Breakpoints.
- [x] Z-index strategy.

## 3.4 Typography

- [x] Plus Jakarta Sans.
- [x] Display.
- [x] H1.
- [x] H2.
- [x] H3.
- [x] H4.
- [x] Body.
- [x] Body small.
- [x] Caption.
- [x] Button.
- [x] Metric.

## 3.5 Primitive components

- [x] Button.
- [x] IconButton.
- [x] Card.
- [x] Badge.
- [x] StatusBadge.
- [x] Input.
- [x] Textarea.
- [x] Select.
- [x] SearchInput.
- [x] DatePicker.
- [x] FileUploader.
- [x] Tabs.
- [x] Modal.
- [x] Drawer.
- [x] BottomSheet.
- [x] Tooltip.
- [x] Dropdown.
- [x] Toast.
- [x] Progress.
- [x] Skeleton.
- [x] EmptyState.
- [x] ErrorState.
- [x] PermissionDenied.
- [x] OfflineBanner.
- [x] Avatar.
- [x] Breadcrumb.
- [x] DataTable.
- [x] FilterBar.
- [x] StatCard.
- [x] Timeline.
- [x] StepIndicator.

## 3.6 Interaction

- [x] Hover.
- [x] Press.
- [x] Focus.
- [x] Disabled.
- [x] Loading.
- [x] Selected.
- [x] Active.
- [x] Error.
- [x] Success.

## 3.7 Motion

- [x] Standard 150–220ms transitions.
- [x] Larger page transitions 280–450ms where needed.
- [x] Hover lift.
- [x] Button press.
- [x] Modal/drawer animation.
- [x] Bottom sheet animation.
- [x] Map marker pulse.
- [x] Loading animation.
- [x] Reduced-motion override.

## 3.8 Logo & loading

- [x] Add approved logo at `public/docs/logo.png`.
- [x] Loading component references `/docs/logo.png`.
- [x] Logo proportion preserved.
- [x] Gradient aura.
- [x] Floating effect.
- [x] Loading dots.
- [x] Tagline.
- [x] No layout shift.
- [x] Mobile loading.
- [x] Desktop loading.

## 3.9 Visual audit

- [x] Compare implementation to Design System.
- [x] Compare typography.
- [x] Compare color tokens.
- [x] Compare radius.
- [x] Compare shadow.
- [x] Compare button style.
- [x] Compare hover.
- [x] Compare loading.
- [x] Compare accessibility.
- [x] Compare reduced motion.

## 3.10 Phase 0 audit gate

- [x] No duplicated design token.
- [x] No feature-specific brand colors outside tokens.
- [x] No inconsistent font.
- [x] No inconsistent radius.
- [x] No inconsistent button.
- [x] No inconsistent status badge.
- [x] Global components used by features.
- [x] Responsive baseline passed.
- [x] Accessibility baseline passed.
- [x] Performance baseline passed.
- [x] Regression passed.

> **Phase 0 selesai dan seluruh gate di atas lulus audit.**

---

# 4. [x] PHASE 1 — CORE USER + REPORT + VERIFICATION + INCIDENT

## 4.1 Authentication

- [x] Landing page.
- [x] Login.
- [x] Register.
- [x] Email/phone verification.
- [x] OTP input.
- [x] Resend.
- [x] Countdown.
- [x] Forgot password.
- [x] Reset password.
- [x] Suspended account.
- [x] Invalid credentials.
- [x] Session expiry.
- [x] Logout.

### Data

- [x] Name.
- [x] Email.
- [x] Phone.
- [x] Password.
- [x] Password confirmation.
- [x] Verification state.
- [x] Account state.

### Audit

- [x] Register → Verify → Active.
- [x] Existing email.
- [x] Existing phone.
- [x] OTP error.
- [x] OTP expired.
- [x] Too many attempts.
- [x] Suspended user.
- [x] Session expiry.
- [x] Refresh during auth.

## 4.2 User Profile

- [x] Personal Information.
- [x] Photo.
- [x] Email.
- [x] Phone.
- [x] Address/profile area.
- [x] Volunteer profile.
- [x] Skills.
- [x] Experience.
- [x] Availability.
- [x] Preferred task.
- [x] Qualification/certification where applicable.
- [x] History entry point.
- [x] Settings.
- [x] Privacy & Security.

### Audit

- [x] Edit.
- [x] Validate.
- [x] Save.
- [x] Error.
- [x] Success.
- [x] Unsaved warning.
- [x] Sensitive change audit.

## 4.3 User Home

- [x] Header.
- [x] Emergency Alert.
- [x] Quick Actions.
- [x] Active Disaster.
- [x] Recommended For You.
- [x] Latest Official Updates.
- [x] Bottom Navigation.

Quick actions:

- [x] Report Disaster.
- [x] Donate.
- [x] Volunteer.
- [x] Aid Request.

### Audit

- [x] CTA routes correct.
- [x] Active items current.
- [x] Smart recommendation is clearly recommendation.
- [x] Official updates clearly labeled.
- [x] Mobile-first behavior.

## 4.4 Explore

- [x] Disaster Map.
- [x] Active Incidents.
- [x] Donation Campaigns.
- [x] Volunteer Opportunities.
- [x] Forum.

### Lists

- [x] Card.
- [x] Search.
- [x] Filter.
- [x] Sort where specified.
- [x] Pagination/infinite list where appropriate.
- [x] Empty state.
- [x] Error.
- [x] Loading.

## 4.5 Disaster Map foundation

- [x] Map canvas.
- [x] Search.
- [x] Filter.
- [x] Legend.
- [x] Marker.
- [x] Popup.
- [x] Incident CTA.
- [x] List fallback.

### Audit

- [x] No manual GPS requirement in Report.
- [x] Map uses processed location.
- [x] Unverified report not shown as official Incident.
- [x] Public-safe information only.

## 4.6 Incident Detail

Tabs:

- [x] Overview.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Updates.
- [x] Discussion.

For Officer later:
- [x] Evidence.
- [x] Timeline.
- [x] Full operational tabs.

### Audit

- [x] Incident is context.
- [x] Status visible.
- [x] Related features linked.
- [x] Inactive campaigns do not show active CTA.
- [x] Private data hidden.

## 4.7 Report Disaster

### Fields

- [x] Disaster Type.
- [x] Date/Time.
- [x] Address/Location Description.
- [x] Event Description.
- [x] Impact/Consequence.
- [x] Photo.
- [x] Video optional.

### Impact

- [x] Rumah rusak.
- [x] Rumah hancur.
- [x] Jalan rusak.
- [x] Jembatan rusak.
- [x] Fasilitas umum rusak.
- [x] Listrik terganggu.
- [x] Komunikasi terganggu.
- [x] Kendaraan rusak.
- [x] Lahan pertanian rusak.
- [x] Other.

### Must NOT appear

- [x] Estimated victims.
- [x] Estimated initial needs.
- [x] Access condition.
- [x] Immediate victim need.
- [x] Manual GPS.

### UX

- [x] Form.
- [x] Client validation.
- [x] Preview.
- [x] Upload.
- [x] Submit.
- [x] Success.
- [x] Report detail.

### Audit

- [x] Correct field set.
- [x] Evidence upload.
- [x] Invalid file.
- [x] Upload retry.
- [x] Network failure.
- [x] Duplicate submit.
- [x] Report ID.
- [x] Status SUBMITTED.
- [x] Screening initiated.

## 4.8 My Reports

- [x] All.
- [x] Submitted.
- [x] Screening.
- [x] Under Verification.
- [x] Needs More Information.
- [x] Verified.
- [x] Rejected.

### Report Detail

- [x] Submitted data.
- [x] Evidence.
- [x] Status.
- [x] Public verification message.
- [x] Additional evidence request.
- [x] Timeline.

## 4.9 Officer Dashboard

- [x] Operational cards.
- [x] Active Incidents.
- [x] Pending Verification.
- [x] Active Donation.
- [x] Active Volunteer.
- [x] Pending Aid.
- [x] Field Tasks.
- [x] Operational Queue.
- [x] Recent Activity.
- [x] Smart Insights.

### Audit

- [x] Data respects officer scope.
- [x] Queue routes to correct modules.
- [x] Smart insight not decision authority.

## 4.10 Officer Reports

- [x] All Reports.
- [x] Pending Review.
- [x] Need More Information.
- [x] Verified.
- [x] Rejected.

### Table

- [x] Report ID.
- [x] Disaster Type.
- [x] Location.
- [x] Submitted At.
- [x] Status.
- [x] Matching Signal.
- [x] Assigned/Queue.
- [x] Action.

### Detail

- [x] Reporter.
- [x] Disaster.
- [x] Impact.
- [x] Photo/video.
- [x] Screening.
- [x] Potential Duplicate.
- [x] Related Reports.
- [x] Corroborating Evidence.
- [x] Verification History.
- [x] Audit Trail as permitted.

### Actions

- [x] Verify.
- [x] Request More Information.
- [x] Reject.

## 4.11 Report Matching & Evidence

- [x] Potential Duplicate.
- [x] Related Report.
- [x] Related Incident.
- [x] Evidence Pool.
- [x] Duplicate retained.
- [x] Supporting evidence traceable.
- [x] Private evidence protected.

## 4.12 Verification

- [x] Verification case.
- [x] Evidence context.
- [x] Human review.
- [x] Verify.
- [x] Need More Information.
- [x] Reject.
- [x] Additional evidence flow.
- [x] Reopen verification.
- [x] Expire/close pending flow.
- [x] User notification.

## 4.13 Incident Management

- [x] All.
- [x] Active.
- [x] Recovery.
- [x] Closed.

### Incident Detail

- [x] Overview.
- [x] Assessment.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Map.
- [x] Updates.
- [x] Discussion.
- [x] Evidence.
- [x] Timeline.

### Lifecycle

- [x] VERIFIED.
- [x] ASSESSMENT.
- [x] RESPONSE_READY.
- [x] ACTIVE_RESPONSE.
- [x] RECOVERY.
- [x] CLOSURE_REVIEW.
- [x] CLOSED.

## 4.14 Assessment

- [x] Pending.
- [x] In Progress.
- [x] Completed.
- [x] Reassessment.

### Impact

- [x] Affected people.
- [x] Displaced people.
- [x] Infrastructure impact.
- [x] Housing impact.
- [x] Public facilities.
- [x] Other observations.

### Needs

- [x] Food.
- [x] Clean water.
- [x] Medicine.
- [x] Clothing.
- [x] Shelter items.
- [x] Baby supplies.
- [x] Logistics.
- [x] Transportation.
- [x] Volunteer/manpower.
- [x] Other.

### Priority

- [x] Critical.
- [x] High.
- [x] Medium.
- [x] Low.

### Response Decision

- [x] Donation YES/NO.
- [x] Volunteer YES/NO.
- [x] Aid Request YES/NO.
- [x] Emergency Alert YES/NO.

### Audit

- [x] Assessment only after Verified Incident.
- [x] Version/history.
- [x] Reassessment.
- [x] Response decision uses assessment.
- [x] No reporter leakage into assessment responsibility.

## 4.15 Phase 1 final audit

### Business process

- [x] Report → Screen.
- [x] Screen → Verify.
- [x] Verify → Incident.
- [x] Incident → Assessment.

### Role

- [x] User.
- [x] Officer.
- [x] Partner if verification/assessment permission exists.

### Permission

- [x] Verify restriction.
- [x] Assessment restriction.
- [x] Incident management restriction.

### Scope

- [x] In-scope.
- [x] Out-of-scope.
- [x] Object scope.

### Design

- [x] Matches NusaCare Design System.
- [x] No visual drift.

### Final gate

- [x] Manual end-to-end walkthrough passed.
- [x] Regression passed.
- [x] Responsive passed.
- [x] Accessibility passed.
- [x] No dead UI.
- [x] No orphan workflow.

> **Only after all checks pass: `[x] Phase 1`.**

---

# 5. [x] PHASE 2 — DONATION + VOLUNTEER + NOTIFICATION

## 5.1 Donation Campaigns

- [x] Campaign list.
- [x] Draft.
- [x] Pending Approval.
- [x] Active.
- [x] Closing.
- [x] Closed.
- [x] Campaign detail.
- [x] Create.
- [x] Edit.
- [x] Activate.
- [x] Close.

### Data

- [x] Campaign ID.
- [x] Incident.
- [x] Title.
- [x] Description.
- [x] Target.
- [x] Collected.
- [x] Progress.
- [x] Purpose.
- [x] Beneficiary description.
- [x] Start.
- [x] End.
- [x] Approval state.
- [x] Campaign state.

### Business audit

- [x] Verified Incident required.
- [x] Assessment available.
- [x] Funding need exists.
- [x] Authorized approval.
- [x] Finance controls.
- [x] Closed campaign cannot accept donation.

## 5.2 User Donation Information & Transparency Experience

- [x] Campaign list & search/filter.
- [x] Campaign card progress bar (clamped <=100%, actual nominal preserved).
- [x] Lihat Detail Kampanye CTA (tanpa Donasi Sekarang / checkout modal).
- [x] Breakdown kebutuhan, pembaruan kampanye, alokasi dana, laporan penggunaan dana & bukti dokumentasi.
- [x] Honest empty state (`Laporan penggunaan dana belum tersedia`).
- [x] Direct payment checkout, nominal selection, QRIS/VA/Transfer & personal payment history removed from User side.

## 5.3 Officer Donation Management & Audit Trail

- [x] Create/edit campaign, target, needs breakdown & campaign updates (permission + scope guarded).
- [x] Verified fund receipt ledger entry with audit trail (no raw manual override).
- [x] Fund allocation, usage report, receipt upload & lifecycle status control.

## 5.5 Fund Management

### Allocation

- [x] Category.
- [x] Allocated.
- [x] Remaining.

### Usage

- [x] Date.
- [x] Category.
- [x] Amount.
- [x] Description.
- [x] Responsible Officer.
- [x] Evidence/receipt.

### Flow

- [x] Donation Received.
- [x] Available Funds.
- [x] Allocation.
- [x] Usage.
- [x] Evidence.
- [x] Transparency.

## 5.6 Volunteer Campaign

- [x] Campaign list.
- [x] Opportunity.
- [x] Task.
- [x] Description.
- [x] Skill.
- [x] Quantity.
- [x] Schedule.
- [x] Location.
- [x] Instructions.
- [x] Safety.
- [x] Status.

### Lifecycle

- [x] Draft.
- [x] Active.
- [x] Recruitment Closed.
- [x] In Operation.
- [x] Completed.
- [x] Closed.

## 5.7 Volunteer Application

- [x] Opportunity list.
- [x] Opportunity detail.
- [x] Requirements.
- [x] Apply.
- [x] Pending.
- [x] Approved.
- [x] Rejected.
- [x] Waitlisted.
- [x] Activity integration.

## 5.8 Smart Volunteer Matching

- [x] Skill match.
- [x] Location match.
- [x] Availability match.
- [x] Task preference.
- [x] Incident requirement.
- [x] Capacity.
- [x] Recommendation explanation.
- [x] No automatic acceptance.

## 5.9 Volunteer Assignment

- [x] Approved.
- [x] Assigned.
- [x] Check-in.
- [x] In Progress.
- [x] Check-out.
- [x] Completed.
- [x] No-show.
- [x] Assignment change if supported.

### Data

- [x] Assignment ID.
- [x] Incident.
- [x] Volunteer.
- [x] Task.
- [x] Location.
- [x] Schedule.
- [x] Coordinator.
- [x] Team.
- [x] Safety.

## 5.10 Notification Center

- [x] Report notification.
- [x] Verification notification.
- [x] Donation notification.
- [x] Volunteer notification.
- [x] Assignment notification.
- [x] Aid notification.
- [x] Incident notification.
- [x] Emergency notification.

### Status

- [x] Unread.
- [x] Read.
- [x] Archived.

### Deep links

- [x] Report.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Incident.
- [x] Alert.

## 5.11 Phase 2 integration

- [x] Incident → Donation Campaign.
- [x] Donation → Transaction.
- [x] Transaction → Fund.
- [x] Fund → Transparency.
- [x] Incident → Volunteer Campaign.
- [x] Opportunity → Application.
- [x] Application → Assignment.
- [x] Assignment → Notification.
- [x] Notification → Source Object.

## 5.12 Phase 2 audit gate

- [x] Donation lifecycle audited.
- [x] Transaction lifecycle audited.
- [x] Finance display audited.
- [x] Volunteer lifecycle audited.
- [x] Matching audited.
- [x] Assignment audited.
- [x] Notification audited.
- [x] Permission/scope audited.
- [x] Design System audited.
- [x] Responsive audited.
- [x] Accessibility audited.
- [x] Regression audited.
- [x] End-to-end Incident → Response walkthrough passed.

> **Only after all checks pass: `[x] Phase 2`.**

---

# 6. [x] PHASE 3 — AID + MAP + ALERT + OFFICIAL UPDATE

## 6.1 Aid Request

- [x] Create request.
- [x] Request list.
- [x] Request detail.
- [x] Request type.
- [x] Quantity.
- [x] Address.
- [x] Urgency.
- [x] Description.
- [x] Attachment.

### Requester

- [x] User.
- [x] Field personnel.
- [x] Partner.
- [x] Authorized representative.

### Lifecycle

- [x] Submitted.
- [x] Under Review.
- [x] Verified.
- [x] Matched.
- [x] Assigned.
- [x] In Delivery.
- [x] Delivered.
- [x] Received.
- [x] Rejected.
- [x] Cancelled.
- [x] Expired.
- [x] Unable to Fulfill.

## 6.2 Aid Management — Officer

- [x] Aid Requests.
- [x] Verification.
- [x] Matching.
- [x] Distribution.
- [x] Tracking.

### Tables/data

- [x] Request ID.
- [x] Incident.
- [x] Type.
- [x] Quantity.
- [x] Location.
- [x] Urgency.
- [x] Created.
- [x] Status.

## 6.3 Aid Tracking

- [x] Planned.
- [x] Preparing.
- [x] Dispatched.
- [x] In Transit.
- [x] Arrived.
- [x] Delivered.
- [x] Received.
- [x] Issue Reported.

### Timeline

- [x] Event label.
- [x] Timestamp.
- [x] Location where safe.
- [x] Actor/source.
- [x] Note.
- [x] Proof/media if public.

## 6.4 Official Incident Update

- [x] Draft.
- [x] Published.
- [x] History.
- [x] Create update.
- [x] Incident relation.
- [x] Title.
- [x] Content.
- [x] Media.
- [x] Publish state.
- [x] Timeline integration.
- [x] Notification integration.

### Audit

- [x] Clearly labeled Official.
- [x] Not mixed with Forum.
- [x] Permission check.
- [x] Scope check.
- [x] Critical action audit.

## 6.5 Disaster Map — User

- [x] Map viewport.
- [x] Search.
- [x] Filters.
- [x] Legend.
- [x] Markers.
- [x] Marker popup.
- [x] Bottom sheet.
- [x] List fallback.
- [x] Loading.
- [x] Error.
- [x] No data.

### Marker interaction

- [x] Normal state.
- [x] Hover desktop.
- [x] Selected state.
- [x] Pulse.
- [x] Camera movement.
- [x] Cluster.
- [x] Detail CTA.

### Visual reference audit

- [x] Soft map background.
- [x] Floating search control.
- [x] Filter chips/cards.
- [x] Colored circular markers.
- [x] Selected marker emphasis.
- [x] White contextual bottom sheet.
- [x] Compact controls.
- [x] NusaCare brand colors.
- [x] No design drift.

## 6.6 Disaster Map — Officer

- [x] Scope-aware map.
- [x] Disaster type filter.
- [x] Status filter.
- [x] Region filter.
- [x] Operational condition.
- [x] Incident drawer.
- [x] Open Incident.

## 6.7 Emergency Alert

### Officer

- [x] Active.
- [x] Draft.
- [x] Scheduled.
- [x] Resolved.
- [x] History.

### Form

- [x] Related Incident.
- [x] Title.
- [x] Message.
- [x] Target area.
- [x] Urgency.
- [x] Schedule if supported.
- [x] Preview.

### User

- [x] Emergency card.
- [x] Detail.
- [x] Timestamp.
- [x] Urgency.
- [x] Incident relation.
- [x] Seen state.

### Rules

- [x] Only authorized actor can publish.
- [x] Smart engine cannot publish independently.
- [x] Alert has target.
- [x] Alert source is official.

## 6.8 Phase 3 audit gate

- [x] Aid lifecycle passed.
- [x] Aid tracking passed.
- [x] Official Update passed.
- [x] Map passed.
- [x] Alert passed.
- [x] Incident integration passed.
- [x] Notification integration passed.
- [x] Privacy passed.
- [x] Permission/scope passed.
- [x] Design System map audit passed.
- [x] Responsive passed.
- [x] Accessibility passed.
- [x] Regression passed.
- [x] End-to-end Incident → Aid/Update/Map/Alert passed.

> **Only after all checks pass: `[x] Phase 3`.**

---

# 7. [x] PHASE 4 — FORUM + MODERATION + SMART DISASTER ENGINE + ANALYTICS

## 7.1 General Forum

- [x] Forum list.
- [x] Search/filter if supported by current PRD.
- [x] Post card.
- [x] Post detail.
- [x] Comments.
- [x] Create post.
- [x] Attachment if supported.
- [x] Report content.

### Rules

- [x] Guest read-only.
- [x] Authenticated User can post/comment.
- [x] Forum not official source.
- [x] Community label clear.

## 7.2 Incident Discussion

- [x] Incident context.
- [x] Posts.
- [x] Comments.
- [x] Report.
- [x] Official Update separation.

## 7.3 Moderation

- [x] Reported Posts.
- [x] Reported Comments.
- [x] Hidden Content.
- [x] Moderation History.

### Actions

- [x] Keep.
- [x] Hide.
- [x] Remove.
- [x] Escalate if supported.

### Audit

- [x] Moderator permission.
- [x] Action confirmation where destructive.
- [x] Audit log.
- [x] No silent deletion.

## 7.4 Smart Report Matching

- [x] Potential Duplicate.
- [x] Related Report.
- [x] Related Incident.
- [x] Evidence correlation.
- [x] Signal/confidence where authorized.

## 7.5 Smart Confidence Assistance

- [x] Confidence signal.
- [x] Supporting evidence.
- [x] Human review.
- [x] No auto-final decision.

## 7.6 Smart Priority Assistance

- [x] Priority signal.
- [x] Relevant factors/context.
- [x] Human override path if supported.
- [x] Clear "recommendation" framing.

## 7.7 Smart Volunteer Matching

- [x] Skills.
- [x] Location.
- [x] Availability.
- [x] Preferred task.
- [x] Requirement.
- [x] Capacity.
- [x] Recommended match.
- [x] Final acceptance remains Officer/authorized workflow.

## 7.8 Smart Recommendation

### User

- [x] Recommended campaign.
- [x] Volunteer opportunity.
- [x] Relevant incident.
- [x] Relevant update.
- [x] Reason/relevance.

### Audit

- [x] No fabricated urgency.
- [x] Recommendation disappears when no longer eligible.
- [x] Current status authoritative.

## 7.9 Smart Alert Assistance

- [x] Candidate alert insight.
- [x] Incident context.
- [x] Target.
- [x] Officer review.
- [x] No autonomous publish.

## 7.10 Analytics

### Incident

- [x] Count.
- [x] Disaster type.
- [x] Geographic distribution.
- [x] Duration.
- [x] Status.

### Verification

- [x] Report volume.
- [x] Turnaround.
- [x] Rejection.
- [x] More info.
- [x] Duplicate/related.

### Donation

- [x] Target.
- [x] Collected.
- [x] Usage.
- [x] Completion.
- [x] Duration.

### Volunteer

- [x] Required.
- [x] Applications.
- [x] Acceptance.
- [x] Assignment.
- [x] Completion.
- [x] No-show.

### Aid

- [x] Requests.
- [x] Verified.
- [x] Fulfilled.
- [x] Pending.
- [x] Delivery duration.

### Response

- [x] Report → Verification.
- [x] Verification → Assessment.
- [x] Assessment → Response.
- [x] Response completion.

### UI

- [x] Date range.
- [x] Region.
- [x] Disaster type.
- [x] Status.
- [x] Empty.
- [x] Loading.
- [x] Error.
- [x] Charts.
- [x] Tables.
- [x] Responsive charts.

## 7.11 Phase 4 audit gate

- [x] Forum audited.
- [x] Moderation audited.
- [x] Smart engine audited.
- [x] Analytics audited.
- [x] Human-in-the-loop preserved.
- [x] No design drift.
- [x] Permission/scope audited.
- [x] Privacy audited.
- [x] Accessibility audited.
- [x] Responsive audited.
- [x] Regression audited.

> **Only after all checks pass: `[x] Phase 4`.**

---

# 8. [x] PHASE 5 — NATIONAL SCALE + GOVERNANCE

## 8.1 Partner Management

- [x] Partner list.
- [x] Pending Verification.
- [x] Active.
- [x] Suspended.
- [x] Partner detail.
- [x] Application/invitation.
- [x] Review.
- [x] Verification.
- [x] Account creation.
- [x] Permission assignment.
- [x] Scope assignment.
- [x] Activate.

## 8.2 Partner Assignment

- [x] Assigned Incident.
- [x] Verification task.
- [x] Assessment task.
- [x] Volunteer support.
- [x] Aid/distribution.
- [x] Field Update.
- [x] Map scope.

### Audit

- [x] Partner cannot access unrelated Incident.
- [x] Partner only sees assigned/scope data.
- [x] Historical record retained after revoke.

## 8.3 Field Operations

- [x] Tasks.
- [x] Active Tasks.
- [x] Completed.
- [x] Field Reports.

### Task types

- [x] Verification.
- [x] Assessment.
- [x] Monitoring.
- [x] Distribution.
- [x] Update collection.

### Flow

```text
Incident
→ Create Task
→ Assign Officer/Partner
→ Accept
→ Execute
→ Upload Evidence
→ Submit
→ Review
→ Timeline
```

## 8.4 Super Admin — Users

- [x] All.
- [x] Active.
- [x] Suspended.
- [x] Detail.
- [x] Suspend.
- [x] Activate/restore.

## 8.5 Super Admin — Officers

- [x] All.
- [x] Active.
- [x] Detail.
- [x] Permission.
- [x] Scope.
- [x] Create/update.
- [x] Suspend/activate.

## 8.6 Super Admin — Partners

- [x] All.
- [x] Pending.
- [x] Active.
- [x] Suspended.
- [x] Detail.
- [x] Permission.
- [x] Scope.

## 8.7 Super Admin — Roles & Permissions

Fixed roles:

- [x] Guest.
- [x] User.
- [x] NusaCare Officer.
- [x] Partner.
- [x] Super Admin.

Permissions:

- [x] report.create
- [x] report.review
- [x] report.verify
- [x] evidence.request
- [x] incident.create
- [x] incident.manage
- [x] assessment.manage
- [x] donation_campaign.create
- [x] donation_campaign.manage
- [x] donation_finance.manage
- [x] volunteer_campaign.create
- [x] volunteer.manage
- [x] aid.manage
- [x] aid_tracking.update
- [x] incident_update.create
- [x] emergency_alert.create
- [x] forum.moderate
- [x] analytics.operational.view
- [x] field_task.manage
- [x] partner.verification
- [x] partner.assessment
- [x] partner.volunteer
- [x] partner.distribution
- [x] partner.update
- [x] partner.aid_fulfillment
- [x] user.manage
- [x] officer.manage
- [x] partner.manage
- [x] permission.manage
- [x] scope.manage
- [x] master_data.manage
- [x] system_config.manage
- [x] audit.view
- [x] analytics.global.view
- [x] security.manage

### Audit

- [x] No role explosion.
- [x] Permission changes audited.
- [x] Revoke works.
- [x] UI updates after permission change.
- [x] Existing session safely handles access change.

## 8.8 Scope Management

Scopes:

- [x] National.
- [x] Province.
- [x] Regency/City.
- [x] Incident.
- [x] Campaign.
- [x] Assignment.

- [x] Assign.
- [x] Edit.
- [x] Remove.
- [x] Audit.
- [x] In-scope test.
- [x] Out-of-scope test.

## 8.9 Super Admin — Incidents

- [x] National list.
- [x] Filters.
- [x] Detail.
- [x] Timeline.
- [x] Administrative oversight.
- [x] Audit.

## 8.10 Super Admin — Campaigns

Group:

```text
Campaigns
├── Donation
└── Volunteer
```

- [x] Donation oversight.
- [x] Volunteer oversight.
- [x] Incident linkage.
- [x] Status.
- [x] Dates.

## 8.11 Global Analytics

- [x] Incident.
- [x] Verification.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Response.
- [x] National.
- [x] Regional filters.
- [x] Time range.

## 8.12 Master Data

- [x] Disaster Types.
- [x] Impact Types.
- [x] Aid Categories.
- [x] Volunteer Skills.
- [x] Region/Location.
- [x] Campaign Categories.
- [x] Other locked configuration.

### Audit

- [x] Add.
- [x] Edit.
- [x] Activate/deactivate.
- [x] Existing records remain stable.
- [x] Changes audited.

## 8.13 Audit Log

- [x] Actor.
- [x] Role.
- [x] Action.
- [x] Object.
- [x] Object ID.
- [x] Timestamp.
- [x] Old value where appropriate.
- [x] New value where appropriate.
- [x] Device/IP metadata according to policy.

Critical actions:

- [x] Verification.
- [x] Incident creation.
- [x] Assessment.
- [x] Campaign activation.
- [x] Fund usage.
- [x] Volunteer acceptance.
- [x] Aid status.
- [x] Alert send.
- [x] Moderation.
- [x] Permission change.
- [x] Scope change.
- [x] Account suspension.

## 8.14 System Settings

- [x] General.
- [x] Notification.
- [x] Security.
- [x] File Upload.
- [x] Verification Rules.
- [x] Campaign Rules.
- [x] Maintenance.

## 8.15 Security

- [x] Login security.
- [x] Password/security policy.
- [x] Session/security.
- [x] Suspicious activity if supported.
- [x] Account lock.
- [x] Rate-limit configuration if exposed.
- [x] API/security status if exposed.

## 8.16 Phase 5 audit gate

- [x] Partner onboarding audited.
- [x] Partner scope audited.
- [x] Officer scope audited.
- [x] Permission audited.
- [x] Admin governance audited.
- [x] Master data audited.
- [x] Audit log audited.
- [x] Security audited.
- [x] No leakage.
- [x] No privilege escalation.
- [x] No design drift.
- [x] Responsive.
- [x] Accessibility.
- [x] Regression.

> **Only after all checks pass: `[x] Phase 5`.**

---

# 9. [x] PHASE 6 — NATIONAL EXPERIENCE + POLISH

Phase ini bukan menambah business feature baru. Fokusnya adalah kualitas implementasi.

## 9.1 Global UX

- [x] Navigation consistency.
- [x] Breadcrumb consistency.
- [x] Back behavior.
- [x] Scroll behavior.
- [x] Form retention.
- [x] Deep links.
- [x] Toast consistency.
- [x] Modal consistency.
- [x] Drawer consistency.
- [x] Bottom sheet consistency.

## 9.2 Loading

- [x] App boot loading.
- [x] Page loading.
- [x] List skeleton.
- [x] Card skeleton.
- [x] Table skeleton.
- [x] Map skeleton.
- [x] Button loading.
- [x] Upload progress.

## 9.3 Empty states

- [x] Reports.
- [x] Incidents.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Forum.
- [x] Notifications.
- [x] Analytics.
- [x] Admin lists.

## 9.4 Errors

- [x] Network.
- [x] Timeout.
- [x] Validation.
- [x] Unauthorized.
- [x] Forbidden.
- [x] Not found.
- [x] Server error.
- [x] Upload.
- [x] Payment.
- [x] Map provider/data.
- [x] Session expired.

## 9.5 Offline / degraded state

- [x] Offline banner.
- [x] Read-safe cached state where supported.
- [x] Retry.
- [x] Pending mutation handling where architecture supports it.
- [x] User informed when operation is not yet confirmed.

## 9.6 Animation polish

- [x] Hover cards.
- [x] Button interaction.
- [x] Dropdown.
- [x] Modal.
- [x] Drawer.
- [x] Bottom sheet.
- [x] Map markers.
- [x] Page transitions where appropriate.
- [x] Reduced motion.

## 9.7 Map polish

- [x] Marker pulse.
- [x] Selection scale.
- [x] Cluster transition.
- [x] Smooth map movement.
- [x] Bottom sheet animation.
- [x] Filter interaction.
- [x] Map/list fallback.
- [x] Mobile interaction.
- [x] Desktop interaction.

## 9.8 Design QA

- [x] Brand colors match design system.
- [x] Typography matches.
- [x] Radius matches.
- [x] Shadows match.
- [x] Buttons match.
- [x] Inputs match.
- [x] Status colors match.
- [x] Loading matches.
- [x] Map matches design direction.
- [x] Logo usage correct.
- [x] No accidental style override.

## 9.9 Accessibility QA

- [x] Focus.
- [x] Keyboard.
- [x] Labels.
- [x] Contrast.
- [x] Screen reader.
- [x] Motion preference.
- [x] Touch target.
- [x] Map list fallback.

## 9.10 Performance QA

- [x] Initial load.
- [x] Route loading.
- [x] Image optimization.
- [x] Map performance.
- [x] Table performance.
- [x] Search debounce.
- [x] Bundle inspection.
- [x] Avoid excessive rerender.
- [x] Lazy loading.

---

# 10. [x] PHASE 7 — FULL END-TO-END BUSINESS PROCESS AUDIT

**Tidak ada coding feature baru pada Phase ini kecuali ditemukan defect.**

## 10.1 Citizen journey

- [x] Open app.
- [x] Read emergency alert.
- [x] View active incident.
- [x] Report disaster.
- [x] Receive report status.
- [x] Provide more information if requested.
- [x] See verified incident.
- [x] View campaign.
- [x] Donate.
- [x] Apply volunteer.
- [x] Request aid.
- [x] Track aid.
- [x] Read official updates.
- [x] Read community discussion.
- [x] Receive notifications.
- [x] View history.

## 10.2 Officer journey

- [x] Login.
- [x] Dashboard.
- [x] Review pending report.
- [x] Inspect screening.
- [x] Inspect duplicate/related.
- [x] Inspect evidence.
- [x] Verify/reject/request evidence.
- [x] Manage Incident.
- [x] Assessment.
- [x] Response decision.
- [x] Donation campaign.
- [x] Volunteer campaign.
- [x] Aid.
- [x] Field task.
- [x] Official update.
- [x] Alert.
- [x] Analytics.
- [x] Closure.

## 10.3 Partner journey

- [x] Login.
- [x] Dashboard.
- [x] Receive assignment.
- [x] Assigned Incident.
- [x] Verify if permitted.
- [x] Assessment if permitted.
- [x] Volunteer support.
- [x] Aid distribution.
- [x] Field update.
- [x] Tracking.

## 10.4 Super Admin journey

- [x] Login.
- [x] Platform dashboard.
- [x] Manage users.
- [x] Manage Officers.
- [x] Manage Partners.
- [x] Manage permissions.
- [x] Manage scope.
- [x] Oversight Incident.
- [x] Oversight Campaign.
- [x] Global analytics.
- [x] Master data.
- [x] Audit log.
- [x] Settings.
- [x] Security.

---

# 11. [x] PHASE 8 — END-TO-END LIFECYCLE AUDIT

## Report lifecycle

- [x] Submitted.
- [x] Screening.
- [x] Under Verification.
- [x] Needs More Information.
- [x] Additional Evidence.
- [x] Re-verification.
- [x] Verified.
- [x] Rejected.
- [x] Expired/closed pending evidence where applicable.

## Incident lifecycle

- [x] Verified.
- [x] Assessment.
- [x] Response Ready.
- [x] Active Response.
- [x] Recovery.
- [x] Closure Review.
- [x] Closed.

## Donation lifecycle

- [x] Draft.
- [x] Pending Approval.
- [x] Active.
- [x] Closing.
- [x] Closed.

## Donation transaction lifecycle

- [x] Pending.
- [x] Paid.
- [x] Allocated.
- [x] Used.
- [x] Reported.
- [x] Failed.
- [x] Expired.
- [x] Refunded/Cancelled if applicable.

## Volunteer campaign lifecycle

- [x] Draft.
- [x] Active.
- [x] Recruitment Closed.
- [x] In Operation.
- [x] Completed.
- [x] Closed.

## Volunteer application lifecycle

- [x] Submitted/Pending.
- [x] Approved.
- [x] Rejected.
- [x] Waitlisted.

## Volunteer assignment lifecycle

- [x] Assigned.
- [x] Checked In.
- [x] In Progress.
- [x] Checked Out.
- [x] Completed.
- [x] No-show.

## Aid request lifecycle

- [x] Submitted.
- [x] Under Review.
- [x] Verified.
- [x] Matched.
- [x] Assigned.
- [x] In Delivery.
- [x] Delivered.
- [x] Received.
- [x] Rejected.
- [x] Cancelled.
- [x] Expired.
- [x] Unable to Fulfill.

## Aid tracking

- [x] Planned.
- [x] Preparing.
- [x] Dispatched.
- [x] In Transit.
- [x] Arrived.
- [x] Delivered.
- [x] Received.
- [x] Issue Reported.

## Emergency alert

- [x] Draft.
- [x] Approved/publishable according to backend.
- [x] Sent.
- [x] Updated.
- [x] Resolved.

---

# 12. [x] PHASE 9 — CROSS-FEATURE INTEGRATION AUDIT

- [x] Report ↔ Verification.
- [x] Report ↔ Evidence.
- [x] Report ↔ Incident.
- [x] Verification ↔ Incident.
- [x] Incident ↔ Assessment.
- [x] Assessment ↔ Donation.
- [x] Assessment ↔ Volunteer.
- [x] Assessment ↔ Aid.
- [x] Incident ↔ Donation.
- [x] Incident ↔ Volunteer.
- [x] Incident ↔ Aid.
- [x] Donation ↔ Fund.
- [x] Fund ↔ Transparency.
- [x] Volunteer ↔ Assignment.
- [x] Volunteer ↔ Notification.
- [x] Aid ↔ Tracking.
- [x] Incident ↔ Official Update.
- [x] Incident ↔ Emergency Alert.
- [x] Incident ↔ Map.
- [x] Incident ↔ Discussion.
- [x] Forum ↔ Moderation.
- [x] Smart Engine ↔ Reports.
- [x] Smart Engine ↔ Volunteers.
- [x] Smart Engine ↔ Recommendations.
- [x] Smart Engine ↔ Alert Assistance.
- [x] Analytics ↔ Operational data.
- [x] Notification ↔ Deep Link.
- [x] Permission ↔ Navigation.
- [x] Scope ↔ Data.
- [x] Critical actions ↔ Audit.

---

# 13. [x] PHASE 10 — ROLE & PERMISSION MATRIX TEST

## Guest

- [x] Can view public Home.
- [x] Can view public Map.
- [x] Can view public Incident.
- [x] Can view public Campaign.
- [x] Can read public Forum.
- [x] Cannot Report.
- [x] Cannot Donate.
- [x] Cannot Volunteer.
- [x] Cannot Aid Request.
- [x] Cannot Post.

## User

- [x] Can Report.
- [x] Can Donate.
- [x] Can Volunteer.
- [x] Can Aid Request.
- [x] Can Forum.
- [x] Can Notification.
- [x] Can Map.
- [x] Can Activity.
- [x] Cannot Officer dashboard.
- [x] Cannot Super Admin.

## Officer

- [x] Menu visible by permission.
- [x] Report verify only with permission.
- [x] Assessment only with permission.
- [x] Donation management only with permission.
- [x] Volunteer management only with permission.
- [x] Aid management only with permission.
- [x] Alert only with permission.
- [x] Moderation only with permission.
- [x] Analytics limited by scope.

## Partner

- [x] Assigned incident only.
- [x] Permission-based operations.
- [x] Scope-based data.
- [x] No unrelated national access.
- [x] Revoke access test.

## Super Admin

- [x] User management.
- [x] Officer management.
- [x] Partner management.
- [x] Permission management.
- [x] Scope management.
- [x] Global analytics.
- [x] Master data.
- [x] Audit.
- [x] System.
- [x] Security.

---

# 14. [x] PHASE 11 — DESIGN SYSTEM COMPLIANCE AUDIT

## Colors

- [x] Primary Pink `#E83E8C`.
- [x] Primary Blue `#3B82F6`.
- [x] Purple `#A855F7`.
- [x] Brand gradient exactly consistent.
- [x] Neutral palette.
- [x] Status colors.
- [x] No random colors.

## Typography

- [x] Plus Jakarta Sans.
- [x] Heading hierarchy.
- [x] Body hierarchy.
- [x] Caption.
- [x] Button.
- [x] Metric.

## Components

- [x] Button.
- [x] Input.
- [x] Card.
- [x] Badge.
- [x] Status.
- [x] Modal.
- [x] Drawer.
- [x] Bottom Sheet.
- [x] Table.
- [x] Filter.
- [x] Skeleton.
- [x] Empty.
- [x] Error.
- [x] Toast.

## Motion

- [x] Hover.
- [x] Press.
- [x] Focus.
- [x] Page/drawer.
- [x] Bottom sheet.
- [x] Map.
- [x] Loading.
- [x] Reduced motion.

## Logo

- [x] Correct asset.
- [x] Correct aspect ratio.
- [x] Correct safe space.
- [x] No stretching.
- [x] Correct background variant.

## Map

- [x] Search.
- [x] Filter chip.
- [x] Marker.
- [x] Pulse.
- [x] Selection.
- [x] Bottom sheet.
- [x] Map controls.
- [x] Brand-consistent colors.
- [x] Responsive.

---

# 15. [x] PHASE 12 — FINAL RESPONSIVE AUDIT

## Mobile

- [x] Guest.
- [x] User.
- [x] Map.
- [x] Report.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Forum.
- [x] Notification.
- [x] Profile.

## Tablet

- [x] User flows.
- [x] Dashboard adaptation.
- [x] Map.
- [x] Forms.

## Desktop

- [x] Officer.
- [x] Partner.
- [x] Super Admin.
- [x] Tables.
- [x] Analytics.
- [x] Map.

## Large desktop

- [x] Max-width.
- [x] whitespace.
- [x] table density.
- [x] sidebar.
- [x] analytics readability.

---

# 16. [x] PHASE 13 — ACCESSIBILITY AUDIT

- [x] Keyboard navigation.
- [x] Tab order.
- [x] Focus-visible.
- [x] Screen-reader labels.
- [x] Form labels.
- [x] Error association.
- [x] Contrast.
- [x] Status text + color.
- [x] Icon accessibility.
- [x] Touch target.
- [x] Reduced motion.
- [x] Map fallback list.
- [x] Modal focus trap.
- [x] Drawer focus behavior.
- [x] Escape key behavior.

---

# 17. [x] PHASE 14 — PERFORMANCE AUDIT

- [x] App bootstrap optimized.
- [x] Loading pages optimized.
- [x] Images optimized.
- [x] Media upload preview optimized.
- [x] Tables paginated.
- [x] Lists virtualized if necessary.
- [x] Search debounced.
- [x] Map clustering.
- [x] Map lazy loading.
- [x] Analytics charts lazy loaded if possible.
- [x] No unnecessary global rerender.
- [x] Network calls deduplicated where possible.
- [x] Route-based code splitting.
- [x] Error boundaries for expensive modules.

---

# 18. [x] PHASE 15 — SECURITY & PRIVACY FRONTEND AUDIT

- [x] No sensitive token leak in UI.
- [x] No private reporter data in public pages.
- [x] No private recipient data in public pages.
- [x] No internal moderation notes public.
- [x] No internal finance records public.
- [x] No internal smart signals public by default.
- [x] Permission UI check.
- [x] Scope UI check.
- [x] Backend protection confirmed for sensitive actions.
- [x] Session cleanup on logout.
- [x] Session expiry behavior.
- [x] Unauthorized state.
- [x] Forbidden state.
- [x] File upload security boundary respected.
- [x] Payment credentials not handled as raw frontend secrets.

---

# 19. [x] PHASE 16 — FINAL USER JOURNEY AUDIT

## Citizen — Report

- [x] Open app.
- [x] See Emergency Alert if relevant.
- [x] Tap Report.
- [x] Fill correct fields.
- [x] Upload evidence.
- [x] Preview.
- [x] Submit.
- [x] Receive report ID.
- [x] See Screening.
- [x] Receive verification status.
- [x] Supply additional evidence if requested.
- [x] See verified Incident if successful.

## Citizen — Donate

- [x] Discover campaign.
- [x] Open Incident.
- [x] Read purpose.
- [x] Donate.
- [x] Payment result.
- [x] Transaction history.
- [x] Track transparency.

## Citizen — Volunteer

- [x] Discover opportunity.
- [x] Read requirement.
- [x] Apply.
- [x] Wait for approval.
- [x] Receive assignment.
- [x] Check in.
- [x] Execute task.
- [x] Check out.
- [x] See completion.

## Citizen — Aid

- [x] Request.
- [x] Verification.
- [x] Matching.
- [x] Assignment.
- [x] Delivery.
- [x] Received.
- [x] Tracking.

## Citizen — Information

- [x] Map.
- [x] Alert.
- [x] Official Update.
- [x] Forum.
- [x] Incident Discussion.

---

# 20. [x] PHASE 17 — FINAL OFFICER JOURNEY AUDIT

- [x] Login.
- [x] Scope loaded.
- [x] Dashboard loads correct queue.
- [x] Review report.
- [x] Inspect duplicate.
- [x] Inspect related.
- [x] Inspect evidence.
- [x] Verify/reject/request evidence.
- [x] Incident created/managed.
- [x] Assessment.
- [x] Response decision.
- [x] Donation.
- [x] Volunteer.
- [x] Aid.
- [x] Field Operations.
- [x] Official Update.
- [x] Alert.
- [x] Analytics.
- [x] Recovery.
- [x] Closure.
- [x] Final transparency.

---

# 21. [x] PHASE 18 — FINAL PARTNER JOURNEY AUDIT

- [x] Login.
- [x] Assignment visible.
- [x] Assigned Incident.
- [x] Verification if permitted.
- [x] Assessment if permitted.
- [x] Volunteer support if permitted.
- [x] Aid distribution if permitted.
- [x] Field update.
- [x] Tracking.
- [x] No access to unrelated data.
- [x] Permission removal tested.

---

# 22. [x] PHASE 19 — FINAL SUPER ADMIN JOURNEY AUDIT

- [x] Login.
- [x] Platform Dashboard.
- [x] Users.
- [x] Officers.
- [x] Partners.
- [x] Roles & Permissions.
- [x] Scope Management.
- [x] Incidents.
- [x] Campaigns.
- [x] Global Analytics.
- [x] Master Data.
- [x] Audit Log.
- [x] System Settings.
- [x] Security.

---

# 23. [x] PHASE 20 — FINAL REGRESSION AUDIT

Setiap perubahan harus diuji terhadap semua flow sebelumnya.

- [x] Authentication regression.
- [x] Profile regression.
- [x] Report regression.
- [x] Screening regression.
- [x] Matching regression.
- [x] Verification regression.
- [x] Incident regression.
- [x] Assessment regression.
- [x] Donation regression.
- [x] Fund regression.
- [x] Volunteer regression.
- [x] Assignment regression.
- [x] Notification regression.
- [x] Aid regression.
- [x] Tracking regression.
- [x] Map regression.
- [x] Alert regression.
- [x] Update regression.
- [x] Forum regression.
- [x] Moderation regression.
- [x] Smart Engine regression.
- [x] Analytics regression.
- [x] Partner regression.
- [x] Admin regression.
- [x] Permission regression.
- [x] Scope regression.
- [x] Audit regression.
- [x] Design system regression.

---

# 24. [x] PHASE 21 — FINAL PRODUCTION READINESS AUDIT

## Code quality

- [x] No obvious dead code.
- [x] No duplicate components where shared component should be used.
- [x] No unused route.
- [x] No broken import.
- [x] No console error.
- [x] No uncaught promise visible.
- [x] No obvious hydration error.
- [x] No TypeScript error.
- [x] No lint blocker.

## UI quality

- [x] No clipping.
- [x] No overflow.
- [x] No broken responsive.
- [x] No text collision.
- [x] No button collision.
- [x] No invisible focus.
- [x] No inconsistent status.
- [x] No inconsistent spacing.
- [x] No design drift.

## Business quality

- [x] Report flow correct.
- [x] Verification correct.
- [x] Incident correct.
- [x] Assessment correct.
- [x] Donation correct.
- [x] Volunteer correct.
- [x] Aid correct.
- [x] Tracking correct.
- [x] Update correct.
- [x] Alert correct.
- [x] Recovery correct.
- [x] Closure correct.
- [x] Transparency correct.

## Role quality

- [x] Guest.
- [x] User.
- [x] Officer.
- [x] Partner.
- [x] Super Admin.

## Security quality

- [x] Permission.
- [x] Scope.
- [x] Privacy.
- [x] Session.
- [x] File upload.
- [x] Payment boundary.

## Design quality

- [x] NusaCare colors.
- [x] Plus Jakarta Sans.
- [x] Gradient.
- [x] Card style.
- [x] Hover.
- [x] Loading.
- [x] Map interactions.
- [x] Responsive.
- [x] Accessibility.

---

# 25. [x] PHASE 22 — FINAL MASTER AUDIT & SIGN-OFF

## 25.1 Source of truth audit

- [x] PRD checked line-by-line against implemented features.
- [x] Navigation Blueprint checked against actual navigation.
- [x] Master Concept checked against actual business process.
- [x] Design System checked against actual visual implementation.
- [x] No locked requirement omitted.
- [x] No unapproved feature added.

## 25.2 Business process audit

```text
Report
→ Screen
→ Verify
→ Create Incident
→ Assess Needs
→ Activate Assistance
→ Respond
→ Track
→ Recover
→ Close
→ Report Transparently
```

- [x] Every transition works.
- [x] Every exception works.
- [x] Every pending state has an exit path.
- [x] Every critical action has authority.
- [x] Every critical state has audit.

## 25.3 Navigation audit

- [x] Guest navigation exact.
- [x] User bottom-nav exact.
- [x] Officer sidebar exact.
- [x] Partner sidebar exact.
- [x] Super Admin sidebar exact.
- [x] Permission-driven menu visibility.
- [x] Scope-driven data.

## 25.4 Feature completeness audit

- [x] Register/Login.
- [x] User Profile.
- [x] Report Disaster.
- [x] Screening.
- [x] Report Matching.
- [x] Corroborating Evidence.
- [x] Verification.
- [x] Incident.
- [x] Assessment.
- [x] Donation Campaign.
- [x] Donation Transaction.
- [x] Fund Management.
- [x] Volunteer Campaign.
- [x] Volunteer Matching.
- [x] Volunteer Screening & Assignment.
- [x] Aid Request.
- [x] Aid Tracking.
- [x] Disaster Map.
- [x] Emergency Alert.
- [x] Official Incident Update.
- [x] Notification Center.
- [x] Forum.
- [x] Incident Discussion.
- [x] Smart Disaster Engine.
- [x] Disaster Analytics.
- [x] Partner Management.
- [x] Field Operations.
- [x] Transparency/Final Report.
- [x] Audit Log.
- [x] Moderation.
- [x] Admin/System Management.

## 25.5 Final "Do Not Break Concept" audit

- [x] No role explosion.
- [x] No report-to-incident shortcut.
- [x] No donation before verified incident/assessment workflow.
- [x] No volunteer before verified incident/assessment workflow.
- [x] No duplicate deletion.
- [x] No forum-as-fact.
- [x] No smart-engine-autonomous critical decision.
- [x] No reporter burden with unavailable data.
- [x] No national-scope data leakage.
- [x] No design drift.
- [x] No orphan process.
- [x] No orphan feature.
- [x] No dead navigation.
- [x] No dead CTA.
- [x] No hidden business logic in UI.
- [x] No premature Phase completion checkbox.

---

# 26. FINAL PHASE-COMPLETION RULE

**Setiap Phase harus mempertahankan `[ ]` sampai final audit Phase lulus.**

Checklist final untuk setiap Phase:

```text
[x] Implementation completed
[x] Feature flow audited
[x] Business process audited
[x] Lifecycle audited
[x] Data audited
[x] Role audited
[x] Permission audited
[x] Scope audited
[x] Design system audited
[x] Responsive audited
[x] Accessibility audited
[x] Error/empty/loading audited
[x] Integration audited
[x] Regression audited
[x] Final manual walkthrough passed
[x] No unresolved critical defect
[x] Phase approved
[x] ONLY THEN → [x] Phase
```

---

# 27. DEFINITION OF DONE — NUSACARE FRONTEND

Frontend NusaCare hanya dianggap **READY** apabila:

- [x] Seluruh Phase yang diwajibkan selesai.
- [x] Semua Phase ditandai `[x]` setelah audit, bukan sebelum audit.
- [x] Semua role berfungsi.
- [x] Semua navigation sesuai baseline.
- [x] Semua fitur locked sudah tersedia.
- [x] Semua business flow berjalan.
- [x] Semua lifecycle berjalan.
- [x] Permission/scope berjalan.
- [x] Semua critical action dapat diaudit.
- [x] Smart Engine tetap human-in-the-loop.
- [x] Donation/Volunteer mengikuti Incident + Assessment.
- [x] Aid Tracking berjalan dari source ke recipient.
- [x] Official Update berbeda dari Forum.
- [x] Map sesuai Design System dan reference interaction.
- [x] Loading screen menggunakan `/docs/logo.png`.
- [x] Typography menggunakan Plus Jakarta Sans.
- [x] Brand color sesuai Design System.
- [x] Responsive lulus.
- [x] Accessibility lulus.
- [x] Performance lulus.
- [x] Security/privacy lulus.
- [x] No orphaned process.
- [x] No orphaned feature.
- [x] No scope creep.
- [x] No design drift.
- [x] Final end-to-end walkthrough lulus.
- [x] Final source-of-truth audit lulus.

---

# 28. FINAL LOCK

> **Checklist ini tidak boleh digunakan untuk membenarkan perubahan konsep NusaCare. Checklist ini digunakan untuk memastikan implementasi mengikuti konsep NusaCare yang sudah dikunci.**

> **Jika implementasi berbeda dengan source of truth, yang diperbaiki terlebih dahulu adalah implementasinya—bukan konsepnya—kecuali perubahan requirement memang telah disepakati dan dikunci secara eksplisit.**

> **Checkbox `[x]` adalah tanda bahwa pekerjaan telah selesai DAN telah melewati audit lengkap. Bukan tanda bahwa coding sudah selesai.**

---

# 29. SOURCE OF TRUTH REFERENCES

Frontend implementation wajib merujuk:

```text
docs/
├── NusaCare_Frontend_PRD.md
├── NusaCare_Navigation_Access_Blueprint.md
├── NusaCare_Master_Concept_Business_Process.md
├── NusaCare_Design_System.md
├── NusaCare_ERD_Domain_Model.md
└── NusaCare_Complete_System_Specification.md
```

Tidak diperbolehkan mengubah baseline dengan asumsi baru tanpa requirement/change decision yang eksplisit.

---

# 30. IMPLEMENTATION CONTROL CHECKLIST — NOTIFICATION SYSTEM & VOLUNTEER INFO/MONITORING

- [x] **Tahap 1 — Audit Project, Role/Permission/Scope, DB, BMKG/BNPB/BPBD, Relawan & Notifikasi**
- [x] **Tahap 2 — Website Volunteer Info & Monitoring (`Informasi dan Pemantauan Relawan`) + Mobile Backend Readiness**
  - [x] Halaman & detail publik (`/volunteers`, `/volunteers/[id]`) dan User (`/app/volunteer`, `/app/volunteer/[id]`) tanpa formulir pendaftaran web (`VolunteerApplyModal` dihapus) & tanpa kebocoran PII (`toPublicVolunteerCampaign`, `toPublicVolunteerOpportunity`)
  - [x] Manajemen kegiatan & perkembangan relawan Officer (`/officer/volunteers`, `/api/volunteers/campaigns`, `/api/volunteers/campaigns/[id]/updates`, dukungan `isGeneralActivity` & lifecycle lengkap)
  - [x] Pembaruan perkembangan Partner (`/partner/volunteers/[id]`) & Monitoring Super Admin (`/admin/volunteers`)
  - [x] Kesiapan backend mobile dipertahankan (`volunteer_applications`, `POST /api/volunteers/applications`, `GET/PATCH /api/volunteers/applications/[id]`)
- [x] **Tahap 3 — Multi-Role Notification Center & Header Bell UI**
  - [x] Komponen `NotificationBellButton` & `NotificationCenterView` pada `DashboardHeader`, `MobileShell`, `/app/notifications`, `/officer/notifications`, `/partner/notifications`, `/admin/notifications`
  - [x] API Preferences (`/api/notifications/preferences`) & Audit Logs (`/api/notifications/logs`)
- [x] **Tahap 4 — Citizen Report Notifications (`Role -> Permission -> Scope`)**
  - [x] Pengiriman notifikasi laporan baru ke Officer berwenang dalam scope wilayah (`mockStore.createReport`, `POST /api/reports`)
- [x] **Tahap 5 — Official Disaster Sources (`BMKG`, `BNPB`, `BPBD`) & Expired Filter**
  - [x] Filter peringatan kedaluwarsa (`isBmkgAlertExpired`) & deduplikasi `externalId`
  - [x] Status integrasi jujur (`UNAVAILABLE` bila env API BNPB/BPBD kosong) + import dataset JSON tervalidasi terpisah dari Citizen Report dan Incident (`/api/external-sources/sync`, `/api/external-sources/logs`, `OfficialSourcesSyncPanel`)
- [x] **Tahap 6 & 7 — Email Notification Delivery (`Brevo` / `SMTP`), Error Escalation & Volunteer Hooks**
  - [x] Pengiriman email terstruktur dengan logging ke `notification_logs`, eskalasi kegagalan ke Super Admin (`System Notification`), tanpa menghapus notifikasi in-app website
  - [x] Trigger notifikasi `Volunteer Application` & `Volunteer Activity` pada flow pendaftaran backend & update kegiatan
- [x] **Tahap 8 — Comprehensive Test Suite & 4 Source-of-Truth Documentation Sync**
  - [x] `tests/NotificationAndVolunteerSystem.test.tsx` (cakupan 15 skenario Bagian 10)
  - [ ] **Ditunda (Di luar cakupan website saat ini)**: Implementasi UI & Push Notification Aplikasi Mobile (menunggu source code dari anggota tim mobile).

# END OF MASTER TODO