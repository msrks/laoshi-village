"""Build and validate the Cloudflare Pages upload ZIP from a clean checkout."""
from pathlib import Path
import json
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile

here = Path(__file__).resolve().parent
dist = here / "dist"
for script in ("build.mjs", "test.mjs", "mail-test.mjs", "residents/test.mjs"):
    run(["node", str(here / script)], check=True)

release = here / "laoshivillage-cloudflare.zip"
with ZipFile(release, "w", ZIP_DEFLATED) as archive:
    for file in sorted(dist.rglob("*")):
        if file.is_file() and file.name not in (".nojekyll", "vercel.json"):
            archive.write(file, file.relative_to(dist))
    # Pages only. The client never receives the mail worker or its environment.
    # Render only resident UI at the official host. The admin desk, raw sources,
    # database and secrets are never part of this release.
    views = {}
    for route in ("index.html", "gate.css", "gate.js", "hall/index.html", "hall/app.js", "hall/style.css"):
        file = here / "residents" / route
        mime = {".html": "text/html", ".css": "text/css", ".js": "text/javascript"}[file.suffix]
        contents = file.read_text()
        assert "chatgpt.site" not in contents and "/desk/" not in contents
        if file.suffix == ".js":
            run(["node", "--check", str(file)], check=True)
        views["/yishi/" + route.removesuffix("index.html")] = [mime, contents]
    worker = (here / "mail-worker.mjs").read_text()
    source = (here / "residents/web.mjs").read_text().replace("export async function", "async function")
    worker = worker.replace("import {serveResidents} from './residents/web.mjs'", source)
    worker = worker.replace("const residentViews={} // bundled by package.py", "const residentViews=" + json.dumps(views, ensure_ascii=False))
    assert "import {serveResidents}" not in worker and "const residentViews={}" not in worker
    run(["node","--input-type=module","--check"], input=worker, text=True, check=True)
    archive.writestr("_worker.js", worker)
    archive.writestr("_routes.json", json.dumps({"version": 1, "include": ["/api/contact","/api/visitor-qa","/yishi","/yishi/*"], "exclude": []}))
with ZipFile(release) as archive:
    assert {"index.html", "en/index.html", "_redirects", "_headers", "_worker.js", "_routes.json", "contact.js"} <= set(archive.namelist())
    assert archive.testzip() is None
    print(f"Packaged {len(archive.namelist())} files in {release}")
