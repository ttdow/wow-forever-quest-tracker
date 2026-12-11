// Night Elf Rogue attributes by level (Classic player_levelstats, race 4, class 4).
const STRENGTH = [
  18, 19, 19, 20, 21, 21, 22, 23, 24, 24,
  25, 26, 27, 27, 28, 29, 30, 31, 32, 32,
  33, 34, 35, 36, 37, 38, 39, 40, 40, 41,
  42, 43, 44, 45, 46, 48, 49, 50, 51, 52,
  53, 54, 55, 56, 58, 59, 60, 61, 62, 64,
  65, 66, 67, 69, 70, 71, 73, 74, 76, 77,
];
const AGILITY = [
  28, 29, 30, 32, 33, 34, 36, 37, 38, 40,
  41, 42, 44, 45, 47, 48, 49, 51, 53, 54,
  56, 57, 59, 60, 62, 64, 65, 67, 69, 71,
  72, 74, 76, 78, 80, 82, 83, 85, 87, 89,
  91, 93, 95, 98, 100, 102, 104, 106, 108, 111,
  113, 115, 118, 120, 122, 125, 127, 130, 132, 135,
];

// Forever PlayerExpectedStat (1.60.1.71139), in millionths of crit chance per Agility.
const CRIT_PER_AGILITY = [
  4348, 4167, 4000, 3704, 3571, 3448, 3226, 3125, 3030, 2857,
  2564, 2326, 2083, 1923, 1724, 1613, 1515, 1408, 1316, 1235,
  1163, 1111, 1053, 1010, 952, 909, 877, 840, 806, 769,
  746, 719, 694, 671, 645, 625, 610, 592, 575, 556,
  541, 526, 513, 498, 483, 472, 461, 450, 441, 427,
  418, 410, 400, 392, 383, 375, 368, 360, 353, 345,
];

export function rogueBaseStats(level) {
  if (!Number.isInteger(level) || level < 1 || level > AGILITY.length) {
    throw new RangeError("Set Rogue level to 1–60.");
  }
  return {
    strength: STRENGTH[level - 1],
    agility: AGILITY[level - 1],
    classAttackPower: 2 * level - 20,
    agilityPerCrit: 10000 / CRIT_PER_AGILITY[level - 1],
  };
}
