#!/usr/bin/env python3
"""Build the static site and generate navigation from every HTML page."""
from pathlib import Path
import json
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

# Root first; remaining pages follow their repository path.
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
    script_path = Path(__import__("os").path.relpath(OUT / "components" / "navigation.js", html_file.parent)).as_posix()
    content = html_file.read_text(encoding="utf-8")
    if "site-navigation" not in content:
        injection = f'\n  <script src="{script_path}" defer></script>\n  <site-navigation></site-navigation>\n'
        if re.search(r"</body>", content, re.IGNORECASE):
            content = re.sub(r"</body>", injection + "</body>", content, count=1, flags=re.IGNORECASE)
        else:
            content += injection
        html_file.write_text(content, encoding="utf-8")

print(f"Generated navigation for {len(pages)} pages.")
