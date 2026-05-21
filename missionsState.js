import { createStore } from 'zustand/vanilla';

// Cria o store do Zustand para um gerenciamento indestrutível do estado offline
export const missionStore = createStore((set, get) => ({
    concluidas: JSON.parse(localStorage.getItem('mu_gamification_concluidas')) || [],
    altitudes: JSON.parse(localStorage.getItem('mu_gamification_alts')) || {},

    concluirMissao: (id, altitudeData = null) => set((state) => {
        if (state.concluidas.includes(id)) return state;
        
        const newConcluidas = [...state.concluidas, id];
        const newAltitudes = { ...state.altitudes };
        if (altitudeData) {
            newAltitudes[`alt_${id}`] = altitudeData;
            localStorage.setItem('mu_gamification_alts', JSON.stringify(newAltitudes));
        }
        
        localStorage.setItem('mu_gamification_concluidas', JSON.stringify(newConcluidas));
        
        return { concluidas: newConcluidas, altitudes: newAltitudes };
    }),

    resetProgresso: () => set(() => {
        localStorage.removeItem('mu_gamification_concluidas');
        localStorage.removeItem('mu_gamification_alts');
        return { concluidas: [], altitudes: {} };
    }),

    getPontuacao: (mockModules) => {
        const concluidas = get().concluidas;
        let pts = 0;
        mockModules.forEach(mod => {
            mod.missoes.forEach(m => {
                if (concluidas.includes(m.id)) pts += m.pts;
            });
        });
        return pts;
    }
}));
