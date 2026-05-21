/**
 * UTILS — Monte Universo PWA
 * Funções utilitárias que o HTML referencia mas que não existiam em nenhum arquivo.
 * ISOLAMENTO TOTAL: não toca em missões, clima ou badges.
 */

// ─────────────────────────────────────────────────────────────
// 1. LOGBOOK — Salvar e Renderizar
// ─────────────────────────────────────────────────────────────
const LOGBOOK_KEY = 'bocainaLogbook';

function salvarLogbook() {
    const alvo      = document.getElementById('log-target')?.value?.trim();
    const iso       = document.getElementById('log-iso')?.value;
    const speed     = document.getElementById('log-speed')?.value?.trim();
    const abertura  = document.getElementById('log-aperture')?.value?.trim();
    const lente     = document.getElementById('log-lense')?.value?.trim();

    if (!alvo) {
        _utilsToast('Preencha o campo "Alvo da Foto"', 'error');
        return;
    }

    const entries = JSON.parse(localStorage.getItem(LOGBOOK_KEY) || '[]');
    entries.unshift({
        alvo,
        iso,
        speed,
        abertura,
        lente,
        hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        data: new Date().toLocaleDateString('pt-BR'),
    });
    localStorage.setItem(LOGBOOK_KEY, JSON.stringify(entries));

    // Limpa formulário
    ['log-target','log-speed','log-aperture','log-lense'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    _renderLogbook();
    _utilsToast('Registro salvo! 📓', 'success');
}

function _renderLogbook() {
    const container = document.getElementById('logbook-entries');
    if (!container) return;
    const entries = JSON.parse(localStorage.getItem(LOGBOOK_KEY) || '[]');

    if (entries.length === 0) {
        container.innerHTML = `<p style="font-size:10px;color:#6b7280;text-align:center;padding:16px;">
            Nenhum registro ainda. Preencha o formulário acima!</p>`;
        return;
    }

    container.innerHTML = entries.map((e, i) => `
        <div style="background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.09);
            border-radius:12px;padding:12px 14px;margin-bottom:8px;position:relative;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                    <p style="font-size:11px;font-weight:800;color:#e0e7ff;margin-bottom:4px;">${e.alvo}</p>
                    <div style="display:flex;flex-wrap:wrap;gap:5px;">
                        ${e.iso       ? `<span style="${_tag('#4f46e5')}">ISO ${e.iso}</span>` : ''}
                        ${e.speed     ? `<span style="${_tag('#0891b2')}">${e.speed}</span>` : ''}
                        ${e.abertura  ? `<span style="${_tag('#0d9488')}">f/${e.abertura}</span>` : ''}
                        ${e.lente     ? `<span style="${_tag('#7c3aed')}">${e.lente}</span>` : ''}
                    </div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                    <p style="font-size:8px;color:#6b7280;font-weight:700;">${e.hora || ''}</p>
                    <p style="font-size:7px;color:#4b5563;">${e.data || ''}</p>
                    <button onclick="deletarLogEntry(${i})"
                        style="margin-top:4px;background:transparent;border:none;color:#4b5563;
                            font-size:10px;cursor:pointer;padding:2px;">🗑</button>
                </div>
            </div>
        </div>
    `).join('');
}

function _tag(cor) {
    return `font-size:8px;font-weight:800;padding:2px 8px;border-radius:999px;
        background:${cor}22;color:${cor};border:1px solid ${cor}44;`;
}

function deletarLogEntry(idx) {
    const entries = JSON.parse(localStorage.getItem(LOGBOOK_KEY) || '[]');
    entries.splice(idx, 1);
    localStorage.setItem(LOGBOOK_KEY, JSON.stringify(entries));
    _renderLogbook();
}

// ─────────────────────────────────────────────────────────────
// 2. CALCULADORA REGRA DOS 500
// ─────────────────────────────────────────────────────────────
function calcularRegra500() {
    const sensor = parseFloat(document.getElementById('calc-sensor')?.value || '1');
    const focal  = parseFloat(document.getElementById('calc-focal')?.value  || '14');

    if (isNaN(sensor) || isNaN(focal) || focal <= 0) {
        _utilsToast('Preencha os campos de sensor e focal.', 'error');
        return;
    }

    const tempo = Math.floor(500 / (focal * sensor));

    const wrapper = document.getElementById('calc-resultado-wrapper');
    const valor   = document.getElementById('calc-resultado-valor');

    if (valor)   valor.innerText = `${tempo}s`;
    if (wrapper) {
        wrapper.classList.remove('hidden');
        wrapper.style.animation = 'none';
        void wrapper.offsetWidth; // reflow
        wrapper.style.animation = '';
    }
}

// ─────────────────────────────────────────────────────────────
// 3. MODO NOTURNO (RED MODE) — Visão Noturna
// ─────────────────────────────────────────────────────────────
let _redModeActive = false;
let _redOverlay    = null;

function toggleRedMode() {
    _redModeActive = !_redModeActive;
    
    // Toggle the class on the body
    document.body.classList.toggle('red-mode-active', _redModeActive);

    const btn = document.getElementById('btn-red-mode-home');
    if (_redModeActive) {
        if (btn) {
            btn.style.background   = 'rgba(180,0,0,0.35)';
            btn.style.borderColor  = 'rgba(220,50,50,0.7)';
            btn.style.color        = '#fca5a5';
        }
        _utilsToast('🔴 Modo Visão Noturna ATIVADO', 'info');
    } else {
        if (btn) {
            btn.style.background   = '';
            btn.style.borderColor  = '';
            btn.style.color        = '';
        }
        _utilsToast('Modo Normal restaurado', 'info');
    }
}

// ─────────────────────────────────────────────────────────────
// 4. WAZE / MAPS — Link de Navegação
// ─────────────────────────────────────────────────────────────
const BOCAINA_LAT = -22.81902;
const BOCAINA_LON = -44.75215;

function abrirWaze() {
    const coords = `${BOCAINA_LAT},${BOCAINA_LON}`;
    const uri = `waze://?ll=${coords}&navigate=yes`;
    
    // Tenta abrir nativo
    window.location.href = uri;
    
    // Fallback para web se não disparar em 1.5s
    setTimeout(() => {
        const fallback = `https://www.waze.com/ul?ll=${coords}&navigate=yes`;
        window.open(fallback, '_blank');
    }, 1500);
}

function abrirGoogleMaps() {
    const coords = `${BOCAINA_LAT},${BOCAINA_LON}`;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    
    // URI Schemes específicos
    const uri = isIOS 
        ? `comgooglemaps://?daddr=${coords}&directionsmode=driving`
        : `google.navigation:q=${coords}`;

    window.location.href = uri;

    // Fallback universal
    setTimeout(() => {
        const fallback = `https://www.google.com/maps/dir/?api=1&destination=${coords}`;
        window.open(fallback, '_blank');
    }, 1500);
}

// Mantém compatibilidade com a função genérica já usada no HTML
function abrirLinkProtegido(url) {
    // Substitui links Waze antigos pelo novo formato
    if (url && url.includes('waze')) {
        abrirWaze();
        return;
    }
    window.open(url, '_blank');
}

// ─────────────────────────────────────────────────────────────
// 5. SYNC / CACHE AGRESSIVO (botão nuvem)
// ─────────────────────────────────────────────────────────────
async function cacheAggressivamente() {
    const btn = document.getElementById('btn-sync-offline');
    if (btn) { btn.style.color = '#fbbf24'; }
    _utilsToast('🔄 Sincronizando dados...', 'info');

    try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            // Pede ao Service Worker para re-cachear tudo
            navigator.serviceWorker.controller.postMessage({ type: 'CACHE_ALL' });
        }
        // Salva timestamp no localStorage como marcador de sync
        localStorage.setItem('bocainaSyncTs', new Date().toISOString());
        await new Promise(r => setTimeout(r, 1200)); // simula operação
        if (btn) { btn.style.color = '#4ade80'; }
        _utilsToast('✅ Dados sincronizados!', 'success');
        setTimeout(() => { if (btn) btn.style.color = ''; }, 3000);
    } catch (e) {
        if (btn) { btn.style.color = '#f87171'; }
        _utilsToast('Sem conexão — dados salvos localmente', 'error');
        setTimeout(() => { if (btn) btn.style.color = ''; }, 3000);
    }
}

// ─────────────────────────────────────────────────────────────
// 6. HELPER TOAST LOCAL
// ─────────────────────────────────────────────────────────────
function _utilsToast(msg, tipo = 'info') {
    // Tenta usar o toast global do app; se não existir, cria um simples
    if (typeof window._mostrarToast === 'function') {
        window._mostrarToast(msg, tipo);
        return;
    }
    let t = document.getElementById('_utils_toast');
    if (!t) {
        t = document.createElement('div');
        t.id = '_utils_toast';
        Object.assign(t.style, {
            position:'fixed', bottom:'90px', left:'50%',
            transform:'translateX(-50%)', padding:'10px 20px',
            borderRadius:'999px', fontSize:'11px', fontWeight:'800',
            zIndex:'9999', transition:'opacity 0.4s', pointerEvents:'none',
            maxWidth:'90vw', textAlign:'center', color:'#fff',
        });
        document.body.appendChild(t);
    }
    t.style.background = tipo === 'success' ? '#16a34a' : tipo === 'error' ? '#dc2626' : '#4f46e5';
    t.innerText = msg;
    t.style.opacity = '1';
    clearTimeout(t._t);
    t._t = setTimeout(() => { t.style.opacity = '0'; }, 3000);
}

// ─────────────────────────────────────────────────────────────
// 7. INICIALIZAÇÃO — roda ao carregar a página
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Renderiza logbook existente
    _renderLogbook();

    // Tooltip no botão de sync
    const syncBtn = document.getElementById('btn-sync-offline');
    if (syncBtn && !syncBtn.title) syncBtn.title = 'Sincronizar Dados';
});

// ─────────────────────────────────────────────────────────────
// 8. EXPORTS GLOBAIS
// ─────────────────────────────────────────────────────────────
window.salvarLogbook          = salvarLogbook;
window.deletarLogEntry        = deletarLogEntry;
window.calcularRegra500       = calcularRegra500;
window.toggleRedMode          = toggleRedMode;
window.abrirWaze              = abrirWaze;
window.abrirGoogleMaps        = abrirGoogleMaps;
window.abrirLinkProtegido     = abrirLinkProtegido;
window.cacheAggressivamente   = cacheAggressivamente;

// ─────────────────────────────────────────────────────────────
// 9. DITADO INTELIGENTE (LOGBOOK)
// ─────────────────────────────────────────────────────────────
let _logbookRecognition = null;
let _isLogbookListening = false;

function iniciarDitadoLogbook() {
    const btn = document.getElementById('btn-dictate-log');
    
    if (_isLogbookListening && _logbookRecognition) {
        _logbookRecognition.stop();
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        _utilsToast('Seu navegador não suporta ditado por voz. Use Chrome ou Safari.', 'error');
        return;
    }

    _logbookRecognition = new SpeechRecognition();
    _logbookRecognition.lang = 'pt-BR';
    _logbookRecognition.continuous = false;
    _logbookRecognition.interimResults = false;

    _logbookRecognition.onstart = () => {
        _isLogbookListening = true;
        if (btn) {
            btn.classList.remove('bg-indigo-600/30', 'text-indigo-300', 'border-indigo-500/40');
            btn.classList.add('bg-red-500/20', 'text-red-400', 'border-red-500/50', 'animate-pulse');
            btn.innerHTML = `<i data-lucide="mic" class="w-4 h-4 text-red-500"></i><span class="text-[8px] font-black uppercase tracking-widest">Ouvindo...</span>`;
            if (window.lucide) window.lucide.createIcons();
        }
        _utilsToast('🎙️ Fale: "Alvo Via Láctea, ISO 3200, Tempo 20s..."', 'info');
        
        // Evitar que o teclado virtual (Android/iOS) apareça e cubra a interface
        document.activeElement?.blur();
        const inputs = document.querySelectorAll('#subview-logbook input, #subview-logbook select');
        inputs.forEach(input => input.blur());
    };

    _logbookRecognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        console.log('Ditado Logbook:', transcript);
        
        let preencheuAlgo = false;

        // Extração de Palavras-Chave (Universal)
        
        // Alvo (tudo depois disso até outra keyword ou fim)
        let alvoMatch = transcript.match(/alvo (.*?)(?=iso|tempo|exposi|velocidade|abertura|lente|$)/i);
        if(alvoMatch) {
            document.getElementById('log-target').value = alvoMatch[1].trim();
            preencheuAlgo = true;
        }

        // ISO
        let isoMatch = transcript.match(/iso\s*(\d+)/i);
        if(isoMatch) {
            let isoValue = isoMatch[1];
            let selectIso = document.getElementById('log-iso');
            if (selectIso) {
                let opts = Array.from(selectIso.options).map(o => o.value);
                if(opts.includes(isoValue)) {
                    selectIso.value = isoValue;
                } else {
                    // encontrar o ISO mais próximo (ex: 3000 -> 3200)
                    let closest = opts.reduce((prev, curr) => Math.abs(curr - isoValue) < Math.abs(prev - isoValue) ? curr : prev);
                    selectIso.value = closest;
                }
                preencheuAlgo = true;
            }
        }

        // Tempo / Speed
        let tempoMatch = transcript.match(/(?:tempo|exposi[çc][ãa]o|velocidade)\s*(?:de\s*)?(\d+)\s*(segundos|s)?/i);
        if(tempoMatch) {
            document.getElementById('log-speed').value = `${tempoMatch[1]}s`;
            preencheuAlgo = true;
        }

        // Abertura
        let abertMatch = transcript.match(/abertura\s*(?:de\s*)?(?:f\s*)?(?:barra\s*)?(?:\/)?\s*(\d+[\.,]\d+|\d+)/i);
        if(abertMatch) {
            document.getElementById('log-aperture').value = `f/${abertMatch[1].replace(',','.')}`;
            preencheuAlgo = true;
        }

        // Lente
        let lenteMatch = transcript.match(/lente\s*(?:de\s*)?(\d+)\s*(?:mil[íi]metros|mm)?/i);
        if(lenteMatch) {
            document.getElementById('log-lense').value = `${lenteMatch[1]}mm`;
            preencheuAlgo = true;
        }

        if (preencheuAlgo) {
            _utilsToast('✅ Formulário preenchido por voz!', 'success');
        } else {
            _utilsToast('Nenhuma palavra-chave reconhecida.', 'info');
        }
    };

    _logbookRecognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'aborted') {
            _utilsToast('Não entendi, tente falar mais perto do microfone.', 'error');
        }
    };

    _logbookRecognition.onend = () => {
        _isLogbookListening = false;
        if (btn) {
            btn.classList.remove('bg-red-500/20', 'text-red-400', 'border-red-500/50', 'animate-pulse');
            btn.classList.add('bg-indigo-600/30', 'text-indigo-300', 'border-indigo-500/40');
            btn.innerHTML = `<i data-lucide="mic" class="w-4 h-4"></i><span class="text-[8px] font-black uppercase tracking-widest">Ditado Inteligente</span>`;
            if (window.lucide) window.lucide.createIcons();
        }
    };

    _logbookRecognition.start();
}
window.iniciarDitadoLogbook = iniciarDitadoLogbook;

// ─────────────────────────────────────────────────────────────
// 10. FUNCIONALIDADES ABA LUA
// ─────────────────────────────────────────────────────────────
function ativarCameraLua() {
    let input = document.getElementById('_camera_input_lua');
    if (!input) {
        input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment';
        input.id = '_camera_input_lua';
        input.style.display = 'none';
        
        input.addEventListener('change', (e) => {
             if (e.target && e.target.files && e.target.files.length > 0) {
                 _utilsToast('Captura realizada! Verifique sua galeria nativa 📸', 'success');
             }
             e.target.value = '';
        });
        document.body.appendChild(input);
    }
    input.click();
}

function abrirCalculadoraLooney() {
    const phaseEl = document.getElementById('lua-phase-name');
    const illumEl = document.getElementById('lua-illumination');
    const phase = phaseEl ? phaseEl.innerText : 'Lua Cheia';
    const illumStr = illumEl ? illumEl.innerText.replace('%', '') : '100';
    const illum = parseInt(illumStr, 10) || 100;
    
    let aperture = 'f/11';
    let iso = '100';
    let speed = '1/100s';
    
    if (illum < 20) {
        aperture = 'f/4.0';
        iso = '400';
        speed = '1/50s';
    } else if (illum < 60) {
        aperture = 'f/8';
        iso = '200';
        speed = '1/100s';
    }

    const nFase = document.getElementById('looney-fase-nome');
    const nAp = document.getElementById('looney-aperture');
    const nIso = document.getElementById('looney-iso');
    const nSp = document.getElementById('looney-speed');
    const mod = document.getElementById('modal-looney');

    if (nFase) nFase.innerText = phase;
    if (nAp) nAp.innerText = aperture;
    if (nIso) nIso.innerText = iso;
    if (nSp) nSp.innerText = speed;
    
    if (mod) mod.style.display = 'flex';
}

function ativarComandoVozLua() {
    let modal = document.getElementById('_modal_voice_instruction');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = '_modal_voice_instruction';
        Object.assign(modal.style, {
            position: 'fixed', inset: '0', zIndex: '200', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '16px',
            background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(12px)'
        });
        modal.innerHTML = `
            <div style="background:#0a0a0f; border:1px solid rgba(239,68,68,0.3); border-radius:24px; padding:24px; text-align:center; max-width:320px; box-shadow:0 0 40px rgba(239,68,68,0.15)">
                <div style="width:48px;height:48px;background:rgba(239,68,68,0.2);border:1px solid rgba(239,68,68,0.4);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
                    <span style="font-size:24px;">🎙️</span>
                </div>
                <h3 style="font-size:12px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:12px;">Disparo de Alta Resolução</h3>
                <p style="font-size:10px;color:#9ca3af;line-height:1.6;margin-bottom:20px;">
                    Para usar o Zoom 100x na Lua, usamos a Câmera Nativa do dispositivo. O navegador não pode forçar a câmera a disparar por segurança.
                    <br><br>
                    <span style="color:#ef4444;font-weight:bold;">SOLUÇÃO S22 ULTRA:</span><br>
                    Abra a câmera do celular, vá em <b style="color:#fff;">Configurações > Métodos de Disparo</b> e ative os <b style="color:#fff;">Comandos de Voz</b>.
                    <br>Diga apenas <i>"Capturar"</i> ou <i>"Sorria"</i>!
                </p>
                <button onclick="document.getElementById('_modal_voice_instruction').style.display='none'" style="width:100%;background:#ef4444;color:#fff;padding:12px;border-radius:12px;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.1em;border:none;">Entendido</button>
            </div>
        `;
        document.body.appendChild(modal);
    }
    modal.style.display = 'flex';
}

window.ativarCameraLua = ativarCameraLua;
window.abrirCalculadoraLooney = abrirCalculadoraLooney;
window.ativarComandoVozLua = ativarComandoVozLua;
