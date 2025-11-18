export function showMana() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            let Mana = player.getDynamicProperty("mana")
            const item = player?.getComponent("equippable").getEquipment("Mainhand")
            const mana = "|".repeat(Mana)
            const whitespace = "|".repeat((30 - Mana))

            if (item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff") || item?.typeId == "magicraft:moonlight_sword") {
                player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")
            }
        }
    }, 1)
}