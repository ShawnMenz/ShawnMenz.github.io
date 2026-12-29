"""Build the static homepage and Markdown posts for GitHub Pages or local preview."""

import argparse
from datetime import datetime
from html import escape
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
BLOG = ROOT / "blog/index.html"
OUTPUT = ROOT / "_site"
DATE_PREFIX = re.compile(r"^(\d{4}-\d\d-\d\d)-")
BASE = "https://shawnmenz.github.io/"
MEDIA = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".pdf", ".avif"}


def published(source):
    """Prefer an explicit date, then the first commit, then local draft time."""
    match = DATE_PREFIX.match(source.name)
    if match:
        return datetime.strptime(match[1], "%Y-%m-%d")
    history = subprocess.run(
        ["git", "log", "--follow", "--diff-filter=A", "-1", "--format=%aI",
         "--", str(source.relative_to(ROOT))],
        cwd=ROOT, capture_output=True, text=True,
    )
    if history.returncode and (ROOT / ".git").exists():
        raise RuntimeError(history.stderr.strip())
    if history.stdout.strip():
        return datetime.fromisoformat(history.stdout.strip()).replace(tzinfo=None)
    return datetime.fromtimestamp(source.stat().st_mtime)


def render(source):
    text = source.read_text(encoding="utf-8-sig").strip()
    first, _, body = text.partition("\n")
    if first.startswith("# ") and first[2:].strip():
        title = first[2:].strip()
    else:
        title = DATE_PREFIX.sub("", source.stem).replace("-", " ").replace("_", " ")
        body = text

    result = subprocess.run(
        ["pandoc", "--from=gfm+tex_math_dollars-raw_html", "--to=html5",
         "--lua-filter", str(ROOT / "scripts/post_links.lua"),
         "--mathml", "--shift-heading-level-by=1", "--id-prefix=post-",
         "--wrap=none", "--no-highlight"],
        input=body, text=True, encoding="utf-8", stdout=subprocess.PIPE, check=True,
    )
    return escape(title), result.stdout


def build(out):
    # Only copy public site files. Never package the checkout or Markdown sources.
    template = BLOG.read_text(encoding="utf-8")
    head, rest = template.split("<!-- blog:start -->")
    _, foot = rest.split("<!-- blog:end -->")
    for name in ("index.html", "404.html", "CV.pdf", "cv", "publications", "work",
                 "assets", "certificates", "img"):
        source = ROOT / name
        if source.is_dir():
            shutil.copytree(source, out / name, ignore=shutil.ignore_patterns(".*", "*.md", "*.MD"))
        else:
            shutil.copyfile(source, out / name)

    (out / "blog").mkdir()
    shutil.copyfile(BLOG, out / "blog/index.html")
    for asset in BLOG.parent.rglob("*"):
        relative = asset.relative_to(ROOT)
        if any(part.startswith(".") for part in relative.parts):
            continue
        if asset.is_file() and asset.suffix.lower() in MEDIA:
            (out / relative).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(asset, out / relative)

    entries = []
    for source in sorted(BLOG.parent.iterdir()):
        if not source.is_file() or source.suffix.lower() != ".md" or source.name.startswith((".", "_")):
            continue
        path = source.relative_to(ROOT).with_suffix(".html")
        if path.name.lower() == "index.html" or (out / path).exists():
            raise ValueError(f"Choose a different filename for {source.name}. {path} already exists.")
        title, body = render(source)
        when = published(source)
        date = f'<time datetime="{when.date()}">{when:%b} {when.day}, {when.year}</time>'
        url = quote(path.as_posix())
        entries.append((when, f'<li>{date}<a href="{quote(path.name)}">{title}</a></li>'))

        header = (head.replace(BASE + "blog/", BASE + url)
                  .replace('content="Research notes by Zexuan Meng."', f'content="{title} by Zexuan Meng."')
                  .replace("<title>Blog ·", f"<title>{title} ·"))
        article = (f'<article class="post">\n<h2>{title}</h2>\n{date}\n{body}</article>\n'
                   '<p class="post-back"><a href="./index.html">← All posts</a></p>')
        (out / path).write_text(header + article + foot, encoding="utf-8")

    if entries:
        rows = "\n".join(row for _, row in sorted(entries, key=lambda item: item[0], reverse=True))
        listing = f'<h2>Blog</h2>\n<ul class="post-list">\n{rows}\n</ul>'
        (out / "blog/index.html").write_text(head + listing + foot, encoding="utf-8")
    return len(entries)


def generate():
    # A conversion error must leave the last good preview intact.
    with TemporaryDirectory(dir=ROOT) as temp:
        stage = Path(temp)
        count = build(stage)
        stage.chmod(0o755)
        if OUTPUT.exists():
            shutil.rmtree(OUTPUT)
        stage.rename(OUTPUT)
    print(f"Built {count} post(s) in {OUTPUT}", flush=True)


def preview():
    import errno
    from functools import partial
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    import webbrowser

    def sources():
        return {p: p.stat().st_mtime_ns for p in BLOG.parent.rglob("*") if p.is_file()}

    class PreviewServer(ThreadingHTTPServer):
        last_build = sources()

        def service_actions(self):
            latest = sources()
            if latest != self.last_build:
                self.last_build = latest
                try:
                    generate()
                except (OSError, ValueError, subprocess.CalledProcessError) as exc:
                    print(f"Preview build failed. The previous pages are still available. {exc}")

    handler = partial(SimpleHTTPRequestHandler, directory=str(OUTPUT))
    try:
        server = PreviewServer(("127.0.0.1", 8000), handler)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        server = PreviewServer(("127.0.0.1", 0), handler)
    with server:
        url = f"http://127.0.0.1:{server.server_port}/blog/"
        print(f"Preview at {url}\nPress Ctrl+C to stop.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", action="store_true", help="Serve the local Blog preview")
    args = parser.parse_args()
    generate()
    if args.preview:
        preview()
