# 3B Tech Hub

React 19 + Vite application deployed to GitHub Pages.

## Page and view structure

- Root page controller: Dashboard (default route: `#/`)
- Account page controller:
  - Signed in: Profile
  - Signed out: Sign In
  - Sign Up is available from the Sign In view
- Home page controller:
  - Default: Overview (`#/home`)
  - List View: `#/home/list`
  - Detail View: `#/home/detail/:id`

The Root, Account, and Home page controllers are not rendered as user-facing screens. They select and render their active views.

## Supabase

The browser client uses the Supabase project URL and its publishable key. These values are public client credentials; never use a `service_role` or secret key in this frontend.

The repository includes the current 3B Tech Hub project credentials in `src/auth/supabase.js`. To override them for another environment, copy `.env.example` to `.env.local` and set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

In the Supabase Dashboard, configure Authentication > URL Configuration:
- Set the Site URL to the deployed GitHub Pages site URL.
- Add the deployed site URL and local development URL (for example `http://localhost:5173/**`) to the Redirect URLs allow list.

Email/password registration and sign-in are implemented. If email confirmation is enabled in Supabase Auth, new users must confirm their email before they can sign in.

## Local development

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```
