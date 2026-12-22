"""Build and validate the Cloudflare Pages upload ZIP from a clean checkout."""
from pathlib import Path
import json
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile

here = Path(__file__).resolve().parent
dist = here / "dist"
for script in ("build.mjs", "test.mjs", "mail-test.mjs"):
    run(["node", str(here / script)], check=True)

release = here / "laoshivillage-cloudflare.zip"
with ZipFile(release, "w", ZIP_DEFLATED) as archive:
    for file in sorted(dist.rglob("*")):
        if file.is_file() and file.name not in (".nojekyll", "vercel.json"):
            archive.write(file, file.relative_to(dist))
    # Pages only. The client never receives the mail worker or its environment.
    archive.write(here / "mail-worker.mjs", "_worker.js")
    archive.writestr("_routes.json", json.dumps({"version": 1, "include": ["/api/contact","/api/visitor-qa"], "exclude": []}))
with ZipFile(release) as archive:
    assert {"index.html", "en/index.html", "_redirects", "_headers", "_worker.js", "_routes.json", "contact.js"} <= set(archive.namelist())
    assert archive.testzip() is None
    print(f"Packaged {len(archive.namelist())} files in {release}")
