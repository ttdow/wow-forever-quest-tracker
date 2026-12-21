# Rogue Focus

A standalone, read-only HUD for a level 60 WoW Forever Rogue. It targets interface 16001 (client 1.60.1).

## Setup

Place the entire `RogueFocus` folder inside `_forever_/Interface/AddOns/`. Check that `RogueFocus.toc` and `Crescent.tga` are directly under `AddOns/RogueFocus/`. Exit the game completely and relaunch it so the client can discover the new files. On your Rogue, look for the Rogue Focus chat message.

## Layout and opacity

Open **Settings → AddOns → Rogue Focus** on clients with addon settings. For a live preview, type `/rhud` out of combat. You can drag the editor aside by its header.

1. Choose **Crescents** or **Compact**. Select **Whole HUD** to move everything together or select one part to move it independently. The gold underline marks the selection.
2. In the preview, drag the selected part. Both settings screens also have horizontal and vertical sliders with single-unit adjustment buttons. Positive offsets move right and up.
3. Set **Opacity** from 0% to 100%. The whole HUD and individual opacities multiply. A 50% timer row on an 80% HUD appears at 40%. Use **Backdrop** to fade the dark backgrounds behind the bars, combo points and timers while keeping text and icons readable.
4. Changes apply immediately and save per character and layout. **Reset selected** restores the selected part. **Reset layout** resets all parts of the current layout. Use **Done** or Escape to leave the movable preview.

The editor stays visible even at 0% HUD opacity. The HUD becomes click-through when locked and appears in combat or with a living hostile target. Preview and movement end on entering combat or selecting a hostile target.

## Reading the HUD

The left crescents show your health and Energy. The right crescents show target health and the target's current resource, such as Mana, Energy or Rage. The inner arc disappears if the target has no resource pool. Health turns red at 25% or less. The white mark on your Energy arc shows how much room to leave for Shank before passive regeneration. Energy turns orange above that mark. When the client protects health or power values, the crescents use native bars and omit numeric labels and thresholds for those values.

Five segments and a count below the crescents track combo points on the current target. Both layouts show the same four ability timers.

| Tile | Cues |
| --- | --- |
| Shank | Shows cooldown and Venom uptime. Amber at 2s. At full rank, spend first above 75 of 110 Energy. Green when ready with enough room. |
| Slice and Dice | Remaining buff time. Amber at 3s and red at 1s. Shows a reminder if you need a combo point or 25 Energy. |
| Blade Flurry and Elune’s Light | Active buff time above the cooldown while active. Amber on the last 3s of the buff or 5s of the cooldown. Green when ready. |

The HUD rechecks tracked player buffs every quarter second as well as on buff changes. On clients with protected aura data, it uses targeted lookups and aura updates. It shows tenths of a second for timers under 31 seconds. **Ready** means the ability's cooldown is over. Range, positioning and other cast requirements can still prevent use.

The HUD keeps timers running while hidden between pulls. A **~** marks an estimate and a dash means a timer is unavailable or a buff is absent. Live durations take priority. If the client provides a duration that only its built-in timer can display, Shank and Slice and Dice use that display without custom color alerts. A failed cast or global cooldown alone starts no timer.

- **Slice and Dice** uses the buff expiry when available. If the client loses the buff reading, the HUD remembers its last confirmed expiry. For a successful cast with no readable buff, it estimates the duration from the points held before spending, assuming 3/3 Improved Slice and Dice. If points are unavailable it assumes one point. Death and a reported removal of the tracked buff clear the estimate. An early dispel without a removal event may leave an estimate until expiry.
- **Shank II** checks its spell and action bar cooldowns. It uses 8–10 seconds based on the Flash of Steel rank implied by `/rhud gain` when the client returns an empty or premature zero reading. The six-second Venom buff can also identify the start of Shank’s cooldown if the cast event is missing.
- **Blade Flurry** uses 120 seconds and **Elune’s Light** uses 180 seconds when cooldown readings are missing after a successful cast. Both use a 15-second buff estimate until a live duration or removal becomes available.

## Controls

- `/rhud` or `/rhud options` toggles the movable editor. `/rhud help` shows commands.
- `/rhud arcs` selects the default crescent layout. `/rhud panel` restores the compact Energy and target health bars. Each layout remembers its position and scale separately.
- `/rhud gap 14` sets how far each side moves outward in UI units, from 0 to 64.
- `/rhud test` toggles an animated preview that cycles through Mana, Energy and Rage.
- `/rhud timers` prints a snapshot of live cooldowns and buff timers in chat, even during the simulated preview.
- `/rhud unlock` and `/rhud lock` enable and disable dragging.
- `/rhud scale 1.2` sets the size between 0.6 and 2.
- `/rhud opacity 80` sets the current layout's overall opacity to 80%.
- `/rhud pulse` switches between pulsing and steady color alerts.
- `/rhud always` toggles visibility outside combat without an enemy.
- `/rhud gain 35` sets the net Energy gain for Shank II with 5/5 Flash of Steel. Use 20 with no points in the talent. Each point adds 3.
- `/rhud reset` restores the current layout's positions, scale, opacity, backdrop and crescent spacing.

Settings are per character. The addon uses normal game APIs only and never casts abilities, changes your bindings or modifies Blizzard's frames. To remove it, exit the game and remove just the `RogueFocus` folder from AddOns.

## Development

Run `lua5.1 rogue-hud/test.lua` from the repository root. The tests simulate combat state, cooldowns, active effects, movement, preview, protected values, target resources, settings registration, editing and saved layout restoration. Only the six files in the RogueFocus folder are required in game.
