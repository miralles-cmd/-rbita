// Rutas compartidas por las herramientas locales.
import { homedir } from 'node:os';
import { join } from 'node:path';

export const CARPETA = process.env.ORBITA_CARPETA || join(homedir(), '.orbita-encuesta');
export const CLAVE_PRIVADA = join(CARPETA, 'clave_privada.pem');
export const TOKEN_BLOB = join(CARPETA, 'token-blob');
