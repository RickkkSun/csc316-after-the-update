"""Build the offline-capable site and copy its optional soundtrack."""

import base64
from pathlib import Path
import re
from shutil import copyfile


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "website"
OUTPUT = ROOT / "docs" / "index.html"
ASSET_TYPES = {
    ".webp": "image/webp",
    ".png": "image/png",
    ".woff2": "font/woff2",
    ".csv": "text/csv;charset=utf-8",
}


def data_uri(path):
    mime = ASSET_TYPES[path.suffix]
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def inline_css(path):
    css = path.read_text()
    css = re.sub(
        r'url\(["\']?(assets/[^)"\']+)["\']?\)',
        lambda match: f'url("{data_uri(SOURCE / match[1])}")',
        css,
    )
    return f"<style>\n{css}\n</style>"


def inline_js(path):
    code = re.sub(r"</script", r"<\\/script", path.read_text(), flags=re.I)
    return f"<script>\n{code}\n</script>"


def build():
    html = (SOURCE / "index.html").read_text()
    html = re.sub(
        r'(<link rel="icon"[^>]* href=")(assets/[^"]+)',
        lambda match: match[1] + data_uri(SOURCE / match[2]),
        html,
    )
    html = html.replace('<link rel="stylesheet" href="style.css">', inline_css(SOURCE / "style.css"))
    chart_style = SOURCE / "charts.css"
    html = html.replace("<!-- CHART_STYLES -->", inline_css(chart_style) if chart_style.exists() else "")
    html = re.sub(
        r'<script src="([^"]+)" defer></script>',
        lambda match: inline_js(SOURCE / match[1]),
        html,
    )
    for name in ("events", "summary"):
        csv = SOURCE / "data" / f"{name}.csv"
        html = html.replace(f'href="data/{name}.csv"', f'href="{data_uri(csv)}"')
    licenses = (
        SOURCE / "vendor" / "D3-LICENSE",
        SOURCE / "assets" / "DINish-OFL.txt",
    )
    notice = "\n\n".join(path.read_text() for path in licenses)
    html = html.replace("</body>", f"<!-- Bundled asset licenses\n{notice}\n-->\n</body>")
    soundtrack = Path("assets/space-walk.mp3")
    audio_output = OUTPUT.parent / soundtrack
    audio_output.parent.mkdir(parents=True, exist_ok=True)
    audio_temporary = audio_output.with_suffix(".tmp")
    copyfile(SOURCE / soundtrack, audio_temporary)
    audio_temporary.replace(audio_output)
    temporary = OUTPUT.with_suffix(".tmp")
    temporary.write_text(html)
    temporary.replace(OUTPUT)
    print(f"Built {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
