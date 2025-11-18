import { world, Player, system } from "@minecraft/server"

export function regenMana() {
    system.runInterval(() => {
        for (const player of world
            .getPlayers()
            .fill(Player, 0, world.getPlayers().pop())) {
            let Mana = player.getDynamicProperty("mana");
            const mana = "|".repeat(Mana);
            const whitespace = "|".repeat(30 - Mana);

            if (player.getEntitiesFromViewDirection({ maxDistance: 7 }).length == 0) {
                if (player.level < 5) {
                    if (system.currentTick % 200 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 5 && player.level < 10) {
                    if (system.currentTick % 160 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 10 && player.level < 15) {
                    if (system.currentTick % 140 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 15 && player.level < 20) {
                    if (system.currentTick % 120 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 20 && player.level < 25) {
                    if (system.currentTick % 100 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 25 && player.level < 35) {
                    if (system.currentTick % 80 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                } else if (player.level >= 35) {
                    if (system.currentTick % 40 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                        player.onScreenDisplay.setActionBar(
                            "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                        );
                    } else {
                        return;
                    }
                }
            } else if (
                player.getEntitiesFromViewDirection({ maxDistance: 7 }).length != 0
            ) {
                if (player.level < 5) {
                    if (system.currentTick % 200 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 5 && player.level < 10) {
                    if (system.currentTick % 160 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 10 && player.level < 15) {
                    if (system.currentTick % 140 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 15 && player.level < 20) {
                    if (system.currentTick % 120 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 20 && player.level < 25) {
                    if (system.currentTick % 100 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 25 && player.level < 35) {
                    if (system.currentTick % 80 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                } else if (player.level >= 35) {
                    if (system.currentTick % 40 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", (Mana += 1));
                    }
                }
            }
        }
    }, 1);
}

export function showMana() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            let Mana = player.getDynamicProperty("mana");
            const item = player?.getComponent("equippable").getEquipment("Mainhand");
            const mana = "|".repeat(Mana);
            const whitespace = "|".repeat(30 - Mana);

            if (
                item?.hasTag("magicraft:is_spell") ||
                item?.hasTag("magicraft:is_staff") ||
                item?.hasTag("magicraft:is_attack_staff") ||
                item?.typeId == "magicraft:moonlight_sword"
            ) {
                player.onScreenDisplay.setActionBar(
                    "Available mana:\n[§9" + mana + "§r" + whitespace + "]"
                );
            }
        }
    }, 1);
}

export function amulets() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            const item = player?.getComponent("equippable").getEquipment("Offhand");

            if (item?.hasTag("magicraft:is_amulet")) {
                //Check if the player has an amulet in their offhand
                const damage = item?.getComponent("durability").damage;
                const durability = item?.getComponent("durability").maxDurability;

                if (item?.typeId == "magicraft:amulet_haste") {
                    player.addEffect("haste", 10, { showParticles: false, amplifier: 0 });

                    if (system.currentTick % 200 == 0) {
                        if (damage == durability) {
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(null);
                        } else {
                            item.getComponent("durability").damage += 1;
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(item);
                        }
                    }
                } else if (item?.typeId == "magicraft:amulet_speed") {
                    player.addEffect("speed", 10, { showParticles: false, amplifier: 0 });

                    if (system.currentTick % 200 == 0) {
                        if (damage == durability) {
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(null);
                        } else {
                            item.getComponent("durability").damage += 1;
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(item);
                        }
                    }
                } else if (item?.typeId == "magicraft:amulet_slowfall") {
                    player.addEffect("slow_falling", 10, {
                        showParticles: false,
                        amplifier: 0,
                    });

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(null);
                        } else {
                            item.getComponent("durability").damage += 1;
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(item);
                        }
                    }
                } else if (item?.typeId == "magicraft:amulet_strength") {
                    player.addEffect("strength", 10, {
                        showParticles: false,
                        amplifier: 0,
                    });

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(null);
                        } else {
                            item.getComponent("durability").damage += 1;
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(item);
                        }
                    }
                } else if (
                    item?.typeId == "magicraft:darkbloom_concealer" &&
                    player?.isSneaking == true &&
                    player?.isOnGround == true
                ) {
                    player.addEffect("invisibility", 10, {
                        showParticles: false,
                        amplifier: 0,
                    });

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(null);
                        } else {
                            item.getComponent("durability").damage += 1;
                            player
                                .getComponent("equippable")
                                .getEquipmentSlot("Offhand")
                                .setItem(item);
                        }
                    }
                }
            }
        }
    }, 1);
}

export function starFragment() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            const item = player.getComponent("equippable").getEquipment("Mainhand");
            const offhand = player.getComponent("equippable").getEquipment("Offhand");

            if (
                item?.typeId == "magicraft:star_fragment" ||
                offhand?.typeId == "magicraft:star_fragment"
            ) {
                player.addEffect("darkness", 100, {
                    showParticles: false,
                    amplifier: 0,
                });
            } else if (item?.typeId != "magicraft:star_fragment") {
                return;
            }
        }
    }, 1);
}