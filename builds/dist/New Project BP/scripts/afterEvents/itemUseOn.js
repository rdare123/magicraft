import { world, Player } from "@minecraft/server"
import { ActionFormData } from "@minecraft/server-ui"
import { spellbookUI } from "../functions/ui/spellbookUI"

world.afterEvents.itemUseOn.subscribe((event) => {
    const block = event.block;

    if (event.source instanceof Player) {
        const player = event.source;
        const item = player?.getComponent("equippable").getEquipment("Mainhand");

        //Durability when using a tool
        if (item?.hasTag("minecraft:is_axe") && block.hasTag("wood")) {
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
        } else if (item?.hasTag("minecraft:is_shovel") && block.hasTag("grass")) {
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
        } else if (item?.hasTag("minecraft:is_hoe") && block.hasTag("dirt")) {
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

        //Using an unbound tome on a lectern brings up Spell UI
        if (
            item?.typeId == "magicraft:unbound_tome" &&
            block.typeId == "minecraft:lectern"
        ) {
            const inv = player.getComponent("inventory").container;
            const form = new ActionFormData()
                .title("§l§mPerform a Ritual")
                .body(
                    "Select a spellbook to craft it. Spells with §mRed Names§r require a blood sacrifice. \n\n"
                )
                .button("§lSpellbook of Healing", "textures/items/book_enchanted.png")
                .button(
                    "§lSpellbook of Absorption",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Jump Boost",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Night Vision",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Protection",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Fire Protection",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Resistance",
                    "textures/items/book_enchanted.png"
                )
                .button("§lSpellbook of Conduance", "textures/items/book_enchanted.png")
                .button(
                    "§lSpellbook of Water Breathing",
                    "textures/items/book_enchanted.png"
                )
                .button(
                    "§lSpellbook of Wound Mending",
                    "textures/items/book_enchanted.png"
                );

            form.show(player).then((formData) => {
                if (formData.selection == 0) {
                    spellbookUI(
                        8,
                        "magicraft:life_essence",
                        "Life Essence",
                        "magicraft:tome_healing",
                        "Bound Tome (Healing)",
                        false,
                        player
                    );
                }
                if (formData.selection == 1) {
                    spellbookUI(
                        4,
                        "minecraft:golden_apple",
                        "Golden Apple",
                        "magicraft:tome_absorption",
                        "Bound Tome (Absorption)",
                        false,
                        player
                    );
                }
                if (formData.selection == 2) {
                    spellbookUI(
                        16,
                        "minecraft:rabbit_foot",
                        "Rabbit's Foot",
                        "magicraft:tome_jump",
                        "Bound Tome (Jump Boost)",
                        false,
                        player
                    );
                }
                if (formData.selection == 3) {
                    spellbookUI(
                        8,
                        "minecraft:spider_eye",
                        "Spider Eye",
                        "magicraft:tome_nv",
                        "Bound Tome (Night Vision)",
                        false,
                        player
                    );
                }
                if (formData.selection == 4) {
                    spellbookUI(
                        4,
                        "minecraft:netherite_ingot",
                        "Netherite Ingot",
                        "magicraft:tome_protection",
                        "Bound Tome (Protection)",
                        true,
                        player
                    );
                }
                if (formData.selection == 5) {
                    spellbookUI(
                        16,
                        "minecraft:magma_cream",
                        "Magma Cream",
                        "magicraft:tome_fireprot",
                        "Bound Tome (Fire Protection)",
                        false,
                        player
                    );
                }
                if (formData.selection == 6) {
                    spellbookUI(
                        32,
                        "minecraft:iron_ingot",
                        "Iron Ingot",
                        "magicraft:tome_resistance",
                        "Bound Tome (Resistance)",
                        false,
                        player
                    );
                }
                if (formData.selection == 7) {
                    spellbookUI(
                        2,
                        "minecraft:heart_of_the_sea",
                        "Heart of the Sea",
                        "magicraft:tome_clairvoyance",
                        "Bound Tome (Conduance)",
                        true,
                        player
                    );
                }
                if (formData.selection == 8) {
                    spellbookUI(
                        8,
                        "minecraft:turtle_scute",
                        "Scute",
                        "magicraft:tome_waffinity",
                        "Bound Tome (Water Breathing)",
                        false,
                        player
                    );
                }
                if (formData.selection == 9) {
                    spellbookUI(
                        8,
                        "minecraft:enchanted_golden_apple",
                        "Enchanted Golden Apple",
                        "magicraft:tome_wmending",
                        "Bound Tome (Wound Mending)",
                        true,
                        player
                    );
                }
            });
        }

        if (
            item?.typeId == "magicraft:eldritch_tome" &&
            block.typeId == "minecraft:lectern"
        ) {
            const inv = player.getComponent("inventory").container;
            const form = new ActionFormData()
                .title("§l§mPerform a Ritual")
                .body(
                    "Select a spellbook to craft it. Spells with §mRed Names§r require a blood sacrifice. \n\n"
                )
                .button(
                    "§l§mSpellbook of Induce Decay",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§l§mSpellbook of Induce Wither",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§l§mSpellbook of Induce Weakness",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§l§mSpellbook of Induce Explosion",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§l§mSpellbook of Thunder Summoning",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§lSpellbook of Fang Summoning",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§lSpellbook of Summon Familiar",
                    "textures/items/book_eldritch.png"
                )
                .button(
                    "§lSpellbook of Summon Reanimation",
                    "textures/items/book_eldritch.png"
                );
            form.show(player).then((formData) => {
                if (formData.selection == 0) {
                    spellbookUI(
                        4,
                        "magicraft:arcane_residue",
                        "Arcane Residue",
                        "magicraft:tome_decay",
                        "Bound Tome (Induce Decay)",
                        true,
                        player
                    );
                }
                if (formData.selection == 1) {
                    spellbookUI(
                        8,
                        "magicraft:darkbloom__dust",
                        "Darkbloom",
                        "magicraft:tome_wither",
                        "Bound Tome (Induce Wither)",
                        true,
                        player
                    );
                }
                if (formData.selection == 2) {
                    spellbookUI(
                        16,
                        "minecraft:rotten_flesh",
                        "Rotten Flesh",
                        "magicraft:tome_weakness",
                        "Bound Tome (Induce Weakness)",
                        true,
                        player
                    );
                }
                if (formData.selection == 3) {
                    spellbookUI(
                        32,
                        "minecraft:gunpowder",
                        "Gunpowder",
                        "magicraft:tome_explosion",
                        "Bound Tome (Explosion)",
                        true,
                        player
                    );
                }
                if (formData.selection == 4) {
                    spellbookUI(
                        5,
                        "minecraft:nautilus_shell",
                        "Nautilus Shell",
                        "magicraft:tome_thunder",
                        "Bound Tome (Thunder Summoning)",
                        true,
                        player
                    );
                }
                if (formData.selection == 5) {
                    spellbookUI(
                        4,
                        "minecraft:arcane residue",
                        "Arcane Residue",
                        "magicraft:tome_fang",
                        "Bound Tome (Fang Summoning)",
                        false,
                        player
                    );
                }
                if (formData.selection == 6) {
                    spellbookUI(
                        48,
                        "minecraft:bone",
                        "Bone",
                        "magicraft:tome_familiar",
                        "Bound Tome (Summon Familiar)",
                        false,
                        player
                    );
                }
                if (formData.selection == 7) {
                    spellbookUI(
                        32,
                        "minecraft:rotten_flesh",
                        "Rotten Flesh",
                        "magicraft:tome_reanimate",
                        "Bound Tome (Summon Reanimation)",
                        false,
                        player
                    );
                }
            });
        }
    }
});