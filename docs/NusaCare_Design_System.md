# NusaCare — Frontend Design System

**Frontend stack:** Next.js + TypeScript + CSS Modules/Tailwind-ready tokens  
**Primary UX:** mobile-first User App + responsive operational dashboards  
**Visual direction:** caring, modern, trustworthy, soft-glass, disaster-response without looking alarming by default.

## 1. Brand foundation

### Brand statement
**NusaCare — Stronger Communities**

Tone:
- caring;
- calm;
- credible;
- human;
- action-oriented;
- modern.

Avoid:
- overly dark disaster visuals;
- excessive red;
- dense enterprise dashboards without hierarchy;
- excessive glassmorphism that reduces readability;
- animation that feels playful during critical alerts.

## 2. Colors

### Primary

| Token | Hex | Usage |
|---|---|---|
| `--nc-pink-500` | `#E83E8C` | primary CTA, care/humanity |
| `--nc-blue-500` | `#3B82F6` | technology/trust, secondary CTA |
| `--nc-purple-500` | `#A855F7` | gradient bridge / smart layer |

### Brand gradient

```css
linear-gradient(135deg, #E83E8C 0%, #A855F7 50%, #3B82F6 100%)
```

Use for:
- hero accents;
- active navigation;
- gradient button;
- selected map state;
- loading glow.

Do not use the gradient on long text.

### Neutrals

```text
Off White  #F8FAFC
Lavender   #F3E8FF
Mint       #D1FAE5
Yellow     #FDE68A
Orange     #FB923C
Navy       #172554
Slate      #334155
Gray       #64748B
Light Gray #E2E8F0
White      #FFFFFF
```

### Functional status

```text
Success / Safe       #16A34A
Error / Critical     #DC2626
Pending               #7C3AED
Info                  #06B6D4
Warning               #F59E0B
Additional            #14B8A6
```

Functional colors are not the same thing as brand colors. Critical states may use red, but the overall application should remain NusaCare pink/blue.

## 3. Typography

Primary typeface:
**Plus Jakarta Sans**

Recommended weights:
- 400 body;
- 500 labels;
- 600 buttons/subtitles;
- 700 headings;
- 800 hero/metric.

Fallback:
```text
Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif
```

Scale:
```text
Display  48/56  weight 800
H1       36/44  weight 800
H2       28/36  weight 700
H3       22/30  weight 700
H4       18/26  weight 700
Body     16/24  weight 400
Body SM  14/20  weight 400
Caption  12/18  weight 500
Button   14/20  weight 700
Metric   34/42  weight 800
```

## 4. Spacing

Use an 8px rhythm:
```text
4  = 4px
8  = 8px
12 = 12px
16 = 16px
20 = 20px
24 = 24px
32 = 32px
40 = 40px
48 = 48px
64 = 64px
80 = 80px
```

## 5. Radius

```text
xs = 8px
sm = 12px
md = 16px
lg = 20px
xl = 24px
2xl = 28px
pill = 999px
```

NusaCare cards should primarily use 16–24px radius.

## 6. Elevation

Prefer soft, wide shadows.

```css
shadow-sm:
0 2px 12px rgba(23, 37, 84, 0.06)

shadow-md:
0 10px 30px rgba(23, 37, 84, 0.08)

shadow-lg:
0 18px 50px rgba(23, 37, 84, 0.12)

shadow-pink:
0 12px 32px rgba(232, 62, 140, 0.20)

shadow-blue:
0 12px 32px rgba(59, 130, 246, 0.18)
```

## 7. Surface model

Primary background:
`#F8FAFC`

Card:
`#FFFFFF`

Soft card:
`linear-gradient(180deg, #FFFFFF 0%, #FAFBFF 100%)`

Border:
`#E2E8F0`

Interactive surface:
- hover = subtle translateY(-2px) + stronger shadow;
- selected = gradient ring / primary border.

## 8. Motion

Default interaction:
```text
150–220ms
cubic-bezier(0.22, 1, 0.36, 1)
```

Large transitions:
```text
280–450ms
```

Map marker pulse:
```text
1.8–2.4s
ease-in-out
infinite
```

Do:
- animate opacity;
- animate transform;
- animate shadow;
- animate map selection;
- animate bottom-sheet entrance.

Avoid:
- large rotations;
- constant bounce;
- repeated critical alerts with aggressive animation.

Respect:
```css
@media (prefers-reduced-motion: reduce)
```

## 9. Buttons

### Primary
Pink background, white text.

### Secondary
Blue background, white text.

### Gradient
Brand gradient.

### Outline
White/transparent background, blue border.

Interaction:
- normal;
- hover;
- focus-visible;
- pressed;
- disabled;
- loading.

Hover:
```text
translateY(-2px)
slightly stronger shadow
gradient highlight when applicable
```

## 10. Cards

Default:
- white surface;
- 20px radius;
- 1px light border;
- soft shadow;
- 20–24px padding.

Interactive cards:
- `translateY(-3px)`;
- border becomes slightly stronger;
- shadow expands;
- icon gets a small scale(1.03).

## 11. Status badges

Use:
- Success: green + soft green background;
- Warning: amber + soft yellow;
- Critical: red + soft red;
- Info: cyan + soft blue/cyan;
- Pending: purple + soft lavender.

Each badge contains:
- dot/icon;
- label;
- optional count.

Never rely on color alone; include text.

## 12. Inputs

Default:
- 48–56px height mobile;
- 44–48px dashboard;
- 14–16px radius;
- light border;
- white surface.

Focus:
- blue/pink ring;
- no layout jump.

Search:
- leading magnifier;
- optional filter button;
- optional clear button.

## 13. Mobile bottom navigation

User app:
```text
Home | Explore | Activity | Notifications | Profile
```

Active item:
- brand pink/blue gradient;
- elevated icon;
- subtle label emphasis.

Do not overload the navigation with Donation/Volunteer as dedicated tabs.

## 14. Floating report action

On User mobile, the primary report action can be presented as a floating central action.

Visual:
- pink/purple/blue gradient;
- circular 56–64px button;
- white icon;
- soft shadow;
- ripple/scale press.

It should visually represent:
**Report Disaster**.

## 15. Disaster Map Design

The map should follow the references:
- large map area;
- floating search bar;
- horizontal status filter chips/cards;
- animated circular markers;
- selected marker grows;
- contextual bottom sheet;
- soft white cards over map;
- compact map controls.

### Map layout

```text
Top header
↓
Search / location control
↓
Status chips
↓
Map viewport
  ├─ markers
  ├─ clustering
  ├─ selected pulse
  └─ map controls
↓
Selected incident bottom sheet
```

### Marker states

Normal:
- 16–22px core;
- colored ring;
- subtle pulse.

Selected:
- 24–30px core;
- 2-ring halo;
- scale 1.12–1.18;
- bottom sheet opens.

Critical:
- red core/ring.

Active response:
- pink/blue.

Recovery:
- purple/blue.

Historical/closed:
- slate/gray.

### Bottom sheet

Collapsed:
- incident name;
- severity;
- time;
- compact summary.

Expanded:
- incident image;
- location;
- status;
- response state;
- donation state;
- volunteer state;
- CTA View Detail.

Sheet motion:
- spring-like transform;
- no abrupt layout jump.

## 16. Dashboard design

Operational dashboards use:
- 12-column desktop grid;
- KPI cards;
- queue tables;
- filter bars;
- right-side detail drawers where useful;
- sticky toolbar for long data tables.

Use white surfaces over very light off-white background.

## 17. Logo usage

Primary logo:
- pink/blue full color;
- white background.

Dark background:
- use dark-background logo variant if available.

Monochrome:
- only for contexts where full-color logo cannot be used.

Recommended safe area:
- at least 16px around logo on mobile;
- at least 24px on dashboard header.

## 18. Loading screen

Brand loading page:
- background `#F8FAFC`;
- logo from `public/docs/logo.png`;
- soft gradient aura behind logo;
- subtle 6–8px vertical float;
- three small gradient dots;
- loading progress shimmer;
- optional tagline:
  **Stronger Communities**

Never block the app longer than necessary; use skeletons for data screens after boot.

## 19. Empty/loading/error component system

Components:
- `LoadingScreen`
- `PageSkeleton`
- `CardSkeleton`
- `TableSkeleton`
- `MapSkeleton`
- `EmptyState`
- `ErrorState`
- `PermissionDenied`
- `OfflineBanner`

## 20. Frontend architecture principle

Separate:
```text
UI primitives
→ feature components
→ page composition
→ data/state hooks
→ API adapters
```

Do not put business rules into visual components.

## 21. Folder architecture

```text
src/
├── app/
│   ├── (public)/
│   ├── (user)/
│   ├── (officer)/
│   ├── (partner)/
│   ├── (admin)/
│   ├── loading.tsx
│   ├── error.tsx
│   ├── not-found.tsx
│   ├── globals.css
│   └── layout.tsx
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── feedback/
│   ├── maps/
│   ├── charts/
│   ├── navigation/
│   └── shared/
│
├── features/
│   ├── auth/
│   ├── reports/
│   ├── incidents/
│   ├── assessments/
│   ├── donations/
│   ├── volunteers/
│   ├── aid/
│   ├── forum/
│   ├── alerts/
│   ├── notifications/
│   ├── analytics/
│   ├── field-operations/
│   ├── partners/
│   └── administration/
│
├── hooks/
├── lib/
│   ├── api/
│   ├── auth/
│   ├── permissions/
│   ├── maps/
│   └── formatters/
│
├── types/
├── config/
└── styles/
```

Feature folder convention:

```text
features/reports/
├── components/
├── hooks/
├── types.ts
├── schemas.ts
├── api.ts
└── utils.ts
```

## 22. Recommended core UI components

```text
Button
IconButton
Badge
StatusBadge
Card
CardHeader
CardContent
Input
Textarea
Select
SearchInput
DatePicker
FileUploader
Tabs
Modal
Drawer
BottomSheet
Tooltip
Dropdown
Toast
Progress
Skeleton
EmptyState
ErrorState
Avatar
Breadcrumb
DataTable
FilterBar
StatCard
Timeline
StepIndicator
```

## 23. Recommended feature components

```text
ReportCard
ReportEvidenceGallery
ReportMatchPanel
VerificationDecisionPanel

IncidentCard
IncidentHero
IncidentStatus
IncidentTimeline
IncidentTabs
IncidentNeedList

DonationCampaignCard
DonationProgress
DonationCheckout
DonationTransactionStatus
FundUsageTable

VolunteerOpportunityCard
VolunteerRequirement
VolunteerApplicationStatus
VolunteerMatchCard
VolunteerAssignmentCard

AidRequestCard
AidStatusTimeline
AidTrackingTimeline

DisasterMarker
MapCluster
MapControl
MapSearch
MapFilterChips
IncidentMapSheet

EmergencyAlertCard
NotificationItem
ForumPostCard
ModerationQueueItem
```

## 24. Map interaction requirements

The map should feel interactive rather than static.

Interactions:
1. Search location.
2. Filter status/type.
3. Tap marker.
4. Selected marker animates.
5. Bottom sheet opens.
6. Swipe/drag bottom sheet.
7. Tapping another marker updates selection.
8. List ↔ map mode can be supported on mobile.
9. Cluster can expand at closer zoom.
10. CTA from sheet opens Incident Detail.

Animation:
- marker selection: scale + halo;
- map camera: smooth pan/zoom;
- sheet: spring/transform;
- filter chip: color/scale transition;
- selected card: subtle border gradient.

## 25. Map data display

Public marker data:
- incident id;
- title;
- disaster type;
- lat/lng produced by system;
- status;
- priority only if public;
- timestamp;
- response status.

Do not expose:
- reporter private information;
- internal moderation notes;
- private evidence;
- internal smart scores.

## 26. Responsive map

Mobile:
- 100% width;
- 55–70vh viewport;
- bottom sheet overlay.

Desktop:
- full-height map panel;
- left filter/search rail or top toolbar;
- right incident detail drawer.

## 27. Design tokens example

```css
:root {
  --nc-pink-500: #e83e8c;
  --nc-blue-500: #3b82f6;
  --nc-purple-500: #a855f7;

  --nc-bg: #f8fafc;
  --nc-surface: #ffffff;
  --nc-border: #e2e8f0;

  --nc-navy: #172554;
  --nc-slate: #334155;
  --nc-gray: #64748b;

  --nc-success: #16a34a;
  --nc-warning: #f59e0b;
  --nc-critical: #dc2626;
  --nc-pending: #7c3aed;
  --nc-info: #06b6d4;

  --nc-gradient: linear-gradient(
    135deg,
    #e83e8c 0%,
    #a855f7 50%,
    #3b82f6 100%
  );

  --nc-radius-card: 20px;
  --nc-radius-input: 14px;
  --nc-radius-pill: 999px;

  --nc-shadow-sm: 0 2px 12px rgba(23, 37, 84, .06);
  --nc-shadow-md: 0 10px 30px rgba(23, 37, 84, .08);
  --nc-shadow-lg: 0 18px 50px rgba(23, 37, 84, .12);
}
```

## 28. Visual hierarchy

Priority:
1. emergency/critical information;
2. primary action;
3. incident context;
4. status;
5. progress;
6. supporting detail;
7. metadata.

A screen should not give five competing primary CTAs.

## 29. Hover behavior

Default interactive motion:
```css
transform: translateY(-2px);
box-shadow: 0 12px 30px rgba(23, 37, 84, .10);
```

Primary button:
- brighten gradient;
- translateY(-1px);
- stronger shadow.

Card:
- translateY(-3px);
- border-color to a softer pink/blue.

Map marker:
- scale(1.08);
- halo.

Icon button:
- subtle background tint;
- scale(1.03).

## 30. Focus

Always use `:focus-visible`.

Suggested ring:
```css
0 0 0 4px rgba(59,130,246,.16)
```

## 31. Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 32. Frontend definition of done

Design system implementation is considered baseline-ready when:

- all locked role navigations exist;
- all core feature screens have a defined visual state;
- all status states are represented;
- mobile and dashboard patterns are consistent;
- loading/error/empty states are standardized;
- map has interaction and animation;
- buttons/cards/inputs share tokens;
- logo is loaded from `/docs/logo.png`;
- typography is Plus Jakarta Sans;
- pink/blue/purple brand gradient is centralized;
- permission/scope-driven visibility is respected;

## 33. Notification Bell, Popover & Volunteer Monitoring Tokens
- **Notification Bell & Unread Badge (`NotificationBellButton`)**: Menggunakan token `nc-surface`, `nc-border`, ikon `Bell` (`nc-navy`), dan badge counter unread `bg-nc-pink-500 text-white` (`ring-2 ring-nc-surface`).
- **Category & Priority Badges**:
  - `BMKG Early Warning` / `CRITICAL` -> `Badge variant="critical"`
  - `Citizen Report` / `HIGH` / `UNAVAILABLE` -> `Badge variant="warning"`
  - `BNPB/BPBD Information` / `MEDIUM` -> `Badge variant="blue"`
  - `Volunteer Activity` / `LIVE` / `SENT` -> `Badge variant="green"`
  - `System Notification` -> `Badge variant="neutral"`
- **Volunteer Activity Info Cards**: Menggunakan token `Card` standar dengan hierarki informasi kegiatan, badge status lifecycle, periode pelaksanaan, keahlian dibutuhkan, timeline perkembangan, serta galeri dokumentasi kegiatan tanpa modal pendaftaran di website.

- no new role or feature is introduced by the UI.