// Descarga las respuestas cifradas, las guarda en este ordenador y las descifra.
//
//   npm run leer                       → baja las nuevas de Vercel Blob y descifra todo
//   npm run leer -- --borrar-de-vercel → además las borra de Vercel tras guardarlas aquí
//   npm run leer -- --local CARPETA    → toma los envíos de una carpeta (pruebas en local)
//
// Todo queda en ~/.orbita-encuesta (permisos 700):
//   cifradas/        copia de cada respuesta tal y como llegó (cifrada)
//   respuestas.csv   respuestas descifradas, una fila por alumno
//   respuestas.json  lo mismo en JSON
import { privateDecrypt, createDecipheriv, constants } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, chmodSync, copyFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { CARPETA, CLAVE_PRIVADA, TOKEN_BLOB } from './comun.mjs';

const args = process.argv.slice(2);
const local = args.includes('--local') ? args[args.indexOf('--local') + 1] : null;
const borrar = args.includes('--borrar-de-vercel');

if (!existsSync(CLAVE_PRIVADA)) { console.error(`No encuentro la clave privada en ${CLAVE_PRIVADA}.`); process.exit(1); }
const clave = readFileSync(CLAVE_PRIVADA, 'utf8');
const cifradas = join(CARPETA, 'cifradas');
mkdirSync(cifradas, { recursive: true, mode: 0o700 });
chmodSync(CARPETA, 0o700);

/* 1 · Traer las respuestas nuevas */
let nuevas = 0;
if (local) {
  for (const f of readdirSync(local).filter((f) => f.endsWith('.json'))) {
    if (!existsSync(join(cifradas, f))) { copyFileSync(join(local, f), join(cifradas, f)); chmodSync(join(cifradas, f), 0o600); nuevas++; }
  }
} else {
  const token = process.env.BLOB_READ_WRITE_TOKEN || (existsSync(TOKEN_BLOB) ? readFileSync(TOKEN_BLOB, 'utf8').trim() : '');
  if (!token) { console.error(`Falta el token de Vercel Blob: guárdalo en ${TOKEN_BLOB} o en la variable BLOB_READ_WRITE_TOKEN.`); process.exit(1); }
  const { list, get, del } = await import('@vercel/blob');
  const bajadas = [];
  let cursor;
  do {
    const pag = await list({ prefix: 'respuestas/', cursor, token, limit: 1000 });
    for (const b of pag.blobs) {
      const nombre = basename(b.pathname);
      const ruta = join(cifradas, nombre);
      if (!existsSync(ruta)) {
        const r = await get(b.pathname, { access: 'private', token, useCache: false });
        if (!r || r.statusCode !== 200) { console.error(`No se pudo bajar ${nombre}`); continue; }
        writeFileSync(ruta, await new Response(r.stream).text(), { mode: 0o600 });
        nuevas++;
      }
      bajadas.push(b.url);
    }
    cursor = pag.hasMore ? pag.cursor : undefined;
  } while (cursor);
  if (borrar && bajadas.length) {
    for (let i = 0; i < bajadas.length; i += 100) await del(bajadas.slice(i, i + 100), { token });
    console.log(`Borradas de Vercel: ${bajadas.length} (ya están guardadas aquí).`);
  }
}

/* 2 · Descifrar todo lo guardado */
function descifrar(sobre) {
  const aes = privateDecrypt({ key: clave, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(sobre.k, 'base64'));
  const datos = Buffer.from(sobre.ct, 'base64');
  const d = createDecipheriv('aes-256-gcm', aes, Buffer.from(sobre.iv, 'base64'));
  d.setAuthTag(datos.subarray(-16));
  return JSON.parse(Buffer.concat([d.update(datos.subarray(0, -16)), d.final()]).toString('utf8'));
}

const filas = [];
let fallidas = 0;
for (const f of readdirSync(cifradas).filter((f) => f.endsWith('.json')).sort()) {
  try { filas.push({ id: f.replace('.json', '').slice(0, 8), ...descifrar(JSON.parse(readFileSync(join(cifradas, f), 'utf8'))) }); }
  catch { fallidas++; }
}

/* 3 · Guardar CSV y JSON */
const UTIL = ['radar', 'horario', 'nuevos', 'detectar', 'juntos', 'buscador', 'descarga'];
const COLS = ['id', 'mes', 'centro', 'titulacion', 'curso', 'frecuencia', 'horas', 'dispositivo', 'navegador', 'movil', 'moodle',
  'apps', 'apps_otro', 'tareas', 'tareas_otro', 'dificultad', 'fechas', 'molesta', ...UTIL.map((u) => 'util_' + u),
  'orden', 'instalaria', 'idioma', 'propuesta', 'permiso_lucro'];

const plano = filas.map(({ id, mes, respuestas: r = {} }) => {
  const o = { id, mes };
  for (const c of COLS.slice(2)) {
    if (c.startsWith('util_')) o[c] = r.utilidad ? r.utilidad[c.slice(5)] ?? '' : '';
    else o[c] = Array.isArray(r[c]) ? r[c].join(' | ') : r[c] ?? '';
  }
  return o;
});
// Celdas que empiezan por = + - @ se escapan para que una hoja de cálculo no las ejecute.
const celda = (v) => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = [COLS.join(','), ...plano.map((o) => COLS.map((c) => celda(o[c])).join(','))].join('\n') + '\n';
writeFileSync(join(CARPETA, 'respuestas.csv'), '﻿' + csv, { mode: 0o600 });
writeFileSync(join(CARPETA, 'respuestas.json'), JSON.stringify(filas, null, 2), { mode: 0o600 });

/* 4 · Resumen */
const contar = (campo) => {
  const m = {};
  for (const o of plano) for (const v of String(o[campo]).split(' | ').filter(Boolean)) m[v] = (m[v] || 0) + 1;
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
console.log(`\nNuevas: ${nuevas} · Total: ${filas.length}${fallidas ? ` · No descifradas: ${fallidas}` : ''}`);
console.log(`Guardado en ${join(CARPETA, 'respuestas.csv')}\n`);
for (const [campo, titulo] of [['centro', 'Por centro'], ['horas', 'Horas a la semana'], ['apps', 'Aplicaciones más usadas'], ['instalaria', '¿La instalaría?']]) {
  const t = contar(campo);
  if (!t.length) continue;
  console.log(titulo);
  for (const [v, n] of t.slice(0, 8)) console.log(`  ${String(n).padStart(4)}  ${v}`);
  console.log('');
}
