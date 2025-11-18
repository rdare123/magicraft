export function amulets() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            const item = player?.getComponent("equippable").getEquipment("Offhand")

            if (item?.hasTag("magicraft:is_amulet")) { //Check if the player has an amulet in their offhand
                const damage = item?.getComponent("durability").damage;
                const durability = item?.getComponent("durability").maxDurability;

                if (item?.typeId == "magicraft:amulet_haste") {
                    player.addEffect("haste", 10, { showParticles: false, amplifier: 0 })

                    if (system.currentTick % 200 == 0) {
                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        }
                        else {
                            item.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(item)
                        }
                    }
                }
                else if (item?.typeId == "magicraft:amulet_speed") {
                    player.addEffect("speed", 10, { showParticles: false, amplifier: 0 })

                    if (system.currentTick % 200 == 0) {
                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        }
                        else {
                            item.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(item)
                        }
                    }
                }
                else if (item?.typeId == "magicraft:amulet_slowfall") {
                    player.addEffect("slow_falling", 10, { showParticles: false, amplifier: 0 })

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        }
                        else {
                            item.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(item)
                        }
                    }
                }
                else if (item?.typeId == "magicraft:amulet_strength") {
                    player.addEffect("strength", 10, { showParticles: false, amplifier: 0 })

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        }
                        else {
                            item.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(item)
                        }
                    }
                }
                else if (item?.typeId == "magicraft:darkbloom_concealer" && player?.isSneaking == true && player?.isOnGround == true) {
                    player.addEffect("invisibility", 10, { showParticles: false, amplifier: 0 })

                    if (system.currentTick % 200 == 0) {
                        if (damage >= durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        }
                        else {
                            item.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(item)
                        }
                    }
                }
            }
        }
    }, 1)
}
