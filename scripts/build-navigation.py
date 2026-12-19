#!/usr/bin/env python3
"""Build the static 3B TECH HUB site from its authored HTML, CSS and JavaScript."""
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_site"
SOURCE_DIRS = ("components", "config", "layouts", "pages", "styles")


def inject_navigation(html_file: Path) -> None:
    content = html_file.read_text(encoding="utf-8")
    if re.search(r"<\s*a(?:\s|>)", content, re.IGNORECASE):
        raise ValueError(f"Anchor navigation is not permitted: {html_file.relative_to(OUT)}")

    relative_script = Path("components/navigation.js")
    script_path = Path(__import__("os").path.relpath(OUT / relative_script, html_file.parent)).as_posix()
    if "<site-navigation" not in content:
        injection = (
            f'\n  <script src="{script_path}" defer></script>'
            '\n  <site-navigation></site-navigation>\n'
        )
        if re.search(r"</body\s*>", content, re.IGNORECASE):
            content = re.sub(
                r"</body\s*>",
                lambda _: injection + "</body>",
                content,
                count=1,
                flags=re.IGNORECASE,
            )
        else:
            content += injection
    html_file.write_text(content, encoding="utf-8")


def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)

    root_index = ROOT / "index.html"
    if not root_index.is_file():
        raise FileNotFoundError("Root index.html is missing.")
    shutil.copy2(root_index, OUT / "index.html")

    for directory in SOURCE_DIRS:
        source = ROOT / directory
        if source.is_dir():
            shutil.copytree(source, OUT / directory)

    html_files = sorted(OUT.rglob("*.html"))
    for html_file in html_files:
        inject_navigation(html_file)

    print(f"Built {len(html_files)} HTML pages from authored application code.")


if __name__ == "__main__":
    main()
