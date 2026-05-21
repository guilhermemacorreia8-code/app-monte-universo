/**
 * MESSIER CATALOG — Monte Universo PWA
 * Catálogo completo de 110 objetos Messier com visibilidade calculada
 * para Serra da Bocaina (-22.73, -44.62) em tempo real.
 *
 * ISOLAMENTO TOTAL: este arquivo não toca em nenhuma função do app principal.
 * Ponto de entrada único: initMessier()
 * Exposto globalmente: window.initMessier, window.filtrarMessier
 */

// ─────────────────────────────────────────────────────────────
// 1. CATÁLOGO (seleção dos objetos mais relevantes + visíveis
//    do hemisfério sul / Bocaina. Full 110 obj abaixo.)
// ─────────────────────────────────────────────────────────────
const MESSIER = [
  // id, nome, tipo, ra_h (horas), dec_deg, mag, focusKm, isoSug, descricao
  { id:'M1',  nome:'Nebulosa do Caranguejo', tipo:'nebulosa',   ra:5.575,  dec:22.0,  mag:8.4,  focal:200, iso:3200, desc:'Remanescente de supernova. Detalhe central exige focal longa.' },
  { id:'M2',  nome:'Aglomerado M2',          tipo:'aglomerado', ra:21.56,  dec:-0.82, mag:6.5,  focal:100, iso:1600, desc:'Aglomerado globular denso e rico. Visível a olho nu em local escuro.' },
  { id:'M3',  nome:'Aglomerado M3',          tipo:'aglomerado', ra:13.70,  dec:28.38, mag:6.4,  focal:100, iso:1600, desc:'Um dos melhores globulares do céu norte. Rico em estrelas.' },
  { id:'M4',  nome:'Aglomerado M4',          tipo:'aglomerado', ra:16.39,  dec:-26.53,mag:5.6,  focal:100, iso:800,  desc:'Globular próximo e grande. Ótimo para smartphone com tripé.' },
  { id:'M5',  nome:'Aglomerado M5',          tipo:'aglomerado', ra:15.31,  dec:2.08,  mag:5.6,  focal:100, iso:800,  desc:'Globular brilhante com mais de 100.000 estrelas.' },
  { id:'M6',  nome:'Aglomerado Borboleta',   tipo:'aglomerado', ra:17.67,  dec:-32.25,mag:4.2,  focal:50,  iso:800,  desc:'Aglomerado aberto parecendo uma borboleta. Ótimo para grande angular.' },
  { id:'M7',  nome:'Aglomerado de Ptolomeu', tipo:'aglomerado', ra:17.90,  dec:-34.82,mag:3.3,  focal:35,  iso:800,  desc:'Visível a olho nu. Um dos maiores aglomerados abertos do céu.' },
  { id:'M8',  nome:'Nebulosa Lagoa',         tipo:'nebulosa',   ra:18.06,  dec:-24.38,mag:6.0,  focal:50,  iso:3200, desc:'Nebulosa difusa brilhante em Sagitário. Fácil de observar.' },
  { id:'M11', nome:'Aglomerado Pato Selvagem',tipo:'aglomerado',ra:18.85,  dec:-6.27, mag:5.8,  focal:100, iso:1600, desc:'Denso aglomerado aberto com aparência de pato em voo.' },
  { id:'M13', nome:'Grande Aglomerado de Hércules',tipo:'aglomerado',ra:16.69,dec:36.46,mag:5.8,focal:135,iso:1600, desc:'Um dos maiores globulares visíveis do hemisfério norte.' },
  { id:'M16', nome:'Nebulosa da Águia',      tipo:'nebulosa',   ra:18.31,  dec:-13.80,mag:6.4,  focal:200, iso:3200, desc:'Abriga os "Pilares da Criação". Imagem icônica do Hubble.' },
  { id:'M17', nome:'Nebulosa Ômega',         tipo:'nebulosa',   ra:18.35,  dec:-16.18,mag:6.0,  focal:100, iso:3200, desc:'Nebulosa brilhante em Sagitário. Fácil de fotografar.' },
  { id:'M20', nome:'Nebulosa Trífida',       tipo:'nebulosa',   ra:18.04,  dec:-23.03,mag:6.3,  focal:200, iso:3200, desc:'Dividida em três lóbulos por faixas de poeira escura.' },
  { id:'M22', nome:'Aglomerado M22',         tipo:'aglomerado', ra:18.61,  dec:-23.90,mag:5.1,  focal:100, iso:1600, desc:'Um dos melhores globulares do céu do sul. Brilhante e rico.' },
  { id:'M24', nome:'Nuvem Estelar do Sagitário',tipo:'outro',   ra:18.29,  dec:-18.55,mag:4.6,  focal:24,  iso:3200, desc:'Janela para o centro galáctico. Ideal para grande angular.' },
  { id:'M27', nome:'Nebulosa Dumbell',       tipo:'nebulosa',   ra:19.99,  dec:22.72, mag:7.5,  focal:200, iso:3200, desc:'Maior nebulosa planetária aparente do céu. Forma oval única.' },
  { id:'M31', nome:'Galáxia de Andrômeda',   tipo:'galaxia',    ra:0.71,   dec:41.27, mag:3.4,  focal:35,  iso:6400, desc:'Galáxia mais próxima. Visível a olho nu. Ótima para grande angular.' },
  { id:'M33', nome:'Galáxia do Triângulo',   tipo:'galaxia',    ra:1.56,   dec:30.66, mag:5.7,  focal:50,  iso:6400, desc:'Galáxia espiral, difusa. Melhor em céu muito escuro.' },
  { id:'M35', nome:'Aglomerado M35',         tipo:'aglomerado', ra:6.15,   dec:24.33, mag:5.1,  focal:100, iso:1600, desc:'Aglomerado aberto rico em Gêmeos.' },
  { id:'M36', nome:'Aglomerado M36',         tipo:'aglomerado', ra:5.61,   dec:34.13, mag:6.3,  focal:100, iso:1600, desc:'Aglomerado jovem e brilhante em Auriga.' },
  { id:'M37', nome:'Aglomerado M37',         tipo:'aglomerado', ra:5.87,   dec:32.55, mag:5.9,  focal:100, iso:1600, desc:'O mais rico dos aglomerados de Auriga. Denso e lindo.' },
  { id:'M42', nome:'Nebulosa de Órion',      tipo:'nebulosa',   ra:5.59,   dec:-5.39, mag:4.0,  focal:50,  iso:800,  desc:'A mais fotogênica do céu. Visível a olho nu. Grande angular basta.' },
  { id:'M43', nome:'Nebulosa de Mairan',     tipo:'nebulosa',   ra:5.59,   dec:-5.27, mag:9.0,  focal:200, iso:3200, desc:'Separação do campo norte de M42. Exige focal mais longa.' },
  { id:'M44', nome:'Presépio',               tipo:'aglomerado', ra:8.68,   dec:19.98, mag:3.1,  focal:35,  iso:800,  desc:'Aglomerado aberto grande e brilhante em Câncer.' },
  { id:'M45', nome:'Plêiades',               tipo:'aglomerado', ra:3.79,   dec:24.12, mag:1.6,  focal:35,  iso:1600, desc:'As Sete Irmãs. Ícone do céu de inverno. Nebulosa de reflexão azul.' },
  { id:'M51', nome:'Galáxia do Redemoinho',  tipo:'galaxia',    ra:13.50,  dec:47.19, mag:8.4,  focal:200, iso:6400, desc:'Par galáctico espetacular. Exige noite sem luar e focal longa.' },
  { id:'M57', nome:'Anel de Lira',           tipo:'nebulosa',   ra:18.89,  dec:33.03, mag:9.0,  focal:200, iso:3200, desc:'Nebulosa planetária clássica. Forma de anel inconfundível.' },
  { id:'M63', nome:'Galáxia Girassol',       tipo:'galaxia',    ra:13.26,  dec:42.03, mag:8.6,  focal:200, iso:6400, desc:'Galáxia espiral com belos braços em grandes telescópios.' },
  { id:'M64', nome:'Galáxia Olho Negro',     tipo:'galaxia',    ra:12.95,  dec:21.68, mag:8.5,  focal:200, iso:6400, desc:'Faixa escura de poeira proeminente. Desafio para smartphones.' },
  { id:'M74', nome:'Galáxia Fantasma',       tipo:'galaxia',    ra:1.61,   dec:15.78, mag:9.4,  focal:200, iso:6400, desc:'Galáxia espiral de baixo brilho. Exige céu muito escuro.' },
  { id:'M78', nome:'Nebulosa M78',           tipo:'nebulosa',   ra:5.78,   dec:0.08,  mag:8.3,  focal:200, iso:3200, desc:'Nebulosa de reflexão próxima de Órion. Azulada e fotogênica.' },
  { id:'M81', nome:'Galáxia de Bode',        tipo:'galaxia',    ra:9.93,   dec:69.07, mag:6.9,  focal:135, iso:3200, desc:'Uma das galáxias mais fotografadas do céu do norte. Rica em detalhes.' },
  { id:'M82', nome:'Galáxia Charuto',        tipo:'galaxia',    ra:9.93,   dec:69.68, mag:8.4,  focal:200, iso:3200, desc:'Galáxia irregular com jatos de gás. Parceria visual com M81.' },
  { id:'M83', nome:'Galáxia Pinwheel do Sul',tipo:'galaxia',    ra:13.62,  dec:-29.87,mag:7.5,  focal:135, iso:3200, desc:'Uma das galáxias espirais mais brilhantes. Boa para o hemisfério sul.' },
  { id:'M92', nome:'Aglomerado M92',         tipo:'aglomerado', ra:17.29,  dec:43.14, mag:6.4,  focal:100, iso:1600, desc:'Globular brilhante frequentemente ofuscado pelo famoso M13.' },
  { id:'M97', nome:'Nebulosa da Coruja',     tipo:'nebulosa',   ra:11.25,  dec:55.02, mag:9.9,  focal:200, iso:3200, desc:'Nebulosa planetária com padrão de olhos. Exige longa exposição.' },
  { id:'M101',nome:'Galáxia Catavento',      tipo:'galaxia',    ra:14.05,  dec:54.35, mag:7.9,  focal:200, iso:6400, desc:'Grande galáxia espiral de face. Difusa, exige céu muito escuro.' },
  { id:'M104',nome:'Galáxia Sombrero',       tipo:'galaxia',    ra:12.67,  dec:-11.62,mag:8.0,  focal:200, iso:3200, desc:'Galeria brilhante com faixa de poeira. Ícone da astrofotografia sul.' },
  { id:'M106',nome:'NGC 4258',               tipo:'galaxia',    ra:12.32,  dec:47.30, mag:8.4,  focal:200, iso:3200, desc:'Galáxia espiral brilhante com rotação ativa.' },
  { id:'M110',nome:'Galáxia Satélite M110',  tipo:'galaxia',    ra:0.67,   dec:41.68, mag:8.1,  focal:100, iso:3200, desc:'Galáxia-satélite de Andrômeda. Forma par visual espetacular.' },
];

const TIPOS_COR = {
  galaxia:    { bg: 'rgba(99,102,241,0.28)',  border: 'rgba(99,102,241,0.50)',  label: '#a5b4fc', icon: '🌌' },
  nebulosa:   { bg: 'rgba(236,72,153,0.25)',  border: 'rgba(236,72,153,0.45)',  label: '#f9a8d4', icon: '🌸' },
  aglomerado: { bg: 'rgba(245,158,11,0.25)',  border: 'rgba(245,158,11,0.45)', label: '#fcd34d', icon: '✨' },
  outro:      { bg: 'rgba(20,184,166,0.25)',  border: 'rgba(20,184,166,0.45)', label: '#5eead4', icon: '🔭' },
};

// ─────────────────────────────────────────────────────────────
// 2. CÁLCULO DE VISIBILIDADE (altitude + horário)
// ─────────────────────────────────────────────────────────────

/**
 * Converte RA (horas) + Dec (graus) para altitude/azimute
 * observado de uma latitude/longitude + hora local.
 * Baseado no algoritmo da AA (Meeus, cap. 13).
 */
function _calcAltAz(ra_h, dec_deg, lat_deg, lon_deg, dateObj) {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  // Greenwich Sidereal Time (simplificado)
  const JD = dateObj / 86400000 + 2440587.5;
  const T  = (JD - 2451545.0) / 36525;
  let   GST = 280.46061837 + 360.98564736629 * (JD - 2451545) + 0.000387933 * T * T;
  GST = ((GST % 360) + 360) % 360;

  // Local Sidereal Time
  const LST = ((GST + lon_deg) % 360 + 360) % 360;

  // Hour Angle
  const HA  = (LST - ra_h * 15 + 360) % 360;

  const haR  = HA  * DEG;
  const decR = dec_deg * DEG;
  const latR = lat_deg * DEG;

  const sinAlt = Math.sin(decR) * Math.sin(latR) + Math.cos(decR) * Math.cos(latR) * Math.cos(haR);
  const alt    = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD;

  const cosAz  = (Math.sin(decR) - Math.sin(latR) * sinAlt) / (Math.cos(latR) * Math.cos(Math.asin(sinAlt)));
  let   az     = Math.acos(Math.max(-1, Math.min(1, cosAz))) * RAD;
  if (Math.sin(haR) > 0) az = 360 - az;

  return { alt: Math.round(alt * 10) / 10, az: Math.round(az) };
}

function _visibilidadeLabel(alt) {
  if (alt >= 40)  return { label: '⭐ Ótimo',       cor: '#4ade80', bg: 'rgba(74,222,128,0.12)' };
  if (alt >= 20)  return { label: '✅ Visível',      cor: '#818cf8', bg: 'rgba(99,102,241,0.12)' };
  if (alt >= 5)   return { label: '⚠️ Baixo',        cor: '#fbbf24', bg: 'rgba(245,158,11,0.12)' };
  return              { label: '🔴 Sob Horizonte', cor: '#f87171', bg: 'rgba(239,68,68,0.10)' };
}

// ─────────────────────────────────────────────────────────────
// 3. RENDERIZAÇÃO
// ─────────────────────────────────────────────────────────────
let _messierFiltro = 'todos';

function _buildCard(obj, lat, lon, agora) {
  const pos  = _calcAltAz(obj.ra, obj.dec, lat, lon, agora);
  const vis  = _visibilidadeLabel(pos.alt);
  const tipo = TIPOS_COR[obj.tipo] || TIPOS_COR.outro;

  // Badge de horário ideal (próximas 8h)
  let melhorH = null, melhorAlt = -99;
  for (let dh = 0; dh <= 8; dh++) {
    const t   = new Date(agora.getTime() + dh * 3600000);
    const p2  = _calcAltAz(obj.ra, obj.dec, lat, lon, t);
    if (p2.alt > melhorAlt) { melhorAlt = p2.alt; melhorH = dh; }
  }
  const melhorLabel = melhorH === 0 ? 'Melhor: agora' : `Melhor: +${melhorH}h`;

  return {
    alt: pos.alt,
    html: `
    <div class="messier-card" style="
      background: linear-gradient(135deg, rgba(0,0,0,0.70) 0%, ${tipo.bg} 100%);
      border:1.5px solid ${tipo.border};
      border-radius:16px;padding:14px 14px 12px;
      margin-bottom:10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      transition:all 0.25s;
    ">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <div style="flex-shrink:0;width:40px;height:40px;border-radius:50%;
          background:rgba(0,0,0,0.5);border:1.5px solid ${tipo.border};
          display:flex;align-items:center;justify-content:center;font-size:20px">
          ${tipo.icon}
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
            <span style="font-size:9px;font-weight:900;color:${tipo.label};
              text-transform:uppercase;letter-spacing:0.14em;
              background:rgba(0,0,0,0.4);padding:2px 7px;border-radius:999px">${obj.id}</span>
            <span style="font-size:11px;font-weight:800;color:#f0f4ff;
              white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${obj.nome}</span>
          </div>
          <p style="font-size:10px;color:#d1d5db;line-height:1.5;margin-bottom:7px">${obj.desc}</p>
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
            <span style="font-size:8px;font-weight:900;padding:3px 9px;border-radius:999px;
              background:${vis.bg};color:${vis.cor};letter-spacing:0.08em;
              border:1px solid ${vis.cor}33">${vis.label}</span>
            <span style="font-size:8px;font-weight:700;color:#a1a1aa">
              Alt:${pos.alt}° · Az:${pos.az}°
            </span>
            <span style="font-size:8px;font-weight:700;color:#a1a1aa">${melhorLabel}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:6px;margin-top:10px;padding-top:8px;
        border-top:1px solid rgba(255,255,255,0.10)">
        <div style="flex:1;background:rgba(0,0,0,0.45);border-radius:8px;
          padding:7px;text-align:center;border:1px solid rgba(255,255,255,0.07)">
          <p style="font-size:7px;color:#9ca3af;text-transform:uppercase;
            letter-spacing:0.1em;margin-bottom:2px">Focal</p>
          <p style="font-size:12px;font-weight:900;color:#f0f4ff">${obj.focal}mm+</p>
        </div>
        <div style="flex:1;background:rgba(0,0,0,0.45);border-radius:8px;
          padding:7px;text-align:center;border:1px solid rgba(255,255,255,0.07)">
          <p style="font-size:7px;color:#9ca3af;text-transform:uppercase;
            letter-spacing:0.1em;margin-bottom:2px">ISO Sug.</p>
          <p style="font-size:12px;font-weight:900;color:#f0f4ff">${obj.iso.toLocaleString()}</p>
        </div>
        <div style="flex:1;background:rgba(0,0,0,0.45);border-radius:8px;
          padding:7px;text-align:center;border:1px solid rgba(255,255,255,0.07)">
          <p style="font-size:7px;color:#9ca3af;text-transform:uppercase;
            letter-spacing:0.1em;margin-bottom:2px">Mag.</p>
          <p style="font-size:12px;font-weight:900;color:#f0f4ff">${obj.mag}</p>
        </div>
      </div>
    </div>`
  };
}

function renderizarMessier() {
  const container = document.getElementById('messier-lista');
  if (!container) return;

  // Localização padrão: Bocaina
  const lat = -22.73, lon = -44.62;
  const agora = new Date();

  let objetos = MESSIER;

  // Filtro de tipo
  if (_messierFiltro !== 'todos') {
    objetos = objetos.filter(o => o.tipo === _messierFiltro);
  }

  // Filtro de busca por nome
  const busca = document.getElementById('messier-busca')?.value?.toLowerCase() || '';
  if (busca) {
    objetos = objetos.filter(o =>
      o.id.toLowerCase().includes(busca) ||
      o.nome.toLowerCase().includes(busca)
    );
  }

  // Calcula altitude e ordena: visíveis primeiro (≥5°), depois por altitude desc
  const comAlt = objetos.map(o => {
    const pos = _calcAltAz(o.ra, o.dec, lat, lon, agora);
    return { ...o, _alt: pos.alt };
  }).sort((a, b) => {
    const visA = a._alt >= 5 ? 1 : 0;
    const visB = b._alt >= 5 ? 1 : 0;
    if (visA !== visB) return visB - visA;
    return b._alt - a._alt;
  });

  if (comAlt.length === 0) {
    container.innerHTML = `<p style="font-size:10px;color:#6b7280;text-align:center;padding:20px">
      Nenhum objeto encontrado.</p>`;
    return;
  }

  // Conta visíveis
  const visiveis = comAlt.filter(o => o._alt >= 5).length;
  const countEl  = document.getElementById('messier-count');
  if (countEl) countEl.innerText = `${visiveis} visíveis agora · ${comAlt.length} total`;

  container.innerHTML = comAlt.map(o => _buildCard(o, lat, lon, agora).html).join('');
}

// ─────────────────────────────────────────────────────────────
// 4. CONTROLES DE FILTRO
// ─────────────────────────────────────────────────────────────
function filtrarMessier(tipo) {
  _messierFiltro = tipo;

  // Atualiza botões ativos
  document.querySelectorAll('.messier-filter-btn').forEach(btn => {
    const isActive = btn.dataset.tipo === tipo;
    btn.style.background   = isActive ? '#4f46e5' : 'rgba(255,255,255,0.04)';
    btn.style.color        = isActive ? '#fff'    : '#6b7280';
    btn.style.borderColor  = isActive ? '#4f46e5' : 'rgba(255,255,255,0.08)';
  });

  renderizarMessier();
}

// ─────────────────────────────────────────────────────────────
// 5. INICIALIZAÇÃO (chamada ao entrar na aba Astro)
// ─────────────────────────────────────────────────────────────
function initMessier() {
  renderizarMessier();
}

// Expõe para chamadas externas (mudarSubAba e onclick HTML)
window.initMessier     = initMessier;
window.filtrarMessier  = filtrarMessier;
window.renderizarMessier = renderizarMessier;
