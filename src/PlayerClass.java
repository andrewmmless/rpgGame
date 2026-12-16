public enum PlayerClass {
    WARRIOR(100, 14, 12), MAGE(82, 15, 6), CLERIC(95, 14, 9), ROGUE(85, 13, 7);
    final int health, attack, armour;
    PlayerClass(int health, int attack, int armour) { this.health=health; this.attack=attack; this.armour=armour; }
    public Player create(String name) {
        return switch(this) {
            case WARRIOR -> new Warrior(name); case MAGE -> new Mage(name);
            case CLERIC -> new Cleric(name); case ROGUE -> new Rogue(name);
        };
    }
}
