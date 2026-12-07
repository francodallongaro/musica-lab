import { TEORIA } from './teoria.js';
import { ACUSTICA, ELECTRICA } from './guitarra.js';
import { PIANO } from './piano.js';
import { ESTILOS } from './estilos.js';
import { COMPOSICION } from './composicion.js';
export const CONTENT = { ...TEORIA, ...ACUSTICA, ...ELECTRICA, ...PIANO, ...ESTILOS, ...COMPOSICION };
