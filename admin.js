/* 
 * ADMIN HUB — Monte Universo v2.0
 * Lógica de sincronização em tempo real via Firestore.
 */

// Inicializa Firebase Compat (conforme importado no HTML)
const firebase = window.firebase;
const firebaseConfig = window.firebaseConfig;

if (!firebase || !firebaseConfig || firebaseConfig.apiKey === "SUA_API_KEY") {
    console.warn("⚠️ Firebase não configurado ou config incompleta.");
} else {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

// ============================================================
// 1. MURAL DE AVISOS
// ============================================================
window.publishNotice = async () => {
    const text = document.getElementById('admin-notice-text').value.trim();
    if (!text) return;
    
    try {
        await db.collection('settings').doc('global').set({
            bannerMessage: text,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        _toast("Aviso publicado!");
    } catch (e) {
        console.error(e);
        _toast("Erro ao publicar aviso", "error");
    }
};

window.clearNotice = async () => {
    try {
        await db.collection('settings').doc('global').set({
            bannerMessage: "",
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        document.getElementById('admin-notice-text').value = "";
        _toast("Aviso removido.");
    } catch (e) {
        _toast("Erro ao limpar", "error");
    }
};

// ============================================================
// 2. STATUS DO CÉU
// ============================================================
window.setSkyStatus = async (status) => {
    try {
        await db.collection('settings').doc('global').set({
            skyStatus: status,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        _updateStatusUI(status);
        _toast(`Status alterado para: ${status.toUpperCase()}`);
    } catch (e) {
        _toast("Erro ao alterar status", "error");
    }
};

function _updateStatusUI(activeStatus) {
    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.classList.remove('active', 'border-indigo-500', 'bg-indigo-900/10');
        if (btn.id === `btn-status-${activeStatus}`) {
            btn.classList.add('active', 'border-indigo-500', 'bg-indigo-900/10');
        }
    });
}

// ============================================================
// 3. RANKING / LEADERBOARD
// ============================================================
function loadRanking() {
    db.collection('students').orderBy('points', 'desc').onSnapshot(snapshot => {
        const listEl = document.getElementById('admin-ranking-list');
        const countEl = document.getElementById('aluno-count');
        
        if (!listEl) return;
        listEl.innerHTML = "";
        countEl.innerText = `${snapshot.size} Alunos`;
        
        if (snapshot.empty) {
            listEl.innerHTML = `<div class="py-8 text-center text-zinc-700 font-bold uppercase text-[9px]">Nenhum aluno logado</div>`;
            return;
        }

        snapshot.forEach(doc => {
            const data = doc.data();
            const id = doc.id;
            
            const card = document.createElement('div');
            card.className = "flex items-center justify-between p-3 bg-zinc-900/50 border border-white/5 rounded-xl";
            card.innerHTML = `
                <div class="flex flex-col">
                    <span class="text-[10px] font-black uppercase text-white">${data.name || 'Aluno'}</span>
                    <span class="text-[8px] font-mono text-zinc-500">${id}</span>
                </div>
                <div class="flex items-center gap-3">
                    <div class="text-right mr-2">
                        <span class="text-xs font-black text-indigo-400">${data.points || 0}</span>
                        <p class="text-[7px] text-zinc-600 uppercase font-black">pontos</p>
                    </div>
                    <div class="flex gap-1">
                        <button onclick="adjustScore('${id}', -10)" class="w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-lg hover:bg-red-900/30 transition text-zinc-500 hover:text-red-400">-</button>
                        <button onclick="adjustScore('${id}', 10)" class="w-6 h-6 flex items-center justify-center bg-zinc-800 rounded-lg hover:bg-emerald-900/30 transition text-zinc-500 hover:text-emerald-400">+</button>
                    </div>
                </div>
            `;
            listEl.appendChild(card);
        });
    });
}

window.adjustScore = async (studentId, delta) => {
    try {
        const ref = db.collection('students').doc(studentId);
        await firebase.firestore().runTransaction(async (transaction) => {
            const doc = await transaction.get(ref);
            if (!doc.exists) return;
            const newPoints = (doc.data().points || 0) + delta;
            transaction.update(ref, { points: Math.max(0, newPoints) });
        });
    } catch (e) {
        console.error(e);
    }
};

// ============================================================
// 4. PIN DE VALIDAÇÃO
// ============================================================
window.generateNewPin = async () => {
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    try {
        await db.collection('settings').doc('global').set({
            validationPin: pin,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        _toast(`Novo PIN Gerado: ${pin}`);
    } catch (e) {
        _toast("Erro ao gerar PIN", "error");
    }
};

function listenSettings() {
    db.collection('settings').doc('global').onSnapshot(doc => {
        if (!doc.exists) return;
        const data = doc.data();
        
        // Update PIN UI
        if (data.validationPin) {
            document.getElementById('admin-pin-display').innerText = data.validationPin;
        }
        
        // Update Sky Status UI
        if (data.skyStatus) {
            _updateStatusUI(data.skyStatus);
        }
    });
}

// ============================================================
// UTILS
// ============================================================
function _toast(msg, type = "success") {
    // Implementação simples de toast para o admin
    const t = document.createElement('div');
    t.className = `fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest z-[100] transition-opacity duration-300`;
    t.style.backgroundColor = type === "success" ? "#10b981" : "#ef4444";
    t.style.color = "white";
    t.innerText = msg;
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 300); }, 3000);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) window.lucide.createIcons();
    loadRanking();
    listenSettings();
});
