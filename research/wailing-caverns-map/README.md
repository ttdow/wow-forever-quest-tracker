# Wailing Caverns map

The [map data](../../data/maps/wailing-caverns.json) contains 155 locations across three views. All images and markers are local static assets. The Barrens uses zone coordinates. The other two views use percentages of each image.

## Dungeon interior

[ForeverDB's dungeon record](https://foreverdb.net/data/dungeons/43.json) supplies the [Forever minimap](https://foreverdb.net/img/dungeonmaps/43/1.webp) and projection for build 1.60.1.71542. The image is 1912 × 1249 pixels. Each yard spans two pixels. For world coordinates X and Y, the pixel position is `(2 × (562.38 − Y), 2 × (211.5 − X))`.

The [Classic database](https://github.com/cmangos/classic-db/releases/tag/latest) and [Wailing Caverns SQL](https://github.com/cmangos/classic-db/blob/master/Updates/Instances/043_wailing_caverns.sql) supply reference positions. Spawns may differ in Forever.

- Eleven boss pins cover all eight bosses in Drops. Lady Anacondra can occupy one of four ritual circles. Kresh uses waypoint 58 along his stream patrol. Mutanus uses his first movement point at the end of the Naralex escort. The entrance pin marks the Disciple just inside the portal. The Deviate Faerie Dragon is a possible rare spawn.
- **Chest spawns** shows eight Large Battered Chest sites. Classic pool 45391 selects one of two sites in the Pit of Fangs and 45392 selects one of six in the Winding Chasm. The separately scripted Mysterious Wailing Caverns Chest is excluded.
- **Quest targets** shows 12 Evolving Ectoplasm sites for Smart Drinks and 78 possible sites for Deviate Eradication. These include 26 Ravagers, 8 Vipers, 22 Shamblers and 22 Dreadfangs. Some spawn slots alternate with other creatures.
- **Gathering** shows 20 herb sites and 11 copper or tin sites. The Horde quest plant Serpentbloom is excluded.

Those three optional layers start hidden. [Method](https://www.method.gg/wow-forever/dungeons/wailing-caverns) and [Warcraft Tavern](https://www.warcrafttavern.com/forever/guides/wailing-caverns/) describe the boss route and escort.

## Cavern of Mists

The [outer cave map](https://www.warcrafttavern.com/wp-content/uploads/2026/10/wailing-caverns-cavern-of-mists-wow.webp) comes from the Warcraft Tavern walkthrough. The portal and exit connect to the interior and Barrens views. The five Mad Magglish pins are approximate search areas based on the [Forever sightings](https://nether.wowhead.com/forever/tooltip/npc/3655), Classic reference and cave passages. Look for one stealthed goblin. Trigore the Lasher and Boahn use approximate Classic locations around the pool.

## The Barrens

The [Barrens map](https://foreverdb.net/maps/1413) marks the cave mouth and upper alcove together, Falla Sagewind's hut, a Sunscale Scytheclaw hunting area and Ratchet. The Ratchet popup gives separate coordinates for Mebok Mizzyrix, Crane Operator Bigglefuzz and Sputtervalve. The [Forever quest guide](https://www.warcrafttavern.com/forever/guides/wailing-caverns-quests/) explains the pickups and turn-ins. The map links all seven tracked quest steps. Individual Wowhead Forever references are in the marker sources.

Classic data is derived from CMaNGOS under [GPL-3.0](../desolace-map/LICENSE-GPL-3.0.txt). Blizzard map artwork is credited separately.

## Enemies

The [enemy list](../../data/enemies/wailing-caverns.json) includes eight bosses, three rares, twelve interior trash mobs, two ritual adds and nine other enemies in the Cavern of Mists. Boahn and Trigore appear under Rares. Cloned Ectoplasm appears under Cavern of Mists with its summoner. Critters, invisible event helpers and unused color variants are omitted.

NPC names, ranks and levels match [Wowhead Forever](https://nether.wowhead.com/forever/tooltip/npc/3840). Health agrees with [QuestieDB](https://github.com/Questie/QuestieDB/blob/3ceed63714c6ed31eed86e6c0ce2f3aaf597dad0/data/Forever/foreverNpcDB.lua). Combat stats and move assignments use the [Classic templates, AI actions and auras](https://github.com/cmangos/classic-db/releases/tag/latest). Live tuning may differ. The [ForeverDB encounter record](https://foreverdb.net/data/dungeons/43.json) supplies boss kill times and sample sizes. The times cover groups of different levels.

Named spell links point to the Forever spell records. [Method](https://www.method.gg/wow-forever/dungeons/wailing-caverns) also describes Bite on Kresh and Bite and Lightning Breath on Dreadfangs. The guide links hunter pet ranks, so the cards describe those attacks without assigning a rank. Where guides disagree about a sleep or heal rank, the cards use the Classic AI and ForeverDB references. The skinning line on each card matches the Skinning group in Drops.

## Drops

[Boss drops](https://ttdow.github.io/wow-forever-quest-tracker/#zone=Wailing+Caverns&view=drops) has 21 items from the eight regular bosses. [Trash drops](https://ttdow.github.io/wow-forever-quest-tracker/#zone=Wailing+Caverns&view=drops&loot=trash) groups 131 entries from the three rare spawns, Druids of the Fang, shared loot, crafting materials, skinning, quest items and recipes. Skinning stays together even when a boss can also be skinned.

Search both categories by creature, item, profession or ID. The Rogue filter shows equipment only. Changing categories resets the source selector. The [loot data](../../data/drops.json) lists each dungeon’s non-boss sources under `trashSources`.

- [Gloves of the Fang](https://nether.wowhead.com/forever/tooltip/item/10413) come from Druids of the Fang. The [Forever tooltip](https://nether.wowhead.com/forever/tooltip/item/5243) for each of the seven new creature-specific items and 21 existing boss items supplies its named source and rate. The Deviate Faerie Dragon is inside. Boahn and Trigore are in the outer cavern.
- The 25 rare bind-on-equip items come from Classic world loot pools 60200 and 60201. These are shared drops with no guaranteed source or individual Forever rate. [ForeverDB](https://foreverdb.net/data/dungeons/43.json) records Ironpatch Blade from Nightmare Ectoplasm and Stormbringer Belt from Deviate Dreadfang. Generic green equipment is excluded.
- The 28 crafting entries include materials, clam contents and two observed Waylaid Crates. The 61 recipes use direct Classic drops and shared pool 50502. Creature lists include the entrance cave. Where available, a separate line identifies a Forever observation from a creature on the roster. The three quest items correspond to Deviate Hides, Smart Drinks and Trouble at the Docks.
- Skinning uses separate Classic tables for each creature, including Kresh and Skum. [Deviate Scale](https://foreverdb.net/item/6470) and [Perfect Deviate Scale](https://foreverdb.net/item/6471) can also be looted directly. Deviate Hide is a quest pickup. [Pristine Leather](https://foreverdb.net/item/249427) is a [Forever skinning material](https://www.warcrafttavern.com/forever/guides/skinning/) recorded on Deviate Crocolisk and Deviate Stalker. The item records name the creatures without distinguishing the collection action, so the skinning assignment uses the profession guide.

Reviewed December 20, 2026. Classic reference data uses the same GPL-3.0 snapshot as the map. No drop rates are inferred from pooled loot or encounter counts.
