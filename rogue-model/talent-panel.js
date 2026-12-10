import { ROGUE_TALENTS } from "./simulator.js?v=38";
import { TALENT_TREES } from "./talent-data.js?v=1";

const STORAGE_KEY = "forever-rogue-talents-v1";
const ICON_BASE = "https://render-us.worldofwarcraft.com/icons/56/";
const effects = {
  malice: "Adds melee and Instant Poison crit per rank.",
  ruthlessness: "Gives landed finishers a chance to return a combo point.",
  improvedSliceAndDice: "Extends Slice and Dice by 15% per rank.",
  lethality: "Increases the Sinister Strike crit damage bonus.",
  vigor: "Adds 5 maximum Energy per rank.",
  vilePoisons: "Increases Instant Poison damage by 4% per rank.",
  improvedPoisons: "Increases the Instant Poison proc chance by 2 percentage points per rank.",
  coupDeGrace: "Increases Eviscerate damage by 7%, 13%, or 20%.",
  efficientStrikes: "Lowers the Sinister Strike Energy cost by 3 or 5.",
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
  const beforeTalents = document.getElementById("talents-before-sheet");
  const talents = TALENT_TREES.flatMap(({ name, talents }) => talents.map((talent) => ({ ...talent, tree: name })));
  const byKey = new Map(talents.map((talent) => [talent.key, talent]));
  const defaults = Object.fromEntries(talents.map(({ key }) => [key, preset[key] ?? ROGUE_TALENTS[key]?.defaultRank ?? 0]));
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
  beforeTalents.checked = saved?.statsBeforeTalents === true;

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

  function renderRanks() {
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ranks, statsBeforeTalents: beforeTalents.checked }));
    } catch {
      document.getElementById("talent-storage-status").hidden = false;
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
  beforeTalents.addEventListener("change", save);
  panel.querySelector("#talent-clear").addEventListener("click", () => {
    ranks = Object.fromEntries(talents.map(({ key }) => [key, 0]));
    save();
  });
  panel.querySelector("#talent-reset").addEventListener("click", () => {
    ranks = { ...defaults };
    beforeTalents.checked = false;
    save();
  });
  return {
    getSettings: () => ({ talents: { ...ranks }, statsBeforeTalents: beforeTalents.checked }),
    setLevel(value) {
      if (value === level) return;
      level = value;
      renderRanks();
    },
  };
}
