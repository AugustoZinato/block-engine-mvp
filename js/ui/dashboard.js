export class Dashboard {
    constructor() {
        this.el = document.getElementById('dashboardHud');
        if (!this.el) {
            this.el = document.createElement('div');
            this.el.id = 'dashboardHud';
            this.el.className = 'hud';
            this.el.innerHTML = `
                <div class="hud-stat" title="Vida">
                    ❤️
                    <div class="hud-hp-bar"><div class="hud-hp-fill" id="hudHpFill"></div></div>
                    <span class="hud-hp-text" id="hudHpText">5/5</span>
                </div>
                <div class="hud-stat" title="Ataque">
                    ⚔️ <span id="hudAtk">1</span>
                </div>
                <div class="hud-stat" title="Defesa">
                    🛡️ <span id="hudDef">1</span>
                </div>
                <div class="hud-stat" title="Poções">
                    🧪 <span id="hudPotions">0</span>
                </div>
                <button class="hud-btn" id="hudUsePotion">Usar</button>
            `;
            const wrapper = document.getElementById('gameWrapper');
            wrapper.insertBefore(this.el, wrapper.firstChild);
        }
        this.onUsePotion = null;
        this.el.querySelector('#hudUsePotion').addEventListener('click', () => {
            if (this.onUsePotion) this.onUsePotion();
        });
    }

    update(stats) {
        const pct = (stats.hp / stats.maxHp) * 100;
        const fill = document.getElementById('hudHpFill');
        fill.style.width = pct + '%';
        if (pct > 60) fill.style.background = '#22C55E';
        else if (pct > 30) fill.style.background = '#EAB308';
        else fill.style.background = '#EF4444';

        document.getElementById('hudHpText').textContent = `${stats.hp}/${stats.maxHp}`;
        document.getElementById('hudAtk').textContent = stats.attack;
        document.getElementById('hudDef').textContent = stats.defense;
        document.getElementById('hudPotions').textContent = stats.inventory.potions;
    }

    damageFlash() {
        this.el.classList.add('hud-damage');
        setTimeout(() => this.el.classList.remove('hud-damage'), 350);
    }
}
