#!/usr/bin/env python3
"""Build the static site, generate navigation, and attach shared styling."""
from pathlib import Path
import json
import os
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_site"
IGNORE_DIRS = {".git", ".github", "_site", "scripts"}

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()

pages = []
html_files = sorted(
    path for path in ROOT.rglob("*.html")
    if not any(part in IGNORE_DIRS for part in path.relative_to(ROOT).parts)
)

for source in html_files:
    relative = source.relative_to(ROOT).as_posix()
    content = source.read_text(encoding="utf-8")
    match = re.search(r"<title[^>]*>(.*?)</title>", content, re.IGNORECASE | re.DOTALL)
    title = re.sub(r"\s+", " ", match.group(1)).strip() if match else source.parent.name or "Home"
    route = "" if relative == "index.html" else relative.removesuffix("index.html")
    pages.append({"title": title, "path": route})

pages.sort(key=lambda page: (page["path"] != "", page["path"].casefold()))
(OUT / "navigation.json").write_text(
    json.dumps(pages, ensure_ascii=False, indent=2), encoding="utf-8"
)

for source in ROOT.iterdir():
    if source.name in IGNORE_DIRS or source.name in {"README.md"}:
        continue
    destination = OUT / source.name
    if source.is_dir():
        shutil.copytree(source, destination, ignore=shutil.ignore_patterns(".git"))
    elif source.is_file():
        shutil.copy2(source, destination)

for html_file in OUT.rglob("*.html"):
    relative_parent = html_file.parent.relative_to(OUT)
    script_path = Path(os.path.relpath(OUT / "components" / "navigation.js", html_file.parent)).as_posix()
    style_path = Path(os.path.relpath(OUT / "styles" / "standard.css", html_file.parent)).as_posix()
    content = html_file.read_text(encoding="utf-8")

    if "fonts.googleapis.com/css2?family=Inter" not in content:
        newline = chr(10)
        font_links = (
            '<link rel="preconnect" href="https://fonts.googleapis.com">' + newline
            + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' + newline
            + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=block">' + newline
        )
        if re.search(r"</head>", content, re.IGNORECASE):
            content = re.sub(r"</head>", "  " + font_links + "</head>", content, count=1, flags=re.IGNORECASE)
        else:
            content = font_links + content

    if "styles/standard.css" not in content:
        stylesheet_link = f'<link rel="stylesheet" href="{style_path}">\n'
        if re.search(r"</head>", content, re.IGNORECASE):
            content = re.sub(r"</head>", "  " + stylesheet_link + "</head>", content, count=1, flags=re.IGNORECASE)
        else:
            content = stylesheet_link + content

    if "site-navigation" not in content:
        injection = f'\n  <script src="{script_path}" defer></script>\n  <site-navigation></site-navigation>\n'
        if re.search(r"</body>", content, re.IGNORECASE):
            content = re.sub(r"</body>", injection + "</body>", content, count=1, flags=re.IGNORECASE)
        else:
            content += injection
    html_file.write_text(content, encoding="utf-8")

print(f"Generated navigation for {len(pages)} pages and attached Standard Style.")
