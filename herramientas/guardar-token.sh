#!/usr/bin/env bash
# Guarda el token de Vercel Blob en ~/.orbita-encuesta/token-blob (permisos 600).
# El token no se muestra en pantalla ni queda en el historial.
set -euo pipefail
carpeta="${ORBITA_CARPETA:-$HOME/.orbita-encuesta}"
mkdir -p "$carpeta" && chmod 700 "$carpeta"
echo "Pega el token de Vercel Blob (vale el token solo o el bloque entero de «Copy Snippet») y pulsa Enter."
echo "Al pegar no se ve nada: es normal."
token=""
while IFS= read -rs linea; do
  if [[ "$linea" =~ (vercel_blob_rw_[A-Za-z0-9_]+) ]]; then token="${BASH_REMATCH[1]}"; break; fi
done
if [[ -z "$token" ]]; then
  echo "✘ No he encontrado ningún token (empieza por vercel_blob_rw_). No se ha guardado nada."; exit 1
fi
umask 077
printf '%s' "$token" > "$carpeta/token-blob"
chmod 600 "$carpeta/token-blob"
echo "✔ Token guardado en $carpeta/token-blob"
