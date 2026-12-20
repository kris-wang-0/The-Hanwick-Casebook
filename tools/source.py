"""Only ship the current game, the editable art sources, and its tests."""
import sys
from paintings import paintings
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv)>1 else 'dist/Hanwick-V6-source.zip').resolve()
if out.suffix != '.zip':
    raise ValueError('Choose a zip file')
out.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for key in paintings(root):
        path = root/'assets'/(key+'.webp')
        z.write(path,path.relative_to(root).as_posix())
    for pattern in ['index.html','README.md','TESTS.md','assets/etchings/*.webp','data/*.js','css/*.css','js/*.js','tools/*.py','tools/*.js','tests/*.py','tests/*.js','docs/*.md']:
        for path in sorted(root.glob(pattern)):
            z.write(path,path.relative_to(root).as_posix())
print(out,out.stat().st_size)
