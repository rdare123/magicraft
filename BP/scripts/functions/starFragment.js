export function starFragment() {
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