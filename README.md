# 3B TECH HUB

Static website based on the current Notion inventory.

Pages: Home, List, Detail.

Modules: Service, Product, Workshop, Technician.

Controls: Navigation, Region (Global/Bangladesh/Saudi Arabia), Language (English/Bangla/Arabic), Theme (Classic/Modern/Future).

Public catalog data is read from Supabase Data REST API. Row Level Security allows public reads only.

GitHub Actions deploys `index.html` to GitHub Pages on pushes to `main`.
