# Rogue build comparisons

The Rogue BiS view scores all three level 60 builds on the same pre-raid item pool. A build choice in the tracker is separate from the talent ranks saved by the simulator. The simulator's Talents tab loads the ranks only. For parity with the list, also select the encounter, enchants, abilities and poison pair shown in the tracker. The reference gear and enchant IDs come from `rogue-model/character.json`.

## Evidence and assumptions

- Combat 16/35/0 and Venom 21/30/0 use talent allocations recorded in the December 19 UBRS log. For the hybrid, 102 Shank casts coincided with 102 applications of [Venom](https://www.wowhead.com/forever/spell=1329328). Isolated landed main-hand specials produced 65 Instant Poison hits in 160 opportunities inside the buff and 20 in 92 outside. The model adds 20 percentage points and multiplies poison damage by 1.30 for six seconds, starting with the cast. Deadly Poison checks at tick time. [Vile Poisons](https://www.wowhead.com/forever/spell=16513) applies independently. Cold Blood is excluded.
- Subtlety 12/8/31 uses the [Archon Alliance Well of Sorrow talent snapshot](https://www.archon.gg/wow-forever/builds/subtlety/rogue/10-player/talents/normal/well-of-sorrow/alliance) viewed December 19. The sample covered 1,000 kills. [Throughput](https://www.archon.gg/wow-forever/builds/subtlety/rogue/10-player/throughput/normal/well-of-sorrow/alliance) shows Hemorrhage and Death Mark as the largest ability contributions after autoattacks. This is one representative build for one encounter.
- The [Deep Subtlety priority](https://www.wowhead.com/forever/guide/classes/rogue/subtlety/rotation-cooldowns-pve-dps) uses Premeditation on pull, [Ghostly Strike](https://www.wowhead.com/forever/spell=14278) for [Garrote](https://www.wowhead.com/forever/spell=11290), [Hemorrhage](https://www.wowhead.com/forever/spell=16511) and [Boot Knife](https://www.wowhead.com/forever/spell=1329286) for points, then [Death Mark IV](https://www.wowhead.com/forever/spell=1325758) before [Rupture VI](https://www.wowhead.com/forever/spell=11275) at four or five points. The model omits Vanish, Preparation resets, Expose Armor and consumables.
- December 15–17 files, matching cast to periodic damage by player, NPC and spell, showed 266/1,085 Garrote VI crits, 189/770 Rupture VI crits and 0/97 Death Mark IV crits. These samples include battleground NPCs. They establish that the bleeds can crit. The raid crit rate depends on gear and buffs. The simulation snapshots attack power and crit at application and allows double damage. It estimates 3% AP on each Garrote tick and 1% AP per point on each Rupture tick. Normalization, coefficients, timing and proc eligibility need controlled raid data.
- Death Mark stores direct weapon damage after mitigation, extra swings, poisons and twice the two class bleeds. It omits separate elemental item damage. Payout occurs after six seconds, subject to the tooltip cap. No payout occurs past the kill. The model assumes an uninterrupted single target.

## Regeneration

Use Node 24 from the repository root. Run the generator once for each of `combat`, `venom` and `subtlety`. Append `--check` to verify the saved scores, reference sets, poison pairs and Dal'Rend handling without writing files.

```sh
node --test rogue-model/*.test.mjs
node research/rogue-class/rank-gear.mjs --build=combat
node research/rogue-class/rank-gear.mjs --build=venom
node research/rogue-class/rank-gear.mjs --build=subtlety
```

Each pass evaluates eligible slot replacements against the current target set. The largest positive swap is retained and the other slots are rescored until no tested swap improves the result. This finds a local optimum. Rings and trinkets are evaluated in pairs. Hand rankings change one weapon at a time. The optimizer also checks both Dal'Rend swords together on each pass. A different combination of several simultaneous swaps could do better. The separate gain column always uses the fixed reference equipment for that build. Both columns maximize DPS across all four poison arrangements independently.

The Weapon pairs card compares the reference weapons, the optimized weapons and the complete Dal'Rend set with the same remaining gear in each column. It does not enumerate all possible pairs. The set contribution compares the full swords with a control that removes the off-hand set tag, verifying a difference of exactly 50 AP. Both sides use their best poisons on reference gear. Gain already includes that bonus.
