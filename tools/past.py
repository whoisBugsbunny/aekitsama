"""Builds the old versions of the site that the time machine visits, from the git history.

Run it again after changing the list:  python tools/past.py
Every version gets its own folder in past/. Resumes are left out, because they show a phone number.
"""
import io
import pathlib
import re
import shutil
import subprocess
import tarfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAST = ROOT / "past"
VERSIONS = {"2024": "17b59fb", "2026-by-hand": "7567d5f", "2026-ai-code": "c6318ed"}
CLEAN_RESUME = ("c6318ed", "images/projects/7f.png")  # the picture where the phone number is covered
TEXT = {".html", ".css", ".js"}
SKIP = re.compile(r"^(docs/|\.vscode|\.gitignore|README|images/projects/to mension)")


def git(*arguments):
    return subprocess.check_output(["git", "-C", str(ROOT), *arguments])


def fix_text(text, folder):
    """Moves absolute addresses into the folder of this version."""
    base = f"/past/{folder}/"
    text = re.sub(r"""(["'`(])/(fonts|images|css|js|files)/""", lambda m: f"{m[1]}{base}{m[2]}/", text)
    text = text.replace('"/docs/"', '"/past/lost.html?"').replace("`/docs/${file.name}`", "`/past/lost.html?${file.name}`")
    text = text.replace('href="/#home"', f'href="{base}#home"').replace("=> `/${path.map", f"=> `{base}${{path.map")
    # The old domain of this project now belongs to someone else
    text = text.replace("https://codeendeavor.com", "https://whoisbugsbunny.github.io/codeEndeavor/")
    return re.sub(r"(<head>)", r'\1\n    <meta name="robots" content="noindex">', text, count=1)


def shrink(data, suffix):
    image = Image.open(io.BytesIO(data))
    if image.width > 1280:
        image = image.resize((1280, round(image.height * 1280 / image.width)), Image.LANCZOS)
    out = io.BytesIO()
    if suffix == ".png":
        if "A" not in image.getbands() and "transparency" not in image.info:
            image = image.convert("RGB").quantize(200)
        image.save(out, "PNG", optimize=True)
    elif suffix == ".webp":
        image.save(out, "WEBP", quality=78, method=6)
    else:
        image.convert("RGB").save(out, "JPEG", quality=82, optimize=True)
    return min(data, out.getvalue(), key=len)


for folder, commit in VERSIONS.items():
    target = PAST / folder
    if target.exists():
        shutil.rmtree(target)
    files = {}
    with tarfile.open(fileobj=io.BytesIO(git("archive", commit))) as archive:
        for member in archive:
            if member.isfile() and not SKIP.match(member.name):
                files[member.name] = archive.extractfile(member).read()
    if "images/projects/7f.png" in files:
        files["images/projects/7f.png"] = git("show", ":".join(CLEAN_RESUME))

    code = "\n".join(data.decode("utf8") for name, data in files.items() if pathlib.Path(name).suffix in TEXT)
    total = 0
    for name, data in files.items():
        suffix = pathlib.Path(name).suffix.lower()
        if suffix not in TEXT:
            if pathlib.Path(name).name.lower() not in code.lower():
                continue  # nothing uses it
            if suffix in {".png", ".jpg", ".webp"}:
                data = shrink(data, suffix)
        else:
            data = fix_text(data.decode("utf8").replace("\r\n", "\n"), folder).encode("utf8")
        path = target / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        total += len(data)
    print(f"{folder}: {commit}, {total / 1048576:.1f} MB")
