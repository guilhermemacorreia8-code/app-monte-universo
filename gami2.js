// ====== SISTEMA DE GAMIFICAÇÃO ======
const missoesGamificacao = [
    {
        id: "m1", titulo: "Fundamentos", icone: "camera", total: 400, categoria: "camera",
        missoes: [
            { id: "m1-1", titulo: "O Foco Infinito",       desc: "Capturar estrelas nítidas usando o Focus Peaking (Expert RAW) como auxílio.",  pts: 100, categoria: "camera", modo: "camera" },
            { id: "m1-2", titulo: "Horizonte de Eventos",  desc: "Compor a Via Láctea com uma silhueta terrestre (casa/montanha).",         pts: 150, categoria: "camera", modo: "camera" },
            { id: "m1-3", titulo: "Caçador de Constelações", desc: "Identificar uma constelação via Stellarium e fotografá-la.",          pts: 150, categoria: "camera", modo: "camera" }
        ]
    },
    {
        id: "m2", titulo: "Cinema Cósmico (Seestar)", icone: "monitor-play", total: 500, categoria: "seestar",
        missoes: [
            { id: "m2-1", titulo: "O Cinema da Montanha",  desc: "Foto criativa do telão projetando as imagens do telescópio.",          pts: 150, categoria: "seestar", modo: "camera" },
            { id: "m2-2", titulo: "Luz e Sombra",          desc: "Foto criativa do grupo na fogueira ou projeção.",           pts: 200, categoria: "seestar", modo: "camera" },
            { id: "m2-3", titulo: "O Guardião do Telescópio", desc: "Foto criativa do telescópio Seestar em operação sob as estrelas.", pts: 150, categoria: "seestar", modo: "camera" }
        ]
    },
    {
        id: "m3", titulo: "Os Resistentes", icone: "flame", total: 1000, categoria: "camera",
        missoes: [
            { id: "m3-1", titulo: "O Coração da Galáxia",  desc: "Capturar o Centro Galáctico (planejado via Stellarium). Obrigatório registro técnico no Logbook (ISO, Tempo, Câmera utilizada).", pts: 600, categoria: "camera", modo: "expert" },
            { id: "m3-2", titulo: "Sentinela da Montanha", desc: "Foto do nascer do sol integrando relevo ou neblina.",            pts: 400, categoria: "camera", modo: "expert" }
        ]
    },
    {
        id: "m4", titulo: "Explorador da Serra (Diurno)", icone: "sun", total: 350, categoria: "mobile",
        missoes: [
            { id: "m4-1", titulo: "Horizonte Infinito",    desc: "Panorâmica das montanhas (ou nuvens dramáticas se nublado).",    pts: 80,  categoria: "mobile", modo: "camera" },
            { id: "m4-2", titulo: "Detalhes da Vida",      desc: "Macro/close de gotas de água ou texturas em folhas.",            pts: 70,  categoria: "mobile", modo: "camera" },
            { id: "m4-3", titulo: "Aconchego da Montanha", desc: "Registro da cultura local (fogão a lenha, café, interior da pousada).", pts: 70,  categoria: "mobile", modo: "camera" },
            { id: "m4-4", titulo: "Pintura com Luz",       desc: "Exercício de Light Painting (ideal para plano B em caso de chuva).", pts: 80,  categoria: "mobile", modo: "camera" },
            { id: "m4-5", titulo: "Caminho das Pedras",    desc: "Ângulo baixo focando em texturas de terra e pedras.",             pts: 50,  categoria: "mobile", modo: "camera" }
        ]
    },
    {
        id: "m5", titulo: "Protocolo de Sensores", icone: "cpu", total: 600, categoria: "sensor",
        missoes: [
            { id: "m5-1", titulo: "Nivelamento do Tripé",    desc: "Validação automática ao manter o nível lateral (Roll) em ±3° por 3 segundos.", pts: 150, categoria: "sensor", sensor: "acelerometro", modo: "sensor" },
            { id: "m5-2", titulo: "Apontamento: Cruzeiro do Sul", desc: "Validação automática ao apontar o celular para as coordenadas do Cruzeiro do Sul.", pts: 200, categoria: "sensor", sensor: "magnetometro", modo: "sensor" },
            { id: "m5-3", titulo: "Estabilidade de Captura", desc: "Validação automática de ausência de vibração usando disparo por voz.", pts: 150, categoria: "sensor", sensor: "acelerometro", modo: "sensor" },
            { id: "m5-4", titulo: "Gestão de Bateria",       desc: "Validação automática de permanência acima do nível crítico de bateria conforme widget de frio.", pts: 100, categoria: "sensor", sensor: "bateria", modo: "sensor" }
        ]
    }
];
// EIXO A: PATENTES (Acúmulo de Pontos)
const patentesBadges = [
    { max: 600,  id: 'gralha',    titulo: "Observador Iniciante",       nome: "Gralha-Azul",     desc: "A ave que semeia a floresta; representa o início do aprendizado.",                                      img: "/assets/mj_1.jpg",      cor: "indigo", requisitos: "Acumule seus primeiros 100 pontos completando qualquer missão com validação de PIN." },
    { max: 1300, id: 'araucaria', titulo: "Astrofotógrafo de Campo",    nome: "Arauária Real",   desc: "A árvore que aguenta o frio; representa raízes firmes na técnica.",                                     img: "/assets/mj_2.jpg",      cor: "green",  requisitos: "Acumule 601+ pontos. Complete os módulos Fundamentos + Explorador da Serra." },
    { max: 1900, id: 'lobo',      titulo: "Mestre do Cosmos",           nome: "Lobo-Guará",       desc: "O guardião da noite; representa a autonomia e o olhar apurado.",                                        img: "/assets/mj_3.jpg",      cor: "orange", requisitos: "Acumule 1.301+ pontos dominando pelo menos 4 módulos diferentes." },
    { max: 2250, id: 'onca',      titulo: "Explorador Monte Universo",  nome: "Onça-Parda",       desc: "O topo da cadeia; a elite que domina a madrugada e o Centro Galáctico.",                                img: "/assets/mj_4.jpg",      cor: "red",    requisitos: "Acumule 1.901+ pontos. Falta pouco para platinar a expedição completa!" }
];


// EIXO B: MAESTRIAS (Conclusão 100% de Módulos)
const maestriasBadges = [
    { modId: 'm1',     id: 'maestria-m1', titulo: "Maestria (Módulo 1)", nome: "Olho de Falcão",         desc: "Fundamentos 100% concluídos. O seu foco agora é afiado como uma lâmina na escuridão.",                      img: "/assets/maestria_1.jpg", cor: "yellow", requisitos: "Complete as 3 missões do Módulo 1 — Fundamentos: O Foco Infinito + Horizonte de Eventos + O Escorpião de Junho." },
    { modId: 'm2',     id: 'maestria-m2', titulo: "Maestria (Módulo 2)", nome: "Guardião da Lente",       desc: "Mestre do Cinema Cósmico. O Seestar revelou os componentes ocultos do espaço para você.",                  img: "/assets/maestria_2.jpg", cor: "yellow", requisitos: "Complete as 3 missões do Módulo 2 — Cinema Cósmico (Seestar): O Relator do Cosmos + Luz e Sombra + O Astrônomo de Bolso." },
    { modId: 'm3',     id: 'maestria-m3', titulo: "Maestria (Módulo 3)", nome: "Desbravador do Gelo",     desc: "Você resistiu à madrugada congelante e sobreviveu para dominar o Coração da Galáxia.",                      img: "/assets/maestria_3.jpg", cor: "cyan",   requisitos: "Complete as 2 missões do Módulo 3 — Os Resistentes: O Coração da Galáxia + Sentinela da Montanha." },
    { modId: 'm4',     id: 'maestria-m4', titulo: "Maestria (Módulo 4)", nome: "Guardião da Mantiqueira", desc: "Explorador local nato. Conhece cada detalhe, fauna e flora da serra à luz do sol.",                         img: "/assets/maestria_4.jpg", cor: "lime",   requisitos: "Complete as 5 missões do Módulo 4 — Explorador da Serra: Horizonte Infinito + Macro da Montanha + Olhar de Lince + Arquitetura do Tempo + Caminho das Pedras." },
    { modId: 'supremo',id: 'supremo',     titulo: "Troféu Supremo",      nome: "Chave do Universo",       desc: "PLATINOU O APP! Você completou 100% absoluto de todos os desafios da Expedição Monte Universo!",            img: "/assets/maestria_5.jpg", cor: "purple", requisitos: "PLATINE O APP! Complete absolutamente todas as missões de todos os 5 módulos da expedição." }
];

let gamificationState = JSON.parse(localStorage.getItem('bocainaGamification')) || {
    pontos: 0,
    concluidas: [],
    pendentes: []  // sensor missions executed but PIN not yet validated
};
// Garante campo pendentes em saves antigos
if (!gamificationState.pendentes) gamificationState.pendentes = [];

function calcularPontosTotais() {
    let pts = 0;
    missoesGamificacao.forEach(mod => {
        mod.missoes.forEach(m => {
            if (gamificationState.concluidas.includes(m.id)) pts += m.pts;
        });
    });
    gamificationState.pontos = pts;
    localStorage.setItem('bocainaGamification', JSON.stringify(gamificationState));
    
    // Atualiza Ranking no Firestore
    try {
        const email = localStorage.getItem('monteUserEmail');
        if (email && window.db) {
            window.db.collection('students').doc(email).set({ points: pts }, { merge: true }).catch(err => console.error("Erro ao sync pts:", err));
        }
    } catch (e) {}

    return pts;
}

function getPatenteAtual() {
    const pts = gamificationState.pontos;
    if (pts <= 600) return patentesBadges[0];
    if (pts <= 1300) return patentesBadges[1];
    if (pts <= 1900) return patentesBadges[2];
    return patentesBadges[3];
}

function verificarMaestrias(modId) {
    if (modId === 'supremo') {
        const totalMissoes = missoesGamificacao.reduce((acc, mod) => acc + mod.missoes.length, 0);
        return gamificationState.concluidas.length === totalMissoes;
    }
    const modulo = missoesGamificacao.find(m => m.id === modId);
    if (!modulo) return false;
    const missoesModulo = modulo.missoes.map(m => m.id);
    return missoesModulo.every(id => gamificationState.concluidas.includes(id));
}

function renderizarDesafios(filtro) {
    const pts     = calcularPontosTotais();
    const patente = getPatenteAtual();
    
    const ptsEl = document.getElementById('gamification-points');
    const patEl = document.getElementById('gamification-patente');
    if (ptsEl) ptsEl.innerText = `${pts} PTS`;
    if (patEl) patEl.innerText = patente.titulo;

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

    // EIXO A: PATENTES GUI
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

    // SISTEMA DE RECOMPENSAS FÍSICAS E DIGITAIS (Atualiza UI Dinamicamente)
    // Gatilho 1: Gralha (>= 100)
    const rewGralha = document.getElementById('reward-gralha');
    if (rewGralha) {
        if (pts >= 100) {
            rewGralha.classList.remove('grayscale', 'opacity-50');
            const lIcon = rewGralha.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.add('hidden');
            const cont = document.getElementById('reward-gralha-content');
            if (cont) cont.classList.remove('hidden');
            
            // Popula selos conquistados para a lista de adesivos
            const listContainer = document.getElementById('reward-gralha-list');
            if (listContainer) {
                let badgesUnlockedHTML = '';
                patentesBadges.forEach((b, idx) => {
                   if ((idx === 0 && pts >= 100) || (idx === 1 && pts >= 601) || (idx === 2 && pts >= 1301) || (idx === 3 && pts >= 1901)) {
                       badgesUnlockedHTML += `<div class="bg-indigo-900/40 border border-indigo-500/30 rounded px-2 py-1 text-[8px] uppercase tracking-widest flex items-center gap-1"><i data-lucide="check" class="w-3 h-3 text-indigo-400"></i> ${b.titulo}</div>`;
                   } 
                });
                maestriasBadges.forEach(b => {
                   if (verificarMaestrias(b.modId)) {
                       badgesUnlockedHTML += `<div class="bg-yellow-900/40 border border-yellow-500/30 rounded px-2 py-1 text-[8px] uppercase tracking-widest flex items-center gap-1"><i data-lucide="check" class="w-3 h-3 text-yellow-400"></i> ${b.nome}</div>`;
                   }
                });
                listContainer.innerHTML = badgesUnlockedHTML;
            }
        } else {
            rewGralha.classList.add('grayscale', 'opacity-50');
            const lIcon = rewGralha.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.remove('hidden');
            const cont = document.getElementById('reward-gralha-content');
            if (cont) cont.classList.add('hidden');
        }
    }

    // Gatilho 2: Araucária (>= 601)
    const rewAraucaria = document.getElementById('reward-araucaria');
    if (rewAraucaria) {
        if (pts >= 601) {
            rewAraucaria.classList.remove('grayscale', 'opacity-50');
            const lIcon = rewAraucaria.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.add('hidden');
            const cont = document.getElementById('reward-araucaria-content');
            if (cont) cont.classList.remove('hidden');
        } else {
            rewAraucaria.classList.add('grayscale', 'opacity-50');
            const lIcon = rewAraucaria.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.remove('hidden');
            const cont = document.getElementById('reward-araucaria-content');
            if (cont) cont.classList.add('hidden');
        }
    }

    // Gatilho 3: Lobo Guará (>= 1900)
    const rewLobo = document.getElementById('reward-lobo');
    if (rewLobo) {
        if (pts >= 1900) {
            rewLobo.classList.remove('grayscale', 'opacity-50');
            const lIcon = rewLobo.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.add('hidden');
            const cont = document.getElementById('reward-lobo-content');
            if (cont) cont.classList.remove('hidden');
        } else {
            rewLobo.classList.add('grayscale', 'opacity-50');
            const lIcon = rewLobo.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.remove('hidden');
            const cont = document.getElementById('reward-lobo-content');
            if (cont) cont.classList.add('hidden');
        }
    }

    // Gatilho 4: Supremo (Todas Missões)
    const rewSupremo = document.getElementById('reward-supremo');
    if (rewSupremo) {
        if (verificarMaestrias('supremo')) {
            rewSupremo.classList.remove('grayscale', 'opacity-50');
            const lIcon = rewSupremo.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.add('hidden');
            const cont = document.getElementById('reward-supremo-content');
            if (cont) cont.classList.remove('hidden');
        } else {
            rewSupremo.classList.add('grayscale', 'opacity-50');
            const lIcon = rewSupremo.querySelector('.reward-lock-icon');
            if(lIcon) lIcon.classList.remove('hidden');
            const cont = document.getElementById('reward-supremo-content');
            if (cont) cont.classList.add('hidden');
        }
    }

    // EIXO B: MAESTRIAS GUI
    maestriasBadges.forEach(b => {
        const badgeEl = document.getElementById(`badge-${b.id}`);
        if (!badgeEl) return;
        const unlocked = verificarMaestrias(b.modId);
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
        // Aplica filtro por categoria
        const modsVisiveis = (!filtro || filtro === 'todas')
            ? missoesGamificacao
            : missoesGamificacao.filter(mod => mod.categoria === filtro || mod.missoes.some(m => m.categoria === filtro));

        if (modsVisiveis.length === 0) {
            listaMissoes.innerHTML = `<p class="text-center text-zinc-500 text-xs py-8">Nenhuma missão nesta categoria.</p>`;
        } else {
                listaMissoes.innerHTML = modsVisiveis.map((mod, modIndex) => {
                const missoesFiltradas = (!filtro || filtro === 'todas')
                    ? mod.missoes
                    : mod.missoes.filter(m => m.categoria === filtro || m.categoria === mod.categoria);

                if (!missoesFiltradas.length) return '';

                const isSensor    = mod.categoria === 'sensor';
                const accentColor = isSensor ? 'cyan' : (mod.total > 500 ? 'orange' : 'indigo');
                const doneCount   = missoesFiltradas.filter(m => gamificationState.concluidas.includes(m.id)).length;
                const isComplete  = doneCount === missoesFiltradas.length;
                const accordionId = `acc-body-${mod.id}`;
                // Primeiro módulo abre por padrão; depois mantém estado via dataset
                const isOpen = modIndex === 0;

                return `
                <div class="accordion-group mb-3" data-mod-id="${mod.id}">
                    <!-- HEADER clicável -->
                    <button
                        class="accordion-header w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all duration-200
                               ${isComplete
                                   ? 'bg-indigo-900/30 border-indigo-500/40'
                                   : isSensor
                                   ? 'bg-cyan-950/50 border-cyan-800/40'
                                   : 'bg-zinc-900/70 border-zinc-800/50'}
                               hover:brightness-110 active:scale-[0.99]"
                        onclick="toggleAccordion('${mod.id}')"
                        aria-expanded="${isOpen}"
                    >
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                                        ${isComplete ? 'bg-indigo-500/20' : isSensor ? 'bg-cyan-500/15' : 'bg-white/5'}">
                                <i data-lucide="${isComplete ? 'check-circle-2' : mod.icone}"
                                   class="w-4 h-4 ${isComplete ? 'text-indigo-400' : isSensor ? 'text-cyan-400' : 'text-zinc-400'}"></i>
                            </div>
                            <div class="text-left">
                                <p class="text-[10px] font-black text-white uppercase tracking-widest leading-tight">${mod.titulo}</p>
                                <p class="text-[9px] font-bold mt-0.5
                                          ${isComplete ? 'text-indigo-400' : 'text-zinc-500'}">
                                    ${doneCount}/${missoesFiltradas.length} missões · ${mod.total} pts
                                    ${isComplete ? ' · ✅ Completo' : ''}
                                </p>
                            </div>
                        </div>
                        <i data-lucide="chevron-down"
                           class="accordion-chevron w-4 h-4 text-zinc-500 transition-transform duration-300 flex-shrink-0
                                  ${isOpen ? 'rotate-180' : ''}"></i>
                    </button>

                    <!-- BODY accordion -->
                    <div id="${accordionId}"
                         class="accordion-body overflow-hidden transition-all duration-300 ease-in-out"
                         style="max-height: ${isOpen ? '2000px' : '0px'}; opacity: ${isOpen ? '1' : '0'};">
                        <div class="pt-2 space-y-2.5 pb-1">
                            ${missoesFiltradas.map(m => {
                                const done     = gamificationState.concluidas.includes(m.id);
                                const pendente = !done && gamificationState.pendentes.includes(m.id);
                                let aguardando = false;
                                try { aguardando = JSON.parse(localStorage.getItem('mu_aguardando_validacao')||'[]').includes(m.id); } catch(e){}
                                const temFoto  = !done && !pendente && !aguardando && !isSensor && (typeof window.temFotoSalva === 'function') && window.temFotoSalva(m.id);
                                const sensorIcon = m.sensor === 'magnetometro' ? 'compass' : m.sensor === 'bateria' ? 'battery-full' : 'activity';

                                // Estado visual do ícone de status
                                let statusBg, statusIcon;
                                if (done) {
                                    statusBg   = 'bg-indigo-500 border-indigo-400';
                                    statusIcon = '<i data-lucide="check" class="w-3.5 h-3.5 text-white"></i>';
                                } else if (aguardando) {
                                    statusBg   = 'bg-blue-600/60 border-blue-400';
                                    statusIcon = '<i data-lucide="loader" class="w-3.5 h-3.5 text-blue-300 animate-spin"></i>';
                                } else if (pendente) {
                                    statusBg   = 'bg-amber-900/50 border-amber-500';
                                    statusIcon = '<i data-lucide="clock" class="w-3.5 h-3.5 text-amber-400"></i>';
                                } else if (temFoto) {
                                    statusBg   = 'bg-orange-900/50 border-orange-500';
                                    statusIcon = '<span style="font-size:13px;line-height:1">📸</span>';
                                } else if (isSensor) {
                                    statusBg   = 'bg-cyan-900/40 border-cyan-600';
                                    statusIcon = `<i data-lucide="${sensorIcon}" class="w-3.5 h-3.5 text-cyan-400"></i>`;
                                } else {
                                    statusBg   = 'bg-zinc-800/80 border-zinc-600';
                                    statusIcon = '<i data-lucide="camera" class="w-3.5 h-3.5 text-zinc-500"></i>';
                                }

                                const cardBorder = done
                                    ? 'border-indigo-500/30 bg-indigo-950/20'
                                    : aguardando
                                    ? 'border-blue-400/40 bg-blue-900/30'
                                    : pendente
                                    ? 'border-amber-500/30 bg-amber-950/20'
                                    : temFoto
                                    ? 'border-orange-500/30 bg-orange-950/20'
                                    : isSensor
                                    ? 'border-cyan-800/30 bg-cyan-950/15'
                                    : 'border-zinc-800/50 bg-zinc-900/40';

                                const titleColor = done
                                    ? 'text-indigo-200'
                                    : aguardando
                                    ? 'text-blue-200'
                                    : pendente
                                    ? 'text-amber-200'
                                    : temFoto
                                    ? 'text-orange-200'
                                    : isSensor
                                    ? 'text-cyan-100'
                                    : 'text-white';

                                // Ação ao clicar (INTOCADA)
                                const clickAction = done
                                    ? `toggleMissao('${m.id}')`
                                    : aguardando
                                    ? `event.stopPropagation()`
                                    : pendente
                                    ? `abrirModalPin('${m.id}','${m.titulo}')`
                                    : isSensor
                                    ? `abrirSensorMission('${m.id}')`
                                    : `handleMissaoClick('${m.id}','${encodeURIComponent(m.titulo)}')`;

                                // Botão de ação primário
                                let actionBtn = '';
                                if (done) {
                                    actionBtn = `<div class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500/15 border border-indigo-500/30">
                                        <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-indigo-400"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;color:#a5b4fc">Concluída</span>
                                    </div>`;
                                } else if (aguardando) {
                                    actionBtn = `<div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-500/50 cursor-wait">
                                        <i data-lucide="loader" class="w-3 h-3 text-blue-300 animate-spin"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd">Aguardando Validação</span>
                                    </div>`;
                                } else if (pendente) {
                                    actionBtn = `<button onclick="event.stopPropagation();abrirModalPin('${m.id}','${m.titulo}')"
                                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 active:scale-95 transition">
                                        <i data-lucide="shield-check" class="w-3.5 h-3.5 text-amber-400"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24">🔐 Validar PIN</span>
                                    </button>`;
                                } else if (temFoto) {
                                    actionBtn = `<button onclick="event.stopPropagation();handleMissaoClick('${m.id}','${encodeURIComponent(m.titulo)}')"
                                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/15 border border-orange-500/40 hover:bg-orange-500/25 active:scale-95 transition">
                                        <i data-lucide="eye" class="w-3.5 h-3.5 text-orange-400"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#fb923c">👁 Ver Foto</span>
                                    </button>`;
                                } else if (isSensor) {
                                    actionBtn = `<button onclick="event.stopPropagation();abrirSensorMission('${m.id}')"
                                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 active:scale-95 transition">
                                        <i data-lucide="activity" class="w-3.5 h-3.5 text-cyan-400"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#67e8f9">Ativar Sensor</span>
                                    </button>`;
                                } else {
                                    actionBtn = `<button onclick="event.stopPropagation();handleMissaoClick('${m.id}','${encodeURIComponent(m.titulo)}')"
                                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 active:scale-95 transition shadow-sm shadow-indigo-900/50">
                                        <i data-lucide="camera" class="w-3.5 h-3.5 text-white"></i>
                                        <span style="font-size:9px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:white">📸 Fotografar</span>
                                    </button>`;
                                }

                                return `
                                <div class="mission-card border rounded-xl p-4 cursor-pointer transition-all duration-150 active:scale-[0.99] ${cardBorder}"
                                     onclick="${clickAction}">
                                    <div class="flex items-start gap-3">
                                        <!-- Status badge -->
                                        <div class="${statusBg} border w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                            ${statusIcon}
                                        </div>
                                        <!-- Conteúdo -->
                                        <div class="flex-1 min-w-0">
                                            <div class="flex items-start justify-between gap-2 mb-1">
                                                <h5 class="text-[13px] font-black ${titleColor} leading-tight">${m.titulo}</h5>
                                                <span class="text-[10px] font-black text-indigo-400/70 flex-shrink-0">+${m.pts}</span>
                                            </div>
                                            <p class="text-[10px] text-zinc-500 leading-snug mb-3">${m.desc}</p>
                                            <!-- Botão de ação -->
                                            <div onclick="event.stopPropagation()">
                                                ${actionBtn}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
                `;
            }).join('');

        }
        if (window.lucide) lucide.createIcons();
    }
}

/**
 * Accordion exclusivo — abre o grupo clicado e fecha todos os outros.
 * Usa max-height + opacity via CSS transition para animação suave.
 */
function toggleAccordion(modId) {
    const groups = document.querySelectorAll('.accordion-group');
    groups.forEach(group => {
        const id     = group.dataset.modId;
        const body   = document.getElementById(`acc-body-${id}`);
        const header = group.querySelector('.accordion-header');
        const chev   = group.querySelector('.accordion-chevron');
        if (!body) return;

        if (id === modId) {
            // Alterna este grupo
            const isCurrentlyOpen = body.style.maxHeight !== '0px' && body.style.maxHeight !== '';
            if (isCurrentlyOpen) {
                body.style.maxHeight = '0px';
                body.style.opacity   = '0';
                if (chev) chev.classList.remove('rotate-180');
                if (header) header.setAttribute('aria-expanded', 'false');
            } else {
                body.style.maxHeight = '2000px';
                body.style.opacity   = '1';
                if (chev) chev.classList.add('rotate-180');
                if (header) header.setAttribute('aria-expanded', 'true');
            }
        } else {
            // Fecha todos os outros
            body.style.maxHeight = '0px';
            body.style.opacity   = '0';
            if (chev) chev.classList.remove('rotate-180');
            if (header) header.setAttribute('aria-expanded', 'false');
        }
    });
}

function toggleMissao(id) {
    const isDone    = gamificationState.concluidas.includes(id);
    const isPending = gamificationState.pendentes.includes(id);
    let ptsGanho = 0;
    missoesGamificacao.forEach(mod => mod.missoes.forEach(m => { if (m.id === id) ptsGanho = m.pts; }));

    if (isDone) {
        // Desmarca (reverter)
        gamificationState.concluidas = gamificationState.concluidas.filter(m => m !== id);
        mostrarToastGamificacao("Revertido! Missão desmarcada.");
        localStorage.setItem('bocainaGamification', JSON.stringify(gamificationState));
        renderizarDesafios();
    } else if (isPending) {
        // Pendente → abre PIN visual
        if (typeof window.abrirModalPin === 'function') {
            let titulo = '';
            missoesGamificacao.forEach(mod => mod.missoes.forEach(m => { if (m.id === id) titulo = m.titulo; }));
            window.abrirModalPin(id, titulo);
        }
    } else {
        // Missão normal → abre PIN visual (instrutor valida foto)
        let titulo = '';
        missoesGamificacao.forEach(mod => mod.missoes.forEach(m => { if (m.id === id) titulo = m.titulo; }));
        if (typeof window.abrirModalPin === 'function') {
            window.abrirModalPin(id, titulo);
        }
    }
}

function dispararAnimacaoMaestria(badge) {
    const m = document.getElementById('modal-maestria-anim');
    const c = document.getElementById('modal-maestria-anim-content');
    
    document.getElementById('modal-maestria-anim-title').innerText = badge.nome;
    document.getElementById('modal-maestria-anim-img').src = badge.img;
    
    m.classList.remove('hidden');
    // Animate In
    setTimeout(() => {
        m.classList.remove('opacity-0');
        c.classList.remove('scale-50');
    }, 50);

    // UX: Confetti
    if (window.confetti) {
        let duration = 3 * 1000;
        let end = Date.now() + duration;
        (function frame() {
            confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, zIndex: 99999, colors: ['#ffffff', '#ffdf00', '#3b82f6'] });
            confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, zIndex: 99999, colors: ['#ffffff', '#ffdf00', '#3b82f6'] });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());
    }
}

function fecharAnimacaoMaestria() {
    const m = document.getElementById('modal-maestria-anim');
    const c = document.getElementById('modal-maestria-anim-content');
    
    m.classList.add('opacity-0');
    c.classList.add('scale-50');
    
    setTimeout(() => {
        m.classList.add('hidden');
    }, 1000);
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
    const badge = patentesBadges.find(b => b.id === badgeId) || maestriasBadges.find(b => b.id === badgeId);
    if (!badge) return;

    if (bEl?.dataset?.unlocked !== "true") {
        // --- MODAL DE CONQUISTA BLOQUEADA ---
        const mL = document.getElementById('modal-badge-locked');
        if (!mL) return;
        const imgL  = document.getElementById('mbl-img');
        const nameL = document.getElementById('mbl-name');
        const reqL  = document.getElementById('mbl-requisitos');
        if (imgL)  { imgL.src = badge.img; imgL.className = 'w-full h-full object-cover rounded-full grayscale opacity-50'; }
        if (nameL) nameL.innerText = badge.nome;
        if (reqL)  reqL.innerText  = badge.requisitos || 'Complete as missões necessárias para desbloquear.';
        mL.classList.remove('hidden');
        setTimeout(() => {
            const c = document.getElementById('mbl-content');
            if (c) c.classList.remove('scale-95');
        }, 50);
        return;
    }

    // --- MODAL DE CONQUISTA DESBLOQUEADA (comportamento original) ---
    document.getElementById('modal-badge-title').innerText = badge.nome;
    document.getElementById('modal-badge-desc').innerText = badge.desc;
    document.getElementById('modal-badge-subtitle').innerText = badge.titulo.includes("Maestria") || badge.titulo.includes("Supremo") ? "🏆 " + badge.titulo : "🎖️ Patente: " + badge.titulo;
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

function fecharModalBadgeLocked() {
    const mL = document.getElementById('modal-badge-locked');
    const c  = document.getElementById('mbl-content');
    if (c)  c.classList.add('scale-95');
    setTimeout(() => { if (mL) mL.classList.add('hidden'); }, 300);
}

async function compartilharBadge() {
    const t = document.getElementById('modal-badge-title').innerText;
    const p = document.getElementById('gamification-patente').innerText;
    const shareData = {
        title: 'Conquista: ' + t,
        text: `Acabei de conquistar o badge Mestre: ${t} na expedição Monte Universo - Serra da Bocaina! 🌌`,
        url: 'https://monteuniverso.com.br'
    };

    if (navigator.share) {
        try { await navigator.share(shareData); } catch (err) { }
    } else {
        mostrarToastGamificacao("Compartilhamento não suportado neste dispositivo.");
    }
}

// Funções de Interação das Recompensas
function gerarAtestado() {
    let nome = localStorage.getItem('alunoNome');
    if (!nome) {
        nome = prompt('Digite seu nome completo para o certificado:');
        if (nome) localStorage.setItem('alunoNome', nome);
    }
    if (!nome) return; // cancelou o prompt

    // Geração simples em nova aba convertida pra PDF nativamente (ou window.print())
    const win = window.open('', '_blank');
    win.document.write(`
        <html>
        <head>
            <title>Certificado Monte Universo - ${nome}</title>
            <style>
                body { background: #111; color: #fff; font-family: sans-serif; text-align: center; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
                .cert-container { max-width: 800px; padding: 40px; border: 4px solid #indigo-900; background: #000; box-shadow: 0 0 50px rgba(99,102,241,0.2); }
                h1 { color: #818cf8; letter-spacing: 2px; }
                p { font-size: 18px; color: #d1d5db; line-height: 1.6; }
                .signature { margin-top: 50px; border-top: 1px solid #4b5563; padding-top: 10px; display: inline-block; width: 250px; font-weight: bold; color: #9ca3af; }
            </style>
        </head>
        <body>
            <div class="cert-container">
                <h1 style="font-size: 32px; text-transform: uppercase;">Atestado de Performance Técnica</h1>
                <p style="margin-top:20px;">Certificamos que</p>
                <h2 style="font-size: 36px; padding: 10px 0; color: #fff; border-bottom: 2px solid #22c55e;">${nome}</h2>
                <p>concluiu com êxito os desafios de campo sob condições climáticas intensas na Serra da Bocaina, demonstrando exímio domínio do equipamento e conhecimento astronômico prático no Workshop Monte Universo.</p>
                <div class="signature">Instrutor Guilherme<br><span style="font-size:12px; font-weight:normal;">Expedição Monte Universo</span></div>
            </div>
            <script>window.print();</script>
        </body>
        </html>
    `);
    win.document.close();
}

function agendarMentoria() {
    const pts = gamificationState.pontos;
    const msg = encodeURIComponent(`Olá Guilherme! Consegui ${pts} pontos no App Monte Universo e liberei o bate-papo VIP de 30 minutos (Lobo-Guará). Quando podemos agendar?`);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
}

function solicitarFineArt() {
    const nome = localStorage.getItem('alunoNome') || 'Nome_Aluno';
    const msg = encodeURIComponent(`Missão dada é missão cumprida! Eu platinado o App Monte Universo (Chave do Universo) e vim solicitar meu prêmio lendário Fine Art 60x90. Me chamo ${nome}.`);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
}

// ============================================================
// FUNÇÃO CANÔNICA DE CONCLUSÃO — roda dentro do módulo gami2.js
// para garantir que gamificationState (local) é sempre o mesmo
// objeto que calcularPontosTotais() lê.
// ============================================================

/**
 * Conclui uma missão: marca como feita, soma pontos, persiste, re-renderiza.
 * Chamada por script.js após PIN correto validado.
 * @param {string} id - ID da missão (ex: "m1-1")
 */
function concluirMissao(id) {
    if (!id) return;
    if (gamificationState.concluidas.includes(id)) return; // já marcada

    // Remove de pendentes (se estava lá por sensor)
    gamificationState.pendentes = (gamificationState.pendentes || []).filter(p => p !== id);
    // Marca como concluída
    gamificationState.concluidas.push(id);

    // Calcula pontos e persiste
    const pts = calcularPontosTotais(); // já faz localStorage.setItem

    // Feedback visual
    let ptsGanho = 0;
    missoesGamificacao.forEach(mod =>
        mod.missoes.forEach(m => { if (m.id === id) ptsGanho = m.pts; })
    );

    // Verifica maestrias
    const modId = id.split('-')[0]; // ex: "m1" de "m1-2"
    if (verificarMaestrias(modId)) {
        const badge = maestriasBadges.find(b => b.modId === modId);
        if (badge) setTimeout(() => dispararAnimacaoMaestria(badge), 800);
    }
    if (verificarMaestrias('supremo')) {
        const badge = maestriasBadges.find(b => b.modId === 'supremo');
        if (badge) setTimeout(() => dispararAnimacaoMaestria(badge), 1200);
    }

    // UX: Flash de conclusão e Confetes
    if (window.confetti) {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 }, zIndex: 9999, colors: ['#10b981', '#34d399', '#ffffff'] });
    }

    renderizarDesafios();
    return ptsGanho;
}

// Globalize functions for use in script.js and HTML
window.renderizarDesafios  = renderizarDesafios;
window.toggleMissao        = toggleMissao;
window.toggleAccordion     = toggleAccordion;
window.abrirModalBadge     = abrirModalBadge;
window.fecharModalBadge    = fecharModalBadge;
window.compartilharBadge   = compartilharBadge;
window.fecharAnimacaoMaestria = fecharAnimacaoMaestria;
window.fecharModalBadgeLocked = fecharModalBadgeLocked;
window.concluirMissao      = concluirMissao;

window.gerarAtestado       = gerarAtestado;
window.agendarMentoria     = agendarMentoria;
window.solicitarFineArt    = solicitarFineArt;

// Expõe estado para script.js (sensor missions)
window.gamificationState   = gamificationState;
window.missoesGamificacao  = missoesGamificacao;
