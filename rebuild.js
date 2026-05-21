// --- DIÁRIO DE BORDO (LOGBOOK) ---
let registrosLogbook = JSON.parse(localStorage.getItem('logbookBocaina')) || [];

function salvarLogbook() {
    const target = document.getElementById('log-target').value || 'Alvo Oculto';
    const iso = document.getElementById('log-iso').value || '---';
    const speed = document.getElementById('log-speed').value || '---';
    const aperture = document.getElementById('log-aperture').value || '---';
    const lense = document.getElementById('log-lense').value || '---';
    
    if (target === 'Alvo Oculto' && iso === '---') return;

    registrosLogbook.push({
        id: Date.now().toString(),
        target,
        iso,
        speed,
        aperture,
        lense,
        timestamp: new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})
    });

    localStorage.setItem('logbookBocaina', JSON.stringify(registrosLogbook));
    
    // Clear inputs safely
    const elTarget = document.getElementById('log-target');
    const elSpeed = document.getElementById('log-speed');
    const elAperture = document.getElementById('log-aperture');
    const elLense = document.getElementById('log-lense');
    if(elTarget) elTarget.value = '';
    if(elSpeed) elSpeed.value = '';
    if(elAperture) elAperture.value = '';
    if(elLense) elLense.value = '';
    
    renderizarLogbook();
}

function renderizarLogbook() {
    const container = document.getElementById('logbook-entries');
    if (!container) return;
    container.innerHTML = '';
    registrosLogbook.slice().reverse().forEach(log => {
        container.innerHTML += `
            <div class="bg-black/50 border border-indigo-500/30 rounded-lg p-3 relative shadow-inner">
                <button onclick="excluirLogbook('${log.id}')" class="absolute top-2 right-2 text-red-500 hover:text-red-400 p-1 bg-black/40 rounded">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
                <div class="flex items-center gap-2 mb-2">
                    <i data-lucide="camera" class="w-4 h-4 text-indigo-400"></i>
                    <h5 class="text-xs font-black text-white uppercase tracking-widest">${log.target}</h5>
                </div>
                <div class="grid grid-cols-4 gap-2 border-t border-indigo-500/20 pt-2 relative z-10">
                    <div class="text-center"><p class="text-[8px] text-zinc-500 uppercase">ISO</p><p class="text-[10px] text-indigo-300 font-mono">${log.iso}</p></div>
                    <div class="text-center"><p class="text-[8px] text-zinc-500 uppercase">Tempo</p><p class="text-[10px] text-indigo-300 font-mono">${log.speed}</p></div>
                    <div class="text-center"><p class="text-[8px] text-zinc-500 uppercase">Abert.</p><p class="text-[10px] text-indigo-300 font-mono">${log.aperture}</p></div>
                    <div class="text-center"><p class="text-[8px] text-zinc-500 uppercase">Lente</p><p class="text-[10px] text-indigo-300 font-mono">${log.lense}</p></div>
                </div>
            </div>
        `;
    });
    if(window.lucide) window.lucide.createIcons();
}

function excluirLogbook(id) {
    registrosLogbook = registrosLogbook.filter(l => l.id !== id);
    localStorage.setItem('logbookBocaina', JSON.stringify(registrosLogbook));
    renderizarLogbook();
}

// --- REGRA DOS 500 ---
function calcularRegra500() {
    const elLente = document.getElementById('regra-lente');
    const elFator = document.getElementById('regra-fator');
    if(!elLente || !elFator) return;

    const lense = parseFloat(elLente.value) || 14;
    const fator = parseFloat(elFator.value) || 1;
    
    const maxTime = Math.floor(500 / (lense * fator));
    const resultEl = document.getElementById('regra-resultado');
    if(resultEl) resultEl.innerText = `${maxTime}s`;
}

// --- SEGURANÇA E SOS ---
function copiarCoordenadasSOS() {
    const el = document.getElementById('sos-coord-text');
    if(!el) return;
    const coords = el.innerText;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(coords).then(() => {
            const old = el.innerText;
            el.innerText = "COPIADO!";
            setTimeout(() => { el.innerText = old; }, 3000);
        });
    }
}
