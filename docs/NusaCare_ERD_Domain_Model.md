# NUSACARE — MASTER DATABASE DOMAIN MODEL & ENTITY RELATIONSHIP SPECIFICATION (ERD)

> **Document Status:** Authoritative Master Database Architecture & ERD Specification  
> **Source-of-Truth Basis:** `NusaCare_Frontend_PRD.md`, `NusaCare_Master_Concept_Business_Process.md`, `NusaCare_Complete_System_Specification.md` (Sections 52 & 53).  
> **Engine Target:** PostgreSQL 16+ with PostGIS Extension.

---

# 1. CORE ARCHITECTURAL INVARIANTS & PRINCIPLES

1. **Report ≠ Incident:**  
   Laporan bencana dari masyarakat (`reports`) adalah data mentah yang belum divalidasi. Laporan baru dapat melahirkan `incidents` setelah melalui screening dan lolos verifikasi resmi (`verification_decisions` dengan status `VERIFIED`).
2. **Reporter ≠ Victim:**  
   Pelapor bencana (`reporter_user_id`) tidak otomatis menjadi korban. Permohonan bantuan warga tercatat terpisah dalam entitas `aid_requests`.
3. **Duplicate ≠ Deleted:**  
   Laporan serupa (`report_matches`) tidak dihapus, melainkan dikonsolidasikan ke dalam Evidence Pool (`evidence`) untuk memperkuat kepastian situasi lapangan.
4. **Related ≠ Duplicate:**  
   Kejadian bencana sekunder (misal tanah longsor akibat gempa) dicatat sebagai kejadian berelasi, bukan duplikat.
5. **Forum ≠ Official Incident Update:**  
   Diskusi publik warga (`forum_posts`, `forum_comments`) terpisah secara struktural dan otoritatif dari siaran resmi komando tanggap darurat (`incident_updates`).
6. **Smart Disaster Engine Assistive:**  
   Mesin rekomendasi/matching (`report_matches`, `smart_engine_scores`) hanya memproduksi skor dan sinyal asistensi; keputusan final selalu berada di tangan petugas berwenang.
7. **Donation and Volunteer Independence:**  
   Penggalangan dana (`donation_campaigns`) dan relawan (`volunteer_campaigns`) adalah saluran respon mandiri di bawah insiden yang dapat diaktifkan secara terpisah berdasarkan hasil asesmen (`response_decisions`).
8. **Financial Integrity & Webhook Idempotency:**  
   Transaksi donasi (`donation_transactions`) hanya berubah menjadi `PAID` melalui callback payment gateway yang terotentikasi dan diverifikasi tandatangannya (`payment_events`).
9. **Audit Trail Immutability:**  
   Seluruh aksi kritis (verifikasi, perubahan status insiden, mutasi keuangan, tugas relawan, pengiriman bantuan, publikasi peringatan darurat) wajib dicatat dalam `audit_logs` yang bersifat append-only.

---

# 2. GLOBAL ENTITY-RELATIONSHIP DIAGRAM (MERMAID ERD)

```mermaid
erDiagram
    %% USER & IDENTITY DOMAIN
    USERS ||--|| USER_PROFILES : has
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : defines
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
    USERS ||--o{ USER_SCOPES : restricted_by
    SCOPES ||--o{ USER_SCOPES : applies
    USERS ||--o| PARTNER_ORGANIZATIONS : represents

    %% REPORT & VERIFICATION DOMAIN
    USERS ||--o{ REPORTS : submits
    REPORTS ||--o{ REPORT_MEDIA : attaches
    REPORTS ||--o{ REPORT_MATCHES : matched_as_primary
    REPORTS ||--o{ REPORT_MATCHES : matched_as_candidate
    REPORTS ||--|| VERIFICATION_CASES : creates
    VERIFICATION_CASES ||--o{ VERIFICATION_DECISIONS : yields
    VERIFICATION_CASES ||--o{ EVIDENCE_REQUESTS : requests
    REPORTS ||--o{ EVIDENCE : provides
    EVIDENCE ||--o{ EVIDENCE_RELATIONS : associates

    %% INCIDENT & ASSESSMENT DOMAIN
    VERIFICATION_DECISIONS ||--o| INCIDENTS : generates
    INCIDENTS ||--o{ INCIDENT_STATUS_HISTORY : transitions
    INCIDENTS ||--o{ ASSESSMENTS : evaluated_by
    ASSESSMENTS ||--o{ ASSESSMENT_VERSIONS : historical
    ASSESSMENTS ||--o{ NEEDS : specifies
    ASSESSMENTS ||--|| RESPONSE_DECISIONS : triggers

    %% DONATION & FUND DOMAIN
    INCIDENTS ||--o{ DONATION_CAMPAIGNS : funds
    DONATION_CAMPAIGNS ||--o{ DONATION_TRANSACTIONS : collects
    USERS ||--o{ DONATION_TRANSACTIONS : donates
    DONATION_TRANSACTIONS ||--o{ PAYMENT_EVENTS : webhooks
    DONATION_CAMPAIGNS ||--o{ FUND_ALLOCATIONS : earmarks
    FUND_ALLOCATIONS ||--o{ FUND_USAGES : disburses

    %% VOLUNTEER DOMAIN
    INCIDENTS ||--o{ VOLUNTEER_CAMPAIGNS : recruits
    VOLUNTEER_CAMPAIGNS ||--o{ VOLUNTEER_APPLICATIONS : receives
    USERS ||--o{ VOLUNTEER_APPLICATIONS : applies
    VOLUNTEER_APPLICATIONS ||--o{ VOLUNTEER_ASSIGNMENTS : assigns
    VOLUNTEER_ASSIGNMENTS ||--o{ VOLUNTEER_CHECKINS : tracks

    %% AID & LOGISTICS DOMAIN
    INCIDENTS ||--o{ AID_REQUESTS : targets
    USERS ||--o{ AID_REQUESTS : requests
    AID_REQUESTS ||--o{ AID_FULFILLMENTS : fulfills
    AID_FULFILLMENTS ||--o{ AID_TRACKING_EVENTS : routes

    %% COMMUNICATION, ALERT & FORUM DOMAIN
    INCIDENTS ||--o{ INCIDENT_UPDATES : broadcasts
    INCIDENTS ||--o{ EMERGENCY_ALERTS : warns
    EMERGENCY_ALERTS ||--o{ ALERT_DELIVERIES : delivers
    INCIDENTS ||--o{ FORUM_POSTS : discussed_in
    USERS ||--o{ FORUM_POSTS : authors
    FORUM_POSTS ||--o{ FORUM_COMMENTS : receives
    USERS ||--o{ FORUM_COMMENTS : comments
    FORUM_POSTS ||--o{ FORUM_REPORTS : flags
    FORUM_REPORTS ||--o{ MODERATION_ACTIONS : moderates

    %% NOTIFICATIONS & GOVERNANCE DOMAIN
    USERS ||--o{ NOTIFICATIONS : alerted_by
    INCIDENTS ||--|| TRANSPARENCY_REPORTS : compiles
    TRANSPARENCY_REPORTS ||--o{ TRANSPARENCY_REPORT_VERSIONS : revisions
    USERS ||--o{ AUDIT_LOGS : acts_as_actor
```

---

# 3. DOMAIN ARCHITECTURES & TABLE SCHEMAS

## 3.1 Domain 1: User, Identity & Access Control

### 1. `users`
Menyimpan kredensial autentikasi pengguna platform.
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
```

### 2. `user_profiles`
Menyimpan metadata profil warga dan preferensi relawan.
```sql
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    profile_area VARCHAR(255),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(32),
    volunteer_skills TEXT[],
    volunteer_experience TEXT,
    volunteer_availability VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 3. `roles` & `permissions`
Menyimpan 5 platform role dan kunci canonical permission.
```sql
CREATE TABLE roles (
    id VARCHAR(32) PRIMARY KEY, -- 'guest', 'user', 'officer', 'partner', 'admin'
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id VARCHAR(64) PRIMARY KEY, -- canonical key: 'report.verify', 'incident.manage', etc.
    module VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    role_id VARCHAR(32) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id VARCHAR(64) NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id VARCHAR(32) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);
```

### 4. `scopes` & `user_scopes`
Menentukan batasan wilayah yurisdiksi operasional petugas/partner.
```sql
CREATE TYPE scope_type_enum AS ENUM ('national', 'province', 'regency', 'incident', 'campaign', 'assignment');

CREATE TABLE scopes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type scope_type_enum NOT NULL,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(64),
    parent_scope_id UUID REFERENCES scopes(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_scopes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scope_id UUID NOT NULL REFERENCES scopes(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_user_scopes_user ON user_scopes(user_id);
```

### 5. `partner_organizations`
Organisasi mitra penanganan bencana eksternal (NGO, PMI, Basarnas, Kampus).
```sql
CREATE TABLE partner_organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    organization_type VARCHAR(64) NOT NULL,
    legal_number VARCHAR(128),
    address TEXT,
    contact_person VARCHAR(255),
    verified_at TIMESTAMPTZ,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3.2 Domain 2: Disaster Reporting & Verification Engine

### 6. `reports`
Laporan kejadian bencana dari masyarakat.
```sql
CREATE TYPE report_status_enum AS ENUM (
    'SUBMITTED', 'SCREENING', 'UNDER_VERIFICATION', 'VERIFIED', 'NEEDS_MORE_INFORMATION', 'REJECTED'
);

CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_number VARCHAR(32) NOT NULL UNIQUE,
    reporter_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    disaster_type VARCHAR(64) NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    address_description TEXT NOT NULL,
    event_description TEXT NOT NULL,
    impacts TEXT[] NOT NULL DEFAULT '{}',
    status report_status_enum NOT NULL DEFAULT 'SUBMITTED',
    location_lat NUMERIC(10, 7),
    location_lng NUMERIC(10, 7),
    location_precision VARCHAR(32) DEFAULT 'GEOCODED_ADDRESS',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_reporter ON reports(reporter_user_id);
```

### 7. `report_media`
Lampiran visual (foto/video bukti lapangan).
```sql
CREATE TABLE report_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    storage_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_report_media_report ON report_media(report_id);
```

### 8. `report_matches`
Sinyal kemiripan yang dihasilkan oleh Smart Disaster Engine.
```sql
CREATE TYPE match_type_enum AS ENUM ('POTENTIAL_DUPLICATE', 'RELATED_REPORT', 'RELATED_INCIDENT');

CREATE TABLE report_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    primary_report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    candidate_report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    candidate_incident_id UUID,
    match_type match_type_enum NOT NULL,
    confidence_score NUMERIC(5, 2) NOT NULL,
    spatial_distance_meters NUMERIC(10, 2),
    time_window_minutes INT,
    matching_signals JSONB NOT NULL DEFAULT '{}',
    is_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 9. `verification_cases` & `verification_decisions`
Alur verifikasi resmi oleh Petugas NusaCare.
```sql
CREATE TYPE verification_decision_enum AS ENUM ('VERIFIED', 'NEEDS_MORE_INFORMATION', 'REJECTED');

CREATE TABLE verification_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL UNIQUE REFERENCES reports(id) ON DELETE CASCADE,
    assigned_officer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    opened_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMPTZ
);

CREATE TABLE verification_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL REFERENCES verification_cases(id) ON DELETE CASCADE,
    decided_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    decision verification_decision_enum NOT NULL,
    decision_notes TEXT,
    rejection_reason VARCHAR(255),
    decided_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 10. `evidence_requests`
Permintaan bukti tambahan jika laporan berstatus `NEEDS_MORE_INFORMATION`.
```sql
CREATE TABLE evidence_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL REFERENCES verification_cases(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    instructions TEXT NOT NULL,
    deadline_at TIMESTAMPTZ NOT NULL,
    is_fulfilled BOOLEAN NOT NULL DEFAULT FALSE,
    fulfilled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 11. `evidence` & `evidence_relations`
Evidence Pool konsolidasi foto, video, dan verifikasi lapangan.
```sql
CREATE TABLE evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type VARCHAR(64) NOT NULL, -- 'REPORT_MEDIA', 'FIELD_OFFICER', 'PARTNER'
    source_id UUID NOT NULL,
    media_url TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evidence_relations (
    evidence_id UUID NOT NULL REFERENCES evidence(id) ON DELETE CASCADE,
    target_type VARCHAR(64) NOT NULL, -- 'REPORT', 'INCIDENT'
    target_id UUID NOT NULL,
    PRIMARY KEY (evidence_id, target_type, target_id)
);
```

---

## 3.3 Domain 3: Incident Management & Needs Assessment

### 12. `incidents`
Kasus bencana resmi yang dikelola komando tanggap darurat platform.
```sql
CREATE TYPE incident_status_enum AS ENUM (
    'VERIFIED', 'ASSESSMENT', 'RESPONSE_READY', 'ACTIVE_RESPONSE', 'RECOVERY', 'CLOSURE_REVIEW', 'CLOSED'
);

CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_number VARCHAR(32) NOT NULL UNIQUE,
    source_report_id UUID NOT NULL REFERENCES reports(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    disaster_type VARCHAR(64) NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    location_lat NUMERIC(10, 7) NOT NULL,
    location_lng NUMERIC(10, 7) NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    description TEXT NOT NULL,
    impact_summary TEXT NOT NULL,
    status incident_status_enum NOT NULL DEFAULT 'VERIFIED',
    scope_id UUID REFERENCES scopes(id) ON DELETE SET NULL,
    responsible_officer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_incidents_status ON incidents(status);
```

### 13. `incident_status_history`
Audit transisi status siklus hidup insiden.
```sql
CREATE TABLE incident_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    previous_status incident_status_enum,
    next_status incident_status_enum NOT NULL,
    actor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reason TEXT,
    transitioned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_incident_history_incident ON incident_status_history(incident_id);
```

### 14. `assessments` & `assessment_versions`
Hasil kajian lapangan dampak dan kebutuhan korban bencana.
```sql
CREATE TYPE assessment_status_enum AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED');
CREATE TYPE priority_level_enum AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');

CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    lead_assessor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status assessment_status_enum NOT NULL DEFAULT 'PENDING',
    priority priority_level_enum NOT NULL DEFAULT 'MEDIUM',
    affected_people INT NOT NULL DEFAULT 0,
    displaced_people INT NOT NULL DEFAULT 0,
    damaged_houses INT NOT NULL DEFAULT 0,
    infrastructure_damage_summary TEXT,
    field_observations TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessment_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot_data JSONB NOT NULL,
    archived_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    archived_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 15. `needs`
Item kebutuhan logistik dan tenaga spesifik hasil kajian.
```sql
CREATE TABLE needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    category VARCHAR(64) NOT NULL, -- 'FOOD', 'SHELTER', 'MEDICINE', 'WATER', 'VOLUNTEER'
    item_name VARCHAR(255) NOT NULL,
    quantity_requested INT NOT NULL,
    quantity_fulfilled INT NOT NULL DEFAULT 0,
    unit VARCHAR(64) NOT NULL,
    urgency priority_level_enum NOT NULL DEFAULT 'HIGH',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 16. `response_decisions`
Keputusan komando pembukaan kampanye donasi, relawan, dan bantuan logistik.
```sql
CREATE TABLE response_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL UNIQUE REFERENCES incidents(id) ON DELETE CASCADE,
    decided_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    donation_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    volunteer_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    aid_requests_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    emergency_alert_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    decision_rationale TEXT,
    decided_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3.4 Domain 4: Donation & Financial Transparency

### 17. `donation_campaigns`
Kampanye penggalangan dana kemanusiaan resmi.
```sql
CREATE TYPE campaign_status_enum AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'CLOSING', 'CLOSED');

CREATE TABLE donation_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    target_amount NUMERIC(15, 2) NOT NULL,
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    purpose TEXT NOT NULL,
    status campaign_status_enum NOT NULL DEFAULT 'DRAFT',
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    approved_by UUID REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 18. `donation_transactions` & `payment_events`
Transaksi donasi warga dan pencatatan webhook pembayaran.
```sql
CREATE TYPE payment_status_enum AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED');

CREATE TABLE donation_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_number VARCHAR(32) NOT NULL UNIQUE,
    campaign_id UUID NOT NULL REFERENCES donation_campaigns(id) ON DELETE RESTRICT,
    donor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount NUMERIC(15, 2) NOT NULL,
    payment_method VARCHAR(64) NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    status payment_status_enum NOT NULL DEFAULT 'PENDING',
    payment_gateway_ref VARCHAR(128),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_donation_tx_campaign ON donation_transactions(campaign_id);
CREATE INDEX idx_donation_tx_donor ON donation_transactions(donor_user_id);

CREATE TABLE payment_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES donation_transactions(id) ON DELETE CASCADE,
    idempotency_key VARCHAR(128) NOT NULL UNIQUE,
    gateway_event_name VARCHAR(64) NOT NULL,
    raw_payload JSONB NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 19. `fund_allocations` & `fund_usages`
Pemisahan alokasi dana dan pencatatan realisasi penggunaan dana di lapangan.
```sql
CREATE TABLE fund_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES donation_campaigns(id) ON DELETE RESTRICT,
    need_id UUID REFERENCES needs(id) ON DELETE SET NULL,
    allocated_amount NUMERIC(15, 2) NOT NULL,
    allocated_for VARCHAR(255) NOT NULL,
    authorized_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    allocated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fund_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    allocation_id UUID NOT NULL REFERENCES fund_allocations(id) ON DELETE CASCADE,
    disbursed_amount NUMERIC(15, 2) NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    purpose TEXT NOT NULL,
    receipt_evidence_url TEXT,
    disbursed_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    disbursed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3.5 Domain 5: Volunteer Management & Field Operations

### 20. `volunteer_campaigns`
Rekrutmen relawan penanganan darurat.
```sql
CREATE TYPE volunteer_campaign_status_enum AS ENUM (
    'DRAFT', 'ACTIVE', 'RECRUITMENT_CLOSED', 'IN_OPERATION', 'COMPLETED', 'CLOSED'
);

CREATE TABLE volunteer_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    role_needed VARCHAR(255) NOT NULL,
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    location VARCHAR(255) NOT NULL,
    capacity INT NOT NULL,
    enrolled_count INT NOT NULL DEFAULT 0,
    status volunteer_campaign_status_enum NOT NULL DEFAULT 'DRAFT',
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 21. `volunteer_applications` & `volunteer_assignments`
Pendaftaran dan penugasan relawan lapangan.
```sql
CREATE TYPE volunteer_app_status_enum AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED', 'WAITLISTED');
CREATE TYPE volunteer_asg_status_enum AS ENUM ('ASSIGNED', 'CHECKED_IN', 'IN_PROGRESS', 'CHECKED_OUT', 'COMPLETED', 'NO_SHOW');

CREATE TABLE volunteer_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES volunteer_campaigns(id) ON DELETE CASCADE,
    volunteer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    match_score NUMERIC(5, 2),
    status volunteer_app_status_enum NOT NULL DEFAULT 'SUBMITTED',
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE volunteer_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL UNIQUE REFERENCES volunteer_applications(id) ON DELETE CASCADE,
    task_description TEXT NOT NULL,
    status volunteer_asg_status_enum NOT NULL DEFAULT 'ASSIGNED',
    assigned_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE volunteer_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES volunteer_assignments(id) ON DELETE CASCADE,
    check_in_at TIMESTAMPTZ NOT NULL,
    check_out_at TIMESTAMPTZ,
    location_lat NUMERIC(10, 7),
    location_lng NUMERIC(10, 7),
    notes TEXT
);
```

---

## 3.6 Domain 6: Aid Requests & End-to-End Logistics Tracking

### 22. `aid_requests`
Permohonan bantuan logistik dari warga, posko, atau relawan.
```sql
CREATE TYPE aid_request_status_enum AS ENUM (
    'SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'MATCHED', 'ASSIGNED', 'IN_DELIVERY', 'DELIVERED', 'RECEIVED', 'REJECTED', 'CANCELLED', 'EXPIRED', 'UNABLE_TO_FULFILL'
);

CREATE TABLE aid_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number VARCHAR(32) NOT NULL UNIQUE,
    incident_id UUID REFERENCES incidents(id) ON DELETE SET NULL,
    requester_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    request_type VARCHAR(64) NOT NULL, -- 'FOOD', 'MEDICINE', 'CLOTHING', 'SHELTER_KIT'
    quantity INT NOT NULL,
    unit VARCHAR(32) NOT NULL,
    delivery_address TEXT NOT NULL,
    recipient_phone VARCHAR(32) NOT NULL,
    urgency priority_level_enum NOT NULL DEFAULT 'HIGH',
    status aid_request_status_enum NOT NULL DEFAULT 'SUBMITTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_aid_requests_requester ON aid_requests(requester_user_id);
CREATE INDEX idx_aid_requests_status ON aid_requests(status);
```

### 23. `aid_fulfillments` & `aid_tracking_events`
Pelacakan pengiriman logistik dari pos komando hingga diterima warga pemohon.
```sql
CREATE TYPE aid_tracking_status_enum AS ENUM (
    'PLANNED', 'PREPARING', 'DISPATCHED', 'IN_TRANSIT', 'ARRIVED', 'DELIVERED', 'RECEIVED', 'ISSUE_REPORTED'
);

CREATE TABLE aid_fulfillments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aid_request_id UUID NOT NULL UNIQUE REFERENCES aid_requests(id) ON DELETE RESTRICT,
    assigned_partner_id UUID REFERENCES partner_organizations(id) ON DELETE SET NULL,
    dispatched_officer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    current_status aid_tracking_status_enum NOT NULL DEFAULT 'PLANNED',
    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

CREATE TABLE aid_tracking_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fulfillment_id UUID NOT NULL REFERENCES aid_fulfillments(id) ON DELETE CASCADE,
    status aid_tracking_status_enum NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    event_notes TEXT,
    proof_of_delivery_url TEXT,
    recorded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_aid_tracking_fulfillment ON aid_tracking_events(fulfillment_id);
```

---

## 3.7 Domain 7: Communications, Official Updates, Alerts & Forum

### 24. `incident_updates`
Pembaruan resmi yang diterbitkan oleh pos komando insiden.
```sql
CREATE TABLE incident_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    access_road_status VARCHAR(255),
    shelter_status VARCHAR(255),
    published_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 25. `emergency_alerts` & `alert_deliveries`
Peringatan bahaya darurat instan kepada masyarakat.
```sql
CREATE TYPE alert_severity_enum AS ENUM ('CRITICAL', 'HIGH', 'ADVISORY');
CREATE TYPE alert_status_enum AS ENUM ('DRAFT', 'APPROVED', 'SENT', 'UPDATED', 'RESOLVED');

CREATE TABLE emergency_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    instruction TEXT NOT NULL,
    target_region VARCHAR(255) NOT NULL,
    severity alert_severity_enum NOT NULL,
    status alert_status_enum NOT NULL DEFAULT 'DRAFT',
    authorized_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    published_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alert_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID NOT NULL REFERENCES emergency_alerts(id) ON DELETE CASCADE,
    channel VARCHAR(32) NOT NULL, -- 'PUSH', 'SMS', 'IN_APP'
    recipient_count INT NOT NULL DEFAULT 0,
    delivered_count INT NOT NULL DEFAULT 0,
    dispatched_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 26. `forum_posts`, `forum_comments`, `forum_reports` & `moderation_actions`
Diskusi komunitas warga dan alur moderasi.
```sql
CREATE TABLE forum_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES incidents(id) ON DELETE SET NULL,
    author_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(64) NOT NULL, -- 'EDUKASI', 'KONDISI_LAPANGAN', 'TANYA_JAWAB'
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    upvotes INT NOT NULL DEFAULT 0,
    comments_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE forum_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    author_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE forum_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_type VARCHAR(32) NOT NULL, -- 'POST', 'COMMENT'
    target_id UUID NOT NULL,
    reported_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE moderation_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES forum_reports(id) ON DELETE SET NULL,
    moderator_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    action_taken VARCHAR(64) NOT NULL, -- 'HIDE', 'DELETE', 'DISMISS', 'WARN_USER'
    action_reason TEXT NOT NULL,
    acted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3.8 Domain 8: System Notifications, Audit Logs & Transparency

### 27. `notifications`
Pusat pengantaran notifikasi multi-kategori ke akun pengguna.
```sql
CREATE TYPE notification_category_enum AS ENUM (
    'Report', 'Verification', 'Donation', 'Volunteer', 'Assignment', 'Aid', 'Incident', 'Emergency'
);
CREATE TYPE notification_status_enum AS ENUM ('UNREAD', 'READ', 'ARCHIVED');

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category notification_category_enum NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    deep_link TEXT NOT NULL,
    source_type VARCHAR(64) NOT NULL,
    source_id UUID NOT NULL,
    status notification_status_enum NOT NULL DEFAULT 'UNREAD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_notifications_user_status ON notifications(user_id, status);
```

### 28. `audit_logs`
Pencatatan riwayat audit append-only yang tidak dapat diubah (immutable).
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    actor_role VARCHAR(32) NOT NULL,
    action VARCHAR(128) NOT NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id UUID NOT NULL,
    old_value JSONB,
    new_value JSONB,
    metadata JSONB NOT NULL DEFAULT '{}',
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
```

### 29. `transparency_reports` & `transparency_report_versions`
Laporan transparansi pertanggungjawaban pasca penutupan tanggap darurat bencana.
```sql
CREATE TABLE transparency_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL UNIQUE REFERENCES incidents(id) ON DELETE CASCADE,
    total_donations_collected NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_donations_disbursed NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_volunteers_mobilized INT NOT NULL DEFAULT 0,
    total_aid_requests_fulfilled INT NOT NULL DEFAULT 0,
    summary_narrative TEXT NOT NULL,
    approved_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transparency_report_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES transparency_reports(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    report_data JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 4. CARDINALITY AND RELATIONSHIP MATRIX (SECTION 53)

| Entity 1 | Cardinality | Entity 2 | Business Description |
| :--- | :---: | :--- | :--- |
| `users` | 1 : 1 | `user_profiles` | Setiap user memiliki tepat 1 profil identitas & keahlian relawan. |
| `users` | 1 : N | `user_roles` | Pengguna dapat memiliki role resmi platform (Super Admin, Officer, Partner, User). |
| `roles` | N : M | `permissions` | Role terpetakan ke canonical permissions melalui `role_permissions`. |
| `users` | 1 : N | `reports` | Warga dapat mengajukan banyak laporan bencana. |
| `reports` | 1 : N | `report_media` | Laporan bencana memiliki bukti foto atau video lapangan. |
| `reports` | 1 : 1 | `verification_cases` | Setiap laporan diverifikasi melalui kasus verifikasi petugas. |
| `verification_decisions` | 1 : 0..1 | `incidents` | Hanya keputusan verifikasi berstatus `VERIFIED` yang menciptakan insiden resmi. |
| `incidents` | 1 : N | `incident_status_history` | Audit trail transisi siklus hidup insiden. |
| `incidents` | 1 : N | `assessments` | Insiden dapat memiliki pengkajian kebutuhan awal dan reassessment. |
| `assessments` | 1 : N | `needs` | Kebutuhan logistik/relawan hasil identifikasi tim asesmen. |
| `incidents` | 1 : 1 | `response_decisions` | Keputusan aktivasi saluran donasi, relawan, dan bantuan logistik. |
| `incidents` | 1 : N | `donation_campaigns` | Insiden dapat menaungi kampanye penggalangan dana resmi. |
| `donation_campaigns` | 1 : N | `donation_transactions`| Setiap kampanye menerima transaksi donasi dari para donatur. |
| `donation_campaigns` | 1 : N | `fund_allocations` | Dana yang terkumpul dialokasikan untuk kebutuhan spesifik. |
| `fund_allocations` | 1 : N | `fund_usages` | Realisasi belanja dan penyaluran dana dengan bukti kuitansi. |
| `incidents` | 1 : N | `volunteer_campaigns` | Insiden dapat membuka pos penugasan relawan lapangan. |
| `volunteer_campaigns`| 1 : N | `volunteer_applications`| Pendaftaran warga untuk menjadi relawan pada posisi tertentu. |
| `volunteer_applications`| 1 : N | `volunteer_assignments`| Penugasan tugas kerja relawan yang telah disetujui petugas. |
| `volunteer_assignments`| 1 : N | `volunteer_checkins` | Catatan kehadiran (check-in / check-out) relawan di lokasi posko. |
| `incidents` | 1 : N | `aid_requests` | Insiden menerima permohonan logistik dari warga yang terdampak. |
| `aid_requests` | 1 : 1 | `aid_fulfillments` | Permohonan diverifikasi dan dipetakan ke alur pengiriman bantuan. |
| `aid_fulfillments` | 1 : N | `aid_tracking_events` | Catatan pelacakan rute kurir/posko dari titik kirim hingga diterima pemohon. |
| `incidents` | 1 : N | `incident_updates` | Siaran resmi perkembangan penanganan bencana dari pos komando. |
| `incidents` | 1 : N | `emergency_alerts` | Peringatan bahaya darurat kepada masyarakat di zona bahaya. |
| `incidents` | 1 : N | `forum_posts` | Diskusi publik warga yang dikaitkan dengan konteks insiden. |
| `users` | 1 : N | `notifications` | Pemberitahuan status laporan, donasi, relawan, bantuan, dan peringatan darurat. |
| `users` | 1 : N | `audit_logs` | Audit trail setiap tindakan sensitif pengguna di platform. |
| `incidents` | 1 : 1 | `transparency_reports` | Laporan transparansi final yang diterbitkan setelah insiden ditutup resmi. |

---

# 5. POSTGRESQL EXTENSION & SPATIAL PERFORMANCE

1. **PostGIS Support:**  
   Koordinat `location_lat` dan `location_lng` pada `reports`, `incidents`, dan `aid_requests` dipetakan ke tipe geospasial `GEOMETRY(Point, 4326)`.
2. **Spatial Indexing:**
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   ALTER TABLE incidents ADD COLUMN location_geom GEOMETRY(Point, 4326);
   UPDATE incidents SET location_geom = ST_SetSRID(ST_MakePoint(location_lng, location_lat), 4326);
   CREATE INDEX idx_incidents_geom ON incidents USING GIST (location_geom);
   ```
3. **Audit Log Partitioning:**  
   Tabel `audit_logs` dan `analytics_events` dipartisi secara bulanan (`RANGE (created_at)`) untuk menjaga kecepatan query transaksi operasional.
