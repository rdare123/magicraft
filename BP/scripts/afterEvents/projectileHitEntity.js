import { world, Player } from "@minecraft/server"

world.afterEvents.projectileHitEntity.subscribe((event) => {
    const source = event.source;
    const target = event.getEntityHit().entity;
    const location = event.location.y;

    if (target instanceof Player) {
        const player = event.getEntityHit().entity;
        const targethit = target.getHeadLocation().y;
        const helmet = player?.getComponent("equippable").getEquipment("Head");
        const offhand = player?.getComponent("equippable").getEquipment("Offhand");
        const item = player?.getComponent("equippable").getEquipment("Mainhand");

        //Give blindness to player if struck in the head and they're not wearing a helmet or blocking with a shield
        if (helmet?.typeId == null) {
            if (
                location >= targethit &&
                player.isSneaking == true &&
                (offhand?.typeId == "minecraft:shield" ||
                    item?.typeId == "minecraft:shield")
            ) {
                return;
            } else if (location >= targethit) {
                player.addEffect("blindness", 100, {
                    showParticles: false,
                    amplifier: 0,
                });
            }
        } else if (helmet?.typeId != null) {
            return;
        }
    }
});