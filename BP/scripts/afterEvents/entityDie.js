import { world, Player, ItemStack } from "@minecraft/server"

world.afterEvents.entityDie.subscribe((event) => {
    const source = event.damageSource;
    const entity = event.deadEntity;

    if (source.damagingEntity instanceof Player) {
        const player = source.damagingEntity;
        const item = player.getComponent("equippable").getEquipment("Mainhand");
        const offhand = player.getComponent("equippable").getEquipment("Offhand");
        const chance = Math.random();

        //Killing entities with a Soul Stone in the offhand traps a soul inside it
        if (
            offhand?.typeId == "magicraft:soul_stone" &&
            entity.hasComponent("minecraft:health")
        ) {
            const souls = offhand.getDynamicProperty("souls");

            if (offhand.getDynamicProperty("souls") == undefined) {
                offhand.setDynamicProperty("souls", 2);
                offhand.setLore(["§7Souls trapped: 1/30"]);

                player.playSound("mob.blaze.hit", { pitch: 0.2 });
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(offhand);
            } else if (souls >= 1 && souls < 30) {
                offhand.setDynamicProperty("souls", souls + 1);
                offhand.setLore(["§7Souls trapped: " + souls + "/30"]);

                player.playSound("mob.blaze.hit", { pitch: 0.2 });
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(offhand);
            } else if (souls >= 30) {
                const soulStone = new ItemStack("magicraft:soul_stone_charged", 1);
                soulStone.setLore([
                    "§7Souls trapped: 30/30",
                    "",
                    "§eUses:",
                    "§7Sneak + Use with a spell to increase its radius",
                    "§7Sneak + Use with an item to restore durability",
                    "§7Use with a Moonlight Prism to make a Lunar Stone",
                    "§7Use with Arcane Residue to learn transmutation",
                    "§7Use with any scythe to bind it to your scoul",
                ]);
                soulStone.setDynamicProperty("charged", true);

                player.playSound("mob.guardian.land_hit", { pitch: 0.2 });
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(soulStone);
            }
        }

        //Killing enemies with a Runeblade that has "Nature" while standing on grass grants Regeneration 3 for 5 seconds
        if (
            item?.typeId == "magicraft:runeblade" &&
            item?.getDynamicProperty("rune") == "nature"
        ) {
            if (
                player.dimension.getBlock(player.location).below(1).hasTag("dirt") ||
                player.dimension.getBlock(player.location).below(1).hasTag("grass")
            ) {
                player.addEffect("regeneration", 60, {
                    showParticles: false,
                    amplifier: 2,
                });
            }
        }

        //Killing monsters has a chance to drop a quest journal according to the killed mob
        if (chance <= 0.1 && player.getDynamicProperty("hasQuest") != true) {
            const questJournal = new ItemStack("magicraft:quest_journal", 1);
            const entityName =
                entity.typeId
                    .split(":")
                    .pop()
                    .replace("_", " ")
                    .charAt(0)
                    .toLowerCase() +
                entity.typeId.split(":").pop().replace("_", " ").slice(1);

            player.setDynamicProperty("hasQuest", true);
            player.setDynamicProperty("questStarted", false);
            player.setDynamicProperty("questComplete", false);
            player.setDynamicProperty("questProgress", 0);
            questJournal.setDynamicProperty("entity", entity.typeId);
            questJournal.setLore([
                "§7This " + entityName + " dropped a journal... weird.",
                "",
                "§aRight-click to start this hunt.",
                "§aSneak + Right click to view progress.",
                "§aYour progress will automatically be tracked.",
                "§aWhen finished, right-click again to gain your rewards.",
            ]);
            player.dimension.spawnItem(questJournal, player.location);
        }

        //Killing quest mob progresses the quest
        if (
            entity.typeId == player.getDynamicProperty("questEntity") &&
            player.getDynamicProperty("questStarted") == true
        ) {
            if (
                player.getDynamicProperty("questProgress") < 20 &&
                player.getDynamicProperty("questProgress") != 19
            ) {
                player.setDynamicProperty(
                    "questProgress",
                    player.getDynamicProperty("questProgress") + 1
                );
                player.playSound("random.click", { pitch: 0.2 });
            } else if (
                player.getDynamicProperty("questProgress") >= 19 &&
                player.getDynamicProperty("questProgress") != 20
            ) {
                player.setDynamicProperty("questProgress", 20);
                player.playSound("random.click", { pitch: 0.2 });
                player.setDynamicProperty("questComplete", true);
                player.sendMessage(
                    "You've completed your quest! Use the quest journal to claim your rewards."
                );
            }
            /*else if (player.getDynamicProperty("questProgress") >= 20) {
                      player.setDynamicProperty("questProgress", 20)
                      player.setDynamicProperty("questComplete", true)
                      player.sendMessage("You've completed your quest! Use the quest journal to claim your rewards.")
                  }*/
        }

        //Non-undead entities drop life essence
        if (
            entity.hasTypeFamily != "undead" &&
            entity.hasComponent("minecraft:health") && chance >= 0.85
        ) {
            const essence = new ItemStack("magicraft:life_essence", 1)
            entity.dimension.spawnItem(essence, entity.location);
        }
    }
});