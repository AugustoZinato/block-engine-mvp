export class PlayerStats {
    constructor(data) {
        this.hp = data?.hp ?? 5;
        this.maxHp = 5;
        this.attack = data?.attack ?? 1;
        this.defense = data?.defense ?? 1;
        this.inventory = { potions: data?.inventory?.potions ?? 0 };
    }

    takeDamage(amount) {
        let remaining = amount;
        if (this.defense >= remaining) {
            this.defense -= remaining;
            remaining = 0;
        } else {
            remaining -= this.defense;
            this.defense = 0;
            this.hp = Math.max(0, this.hp - remaining);
        }
        return this.hp;
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    usePotion() {
        if (this.inventory.potions <= 0) return false;
        if (this.hp >= this.maxHp) return false;
        this.inventory.potions--;
        this.heal(1);
        return true;
    }

    reset() {
        this.hp = 5;
        this.attack = 1;
        this.defense = 1;
        this.inventory.potions = 0;
    }

    toJSON() {
        return {
            hp: this.hp,
            maxHp: this.maxHp,
            attack: this.attack,
            defense: this.defense,
            inventory: { potions: this.inventory.potions }
        };
    }
}
