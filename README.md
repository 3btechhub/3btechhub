# 3B TECH HUB

The Notion Structure page is the source of truth for the Page, Layout, and Area catalog.

## Page hierarchy

- Root is the only Page without Layouts. Its Page Areas are placed directly inside its Main Area.
- Profile contains Login, Create, and Forgot Layouts, plus the Profile Display Page Area.
- Structure, Design, Content, Functionality, Administration, Preference, and Setting follow the current Notion Page/Layout list.
- Components is a Page nested under Setting.
- Repeated Layout names reuse one Registry identity while each occurrence has its own independent document and route.

## Mandatory document frame

Every Page and Layout has its own independent Main Area:

```text
Main Area
├── Navigation
└── Document Title Area
```

Navigation is first and Document Title Area is second. Areas declared by the Notion source are independent children of the relevant Main Area. Empty Areas retain a minimum frame and expand with content.

## Profile authentication

Profile is the Page. Login, Create, and Forgot are its Layouts and follow the authentication routes. Successful authentication opens Profile; unauthenticated access to Profile is redirected to Login.

## Configuration

- `config/registry.json`: unique Page, Layout, Area, component, and platform identities.
- `config/structure.json`: Page/Layout parent-child hierarchy and structural positions.
- `config/placement.json`: component placements.
- `config/page-layouts.json`: Page, Layout, Page Area, and Layout Area catalog.
- `scripts/build-navigation.py`: validates the catalog and builds all independent documents.

## Navigation policy

In-app navigation uses buttons and explicit route changes. HTML anchor navigation is not used.
