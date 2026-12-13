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
  const tooltip = attachTooltip(trigger, id, true);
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

  return [trigger, tooltip];
}

export function attachTooltip(trigger, id, openOnClick = false, infoButton) {
  trigger.setAttribute("aria-describedby", id);
  const tooltip = document.createElement("span");
  tooltip.id = id;
  tooltip.className = "sim-stat-tooltip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.setAttribute("popover", "auto");

  function show() {
    if (!tooltip.hasChildNodes() || tooltip.matches(":popover-open")) return;
    tooltip.showPopover({ source: trigger });
    const bounds = trigger.getBoundingClientRect();
    const rightLimit = document.documentElement.clientWidth - tooltip.offsetWidth - 8;
    let left = Math.max(8, Math.min(bounds.left, rightLimit));
    let top = bounds.bottom;
    // Keep the enchant selector and neighbouring slots available while inspecting gear.
    if (!openOnClick && bounds.right <= rightLimit) {
      left = bounds.right;
      top = bounds.top;
    } else if (!openOnClick && bounds.left >= tooltip.offsetWidth + 8) {
      left = bounds.left - tooltip.offsetWidth;
      top = bounds.top;
    } else if (bounds.top >= tooltip.offsetHeight + 8 && (!openOnClick || top + tooltip.offsetHeight + 8 > window.innerHeight)) {
      top = bounds.top - tooltip.offsetHeight;
    }
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${Math.max(8, Math.min(top, window.innerHeight - tooltip.offsetHeight - 8))}px`;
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
  if (openOnClick) trigger.addEventListener("click", show);
  else trigger.addEventListener("click", () => tooltip.hidePopover());
  if (infoButton) {
    infoButton.setAttribute("aria-describedby", id);
    infoButton.addEventListener("click", show);
    infoButton.addEventListener("blur", () => tooltip.hidePopover());
  }
  return tooltip;
}
