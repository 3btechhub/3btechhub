# 3B TECH HUB — Application Architecture

## Page and View hierarchy

The Root Page is structural and is not a regular PageCard item. Its only View is Dashboard.

| Page | Views |
|---|---|
| Root (structural) | Dashboard |
| Home | Overview, List, Detail |
| Account | Sign-In, Sign-Up, Profile |
| Settings | Brand, Notification, Navigation, Activity, Slot Management |
| Content | Service, Product, Technician, Workshop |
| Media | Image, Video, Icon, File |
| Preferences | Region, Language |
| Customization | Theme, Color |
| Administration | User, Role, Permission |

A Page must not have a redundant View named after itself. In particular, Content, Media, Preferences, Customization, and Administration are Pages, not Views.

PageCard links to regular Page URLs only. When a Page URL is opened, routing resolves it to that Page's first child View. Dashboard owns the PageCard directory for navigating across the application.

## View responsibilities

### Root — Dashboard
The application management hub. Shows shortcuts as PageCards for every regular Page so an administrator can navigate throughout the application. It is not public-facing content.

### Home
- **Overview:** Displays content intended for public visitors.
- **List:** Displays the records for a selected category, such as all Services or all Products.
- **Detail:** Displays the complete information for one selected item, such as a Service, Product, Technician, or Workshop.

### Account
- **Sign-In:** Collects the user's email and password.
- **Sign-Up:** Collects the new user's name, email, and password.
- **Profile:** Displays the signed-in user's name, role, and email, and provides Sign Out.

### Settings
- **Brand:** Upload, select, replace, or remove the brand logo; create, edit, save, or remove the brand title; upload, select, or remove the favicon.
- **Notification:** Compose and test notifications; target delivery by selected roles and regions; retain and display notification history.
- **Navigation:** Manage navigation entries, including visibility, hidden entries, and conditions that determine when an entry appears.
- **Activity:** Show application/user activity and provide monthly activity reports.
- **Slot Management:** Create and edit Header and Footer slots.

### Content
Content has exactly four Views: Service, Product, Technician, and Workshop. Each View manages records and profiles for its own category. A record can reference related Services, Products, Technicians, Workshops, and Media galleries.

### Media
- **Image, Video, Icon, File:** Upload assets to storage, name and organize them, display manageable lists, edit metadata, and delete assets. Media assets are not independently published; they appear publicly only when referenced by another content/profile record.

### Preferences
- **Region:** Manage regions. Seed permanent regions Global, Bangladesh, and Saudi Arabia. Global is permanent and cannot be deleted, but it can be deselected as the default. Content assigned to a region is visible only in that region.
- **Language:** Manage languages. Seed permanent English, Bengali, and Arabic. English is permanent and cannot be deleted, but it can be deselected as the default. Additional languages may be created.

### Customization
- **Theme:** Provide Classic, Modern, and Future theme profiles. Classic is permanent and cannot be deleted, but another theme may be selected as the default. Classic is the base design; Modern refines it; Future extends the design further.
- **Color:** Expose the application's existing design color variables and current values, including day/night mode values. Allow editing and saving values and restoring defaults.

### Administration
- **User:** Create and manage users.
- **Role:** Create and manage roles.
- **Permission:** Define and manage what each permission allows.
- Access remains restricted to Owner and Admin.

## Permanent defaults

The following entries must never be deletable:
- Region: Global
- Language: English
- Theme: Classic

These permanent entries do not have to remain selected as the current default. Users may select another region, language, or theme as the default.

## Interface language

All user-facing application interface text, labels, messages, and controls must be English only. This does not restrict content records from being written in other supported languages.

## Routing and access

- Dashboard is the Root View at `/`.
- Home Views: Overview `/home`, List `/home/list`, Detail `/home/detail`.
- Account base URL resolves to Sign-In.
- Settings base URL resolves to Brand.
- Content base URL resolves to Service.
- Media base URL resolves to Image.
- Preferences base URL resolves to Region.
- Customization base URL resolves to Theme.
- Administration base URL resolves to User.
- Administration Views remain Owner/Admin only.
- Protected-route redirects must preserve the requested destination and re-check the signed-in user's role before rendering the destination.
