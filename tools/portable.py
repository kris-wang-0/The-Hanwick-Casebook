"""Package the local WebP, CSS and classic scripts into one offline document."""
import base64
import json
import re
import sys
from pathlib import Path


root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv) > 1 else "Hanwick-V5.html").resolve()
if output in [root / "index.html", root / "backup/index-v1.html"]:
    raise ValueError("Choose a separate destination for the portable copy")
sources = {}
for path in sorted((root / "assets").rglob("*.webp")):
    key = path.relative_to(root / "assets").with_suffix("").as_posix()
    sources[key] = "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def stylesheet(match):
    css = (root / match[1]).read_text(encoding="utf-8")
    css = re.sub(r'url\(["\']?\.\./assets/([\w/-]+)\.webp["\']?\)',
                 lambda m: "var(--art-" + m[1].replace("/", "-") + ")", css)
    return "<style>" + css + "</style>"


def script(match):
    return "<script>\n" + (root / match[1]).read_text(encoding="utf-8") + "\n</script>"


page = (root / "index.html").read_text(encoding="utf-8")
page = page.replace("script-src 'self'", "script-src 'unsafe-inline'")
page = re.sub(r'<link rel="stylesheet" href="([^"]+)"\s*/?>', stylesheet, page)
page = re.sub(r'<script src="([^"]+)"></script>', script, page)
page = page.replace("</head>", """<script>
window.hanwickArt = """ + json.dumps(sources, separators=(',', ':')) + """;
for(const [name,src] of Object.entries(window.hanwickArt))
 document.documentElement.style.setProperty('--art-'+name.replaceAll('/','-'),'url("'+src+'")')
</script></head>""")
output.parent.mkdir(parents=True, exist_ok=True)
output.write_bytes(page.encode("utf-8"))
print(output, len(sources), 'images', output.stat().st_size, 'bytes')
