import { world, system } from "@minecraft/server"
import { regenMana, showMana, amulets, starFragment } from "../functions/alwaysRunning"
const Version = "1.6.0"

world.afterEvents.playerSpawn.subscribe((event) => {
    const player = event.player;
    const version = player.getDynamicProperty("version");

    //Run functions on spawn & set player's mana
    player.setDynamicProperty("mana", 30);
    system.run(showMana);
    system.run(regenMana);
    system.run(amulets);
    system.run(starFragment);

    system.runTimeout((event) => {
        //Clears alcoholism for player
        if (player.getDynamicProperty("drunkness") != undefined) {
            player.setDynamicProperty("drunkness", undefined);
            player.runCommand("effect @s clear")
            player.sendMessage("You no longer have alcohol in your system.");
        }
    }, 1);

    if (version != Version) {
        player.setDynamicProperty("version", Version);
        player.dimension.spawnItem(
            new ItemStack("magicraft:changelog"),
            player.location
        );
    } else {
        return;
    }
});