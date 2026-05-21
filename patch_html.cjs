/**
 * Patch v2 do cabeçalho:
 * - Redesenha o header com 3 colunas: [logout] [logo GRANDE] [sync+noite]
 * - Logo: w-52 (208px) — imponente e respirando no centro
 * - Botões nas bordas extremas sem encostar no logo
 * - Radar: remove pt desnecessário no topo
 * - Waze: garante scheme nativo waze://
 */
const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');

// ─── 1. Substituição COMPLETA do bloco header (L83–L106) ───
const OLD_HEADER = `        <!-- HEADER RESTORED (V3.1) -->
        <div class="hub-header text-center pt-5 pb-2 relative z-50">
            <!-- LOGOUT BUTTON -->
            <div class="absolute left-4 top-4 z-50">
                <button onclick="fazerLogout()" class="p-2 bg-black/60 border border-white/10 rounded-full backdrop-blur-md text-zinc-500 hover:text-white transition-colors shadow-lg flex items-center justify-center">
                    <i data-lucide="log-out" class="w-5 h-5"></i>
                </button>
            </div>
            
            <!-- RED MODE BUTTON -->
            <div class="absolute right-4 top-4 z-50 flex items-center gap-2">
                <button onclick="cacheAggressivamente()" id="btn-sync-offline" class="p-2 bg-black/60 border border-white/10 rounded-full backdrop-blur-md text-blue-400 hover:text-blue-300 transition-colors shadow-lg flex items-center justify-center" title="Sincronizar Dados">
                    <i data-lucide="download-cloud" class="w-5 h-5"></i>
                </button>
                <button onclick="toggleRedMode()" id="btn-red-mode-home" class="p-2 bg-black/60 border border-white/10 rounded-full backdrop-blur-md text-zinc-400 hover:text-red-500 transition-colors shadow-lg flex items-center justify-center" title="Modo Visão Noturna">
                    <i data-lucide="moon" class="w-5 h-5"></i>
                </button>
            </div>
            
            <img src="Logo_trans.png" alt="Monte Universo" class="w-36 mx-auto mb-2 mt-2" style="filter:drop-shadow(0 0 16px rgba(99,102,241,0.5))">
            
            <p class="text-[9px] tracking-[0.2em] font-black text-indigo-400 uppercase mb-1 drop-shadow-md">Acesso Autorizado</p>
            <h1 class="text-2xl font-black text-white uppercase tracking-tighter drop-shadow-lg leading-tight">Bem-Vindo, Guilherme</h1>
        </div>`;

const NEW_HEADER = `        <!-- HEADER V4 — 3 colunas: [logout] [logo central] [sync+noite] -->
        <div style="
            display:flex;
            align-items:center;
            justify-content:space-between;
            padding:20px 20px 12px;
            position:relative;
            z-index:50;
            width:100%;
            box-sizing:border-box;
        ">
            <!-- COLUNA ESQUERDA: Logout -->
            <div style="flex:0 0 auto;display:flex;align-items:flex-start;padding-top:4px;">
                <button onclick="fazerLogout()"
                    title="Sair"
                    style="padding:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.12);
                        border-radius:999px;color:#71717a;cursor:pointer;
                        display:flex;align-items:center;justify-content:center;
                        box-shadow:0 2px 12px rgba(0,0,0,0.4);
                        transition:color 0.2s,border-color 0.2s;touch-action:manipulation;"
                    onmouseenter="this.style.color='#fff'" onmouseleave="this.style.color='#71717a'">
                    <i data-lucide="log-out" style="width:20px;height:20px;"></i>
                </button>
            </div>

            <!-- COLUNA CENTRAL: Logo + subtítulo — IMPONENTE -->
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;padding:0 12px;">
                <img src="Logo_trans.png" alt="Monte Universo"
                    style="width:176px;max-width:54vw;margin-bottom:6px;
                        filter:drop-shadow(0 0 22px rgba(99,102,241,0.65)) drop-shadow(0 0 50px rgba(130,80,255,0.3));
                        transition:filter 0.3s;">
                <p style="font-size:8px;letter-spacing:0.22em;font-weight:900;
                    color:#818cf8;text-transform:uppercase;margin:0;
                    text-shadow:0 0 12px rgba(99,102,241,0.6);">Workshop de Astrofotografia</p>
            </div>

            <!-- COLUNA DIREITA: Sync + Modo Noite -->
            <div style="flex:0 0 auto;display:flex;flex-direction:column;gap:8px;align-items:flex-end;padding-top:4px;">
                <button onclick="cacheAggressivamente()"
                    id="btn-sync-offline"
                    title="Sincronizar Dados"
                    style="padding:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.12);
                        border-radius:999px;color:#60a5fa;cursor:pointer;
                        display:flex;align-items:center;justify-content:center;
                        box-shadow:0 2px 12px rgba(0,0,0,0.4);
                        transition:color 0.2s;touch-action:manipulation;">
                    <i data-lucide="download-cloud" style="width:20px;height:20px;"></i>
                </button>
                <button onclick="toggleRedMode()"
                    id="btn-red-mode-home"
                    title="Modo Visão Noturna"
                    style="padding:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.12);
                        border-radius:999px;color:#a1a1aa;cursor:pointer;
                        display:flex;align-items:center;justify-content:center;
                        box-shadow:0 2px 12px rgba(0,0,0,0.4);
                        transition:color 0.2s,background 0.2s,border-color 0.2s;touch-action:manipulation;">
                    <i data-lucide="moon" style="width:20px;height:20px;"></i>
                </button>
            </div>
        </div>`;

// Normaliza CRLF para comparar
const OLD_NORM = OLD_HEADER.replace(/\r\n/g, '\n');
const H_NORM   = h.replace(/\r\n/g, '\n');

if (H_NORM.includes(OLD_NORM)) {
    h = H_NORM.replace(OLD_NORM, NEW_HEADER);
    console.log('Header: substituição completa OK');
} else {
    // Fallback: substitui apenas a tag img do logo + o div.hub-header class
    console.log('Header: substituição completa falhou — tentando patch parcial...');
    // Aumenta logo
    h = h.replace(
        /class="w-36 mx-auto mb-2 mt-2" style="filter:drop-shadow\(0 0 16px rgba\(99,102,241,0\.5\)\)"/,
        'style="width:176px;max-width:54vw;margin-bottom:6px;filter:drop-shadow(0 0 22px rgba(99,102,241,0.65)) drop-shadow(0 0 50px rgba(130,80,255,0.3))"'
    );
    // Muda header de text-center pt-5 para flex
    h = h.replace(
        'class="hub-header text-center pt-5 pb-2 relative z-50"',
        'style="display:flex;align-items:center;justify-content:space-between;padding:20px 20px 12px;position:relative;z-index:50;width:100%;box-sizing:border-box;"'
    );
    console.log('Header: patch parcial aplicado');
}

// ─── 2. Radar subview: remove pt extra no topo ───
h = h.replace(
    'id="subview-radar" class="hidden transition-opacity duration-300 px-4 relative z-10 pb-20"',
    'id="subview-radar" class="hidden transition-opacity duration-300 px-4 relative z-10 pb-20" style="padding-top:0"'
);
console.log('Radar: padding-top removido');

// ─── 3. Garante waze:// nativo em todos os lugares ───
// Qualquer link de waze via URL http vira waze://
const wazeHttpRe = /onclick="abrirLinkProtegido\('https?:\/\/[^']*waze[^']*'\)"/gi;
const count = (h.match(wazeHttpRe)||[]).length;
h = h.replace(wazeHttpRe, 'onclick="abrirWaze()"');
console.log(`Waze: ${count} link(s) antigo(s) substituído(s) por abrirWaze()`);

// Garante Google Maps direto
const mapsHttpRe = /onclick="abrirLinkProtegido\('https?:\/\/(?:maps\.google|www\.google)[^']*'\)"/gi;
const mapsCount = (h.match(mapsHttpRe)||[]).length;
h = h.replace(mapsHttpRe, 'onclick="abrirGoogleMaps()"');
console.log(`Maps: ${mapsCount} link(s) substituído(s) por abrirGoogleMaps()`);

// ─── Verificação final ───
const hasLogo = h.includes('Logo_trans.png');
const hasSync = h.includes('btn-sync-offline');
const hasRed  = h.includes('btn-red-mode-home');
console.log(`Logo:${hasLogo} Sync:${hasSync} Red:${hasRed}`);

fs.writeFileSync('index.html', h, 'utf8');
console.log('SUCCESS: index.html gravado');
