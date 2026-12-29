"""Downloads the fonts with only the letters this site uses.

Run it after adding Japanese or Hindi text:  python tools/fonts.py
The fonts are free (SIL Open Font License): Dela Gothic One, Shippori Antique B1 and Baloo 2.
"""
import pathlib
import re
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BROWSER = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
FONTS = {"dela": "Dela+Gothic+One", "shippori": "Shippori+Antique+B1", "baloo": "Baloo+2:wght@700"}

FEW = "अं कि त श र्मा टक"  # the Hindi letters in the portrait and in the sound of the typing hand

files = [ROOT / "index.html", *(ROOT / "scripts").glob("*.js")]
used = set("".join(file.read_text(encoding="utf8") for file in files)) | {chr(code) for code in range(32, 127)} | set("’“”…–é")
hindi = {letter for letter in used if "\u0900" <= letter <= "\u097f"}
japanese = {letter for letter in used if "\u3000" <= letter <= "\u9fff" or "\uff00" <= letter <= "\uffef"}
latin = {letter for letter in used if letter.isprintable() and ord(letter) < 0x2100} - hindi


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=BROWSER), timeout=30).read()


jobs = {name: (family, "".join(sorted(hindi | latin if name == "baloo" else japanese | latin))) for name, family in FONTS.items()}
jobs["baloo-few"] = (FONTS["baloo"], "".join(sorted(set(FEW))))

for name, (family, letters) in jobs.items():
    css = get(f"https://fonts.googleapis.com/css2?family={family}&text={urllib.parse.quote(letters)}").decode()
    font = get(re.search(r"url\((https://[^)]+)\)", css).group(1))
    (ROOT / "fonts" / f"{name}.woff2").write_bytes(font)
    print(f"{name}.woff2: {len(letters)} letters, {len(font) // 1024} KB")
