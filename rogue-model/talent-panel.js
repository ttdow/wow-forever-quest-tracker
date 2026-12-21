import { BUILDS } from "./builds.js?v=1";
import { TALENT_TREES } from "./talent-data.js?v=1";

const STORAGE_KEY = "forever-rogue-talents-v1";
const ICON_BASE = "https://render-us.worldofwarcraft.com/icons/56/";
const effects = {
  malice: "Adds melee, Instant Poison and Deadly Poison crit per rank.",
  ruthlessness: "Gives landed finishers a chance to return a combo point.",
  improvedSliceAndDice: "Extends Slice and Dice by 15% per rank.",
  lethality: "Increases the builder crit damage bonus.",
  vigor: "Adds 5 maximum Energy per rank.",
  coldBlood: "Unlocks the Cold Blood cooldown in Simulator.",
  venom: "Shank adds 20 percentage points of poison application chance and 30% poison damage for 6 seconds.",
  serratedBlades: "Ignores 3% armour and adds 10% Rupture damage per rank.",
  hemorrhage: "Replaces Sinister Strike. Deals 145% weapon damage or 210% with a main-hand dagger. Boosts bleeds by 40% for 15 seconds.",
  deathMark: "At level 60 with Hemorrhage, runs Deep Subtlety. Marks for 6 seconds, storing 12% per point and twice as much from bleeds, up to the Rank IV cap.",
  bootKnife: "In Deep Subtlety, each rank gives Shank a 20% chance to grant 2 points and discount the next finisher by 10 Energy.",
  ghostlyStrike: "In Deep Subtlety, enables Garrote refreshes every 20 seconds or later.",
  opportunity: "Adds 2% Garrote damage per rank in Deep Subtlety.",
  dirtyDeeds: "Reduces Garrote cost by 10 Energy per rank in Deep Subtlety.",
  initiative: "At full rank, Garrote adds another point in Deep Subtlety.",
  premeditation: "Start with 2 points in Deep Subtlety.",
  bloodSplatter: "Extends Garrote by 6 seconds and Rupture by 4 seconds in Deep Subtlety.",
  vilePoisons: "Increases Instant and Deadly Poison damage by 4% per rank.",
  improvedPoisons: "Increases the Instant and Deadly Poison proc chances by 2 percentage points per rank.",
  coupDeGrace: "Increases Eviscerate damage by 7%, 13%, or 20%.",
  efficientStrikes: "Lowers the Sinister Strike and Hemorrhage Energy cost by 3 or 5.",
  precision: "Adds 1 percentage point of melee hit per rank.",
  flawlessExecution: "Lowers the Eviscerate Energy cost by 15.",
  weaponExpertise: "Reduces dodge and parry chances by 1 percentage point per rank.",
  aggression: "Increases Sinister Strike and Eviscerate damage by 5% per rank.",
  dualWieldSpecialization: "Raises the off-hand damage multiplier from 50% to 75% at 1/2 and 100% at 2/2.",
  bladeFlurry: "Unlocks the Blade Flurry cooldown in Simulator.",
  hackAndSlashRank: "Applies the weapon-specific extra swing, crit, or armour bonus.",
  flashOfSteel: "Adds 3 Energy and removes 0.4 seconds from Shank’s cooldown per rank.",
  adrenalineRush: "Unlocks the Adrenaline Rush cooldown in Simulator.",
};

export function mountTalentPanel(preset, onChange) {
  const panel = document.getElementById("talents");
  const treeList = document.getElementById("talent-trees");
  const pointCount = document.getElementById("talent-points");
  const detailName = document.getElementById("talent-name");
  const detailRank = document.getElementById("talent-rank");
  const detailEffect = document.getElementById("talent-effect");
  const detailRequirements = document.getElementById("talent-requirements");
  const detailLink = document.getElementById("talent-spell");
  const add = document.getElementById("talent-add");
  const remove = document.getElementById("talent-remove");
  const storageStatus = document.getElementById("talent-storage-status");
  const talents = TALENT_TREES.flatMap(({ name, talents }) => talents.map((talent) => ({ ...talent, tree: name })));
  const byKey = new Map(talents.map((talent) => [talent.key, talent]));
  const defaults = Object.fromEntries(talents.map(({ key }) => [key, preset[key] ?? 0]));
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    saved = null;
  }
  let ranks = Object.fromEntries(talents.map(({ key, maxRank }) => {
    const rank = saved?.ranks?.[key];
    return [key, Number.isInteger(rank) && rank >= 0 && rank <= maxRank ? rank : defaults[key]];
  }));
  let level;
  let selected = "coupDeGrace";
  const cards = new Map();
  const totals = new Map();

  function renderSelection() {
    const talent = byKey.get(selected);
    const rank = ranks[selected];
    detailName.textContent = talent.name;
    detailRank.textContent = `${rank}/${talent.maxRank}`;
    detailEffect.textContent = effects[selected] ?? "Build tracking";
    const requirements = [
      talent.requiredPoints && `${talent.requiredPoints} points in lower ${talent.tree} rows`,
      ...(talent.requires ?? []).map(({ key, rank }) => `${rank}/${byKey.get(key).maxRank} ${byKey.get(key).name}`),
    ].filter(Boolean);
    detailRequirements.textContent = requirements.length ? `In-game requirements · ${requirements.join(" · ")}` : "";
    detailRequirements.hidden = !requirements.length;
    detailLink.href = `https://www.wowhead.com/forever/spell=${talent.rootSpell}`;
    add.disabled = rank >= talent.maxRank;
    remove.disabled = rank === 0;
    for (const [key, { button }] of cards) button.toggleAttribute("data-selected", key === selected);
  }

  const presets = document.getElementById("talent-presets");
  for (const [key, build] of Object.entries(BUILDS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = build.name;
    button.dataset.build = key;
    button.title = build.description;
    button.addEventListener("click", () => {
      ranks = Object.fromEntries(talents.map(({ key }) => [key, build.talents[key] ?? 0]));
      selected = build.talents.deathMark ? "deathMark" : build.talents.venom ? "venom" : "hackAndSlashRank";
      save();
    });
    presets.append(button);
  }

  function renderRanks() {
    let label = level < 60 ? "Presets unlock at level 60." : "Custom talents";
    for (const button of presets.children) {
      const build = BUILDS[button.dataset.build];
      const match = talents.every(({ key }) => ranks[key] === (build.talents[key] ?? 0));
      button.disabled = level !== 60;
      button.setAttribute("aria-pressed", String(match));
      if (match && level === 60) label = build.description;
    }
    document.getElementById("talent-build-description").textContent = label;
    const pointsPerTree = new Map();
    for (const { key, name, maxRank, tree } of talents) {
      const { button, badge } = cards.get(key);
      const rank = ranks[key];
      button.toggleAttribute("data-learned", rank > 0);
      button.setAttribute("aria-label", `${name}, ${rank} of ${maxRank} ranks`);
      badge.textContent = `${rank}/${maxRank}`;
      pointsPerTree.set(tree, (pointsPerTree.get(tree) ?? 0) + rank);
    }
    for (const [tree, count] of pointsPerTree) totals.get(tree).textContent = `${count} ${count === 1 ? "point" : "points"}`;
    const spent = Object.values(ranks).reduce((sum, rank) => sum + rank, 0);
    const available = Math.max(0, level - 9);
    pointCount.textContent = `${spent} / ${available} points at level ${level}`;
    pointCount.toggleAttribute("data-over-budget", spent > available);
    renderSelection();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ranks }));
      storageStatus.textContent = "Talent ranks saved in this browser.";
    } catch {
      storageStatus.textContent = "Browser storage is unavailable. Talent changes will last until you reload.";
    }
    renderRanks();
    onChange();
  }

  function changeRank(key, direction) {
    selected = key;
    const rank = Math.max(0, Math.min(byKey.get(key).maxRank, ranks[key] + direction));
    if (rank === ranks[key]) {
      renderSelection();
      return;
    }
    ranks[key] = rank;
    save();
  }

  const template = document.getElementById("talent-node-template");
  for (const tree of TALENT_TREES) {
    const section = document.createElement("section");
    section.className = "sim-talent-tree";
    const head = document.createElement("div");
    head.className = "sim-talent-tree-head";
    const title = document.createElement("h3");
    title.textContent = tree.name;
    const total = document.createElement("span");
    totals.set(tree.name, total);
    head.append(title, total);
    const grid = document.createElement("div");
    grid.className = "sim-talent-grid";
    for (const talent of tree.talents) {
      for (const { key } of talent.requires ?? []) {
        const previous = byKey.get(key);
        const path = document.createElement("span");
        path.className = "sim-talent-path";
        const dx = talent.column - previous.column;
        const dy = talent.row - previous.row;
        path.style.setProperty("--path-column", previous.column - 0.5);
        path.style.setProperty("--path-row", previous.row - 0.5);
        path.style.setProperty("--path-length", Math.hypot(dx, dy));
        path.style.setProperty("--path-angle", `${Math.atan2(dy, dx)}rad`);
        path.setAttribute("aria-hidden", "true");
        grid.append(path);
      }
      const button = template.content.firstElementChild.cloneNode(true);
      const { key, row, column, icon, name } = talent;
      button.dataset.talent = key;
      button.title = name;
      button.style.gridArea = `${row} / ${column}`;
      const image = button.querySelector("img");
      image.addEventListener("load", () => button.setAttribute("data-icon", ""));
      image.src = `${ICON_BASE}${icon}.jpg`;
      button.querySelector(".sim-talent-initials").textContent = name.split(" ").slice(0, 2).map((word) => word[0]).join("");
      cards.set(key, { button, badge: button.querySelector(".sim-talent-node-rank") });
      const inspect = () => {
        selected = key;
        renderSelection();
      };
      button.addEventListener("focus", inspect);
      button.addEventListener("mouseenter", inspect);
      button.addEventListener("click", (event) => changeRank(key, event.shiftKey ? -1 : 1));
      button.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        changeRank(key, -1);
      });
      grid.append(button);
    }
    section.append(head, grid);
    treeList.append(section);
  }

  add.addEventListener("click", () => changeRank(selected, 1));
  remove.addEventListener("click", () => changeRank(selected, -1));
  panel.querySelector("#talent-clear").addEventListener("click", () => {
    ranks = Object.fromEntries(talents.map(({ key }) => [key, 0]));
    save();
  });
  panel.querySelector("#talent-reset").addEventListener("click", () => {
    ranks = { ...defaults };
    save();
  });
  return {
    getSettings: () => ({ talents: { ...ranks } }),
    setLevel(value) {
      if (value === level) return;
      level = value;
      renderRanks();
    },
  };
}
