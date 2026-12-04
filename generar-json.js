'use strict';

const fs = require('node:fs');

const BASE_URL = 'https://francovoid9.github.io/zstd-catalog/';
const OUTPUT = 'catalogo.json';
const CATALOG_NAME = 'Catálogo PS5 jailbreak';

/* ============ LEER ITEMS ============ */

const html = fs.readFileSync('index.html', 'utf8');

const match = html.match(
  /^[ \t]*const ITEMS\s*=\s*(\[[\s\S]*?^[ \t]*\])[ \t]*;/m
);

if (!match) {
  throw new Error('No se encontró la lista ITEMS.');
}

/* Convertir la lista ITEMS a JSON sin ejecutar código */
const jsonItems = match[1]
  .replace(
    /"(?:\\[\s\S]|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|([A-Za-z_$][\w$]*)(?=\s*:)/g,
    (token, key) => {
      if (token.startsWith('"')) return token;
      if (key) return JSON.stringify(key);
      return ' ';
    }
  )
  .replace(
    /"(?:\\[\s\S]|[^"\\])*"|,(?=\s*[}\]])/g,
    token => token === ',' ? '' : token
  );

const ITEMS = JSON.parse(jsonItems);

if (!Array.isArray(ITEMS) || !ITEMS.length) {
  throw new Error('La lista ITEMS está vacía o no es válida.');
}

/* ============ CONVERTIR TAMAÑOS ============ */

function sizeToBytes(size) {
  const match = String(size ?? '').trim().match(
    /^(\d+(?:[.,]\d+)?)\s*(B|KB|MB|GB|TB|KiB|MiB|GiB|TiB)?$/i
  );

  if (!match) return null;

  const number = Number(match[1].replace(',', '.'));
  const unit = (match[2] || 'GB').toUpperCase();

  const units = {
    B: 1,
    KB: 1024,
    KIB: 1024,
    MB: 1024 ** 2,
    MIB: 1024 ** 2,
    GB: 1024 ** 3,
    GIB: 1024 ** 3,
    TB: 1024 ** 4,
    TIB: 1024 ** 4
  };

  const bytes = Math.round(number * units[unit]);

  return Number.isSafeInteger(bytes) && bytes >= 0
    ? bytes
    : null;
}

/* ============ VALIDAR URL ============ */

function safeUrl(url) {
  if (!String(url ?? '').trim()) return null;

  try {
    const p = new URL(url, BASE_URL);

    return /^https?:$/.test(p.protocol)
      ? p.href
      : null;

  } catch {
    return null;
  }
}

/* ============ IDENTIFICAR SERVIDORES ============ */

function downloadLinkName(url) {
  try {
    const hostname = new URL(url, BASE_URL)
      .hostname
      .toLowerCase()
      .replace(/^www\./, '');

    const servers = {
      'vikingfile.com': 'VikingFile',
      'vik1ngfile.site': 'VikingFile',
      'vik1ngf1le.online': 'VikingFile',
      'gofile.io': 'GoFile',
      'mega.nz': 'MEGA',
      'mega.co.nz': 'MEGA',
      'mediafire.com': 'MediaFire',
      'drive.google.com': 'Google Drive',
      '1fichier.com': '1fichier',
      'pixeldrain.com': 'Pixeldrain',
      'terabox.com': 'TeraBox',
      'dropbox.com': 'Dropbox'
    };

    return servers[hostname] || hostname;

  } catch {
    return 'Enlace';
  }
}

/* ============ CONSTRUIR DESCRIPCIÓN ============ */

function exportDescription(item) {
  const format = String(item.format ?? '').trim();
  const firmware = String(item.firmware ?? '').trim();
  const notes = String(item.notes ?? '').trim();
  const credits = String(item.credits ?? '').trim();

  const parts = [];

  const first = [
    format ? `[${format.toUpperCase()}]` : '',
    firmware ? `FW: ${firmware}` : ''
  ].filter(Boolean).join(' ');

  if (first) parts.push(first);
  if (notes) parts.push(notes);
  if (credits) parts.push(`Créditos: ${credits}`);

  return parts.join(' | ');
}

/* ============ VALIDAR TAMAÑOS ============ */

const invalidSizes = ITEMS.filter(item =>
  sizeToBytes(item.size) === null
);

if (invalidSizes.length) {
  throw new Error(
    'Se encontraron tamaños inválidos:\n' +
    invalidSizes.map(item =>
      `${item.title} (${item.id}): ${item.size}`
    ).join('\n')
  );
}

/* ============ GENERAR CATÁLOGO ============ */

const catalog = {
  name: CATALOG_NAME,

  packages: ITEMS.map(item => ({
    titleId: String(item.id ?? ''),
    title: String(item.title ?? ''),
    version: String(item.version ?? ''),
    posterUrl: safeUrl(item.image) || '',
    description: exportDescription(item),
    sizeBytes: sizeToBytes(item.size),
    category: 'game',

    downloadLinks: (
      Array.isArray(item.links) ? item.links : []
    )
      .filter(url => safeUrl(url))
      .map(url => ({
        name: downloadLinkName(url),
        url: url
      }))
  }))
};

/* ============ GUARDAR ARCHIVO ============ */

fs.writeFileSync(
  OUTPUT,
  JSON.stringify(catalog, null, 2) + '\n',
  'utf8'
);

console.log(
  `${OUTPUT} generado correctamente.`
);

console.log(
  `Total de aportes: ${catalog.packages.length}`
);
