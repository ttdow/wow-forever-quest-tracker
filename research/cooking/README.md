# Cooking recipe sources

The tracker covers all 132 Cooking spell records in the ForeverDB client extract for build **1.60.1.71139**, including 93 recipes beyond the earlier fish and shellfish list. Five are camp crafts and 19 list an Iron Oven as their crafting station. The tracker shows cast ingredients and quantities, crafted yield, equipment requirements, and learning and skill-up values where known. [Cooking catalog](https://foreverdb.net/profession/cooking) · [Machine-readable catalog](https://foreverdb.net/data/professions/cooking.json) · [Tracker data](../../data/professions/cooking.json)

Food effects and character-level requirements use the current Forever item tooltips. Experience from kills is shown only for foods whose tooltip lists that bonus. The November 23 hotfix updated the Well Fed effects for six clam recipes. The current spell tooltip and catalog agree that Pincer Bites uses Mild Spices. [Blizzard hotfixes](https://us.forums.blizzard.com/en/wow/t/wow-forever-hotfixes-november-25-2026/2403040/1) · [Pincer Bites spell](https://www.wowhead.com/forever/spell=1270635) · [Savory Whimsyfin Delight effect](https://foreverchanges.pro/savory-whimsyfin-delight)

Green is the rounded-down midpoint of the yellow and grey values. The table labels learning requirements inherited from Classic trainers. A quest's Cooking requirement supplies the learn value of 285 for Smoked Desert Dumplings. Its orange threshold remains unknown. The Expert Campfire blueprint requires Cooking 200 and the crafted kit requires Cooking 220 to place. Raging Raptor Ribs uses the recipe item's Cooking 180 requirement. [Sharing the Knowledge](https://www.wowhead.com/forever/quest=8313) · [Blueprint: Expert Campfire](https://www.wowhead.com/forever/item=273101) · [Recipe: Raging Raptor Ribs](https://www.wowhead.com/forever/item=250181)

The learning column uses recipe books, client source categories, the Forever recipe guide, and published vendor, drop, and quest observations. Classic references are marked where identified. If a source is only identified by method, the row links to the corresponding recipe item listings. The training section summarizes the four rank caps, Expert Cookbook, and the Artisan quest. [Forever Cooking overview](https://www.wowhead.com/forever/guide/professions/cooking/overview-leveling) · [ForeverChanges recipe observations](https://foreverchanges.pro/professions/cooking) · [Blizzard's Camping overview](https://worldofwarcraft.blizzard.com/en-us/news/24301516/gather-around-the-campfire-in-world-of-warcraft-forever)

## Availability and missing values

- **Cleansing Stew** and **Critter Cookie** have hidden product records. Their ingredients are available in the spell data. Their effects and learning methods are unverified.
- **Spinefin Halibut** has a known effect. Its learning requirement and method remain unverified.
- **Grand Lobster Banquet**, **Specklefin Feast**, **Filet o' Flank**, **Prowler Steak**, and **Sunrise Omelette** have Season of Discovery recipe-item records with unverified Forever availability.
- **Darkclaw Bisque** and **Smoked Redgill** have legacy client records with unverified Forever acquisition.
- **Dirge's Kickin' Chimaerok Chops** has a client record and a Classic acquisition reference. The tracker previously removed the unavailable Scepter of the Shifting Sands quest chain.

## Fishing and recipe progress

Ingredient item IDs connect Cooking recipes and Fishing catch entries in both directions. A [Redgill recipe link](https://ttdow.github.io/wow-forever-quest-tracker/#profession=Cooking&item=13758), for example, opens the recipes that specifically use Raw Redgill. Recipe progress saves separately in the browser under stable spell IDs.

The November 16 [coverage ledger](coverage.json), [recipe extract](recipe-records.json), and [tooltip captures](tooltips.json) document the original 39-recipe seafood scope and the older client build.
