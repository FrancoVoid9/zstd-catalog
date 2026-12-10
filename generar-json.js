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

/* Construir etiquetas compatibles con la clasificación de Pegasus. */
function exportFormat(item) {
  return String(item.format ?? '').trim().toUpperCase();
}

function labelText(value) {
  // Un solo separador ASCII " - " por etiqueta; no alterar los datos originales.
  return String(value ?? '').replace(/\s+/g, ' ').trim().replace(/(^| )-(?= |$)/g, '$1–');
}

function labelVersion(value) {
  let v = labelText(value);
  if (/^\([^()]+\)$/.test(v)) v = v.slice(1, -1).trim();
  if (/^v\s*\d/i.test(v)) return 'v' + v.slice(1).trim();
  return /^\d/.test(v) ? 'v' + v : v;
}

/* Identificar componentes solo cuando las notas indican su enlace. */
function identifyLinkComponents(notes, count) {
  const labels = Array(count).fill('');
  if (count < 2) return labels;
  const text = String(notes ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
  const types = 'juego(?:\\s+base)?|dlcs?|updates?|actualizacion(?:es)?|back[ -]?ports?';
  const exactType = new RegExp(`^(?:${types})$`);
  function canonical(value) {
    if (/^juego/.test(value)) return 'Juego base';
    if (/^dlc/.test(value)) return 'DLC';
    if (/^(?:update|actualizacion)/.test(value)) return 'Update';
    if (/^back/.test(value)) return 'Backport';
    return '';
  }
  const claims = Array.from({length: count}, () => new Set());
  function add(n, label) {
    if (Number.isInteger(n) && n >= 1 && n <= count && label) claims[n - 1].add(label);
  }
  // Ej.: «Link 1 juego base Link 2 Backport 4.++». No interpretar menciones sueltas.
  const markers = [...text.matchAll(/\b(?:link|enlace)\s*(\d{1,2})\b/g)];
  const direct = new RegExp(`^\\s*[:=–—-]?\\s*(?:(?:es|contiene|incluye)\\s+)?(?:(?:el|la|los|las|del)\\s+)?(${types})\\b`);
  const combined = new RegExp(`^\\s*(?:\\d[\\d.x+]*\\s*)?\\+\\s*(${types})\\b`);
  for (let i = 0; i < markers.length; i++) {
    const marker = markers[i];
    const segment = text.slice(marker.index + marker[0].length, markers[i + 1]?.index ?? text.length);
    const m = segment.match(direct);
    if (!m) continue;
    const rest = segment.slice(m[0].length);
    if (/^\s*(?:o\b|\/|no\b|excepto\b)/.test(rest)) continue;
    let label = canonical(m[1]);
    const second = rest.match(combined);
    if (second) {
      const other = canonical(second[1]);
      if (other !== label) label += ' + ' + other;
    }
    add(Number(marker[1]), label);
  }
  // Listas explícitamente ordenadas, con el mismo número de elementos y enlaces.
  for (const m of text.matchAll(/\b(\d{1,2})\s+(?:links|enlaces)\s+en\s+orden\s*:\s*([^.!?;]+)(?=[.!?;]|$)/g)) {
    if (Number(m[1]) !== count) continue;
    const values = m[2].split(/\s*,\s*|\s+y\s+/).map(v => v.trim()).filter(Boolean);
    if (values.length === count && values.every(v => exactType.test(v))) {
      values.forEach((v, i) => add(i + 1, canonical(v)));
    }
  }
  // Ej.: «DLC incluido en el segundo link». Solo una afirmación explícita.
  const ordinals = { primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4, quinto: 5 };
  const reverse = new RegExp(`(?:^|[.!?;]\\s*)(${types})\\s+(?:incluid[oa]s?|disponible)\\s+en\\s+el\\s+(primer|primero|segundo|tercer|tercero|cuarto|quinto)\\s+(?:link|enlace)\\b(?=\\s*(?:[.!?;,]|$))`, 'g');
  for (const m of text.matchAll(reverse)) add(ordinals[m[2]], canonical(m[1]));
  // Dos identificaciones incompatibles: conservar únicamente «Enlace N».
  return claims.map(c => c.size === 1 ? [...c][0] : '');
}

function exportDownloadLinks(item) {
  const format = exportFormat(item);
  const prefixes = { FPKG: 'Fpkg', DUMP: 'Dump', PORTS: 'Ports', UPDATE: 'Update', BACKPORT: 'Backport' };
  const prefix = labelText(Object.hasOwn(prefixes, format) ? prefixes[format] : format);
  const links = Array.isArray(item.links) ? item.links : [];
  const components = identifyLinkComponents(item.notes, links.length);
  return links.flatMap((url, index) => {
    if (!safeUrl(url)) return [];
    const version = labelVersion(item.version);
    const details = [
      links.length > 1 ? `Enlace ${index + 1}` : '',
      components[index],
      version,
      labelText(item.credits)
    ].filter(Boolean);
    const host = downloadLinkName(url);
    return [{
      name: `${prefix ? prefix + ' - ' : ''}${host}${details.length ? ' (' + details.join(', ') + ')' : ''}`,
      url
    }];
  });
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
    format: exportFormat(item),
    posterUrl: safeUrl(item.image) || '',
    description: exportDescription(item),
    sizeBytes: sizeToBytes(item.size),
    category: 'game',

    downloadLinks: exportDownloadLinks(item)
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
