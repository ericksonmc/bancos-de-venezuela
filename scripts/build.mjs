#!/usr/bin/env node
// Genera, a partir de data/bancos.json, los formatos derivados (CSV, JSON minificado)
// y la API estática que se publica en dist/ vía GitHub Pages.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(__dirname, '..');
const dataPath = path.join(raiz, 'data', 'bancos.json');
const distDir = path.join(raiz, 'dist');

const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const { fuente, actualizado, bancos } = data;

function escribir(rutaRelativa, contenido) {
  const rutaAbsoluta = path.join(distDir, rutaRelativa);
  mkdirSync(path.dirname(rutaAbsoluta), { recursive: true });
  writeFileSync(rutaAbsoluta, contenido);
}

function json(objeto) {
  return JSON.stringify(objeto, null, 2) + '\n';
}

function csvEscapar(valor) {
  if (valor === null || valor === undefined) return '';
  const texto = String(valor);
  if (/[",\n]/.test(texto)) return `"${texto.replace(/"/g, '""')}"`;
  return texto;
}

function generarCsv(lista) {
  const columnas = ['codigo', 'nombre', 'nombre_corto', 'tipo', 'naturaleza', 'swift', 'sitio_web', 'activo'];
  const filas = [columnas.join(',')];
  for (const banco of lista) {
    filas.push(columnas.map((c) => csvEscapar(banco[c])).join(','));
  }
  return filas.join('\n') + '\n';
}

// --- Limpieza ---
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

// --- data/ (también se publican dentro de dist para servirlos vía Pages) ---
const csv = generarCsv(bancos);
const min = JSON.stringify(data);

writeFileSync(path.join(raiz, 'data', 'bancos.csv'), csv);
writeFileSync(path.join(raiz, 'data', 'bancos.min.json'), min + '\n');

escribir('data/bancos.json', json(data));
escribir('data/bancos.csv', csv);
escribir('data/bancos.min.json', min);

// --- API v1 ---
escribir('api/v1/bancos.json', json({ total: bancos.length, actualizado, fuente, bancos }));
escribir('api/v1/codigos.json', json(bancos.map((b) => b.codigo)));

for (const banco of bancos) {
  escribir(`api/v1/bancos/${banco.codigo}.json`, json(banco));
}

const tipos = [...new Set(bancos.map((b) => b.tipo))].sort();
escribir('api/v1/tipos.json', json(tipos));
for (const tipo of tipos) {
  escribir(`api/v1/tipos/${tipo}.json`, json(bancos.filter((b) => b.tipo === tipo)));
}

const naturalezas = [...new Set(bancos.map((b) => b.naturaleza))].sort();
for (const naturaleza of naturalezas) {
  escribir(`api/v1/naturaleza/${naturaleza}.json`, json(bancos.filter((b) => b.naturaleza === naturaleza)));
}

escribir('api/v1/meta.json', json({
  version: 'v1',
  total: bancos.length,
  actualizado,
  fuente,
  endpoints: [
    '/api/v1/bancos.json',
    '/api/v1/bancos/{codigo}.json',
    '/api/v1/codigos.json',
    '/api/v1/tipos.json',
    '/api/v1/tipos/{tipo}.json',
    '/api/v1/naturaleza/{publico|privado}.json',
    '/api/v1/meta.json',
  ],
}));

// --- Página de consulta ---
cpSync(path.join(raiz, 'site', 'index.html'), path.join(distDir, 'index.html'));
cpSync(path.join(raiz, 'site', '404.html'), path.join(distDir, '404.html'));
writeFileSync(path.join(distDir, '.nojekyll'), '');

console.log(`Build completo: ${bancos.length} instituciones -> dist/`);
