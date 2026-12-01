# 3B TECH HUB — New Structure Alignment

The locked Notion **New Structure** page is the single source of truth. This file mirrors it for implementation. The Notion New Structure page must never be edited.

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

The 15 Dashboard Modules are modules, not additional Page List entries.

## Module List
- General
  - Audit
  - Media
  - Icon
  - Region
  - Language
  - Theme
  - Setting
- Content
  - Service
  - Product
  - Workshop
  - Technician
  - Gallery
- Administration
  - User
  - Role
  - Permission

## Component List
Navigation; Media Uploader; Role Based View; Region Based View; Supabase Client; Authentication Guard; Direction; Slug; Routing; Error Handler; Device Info Collector; Location Detection; Device Preference Collector; Content List; Content Detail; Content Card; Content Grid; Related Records; Page Header.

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
Audit, Media, Icon, Region, Language, Theme, Setting, Service, Product, Workshop, Technician, Gallery, User, Role, Permission.

## Other Feature List
Database Schema; Table Schema; Relationship; Relation Display; Multi Theme; Light Theme; Dark Theme; Standard Style; SVG Icon Registry; Icon Validation; Authentication; Session; Row Level Security (RLS); Routing; Root / Index; Error Handling; Shared Feedback State; GitHub; Source Code; Build Validation; Deployment; Supabase Auth; PostgreSQL; Storage; Edge Functions; Global Naming Convention; Platform Responsibility; Change Flow; Search; Filter.

## Lists
- Language: English, Bangla, Arabic
- Region: Global, Bangladesh, Saudi Arabia
- Role: Visitor, Member, Admin, Owner
- Standard Style: Background, Font, Color, Size, Spacing, Standard Gap, Border, Radius, Shadow / Elevation, Transition, Shared State
- Theme: Active Theme, Theme Configuration; Classic, Modern, Future; each Theme has Light Theme and Dark Theme
- Common Fields: Name, Slug, Description, Profile Picture, Icon, Region, Role
- Common Actions: Save, Cancel, Delete
- Service: Buy, Sell, Repair, Install, Maintenance, Home Delivery
- Product Families: Television, Phone, Satellite Dish, Security Camera
- Workshop Profile: Name, Slug, Description, Location, Map, Icon, Role, Region
- Technician Profile: Name, Slug, Description, Skill, Phone Number, Whatsapp, Email, Icon, Role, Region

## Home Overview
The Home page has these content sections; they are display sections, not additional Modules:
- What We Do — Service records
- Products We Service — Product family records related to Service
- Products We Sell — sellable Product records related to their Product family
- Our Establishments — Workshop records
- Our Technicians — Technician records
- Gallery — public Photo and Video records only

Intro remains a separate Home section. Home List and Home Detail are shared pages. Section headings and record cards are interactive; do not add a separate View All label. Empty sections remain hidden. Public contact values are not printed as text. Workshop cards expose View Details and Open Map when available. Technician cards expose Call, WhatsApp and Email only when the corresponding field is populated.

## Canonical Data Mapping
- Service records are backed by the single Service data source.
- Product families and sellable Product records are backed by the single Product data source and connected through Relationship.
- Contact is not a Module. Existing Map values were moved to Workshop.Map; Phone Number values were moved to Technician.Phone Number. No separate Contact table or interface remains.
- The old Our Services data source is retired because it is not a New Structure Module.
- Media supports Image, Video, Icon and Document. Icon is a dedicated management interface over Icon media. Gallery includes all supported media for management; the public Home Gallery displays only Image and Video.
- Relationship and Relation Display remain features, not additional Modules.

## Platform Responsibilities
- Notion: Specification and documentation.
- GitHub: Source code, migrations, version control, build validation and deployment.
- Supabase: Authentication, PostgreSQL, RLS, Storage and Edge Functions.

## Implementation Rule
Update matching items, create missing items, and remove items that do not match New Structure. Keep compatible existing records and relationships. If a required detail is not defined in New Structure or compatible Old Structure material, request approval instead of inventing it.
