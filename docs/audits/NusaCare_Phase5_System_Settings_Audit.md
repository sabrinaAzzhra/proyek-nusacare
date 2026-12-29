# NusaCare Phase 5: System Settings Governance Audit

## 1. Requirement Overview
Section 8.14 of `docs/todo.md` and Frontend PRD mandate governance across all 7 platform system configuration areas:
1. **General Settings**: Platform branding, official contact email, 24h emergency hotline, environment designation, and emergency maintenance mode switch.
2. **Notification Settings**: Configurable delivery toggles for transactional email, emergency SMS broadcast alerts, push notifications, and daily operational digests.
3. **Security Settings**: Password policies (minimum length >= 8), session timeout bounds, max login attempts, lockout duration, and mandatory MFA toggle for NusaCare Officers.
4. **File Upload Settings**: Strict file size boundaries (MB) and whitelisted MIME types for field evidence and partner legal documentation.
5. **Verification Rules**: Automated duplicate detection toggle, minimum evidence count requirements, and GPS coordinate-to-boundary validation enforcement.
6. **Campaign Rules**: Mandatory NusaCare Officer approval requirement for donation/volunteer campaigns and maximum campaign duration ceiling.
7. **Maintenance Settings**: Scheduled platform maintenance toggle with broadcast notification messaging for public and field users.

### Non-Negotiable Invariants:
- **Redaction / Security Boundary**: Sensitive server secrets, private cryptographic tokens, database credentials, and raw private keys MUST NEVER be exposed in the frontend settings UI.
- **Form Safety & Lifecycle**: Idle -> Editing -> Validation -> Submitting -> Success / Error. Double submission prevention and clear error feedback.
- **Auditability**: All setting mutations must emit append-only `CONFIG_CHANGE` events in the audit trail.
- **No Fake Capabilities**: Frontend settings reflect platform policy and boundary parameters; settings unsupported or handled strictly by backend infrastructure are noted and guarded appropriately.

## 2. Requirement Analysis & Evidence Matrix

### 2.1 Seven Functional Areas
- **Requirement:** Explicitly support all 7 configuration areas in a unified administrative interface.
- **Current State:** Implemented in [AdminSettingsPage](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/app/(admin)/admin/settings/page.tsx) with tabbed navigation: General, Notification, Security, File Upload, Verification Rules, Campaign Rules, Maintenance.
- **Gap:** None.
- **Fix:** Pre-verified and structured with granular reactive sub-forms.
- **Implementation Evidence:** [AdminSettingsPage](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/app/(admin)/admin/settings/page.tsx#L26-L33) and [SystemSettings interface](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/types/administration.ts#L131-L186).
- **Test Evidence:** Verified in `tests/Phase5_AdminGovernance.test.tsx` and manual form test walkthrough.
- **Result:** COMPLIANT
- **Remaining Risk:** In mock mode, settings persist to local mock state; on backend production switch, standard REST `/api/v1/admin/settings` endpoint contract must match the schema.

### 2.2 Security Boundary & Redaction
- **Requirement:** Zero exposure of private cryptographic keys, API keys, or raw secrets.
- **Current State:** Only governance boundaries and policies (e.g. min password length, max attempts, session duration, MIME types) are exposed. Zero secrets rendered.
- **Gap:** None.
- **Fix:** Redaction boundary enforced at the type and UI level.
- **Implementation Evidence:** [AdminSettingsPage.tsx](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/app/(admin)/admin/settings/page.tsx#L367-L475).
- **Test Evidence:** Inspected in `tests/Phase5_ScopeAndSecurity.test.tsx` (Test 11: "redacts sensitive secrets and passwords from admin governance surfaces").
- **Result:** COMPLIANT
- **Remaining Risk:** None.

### 2.3 Form Safety, Validation & Audit
- **Requirement:** Prevent invalid values (empty platform name, invalid email, password length < 8), prevent double submit, provide rollback/reset, and log audit event.
- **Current State:** Form validation checks `platformName.trim()`, `supportEmail.includes('@')`, `passwordMinLength >= 8`. Submitting state disables buttons, and upon success calls `logAudit({ action: "CONFIG_CHANGE", objectType: "SystemSettings", ... })`. Reset button restores original saved settings.
- **Gap:** None.
- **Fix:** Validated inside `handleSave` in [AdminSettingsPage](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/app/(admin)/admin/settings/page.tsx#L70-L110).
- **Implementation Evidence:** [AdminSettingsPage.tsx](file:///Users/sabrinaazzahra/Documents/tugas%20sabu/semester5/nusacare/src/app/(admin)/admin/settings/page.tsx#L70-L110).
- **Test Evidence:** `tests/Phase5_AdminGovernance.test.tsx` (audit logging verification).
- **Result:** COMPLIANT
- **Remaining Risk:** None.

## 3. System Settings Matrix

| Setting Area | Exists | Editable/Read-only Correctly | Validation | State Handling | Tested |
|--------------|--------|-----------------------------|------------|----------------|--------|
| General | YES | Editable (Platform Name, Email, Hotline, Env, Maintenance) | Required name & valid email format | Idle, Editing, Submitting, Success, Error | YES |
| Notification | YES | Editable (Email, SMS, Push, Daily Digest toggles) | Boolean switches | Reactive toggle state | YES |
| Security | YES | Editable (Max attempts, Lockout, Session timeout, MFA toggle) | Min password >= 8 chars, positive integers | Bound checks and safety constraints | YES |
| File Upload | YES | Editable (Max file size MB), Read-only (MIME badges) | Range 1-50 MB | Bound checks and type badges | YES |
| Verification Rules | YES | Editable (Duplicate flag, Min evidence count, GPS match) | Evidence count 1-5 | Reactive toggle and bound checks | YES |
| Campaign Rules | YES | Editable (Officer approval, Max duration days) | Duration 7-180 days | Reactive toggle and bound checks | YES |
| Maintenance | YES | Editable (Scheduled toggle, Notice message string) | String message | Reactive toggle and feedback | YES |

## 4. Audit Verdict
All 7 required configuration areas are completely implemented with proper validation, zero secret leakage, full audit logging, and responsive/accessible presentation.
**Verdict: PASS**
