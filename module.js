/**
 * Combat Drag Reorder — minimal GM drag-to-reorder for the v13/v14 Combat Tracker.
 * Drop a combatant in the upper/lower half of another row to insert it above/below;
 * its initiative is set to the midpoint of the two bounding combatants.
 */
const MID = "combat-drag-reorder";
let draggedId = null;

Hooks.once("init", () => {
  game.settings.register(MID, "tieReflow", {
    name: "Break ties on drop",
    hint: "OFF (default): dropping between two combatants that share the same initiative just joins that initiative — plays nicely with combatant grouping. ON: nudges the lower of the two apart so the drop lands in its own distinct slot. Only ever affects the dropped combatant and one neighbor.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false
  });
  console.log(`${MID} | initialized`);
});

Hooks.on("renderCombatTracker", (app, html) => {
  if (!game.user?.isGM || !game.combat) return;
  const root = (html instanceof HTMLElement ? html : html?.[0]) || document;
  let rows = root.querySelectorAll("li.combatant[data-combatant-id]");
  if (!rows.length) rows = document.querySelectorAll("#combat li.combatant[data-combatant-id], .combat-tracker li.combatant[data-combatant-id]");
  for (const li of rows) {
    li.setAttribute("draggable", "true");
    li.addEventListener("dragstart", onDragStart);
    li.addEventListener("dragover", onDragOver);
    li.addEventListener("dragleave", onDragLeave);
    li.addEventListener("drop", onDrop);
    li.addEventListener("dragend", onDragEnd);
  }
});

function clearMarks() {
  document.querySelectorAll("li.combatant.cdr-above, li.combatant.cdr-below")
    .forEach(el => el.classList.remove("cdr-above", "cdr-below"));
}
function inUpperHalf(ev, li) {
  const r = li.getBoundingClientRect();
  return (ev.clientY - r.top) < r.height / 2;
}
function adjacent(li, dir, skipId) {
  let n = li[dir];
  while (n && (!n.dataset?.combatantId || n.dataset.combatantId === skipId)) n = n[dir];
  return n;
}

function onDragStart(ev) {
  // Don't hijack clicks on the initiative input or control buttons.
  if (ev.target.closest("input, button, a")) { ev.preventDefault(); return; }
  draggedId = ev.currentTarget.dataset.combatantId;
  ev.dataTransfer.effectAllowed = "move";
  try { ev.dataTransfer.setData("text/plain", draggedId); } catch (e) {}
}
function onDragOver(ev) {
  if (!draggedId) return;
  ev.preventDefault();
  ev.dataTransfer.dropEffect = "move";
  const li = ev.currentTarget;
  const up = inUpperHalf(ev, li);
  li.classList.toggle("cdr-above", up);
  li.classList.toggle("cdr-below", !up);
}
function onDragLeave(ev) { ev.currentTarget.classList.remove("cdr-above", "cdr-below"); }
function onDragEnd() { clearMarks(); draggedId = null; }

async function onDrop(ev) {
  ev.preventDefault();
  const li = ev.currentTarget;
  const above = inUpperHalf(ev, li);
  clearMarks();

  const combat = game.combat;
  const dropId = (ev.dataTransfer?.getData("text/plain")) || draggedId;
  draggedId = null;
  if (!combat || !dropId) return;
  const targetId = li.dataset.combatantId;
  if (dropId === targetId) return;

  const dragged = combat.combatants.get(dropId);
  const target = combat.combatants.get(targetId);
  if (!dragged || !target) return;

  // Bounding pair around the insertion gap (skip the dragged row if adjacent).
  let upperLi, lowerLi;
  if (above) { upperLi = adjacent(li, "previousElementSibling", dropId); lowerLi = li; }
  else       { upperLi = li; lowerLi = adjacent(li, "nextElementSibling", dropId); }
  const upper = upperLi?.dataset?.combatantId ? combat.combatants.get(upperLi.dataset.combatantId) : null;
  const lower = lowerLi?.dataset?.combatantId ? combat.combatants.get(lowerLi.dataset.combatantId) : null;

  const uInit = upper ? Number(upper.initiative ?? 0) : null;
  const lInit = lower ? Number(lower.initiative ?? 0) : null;

  const updates = [];
  let newInit;
  if (uInit === null)      newInit = (lInit ?? 0) + 1;   // dropped at very top
  else if (lInit === null) newInit = uInit - 1;          // dropped at very bottom
  else {
    newInit = (uInit + lInit) / 2;
    if (game.settings.get(MID, "tieReflow") && uInit === lInit && Number.isInteger(uInit)) {
      updates.push({ _id: lower.id, initiative: lInit - 1 });
      newInit = uInit - 0.5;
    }
  }
  updates.push({ _id: dragged.id, initiative: newInit });
  await combat.updateEmbeddedDocuments("Combatant", updates);
}
