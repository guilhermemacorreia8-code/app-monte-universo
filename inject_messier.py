import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

MESSIER_HTML = """

            <!-- SCANNER MESSIER -->
            <div class="mt-6">
                <div class="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                    <div class="flex items-center gap-2">
                        <i data-lucide="scan" class="w-4 h-4 text-pink-400"></i>
                        <h3 class="text-xs font-black text-white uppercase tracking-widest">Scanner Messier</h3>
                    </div>
                    <span id="messier-count" style="font-size:8px;color:#6b7280;font-weight:700;">calculando...</span>
                </div>
                <input id="messier-busca" type="text" placeholder="Buscar (M42, Orion...)" oninput="renderizarMessier()" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.10);border-radius:10px;padding:9px 12px;color:#e0e7ff;font-size:11px;outline:none;margin-bottom:10px;">
                <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px;scrollbar-width:none;">
                    <button class="messier-filter-btn" data-tipo="todos" onclick="filtrarMessier('todos')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:#4f46e5;color:#fff;border:1px solid #4f46e5;cursor:pointer;">Todos</button>
                    <button class="messier-filter-btn" data-tipo="galaxia" onclick="filtrarMessier('galaxia')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(255,255,255,0.04);color:#6b7280;border:1px solid rgba(255,255,255,0.08);cursor:pointer;">Galaxias</button>
                    <button class="messier-filter-btn" data-tipo="nebulosa" onclick="filtrarMessier('nebulosa')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(255,255,255,0.04);color:#6b7280;border:1px solid rgba(255,255,255,0.08);cursor:pointer;">Nebulosas</button>
                    <button class="messier-filter-btn" data-tipo="aglomerado" onclick="filtrarMessier('aglomerado')" style="flex-shrink:0;font-size:9px;font-weight:800;text-transform:uppercase;padding:5px 14px;border-radius:999px;background:rgba(255,255,255,0.04);color:#6b7280;border:1px solid rgba(255,255,255,0.08);cursor:pointer;">Aglomerados</button>
                </div>
                <div id="messier-lista"><p style="font-size:10px;color:#6b7280;text-align:center;padding:16px">Carregando catalogo...</p></div>
            </div>

"""

ANCHOR = 'id="subview-desafios"'

if ANCHOR in content:
    content = content.replace(ANCHOR, MESSIER_HTML + '        <div ' + ANCHOR)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(content)
    print('SUCCESS: Messier HTML inserted before subview-desafios')
else:
    print('ERROR: anchor not found')
    sys.exit(1)
