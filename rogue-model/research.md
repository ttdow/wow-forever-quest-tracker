# Level-29 Combat Rogue model: research and validation plan

Initial research began November 11, 2026. The browser prototype estimates damage under the assumptions below.

## Browser prototype

The simulator loads the level 60 preset from `character.json`. The selected level determines rank availability and the level used by the armour formula. The target is assumed to be the same level. Equipped Gear supplies weapon damage, speed and skill. Custom weapons use the values from their item tooltip. Sinister Strike uses provisional Classic normalization of 1.7 seconds for daggers and 2.4 seconds for other one-handed weapons.

| Sinister Strike rank | Required level | Bonus damage |
| --- | ---: | ---: |
| [I](https://www.wowhead.com/forever/spell=1752/sinister-strike) | 1 | 3 |
| [II](https://www.wowhead.com/forever/spell=1757/sinister-strike) | 6 | 6 |
| [III](https://www.wowhead.com/forever/spell=1758/sinister-strike) | 14 | 10 |
| [IV](https://www.wowhead.com/forever/spell=1759/sinister-strike) | 22 | 15 |
| [V](https://www.wowhead.com/forever/spell=1760/sinister-strike) | 30 | 22 |
| [VI](https://www.wowhead.com/forever/spell=8621/sinister-strike) | 38 | 33 |
| [VII](https://www.wowhead.com/forever/spell=11293/sinister-strike) | 46 | 52 |
| [VIII](https://www.wowhead.com/forever/spell=11294/sinister-strike) | 54 | 68 |

Forever spell tooltips show 45 base Energy across all eight ranks. The default build applies the 2/2 Efficient Strikes discount of 5 Energy and the 3/3 Aggression bonus of 15%. The Rogue talents panel can change both ranks.

The simulator defaults to an equal-level NPC and capped base weapon skills. Set target Defense and base skill by weapon type in Simulator. The Classic-style table uses the skill difference for miss, hit suppression, dodge, glancing and skill-based crit adjustments. The equal-level reference at matching skill starts at 24% dual-wield miss, 5% special miss, 5% dodge, and 10% glances on autos with 95% average damage. The model uses a single outcome roll, double damage for ordinary crits, and no blocking or boss aura-based crit suppression. Physical damage uses the reference armour formula `armour / (armour + 400 + 85 * attacker level)`, capped at 75%.

Frontal parry uses the WoWSims Classic estimate pending a controlled Forever measurement. The checked Forever guides describe expertise without providing boss parry rates. The supplied dungeon logs lack a sustained frontal sample against a known level-63 target at a known expertise. Classic single-weapon tests measured 4.97% equal-level parry and 13.97% on +3 targets at capped base skill. The fallback starts at 5% and adds 0.10 percentage points per point of Defense above 5 × Rogue level when the gap is at most 10. For larger gaps it adds 0.60 points per point of Defense, giving 14% at a 15-point gap. Expertise subtracts from frontal parry and rear parry is zero. [Classic measurements](https://github.com/magey/classic-warrior/wiki/Attack-table#test-breakdown-single-weapon) · [WoWSims Classic formula](https://github.com/wowsims/classic/blob/master/sim/core/target.go#L318-L322)

Each rank of Hack and Slash adds 1 percentage point of crit for dagger and fist attacks, or 1 percentage point of extra-swing chance for landed sword and axe attacks from either hand. Sinister Strike inherits the main hand’s bonus and Shank inherits the off hand’s bonus. The December 6 Stratholme log showed off-hand sword auto-attacks and Shank triggering extra swings with a fist weapon in the main hand. The simulator assumes off-hand axes follow the same rule. Extra swings use the main-hand white attack table, leave swing timers alone, and do not chain. Rolls are independent in this approximation, with no proc cooldown.

A main-hand mace applies the chosen Hack and Slash percentage to target armour before mitigation. The reduction applies to both hands and abilities, and applies once with two maces. The tooltip gives 3% per rank, up to 15%. The Hammer and Thrash Blade comparison against Saltwater Snapjaws showed about 4.3% more dagger damage at the same raw damage, equivalent to about 9% less armour in the reference formula. The 5/5 percentage is editable to reproduce either case and scales proportionally at lower ranks. An optional switch, off by default, models the unverified activation from an off-hand mace alone. [Hack and Slash tooltip](https://www.wowhead.com/forever/spell=13960/hack-and-slash)

Dual Wield Specialization sets the off-hand damage multiplier to 50%, 75% or 100% at ranks 0, 1 or 2. Build 1.60.1.71309 raised the talent bonus from 25%/50% to 50%/100% of base off-hand damage. The multiplier applies to off-hand swings and Shank. The Simulator’s damage override can replace it. The level 29 calculations below use 50%. [Build comparison](https://foreverdb.net/article/build-1-60-1-71309-what-changed-in-the-game-files)

The opener starts at full Energy. Sinister Strike fires when the Rogue can afford it and the global cooldown is ready. An avoided strike refunds 80% of its talent-adjusted cost, rounded down to whole Energy. The November 25 Alcaz Prison log supported an 8-Energy net cost on two dodges with a 40-Energy cost. The model extends that rule to misses and parries, which still need direct confirmation. The log is private.

The first auto-attacks occur after one weapon interval. Attacks exactly at the selected end time count. The tool weights possible cast times by probability or samples encounter schedules when timed abilities affect the rotation. It also rolls outcomes and schedules casts in 1,000 repeatable fights to show the middle 90% of results. That range describes fight-to-fight variance under the selected assumptions.

Each weapon can use Instant Poison I–VI, Deadly Poison I–V or no coating. Auto-attacks use the swinging weapon's coating. Sinister Strike, Eviscerate and landed extra swings use the main-hand coating. Shank uses the off-hand coating, consistent with its off-hand strike description. The December 2 and 3 logs show Instant Poison VI immediately after isolated Shank hits. Instant has a 20% chance per eligible landed hit. Its base Nature damage range comes from the Forever tooltip and each proc adds 1% of AP. Poison DPS is estimated before Nature resistance and assumes charges last through the fight. The November 28 Sunken Temple log includes partial resists and critical Instant Poison procs. [Instant I](https://www.wowhead.com/forever/item=6947/instant-poison) · [II](https://www.wowhead.com/forever/item=6949/instant-poison-ii) · [III](https://www.wowhead.com/forever/item=6950/instant-poison-iii) · [IV](https://www.wowhead.com/forever/item=8926/instant-poison-iv) · [V](https://www.wowhead.com/forever/item=8927/instant-poison-v) · [VI](https://www.wowhead.com/forever/item=8928/instant-poison-vi)

Deadly Poison has a 30% application chance and a shared five-stack limit. Base damage per stack per tick is 6, 9, 14, 18 or 23 by rank, plus 0.9% of attack power. The December 4 log shows Rank III ticking at roughly three-second intervals through stack changes, so new applications refresh the 12-second expiry and leave the tick timer running. The model assumes noncritical ticks and uses the highest applied rank's damage when both hands use different ranks. It uses average proc AP, like Crusader, for tick damage. Improved Poisons and Vile Poisons apply to both coatings. Rank V is available for simulation and its recipe is the Handbook of Deadly Poison V. [Deadly IV](https://www.wowhead.com/forever/item=8985/deadly-poison-iv) · [Deadly V](https://www.wowhead.com/forever/item=20844/deadly-poison-v) · [Handbook](https://www.wowhead.com/forever/item=21302/handbook-of-deadly-poison-v) · [Blizzard poison coefficients](https://us.forums.blizzard.com/en/wow/t/wow-forever-beta-development-notes-%E2%80%93-updated-november-2/2360696/9)

Eviscerate can use ranks I–IX. From zero combo points, each landed Sinister Strike awards a point toward the selected threshold of 1–5. If Slice and Dice is disabled or active, the rotation can use Eviscerate at its threshold. With Flawless Execution, Eviscerate costs 20 Energy. It shares the one-second global cooldown and keeps combo points and refunds 16 Energy when avoided, as observed on a dodge in Blackrock Depths. A landed finisher spends all points and rolls 40% to return one with 2/3 Ruthlessness. Eviscerate uses the main-hand special attack table, armour mitigation, and provisional weapon proc rules, including the main-hand poison. Spell rank records for the top ranks are [VIII](https://www.wowhead.com/forever/spell=11300/eviscerate) and [IX](https://www.wowhead.com/forever/spell=31016/eviscerate).

Slice and Dice costs 25 Energy, shares the global cooldown, spends all combo points and can proc Ruthlessness. Rank I at level 10 grants 20% melee attack speed. Rank II at level 42 grants 30%. Base duration is 9, 12, 15, 18 or 21 seconds at 1–5 points. Improved Slice and Dice increases it by 15% per talent rank. The 13.05-second one-point and 17.40-second two-point durations in the Blackrock Depths log agree with 3/3. The encounter rotation refreshes in the final second if it can afford the buff. In the last three seconds it can Eviscerate below the selected cap if it forecasts enough time and Energy to rebuild and refresh without Ruthlessness. Shank gives way when its global cooldown threatens the refresh. The model assumes swing progress carries through haste changes. [Rank I](https://www.wowhead.com/forever/spell=5171/slice-and-dice) · [Rank II](https://www.wowhead.com/forever/spell=6774/slice-and-dice)

The encounter starts at the selected Energy cap, with 110 in the level 60 preset. Blade Flurry gives 20% melee haste for 15 seconds, costs 25 Energy and has a two-minute cooldown. Its haste multiplies with Slice and Dice and the single-target encounter includes no cleave. Adrenaline Rush doubles Energy regeneration for 15 seconds on a five-minute cooldown. The cast spacing in the log supports a one-second shared global cooldown for these two spells. Elune’s Light adds 10 percentage points of melee and spell crit for 15 seconds on a three-minute cooldown. The log shows it within a global cooldown of several attacks. Instant Poison remains noncritical outside Elune’s Light in the model and its added crits deal 150% damage. [Blade Flurry](https://www.wowhead.com/forever/spell=13877/blade-flurry) · [Adrenaline Rush](https://www.wowhead.com/forever/spell=13750/adrenaline-rush) · [Elune’s Light](https://www.wowhead.com/forever/spell=1259799/elunes-light)

Blade Flurry and Adrenaline Rush are used as soon as affordable and useful without interfering with the Slice and Dice refresh. Align mode can hold Elune’s Light for up to 15 seconds to overlap both buffs when possible, or one when the second is unavailable. The hold preserves the number of activations within the selected fight length. The schedule advances in tenths of a second and uses 4,096 seeded rotation samples for expected counts and uptimes. Elune’s Light affects only the attack rolls that occur while its buff is active. Raw Eviscerate damage ranges cover the combo-point amounts the rotation actually spends.

Shank is the trainable ranked off-hand ability in Forever. Rank I (level 24) returns 15 Energy, and rank II (44) returns 25. Flash of Steel adds 3 Energy and reduces the 10-second cooldown by 0.4 seconds per point. The 40-Energy grants and roughly 8-second cast intervals in the November 28 log match rank II with 5/5, the preset. Shank shares the one-second global cooldown, costs 5 Energy, and takes priority when ready and enough room remains for its full gain. Its damage is estimated at half of ordinary off-hand swing damage, including the off-hand multiplier. The model omits ordinary misses, retains dodge and parry, and assumes Energy is granted only on a landed Shank. Landed Shank hits can trigger Hand of Justice, as observed in the December 3 Stratholme log. [Rank I](https://www.wowhead.com/forever/spell=1329283/shank) · [Rank II](https://www.wowhead.com/forever/spell=1329549/shank)

The Talents tab uses the Forever tree positions, ranks and prerequisites. The browser saves selected ranks, and talent details identify modeled effects. Each rank of Precision adds 1 percentage point of melee hit, each rank of Malice adds 1 percentage point of melee and Instant Poison crit, and each rank of Weapon Expertise reduces dodges and parries by 1 percentage point. Lethality increases the bonus damage of Sinister Strike crits by 10% per rank. Improved Poisons adds 2 percentage points to the Instant Poison proc roll per rank and Vile Poisons increases poison damage by 4% per rank. Vigor adds 5 maximum Energy per rank to the base Energy setting. Blade Flurry and Adrenaline Rush become available as cooldowns when learned. [Forever Rogue talent calculator](https://www.wowhead.com/forever/talent-calc/rogue)

Expandable rows show the sample mean and standard deviation of DPS per fight, including zero contributions in trials without damage from that source. Extra swing damage is counted on the Hack and Slash row. The attack chances use the model’s table per attempt. Mean damage per landed hit accounts for armour, crits, and glancing blows.

Gear comparison and the main simulation derive stats from the selected level, equipped items, enchants, set bonuses, and talents. The base uses Classic Night Elf Rogue Strength and Agility by level, plus `2 × level − 20` class AP and zero flat crit. Each point of Strength or Agility adds one AP. The Forever client’s `PlayerExpectedStat` table supplies Rogue crit per Agility by level. At level 60 it gives about 0.0345 percentage points per Agility, or 28.99 Agility per percentage point. Signed stat changes apply to the last simulated build. The value of one additional percentage point of hit is evaluated at baseline, and its AP equivalent uses the marginal DPS of one AP with the same weapons, talents, and target. At equal skill and Defense, for a target of level 10 or higher, special misses reach zero at 5% hit and dual-wield white misses reach zero at 24% hit. [Forever client stat table CSV](https://wago.tools/db2/PlayerExpectedStat/csv?build=1.60.1.71139) · [Classic level attributes](https://github.com/cmangos/mangos-classic/blob/master/sql/base/mangos.sql) · [WoWSims class stats](https://github.com/wowsims/classic/blob/master/sim/core/base_stats.go)

The Gear tab shows base attack power from the equipped loadout and lists target and area bonuses underneath. The Simulator and gear comparisons apply the bonuses for the selected fight. Poisons follow the settings for each hand. The Seal adds 45 AP against Humanoids, and the Medallion adds 28 AP on top of its regular 14 AP in Forest and Grassland areas. [Seal](https://www.wowhead.com/forever/item=18465/royal-seal-of-eldrethalas) · [Medallion](https://www.wowhead.com/forever/item=270275/cleansed-vilebranch-medallion)

The equipped gear preset uses the +15 Agility Master’s Cloak and +27 Agility Peerless Armor variants. Gear swaps account for gaining or losing the Shadowcraft three-piece bonus of 30 AP. Satyr’s Bow adds 6 AP against Elementals on top of its 4 AP against any target. [Master’s Cloak](https://www.wowhead.com/forever/item=10249?bonus=12728) · [Peerless Armor](https://www.wowhead.com/forever/item=15433?bonus=12728) · [Shadowcraft Armor](https://www.wowhead.com/forever/item-set=184/shadowcraft-armor) · [Satyr’s Bow](https://www.wowhead.com/forever/item=18323/satyrs-bow)

The Gear tab can load the WoW Forever Phase 1 setup and a Classic pre-raid reference into the replacement column. Both use Forever item tooltips and the simulator’s encounter and talents. Devilsaur grants 2% hit at two pieces, Dal’Rend’s Arms grants 50 AP at two pieces, and Darkmantle grants 40 AP at six pieces of the same version. The phase guide links three quest-set Darkmantle pieces and one alternate-set piece with a different set ID. They count separately. Darkmantle Bracers’ +1 weapon damage applies to both melee weapons. Gear results list damage and energy effects outside the estimate. Both builds use the enchant selected for each occupied slot. [Forever Phase 1 guide](https://www.wowhead.com/forever/guide/classes/rogue/combat/bis-gear) · [Classic pre-raid guide](https://wowtbc.gg/classic/bis-list/combat-rogue/)

## Enchantments

The Enchantments tab compares an unenchanted loadout with the selected enchants. The Forever picks use Voracity on head and legs, +5 Agility on neck and cloak, +9 Agility on bracers, and +10 Agility on gloves. The shoulder slot is empty in the damage preset, with Chromatic Mantle of the Dawn available for resistance. The launch raid lineup is Barrow Deeps, Hyjal Summit, and Onyxia’s Lair. The Classic Zul’Gurub, Naxxramas, and unverified Ahn’Qiraj enchants were removed from the catalog. The starting weapon picks are Crusader main hand and +15 Agility off hand for the preset fists and dagger. The preferred enchant can change with weapon speed, target, and fight length. [Blizzard launch notes](https://news.blizzard.com/en-us/article/24315820/world-of-warcraft-forever-now-live) · [Voracity](https://www.wowhead.com/forever/item=11647) · [Greater Agility](https://www.wowhead.com/forever/spell=20012) · [Weapon Agility](https://www.wowhead.com/forever/spell=23800)

Alynsia and Beneris sell the neck, cloak, glove Strength, and +8% boot Speed formulas for Merchant’s Favor. Thuzadin Acolytes in Stratholme drop the +9 Agility bracer formula, and Deadwood Gardeners in Felwood drop the +7 formula. The Forceful Rugged Armor Kit adds 10 AP and 40 armour per piece on chest, legs, gloves, or boots. It occupies that slot’s enchant selection. The regular Rugged Armor Kit adds 5 Stamina and 40 armour, so it has no effect on stationary damage. [Neck Agility](https://foreverdb.net/item/249504) · [Cloak Agility](https://foreverdb.net/item/274399) · [Bracer Agility](https://foreverdb.net/item/249524) · [Glove Strength](https://foreverdb.net/item/274398) · [Boot Speed](https://foreverdb.net/item/289560) · [Forceful kit](https://foreverdb.net/item/252488)

Static enchant stats use the same conversion and character-sheet reference as gear. Calibration captures the selected enchants so those stats are counted once. Superior Striking adds +5 to the enchanted weapon’s raw damage range, including abilities using that weapon. Arcanum of Rapidity adds 1% to the melee attack rate per equipped copy and stacks multiplicatively with Blade Flurry and Slice and Dice. Gun and bow scopes affect ranged attacks. Utility effects do not affect stationary melee DPS. [Superior Striking](https://www.wowhead.com/forever/spell=20031) · [Rapidity](https://www.wowhead.com/forever/item=18329) · [Accurascope](https://www.wowhead.com/forever/item=18283)

Crusader’s 15-second +100 Strength buff uses a provisional Classic rate of one proc per minute per weapon, converted to a per-hit probability from unhasted weapon speed. The model rolls main-hand autos, Sinister Strike, Eviscerate, and off-hand autos for their respective hand. Shank and extra swings are outside this proc estimate. Each hand’s buff refreshes independently and the two buffs can overlap. The simulator uses their time-weighted average AP, so DPS variance from Crusader’s proc timing is outside the sampled spread. [Crusader tooltip](https://www.wowhead.com/forever/spell=20034) · [Holy Strength](https://www.wowhead.com/forever/spell=20007) · [WoWSims Classic proc reference](https://github.com/wowsims/classic/blob/master/sim/common/enchant_effects.go#L297-L332)

## Heart of Wyrmthalak

Forever’s equip aura lists melee and ranged triggers for 112–168 Fire damage, tripled against Orcs. The melee encounter models both auto-attacks, Sinister Strike, Eviscerate, Shank, and modeled extra swings. Gear assumptions default to 2.0 PPM using the triggering weapon’s unhasted speed, and 15% base crit. Flame Lash ignores physical armour and is estimated before Fire resistance, immunity, and spell misses. Select Orc in Simulator to test the tripled damage. [Forever trinket](https://www.wowhead.com/forever/item=22321) · [Flame Lash equip aura](https://www.wowhead.com/forever/spell=27656) · [Flame Lash damage spell](https://www.wowhead.com/forever/spell=27655)

The December 7 Dire Maul West run recorded 132 Flame Lash events across 1,702 landed attacks with Bloody Claws of Attack and Mirah’s Song. The rate was about 2.1 PPM after weighting hits by weapon speed and inferring the hand for landed auto-attacks. Flame Lash crit 16 of 108 times outside Elune’s Light. Isolated Shank and Kick hits triggered Flame Lash. Kick and ranged attacks are outside the simulated rotation. The shortest observed gap between procs was 67 ms, and the model rolls each eligible hit independently.

## Ironfoe

The Forever equip aura, Fury of Forgewright (1301046), gives 6% proc chance and a 100 ms cooldown. The tooltip doubles the chance against Orcs. The model assumes the weapon can trigger the proc on a landed main-hand auto, Sinister Strike, or Eviscerate. It holds one pending pair of extra swings and pays it out on the next regular main-hand auto attempt, using that hand’s white hit table and poison. The exact trigger list and queue behavior still need confirmation in a controlled Forever combat log. [Forever Ironfoe tooltip](https://www.wowhead.com/forever/item=11684) · [Forever equip aura](https://www.wowhead.com/forever/spell=1301046) · [Client spell data, build 1.60.1.71139](https://wago.tools/db2/SpellAuraOptions/csv?build=1.60.1.71139)

## Keris of Zul’Serak

Forever’s Numbing Pain spell (16528) deals 10 Nature damage every second for 10 seconds and increases the target’s swing interval by 11%. The estimate rolls on landed autos from the equipped Keris and on Sinister Strike and Eviscerate when it is in the main hand. It uses a single debuff and restarts the tick clock on reapplication, following the Classic reference. Shank and extra swings are outside the trigger estimate. The damage assumes successful debuff application and full ticks before Nature resistance, with ticks cut off at fight end. The attack slow is reported as uptime. The Forever item and client spell data give no proc rate. The editable 1 PPM default is the unverified Classic reference, equivalent to a 3% roll per eligible hit at the Keris’s unhasted 1.80 speed. [Forever Keris tooltip](https://www.wowhead.com/forever/item=12582) · [Forever proc spell](https://www.wowhead.com/forever/spell=16528) · [Client spell effects](https://wago.tools/db2/SpellEffect/csv?build=1.60.1.71139) · [WoWSims Classic proc reference](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)

## Other weapon and trinket effects

- **Thrash Blade and Flurry Axe.** Each proc adds a main-hand auto-attack, even from the off hand. The model credits the swing at the triggering hit, with the main-hand attack table and poison. The base swing timers keep their schedule. The starting rates are 3% per eligible hit for Thrash Blade and 1.9 procs per minute (PPM) for Flurry Axe. Thrash appeared 47 times in the two appended November 25 runs combined and seven times in the separate November 26 turtle log. Exact per-hand attack counts are uncertain. The Classic reference for Thrash is 1 PPM. [Thrash](https://www.wowhead.com/forever/spell=21919) · [Flurry Axe](https://www.wowhead.com/forever/spell=18797) · [WoWSims Classic rates](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)
- **Teebu’s Blazing Longsword.** Firebolt deals 140 Fire damage before spell misses or resists. The rate starts at the Classic estimate of 1 PPM, with 0% base Firebolt crit. [Forever Firebolt](https://www.wowhead.com/forever/spell=1300753)
- **Bonechill Hammer.** Frost Blast deals 105 Frost damage before spell misses or resists. The editable rate starts at the Classic reference of 1 PPM. [Forever Frost Blast](https://www.wowhead.com/forever/spell=18276) · [WoWSims Classic rates](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)
- **Masterwork Stormhammer.** Chain Lightning deals 105–145 Nature damage to up to three targets. The single-target estimate uses the base damage of one hit and an editable Classic starting rate of 0.5 PPM. The Forever proc rate is unverified. [Forever Chain Lightning](https://www.wowhead.com/forever/spell=16921) · [WoWSims Classic rates](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)
- **Sword of Zeal.** Landed main-hand auto-attacks, Sinister Strike, and Eviscerate can start or refresh the 15-second Zeal buff. The model applies +10 weapon damage while active to both hands’ swings, Sinister Strike, and Shank before their damage multipliers. The editable 1 PPM default follows the Classic simulator implementation. The Forever proc rate and trigger list still need log confirmation. [Forever Sword of Zeal](https://www.wowhead.com/forever/item=6622/sword-of-zeal) · [Forever Zeal](https://www.wowhead.com/forever/spell=8191/zeal) · [WoWSims Classic rates](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)
- **Felstriker.** Each proc starts or refreshes a three-second window for both hands. The model uses the client’s +100 percentage points of hit and crit and retains the Classic order for dodge, parry and glancing blows. The buff affects subsequent rotations and Energy refunds through the hit table. The rate starts at the Classic estimate of 1 PPM. [Forever Felstriker](https://www.wowhead.com/forever/spell=16551) · [Client spell effects](https://wago.tools/db2/SpellEffect/csv?build=1.60.1.71139)
- **Blackhand’s Breadth.** The model uses the target mark on pull and every five minutes. It adds 5 percentage points of crit against the target for 20 seconds, or 10 against Orcs and Ogres. The permanent +1 percentage point of melee crit belongs in gear stats. [Forever mark](https://www.wowhead.com/forever/spell=1318944)
- **Adaptive Combat Assistant.** Enter a time to deplete the 450-point shield within 15 seconds. Each shield broken before fight end deals 90–110 Nature damage to the single target in this model. Enter zero for no early shield break. Both trinkets have five-minute cooldowns. When equipped together, Blackhand’s Breadth goes first and Adaptive Combat Assistant waits 20 seconds for the shared category lockout. [Forever Damage Sigmoid](https://www.wowhead.com/forever/spell=1291097) · [Client trinket cooldowns](https://wago.tools/db2/ItemEffect/csv?build=1.60.1.71139)

These weapon procs roll from landed regular auto-attacks by the equipped weapon. Main-hand copies can also roll on landed Sinister Strike and Eviscerate. Shank and extra attacks do not trigger these item effects in the model. A PPM input converts from unhasted weapon speed. Adjust any starting rate in **Gear assumptions**.

## Stratholme weapons

Gear includes all 15 Rogue-usable weapons with a Stratholme-specific loot source and Argent Avenger from **The Argent Hold**. This covers Live, Undead, the summoned Crimson Hammersmith and rare Stonespine. Guns, bows and crossbows contribute their equipped stats to the melee encounter. The spell-power weapons are selectable with their Forever weapon damage and speed. The modeled damage procs have no listed spell-power coefficient in the Forever client. [Loot inventory](../research/stratholme/README.md) · [The Argent Hold rewards](https://github.com/ATTWoWAddon/AllTheThings/blob/3f97b4021755455883a5f5fc0ebd9f1587f5ba1a/.contrib/.db/forever/dungeons%20%26%20raids/stratholme.lua) · [Client spell effects](https://wago.tools/db2/SpellEffect/csv?build=1.60.1.71139)

| Weapon effect | Forever damage or buff | Starting rate |
| --- | --- | --- |
| [Soul Breaker](https://www.wowhead.com/forever/spell=17506) | 10 Shadow damage every second for 10 seconds | 1 PPM, provisional |
| [The Cruel Hand of Timmy](https://www.wowhead.com/forever/spell=17505) | 85 Shadow damage from life steal | 0.65 PPM, Classic reference |
| [Lightcrest Hammer](https://www.wowhead.com/forever/spell=1299631) | 105 Holy damage, or 210 against Undead | 1 PPM, provisional |
| [Gargoyle Shredder Talons](https://www.wowhead.com/forever/spell=1320824) | 20 bleed damage every 2 seconds for 14 seconds | 1 PPM, provisional |
| [Skullforge Reaver](https://www.wowhead.com/forever/spell=17484) | 21 Shadow damage every second for 10 seconds | 1.7 PPM, Classic reference |
| [Argent Avenger](https://www.wowhead.com/forever/spell=17352) | +100 AP for 10 seconds, or +200 against Undead | 1 PPM, supported by Stratholme and Scholomance logs |

Select **Undead** to apply the target bonuses on Lightcrest Hammer, Argent Avenger, Scarlet Malice, Bone Slicing Hatchet, and Seal of the Dawn. Seal of the Dawn adds 78 AP against Undead and is a reward from The Active Agent. Argent Avenger refreshes one buff and adds AP to subsequent attacks during the active window, including finishers and poison scaling. Its static +14 AP and conditional +12 AP are modeled separately. [Argent Avenger](https://www.wowhead.com/forever/item=13246) · [Scarlet Malice](https://www.wowhead.com/forever/item=276398) · [Bone Slicing Hatchet](https://www.wowhead.com/forever/item=18737) · [Seal of the Dawn](https://foreverdb.net/item/13209-seal-of-the-dawn)

The December 7 Scholomance run logged 63 Argent Avenger applications or refreshes with the sword in the main hand, including isolated Sinister Strike and Eviscerate triggers. The December 6 Stratholme sample logged 12 with the sword in the off hand, including two isolated Shanks. Those samples give approximately 1.1 and 0.9 PPM, using estimated auto-attack counts by hand. A refresh restarted the 10-second duration, and two applications were recorded 1 ms apart. The model rolls for landed Shank hits when Argent Avenger is in the off hand. The interaction with extra swings needs an isolated test.

Axe of the Deep Woods can proc Wrath for 105–147 Nature damage in Forever. The editable 1 PPM estimate uses unhasted weapon speed, so the 2.70-speed axe rolls 4.5% per eligible landed hit at the default rate. The Forever tooltip and client item effect list the damage spell. The proc rate still needs log confirmation. [Axe of the Deep Woods](https://www.wowhead.com/forever/item=811) · [Wrath](https://www.wowhead.com/forever/spell=18104) · [Client item effects](https://wago.tools/db2/ItemEffect/csv?build=1.60.1.71139)

Periodic damage assumes one aura per effect. A refresh restarts its tick timer and ticks stop at fight end. In the December 2 log, Skullforge Brand refreshed on the target and its next tick occurred about one second later, supporting this behavior. Gargoyle Rend bypasses armour and checks the separate **Target is immune to bleeds** option. The model counts successful applications and damage before spell resistance or immunity. The default base spell crit for the two direct effects is zero, with situational crit buffs applied. All six proc rates are editable in **Gear assumptions → Stratholme weapon proc rates**. [WoWSims Classic rate reference](https://github.com/wowsims/classic/blob/master/sim/common/item_effects.go)

## Item sets

Shadowcraft’s five-piece and either Darkmantle four-piece bonus enable the same Armor Energize effect. Forever restores 20 Energy, capped by the Rogue’s Energy limit. The editable starting rate is the Classic reference of one proc per minute per weapon on landed auto-attacks, with a per-swing probability based on unbuffed weapon speed. The encounter credits it before choosing the next action, so it can change the rotation. [Forever Armor Energize](https://www.wowhead.com/forever/spell=27787/rogue-armor-energize) · [Classic proc reference](https://github.com/wowsims/classic/blob/master/sim/rogue/items_sets_pve.go)

Defias Enforcer’s Garb adds one Sword skill at four pieces. At five pieces, supply a Defias Juggernaut proc chance to include its estimated melee crit contribution. The estimate assumes each eligible landed auto-attack, Sinister Strike, or Eviscerate can start or refresh the 20-second buff. Average uptime weights the 2-point crit bonus, or 4 points in Swamps. Wyrmhide Spaulders adds 18 AP against Dragonkin on top of its 12 AP against any target. [Defias Enforcer’s Garb](https://www.wowhead.com/forever/item-set=2136/defias-enforcers-garb) · [Defias Juggernaut](https://www.wowhead.com/forever/spell=1324684/defias-juggernaut) · [Wyrmhide Spaulders](https://www.wowhead.com/forever/item=12082/wyrmhide-spaulders)

## Character inputs

Gear records skill granted by each equipped item. The simulator adds item and set bonuses to the entered base skill. With a matching weapon type, both hands use the combined bonus. The Mechanics calculator takes total skill directly. Glancing chance is `10% + 2 percentage points × (Defense − min(Weapon Skill, 5 × Rogue level))`, bounded by space on the attack table. Damage uses the full skill gap with the Classic low and high multipliers. The simulation rolls within that range, and the expected value uses its midpoint. For a level 60 Rogue against 315 Defense with 300 skill, the base glance chance is 40% and a glance does 55–75% of ordinary damage. At 305 skill the chance stays 40% and the damage range rises to 80–90%. [Classic attack table reference](https://github.com/magey/classic-warrior/wiki/Attack-table)

The optional Hammer Frostbolt proc rolls on eligible landed main-hand swings, Sinister Strike and Eviscerate, and uses the tooltip's 40–60 Frost damage. The default 17% proc chance is an estimate from the turtle, Sunken Temple and Blackrock Depths logs. Those logs put the rate at roughly 15–18% using the estimated number of eligible hits. The default 12% spell crit is based on 105 crits across 860 damage events outside Elune’s Light in the two dungeon logs. Both inputs are editable. The proc’s Frost damage bypasses armour and is estimated before Frost resistance or immunity. [Hammer tooltip](https://www.wowhead.com/forever/item=810/hammer-of-the-northern-wind) · [Frostbolt tooltip](https://www.wowhead.com/forever/spell=13439/frostbolt)

Hand of Justice rolls at 1% on landed auto-attacks from either hand, Sinister Strike, Eviscerate, and Shank in the simulated rotation. The tooltip triples the chance against Dwarves. A successful proc starts a two-second cooldown and grants one main-hand white attack. The model applies the main-hand poison and the existing Hammer Frostbolt and Flame Lash estimates to that attack. The Gear tab includes the permanent +12 AP. [Hand of Justice item](https://www.wowhead.com/forever/item=11815/hand-of-justice) · [Equip aura](https://www.wowhead.com/forever/spell=15600) · [Main-hand attack](https://www.wowhead.com/forever/spell=15601)

The December 2–6 logs contain 445 grants of the extra attack. In 146 completed encounters with the trinket shown in the gear snapshot, 71 grants on about 7,600 eligible landed attacks give an estimated baseline rate of 0.93%. The shortest recorded gap between grants is 1.999 seconds, consistent with the client table’s 2,000 ms cooldown. The follow-up attacks include main-hand misses, dodges, parries, and glancing blows. Regular main-hand swings retained their cadence around an isolated Shank proc on December 3. Landed Kick and Windfury Totem strikes can also trigger the trinket. Those strikes are outside the simulated rotation. The Dwarf rate uses the tooltip. [Forever client aura table, spell 15600](https://wago.tools/db2/SpellAuraOptions/csv?build=1.60.1.71309)

`character.json` records the level 60 preset with Bloody Claws of Attack in the main hand. The preset selects Rank VI Instant Poison on both weapons, Rank VIII Sinister Strike and Eviscerate, Rank II Slice and Dice and Shank, and 3/3 Ruthlessness. The target has 1,000 armour and is attacked from behind for 180 seconds. The browser remembers changes to talents, equipment, enchants, fight settings, stat sensitivity, and the Mechanics calculator. [Bloody Claws of Attack](https://www.wowhead.com/forever/item=280068/bloody-claws-of-attack)

The original level 29 estimates below used 253 AP, 10.4% crit, 3.4% hit and 1.0% expertise.

## Sources read

1. [Official Blizzard development notes, November 2, edited November 4](https://us.forums.blizzard.com/en/wow/t/wow-forever-beta-development-notes-%E2%80%93-updated-november-2/2360696/9): Rogue Poised, Shank, poison AP coefficients and Combat talent changes.
2. [Wowhead Forever: Sinister Strike Rank 4, spell 1759](https://www.wowhead.com/forever/spell=1759/sinister-strike): level 22, cost, damage effect, combo-point generation and GCD.
3. [Wowhead Forever: Eviscerate Rank 4, spell 6762](https://www.wowhead.com/forever/spell=6762/eviscerate): level 24, cost, base damage ranges, GCD and server-side script marker.
4. [Wowhead Forever: Instant Poison I, item 6947](https://www.wowhead.com/forever/item=6947/instant-poison): level 20, proc chance, base damage, coating duration and charges.
5. [Wowhead Forever: Shank Rank 1, spell 1329283](https://www.wowhead.com/forever/spell=1329283/shank): damage effect, cost, Energy gain, GCD, cooldown and proc-suppression flags.

Additional search corroboration, weaker than opening the underlying records:

- [Wowhead Forever weapon listing](https://www.wowhead.com/forever/items/weapons/side:1/class:7/slot:13) search excerpt lists Leaden Mace at 16.03 DPS / 2.90 seconds and Cross Dagger at 14.62 DPS / 1.30 seconds. The pasted context's damage ranges are consistent with these values. Random suffix attributes were not reverified and are unnecessary when using total sheet AP/crit.
- [Zockify Rogue overview](https://www.zockify.com/forever/rogue/) search excerpt describes continuous Energy regeneration. The precise server update interval and exact rate were not established from a primary source in this pass. Continuous 10 Energy/second remains a baseline assumption.

## Rules supported by official notes or current spell records

| Mechanic | Rule | Consequence for model |
| --- | --- | --- |
| Poised | Learned at 18. Gained out of combat at maximum Energy; next Energy ability costs 10 less. | Apply to an eligible opener. Do not reactivate simply because Energy reaches 100 during combat. |
| Composure 2/2 | Increases Poised's discount by 10. | Total opener discount is 20 Energy. It is not a recurring reduction on every ability. |
| Efficient Strikes 2/2 | Reduces Sinister Strike cost by 5. | Ordinary cost is 45 - 5 = 40 Energy; a Poised Sinister Strike is expected to cost 20. Cost-discount interaction is worth checking in game. |
| Sinister Strike IV | Normalized weapon damage +15; awards 1 CP; 1-second GCD. | Use a separate special-attack outcome table and award CP on a successful attack. |
| Eviscerate IV | 35 Energy; 1-second GCD; requires level 24. | Flawless Execution's 15-Energy reduction gives an ordinary 20-Energy cost. |
| Coup de Grace 3/3 | +20% Eviscerate damage. | Preserve its contribution separately from Aggression until stacking is validated. |
| Aggression 3/3 | +15% Sinister Strike and Eviscerate damage. | Apply to these abilities, not automatically to autos or Shank. |
| Shank | Ranks at 24 and 44; costs 5, generates 15/25 Energy, 10-second cooldown, 1-second GCD; 50% off-hand weapon damage; cannot miss. | Effective net gain of 10/20 Energy before Flash of Steel or overcap. |
| Shank procs | Isolated landed Shank hits triggered Instant Poison VI and Hand of Justice in the December logs. | The model rolls for both effects and uses the off-hand coating for Shank. |
| Shank CP | Tooltip awards 2 CP through Boot Knife, which this character does not have. | No baseline CP generation from Shank. The generic CP effect entry alone is not evidence of baseline CP. |
| Instant Poison I | 20% chance per strike; 13-17 base Nature damage. Official notes specify AP coefficient 0.01. | Expected pre-resistance, noncritical damage per proc: 15 + 0.01 * 253 = 17.53, assuming the coefficient applies unmodified to this rank. |
| Poison coating | 30 minutes; 60 charges. | Decide explicitly whether encounters start with fresh coatings; track depletion for longer runs. |

"Cannot miss" on Shank does not by itself establish immunity to dodge/parry. Do not silently convert it into a guaranteed successful attack. Its Energy gain on avoided attacks also needs checking.

## Eviscerate: what is and is not established

The current Rank-4 tooltip lists base ranges:

| Combo points | Base damage |
| --- | --- |
| 1 | 41-61 |
| 2 | 72-92 |
| 3 | 103-123 |
| 4 | 134-154 |
| 5 | 165-185 |

This is a base mean of `20 + 31 * CP`, before AP, talents, crit and armour. The record says damage increases with AP and includes a server-side script. It does **not** establish the AP coefficient. The prior conversation's `0.03 * AP * CP` is an inherited Classic assumption, not a verified Forever formula.

The simulator uses `0.03 * AP * CP` and multiplies the base-plus-AP damage by `1.20 * 1.15 = 1.38` for the two damage talents. The alternative additive combination is `1 + 0.20 + 0.15 = 1.35`. Both AP scaling and talent stacking need validation before interpreting close rotation rankings.

## Analytical checks before simulation

With the inherited weapon damage ranges, total AP 253 and the standard assumed 50% off-hand penalty:

```text
MH raw DPS = ((32 + 61) / 2) / 2.9 + 253 / 14 = 34.106
OH raw DPS = 0.5 * (((13 + 25) / 2) / 1.3 + 253 / 14) = 16.343
Combined = 50.449 DPS
```

This checks arithmetic only. It excludes attack outcomes, armour, poisons, abilities and haste.

Sinister Strike's effect is explicitly normalized. With the **provisional Classic** one-hand normalization constant of 2.4 seconds:

```text
SS mean = (46.5 + (253 / 14) * 2.4 + 15) * 1.15 = 120.602
```

That is before armour and attack outcomes. The static spell entry does not expose the numeric 2.4 constant, so verify it independently before treating this as a confirmed damage prediction.

## Outstanding mechanics, with concrete tests

1. **Eviscerate scaling and talent stacking:** collect noncritical Eviscerates at fixed CP on the same target type, with two known AP totals. Use enough casts to estimate the means and their uncertainty. Keep talent allocation, buffs and debuffs fixed. AP differences help isolate scaling; controlled talent changes or reliable server evidence are needed to isolate stacking. Respect the base damage range and armour mitigation.
2. **Sinister Strike normalization:** compare noncritical damage at two AP totals on the same target with the same weapon. The damage shift tests whether the AP term uses 2.4 seconds rather than the mace's actual 2.9 seconds. Use an unchanged target and account for armour.
3. **Shank:** record damage, Energy before/after, GCD and cooldown; test both frontal and rear positioning. Check whether avoidance changes Energy generation, whether damage includes the usual off-hand penalty, and whether weapon/poison procs actually occur. Do not double-apply a 50% penalty based only on wording.
4. **Energy and failed attacks:** verify passive regeneration, cap behaviour, and Energy refunds/CP retention on missed, dodged or parried builders and finishers. Spell records expose a discount-on-miss flag, not the complete server behaviour.
5. **Poison:** validate eligible attacks, proc frequency per eligible landed attack, damage, resistance outcomes, critical strikes and charges consumed. Do not apply the 20% chance to swings that do not qualify.
6. **Hit tables and armour:** specify a target level/armour and attack position. Separate dual-wield autos from specials; include glancing blows only where applicable. Use explicit assumptions until Forever outcomes are validated.
7. **Slice and Dice:** verify how a haste change reschedules an in-progress swing and how refreshing early affects the duration.

Combat logs can validate damage and outcomes. Resource transitions, Poised consumption and some cooldown details may require an in-game observation or resource/event recording in addition to the damage log.

## Implementation order and first experiment

1. Separate character data, mechanics parameters, encounter settings and rotation policy. Every uncertain parameter should retain its source/status.
2. Implement auto-attacks and Sinister Strike with deterministic analytical checks before stochastic combat.
3. Add Eviscerate and Poised, using configurable AP scaling/stacking until validation resolves them.
4. Add Shank and poison. Shank is available at this level and should be included before describing results as the character's full sustained DPS.
5. Compare Eviscerate thresholds from **1 through 5 CP**, not just 2-5: the cheap finisher makes excluding 1 CP an unnecessary prior assumption. Use fixed-condition 30-, 120-, 180- and 300-second scenarios, including both Poised and already-in-combat starts.
6. Add Slice and Dice policies, then controlled gear/talent perturbations and marginal stat weights. Compare paired per-encounter DPS differences, their confidence intervals, damage breakdown, cap waste, casts and buff uptime.

The earlier Efficient Strikes vs. Lightning Reflexes comparison remains a useful sanity check for a stationary Sinister Strike policy. For short fights the result can tie if the saved Energy cannot be spent before the encounter ends; "strictly better in every encounter" is too strong. Talent swaps must remain legal at the required tree tiers.
