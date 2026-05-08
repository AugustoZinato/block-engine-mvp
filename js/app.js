import { Storage } from './engine/storage.js';
import { Parser } from './engine/parser.js';
import { Runner } from './engine/runner.js';
import { DragDropManager } from './components/dragDrop.js';
import { WorkspaceManager } from './components/workspace.js';
import { PaletteManager } from './components/palette.js';
import { Stage } from './components/Stage.js';

const SoundManager = {
    context: null,

    init() {
        this.context = new (window.AudioContext || window.webkitAudioContext)();
    },

    playTone(frequency, duration, type = 'square', volume = 0.1) {
        if (!this.context) this.init();
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.context.destination);
        osc.start();
        osc.stop(this.context.currentTime + duration);
    },

    playSnap() {
        this.playTone(800, 0.1, 'square', 0.08);
    },

    playMove() {
        this.playTone(400, 0.15, 'sine', 0.06);
    },

    playCollect() {
        this.playTone(600, 0.1, 'square', 0.08);
        setTimeout(() => this.playTone(900, 0.15, 'square', 0.08), 100);
    },

    playError() {
        this.playTone(200, 0.3, 'sawtooth', 0.1);
    },

    playVictory() {
        [523, 659, 784, 1047].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'square', 0.08), i * 150);
        });
    },

    playDelete() {
        this.playTone(300, 0.15, 'triangle', 0.06);
    },

    playAttack() {
        this.playTone(150, 0.2, 'sawtooth', 0.1);
        setTimeout(() => this.playTone(100, 0.15, 'sawtooth', 0.08), 100);
    }
};

const levels = [
    {
        name: 'Floresta Iniciante',
        map: [
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall'],
            ['wall','start','path','path','coin','path','wall','coin','path','wall'],
            ['wall','path','wall','wall','path','path','wall','path','wall','wall'],
            ['wall','path','path','path','path','path','path','path','coin','wall'],
            ['wall','wall','wall','path','wall','path','wall','wall','path','wall'],
            ['wall','coin','path','path','wall','path','path','path','path','wall'],
            ['wall','path','wall','wall','wall','wall','path','wall','path','wall'],
            ['wall','path','path','path','path','path','path','wall','path','wall'],
            ['wall','path','wall','coin','path','key','path','path','door','wall'],
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall']
        ],
        player: { x: 1, y: 1 }
    },
    {
        name: 'Deserto da Chave',
        map: [
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall'],
            ['wall','start','path','wall','coin','path','path','path','coin','wall'],
            ['wall','path','path','wall','path','wall','wall','path','path','wall'],
            ['wall','path','wall','path','path','wall','coin','path','wall','wall'],
            ['wall','path','wall','wall','path','wall','path','path','path','wall'],
            ['wall','path','path','path','path','path','wall','wall','path','wall'],
            ['wall','wall','path','wall','wall','coin','path','key','path','wall'],
            ['wall','coin','path','path','path','wall','wall','path','path','wall'],
            ['wall','path','path','wall','path','path','path','path','door','wall'],
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall']
        ],
        player: { x: 1, y: 1 }
    },
    {
        name: 'Masmorra dos Buracos',
        map: [
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall'],
            ['wall','start','path','hole','coin','path','wall','coin','path','wall'],
            ['wall','path','wall','path','path','path','wall','path','hole','wall'],
            ['wall','path','path','path','hole','path','path','path','path','wall'],
            ['wall','hole','wall','path','wall','wall','path','wall','path','wall'],
            ['wall','coin','path','path','wall','coin','path','enemy','path','wall'],
            ['wall','path','wall','hole','wall','path','wall','path','path','wall'],
            ['wall','path','path','path','path','path','path','wall','path','wall'],
            ['wall','path','wall','coin','path','key','path','path','door','wall'],
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall']
        ],
        player: { x: 1, y: 1 },
        enemies: [{ x: 7, y: 5, defeated: false }]
    },
    {
        name: 'Tundra Gelada',
        map: [
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall'],
            ['wall','start','path','wall','coin','hole','path','enemy','coin','wall'],
            ['wall','path','path','wall','path','path','wall','path','path','wall'],
            ['wall','coin','wall','path','hole','path','path','path','hole','wall'],
            ['wall','path','path','path','wall','wall','path','wall','path','wall'],
            ['wall','path','wall','hole','path','coin','path','path','path','wall'],
            ['wall','enemy','path','path','wall','path','wall','hole','path','wall'],
            ['wall','path','wall','path','path','path','path','path','path','wall'],
            ['wall','key','path','hole','path','coin','path','enemy','door','wall'],
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall']
        ],
        player: { x: 1, y: 1 },
        enemies: [
            { x: 7, y: 1, defeated: false },
            { x: 1, y: 6, defeated: false },
            { x: 7, y: 8, defeated: false }
        ]
    },
    {
        name: 'Boss Battle - Storm Wyrm',
        map: [
            ['wall','wall','wall','wall','wall','wall','wall','wall','wall','wall'],
            ['wall','start','path','path','coin','path','path','path','path','wall'],
            ['wall','path','wall','path','wall','wall','path','wall','path','wall'],
            ['wall','path','wall','path','wall','wall','path','wall','path','wall'],
            ['wall','path','path','path','path','path','path','path','path','wall'],
            ['wall','path','wall','wall','coin','wall','wall','wall','path','wall'],
            ['wall','path','path','path','path','path','path','path','path','wall'],
            ['wall','path','wall','path','wall','wall','path','wall','path','wall'],
            ['wall','path','wall','path','coin','wall','boss','boss','boss','wall'],
            ['wall','wall','wall','wall','wall','wall','boss','boss','boss','wall']
        ],
        player: { x: 1, y: 1 },
        boss: { x: 7, y: 8, hp: 3, maxHp: 3 }
    }
];

class App {
    constructor() {
        this.currentLevel = 0;
        this.stats = { coins: 0, keys: 0, deaths: 0, score: 0, movements: 0 };
        this.playerName = '';
        this.init();
    }

    init() {
        SoundManager.init();

        this.workspaceManager = new WorkspaceManager(
            document.getElementById('workspace'),
            document.getElementById('workspaceInfo')
        );

        this.paletteManager = new PaletteManager(
            document.getElementById('palette')
        );

        this.stage = new Stage(
            document.getElementById('grid'),
            document.getElementById('actor')
        );

        this.parser = new Parser();
        this.runner = new Runner(this.stage, SoundManager);

        this.dragDropManager = new DragDropManager({
            palette: document.getElementById('palette'),
            workspace: document.getElementById('workspace'),
            trashZone: document.getElementById('trashZone'),
            workspaceManager: this.workspaceManager,
            soundManager: SoundManager
        });

        this.setupStageCallbacks();
        this.setupRunnerCallbacks();
        this.setupEventListeners();
        this.loadProgress();
        this.setupMenuListeners();
        this.setupRankingsViewListeners();
        this.setupRankingTabs();

        // Pre-fill menu name if saved
        if (this.playerName) {
            document.getElementById('menuPlayerName').value = this.playerName;
            document.getElementById('menuPlayBtn').disabled = false;
        }
    }

    setupStageCallbacks() {
        this.stage.setCallbacks({
            onCoinCollect: (count) => {
                this.stats.coins = count;
                this.stats.score += 100;
                SoundManager.playCollect();
                this.updateUI();
            },
            onKeyCollect: () => {
                this.stats.keys++;
                this.stats.score += 200;
                SoundManager.playCollect();
                this.updateUI();
            },
            onDoorUnlock: () => {
                SoundManager.playTone(523, 0.2, 'square', 0.1);
                setTimeout(() => SoundManager.playTone(659, 0.3, 'square', 0.1), 200);
            },
            onHoleFall: () => {
                this.handleDefeat('Você caiu em um buraco!');
            },
            onEnemyCollision: () => {
                this.handleDefeat('Você foi pego por um inimigo!');
            },
            onAttack: () => {
                SoundManager.playAttack();
            },
            onBossDefeat: () => {
                this.stats.score += 1000;
                SoundManager.playVictory();
                this.updateUI();
            },
            onLevelComplete: () => {
                this.handleVictory();
            }
        });
    }

    setupRunnerCallbacks() {
        this.runner.setCallbacks({
            onComplete: () => {
                this.setButtonsEnabled(false);
            },
            onError: (error) => {
                this.setButtonsEnabled(false);
            },
            onBlockExecute: (index) => {
                this.highlightBlock(index);
            }
        });
    }

    setupEventListeners() {
        // Mobile and desktop play buttons
        document.getElementById('btnPlay').addEventListener('click', () => this.runCode());
        document.getElementById('btnPlayMobile').addEventListener('click', () => this.runCode());
        document.getElementById('btnRunDesktop').addEventListener('click', () => this.runCode());
        
        // Pause buttons
        document.getElementById('btnPause').addEventListener('click', () => this.togglePause());
        document.getElementById('btnPauseDesktop').addEventListener('click', () => this.togglePause());
        
        // Clear buttons
        document.getElementById('btnClear').addEventListener('click', () => this.workspaceManager.clear());
        
        // Reset buttons
        document.getElementById('btnResetLevel').addEventListener('click', () => this.loadLevel(this.currentLevel));
        document.getElementById('btnResetDesktop').addEventListener('click', () => this.loadLevel(this.currentLevel));
        
        // Level navigation
        document.getElementById('btnPrevLevel').addEventListener('click', () => {
            if (this.currentLevel > 0) {
                this.loadLevel(this.currentLevel - 1);
            }
        });
        document.getElementById('btnNextLevel').addEventListener('click', () => {
            if (this.currentLevel < levels.length - 1) {
                this.loadLevel(this.currentLevel + 1);
            }
        });

        document.getElementById('modalBtnPrimary').addEventListener('click', () => this.handleModalPrimary());
        document.getElementById('modalBtnSecondary').addEventListener('click', () => this.handleModalSecondary());

        document.getElementById('btnBackToMenu').addEventListener('click', () => {
            if (this.runner.isRunning) return;
            this.showView('menu');
        });
    }

    showView(viewName) {
        const views = {
            menu: 'viewMenu',
            game: 'viewGame',
            rankings: 'viewRankings'
        };
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = document.getElementById(views[viewName]);
        if (target) target.classList.add('active');
    }

    setupMenuListeners() {
        const nameInput = document.getElementById('menuPlayerName');
        const playBtn = document.getElementById('menuPlayBtn');
        const errorEl = document.getElementById('menuNameError');

        nameInput.addEventListener('input', () => {
            const hasName = nameInput.value.trim().length > 0;
            playBtn.disabled = !hasName;
            errorEl.classList.remove('show');
        });

        playBtn.addEventListener('click', () => {
            const name = nameInput.value.trim();
            if (!name) {
                errorEl.classList.add('show');
                return;
            }
            this.playerName = name;
            document.getElementById('playerName').value = name;
            this.showView('game');
            this.loadLevel(this.currentLevel);
            this.updateUI();
            this.displayRankings();
            this.saveProgress();
        });

        document.getElementById('menuRankingsBtn').addEventListener('click', () => {
            this.displayRankings();
            this.showView('rankings');
        });
    }

    setupRankingsViewListeners() {
        const container = document.querySelector('.rankings-view-card');
        const tabs = container.querySelectorAll('.ranking-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const panels = container.querySelectorAll('.ranking-panel');
                panels.forEach(p => p.classList.remove('active'));
                const panelId = 'viewRanking' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1);
                const panel = document.getElementById(panelId);
                if (panel) panel.classList.add('active');
            });
        });

        document.getElementById('rankingsBackBtn').addEventListener('click', () => {
            this.showView('menu');
        });
    }

    loadProgress() {
        const saved = Storage.loadProgress();
        if (saved) {
            this.currentLevel = saved.level ?? 0;
            this.stats.coins = saved.coins ?? 0;
            this.stats.keys = saved.keys ?? 0;
            this.stats.deaths = saved.deaths ?? 0;
            this.stats.score = saved.score ?? 0;
            this.stats.movements = saved.movements ?? 0;
            this.playerName = saved.playerName ?? '';
            document.getElementById('playerName').value = this.playerName;
        }
    }

    saveProgress() {
        this.playerName = document.getElementById('playerName').value.trim();
        Storage.saveProgress({
            level: this.currentLevel,
            coins: this.stats.coins,
            keys: this.stats.keys,
            deaths: this.stats.deaths,
            score: this.stats.score,
            movements: this.stats.movements,
            playerName: this.playerName
        });
    }

    loadLevel(index) {
        if (index < 0 || index >= levels.length) return;
        this.currentLevel = index;

        const levelData = levels[index];
        const levelCopy = {
            name: levelData.name,
            map: levelData.map.map(row => [...row]),
            player: { ...levelData.player }
        };

        if (levelData.enemies) {
            levelCopy.enemies = levelData.enemies.map(e => ({ ...e }));
        }

        if (levelData.boss) {
            levelCopy.boss = { ...levelData.boss };
        }

        this.stage.loadLevel(levelCopy);
        this.updateUI();
        this.saveProgress();
    }

    countMovements(commands) {
        let count = 0;
        for (const cmd of commands) {
            if (['moveUp', 'moveDown', 'moveLeft', 'moveRight'].includes(cmd.type)) {
                count++;
            } else if (cmd.type === 'repeat' && cmd.children.length > 0) {
                count += (cmd.params.times ?? 2) * this.countMovements(cmd.children);
            }
        }
        return count;
    }

    async runCode() {
        if (this.runner.isRunning) return;

        // Reset runner state before new run
        this.runner.stop();
        
        SoundManager.init();

        const commands = this.parser.parse(document.getElementById('workspace'));
        this.currentRunMovements = this.countMovements(commands);

        if (commands.length === 0) {
            this.showMessage('Nenhum bloco!', 'Adicione blocos ao workspace antes de executar.');
            return;
        }

        this.setButtonsEnabled(true);
        document.getElementById('btnPause').disabled = false;

        await this.runner.run(commands);
    }

    togglePause() {
        if (!this.runner.isRunning) return;

        if (this.runner.isPaused) {
            this.runner.resume();
            document.getElementById('btnPause').textContent = '⏸ Pausar';
        } else {
            this.runner.pause();
            document.getElementById('btnPause').textContent = '▶ Retomar';
        }
    }

    highlightBlock(index) {
        const blocks = this.workspaceManager.getBlocks();
        blocks.forEach(b => b.classList.remove('executing'));
        if (blocks[index]) {
            blocks[index].classList.add('executing');
        }
    }

    handleVictory() {
        SoundManager.playVictory();
        this.stats.score += 500;
        this.stats.movements += this.currentRunMovements || 0;
        this.setButtonsEnabled(false);

        const playerName = document.getElementById('playerName').value.trim() || 'Anônimo';

        Storage.addRankingEntry({
            name: playerName,
            score: this.stats.score,
            level: this.currentLevel + 1,
            deaths: this.stats.deaths,
            movements: this.stats.movements
        });

        if (this.currentLevel < levels.length - 1) {
            this.showMessage(
                '🎉 Fase Completa!',
                `Você completou "${levels[this.currentLevel].name}"! Pontuação: ${this.stats.score}`,
                'Próxima Fase',
                'Reiniciar Fase'
            );
            this._modalAction = () => {
                this.hideModal();
                this.loadLevel(this.currentLevel + 1);
            };
            this._modalSecondaryAction = () => {
                this.hideModal();
                this.loadLevel(this.currentLevel);
            };
        } else {
            this.showMessage(
                '🏆 Parabéns!',
                `Você completou todas as fases! Pontuação Final: ${this.stats.score}`,
                'Ver Ranking',
                'Jogar Novamente'
            );
            this._modalAction = () => {
                this.hideModal();
                this.displayRankings();
            };
            this._modalSecondaryAction = () => {
                this.hideModal();
                this.currentLevel = 0;
                this.stats = { coins: 0, keys: 0, deaths: 0, score: 0, movements: 0 };
                this.loadLevel(0);
                this.updateUI();
            };
        }

        this.saveProgress();
        this.displayRankings();
    }

    handleDefeat(message) {
        // Kill switch - stop all execution immediately
        this.runner.kill();
        
        SoundManager.playError();
        this.stats.deaths++;
        this.stats.score = Math.max(0, this.stats.score - 50);
        this.setButtonsEnabled(false);

        this.showMessage(
            '💀 Derrota!',
            `${message} Tentativas falhas: ${this.stats.deaths}`,
            'Tentar Novamente',
            'Limpar Workspace'
        );

        this._modalAction = () => {
            this.hideModal();
            const levelData = levels[this.currentLevel];
            this.stage.resetPlayer({ x: levelData.player.x, y: levelData.player.y });
            this.updateUI();
        };

        this._modalSecondaryAction = () => {
            this.hideModal();
            this.workspaceManager.clear();
            const levelData = levels[this.currentLevel];
            this.stage.resetPlayer({ x: levelData.player.x, y: levelData.player.y });
            this.updateUI();
        };

        this.saveProgress();
        this.displayRankings();
    }

    handleModalPrimary() {
        if (this._modalAction) this._modalAction();
    }

    handleModalSecondary() {
        if (this._modalSecondaryAction) this._modalSecondaryAction();
    }

    showMessage(title, message, primaryBtn = 'OK', secondaryBtn = null) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalMessage').textContent = message;
        document.getElementById('modalBtnPrimary').textContent = primaryBtn;

        const secondaryBtnEl = document.getElementById('modalBtnSecondary');
        if (secondaryBtn) {
            secondaryBtnEl.textContent = secondaryBtn;
            secondaryBtnEl.style.display = '';
        } else {
            secondaryBtnEl.style.display = 'none';
        }

        document.getElementById('modalOverlay').hidden = false;
    }

    hideModal() {
        document.getElementById('modalOverlay').hidden = true;
    }

    setButtonsEnabled(enabled) {
        document.getElementById('btnPlay').disabled = enabled;
        document.getElementById('btnPlayMobile').disabled = enabled;
        document.getElementById('btnRunDesktop').disabled = enabled;
        document.getElementById('btnPause').disabled = !enabled;
        document.getElementById('btnPauseDesktop').disabled = !enabled;
    }

    updateUI() {
        document.getElementById('coinStat').textContent = this.stats.coins;
        document.getElementById('keyStat').textContent = this.stats.keys;
        document.getElementById('deathStat').textContent = this.stats.deaths;
        document.getElementById('scoreStat').textContent = this.stats.score;

        const levelNum = this.currentLevel + 1;
        document.getElementById('levelBadge').textContent = `Fase ${levelNum}`;
        document.getElementById('stageLevel').textContent = `Fase ${levelNum}`;
        document.getElementById('stageLevelTitle').textContent = `Level ${levelNum}: ${levels[this.currentLevel].name}`;
        
        // Update objective info
        const levelData = levels[this.currentLevel];
        const coinCount = levelData.map.flat().filter(c => c === 'coin').length;
        const keyCount = levelData.map.flat().filter(c => c === 'key').length;
        document.getElementById('objectiveCoins').textContent = `${this.stats.coins}/${coinCount}`;
        document.getElementById('objectiveKeys').textContent = `${this.stats.keys}/${keyCount}`;
        
        // Update memory usage
        const blockCount = this.workspaceManager.getBlockCount();
        document.getElementById('memoryUsage').textContent = `${blockCount} / 10 Blocks`;
        const percentage = Math.min((blockCount / 10) * 100, 100);
        document.getElementById('memoryBar').style.width = `${percentage}%`;
    }

    displayRankings() {
        this.renderRankingList('rankingScoreList', Storage.getRankingsByScore(), 'score', true);
        this.renderRankingList('rankingDeathsList', Storage.getRankingsByDeaths(), 'deaths', false);
        this.renderRankingList('rankingMovementsList', Storage.getRankingsByMovements(), 'movements', false);
        this.renderRankingList('viewRankingScoreList', Storage.getRankingsByScore(), 'score', true);
        this.renderRankingList('viewRankingDeathsList', Storage.getRankingsByDeaths(), 'deaths', false);
        this.renderRankingList('viewRankingMovementsList', Storage.getRankingsByMovements(), 'movements', false);
    }

    renderRankingList(containerId, rankings, metric, isScore) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        if (rankings.length === 0) {
            container.innerHTML = '<div class="ranking-empty">Nenhum registro ainda</div>';
            return;
        }

        rankings.forEach((entry, index) => {
            const item = document.createElement('div');
            item.className = 'ranking-item';

            if (entry.perfect) item.classList.add('perfect');
            if (entry.name === this.playerName && this.playerName) item.classList.add('current-player');

            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}º`;

            let valueText = '';
            if (isScore) {
                valueText = `${entry.score} pts`;
            } else if (metric === 'deaths') {
                valueText = `${entry.deaths} mortes`;
            } else {
                valueText = `${entry.movements} movimentos`;
            }

            item.innerHTML = `
                <span class="ranking-position">${medal}</span>
                <span class="ranking-name">${entry.name}</span>
                <span class="ranking-value">${valueText}</span>
                <span class="ranking-level">Fase ${entry.level}</span>
            `;

            container.appendChild(item);
        });
    }

    setupRankingTabs() {
        const container = document.getElementById('rankingContainer');
        if (!container) return;
        const tabs = container.querySelectorAll('.ranking-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const panels = container.querySelectorAll('.ranking-panel');
                panels.forEach(p => p.classList.remove('active'));
                const panelId = `ranking${tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1)}`;
                const panel = document.getElementById(panelId);
                if (panel) panel.classList.add('active');
            });
        });
    }
}

const app = new App();
