# New Structure

## Page List

- Home
  - Overview
  - List
  - Detail
- Account
  - Login
  - Profile
- Dashboard
  - Overview

## Module List

- Audit
- Media
- Icon
- Region
- Language
- Theme
- Setting
- Service
- Product
- Workshop
- Technician
- Gallery
- User
- Role
- Permission

## Component List

- Navigation
- Media Uploader
- Role Based View
- Region Based View
- Supabase Client
- Authentication Guard
- Direction
- Slug
- Routing
- Error Handler
- Device Info Collector
- Location Detection
- Device Preference Collector
- Content List
- Content Detail
- Content Card
- Content Grid
- Related Records
- Page Header

## Element List

- Card: Small, Medium, Large
- Form: Small, Medium, Large
- Heading: Small, Medium
- Input: Small, Medium, Large
- Button: Small, Medium, Large
- Tab
- Checklist
- Toggle
- Selector
- Statement

## Database Table List

- Audit
- Media
- Icon
- Region
- Language
- Theme
- Setting
- Service
- Product
- Workshop
- Technician
- Gallery
- User
- Role
- Permission

## Other Feature List

- Database Schema
- Table Schema
- Relationship
- Relation Display
- Multi Theme
- Light Theme
- Dark Theme
- Standard Style
- SVG Icon Registry
- Icon Validation
- Authentication
- Session
- Row Level Security (RLS)
- Routing
- Root / Index
- Error Handling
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
- Search
- Filter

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
- Shadow / Elevation
- Transition
- Shared State

### Standard Spacing

- Base unit: 4px
- Scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px
- Standard Gap: 16px
- Compact inline gap: 8px

## Theme

- Active Theme
- Theme Configuration
- Classic
  - Light Theme
  - Dark Theme
- Modern
  - Light Theme
  - Dark Theme
- Future
  - Light Theme
  - Dark Theme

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

## Service List

- Buy
- Sell
- Repair
- Install
- Maintenance
- Home Delivery

## Products List

- Television
- Phone
- Satellite Dish
- Security Camera

## Workshop Profile

### Aynul TV Servicing Center

- Name: Aynul TV Servicing Center
- Slug: aynul-tv-servicing-center
- Description: TV servicing in Kamdia, Gobindagonj, Gaibandha.
- Location: Kamdia, Gobindagonj, Gaibandha
- Map: [Google Maps](https://maps.app.goo.gl/NfBogqiSamXrJTQe8)

### Faruk Phone Servicing Center

- Name: Faruk Phone Servicing Center
- Slug: faruk-phone-servicing-center
- Description: Phone servicing in Kamdia, Gobindagonj, Gaibandha.
- Location: Kamdia, Gobindagonj, Gaibandha
- Map: [Google Maps](https://maps.app.goo.gl/MaLRF6Fay4qQ4bkWA)

### All Servicing Center

- Name: All Servicing Center
- Slug: all-servicing-center
- Description: Multi-service center in Souk Douli, Dakhel 1, Tabuk.
- Location: Souk Douli, Dakhel 1, Tabuk
- Map: [Google Maps](https://maps.app.goo.gl/SDRHKSLLLsHMN4n68)

## Technician Profile

### Aynul Haque

- Name: Aynul Haque
- Slug: aynul-haque
- Description: TV and general electrical technician at Aynul TV Servicing Center.
- Skills: TV, General Electricity
- Phone Number: +8801713760878
- WhatsApp: [https://wa.me/8801713760878](https://wa.me/8801713760878)

### Omor Faruk

- Name: Omor Faruk
- Slug: omor-faruk
- Description: Phone and general electrical technician at Faruk Phone Servicing Center.
- Skills: Phone, General Electricity
- Phone Number: +01767285959
- WhatsApp: [https://wa.me/8801767285959](https://wa.me/8801767285959)

### Roni Mia

- Name: Roni Mia
- Slug: roni-mia
- Description: Satellite, computer, phone and general electrical technician at All Servicing Center.
- Skills: Satellite, Computer, Phone, General Electricity
- Phone Number: +966569695270
- WhatsApp: [https://wa.me/966569695270](https://wa.me/966569695270)
- Email: ronimia@disroot.org

## Implementation

এই কাঠামোটি বাস্তবায়নের পদ্ধতি:

- এই কাঠামোতে যা কিছু আছে সবকিছুই চুড়ান্ত। আর এটি বাস্তবায়নে যদি অতিরিক্ত কোনো তথ্য দরকার হয় তাহলে সেটি Old Structure অনুযায়ী বাস্তবায়ন করতে হবে। যদি Old Structure এও সেই বিষয়টি না থাকে তাহলে New Structure এর সাথে সামঞ্জস্য হবে এমন প্রস্তাব গুলো দেখিয়ে সম্মতিক্রমে বাস্তবায়ন করতে হবে।

1. If same type data exist modify it
2. If same type data not exist create it
3. If the existed data not matching with new structure delete it
4. Update everything ( Notion, Github, Supabase etc) except this page.
