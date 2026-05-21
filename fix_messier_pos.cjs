const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');

// Encontra as duas posições de SCANNER MESSIER
let pos1 = h.indexOf('<!-- SCANNER MESSIER -->');
let pos2 = h.indexOf('<!-- SCANNER MESSIER -->', pos1 + 1);
console.log('Bloco 1 em:', pos1);
console.log('Bloco 2 em:', pos2);

// Encontra o fechamento de CADA bloco manualmente
// Cada bloco termina em </div>\n            </div>  (o mt-6 div)
// Vamos achar o messier-lista de cada bloco e ir até o </div> que fecha o mt-6

function findBlockEnd(html, start) {
  // Encontra "messier-lista" dentro do bloco
  const listaIdx = html.indexOf('messier-lista', start);
  // Avança até o </div> que fecha o messier-lista
  let i = listaIdx;
  // A estrutura é: <div id="messier-lista">...</div>  <- fecha lista
  //                </div>                             <- fecha mt-6
  // Encontra o 2o </div> após messier-lista
  let closes = 0;
  while (i < html.length) {
    if (html.substring(i, i+6) === '</div>') {
      closes++;
      i += 6;
      if (closes === 2) return i; // fecha lista + fecha mt-6
    } else {
      i++;
    }
  }
  return -1;
}

const end1 = findBlockEnd(h, pos1);
const end2 = pos2 !== -1 ? findBlockEnd(h, pos2) : -1;
console.log('Fim bloco 1:', end1);
console.log('Fim bloco 2:', end2);

// Remove do mais distante para o mais próximo (para não invalidar índices)
const MESSIER_CLEAN = `
            <!-- SCANNER MESSIER -->
            <div class="mt-6">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:14px">&#x1F52D;</span>
                        <h3 style="font-size:10px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:0.12em;margin:0;">Scanner Messier</h3>
                    </div>
                    <span id="messier-count" style="font-size:8px;color:#6b7280;font-weight:700;">calculando...</span>
                </div>
                <input id="messier-busca" type="text" placeholder="Buscar (M42, Orion...)" oninput="renderizarMessier()" style="width:100%;box-sizing:border-box;background:rgba(0,0,0,0.50);border:1px solid rgba(255,255,255,0.15);border-radius:10px;padding:9px 12px;color:#e0e7ff;font-size:11px;outline:none;margin-bottom:10px;">
                <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px;scrollbar-width:none;">
                    <button class="messier-filter-btn" data-tipo="todos" onclick="filtrarMessier('todos')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:#4f46e5;color:#fff;border:1px solid #4f46e5;cursor:pointer;white-space:nowrap;">Todos</button>
                    <button class="messier-filter-btn" data-tipo="galaxia" onclick="filtrarMessier('galaxia')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(0,0,0,0.4);color:#a5b4fc;border:1px solid rgba(99,102,241,0.3);cursor:pointer;white-space:nowrap;">Galaxias</button>
                    <button class="messier-filter-btn" data-tipo="nebulosa" onclick="filtrarMessier('nebulosa')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(0,0,0,0.4);color:#f9a8d4;border:1px solid rgba(236,72,153,0.3);cursor:pointer;white-space:nowrap;">Nebulosas</button>
                    <button class="messier-filter-btn" data-tipo="aglomerado" onclick="filtrarMessier('aglomerado')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(0,0,0,0.4);color:#fcd34d;border:1px solid rgba(245,158,11,0.3);cursor:pointer;white-space:nowrap;">Aglomerados</button>
                </div>
                <div id="messier-lista"><p style="font-size:10px;color:#6b7280;text-align:center;padding:16px;">Carregando...</p></div>
            </div>`;

if (end2 !== -1 && pos2 !== -1) {
  // Remove bloco 2 primeiro (posição maior)
  // Recua para remover também os espaços/newlines antes do comentário
  let removeStart2 = pos2;
  while (removeStart2 > 0 && (h[removeStart2-1] === ' ' || h[removeStart2-1] === '\n' || h[removeStart2-1] === '\r')) removeStart2--;
  h = h.substring(0, removeStart2) + h.substring(end2);
  console.log('Bloco 2 removido');
}

// Agora localiza bloco 1 novamente (pode ter mudado)
pos1 = h.indexOf('<!-- SCANNER MESSIER -->');
const end1new = findBlockEnd(h, pos1);
console.log('Bloco 1 (re-localizado) em:', pos1, 'fim:', end1new);

// Substitui bloco 1 pelo bloco limpo
let removeStart1 = pos1;
while (removeStart1 > 0 && (h[removeStart1-1] === ' ' || h[removeStart1-1] === '\n' || h[removeStart1-1] === '\r')) removeStart1--;
h = h.substring(0, removeStart1) + MESSIER_CLEAN + h.substring(end1new);

// Verificacao final
const count = (h.match(/SCANNER MESSIER/g)||[]).length;
const obs = h.indexOf('subview-observacao');
const mes = h.indexOf('messier-lista');
const des = h.indexOf('subview-desafios');
console.log('Blocos finais:', count);
console.log('Dentro de observacao?', mes > obs && mes < des);

if (count !== 1) { console.error('ERRO: count != 1'); process.exit(1); }

fs.writeFileSync('index.html', h, 'utf8');
console.log('SUCCESS');
