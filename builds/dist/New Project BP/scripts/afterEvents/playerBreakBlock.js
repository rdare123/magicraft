import { world } from "@minecraft/server"

world.afterEvents.playerBreakBlock.subscribe((event) => {
    const player = event.player;
    const item = player?.getComponent("equippable").getEquipment("Mainhand");
    const block = event.block;

    //Durability when breaking a block
    if (item?.hasTag("magicraft:custom_tool")) {
        const damage = item.getComponent("durability").damage;
        const durability = item.getComponent("durability").maxDurability;
        const inv = player.getComponent("inventory").container;

        if (damage == durability) {
            inv.setItem(player.selectedSlotIndex, null);
            player.playSound("random.break");
        } else {
            item.getComponent("durability").damage += 1;
            inv.setItem(player.selectedSlotIndex, item);
        }
    }

    //Scythes break crops in 3x3 area
    if (item?.hasTag("magicraft:is_scythe") && player.isSneaking == false) {
        const blocks = [
            block.east(1),
            block.west(1),
            block.north(1),
            block.south(1),
            block.east(1).north(1),
            block.east(1).south(1),
            block.west(1).north(1),
            block.west(1).south(1),
        ].forEach((value) => {
            if (value.hasTag("minecraft:crop")) {
                player.runCommand(
                    "setblock " +
                    value.location.x +
                    " " +
                    value.location.y +
                    " " +
                    value.location.z +
                    " minecraft:air destroy"
                );
            }
        });
    }

    //Drills break blocks in 3x3 area
    if (item?.hasTag("magicraft:is_drill") && player.isSneaking == false) {
        if (
            player.getViewDirection().z.toFixed(0) == 1 ||
            player.getViewDirection().z.toFixed(0) == -1
        ) {
            const blocks = [
                block.east(1),
                block.west(1),
                block.above(1),
                block.below(1),
                block.east(1).above(1),
                block.east(1).below(1),
                block.west(1).above(1),
                block.west(1).below(1),
            ].forEach((value) => {
                if (
                    value.typeId == "minecraft:bedrock" ||
                    value.typeId == "minecraft:water" ||
                    value.typeId == "minecraft:lava"
                ) {
                    return;
                } else {
                    player.runCommand(
                        "setblock " +
                        value.location.x +
                        " " +
                        value.location.y +
                        " " +
                        value.location.z +
                        " minecraft:air destroy"
                    );
                }
            });
        }
        if (
            player.getViewDirection().x.toFixed(0) == 1 ||
            player.getViewDirection().x.toFixed(0) == -1
        ) {
            const blocks = [
                block.north(1),
                block.south(1),
                block.above(1),
                block.below(1),
                block.north(1).above(1),
                block.north(1).below(1),
                block.south(1).above(1),
                block.south(1).below(1),
            ].forEach((value) => {
                if (
                    value.typeId == "minecraft:bedrock" ||
                    value.typeId == "minecraft:water" ||
                    value.typeId == "minecraft:lava"
                ) {
                    return;
                } else {
                    player.runCommand(
                        "setblock " +
                        value.location.x +
                        " " +
                        value.location.y +
                        " " +
                        value.location.z +
                        " minecraft:air destroy"
                    );
                }
            });
        }
        if (
            player.getViewDirection().y.toFixed(0) == 1 ||
            player.getViewDirection().y.toFixed(0) == -1
        ) {
            const blocks = [
                block.east(1),
                block.west(1),
                block.north(1),
                block.south(1),
                block.east(1).north(1),
                block.east(1).south(1),
                block.west(1).north(1),
                block.west(1).south(1),
            ].forEach((value) => {
                if (
                    value.typeId == "minecraft:bedrock" ||
                    value.typeId == "minecraft:water" ||
                    value.typeId == "minecraft:lava"
                ) {
                    return;
                } else {
                    player.runCommand(
                        "setblock " +
                        value.location.x +
                        " " +
                        value.location.y +
                        " " +
                        value.location.z +
                        " minecraft:air destroy"
                    );
                }
            });
        }
    }
});