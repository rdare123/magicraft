import {
    world,
    system,
    ItemStack,
    Player,
    Entity
} from "@minecraft/server"
import {
    ModalFormData,
    ActionFormData,
    MessageFormData
} from "@minecraft/server-ui"

export let Mana
const Version = "1.6.0" //Current MagiCraft version. Decides if a changelog will spawn for the player.

console.warn("Succesfully Loaded Script");

world.afterEvents.entityHurt.subscribe((event) => {
    const source = event.damageSource;
    const target = event.hurtEntity;
    const damage = event.damage / 5;

    if (source.damagingEntity instanceof Player) {
        const player = source.damagingEntity
        const item = player?.getComponent("equippable").getEquipment("Mainhand")
        const head = player?.getComponent("equippable").getEquipment("Head")
        const chest = player?.getComponent("equippable").getEquipment("Chest")
        const legs = player?.getComponent("equippable").getEquipment("Legs")
        const feet = player?.getComponent("equippable").getEquipment("Feet")
        const inv = player?.getComponent("inventory").container
        let Mana = player.getDynamicProperty("mana")

        //Display health of entities if under 50 total health
        if (target?.hasComponent("health")) {
            if (target.getComponent("minecraft:health").effectiveMax <= 50 && source.damagingEntity == player && !(item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff") || item?.typeId == "magicraft:moonlight_sword")) {
                const health = "|".repeat(target.getComponent("minecraft:health").currentValue.toFixed(0))
                const whitespace = "|".repeat(target.getComponent("minecraft:health").effectiveMax.toFixed(0) - target.getComponent("minecraft:health").currentValue.toFixed(0))
                const mana = "|".repeat(Mana)
                const whitespace2 = "|".repeat((30 - Mana))
                const entityName = target.typeId.split(":").pop().replace("_", " ").charAt(0).toUpperCase() + target.typeId.split(":").pop().replace("_", " ").slice(1)

                player.onScreenDisplay.setActionBar(entityName + ":\n[§c" + health + "§r" + whitespace + "]")
            }
        }

        //Restore mana when using mythril
        if (item?.getComponent("enchantable")) {
            if (item?.getComponent("enchantable").getEnchantment("mending") && item?.hasTag("magicraft:is_mythril") && (source.cause == "entityAttack" || source.cause == "contact") && source.damagingEntity == player) {
                player.setDynamicProperty("mana", Mana += 1);
                if (Mana > 30) {
                    Mana = 30;
                }
            }
        }

        //Weapon cooldown & sweeping attacks
        if (item?.hasTag("magicraft:is_saber") === true && source.cause === "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 12, { showParticles: false, amplifier: 2 })
            if (target.location.y <= player.location.y + 2 && player.isOnGround == true && player.isSprinting == false) {
                target.addTag("target")
                target.runCommand("damage @e[tag=!target,name=!" + player.name + ",r=1.75] " + damage.toFixed(0) + " contact entity @p")
                target.runCommand("particle magicraft:sweep_1 ~ ~ ~")
                target.removeTag("target")
            }
        }
        if (item?.hasTag("magicraft:is_scythe") === true && source.cause === "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 15, { showParticles: false, amplifier: 2 })

            //Pulling enemies closer to the player with a scythe
            target.applyKnockback(-(player.getViewDirection().x), -(player.getViewDirection().z), ((player.location.x + player.location.y) / (target.location.x + target.location.y)) / 2, 0.25)
            target.addEffect("slowness", 20, { showParticles: false, amplifier: 200 })

            if (target.location.y <= player.location.y + 2 && player.isOnGround == true && player.isSprinting == false) {
                target.addTag("target")
                target.runCommand("damage @e[tag=!target,name=!" + player.name + ",r=1.95] " + damage.toFixed(0) * 2 + " contact entity @p")
                target.runCommand("particle magicraft:sweep_1 ~ ~ ~")
                target.dimension.getEntities({ excludeTags: ["target"], maxDistance: 1.95, location: target.location, families: ["mob"] }).forEach((entity) => {
                    entity.applyKnockback(-(player.getViewDirection().x), -(player.getViewDirection().z), ((player.location.x + player.location.y) / (target.location.x + target.location.y)) / 2, 0.25)
                    target.addEffect("slowness", 20, { showParticles: false, amplifier: 200 })
                })
                target.removeTag("target")
            }
        }
        else if ((item?.hasTag("minecraft:is_sword") == true || item?.hasTag("magicraft:is_runeblade") == true) && source.cause == "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 15, { showParticles: false, amplifier: 2 })
        }
        else if (item?.hasTag("minecraft:is_axe") == true && source.cause == "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 24, { showParticles: false, amplifier: 2 })
        }
        else if (item?.hasTag("magicraft:is_battleaxe") == true && source.cause == "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 29, { showParticles: false, amplifier: 4 })
            player.addEffect("slowness", 29, { showParticles: false, amplifier: 0 })
        }
        else if (item?.hasTag("magicraft:is_greatsword") == true && source.cause == "entityAttack" && source.damagingEntity == player) {
            player.addEffect("weakness", 24, { showParticles: false, amplifier: 3 })
            player.addEffect("slowness", 24, { showParticles: false, amplifier: 0 })
        }

        //Tools with "Sharpened" property deal one extra damage
        if (source.cause == "entityAttack" && item?.getDynamicProperty("sharpened") == true && target.hasComponent("minecraft:health")) {
            //target?.applyDamage(event.damage + 1)

            if (target.getComponent("minecraft:health").currentValue > 0) {
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                        }
                    }
                }, 30)
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                        }
                    }
                }, 60)
            }
            else {
                return;
            }

        }

        //Tools with "Vampiric" property heal the player
        if ((source.cause == "entityAttack" || source.cause == "contact") && item?.getDynamicProperty("vampiric") == true && target.hasComponent("minecraft:health")) {
            player?.getComponent("minecraft:health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + damage)));
        }

        //Tools with "Weighted" property slow down the hit mob
        if ((source.cause == "entityAttack" || source.cause == "contact") && item?.getDynamicProperty("weighted") == true && target.hasComponent("minecraft:health")) {
            target.addEffect("slowness", 40, { showParticles: false, amplifier: 2 })
        }

        //Tools with "Inflicted" property poison the hit mob
        if ((source.cause == "entityAttack" || source.cause == "contact") && item?.getDynamicProperty("inflicted") == true && target.hasComponent("minecraft:health")) {

            const chance = Math.random()

            if (chance > 0.85) {
                target.addEffect("poison", 40, { showParticles: true, amplifier: 1 })
            }
            else {
                return;
            }
        }

        //Soulbound scythes drain life
        if ((source.cause == "entityAttack" || source.cause == "contact") && item?.getDynamicProperty("soulbound") == true && target.hasComponent("minecraft:health")) {
            //player?.addEffect("regeneration", 100, { showParticles: false, amplifier: 0 })
            //target?.addEffect("wither", 200, { showParticles: false, amplifier: 0 })
            player.playSound("block.end_portal_frame.fill", { pitch: 0.2 })

            if (target.getComponent("minecraft:health").currentValue > 0) {
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                            player?.getComponent("minecraft:health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + 1)));
                        }
                    }
                }, 40)
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                            player?.getComponent("minecraft:health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + 1)));
                        }
                    }
                }, 60)
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                            player?.getComponent("minecraft:health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + 1)));
                        }
                    }
                }, 80)
                system.runTimeout(() => {
                    if (target.hasComponent("minecraft:health")) {
                        if (target.getComponent("minecraft:health").currentValue > 0) {
                            target.applyDamage(1)
                            player?.getComponent("minecraft:health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + 1)));
                        }
                    }
                }, 100)
            }
            else {
                return;
            }
        }

        //Moonlight Greatsword damage
        if (item?.typeId == "magicraft:moonlight_sword" && source.cause === "entityAttack") {
            player.addEffect("weakness", 18, { showParticles: false, amplifier: 2 })
            target.dimension.spawnParticle("magicraft:moonlight_particle", target.location)
            if (player.isSprinting == false) {
                player.playSound("item.trident.return", { pitch: 0.2 })
                target.addTag("target")
                target.runCommand("damage @e[r=3,type=!player] 5 magic")
                target.removeTag("target")
            }
        }

        //Runeblade with "Insight" rune gains XP
        if (item?.typeId == "magicraft:runeblade" && source.cause == "entityAttack" && item?.getDynamicProperty("rune") == "insight") {
            player?.addExperience(Math.floor(1, player.totalXpNeededForNextLevel * 0.01))
            player.playSound("random.levelup", { volume: 0.25 })
        }

        //Runeblade with "Rift" teleports closer to mobs
        if (item?.typeId == "magicraft:runeblade" && source.cause == "entityAttack" && item?.getDynamicProperty("rune") == "rift") {
            const chance = Math.random()

            if (chance <= 0.25) {
                player.teleport(target.location)
                player.playSound("mob.endermen.portal")
                player.addEffect("resistance", 15, { showParticles: false, amplifier: 255 })
                target.applyKnockback(player.getViewDirection().x, player.getViewDirection().z, 0.5, 0.25)
            }
        }

        //Runeblade with "Warding" gives absorption for 5 seconds
        if (item?.typeId == "magicraft:runeblade" && source.cause == "entityAttack" && item?.getDynamicProperty("rune") == "ward") {
            const chance = Math.random()

            if (chance <= 0.5) {
                player.addEffect("absorption", 100, { showParticles: false, amplifier: 1 })
                player.playSound("block.end_portal_frame.fill", { pitch: 1.7 })
            }
        }

        //Hitting a mob using the animal net "traps" them
        if (item?.typeId == "magicraft:animal_trap") {
            if (target.typeId == "minecraft:cow" || target.typeId == "minecraft:chicken" || target.typeId == "minecraft:pig" || target.typeId == "minecraft:sheep") {
                if (item?.typeId == "magicraft:animal_trap" && (item?.getDynamicProperty("entity") == undefined) && target.getComponent("minecraft:health").currentValue > 1 && target.hasComponent("minecraft:is_baby") != false) {
                    item?.setDynamicProperty("entity", target.typeId)
                    item?.setDynamicProperty("health", target.getComponent("minecraft:health").currentValue)
                    item?.setDynamicProperty("baby", true)

                    item?.setLore(["§7" + item?.getDynamicProperty("entity"), "§7" + (item?.getDynamicProperty("health") + 1) + " health"])

                    target.remove()
                    inv.setItem(player.selectedSlotIndex, item)
                }
                else if (item?.typeId == "magicraft:animal_trap" && (item?.getDynamicProperty("entity") == undefined) && target.getComponent("minecraft:health").currentValue > 1 && target.hasComponent("minecraft:is_baby") == false) {
                    item?.setDynamicProperty("entity", target.typeId)
                    item?.setDynamicProperty("health", target.getComponent("minecraft:health").currentValue)
                    item?.setDynamicProperty("baby", false)

                    item?.setLore(["§7" + item?.getDynamicProperty("entity"), "§7" + (item?.getDynamicProperty("health") + 1) + " health"])

                    target.remove()
                    inv.setItem(player.selectedSlotIndex, item)
                }
            }
            else if (!(target.typeId == "minecraft:cow" || target.typeId == "minecraft:chicken" || target.typeId == "minecraft:pig" || target.typeId == "minecraft:sheep")) {
                player.sendMessage("You can only trap cows, chickens, pigs, and sheep!")
            }
        }
    }

    if (target instanceof Player) {
        const player = event.hurtEntity;
        const item = player?.getComponent("equippable").getEquipment("Mainhand")
        const offhand = player?.getComponent("equippable").getEquipment("Offhand")
        const chance = Math.random();

        if (source.cause == "magic" && (offhand?.typeId == "magicraft:totem_counterspell" || item?.typeId == "magicraft:totem_counterspell") && chance > 0.5 && event.damage > 0) {
            player.getComponent("health").setCurrentValue(Math.max(1, (player?.getComponent("minecraft:health").currentValue + (event.damage / 2))))
            player?.sendMessage("You've reduced the damage dealt by your opponent's magic attack!")
        }


        if (source.damagingEntity instanceof Entity) {
            const entity = source.damagingEntity

            if (entity.hasComponent("minecraft:health") && (entity.getComponent("minecraft:type_family").hasTypeFamily("monster") == false && entity.typeId != "minecraft:player")) {
                entity.addTag("hostile")
            }

            if ((entity.typeId == "minecraft:zombie" || entity.typeId == "minecraft:husk" || entity.typeId == "minecraft:drowned")) {
                const chance = Math.random()

                if (chance > 0.85 && source.cause == "entityAttack") {
                    player.addEffect("poison", 60, { showParticles: false, amplifier: 1 })
                }

            }
        }
    }

    //Fall damage causes slowness
    if (source.cause == "fall" && event.damage >= 5 && event.damage < 10 && target.hasComponent("health")) {
        target.addEffect("slowness", 100, { showParticles: false, amplifier: 1 })
    }
    else if (source.cause == "fall" && event.damage >= 10 && target.hasComponent("health")) {
        target.addEffect("slowness", 100, { showParticles: false, amplifier: 1 })
        target.addEffect("mining_fatigue", 100, { showParticles: false, amplifier: 1 })
    }
})

world.afterEvents.projectileHitEntity.subscribe((event) => {
    const source = event.source
    const target = event.getEntityHit().entity
    const location = event.location.y

    if (target instanceof Player) {
        const player = event.getEntityHit().entity
        const targethit = target.getHeadLocation().y
        const helmet = player?.getComponent("equippable").getEquipment("Head")
        const offhand = player?.getComponent("equippable").getEquipment("Offhand")
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        //Give blindness to player if struck in the head and they're not wearing a helmet or blocking with a shield
        if (helmet?.typeId == null) {
            if (location >= targethit && (player.isSneaking == true && (offhand?.typeId == "minecraft:shield" || item?.typeId == "minecraft:shield"))) {
                return;
            }
            else if (location >= targethit) {
                player.addEffect("blindness", 100, { showParticles: false, amplifier: 0 })
            }
        }
        else if (helmet?.typeId != null) {
            return;
        }
    }
})

world.afterEvents.itemStopUse.subscribe((event) => {
    const chargeTime = event.useDuration;

    //for (const player of world.getPlayers()) {
    if (event.source instanceof Player) {
        const player = event.source;
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        //Cancel casting of spells if not charged enough
        if ((item?.hasTag("magicraft:is_spellbook") || item?.hasTag("magicraft:is_scroll")) && chargeTime > 19960) {
            player.playSound("item.book.put")
        }
        if ((item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff")) && chargeTime > 19960) {
            player.playSound("beacon.deactivate")
            player.setDynamicProperty("casting", false)
        }
        if (item?.hasTag("magicraft:is_attack_staff") && chargeTime > 19980) {
            player.playSound("beacon.deactivate")
            player.setDynamicProperty("casting", false)
        }
    }
    //}
})

world.afterEvents.itemReleaseUse.subscribe((event) => {
    const chargeTime = event.useDuration;

    //for (const player of world.getPlayers()) {
    if (event.source instanceof Player) {
        const player = event.source;
        let Mana = player.getDynamicProperty("mana")

        //Set minimum xp given to 1
        const spellXp = Math.max(1, (player.totalXpNeededForNextLevel * 0.0588));

        //Get mainhand item
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        //Get offhand item
        const offhand = player?.getComponent("equippable").getEquipment("Offhand")

        //Spell casting sounds
        if ((item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff")) && chargeTime <= 19960) {
            player.playSound("mob.evocation_illager.cast_spell")
        }
        if (item?.hasTag("magicraft:is_attack_staff") && chargeTime <= 19980) {
            player.playSound("mob.evocation_illager.cast_spell")
        }

        //Spellbook sounds
        if ((item?.hasTag("magicraft:is_spellbook") || item?.hasTag("magicraft:is_scroll")) && chargeTime <= 19960) {
            player.playSound("block.enchanting_table.use")
        }

        //Reduce Catalyst durability if spell is cast
        if ((item?.hasTag("magicraft:is_spell") && offhand?.typeId == "magicraft:darkbloom_catalyst") && chargeTime <= 19960) {
            const damage = offhand.getComponent("durability").damage;
            const durability = offhand.getComponent("durability").maxDurability;
            if (damage == durability) {
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                player.playSound("random.break")
            }
            else {
                offhand.getComponent("durability").damage += 1;
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
            }
        }


        //Use totem to return home
        if (item?.typeId == "magicraft:totem_home" && chargeTime <= 19960) {
            if (item?.getDynamicProperty("home") != null) {
                if (player.dimension.id == item?.getDynamicProperty("dimension")) {
                    const entities = player.dimension.getEntities()

                    /*entities.forEach((pet) => {
                        if (pet.hasComponent("is_tamed") == true && (pet.typeId == "minecraft:wolf" || pet.typeId == "minecraft:cat")) {
                            pet.teleport(item?.getDynamicProperty("home"))
                        }
                        else {
                            return;
                        }
                    })*/

                    system.runTimeout(() => {

                        player.teleport(item?.getDynamicProperty("home"))
                        player.playSound("mob.endermen.portal")

                    }, 1)
                    system.runTimeout(() => {

                        player.playSound("mob.endermen.portal")
                        player.runCommand("tickingarea remove travelpoint")
                        player.runCommand("tickingarea remove destination")

                    }, 2)
                }
                else {
                    player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 80 })
                    player.onScreenDisplay.updateSubtitle("§9Waypoints are not inter-dimensional!")
                }
            }
            else {
                //world.sendMessage("No waypoint found. Set a waypoint by crouching and using this Waypoint Totem!")
                player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 80 })
                player.onScreenDisplay.updateSubtitle("§9No waypoint found. \n §9Set a waypoint by crouching \n §9and using this Waypoint Totem!")
            }
        }

        //Use moonlight prism to transform a Charged Soul Stone into a Lunar Stone
        if (item?.typeId == "magicraft:moonlight_prism" && offhand?.typeId == "magicraft:soul_stone_charged" && chargeTime <= 19980) {
            if (world.getMoonPhase() == 0 && world.getTimeOfDay() > 12610) {
                const stone = new ItemStack("magicraft:lunar_stone", 1)

                stone.setLore(["§bImbued with moonlight.", "", "§7Used to craft a Holy Moonlight Sword."])
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(stone)
            }
            else if (world.getMoonPhase() != 0) {
                player.sendMessage("Now is not the time for that...")
            }
        }

        //Use spells
        //With darkbloom catalyst
        if (offhand?.typeId == "magicraft:darkbloom_catalyst" && Mana >= 2) {
            if (item?.hasTag("magicraft:is_spell") == true && chargeTime <= 19960) {
                system.run(spells)
                player.setDynamicProperty("mana", Mana -= 2);
                player.addExperience(spellXp)
                if (Mana < 0) {
                    player.setDynamicProperty("mana", Mana = 0);
                }
            }
        }

        //Without darkbloom catalyst
        else if (offhand?.typeId != "magicraft:darkbloom_catalyst" && Mana >= 5) {
            if (item?.hasTag("magicraft:is_spell") == true && chargeTime <= 19960) {
                system.run(spells)
                player.setDynamicProperty("mana", Mana -= 5);
                player.addExperience(spellXp)
                if (Mana < 0) {
                    player.setDynamicProperty("mana", Mana = 0);
                }
            }
        }

        //NOE notifications
        else if (offhand?.typeId == "magicraft:darkbloom_catalyst" && item?.hasTag("magicraft:is_spell") && Mana < 2) {
            player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 60 })
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!")
        }
        else if (offhand?.typeId != "magicraft:darkbloom_catalyst" && item?.hasTag("magicraft:is_spell") && Mana < 5) {
            player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 60 })
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!")
        }


        //Use Spellbooks
        {
            const inv = player.getComponent("inventory").container
            const lore = item?.getLore();
            const radial = ["§e§oRadial Spell:", "§r§9+15 Block Radius"]
            const personal = ["§e§oPersonal Spell:", "§r§9This spell only affects you."]
            const attack = ["§e§oAttack Spell:", "§r§9This spell harms mobs affected by it."];
            const manual = ["§e§oManual Mode:", "§r§9This spell offers a manual mode.", "§r§9Sneak to Activate."];
            const summon = ["§e§oSummoning Spell:", "§r§9This spell summons one or more mobs."]


            if (item?.typeId == "magicraft:tome_healing" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:heal_spell", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Regeneration to the caster.", "§r§9+10 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_resistance" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:resistance_spell", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Resistance to the caster.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_fireprot" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:fire_protection", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Fire Resistance to the caster.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_fang" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:fang_summoning", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Summons a fang under monsters within range.", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_familiar" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:summon_familiar", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Summons a familiar to assist you in combat.", "§r§9+120 Seconds", "", summon, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_nv" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:night_vision_spell", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Night Vision to the caster.", "§7Dispels blindness.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_reanimate" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:reanimation_spell", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Summons reanimations to assist you in combat.", "§r§9+30 Seconds", "", summon, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_wither" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:induce_wither", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Wither to affected mobs.", "§r§9+10 Seconds", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_thunder" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:thunder_spell", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Strikes affected mobs with a bolt of lightning.", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_jump" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_jump", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Jump Boost to the caster.", "§r§9+20 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_weakness" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:induce_weakness", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Weakness to affected mobs.", "§r§9+10 Seconds", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_waffinity" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_waffinity", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Water Breathing to the caster.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_clairvoyance" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_clairvoyance", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Conduit Power to the caster.", "§7Dispels blindness.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_protection" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_protection", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Resistance to the caster.", "§7Applies Fire Resistance to the caster.", "§r§9+60 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_absorption" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_absorption", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Absorption to the caster.", "§r§9+20 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_wmending" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_wmending", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Absorption to the caster.", "§7Applies Regeneration to the caster.", "§r§9+20 Seconds", "", personal, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_decay" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_decay", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Weakness to the affected mobs.", "§7Applies Wither to affected mobs.", "§r§9+10 Seconds", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_explosion" && chargeTime <= 19960) {
                const spell = new ItemStack("magicraft:spell_explosion", 1)
                spell.keepOnDeath = true;
                spell.setLore([lore, "§7Applies Levitation to the affected mobs.", "§7Causes an explosion at the mobs' location.", "§r§9+5 Seconds", "", radial, attack, manual, ""].flat())
                inv.setItem(player.selectedSlotIndex, spell)
            }

            if (item?.typeId == "magicraft:tome_custom" && chargeTime <= 19960) {
                const form = new MessageFormData()
                    .title("Custom Spell Creator")
                    .body("Do you want this spell to be radial or personal?")
                    .button1("Radial")
                    .button2("Personal");
                form.show(player).then(formData => {
                    const value = formData.selection
                    const spell = new ItemStack("magicraft:spell_custom", 1)

                    if (value == 0) {
                        spell?.setDynamicProperty("type", "radial")
                        spell.setLore(["§7Custom spell: Effects vary.", "", radial].flat())
                        const form = new MessageFormData()
                            .title("Custom Spell Creator")
                            .body("Do you want this spell to have a manual mode? This allows you to sneak + aim to target specific mobs.")
                            .button1("Yes")
                            .button2("No");
                        form.show(player).then(formData => {
                            if (formData.selection == 0) {
                                spell?.setDynamicProperty("manual", true)
                                spell?.setLore([spell.getLore(), manual].flat())
                                let effect = ["Strength", "Weakness", "Speed", "Slowness", "Poison", "Wither", "Regeneration", "Absorption", "Infested", "Oozing", "Weaving", "Resistance", "Fire Protection", "Night Vision", "Blindess", "Darkness", "Conduit Power", "Levitation", "Slow Falling", "Water Breathing"]
                                const form = new ModalFormData()
                                    .title("Custom Spell Creator")
                                    .dropdown("Spell Effect", effect, 0);
                                form.show(player).then(({ formValues: [effectChoice] }) => {
                                    if (formData.formValues == undefined) {
                                        player.sendMessage("Spell creation canceled.")
                                    }
                                    let chosenEffect = effect[effectChoice]
                                    spell.setDynamicProperty("effect", chosenEffect)
                                    spell.setLore([spell.getLore(), "", "§7Applies " + spell.getDynamicProperty("effect") + " to nearby mobs.", "§7Duration varies based on effect."].flat())
                                    const form = new ModalFormData()
                                        .title("Custom Spell Creator")
                                        .textField("Spell Name", "Spell of...", "Spell of...");
                                    form.show(player).then(formData => {
                                        if (formData.formValues == undefined) {
                                            player.sendMessage("Spell creation canceled.")
                                            spell.clearDynamicProperties
                                        }
                                        else {
                                            spell.nameTag = formData.formValues.toString()
                                            inv.setItem(player.selectedSlotIndex, spell)
                                        }
                                    })
                                })
                            }
                            else if (formData.selection == 1) {
                                spell?.setDynamicProperty("manual", false)
                                let effect = ["Strength", "Weakness", "Speed", "Slowness", "Poison", "Wither", "Regeneration", "Absorption", "Infested", "Oozing", "Weaving", "Resistance", "Fire Protection", "Night Vision", "Blindess", "Darkness", "Conduit Power", "Levitation", "Slow Falling", "Water Breathing"]
                                const form = new ModalFormData()
                                    .title("Custom Spell Creator")
                                    .dropdown("Spell Effect", effect, 0);
                                form.show(player).then(({ formValues: [effectChoice] }) => {
                                    if (formData.formValues == undefined) {
                                        player.sendMessage("Spell creation canceled.")
                                    }
                                    else {
                                        let chosenEffect = effect[effectChoice]
                                        spell.setDynamicProperty("effect", chosenEffect)
                                        spell.setLore([spell.getLore(), "§7Applies " + spell.getDynamicProperty("effect") + " to nearby mobs.", "§7Duration varies based on effect."].flat())
                                    }
                                    const form = new ModalFormData()
                                        .title("Custom Spell Creator")
                                        .textField("Spell Name", "Spell of...", "Spell of...");
                                    form.show(player).then(formData => {
                                        if (formData.formValues == undefined) {
                                            player.sendMessage("Spell creation canceled.")
                                            spell.clearDynamicProperties
                                        }
                                        else {
                                            spell.nameTag = formData.formValues.toString()
                                            inv.setItem(player.selectedSlotIndex, spell)
                                        }
                                    })
                                })
                            }
                            else {
                                player.sendMessage("Spell creation canceled.")
                                spell.clearDynamicProperties

                            }
                        })
                    }
                    else if (value == 1) {
                        spell?.setDynamicProperty("type", "personal")
                        spell?.setLore(["§7Custom spell: Effects vary.", "", personal].flat())
                        let effect = ["Strength", "Weakness", "Speed", "Slowness", "Poison", "Wither", "Regeneration", "Absorption", "Infested", "Oozing", "Weaving", "Resistance", "Fire Protection", "Night Vision", "Blindess", "Darkness", "Conduit Power", "Levitation", "Slow Falling", "Water Breathing"]
                        const form = new ModalFormData()
                            .title("Custom Spell Creator")
                            .dropdown("Spell Effect", effect, 0);
                        form.show(player).then(async ({ canceled, formValues: [effectChoice] }) => {
                            if (formData.formValues == undefined) {
                                player.sendMessage("Spell creation canceled.")
                                spell.clearDynamicProperties
                            }
                            let chosenEffect = effect[effectChoice]
                            spell.setDynamicProperty("effect", chosenEffect)
                            spell.setLore([spell.getLore(), "§7Applies " + spell.getDynamicProperty("effect") + " to the caster.", "§7Duration varies based on effect."].flat())
                            const form = new ModalFormData()
                                .title("Custom Spell Creator")
                                .textField("Spell Name", "Spell of...", "Spell of...");
                            form.show(player).then(formData => {
                                if (formData.formValues == undefined) {
                                    player.sendMessage("Spell creation canceled.")
                                    spell.clearDynamicProperties
                                }
                                else {
                                    spell.nameTag = formData.formValues.toString()
                                    inv.setItem(player.selectedSlotIndex, spell)
                                }
                            })
                        })
                    }
                    else {
                        player.sendMessage("Spell creation canceled.")
                        spell.clearDynamicProperties

                    }
                })
            }
        }


        //Use scrolls
        if (item?.hasTag("magicraft:is_scroll") && chargeTime <= 19960) {

            system.run(scrolls)

        }

        //Use staves
        if ((item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff")) && Mana >= 2) {
            if (chargeTime <= 19980 && item?.hasTag("magicraft:is_attack_staff")) {
                system.run(attackStaves)
                player.setDynamicProperty("mana", Mana -= 2)
                if (Mana < 0) {
                    player.setDynamicProperty("mana", 0)
                }
            }
            else if (chargeTime <= 19960 && item?.hasTag("magicraft:is_staff")) {
                system.run(staves)
                player.setDynamicProperty("mana", Mana -= 2)
                if (Mana < 0) {
                    player.setDynamicProperty("mana", 0)
                }
            }
        }

        //Not enough energy notification for staves
        else if ((item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff")) && Mana < 2) {
            player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 30 })
            player.onScreenDisplay.updateSubtitle("You don't have enough energy!")
        }
    }
    //}
})

world.afterEvents.itemStartUse.subscribe((event) => {
    //for (const player of world.getPlayers()) {
    if (event.source instanceof Player) {
        const player = event.source;
        let Mana = player.getDynamicProperty("mana")
        const item = player?.getComponent("equippable").getEquipment("Mainhand")
        const mana = "|".repeat(Mana)
        const whitespace = "|".repeat((30 - Mana))

        //Start casting spell
        if (item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff") || item?.hasTag("magicraft:is_totem")) {
            player.playSound("mob.evocation_illager.prepare_summon")
            player.setDynamicProperty("casting", true)
            system.runTimeout(() => {
                if (player.getDynamicProperty("casting") == true && (item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_spell"))) {
                    player.playSound("block.end_portal_frame.fill", { pitch: 3 })
                }
            }, 40)
            system.runTimeout(() => {
                if (player.getDynamicProperty("casting") == true && item?.hasTag("magicraft:is_attack_staff")) {
                    player.playSound("block.end_portal_frame.fill", { pitch: 3 })
                }
            }, 20)
        }

        //Spellbook start sound
        if (item?.hasTag("magicraft:is_spellbook") || item?.hasTag("magicraft:is_scroll")) {
            player.playSound("item.book.page_turn")
        }

        //Mana notification
        if (item?.hasTag("magicraft:is_spell")) {
            player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")
        }

        //Start using Moonlight Prism
        if (item?.typeId == "magicraft:moonlight_prism") {
            player.playSound("beacon.activate", { pitch: 2.5 })
        }

        //Load ticking areas so pets can teleport too
        if (item?.typeId == "magicraft:waypoint_totem" && item?.getDynamicProperty("home") != null && player.isSneaking == true) {
            player.runCommand("tickingarea add ~ ~ ~ ~1 ~1 ~1 travelpoint preload")
            player.runCommand("tickingarea add " + item?.getDynamicProperty("home") + " ~ ~ ~ destination preload")
        }
    }
    //}
})

world.afterEvents.playerBreakBlock.subscribe((event) => {
    const player = event.player;
    const item = player?.getComponent("equippable").getEquipment("Mainhand")
    const block = event.block;

    //Durability when breaking a block
    if (item?.hasTag("magicraft:custom_tool")) {
        const damage = item.getComponent("durability").damage;
        const durability = item.getComponent("durability").maxDurability;
        const inv = player.getComponent("inventory").container

        if (damage == durability) {
            inv.setItem(player.selectedSlotIndex, null)
            player.playSound("random.break")
        }
        else {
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
            block.west(1).south(1)
        ].forEach((value) => {
            if (value.hasTag("minecraft:crop")) {
                player.runCommand("setblock " + value.location.x + " " + value.location.y + " " + value.location.z + " minecraft:air destroy")
            }
        })
    }

    //Drills break blocks in 3x3 area
    if (item?.hasTag("magicraft:is_drill") && player.isSneaking == false) {
        if (player.getViewDirection().z.toFixed(0) == 1 || player.getViewDirection().z.toFixed(0) == -1) {
            const blocks = [
                block.east(1),
                block.west(1),
                block.above(1),
                block.below(1),
                block.east(1).above(1),
                block.east(1).below(1),
                block.west(1).above(1),
                block.west(1).below(1)
            ].forEach((value) => {
                if (value.typeId == "minecraft:bedrock" || value.typeId == "minecraft:water" || value.typeId == "minecraft:lava") {
                    return;
                }
                else {
                    player.runCommand("setblock " + value.location.x + " " + value.location.y + " " + value.location.z + " minecraft:air destroy")

                }
            })
        }
        if (player.getViewDirection().x.toFixed(0) == 1 || player.getViewDirection().x.toFixed(0) == -1) {
            const blocks = [
                block.north(1),
                block.south(1),
                block.above(1),
                block.below(1),
                block.north(1).above(1),
                block.north(1).below(1),
                block.south(1).above(1),
                block.south(1).below(1)
            ].forEach((value) => {
                if (value.typeId == "minecraft:bedrock" || value.typeId == "minecraft:water" || value.typeId == "minecraft:lava") {
                    return;
                }
                else {
                    player.runCommand("setblock " + value.location.x + " " + value.location.y + " " + value.location.z + " minecraft:air destroy")

                }
            })
        }
        if (player.getViewDirection().y.toFixed(0) == 1 || player.getViewDirection().y.toFixed(0) == -1) {
            const blocks = [
                block.east(1),
                block.west(1),
                block.north(1),
                block.south(1),
                block.east(1).north(1),
                block.east(1).south(1),
                block.west(1).north(1),
                block.west(1).south(1)
            ].forEach((value) => {
                if (value.typeId == "minecraft:bedrock" || value.typeId == "minecraft:water" || value.typeId == "minecraft:lava") {
                    return;
                }
                else {
                    player.runCommand("setblock " + value.location.x + " " + value.location.y + " " + value.location.z + " minecraft:air destroy")

                }
            })
        }
    }
})

world.afterEvents.itemUseOn.subscribe((event) => {
    const block = event.block;

    //for (const player of world.getPlayers()) {
    if (event.source instanceof Player) {
        const player = event.source;
        const item = player?.getComponent("equippable").getEquipment("Mainhand")

        //Durability when using a tool
        if (item?.hasTag("minecraft:is_axe") && block.hasTag("wood")) {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container
            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
                player.playSound("random.break")
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.hasTag("minecraft:is_shovel") && block.hasTag("grass")) {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container
            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
                player.playSound("random.break")
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }
        else if (item?.hasTag("minecraft:is_hoe") && block.hasTag("dirt")) {
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container
            if (damage == durability) {
                inv.setItem(player.selectedSlotIndex, null)
                player.playSound("random.break")
            }
            else {
                item.getComponent("durability").damage += 1;
                inv.setItem(player.selectedSlotIndex, item);
            }
        }

        //Using an unbound tome on a lectern brings up Spell UI
        if (item?.typeId == "magicraft:unbound_tome" && block.typeId == "minecraft:lectern") {
            const inv = player.getComponent("inventory").container
            const form = new ActionFormData()
                .title("§l§mPerform a Ritual")
                .body("Select a spellbook to craft it. Spells with §mRed Names§r require a blood sacrifice. \n\n")
                .button("§lSpellbook of Healing", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Absorption", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Jump Boost", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Night Vision", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Protection", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Fire Protection", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Resistance", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Conduance", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Water Breathing", "textures/items/book_enchanted.png")
                .button("§lSpellbook of Wound Mending", "textures/items/book_enchanted.png")

            form.show(player).then(formData => {
                if (formData.selection == 0) {
                    spellbookUI(8, "magicraft:life_essence", "Life Essence", "magicraft:tome_healing", "Bound Tome (Healing)", false, player)
                }
                if (formData.selection == 1) {
                    spellbookUI(4, "minecraft:golden_apple", "Golden Apple", "magicraft:tome_absorption", "Bound Tome (Absorption)", false, player)
                }
                if (formData.selection == 2) {
                    spellbookUI(16, "minecraft:rabbit_foot", "Rabbit's Foot", "magicraft:tome_jump", "Bound Tome (Jump Boost)", false, player)
                }
                if (formData.selection == 3) {
                    spellbookUI(8, "minecraft:spider_eye", "Spider Eye", "magicraft:tome_nv", "Bound Tome (Night Vision)", false, player)
                }
                if (formData.selection == 4) {
                    spellbookUI(4, "minecraft:netherite_ingot", "Netherite Ingot", "magicraft:tome_protection", "Bound Tome (Protection)", true, player)
                }
                if (formData.selection == 5) {
                    spellbookUI(16, "minecraft:magma_cream", "Magma Cream", "magicraft:tome_fireprot", "Bound Tome (Fire Protection)", false, player)
                }
                if (formData.selection == 6) {
                    spellbookUI(32, "minecraft:iron_ingot", "Iron Ingot", "magicraft:tome_resistance", "Bound Tome (Resistance)", false, player)
                }
                if (formData.selection == 7) {
                    spellbookUI(2, "minecraft:heart_of_the_sea", "Heart of the Sea", "magicraft:tome_clairvoyance", "Bound Tome (Conduance)", true, player)
                }
                if (formData.selection == 8) {
                    spellbookUI(8, "minecraft:turtle_scute", "Scute", "magicraft:tome_waffinity", "Bound Tome (Water Breathing)", false, player)
                }
                if (formData.selection == 9) {
                    spellbookUI(8, "minecraft:enchanted_golden_apple", "Enchanted Golden Apple", "magicraft:tome_wmending", "Bound Tome (Wound Mending)", true, player)
                }
            })
        }

        if (item?.typeId == "magicraft:eldritch_tome" && block.typeId == "minecraft:lectern") {
            const inv = player.getComponent("inventory").container
            const form = new ActionFormData()
                .title("§l§mPerform a Ritual")
                .body("Select a spellbook to craft it. Spells with §mRed Names§r require a blood sacrifice. \n\n")
                .button("§l§mSpellbook of Induce Decay", "textures/items/book_eldritch.png")
                .button("§l§mSpellbook of Induce Wither", "textures/items/book_eldritch.png")
                .button("§l§mSpellbook of Induce Weakness", "textures/items/book_eldritch.png")
                .button("§l§mSpellbook of Induce Explosion", "textures/items/book_eldritch.png")
                .button("§l§mSpellbook of Thunder Summoning", "textures/items/book_eldritch.png")
                .button("§lSpellbook of Fang Summoning", "textures/items/book_eldritch.png")
                .button("§lSpellbook of Summon Familiar", "textures/items/book_eldritch.png")
                .button("§lSpellbook of Summon Reanimation", "textures/items/book_eldritch.png")
            form.show(player).then(formData => {
                if (formData.selection == 0) {
                    spellbookUI(4, "magicraft:arcane_residue", "Arcane Residue", "magicraft:tome_decay", "Bound Tome (Induce Decay)", true, player)
                }
                if (formData.selection == 1) {
                    spellbookUI(8, "magicraft:darkbloom__dust", "Darkbloom", "magicraft:tome_wither", "Bound Tome (Induce Wither)", true, player)
                }
                if (formData.selection == 2) {
                    spellbookUI(16, "minecraft:rotten_flesh", "Rotten Flesh", "magicraft:tome_weakness", "Bound Tome (Induce Weakness)", true, player)
                }
                if (formData.selection == 3) {
                    spellbookUI(32, "minecraft:gunpowder", "Gunpowder", "magicraft:tome_explosion", "Bound Tome (Explosion)", true, player)
                }
                if (formData.selection == 4) {
                    spellbookUI(5, "minecraft:nautilus_shell", "Nautilus Shell", "magicraft:tome_thunder", "Bound Tome (Thunder Summoning)", true, player)
                }
                if (formData.selection == 5) {
                    spellbookUI(4, "minecraft:arcane residue", "Arcane Residue", "magicraft:tome_fang", "Bound Tome (Fang Summoning)", false, player)
                }
                if (formData.selection == 6) {
                    spellbookUI(48, "minecraft:bone", "Bone", "magicraft:tome_familiar", "Bound Tome (Summon Familiar)", false, player)
                }
                if (formData.selection == 7) {
                    spellbookUI(32, "minecraft:rotten_flesh", "Rotten Flesh", "magicraft:tome_reanimate", "Bound Tome (Summon Reanimation)", false, player)
                }
            })
        }
    }
    //}
})

world.afterEvents.playerSpawn.subscribe((event) => {
    const player = event.player;
    const version = player.getDynamicProperty("version")

    //Run functions on spawn & set player's mana
    player.setDynamicProperty("mana", 30)
    system.run(showMana)
    system.run(regenMana)
    system.run(amulets)
    system.run(starFragment)


    system.runTimeout((event) => {
        //Clears alcoholism for player
        if (player.getDynamicProperty("drunkness") != undefined) {
            player.setDynamicProperty("drunkness", undefined)
            player.sendMessage("You no longer have alcohol in your system.")
        }
    }, 1)

    //for (const player of world.getPlayers()) {
    if (version != Version) {
        player.setDynamicProperty("version", Version)
        player.dimension.spawnItem(new ItemStack("magicraft:changelog"), player.location)
    }
    else {
        return;
    }
    //}
})

world.afterEvents.itemUse.subscribe((event) => {
    //for (const player of world.getPlayers()) {
    if (event.source instanceof Player) {
        const player = event.source
        const item = player?.getComponent("equippable").getEquipment("Mainhand")
        const offhand = player?.getComponent("equippable").getEquipment("Offhand")
        const inv = player.getComponent("inventory").container
        const chance = Math.random()

        const sharpened = item?.getDynamicProperty("sharpened");
        const vampiric = item?.getDynamicProperty("vampiric");
        const weighted = item?.getDynamicProperty("weighted");
        const inflicted = item?.getDynamicProperty("inflicted");

        const radial = item?.getDynamicProperty("radial");
        const duration = item?.getDynamicProperty("duration");
        const enhanced = item?.getDynamicProperty("enhanced");

        const vName = ["§eVampiric:", "§r§920% of Damage Converts to Health"];
        const sName = ["§eSharpened:", "§r§9+2 Bleeding Damage"]
        const wName = ["§eWeighted:", "§r§9+2s Slowness Damage"]
        const iName = ["§eInflicted:", "§r§915% Chance to Poison Target"]
        const mName = ["§eBathed in Moonlight:", "§r§9Nearby mobs take magic damage when attacked."]
        const rName = ["§eRadiance:", "§r§9Deals damage over time to the affected mob.", "§r§9Sneak + Use this item to activate."]

        const rSpellName = ["§eEnhanced Radius§7"]
        const dSpellName = ["§eEnhanced Duration§7"]
        const eSpellName = ["§eAmplified§7"]
        const propertyCount = item?.getDynamicPropertyIds().length;
        const length = player.getEntitiesFromViewDirection({ maxDistance: 32 }).length;
        const lore = item?.getLore()

        //Testing sleeping bags
        if (item?.typeId == "magicraft:travelers_amulet") {
            const time = world.getTimeOfDay()
            const timeLeft = 24000 - world.getTimeOfDay()
            const absTime = (world.getAbsoluteTime() + timeLeft)
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;

            if (time >= 12542 && player.dimension.id == "minecraft:overworld") {
                player.addEffect("darkness", 100, { showParticles: false, amplifier: 0 })
                world.sendMessage("§7The amulet makes night fly by...")
                world.setAbsoluteTime(absTime)
                player.playSound("block.end_portal_frame.fill", { pitch: 1.4 })

                if (damage == durability) {
                    inv.setItem(player.selectedSlotIndex, null)
                    player.playSound("random.break")
                }
                else {
                    item.getComponent("durability").damage += 1
                    inv.setItem(player.selectedSlotIndex, item)
                }
            }
            else if (time < 12542 && player.dimension.id == "minecraft:overworld") {
                world.sendMessage("§7The amulet won't work during the day.")
            }
        }

        //Waypoint Totems
        if (item?.typeId == "magicraft:totem_home" && player.isSneaking) {
            const Home = player.location;
            let Name = "Waypoint";
            const Dimension = player.dimension.id;
            const homeLocation = Home.x.toFixed(0) + ", " + Home.y.toFixed(0) + ", " + Home.z.toFixed(0);
            const inv = player.getComponent("inventory").container

            const form = new ModalFormData()
                .title("Name Waypoint")
                .textField("Waypoint Name", "Waypoint Name", "Waypoint")
            form.show(player).then(formData => {
                Name = formData.formValues;

                if (Name == undefined) {
                    world.sendMessage("Waypoint creation canceled.")
                }
                else {
                    world.sendMessage("Waypoint coordinates set to " + Home.x.toFixed(0) + ", " + Home.y.toFixed(0) + ", " + Home.z.toFixed(0))
                    item?.setDynamicProperty("home", Home)
                    item?.setDynamicProperty("dimension", Dimension)
                    item?.setLore(["§7" + Name, "§7" + homeLocation, "§7" + Dimension])
                    item.keepOnDeath = true
                    inv.setItem(player.selectedSlotIndex, item)
                }
            })
        }

        //Changelog
        if (item?.typeId == "magicraft:changelog") {
            const form = new ActionFormData()
                .title("MagiCraft V" + Version + " Changes")
                .body("§o§lItems:§r\n§o§lStar-Lit Shard§r - Added a Star-Lit Shard.\n§o§lTraveler's Amulet§r - Added a Traveler's Amulet.\n§o§lRunes§r - Added 4 Runes.\n§o§lRuneblade§r - Added the Runeblade.\n§o§lQuest Journal§r - Added a Quest Journal.\n§o§lDarkbloom Concealer§r - Added a Darkbloom Concealer.\n§o§lScythes§r - Added a variety of Scythes.\n§o§lAnimal Trap§r - Added an Animal Trap.\n\n§o§lChanges:§r\nItems are now grouped for easy access in creative mode.\nAdded recipes for all new items in this update.\n\n§o§lStar-Lit Shard:§r\nThe Star-Lit Shard is a new item used to power the Runeblade, along with crafting the new Traveler's Amulet & Darkbloom Concealer. It's essentially a purified star fragment.\n\n§o§lTraveler's Amulet:§r\nThis amulet is used to skip past the night - it's very useful to travelers, hence the name.\n\n§o§lThe Runeblade & its Runes:§r\nThe Runeblade is a new katana-like weapon with a slot for a 'rune.' When you power the runeblade by holding a star-lit shard in your offhand, you can then slot runes into it by also using them while in your offhand.\n\n§o§lQuests:§r\nWhen killing a mob, there is a small chance they may drop a 'Quest Journal.' If you accept this quest, you'll be tasked with killing more mobs of the same type.\n\n§o§lDarkbloom Concealer:§r\nThe Darkbloom Concealer is a stealth item. When crafted & held in your offhand, it will turn you invisible while you're crouching.\n\n§o§lScythes:§r\nScythes are a new weapon type recognized by their innate ability to pull mobs closer. When you use a scythe with a charged soul stone, it becomes 'soulbound,' no longer being lost on death & draining health from enemies for ten seconds or until they die, whichever comes first.\n\n§o§lAnimal Trap:§r\nThe Animal Trap is a net used to capture animals and carry them for transport. This is currently an experimental feature, and may be removed at any time.")
                .button("Delete Changelog");
            form.show(player).then(formData => {
                if (formData.selection == 0) {
                    const inv = player.getComponent("inventory").container
                    const mainhand = player.getComponent("equippable").getEquipment("Mainhand")

                    if (mainhand?.typeId != "magicraft:changelog") {
                        world.sendMessage("Please equip the changelog to remove it from your inventory.")
                    }
                    else if (mainhand?.typeId == "magicraft:changelog") {
                        inv.setItem(player.selectedSlotIndex, null)
                    }
                }
                /*else if (formData.selection == 0 && item?.typeId != "magicraft:changelog") {
                    world.sendMessage("Please equip the changelog to remove it from your inventory.")
                }*/
                else if (formData.selection != 0) {
                    return;
                }
            })
        }

        //Item properties
        if ((item?.hasTag("minecraft:is_sword") || item?.hasTag("magicraft:is_saber") || item?.hasTag("magicraft:is_battleaxe") || item?.hasTag("minecraft:is_axe") || item?.hasTag("magicraft:is_dagger") || item?.hasTag("magicraft:is_greatsword") && (item?.typeId != "minecraft:mace" || item?.typeId != "magicraft:moonlight_sword" || item?.typeId != "magicraft:moonlight_sword_base")) && player.isSneaking == true) {
            //Sharpen a sword using a whetstone
            if (offhand?.typeId == "magicraft:whetstone") {
                const inv = player.getComponent("inventory").container

                if (sharpened != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("sharpened", true)
                        item?.setLore([lore, sName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've sharpened your weapon. Enemies will now take two points of bleeding damage with every attack.")
                    }
                }
                else if (sharpened == true) {
                    player.sendMessage("This weapon is already sharpened.")
                }
            }

            //Make a weapon vampiric using a vampiric totem
            if (offhand?.typeId == "magicraft:totem_vampiric") {
                const inv = player.getComponent("inventory").container

                if (vampiric != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("vampiric", true)
                        item?.setLore([lore, vName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've made your weapon vampiric. Every hit you do will now convert 20 percent of damage dealt into health.")
                    }
                }
                else if (vampiric == true) {
                    player.sendMessage("This weapon is already vampiric.")
                }
            }


            //Make a weapon weighted using a weighted ball
            if (offhand?.typeId == "magicraft:weighted_ball") {
                const inv = player.getComponent("inventory").container

                if (weighted != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("weighted", true)
                        item?.setLore([lore, wName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've made your weapon weighted. Every hit you do will now slow the enemy down.")
                    }
                }
                else if (weighted == true) {
                    player.sendMessage("This weapon is already weighted.")
                }
            }

            //Make a weapon inflicted
            if (offhand?.typeId == "magicraft:red_jelly") {
                const inv = player.getComponent("inventory").container

                if (inflicted != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Weapons can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("inflicted", true)
                        item?.setLore([lore, iName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've inflicted your weapon with an illness.")
                    }
                }
                else if (inflicted == true) {
                    player.sendMessage("This weapon is already inflicted.")
                }
            }
        }

        //Spell properties
        if (item?.hasTag("magicraft:is_spell") && player.isSneaking == true) {

            //Increase distance of Radial spells
            if (item?.hasTag("magicraft:radial") && offhand?.typeId == "magicraft:soul_stone_charged") {
                const inv = player.getComponent("inventory").container

                if (radial != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("radial", true)
                        item?.setLore([lore, rSpellName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've increased the radius of your spell by ten blocks.")
                    }
                }
                else if (radial == true) {
                    player.sendMessage("This spell already has an improved radius.")
                }
            }

            //Increase duration of spells
            if (item?.hasTag("magicraft:has_duration") && offhand?.typeId == "magicraft:arcane_residue") {
                const inv = player.getComponent("inventory").container

                if (duration != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("duration", true)
                        item?.setLore([lore, dSpellName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've increased the duration of your spell.")
                    }
                }
                else if (duration == true) {
                    player.sendMessage("This spell already has an improved duration.")
                }
            }

            //Increase strength of spells
            if (item?.hasTag("magicraft:has_amplifier") && offhand?.typeId == "magicraft:star_fragment") {
                const inv = player.getComponent("inventory").container

                if (enhanced != true) {
                    if (propertyCount >= 3) {
                        player.sendMessage("Spells can only have three traits at a time.")
                    }
                    else if (propertyCount < 3) {
                        item?.setDynamicProperty("enhanced", true)
                        item?.setLore([lore, eSpellName].flat())
                        player?.playSound("random.break")
                        inv.setItem(player.selectedSlotIndex, item)
                        player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                        player.sendMessage("You've increased the strength of your spell.")
                    }
                }
                else if (enhanced == true) {
                    player.sendMessage("This spell has already been strengthened.")
                }
            }
        }

        //Moonlight Greatsword
        if (item?.typeId == "magicraft:moonlight_sword_base") {
            const moonlight = new ItemStack("magicraft:moonlight_sword", 1)
            const inv = player?.getComponent("inventory").container

            moonlight.setLore([mName, rName].flat())
            moonlight.setDynamicProperty("moonlight", true)
            moonlight.getComponent("durability").damage = item?.getComponent("durability").damage
            inv.setItem(player.selectedSlotIndex, moonlight)
            player?.playSound("beacon.activate")
            player.dimension.spawnParticle("magicraft:moonlight_particle_player", player.location)
        }

        //Moonlight Greatsword
        if (item?.typeId == "magicraft:moonlight_sword" && player.isSneaking == false) {
            const moonlight = new ItemStack("magicraft:moonlight_sword_base", 1)
            const inv = player?.getComponent("inventory").container

            moonlight.setLore([])
            moonlight.getComponent("durability").damage = item?.getComponent("durability").damage
            inv.setItem(player.selectedSlotIndex, moonlight)
            player?.playSound("random.break", { pitch: 0.3 })
        }

        //Moonlight Greatsword Ability
        if (item?.typeId == "magicraft:moonlight_sword" && player.isSneaking == true) {
            const inv = player?.getComponent("inventory").container
            const damage = item.getComponent("durability").damage;
            const durability = item.getComponent("durability").maxDurability;
            Mana = player.getDynamicProperty("mana")

            if (length != 0) {
                const target = player?.getEntitiesFromViewDirection({ maxDistance: 32 }).pop().entity

                if (target.hasComponent("minecraft:health")) {
                    if (Mana >= 5) {
                        player.setDynamicProperty("mana", Mana -= 5)

                        player.playSound("block.end_portal_frame.fill", { pitch: 0.5 })
                        target.addTag("target")
                        target.runCommand("effect @e[tag=!target,family=!player,r=3.25] wither 10 0 true")
                        target.runCommand("damage @e[tag=!target,family=!player,r=3.25] 0 magic entity " + player.name)
                        target.dimension.spawnParticle("magicraft:moonlight_particle", target.location)
                        target.addEffect("wither", 200, { showParticles: false, amplifier: 1 })
                        target.applyDamage(0, { cause: "magic", damagingEntity: player })
                        player.addEffect("resistance", 100, { showParticles: false, amplifier: 1 })
                        target.removeTag("target")
                        if (Mana < 0) {
                            player.setDynamicProperty("mana", Mana = 0)
                        }

                        if (damage == durability) {
                            inv.setItem(player.selectedSlotIndex, null)
                            player.playSound("random.break")
                        }
                        else {
                            item.getComponent("durability").damage += 1
                            inv.setItem(player.selectedSlotIndex, item)
                        }
                    }
                    else if (Mana < 5) {
                        player.onScreenDisplay.setTitle(" ", { fadeInDuration: 5, fadeOutDuration: 5, stayDuration: 30 })
                        player.onScreenDisplay.updateSubtitle("You don't have enough energy!")
                    }
                }
            }
        }

        //Powering the Holy Moonlight Sword
        if (item?.typeId == "magicraft:moonlight_sword_unpowered" && offhand?.typeId == "magicraft:star_fragment" && player.isSneaking == true) {
            const moonlight = new ItemStack("magicraft:moonlight_sword", 1)
            const inv = player?.getComponent("inventory").container

            moonlight.setLore([mName, rName].flat())
            moonlight.setDynamicProperty("moonlight", true)
            moonlight.getComponent("durability").damage = item?.getComponent("durability").damage
            inv.setItem(player.selectedSlotIndex, moonlight)
            player?.playSound("beacon.activate")
            player.dimension.spawnParticle("magicraft:moonlight_particle_player", player.location)
            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
            player?.playSound("random.break")
        }

        //Scythes become soulbound
        if (offhand?.typeId == "magicraft:soul_stone_charged" && item?.hasTag("magicraft:is_scythe") && item?.getDynamicProperty("soulbound") != true) {
            const inv = player?.getComponent("inventory").container

            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
            player.playSound("mob.enderdragon.hit", { pitch: 0.3 })
            item?.setDynamicProperty("soulbound", true)
            item?.setLore([lore, "§eSoulbound", "§9+10s Soulbinding damage"].flat())
            item?.keepOnDeath == true
            inv.setItem(player.selectedSlotIndex, item)
        }
        else if (offhand?.typeId == "magicraft:soul_stone_charged" && item?.hasTag("magicraft:is_scythe") && item?.getDynamicProperty("soulbound") == true) {
            player.sendMessage("This scythe is already soulbound.")
        }

        //Soul Stone restore durability
        if (offhand?.typeId == "magicraft:soul_stone_charged" && item?.hasComponent("minecraft:durability") && player.isSneaking == true) {
            const damage = item?.getComponent("durability").damage
            const durability = item?.getComponent("durability").maxDurability
            const inv = player?.getComponent("inventory").container

            if (damage > 0 && item?.typeId != "magicraft:moonlight_sword") {
                item.getComponent("durability").damage -= damage;
                player.playSound("random.anvil_use")
                inv.setItem(player.selectedSlotIndex, item)
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
            }
            else if (damage > 0 && item?.typeId == "magicraft:moonlight_sword") {
                player.sendMessage("Your Holy Moonlight Sword's right-click ability interferes with the Soul Stone's repair ability. Transform your Holy Moonlight Sword to its base form to repair it.")
            }
        }

        //Soul Stone transform to Transmutation Stone
        if (offhand?.typeId == "magicraft:soul_stone_charged" && item?.typeId == "magicraft:arcane_residue" && player.isSneaking == true) {
            const inv = player?.getComponent("inventory").container
            player.playSound("mob.blaze.shoot", { pitch: 0.8 })

            const stone = new ItemStack("magicraft:transmutation_crystal", 1)
            stone.setLore(["§bImbued with arcane residue.", "§7Mode: Transmute Up.", "", "§eUses:", "§7Sneak + Right Click in Mainhand: Change Mode.", "§7Sneak + Right Click in Offhand: Transmute.", "", "§eConversions:", "§715 Copper Ingots = 1 Iron Ingot", "§78 Iron Ingots = 1 Gold Ingot", "§716 Gold Ingots = 1 Diamond"])
            stone.setDynamicProperty("mode", "up")

            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(stone)
            if (item?.amount > 1) {
                item.amount -= 1
                inv.setItem(player.selectedSlotIndex, item)
            }
            else if (item?.amount == 1) {
                inv.setItem(player.selectedSlotIndex, null)
            }
        }

        //Change Transmutation Stone mode
        if (item?.typeId == "magicraft:transmutation_crystal" && player.isSneaking == true) {
            player.playSound("block.end_portal_frame.fill", { pitch: 2.4 })
            if (item?.getDynamicProperty("mode") == "up") {
                item.setLore(["§bImbued with arcane residue.", "§7Mode: Transmute Down.", "", "§eUses:", "§7Sneak + Right Click in Mainhand: Change Mode.", "§7Sneak + Right Click in Offhand: Transmute.", "", "§eConversions:", "§71 Iron Ingot = 4 Copper Ingots", "§71 Gold Ingot = 2 Iron Ingots", "§71 Diamond = 4 Gold Ingots"])
                item.setDynamicProperty("mode", "down")
                player.getComponent("equippable").getEquipmentSlot("Mainhand").setItem(item)
            }
            else if (item?.getDynamicProperty("mode") == "down") {
                item.setLore(["§bImbued with arcane residue.", "§7Mode: Transmute Up.", "", "§eUses:", "§7Sneak + Right Click in Mainhand: Change Mode.", "§7Sneak + Right Click in Offhand: Transmute.", "", "§eConversions:", "§715 Copper Ingots = 1 Iron Ingot", "§78 Iron Ingots = 1 Gold Ingot", "§716 Gold Ingots = 1 Diamond"])
                item.setDynamicProperty("mode", "up")
                player.getComponent("equippable").getEquipmentSlot("Mainhand").setItem(item)
            }
            else {
                item.setLore(["§bImbued with arcane residue.", "§7Mode: Transmute Up.", "", "§eUses:", "§7Sneak + Right Click in Mainhand: Change Mode.", "§7Sneak + Right Click in Offhand: Transmute.", "", "§eConversions:", "§715 Copper Ingots = 1 Iron Ingot", "§78 Iron Ingots = 1 Gold Ingot", "§716 Gold Ingots = 1 Diamond"])
                item.setDynamicProperty("mode", "up")
                player.getComponent("equippable").getEquipmentSlot("Mainhand").setItem(item)
            }
        }

        //Transmutations
        if (offhand?.typeId == "magicraft:transmutation_crystal" && player?.isSneaking == true) {
            const damage = offhand.getComponent("durability").damage;
            const durability = offhand.getComponent("durability").maxDurability;
            const inv = player.getComponent("inventory").container

            if (offhand?.getDynamicProperty("mode") == "up") {
                if (item?.typeId == "minecraft:copper_ingot") {
                    if (item?.amount > 15) {
                        const transmute = new ItemStack("iron_ingot", 1)
                        item.amount -= 15;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 15) {
                        const transmute = new ItemStack("iron_ingot", 1)

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount < 15) {
                        player.sendMessage("You don't have enough copper to perform this transmutation!")
                    }
                }

                if (item?.typeId == "minecraft:iron_ingot") {
                    if (item?.amount > 8) {
                        const transmute = new ItemStack("gold_ingot", 1)
                        item.amount -= 8;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 8) {
                        const transmute = new ItemStack("gold_ingot", 1)

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount < 8) {
                        player.sendMessage("You don't have enough iron to perform this transmutation!")
                    }
                }

                if (item?.typeId == "minecraft:gold_ingot") {
                    if (item?.amount > 16) {
                        const transmute = new ItemStack("diamond", 1)
                        item.amount -= 16;

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 16) {
                        const transmute = new ItemStack("diamond", 1)

                        player.playSound("block.end_portal_frame.fill", { pitch: 1.8 })
                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount < 16) {
                        player.sendMessage("You don't have enough gold to perform this transmutation!")
                    }
                }

                if (item?.typeId == "minecraft:diamond") {
                    player.sendMessage("You cannot transmute above diamond.")
                }
            }

            if (offhand?.getDynamicProperty("mode") == "down") {
                if (item?.typeId == "minecraft:diamond") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 })
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("gold_ingot", 4)
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 1) {
                        const transmute = new ItemStack("gold_ingot", 4)

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                }

                if (item?.typeId == "minecraft:gold_ingot") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 })
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("iron_ingot", 2)
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 1) {
                        const transmute = new ItemStack("iron_ingot", 2)

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                }

                if (item?.typeId == "minecraft:iron_ingot") {
                    player.playSound("block.end_portal_frame.fill", { pitch: 0.2 })
                    if (item?.amount > 1) {
                        const transmute = new ItemStack("copper_ingot", 4)
                        item.amount -= 1;

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, item)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                    else if (item?.amount == 1) {
                        const transmute = new ItemStack("copper_ingot", 2)

                        player.dimension.spawnItem(transmute, player.location)
                        inv.setItem(player.selectedSlotIndex, null)

                        if (damage == durability) {
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
                            player.playSound("random.break")
                        }
                        else {
                            offhand.getComponent("durability").damage += 1;
                            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
                        }
                    }
                }

                if (item?.typeId == "minecraft:copper_ingot") {
                    player.sendMessage("You cannot transmute below copper.")
                }
            }
        }

        //Powering the Runeblade
        if (item?.typeId == "magicraft:runeblade_unpowered" && offhand?.typeId == "magicraft:starlit_shard" && player.isSneaking == true) {
            const runeblade = new ItemStack("magicraft:runeblade", 1)
            const inv = player?.getComponent("inventory").container

            runeblade.setLore(["§cNo runes equipped.", "", "§7Use + Sneak with a rune in your offhand to equip."])
            runeblade.setDynamicProperty("rune", "none")
            runeblade.getComponent("durability").damage = item?.getComponent("durability").damage
            inv.setItem(player.selectedSlotIndex, runeblade)
            player?.playSound("beacon.activate")
            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
            player?.playSound("random.break")
        }

        //Runeblade runes
        if (item?.typeId == "magicraft:runeblade" && (item?.getDynamicProperty("rune") == "none" || item?.getDynamicProperty("rune") == undefined) && player.isSneaking == true && offhand?.hasTag("magicraft:is_rune")) {
            player.playSound("random.pop2", { pitch: 1.5 })

            if (offhand?.typeId == "magicraft:rift_rune") {
                item?.setDynamicProperty("rune", "rift")
                item?.setLore(["§7Rune equipped:", "§aRift", "", "§7Use a §aRune Socketing Tool§7 to remove this rune."])
                inv.setItem(player.selectedSlotIndex, item)
            }
            else if (offhand?.typeId == "magicraft:insight_rune") {
                item?.setDynamicProperty("rune", "insight")
                item?.setLore(["§7Rune equipped:", "§aInsight", "", "§7Use a §aRune Socketing Tool§7 to remove this rune."])
                inv.setItem(player.selectedSlotIndex, item)
            }
            else if (offhand?.typeId == "magicraft:ward_rune") {
                item?.setDynamicProperty("rune", "ward")
                item?.setLore(["§7Rune equipped:", "§aWard", "", "§7Use a §aRune Socketing Tool§7 to remove this rune."])
                inv.setItem(player.selectedSlotIndex, item)
            }
            else if (offhand?.typeId == "magicraft:nature_rune") {
                item?.setDynamicProperty("rune", "nature")
                item?.setLore(["§7Rune equipped:", "§aNature", "", "§7Use a §aRune Socketing Tool§7 to remove this rune."])
                inv.setItem(player.selectedSlotIndex, item)
            }

            player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(null)
        }
        else if (item?.typeId == "magicraft:runeblade" && (item?.getDynamicProperty("rune") != "none" && item?.getDynamicProperty("rune") != undefined) && player.isSneaking == true && offhand?.hasTag("magicraft:is_rune")) {
            player.sendMessage("§7You can't equip this rune until you remove your current rune. You can use the Rune Socketing Tool to remove your current rune.")
        }

        //Socketing tool removes runes
        if (item?.typeId == "magicraft:runeblade" && offhand?.typeId == "magicraft:socketing_tool" && (item?.getDynamicProperty("rune") != "none" && item?.getDynamicProperty("rune") != undefined)) {
            if (item?.getDynamicProperty("rune") == "insight") {
                player.dimension.spawnItem(new ItemStack("magicraft:insight_rune", 1), player.location)
            }
            else if (item?.getDynamicProperty("rune") == "ward") {
                player.dimension.spawnItem(new ItemStack("magicraft:ward_rune", 1), player.location)
            }
            else if (item?.getDynamicProperty("rune") == "nature") {
                player.dimension.spawnItem(new ItemStack("magicraft:nature_rune", 1), player.location)
            }
            else if (item?.getDynamicProperty("rune") == "rift") {
                player.dimension.spawnItem(new ItemStack("magicraft:rift_rune", 1), player.location)
            }

            player.playSound("random.pop2", { pitch: 1.5 })
            item?.setDynamicProperty("rune", "none")
            item?.setLore(["§cNo runes equipped.", "", "§7Use + Sneak with a rune in your offhand to equip."])
            inv.setItem(player.selectedSlotIndex, item)
        }
        else if (item?.typeId == "magicraft:runeblade" && offhand?.typeId == "magicraft:socketing_tool" && (item?.getDynamicProperty("rune") == "none" || item?.getDynamicProperty("rune") == undefined)) {
            player.sendMessage("No rune equipped! Equip a rune to use the socketing tool.")
        }

        //Using a quest journal gives the player a quest.
        if (item?.typeId == "magicraft:quest_journal" && player.getDynamicProperty("hasQuest") == true) {

            if (player.getDynamicProperty("questStarted") == false) {
                const form = new ActionFormData()
                    .title("Quest Journal")
                    .body("While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " + (item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").charAt(0).toLowerCase() + item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").slice(1)))
                    .button("Accept Quest")
                    .button("Deny Quest");
                form.show(player).then(formData => {

                    //Quest starts, rewards are decided
                    if (formData.selection == 0) {
                        player.setDynamicProperty("questEntity", item?.getDynamicProperty("entity"))
                        player.setDynamicProperty("questStarted", true)
                        item.keepOnDeath = true


                        //Rewards are chosen
                        if (chance <= 0.15) {
                            player.setDynamicProperty("questReward", "highTier")
                            item?.setDynamicProperty("loot", "Copper (Up to 32)\nIron (Up to 24)\nCoal (Up to 32)\nSteak (Up to 12)")
                            inv.setItem(player.selectedSlotIndex, item)
                        }
                        else if (chance > 0.15 && chance < 0.65) {
                            player.setDynamicProperty("questReward", "lowTier")
                            item?.setDynamicProperty("loot", "Sticks (Up to 32)\nCoal (Up to 32)\nSteak (Up to 12)")
                            inv.setItem(player.selectedSlotIndex, item)
                        }
                        else if (chance >= 0.65) {
                            player.setDynamicProperty("questReward", "midTier")
                            item?.setDynamicProperty("loot", "Copper (Up to 32)\nIron (Up to 24)\nCoal (Up to 32)\nSteak (Up to 12)")
                            inv.setItem(player.selectedSlotIndex, item)
                        }
                    }

                    //Quest is denied, journal is removed from inventory
                    if (formData.selection == 1) {
                        player.sendMessage("Quest denied. Removing item from inventory.")
                        player.setDynamicProperty("hasQuest", false)
                        player.setDynamicProperty("questStarted", false)
                        player.setDynamicProperty("questComplete", false)
                        player.setDynamicProperty("questReward", "none")
                        inv.setItem(player.selectedSlotIndex, null)
                    }
                    if (formData.selection != 0 && formData.selection != 1) {
                        return;
                    }
                })
            }
            if (player.getDynamicProperty("questStarted") == true && player.getDynamicProperty("questComplete") != true) {
                const form = new ActionFormData()
                    .title("Quest Journal")
                    .body("While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " + (item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").charAt(0).toLowerCase() + item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").slice(1)) + ". \n\n§7Mobs slain:\n§a" + player.getDynamicProperty("questProgress") + "/20\n\n§7Rewards:§a\n" + item?.getDynamicProperty("loot"))
                    .button("Cancel Quest");
                form.show(player).then(formData => {

                    //Quest is canceled, journal is removed
                    if (formData.selection == 0) {
                        player.sendMessage("Quest canceled. Removing item from inventory.")
                        player.setDynamicProperty("hasQuest", false)
                        player.setDynamicProperty("questStarted", false)
                        player.setDynamicProperty("questComplete", false)
                        player.setDynamicProperty("questReward", "none")
                        inv.setItem(player.selectedSlotIndex, null)
                    }
                    if (formData.selection != 0) {
                        return;
                    }
                })
            }
        }

        //Using a quest journal after completing the quest grants rewards
        if (item?.typeId == "magicraft:quest_journal" && player.getDynamicProperty("questComplete") == true) {
            const form = new ActionFormData()
                .title("Quest Journal")
                .body("While slaying mobs, you find this weird journal. Scrolling through the pages, you see snippets of this journal's previous owner on the hunt for certain materials from a(n) " + (item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").charAt(0).toLowerCase() + item?.getDynamicProperty("entity").split(":").pop().replace("_", " ").slice(1)) + ". \n\n§7Mobs slain:\n§a" + player.getDynamicProperty("questProgress") + "/20\n\n§7Rewards:§a\n" + item?.getDynamicProperty("loot"))
                .button("Collect Rewards");
            form.show(player).then(formData => {
                if (formData.selection == 0) {
                    player.sendMessage("Quest complete. Removing item from inventory.")
                    player.setDynamicProperty("hasQuest", false)
                    player.setDynamicProperty("questStarted", false)
                    player.setDynamicProperty("questComplete", false)
                    inv.setItem(player.selectedSlotIndex, null)

                    system.run(spawnLoot)
                }
                if (formData.selection != 0) {
                    return;
                }
            })
        }

        //Spawning animal inside of net
        if (item?.typeId == "magicraft:animal_trap" && player.isSneaking == true && player.getBlockFromViewDirection({ maxDistance: 6 }) && item?.getDynamicProperty("entity") != undefined) {
            //player.dimension.spawnEntity(item?.getDynamicProperty("entity"), player.getBlockFromViewDirection({ maxDistance: 6 }).block.above(1).location).getComponent("minecraft:health").setCurrentValue(item?.getDynamicProperty("health") + 1)



            if (item?.getDynamicProperty("entity") == "minecraft:pig" || item?.getDynamicProperty("entity") == "minecraft:chicken" || item?.getDynamicProperty("entity") == "minecraft:cow" || item?.getDynamicProperty("entity") == "minecraft:sheep") {
                player.dimension.spawnEntity(item?.getDynamicProperty("entity"), player.getBlockFromViewDirection({ maxDistance: 6 }).block.above(1).location).getComponent("minecraft:health").setCurrentValue(item?.getDynamicProperty("health") + 1)
            }


            item?.setDynamicProperty("entity", undefined)
            item?.setDynamicProperty("health", undefined)

            item?.setLore(["§7No mob trapped!"])

            inv.setItem(player.selectedSlotIndex, item)
        }
        else if (item?.typeId == "magicraft:animal_trap" && player.isSneaking == true && player.getBlockFromViewDirection({ maxDistance: 6 }) && item?.getDynamicProperty("entity") == undefined) {
            player.sendMessage("No animal inside the net!")
        }
    }
    //}
})

world.afterEvents.effectAdd.subscribe((event) => {
    const effect = event.effect
    const source = event.entity

    if (source instanceof Player) {
        const player = source;
        const offhand = player.getComponent("equippable").getEquipment("Offhand")

        if (player.hasTag("vexed") && offhand?.typeId == "magicraft:totem_counterspell") {
            const chance = Math.random()

            if (chance > 0.75) {
                player.sendMessage("You dispelled the " + effect.displayName + " effect your opponent tried cast on you!")
                system.runTimeout(() => {
                    player.removeEffect(effect.typeId)
                    player.removeTag("vexed")
                }, 1)
            }
            else {
                return;
            }
        }
    }
})

world.afterEvents.entityDie.subscribe((event) => {
    const source = event.damageSource
    const entity = event.deadEntity

    if (source.damagingEntity instanceof Player) {
        const player = source.damagingEntity
        const item = player.getComponent("equippable").getEquipment("Mainhand")
        const offhand = player.getComponent("equippable").getEquipment("Offhand")
        const chance = Math.random()

        //Killing entities with a Soul Stone in the offhand traps a soul inside it
        if (offhand?.typeId == "magicraft:soul_stone" && entity.hasComponent("minecraft:health")) {
            const souls = offhand.getDynamicProperty("souls")

            if (offhand.getDynamicProperty("souls") == undefined) {
                offhand.setDynamicProperty("souls", 2)
                offhand.setLore(["§7Souls trapped: 1/30"])

                player.playSound("mob.blaze.hit", { pitch: 0.2 })
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
            }
            else if (souls >= 1 && souls < 30) {
                offhand.setDynamicProperty("souls", souls + 1)
                offhand.setLore(["§7Souls trapped: " + souls + "/30"])

                player.playSound("mob.blaze.hit", { pitch: 0.2 })
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(offhand)
            }
            else if (souls >= 30) {
                const soulStone = new ItemStack("magicraft:soul_stone_charged", 1)
                soulStone.setLore(["§7Souls trapped: 30/30", "", "§eUses:", "§7Sneak + Use with a spell to increase its radius", "§7Sneak + Use with an item to restore durability", "§7Use with a Moonlight Prism to make a Lunar Stone", "§7Use with Arcane Residue to learn transmutation", "§7Use with any scythe to bind it to your scoul"])
                soulStone.setDynamicProperty("charged", true)

                player.playSound("mob.guardian.land_hit", { pitch: 0.2 })
                player.getComponent("equippable").getEquipmentSlot("Offhand").setItem(soulStone)
            }
        }

        //Killing enemies with a Runeblade that has "Nature" while standing on grass grants Regeneration 3 for 5 seconds
        if (item?.typeId == "magicraft:runeblade" && item?.getDynamicProperty("rune") == "nature") {
            if (player.dimension.getBlock(player.location).below(1).hasTag("dirt") || player.dimension.getBlock(player.location).below(1).hasTag("grass")) {
                player.addEffect("regeneration", 60, { showParticles: false, amplifier: 2 })
            }
        }

        //Killing monsters has a chance to drop a quest journal according to the killed mob
        if (chance <= 0.1 && player.getDynamicProperty("hasQuest") != true) {
            const questJournal = new ItemStack("magicraft:quest_journal", 1)
            const entityName = entity.typeId.split(":").pop().replace("_", " ").charAt(0).toLowerCase() + entity.typeId.split(":").pop().replace("_", " ").slice(1)

            player.setDynamicProperty("hasQuest", true)
            player.setDynamicProperty("questStarted", false)
            player.setDynamicProperty("questComplete", false)
            player.setDynamicProperty("questProgress", 0)
            questJournal.setDynamicProperty("entity", entity.typeId)
            questJournal.setLore(["§7This " + entityName + " dropped a journal... weird.", "", "§aRight-click to start this hunt.", "§aSneak + Right click to view progress.", "§aYour progress will automatically be tracked.", "§aWhen finished, right-click again to gain your rewards."])
            player.dimension.spawnItem(questJournal, player.location)
        }

        //Killing quest mob progresses the quest
        if (entity.typeId == player.getDynamicProperty("questEntity") && player.getDynamicProperty("questStarted") == true) {


            if (player.getDynamicProperty("questProgress") < 20 && player.getDynamicProperty("questProgress") != 19) {
                player.setDynamicProperty("questProgress", player.getDynamicProperty("questProgress") + 1)
                player.playSound("random.click", { pitch: 0.2 })
            }
            else if (player.getDynamicProperty("questProgress") >= 19 && player.getDynamicProperty("questProgress") != 20) {
                player.setDynamicProperty("questProgress", 20)
                player.playSound("random.click", { pitch: 0.2 })
                player.setDynamicProperty("questComplete", true)
                player.sendMessage("You've completed your quest! Use the quest journal to claim your rewards.")
            }
            /*else if (player.getDynamicProperty("questProgress") >= 20) {
                player.setDynamicProperty("questProgress", 20)
                player.setDynamicProperty("questComplete", true)
                player.sendMessage("You've completed your quest! Use the quest journal to claim your rewards.")
            }*/
        }
    }
})

world.afterEvents.itemCompleteUse.subscribe((event) => {
    const source = event.source
    const item = event.itemStack
    const dur = event.useDuration

    //Experience potions
    if (item.typeId == "magicraft:potion_experience" && dur == 0) {
        source.addEffect("blindness", 600, { showParticles: true, amplifier: 0 })
        source.addExperience(Math.max(1, (source.totalXpNeededForNextLevel * 0.15)))
        source.playSound("random.levelup")
    }

    //Alcoholic beverages
    if (item.typeId == "magicraft:alcoholic_beverage" && dur == 0) {
        const chance = Math.random()

        //Player becomes more "drunk"
        if (source.getDynamicProperty("drunkness") == undefined) {
            source.setDynamicProperty("drunkness", 0)

            //Alcohol fades from players' systems over time
            system.runInterval(() => {
                const intervalRunIdentifier = Math.floor(Math.random() * 10000);

                if (source.getDynamicProperty("drunkness") >= 0 || source.getDynamicProperty("drunkness") == undefined) {
                    if (source.getDynamicProperty("drunkness") >= 1) {
                        source.setDynamicProperty("drunkness", source.getDynamicProperty("drunkness") - 1)
                        source.sendMessage("§7The alcohol you drank is slowly leaving your system. You shouldn't drink any more alcohol.")
                        if (chance <= 0.25) {
                            source.addEffect("nausea", 200)
                            source.sendMessage("§7You feel the effects of the alcohol.")
                        }
                    }
                    else if (source.getDynamicProperty("drunkness") == 0) {
                        source.setDynamicProperty("drunkness", undefined)
                        source.sendMessage("§7You no longer have alcohol in your system! It's safe to drink again.")
                        system.clearRun(intervalRunIdentifier)
                    }
                    else if (source.getDynamicProperty("drunkness") == undefined) {
                        system.clearRun(intervalRunIdentifier)
                    }
                }
            }, Math.floor(Math.random() * 10000))
        }
        else if (source.getDynamicProperty("drunkness") != undefined) {
            source.setDynamicProperty("drunkness", source.getDynamicProperty("drunkness") + 1)

            if (source.getDynamicProperty("drunkness") == 1) {
                source.addEffect("blindness", 1800, { showParticles: true, amplifier: 0 })
            }
            else if (source.getDynamicProperty("drunkness") == 2) {
                source.addEffect("hunger", 1800, { showParticles: true, amplifier: 0 })
            }
            else if (source.getDynamicProperty("drunkness") == 3) {
                source.addEffect("poison", 1800, { showParticles: true, amplifier: 0 })
                source.sendMessage("§7You have alcohol poisoning!")
            }
            /*else if (source.getDynamicProperty("drunkness") == 4) {

                if (source.getDynamicProperty("addicted") != true) {
                    source.setDynamicProperty("addicted", true)
                    source.sendMessage("§7You've become addicted to alcohol.")
                }
                else if (source.getDynamicProperty("addicted") == true) {
                    return;
                }

                system.runInterval(() => {
                    if (source.getDynamicProperty("addicted") == true && source.getDynamicProperty("drunkness") != undefined) {
                        source.addEffect("nausea", 200, { showParticles: true, amplifier: 0 })
                        source.sendMessage("§7Your addiction makes you feel sick.")
                    }

                    if (source.getDynamicProperty("addicted") == true && source.getDynamicProperty("drunkness") == undefined) {
                        source.addEffect("strength", 500, { showParticles: true, amplifier: 1 })
                        source.sendMessage("§7You slowly begin to recover from your addiction.")

                        if (source.getDynamicProperty("recovery") == undefined) {
                            source.setDynamicProperty("recovery", 0)
                        }
                        if (source.getDynamicProperty("recovery") != undefined) {
                            source.setDynamicProperty("recovery", source.getDynamicProperty("recovery") + 1)
                        }
                        if (source.getDynamicProperty("recovery") >= 5) {
                            source.setDynamicProperty("addicted", false)
                            source.sendMessage("§7You're no longer addicted to alcohol!")
                        }
                    }
                }, Math.max(1800, Math.random() * 10000))
            }*/
        }

        //Chance to become nauseated upon drinking
        if (chance <= 0.25) {
            source.addEffect("nausea", 300, { showParticles: true, amplifier: 0 })
        }

        //Positive "highs" from drinking
        if (chance <= 0.1) {
            source.addEffect("strength", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.1 && chance <= 0.2) {
            source.addEffect("jump_boost", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.2 && chance <= 0.3) {
            source.addEffect("resistance", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.3 && chance <= 0.4) {
            source.addEffect("invisibility", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.4 && chance <= 0.5) {
            source.addEffect("absorption", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.5 && chance <= 0.6) {
            source.addEffect("resistance", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.6 && chance <= 0.7) {
            source.addEffect("slow_falling", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.7 && chance <= 0.8) {
            source.addEffect("haste", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.8 && chance <= 0.9) {
            source.addEffect("speed", 900, { showParticles: true, amplifier: 1 })
        }
        if (chance > 0.9) {
            source.addEffect("regenration", 900, { showParticles: true, amplifier: 1 })
        }
    }
})

system.run(showMana)
system.run(regenMana)
system.run(amulets)
system.run(starFragment)

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
FUNCTIONS
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/

//Functions
function regenMana() {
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

function showMana() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            let Mana = player.getDynamicProperty("mana")
            const item = player?.getComponent("equippable").getEquipment("Mainhand")
            const mana = "|".repeat(Mana)
            const whitespace = "|".repeat((30 - Mana))

            if (item?.hasTag("magicraft:is_spell") || item?.hasTag("magicraft:is_staff") || item?.hasTag("magicraft:is_attack_staff") || item?.typeId == "magicraft:moonlight_sword") {
                player.onScreenDisplay.setActionBar("Available mana:\n[§9" + mana + "§r" + whitespace + "]")
            }
        }
    }, 1)
}

function amulets() {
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

function starFragment() {
    system.runInterval(() => {
        for (const player of world.getPlayers()) {
            const item = player.getComponent("equippable").getEquipment("Mainhand")
            const offhand = player.getComponent("equippable").getEquipment("Offhand")

            if (item?.typeId == "magicraft:star_fragment" || offhand?.typeId == "magicraft:star_fragment") {
                player.addEffect("darkness", 100, { showParticles: false, amplifier: 0 })
            }
            else if (item?.typeId != "magicraft:star_fragment") {
                return;
            }
        }
    }, 1)
}

function spells() {
    for (const player of world.getPlayers()) {
        const item = player.getComponent("equippable").getEquipment("Mainhand")
        let Mana = player.getDynamicProperty("mana")

        //Healing Spells
        if (item?.typeId == "magicraft:heal_spell") {
            if (Mana <= 30) {
                let duration = 200;
                let cooldown = 300;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 300
                    cooldown = 460
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 200
                    cooldown = 300
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("regeneration", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:heal_spells", cooldown);
            }
        }


        //Resistance Spells
        if (item?.typeId == "magicraft:resistance_spell") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("resistance", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:resistance_spells", cooldown);
            }
        }


        //Fire Resistance Spells
        if (item?.typeId == "magicraft:fire_protection") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("fire_resistance", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:resistance_spells", cooldown);
            }
        }


        //Fang Evocation Spells
        if (item?.typeId == "magicraft:fang_summoning") {
            //Level 0-5
            if (Mana <= 30) {

                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity

                        //player.runCommand("summon evocation_fang " + getEntity.location.x + " " + getEntity.location.y + " " + getEntity.location.z);
                        getEntity.runCommand("summon evocation_fang ~ ~ ~")
                        getEntity.runCommand("damage @s 7 magic entity " + player.name)

                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {
                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] remove hostile")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] remove hostile")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.runCommand("summon evocation_fang ~ ~ ~")
                        entity.applyDamage(5, { cause: "magic", damagingEntity: player })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[tag=vexed] remove vexed")
                    }, 1)
                }
            }
        }


        //Induce Wither Spells
        if (item?.typeId == "magicraft:induce_wither") {
            //Level 0-5
            if (Mana <= 30) {
                player.startItemCooldown("magicraft:attack_spells", cooldown);

                let duration = 200;
                let cooldown = 300;
                let strength = 0;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 300
                    cooldown = 460
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 200
                    cooldown = 300
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 1
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 0
                }

                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity
                        getEntity.addEffect("wither", duration, { showParticles: true, amplifier: strength + 1 })
                        getEntity.runCommand("damage @s 0 magic entity " + player.name)
                        getEntity.addTag("vexed")
                        system.runTimeout(() => {
                            getEntity.removeTag("vexed")
                        }, 2)

                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {
                    player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                    player.runCommand("tag @e[r=15,family=monster] add vexed")
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.runCommand("damage @s 0 magic entity " + player.name)
                        entity.addEffect("wither", duration, { showParticles: false, amplifier: strength })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[tag=hostile,r=20] remove vexed")
                    }, 2)
                    player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                }
            }
        }


        //Night Sight Spells
        if (item?.typeId == "magicraft:night_vision_spell") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                player.addEffect("night_vision", duration, { showParticles: false })
                player.removeEffect("blindness")
                player.startItemCooldown("magicraft:support_spells", cooldown);
            }
        }


        //Reanimation Spells
        if (item?.typeId == "magicraft:reanimation_spell") {
            //Level 0-5
            if (Mana <= 30) {
                player.runCommand("function reanimate")
                player.startItemCooldown("magicraft:attack_spells", 1200);
            }
        }


        //Summon Thunder Spells
        if (item?.typeId == "magicraft:thunder_spell") {
            //Level 0-5
            if (Mana <= 30) {
                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity

                        getEntity.dimension.spawnEntity("lightning_bolt", getEntity.location)
                        getEntity.runCommand("damage @s 8 magic entity " + player.name)
                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {

                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.dimension.spawnEntity("lightning_bolt", entity.location)
                        entity.applyDamage(5, { cause: magic, damagingEntity: player })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[tag=vexed] remove vexed")
                    }, 1)
                }
            }
        }


        //Summon Familiar spells
        if (item?.typeId == "magicraft:summon_familiar") {
            //Level 0-5
            if (Mana <= 30) {
                player.startItemCooldown("magicraft:support_spells", 4800);
                player.runCommand("summon magicraft:familiar ~ ~ ~ facing @p")
            }
        }

        //Jumping Spells
        if (item?.typeId == "magicraft:spell_jump") {
            if (Mana <= 30) {
                let duration = 400;
                let cooldown = 600;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 600
                    cooldown = 800
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 400
                    cooldown = 600
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("jump_boost", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:support_spells", cooldown);
            }
        }

        //Induce Weakness Spells
        if (item?.typeId == "magicraft:induce_weakness") {
            //Level 0-5
            if (Mana <= 30) {
                player.startItemCooldown("magicraft:attack_spells", 300);


                let duration = 200;
                let cooldown = 300;
                let strength = 0;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 300
                    cooldown = 460
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 200
                    cooldown = 300
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 1
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 0
                }


                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity

                        getEntity.addEffect("weakness", duration, { showParticles: true, amplifier: strength + 2 })
                        getEntity.runCommand("damage @s 0 magic entity " + player.name)
                        getEntity.addTag("vexed")
                        system.runTimeout(() => {
                            getEntity.removeTag("vexed")
                        }, 10)
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {
                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.runCommand("damage @s 0 magic entity " + player.name)
                        entity.addEffect("weakness", duration, { showParticles: false, amplifier: strength })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[tag=vexed] remove vexed")
                    }, 1)
                }
            }
        }

        //Water Affinity Spells
        if (item?.typeId == "magicraft:spell_waffinity") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                player.addEffect("water_breathing", duration, { showParticles: false })
                player.startItemCooldown("magicraft:support_spells", cooldown);
            }
        }

        //Clairvoyance Spells
        if (item?.typeId == "magicraft:spell_clairvoyance") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                player.addEffect("conduit_power", duration, { showParticles: false })
                player.removeEffect("blindness")
                player.startItemCooldown("magicraft:support_spells", cooldown);
            }
        }

        //Protection Spells
        if (item?.typeId == "magicraft:spell_protection") {
            if (Mana <= 30) {
                let duration = 1200;
                let cooldown = 1800;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 1800
                    cooldown = 2400
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 1200
                    cooldown = 1800
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("resistance", duration, { showParticles: false, amplifier: strength })
                player.addEffect("fire_resistance", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:resistance_spells", cooldown);

            }
        }

        //Absorption Spells
        if (item?.typeId == "magicraft:spell_absorption") {
            if (Mana <= 30) {
                let duration = 400;
                let cooldown = 600;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 600
                    cooldown = 800
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 400
                    cooldown = 600
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("absorption", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:heal_spells", cooldown);
            }
        }

        //Wound Mending Spells
        if (item?.typeId == "magicraft:spell_wmending") {
            if (Mana <= 30) {
                let duration = 400;
                let cooldown = 600;
                let strength = 1;

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 600
                    cooldown = 800
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 400
                    cooldown = 600
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 2
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 1
                }

                player.addEffect("absorption", duration, { showParticles: false, amplifier: strength })
                player.addEffect("regeneration", duration, { showParticles: false, amplifier: strength })
                player.startItemCooldown("magicraft:heal_spells", cooldown);
            }
        }

        //Decay Spells
        if (item?.typeId == "magicraft:spell_decay") {
            //Level 0-5
            if (Mana <= 30) {
                player.startItemCooldown("magicraft:attack_spells", 300);
                let duration = 200;
                let weStrength = 0
                let wiStrength = 0

                if (item?.getDynamicProperty("duration") == true) {
                    duration = 300
                }
                else if (item?.getDynamicProperty("duration") != true) {
                    duration = 200
                }

                if (item?.getDynamicProperty("enhanced") == true) {
                    weStrength = 2
                    wiStrength = 1
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    weStrength = 0
                    wiStrength = 0
                }

                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity

                        getEntity.addEffect("weakness", duration, { showParticles: true, amplifier: weStrength + 1 })
                        getEntity.addEffect("wither", duration, { showParticles: true, amplifier: wiStrength + 1 })
                        getEntity.runCommand("damage @s 0 magic entity " + player.name)
                        getEntity.addTag("vexed")
                        system.runTimeout(() => {
                            getEntity.removeTag("vexed")
                        }, 2)
                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {
                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.runCommand("damage @s 0 magic entity " + player.name)
                        entity.addEffect("wither", duration, { showParticles: false, amplifier: wiStrength })
                        entity.addEffect("weakness", duration, { showParticles: false, amplifier: weStrength })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[r=30,tag=vexed] remove vexed")
                    }, 2)
                }
            }
        }

        //Explosion Spells
        if (item?.typeId == "magicraft:spell_explosion") {
            if (Mana <= 30) {
                player.startItemCooldown("magicraft:attack_spells", 300);
                let strength = 0.5;

                if (item?.getDynamicProperty("enhanced") == true) {
                    strength = 0.8
                }
                else if (item?.getDynamicProperty("enhanced") != true) {
                    strength = 0.5
                }

                if (player.isSneaking == true) {
                    if (player?.getEntitiesFromViewDirection().length != 0) {
                        const getEntity = player.getEntitiesFromViewDirection().pop().entity

                        getEntity.addEffect("levitation", 100, { showParticles: false, amplifier: 0 })
                        getEntity.addEffect("slowness", 120, { showParticles: false, amplifier: 255 })
                        getEntity.addTag("vexed")
                        system.runTimeout(() => {
                            player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                                entity.dimension.createExplosion(entity.location, 1, { allowUnderwater: true, breaksBlocks: false, causesFire: false })
                            })
                        }, 100)
                        system.runTimeout(() => {
                            getEntity.removeTag("vexed")
                        }, 101)



                    }
                    else if (player?.getEntitiesFromViewDirection().length == 0) {
                        return;
                    }
                }
                else if (player.isSneaking == false) {
                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.addEffect("levitation", 100, { showParticles: false, amplifier: 0 })
                        entity.addEffect("slowness", 120, { showParticles: false, amplifier: 255 })
                    })
                    system.runTimeout(() => {
                        player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                            entity.dimension.createExplosion(entity.location, strength, { allowUnderwater: true, breaksBlocks: false, causesFire: false })
                        })
                    }, 100)
                    system.runTimeout(() => {
                        player.runCommand("tag @e[tag=vexed] remove vexed")
                    }, 101)
                    player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                }
            }
        }

        //Custom spells
        if (item?.typeId == "magicraft:spell_custom") {
            let effect = "none"
            let duration = 0
            let amplifier = 0
            let cooldown = 0
            let mode = "none"
            let manual

            //Effect definitions provided by dynamic properties
            if (item?.getDynamicProperty("effect") == "Strength") {
                effect = "strength"
                duration = 600
                amplifier = 0
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Weakness") {
                effect = "weakness"
                duration = 600
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Speed") {
                effect = "speed"
                duration = 300
                amplifier = 0
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Slowness") {
                effect = "slowness"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Poison") {
                effect = "poison"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Wither") {
                effect = "wither"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Regeneration") {
                effect = "regeneration"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Absorption") {
                effect = "absorption"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Infested") {
                effect = "infested"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Oozing") {
                effect = "oozing"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Weaving") {
                effect = "weaving"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Resistance") {
                effect = "resistance"
                duration = 1200
                amplifier = 1
                cooldown = 1800
            }
            else if (item?.getDynamicProperty("effect") == "Fire Protection") {
                effect = "fire_protection"
                duration = 1200
                amplifier = 1
                cooldown = 1800
            }
            else if (item?.getDynamicProperty("effect") == "Night Vision") {
                effect = "night_vision"
                duration = 1200
                amplifier = 1
                cooldown = 1800
            }
            else if (item?.getDynamicProperty("effect") == "Blindness") {
                effect = "blindness"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Darkness") {
                effect = "darkness"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Conduit Power") {
                effect = "conduit_power"
                duration = 1200
                amplifier = 1
                cooldown = 1800
            }
            else if (item?.getDynamicProperty("effect") == "Levitation") {
                effect = "levitation"
                duration = 200
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Slow Falling") {
                effect = "slow_falling"
                duration = 300
                amplifier = 1
                cooldown = 600
            }
            else if (item?.getDynamicProperty("effect") == "Water Breathing") {
                effect = "water_breathing"
                duration = 1200
                amplifier = 1
                cooldown = 1800
            }

            //Personal or radial definition
            if (item?.getDynamicProperty("type") == "personal") {
                mode = "personal"
            }
            else if (item?.getDynamicProperty("type") == "radial") {
                mode = "radial"
            }

            //Does the custom spell have a manual mode?
            if (mode == "radial" && item.getDynamicProperty("manual") == true) {
                manual = true
            }
            else if (mode == "radial" && item.getDynamicProperty("manual") == false) {
                manual = false
            }

            if (mode == "personal") {
                player.addEffect(effect, duration, { showParticles: false, amplifier: amplifier })
                player.startItemCooldown("magicraft:custom_spell", cooldown)
            }
            else if (mode == "radial") {
                if (manual == true) {
                    if (player.isSneaking == true) {
                        if (player?.getEntitiesFromViewDirection().length != 0) {
                            const getEntity = player.getEntitiesFromViewDirection().pop().entity

                            getEntity.addEffect(effect, duration, { showParticles: true, amplifier: amplifier + 1 })
                            getEntity.runCommand("damage @s 0 magic entity " + player.name)
                            getEntity.addTag("vexed")
                            system.runTimeout(() => {
                                getEntity.removeTag("vexed")
                            }, 2)
                        }
                        else if (player?.getEntitiesFromViewDirection().length == 0) {
                            return;
                        }
                    }
                }

                if (player.isSneaking == false) {
                    if (item?.getDynamicProperty("radial") != true) {
                        player.runCommand("tag @e[family=monster,r=15] add vexed")
                        player.runCommand("tag @e[r=15,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
                        player.dimension.spawnParticle("magicraft:spell_particle_enhanced", player.location)
                    }
                    player.dimension.getEntities({ tags: ["vexed"] }).forEach((entity) => {
                        entity.runCommand("damage @s 0 magic entity " + player.name)
                        entity.addEffect(effect, duration, { showParticles: false, amplifier: amplifier })
                    })
                    system.runTimeout(() => {
                        player.runCommand("tag @e[r=30,tag=vexed] remove vexed")
                    }, 2)
                }
            }
        }
    }
}

function staves() {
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

function attackStaves() {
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

function scrolls() {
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

function spawnLoot() {
    for (const player of world.getPlayers()) {
        const coal = new ItemStack("minecraft:coal", Math.min(32, (player.level / 2)))
        const stick = new ItemStack("minecraft:stick", Math.min(32, (player.level / 2)))
        const iron = new ItemStack("minecraft:iron_ingot", Math.min(24, (player.level / 2)))
        const copper = new ItemStack("minecraft:copper_ingot", Math.min(32, (player.level / 2)))
        const obsidian = new ItemStack("minecraft:obsidian", Math.min(5, (player.level / 2)))
        const diamond = new ItemStack("minecraft:diamond", Math.min(8, (player.level / 2)))
        const steak = new ItemStack("minecraft:cooked_beef", Math.min(12, (player.level / 2)))

        if (player.getDynamicProperty("questReward") == "lowTier") {
            player.dimension.spawnItem(coal, player.location)
            player.dimension.spawnItem(stick, player.location)
            player.dimension.spawnItem(steak, player.location)
            player.addLevels(2)
            player.setDynamicProperty("questRewards", "none")
        }
        if (player.getDynamicProperty("questReward") == "midTier") {
            player.dimension.spawnItem(copper, player.location)
            player.dimension.spawnItem(iron, player.location)
            player.dimension.spawnItem(coal, player.location)
            player.dimension.spawnItem(steak, player.location)
            player.setDynamicProperty("questRewards", "none")
            player.addLevels(player.level / 5)
        }
        if (player.getDynamicProperty("questReward") == "highTier") {
            player.dimension.spawnItem(obsidian, player.location)
            player.dimension.spawnItem(iron, player.location)
            player.dimension.spawnItem(diamond, player.location)
            player.dimension.spawnItem(steak, player.location)
            player.addLevels(player.level / 2)
            player.setDynamicProperty("questRewards", "none")
        }
    }
}

/**
* @param {number} payAmount
* @param {string | import("@minecraft/server").ItemType} item
* @param {Player} player
* @param {string} itemName
* @param {string | import("@minecraft/server").ItemType} reward
* @param {boolean} requireBlood
* @param {string} rewardName
*/
function spellbookPayment(payAmount, item, itemName, reward, rewardName, requireBlood, player) {
    const inv = player.getComponent("inventory").container
    let paid = false;

    for (let i = 0; i < inv.size; i++) {
        const itemSlot = inv.getItem(i);
        if (itemSlot?.typeId == item && paid == false) {
            if (itemSlot.amount >= payAmount) {
                if (itemSlot.amount > payAmount) {
                    const newItem = new ItemStack(item, itemSlot.amount - payAmount);
                    const rewardItem = new ItemStack(reward, 1);
                    inv.setItem(i, newItem)
                    inv.setItem(player.selectedSlotIndex, rewardItem)
                    player.playSound("block.enchanting_table.use")
                }
                else {
                    const rewardItem = new ItemStack(reward, 1);
                    inv.setItem(i, null)
                    inv.setItem(player.selectedSlotIndex, rewardItem)
                    player.playSound("block.enchanting_table.use")
                }
                paid = true
                player.sendMessage("Succesfully purchased " + rewardName + "! Removed " + payAmount + " " + itemName + "(s)!");
                if (requireBlood == true) {
                    player.getComponent("health").setCurrentValue(player?.getComponent("health").currentValue - 6)
                    player.playSound("damage.thorns")
                }
            }
            else if (itemSlot.amount < payAmount) {
                player.sendMessage("You can't afford this! You need " + (payAmount - itemSlot.amount) + " more " + itemName + "(s).");
                break;
            }
        }
        else if (i == (inv.size - 1) && itemSlot?.typeId != item && paid == false) {
            player.sendMessage("You're missing " + itemName + "(s)!");
            break;
        }
    }
}

/**
* @param {number} payAmount
* @param {string | import("@minecraft/server").ItemType} item
* @param {Player} player
* @param {string} itemName
* @param {string | import("@minecraft/server").ItemType} reward
* @param {boolean} requireBlood
* @param {string} rewardName
*/
function spellbookUI(payAmount, item, itemName, reward, rewardName, requireBlood, player) {
    if (requireBlood == false) {
        const form = new ActionFormData()
            .title("§l§mPerform a Ritual")
            .body("§hYou see visions of an ancient being as you set the book upon the altar.\nIt calls out to you...\n\n§l§m" + player.name + "... Do you accept my offer...?\n\n§l§hRequires " + payAmount + " " + itemName)
            .button("§l§mI accept...")
            .button("§l§mI decline your offer.")
        form.show(player).then(formData => {
            if (formData.selection == 0) {
                spellbookPayment(payAmount, item, itemName, reward, rewardName, requireBlood, player)
            }
            else if (formData.selection == 1) {
                player.sendMessage("§l§m§kPresence §r§l§m awaits your return...")
            }
        })
    }
    if (requireBlood == true) {
        const form = new ActionFormData()
            .title("§l§mPerform a Ritual")
            .body("§hYou see visions of an ancient being as you set the book upon the altar.\nIt calls out to you...\n\n§l§m" + player.name + "... Do you accept my offer...?\n\n§l§mRequires a blood sacrifice (3 hearts)\n§l§hRequires " + payAmount + " " + itemName)
            .button("§l§mI accept...")
            .button("§l§mI decline your offer.")
        form.show(player).then(formData => {
            if (formData.selection == 0) {
                spellbookPayment(payAmount, item, itemName, reward, rewardName, requireBlood, player)
            }
            else if (formData.selection == 1) {
                player.sendMessage("§l§m§kPresence §r§l§m awaits your return...")
            }
        })
    }
}
