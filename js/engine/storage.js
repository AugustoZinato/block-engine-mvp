const STORAGE_PREFIX = 'agentica_';
const STORAGE_SALT = 'DungeonCoder2026!@#Sec';
const STORAGE_VERSION = 1;

function generateId() {
    return Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}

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

// Backup stores data as signed+encoded blob (integrity protected)
function backupSave(key, data) {
    secureSave(key + '_backup', data);
}

function backupLoad(key) {
    const bk = key + '_backup';

    // 1. Try signed blob backup (primary format)
    try {
        const rawBackup = localStorage.getItem(bk);
        if (rawBackup) {
            const decoded = JSON.parse(b64Decode(rawBackup));
            if (decoded && decoded.s && decoded.p) {
                const inner = JSON.parse(decoded.p);
                if (inner && inner.d !== undefined) {
                    secureSave(key, inner.d);
                    secureSave(bk, inner.d);
                    return inner.d;
                }
            }
        }
    } catch { }
    
    // 2. Fallback: plain JSON (deprecated — only exists from earlier versions)
    try {
        const raw = localStorage.getItem(key + '_backup_plain');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed !== null && typeof parsed === 'object') {
                secureSave(key, parsed);
                secureSave(bk, parsed);
                localStorage.removeItem(key + '_backup_plain');
                return parsed;
            }
        }
    } catch { }
    
    return null;
}

function backupDelete(key) {
    try {
        localStorage.removeItem(key + '_backup');
        localStorage.removeItem(key + '_backup_plain'); // legacy cleanup
        _saveMirror.delete(key + '_backup');
    } catch { }
}

function logTamperWarning(key) {
    console.error(
        `[Block Engine] ⛔ Modificação manual detectada no localStorage!\n` +
        `A chave "${key}" foi alterada indevidamente. Os dados originais foram restaurados automaticamente.\n` +
        `Não manipule o localStorage manualmente — isso pode causar perda de progresso.`
    );
}

function b64Encode(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
}

function b64Decode(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}

function restoreFromMirror(key) {
    const mirrorBlob = _saveMirror.get(key);
    if (mirrorBlob !== undefined) {
        localStorage.setItem(key, mirrorBlob);
        try {
            return JSON.parse(JSON.parse(b64Decode(mirrorBlob)).p).d;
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
        const blob = b64Encode(JSON.stringify({ s: sig, p: payload }));
        localStorage.setItem(key, blob);
        _saveMirror.set(key, blob);
    } catch (e) {
        if (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014) {
            try {
                localStorage.removeItem(key + '_backup');
                localStorage.setItem(key, blob);
                _saveMirror.set(key, blob);
                return;
            } catch {}
        }
        // Silently fail - no errors propagated
    }
}

function secureLoad(key) {
    const raw = localStorage.getItem(key);

    // Case 1: Key was deleted
    if (raw === null) {
        if (_saveMirror.has(key)) {
            // Has mirror but no data - restore from mirror
            return restoreFromMirror(key);
        }
        return null;
    }

    // Try to parse as signed blob; if it's not in the expected format,
    // it's either old plain JSON or corrupt — return null silently.
    let decoded;
    try {
        decoded = JSON.parse(b64Decode(raw));
    } catch {
        return null; // not a valid base64 blob (likely old format)
    }

    if (!decoded || !decoded.s || !decoded.p) {
        return null; // missing signature fields (old format, not tampering)
    }

    const expectedSig = computeSignature(decoded.p);
    if (decoded.s !== expectedSig) {
        // Signature mismatch - only warn and restore if we have a mirror
        if (_saveMirror.has(key)) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }
        // No mirror - just return null, don't delete data
        return null;
    }

    try {
        const parsed = JSON.parse(decoded.p);
        if (parsed.v !== STORAGE_VERSION) {
            // Version mismatch - only warn and restore if we have a mirror
            if (_saveMirror.has(key)) {
                logTamperWarning(key);
                return restoreFromMirror(key);
            }
            // No mirror - just return null, don't delete data
            return null;
        }

        _saveMirror.set(key, raw);
        return parsed.d;
    } catch {
        // Parse error - only warn and restore if we have a mirror
        if (_saveMirror.has(key)) {
            logTamperWarning(key);
            return restoreFromMirror(key);
        }
        // No mirror - just return null, don't delete data
        return null;
    }
}

// Periodic integrity check — detects live tampering between operations
function startIntegrityCheck() {
    // Disabled for now - causes false positives on backup restoration
    return;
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

// One-time migration: encrypt any legacy _backup_plain keys to signed blobs
(function migrateLegacyPlainBackups() {
    try {
        const keys = Object.keys(localStorage);
        for (const k of keys) {
            if (k.endsWith('_backup_plain')) {
                const raw = localStorage.getItem(k);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed !== null) {
                        const baseKey = k.slice(0, -13);
                        secureSave(baseKey + '_backup', parsed);
                    }
                }
                localStorage.removeItem(k);
            }
        }
    } catch {}
})();

function validateInt(value, min, max, def) {
    if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) return def;
    return Math.max(min, Math.min(max, Math.floor(Math.abs(value))));
}

function validateString(value, maxLen, def) {
    if (typeof value !== 'string') return def;
    return value.trim().slice(0, maxLen);
}

const MOCK_RANKINGS = [
    { id: 'mock_k1', name: 'Kenji', level: 1, deaths: 0, movements: 8,  score: 1200,  blocks: 4,  date: 'Mock', perfect: true },
    { id: 'mock_k2', name: 'Kenji', level: 2, deaths: 0, movements: 10, score: 2600,  blocks: 5,  date: 'Mock', perfect: true },
    { id: 'mock_k3', name: 'Kenji', level: 3, deaths: 0, movements: 12, score: 4100,  blocks: 6,  date: 'Mock', perfect: true },
    { id: 'mock_k4', name: 'Kenji', level: 4, deaths: 0, movements: 14, score: 5700,  blocks: 7,  date: 'Mock', perfect: true },
    { id: 'mock_k5', name: 'Kenji', level: 5, deaths: 0, movements: 18, score: 10000, blocks: 8,  date: 'Mock', perfect: true },
    { id: 'mock_m1', name: 'Mori',  level: 1, deaths: 2, movements: 15, score: 800,   blocks: 8,  date: 'Mock' },
    { id: 'mock_m2', name: 'Mori',  level: 2, deaths: 3, movements: 22, score: 1800,  blocks: 12, date: 'Mock' },
    { id: 'mock_m3', name: 'Mori',  level: 3, deaths: 5, movements: 30, score: 3000,  blocks: 15, date: 'Mock' }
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
    saveEncrypted(key, data) {
        secureSave(key, data);
    },
    loadEncrypted(key) {
        return secureLoad(key);
    },

    saveProgress(data) {
        const payload = {
            level: validateInt(data.level, 0, 49, 0),
            coins: validateInt(data.coins, 0, 100, 0),
            keys: validateInt(data.keys, 0, 10, 0),
            deaths: validateInt(data.deaths, 0, 9999, 0),
            score: validateInt(data.score, 0, 999999, 0),
            movements: validateInt(data.movements, 0, 9999, 0),
            playerId: data.playerId || '',
            playerName: validateString(data.playerName, 20, ''),
            playerStats: data.playerStats ?? { hp: 5, maxHp: 5, attack: 1, inventory: { potions: 0 }, shield: 0 },
            lastSaved: Date.now()
        };
        secureSave(`${STORAGE_PREFIX}progress`, payload);
        backupSave(`${STORAGE_PREFIX}progress`, payload);
    },

    loadProgress() {
        let data = secureLoad(`${STORAGE_PREFIX}progress`);
        if (!data) {
            data = backupLoad(`${STORAGE_PREFIX}progress`);
            if (data) secureSave(`${STORAGE_PREFIX}progress`, data); // restore main key
        }
        if (!data) return null;
        return {
            level: validateInt(data.level, 0, 49, 0),
            coins: validateInt(data.coins, 0, 100, 0),
            keys: validateInt(data.keys, 0, 10, 0),
            deaths: validateInt(data.deaths, 0, 9999, 0),
            score: validateInt(data.score, 0, 999999, 0),
            movements: validateInt(data.movements, 0, 9999, 0),
            playerId: data.playerId || '',
            playerName: validateString(data.playerName, 20, ''),
            playerStats: data.playerStats ?? null
        };
    },

    saveWorkspace(blocks) {
        if (!Array.isArray(blocks)) return;
        secureSave(`${STORAGE_PREFIX}workspace`, blocks);
        backupSave(`${STORAGE_PREFIX}workspace`, blocks);
    },

    loadWorkspace() {
        let data = secureLoad(`${STORAGE_PREFIX}workspace`);
        if (!Array.isArray(data)) {
            data = backupLoad(`${STORAGE_PREFIX}workspace`);
            if (Array.isArray(data)) secureSave(`${STORAGE_PREFIX}workspace`, data);
        }
        if (!Array.isArray(data)) return null;
        return data;
    },

    saveRanking(ranking) {
        if (!Array.isArray(ranking)) return;
        const userEntries = ranking.filter(e => e.date !== 'Mock');
        secureSave(`${STORAGE_PREFIX}ranking`, userEntries);
        backupSave(`${STORAGE_PREFIX}ranking`, userEntries);
    },

    loadRanking() {
        const raw = secureLoad(`${STORAGE_PREFIX}ranking`);
        let userEntries = Array.isArray(raw) ? raw : [];
        if (userEntries.length === 0) {
            const backup = backupLoad(`${STORAGE_PREFIX}ranking`);
            if (Array.isArray(backup) && backup.length > 0) {
                userEntries = backup;
                secureSave(`${STORAGE_PREFIX}ranking`, userEntries);
            }
        }
        return [...MOCK_RANKINGS, ...userEntries];
    },

    addRankingEntry(entry) {
        if (!entry || typeof entry !== 'object') return;
        const raw = secureLoad(`${STORAGE_PREFIX}ranking`);
        let userEntries = Array.isArray(raw) ? raw : [];
        if (userEntries.length === 0) {
            const backup = backupLoad(`${STORAGE_PREFIX}ranking`);
            if (Array.isArray(backup) && backup.length > 0) {
                userEntries = backup;
            }
        }
        userEntries.push({
            id: generateId(),
            playerId: entry.playerId || '',
            name: validateString(entry.name, 20, 'Anônimo'),
            level: validateInt(entry.level, 1, 50, 1),
            deaths: validateInt(entry.deaths, 0, 9999, 0),
            movements: validateInt(entry.movements, 0, 9999, 0),
            score: validateInt(entry.score, 0, 999999, 0),
            blocks: validateInt(entry.blocks, 0, 9999, 999),
            date: new Date().toLocaleDateString('pt-BR')
        });
        secureSave(`${STORAGE_PREFIX}ranking`, userEntries);
        backupSave(`${STORAGE_PREFIX}ranking`, userEntries);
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

    getRankingsByBlocks() {
        const ranking = this.loadRanking();
        return [...ranking]
            .sort((a, b) => (a.blocks ?? 999) - (b.blocks ?? 999) || b.level - a.level)
            .slice(0, 10);
    },

    getRankingsByBlocksForLevel(level) {
        const ranking = this.loadRanking();
        return [...ranking]
            .filter(e => e.level === level)
            .sort((a, b) => (a.blocks ?? 999) - (b.blocks ?? 999) || b.level - a.level)
            .slice(0, 10);
    },

    // Aggregated rankings (sum of all levels per player)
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

    getAggregatedRankingsByBlocks() {
        const ranking = this.loadRanking();
        const grouped = {};
        for (const entry of ranking) {
            if (!grouped[entry.name]) {
                grouped[entry.name] = { name: entry.name, score: 0, blocks: 0, movements: 0, levels: 0, perfect: true };
            }
            grouped[entry.name].score += entry.score || 0;
            grouped[entry.name].blocks += entry.blocks || 0;
            grouped[entry.name].movements += entry.movements || 0;
            grouped[entry.name].levels++;
            if (!entry.perfect) grouped[entry.name].perfect = false;
        }
        return Object.values(grouped).sort((a, b) => (a.blocks ?? 999) - (b.blocks ?? 999) || b.score - a.score).slice(0, 10);
    },

    // Stars system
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
            backupSave(`${STORAGE_PREFIX}stars`, all);
            return all[lv];
        } catch {
            return { earned: 1, deaths: 0, movements: 0, isRecord: false };
        }
    },

    loadStars() {
        try {
            let data = secureLoad(`${STORAGE_PREFIX}stars`);
            let fromBackup = false;
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                data = backupLoad(`${STORAGE_PREFIX}stars`);
                fromBackup = true;
            }
            if (!data || typeof data !== 'object' || Array.isArray(data)) return {};

            const result = {};
            for (const key of Object.keys(data)) {
                const level = parseInt(key, 10);
                if (!isNaN(level) && level >= 1 && level <= 50) {
                    const entry = this.validateStarEntry(data[key]);
                    if (entry) result[level] = entry;
                }
            }

            if (fromBackup) secureSave(`${STORAGE_PREFIX}stars`, result);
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
            playerId: data.playerId || '',
            playerStats: data.playerStats ?? null,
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
        backupSave(`${STORAGE_PREFIX}continue`, payload);
    },

    loadContinueState() {
        let data = secureLoad(`${STORAGE_PREFIX}continue`);
        if (!data) {
            data = backupLoad(`${STORAGE_PREFIX}continue`);
            if (data) secureSave(`${STORAGE_PREFIX}continue`, data);
        }
        if (!data) return null;
        return data;
    },

    clearContinueState() {
        try {
            localStorage.removeItem(`${STORAGE_PREFIX}continue`);
            _saveMirror.delete(`${STORAGE_PREFIX}continue`);
            backupDelete(`${STORAGE_PREFIX}continue`);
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
                backupDelete(k);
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
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                const backup = backupLoad(`${STORAGE_PREFIX}star_ranking`);
                if (backup && typeof backup === 'object' && !Array.isArray(backup)) {
                    const result = this._migrateStarTable(backup);
                    secureSave(`${STORAGE_PREFIX}star_ranking`, result);
                    return result;
                }
                return {};
            }
            return this._migrateStarTable(data);
        } catch {
            const backup = backupLoad(`${STORAGE_PREFIX}star_ranking`);
            if (backup && typeof backup === 'object' && !Array.isArray(backup)) {
                const result = this._migrateStarTable(backup);
                secureSave(`${STORAGE_PREFIX}star_ranking`, result);
                return result;
            }
            return {};
        }
    },

    // Migrate old format (name-keyed) to new format (playerId-keyed)
    _migrateStarTable(data) {
        const result = {};
        const nameToIdCache = {};
        for (const key of Object.keys(data)) {
            const entry = data[key];
            if (!entry || typeof entry !== 'object') continue;
            // Check if this is new format (has 'levels' and 'name' sub-objects)
            // or old format (keys are level numbers directly)
            const hasLevels = entry.levels && typeof entry.levels === 'object';
            const isLegacy = Object.keys(entry).every(k => {
                const n = parseInt(k, 10);
                return !isNaN(n) && n >= 1 && n <= 50;
            });
            if (hasLevels) {
                // New format: { playerId: { name, levels: { level: { ... } } } }
                const validLevels = {};
                for (const lk of Object.keys(entry.levels)) {
                    const lv = parseInt(lk, 10);
                    if (!isNaN(lv) && lv >= 1 && lv <= 50) {
                        const ve = this.validateStarEntry(entry.levels[lk]);
                        if (ve) validLevels[lv] = ve;
                    }
                }
                if (Object.keys(validLevels).length > 0) {
                    result[key] = { name: entry.name || 'Jogador Anônimo', levels: validLevels };
                }
            } else if (isLegacy) {
                // Old format: { playerName: { level: { ... } } }
                // Generate a synthetic ID
                const name = key;
                if (!nameToIdCache[name]) {
                    nameToIdCache[name] = 'legacy_' + generateId();
                }
                const pid = nameToIdCache[name];
                const validLevels = {};
                for (const lk of Object.keys(entry)) {
                    const lv = parseInt(lk, 10);
                    if (!isNaN(lv) && lv >= 1 && lv <= 50) {
                        const ve = this.validateStarEntry(entry[lk]);
                        if (ve) validLevels[lv] = ve;
                    }
                }
                if (Object.keys(validLevels).length > 0) {
                    result[pid] = { name, levels: validLevels };
                }
            }
        }
        backupSave(`${STORAGE_PREFIX}star_ranking`, result);
        return result;
    },

    savePlayerStarRecord(playerId, playerName, level, data) {
        try {
            const pid = typeof playerId === 'string' && playerId ? playerId : generateId();
            const name = this.validatePlayerName(playerName);
            const lv = validateInt(level, 1, 50, 1);
            const entry = this.validateStarEntry(data);
            if (!entry) return null;

            const table = this.loadStarRankingTable();
            const playerEntry = table[pid] || { name, levels: {} };
            const playerLevels = playerEntry.levels;
            const prev = playerLevels[lv];

            // Only save if new star count is greater than previous record
            if (prev && entry.earned <= prev.earned) return prev;

            const record = {
                id: generateId(),
                earned: entry.earned,
                deaths: entry.deaths,
                movements: entry.movements,
                score: validateInt(data.score, 0, 999999, 0)
            };

            playerLevels[lv] = record;
            playerEntry.name = name;
            table[pid] = playerEntry;
            secureSave(`${STORAGE_PREFIX}star_ranking`, table);
            backupSave(`${STORAGE_PREFIX}star_ranking`, table);
            return record;
        } catch {
            return null;
        }
    },

    loadPlayerStarRecord(playerId, level) {
        try {
            const pid = typeof playerId === 'string' && playerId ? playerId : '';
            const lv = validateInt(level, 1, 50, 1);
            const table = this.loadStarRankingTable();
            const playerEntry = table[pid];
            if (!playerEntry) return null;
            const playerLevels = playerEntry.levels || {};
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
            for (const pid of Object.keys(table)) {
                const playerEntry = table[pid];
                if (!playerEntry) continue;
                const entry = this.validateStarEntry(playerEntry.levels[lv]);
                if (entry) {
                    results.push({ playerId: pid, name: playerEntry.name || 'Jogador Anônimo', ...entry });
                }
            }
            return results.sort((a, b) => b.earned - a.earned || a.movements - b.movements);
        } catch {
            return [];
        }
    }
};
