"""Build and validate the Cloudflare Pages upload ZIP from a clean checkout."""
from pathlib import Path
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile

here = Path(__file__).resolve().parent
dist = here / "dist"
for script in ("build.mjs", "test.mjs"):
    run(["node", str(here / script)], check=True)

release = here / "laoshivillage-cloudflare.zip"
with ZipFile(release, "w", ZIP_DEFLATED) as archive:
    for file in sorted(dist.rglob("*")):
        if file.is_file() and file.name not in (".nojekyll", "vercel.json"):
            archive.write(file, file.relative_to(dist))
with ZipFile(release) as archive:
    assert {"index.html", "en/index.html", "_redirects", "_headers"} <= set(archive.namelist())
    assert archive.testzip() is None
    print(f"Packaged {len(archive.namelist())} files in {release}")
