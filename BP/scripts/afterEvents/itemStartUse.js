import { world, Player, system } from "@minecraft/server"

world.afterEvents.itemStartUse.subscribe((event) => {
    if (event.source instanceof Player) {
        const player = event.source;
        let Mana = player.getDynamicProperty("mana");
        const item = player?.getComponent("equippable").getEquipment("Mainhand");
        const mana = "|".repeat(Mana);
        const whitespace = "|".repeat(30 - Mana);

        //Start casting spell
        if (
            item?.hasTag("magicraft:is_spell") ||
            item?.hasTag("magicraft:is_staff") ||
            item?.hasTag("magicraft:is_attack_staff") ||
            item?.hasTag("magicraft:is_totem")
        ) {
            player.playSound("mob.evocation_illager.prepare_summon");
            player.setDynamicProperty("casting", true);
            system.runTimeout(() => {
                if (
                    player.getDynamicProperty("casting") == true &&
                    (item?.hasTag("magicraft:is_staff") ||
                        item?.hasTag("magicraft:is_spell"))
                ) {
                    player.playSound("block.end_portal_frame.fill", { pitch: 3 });
                }
            }, 40);
            system.runTimeout(() => {
                if (
                    player.getDynamicProperty("casting") == true &&
                    item?.hasTag("magicraft:is_attack_staff")
                ) {
                    player.playSound("block.end_portal_frame.fill", { pitch: 3 });
                }
            }, 20);
        }

        //Spellbook start sound
        if (
            item?.hasTag("magicraft:is_spellbook") ||
            item?.hasTag("magicraft:is_scroll")
        ) {
            player.playSound("item.book.page_turn");
        }

        //Mana notification
        if (item?.hasTag("magicraft:is_spell")) {
            player.onScreenDisplay.setActionBar(
                "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
            );
        }

        //Start using Moonlight Prism
        if (item?.typeId == "magicraft:moonlight_prism") {
            player.playSound("beacon.activate", { pitch: 2.5 });
        }

        //Load ticking areas so pets can teleport too
        if (
            item?.typeId == "magicraft:waypoint_totem" &&
            item?.getDynamicProperty("home") != null &&
            player.isSneaking == true
        ) {
            player.runCommand("tickingarea add ~ ~ ~ ~1 ~1 ~1 travelpoint preload");
            player.runCommand(
                "tickingarea add " +
                item?.getDynamicProperty("home") +
                " ~ ~ ~ destination preload"
            );
        }
    }
});