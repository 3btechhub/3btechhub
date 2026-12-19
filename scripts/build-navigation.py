#!/usr/bin/env python3
"""Build the static site using separate Registry, Structure, and Placement data."""
from pathlib import Path
import json
import os
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_site"
CONFIG = ROOT / "config"
IGNORE_DIRS = {".git", ".github", "_site", "scripts"}

# Registry identity resolves to a component's custom-element tag and source file.
COMPONENTS = {
    "Document Title": ("document-title", "components/document-title.js"),
    "Navigation": ("site-navigation", "components/navigation.js"),
}


def read_json(name):
    path = CONFIG / name
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def validate_structure(nodes, registry_names):
    by_name = {}
    for node in nodes:
        name = node.get("name")
        if not name or name in by_name:
            raise ValueError(f"Structure has a missing or duplicate name: {name!r}")
        if node.get("registry_item") not in registry_names:
            raise ValueError(f"Structure item {name!r} references an unknown Registry item")
        if not isinstance(node.get("order"), int):
            raise ValueError(f"Structure item {name!r} must have an integer order")
        if not isinstance(node.get("enabled"), bool):
            raise ValueError(f"Structure item {name!r} must have enabled set to true or false")
        by_name[name] = node

    roots = [node for node in nodes if node.get("parent") is None]
    if len(roots) != 1 or roots[0]["name"] != "Root":
        raise ValueError("Structure must have exactly one root node named 'Root'")

    for node in nodes:
        parent = node.get("parent")
        if parent is not None and parent not in by_name:
            raise ValueError(f"Structure item {node['name']!r} has an unknown parent {parent!r}")

        seen = set()
        current = node
        while current.get("parent") is not None:
            current_name = current["name"]
            if current_name in seen:
                raise ValueError(f"Structure contains a parent cycle at {current_name!r}")
            seen.add(current_name)
            current = by_name[current["parent"]]

    return by_name


def validate_page_foundations(structure_nodes, structure_by_name, registry_by_name, page_by_title):
    """Validate Main Area with Navigation and Document Title Area as its mandatory children."""
    for page_title, (source, relative) in page_by_title.items():
        direct = [node for node in structure_nodes if node.get("parent") == page_title]
        main = [node for node in direct if node.get("registry_item") == "Main Area"]
        if len(main) != 1 or not main[0].get("enabled"):
            raise ValueError(f"Page {page_title!r} must have exactly one enabled direct-child Main Area")

        children = [node for node in structure_nodes if node.get("parent") == main[0]["name"]]
        nav = [node for node in children if node.get("registry_item") == "Navigation"]
        if len(nav) != 1 or not nav[0].get("enabled") or nav[0].get("order") != 1:
            raise ValueError(f"Page {page_title!r} requires Navigation as the first enabled child of Main Area")
        title = [node for node in children if node.get("registry_item") == "Document Title Area"]
        if len(title) != 1 or not title[0].get("enabled") or title[0].get("order") != 2:
            raise ValueError(f"Page {page_title!r} requires Document Title Area as the second enabled child of Main Area")

        required = [main[0]["name"], nav[0]["name"], title[0]["name"]]
        html = source.read_text(encoding="utf-8")
        for position in required:
            pattern = re.compile(
                r"<[a-z][\w:-]*\b(?=[^>]*data-structure-id=[\"']"
                + re.escape(position) + r"[\"'])[^>]*>",
                re.IGNORECASE,
            )
            if not pattern.search(html):
                raise ValueError(f"Page {page_title!r} is missing structural mount {position!r}")
        if re.search(r"<\s*a(?:\s|>)", html, re.IGNORECASE):
            raise ValueError(f"Page {page_title!r} contains a forbidden anchor element")

def validate_catalog_foundations(page_layouts, structure_nodes, structure_by_name, registry_by_name):
    """Validate independent Page/Layout documents, hierarchy, and declared Areas."""
    def check_frame(entity_name, registry_name, expected_type):
        entity = structure_by_name.get(entity_name)
        if entity is None or entity.get("registry_item") != registry_name:
            raise ValueError(f"Catalog entity {entity_name!r} is missing from Structure")
        if expected_type not in registry_by_name[registry_name].get("type", []):
            raise ValueError(f"Catalog entity {entity_name!r} has the wrong Registry type")
        main = [n for n in structure_nodes if n.get("parent") == entity_name and n.get("registry_item") == "Main Area"]
        if len(main) != 1 or not main[0].get("enabled"):
            raise ValueError(f"{entity_name!r} must have exactly one enabled Main Area")
        children = [n for n in structure_nodes if n.get("parent") == main[0]["name"]]
        nav = [n for n in children if n.get("registry_item") == "Navigation"]
        title = [n for n in children if n.get("registry_item") == "Document Title Area"]
        if len(nav) != 1 or not nav[0].get("enabled") or nav[0].get("order") != 1:
            raise ValueError(f"{entity_name!r} requires Navigation as Main Area child 1")
        if len(title) != 1 or not title[0].get("enabled") or title[0].get("order") != 2:
            raise ValueError(f"{entity_name!r} requires Document Title Area as Main Area child 2")
        return main[0]["name"]

    def check_areas(owner, main_name, areas):
        for area in areas or []:
            item_name, position = area["name"], area["structure"]
            item = registry_by_name.get(item_name)
            if item is None or "Area" not in item.get("type", []):
                raise ValueError(f"Area {item_name!r} is missing from Registry as an Area")
            node = structure_by_name.get(position)
            if node is None or node.get("registry_item") != item_name or node.get("parent") != main_name:
                raise ValueError(f"Area {position!r} is not placed directly inside {owner!r} Main Area")

    for entry in page_layouts:
        page = entry["page"]
        page_node = structure_by_name.get(page)
        if page_node is None or page_node.get("registry_item") != page:
            raise ValueError(f"Page {page!r} is missing from Structure")
        parent_page = entry.get("parent_page")
        if parent_page and page_node.get("parent") != parent_page:
            raise ValueError(f"Page {page!r} must be nested under {parent_page!r}")
        page_main = check_frame(page, page, "Page")
        check_areas(page, page_main, entry.get("areas", []))
        for layout in entry.get("layouts", []):
            entity = f"{page} / {layout}"
            layout_main = check_frame(entity, layout, "Layout")
            check_areas(entity, layout_main, entry.get("layout_areas", {}).get(layout, []))

def main():
    registry = read_json("registry.json")
    structure = read_json("structure.json")
    placement = read_json("placement.json")
    page_layouts = read_json("page-layouts.json")

    registry_items = registry.get("items", [])
    registry_by_name = {}
    for item in registry_items:
        name = item.get("name")
        if not name or name in registry_by_name:
            raise ValueError(f"Registry has a missing or duplicate name: {name!r}")
        registry_by_name[name] = item

    if not isinstance(page_layouts, list) or not page_layouts:
        raise ValueError("Page/Layout catalog must be a non-empty array")
    page_names = [entry.get("page") for entry in page_layouts]
    if any(not name for name in page_names) or len(page_names) != len(set(page_names)):
        raise ValueError("Page/Layout catalog contains a missing or duplicate Page name")
    for entry in page_layouts:
        page_name = entry["page"]
        page_item = registry_by_name.get(page_name)
        if page_item is None or "Page" not in page_item.get("type", []):
            raise ValueError(f"Catalog Page {page_name!r} is missing from Registry as a Page")
        layouts = entry.get("layouts")
        if not isinstance(layouts, list) or len(layouts) != len(set(layouts)):
            raise ValueError(f"Page {page_name!r} must have unique Layout names")
        for layout_name in layouts:
            layout_item = registry_by_name.get(layout_name)
            if layout_item is None or "Layout" not in layout_item.get("type", []):
                raise ValueError(f"Catalog Layout {layout_name!r} under Page {page_name!r} is missing from Registry as a Layout")

    # Structure is stored as a direct JSON array in the current configuration.
    # Also accept the older wrapped object format for backward compatibility.
    if isinstance(structure, list):
        structure_nodes = structure
    elif isinstance(structure, dict):
        structure_nodes = structure.get("nodes", [])
    else:
        raise ValueError("Structure must be a JSON array or an object containing a nodes array")
    if not isinstance(structure_nodes, list):
        raise ValueError("Structure nodes must be a JSON array")
    structure_by_name = validate_structure(structure_nodes, set(registry_by_name))
    validate_catalog_foundations(page_layouts, structure_nodes, structure_by_name, registry_by_name)
    placements = placement.get("placements", [])

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    html_files = sorted(
        path for path in ROOT.rglob("*.html")
        if not any(part in IGNORE_DIRS for part in path.relative_to(ROOT).parts)
    )

    page_by_title = {}
    pages = []
    for source in html_files:
        relative = source.relative_to(ROOT).as_posix()
        content = source.read_text(encoding="utf-8")
        match = re.search(r"<title[^>]*>(.*?)</title>", content, re.IGNORECASE | re.DOTALL)
        title = re.sub(r"\s+", " ", match.group(1)).strip() if match else source.parent.name or "Home"
        if title in page_by_title:
            raise ValueError(f"More than one HTML page has the title {title!r}")
        page_by_title[title] = (source, relative)
        route = "" if relative == "index.html" else relative.removesuffix("index.html")
        pages.append({"title": title, "path": route})

    validate_page_foundations(structure_nodes, structure_by_name, registry_by_name, page_by_title)

    # Published pages map only to page-level Shell/Layout/Entry nodes.
    # Child Areas are structural mounts inside those pages, not separate HTML pages.
    for title in page_by_title:
        node = structure_by_name.get(title)
        if node is None:
            raise ValueError(f"HTML page {title!r} is missing from Structure")
        node_type = registry_by_name[node["registry_item"]].get("type", [])
        if not (any(kind in node_type for kind in ("Shell", "Entry")) or ("Page" in node_type) or "Layout" in node_type):
            raise ValueError(f"HTML page {title!r} must map to a Page, Shell, Entry, or Layout item")
    for node_name, node in structure_by_name.items():
        if not node.get("rendered", True):
            continue
        node_type = registry_by_name[node["registry_item"]].get("type", [])
        if (any(kind in node_type for kind in ("Shell", "Entry", "Page")) or ("Layout" in node_type and "Component" not in node_type)) and node_name not in page_by_title:
            raise ValueError(f"Rendered Structure page {node_name!r} has no matching HTML document")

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

    # Placement is applied only after the complete Structure has been validated.
    active_by_position = {}
    for item in placements:
        try:
            if not isinstance(item.get("enabled"), bool):
                raise ValueError("enabled must be true or false")
            if not item["enabled"]:
                continue

            position = item.get("structure_position")
            registry_name = item.get("registry_item")
            if position not in structure_by_name:
                raise ValueError(f"unknown Structure position {position!r}")
            if not structure_by_name[position]["enabled"]:
                raise ValueError(f"Structure position {position!r} is disabled")
            if registry_name not in registry_by_name:
                raise ValueError(f"unknown Registry item {registry_name!r}")
            if item.get("condition", "").strip():
                raise ValueError("non-empty conditions are not enabled until a condition language is specified")

            registry_type = registry_by_name[registry_name].get("type", [])
            if "Component" not in registry_type:
                raise ValueError(f"Registry item {registry_name!r} is not a Component")
            if registry_name not in COMPONENTS:
                raise ValueError(f"no component renderer is registered for {registry_name!r}")

            active_by_position.setdefault(position, []).append(registry_name)
        except Exception as error:
            print(f"Skipped placement {item.get('name', '<unnamed>')!r}: {error}")

    for title, (source, relative) in page_by_title.items():
        html_file = OUT / relative
        content = html_file.read_text(encoding="utf-8")
        # Apply each structural position's switch to its own mount only.
        for node in structure_nodes:
            if node["enabled"]:
                continue
            position_name = node["name"]
            mount_pattern = re.compile(
                rf"<([a-z][\w:-]*)\b(?=[^>]*data-structure-id=[\"']{re.escape(position_name)}[\"'])[^>]*>",
                re.IGNORECASE,
            )
            mount = mount_pattern.search(content)
            if mount:
                opening_tag = mount.group(0)
                if not re.search(r"\bhidden(?:\s|=|>)", opening_tag, re.IGNORECASE):
                    hidden_tag = opening_tag[:-1] + ' hidden aria-hidden="true">'
                    content = content[:mount.start()] + hidden_tag + content[mount.end():]
        relative_parent = html_file.parent.relative_to(OUT)
        style_path = Path(os.path.relpath(OUT / "styles" / "standard.css", html_file.parent)).as_posix()

        if "fonts.googleapis.com/css2?family=Nunito" not in content:
            newline = chr(10)
            font_links = (
                '<link rel="preconnect" href="https://fonts.googleapis.com">' + newline
                + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' + newline
                + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=block">' + newline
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

        for node in structure_nodes:
            position_name = node["name"]
            if not node["enabled"]:
                continue
            for registry_name in active_by_position.get(position_name, []):
                tag, component_source = COMPONENTS[registry_name]
                component_file = ROOT / component_source
                if not component_file.is_file():
                    print(f"Skipped component {registry_name!r} on {position_name!r}: source file is missing")
                    continue

                mount_pattern = re.compile(
                    rf"(<([a-z][\w:-]*)\b(?=[^>]*data-structure-id=[\"']{re.escape(position_name)}[\"'])[^>]*>)(.*?)(</\2>)",
                    re.IGNORECASE | re.DOTALL,
                )
                mount = mount_pattern.search(content)
                if not mount:
                    print(f"Skipped component {registry_name!r} on {position_name!r}: structural mount is missing")
                    continue

                script_path = Path(os.path.relpath(OUT / component_source, html_file.parent)).as_posix()
                injection = f'\n  <script src="{script_path}" defer></script>\n  <{tag}></{tag}>\n'
                updated_mount = mount.group(0)
                if f"<{tag}" not in updated_mount:
                    updated_mount = mount.group(1) + mount.group(3) + injection + mount.group(4)
                    content = content[:mount.start()] + updated_mount + content[mount.end():]

        # Navigation is rendered inside each page Main Area structural mount.
        main_node = next(
            node for node in structure_nodes
            if node.get("parent") == title and node.get("registry_item") == "Main Area"
        )
        navigation_node = next(
            node for node in structure_nodes
            if node.get("parent") == main_node["name"] and node.get("registry_item") == "Navigation"
        )
        navigation_script = Path(os.path.relpath(OUT / "components" / "navigation.js", html_file.parent)).as_posix()
        navigation_mount = re.compile(
            rf"(<([a-z][\w:-]*)\b(?=[^>]*data-structure-id=[\"']{re.escape(navigation_node['name'])}[\"'])[^>]*>)(.*?)(</\2>)",
            re.IGNORECASE | re.DOTALL,
        ).search(content)
        if not navigation_mount:
            raise ValueError(f"Navigation mount is missing on page {title!r}")
        if "<site-navigation" not in navigation_mount.group(0):
            injection = f'\n  <script src="{navigation_script}" defer></script>\n  <site-navigation></site-navigation>\n'
            updated_mount = navigation_mount.group(1) + navigation_mount.group(3) + injection + navigation_mount.group(4)
            content = content[:navigation_mount.start()] + updated_mount + content[navigation_mount.end():]

        html_file.write_text(content, encoding="utf-8")

    print(
        f"Built {len(structure_nodes)} structural pages and checked "
        f"{len(placements)} independent placements."
    )


if __name__ == "__main__":
    main()
