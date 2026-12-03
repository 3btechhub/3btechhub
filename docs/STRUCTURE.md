# 🧭 Structure — 3B TECH HUB

**Canonical source:** [Notion — Structure](https://app.notion.com/p/429ad32e35748146843acc9eb1a8eb3d)

The Notion Structure page is the final, immutable specification for the website. Its lists take priority over older specifications. Implement its information exactly; do not edit the source page.

## Page List
- Home
- List
- Detail
- Login
- Create Account
- Profile
- Dashboard

## Home Page Section List
- Intro
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery

## Navigation Menu List
- Home
- Profile
- What We Do (Detail View)
- Product Category (Detail View)
- Our Products (Detail View)
- Workshops (Detail View)
- Technicians (Detail View)
- Gallery (Detail View)
- Dashboard
- Region
- Light / Dark

## Module List
- Audit
- Icon
- Photo
- Video
- Region
- Language
- Theme
- Setting
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery
- Contact
- User
- Role
- Permission

## Table List
- Audit
- Icon
- Photo
- Video
- Region
- Language
- Theme
- Setting
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery
- Contact
- User
- Role
- Permission

## Element List
- Card
- Form
- Heading
- Input
- Button
- Tab
- Checklist
- Toggle
- Selector
- Statement

## User Interface List
- Normal Button
- Small Button
- Action Button
- Dashboard Tab
- Intro Card
- Section Card
- Content List
- Content Grid
- Content Card
- Content Detail
- Content Header
- Login Form
- Account Card
- Create Form
- Relation Form
- List Viewer Card

## Component List
- Supabase Client
- Authentication Guard
- Device Info Collector
- Location Detection
- Device Preference Collector
- Filter
- Search
- Role-Based View
- Region-Based View
- Error Handler
- Icon Controller
- Region Controller
- Language Controller
- Relation Controller
- Navigation
- Slug Controller
- Direction Controller
- Routing Controller
- Theme Controller
- Media Controller
- Skeleton Loading UI
- Image Previewer
- Video Player

## Other Feature List
- Database Schema
- Table Schema
- Authentication
- Session
- Row Level Security (RLS)
- Root / Index
- Shared Feedback State
- GitHub
- Source Code
- Build Validation
- Deployment
- Supabase Auth
- PostgreSQL
- Storage
- Edge Functions
- Global Naming Convention
- Platform Responsibility
- Change Flow

## Language List
- English
- Bangla
- Arabic

## Region List
- Global
- Bangladesh
- Saudi Arabia

## Role List
- Visitor
- Member
- Admin
- Owner

## Standard Style List
- Background
- Font
- Color
- Size
- Spacing
- Standard Gap
- Border
- Radius
- Shadow and Elevation
- Transition

## Theme List
- Classic
- Modern
- Future

## Common Field List
- Name
- Slug
- Description
- Profile Picture
- Icon
- Region
- Role

## Common Action List
- Save
- Cancel
- Delete

## What We Do List
- Buy
- Sell
- Repair
- Install
- Maintenance
- Home Delivery

## Product Category List
- Television
- Phone
- Satellite Dish
- Security Camera

## Our Products List
- LED TV
- TV Remote
- TV Stand
- TV Wall Mount
- Remote Battery
- Feature Phone
- Smartphone
- Phone Cover
- Phone Display
- Satellite Dish
- Satellite LNB
- Satellite Receiver
- Coaxial Cable
- HDMI Cable
- Receiver Charger
- Receiver Remote
- Security Camera
- Camera DVR
- Camera Adapter

## Workshop List
- Aynul TV Servicing Center
- Faruk Phone Servicing Center
- All Servicing Center

## Technician List
- Aynul Haque
- Omor Faruk
- Roni Mia

## Supporting Detail Specifications

### Elements
- **Card:** Background, padding, border, radius, shadow, size.
- **Form:** Field layout, validation, submit state, error state.
- **Heading:** Text, level, alignment, size.
- **Input:** Label, value, placeholder, required, disabled, validation.
- **Button:** Label, action, variant, size, loading, disabled.
- **Tab:** Label, active state, content association.
- **Checklist:** Item label, checked state, disabled state.
- **Toggle:** Label, enabled/disabled state.
- **Selector:** Options, selected value, searchable state where needed.
- **Statement:** Content, tone, emphasis.

Elements are reusable building blocks and must use Standard Style tokens. Interactive controls expose applicable default, hover/focus, active, disabled, loading and error states. Form validation identifies the affected field and explains correction.

### User Interface Rules
- UI items are composed from Elements and Components.
- Use the same names in specifications, interface code and implementation references.
- Mobile-first; cards and forms use consistent spacing and responsive width.
- Do not add page titles or extra navigation/content not listed in the approved structure.
- Do not show empty actions. Contact actions appear only when the corresponding value exists.

### Component Rules
- Components provide shared behavior to UI items and pages.
- A component must not duplicate another component's responsibility.
- Navigation, routing, authentication, visibility, media, icon, language, region and theme responsibilities remain separate.
- Relation Controller owns relationship data; do not duplicate relationships as ordinary Workshop or Technician profile fields.
- Standard Style is the shared source of design tokens and reusable style rules.

### Standard Style Details
- Base spacing unit: 4px.
- Spacing scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px.
- Standard Gap: 16px between standard sibling elements.
- Compact inline gap: 8px.
- Separate page background, surface and elevated surface.
- Use consistent font family, readable weights and line heights.
- Use semantic tokens for primary, secondary, text, muted text, border, success, warning and error.
- Define shared typography and component size scales; avoid arbitrary per-page values.
- Use consistent border, radius, elevation and transition scales.
- Respect reduced-motion preferences.
- Shared UI state has one clear owner and predictable updates.
- Typography levels: Display, Heading, Body, Label, Caption.
- Sizes: Small for compact controls; Medium for standard controls and cards; Large for primary forms and Intro Card.
- Mobile-first responsive behavior; lists on narrow screens, grids as space permits, no horizontal overflow, stacked narrow-screen forms.
- Navigation remains available and must not cover primary content.
- Applicable states: Default, Hover, Focus, Active, Disabled, Loading, Error, Success.

### Theme Configuration
Classic, Modern and Future each use the same configuration contract and provide Light Mode and Dark Mode:
- Background
- Surface
- Elevated Surface
- Primary Color
- Secondary Color
- Accent Color
- Text Color
- Muted Text Color
- Border Color
- Success Color
- Warning Color
- Error Color
- Font Family
- Typography Scale
- Component Size Scale
- Spacing Scale
- Standard Gap
- Border Style
- Radius Scale
- Shadow and Elevation
- Transition

A theme changes visual tokens only, never page structure, field names, component responsibilities or behavior. Future is a reserved theme name; its visual values remain unconfigured until designed.

### Workshop Profile
Canonical fields: Name (required), Slug (required, unique, lowercase and hyphen-separated), Description (optional), Location (optional), Map (optional URL), Icon (optional Icon Controller reference), Role (optional visibility), Region (Global, Bangladesh or Saudi Arabia as applicable).

- **Aynul TV Servicing Center**
  - Slug: `aynul-tv-servicing-center`
  - Description: TV repair and servicing in Kamdia, Gobindagonj, Gaibandha.
  - Location: Kamdia, Gobindagonj, Gaibandha
  - Map: https://maps.app.goo.gl/NfBogqiSamXrJTQe8
  - Region: Bangladesh
- **Faruk Phone Servicing Center**
  - Slug: `faruk-phone-servicing-center`
  - Description: Mobile phone repair and servicing in Kamdia, Gobindagonj, Gaibandha.
  - Location: Kamdia, Gobindagonj, Gaibandha
  - Map: https://maps.app.goo.gl/MaLRF6Fay4qQ4bkWA
  - Region: Bangladesh
- **All Servicing Center**
  - Slug: `all-servicing-center`
  - Description: Multi-service center in Souk Douli, Dakhel 1, Tabuk.
  - Location: Souk Douli, Dakhel 1, Tabuk
  - Map: https://maps.app.goo.gl/SDRHKSLLLsHMN4n68
  - Region: Saudi Arabia

Workshop List and Detail use Content List/Card/Detail patterns. Show only non-empty fields. Show View Details only when a detail page is available and Open Map only for a valid Map URL. Workshop-Technician associations belong to Relation Controller, not Workshop profile fields.

### Technician Profile
Canonical fields: Name (required), Slug (required, unique, lowercase and hyphen-separated), Description (optional), Skill (optional), Phone Number (optional), Whatsapp (optional valid international wa.me destination), Email (optional valid email), Icon (optional Icon Controller reference), Role (optional visibility), Region (as applicable).

- **Aynul Haque**
  - Slug: `aynul-haque`
  - Description: TV and general electrical technician at Aynul TV Servicing Center.
  - Skill: TV, General Electrical Work
  - Phone Number: +8801713760878
  - Whatsapp: https://wa.me/8801713760878
  - Region: Bangladesh
- **Omor Faruk**
  - Slug: `omor-faruk`
  - Description: Mobile phone and general electrical technician at Faruk Phone Servicing Center.
  - Skill: Phone, General Electrical Work
  - Phone Number: +8801767285959
  - Whatsapp: https://wa.me/8801767285959
  - Region: Bangladesh
- **Roni Mia**
  - Slug: `roni-mia`
  - Description: Satellite, computer, mobile phone and general electrical technician at All Servicing Center.
  - Skill: Satellite, Computer, Phone, General Electrical Work
  - Phone Number: +966569695270
  - Whatsapp: https://wa.me/966569695270
  - Email: ronimia@disroot.org
  - Region: Saudi Arabia

Technician List and Detail show only non-empty fields. Show Call only for a valid Phone Number, WhatsApp only for a valid Whatsapp destination, and Email only for a valid Email. Do not show empty fields or actions. Workshop associations belong to Relation Controller, not Technician profile fields.

## Implementation Rules
1. This is the final website structure reference; keep this Notion source page unchanged.
2. Information in this page takes priority over conflicting older specifications.
3. Implement its lists and details as specified.
4. Modify existing data when it is the same type; create it when it does not exist.
5. Keep names consistent across Notion, interface code and database objects.
6. Preserve existing user data and migration history. Do not perform destructive cleanup without a verified replacement and backup.
7. For requirements not described here, use the supporting Notion detail specifications. Surface unresolved conflicts instead of guessing.

## Supporting Notion Detail Pages
- [Element Details](https://app.notion.com/p/429ad32e35748169b42eeaff569fd28e)
- [User Interface Details](https://app.notion.com/p/429ad32e3574816784d9e5375289522b)
- [Component Details](https://app.notion.com/p/429ad32e357481a4a451f6e8436bd3be)
- [Standard Style Details](https://app.notion.com/p/429ad32e35748122aa18e291aac99916)
- [Theme Configuration Details](https://app.notion.com/p/429ad32e357481ad9537e0489fa2e33d)
- [Workshop Profile Details](https://app.notion.com/p/429ad32e3574813b9cfec4430505c3a8)
- [Technician Profile Details](https://app.notion.com/p/429ad32e3574814b91cddc2a01351106)
