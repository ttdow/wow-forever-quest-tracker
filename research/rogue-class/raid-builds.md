# Rogue build comparisons

The [Pre-BiS tab](../../index.html#rogue-bis) scores three level 60 builds on the pre-raid item pool. The [BiS tab](../../index.html#rogue-raid-bis) extends that pool with selected raid drops, token rewards and quest items. A build choice in the tracker is separate from the talent ranks saved by the simulator. The simulator's Talents tab loads the ranks only. For parity with the list, also select the encounter, enchants, abilities and poison pair shown in the tracker. The reference gear and enchant IDs come from `rogue-model/character.json`. The reference wears Darkmantle in the head, shoulder, wrist and foot slots plus Dawn Armor, Assassin’s Waistguard, Devilsaur Gauntlets and Leggings. Its weapons are Persuader and Ironwood Blade with Crusader on each. Hand of Justice and Heart of Wyrmthalak remain equipped so that Gain measures the upgrade from acquiring Maelstrom.

All columns target a level 63 raid boss with 315 Defense and 3,731 armour for 180 seconds from behind. The generator checks those inputs before scoring. The target is generic, with no creature-type AP, raid buffs or armour debuffs.

## Evidence and assumptions

- Combat 16/35/0 and Venom 21/30/0 use talent allocations recorded in the December 19 UBRS log. For the hybrid, 102 Shank casts coincided with 102 applications of [Venom](https://www.wowhead.com/forever/spell=1329328). Isolated landed main-hand specials produced 65 Instant Poison hits in 160 opportunities inside the buff and 20 in 92 outside. The model adds 20 percentage points and multiplies poison damage by 1.30 for six seconds, starting with the cast. Deadly Poison checks at tick time. [Vile Poisons](https://www.wowhead.com/forever/spell=16513) applies independently. The published rankings predate Cold Blood support in the simulator.
- Subtlety 12/8/31 uses the [Archon Alliance Well of Sorrow talent snapshot](https://www.archon.gg/wow-forever/builds/subtlety/rogue/10-player/talents/normal/well-of-sorrow/alliance) viewed December 19. The sample covered 1,000 kills. [Throughput](https://www.archon.gg/wow-forever/builds/subtlety/rogue/10-player/throughput/normal/well-of-sorrow/alliance) shows Hemorrhage and Death Mark as the largest ability contributions after autoattacks. This is one representative build for one encounter.
- The [Deep Subtlety priority](https://www.wowhead.com/forever/guide/classes/rogue/subtlety/rotation-cooldowns-pve-dps) uses Premeditation on pull, [Ghostly Strike](https://www.wowhead.com/forever/spell=14278) for [Garrote](https://www.wowhead.com/forever/spell=11290), [Hemorrhage](https://www.wowhead.com/forever/spell=16511) and [Boot Knife](https://www.wowhead.com/forever/spell=1329286) for points, then [Death Mark IV](https://www.wowhead.com/forever/spell=1325758) before [Rupture VI](https://www.wowhead.com/forever/spell=11275) at four or five points. The model omits Vanish, Preparation resets, Expose Armor and consumables.
- December 15–17 files, matching cast to periodic damage by player, NPC and spell, showed 266/1,085 Garrote VI crits, 189/770 Rupture VI crits and 0/97 Death Mark IV crits. These samples include battleground NPCs. They establish that the bleeds can crit. The raid crit rate depends on gear and buffs. The simulation snapshots attack power and crit at application and allows double damage. It estimates 3% AP on each Garrote tick and 1% AP per point on each Rupture tick. Normalization, coefficients, timing and proc eligibility need controlled raid data.
- Death Mark stores direct weapon damage after mitigation, extra swings, poisons and twice the two class bleeds. It omits separate elemental item damage. Payout occurs after six seconds, subject to the tooltip cap. No payout occurs past the kill. The model assumes an uninterrupted single target.

## Raid pool and reference

The reference chest and waist together gain 0.83 DPS for Combat and 0.57 for Venom compared with six Darkmantle and two Devilsaur pieces. Subtlety loses 1.61 DPS. Both tabs retain the six-piece combination for comparison. Each comparison picks its own best poison pair.

Raid sources are [The Barrow Deeps](https://foreverchanges.pro/raids/barrow-deeps), [Hyjal Summit](https://foreverchanges.pro/raids/hyjal-summit) and [Onyxia’s Lair](https://foreverchanges.pro/raids/onyxias-lair). Cross-checks use the tracker’s drop tables for Barrow Deeps and Onyxia. `raid-items.json` records the relevant offensive stats from the WoW Forever item tooltips ([example](https://nether.wowhead.com/forever/tooltip/item/278218)). It is a curated ranking pool. The simulator’s editable Gear catalogue is separate. Caster and defensive loot with no competitive melee benefit is omitted.

- [Grimstitch Armor](https://foreverchanges.pro/sets/2099/grimstitch-armor) uses the six raid pieces. The Sentinel tokens come from Onyxia, Kathris, the Wild King, Ravus and Darlissa, Sonya Darkhallow and Tracker Stillwind. Two pieces grant 1% hit, four grant 24 AP and five reduce Eviscerate and Death Mark costs by 5 Energy. The generic boss gets no additional Humanoid AP. The three-piece Kidney Shot cooldown does not affect the rotation.
- Rumination rerolls half of missed white swings, with approximate cooldown availability based on unhasted swing speed and the miss rate. The model excludes chains from retries. Direct and periodic damage procs on raid weapons use a provisional 1 PPM on the triggering hand. Vis’kag assumes linear health loss. Riftbite assumes no casting. Amalgamation Splitter assumes attacks from behind. The two five-second damage effects use one-second ticks.
- Area and creature bonuses are excluded. Eskhandar uses daytime crit, 1% average haste on the right claw, and no damage from the summoned spirit. The weapon pair card compares the same three combinations as Pre-BiS. It does not search full Eskhandar combinations.

## Regeneration

Use Node 24 from the repository root. Regenerate Pre-BiS first, then run with `--raid` for each build. The raid search reuses identical reference swaps from the corresponding Pre-BiS snapshot. Append `--check` to verify the saved scores, reference sets, poison pairs and Dal'Rend handling without writing files.

```sh
node --test rogue-model/*.test.mjs research/rogue-class/*.test.mjs
node research/rogue-class/rank-gear.mjs --build=combat
node research/rogue-class/rank-gear.mjs --build=venom
node research/rogue-class/rank-gear.mjs --build=subtlety
node research/rogue-class/rank-gear.mjs --raid --build=combat
node research/rogue-class/rank-gear.mjs --raid --build=venom
node research/rogue-class/rank-gear.mjs --raid --build=subtlety
```

## How the optimizer compares sets

The eight armour slots are head, shoulders, chest, wrists, hands, waist, legs and feet. The search builds outfits one slot at a time. At intermediate steps it compares only outfits with identical set counts. It drops equivalent stat combinations and those matched or beaten across attack power, crit, hit, expertise, melee weapon damage, haste and off-hand hit. At eight slots it applies the simulator's set bonuses and groups by Armor Energize, Sword skill and the Grimstitch finisher discount before comparing those stats again. The default Defias Juggernaut proc rate is zero.

The larger raid search keeps up to six partial and 32 complete outfits per stat weighting in each group. Six weightings favor different combinations of AP, hit, crit, expertise and haste. Weights only shortlist candidates. The raid search also screens non-armour swaps and retests the six leading options per slot to choose a starting loadout. A few refinement passes retest the top four per slot before the full slot sweep.

Each build screens the remaining outfits with both the BiS and reference equipment in all other slots. Screening uses 192 rotation samples and 64 damage trials, with all four poison combinations. The top 24 from each pass, the current target and fixed comparisons advance to full scoring with 4,096 rotation samples and 1,000 damage trials. The tracker shows the top five by each column plus the reference, six Darkmantle with Devilsaur, all eight Darkmantle pieces and the older Defias Mask / Dawn Armor configurations with and without Devilsaur. Expand a row to see all eight pieces.

The optimizer compares the best complete armour change with individual slot swaps, ring and trinket pairs, and both Dal'Rend swords together. It applies the best improvement and repeats until no tested change raises DPS. Single-slot rows hold everything else fixed. The Gain column always uses the reference equipment. Both columns use the highest DPS among the four poison arrangements independently. Screening, sampling noise and interactions between armour and other slots can affect close results. This is a search for a local optimum.

The Weapon pairs card compares the reference weapons, the optimized weapons and the complete Dal'Rend set with the same remaining gear in each column. It does not enumerate all possible pairs. The set contribution compares the full swords with a control that removes the off-hand set tag, verifying a difference of exactly 50 AP. Both sides use their best poisons on reference gear. Gain already includes that bonus.
