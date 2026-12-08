// Recibe una respuesta YA CIFRADA y la guarda en un almacén privado de Vercel Blob.
// Este servidor no puede leer las respuestas: no tiene la clave privada.
// No se guarda la IP, ni la hora exacta, ni datos del navegador.
import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;

export function validar(body) {
  if (!body || typeof body !== 'object') return 'cuerpo vacío';
  const { v, k, iv, ct } = body;
  if (!Number.isInteger(v) || v < 1 || v > 99) return 'versión';
  if (typeof k !== 'string' || k.length !== 512 || !B64.test(k)) return 'clave';
  if (typeof iv !== 'string' || iv.length !== 16 || !B64.test(iv)) return 'iv';
  if (typeof ct !== 'string' || ct.length < 24 || ct.length > 16000 || !B64.test(ct)) return 'contenido';
  return null;
}

// Bots: rellenan el campo trampa o envían en segundos. Se les responde "ok" sin guardar nada.
export function esBot(body) {
  return (typeof body.hp === 'string' && body.hp !== '') || !(Number(body.t) >= 20);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const origen = req.headers.origin;
  if (origen) {
    try { if (new URL(origen).host !== req.headers.host) return res.status(403).json({ ok: false }); }
    catch { return res.status(403).json({ ok: false }); }
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const error = validar(body);
  if (error) return res.status(400).json({ ok: false, error });
  if (esBot(body)) return res.status(200).json({ ok: true });

  try {
    await put(`respuestas/${randomUUID()}.json`, JSON.stringify({ v: body.v, k: body.k, iv: body.iv, ct: body.ct }), {
      access: 'private', // solo se lee con el token; además el contenido va cifrado
      contentType: 'application/json',
      addRandomSuffix: false,
    });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ ok: false, error: 'almacenamiento' });
  }
}
