#!/usr/bin/env python3
"""Lee el portapapeles, busca el token de Vercel Blob y lo guarda en
~/.orbita-encuesta/token-blob (permisos 600). No muestra el token.
Uso: pulsa «Copy Snippet» en Vercel y ejecuta este programa."""
import os, re, sys
import gi
gi.require_version('Gtk', '3.0')
from gi.repository import Gtk, Gdk

texto = Gtk.Clipboard.get(Gdk.SELECTION_CLIPBOARD).wait_for_text() or ''
m = re.search(r'vercel_blob_rw_[A-Za-z0-9_]+', texto)
if not m:
    print('✘ En el portapapeles no hay ningún token de Vercel Blob. Pulsa «Copy Snippet» en Vercel y vuelve a ejecutarme.')
    sys.exit(1)
carpeta = os.environ.get('ORBITA_CARPETA') or os.path.expanduser('~/.orbita-encuesta')
os.makedirs(carpeta, mode=0o700, exist_ok=True)
os.chmod(carpeta, 0o700)
ruta = os.path.join(carpeta, 'token-blob')
fd = os.open(ruta, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, 'w') as f:
    f.write(m.group(0))
os.chmod(ruta, 0o600)
print(f'✔ Token guardado en {ruta}')
print('  Consejo: copia cualquier otra cosa para que el token no se quede en el portapapeles.')
