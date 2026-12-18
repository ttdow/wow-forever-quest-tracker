# Scholomance

Scholomance is a five-player dungeon on Caer Darrow in the Western Plaguelands. The Forever group finder recommends levels 58–60. [ForeverDB dungeon registry](https://foreverdb.net/dungeon/289-scholomance) · [Dungeon guide](https://www.warcrafttavern.com/wow-classic/guides/scholomance/)

Open **Map** for the entrance halls, Jandice’s crypt, and both levels of the Headmaster’s Study. [Scholomance map notes](../scholomance-ubrs-maps/README.md)

## Enemies

The [Enemies view](https://ttdow.github.io/wow-forever-quest-tracker/#zone=Scholomance&view=enemies) lists 16 bosses, 26 trash mobs and 14 encounter adds. Search by name, effect, school, NPC ID or spell ID. The [data file](../../data/enemies/scholomance.json) stores each spell once, with separate IDs for variants that have different effects or cast times.

- **Roster.** The [Forever encounter list](https://foreverdb.net/dungeon/289-scholomance) and [All The Things](https://github.com/ATTWoWAddon/AllTheThings/blob/master/.contrib/.db/forever/dungeons%20%26%20raids/scholomance.lua) include the regular encounters and summons. The tracker includes the Blood Steward and the optional Darkreaver encounter. The [zone roster](https://classicdb.ch/?zone=2057) and scripted summons supply the remaining enemies. Critters, invisible triggers and Scourge Invasion boss Lord Blackwood are excluded.
- **Forever records.** Each NPC and named move links to its Wowhead Forever entry. NPC names, types, ranks and levels come from the [NPC tooltips](https://nether.wowhead.com/forever/tooltip/npc/1853). Questie supplies the Skeletal Scholomance Student level and the combat range for Risen Lackey, whose Wowhead range starts at level 1. Cast times and effects use [Forever spell tooltips](https://nether.wowhead.com/forever/tooltip/spell/17950), including linked effects where applicable. A spell record confirms the spell exists but cannot establish how often an NPC uses it.
- **Combat references.** Health ranges match [Questie’s Forever NPC database](https://github.com/Questie/QuestieDB/blob/3ceed63714c6ed31eed86e6c0ce2f3aaf597dad0/data/Forever/foreverNpcDB.lua) and Classic templates. Kormok uses the upper endpoint for level 60. Mana, armor, base swing intervals, resistances, schools and move assignments use [CMaNGOS Classic](https://github.com/cmangos/classic-db/releases/tag/latest) and the [Scholomance scripts](https://github.com/cmangos/mangos-classic/tree/e3e1c6872e2e9e5b9f97562dcef586d4bfec0a7a/src/game/AI/ScriptDevAI/scripts/eastern_kingdoms/scholomance). These are reference values. Live Forever tuning and encounter behavior can differ.

Reviewed December 18, 2026 using the [GPL-3.0](../desolace-map/LICENSE-GPL-3.0.txt) Classic SQLite release, SHA-256 `efd8f9540b9ab2f273d760259228685f0811af4caa54b14d6caf053cfac5d136`. The roster and move lists use creature templates, map 289 spawns, AI actions, auras, spell lists, scripted fights and spell triggers. Internal targeting and visual effects are folded into the corresponding moves.

## Quests

- The Alliance **Skeleton Key** chain starts at Chillwind Camp. **Fire Plume Forged** shares completion with Un’Goro Crater. [Forever quest chain](https://foreverchanges.pro/quest/5505/the-key-to-scholomance)
- **Dawn’s Gambit** follows the Rookery egg quests in Upper Blackrock Spire. The first egg quest links back to **Return to Tinkee** in Winterspring. [Dawn’s Gambit](https://foreverchanges.pro/quest/4771/dawns-gambit)
- **Kirtonos the Herald** leads into the Ras Frostwhisper chain. The three steps in Stratholme Undead link to and from the Scholomance list. **Healthy Dragon Scale** is repeatable and becomes available after **Plagued Hatchlings**. [Forever quest index](https://foreverchanges.pro/quests/scholomance) · [QuestieDB quest records](https://github.com/Questie/QuestieDB/blob/3d6ad7a607cb17a693858dca58f9e08303402aec/data/Forever/foreverQuestDB.lua)
- The Kormok summon quests are listed as alternate steps in **Rogue Tier 0.5**. [Darkmantle chain](../rogue-tier-05/README.md)

## Drops

The 15 expandable cards contain 103 distinct pieces of equipment, with 59 the Rogue can equip. The **Headmaster’s Study** card holds the 27 drops shared by Instructor Malicia, Doctor Theolen Krastinov, Lorekeeper Polkelt, the Ravenian, Lord Alexei Barov, and Lady Illucia Barov. Boss-specific equipment has its own card. Forever additions include Gravetoll Gavel and The Black Helm from Marduk Blackpool, and Soulwoven Drape and Band of the Damned from Vectus. [Player loot records](https://patchvaultapp.com/forever/dungeons/scholomance/) · [ForeverDB loot](https://foreverdb.net/dungeon/289-scholomance#loot) · [All The Things Forever records](https://github.com/ATTWoWAddon/AllTheThings/blob/9d94eb665c504687c90bff9036c7ba4ac22dec6e/.contrib/.db/forever/dungeons%20%26%20raids/scholomance.lua)

Darkshade Gloves and Detention Strap appear in older loot tables. Current Forever item tooltips are unavailable and All The Things flags both records, so their availability remains unconfirmed. [Classic loot reference](https://foreverchanges.pro/dungeons/scholomance) · [Current addon loot data](https://github.com/ATTWoWAddon/AllTheThings/blob/9d94eb665c504687c90bff9036c7ba4ac22dec6e/.contrib/.db/forever/dungeons%20%26%20raids/scholomance.lua)

The **Wowhead rate** column shows verified boss-specific percentages for 71 items across 10 encounters. The 27 shared Headmaster’s Study items and five individual Study set pieces have no boss-specific percentage in the checked Wowhead tooltips. [Frightalon tooltip](https://nether.wowhead.com/forever/tooltip/item/14024) · [Ancient Bone Bow tooltip](https://nether.wowhead.com/forever/tooltip/item/18680) · [Shadowcraft Bracers tooltip](https://nether.wowhead.com/forever/tooltip/item/16710)
