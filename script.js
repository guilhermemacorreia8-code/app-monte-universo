/**
 * MONTE UNIVERSO — SCRIPT PRINCIPAL v7.7
 * Workshop Astrofotografia — Serra da Bocaina
 *
 * Fluxo de missão v7.7 (foto-first com briefing + per-missão localStorage):
 *   SEM FOTO → Clica → Briefing (desc + pts) → [📸 Iniciar Desafio] → câmera → preview → salva → lista (📸)
 *   COM FOTO  → Clica → foto tela cheia → [✅ Aprovar e Inserir PIN] → PIN → concluído
 *   SENSOR    → HUD sensor → objetivo atingido → [✓ Marcar Executado] → lista (⏳) → [🔐 Validar PIN] → PIN
 *
 * Modais estáticos em HTML (sem createElement, sem innerHTML onclick strings):
 *   #modal-foto-briefing — briefing da missão
 *   #modal-foto-preview  — confirmar foto tirada
 *   #modal-foto-viewer   — instrutor analisa foto
 */

// ============================================================
// 1. CONSTANTES & ESTADO GLOBAL
// ============================================================
const MOCK_PASS   = "astro2026";  // Senha de acesso dos alunos
const PIN_CORRETO = "2026";       // PIN mestre do instrutor
const LOC_BOCAINA = { lat: -22.73, lng: -44.62 };

let ultimaLocalizacao = LOC_BOCAINA;
let cloudCover        = 0;
let pinBuffer         = "";
let currentMissaoPin  = null;

// ============================================================
// 1.1 FIREBASE (inicializado no DOMContentLoaded para segurança)
// ============================================================
let db      = null;  // será definido no bootstrap se Firebase estiver configurado
let storage = null;  // Firebase Storage para o Mural de Fotos

function _initRealtimeListeners() {
    if (!db) return;

    // AVISOS GLOBAIS E SKY STATUS
    db.collection('settings').doc('global').onSnapshot(doc => {
        if (!doc.exists) return;
        const data = doc.data();

        // 1. Banner de Aviso
        const banner = document.getElementById('global-notice-banner');
        const text   = document.getElementById('global-notice-text');
        if (banner && text) {
            if (data.bannerMessage) {
                text.innerText = data.bannerMessage;
                banner.classList.remove('hidden');
            } else {
                banner.classList.add('hidden');
            }
        }

        // 2. Sky Status (Theme)
        if (data.skyStatus) {
            _aplicarSkyStatus(data.skyStatus);
        }

        // 3. Global Validation PIN
        if (data.validationPin) {
            window.PIN_VALIDACAO_ADMIN = data.validationPin;
        }
    }, err => {
        console.error('❌ Erro no listener settings/global (Firestore):', err.code, err.message);
        if (err.code === 'permission-denied') {
            console.error('--> Você precisa liberar leitura e escrita no FIRESTORE Rules (não apenas no Storage).');
        }
    });

    _initAgendaListener();

    // PONTUAÇÃO DO ALUNO (OUVINTE INDIVIDUAL)
    const email = localStorage.getItem('monteUserEmail');
    if (email) {
        db.collection('students').doc(email).onSnapshot(doc => {
            if (doc.exists) {
                const data = doc.data();
                if (data.points !== undefined) {
                    console.log(`📈 Pontos atualizados pelo admin: ${data.points}`);
                    const ptsEl = document.getElementById('gamification-points');
                    if (ptsEl) ptsEl.innerText = data.points;
                }
            }
        });
    }

    // MURAL DE FOTOS (tempo real)
    _initMuralListener();
}

function _aplicarSkyStatus(status) {
    const root = document.documentElement;
    document.body.classList.remove('sky-green', 'sky-yellow', 'sky-red');
    document.body.classList.add(`sky-${status}`);
}

// ============================================================
// 1.2 MURAL DE FOTOS (Firebase Storage + Firestore)
// ============================================================

/**
 * Obtém instâncias do Firestore e Storage de forma robusta.
 * Tenta: variáveis do módulo → window.db/storage → inicialização lazy.
 * Imune ao renaming do Vite minifier.
 */
function _getFirebase() {
    // 1. Variáveis do módulo (set no DOMContentLoaded)
    let _db  = typeof db      !== 'undefined' ? db      : null;
    let _st  = typeof storage !== 'undefined' ? storage : null;

    // 2. window globals (set pelo firebase-config.js)
    if (!_db)  _db = window.db      || null;
    if (!_st)  _st = window.storage || null;

    // 3. Lazy-init: Firebase app já foi inicializado pelo config, só busca instâncias
    if ((!_db || !_st) && window.firebase && window.firebase.apps && window.firebase.apps.length > 0) {
        try {
            if (!_db) { _db = window.firebase.firestore(); window.db = _db; }
            if (!_st) { _st = window.firebase.storage();   window.storage = _st; }
            console.log('🔥 Firebase lazy-init OK.');
        } catch(e) { console.warn('Firebase lazy-init:', e.message); }
    }

    return { db: _db, storage: _st, ok: !!(_db && _st) };
}

function _initMuralListener() {
    const { db: _db, ok } = _getFirebase();
    if (!ok) {
        console.warn('⚠️ Firebase não pronto para MuralListener. Tentando novamente...');
        setTimeout(_initMuralListener, 2000);
        return;
    }

    _db.collection('galeria').orderBy('timestamp', 'desc').limit(30).onSnapshot(snap => {
        const photos = [];
        snap.forEach(d => photos.push({ id: d.id, ...d.data() }));
        _renderMuralGrid(photos);

        // Foto destacada pelo instrutor
        const highlighted   = photos.find(p => p.highlighted);
        const destaqueDiv   = document.getElementById('mural-destaque');
        const destaqueImg   = document.getElementById('mural-destaque-img');
        const destaqueAutor = document.getElementById('mural-destaque-autor');
        if (highlighted && destaqueDiv && destaqueImg) {
            destaqueImg.src = highlighted.url;
            if (destaqueAutor) destaqueAutor.textContent = `📸 ${highlighted.studentName || 'Aluno'}`;
            destaqueDiv.style.display = 'block';
        } else if (destaqueDiv) {
            destaqueDiv.style.display = 'none';
        }
    }, err => {
        console.error('❌ Erro no MuralListener (Firestore):', err.code, err.message);
        if (err.code === 'permission-denied') {
            console.error('--> Você precisa liberar leitura e escrita no FIRESTORE Rules (não apenas no Storage).');
        }
    });
}

function _renderMuralGrid(photos) {
    const grid = document.getElementById('mural-grid');
    if (!grid) return;
    if (photos.length === 0) {
        grid.innerHTML = `<div style="flex: 0 0 100%; text-align:center; padding:24px 0;">
            <p style="font-size:9px;color:#3f3f46;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">Nenhuma foto ainda.<br>Seja o primeiro! 📸</p>
        </div>`;
        return;
    }

    const chunkSize = 6;
    let html = '';
    
    for (let i = 0; i < photos.length; i += chunkSize) {
        const chunk = photos.slice(i, i + chunkSize);
        // Cada slide ocupa 100% da view do container e é o ponto de snap
        html += `<div class="mural-slide" style="flex: 0 0 100%; min-width: 100%; scroll-snap-align: start; display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); grid-auto-rows: max-content; gap: 8px; align-content: start;">`;
        html += chunk.map(p => `
            <div onclick="abrirFotoMural('${p.url}', '${p.studentName || 'Aluno'}')" 
                style="border-radius:10px;overflow:hidden;position:relative;aspect-ratio:1;background:#111; cursor:pointer;
                ${p.highlighted ? 'border:2px solid rgba(251,191,36,0.6);' : 'border:1px solid rgba(255,255,255,0.07);'}">
                <img src="${p.url}" alt="Foto de ${p.studentName || 'Aluno'}" loading="lazy"
                    style="width:100%;height:100%;object-fit:cover;display:block;">
                <div style="position:absolute;bottom:0;left:0;right:0;
                    background:linear-gradient(transparent,rgba(0,0,0,0.75));
                    padding:8px 6px 5px;">
                    <p style="font-size:8px;font-weight:700;color:#fff;margin:0;
                        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.studentName || 'Aluno'}</p>
                </div>
                ${p.highlighted ? '<div style="position:absolute;top:5px;right:5px;font-size:12px;">⭐</div>' : ''}
            </div>
        `).join('');
        html += `</div>`;
    }
    
    grid.innerHTML = html;

    // Atualiza Paginação (Pontinhos)
    const dotsContainer = document.getElementById('mural-dots');
    if (dotsContainer) {
        const numSlides = Math.ceil(photos.length / chunkSize);
        if (numSlides > 1) {
            dotsContainer.style.display = 'flex';
            dotsContainer.innerHTML = Array.from({ length: numSlides }).map((_, idx) => `
                <div class="mural-dot" style="width:6px; height:6px; border-radius:50%; background:${idx === 0 ? '#6366f1' : 'rgba(255,255,255,0.2)'}; transition:all 0.3s ease;"></div>
            `).join('');

            // Atualiza bolinha ao fazer scroll horizontal
            grid.onscroll = () => {
                const slideWidth = grid.clientWidth;
                if (slideWidth <= 0) return;
                const activeIndex = Math.round(grid.scrollLeft / slideWidth);
                const dots = dotsContainer.querySelectorAll('.mural-dot');
                dots.forEach((dot, idx) => {
                    dot.style.background = idx === activeIndex ? '#6366f1' : 'rgba(255,255,255,0.2)';
                    dot.style.transform  = idx === activeIndex ? 'scale(1.2)' : 'scale(1)';
                });
            };
        } else {
            dotsContainer.style.display = 'none';
        }
    }
}

function abrirFotoMural(url, autor) {
    const modal = document.getElementById('modal-foto-mural');
    const img   = document.getElementById('mural-foto-full');
    const label = document.getElementById('mural-foto-autor');
    if (!modal || !img) return;

    img.src = url;
    if (label) label.innerText = `📸 ${autor}`;
    
    modal.style.display = 'flex';
    // Animação simples de fade
    modal.style.opacity = '0';
    setTimeout(() => { modal.style.transition = 'opacity 0.3s ease'; modal.style.opacity = '1'; }, 10);
    
    // Trava o scroll do fundo
    document.body.style.overflow = 'hidden';
}

function fecharFotoMural() {
    const modal = document.getElementById('modal-foto-mural');
    if (!modal) return;
    modal.style.opacity = '0';
    setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }, 300);
}

async function uploadMuralPhoto(input) {
    if (!input || !input.files || !input.files[0]) return;

    // Resolve Firebase de forma robusta (imune ao minifier e race conditions)
    const { db: _db, storage: _st, ok } = _getFirebase();
    if (!ok) {
        console.error('[Mural] Firebase não disponível. db:', !!_db, 'storage:', !!_st);
        if (typeof _mostrarToast === 'function') {
            _mostrarToast('Firebase ainda carregando — tente novamente em 2s', 'error');
        }
        // Retry automático após 2 segundos
        setTimeout(() => uploadMuralPhoto(input), 2000);
        return;
    }

    const file         = input.files[0];
    const studentName  = localStorage.getItem('monteUserName')  || 'Aluno';
    const studentEmail = localStorage.getItem('monteUserEmail') || 'anon@teste.com';

    const progress = document.getElementById('mural-upload-progress');
    const bar      = document.getElementById('mural-progress-bar');
    const progText = document.getElementById('mural-progress-text');
    
    if (progress) progress.style.display = 'block';
    if (bar) {
        bar.style.width = '5%';
        bar.style.background = '#6366f1'; // Indigo normal
    }
    if (progText) progText.textContent = 'Enviando foto...';

    try {
        const compressed = await _compressImage(file, 960, 0.82);
        const fileName   = `galeria/${Date.now()}_${studentEmail.replace(/[^a-z0-9]/gi, '_')}.jpg`;

        // Upload para Firebase Storage (compat API)
        const ref  = _st.ref(fileName);
        const task = ref.putString(compressed, 'data_url');

        task.on('state_changed',
            snap => {
                const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
                if (bar) bar.style.width = Math.max(10, pct) + '%';
            },
            err => {
                console.error('[Mural] Upload error:', err.code, err.message);
                const msg = err.code === 'storage/unauthorized'
                    ? 'Permissão negada (Storage)'
                    : `Erro no envio: ${err.message}`;
                if (typeof _mostrarToast === 'function') _mostrarToast(msg, 'error');
                
                if (progText) progText.textContent = 'Erro no envio';
                if (bar) bar.style.background = '#ef4444'; // Red error
                setTimeout(() => { if (progress) progress.style.display = 'none'; }, 3000);
            },
            async () => {
                try {
                    const url = await task.snapshot.ref.getDownloadURL();
                    // Salva na coleção 'galeria' do Firestore
                    await _db.collection('galeria').add({
                        url,
                        storageRef: fileName,
                        studentName,
                        studentEmail,
                        highlighted: false,
                        timestamp: window.firebase
                            ? window.firebase.firestore.FieldValue.serverTimestamp()
                            : new Date()
                    });
                    
                    // Atualiza a UI para sucesso antes de esconder
                    if (progText) progText.textContent = '🎉 Foto enviada!';
                    if (bar) {
                        bar.style.width = '100%';
                        bar.style.background = '#10b981'; // Green success
                    }
                    if (typeof _mostrarToast === 'function') _mostrarToast('📸 Foto adicionada ao Mural!', 'success');
                    
                    // Esconde a barra após 2 segundos
                    setTimeout(() => {
                        if (progress) progress.style.display = 'none';
                        if (progText) progText.textContent = 'Enviando foto...';
                    }, 2000);
                    
                    input.value = '';
                } catch(saveErr) {
                    console.error('[Mural] Firestore save error:', saveErr);
                    if (typeof _mostrarToast === 'function') _mostrarToast('Foto enviada, mas erro ao listar no mural', 'error');
                    
                    if (progText) progText.textContent = 'Erro ao salvar no mural';
                    if (bar) bar.style.background = '#ef4444';
                    setTimeout(() => { if (progress) progress.style.display = 'none'; }, 3000);
                }
            }
        );
    } catch(e) {
        console.error('[Mural] Compress/upload error:', e);
        if (typeof _mostrarToast === 'function') _mostrarToast('Erro ao processar imagem', 'error');
        if (progress) progress.style.display = 'none';
    }
}

function _compressImage(file, maxSize, quality) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(url);
            let { width, height } = img;
            if (width > maxSize || height > maxSize) {
                if (width > height) { height = Math.round(height * maxSize / width); width = maxSize; }
                else { width = Math.round(width * maxSize / height); height = maxSize; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width; canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = url;
    });
}

window.uploadMuralPhoto = uploadMuralPhoto;

// Sensores
let sensorMissaoAtiva      = null;
let sensorObjetivoAtingido = false;
let sensorListeners        = {};

// Estado fotos — cada missão tem sua PRÓPRIA chave no localStorage
// Prefixo: 'bocainaFoto_' + missaoId  (evita sobrescrita entre missões)
const FOTO_PREFIX = 'bocainaFoto_';

/** Retorna a foto salva para uma missão, ou null */
function _getFoto(missaoId) {
    return localStorage.getItem(FOTO_PREFIX + missaoId) || null;
}
/** Salva foto para uma missão na sua própria chave */
function _setFoto(missaoId, dataUrl) {
    localStorage.setItem(FOTO_PREFIX + missaoId, dataUrl);
}
/** Remove a foto de uma missão */
function _delFoto(missaoId) {
    localStorage.removeItem(FOTO_PREFIX + missaoId);
}

// IDs da missão atualmente nos modais foto
let _previewMissaoId  = null;   // missão no modal de preview
let _viewerMissaoId   = null;   // missão no modal de viewer
let _viewerTitulo     = null;   // título no viewer

// ============================================================
// 2. BOOTSTRAP
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    console.log("🌌 Monte Universo v7.7 iniciando...");

    // Firebase: firebase-config.js já inicializou o app, Firestore e Storage.
    // Aqui apenas reutilizamos as instâncias expostas globalmente.
    if (window.db && window.storage) {
        db      = window.db;
        storage = window.storage;
        console.log("🔥 Firebase pronto (db + storage).");
        _initRealtimeListeners();
        _initValidationListener();
    } else {
        // Fallback: firebase-config.js pode não ter encontrado o SDK ainda
        const _fb  = window.firebase;
        const _cfg = window.firebaseConfig;
        if (_fb && _cfg && _cfg.apiKey !== "SUA_API_KEY") {
            try {
                if (!_fb.apps || _fb.apps.length === 0) _fb.initializeApp(_cfg);
                db      = _fb.firestore();
                storage = _fb.storage();
                window.db      = db;
                window.storage = storage;
                console.log("🔥 Firebase conectado (fallback bootstrap).");
                _initRealtimeListeners();
                _initValidationListener();
            } catch(e) {
                if (!e.message?.includes('already')) console.warn("Firebase:", e.message);
                // Tenta reutilizar instâncias já existentes
                try { db = _fb.firestore(); storage = _fb.storage(); _initRealtimeListeners(); } catch(_) {}
            }
        } else {
            console.info("ℹ️ Firebase não configurado — modo offline ativo.");
        }
    }

    // Splash
    const splash = document.getElementById('splash-screen');
    setTimeout(() => {
        if (splash) { splash.classList.add('hidden'); setTimeout(() => { splash.style.display = 'none'; }, 800); }
    }, 2000);

    // Câmera: listener único, estável
    const cameraInput = document.getElementById('_camera_input');
    if (cameraInput) {
        cameraInput.addEventListener('change', _onCameraCapture);
    }

    // Modais de foto: listeners estáticos (única vez, sem inline onclick)
    _bindFotoModals();

    // Rota inicial
    if (localStorage.getItem('monteAuth') === 'true') {
        _mostrarView('view-hub');
        initHubUI();
    } else {
        _mostrarView('view-login');
    }

    if (window.lucide) lucide.createIcons();
});

// Listener de Validações em Tempo Real (Ouve se o admin aprovou)
function _initValidationListener() {
    const { db: _db, ok } = _getFirebase();
    if (!ok || !_db) return;
    
    const email = localStorage.getItem('monteUserEmail') || 'anon@teste.com';
    
    _db.collection('validacoes')
       .where('alunoEmail', '==', email)
       .where('status', '==', 'aprovado')
       .onSnapshot(snap => {
           snap.docChanges().forEach(change => {
               if (change.type === 'added' || change.type === 'modified') {
                   const data = change.doc.data();
                   if (data.missaoId) {
                       // Conclui localmente e atualiza tela
                       if (typeof window.concluirMissao === 'function') {
                           const pts = window.concluirMissao(data.missaoId);
                           _mostrarToast(`✅ Validação Aprovada: ${data.missaoTitulo}! +${pts||0} pts`, 'success');
                       }
                       // Apaga a foto do storage local (limpeza)
                       _delFoto(data.missaoId);
                       // Remove de aguardando_validacao
                       try {
                           let aguardando = JSON.parse(localStorage.getItem('mu_aguardando_validacao') || '[]');
                           aguardando = aguardando.filter(id => id !== data.missaoId);
                           localStorage.setItem('mu_aguardando_validacao', JSON.stringify(aguardando));
                       } catch(e) {}
                       // Apaga o documento do Firestore para não disparar de novo na próxima carga
                       _db.collection('validacoes').doc(change.doc.id).delete().catch(()=>{});
                   }
               }
           });
       }, err => {
           console.error("Erro no ValidationListener:", err);
       });
}

async function enviarParaValidacaoOnline(missaoId, titulo) {
    const dataUrl = _getFoto(missaoId);
    if (!dataUrl) {
        _mostrarToast('Nenhuma foto encontrada para enviar.', 'error');
        return;
    }

    const { db: _db, storage: _st, ok } = _getFirebase();
    if (!ok || !_db || !_st) {
        _mostrarToast('Conexão instável. Tente novamente.', 'error');
        return;
    }

    const studentName  = localStorage.getItem('monteUserName')  || 'Aluno';
    const studentEmail = localStorage.getItem('monteUserEmail') || 'anon@teste.com';
    
    _mostrarToast('📡 Enviando foto para o instrutor...', 'info');

    try {
        // Gera um nome único para a foto
        const fileName = `validacoes/${Date.now()}_${studentEmail.replace(/[^a-z0-9]/gi, '_')}.jpg`;
        const ref = _st.ref(fileName);
        
        // Upload para o Storage
        await ref.putString(dataUrl, 'data_url');
        const url = await ref.getDownloadURL();
        
        // Cria o documento na coleção "validacoes"
        await _db.collection('validacoes').add({
            alunoNome: studentName,
            alunoEmail: studentEmail,
            missaoId: missaoId,
            missaoTitulo: titulo,
            fotoUrl: url,
            status: 'pendente',
            timestamp: window.firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Marca estado local como aguardando validação
        let aguardando = JSON.parse(localStorage.getItem('mu_aguardando_validacao') || '[]');
        if (!aguardando.includes(missaoId)) {
            aguardando.push(missaoId);
            localStorage.setItem('mu_aguardando_validacao', JSON.stringify(aguardando));
        }

        _mostrarToast('✅ Foto enviada! Aguardando o Guilherme.', 'success');
        
        // Atualiza a tela de missões
        if (typeof window.renderizarDesafios === 'function') window.renderizarDesafios();
        
    } catch (e) {
        console.error('Erro ao enviar para validação:', e);
        _mostrarToast('Erro ao enviar foto. Tente a validação offline.', 'error');
    }
}

// Vincula os botões dos modais de foto estáticos
function _bindFotoModals() {
    // Preview
    document.getElementById('mfp-btn-usar')?.addEventListener('click',    () => usarFoto());
    document.getElementById('mfp-btn-refazer')?.addEventListener('click', () => refazerFoto());

    // Viewer
    document.getElementById('mfv-btn-aprovar')?.addEventListener('click', () => {
        const missaoId = _viewerMissaoId;   // captura ANTES de fechar (evita null)
        const titulo   = _viewerTitulo;
        _fecharFotoViewer();
        abrirModalPin(missaoId, titulo);
    });
    document.getElementById('mfv-btn-enviar-validacao')?.addEventListener('click', () => {
        const missaoId = _viewerMissaoId;
        const titulo   = _viewerTitulo;
        _fecharFotoViewer();
        enviarParaValidacaoOnline(missaoId, titulo);
    });
    document.getElementById('mfv-btn-excluir')?.addEventListener('click', () => excluirFotoMissao(_viewerMissaoId));
    document.getElementById('mfv-btn-fechar')?.addEventListener('click',  () => _fecharFotoViewer());

    // Briefing
    document.getElementById('mfb-btn-iniciar')?.addEventListener('click', () => _iniciarCamera());
    document.getElementById('mfb-btn-iniciar-galeria')?.addEventListener('click', () => _iniciarGaleria());
    document.getElementById('mfb-btn-fechar')?.addEventListener('click',  () => _fecharBriefing());
}

// ============================================================
// 3. HELPERS
// ============================================================
function _mostrarView(viewId) {
    document.querySelectorAll('[id^="view-"]').forEach(v => v.classList.add('hidden'));
    const t = document.getElementById(viewId);
    if (t) t.classList.remove('hidden');
}

function _txt(id, valor) {
    const el = document.getElementById(id);
    if (el) el.innerText = valor;
}

function _mostrarToast(msg, tipo = 'info') {
    let toast = document.getElementById('_toast_global');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = '_toast_global';
        Object.assign(toast.style, {
            position: 'fixed', bottom: '90px', left: '50%',
            transform: 'translateX(-50%)', padding: '10px 20px',
            borderRadius: '999px', fontSize: '11px', fontWeight: '800',
            zIndex: '9999', transition: 'opacity 0.4s', pointerEvents: 'none',
            maxWidth: '90vw', textAlign: 'center', letterSpacing: '0.08em',
            textTransform: 'uppercase', color: '#fff'
        });
        document.body.appendChild(toast);
    }
    toast.style.background = { success: '#16a34a', error: '#dc2626', info: '#4f46e5' }[tipo] || '#4f46e5';
    toast.innerText = msg;
    toast.style.opacity = '1';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { toast.style.opacity = '0'; }, 3500);
}

function _atualizarMissoes() {
    if (typeof window.renderizarDesafios === 'function') window.renderizarDesafios();
    if (window.lucide) lucide.createIcons();
}

/**
 * alternarChecklist — controla as abas Câmera / Smartphone / Vestuário
 * na seção Equipamentos. O ID corresponde ao sufixo das listas HTML:
 *   lista-camera | lista-celular | lista-vestuario
 */
function alternarChecklist(aba) {
    // Todas as listas e tabs possíveis
    const listas = ['camera', 'celular', 'vestuario'];

    listas.forEach(id => {
        const lista = document.getElementById(`lista-${id}`);
        const btn   = document.getElementById(`tab-${id}`);
        const isAtiva = (id === aba);

        if (lista) {
            if (isAtiva) {
                lista.classList.remove('hidden');
            } else {
                lista.classList.add('hidden');
            }
        }

        if (btn) {
            if (isAtiva) {
                btn.classList.add('bg-indigo-600', 'text-white');
                btn.classList.remove('text-zinc-400');
            } else {
                btn.classList.remove('bg-indigo-600', 'text-white');
                btn.classList.add('text-zinc-400');
            }
        }
    });
}
// Expõe globalmente para onclick nos botões HTML
window.alternarChecklist = alternarChecklist;

// ============================================================
// 4. AUTENTICAÇÃO
// ============================================================
async function fazerLogin() {
    const name     = document.getElementById('login-name')?.value?.trim();
    const email    = document.getElementById('login-email')?.value?.trim();
    const pass     = document.getElementById('login-password')?.value?.trim();
    const errorMsg = document.getElementById('login-error');
    const btn      = document.querySelector('[onclick="fazerLogin()"]');

    if (errorMsg) errorMsg.classList.add('hidden');

    if (!name || !email || !pass) {
        if (errorMsg) { errorMsg.innerText = 'Preencha todos os campos'; errorMsg.classList.remove('hidden'); }
        return;
    }

    if (btn) btn.disabled = true;

    // Helper: salva sessão e recarrega
    const _doLogin = (displayName) => {
        localStorage.setItem('monteAuth', 'true');
        localStorage.setItem('monteUserName', displayName || name);
        localStorage.setItem('monteUserEmail', email);
        location.reload();
    };

    if (db) {
        try {
            const docSnap = await db.collection('students').doc(email).get();

            if (docSnap.exists) {
                const data = docSnap.data();
                // Aceita a senha individual do aluno OU a senha mestra (fallback)
                if (data.password === pass || pass === MOCK_PASS) {
                    db.collection('students').doc(email).update({
                        lastSeen: window.firebase?.firestore.FieldValue.serverTimestamp() ?? null
                    }).catch(() => {});
                    _doLogin(data.name);
                } else {
                    if (errorMsg) { errorMsg.innerText = 'Senha incorreta'; errorMsg.classList.remove('hidden'); }
                    if (btn) btn.disabled = false;
                }
            } else {
                // Não pré-cadastrado: aceita com MOCK_PASS
                if (pass === MOCK_PASS) {
                    await db.collection('students').doc(email).set({
                        name, email, points: 0, password: MOCK_PASS,
                        lastSeen: window.firebase?.firestore.FieldValue.serverTimestamp() ?? null
                    }, { merge: true });
                    _doLogin(name);
                } else {
                    if (errorMsg) { errorMsg.innerText = 'Use a senha enviada pelo instrutor'; errorMsg.classList.remove('hidden'); }
                    if (btn) btn.disabled = false;
                }
            }
        } catch(e) {
            console.error('Login Firestore error:', e);
            // Fallback: qualquer falha de rede não bloqueia o aluno com MOCK_PASS
            if (pass === MOCK_PASS) { _doLogin(name); }
            else {
                if (errorMsg) { errorMsg.innerText = 'Erro de conexão — tente novamente'; errorMsg.classList.remove('hidden'); }
                if (btn) btn.disabled = false;
            }
        }
    } else {
        // Sem Firebase: login simples com MOCK_PASS
        if (pass === MOCK_PASS) { _doLogin(name); }
        else {
            if (errorMsg) { errorMsg.innerText = 'Senha incorreta'; errorMsg.classList.remove('hidden'); }
        }
    }
}

function fazerLogout() {
    localStorage.removeItem('monteAuth');
    location.reload();
}

// ============================================================
// 5. INICIALIZAÇÃO DO HUB
// ============================================================
function initHubUI() {
    console.log("🛠️ initHubUI() v7.6");
    _mostrarSubview('geral');
    atualizarCountdownBocaina();
    renderizarLuaHome();
    ativarClima(); // Auto-dispara GPS + API real ao carregar a Home
    setTimeout(_atualizarMissoes, 300);
    if (window.lucide) lucide.createIcons();
}

// ============================================================
// 6. NAVEGAÇÃO
// ============================================================

function alternarAulasSubAba(abaId) {
    // Esconde todas as seções
    document.querySelectorAll('.aulas-content-section').forEach(el => el.classList.remove('active'));
    // Mostra a selecionada
    const target = document.getElementById(`aulas-${abaId}`);
    if (target) target.classList.add('active');

    // Atualiza botões
    document.querySelectorAll('.aulas-tab-btn').forEach(btn => {
        const isAtivo = btn.id === `btn-aulas-${abaId}`;
        btn.classList.toggle('active', isAtivo);
    });

    if (window.lucide) lucide.createIcons();
}

function toggleGlossario(cardId) {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.classList.toggle('expanded');
}

function mudarSubAba(abaId) {
    console.log(`🚀 Mudando para aba: ${abaId}`);
    _mostrarSubview(abaId);
    
    // Scroll para o topo para garantir visibilidade do novo conteúdo
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function _mostrarSubview(subAbaId) {
    document.querySelectorAll('[id^="subview-"]').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(`subview-${subAbaId}`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('[id^="tab-nav-"]').forEach(btn => {
        const ativo = btn.id === `tab-nav-${subAbaId}`;
        btn.className = ativo
            ? "flex-shrink-0 w-24 flex flex-col items-center justify-center p-2 py-3 rounded-xl bg-indigo-600 text-white transition-all shadow-md shadow-indigo-900/50"
            : "flex-shrink-0 w-24 flex flex-col items-center justify-center p-2 py-3 rounded-xl bg-black/60 border border-white/10 text-zinc-400 hover:text-white backdrop-blur-md transition-all";
    });

    if (subAbaId === 'clima')      carregarClima();
    if (subAbaId === 'desafios')   _atualizarMissoes();
    if (subAbaId === 'observacao' && typeof window.initMessier === 'function') window.initMessier();
}

// ============================================================
// 7. CLIMA
// ============================================================
function ativarClima() {
    const btn = document.getElementById('btn-ativar-clima');
    if (btn) { btn.innerText = '⏳ Aguardando GPS...'; btn.disabled = true; }

    if (!navigator.geolocation) {
        ultimaLocalizacao = LOC_BOCAINA;
        carregarClima();
        if (btn) { btn.innerText = '📍 Bocaina (fixo)'; btn.disabled = false; }
        return;
    }

    const fallback = setTimeout(() => {
        ultimaLocalizacao = LOC_BOCAINA;
        carregarClima();
        if (btn) { btn.innerText = '📍 Bocaina (fixo)'; btn.disabled = false; }
    }, 2000);

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            clearTimeout(fallback);
            ultimaLocalizacao = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            localStorage.setItem('lastGPS', JSON.stringify(ultimaLocalizacao));
            carregarClima();
            if (btn) { btn.innerText = '🛰️ GPS Ativo'; btn.disabled = false; }
        },
        () => {
            clearTimeout(fallback);
            ultimaLocalizacao = LOC_BOCAINA;
            carregarClima();
            if (btn) { btn.innerText = '📍 Bocaina (fixo)'; btn.disabled = false; }
        },
        { timeout: 2000, enableHighAccuracy: true, maximumAge: 60000 }
    );
}

// Traduz fase lunar do inglês (wttr.in) para PT-BR + emoji
function _atualizarFaseLuaDoAPI(phaseEN, iluminacao, moonrise, moonset) {
    const mapa = {
        'New Moon':        { e: '🌑', n: 'Lua Nova',          t: '⭐ Ótimo! Sem luar — janela perfeita para Via Láctea.', s: 95 },
        'Waxing Crescent': { e: '🌒', n: 'Crescente',          t: '🔍 Luar fraco. Fotografe antes da Lua nascer.', s: 80 },
        'First Quarter':   { e: '🌓', n: 'Quarto Crescente',   t: '⚠️ Luar moderado. Use o ocidente do céu.', s: 50 },
        'Waxing Gibbous':  { e: '🌔', n: 'Crescente Gibosa',   t: '⚠️ Luar intenso. Foque nas 2°–5° da manhã.', s: 20 },
        'Full Moon':       { e: '🌕', n: 'Lua Cheia',          t: '❌ Lua Cheia. Explore silhuetas e cenas noturnas.', s: 0 },
        'Waning Gibbous':  { e: '🌖', n: 'Minguante Gibosa',   t: '⚠️ Lua não sobe cedo. Aproveite antes das 23h.', s: 20 },
        'Last Quarter':    { e: '🌗', n: 'Quarto Minguante',   t: '🔍 Surge tarde. Fotografe entre 20h e 23h.', s: 50 },
        'Waning Crescent': { e: '🌘', n: 'Minguante',          t: '⭐ Quase Lua Nova. Janela excelente!', s: 80 },
    };
    const fase = mapa[phaseEN] || { e: '🌕', n: phaseEN, t: '', s: 0 };

    const label   = document.getElementById('moon-phase-label');
    const tipEl   = document.getElementById('moon-tip-text');
    const container = document.getElementById('moon-icon-container');

    if (label) label.innerText = `${fase.e} ${fase.n}${iluminacao ? ' · ' + iluminacao + '%' : ''}`;
    if (tipEl) tipEl.innerText = fase.t;
    if (container) {
        container.innerHTML = '';
        container.style.cssText = [
            'width:120px','height:120px',
            'display:flex','align-items:center','justify-content:center',
            'font-size:96px','line-height:1',
            'filter:drop-shadow(0 0 22px rgba(255,255,180,0.65)) drop-shadow(0 0 50px rgba(200,200,80,0.35))',
            'animation:moonPulse 4s ease-in-out infinite',
        ].join(';');
        const span = document.createElement('span');
        span.textContent = fase.e;
        span.setAttribute('aria-label', fase.n);
        container.appendChild(span);
    }
    
    // Atualização Especial para a nova Aba Lua
    const luaPhaseName = document.getElementById('lua-phase-name');
    const luaIllum = document.getElementById('lua-illumination');
    const luaRise = document.getElementById('lua-moonrise');
    const luaSet = document.getElementById('lua-moonset');
    const luaShadow = document.getElementById('moon-shadow-overlay');

    if (luaPhaseName) luaPhaseName.innerText = fase.n;
    if (luaIllum) luaIllum.innerText = (iluminacao || '0') + '%';
    if (luaRise) luaRise.innerText = moonrise || '--:--';
    if (luaSet) luaSet.innerText = moonset || '--:--';

    // Truque CSS para escurecer a Lua dinamicamente com base na iluminação
    if (luaShadow) {
        const iPCT = parseInt(iluminacao, 10) || 100;
        const escurecimento = 100 - iPCT; // Quanto da Lua é sombra (0 a 100)
        
        let direcao = '90deg'; // Crescente cresce da direita para a esquerda usualmente (depende do hemisfério real, mas para UX simplificamos)
        if (phaseEN.toLowerCase().includes('waning') || phaseEN.toLowerCase().includes('last')) {
            direcao = '270deg'; // Minguante mingua do outro lado
        }

        // Criamos um gradiente forte para simular a parte escura da lua
        const stopSombra = escurecimento - 10;
        const stopLuz = escurecimento + 10;
        
        if (escurecimento <= 5) {
            luaShadow.style.background = 'transparent'; // Lua Cheia
        } else if (escurecimento >= 95) {
            luaShadow.style.background = 'rgba(0,0,0,0.95)'; // Lua Nova
        } else {
            luaShadow.style.background = `linear-gradient(${direcao}, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.95) ${stopSombra}%, transparent ${stopLuz}%, transparent 100%)`;
        }
    }

    console.log(`🌕 Fase lunar (API): ${phaseEN} → ${fase.n}, iluminação: ${iluminacao}%`);
}

// Popula indicadores comuns de clima (aba + home card)
function _popularUIClima({ temp, sensacao, vento, nuvens, chuva, dirVento, viab, horasNuvens }) {
    _txt('tempVal',     `${temp}°`);
    _txt('sensacaoVal', `Sens: ${sensacao}°`);
    _txt('windVal',     `${vento}`);
    _txt('cloudVal',    `${nuvens}%`);
    _txt('rainVal',     `${chuva}%`);

    const arrow = document.getElementById('windDirArrow');
    if (arrow && dirVento != null) {
        const dirs = ['N','NE','L','SE','S','SO','O','NO'];
        arrow.innerText = dirs[Math.round(dirVento / 45) % 8];
    }

    cloudCover = nuvens;
    const viabEl    = document.getElementById('astro-viability-pct');
    const viabBar   = document.getElementById('astro-viability-bar');
    const viabText  = document.getElementById('astro-viability-text');
    if (viabEl)   viabEl.innerText   = `${viab}%`;
    if (viabBar)  { viabBar.style.width = `${viab}%`; viabBar.style.background = viab >= 70 ? '#4f46e5' : viab >= 40 ? '#0891b2' : '#b45309'; }
    if (viabText) viabText.innerText =
        viab >= 70 ? '⭐ Excelente — céu limpo para astrofoto!' :
        viab >= 40 ? '🌤️ Condição razoável — algumas nuvens' :
                     '🔴 Céu Obstruído / Janela Curta — +60% cobertura';


    const alertEl = document.getElementById('clima-alert');
    if (alertEl) {
        if      (nuvens < 20)  alertEl.innerText = '✅ Céu excepcional! Via Láctea com brilho máximo.';
        else if (nuvens < 40)  alertEl.innerText = '⚠️ Poucas nuvens. Busque janelas entre 0h e 4h.';
        else if (nuvens < 60)  alertEl.innerText = '⚠️ Nuvens parciais. Oriente-se para o zenite.';
        else                   alertEl.innerText = '🔴 Céu Obstruído / Janela Curta. +60% de cobertura — foque em técnicas e revisão por enquanto.';
    }

    // Card Home
    const hubTemp = document.getElementById('hub-temp-val');
    if (hubTemp) hubTemp.innerText = `${temp}`;

    const cloudFrac = nuvens / 100;
    [['high', 0.3], ['mid', 0.5], ['low', 0.2]].forEach(([k, w]) => {
        const pct  = Math.round(cloudFrac * w * 100);
        const fill = document.getElementById(`sky-${k}-fill`);
        const val  = document.getElementById(`sky-${k}-val`);
        const cor  = pct < 20 ? '#4f46e5' : pct < 50 ? '#0891b2' : '#b45309';
        if (fill) { fill.style.width = `${pct}%`; fill.style.background = cor; }
        if (val)  val.innerText = `${pct}%`;
    });

    const visVal = document.getElementById('atmos-vis-val');
    if (visVal) visVal.innerText = nuvens < 20 ? '>20km' : nuvens < 60 ? '~10km' : '<5km';

    // Gráfico noturno (se horas disponíveis)
    if (horasNuvens && horasNuvens.length) {
        const labels = ['18h','19h','20h','21h','22h','23h','0h','1h','2h','3h','4h','5h'];
        const chartEl = document.getElementById('janela-noturna-chart');
        if (chartEl) {
            chartEl.innerHTML = horasNuvens.slice(18, 30).map((n, i) => {
                const h   = Math.max(4, Math.round((1 - n / 100) * 56));
                const cor = n < 20 ? '#818cf8' : n < 45 ? '#06b6d4' : '#92400e';
                return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;background:${cor};height:${h}px;border-radius:3px 3px 0 0;"></div><span style="font-size:7px;color:#6b7280;font-family:monospace">${labels[i]}</span></div>`;
            }).join('');
            const footerEl  = document.getElementById('janela-noturna-footer');
            const slice     = horasNuvens.slice(18, 30);
            const melhorIdx = slice.indexOf(Math.min(...slice));
            if (footerEl) footerEl.innerHTML = `<p class="text-[8px] text-indigo-400 font-bold">Melhor janela: ~${labels[melhorIdx] || '?'}</p>`;
            const janelaEl = document.getElementById('hub-janela-otima');
            if (janelaEl) janelaEl.innerText = `Janela: ${labels[melhorIdx] || '?'} (${viab}% limpeza)`;
        }
    }
}

async function carregarClima() {
    const loadingEl = document.getElementById('loading-clima');
    const dadosEl   = document.getElementById('dados-clima');
    if (loadingEl) loadingEl.style.display = 'flex';
    if (dadosEl)   dadosEl.classList.add('hidden');

    const { lat, lng } = ultimaLocalizacao;

    // ==========================================================
    // FONTE PRIMÁRIA: wttr.in — retorna clima + fase lunar real
    // Sem chave de API, CORS habilitado, gratuito
    // ==========================================================
    const ctrl1 = new AbortController();
    const t1 = setTimeout(() => ctrl1.abort(), 8000);
    try {
        const wttrUrl = `https://wttr.in/${lat},${lng}?format=j1`;
        const resp = await fetch(wttrUrl, { signal: ctrl1.signal });
        clearTimeout(t1);
        if (!resp.ok) throw new Error(`wttr HTTP ${resp.status}`);
        const data = await resp.json();

        const cc    = data.current_condition[0];
        const astro = data.weather?.[0]?.astronomy?.[0];
        const hourly = data.weather?.[0]?.hourly || [];
        const h24 = new Array(24).fill(0);

        // Normaliza wttr (8 blocos de 3h) para 24h (0..23)
        hourly.forEach((h, idx) => {
            const val = parseInt(h.cloudcover, 10);
            for(let i=0; i<3; i++) {
                const hIdx = (idx * 3) + i;
                if(hIdx < 24) h24[hIdx] = val;
            }
        });

        const temp    = Math.round(parseFloat(cc.temp_C));
        const sensacao= Math.round(parseFloat(cc.FeelsLikeC));
        const vento   = Math.round(parseFloat(cc.windspeedKmph));
        const nuvens  = parseInt(cc.cloudcover, 10);
        const chuva   = parseInt(cc.chanceofrain || cc.precipMM || 0, 10);
        const viab    = Math.max(0, 100 - nuvens);

        console.log(`🌡️ wttr.in: ${temp}°C, vento ${vento}km/h, nuvens ${nuvens}% — coords ${lat.toFixed(4)},${lng.toFixed(4)}`);

        _popularUIClima({ temp, sensacao, vento, nuvens, chuva, dirVento: null, viab, horasNuvens: h24 });

        // Fase lunar real do wttr.in
        if (astro?.moon_phase) {
            _atualizarFaseLuaDoAPI(astro.moon_phase, astro.moon_illumination, astro.moonrise, astro.moonset);
        }

        if (loadingEl) loadingEl.style.display = 'none';
        if (dadosEl)   dadosEl.classList.remove('hidden');
        return; // ← sucesso, não precisa do fallback
    } catch (e1) {
        clearTimeout(t1);
        console.warn('wttr.in falhou, tentando Open-Meteo:', e1.message);
    }

    // ==========================================================
    // FALLBACK 1: Open-Meteo — só clima, sem fase lunar
    // ==========================================================
    const ctrl2 = new AbortController();
    const t2 = setTimeout(() => ctrl2.abort(), 6000);
    try {
        const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
            `&current=temperature_2m,apparent_temperature,cloud_cover,relative_humidity_2m,wind_speed_10m,wind_direction_10m` +
            `&daily=precipitation_probability_max` +
            `&hourly=cloud_cover&timezone=auto&forecast_days=1`;
        const resp2 = await fetch(omUrl, { signal: ctrl2.signal });
        clearTimeout(t2);
        if (!resp2.ok) throw new Error(`Open-Meteo HTTP ${resp2.status}`);
        const d2 = await resp2.json();
        const c = d2.current;

        const temp    = Math.round(c.temperature_2m);
        const sensacao= Math.round(c.apparent_temperature ?? c.temperature_2m);
        const vento   = Math.round(c.wind_speed_10m);
        const nuvens  = c.cloud_cover;
        const chuva   = d2.daily?.precipitation_probability_max?.[0] ?? 0;
        const viab    = Math.max(0, 100 - nuvens);

        console.log(`🌡️ Open-Meteo: ${temp}°C, vento ${vento}km/h, nuvens ${nuvens}%`);
        _popularUIClima({ temp, sensacao, vento, nuvens, chuva,
            dirVento: c.wind_direction_10m, viab,
            horasNuvens: d2.hourly?.cloud_cover || [] });

        if (loadingEl) loadingEl.style.display = 'none';
        if (dadosEl)   dadosEl.classList.remove('hidden');
        return;
    } catch (e2) {
        clearTimeout(t2);
        console.warn('Open-Meteo também falhou, usando fallback estático:', e2.message);
    }

    // ==========================================================
    // FALLBACK 2: Dados estáticos (offline total)
    // ==========================================================
    _popularUIClima({ temp: 12, sensacao: 10, vento: 8, nuvens: 15, chuva: 5,
        dirVento: null, viab: 85, horasNuvens: [] });
    const alertEl = document.getElementById('clima-alert');
    if (alertEl) alertEl.innerText = '📡 Offline — exibindo estimativa para Serra da Bocaina.';
    if (loadingEl) loadingEl.style.display = 'none';
    if (dadosEl)   dadosEl.classList.remove('hidden');
}

// ============================================================
// 8. FLUXO DE MISSÃO COM FOTO (Etapas 1 e 2)
// ============================================================

/**
 * handleMissaoClick — ponto de entrada para missões regulares (não sensor)
 * Sem foto  → abre briefing
 * Com foto  → abre viewer (instrutor valida)
 * Concluída → toast
 */
function handleMissaoClick(missaoId, tituloEncoded) {
    if (window.gamificationState?.concluidas?.includes(missaoId)) {
        _mostrarToast("✅ Missão já concluída!", 'success');
        return;
    }

    const titulo = decodeURIComponent(tituloEncoded);

    if (_getFoto(missaoId)) {
        // ETAPA 2 — Instrutor analisa
        _abrirFotoViewer(missaoId, titulo);
    } else {
        // ETAPA 1 — Briefing antes da câmera
        _abrirBriefing(missaoId, titulo);
    }
}

// ── BRIEFING ────────────────────────────────────────────────

// Estado do briefing (missão pendente de captura)
let _briefingMissaoId       = null;
let _briefingTituloEncoded  = null;

function _abrirBriefing(missaoId, titulo) {
    _briefingMissaoId      = missaoId;
    _briefingTituloEncoded = encodeURIComponent(titulo);

    // Busca dados da missão
    let missao = null;
    (window.missoesGamificacao || []).forEach(mod => {
        mod.missoes.forEach(m => { if (m.id === missaoId) missao = m; });
    });

    const desc = missao?.desc || 'Fotografe o que é pedido na missão.';
    const pts  = missao?.pts  || 0;

    _txt('mfb-titulo', titulo);
    _txt('mfb-pts',    `+${pts} pontos`);
    _txt('mfb-desc',   desc);

    const modal = document.getElementById('modal-foto-briefing');
    if (modal) modal.style.display = 'flex';
}

function _fecharBriefing() {
    const modal = document.getElementById('modal-foto-briefing');
    if (modal) modal.style.display = 'none';
}

function _iniciarCamera() {
    _fecharBriefing();
    setTimeout(() => {
        const input = document.getElementById('_camera_input');
        if (!input) { _mostrarToast("Câmera não disponível", 'error'); return; }
        input.setAttribute('capture', 'environment'); // Força a câmera traseira direta novamente
        input.dataset.missaoId = _briefingMissaoId;
        input.dataset.titulo   = _briefingTituloEncoded;
        input.value = '';       // permite re-captura do mesmo arquivo
        input.click();
    }, 80); // pequeno delay para o modal sumir antes do picker abrir
}

function _iniciarGaleria() {
    _fecharBriefing();
    setTimeout(() => {
        const input = document.getElementById('_camera_input');
        if (!input) { _mostrarToast("Câmera/Galeria não disponível", 'error'); return; }
        input.removeAttribute('capture'); // Remove force camera para o OS oferecer a galeria/Expert RAW
        input.dataset.missaoId = _briefingMissaoId;
        input.dataset.titulo   = _briefingTituloEncoded;
        input.value = '';
        input.click();
    }, 80);
}

// ── CÂMERA & PREVIEW ────────────────────────────────────────

function _onCameraCapture(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    _previewMissaoId = event.target.dataset.missaoId;
    const tituloEnc  = event.target.dataset.titulo || '';
    // Reset input imediatamente para permitir re-captura
    event.target.value = '';

    const reader = new FileReader();
    reader.onload = (rawEvt) => {
        const titulo    = decodeURIComponent(tituloEnc);
        const rawData   = rawEvt.target.result;

        // ── Comprime via canvas (JPEG 50%) antes de salvar ──
        // Evita estouro do localStorage (limite ~5MB por domínio)
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            // Reduz resolução se muito grande (max 1280px)
            const MAX = 1280;
            let w = img.width, h = img.height;
            if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
            if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }
            canvas.width  = w;
            canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL('image/jpeg', 0.5);

            // Guarda versão comprimida em sessionStorage (preview em memória)
            // e em localStorage (persistência por missão)
            try {
                sessionStorage.setItem('_previewDataUrl', compressed);
            } catch(e) { /* session pode falhar em modo privado */ }

            // Preenche modal estático de preview
            const imgEl = document.getElementById('mfp-img');
            const titEl = document.getElementById('mfp-titulo');
            if (imgEl) { imgEl.src = compressed; imgEl.dataset.dataUrl = compressed; }
            if (titEl) titEl.innerText = titulo;

            // Exibe modal preview
            const modal = document.getElementById('modal-foto-preview');
            if (modal) modal.style.display = 'flex';
        };
        img.src = rawData;
    };
    reader.readAsDataURL(file);
}

function usarFoto() {
    const imgEl    = document.getElementById('mfp-img');
    const dataUrl  = imgEl?.dataset?.dataUrl || imgEl?.src;
    const missaoId = _previewMissaoId;
    const titulo   = document.getElementById('mfp-titulo')?.innerText || 'Missão';

    // SEMPRE fecha o modal primeiro (evita ficar preso na tela)
    const modal = document.getElementById('modal-foto-preview');
    if (modal) modal.style.display = 'none';
    if (imgEl) { imgEl.src = ''; delete imgEl.dataset.dataUrl; }
    _previewMissaoId = null;

    if (!missaoId || !dataUrl || dataUrl === window.location.href) {
        _mostrarToast('Erro ao salvar foto. Tente novamente.', 'error');
        // Volta para a lista mesmo assim
        _mostrarSubview('desafios');
        _atualizarMissoes();
        window.scrollTo(0, 0);
        return;
    }

    // 1. Persiste foto — chave INDIVIDUAL por missão (sem risco de sobrescrita)
    try {
        _setFoto(missaoId, dataUrl);
        console.log(`📸 Foto salva [${FOTO_PREFIX}${missaoId}] — ${Math.round(dataUrl.length/1024)}KB`);
    } catch (storageErr) {
        console.warn('⚠️ localStorage cheio. Foto não persistida:', storageErr);
        _mostrarToast('⚠️ Armazenamento cheio. Use fotos menores.', 'error');
        _mostrarSubview('desafios');
        _atualizarMissoes();
        window.scrollTo(0, 0);
        return;
    }

    // 2. Navega para lista, atualiza estado e rola para o topo
    _mostrarSubview('desafios');
    _atualizarMissoes();
    window.scrollTo(0, 0);

    // 3. Envia para validação online automaticamente
    enviarParaValidacaoOnline(missaoId, titulo);
}

function refazerFoto() {
    const modal = document.getElementById('modal-foto-preview');
    if (modal) modal.style.display = 'none';

    // Limpa imagem
    const imgEl = document.getElementById('mfp-img');
    if (imgEl) { imgEl.src = ''; delete imgEl.dataset.dataUrl; }

    // Reabre câmera
    const savedId  = _previewMissaoId;
    const input    = document.getElementById('_camera_input');
    if (input && savedId) {
        input.dataset.missaoId = savedId;
        input.value = '';
        setTimeout(() => input.click(), 80);
    }
}

// ── VIEWER (Instrutor) ──────────────────────────────────────

function _abrirFotoViewer(missaoId, titulo) {
    _viewerMissaoId = missaoId;
    _viewerTitulo   = titulo;

    const dataUrl = _getFoto(missaoId);
    if (!dataUrl) { _mostrarToast('Foto não encontrada.', 'error'); return; }

    const imgEl  = document.getElementById('mfv-img');
    const titEl  = document.getElementById('mfv-titulo');
    if (imgEl) imgEl.src       = dataUrl;
    if (titEl) titEl.innerText = titulo;

    const modal = document.getElementById('modal-foto-viewer');
    if (modal) modal.style.display = 'flex';
}

function _fecharFotoViewer() {
    const modal = document.getElementById('modal-foto-viewer');
    if (modal) modal.style.display = 'none';

    // Limpa src para liberar memória do base64
    const imgEl = document.getElementById('mfv-img');
    if (imgEl) imgEl.src = '';

    _viewerMissaoId = null;
    _viewerTitulo   = null;
}

function excluirFotoMissao(missaoId) {
    if (!missaoId) missaoId = _viewerMissaoId;
    _delFoto(missaoId);
    _fecharFotoViewer();
    _mostrarSubview('desafios');
    _atualizarMissoes();
    window.scrollTo(0, 0);
    _mostrarToast('Foto removida. Você pode tirar outra.', 'info');
}

/** Utilitário exportado para gami2.js verificar estado da foto */
function temFotoSalva(missaoId) {
    return !!_getFoto(missaoId);
}

// ============================================================
// 9. MISSÕES SENSOR — fluxo: monitorar → executado → pendente → PIN
// ============================================================
const SENSOR_CONFIG = {
    "m5-1": { tipo: "acelerometro", titulo: "Nivelamento do Tripé",    icon: "📐", limiarGraus: 3   },
    "m5-2": { tipo: "magnetometro", titulo: "Apontamento: Cruzeiro do Sul", icon: "🧭", azimutAlvo: 180, tolerancia: 20 },
    "m5-3": { tipo: "estabilidade", titulo: "Estabilidade de Captura", icon: "⏱️", duracaoSeg: 10  },
    "m5-4": { tipo: "bateria",      titulo: "Gestão de Bateria",       icon: "🔋", minPct: 30       },
    // Futuras missões celestiais (descomentar em gami2.js quando pronto):
    // "m6-1": { tipo: "magnetometro", titulo: "Cruzeiro do Sul",    icon: "✨", azimutAlvo: 180, tolerancia: 15 },
    // "m6-2": { tipo: "magnetometro", titulo: "Apontar para Júpiter", icon: "🪐", azimutAlvo: 220, tolerancia: 10 },
};

function abrirSensorMission(missaoId) {
    if (window.gamificationState?.concluidas?.includes(missaoId)) {
        _mostrarToast("✅ Missão já validada!", 'success'); return;
    }
    const cfg = SENSOR_CONFIG[missaoId];
    if (!cfg) { if (typeof window.toggleMissao === 'function') window.toggleMissao(missaoId); return; }
    
    sensorMissaoAtiva      = missaoId;
    sensorObjetivoAtingido = false;
    _abrirModalSensor(cfg);
}

function _abrirModalSensor(cfg) {
    _pararSensores();
    let modal = document.getElementById('_modal_sensor');
    if (!modal) { 
        modal = document.createElement('div'); 
        modal.id = '_modal_sensor'; 
        document.body.appendChild(modal); 
    }

    modal.className = "fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl transition-all duration-300";
    modal.style.display = 'flex';
    
    modal.innerHTML = `
        <div id="_sensor_card" class="bg-[#08080c] border border-cyan-500/30 rounded-3xl w-full max-w-sm p-8 text-center shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden group">
            <!-- Glitch background effect -->
            <div class="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none"></div>
            
            <div class="relative z-10">
                <div class="mb-4 transform group-hover:scale-110 transition-transform duration-500">
                    <span class="text-5xl">${cfg.icon}</span>
                </div>
                
                <p class="text-[10px] font-black text-cyan-500 uppercase tracking-[0.3em] mb-1">Sensor Protocol</p>
                <h3 class="text-lg font-black text-white uppercase tracking-tight mb-6">${cfg.titulo}</h3>

                <div id="_sensor_display" class="bg-black/50 border border-white/5 rounded-2xl p-6 mb-6 backdrop-blur-md relative overflow-hidden">
                    <div id="_sensor_valor" class="text-5xl font-black text-cyan-400 font-mono tracking-tighter transition-all duration-300">---</div>
                    <div id="_sensor_status" class="text-[10px] text-zinc-500 mt-3 font-bold uppercase tracking-wider min-height-[16px]">Inicializando...</div>
                    
                    <div class="mt-5 bg-zinc-900/50 rounded-full h-2 overflow-hidden border border-white/5 p-[1px]">
                        <div id="_sensor_barra" class="h-full w-0 bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(34,211,238,0.5)]"></div>
                    </div>
                </div>

                <div id="_sensor_success_box" class="hidden animate-in fade-in zoom-in duration-500 mb-6">
                    <div class="bg-green-500/10 border border-green-500/30 rounded-2xl p-4">
                        <div class="flex items-center justify-center gap-2 text-green-400 mb-1">
                            <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                            <span class="text-[10px] font-black uppercase tracking-widest">Executado com Sucesso</span>
                        </div>
                        <p class="text-[9px] text-zinc-400">Objetivo atingido! Chame o instrutor para validar seu PIN.</p>
                    </div>
                </div>

                <!-- Botão de Permissão (iOS/Sensors) -->
                <div id="_sensor_permission_box" class="hidden mb-6">
                    <button onclick="solicitarPermissaoSensores()" class="w-full py-4 bg-cyan-600/20 text-cyan-400 border border-cyan-500/40 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-cyan-600/30 transition active:scale-95">
                        <i data-lucide="shield-check" class="inline w-4 h-4 mr-2"></i> Ativar Sensores
                    </button>
                    <p class="text-[8px] text-zinc-600 mt-2 uppercase font-bold tracking-widest">Acesso ao hardware necessário</p>
                </div>

                <div class="flex gap-3">
                    <button onclick="fecharModalSensor()" class="flex-1 py-4 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:text-white hover:border-zinc-700 transition">
                        Cancelar
                    </button>
                    <button id="_sensor_btn_ok" onclick="_confirmarSensorExecutado()" disabled
                        class="flex-[2] py-4 bg-zinc-800 border border-zinc-700 text-zinc-600 rounded-2xl font-black uppercase text-[10px] tracking-widest cursor-not-allowed opacity-50 transition-all duration-300">
                        Validar no Hub
                    </button>
                </div>
            </div>
        </div>
    `;

    if (window.lucide) lucide.createIcons();

    // Lógica de permissão p/ iOS
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        document.getElementById('_sensor_permission_box').classList.remove('hidden');
        document.getElementById('_sensor_display').classList.add('opacity-30', 'grayscale');
        document.getElementById('_sensor_status').innerText = "Aguardando Permissão";
    } else {
        _iniciarFluxoSensores(cfg);
    }
}

function solicitarPermissaoSensores() {
    DeviceOrientationEvent.requestPermission()
        .then(response => {
            if (response == 'granted') {
                document.getElementById('_sensor_permission_box').classList.add('hidden');
                document.getElementById('_sensor_display').classList.remove('opacity-30', 'grayscale');
                const cfg = SENSOR_CONFIG[sensorMissaoAtiva];
                if (cfg) _iniciarFluxoSensores(cfg);
            }
        })
        .catch(console.error);
}

function _iniciarFluxoSensores(cfg) {
    const modal = document.getElementById('_modal_sensor');
    if (modal) {
        modal.classList.add('sensor-active-glow');
    }

    if      (cfg.tipo === 'acelerometro')  _iniciarAcelerometro(cfg.limiarGraus);
    else if (cfg.tipo === 'magnetometro')  _iniciarMagnetometro(cfg.azimutAlvo, cfg.tolerancia);
    else if (cfg.tipo === 'estabilidade')  _iniciarEstabilidade(cfg.duracaoSeg);
    else if (cfg.tipo === 'bateria')       _verificarBateria(cfg.minPct);
}

function _marcarObjetivoAtingido() {
    if (sensorObjetivoAtingido) return;
    sensorObjetivoAtingido = true;
    
    const card    = document.getElementById('_sensor_card');
    const display = document.getElementById('_sensor_display');
    const valor   = document.getElementById('_sensor_valor');
    const status  = document.getElementById('_sensor_status');
    const barra   = document.getElementById('_sensor_barra');
    const success = document.getElementById('_sensor_success_box');
    const btnOk   = document.getElementById('_sensor_btn_ok');
    
    if (card)    { 
        card.classList.remove('border-cyan-500/30'); 
        card.classList.add('border-green-500/50', 'success-glow-animation'); 
    }
    if (display) { 
        display.classList.remove('border-white/5'); 
        display.classList.add('border-green-500/30', 'bg-green-500/5'); 
    }
    if (valor)   { valor.classList.remove('text-cyan-400'); valor.classList.add('text-green-400'); }
    if (status)  { status.classList.remove('text-zinc-500'); status.classList.add('text-green-500'); status.innerText = "Objetivo Alcançado!"; }
    if (barra)   { barra.classList.remove('from-cyan-600', 'to-cyan-400'); barra.classList.add('from-green-600', 'to-green-400', 'shadow-[0_0_15px_rgba(74,222,128,0.5)]'); }
    if (success) success.classList.remove('hidden');
    
    if (btnOk) {
        btnOk.disabled = false;
        btnOk.className = "flex-[2] py-4 bg-green-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest cursor-pointer transition-all duration-300 shadow-[0_0_20px_rgba(22,163,74,0.4)] hover:bg-green-500 active:scale-95";
    }

    if (navigator.vibrate) navigator.vibrate([100, 50, 200]);
}

function _confirmarSensorExecutado() {
    if (!sensorObjetivoAtingido || !sensorMissaoAtiva) return;
    _pararSensores();
    const state = window.gamificationState;
    if (state && !state.pendentes.includes(sensorMissaoAtiva) && !state.concluidas.includes(sensorMissaoAtiva)) {
        state.pendentes.push(sensorMissaoAtiva);
        localStorage.setItem('bocainaGamification', JSON.stringify(state));
    }
    const modal = document.getElementById('_modal_sensor');
    if (modal) modal.style.display = 'none';
    sensorMissaoAtiva = null;
    _mostrarSubview('desafios');
    _atualizarMissoes();
    _mostrarToast("🎯 Missão executada! Chame o Guilherme para validar.", 'info');
}

function fecharModalSensor() {
    _pararSensores();
    const modal = document.getElementById('_modal_sensor');
    if (modal) modal.style.display = 'none';
    sensorMissaoAtiva = null;
}

function _pararSensores() {
    if (sensorListeners.deviceMotion)      { window.removeEventListener('devicemotion', sensorListeners.deviceMotion); delete sensorListeners.deviceMotion; }
    if (sensorListeners.deviceOrientation) { window.removeEventListener('deviceorientation', sensorListeners.deviceOrientation); delete sensorListeners.deviceOrientation; }
    if (sensorListeners.stabilityTimer)    { clearInterval(sensorListeners.stabilityTimer); delete sensorListeners.stabilityTimer; }
}

function _iniciarAcelerometro(limiarGraus) {
    const h = (e) => {
        const ax = e.accelerationIncludingGravity?.x||0, ay = e.accelerationIncludingGravity?.y||0;
        const graus = Math.round(Math.sqrt(ax*ax+ay*ay)*5.7), pct = Math.max(0,Math.min(100,100-(graus/15)*100)), ok = graus<=limiarGraus;
        const v=document.getElementById('_sensor_valor'),s=document.getElementById('_sensor_status'),b=document.getElementById('_sensor_barra');
        if(v){v.innerText=`${graus}°`;v.style.color=ok?'#4ade80':'#22d3ee';}
        if(s)s.innerText=ok?'✅ Nivelado!':`⚠️ Inclinação: ${graus}° — ajuste o tripé`;
        if(b){b.style.width=`${pct}%`;b.style.background=ok?'linear-gradient(90deg,#16a34a,#4ade80)':'linear-gradient(90deg,#06b6d4,#22d3ee)';}
        if(ok)_marcarObjetivoAtingido();
    };
    sensorListeners.deviceMotion = h; window.addEventListener('devicemotion', h);
}

function _iniciarMagnetometro(azimutAlvo, tolerancia) {
    const h = (e) => {
        const heading=e.webkitCompassHeading??e.alpha??0, diff=Math.abs(((heading-azimutAlvo)+180)%360-180), pct=Math.max(0,Math.min(100,100-(diff/90)*100)), ok=diff<=tolerancia;
        const v=document.getElementById('_sensor_valor'),s=document.getElementById('_sensor_status'),b=document.getElementById('_sensor_barra');
        if(v){v.innerText=`${Math.round(heading)}°`;v.style.color=ok?'#4ade80':'#22d3ee';}
        if(s)s.innerText=ok?'✅ Alinhado!':`⚠️ ${Math.round(diff)}° fora (alvo: ${azimutAlvo}°)`;
        if(b){b.style.width=`${pct}%`;b.style.background=ok?'linear-gradient(90deg,#16a34a,#4ade80)':'linear-gradient(90deg,#06b6d4,#22d3ee)';}
        if(ok)_marcarObjetivoAtingido();
    };
    sensorListeners.deviceOrientation = h; window.addEventListener('deviceorientation', h);
}

function _iniciarEstabilidade(duracaoSeg) {
    let segsEstavel=0, ultimoAx=0, ultimoAy=0, ultimoAz=0;
    const mh = (e) => {
        const ax=e.accelerationIncludingGravity?.x||0, ay=e.accelerationIncludingGravity?.y||0, az=e.accelerationIncludingGravity?.z||0;
        // Tolerância de ruído de sensor (0.3m/s²)
        if (Math.abs(ax-ultimoAx) > 0.3 || Math.abs(ay-ultimoAy) > 0.3 || Math.abs(az-ultimoAz) > 0.3) {
            segsEstavel = 0;
        }
        ultimoAx=ax; ultimoAy=ay; ultimoAz=az;
    };
    sensorListeners.deviceMotion = mh; window.addEventListener('devicemotion', mh);
    sensorListeners.stabilityTimer = setInterval(() => {
        segsEstavel++;
        const pct=Math.min(100,(segsEstavel/duracaoSeg)*100), ok=segsEstavel>=duracaoSeg;
        const v=document.getElementById('_sensor_valor'),s=document.getElementById('_sensor_status'),b=document.getElementById('_sensor_barra');
        if(v){v.innerText=`${segsEstavel}s`;v.style.color=ok?'#4ade80':'#22d3ee';}
        if(s)s.innerText=ok?'✅ Estabilidade confirmada!':`Aguardando... ${duracaoSeg-segsEstavel}s`;
        if(b){b.style.width=`${pct}%`;b.style.background=ok?'linear-gradient(90deg,#16a34a,#4ade80)':'linear-gradient(90deg,#06b6d4,#22d3ee)';}
        if(ok){_marcarObjetivoAtingido();clearInterval(sensorListeners.stabilityTimer);}
    },1000);
}

async function _verificarBateria(minPct) {
    try {
        if(navigator.getBattery){
            const bat=await navigator.getBattery(), pct=Math.round(bat.level*100), ok=pct>=minPct;
            const v=document.getElementById('_sensor_valor'),s=document.getElementById('_sensor_status'),b=document.getElementById('_sensor_barra');
            if(v){v.innerText=`${pct}%`;v.style.color=ok?'#4ade80':'#f87171';}
            if(s)s.innerText=ok?'✅ Bateria OK!':`⚠️ Abaixo de ${minPct}% — recarregue!`;
            if(b){b.style.width=`${pct}%`;b.style.background=ok?'linear-gradient(90deg,#16a34a,#4ade80)':'linear-gradient(90deg,#dc2626,#f87171)';}
            if(ok)_marcarObjetivoAtingido();
        }else{_marcarObjetivoAtingido();}
    }catch{_marcarObjetivoAtingido();}
}

// ============================================================
// 10. FILTROS
// ============================================================
function filtrarMissoes(filtro) {
    document.querySelectorAll('.mission-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filtro);
    });
    if (typeof window.renderizarDesafios === 'function') window.renderizarDesafios(filtro);
}

// ============================================================
// 11. MODAL PIN — teclado visual estilizado
// ============================================================
function abrirModalPin(missaoId, titulo) {
    currentMissaoPin = missaoId;
    pinBuffer = "";
    _txt('pin-modal-mission-title', titulo || "Missão em Campo");
    [0,1,2,3].forEach(i => {
        const dot = document.getElementById(`pin-dot-${i}`);
        if (dot) { dot.style.background = 'transparent'; dot.style.borderColor = 'rgba(99,102,241,0.4)'; }
    });
    const errEl = document.getElementById('pin-error-msg');
    if (errEl) errEl.classList.add('hidden');
    const modal = document.getElementById('modal-pin');
    if (modal) {
        modal.classList.remove('hidden');
        setTimeout(() => { const c = document.getElementById('modal-pin-content'); if (c) c.classList.remove('scale-95'); }, 50);
    }
}

function fecharModalPin() {
    const c = document.getElementById('modal-pin-content');
    if (c) c.classList.add('scale-95');
    setTimeout(() => { const m = document.getElementById('modal-pin'); if (m) m.classList.add('hidden'); }, 300);
    pinBuffer = "";
}

function pinInput(num) {
    if (pinBuffer.length >= 4) return;
    pinBuffer += num;
    const dot = document.getElementById(`pin-dot-${pinBuffer.length - 1}`);
    if (dot) { dot.style.background = '#6366f1'; dot.style.borderColor = '#6366f1'; }
    if (pinBuffer.length === 4) setTimeout(_validarPin, 200);
}

function pinDelete() {
    if (!pinBuffer.length) return;
    const dot = document.getElementById(`pin-dot-${pinBuffer.length - 1}`);
    if (dot) { dot.style.background = 'transparent'; dot.style.borderColor = 'rgba(99,102,241,0.4)'; }
    pinBuffer = pinBuffer.slice(0, -1);
}

function _validarPin() {
    // Agora aceita tanto o PIN mestre (2026) quanto o PIN dinâmico gerado pelo admin
    const isMasterPin = (pinBuffer === "2026"); // PIN_CORRETO original
    const isAdminPin  = (window.PIN_VALIDACAO_ADMIN && pinBuffer === window.PIN_VALIDACAO_ADMIN);

    if (isMasterPin || isAdminPin) {
        fecharModalPin();

        const missaoId = currentMissaoPin;
        if (missaoId) {
            // 1. Delega conclusão ao módulo gami2 (mesmo gamificationState)
            const ptsGanho = (typeof window.concluirMissao === 'function')
                ? window.concluirMissao(missaoId)
                : 0;

            // 2. Remove foto (se havia) — chave individual
            _delFoto(missaoId);

            // 3. Scroll ao topo e toast
            window.scrollTo(0, 0);
            _mostrarToast(`✨ +${ptsGanho || '?'} pts conquistados!`, 'success');
        }
    } else {
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        const errEl = document.getElementById('pin-error-msg');
        if (errEl) errEl.classList.remove('hidden');
        [0,1,2,3].forEach(i => {
            const dot = document.getElementById(`pin-dot-${i}`);
            if (dot) {
                dot.style.background = '#ef4444'; dot.style.borderColor = '#ef4444';
                setTimeout(() => { dot.style.background='transparent'; dot.style.borderColor='rgba(99,102,241,0.4)'; }, 600);
            }
        });
        pinBuffer = "";
        setTimeout(() => { const e=document.getElementById('pin-error-msg'); if(e) e.classList.add('hidden'); }, 2000);
    }
}

// ============================================================
// 12. MODAL REGRAS
// ============================================================
function abrirModalRegras() {
    const m = document.getElementById('modal-regras');
    if (!m) return;
    m.classList.remove('hidden');
    setTimeout(() => { const c = m.querySelector('[id$="-content"]'); if (c) c.classList.remove('scale-95'); }, 50);
}
function fecharModalRegras() {
    const m = document.getElementById('modal-regras');
    if (!m) return;
    const c = m.querySelector('[id$="-content"]');
    if (c) c.classList.add('scale-95');
    setTimeout(() => m.classList.add('hidden'), 300);
}

// ============================================================
// 13. DADOS DA HOME
// ============================================================
function atualizarCountdownBocaina() {
    const valEl   = document.getElementById('bocaina-status-value');
    const labelEl = document.getElementById('bocaina-status-label');
    if (!valEl) return;
    const diffMs = new Date("2026-06-12T16:00:00") - new Date();
    if (diffMs <= 0) { if (labelEl) labelEl.innerText = "STATUS"; valEl.innerText = "🔭 BOCAINA EM CURSO!"; return; }
    const dias  = Math.floor(diffMs / (1000*60*60*24));
    const horas = Math.floor((diffMs % (1000*60*60*24)) / (1000*60*60));
    if (labelEl) labelEl.innerText = "CONTAGEM REGRESSIVA";
    valEl.innerText = `FALTAM ${dias}d ${horas}h`;
}

// ============================================================
// 11. PROGRAMAÇÃO DINÂMICA
// ============================================================
let _agendaCache = null;

function _initAgendaListener() {
    if (!db) return;
    db.collection('settings').doc('agenda').onSnapshot(doc => {
        if (!doc.exists) return;
        _agendaCache = doc.data();
        _renderAgenda();
    }, err => console.error('Agenda Listener Error:', err));

    // Inicia o robô de lembretes a cada minuto
    setInterval(_checkAgendaReminders, 60000);
    _checkAgendaReminders(); // Executa uma vez no início
}

function _renderAgenda() {
    if (!_agendaCache || !_agendaCache.dias) return;

    const el = document.getElementById('bocaina-daily-agenda');
    const titleEl = document.getElementById('agenda-title');
    const dateLabel = document.getElementById('agenda-date-label');
    if (!el) return;

    // Pega data atual do celular (Formato YYYY-MM-DD)
    const agora = new Date();
    // Ajuste para fuso horário local (evita problemas de UTC virando a data cedo demais)
    const dLocal = agora.getDate().toString().padStart(2, '0');
    const mLocal = (agora.getMonth() + 1).toString().padStart(2, '0');
    const yLocal = agora.getFullYear();
    const hojeISO = `${yLocal}-${mLocal}-${dLocal}`;
    
    // Procura o dia correspondente ou usa o Dia 1 se não encontrar
    let diaAtual = _agendaCache.dias.find(d => d.dataISO === hojeISO);
    if (!diaAtual) diaAtual = _agendaCache.dias[0]; // Fallback dia 1

    if (!diaAtual) return;

    if (titleEl) titleEl.innerText = `Prog. ${diaAtual.titulo}`;
    if (dateLabel) {
        if (diaAtual.dataISO) {
            const [y, m, d] = diaAtual.dataISO.split('-');
            dateLabel.innerText = `${d}/${m}/${y.substring(2)}`;
        } else {
            dateLabel.innerText = '--/--/--';
        }
    }

    if (!diaAtual.atividades || diaAtual.atividades.length === 0) {
        el.innerHTML = `<li class="text-zinc-500 text-[10px] text-center py-4">Nenhuma atividade para hoje</li>`;
        return;
    }

    // Ordena por hora
    const sorted = [...diaAtual.atividades].sort((a, b) => a.hora.localeCompare(b.hora));

    el.innerHTML = sorted.map(atv => `
        <li class="flex items-start gap-3 py-1 relative">
            <span class="text-indigo-400 font-bold text-[10px] w-10 flex-shrink-0 z-10 bg-black/40 backdrop-blur-sm rounded-sm">${atv.hora}</span>
            <span class="text-zinc-300 text-[10px] flex-1">${atv.nome}</span>
        </li>
    `).join('');
}

function _checkAgendaReminders() {
    if (!_agendaCache || !_agendaCache.dias) return;

    const agora = new Date();
    const dLocal = agora.getDate().toString().padStart(2, '0');
    const mLocal = (agora.getMonth() + 1).toString().padStart(2, '0');
    const yLocal = agora.getFullYear();
    const hojeISO = `${yLocal}-${mLocal}-${dLocal}`;
    
    const horaAtualMin = agora.getHours() * 60 + agora.getMinutes();

    let diaAtual = _agendaCache.dias.find(d => d.dataISO === hojeISO);
    if (!diaAtual) return;

    diaAtual.atividades.forEach(atv => {
        const [h, m] = atv.hora.split(':').map(Number);
        const horaAtvMin = h * 60 + m;
        
        // Se falta exatamente 15 minutos
        if (horaAtvMin - horaAtualMin === 15) {
            // Usa o sistema de toast do app para avisar
            const msg = `Lembrete: Daqui a pouco - ${atv.nome} (em 15 min)`;
            if (typeof _mostrarToast === 'function') {
                _mostrarToast(`⏳ ${msg}`, 'info');
                // Vibra para chamar atenção
                if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            }
            console.log('⏰ Reminder triggered:', msg);
        }
    });
}

function renderizarLuaHome() {
    const label     = document.getElementById('moon-phase-label');
    const container = document.getElementById('moon-icon-container');
    const tipEl     = document.getElementById('moon-tip-text');
    if (!label) return;

    // Referência: Lua Nova de 29 de março de 2026 às 10:57 UTC
    // Fonte: USNO / NASA Lunar Calendar 2026
    const refNovaLua = new Date('2026-03-29T10:57:00Z');
    const agora      = new Date();
    const diasDesdeRef = (agora - refNovaLua) / 86400000;
    const fase = ((diasDesdeRef % 29.53) + 29.53) % 29.53;

    const fases = [
        { lim: 1.85,     emoji: '🌑', nome: 'Lua Nova',           tip: '⭐ Ótimo! Sem luar — janela perfeita para Via Láctea.' },
        { lim: 7.38,     emoji: '🌒', nome: 'Crescente',          tip: '🔍 Luar fraco. Fotografe antes da Lua nascer.' },
        { lim: 9.22,     emoji: '🌓', nome: 'Quarto Crescente',   tip: '⚠️ Luar moderado. Use o ocidente do céu.' },
        { lim: 14.77,    emoji: '🌔', nome: 'Crescente Gibosa',   tip: '⚠️ Luar intenso. Foque nas 2°–5° da manhã.' },
        { lim: 16.61,    emoji: '🌕', nome: 'Lua Cheia',          tip: '❌ Lua Cheia. Explore silhuetas e cenas noturnas.' },
        { lim: 22.15,    emoji: '🌖', nome: 'Minguante Gibosa',   tip: '⚠️ Lua não sobe cedo. Aproveite antes das 23h.' },
        { lim: 23.99,    emoji: '🌗', nome: 'Quarto Minguante',   tip: '🔍 Surge tarde. Fotografe entre 20h e 23h.' },
        { lim: Infinity, emoji: '🌘', nome: 'Minguante',          tip: '⭐ Quase Lua Nova. Janela excelente!' },
    ];

    const atual = fases.find(f => fase < f.lim) || fases[fases.length - 1];
    console.log(`🌕 Fase lunar: ${fase.toFixed(2)} dias desde última Lua Nova (29/mar/2026) → ${atual.nome}`);

    label.innerText = `${atual.emoji} ${atual.nome}`;

    // Container 120px com glow pulsante
    if (container) {
        container.innerHTML = '';
        container.style.cssText = [
            'width:120px', 'height:120px',
            'display:flex', 'align-items:center', 'justify-content:center',
            'font-size:96px', 'line-height:1',
            'filter:drop-shadow(0 0 22px rgba(255,255,180,0.65)) drop-shadow(0 0 50px rgba(200,200,80,0.35))',
            'animation:moonPulse 4s ease-in-out infinite',
        ].join(';');
        const span = document.createElement('span');
        span.textContent = atual.emoji;
        span.setAttribute('aria-label', atual.nome);
        container.appendChild(span);
    }

    if (tipEl) tipEl.innerText = atual.tip;

    const sunsetEl = document.getElementById('hub-sunset-time');
    if (sunsetEl) sunsetEl.innerText = '18:38';
}

// ============================================================
// 15. LOGBOOK & SEGURANÇA (INTEGRADO DO REBUILD)
// ============================================================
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

function copiarCoordenadasSOS() {
    const el = document.getElementById('sos-coord-text');
    if(!el) return;
    const coords = el.innerText;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(coords).then(() => {
            const old = el.innerText;
            el.innerText = "COPIADO!";
            _mostrarToast("Coordenadas copiadas!", 'info');
            setTimeout(() => { el.innerText = old; }, 3000);
        });
    }
}

// ============================================================
// 14. EXPORTAÇÕES GLOBAIS
// ============================================================
window.fazerLogin                = fazerLogin;
window.fazerLogout               = fazerLogout;
window.mudarSubAba               = mudarSubAba;
window.carregarClima             = carregarClima;
window.ativarClima               = ativarClima;
window.filtrarMissoes            = filtrarMissoes;

// Fluxo foto
window.handleMissaoClick         = handleMissaoClick;
window._onCameraCapture          = _onCameraCapture;
window.refazerFoto               = refazerFoto;
window.usarFoto                  = usarFoto;
window.excluirFotoMissao         = excluirFotoMissao;
window.temFotoSalva              = temFotoSalva;

// Sensores
window.abrirSensorMission        = abrirSensorMission;
window.fecharModalSensor         = fecharModalSensor;
window._confirmarSensorExecutado = _confirmarSensorExecutado;
window.confirmarSensorExecutado  = _confirmarSensorExecutado;

// PIN
window.abrirModalPin             = abrirModalPin;
window.abrirModalPIN             = abrirModalPin;
window.fecharModalPin            = fecharModalPin;
window.pinInput                  = pinInput;
window.pinDelete                 = pinDelete;
window.alternarAulasSubAba       = alternarAulasSubAba;
window.toggleGlossario            = toggleGlossario;

// Regras
window.abrirModalRegras          = abrirModalRegras;
window.fecharModalRegras         = fecharModalRegras;
window.atualizarCountdownBocaina = atualizarCountdownBocaina;
window.renderizarLuaHome         = renderizarLuaHome;
window.mostrarView               = _mostrarView;
window.validarMissao             = abrirModalPin;
window.abrirFotoMural            = abrirFotoMural;
window.fecharFotoMural           = fecharFotoMural;

// Logbook & SOS
window.salvarLogbook             = salvarLogbook;
window.excluirLogbook           = excluirLogbook;
window.calcularRegra500          = calcularRegra500;
window.copiarCoordenadasSOS      = copiarCoordenadasSOS;

// Inicializa Logbook
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('logbook-entries')) renderizarLogbook();
});

console.log("🏁 Monte Universo v7.7.1 — Cleanup SOS/Wizard ✅ | Logbook Fix ✅");
