# Rogue Focus

A standalone, read-only HUD for a level 60 WoW Forever Rogue. It targets interface 16001 (client 1.60.1).

## Setup

Place the entire `RogueFocus` folder inside `_forever_/Interface/AddOns/`. Check that `RogueFocus.toc` and `Crescent.tga` are directly under `AddOns/RogueFocus/`. Exit the game completely and relaunch it so the client can discover the new files. On your Rogue, look for the Rogue Focus chat message.

1. Out of combat, type `/rhud test` to preview the warning states.
2. Type `/rhud unlock`, then drag the HUD to center the crescents around your character. Try `/rhud gap 24` for more space or `/rhud scale 0.85` for a smaller HUD.
3. Type `/rhud lock` to leave preview and make the HUD click-through. It appears in combat or with a living hostile target. Preview and movement also end on entering combat or selecting a hostile target.

The left crescents show your health and Energy. The right crescents show target health and the target's current resource, such as Mana, Energy or Rage. The inner arc disappears if the target has no resource pool. Health turns red at 25% or less. The white mark on your Energy arc shows how much room to leave for Shank before passive regeneration. Energy turns orange above that mark.

Five segments and a count below the crescents track combo points on the current target. Both layouts show the same four ability timers.

| Tile | Cues |
| --- | --- |
| Shank | Shows cooldown and Venom uptime. Amber at 2s. At full rank, spend first above 75 of 110 Energy. Green when ready with enough room. |
| Slice and Dice | Remaining buff time. Amber at 3s and red at 1s. Shows a reminder if you need a combo point or 25 Energy. |
| Blade Flurry and Elune’s Light | Active buff time above the cooldown while active. Amber on the last 3s of the buff or 5s of the cooldown. Green when ready. |

Timers use the client’s reported cooldown and aura times. A global cooldown is ignored. Ready describes the cooldown, not range, positioning or all cast requirements. Restricted or unavailable values may prevent some displays. A missing buff can also mean the client did not report it.

## Controls

- `/rhud` shows help.
- `/rhud arcs` selects the default crescent layout. `/rhud panel` restores the compact Energy and target health bars. Each layout remembers its position and scale separately.
- `/rhud gap 14` sets how far each side moves outward in UI units, from 0 to 64.
- `/rhud test` toggles an animated preview that cycles through Mana, Energy and Rage.
- `/rhud unlock` and `/rhud lock` enable and disable dragging.
- `/rhud scale 1.2` sets the size between 0.6 and 2.
- `/rhud pulse` switches between pulsing and steady color alerts.
- `/rhud always` toggles visibility outside combat without an enemy.
- `/rhud gain 35` sets the net Energy gain for Shank II with 5/5 Flash of Steel. Use 20 with no points in the talent. Each point adds 3.
- `/rhud reset` restores the current layout's default position and scale, plus the gap in crescent mode.

Settings are per character. The addon uses normal game APIs only and never casts abilities, changes your bindings or modifies Blizzard's frames. To remove it, exit the game and remove just the `RogueFocus` folder from AddOns.

## Development

Run `lua5.1 rogue-hud/test.lua` from the repository root. The tests simulate combat state, cooldowns, active effects, movement, preview, protected values, layout changes and target resources. Only the five files in the RogueFocus folder are required in game.
