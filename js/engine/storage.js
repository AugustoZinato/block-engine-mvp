const STORAGE_PREFIX = 'agentica_';
const STORAGE_SALT = 'DungeonCoder2026!@#Sec';
const STORAGE_VERSION = 1;

function computeSignature(str) {
    let hash = 0;
    const data = STORAGE_SALT + str;
    for (let i = 0; i < data.length; i++) {
        hash = ((hash << 5) - hash) + data.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash).toString(36);
}

// In-memory mirror of last valid blob for each key — detects manual tampering
const _saveMirror = new Map();

function logTamperWarning(key) {
    console.error(
        `[Block Engine] ⛔ Modificação manual detectada no localStorage!\n` +
        `A chave "${key}" foi alterada indevidamente. Os dados originais foram restaurados automaticamente.\n` +
        `Não manipule o localStorage manualmente — isso pode causar perda de progresso.`
    );
}

function restoreFromMirror(key) {
    const mirrorBlob = _saveMirror.get(key);
    if (mirrorBlob !== undefined) {
        localStorage.setItem(key, mirrorBlob);
        try {
            return JSON.parse(JSON.parse(atob(mirrorBlob)).p).d;
        } catch {
            return null;
        }
    }
    localStorage.removeItem(key);
    return null;
}

function secureSave(key, data) {
    try {
        const payload = JSON.stringify({ v: STORAGE_VERSION, d: data });
        const sig = computeSignature(payload);
        const blob = btoa(JSON.stringify({ s: sig, p: payload }));
        localStorage.setItem(key, blob);
        _saveMirror.set(key, blob);
    } catch {
        // Silently fail - no errors propagated
    }
}

function secureLoad(key) {
    const raw = localStorage.getItem(key);

    // Case 1: Key was deleted
    if (raw === null) {
        if (_saveMirror.has(key)) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }
        return null;
    }

    try {
        const decoded = JSON.parse(atob(raw));
        if (!decoded || !decoded.s || !decoded.p) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }
        const expectedSig = computeSignature(decoded.p);
        if (decoded.s !== expectedSig) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }
        const parsed = JSON.parse(decoded.p);
        if (parsed.v !== STORAGE_VERSION) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }

        _saveMirror.set(key, raw);
        return parsed.d;
    } catch {
        logTamperWarning(key);
        return restoreFromMirror(key);
    }
}

// Periodic integrity check — detects live tampering between operations
function startIntegrityCheck() {
    setInterval(() => {
        for (const [key, expectedBlob] of _saveMirror) {
            try {
                const currentBlob = localStorage.getItem(key);
                if (currentBlob !== expectedBlob) {
                    logTamperWarning(key);
                    if (currentBlob === null) {
                        localStorage.setItem(key, expectedBlob);
                    } else {
                        localStorage.setItem(key, expectedBlob);
                    }
                }
            } catch {
                // Silently skip if localStorage is unavailable
            }
        }
    }, 1500);
}

// Start integrity monitor on module load
startIntegrityCheck();

function validateInt(value, min, max, def) {
    if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) return def;
    return Math.max(min, Math.min(max, Math.floor(Math.abs(value))));
}

function validateString(value, maxLen, def) {
    if (typeof value !== 'string') return def;
    return value.trim().slice(0, maxLen);
}

const MOCK_RANKINGS = [
    { name: 'Kenji', level: 1, deaths: 0, movements: 8,  score: 1200,  date: 'Mock', perfect: true },
    { name: 'Kenji', level: 2, deaths: 0, movements: 10, score: 2600,  date: 'Mock', perfect: true },
    { name: 'Kenji', level: 3, deaths: 0, movements: 12, score: 4100,  date: 'Mock', perfect: true },
    { name: 'Kenji', level: 4, deaths: 0, movements: 14, score: 5700,  date: 'Mock', perfect: true },
    { name: 'Kenji', level: 5, deaths: 0, movements: 18, score: 10000, date: 'Mock', perfect: true },
    { name: 'Mori',  level: 1, deaths: 2, movements: 15, score: 800,   date: 'Mock' },
    { name: 'Mori',  level: 2, deaths: 3, movements: 22, score: 1800,  date: 'Mock' },
    { name: 'Mori',  level: 3, deaths: 5, movements: 30, score: 3000,  date: 'Mock' }
];

function bfsOptimalMoves(map, startX, startY, targetX, targetY) {
    const SIZE = 10;
    const dist = Array.from({ length: SIZE }, () => Array(SIZE).fill(-1));
    const q = [{ x: startX, y: startY }];
    dist[startY][startX] = 0;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    while (q.length > 0) {
        const { x, y } = q.shift();
        for (const [dx, dy] of dirs) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE && dist[ny][nx] === -1) {
                const cell = map[ny][nx];
                if (cell !== 'wall' && cell !== 'hole' && cell !== 'boss') {
                    dist[ny][nx] = dist[y][x] + 1;
                    q.push({ x: nx, y: ny });
                }
            }
        }
    }
    return dist[targetY][targetX];
}

export const Storage = {
    saveProgress(data) {
        const payload = {
            level: validateInt(data.level, 0, 49, 0),
            coins: validateInt(data.coins, 0, 100, 0),
            keys: validateInt(data.keys, 0, 10, 0),
            deaths: validateInt(data.deaths, 0, 9999, 0),
            score: validateInt(data.score, 0, 999999, 0),
            movements: validateInt(data.movements, 0, 9999, 0),
            playerName: validateString(data.playerName, 20, ''),
            lastSaved: Date.now()
        };
        secureSave(`${STORAGE_PREFIX}progress`, payload);
    },

    loadProgress() {
        const data = secureLoad(`${STORAGE_PREFIX}progress`);
        if (!data) return null;
        return {
            level: validateInt(data.level, 0, 49, 0),
            coins: validateInt(data.coins, 0, 100, 0),
            keys: validateInt(data.keys, 0, 10, 0),
            deaths: validateInt(data.deaths, 0, 9999, 0),
            score: validateInt(data.score, 0, 999999, 0),
            movements: validateInt(data.movements, 0, 9999, 0),
            playerName: validateString(data.playerName, 20, '')
        };
    },

    saveWorkspace(blocks) {
        if (!Array.isArray(blocks)) return;
        secureSave(`${STORAGE_PREFIX}workspace`, blocks);
    },

    loadWorkspace() {
        const data = secureLoad(`${STORAGE_PREFIX}workspace`);
        if (!Array.isArray(data)) return null;
        return data;
    },

    saveRanking(ranking) {
        if (!Array.isArray(ranking)) return;
        const userEntries = ranking.filter(e => e.date !== 'Mock');
        secureSave(`${STORAGE_PREFIX}ranking`, userEntries);
    },

    loadRanking() {
        const raw = secureLoad(`${STORAGE_PREFIX}ranking`);
        let userEntries = Array.isArray(raw) ? raw : [];
        return [...MOCK_RANKINGS, ...userEntries];
    },

    addRankingEntry(entry) {
        if (!entry || typeof entry !== 'object') return;
        const raw = secureLoad(`${STORAGE_PREFIX}ranking`);
        let userEntries = Array.isArray(raw) ? raw : [];
        userEntries.push({
            name: validateString(entry.name, 20, 'Anônimo'),
            level: validateInt(entry.level, 1, 50, 1),
            deaths: validateInt(entry.deaths, 0, 9999, 0),
            movements: validateInt(entry.movements, 0, 9999, 0),
            score: validateInt(entry.score, 0, 999999, 0),
            date: new Date().toLocaleDateString('pt-BR')
        });
        secureSave(`${STORAGE_PREFIX}ranking`, userEntries);
    },

    getRankingsByScore() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => b.score - a.score).slice(0, 10);
    },

    getRankingsByScoreForLevel(level) {
        const ranking = this.loadRanking();
        return [...ranking]
            .filter(e => e.level === level)
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
    },

    getRankingsByDeaths() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => a.deaths - b.deaths || b.level - a.level).slice(0, 10);
    },

    getRankingsByDeathsForLevel(level) {
        const ranking = this.loadRanking();
        return [...ranking]
            .filter(e => e.level === level)
            .sort((a, b) => a.deaths - b.deaths || b.level - a.level)
            .slice(0, 10);
    },

    getRankingsByMovements() {
        const ranking = this.loadRanking();
        return [...ranking].sort((a, b) => a.movements - b.movements || b.level - a.level).slice(0, 10);
    },

    getRankingsByMovementsForLevel(level) {
        const ranking = this.loadRanking();
        return [...ranking]
            .filter(e => e.level === level)
            .sort((a, b) => a.movements - b.movements || b.level - a.level)
            .slice(0, 10);
    },

    getAggregatedRankingsByScore() {
        const ranking = this.loadRanking();
        const grouped = {};
        for (const entry of ranking) {
            if (!grouped[entry.name]) {
                grouped[entry.name] = { name: entry.name, score: 0, deaths: 0, movements: 0, levels: 0, perfect: true };
            }
            grouped[entry.name].score += entry.score || 0;
            grouped[entry.name].deaths += entry.deaths || 0;
            grouped[entry.name].movements += entry.movements || 0;
            grouped[entry.name].levels++;
            if (!entry.perfect) grouped[entry.name].perfect = false;
        }
        return Object.values(grouped).sort((a, b) => b.score - a.score).slice(0, 10);
    },

    getAggregatedRankingsByDeaths() {
        const ranking = this.loadRanking();
        const grouped = {};
        for (const entry of ranking) {
            if (!grouped[entry.name]) {
                grouped[entry.name] = { name: entry.name, score: 0, deaths: 0, movements: 0, levels: 0, perfect: true };
            }
            grouped[entry.name].score += entry.score || 0;
            grouped[entry.name].deaths += entry.deaths || 0;
            grouped[entry.name].movements += entry.movements || 0;
            grouped[entry.name].levels++;
            if (!entry.perfect) grouped[entry.name].perfect = false;
        }
        return Object.values(grouped).sort((a, b) => a.deaths - b.deaths || b.score - a.score).slice(0, 10);
    },

    getAggregatedRankingsByMovements() {
        const ranking = this.loadRanking();
        const grouped = {};
        for (const entry of ranking) {
            if (!grouped[entry.name]) {
                grouped[entry.name] = { name: entry.name, score: 0, deaths: 0, movements: 0, levels: 0, perfect: true };
            }
            grouped[entry.name].score += entry.score || 0;
            grouped[entry.name].deaths += entry.deaths || 0;
            grouped[entry.name].movements += entry.movements || 0;
            grouped[entry.name].levels++;
            if (!entry.perfect) grouped[entry.name].perfect = false;
        }
        return Object.values(grouped).sort((a, b) => a.movements - b.movements || b.score - a.score).slice(0, 10);
    },

    validateStarEntry(value) {
        if (!value || typeof value !== 'object') return null;
        return {
            earned: validateInt(value.earned, 1, 3, 1),
            deaths: validateInt(value.deaths, 0, 9999, 0),
            movements: validateInt(value.movements, 0, 9999, 0)
        };
    },

    saveStars(level, data) {
        try {
            const lv = validateInt(level, 1, 50, 1);
            const entry = this.validateStarEntry(data);
            if (!entry) return { earned: 1, deaths: 0, movements: 0, isRecord: false };

            const all = this.loadStars();
            const prev = all[lv];

            let isRecord = false;
            if (!prev || entry.earned > prev.earned) {
                isRecord = true;
            }

            all[lv] = { ...entry, isRecord };
            secureSave(`${STORAGE_PREFIX}stars`, all);
            return all[lv];
        } catch {
            return { earned: 1, deaths: 0, movements: 0, isRecord: false };
        }
    },

    loadStars() {
        try {
            const data = secureLoad(`${STORAGE_PREFIX}stars`);
            if (!data || typeof data !== 'object' || Array.isArray(data)) return {};

            const result = {};
            for (const key of Object.keys(data)) {
                const level = parseInt(key, 10);
                if (!isNaN(level) && level >= 1 && level <= 50) {
                    const entry = this.validateStarEntry(data[key]);
                    if (entry) result[level] = entry;
                }
            }
            return result;
        } catch {
            return {};
        }
    },

    getLevelStars(level) {
        try {
            const all = this.loadStars();
            const lv = validateInt(level, 1, 50, 1);
            return this.validateStarEntry(all[lv]);
        } catch {
            return null;
        }
    },

    calculateLevelBenchmark(levelData) {
        if (!levelData || !levelData.map || !levelData.player) {
            return { maxScore: 0, optimalMoves: 20 };
        }
        const map = levelData.map;
        const player = levelData.player;
        const boss = levelData.boss;

        let maxScore = 0;
        let coinCount = 0;
        let keyPos = null;
        let doorPos = null;

        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                const cell = map[y][x];
                if (cell === 'coin') coinCount++;
                if (cell === 'key') keyPos = { x, y };
                if (cell === 'door') doorPos = { x, y };
            }
        }

        maxScore += coinCount * 100;
        maxScore += keyPos ? 200 : 0;
        maxScore += 500;
        if (boss) maxScore += 1000;

        let optimalMoves = 0;
        if (keyPos && doorPos) {
            const toKey = bfsOptimalMoves(map, player.x, player.y, keyPos.x, keyPos.y);
            if (toKey > 0) {
                const toDoor = bfsOptimalMoves(map, keyPos.x, keyPos.y, doorPos.x, doorPos.y);
                if (toDoor > 0) {
                    optimalMoves = toKey + toDoor;
                }
            }
        }

        if (boss) {
            const toBoss = bfsOptimalMoves(map, player.x, player.y, boss.x, boss.y);
            if (toBoss > 0) optimalMoves = Math.max(optimalMoves, toBoss);
        }

        return { maxScore, optimalMoves: optimalMoves > 0 ? optimalMoves : 20 };
    },

    validateRankingEntry(entry, levelData) {
        if (!entry || typeof entry !== 'object') return false;
        const benchmark = this.calculateLevelBenchmark(levelData);

        const moves = validateInt(entry.movements, 0, 9999, 0);
        const score = validateInt(entry.score, 0, 999999, 0);
        const deaths = validateInt(entry.deaths, 0, 9999, 0);

        if (moves <= 0 && benchmark.optimalMoves > 0) return false;

        const minPossibleMoves = Math.max(1, Math.floor(benchmark.optimalMoves * 0.5));
        if (moves < minPossibleMoves) return false;

        const maxPossibleScore = benchmark.maxScore + (deaths * 0);
        const maxPossibleWithDeaths = benchmark.maxScore + 100;
        if (score > maxPossibleWithDeaths + 100) return false;

        if (deaths === 0 && moves < benchmark.optimalMoves && benchmark.optimalMoves > 0) return false;

        if (moves > 999 || deaths > 100 || score > 100000) return false;

        return true;
    },

    saveContinueState(data) {
        if (!data || typeof data !== 'object') return;
        const payload = {
            level: validateInt(data.level, 0, 49, 0),
            stats: data.stats ? {
                coins: validateInt(data.stats.coins, 0, 100, 0),
                keys: validateInt(data.stats.keys, 0, 10, 0),
                deaths: validateInt(data.stats.deaths, 0, 9999, 0),
                score: validateInt(data.stats.score, 0, 999999, 0),
                movements: validateInt(data.stats.movements, 0, 9999, 0)
            } : { coins: 0, keys: 0, deaths: 0, score: 0, movements: 0 },
            stage: data.stage || null
        };
        secureSave(`${STORAGE_PREFIX}continue`, payload);
    },

    loadContinueState() {
        const data = secureLoad(`${STORAGE_PREFIX}continue`);
        if (!data) return null;
        return data;
    },

    clearContinueState() {
        try {
            localStorage.removeItem(`${STORAGE_PREFIX}continue`);
            _saveMirror.delete(`${STORAGE_PREFIX}continue`);
        } catch {
            // Silently fail
        }
    },

    clearAll() {
        try {
            const keys = Object.keys(localStorage).filter(k => k.startsWith(STORAGE_PREFIX));
            keys.forEach(k => {
                localStorage.removeItem(k);
                _saveMirror.delete(k);
            });
        } catch {
            // Silently fail
        }
    },

    // ── Per-User Star Ranking Table ──
    // Structure: { "PlayerName": { "1": { earned, deaths, movements, score }, ... } }

    validatePlayerName(name) {
        const cleaned = validateString(name, 20, '');
        return cleaned || 'Jogador Anônimo';
    },

    loadStarRankingTable() {
        try {
            const data = secureLoad(`${STORAGE_PREFIX}star_ranking`);
            if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
            const result = {};
            for (const playerName of Object.keys(data)) {
                const levels = data[playerName];
                if (!levels || typeof levels !== 'object' || Array.isArray(levels)) continue;
                const validLevels = {};
                for (const levelKey of Object.keys(levels)) {
                    const lv = parseInt(levelKey, 10);
                    if (!isNaN(lv) && lv >= 1 && lv <= 50) {
                        const entry = this.validateStarEntry(levels[levelKey]);
                        if (entry) validLevels[lv] = entry;
                    }
                }
                if (Object.keys(validLevels).length > 0) {
                    result[playerName] = validLevels;
                }
            }
            return result;
        } catch {
            return {};
        }
    },

    savePlayerStarRecord(playerName, level, data) {
        try {
            const name = this.validatePlayerName(playerName);
            const lv = validateInt(level, 1, 50, 1);
            const entry = this.validateStarEntry(data);
            if (!entry) return null;

            const table = this.loadStarRankingTable();
            const playerLevels = table[name] || {};
            const prev = playerLevels[lv];

            // Only save if new star count is greater than previous record
            if (prev && entry.earned <= prev.earned) return prev;

            const record = {
                earned: entry.earned,
                deaths: entry.deaths,
                movements: entry.movements,
                score: validateInt(data.score, 0, 999999, 0)
            };

            playerLevels[lv] = record;
            table[name] = playerLevels;
            secureSave(`${STORAGE_PREFIX}star_ranking`, table);
            return record;
        } catch {
            return null;
        }
    },

    loadPlayerStarRecord(playerName, level) {
        try {
            const name = this.validatePlayerName(playerName);
            const lv = validateInt(level, 1, 50, 1);
            const table = this.loadStarRankingTable();
            const playerLevels = table[name];
            if (!playerLevels) return null;
            return this.validateStarEntry(playerLevels[lv]);
        } catch {
            return null;
        }
    },

    getStarRankingForLevel(level) {
        try {
            const lv = validateInt(level, 1, 50, 1);
            const table = this.loadStarRankingTable();
            const results = [];
            for (const playerName of Object.keys(table)) {
                const entry = this.validateStarEntry(table[playerName][lv]);
                if (entry) {
                    results.push({ name: playerName, ...entry });
                }
            }
            return results.sort((a, b) => b.earned - a.earned || a.movements - b.movements);
        } catch {
            return [];
        }
    }
};
