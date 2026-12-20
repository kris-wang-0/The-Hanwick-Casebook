"""Bundle V6 into a single, local file with no network dependencies."""
import base64
import json
from paintings import paintings
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv)>1 else 'dist/Hanwick-V6.html').resolve()
if out == root/'index.html' or out.suffix!='.html':
    raise ValueError("Choose a different HTML file")
def image(m):
    raw = (root/m[1]).read_bytes()
    return 'url(data:image/webp;base64,'+base64.b64encode(raw).decode('ascii')+')'
def style(m):
    text = (root/m[1]).read_text(encoding='utf8')
    return '<style>'+re.sub(r'url\(\.\./(assets/etchings/[a-z]+\.webp)\)',image,text)+'</style>'
def script(m):
    return '<script>\n'+(root/m[1]).read_text(encoding='utf8')+'\n</script>'
source=(root/'index.html').read_text(encoding='utf8')
source=source.replace("script-src 'self'", "script-src 'unsafe-inline'")
source=re.sub(r'<link rel="stylesheet" href="([^"]+)"[ ]*/?>',style,source)
source=re.sub(r'<script src="([^"]+)"></script>',script,source)
assert source.count('data:image/webp;base64,')==4
assert '../assets/' not in source
frames = {
    key: 'data:image/webp;base64,' + base64.b64encode((root/'assets'/(key+'.webp')).read_bytes()).decode('ascii')
    for key in paintings(root)
}
assert len(frames) >= 13
source = source.replace('</head>', '<script>window.hanwickPaintings='+json.dumps(frames)+'</script></head>')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_bytes(source.encode('utf8'))
print(out,out.stat().st_size)
