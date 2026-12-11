const labels = {
  attackPower: "Attack power",
  hit: "Hit",
  crit: "Crit before Hack and Slash",
  expertise: "Expertise",
};
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 2 });

export function statTooltip(id, stat, total, contributions, suffix = "") {
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "sim-stat-trigger";
  const isPower = stat === "attackPower";
  const value = isPower ? number.format(total) : percent.format(total / 100);
  trigger.textContent = value + suffix;
  trigger.setAttribute("aria-label", `${labels[stat]}, ${value}`);
  trigger.setAttribute("aria-describedby", id);

  const tooltip = document.createElement("span");
  tooltip.id = id;
  tooltip.className = "sim-stat-tooltip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.setAttribute("popover", "auto");
  const heading = document.createElement("strong");
  heading.textContent = labels[stat];
  tooltip.append(heading);
  for (const [label, contribution] of contributions) {
    const row = document.createElement("span");
    row.className = "sim-stat-tooltip-row";
    const name = document.createElement("span");
    name.textContent = label;
    const amount = document.createElement("span");
    amount.textContent = `${number.format(contribution)} ${isPower ? "AP" : "pp"}`;
    row.append(name, " ", amount);
    tooltip.append(row);
  }
  if (stat === "crit") {
    const note = document.createElement("small");
    note.textContent = "Hack and Slash adds weapon-specific crit during combat.";
    tooltip.append(note);
  }

  function show() {
    if (tooltip.matches(":popover-open")) return;
    tooltip.showPopover({ source: trigger });
    const bounds = trigger.getBoundingClientRect();
    const left = Math.max(8, Math.min(bounds.left, document.documentElement.clientWidth - tooltip.offsetWidth - 8));
    const top = bounds.bottom + tooltip.offsetHeight + 8 > window.innerHeight && bounds.top >= tooltip.offsetHeight
      ? bounds.top - tooltip.offsetHeight : bounds.bottom;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }
  function leave(event) {
    if (!trigger.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget) && !trigger.matches(":focus-visible")) {
      tooltip.hidePopover();
    }
  }
  trigger.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") show();
  });
  trigger.addEventListener("pointerleave", leave);
  tooltip.addEventListener("pointerleave", leave);
  trigger.addEventListener("focus", () => {
    if (trigger.matches(":focus-visible")) show();
  });
  trigger.addEventListener("blur", () => tooltip.hidePopover());
  trigger.addEventListener("click", show);
  return [trigger, tooltip];
}
