#!/usr/bin/env python3
"""Builds the site: fills src/_layout.html with each page in src/ and writes the result to dist/."""
import pathlib, re, shutil

root = pathlib.Path(__file__).parent
src, dist = root / "src", root / "dist"
layout = (src / "_layout.html").read_text()

if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()

for page in sorted(src.glob("*.html")):
    if page.name.startswith("_"):
        continue
    text = page.read_text()
    meta, body = {}, text
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if m:
        for line in m.group(1).splitlines():
            key, _, value = line.partition(":")
            meta[key.strip()] = value.strip()
        body = text[m.end():]
    html = layout
    for key in ("title", "description", "page", "path"):
        html = html.replace("{{" + key + "}}", meta.get(key, ""))
    html = html.replace("{{body}}", body)
    (dist / page.name).write_text(html)
    print("built", page.name)

for name in ("style.css", "app.js", "config.js"):
    shutil.copy(root / name, dist / name)
shutil.copytree(root / "assets", dist / "assets")
