import { Player, ItemStack } from "@minecraft/server"
import { ActionFormData } from "@minecraft/server-ui"

/**
* @param {number} payAmount
* @param {string | import("@minecraft/server").ItemType} item
* @param {Player} player
* @param {string} itemName
* @param {string | import("@minecraft/server").ItemType} reward
* @param {boolean} requireBlood
* @param {string} rewardName
*/

export function spellbookPayment(
    payAmount,
    item,
    itemName,
    reward,
    rewardName,
    requireBlood,
    player
) {
    const inv = player.getComponent("inventory").container;
    let paid = false;

    for (let i = 0; i < inv.size; i++) {
        const itemSlot = inv.getItem(i);
        if (itemSlot?.typeId == item && paid == false) {
            if (itemSlot.amount >= payAmount) {
                if (itemSlot.amount > payAmount) {
                    const newItem = new ItemStack(item, itemSlot.amount - payAmount);
                    const rewardItem = new ItemStack(reward, 1);
                    inv.setItem(i, newItem);
                    inv.setItem(player.selectedSlotIndex, rewardItem);
                    player.playSound("block.enchanting_table.use");
                } else {
                    const rewardItem = new ItemStack(reward, 1);
                    inv.setItem(i, null);
                    inv.setItem(player.selectedSlotIndex, rewardItem);
                    player.playSound("block.enchanting_table.use");
                }
                paid = true;
                player.sendMessage(
                    "Succesfully purchased " +
                    rewardName +
                    "! Removed " +
                    payAmount +
                    " " +
                    itemName +
                    "(s)!"
                );
                if (requireBlood == true) {
                    player
                        .getComponent("health")
                        .setCurrentValue(player?.getComponent("health").currentValue - 6);
                    player.playSound("damage.thorns");
                }
            } else if (itemSlot.amount < payAmount) {
                player.sendMessage(
                    "You can't afford this! You need " +
                    (payAmount - itemSlot.amount) +
                    " more " +
                    itemName +
                    "(s)."
                );
                break;
            }
        } else if (i == inv.size - 1 && itemSlot?.typeId != item && paid == false) {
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
export function spellbookUI(
    payAmount,
    item,
    itemName,
    reward,
    rewardName,
    requireBlood,
    player
) {
    if (requireBlood == false) {
        const form = new ActionFormData()
            .title("§l§mPerform a Ritual")
            .body(
                "§hYou see visions of an ancient being as you set the book upon the altar.\nIt calls out to you...\n\n§l§m" +
                player.name +
                "... Do you accept my offer...?\n\n§l§hRequires " +
                payAmount +
                " " +
                itemName
            )
            .button("§l§mI accept...")
            .button("§l§mI decline your offer.");
        form.show(player).then((formData) => {
            if (formData.selection == 0) {
                spellbookPayment(
                    payAmount,
                    item,
                    itemName,
                    reward,
                    rewardName,
                    requireBlood,
                    player
                );
            } else if (formData.selection == 1) {
                player.sendMessage("§l§m§kPresence §r§l§m awaits your return...");
            }
        });
    }
    if (requireBlood == true) {
        const form = new ActionFormData()
            .title("§l§mPerform a Ritual")
            .body(
                "§hYou see visions of an ancient being as you set the book upon the altar.\nIt calls out to you...\n\n§l§m" +
                player.name +
                "... Do you accept my offer...?\n\n§l§mRequires a blood sacrifice (3 hearts)\n§l§hRequires " +
                payAmount +
                " " +
                itemName
            )
            .button("§l§mI accept...")
            .button("§l§mI decline your offer.");
        form.show(player).then((formData) => {
            if (formData.selection == 0) {
                spellbookPayment(
                    payAmount,
                    item,
                    itemName,
                    reward,
                    rewardName,
                    requireBlood,
                    player
                );
            } else if (formData.selection == 1) {
                player.sendMessage("§l§m§kPresence §r§l§m awaits your return...");
            }
        });
    }
}
