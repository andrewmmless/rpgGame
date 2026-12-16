public enum PlayerClass {
    WARRIOR(100, 14, 12), MAGE(92, 15, 9), CLERIC(95, 14, 9), ROGUE(92, 14, 8);
    final int health, attack, armour;
    PlayerClass(int health, int attack, int armour) { this.health=health; this.attack=attack; this.armour=armour; }
    public Player create(String name) {
        return switch(this) {
            case WARRIOR -> new Warrior(name); case MAGE -> new Mage(name);
            case CLERIC -> new Cleric(name); case ROGUE -> new Rogue(name);
        };
    }
}
