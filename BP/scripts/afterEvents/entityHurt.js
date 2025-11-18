import { world, Player, Entity } from "@minecraft/server";

world.afterEvents.entityHurt.subscribe((event) => {
  const source = event.damageSource;
  const target = event.hurtEntity;
  const damage = event.damage / 5;

  if (source.damagingEntity instanceof Player) {
    const player = source.damagingEntity;
    const item = player?.getComponent("equippable").getEquipment("Mainhand");
    const head = player?.getComponent("equippable").getEquipment("Head");
    const chest = player?.getComponent("equippable").getEquipment("Chest");
    const legs = player?.getComponent("equippable").getEquipment("Legs");
    const feet = player?.getComponent("equippable").getEquipment("Feet");
    const inv = player?.getComponent("inventory").container;
    let Mana = player.getDynamicProperty("mana");

    //Display health of entities if under 50 total health
    if (target?.hasComponent("health")) {
      if (
        target.getComponent("minecraft:health").effectiveMax <= 50 &&
        source.damagingEntity == player &&
        !(
          item?.hasTag("magicraft:is_spell") ||
          item?.hasTag("magicraft:is_staff") ||
          item?.hasTag("magicraft:is_attack_staff") ||
          item?.typeId == "magicraft:moonlight_sword"
        )
      ) {
        const health = "|".repeat(
          target.getComponent("minecraft:health").currentValue.toFixed(0)
        );
        const whitespace = "|".repeat(
          target.getComponent("minecraft:health").effectiveMax.toFixed(0) -
          target.getComponent("minecraft:health").currentValue.toFixed(0)
        );
        const mana = "|".repeat(Mana);
        const whitespace2 = "|".repeat(30 - Mana);
        const entityName =
          target.typeId
            .split(":")
            .pop()
            .replace("_", " ")
            .charAt(0)
            .toUpperCase() +
          target.typeId.split(":").pop().replace("_", " ").slice(1);

        player.onScreenDisplay.setActionBar(
          entityName + ":\n[§c" + health + "§r" + whitespace + "]"
        );
      }
    }

    //Restore mana when using mythril
    if (item?.getComponent("enchantable")) {
      if (
        item?.getComponent("enchantable").getEnchantment("mending") &&
        item?.hasTag("magicraft:is_mythril") &&
        (source.cause == "entityAttack" || source.cause == "contact") &&
        source.damagingEntity == player
      ) {
        player.setDynamicProperty("mana", (Mana += 1));
        if (Mana > 30) {
          Mana = 30;
        }
      }
    }

    //Weapon cooldown & sweeping attacks
    if (
      item?.hasTag("magicraft:is_saber") === true &&
      source.cause === "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 12, { showParticles: false, amplifier: 2 });
      if (
        target.location.y <= player.location.y + 2 &&
        player.isOnGround == true &&
        player.isSprinting == false
      ) {
        target.addTag("target");
        target.runCommand(
          "damage @e[tag=!target,name=!" +
          player.name +
          ",r=1.75] " +
          damage.toFixed(0) +
          " contact entity @p"
        );
        target.runCommand("particle magicraft:sweep_1 ~ ~ ~");
        target.removeTag("target");
      }
    }
    if (
      item?.hasTag("magicraft:is_scythe") === true &&
      source.cause === "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 15, { showParticles: false, amplifier: 2 });

      //Pulling enemies closer to the player with a scythe
      target.applyKnockback(
        -player.getViewDirection().x,
        -player.getViewDirection().z,
        (player.location.x + player.location.y) /
        (target.location.x + target.location.y) /
        2,
        0.25
      );
      target.addEffect("slowness", 20, {
        showParticles: false,
        amplifier: 200,
      });

      if (
        target.location.y <= player.location.y + 2 &&
        player.isOnGround == true &&
        player.isSprinting == false
      ) {
        target.addTag("target");
        target.runCommand(
          "damage @e[tag=!target,name=!" +
          player.name +
          ",r=1.95] " +
          damage.toFixed(0) * 2 +
          " contact entity @p"
        );
        target.runCommand("particle magicraft:sweep_1 ~ ~ ~");
        target.dimension
          .getEntities({
            excludeTags: ["target"],
            maxDistance: 1.95,
            location: target.location,
            families: ["mob"],
          })
          .forEach((entity) => {
            entity.applyKnockback(
              -player.getViewDirection().x,
              -player.getViewDirection().z,
              (player.location.x + player.location.y) /
              (target.location.x + target.location.y) /
              2,
              0.25
            );
            target.addEffect("slowness", 20, {
              showParticles: false,
              amplifier: 200,
            });
          });
        target.removeTag("target");
      }
    } else if (
      (item?.hasTag("minecraft:is_sword") == true ||
        item?.hasTag("magicraft:is_runeblade") == true) &&
      source.cause == "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 15, { showParticles: false, amplifier: 2 });
    } else if (
      item?.hasTag("minecraft:is_axe") == true &&
      source.cause == "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 24, { showParticles: false, amplifier: 2 });
    } else if (
      item?.hasTag("magicraft:is_battleaxe") == true &&
      source.cause == "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 29, { showParticles: false, amplifier: 4 });
      player.addEffect("slowness", 29, { showParticles: false, amplifier: 0 });
    } else if (
      item?.hasTag("magicraft:is_greatsword") == true &&
      source.cause == "entityAttack" &&
      source.damagingEntity == player
    ) {
      player.addEffect("weakness", 24, { showParticles: false, amplifier: 3 });
      player.addEffect("slowness", 24, { showParticles: false, amplifier: 0 });
    }

    //Tools with "Sharpened" property deal one extra damage
    if (
      source.cause == "entityAttack" &&
      item?.getDynamicProperty("sharpened") == true &&
      target.hasComponent("minecraft:health")
    ) {
      if (target.getComponent("minecraft:health").currentValue > 0) {
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
            }
          }
        }, 30);
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
            }
          }
        }, 60);
      } else {
        return;
      }
    }

    //Tools with "Vampiric" property heal the player
    if (
      (source.cause == "entityAttack" || source.cause == "contact") &&
      item?.getDynamicProperty("vampiric") == true &&
      target.hasComponent("minecraft:health")
    ) {
      player
        ?.getComponent("minecraft:health")
        .setCurrentValue(
          Math.max(
            1,
            player?.getComponent("minecraft:health").currentValue + damage
          )
        );
    }

    //Tools with "Weighted" property slow down the hit mob
    if (
      (source.cause == "entityAttack" || source.cause == "contact") &&
      item?.getDynamicProperty("weighted") == true &&
      target.hasComponent("minecraft:health")
    ) {
      target.addEffect("slowness", 40, { showParticles: false, amplifier: 2 });
    }

    //Tools with "Inflicted" property poison the hit mob
    if (
      (source.cause == "entityAttack" || source.cause == "contact") &&
      item?.getDynamicProperty("inflicted") == true &&
      target.hasComponent("minecraft:health")
    ) {
      const chance = Math.random();

      if (chance > 0.85) {
        target.addEffect("poison", 40, { showParticles: true, amplifier: 1 });
      } else {
        return;
      }
    }

    //Soulbound scythes drain life
    if (
      (source.cause == "entityAttack" || source.cause == "contact") &&
      item?.getDynamicProperty("soulbound") == true &&
      target.hasComponent("minecraft:health")
    ) {
      player.playSound("block.end_portal_frame.fill", { pitch: 0.2 });

      if (target.getComponent("minecraft:health").currentValue > 0) {
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
              player
                ?.getComponent("minecraft:health")
                .setCurrentValue(
                  Math.max(
                    1,
                    player?.getComponent("minecraft:health").currentValue + 1
                  )
                );
            }
          }
        }, 40);
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
              player
                ?.getComponent("minecraft:health")
                .setCurrentValue(
                  Math.max(
                    1,
                    player?.getComponent("minecraft:health").currentValue + 1
                  )
                );
            }
          }
        }, 60);
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
              player
                ?.getComponent("minecraft:health")
                .setCurrentValue(
                  Math.max(
                    1,
                    player?.getComponent("minecraft:health").currentValue + 1
                  )
                );
            }
          }
        }, 80);
        system.runTimeout(() => {
          if (target.hasComponent("minecraft:health")) {
            if (target.getComponent("minecraft:health").currentValue > 0) {
              target.applyDamage(1);
              player
                ?.getComponent("minecraft:health")
                .setCurrentValue(
                  Math.max(
                    1,
                    player?.getComponent("minecraft:health").currentValue + 1
                  )
                );
            }
          }
        }, 100);
      } else {
        return;
      }
    }

    //Moonlight Greatsword damage
    if (
      item?.typeId == "magicraft:moonlight_sword" &&
      source.cause === "entityAttack"
    ) {
      player.addEffect("weakness", 18, { showParticles: false, amplifier: 2 });
      target.dimension.spawnParticle(
        "magicraft:moonlight_particle",
        target.location
      );
      if (player.isSprinting == false) {
        player.playSound("item.trident.return", { pitch: 0.2 });
        target.addTag("target");
        target.runCommand("damage @e[r=3,type=!player] 5 magic");
        target.removeTag("target");
      }
    }

    //Runeblade with "Insight" rune gains XP
    if (
      item?.typeId == "magicraft:runeblade" &&
      source.cause == "entityAttack" &&
      item?.getDynamicProperty("rune") == "insight"
    ) {
      player?.addExperience(
        Math.floor(1, player.totalXpNeededForNextLevel * 0.01)
      );
      player.playSound("random.levelup", { volume: 0.25 });
    }

    //Runeblade with "Rift" teleports closer to mobs
    if (
      item?.typeId == "magicraft:runeblade" &&
      source.cause == "entityAttack" &&
      item?.getDynamicProperty("rune") == "rift"
    ) {
      const chance = Math.random();

      if (chance <= 0.25) {
        player.teleport(target.location);
        player.playSound("mob.endermen.portal");
        player.addEffect("resistance", 15, {
          showParticles: false,
          amplifier: 255,
        });
        target.applyKnockback(
          player.getViewDirection().x,
          player.getViewDirection().z,
          0.5,
          0.25
        );
      }
    }

    //Runeblade with "Warding" gives absorption for 5 seconds
    if (
      item?.typeId == "magicraft:runeblade" &&
      source.cause == "entityAttack" &&
      item?.getDynamicProperty("rune") == "ward"
    ) {
      const chance = Math.random();

      if (chance <= 0.5) {
        player.addEffect("absorption", 100, {
          showParticles: false,
          amplifier: 1,
        });
        player.playSound("block.end_portal_frame.fill", { pitch: 1.7 });
      }
    }

    //Hitting a mob using the animal net "traps" them
    if (item?.typeId == "magicraft:animal_trap") {
      if (
        target.typeId == "minecraft:cow" ||
        target.typeId == "minecraft:chicken" ||
        target.typeId == "minecraft:pig" ||
        target.typeId == "minecraft:sheep"
      ) {
        if (
          item?.typeId == "magicraft:animal_trap" &&
          item?.getDynamicProperty("entity") == undefined &&
          target.getComponent("minecraft:health").currentValue > 1 &&
          target.hasComponent("minecraft:is_baby") != false
        ) {
          item?.setDynamicProperty("entity", target.typeId);
          item?.setDynamicProperty(
            "health",
            target.getComponent("minecraft:health").currentValue
          );
          item?.setDynamicProperty("baby", true);

          item?.setLore([
            "§7" + item?.getDynamicProperty("entity"),
            "§7" + (item?.getDynamicProperty("health") + 1) + " health",
          ]);

          target.remove();
          inv.setItem(player.selectedSlotIndex, item);
        } else if (
          item?.typeId == "magicraft:animal_trap" &&
          item?.getDynamicProperty("entity") == undefined &&
          target.getComponent("minecraft:health").currentValue > 1 &&
          target.hasComponent("minecraft:is_baby") == false
        ) {
          item?.setDynamicProperty("entity", target.typeId);
          item?.setDynamicProperty(
            "health",
            target.getComponent("minecraft:health").currentValue
          );
          item?.setDynamicProperty("baby", false);

          item?.setLore([
            "§7" + item?.getDynamicProperty("entity"),
            "§7" + (item?.getDynamicProperty("health") + 1) + " health",
          ]);

          target.remove();
          inv.setItem(player.selectedSlotIndex, item);
        }
      } else if (
        !(
          target.typeId == "minecraft:cow" ||
          target.typeId == "minecraft:chicken" ||
          target.typeId == "minecraft:pig" ||
          target.typeId == "minecraft:sheep"
        )
      ) {
        player.sendMessage(
          "You can only trap cows, chickens, pigs, and sheep!"
        );
      }
    }
  }

  if (target instanceof Player) {
    const player = event.hurtEntity;
    const item = player?.getComponent("equippable").getEquipment("Mainhand");
    const offhand = player?.getComponent("equippable").getEquipment("Offhand");
    const chance = Math.random();

    if (
      source.cause == "magic" &&
      (offhand?.typeId == "magicraft:totem_counterspell" ||
        item?.typeId == "magicraft:totem_counterspell") &&
      chance > 0.5 &&
      event.damage > 0
    ) {
      player
        .getComponent("health")
        .setCurrentValue(
          Math.max(
            1,
            player?.getComponent("minecraft:health").currentValue +
            event.damage / 2
          )
        );
      player?.sendMessage(
        "You've reduced the damage dealt by your opponent's magic attack!"
      );
    }

    if (source.damagingEntity instanceof Entity) {
      const entity = source.damagingEntity;

      if (
        entity.hasComponent("minecraft:health") &&
        entity.getComponent("minecraft:type_family").hasTypeFamily("monster") ==
        false &&
        entity.typeId != "minecraft:player"
      ) {
        entity.addTag("hostile");
      }

      if (
        entity.typeId == "minecraft:zombie" ||
        entity.typeId == "minecraft:husk" ||
        entity.typeId == "minecraft:drowned"
      ) {
        const chance = Math.random();

        if (chance > 0.85 && source.cause == "entityAttack") {
          player.addEffect("poison", 60, {
            showParticles: false,
            amplifier: 1,
          });
        }
      }
    }
  }

  //Fall damage causes slowness
  if (
    source.cause == "fall" &&
    event.damage >= 5 &&
    event.damage < 10 &&
    target.hasComponent("health")
  ) {
    target.addEffect("slowness", 100, { showParticles: false, amplifier: 1 });
  } else if (
    source.cause == "fall" &&
    event.damage >= 10 &&
    target.hasComponent("health")
  ) {
    target.addEffect("slowness", 100, { showParticles: false, amplifier: 1 });
    target.addEffect("mining_fatigue", 100, {
      showParticles: false,
      amplifier: 1,
    });
  }
});
