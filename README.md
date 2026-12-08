# Encuesta Órbita · piloto UA

Encuesta anónima para saber cómo usan UACloud y Moodle los estudiantes de cada facultad.

## Cómo protege los datos
- **Anónima:** no pide nombre, correo, DNI ni expediente. Tampoco guarda hora exacta ni datos del navegador (solo el mes).
- **Cifrada en el navegador:** cada respuesta se cifra con la clave pública (RSA-OAEP 3072 + AES-GCM 256) antes de salir del móvil u ordenador del alumno.
- **Solo nosotros podemos leerla:** la clave privada está únicamente en `~/.orbita-encuesta/clave_privada.pem` de este portátil. Vercel solo guarda texto cifrado, en un almacén privado en Frankfurt.
- **Sin rastreo:** sin cookies, analítica, fuentes ni scripts de terceros (CSP estricta en `vercel.json`).
- **Anti-bots:** campo trampa y tiempo mínimo de 20 s; los envíos sospechosos se descartan sin guardarse.

## Estructura
| Ruta | Qué es |
|---|---|
| `public/` | La web: `index.html`, `encuesta.js` (preguntas y cifrado), `estilo.css`, `clave-publica.js` |
| `api/enviar.js` | Función de Vercel que valida y guarda la respuesta cifrada en Vercel Blob |
| `herramientas/generar-clave.mjs` | Crea el par de claves (`npm run clave`). No sobrescribe una existente |
| `herramientas/leer-respuestas.mjs` | Baja, guarda y descifra las respuestas (`npm run leer`) |
| `herramientas/servidor-local.mjs` | Prueba en local sin Vercel (`npm run local`) |

## Publicar en Vercel (una vez)
1. Sube esta carpeta a un repositorio **privado** de GitHub.
2. En vercel.com → *Add New → Project*, importa el repositorio (preset *Other*, sin cambiar nada).
3. En el proyecto → *Storage → Create Database → Blob*: acceso **Private**, región **Frankfurt (fra1)** y marca «Add a read-write token env var». Vercel crea `BLOB_READ_WRITE_TOKEN` y `BLOB_STORE_ID`.
4. Vuelve a desplegar (*Deployments → Redeploy*) para que la función vea las variables.
5. Guarda el token en este portátil. El navegador del panel de Claude no deja copiar: hazlo en tu navegador normal.
   En Vercel → *Storage → encuesta-orbita-blob → Quickstart → .env.local → Show secret*, selecciona el valor que empieza por `vercel_blob_rw_`, pulsa Ctrl+C y ejecuta:
   `python3 herramientas/token-desde-portapapeles.py`
   (o `bash herramientas/guardar-token.sh` para pegarlo a mano con Ctrl+Shift+V). Queda en `~/.orbita-encuesta/token-blob` con permisos 600.

## Leer las respuestas
```bash
npm run leer                         # baja las nuevas y descifra todo
npm run leer -- --borrar-de-vercel   # además las borra de Vercel (quedan solo aquí)
```
Resultado en `~/.orbita-encuesta/respuestas.csv` (abre con LibreOffice) y `respuestas.json`.
Las copias cifradas quedan en `~/.orbita-encuesta/cifradas/`.

## Importante
- **Copia la clave privada a un USB.** Si se pierde, las respuestas no se pueden recuperar.
- No vuelvas a ejecutar `npm run clave` con la encuesta ya abierta: las respuestas nuevas se cifrarían con otra clave.
- Si cambias las preguntas, sube `VERSION` en `encuesta.js` para distinguir las respuestas antiguas.
