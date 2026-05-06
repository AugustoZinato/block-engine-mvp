const STORAGE_PREFIX = 'agentica_';

export const Storage = {
    saveProgress(data) {
        const payload = {
            level: data.level ?? 1,
            coins: data.coins ?? 0,
            keys: data.keys ?? 0,
            deaths: data.deaths ?? 0,
            score: data.score ?? 0,
            ranking: data.ranking ?? [],
            lastSaved: Date.now()
        };
        localStorage.setItem(`${STORAGE_PREFIX}progress`, JSON.stringify(payload));
    },

    loadProgress() {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}progress`);
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    },

    saveWorkspace(blocks) {
        localStorage.setItem(`${STORAGE_PREFIX}workspace`, JSON.stringify(blocks));
    },

    loadWorkspace() {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}workspace`);
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    },

    saveRanking(ranking) {
        localStorage.setItem(`${STORAGE_PREFIX}ranking`, JSON.stringify(ranking));
    },

    loadRanking() {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}ranking`);
        if (!raw) return [];
        try {
            return JSON.parse(raw);
        } catch {
            return [];
        }
    },

    addRankingEntry(entry) {
        const ranking = this.loadRanking();
        ranking.push({
            ...entry,
            date: new Date().toLocaleDateString('pt-BR')
        });
        ranking.sort((a, b) => b.score - a.score);
        this.saveRanking(ranking.slice(0, 10));
    },

    clearAll() {
        localStorage.removeItem(`${STORAGE_PREFIX}progress`);
        localStorage.removeItem(`${STORAGE_PREFIX}workspace`);
        localStorage.removeItem(`${STORAGE_PREFIX}ranking`);
    }
};
