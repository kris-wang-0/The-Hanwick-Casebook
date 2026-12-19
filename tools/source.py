"""Build the offline source archive without embedding older distributions or local saves."""
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv) > 1 else 'Hanwick-V4-source.zip').resolve()
sources = [root / name for name in ('index.html', 'README.md', 'TESTS.md')]
for directory in ('assets', 'css', 'data', 'js', 'tools', 'tests', 'agent', '测评报告'):
    sources.extend(p for p in (root / directory).rglob('*')
                   if p.is_file() and '__pycache__' not in p.parts
                   and p.suffix in ('.webp', '.js', '.css', '.py', '.md', '.json', '.yaml', '.pdf'))
if output.suffix != '.zip' or output in sources:
    raise ValueError('Choose a separate .zip destination')
output.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for path in sorted(sources):
        archive.write(path, path.relative_to(root).as_posix())
print(output, len(sources), 'files', output.stat().st_size, 'bytes')
