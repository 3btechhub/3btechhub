# 3B TECH HUB

The Notion Structure page is the source of truth for the Page, Layout, and Area catalog.

## Page and Layout hierarchy

- Pages: Root, Profile, Structure, Design, Content, Functionality, Administration, Preference, Setting.
- Root is the only Page without Layouts; its Page Area is Page Card.
- Profile contains Login, Create, and Forgot Layouts, plus the Profile Display Page Area.
- Setting contains Brand, Feature, Activity, and Components Layouts.
- Components is a Layout under Setting. Its nested Button, Input, Form, Image, Text, Notification, and Navigation identities are Components, not separate Page/Layout documents.
- Other Layouts and Areas match the Notion Structure page.
- Layout Card is one Registry Area identity reused at its declared target Pages and Components Layout.

## Mandatory document frame

Every Page and Layout has its own Main Area:

```text
Main Area
├── Navigation
└── Document Title Area
```

Navigation and Document Title Area are mandatory children. The Navigation structural placeholder stays inside Main Area. The global Navigation overlay is injected outside Main Area on every published document. Document Title is loaded only through its enabled Placement in Document Title Area.

## Areas

Only Areas declared in the Notion source are created. Each Page/Layout Area is a separate Structure position. Empty Areas keep a minimum frame and grow with content.

## Profile authentication

Profile is the Page. Login, Create, and Forgot are its Layouts and follow the authentication routes. Existing authentication behavior is preserved.

## Configuration

- `config/registry.json`: unique Page, Layout, Area, Component, and platform identities.
- `config/structure.json`: independent Page/Layout documents and parent-child positions.
- `config/placement.json`: enabled Document Title placements.
- `config/page-layouts.json`: exact Page, Layout, Page Area, and Layout Area catalog.
- `scripts/build-navigation.py`: validates the exact catalog, mandatory frame, Area positions, placements, and routes.

## Navigation policy

In-app navigation uses buttons and explicit route changes. HTML anchor navigation is not used.
