# 3B TECH HUB

Notion specification অনুযায়ী Website Frontend এবং source documentation.

## Notion source
- মূল পেজ: https://app.notion.com/p/430ad32e357480f58882cd48da82ff0d
- আটটি Notion page-এর source mirror: [docs/NOTION-SOURCE.md](docs/NOTION-SOURCE.md)

## Website Pages
- `index.html` — Home
- `login.html` — Login
- `profile.html` — Profile
- `dashboard.html` — Dashboard
- `not-found.html` — Not Found (standalone page)
- `404.html` — GitHub Pages Not Found route
- `access-denied.html` — Acces Denied (Notion-এর মূল বানান)

## Shared files
- `assets/css/styles.css` — Style, Theme, Color, Responsive Layout
- `assets/js/app.js` — Navigation preferences, Form Validation, Dashboard demo settings
- `assets/logo.svg` — Local website mark

## Integration status
Frontend কাঠামো তৈরি। Notion-এ Backend provider, Database schema/credentials, hosting domain বা production environment configuration নির্দিষ্ট নেই; তাই সেগুলো অনুমান করে যোগ করা হয়নি। Login form validation-only; এটি নিরাপদ Authentication নয়। Dashboard settings browser localStorage-এ demo হিসেবে থাকে, production database-এ নয়।

## Run
Static hosting বা GitHub Pages-এ root `index.html` থেকে চালানো যাবে। কোনো build step নেই।