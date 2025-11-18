import { world, system, ItemStack, Player, Entity } from "@minecraft/server";
import {
  ModalFormData,
  ActionFormData,
  MessageFormData,
} from "@minecraft/server-ui";
import "./afterEvents/entityHurt";
import "./afterEvents/projectileHitEntity";
import "./afterEvents/itemStopUse";
import "./afterEvents/itemReleaseUse";
import "./afterEvents/itemStartUse";
import "./afterEvents/itemUseOn";
import "./afterEvents/playerSpawn";
import "./afterEvents/itemUse";
import "./afterEvents/effectAdd";
import "./afterEvents/entityDie";
import "./afterEvents/itemCompleteUse";
import {
  regenMana,
  showMana,
  amulets,
  starFragment,
} from "./functions/alwaysRunning";

export let Mana;
export const Version = "1.6.0"; //Current MagiCraft version. Decides if a changelog will spawn for the player.

console.warn("Succesfully Loaded Script");

system.run(showMana);
system.run(regenMana);
system.run(amulets);
system.run(starFragment);
