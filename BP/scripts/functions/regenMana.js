export function regenMana() {
    system.runInterval(() => {
        for (const player of world.getPlayers().fill(Player, 0, world.getPlayers().pop())) {
            let Mana = player.getDynamicProperty("mana")
            const mana = "|".repeat(Mana)
            const whitespace = "|".repeat((30 - Mana))

            if (player.getEntitiesFromViewDirection({ maxDistance: 7 }).length == 0) {
                if (player.level < 5) {
                    if (system.currentTick % 200 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")
                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 5 && player.level < 10) {
                    if (system.currentTick % 160 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 10 && player.level < 15) {
                    if (system.currentTick % 140 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 15 && player.level < 20) {
                    if (system.currentTick % 120 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 20 && player.level < 25) {
                    if (system.currentTick % 100 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 25 && player.level < 35) {
                    if (system.currentTick % 80 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
                else if (player.level >= 35) {
                    if (system.currentTick % 40 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                        player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")

                    }
                    else {
                        return
                    }
                }
            }
            else if (player.getEntitiesFromViewDirection({ maxDistance: 7 }).length != 0) {
                if (player.level < 5) {
                    if (system.currentTick % 200 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 5 && player.level < 10) {
                    if (system.currentTick % 160 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 10 && player.level < 15) {
                    if (system.currentTick % 140 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 15 && player.level < 20) {
                    if (system.currentTick % 120 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 20 && player.level < 25) {
                    if (system.currentTick % 100 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 25 && player.level < 35) {
                    if (system.currentTick % 80 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);
                    }

                }
                else if (player.level >= 35) {
                    if (system.currentTick % 40 === 0 && Mana < 30) {
                        player.setDynamicProperty("mana", Mana += 1);

                    }

                }
            }
        }
    }, 1)
}