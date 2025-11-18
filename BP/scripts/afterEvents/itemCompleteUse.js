import { world, system } from "@minecraft/server"

world.afterEvents.itemCompleteUse.subscribe((event) => {
    const source = event.source;
    const item = event.itemStack;
    const dur = event.useDuration;

    //Experience potions
    if (item.typeId == "magicraft:potion_experience" && dur == 0) {
        source.addEffect("blindness", 600, { showParticles: true, amplifier: 0 });
        source.addExperience(Math.max(1, source.totalXpNeededForNextLevel * 0.15));
        source.playSound("random.levelup");
    }

    //Alcoholic beverages
    if (item.typeId == "magicraft:alcoholic_beverage" && dur == 0) {
        const chance = Math.random();

        //Player becomes more "drunk"
        if (source.getDynamicProperty("drunkness") == undefined) {
            source.setDynamicProperty("drunkness", 0);

            //Alcohol fades from players' systems over time
            system.runInterval(() => {
                const intervalRunIdentifier = Math.floor(Math.random() * 10000);

                if (
                    source.getDynamicProperty("drunkness") >= 0 ||
                    source.getDynamicProperty("drunkness") == undefined
                ) {
                    if (source.getDynamicProperty("drunkness") >= 1) {
                        source.setDynamicProperty(
                            "drunkness",
                            source.getDynamicProperty("drunkness") - 1
                        );
                        source.sendMessage(
                            "§7The alcohol you drank is slowly leaving your system. You shouldn't drink any more alcohol."
                        );
                        if (chance <= 0.25) {
                            source.addEffect("nausea", 200);
                            source.sendMessage("§7You feel the effects of the alcohol.");
                        }
                    } else if (source.getDynamicProperty("drunkness") == 0) {
                        source.setDynamicProperty("drunkness", undefined);
                        source.sendMessage(
                            "§7You no longer have alcohol in your system! It's safe to drink again."
                        );
                        system.clearRun(intervalRunIdentifier);
                    } else if (source.getDynamicProperty("drunkness") == undefined) {
                        system.clearRun(intervalRunIdentifier);
                    }
                }
            }, Math.floor(Math.random() * 10000));
        } else if (source.getDynamicProperty("drunkness") != undefined) {
            source.setDynamicProperty(
                "drunkness",
                source.getDynamicProperty("drunkness") + 1
            );

            if (source.getDynamicProperty("drunkness") == 1) {
                source.addEffect("blindness", 1800, {
                    showParticles: true,
                    amplifier: 0,
                });
            } else if (source.getDynamicProperty("drunkness") == 2) {
                source.addEffect("hunger", 1800, { showParticles: true, amplifier: 0 });
            } else if (source.getDynamicProperty("drunkness") == 3) {
                source.addEffect("poison", 1800, { showParticles: true, amplifier: 0 });
                source.sendMessage("§7You have alcohol poisoning!");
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
            source.addEffect("nausea", 300, { showParticles: true, amplifier: 0 });
        }

        //Positive "highs" from drinking
        if (chance <= 0.1) {
            drunkEffect("strength")
        }
        if (chance > 0.1 && chance <= 0.2) {
            drunkEffect("jump_boost")
        }
        if (chance > 0.2 && chance <= 0.3) {
            drunkEffect("resistance")
        }
        if (chance > 0.3 && chance <= 0.4) {
            drunkEffect("invisibility")
        }
        if (chance > 0.4 && chance <= 0.5) {
            drunkEffect("absorption")
        }
        if (chance > 0.5 && chance <= 0.6) {
            drunkEffect("resistance")
        }
        if (chance > 0.6 && chance <= 0.7) {
            drunkEffect("slow_falling")
        }
        if (chance > 0.7 && chance <= 0.8) {
            drunkEffect("haste")
        }
        if (chance > 0.8 && chance <= 0.9) {
            drunkEffect("speed")
        }
        if (chance > 0.9) {
            drunkEffect("regeneration")
        }
    }
});

/**
* @param {string} effect
*/
function drunkEffect(effect) {
    source.addEffect(effect, 900, { showParticles: true, amplifier: 1 });
}