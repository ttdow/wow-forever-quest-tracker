# Rogue Focus

A standalone, read-only HUD for a level 60 WoW Forever Rogue. It targets interface 16001 (client 1.60.1). The standard Lua API and compatibility paths have been tested with simulated game events. Loading third-party addons and combat data availability still need confirmation in the Forever client.

## Setup

Place the entire `RogueFocus` folder inside `_forever_/Interface/AddOns/`. Check that `RogueFocus.toc` is directly under `AddOns/RogueFocus/`. Exit the game completely and relaunch it. On your Rogue, look for the Rogue Focus chat message. If an AddOns menu is present, confirm the addon is enabled. If the client does not load addons, the slash commands will be unavailable.

1. Out of combat, type `/rhud test` to preview the warning states.
2. Type `/rhud unlock`, then drag the panel below your character. Try `/rhud scale 0.85` if it overlaps your unit frames.
3. Type `/rhud lock` to leave preview and make the panel click-through. It appears in combat or with a living hostile target. Preview and movement also end on entering combat.

The upper row shows current and maximum Energy, target HP and health percentage. Five segments and a count track combo points on your current target. The Energy marker is the maximum Energy that leaves room for the full net Shank gain before passive regeneration.

| Tile | Cues |
| --- | --- |
| Shank | Shows cooldown and Venom uptime. Amber at 2s. At full rank, spend first above 75 of 110 Energy. Green when ready with enough room. |
| Slice and Dice | Remaining buff time. Amber at 3s and red at 1s. Shows a reminder if you need a combo point or 25 Energy. |
| Blade Flurry and Elune’s Light | Active buff time above the cooldown while active. Amber on the last 3s of the buff or 5s of the cooldown. Green when ready. |

Timers use the client’s reported cooldown and aura times. A global cooldown is ignored. Ready describes the cooldown, not range, positioning or all cast requirements. Restricted or unavailable values may prevent some displays. A missing buff can also mean the client did not report it.

## Controls

- `/rhud` shows help.
- `/rhud test` toggles the animated preview.
- `/rhud unlock` and `/rhud lock` enable and disable dragging.
- `/rhud scale 1.2` sets the size between 0.6 and 2.
- `/rhud pulse` switches between pulsing and steady color alerts.
- `/rhud always` toggles visibility outside combat without an enemy.
- `/rhud gain 35` sets the net Energy gain for Shank II with 5/5 Flash of Steel. Use 20 with no points in the talent. Each point adds 3.
- `/rhud reset` restores the default position and scale.

Settings are per character. The addon uses normal game APIs only and never casts abilities, changes your bindings or modifies Blizzard's frames. To remove it, exit the game and remove just the `RogueFocus` folder from AddOns.

## Development

Run `lua5.1 rogue-hud/test.lua` from the repository root. The tests simulate combat state, cooldowns, active effects, movement, preview, protected values and target changes. Only the three files in the RogueFocus folder are required in game.
