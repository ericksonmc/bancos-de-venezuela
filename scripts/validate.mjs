#!/usr/bin/env node
// Valida data/bancos.json: estructura, tipos y reglas de negocio del dataset.
// Sale con código distinto de 0 si encuentra algún error.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, '..', 'data', 'bancos.json');

const CODIGO_RE = /^[0-9]{4}$/;
const SWIFT_RE = /^[A-Z0-9]{8}([A-Z0-9]{3})?$/;
const TIPOS = ['central', 'universal', 'comercial', 'microfinanciero', 'instituto_municipal'];
const NATURALEZAS = ['publico', 'privado'];
const CAMPOS_REQUERIDOS = [
  'codigo', 'nombre', 'nombre_corto', 'tipo', 'naturaleza', 'swift', 'sitio_web', 'activo',
];

const errores = [];

function agregarError(mensaje) {
  errores.push(mensaje);
}

let data;
try {
  data = JSON.parse(readFileSync(dataPath, 'utf8'));
} catch (error) {
  console.error(`No se pudo leer o parsear ${dataPath}: ${error.message}`);
  process.exit(1);
}

if (!data.fuente || typeof data.fuente.url !== 'string') {
  agregarError('Falta el bloque "fuente" con la URL del documento oficial del BCV.');
}

if (!Array.isArray(data.bancos) || data.bancos.length === 0) {
  agregarError('"bancos" debe ser un arreglo no vacío.');
  console.error(errores.join('\n'));
  process.exit(1);
}

const codigosVistos = new Set();
let codigoAnterior = null;

for (const [indice, banco] of data.bancos.entries()) {
  const contexto = `bancos[${indice}] (codigo=${banco && banco.codigo})`;

  for (const campo of CAMPOS_REQUERIDOS) {
    if (!Object.prototype.hasOwnProperty.call(banco, campo)) {
      agregarError(`${contexto}: falta el campo requerido "${campo}".`);
    }
  }

  if (typeof banco.codigo !== 'string' || !CODIGO_RE.test(banco.codigo)) {
    agregarError(`${contexto}: "codigo" debe ser una cadena de 4 dígitos.`);
  } else {
    if (codigosVistos.has(banco.codigo)) {
      agregarError(`${contexto}: código duplicado "${banco.codigo}".`);
    }
    codigosVistos.add(banco.codigo);

    if (codigoAnterior !== null && banco.codigo <= codigoAnterior) {
      agregarError(`${contexto}: los bancos deben estar ordenados por "codigo" ascendente.`);
    }
    codigoAnterior = banco.codigo;
  }

  if (typeof banco.nombre !== 'string' || banco.nombre.trim().length < 3) {
    agregarError(`${contexto}: "nombre" inválido.`);
  }

  if (typeof banco.nombre_corto !== 'string' || banco.nombre_corto.trim().length < 2) {
    agregarError(`${contexto}: "nombre_corto" inválido.`);
  }

  if (!TIPOS.includes(banco.tipo)) {
    agregarError(`${contexto}: "tipo" debe ser uno de ${TIPOS.join(', ')}.`);
  }

  if (!NATURALEZAS.includes(banco.naturaleza)) {
    agregarError(`${contexto}: "naturaleza" debe ser uno de ${NATURALEZAS.join(', ')}.`);
  }

  if (banco.swift !== null && !SWIFT_RE.test(String(banco.swift))) {
    agregarError(`${contexto}: "swift" debe ser null o un código SWIFT/BIC válido (8 u 11 caracteres).`);
  }

  if (banco.sitio_web !== null) {
    if (typeof banco.sitio_web !== 'string' || !banco.sitio_web.startsWith('https://')) {
      agregarError(`${contexto}: "sitio_web" debe ser null o una URL https válida.`);
    }
  }

  if (typeof banco.activo !== 'boolean') {
    agregarError(`${contexto}: "activo" debe ser booleano.`);
  }
}

if (errores.length > 0) {
  console.error(`Se encontraron ${errores.length} error(es) en data/bancos.json:\n`);
  for (const error of errores) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`data/bancos.json es válido (${data.bancos.length} instituciones).`);
