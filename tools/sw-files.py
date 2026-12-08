#!/usr/bin/env python3
"""Regenera la lista FILES de sw.js con todos los archivos de la app.
Uso: python3 tools/sw-files.py 0.9   (el número es la versión nueva)"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
files = ['./', 'index.html', 'manifest.json']
for d, exts in [('css', '.css'), ('fonts', ('.css', '.woff2')), ('icons', '.png'), ('js', '.js')]:
    files += sorted(str(p.relative_to(root)) for p in (root / d).rglob('*') if p.suffix in (exts if isinstance(exts, tuple) else (exts,)))
sw = root / 'sw.js'
s = sw.read_text()
s = re.sub(r"const FILES = \[.*?\];", 'const FILES = [' + ', '.join(f"'{f}'" for f in files) + '];', s, flags=re.S)
if len(sys.argv) > 1:
    s = re.sub(r"const VERSION = '[^']*';", f"const VERSION = '{sys.argv[1]}';", s)
    idx = root / 'index.html'
    idx.write_text(re.sub(r'Musica Lab · v[0-9.]+', f'Musica Lab · v{sys.argv[1]}', idx.read_text()))
sw.write_text(s)
print(len(files), 'archivos')
