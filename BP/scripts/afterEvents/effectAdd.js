import { world, Player } from "@minecraft/server"

world.afterEvents.effectAdd.subscribe((event) => {
    const effect = event.effect;
    const source = event.entity;

    if (source instanceof Player) {
        const player = source;
        const offhand = player.getComponent("equippable").getEquipment("Offhand");

        if (
            player.hasTag("vexed") &&
            offhand?.typeId == "magicraft:totem_counterspell"
        ) {
            const chance = Math.random();

            if (chance > 0.75) {
                player.sendMessage(
                    "You dispelled the " +
                    effect.displayName +
                    " effect your opponent tried cast on you!"
                );
                system.runTimeout(() => {
                    player.removeEffect(effect.typeId);
                    player.removeTag("vexed");
                }, 1);
            } else {
                return;
            }
        }
    }
});