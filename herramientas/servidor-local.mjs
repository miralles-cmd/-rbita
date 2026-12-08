// Servidor de pruebas: sirve public/ y guarda los envíos en una carpeta local
// en lugar de Vercel Blob. Uso: npm run local  (http://localhost:3000)
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, extname } from 'node:path';
import { validar, esBot } from '../api/enviar.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const publica = join(raiz, 'public');
const destino = process.env.ORBITA_PRUEBAS || join(raiz, '.datos-prueba', 'respuestas');
const puerto = Number(process.env.PORT || 3000);
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const cabeceras = Object.fromEntries(JSON.parse(await readFile(join(raiz, 'vercel.json'), 'utf8')).headers[0].headers.map((h) => [h.key, h.value]));

createServer(async (req, res) => {
  for (const [k, v] of Object.entries(cabeceras)) res.setHeader(k, v);
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/enviar' && req.method === 'POST') {
    let txt = '';
    for await (const c of req) { txt += c; if (txt.length > 40000) break; }
    let body = null; try { body = JSON.parse(txt); } catch { /* inválido */ }
    const error = validar(body);
    res.setHeader('Content-Type', 'application/json');
    if (error) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error })); }
    if (!esBot(body)) {
      await mkdir(destino, { recursive: true });
      await writeFile(join(destino, randomUUID() + '.json'), JSON.stringify({ v: body.v, k: body.k, iv: body.iv, ct: body.ct }));
      console.log('respuesta cifrada guardada');
    } else console.log('descartada (bot)');
    return res.end('{"ok":true}');
  }
  const ruta = normalize(join(publica, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!ruta.startsWith(publica)) { res.writeHead(403); return res.end(); }
  try {
    const datos = await readFile(ruta);
    res.writeHead(200, { 'Content-Type': tipos[extname(ruta)] || 'application/octet-stream' });
    res.end(datos);
  } catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(puerto, () => console.log(`Encuesta en http://localhost:${puerto} · envíos en ${destino}`));
