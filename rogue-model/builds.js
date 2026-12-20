// Level 60 snapshots. Missing ranks must reset to zero when changing builds.
const combat = {
  malice: 5, ruthlessness: 3, improvedSliceAndDice: 3, lethality: 2, vigor: 2, coldBlood: 1,
  coupDeGrace: 3, efficientStrikes: 2, deflection: 1, precision: 3, improvedSprint: 2,
  endurance: 2, composure: 2, flawlessExecution: 1, weaponExpertise: 2, aggression: 3,
  dualWieldSpecialization: 2, bladeFlurry: 1, hackAndSlashRank: 5, flashOfSteel: 5, adrenalineRush: 1,
};
export const BUILDS = {
  combat: {
    name: "Combat · 16/35/0",
    description: "5/5 Hack and Slash, Blade Flurry and Adrenaline Rush. Build with Sinister Strike, maintain Slice and Dice and spend excess points on Eviscerate.",
    talents: combat,
  },
  venom: {
    name: "Venom · 21/30/0",
    description: "Eldan’s poison hybrid. 1/5 Hack and Slash, 5/5 Vile Poisons and Venom. Shank boosts poison damage by 30% and application chance by 20 percentage points for 6 seconds.",
    talents: { ...combat, coldBlood: 0, hackAndSlashRank: 1, adrenalineRush: 0, vilePoisons: 5, venom: 1 },
  },
  subtlety: {
    name: "Subtlety · 12/8/31",
    description: "Deep Subtlety estimate. Build with Hemorrhage and Shank, refresh Garrote through Ghostly Strike and prioritize Death Mark over Rupture at 4+ points. Skips Slice and Dice.",
    source: "https://www.archon.gg/wow-forever/builds/subtlety/rogue/10-player/talents/normal/well-of-sorrow/alliance",
    talents: {
      malice: 5, ruthlessness: 3, improvedExposeArmor: 2, bloodSplatter: 1, lethality: 1,
      coupDeGrace: 3, efficientStrikes: 2, precision: 3,
      masterOfDeception: 2, opportunity: 5, dirtyDeeds: 2, camouflage: 1, dirtyTricks: 2,
      initiative: 3, premeditation: 1, serratedBlades: 3, elusiveness: 2, ghostlyStrike: 1,
      quickGetaway: 1, preparation: 1, hemorrhage: 1, bootKnife: 5, deathMark: 1,
    },
  },
};
