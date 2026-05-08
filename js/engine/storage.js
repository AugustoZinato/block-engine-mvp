const STORAGE_PREFIX = 'agentica_';

const MOCK_RANKINGS = [
    { name: 'Kenji', level: 5, deaths: 0, movements: 20, score: 10000, date: 'Mock', perfect: true },
    { name: 'Mori', level: 4, deaths: 5, movements: 45, score: 6000, date: 'Mock' }
];

export const Storage = {
    saveProgress(data) {
        const payload = {
            level: data.level ?? 1,
            coins: data.coins ?? 0,
            keys: data.keys ?? 0,
            deaths: data.deaths ?? 0,
            score: data.score ?? 0,
            movements: data.movements ?? 0,
            playerName: data.playerName ?? '',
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
        let ranking = [];
        if (raw) {
            try {
                ranking = JSON.parse(raw);
            } catch {
                ranking = [];
            }
        }
        if (ranking.length === 0) {
            ranking = [...MOCK_RANKINGS];
            this.saveRanking(ranking);
        }
        return ranking;
    },

    addRankingEntry(entry) {
        const ranking = this.loadRanking();
        ranking.push({
            ...entry,
            date: new Date().toLocaleDateString('pt-BR')
        });
        this.saveRanking(ranking);
    },

    getRankingsByScore() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => b.score - a.score).slice(0, 10);
    },

    getRankingsByDeaths() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => a.deaths - b.deaths || b.level - a.level).slice(0, 10);
    },

    getRankingsByMovements() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => a.movements - b.movements || b.level - a.level).slice(0, 10);
    },

    saveContinueState(data) {
        localStorage.setItem(`${STORAGE_PREFIX}continue`, JSON.stringify(data));
    },

    loadContinueState() {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}continue`);
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    },

    clearContinueState() {
        localStorage.removeItem(`${STORAGE_PREFIX}continue`);
    },

    clearAll() {
        localStorage.removeItem(`${STORAGE_PREFIX}progress`);
        localStorage.removeItem(`${STORAGE_PREFIX}workspace`);
        localStorage.removeItem(`${STORAGE_PREFIX}continue`);
        localStorage.removeItem(`${STORAGE_PREFIX}ranking`);
    }
};
