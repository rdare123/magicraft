import { world, Player } from "@minecraft/server"

world.afterEvents.itemStopUse.subscribe((event) => {
    const chargeTime = event.useDuration;

    if (event.source instanceof Player) {
        const player = event.source;
        const item = player?.getComponent("equippable").getEquipment("Mainhand");

        //Cancel casting of spells if not charged enough
        if (
            (item?.hasTag("magicraft:is_spellbook") ||
                item?.hasTag("magicraft:is_scroll")) &&
            chargeTime > 19960
        ) {
            player.playSound("item.book.put");
        }
        if (
            (item?.hasTag("magicraft:is_spell") ||
                item?.hasTag("magicraft:is_staff")) &&
            chargeTime > 19960
        ) {
            player.playSound("beacon.deactivate");
            player.setDynamicProperty("casting", false);
        }
        if (item?.hasTag("magicraft:is_attack_staff") && chargeTime > 19980) {
            player.playSound("beacon.deactivate");
            player.setDynamicProperty("casting", false);
        }
    }
});