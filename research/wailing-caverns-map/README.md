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
