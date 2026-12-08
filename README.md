# 3B TECH HUB

GitHub Pages website built from the Notion page specification.

## Source of truth
https://app.notion.com/p/430ad32e3574806882e0c1a22e43bd91

## Website structure
- `index.html` — the only website page and entry point.
- Header — Website Logo and Page Title.
- Body — page layouts selected according to navigation, authentication, authorization, and visibility.
- Footer — Home, Account, Maintenance, and Navigation icons.

## Pages
- Home
- Account
- Maintenance

## Layouts
- Overview, List, Detail
- Sign In, Sign Up, Profile
- Dashboard, Content, Administration, Customization, Preference, Setting

## Supporting assets
- `assets/css/styles.css` — visual styles and responsive layout.
- `assets/js/app.js` — page/layout routing and preference switches.
- `assets/logo.svg` — website logo.
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow.

Only the Notion-defined website structure and listed options are represented. The page/layout switching and preference controls are frontend structure; backend authentication, data persistence, and administration operations are not implemented unless specified and connected separately.
