"use strict";
async function initCatalog(){
const ITEMS = await loadCatalogItems();
const GROUPS = buildGroups(ITEMS);


const grid = document.getElementById('grid');
const search = document.getElementById('search');
const viewBtn = document.getElementById('view');
const formatButtons = document.querySelectorAll('.format-filter button');

let selectedFormat = 'all';

function categoriaFormato(formato) {
  const f = String(formato ?? '').trim().toUpperCase();
  return ['PKG', 'ZSTD', 'PORTS', 'FPKG'].includes(f) ? f : 'other';
}

/* ============ CAMBIO DE TEMA ============ */

const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

// Recuperar tema guardado
let savedTheme; try { savedTheme = localStorage.getItem('theme'); } catch {}

// El tema predeterminado será oscuro
const initialTheme = ['light','dark'].includes(savedTheme) ? savedTheme : 'dark';

// Aplicar tema
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);

  themeToggle.checked = theme === 'light';

  themeLabel.textContent = theme === 'light'
    ? 'Claro'
    : 'Oscuro';

  try { localStorage.setItem('theme', theme); } catch {}
}

// Aplicar tema inicial
setTheme(initialTheme);

// Escuchar cambios del switch
themeToggle.addEventListener('change', () => {
  setTheme(themeToggle.checked ? 'light' : 'dark');
});

/* ============================================= */

let activeMenu = null;

function hue(str) {
  let h = 0;

  for (const c of str) {
    h = (h * 31 + c.charCodeAt(0)) % 360;
  }

  return h;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

function safeUrl(u) {
  try {
    if (!String(u ?? '').trim()) return null;
    const p = new URL(u, ROOT_CATALOG_URL);
    return /^https?:$/.test(p.protocol) ? p.href : null;
  } catch {
    return null;
  }
}

/* Cierra el selector si ya hay uno abierto */
function closeLinkMenu() {
  if (activeMenu) {
    activeMenu.remove();
    activeMenu = null;
  }
}

/* Muestra el selector de enlaces */
function showLinkMenu(event, links) {
  closeLinkMenu();

  const validLinks = links
    .map(safeUrl)
    .filter(Boolean);

  if (!validLinks.length) return;

  const menu = document.createElement('div');
  menu.className = 'link-selector';
  menu.setAttribute('role', 'menu');

  const heading = document.createElement('div');
  heading.className = 'menu-title';
  heading.textContent = '🔗 Selecciona un enlace';
  menu.appendChild(heading);

  validLinks.forEach((url, index) => {
    const option = document.createElement('a');

    option.href = url;
    option.target = '_blank';
    option.rel = 'noopener noreferrer';
    option.textContent = `Enlace ${index + 1}`;
    option.setAttribute('role', 'menuitem');

    option.addEventListener('click', () => {
      closeLinkMenu();
    });

    menu.appendChild(option);
  });

  document.body.appendChild(menu);
  activeMenu = menu;

  /* Coloca el menú superpuesto sobre la tarjeta */
  const rect = event.currentTarget.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();

  /* Centra el menú sobre la tarjeta */
  let left = rect.left + (rect.width - menuRect.width) / 2;
  let top = rect.top + (rect.height - menuRect.height) / 2;

  /* Evita que se salga por los bordes de la pantalla */
  left = Math.max(10, Math.min(left, window.innerWidth - menuRect.width - 10));
  top = Math.max(10, Math.min(top, window.innerHeight - menuRect.height - 10));

  /* Aplica la posición */
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;

  const firstOption = menu.querySelector('a');

  if (firstOption) firstOption.focus();
}

/* Gestiona el clic en cada tarjeta */
function handleCardClick(event, links) {
  event.preventDefault();

  if (!Array.isArray(links)) return;

  const validLinks = links
    .map(safeUrl)
    .filter(Boolean);

  if (validLinks.length === 1) {
    closeLinkMenu();

    window.open(
      validLinks[0],
      '_blank',
      'noopener,noreferrer'
    );

    return;
  }

  if (validLinks.length > 1) {
    showLinkMenu(event, links);
  }
}

/* Cierra el menú al hacer clic fuera */
document.addEventListener('click', event => {
  if (
    activeMenu &&
    !activeMenu.contains(event.target) &&
    !event.target.closest('.card')
  ) {
    closeLinkMenu();
  }
});

/* Cierra el menú con Escape */
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeLinkMenu();
  }
});

/* Cierra el menú al desplazarse */
window.addEventListener('scroll', closeLinkMenu, true);
window.addEventListener('resize', closeLinkMenu);

/* ============ RENDERIZADO ============ */

const isDetail = document.body.dataset.page === 'detail';
const params = new URLSearchParams(location.search);
const currentGroup = isDetail ? GROUPS.find(g => g.id === params.get('id')) : null;
let mode = params.get('mode') === 'entries' ? 'entries' : 'games';
const idFilter = document.getElementById('idFilter');
const versionFilter = document.getElementById('versionFilter');
const resultsCount = document.getElementById('resultsCount');
const groupItems = g => g.indices.map(n=>ITEMS[n]);
const baseID = i => String(i.id).replace(/-\d+$/,'').toUpperCase();
const formatLabel = f => f === 'PKG' ? 'PKG (PS5)' : f === 'FPKG' ? 'FPKG (PS4)' : f;
function matches(i,q) {
  return (selectedFormat==='all'||categoriaFormato(i.format)===selectedFormat) &&
   (!q || [i.title,i.id,i.credits].some(v=>String(v??'').toLowerCase().includes(q))) &&
   (!isDetail || idFilter.value==='all'||String(i.id)===idFilter.value) &&
   (!isDetail || versionFilter.value==='all'||i.version===versionFilter.value);
}
function backQuery(){
 const q=new URLSearchParams();if(search.value)q.set('q',search.value);if(selectedFormat!=='all')q.set('format',selectedFormat);if(alfabetico)q.set('sort','az');if(grid.classList.contains('list'))q.set('view','list');if(mode==='entries')q.set('mode','entries');return q.toString();
}
function coverHtml(i,title){
 const h=hue(title),img=i.image&&!i.image.endsWith('/')?safeUrl(i.image):null;
 const bg=img?`background-image:url(${JSON.stringify(img)})`:`background-image:linear-gradient(160deg,hsl(${h} 55% 38%),hsl(${(h+50)%360} 60% 18%))`;
 return `<div class="cover" style="${esc(bg)}">${img?'':`<span class="initials">${esc(title.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`}</div>`;
}
function syncMode(){
 for(const [id,m] of [['gamesMode','games'],['entriesMode','entries']]){const b=document.getElementById(id);b.classList.toggle('active',mode===m);b.setAttribute('aria-pressed',mode===m);}
}
function render(){
 closeLinkMenu();
 const q=search.value.trim().toLowerCase();
 if(isDetail&&!currentGroup){resultsCount.textContent='';grid.innerHTML='<p class="empty">No se encontró este juego. Vuelve al catálogo.</p>';return;}
 if(!isDetail&&mode==='games'){
  let list=GROUPS.map(g=>({g,matched:groupItems(g).filter(i=>matches(i,q)|| (g.title.toLowerCase().includes(q)&&matches(i,'')))})).filter(x=>x.matched.length);
  if(alfabetico)list.sort((a,b)=>a.g.title.localeCompare(b.g.title,'es',{sensitivity:'base',numeric:true}));
  resultsCount.textContent=`${list.length} de ${GROUPS.length} juegos · ${list.reduce((n,x)=>n+x.matched.length,0)} aportes coincidentes`;
  grid.innerHTML=list.map(({g,matched})=>{
   const all=groupItems(g),ids=[...new Set(all.map(baseID))],formats=[...new Set(all.map(i=>String(i.format).toUpperCase()))];
   const href='juego/index.html?'+new URLSearchParams({id:g.id,from:backQuery()});
   return `<a class="card group-card" href="${esc(href)}">${coverHtml(all.find(i=>i.image)||all[0],g.title)}<div class="info"><p class="title" title="${esc(g.title)}">${esc(g.title)}</p><p class="id">${all.length} ${all.length===1?'aporte':'aportes'} · ${ids.length} ${ids.length===1?'ID':'IDs'}</p><div class="tags">${formats.map(f=>`<span class="tag format">${esc(formatLabel(f))}</span>`).join('')}</div>${matched.length!==all.length?`<p class="id">${matched.length} coinciden con tu búsqueda</p>`:''}<p class="group-cta">Ver aportes →</p></div></a>`;
  }).join('')||'<p class="empty">No hay resultados para tu búsqueda.</p>';
  return;
 }
 let list=(isDetail?groupItems(currentGroup):ITEMS).filter(i=>matches(i,q));
 if(alfabetico)list.sort((a,b)=>a.title.localeCompare(b.title,'es',{sensitivity:'base',numeric:true}));
 resultsCount.textContent=`${list.length} de ${isDetail?currentGroup.indices.length:ITEMS.length} aportes`;
 if(!list.length){grid.innerHTML='<p class="empty">No hay resultados para tu búsqueda.</p>';return;}
  grid.innerHTML = list.map((i, index) => {

    const h = hue(i.title);

    const img = i.image && !i.image.endsWith('/') ? safeUrl(i.image) || '' : '';

    const bg = img
      ? `background-image:url(${JSON.stringify(img)})`
      : `background-image:linear-gradient(160deg,hsl(${h} 55% 38%),hsl(${(h + 50) % 360} 60% 18%))`;

    const initials = img
      ? ''
      : `<span class="initials">${esc(i.title.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase())}</span>`;

    const tags = [
      i.format ? { text: `Formato: ${i.format}`, className: 'format' } : null,
      i.ampr ? { text: categoriaFormato(i.format) === 'ZSTD' ? `ampr-emu-ng ${i.ampr.replace(/^ampr-emu-ng\s*/i, '')}` : i.ampr.replace(/^ampr-emu-ng\s*/i, ''), className: 'ampr' } : null,
      i.firmware ? { text: i.firmware, className: 'firmware' } : null,
      i.credits ? { text: `Créditos: ${i.credits}`, className: 'credits' } : null,
      i.notes ? { text: `Notas: ${i.notes}`, className: 'notes' } : null
    ]
      .filter(Boolean)
      .map(t => `<span class="tag ${t.className}">${esc(t.text)}</span>`)
      .join('');

    return `
      <a class="card" href="#" data-index="${index}">
        <div class="cover" style="${esc(bg)}">
          ${initials}
          ${isDetail ? "" : `<span class="chip size">${esc(i.size)}</span><span class="chip ver">${esc(i.version)}</span>`}
        </div>

        <div class="info">
          <p class="title" title="${esc(i.title)}">${esc(i.title)}</p>
          <p class="id">${esc(i.id)}</p>
          ${isDetail ? `<div class="detail-meta"><span class="chip size">${esc(i.size)}</span><span class="chip ver">${esc(i.version)}</span></div>` : ""}
          <div class="tags">${tags}</div>
          ${isDetail ? `<p class="link-hint">${i.links.length} ${i.links.length===1?"enlace":"enlaces"} · Ver descarga</p>` : ""}
        </div>
      </a>
    `;

  }).join('');

  /* Eventos de las tarjetas */
  grid.querySelectorAll('.card').forEach(card => {

    card.addEventListener('click', event => {

      const index = Number(card.dataset.index);
      const item = list[index];

      if (item) {
        handleCardClick(event, item.links);
      }

    });

  });
}


/* ============ BUSCADOR ============ */

search.addEventListener('input', render);

/* ============ FILTROS DE FORMATO ============ */

formatButtons.forEach(button => {

  button.addEventListener('click', () => {

    selectedFormat = button.dataset.format;

    formatButtons.forEach(btn => {
      const active = btn === button;

      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });

    render();

  });

});

/* ============ VISTA CUADRÍCULA / LISTA ============ */

viewBtn.addEventListener('click', () => {
  grid.classList.toggle('list');
  if(!isDetail && mode==='games')render();
});

/* ============ CONTADOR ============ */

const n = ITEMS.length;

document.getElementById('count').textContent =
  `${GROUPS.length} juegos · ${n} aportes`;

/* ============ ORDEN ALFABÉTICO ============ */

let alfabetico = false;

const sortBtn = document.getElementById('sort');

sortBtn.addEventListener('click', () => {

  alfabetico = !alfabetico;

  sortBtn.querySelector('.ico').textContent =
    alfabetico ? '🕒' : '🔤';

  sortBtn.querySelector('.txt').textContent =
    alfabetico ? 'Más recientes' : 'A–Z';

  const ayuda = alfabetico
    ? 'Ver los más recientes primero'
    : 'Ordenar de la A a la Z';

  sortBtn.title = ayuda;
  sortBtn.setAttribute('aria-label', ayuda);
  sortBtn.setAttribute('aria-pressed', alfabetico);

  render();

});

/* ============ EXPORTAR JSON ============ */

const exportDropdown = document.getElementById('exportDropdown');

const EXPORT_FORMATS = {
  all:   { label: 'Todos', category: 'game' },
  PKG:   { label: 'PKG',   category: 'pkg' },
  ZSTD:  { label: 'ZSTD',  category: 'zstd' },
  PORTS: { label: 'Ports', category: 'ports' },
  FPKG:  { label: 'FPKG',  category: 'fpkg' },
  other: { label: 'Otros', category: 'game' }
};

/* Convertir el tamaño a bytes */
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

/* Identificar el servidor de descarga */
function downloadLinkName(url) {
  try {
    const hostname = new URL(url, ROOT_CATALOG_URL)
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

/* Construir la descripción */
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

/* Obtener una URL de portada utilizable */
function exportPosterUrl(image) {
  const url = String(image ?? '').trim();

  if (!url) return '';

  return safeUrl(url) || '';
}

/* Exportar la categoría seleccionada */
function exportCatalog(format) {
  const config = EXPORT_FORMATS[format];

  if (!config) return;

  const items = ITEMS.filter(item =>
    format === 'all' ||
    categoriaFormato(item.format) === format
  );

  const invalidSizes = items.filter(item =>
    sizeToBytes(item.size) === null
  );

  if (invalidSizes.length) {
    alert(
      'No se pudo exportar el catálogo. ' +
      'Los siguientes juegos tienen un tamaño inválido:\n\n' +
      invalidSizes.map(item =>
        `${item.title} (${item.id}): ${item.size}`
      ).join('\n')
    );

    return;
  }

  const catalog = {
    name: `Catálogo PS5 jailbreak - ${config.label}`,

    packages: items.map(item => ({
      titleId: String(item.id ?? ''),
      title: String(item.title ?? ''),
      version: String(item.version ?? ''),
      posterUrl: exportPosterUrl(item.image),
      description: exportDescription(item),
      sizeBytes: sizeToBytes(item.size),
      category: config.category,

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

  const json = JSON.stringify(catalog, null, 2);

  const blob = new Blob([json], {
    type: 'application/json;charset=utf-8'
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = `catalogo-${config.label}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 30000);
}

/* Eventos del menú de exportación */
exportDropdown.querySelectorAll('[data-export-format]')
  .forEach(button => {
    button.addEventListener('click', () => {
      exportDropdown.open = false;
      exportCatalog(button.dataset.exportFormat);
    });
  });

/* Cerrar el menú al hacer clic fuera */
document.addEventListener('click', event => {
  if (!exportDropdown.contains(event.target)) {
    exportDropdown.open = false;
  }
});

/* Cerrar el menú con Escape */
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && exportDropdown.open) {
    exportDropdown.open = false;
    exportDropdown.querySelector('summary').focus();
  }
});

/* ============ INICIAR CATÁLOGO ============ */
if(isDetail){
 document.getElementById('modeBar').hidden=true;
 document.getElementById('backBar').hidden=false;
 document.getElementById('backLink').href='../index.html'+(params.get('from')?'?'+params.get('from'):'');
 grid.classList.add('detail-grid','list');
 if(currentGroup){
  const all=groupItems(currentGroup);
  document.title=currentGroup.title+' · Catálogo PS5';
  document.getElementById('detailHead').hidden=false;
  document.getElementById('detailHead').innerHTML=coverHtml(all.find(i=>i.image)||all[0],currentGroup.title)+`<div><h2>${esc(currentGroup.title)}</h2><p>${all.length} aportes independientes</p><p>${esc([...new Set(all.map(baseID))].join(' · '))}</p><p>Consulta ID, versión, formato y notas de cada aporte. Agrupar no confirma compatibilidad.</p></div>`;
  document.getElementById('detailFilters').hidden=false;
  for(const [el,values] of [[idFilter,[...new Set(all.map(i=>String(i.id)))]],[versionFilter,[...new Set(all.map(i=>i.version))]]]){
   for(const v of values){const o=document.createElement('option');o.value=v;o.textContent=v;el.append(o);} el.addEventListener('change',render);
  }
 }
}else{
 search.value=params.get('q')||'';
 if([...formatButtons].some(b=>b.dataset.format===params.get('format')))selectedFormat=params.get('format');
 formatButtons.forEach(b=>{const active=b.dataset.format===selectedFormat;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});
 if(params.get('view')==='list')grid.classList.add('list');
 if(params.get('sort')==='az')sortBtn.click();
 for(const [id,m] of [['gamesMode','games'],['entriesMode','entries']])document.getElementById(id).addEventListener('click',()=>{mode=m;syncMode();render();});
 syncMode();
}
render();


/* ============ AJUSTE DEL LOGO ============ */

const logo = document.getElementById('logo');
const brandText = document.getElementById('brand-text');

function fitLogo() {
  logo.style.height = brandText.offsetHeight + 'px';
}

logo.addEventListener('load', fitLogo);

logo.addEventListener('error', () => logo.remove());

window.addEventListener('load', fitLogo);
window.addEventListener('resize', fitLogo);

fitLogo();
}
initCatalog().catch(error=>{
 console.error(error);
 const grid=document.getElementById('grid');
 grid.replaceChildren();
 const msg=document.createElement('p');msg.className='empty';
 msg.textContent='No se pudo cargar el catálogo. Recarga la página o vuelve al inicio. '+(location.protocol==='file:'?'Para abrir fichas locales usa un servidor HTTP. ':'')+error.message;
 grid.append(msg);
});
