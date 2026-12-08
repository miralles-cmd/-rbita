// Genera el par de claves de la encuesta.
// · La clave privada se guarda SOLO en este ordenador (~/.orbita-encuesta, permisos 600).
// · La clave pública se escribe en public/clave-publica.js y viaja con la web.
// Si se pierde la clave privada, las respuestas ya recibidas no se pueden leer: haz copia en un USB.
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { CARPETA, CLAVE_PRIVADA } from './comun.mjs';

const forzar = process.argv.includes('--forzar');
if (existsSync(CLAVE_PRIVADA) && !forzar) {
  console.error(`Ya existe ${CLAVE_PRIVADA}.\nNo la sustituyo: perderías el acceso a las respuestas cifradas con ella.\nSi de verdad quieres otra, usa --forzar (y guarda antes la antigua).`);
  process.exit(1);
}

mkdirSync(CARPETA, { recursive: true, mode: 0o700 });
chmodSync(CARPETA, 0o700);

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'der' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

writeFileSync(CLAVE_PRIVADA, privateKey, { mode: 0o600 });
chmodSync(CLAVE_PRIVADA, 0o600);

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
writeFileSync(join(raiz, 'public', 'clave-publica.js'),
  `// Clave pública de la encuesta (RSA-OAEP 3072). Solo sirve para cifrar.\nwindow.ORBITA_CLAVE_PUBLICA = '${publicKey.toString('base64')}';\n`);

console.log(`✔ Clave privada: ${CLAVE_PRIVADA} (solo tu usuario puede leerla)`);
console.log('✔ Clave pública: public/clave-publica.js');
console.log('⚠ Haz una copia de la clave privada en un USB: sin ella no se pueden leer las respuestas.');
