import { world } from "@minecraft/server"

export function staves() {
    for (const player of world.getPlayers()) {
        const item = player?.getComponent("equippable").getEquipment("Mainhand")


        if (item?.typeId == "magicraft:staff_healing") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("regeneration", 400, { showParticles: false, amplifier: 0 })
            player.startItemCooldown("magicraft:staves", 800);

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:staff_resistance") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("resistance", 1200, { showParticles: false, amplifier: 0 })
            player.startItemCooldown("magicraft:staves", 1800);

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:staff_nv") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("night_vision", 1200, { showParticles: false, amplifier: 0 })
            player.startItemCooldown("magicraft:staves", 1800);

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:staff_invis") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("invisibility", 1200, { showParticles: false, amplifier: 0 })
            player.startItemCooldown("magicraft:staves", 1800);

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
    }
}

export function attackStaves() {
    for (const player of world.getPlayers()) {
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        if (item?.typeId == "magicraft:staff_fang") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            if (player.isSneaking == true) {
                if (player?.getEntitiesFromViewDirection().length != 0) {
                    const getEntity = player.getEntitiesFromViewDirection().pop().entity

                    //player.runCommand("summon evocation_fang " + getEntity.location.x + " " + getEntity.location.y + " " + getEntity.location.z);
                    getEntity.runCommand("summon evocation_fang ~ ~ ~")
                    getEntity.runCommand("damage @s 5 magic entity " + player.name)

                }
                else if (player?.getEntitiesFromViewDirection().length == 0) {
                    return;
                }
            }
            else {
                player.runCommand("execute at @e[family=monster,r=15,c=2] run summon evocation_fang ~ ~ ~")
                player.runCommand("damage @e[family=monster,r=15,c=2] 5 magic entity " + player.name)
                player.dimension.spawnParticle("magicraft:spell_particle", player.location)

            }

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }


        else if (item?.typeId == "magicraft:staff_thunder") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            if (player.isSneaking == true) {
                if (player?.getEntitiesFromViewDirection().length != 0) {
                    const getEntity = player.getEntitiesFromViewDirection().pop().entity

                    player.dimension.spawnEntity("lightning_bolt", getEntity.location)
                    getEntity.runCommand("damage @s 6 magic entity " + player.name)
                }
                else if (player?.getEntitiesFromViewDirection().length == 0) {
                    return;
                }
            }
            else {
                player.runCommand("execute at @e[family=monster,r=15,c=2] run summon lightning_bolt ~ ~ ~")
                player.runCommand("damage @e[family=monster,r=15,c=2] 6 magic entity " + player.name)
                player.dimension.spawnParticle("magicraft:spell_particle", player.location)
            }

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
    }
}

export function scrolls() {
    for (const player of world.getPlayers()) {
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        if (item?.typeId == "magicraft:scroll_healing") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("instant_health", 1, { showParticles: false, amplifier: 0 })

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:scroll_resistance") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("resistance", 1200, { showParticles: false, amplifier: 0 })

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:scroll_nv") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("night_vision", 1200, { showParticles: false, amplifier: 0 })

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:scroll_fang") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.runCommand("execute at @e[family=monster,r=15,c=1] run summon evocation_fang ~ ~ ~")
            player.runCommand("damage @e[family=monster,r=15,c=1] 5 magic entity " + player.name)

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:scroll_thunder") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.runCommand("execute at @e[family=monster,r=15,c=1] run summon lightning_bolt ~ ~ ~")
            player.runCommand("damage @e[family=monster,r=15,c=1] 6 magic entity " + player.name)

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.typeId == "magicraft:scroll_invis") {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            player.addEffect("invisibility", 200, { showParticles: false, amplifier: 0 })

            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
    }
}