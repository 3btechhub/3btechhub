# Structure — 3B TECH HUB

এই ডকুমেন্টটি Notion-এর 🧭 [Structure](https://app.notion.com/p/429ad32e35748146843acc9eb1a8eb3d) পেজের GitHub implementation reference। Notion Structure page remains the canonical source and must not be edited as part of implementation.

## Page List

- Home
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery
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
- What We Do
- Product Category
- Our Products
- Workshops
- Technicians
- Gallery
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

### Standard Spacing

- Base unit: 4px
- Scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px
- Standard Gap: 16px
- Compact inline gap: 8px

## Theme List

- Classic
  - Light Mode
  - Dark Mode
- Modern
  - Light Mode
  - Dark Mode
- Future
  - Light Mode
  - Dark Mode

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

## Workshop Profile Details

Canonical fields: Name, Slug, Description, Location, Map, Icon, Role, Region.

### Aynul TV Servicing Center

- Name: Aynul TV Servicing Center
- Slug: aynul-tv-servicing-center
- Description: TV repair and servicing in Kamdia, Gobindagonj, Gaibandha.
- Location: Kamdia, Gobindagonj, Gaibandha
- Map: https://maps.app.goo.gl/NfBogqiSamXrJTQe8
- Region: Bangladesh

### Faruk Phone Servicing Center

- Name: Faruk Phone Servicing Center
- Slug: faruk-phone-servicing-center
- Description: Mobile phone repair and servicing in Kamdia, Gobindagonj, Gaibandha.
- Location: Kamdia, Gobindagonj, Gaibandha
- Map: https://maps.app.goo.gl/MaLRF6Fay4qQ4bkWA
- Region: Bangladesh

### All Servicing Center

- Name: All Servicing Center
- Slug: all-servicing-center
- Description: Multi-service center in Souk Douli, Dakhel 1, Tabuk.
- Location: Souk Douli, Dakhel 1, Tabuk
- Map: https://maps.app.goo.gl/SDRHKSLLLsHMN4n68
- Region: Saudi Arabia

## Technician Profile Details

Canonical fields: Name, Slug, Description, Skill, Phone Number, Whatsapp, Email, Icon, Role, Region.

### Aynul Haque

- Name: Aynul Haque
- Slug: aynul-haque
- Description: TV and general electrical technician at Aynul TV Servicing Center.
- Skill: TV, General Electrical Work
- Phone Number: +8801713760878
- Whatsapp: https://wa.me/8801713760878
- Region: Bangladesh

### Omor Faruk

- Name: Omor Faruk
- Slug: omor-faruk
- Description: Mobile phone and general electrical technician at Faruk Phone Servicing Center.
- Skill: Phone, General Electrical Work
- Phone Number: +8801767285959
- Whatsapp: https://wa.me/8801767285959
- Region: Bangladesh

### Roni Mia

- Name: Roni Mia
- Slug: roni-mia
- Description: Satellite, computer, mobile phone and general electrical technician at All Servicing Center.
- Skill: Satellite, Computer, Phone, General Electrical Work
- Phone Number: +966569695270
- Whatsapp: https://wa.me/966569695270
- Email: ronimia@disroot.org
- Region: Saudi Arabia

## Implementation Rules

- This is the final website structure reference.
- The Notion source page must remain unchanged.
- Its information takes priority over conflicting older specifications.
- Implement the listed information as specified.
- Modify existing data when it is the same type; create it when it does not exist.
- Remove existing implementation data that does not match this structure, while preserving required migration history and user data.
- For additional requirements not described here, use supporting Notion detail pages. If the required decision is still unspecified or conflicts with another authoritative instruction, ask before making a destructive or irreversible change.
- Keep names consistent across Notion, interface code, and database objects.

## Supporting Notion Detail Pages

- [Element Details](https://app.notion.com/p/429ad32e35748169b42eeaff569fd28e)
- [User Interface Details](https://app.notion.com/p/429ad32e3574816784d9e5375289522b)
- [Component Details](https://app.notion.com/p/429ad32e357481a4a451f6e8436bd3be)
- [Standard Style Details](https://app.notion.com/p/429ad32e35748122aa18e291aac99916)
- [Theme Configuration Details](https://app.notion.com/p/429ad32e357481ad9537e0489fa2e33d)
- [Workshop Profile Details](https://app.notion.com/p/429ad32e3574813b9cfec4430505c3a8)
- [Technician Profile Details](https://app.notion.com/p/429ad32e3574814b91cddc2a01351106)
