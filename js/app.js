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
        this.stats = { coins: 0, keys: 0, deaths: 0, score: 0 };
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
        this.loadLevel(this.currentLevel);
        this.updateUI();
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
        document.getElementById('btnPlay').addEventListener('click', () => this.runCode());
        document.getElementById('btnPause').addEventListener('click', () => this.togglePause());
        document.getElementById('btnClear').addEventListener('click', () => this.workspaceManager.clear());
        document.getElementById('btnResetLevel').addEventListener('click', () => this.loadLevel(this.currentLevel));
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
    }

    loadProgress() {
        const saved = Storage.loadProgress();
        if (saved) {
            this.currentLevel = saved.level ?? 0;
            this.stats.coins = saved.coins ?? 0;
            this.stats.keys = saved.keys ?? 0;
            this.stats.deaths = saved.deaths ?? 0;
            this.stats.score = saved.score ?? 0;
        }
    }

    saveProgress() {
        Storage.saveProgress({
            level: this.currentLevel,
            coins: this.stats.coins,
            keys: this.stats.keys,
            deaths: this.stats.deaths,
            score: this.stats.score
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

    async runCode() {
        if (this.runner.isRunning) return;

        SoundManager.init();

        const commands = this.parser.parse(document.getElementById('workspace'));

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
        this.setButtonsEnabled(false);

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
            Storage.addRankingEntry({
                score: this.stats.score,
                level: this.currentLevel + 1,
                coins: this.stats.coins,
                deaths: this.stats.deaths
            });
            this._modalAction = () => {
                this.hideModal();
            };
            this._modalSecondaryAction = () => {
                this.hideModal();
                this.currentLevel = 0;
                this.stats = { coins: 0, keys: 0, deaths: 0, score: 0 };
                this.loadLevel(0);
                this.updateUI();
            };
        }

        this.saveProgress();
    }

    handleDefeat(message) {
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
        document.getElementById('btnPause').disabled = !enabled;
    }

    updateUI() {
        document.getElementById('coinStat').textContent = `🪙 ${this.stats.coins}`;
        document.getElementById('keyStat').textContent = `🔑 ${this.stats.keys}`;
        document.getElementById('deathStat').textContent = `💀 ${this.stats.deaths}`;
        document.getElementById('scoreStat').textContent = `⭐ ${this.stats.score}`;

        const levelNum = this.currentLevel + 1;
        document.getElementById('levelBadge').textContent = `Fase ${levelNum}`;
        document.getElementById('stageLevel').textContent = `Fase ${levelNum}`;
    }
}

const app = new App();
