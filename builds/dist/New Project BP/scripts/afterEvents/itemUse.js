import { world, system, Player, ItemStack } from "@minecraft/server"
import { ActionFormData, ModalFormData } from "@minecraft/server-ui"
import { spawnLoot } from "../functions/spawnLoot"

world.afterEvents.itemUse.subscribe((event) => {
    if (event.source instanceof Player) {
        const player = event.source;
        const item = player?.getComponent("equippable").getEquipment("Mainhand");
        const offhand = player?.getComponent("equippable").getEquipment("Offhand");
        const inv = player.getComponent("inventory").container;
        const chance = Math.random();

        const sharpened = item?.getDynamicProperty("sharpened");
        const vampiric = item?.getDynamicProperty("vampiric");
        const weighted = item?.getDynamicProperty("weighted");
        const inflicted = item?.getDynamicProperty("inflicted");

        const radial = item?.getDynamicProperty("radial");
        const duration = item?.getDynamicProperty("duration");
        const enhanced = item?.getDynamicProperty("enhanced");

        const vName = ["§eVampiric:", "§r§920% of Damage Converts to Health"];
        const sName = ["§eSharpened:", "§r§9+2 Bleeding Damage"];
        const wName = ["§eWeighted:", "§r§9+2s Slowness Damage"];
        const iName = ["§eInflicted:", "§r§915% Chance to Poison Target"];
        const mName = [
            "§eBathed in Moonlight:",
            "§r§9Nearby mobs take magic damage when attacked.",
        ];
        const rName = [
            "§eRadiance:",
            "§r§9Deals damage over time to the affected mob.",
            "§r§9Sneak + Use this item to activate.",
        ];

        const rSpellName = ["§eEnhanced Radius§7"];
        const dSpellName = ["§eEnhanced Duration§7"];
        const eSpellName = ["§eAmplified§7"];
        const propertyCount = item?.getDynamicPropertyIds().length;
        const length = player.getEntitiesFromViewDirection({
            maxDistance: 32,
        }).length;
        const lore = item?.getLore();

        //Testing sleeping bags
        if (item?.typeId == "magicraft:travelers_amulet") {
            const time = world.getTimeOfDay();
            const timeLeft = 24000 - world.getTimeOfDay();
            const absTime = world.getAbsoluteTime() + timeLeft;
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;

            if (time >= 12542 && player.dimension.id == "minecraft:overworld") {
                player.addEffect("darkness", 100, {
                    showParticles: false,
                    amplifier: 0,
                });
                world.sendMessage("§7The amulet makes night fly by...");
                world.setAbsoluteTime(absTime);
                player.playSound("block.end_portal_frame.fill", { pitch: 1.4 });

                if (damage == durability) {
                    inv.setItem(player.selectedSlotIndex, null);
                    player.playSound("random.break");
                } else {
                    item.getComponent("durability").damage += 1;
                    inv.setItem(player.selectedSlotIndex, item);
                }
            } else if (time < 12542 && player.dimension.id == "minecraft:overworld") {
                world.sendMessage("§7The amulet won't work during the day.");
            }
        }

        //Waypoint Totems
        if (item?.typeId == "magicraft:totem_home" && player.isSneaking) {
            const Home = player.location;
            let Name = "Waypoint";
            const Dimension = player.dimension.id;
            const homeLocation =
                Home.x.toFixed(0) + ", " + Home.y.toFixed(0) + ", " + Home.z.toFixed(0);
            const inv = player.getComponent("inventory").container;

            const form = new ModalFormData()
                .title("Name Waypoint")
                .textField("Waypoint Name", "Waypoint Name", "Waypoint");
            form.show(player).then((formData) => {
                Name = formData.formValues;

                if (Name == undefined) {
                    world.sendMessage("Waypoint creation canceled.");
                } else {
                    world.sendMessage(
                        "Waypoint coordinates set to " +
                        Home.x.toFixed(0) +
                        ", " +
                        Home.y.toFixed(0) +
                        ", " +
                        Home.z.toFixed(0)
                    );
                    item?.setDynamicProperty("home", Home);
                    item?.setDynamicProperty("dimension", Dimension);
                    item?.setLore(["§7" + Name, "§7" + homeLocation, "§7" + Dimension]);
                    item.keepOnDeath = true;
                    inv.setItem(player.selectedSlotIndex, item);
                }
            });
        }

        //Changelog
        if (item?.typeId == "magicraft:changelog") {
            const form = new ActionFormData()
                .title("MagiCraft V" + Version + " Changes")
                .body(
                    "§o§lItems:§r\n§o§lStar-Lit Shard§r - Added a Star-Lit Shard.\n§o§lTraveler's Amulet§r - Added a Traveler's Amulet.\n§o§lRunes§r - Added 4 Runes.\n§o§lRuneblade§r - Added the Runeblade.\n§o§lQuest Journal§r - Added a Quest Journal.\n§o§lDarkbloom Concealer§r - Added a Darkbloom Concealer.\n§o§lScythes§r - Added a variety of Scythes.\n§o§lAnimal Trap§r - Added an Animal Trap.\n\n§o§lChanges:§r\nItems are now grouped for easy access in creative mode.\nAdded recipes for all new items in this update.\n\n§o§lStar-Lit Shard:§r\nThe Star-Lit Shard is a new item used to power the Runeblade, along with crafting the new Traveler's Amulet & Darkbloom Concealer. It's essentially a purified star fragment.\n\n§o§lTraveler's Amulet:§r\nThis amulet is used to skip past the night - it's very useful to travelers, hence the name.\n\n§o§lThe Runeblade & its Runes:§r\nThe Runeblade is a new katana-like weapon with a slot for a 'rune.' When you power the runeblade by holding a star-lit shard in your offhand, you can then slot runes into it by also using them while in your offhand.\n\n§o§lQuests:§r\nWhen killing a mob, there is a small chance they may drop a 'Quest Journal.' If you accept this quest, you'll be tasked with killing more mobs of the same type.\n\n§o§lDarkbloom Concealer:§r\nThe Darkbloom Concealer is a stealth item. When crafted & held in your offhand, it will turn you invisible while you're crouching.\n\n§o§lScythes:§r\nScythes are a new weapon type recognized by their innate ability to pull mobs closer. When you use a scythe with a charged soul stone, it becomes 'soulbound,' no longer being lost on death & draining health from enemies for ten seconds or until they die, whichever comes first.\n\n§o§lAnimal Trap:§r\nThe Animal Trap is a net used to capture animals and carry them for transport. This is currently an experimental feature, and may be removed at any time."
                )
                .button("Delete Changelog");
            form.show(player).then((formData) => {
                if (formData.selection == 0) {
                    const inv = player.getComponent("inventory").container;
                    const mainhand = player
                        .getComponent("equippable")
                        .getEquipment("Mainhand");

                    if (mainhand?.typeId != "magicraft:changelog") {
                        world.sendMessage(
                            "Please equip the changelog to remove it from your inventory."
                        );
                    } else if (mainhand?.typeId == "magicraft:changelog") {
                        inv.setItem(player.selectedSlotIndex, null);
                    }
                } else if (formData.selection != 0) {
                    /*else if (formData.selection == 0 && item?.typeId != "magicraft:changelog") {
                              world.sendMessage("Please equip the changelog to remove it from your inventory.")
                          }*/
                    return;
                }
            });
        }

        //Item properties
        if (
            (item?.hasTag("minecraft:is_sword") ||
                item?.hasTag("magicraft:is_saber") ||
                item?.hasTag("magicraft:is_battleaxe") ||
                item?.hasTag("minecraft:is_axe") ||
                item?.hasTag("magicraft:is_dagger") ||
                (item?.hasTag("magicraft:is_greatsword") &&
                    (item?.typeId != "minecraft:mace" ||
                        item?.typeId != "magicraft:moonlight_sword" ||
                        item?.typeId != "magicraft:moonlight_sword_base"))) &&
            player.isSneaking == true
        ) {
            //Sharpen a sword using a whetstone
            if (offhand?.typeId == "magicraft:whetstone") {
                const inv = player.getComponent("inventory").container;

                if (sharpened != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("sharpened", true);
                        item?.setLore([lore, sName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage(
                            "You've sharpened your weapon. Enemies will now take two points of bleeding damage with every attack."
                        );
                    }
                } else if (sharpened == true) {
                    player.sendMessage("This weapon is already sharpened.");
                }
            }

            //Make a weapon vampiric using a vampiric totem
            if (offhand?.typeId == "magicraft:totem_vampiric") {
                const inv = player.getComponent("inventory").container;

                if (vampiric != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("vampiric", true);
                        item?.setLore([lore, vName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage(
                            "You've made your weapon vampiric. Every hit you do will now convert 20 percent of damage dealt into health."
                        );
                    }
                } else if (vampiric == true) {
                    player.sendMessage("This weapon is already vampiric.");
                }
            }

            //Make a weapon weighted using a weighted ball
            if (offhand?.typeId == "magicraft:weighted_ball") {
                const inv = player.getComponent("inventory").container;

                if (weighted != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("weighted", true);
                        item?.setLore([lore, wName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage(
                            "You've made your weapon weighted. Every hit you do will now slow the enemy down."
                        );
                    }
                } else if (weighted == true) {
                    player.sendMessage("This weapon is already weighted.");
                }
            }

            //Make a weapon inflicted
            if (offhand?.typeId == "magicraft:red_jelly") {
                const inv = player.getComponent("inventory").container;

                if (inflicted != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("inflicted", true);
                        item?.setLore([lore, iName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage("You've inflicted your weapon with an illness.");
                    }
                } else if (inflicted == true) {
                    player.sendMessage("This weapon is already inflicted.");
                }
            }
        }

        //Spell properties
        if (item?.hasTag("magicraft:is_spell") && player.isSneaking == true) {
            //Increase distance of Radial spells
            if (
                item?.hasTag("magicraft:radial") &&
                offhand?.typeId == "magicraft:soul_stone_charged"
            ) {
                const inv = player.getComponent("inventory").container;

                if (radial != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("radial", true);
                        item?.setLore([lore, rSpellName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage(
                            "You've increased the radius of your spell by ten blocks."
                        );
                    }
                } else if (radial == true) {
                    player.sendMessage("This spell already has an improved radius.");
                }
            }

            //Increase duration of spells
            if (
                item?.hasTag("magicraft:has_duration") &&
                offhand?.typeId == "magicraft:arcane_residue"
            ) {
                const inv = player.getComponent("inventory").container;

                if (duration != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("duration", true);
                        item?.setLore([lore, dSpellName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage("You've increased the duration of your spell.");
                    }
                } else if (duration == true) {
                    player.sendMessage("This spell already has an improved duration.");
                }
            }

            //Increase strength of spells
            if (
                item?.hasTag("magicraft:has_amplifier") &&
                offhand?.typeId == "magicraft:star_fragment"
            ) {
                const inv = player.getComponent("inventory").container;

                if (enhanced != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.");
                    } else if (propertyCount < 3) {
                        item?.setDynamicProperty("enhanced", true);
                        item?.setLore([lore, eSpellName].flat());
                        player?.playSound("random.break");
                        inv.setItem(player.selectedSlotIndex, item);
                        player
                            .getComponent("equippable")
                            .getEquipmentSlot("Offhand")
                            .setItem(null);
                        player.sendMessage("You've increased the strength of your spell.");
                    }
                } else if (enhanced == true) {
                    player.sendMessage("This spell has already been strengthened.");
                }
            }
        }

        //Moonlight Greatsword
        if (item?.typeId == "magicraft:moonlight_sword_base") {
            const moonlight = new ItemStack("magicraft:moonlight_sword", 1);
            const inv = player?.getComponent("inventory").container;

            moonlight.setLore([mName, rName].flat());
            moonlight.setDynamicProperty("moonlight", true);
            moonlight.getComponent("durability").damage =
                item?.getComponent("durability").damage;
            inv.setItem(player.selectedSlotIndex, moonlight);
            player?.playSound("beacon.activate");
            player.dimension.spawnParticle(
                "magicraft:moonlight_particle_player",
                player.location
            );
        }

        //Moonlight Greatsword
        if (
            item?.typeId == "magicraft:moonlight_sword" &&
            player.isSneaking == false
        ) {
            const moonlight = new ItemStack("magicraft:moonlight_sword_base", 1);
            const inv = player?.getComponent("inventory").container;

            moonlight.setLore([]);
            moonlight.getComponent("durability").damage =
                item?.getComponent("durability").damage;
            inv.setItem(player.selectedSlotIndex, moonlight);
            player?.playSound("random.break", { pitch: 0.3 });
        }

        //Moonlight Greatsword Ability
        if (
            item?.typeId == "magicraft:moonlight_sword" &&
            player.isSneaking == true
        ) {
            const inv = player?.getComponent("inventory").container;
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            Mana = player.getDynamicProperty("mana");

            if (length != 0) {
                const target = player
                    ?.getEntitiesFromViewDirection({ maxDistance: 32 })
                    .pop().entity;

                if (target.hasComponent("minecraft:health")) {
                    if (Mana >= 5) {
                        player.setDynamicProperty("mana", (Mana -= 5));

                        player.playSound("block.end_portal_frame.fill", { pitch: 0.5 });
                        target.addTag("target");
                        target.runCommand(
                            "effect @e[tag=!target,family=!player,r=3.25] wither 10 0 true"
                        );
                        target.runCommand(
                            "damage @e[tag=!target,family=!player,r=3.25] 0 magic entity " +
                            player.name
                        );
                        target.dimension.spawnParticle(
                            "magicraft:moonlight_particle",
                            target.location
                        );
                        target.addEffect("wither", 200, {
                            showParticles: false,
                            amplifier: 1,
                        });
                        target.applyDamage(0, { cause: "magic", damagingEntity: player });
                        player.addEffect("resistance", 100, {
                            showParticles: false,
                            amplifier: 1,
                        });
                        target.removeTag("target");
                        if (Mana < 0) {
                            player.setDynamicProperty("mana", (Mana = 0));
                        }

                        if (damage == durability) {
                            inv.setItem(player.selectedSlotIndex, null);
                            player.playSound("random.break");
                        } else {
                            item.getComponent("durability").damage += 1;
                            inv.setItem(player.selectedSlotIndex, item);
                        }
                    } else if (Mana < 5) {
                        player.onScreenDisplay.setTitle(" ", {
                            fadeInDuration: 5,
                            fadeOutDuration: 5,
                            stayDuration: 30,
                        });
                        player.onScreenDisplay.updateSubtitle(
                            "You don't have enough energy!"
                        );
                    }
                }
            }
        }

        //Powering the Holy Moonlight Sword
        if (
            item?.typeId == "magicraft:moonlight_sword_unpowered" &&
            offhand?.typeId == "magicraft:star_fragment" &&
            player.isSneaking == true
        ) {
            const moonlight = new ItemStack("magicraft:moonlight_sword", 1);
            const inv = player?.getComponent("inventory").container;

            moonlight.setLore([mName, rName].flat());
            moonlight.setDynamicProperty("moonlight", true);
            moonlight.getComponent("durability").damage =
                item?.getComponent("durability").damage;
            inv.setItem(player.selectedSlotIndex, moonlight);
            player?.playSound("beacon.activate");
            player.dimension.spawnParticle(
                "magicraft:moonlight_particle_player",
                player.location
            );
            player
                .getComponent("equippable")
                .getEquipmentSlot("Offhand")
                .setItem(null);
            player?.playSound("random.break");
        }

        //Scythes become soulbound
        if (
            offhand?.typeId == "magicraft:soul_stone_charged" &&
            item?.hasTag("magicraft:is_scythe") &&
            item?.getDynamicProperty("soulbound") != true
        ) {
            const inv = player?.getComponent("inventory").container;

            player
                .getComponent("equippable")
                .getEquipmentSlot("Offhand")
                .setItem(null);
            player.playSound("mob.enderdragon.hit", { pitch: 0.3 });
            item?.setDynamicProperty("soulbound", true);
            item?.setLore([lore, "§eSoulbound", "§9+10s Soulbinding damage"].flat());
            item?.keepOnDeath == true;
            inv.setItem(player.selectedSlotIndex, item);
        } else if (
            offhand?.typeId == "magicraft:soul_stone_charged" &&
            item?.hasTag("magicraft:is_scythe") &&
            item?.getDynamicProperty("soulbound") == true
        ) {
            player.sendMessage("This scythe is already soulbound.");
        }

        //Soul Stone restore durability
        if (
            offhand?.typeId == "magicraft:soul_stone_charged" &&
            item?.hasComponent("minecraft:durability") &&
            player.isSneaking == true
        ) {
            const damage = item?.getComponent("durability").damage;
            const durability = item?.getComponent("durability").maxDurability;
            const inv = player?.getComponent("inventory").container;

            if (damage > 0 && item?.typeId != "magicraft:moonlight_sword") {
                item.getComponent("durability").damage -= damage;
                player.playSound("random.anvil_use");
                inv.setItem(player.selectedSlotIndex, item);
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Offhand")
                    .setItem(null);
            } else if (damage > 0 && item?.typeId == "magicraft:moonlight_sword") {
                player.sendMessage(
                    "Your Holy Moonlight Sword's right-click ability interferes with the Soul Stone's repair ability. Transform your Holy Moonlight Sword to its base form to repair it."
                );
            }
        }

        //Soul Stone transform to Transmutation Stone
        if (
            offhand?.typeId == "magicraft:soul_stone_charged" &&
            item?.typeId == "magicraft:arcane_residue" &&
            player.isSneaking == true
        ) {
            const inv = player?.getComponent("inventory").container;
            player.playSound("mob.blaze.shoot", { pitch: 0.8 });

            const stone = new ItemStack("magicraft:transmutation_crystal", 1);
            stone.setLore([
                "§bImbued with arcane residue.",
                "§7Mode: Transmute Up.",
                "",
                "§eUses:",
                "§7Sneak + Right Click in Mainhand: Change Mode.",
                "§7Sneak + Right Click in Offhand: Transmute.",
                "",
                "§eConversions:",
                "§715 Copper Ingots = 1 Iron Ingot",
                "§78 Iron Ingots = 1 Gold Ingot",
                "§716 Gold Ingots = 1 Diamond",
            ]);
            stone.setDynamicProperty("mode", "up");

            player
                .getComponent("equippable")
                .getEquipmentSlot("Offhand")
                .setItem(stone);
            if (item?.amount > 1) {
                item.amount -= 1;
                inv.setItem(player.selectedSlotIndex, item);
            } else if (item?.amount == 1) {
                inv.setItem(player.selectedSlotIndex, null);
            }
        }

        //Change Transmutation Stone mode
        if (
            item?.typeId == "magicraft:transmutation_crystal" &&
            player.isSneaking == true
        ) {
            player.playSound("block.end_portal_frame.fill", { pitch: 2.4 });
            if (item?.getDynamicProperty("mode") == "up") {
                item.setLore([
                    "§bImbued with arcane residue.",
                    "§7Mode: Transmute Down.",
                    "",
                    "§eUses:",
                    "§7Sneak + Right Click in Mainhand: Change Mode.",
                    "§7Sneak + Right Click in Offhand: Transmute.",
                    "",
                    "§eConversions:",
                    "§71 Iron Ingot = 4 Copper Ingots",
                    "§71 Gold Ingot = 2 Iron Ingots",
                    "§71 Diamond = 4 Gold Ingots",
                ]);
                item.setDynamicProperty("mode", "down");
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Mainhand")
                    .setItem(item);
            } else if (item?.getDynamicProperty("mode") == "down") {
                item.setLore([
                    "§bImbued with arcane residue.",
                    "§7Mode: Transmute Up.",
                    "",
                    "§eUses:",
                    "§7Sneak + Right Click in Mainhand: Change Mode.",
                    "§7Sneak + Right Click in Offhand: Transmute.",
                    "",
                    "§eConversions:",
                    "§715 Copper Ingots = 1 Iron Ingot",
                    "§78 Iron Ingots = 1 Gold Ingot",
                    "§716 Gold Ingots = 1 Diamond",
                ]);
                item.setDynamicProperty("mode", "up");
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Mainhand")
                    .setItem(item);
            } else {
                item.setLore([
                    "§bImbued with arcane residue.",
                    "§7Mode: Transmute Up.",
                    "",
                    "§eUses:",
                    "§7Sneak + Right Click in Mainhand: Change Mode.",
                    "§7Sneak + Right Click in Offhand: Transmute.",
                    "",
                    "§eConversions:",
                    "§715 Copper Ingots = 1 Iron Ingot",
                    "§78 Iron Ingots = 1 Gold Ingot",
                    "§716 Gold Ingots = 1 Diamond",
                ]);
                item.setDynamicProperty("mode", "up");
                player
                    .getComponent("equippable")
                    .getEquipmentSlot("Mainhand")
                    .setItem(item);
            }
        }

        //Transmutations
        if (
            offhand?.typeId == "magicraft:transmutation_crystal" &&
            player?.isSneaking == true
        ) {
            const damage = offhand.getComponent("durability").damage;
            const durability = offhand.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container;

            if (offhand?.getDynamicProperty("mode") == "up") {
                if (item?.typeId == "minecraft:copper_ingot") {
                    if (item?.amount > 15) {
                        const transmute = new ItemStack("iron_ingot", 1);
                        item.amount -= 15;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 15) {
                        const transmute = new ItemStack("iron_ingot", 1);

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                    } else if (item?.amount < 15) {
                        player.sendMessage(
                            "You don't have enough copper to perform this transmutation!"
                        );
                    }
                }

                if (item?.typeId == "minecraft:iron_ingot") {
                    if (item?.amount > 8) {
                        const transmute = new ItemStack("gold_ingot", 1);
                        item.amount -= 8;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 8) {
                        const transmute = new ItemStack("gold_ingot", 1);

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                    } else if (item?.amount < 8) {
                        player.sendMessage(
                            "You don't have enough iron to perform this transmutation!"
                        );
                    }
                }

                if (item?.typeId == "minecraft:gold_ingot") {
                    if (item?.amount > 16) {
                        const transmute = new ItemStack("diamond", 1);
                        item.amount -= 16;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 16) {
                        const transmute = new ItemStack("diamond", 1);

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 });
                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                    } else if (item?.amount < 16) {
                        player.sendMessage(
                            "You don't have enough gold to perform this transmutation!"
                        );
                    }
                }

                if (item?.typeId == "minecraft:diamond") {
                    player.sendMessage("You cannot transmute above diamond.");
                }
            }

            if (offhand?.getDynamicProperty("mode") == "down") {
                if (item?.typeId == "minecraft:diamond") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 });
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("gold_ingot", 4);
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 1) {
                        const transmute = new ItemStack("gold_ingot", 4);

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                }

                if (item?.typeId == "minecraft:gold_ingot") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 });
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("iron_ingot", 2);
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 1) {
                        const transmute = new ItemStack("iron_ingot", 2);

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                }

                if (item?.typeId == "minecraft:iron_ingot") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 });
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("copper_ingot", 4);
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, item);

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
                    } else if (item?.amount == 1) {
                        const transmute = new ItemStack("copper_ingot", 2);

                        player.dimension.spawnItem(transmute, player.location);
                        inv.setItem(player.selectedSlotIndex, null);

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
                }

                if (item?.typeId == "minecraft:copper_ingot") {
                    player.sendMessage("You cannot transmute below copper.");
                }
            }
        }

        //Powering the Runeblade
        if (
            item?.typeId == "magicraft:runeblade_unpowered" &&
            offhand?.typeId == "magicraft:starlit_shard" &&
            player.isSneaking == true
        ) {
            const runeblade = new ItemStack("magicraft:runeblade", 1);
            const inv = player?.getComponent("inventory").container;

            runeblade.setLore([
                "§cNo runes equipped.",
                "",
                "§7Use + Sneak with a rune in your offhand to equip.",
            ]);
            runeblade.setDynamicProperty("rune", "none");
            runeblade.getComponent("durability").damage =
                item?.getComponent("durability").damage;
            inv.setItem(player.selectedSlotIndex, runeblade);
            player?.playSound("beacon.activate");
            player
                .getComponent("equippable")
                .getEquipmentSlot("Offhand")
                .setItem(null);
            player?.playSound("random.break");
        }

        //Runeblade runes
        if (
            item?.typeId == "magicraft:runeblade" &&
            (item?.getDynamicProperty("rune") == "none" ||
                item?.getDynamicProperty("rune") == undefined) &&
            player.isSneaking == true &&
            offhand?.hasTag("magicraft:is_rune")
        ) {
            player.playSound("random.pop2", { pitch: 1.5 });

            if (offhand?.typeId == "magicraft:rift_rune") {
                item?.setDynamicProperty("rune", "rift");
                item?.setLore([
                    "§7Rune equipped:",
                    "§aRift",
                    "",
                    "§7Use a §aRune Socketing Tool§7 to remove this rune.",
                ]);
                inv.setItem(player.selectedSlotIndex, item);
            } else if (offhand?.typeId == "magicraft:insight_rune") {
                item?.setDynamicProperty("rune", "insight");
                item?.setLore([
                    "§7Rune equipped:",
                    "§aInsight",
                    "",
                    "§7Use a §aRune Socketing Tool§7 to remove this rune.",
                ]);
                inv.setItem(player.selectedSlotIndex, item);
            } else if (offhand?.typeId == "magicraft:ward_rune") {
                item?.setDynamicProperty("rune", "ward");
                item?.setLore([
                    "§7Rune equipped:",
                    "§aWard",
                    "",
                    "§7Use a §aRune Socketing Tool§7 to remove this rune.",
                ]);
                inv.setItem(player.selectedSlotIndex, item);
            } else if (offhand?.typeId == "magicraft:nature_rune") {
                item?.setDynamicProperty("rune", "nature");
                item?.setLore([
                    "§7Rune equipped:",
                    "§aNature",
                    "",
                    "§7Use a §aRune Socketing Tool§7 to remove this rune.",
                ]);
                inv.setItem(player.selectedSlotIndex, item);
            }

            player
                .getComponent("equippable")
                .getEquipmentSlot("Offhand")
                .setItem(null);
        } else if (
            item?.typeId == "magicraft:runeblade" &&
            item?.getDynamicProperty("rune") != "none" &&
            item?.getDynamicProperty("rune") != undefined &&
            player.isSneaking == true &&
            offhand?.hasTag("magicraft:is_rune")
        ) {
            player.sendMessage(
                "§7You can't equip this rune until you remove your current rune. You can use the Rune Socketing Tool to remove your current rune."
            );
        }

        //Socketing tool removes runes
        if (
            item?.typeId == "magicraft:runeblade" &&
            offhand?.typeId == "magicraft:socketing_tool" &&
            item?.getDynamicProperty("rune") != "none" &&
            item?.getDynamicProperty("rune") != undefined
        ) {
            if (item?.getDynamicProperty("rune") == "insight") {
                player.dimension.spawnItem(
                    new ItemStack("magicraft:insight_rune", 1),
                    player.location
                );
            } else if (item?.getDynamicProperty("rune") == "ward") {
                player.dimension.spawnItem(
                    new ItemStack("magicraft:ward_rune", 1),
                    player.location
                );
            } else if (item?.getDynamicProperty("rune") == "nature") {
                player.dimension.spawnItem(
                    new ItemStack("magicraft:nature_rune", 1),
                    player.location
                );
            } else if (item?.getDynamicProperty("rune") == "rift") {
                player.dimension.spawnItem(
                    new ItemStack("magicraft:rift_rune", 1),
                    player.location
                );
            }

            player.playSound("random.pop2", { pitch: 1.5 });
            item?.setDynamicProperty("rune", "none");
            item?.setLore([
                "§cNo runes equipped.",
                "",
                "§7Use + Sneak with a rune in your offhand to equip.",
            ]);
            inv.setItem(player.selectedSlotIndex, item);
        } else if (
            item?.typeId == "magicraft:runeblade" &&
            offhand?.typeId == "magicraft:socketing_tool" &&
            (item?.getDynamicProperty("rune") == "none" ||
                item?.getDynamicProperty("rune") == undefined)
        ) {
            player.sendMessage(
                "No rune equipped! Equip a rune to use the socketing tool."
            );
        }

        //Using a quest journal gives the player a quest.
        if (
            item?.typeId == "magicraft:quest_journal" &&
            player.getDynamicProperty("hasQuest") == true
        ) {
            if (player.getDynamicProperty("questStarted") == false) {
                const form = new ActionFormData()
                    .title("Quest Journal")
                    .body(
                        "While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " +
                        (item
                            ?.getDynamicProperty("entity")
                            .split(":")
                            .pop()
                            .replace("_", " ")
                            .charAt(0)
                            .toLowerCase() +
                            item
                                ?.getDynamicProperty("entity")
                                .split(":")
                                .pop()
                                .replace("_", " ")
                                .slice(1))
                    )
                    .button("Accept Quest")
                    .button("Deny Quest");
                form.show(player).then((formData) => {
                    //Quest starts, rewards are decided
                    if (formData.selection == 0) {
                        player.setDynamicProperty(
                            "questEntity",
                            item?.getDynamicProperty("entity")
                        );
                        player.setDynamicProperty("questStarted", true);
                        item.keepOnDeath = true;

                        //Rewards are chosen
                        if (chance <= 0.15) {
                            player.setDynamicProperty("questReward", "highTier");
                            item?.setDynamicProperty(
                                "loot",
                                "Copper (Up to 32)\nIron (Up to 24)\nCoal (Up to 32)\nSteak (Up to 12)"
                            );
                            inv.setItem(player.selectedSlotIndex, item);
                        } else if (chance > 0.15 && chance < 0.65) {
                            player.setDynamicProperty("questReward", "lowTier");
                            item?.setDynamicProperty(
                                "loot",
                                "Sticks (Up to 32)\nCoal (Up to 32)\nSteak (Up to 12)"
                            );
                            inv.setItem(player.selectedSlotIndex, item);
                        } else if (chance >= 0.65) {
                            player.setDynamicProperty("questReward", "midTier");
                            item?.setDynamicProperty(
                                "loot",
                                "Copper (Up to 32)\nIron (Up to 24)\nCoal (Up to 32)\nSteak (Up to 12)"
                            );
                            inv.setItem(player.selectedSlotIndex, item);
                        }
                    }

                    //Quest is denied, journal is removed from inventory
                    if (formData.selection == 1) {
                        player.sendMessage("Quest denied. Removing item from inventory.");
                        player.setDynamicProperty("hasQuest", false);
                        player.setDynamicProperty("questStarted", false);
                        player.setDynamicProperty("questComplete", false);
                        player.setDynamicProperty("questReward", "none");
                        inv.setItem(player.selectedSlotIndex, null);
                    }
                    if (formData.selection != 0 && formData.selection != 1) {
                        return;
                    }
                });
            }
            if (
                player.getDynamicProperty("questStarted") == true &&
                player.getDynamicProperty("questComplete") != true
            ) {
                const form = new ActionFormData()
                    .title("Quest Journal")
                    .body(
                        "While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " +
                        (item
                            ?.getDynamicProperty("entity")
                            .split(":")
                            .pop()
                            .replace("_", " ")
                            .charAt(0)
                            .toLowerCase() +
                            item
                                ?.getDynamicProperty("entity")
                                .split(":")
                                .pop()
                                .replace("_", " ")
                                .slice(1)) +
                        ". \n\n§7Mobs slain:\n§a" +
                        player.getDynamicProperty("questProgress") +
                        "/20\n\n§7Rewards:§a\n" +
                        item?.getDynamicProperty("loot")
                    )
                    .button("Cancel Quest");
                form.show(player).then((formData) => {
                    //Quest is canceled, journal is removed
                    if (formData.selection == 0) {
                        player.sendMessage("Quest canceled. Removing item from inventory.");
                        player.setDynamicProperty("hasQuest", false);
                        player.setDynamicProperty("questStarted", false);
                        player.setDynamicProperty("questComplete", false);
                        player.setDynamicProperty("questReward", "none");
                        inv.setItem(player.selectedSlotIndex, null);
                    }
                    if (formData.selection != 0) {
                        return;
                    }
                });
            }
        }

        //Using a quest journal after completing the quest grants rewards
        if (
            item?.typeId == "magicraft:quest_journal" &&
            player.getDynamicProperty("questComplete") == true
        ) {
            const form = new ActionFormData()
                .title("Quest Journal")
                .body(
                    "While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " +
                    (item
                        ?.getDynamicProperty("entity")
                        .split(":")
                        .pop()
                        .replace("_", " ")
                        .charAt(0)
                        .toLowerCase() +
                        item
                            ?.getDynamicProperty("entity")
                            .split(":")
                            .pop()
                            .replace("_", " ")
                            .slice(1)) +
                    ". \n\n§7Mobs slain:\n§a" +
                    player.getDynamicProperty("questProgress") +
                    "/20\n\n§7Rewards:§a\n" +
                    item?.getDynamicProperty("loot")
                )
                .button("Collect Rewards");
            form.show(player).then((formData) => {
                if (formData.selection == 0) {
                    player.sendMessage("Quest complete. Removing item from inventory.");
                    player.setDynamicProperty("hasQuest", false);
                    player.setDynamicProperty("questStarted", false);
                    player.setDynamicProperty("questComplete", false);
                    inv.setItem(player.selectedSlotIndex, null);

                    system.run(spawnLoot);
                }
                if (formData.selection != 0) {
                    return;
                }
            });
        }

        //Spawning animal inside of net
        if (
            item?.typeId == "magicraft:animal_trap" &&
            player.isSneaking == true &&
            player.getBlockFromViewDirection({ maxDistance: 6 }) &&
            item?.getDynamicProperty("entity") != undefined
        ) {
            //player.dimension.spawnEntity(item?.getDynamicProperty("entity"), player.getBlockFromViewDirection({ maxDistance: 6 }).block.above(1).location).getComponent("minecraft:health").setCurrentValue(item?.getDynamicProperty("health") + 1)

            if (
                item?.getDynamicProperty("entity") == "minecraft:pig" ||
                item?.getDynamicProperty("entity") == "minecraft:chicken" ||
                item?.getDynamicProperty("entity") == "minecraft:cow" ||
                item?.getDynamicProperty("entity") == "minecraft:sheep"
            ) {
                player.dimension
                    .spawnEntity(
                        item?.getDynamicProperty("entity"),
                        player.getBlockFromViewDirection({ maxDistance: 6 }).block.above(1)
                            .location
                    )
                    .getComponent("minecraft:health")
                    .setCurrentValue(item?.getDynamicProperty("health") + 1);
            }

            item?.setDynamicProperty("entity", undefined);
            item?.setDynamicProperty("health", undefined);

            item?.setLore(["§7No mob trapped!"]);

            inv.setItem(player.selectedSlotIndex, item);
        } else if (
            item?.typeId == "magicraft:animal_trap" &&
            player.isSneaking == true &&
            player.getBlockFromViewDirection({ maxDistance: 6 }) &&
            item?.getDynamicProperty("entity") == undefined
        ) {
            player.sendMessage("No animal inside the net!");
        }
    }
});