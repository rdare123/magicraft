import { world, Player, ItemStack, system } from "@minecraft/server"
import {
    ModalFormData,
    MessageFormData,
} from "@minecraft/server-ui";
import { spells } from "../functions/spells"
import { attackStaves, staves, scrolls } from "../functions/staves"

world.afterEvents.itemReleaseUse.subscribe((event) => {
    const chargeTime = event.useDuration;

    if (event.source instanceof Player) {
        const player = event.source;
        let Mana = player.getDynamicProperty("mana");

        //Set minimum xp given to 1
        const spellXp = Math.max(1, player.totalXpNeededForNextLevel * 0.0588);

        //Get mainhand item
        const item = player?.getComponent("equippable").getEquipment("Mainhand");

        //Get offhand item
        const offhand = player?.getComponent("equippable").getEquipment("Offhand");

        //Spell casting sounds
        if (
            (item?.hasTag("magicraft:is_spell") ||
                item?.hasTag("magicraft:is_staff")) &&
            chargeTime <= 19960
        ) {
            player.playSound("mob.evocation_illager.cast_spell");
        }
        if (item?.hasTag("magicraft:is_attack_staff") && chargeTime <= 19980) {
            player.playSound("mob.evocation_illager.cast_spell");
        }

        //Spellbook sounds
        if (
            (item?.hasTag("magicraft:is_spellbook") ||
                item?.hasTag("magicraft:is_scroll")) &&
            chargeTime <= 19960
        ) {
            player.playSound("block.enchanting_table.use");
        }

        //Reduce Catalyst durability if spell is cast
        if (
            item?.hasTag("magicraft:is_spell") &&
            offhand?.typeId == "magicraft:darkbloom_catalyst" &&
            chargeTime <= 19960
        ) {
            const damage = offhand.getComponent("durability").damage;
            const durability = offhand.getComponent("durability").maxDurability;
            if (damage == durability) {
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(null);
                player.playSound("random.break");
            } else {
                offhand.getComponent("durability").damage += 1;
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(offhand);
            }
        }

        //Use totem to return home
        if (item?.typeId == "magicraft:totem_home" && chargeTime <= 19960) {
            if (item?.getDynamicProperty("home") != null) {
                if (player.dimension.id == item?.getDynamicProperty("dimension")) {
                    const entities = player.dimension.getEntities();

                    /*entities.forEach((pet) => {
                                  if (pet.hasComponent("is_tamed") == true && (pet.typeId == "minecraft:wolf" || pet.typeId == "minecraft:cat")) {
                                      pet.teleport(item?.getDynamicProperty("home"))
                                  }
                                  else {
                                      return;
                                  }
                              })*/

                    system.runTimeout(() => {
                        player.teleport(item?.getDynamicProperty("home"));
                        player.playSound("mob.endermen.portal");
                    }, 1);
                    system.runTimeout(() => {
                        player.playSound("mob.endermen.portal");
                        player.runCommand("tickingarea remove travelpoint");
                        player.runCommand("tickingarea remove destination");
                    }, 2);
                } else {
                    player.onScreenDisplay.setTitle(" ", {
                        fadeInDuration: 5,
                        fadeOutDuration: 5,
                        stayDuration: 80,
                    });
                    player.onScreenDisplay.updateSubtitle(
                        "§9Waypoints are not inter-dimensional!"
                    );
                }
            } else {
                //world.sendMessage("No waypoint found. Set a waypoint by crouching and using this Waypoint Totem!")
                player.onScreenDisplay.setTitle(" ", {
                    fadeInDuration: 5,
                    fadeOutDuration: 5,
                    stayDuration: 80,
                });
                player.onScreenDisplay.updateSubtitle(
                    "§9No waypoint found. \n §9Set a waypoint by crouching \n §9and using this Waypoint Totem!"
                );
            }
        }

        //Use moonlight prism to transform a Charged Soul Stone into a Lunar Stone
        if (
            item?.typeId == "magicraft:moonlight_prism" &&
            offhand?.typeId == "magicraft:soul_stone_charged" &&
            chargeTime <= 19980
        ) {
            if (world.getMoonPhase() == 0 && world.getTimeOfDay() > 12610) {
                const stone = new ItemStack("magicraft:lunar_stone", 1);

                stone.setLore([
                    "§bImbued with moonlight.",
                    "",
                    "§7Used to craft a Holy Moonlight Sword.",
                ]);
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(stone);
            } else if (world.getMoonPhase() != 0) {
                player.sendMessage("Now is not the time for that...");
            }
        }

        //Use spells
        //With darkbloom catalyst
        if (offhand?.typeId == "magicraft:darkbloom_catalyst" && Mana >= 2) {
            if (item?.hasTag("magicraft:is_spell") == true && chargeTime <= 19960) {
                system.run(spells);
                player.setDynamicProperty("mana", (Mana -= 2));
                player.addExperience(spellXp);
                if (Mana < 0) {
                    player.setDynamicProperty("mana", (Mana = 0));
                }
            }
        }

        //Without darkbloom catalyst
        else if (offhand?.typeId != "magicraft:darkbloom_catalyst" && Mana >= 5) {
            if (item?.hasTag("magicraft:is_spell") == true && chargeTime <= 19960) {
                system.run(spells);
                player.setDynamicProperty("mana", (Mana -= 5));
                player.addExperience(spellXp);
                if (Mana < 0) {
                    player.setDynamicProperty("mana", (Mana = 0));
                }
            }
        }

        //NOE notifications
        else if (
            offhand?.typeId == "magicraft:darkbloom_catalyst" &&
            item?.hasTag("magicraft:is_spell") &&
            Mana < 2
        ) {
            player.onScreenDisplay.setTitle(" ", {
                fadeInDuration: 5,
                fadeOutDuration: 5,
                stayDuration: 60,
            });
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!");
        } else if (
            offhand?.typeId != "magicraft:darkbloom_catalyst" &&
            item?.hasTag("magicraft:is_spell") &&
            Mana < 5
        ) {
            player.onScreenDisplay.setTitle(" ", {
                fadeInDuration: 5,
                fadeOutDuration: 5,
                stayDuration: 60,
            });
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!");
        }

        //Use Spellbooks
        {
            const inv = player.getComponent("inventory").container;
            const lore = item?.getLore();
            const radial = ["§e§oRadial Spell:", "§r§9+15 Block Radius"];
            const personal = [
                "§e§oPersonal Spell:",
                "§r§9This spell only affects you.",
            ];
            const attack = [
                "§e§oAttack Spell:",
                "§r§9This spell harms mobs affected by it.",
            ];
            const manual = [
                "§e§oManual Mode:",
                "§r§9This spell offers a manual mode.",
                "§r§9Sneak to Activate.",
            ];
            const summon = [
                "§e§oSummoning Spell:",
                "§r§9This spell summons one or more mobs.",
            ];

            if (item?.typeId == "magicraft:tome_healing" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:heal_spell", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Regeneration to the caster.",
                        "§r§9+10 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_resistance" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:resistance_spell", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Resistance to the caster.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_fireprot" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:fire_protection", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Fire Resistance to the caster.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_fang" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:fang_summoning", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Summons a fang under monsters within range.",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_familiar" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:summon_familiar", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Summons a familiar to assist you in combat.",
                        "§r§9+120 Seconds",
                        "",
                        summon,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_nv" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:night_vision_spell", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Night Vision to the caster.",
                        "§7Dispels blindness.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_reanimate" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:reanimation_spell", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Summons reanimations to assist you in combat.",
                        "§r§9+30 Seconds",
                        "",
                        summon,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_wither" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:induce_wither", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Wither to affected mobs.",
                        "§r§9+10 Seconds",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_thunder" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:thunder_spell", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Strikes affected mobs with a bolt of lightning.",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_jump" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_jump", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Jump Boost to the caster.",
                        "§r§9+20 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_weakness" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:induce_weakness", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Weakness to affected mobs.",
                        "§r§9+10 Seconds",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_waffinity" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_waffinity", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Water Breathing to the caster.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (
                item?.typeId == "magicraft:tome_clairvoyance" &&
                chargeTime <= 19960
            ) {
                const spell = new ItemStack("magicraft:spell_clairvoyance", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Conduit Power to the caster.",
                        "§7Dispels blindness.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_protection" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_protection", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Resistance to the caster.",
                        "§7Applies Fire Resistance to the caster.",
                        "§r§9+60 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_absorption" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_absorption", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Absorption to the caster.",
                        "§r§9+20 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_wmending" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_wmending", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Absorption to the caster.",
                        "§7Applies Regeneration to the caster.",
                        "§r§9+20 Seconds",
                        "",
                        personal,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_decay" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_decay", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Weakness to the affected mobs.",
                        "§7Applies Wither to affected mobs.",
                        "§r§9+10 Seconds",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_explosion" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_explosion", 1);
                spell.keepOnDeath = true;
                spell.setLore(
                    [
                        lore,
                        "§7Applies Levitation to the affected mobs.",
                        "§7Causes an explosion at the mobs' location.",
                        "§r§9+5 Seconds",
                        "",
                        radial,
                        attack,
                        manual,
                        "",
                    ].flat()
                );
                inv.setItem(player.selectedSlotIndex, spell);
            }

            if (item?.typeId == "magicraft:tome_custom" && chargeTime <= 19960) {
                const form = new MessageFormData()
                    .title("Custom Spell Creator")
                    .body("Do you want this spell to be radial or personal?")
                    .button1("Radial")
                    .button2("Personal");
                form.show(player).then((formData) => {
                    const value = formData.selection;
                    const spell = new ItemStack("magicraft:spell_custom", 1);

                    if (value == 0) {
                        spell?.setDynamicProperty("type", "radial");
                        spell.setLore(["§7Custom spell: Effects vary.", "", radial].flat());
                        const form = new MessageFormData()
                            .title("Custom Spell Creator")
                            .body(
                                "Do you want this spell to have a manual mode? This allows you to sneak + aim to target specific mobs."
                            )
                            .button1("Yes")
                            .button2("No");
                        form.show(player).then((formData) => {
                            if (formData.selection == 0) {
                                spell?.setDynamicProperty("manual", true);
                                spell?.setLore([spell.getLore(), manual].flat());
                                let effect = [
                                    "Strength",
                                    "Weakness",
                                    "Speed",
                                    "Slowness",
                                    "Poison",
                                    "Wither",
                                    "Regeneration",
                                    "Absorption",
                                    "Infested",
                                    "Oozing",
                                    "Weaving",
                                    "Resistance",
                                    "Fire Protection",
                                    "Night Vision",
                                    "Blindess",
                                    "Darkness",
                                    "Conduit Power",
                                    "Levitation",
                                    "Slow Falling",
                                    "Water Breathing",
                                ];
                                const form = new ModalFormData()
                                    .title("Custom Spell Creator")
                                    .dropdown("Spell Effect", effect, 0);
                                form.show(player).then(({ formValues: [effectChoice] }) => {
                                    if (formData.formValues == undefined) {
                                        player.sendMessage("Spell creation canceled.");
                                    }
                                    let chosenEffect = effect[effectChoice];
                                    spell.setDynamicProperty("effect", chosenEffect);
                                    spell.setLore(
                                        [
                                            spell.getLore(),
                                            "",
                                            "§7Applies " +
                                            spell.getDynamicProperty("effect") +
                                            " to nearby mobs.",
                                            "§7Duration varies based on effect.",
                                        ].flat()
                                    );
                                    const form = new ModalFormData()
                                        .title("Custom Spell Creator")
                                        .textField("Spell Name", "Spell of...", "Spell of...");
                                    form.show(player).then((formData) => {
                                        if (formData.formValues == undefined) {
                                            player.sendMessage("Spell creation canceled.");
                                            spell.clearDynamicProperties;
                                        } else {
                                            spell.nameTag = formData.formValues.toString();
                                            inv.setItem(player.selectedSlotIndex, spell);
                                        }
                                    });
                                });
                            } else if (formData.selection == 1) {
                                spell?.setDynamicProperty("manual", false);
                                let effect = [
                                    "Strength",
                                    "Weakness",
                                    "Speed",
                                    "Slowness",
                                    "Poison",
                                    "Wither",
                                    "Regeneration",
                                    "Absorption",
                                    "Infested",
                                    "Oozing",
                                    "Weaving",
                                    "Resistance",
                                    "Fire Protection",
                                    "Night Vision",
                                    "Blindess",
                                    "Darkness",
                                    "Conduit Power",
                                    "Levitation",
                                    "Slow Falling",
                                    "Water Breathing",
                                ];
                                const form = new ModalFormData()
                                    .title("Custom Spell Creator")
                                    .dropdown("Spell Effect", effect, 0);
                                form.show(player).then(({ formValues: [effectChoice] }) => {
                                    if (formData.formValues == undefined) {
                                        player.sendMessage("Spell creation canceled.");
                                    } else {
                                        let chosenEffect = effect[effectChoice];
                                        spell.setDynamicProperty("effect", chosenEffect);
                                        spell.setLore(
                                            [
                                                spell.getLore(),
                                                "§7Applies " +
                                                spell.getDynamicProperty("effect") +
                                                " to nearby mobs.",
                                                "§7Duration varies based on effect.",
                                            ].flat()
                                        );
                                    }
                                    const form = new ModalFormData()
                                        .title("Custom Spell Creator")
                                        .textField("Spell Name", "Spell of...", "Spell of...");
                                    form.show(player).then((formData) => {
                                        if (formData.formValues == undefined) {
                                            player.sendMessage("Spell creation canceled.");
                                            spell.clearDynamicProperties;
                                        } else {
                                            spell.nameTag = formData.formValues.toString();
                                            inv.setItem(player.selectedSlotIndex, spell);
                                        }
                                    });
                                });
                            } else {
                                player.sendMessage("Spell creation canceled.");
                                spell.clearDynamicProperties;
                            }
                        });
                    } else if (value == 1) {
                        spell?.setDynamicProperty("type", "personal");
                        spell?.setLore(
                            ["§7Custom spell: Effects vary.", "", personal].flat()
                        );
                        let effect = [
                            "Strength",
                            "Weakness",
                            "Speed",
                            "Slowness",
                            "Poison",
                            "Wither",
                            "Regeneration",
                            "Absorption",
                            "Infested",
                            "Oozing",
                            "Weaving",
                            "Resistance",
                            "Fire Protection",
                            "Night Vision",
                            "Blindess",
                            "Darkness",
                            "Conduit Power",
                            "Levitation",
                            "Slow Falling",
                            "Water Breathing",
                        ];
                        const form = new ModalFormData()
                            .title("Custom Spell Creator")
                            .dropdown("Spell Effect", effect, 0);
                        form
                            .show(player)
                            .then(async ({ canceled, formValues: [effectChoice] }) => {
                                if (formData.formValues == undefined) {
                                    player.sendMessage("Spell creation canceled.");
                                    spell.clearDynamicProperties;
                                }
                                let chosenEffect = effect[effectChoice];
                                spell.setDynamicProperty("effect", chosenEffect);
                                spell.setLore(
                                    [
                                        spell.getLore(),
                                        "§7Applies " +
                                        spell.getDynamicProperty("effect") +
                                        " to the caster.",
                                        "§7Duration varies based on effect.",
                                    ].flat()
                                );
                                const form = new ModalFormData()
                                    .title("Custom Spell Creator")
                                    .textField("Spell Name", "Spell of...", "Spell of...");
                                form.show(player).then((formData) => {
                                    if (formData.formValues == undefined) {
                                        player.sendMessage("Spell creation canceled.");
                                        spell.clearDynamicProperties;
                                    } else {
                                        spell.nameTag = formData.formValues.toString();
                                        inv.setItem(player.selectedSlotIndex, spell);
                                    }
                                });
                            });
                    } else {
                        player.sendMessage("Spell creation canceled.");
                        spell.clearDynamicProperties;
                    }
                });
            }
        }

        //Use scrolls
        if (item?.hasTag("magicraft:is_scroll") && chargeTime <= 19960) {
            system.run(scrolls);
        }

        //Use staves
        if (
            (item?.hasTag("magicraft:is_staff") ||
                item?.hasTag("magicraft:is_attack_staff")) &&
            Mana >= 2
        ) {
            if (chargeTime <= 19980 && item?.hasTag("magicraft:is_attack_staff")) {
                system.run(attackStaves);
                player.setDynamicProperty("mana", (Mana -= 2));
                if (Mana < 0) {
                    player.setDynamicProperty("mana", 0);
                }
            } else if (chargeTime <= 19960 && item?.hasTag("magicraft:is_staff")) {
                system.run(staves);
                player.setDynamicProperty("mana", (Mana -= 2));
                if (Mana < 0) {
                    player.setDynamicProperty("mana", 0);
                }
            }
        }

        //Not enough energy notification for staves
        else if (
            (item?.hasTag("magicraft:is_staff") ||
                item?.hasTag("magicraft:is_attack_staff")) &&
            Mana < 2
        ) {
            player.onScreenDisplay.setTitle(" ", {
                fadeInDuration: 5,
                fadeOutDuration: 5,
                stayDuration: 30,
            });
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!");
        }
    }
});