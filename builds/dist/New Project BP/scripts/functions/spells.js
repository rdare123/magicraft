import { world, system } from "@minecraft/server"

export function spells() {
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
                        player.dimension.spawnParticle("magicraft:spell_particle", player.location)
                    }
                    else if (item?.getDynamicProperty("radial") == true) {
                        player.runCommand("tag @e[family=monster,r=25] add vexed")
                        player.runCommand("tag @e[r=25,tag=hostile] add vexed")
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
                    /*player.runCommand("execute at @e[r=15,tag=hostile] run summon lightning_bolt ~ ~ ~")
                    player.runCommand("damage @e[r=15,tag=hostile] 5 magic entity " + player.name)
                    player.runCommand("execute at @e[family=monster,r=15] run summon lightning_bolt ~ ~ ~")
                    player.runCommand("damage @e[family=monster,r=15] 5 magic entity " + player.name)
                    player.dimension.spawnParticle("magicraft:spell_particle", player.location)*/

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