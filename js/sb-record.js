'use strict';
/* Still Becoming · one resolved flower record (round 6 §2, "the same individual everywhere").
   A flower is rebuilt from its record in the reveal, the field, the Laboratory and the collective music. Before round 6 each
   rebuild read the CURRENT global settings (System Mapping choices, the event mapping), so changing a setting in the
   Laboratory silently changed every flower that had already joined the field (audit R6-00 §2, issue 6).
   Now the settings that shape a flower are copied into its record when it is generated (the snapshot) and every rebuild
   runs inside that snapshot. Records made before round 6 have no snapshot and keep the old behaviour (current settings). */
const SB_RULES = 'r6.2';
const SNAP_CHOICES = ['identity-source', 'acoustics-roots', 'development-continuous', 'colour-palette'];
function recordSnapshot() {
  const ch = {};
  for (const id of SNAP_CHOICES) ch[id] = window.SB && SB.mapping ? SB.mapping.choice(id) : null;
  return { rules: SB_RULES, choices: ch, mapping: JSON.parse(JSON.stringify(app.mapping)) };
}
function withSnapshot(snap, fn) {
  if (!snap) return fn();
  const M = window.SB && SB.mapping, oc = M && M.choice, om = app.mapping;
  /* a snapshot made before a choice existed keeps what was true then (r6.1 records predate the botanical palette) */
  const BEFORE = { 'colour-palette': 'wheel' };
  if (M) M.choice = id => (snap.choices && id in snap.choices && snap.choices[id] != null) ? snap.choices[id] : (snap.choices && id in BEFORE && !(id in snap.choices)) ? BEFORE[id] : oc(id);
  if (snap.mapping) app.mapping = snap.mapping;
  try { return fn(); } finally { if (M) M.choice = oc; app.mapping = om; }
}
/* development at age t, the same model in the reveal and in the field (issue 2: the field used the older state model) */
function devStates(P, res, t, snap) {
  const c = withSnapshot(snap, () => window.SB && SB.mapping ? SB.mapping.choice('development-continuous') : 'integrated');
  return c === 'lab-only' ? evalStates(P, res, t, null) : lifeStates(P, res, t, { genes: P._lifeGenes || (P._lifeGenes = lifeGenes(P)) });
}
