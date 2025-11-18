export function spawnLoot() {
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