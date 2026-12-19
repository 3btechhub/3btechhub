# 3B TECH HUB

The Page/Layout source of truth is `config/page-layouts.json`.

## Page and Layout model

Each toggle in the Notion Page Layout source is a Page. Each bullet beneath a toggle is a Layout. Pages and Layouts are independent documents with individual routes.

- Pages: Root, Profile, Structure, Components, Design, Content, Functionality, Administration, Preference, Setting.
- Profile Layouts: Login, Create, Forgot.
- All other Layouts are listed under their owning Page in `config/page-layouts.json`.
- Repeated names such as Text and Navigation retain one Registry identity but have independent document routes under their owning Page.

## Mandatory document structure

Every Page and Layout document has this structure:

```text
Main Area
├── Navigation
└── Document Title Area
```

The build validates that each document has exactly one enabled Main Area, with Navigation first and Document Title Area second.

## Authentication

Profile is a Page. Login, Create, and Forgot are its Layout documents and use the authentication routes. Successful authentication opens the Profile page. Unauthenticated access to Profile redirects to Login.

## Source configuration

- `config/registry.json`: unique item identities and types.
- `config/structure.json`: document hierarchy and mandatory areas.
- `config/placement.json`: Document Title component placements.
- `config/page-layouts.json`: authoritative Page-to-Layout catalog.
- `scripts/build-navigation.py`: validates and builds the standalone documents and navigation data.

The legacy Account, Sign In, Sign Up, Module, and Sub Module document structures are not part of the current model.

## Navigation policy

In-app navigation uses buttons and explicit route changes. HTML anchor navigation is not used.
