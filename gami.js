// ====== SISTEMA DE GAMIFICAÇÃO ======
const missoesGamificacao = [
    {
        id: "m1", titulo: "Fundamentos", icone: "camera", total: 400,
        missoes: [
            { id: "m1-1", titulo: "O Foco Infinito", desc: "Capturar estrelas como pontos nítidos (foco manual).", pts: 100 },
            { id: "m1-2", titulo: "Horizonte de Eventos", desc: "Compor a Via Láctea com uma silhueta terrestre.", pts: 150 },
            { id: "m1-3", titulo: "O Escorpião de Junho", desc: "Fotografar a constelação de Escorpião completa.", pts: 150 }
        ]
    },
    {
        id: "m2", titulo: "Cinema Cósmico (Seestar)", icone: "monitor-play", total: 500,
        missoes: [
            { id: "m2-1", titulo: "O Relator do Cosmos", desc: "Foto do telão + legenda com o nome do objeto.", pts: 150 },
            { id: "m2-2", titulo: "Luz e Sombra", desc: "Foto criativa do grupo na fogueira/projeção.", pts: 200 },
            { id: "m2-3", titulo: "O Astrônomo de Bolso", desc: "Foto do seu gadget com o telescópio ao fundo.", pts: 150 }
        ]
    },
    {
        id: "m3", titulo: "Os Resistentes", icone: "flame", total: 1000,
        missoes: [
            { id: "m3-1", titulo: "O Coração da Galáxia", desc: "Capturar o Centro Galáctico entre 02h e 04h da manhã.", pts: 600 },
            { id: "m3-2", titulo: "Sentinela da Montanha", desc: "Fotografar o exato momento do nascer do sol.", pts: 400 }
        ]
    },
    {
        id: "m4", titulo: "Explorador da Serra (Diurno)", icone: "sun", total: 350,
        missoes: [
            { id: "m4-1", titulo: "Horizonte Infinito", desc: "Foto panorâmica das montanhas.", pts: 80 },
            { id: "m4-2", titulo: "Macro da Montanha", desc: "Detalhe da flora local (flores/orvalho).", pts: 70 },
            { id: "m4-3", titulo: "Olhar de Lince", desc: "Registro da fauna local (pássaros/animais).", pts: 90 },
            { id: "m4-4", titulo: "Arquitetura do Tempo", desc: "Detalhe da pousada ou fogão a lenha.", pts: 60 },
            { id: "m4-5", titulo: "Caminho das Pedras", desc: "Ângulo baixo focando em texturas de terra/pedra.", pts: 50 }
        ]
    }
];

const patentesBadges = [
    { max: 600, id: 'gralha', titulo: "Observador Iniciante", nome: "Gralha-Azul", desc: "A ave que semeia a floresta; representa o início do aprendizado.", img: "./assets/gralha_azul.png", cor: "indigo" },
    { max: 1300, id: 'araucaria', titulo: "Astrofotógrafo de Campo", nome: "Araucária Real", desc: "A árvore que aguenta o frio; representa raízes firmes na técnica.", img: "./assets/araucaria.png", cor: "green" },
    { max: 1900, id: 'lobo', titulo: "Mestre do Cosmos", nome: "Lobo-Guará", desc: "O guardião da noite; representa a autonomia e o olhar apurado.", img: "./assets/lobo_guara.png", cor: "orange" },
    { max: 2250, id: 'onca', titulo: "Explorador Monte Universo", nome: "Onça-Parda", desc: "O topo da cadeia; a elite que domina a madrugada e o Centro Galáctico.", img: "./assets/onca_parda.png", cor: "red" }
];

let gamificationState = JSON.parse(localStorage.getItem('bocainaGamification')) || {
    pontos: 0,
    concluidas: []
};

function calcularPontosTotais() {
    let pts = 0;
    missoesGamificacao.forEach(mod => {
        mod.missoes.forEach(m => {
            if (gamificationState.concluidas.includes(m.id)) pts += m.pts;
        });
    });
    gamificationState.pontos = pts;
    localStorage.setItem('bocainaGamification', JSON.stringify(gamificationState));
    return pts;
}

function getPatenteAtual() {
    const pts = gamificationState.pontos;
    if (pts <= 600) return patentesBadges[0];
    if (pts <= 1300) return patentesBadges[1];
    if (pts <= 1900) return patentesBadges[2];
    return patentesBadges[3];
}

function renderizarDesafios() {
    const pts = calcularPontosTotais();
    const patente = getPatenteAtual();
    
    const ptsEl = document.getElementById('gamification-points');
    const patEl = document.getElementById('gamification-patente');
    if(ptsEl) ptsEl.innerText = `${pts} PTS`;
    if(patEl) patEl.innerText = patente.titulo;

    const progFill = document.getElementById('gamification-progress-fill');
    if (progFill) {
        let pct = (pts / 2250) * 100;
        if (pct > 100) pct = 100;
        progFill.style.width = `${pct}%`;
    }

    const nextTierEl = document.getElementById('gamification-next-tier');
    if (nextTierEl) {
        let nextTierText = "Nível Máximo Alcançado!";
        if (pts <= 600) nextTierText = `Faltam ${601 - pts} pts para Astrofotógrafo de Campo`;
        else if (pts <= 1300) nextTierText = `Faltam ${1301 - pts} pts para Mestre do Cosmos`;
        else if (pts <= 1900) nextTierText = `Faltam ${1901 - pts} pts para Explorador Monte Universo`;
        nextTierEl.innerText = nextTierText.toUpperCase();
    }

    patentesBadges.forEach((b, index) => {
        const badgeEl = document.getElementById(`badge-${b.id}`);
        if (!badgeEl) return;
        let unlocked = false;
        if (index === 0 && pts >= 100) unlocked = true; 
        if (index === 1 && pts >= 601) unlocked = true;
        if (index === 2 && pts >= 1301) unlocked = true;
        if (index === 3 && pts >= 1901) unlocked = true;

        if (unlocked) {
            badgeEl.classList.remove('grayscale', 'opacity-50');
            badgeEl.dataset.unlocked = "true";
        } else {
            badgeEl.classList.add('grayscale', 'opacity-50');
            badgeEl.dataset.unlocked = "false";
        }
    });

    const listaMissoes = document.getElementById('lista-missoes');
    if (listaMissoes) {
        listaMissoes.innerHTML = missoesGamificacao.map(mod => {
            return `
                <div class="bg-black/40 border border-${mod.total > 500 ? 'orange' : 'indigo'}-900/50 rounded-xl overflow-hidden mb-3">
                    <div class="bg-zinc-900/80 p-3 border-b border-white/5 flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <i data-lucide="${mod.icone}" class="w-4 h-4 text-indigo-400"></i>
                            <h4 class="text-[11px] font-black text-white uppercase tracking-widest">${mod.titulo}</h4>
                        </div>
                        <span class="text-[9px] font-bold text-zinc-500">${mod.total} PTS</span>
                    </div>
                    <div class="p-3 space-y-3">
                        ${mod.missoes.map(m => {
                            const done = gamificationState.concluidas.includes(m.id);
                            return `
                            <div class="flex items-start gap-3 relative">
                                <button onclick="toggleMissao('${m.id}')" class="${done ? 'bg-indigo-500 border-indigo-500' : 'bg-zinc-800 border-zinc-700'} border w-5 h-5 rounded flex items-center justify-center transition-colors flex-shrink-0 mt-[2px]">
                                    ${done ? '<i data-lucide="check" class="w-3 h-3 text-white"></i>' : ''}
                                </button>
                                <div onclick="toggleMissao('${m.id}')" class="cursor-pointer">
                                    <h5 class="text-[11px] font-bold ${done ? 'text-indigo-300' : 'text-zinc-200'} leading-tight">${m.titulo} <span class="text-indigo-400/50 text-[9px] ml-1">+${m.pts}</span></h5>
                                    <p class="text-[9px] ${done ? 'text-indigo-400/70' : 'text-zinc-500'} leading-snug mt-1">${m.desc}</p>
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    }
}

function toggleMissao(id) {
    const isDone = gamificationState.concluidas.includes(id);
    let ptsGanho = 0;
    missoesGamificacao.forEach(mod => mod.missoes.forEach(m => { if (m.id === id) ptsGanho = m.pts; }));

    if (isDone) {
        gamificationState.concluidas = gamificationState.concluidas.filter(m => m !== id);
    } else {
        gamificationState.concluidas.push(id);
        mostrarToastGamificacao(`Missão Validada! +${ptsGanho} pontos`);
    }
    localStorage.setItem('bocainaGamification', JSON.stringify(gamificationState));
    renderizarDesafios();
}

function mostrarToastGamificacao(msg) {
    const t = document.createElement('div');
    t.className = "fixed top-8 left-1/2 -translate-x-1/2 bg-indigo-600 border border-white/20 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(79,70,229,0.5)] z-[200] flex items-center gap-2 transform transition-all duration-300 translate-y-[-20px] opacity-0";
    t.innerHTML = `<i data-lucide="star" class="w-4 h-4 text-yellow-300"></i> ${msg}`;
    document.body.appendChild(t);
    lucide.createIcons();
    
    setTimeout(() => { t.classList.remove('translate-y-[-20px]', 'opacity-0'); }, 50);

    setTimeout(() => {
        t.classList.add('translate-y-[-20px]', 'opacity-0');
        setTimeout(() => t.remove(), 300);
    }, 2800);
}

function abrirModalBadge(badgeId) {
    const bEl = document.getElementById(`badge-${badgeId}`);
    if (bEl.dataset.unlocked !== "true") {
        mostrarToastGamificacao("Bloqueada! Envie a foto aprovada no painel para ganhar pontos.");
        return;
    }

    const badge = patentesBadges.find(b => b.id === badgeId);
    if (!badge) return;

    document.getElementById('modal-badge-title').innerText = badge.nome;
    document.getElementById('modal-badge-desc').innerText = badge.desc;
    document.getElementById('modal-badge-subtitle').innerText = "Patente: " + badge.titulo;
    document.getElementById('modal-badge-img').src = badge.img;
    
    document.getElementById('modal-badge-img-container').className = `w-32 h-32 rounded-full border-4 border-${badge.cor}-500/50 p-1 bg-black shadow-[0_0_30px_rgba(var(--tw-color-${badge.cor}-500),0.4)] mb-4`;

    const m = document.getElementById('modal-badge');
    const c = document.getElementById('modal-badge-content');
    m.classList.remove('hidden');
    setTimeout(() => c.classList.remove('scale-95'), 50);
}

function fecharModalBadge() {
    const m = document.getElementById('modal-badge');
    const c = document.getElementById('modal-badge-content');
    c.classList.add('scale-95');
    setTimeout(() => m.classList.add('hidden'), 300);
}

async function compartilharBadge() {
    const t = document.getElementById('modal-badge-title').innerText;
    const p = document.getElementById('gamification-patente').innerText;
    const shareData = {
        title: 'Conquista: ' + t,
        text: `Acabei de conquistar o badge ${t} (Patente ${p}) na expedição Monte Universo - Serra da Bocaina! 🌌`,
        url: 'https://monteuniverso.com.br'
    };

    if (navigator.share) {
        try { await navigator.share(shareData); } catch (err) { }
    } else {
        mostrarToastGamificacao("Compartilhamento não suportado neste dispositivo.");
    }
}
