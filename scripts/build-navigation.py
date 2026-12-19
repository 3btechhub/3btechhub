#!/usr/bin/env python3
"""Build the static site using separate Registry, Structure, and Placement data."""
from pathlib import Path
import json
import html as html_module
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
    """Every catalog document has its own mandatory structural mounts."""
    expected = {n["name"] for n in structure_nodes if n.get("document")}
    if set(page_by_title) != expected:
        raise ValueError(f"HTML/catalog mismatch; missing={sorted(expected-set(page_by_title))}, extra={sorted(set(page_by_title)-expected)}")
    for title, (source, relative) in page_by_title.items():
        direct = [n for n in structure_nodes if n.get("parent") == title]
        main = [n for n in direct if n.get("registry_item") == "Main Area"]
        if len(main) != 1 or not main[0].get("enabled"):
            raise ValueError(f"{title!r} must have one enabled Main Area")
        children = [n for n in structure_nodes if n.get("parent") == main[0]["name"]]
        nav = [n for n in children if n.get("registry_item") == "Navigation"]
        doc_title = [n for n in children if n.get("registry_item") == "Document Title Area"]
        if len(nav) != 1 or not nav[0].get("enabled") or nav[0].get("order") != 1:
            raise ValueError(f"{title!r} requires Navigation as Main Area child 1")
        if len(doc_title) != 1 or not doc_title[0].get("enabled") or doc_title[0].get("order") != 2:
            raise ValueError(f"{title!r} requires Document Title Area as Main Area child 2")
        html = source.read_text(encoding="utf-8")
        for position in (main[0]["name"], nav[0]["name"], doc_title[0]["name"]):
            if f'data-structure-id="{position}"' not in html:
                raise ValueError(f"{title!r} is missing structural mount {position!r}")
        if re.search(r"<\s*a(?:\s|>)", html, re.IGNORECASE):
            raise ValueError(f"{title!r} contains a forbidden anchor element")
        main_start, main_end = html.find("<main"), html.find("</main>")
        nav_pos = html.find(f'data-structure-id="{nav[0]["name"]}"')
        if main_start < 0 or main_end < 0 or not (main_start < nav_pos < main_end):
            raise ValueError(f"{title!r} Navigation placeholder must remain inside Main Area")


def validate_catalog_foundations(page_layouts, structure_nodes, structure_by_name, registry_by_name):
    """Enforce the exact Page/Layout hierarchy and declared Areas."""
    expected_docs, expected_areas = set(), {}

    def check_frame(entity, registry_name, kind):
        n = structure_by_name.get(entity)
        if n is None or n.get("registry_item") != registry_name or not n.get("document"):
            raise ValueError(f"Catalog document {entity!r} is missing from Structure")
        if kind not in registry_by_name[registry_name].get("type", []):
            raise ValueError(f"{entity!r} has the wrong Registry type")
        main = [x for x in structure_nodes if x.get("parent") == entity and x.get("registry_item") == "Main Area"]
        if len(main) != 1 or not main[0].get("enabled"):
            raise ValueError(f"{entity!r} must have one enabled Main Area")
        children = [x for x in structure_nodes if x.get("parent") == main[0]["name"]]
        nav = [x for x in children if x.get("registry_item") == "Navigation"]
        title = [x for x in children if x.get("registry_item") == "Document Title Area"]
        if len(nav) != 1 or not nav[0].get("enabled") or nav[0].get("order") != 1:
            raise ValueError(f"{entity!r} requires Navigation at order 1")
        if len(title) != 1 or not title[0].get("enabled") or title[0].get("order") != 2:
            raise ValueError(f"{entity!r} requires Document Title Area at order 2")
        return main[0]["name"]

    def check_areas(owner, main_name, areas):
        for area in areas or []:
            item, position = area["name"], area["structure"]
            if item not in registry_by_name or "Area" not in registry_by_name[item].get("type", []):
                raise ValueError(f"Area {item!r} is missing from Registry")
            n = structure_by_name.get(position)
            if n is None or n.get("registry_item") != item or n.get("parent") != main_name:
                raise ValueError(f"Area {position!r} is not a child of {owner!r} Main Area")
            if position in expected_areas:
                raise ValueError(f"Duplicate Area position {position!r}")
            expected_areas[position] = item

    for entry in page_layouts:
        page = entry["page"]
        expected_docs.add(page)
        p = structure_by_name.get(page)
        if p is None or p.get("registry_item") != page or not p.get("document"):
            raise ValueError(f"Page {page!r} is missing from Structure")
        if page == "Root":
            if p.get("parent") is not None or entry.get("layouts"):
                raise ValueError("Root must be the only top-level Page and have no Layouts")
        elif p.get("parent") != "Root":
            raise ValueError(f"Page {page!r} must be a child of Root")
        main = check_frame(page, page, "Page")
        check_areas(page, main, entry.get("areas", []))
        for layout in entry.get("layouts", []):
            name = f"{page} / {layout}"
            expected_docs.add(name)
            ln = structure_by_name.get(name)
            if ln is None or ln.get("registry_item") != layout or ln.get("parent") != page or not ln.get("document"):
                raise ValueError(f"Layout {name!r} must be a document under {page!r}")
            lm = check_frame(name, layout, "Layout")
            check_areas(name, lm, entry.get("layout_areas", {}).get(layout, []))

    actual_docs = {n["name"] for n in structure_nodes if n.get("document")}
    if actual_docs != expected_docs:
        raise ValueError(f"Extra/missing Page/Layout docs: extra={sorted(actual_docs-expected_docs)}, missing={sorted(expected_docs-actual_docs)}")
    mandatory = {"Main Area", "Navigation", "Document Title Area"}
    actual_areas = {n["name"] for n in structure_nodes if "Area" in registry_by_name[n["registry_item"]].get("type", []) and n["registry_item"] not in mandatory}
    if actual_areas != set(expected_areas):
        raise ValueError(f"Extra/missing Areas: extra={sorted(actual_areas-set(expected_areas))}, missing={sorted(set(expected_areas)-actual_areas)}")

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
    title_positions = {n["name"] for n in structure_nodes if n.get("registry_item") == "Document Title Area"}
    title_placements = {p.get("structure_position") for p in placements if p.get("enabled") and p.get("registry_item") == "Document Title"}
    if title_positions != title_placements:
        raise ValueError("Every Document Title Area must have an enabled Document Title placement")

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

    # Validate all Placement records; render registered components or bind authored controls.
    active_by_position = {}
    authored_by_page = {}
    placement_names = set()

    def owner_document(position):
        current = structure_by_name[position]
        while current and not current.get("document"):
            current = structure_by_name.get(current.get("parent"))
        if current is None:
            raise ValueError(f"Placement position {position!r} is not inside a Page or Layout document")
        return current["name"]

    for item in placements:
        if not isinstance(item.get("enabled"), bool):
            raise ValueError("Placement enabled must be true or false")
        placement_name = item.get("name")
        if not placement_name or placement_name in placement_names:
            raise ValueError(f"Placement has a missing or duplicate name: {placement_name!r}")
        placement_names.add(placement_name)
        position = item.get("structure_position")
        registry_name = item.get("registry_item")
        if position not in structure_by_name:
            raise ValueError(f"Placement {placement_name!r} references unknown Structure position {position!r}")
        if registry_name not in registry_by_name:
            raise ValueError(f"Placement {placement_name!r} references unknown Registry item {registry_name!r}")
        if item.get("condition", "").strip():
            raise ValueError(f"Placement {placement_name!r} uses an unsupported condition")
        if "Component" not in registry_by_name[registry_name].get("type", []):
            raise ValueError(f"Placement {placement_name!r} references a non-Component Registry item")
        if registry_name in COMPONENTS:
            if item["enabled"] and structure_by_name[position]["enabled"]:
                active_by_position.setdefault(position, []).append(registry_name)
        else:
            authored_by_page.setdefault(owner_document(position), []).append(item)

    for title, (source, relative) in page_by_title.items():
        html_file = OUT / relative
        content = html_file.read_text(encoding="utf-8")
        # Render every declared page/layout Area as a visible, named structural frame.
        main_node = next(
            n for n in structure_nodes
            if n.get("parent") == title and n.get("registry_item") == "Main Area"
        )
        mandatory_area_names = {"Main Area", "Navigation", "Document Title Area"}
        page_areas = [
            n for n in structure_nodes
            if n.get("parent") == main_node["name"]
            and "Area" in registry_by_name[n["registry_item"]].get("type", [])
            and n["registry_item"] not in mandatory_area_names
        ]
        for area_node in page_areas:
            if not area_node.get("enabled"):
                continue
            area_id = area_node["name"]
            label = html_module.escape(area_node["registry_item"], quote=True)
            mount_pattern = re.compile(
                rf"<([a-z][\\w:-]*)\\b(?=[^>]*data-structure-id=[\\\"']{re.escape(area_id)}[\\\"'])[^>]*>",
                re.IGNORECASE,
            )
            mount = mount_pattern.search(content)
            if mount:
                opening = mount.group(0)
                if not re.search(r"\\bclass=[\\\"'][^\\\"']*\\bstructure-area\\b", opening):
                    if re.search(r"\\bclass=[\\\"']", opening):
                        opening = re.sub(r"(\\bclass=[\\\"'])([^\\\"']*)", r"\\1\\2 structure-area", opening, count=1)
                    else:
                        opening = opening[:-1] + ' class="structure-area">'
                if "data-area-label=" not in opening:
                    opening = opening[:-1] + f' data-area-label="{label}">'
                content = content[:mount.start()] + opening + content[mount.end():]
            else:
                generated = (
                    f'<section class="structure-area" data-structure-id="{html_module.escape(area_id, quote=True)}" '
                    f'data-area-label="{label}"></section>\\n'
                )
                main_close = content.lower().find("</main>")
                if main_close < 0:
                    raise ValueError(f"{title!r} has no Main Area closing tag for {area_id!r}")
                content = content[:main_close] + generated + content[main_close:]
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

        # Authored controls are mapped by Placement name and can be independently enabled/disabled.
        for item in authored_by_page.get(title, []):
            needle = f'data-placement-id="{item["name"]}"'
            position = content.find(needle)
            if position < 0:
                raise ValueError(f"Authored Placement {item['name']!r} has no matching data-placement-id on {title!r}")
            if not item["enabled"]:
                tag_start = content.rfind("<", 0, position)
                tag_end = content.find(">", position)
                if tag_start < 0 or tag_end < 0:
                    raise ValueError(f"Could not locate the element for Placement {item['name']!r}")
                opening = content[tag_start:tag_end + 1]
                if " hidden" not in opening:
                    updated = opening[:-1] + ' hidden aria-hidden="true">'
                    content = content[:tag_start] + updated + content[tag_end + 1:]

        # Keep the Navigation structural placeholder inside Main Area, but render the global overlay outside it.
        navigation_script = Path(os.path.relpath(OUT / "components" / "navigation.js", html_file.parent)).as_posix()
        if "<site-navigation" not in content:
            injection = f'\n  <script src="{navigation_script}" defer></script>\n  <site-navigation></site-navigation>\n'
            if re.search(r"</body\s*>", content, re.IGNORECASE):
                content = re.sub(r"</body\s*>", injection + "</body>", content, count=1, flags=re.IGNORECASE)
            else:
                content += injection

        html_file.write_text(content, encoding="utf-8")

    print(
        f"Built {len(structure_nodes)} structural pages and checked "
        f"{len(placements)} independent placements."
    )


if __name__ == "__main__":
    main()
