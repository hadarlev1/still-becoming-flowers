'use strict';
/* R15l · Hadar 2026-12-28 17:38: the hybrid range looked like a bouquet (several real flowers on one plant). She wants new
   plants that do not exist, still flowers, still points, exaggerated. These are morphology sketches: each one changes
   the plant's own anatomy (not by adding other families' flowers) and keeps one plant, one colour family.
   Sketch only [DES/invention]: not yet tied to a life; each note says which life feature could drive it later. */
(function () {
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const petals = P => P.organs.filter(o => o.latent == null && (o.role === 'petal' || o.role === 'ray'));
  const leaves = P => P.organs.filter(o => o.latent == null && o.role === 'leaf');
  const stemOf = P => P.organs.find(o => o.kind === 'axis' && o.role === 'stem' && o.parent === -1);
  let R = Math.random;
  function addOrgan(P, o) { o.id = P.organs.length; o.thr = .12 + R() * .78; o.ph = R() * TAU; o.useed = hash('u', P.G.seed, o.id, 'morph'); o.fx = R() - .5; o.fz = R() - .5; o.rvec = norm([R() - .5, 0, R() - .5]); o.latent = null; o.rel = 0; P.organs.push(o); (P.regions[o.region] = P.regions[o.region] || []).push(o.id); return o; }
  /* copy the parts of the crown flower onto a new parent axis, scaled */
  function copyFlower(P, srcParent, newParent, f, birth) {
    const parts = P.organs.filter(o => o.latent == null && o.parent === srcParent && o.kind !== 'axis');
    for (const o of parts) { const c = Object.assign({}, o); for (const k of ['L', 'W', 'R', 'h', 'head', 'off']) if (typeof c[k] === 'number') c[k] *= f; c.parent = newParent; c.birth = birth; addOrgan(P, c); }
    return parts.length;
  }
  const crownParent = P => { const m = new Map(); for (const p of petals(P)) if (p.region === 'crown') m.set(p.parent, (m.get(p.parent) || 0) + 1); const e = [...m.entries()].sort((a, b) => b[1] - a[1])[0]; return e ? e[0] : null; };

  const DIRS = [
    { id: 'coil', name: 'Coil', he: 'ספירלה', arch: 'solitary', why: 'could follow how many times the life turned',
      geno(G) { G.leafN = Math.max(6, G.leafN); },
      organs(P) { const s = stemOf(P), cp = crownParent(P); if (!s || cp == null) return; const H = s.len; s.len = H * .35;
        // a helix of short segments above a short straight stem; the flower moves to its end
        // a rising helix of short straight segments, placed in world space above the short stem; the flower moves to its end
        const top = [0, s.len, 0], n = 30, r = H * .14, turns = 2.2, rise = H * .75, pt = k => { const a = k / n * turns * TAU; return [r * Math.sin(a), top[1] + rise * k / n, r * (1 - Math.cos(a))]; };
        let par = s.id; for (let k = 0; k < n; k++) { const a = pt(k), b = pt(k + 1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
          const ax = addOrgan(P, { kind: 'axis', role: 'branch', parent: -1, base: a, d0: norm(d), cvec: [0, 1, 0], len: L * 1.04, segs: 3, w0: P.G.stemW * (1 - .5 * k / n), w1: P.G.stemW * (1 - .5 * (k + 1) / n), curv: 0, birth: s.birth + s.grow * (.35 + .6 * k / n), grow: s.grow * .12, region: 'stem' }); par = ax.id; }
        const old = P.organs.filter(o => o.parent === cp && o.kind !== 'axis' && o.latent == null); copyFlower(P, cp, par, 1.15, s.birth + s.grow); for (const o of old) o.latent = 999; P.height = s.len + rise + P.G.flowerSize; } },   // children must come after their parent in the organ list
    { id: 'thread', name: 'Thread petals', he: 'עלי כותרת חוטיים', arch: 'bowl', why: 'could follow long periods (duration)',
      geno(G) { G.merosity = 9; G.petalWhorls = 2; },
      organs(P) { for (const p of petals(P)) { p.L *= 3.2; p.W *= .22; p.curl0 = -.9; p.wide = .2; p.el = Math.max(p.el, 70 * D); } } },
    { id: 'tower', name: 'Flower out of a flower', he: 'פרח מתוך פרח', arch: 'solitary', why: 'each period that mattered rises out of the one before',
      geno(G) { G.height *= .8; },
      organs(P) { const cp = crownParent(P); if (cp == null) return; let par = cp, f = 1; for (let k = 0; k < 4; k++) { f *= .74; const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: par, at: 1, az: k * 2.4, el: (6 + 8 * k) * D, len: P.G.flowerSize * (.9 - .1 * k), segs: 8, w0: P.G.stemW * .4 * f, w1: P.G.stemW * .3 * f, cmode: 'up', curv: .5, birth: 8 + k * 1.2, grow: 1.5, region: 'crown' }); copyFlower(P, cp, ax.id, f, 9 + k * 1.2); par = ax.id; } P.height *= 1.5; } },
    { id: 'fountain', name: 'Fountain', he: 'מזרקה', arch: 'pendant', why: 'could follow what weighed on the person (lasting)',
      geno(G) { G.nFlowers = Math.max(7, G.nFlowers); G.reflex = 1.4; },
      organs(P) { for (const p of petals(P)) { p.L *= 3.4; p.W *= .3; p.wide = .25; p.el = 172 * D; p.curl0 = -2.2; } for (const o of P.organs) if (o.kind === 'axis' && o.role === 'pedicel') { o.len *= 1.8; o.droop0 = 2.2; } } },
    { id: 'leafbloom', name: 'Leaves becoming petals', he: 'עלים שהופכים לפרח', arch: 'solitary', why: 'could follow change across the whole life, bottom (childhood) to top (now)',
      geno(G) { G.leafMode = 'alternate'; G.leafN = 16; G.height *= 1.2; },
      organs(P) { const L = leaves(P).sort((a, b) => (a.at || 0) - (b.at || 0)); L.forEach((l, i) => { const u = i / Math.max(1, L.length - 1); l.L *= 1.2 + .9 * u; if (u > .35) { l.role = 'petal'; l.curl0 = -.4 - u * .9; l.W *= 1.4; l.el = (40 + 40 * u) * D; } }); } },
    { id: 'fan', name: 'One-sided fan', he: 'מניפה חד־צדדית', arch: 'solitary', why: 'could follow how unbalanced or one-sided a period felt, said in their words',
      geno(G) { G.merosity = 13; G.zyg = 1; G.petalWhorls = 2; },
      organs(P) { const ps = petals(P); const az0 = ps.length ? ps[0].az : 0; ps.forEach((p, i) => { p.az = az0 + (i / ps.length - .5) * 150 * D; p.L *= 1.9 + .8 * Math.sin(i / ps.length * Math.PI); p.el = 82 * D; }); } },
    /* R15l b (Hadar 17:48: 2, 3, 4, 5 yes but tighter, one coherent new plant, not things stuck together; 1 and 6 no;
       more extreme ideas). Extreme here = one real botanical trait pushed far past nature while the plant stays one body. */
    { id: 'thread2', name: 'Thread petals, tighter', he: 'חוטים, מהודק', arch: 'bowl', why: 'long periods → longer threads',
      geno(G) { G.merosity = 14; G.petalWhorls = 3; G.leafN = Math.min(G.leafN, 3); },
      organs(P) { const ps = petals(P); ps.forEach((p, i) => { const w = Math.floor(i / 14); p.L *= 4.2 - w * 1.1; p.W *= .16; p.wide = .15; p.curl0 = -.5 - .5 * w; p.el = (58 + 12 * w) * D; }); } },
    { id: 'tower2', name: 'Flower out of a flower, nested', he: 'פרח מתוך פרח, מקונן', arch: 'solitary', why: 'each period that mattered rises out of the one before',
      geno(G) { G.height *= .85; },
      organs(P) { const cp = crownParent(P); if (cp == null) return; let par = cp, f = 1; const n = 6; for (let k = 0; k < n; k++) { f *= .8; const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: par, at: 1, az: k * 2.4, el: 3 * D, len: P.G.flowerSize * .42 * f, segs: 4, w0: P.G.stemW * .35 * f, w1: P.G.stemW * .3 * f, cmode: 'up', curv: .1, birth: 8 + k, grow: 1.2, region: 'crown' }); copyFlower(P, cp, ax.id, f, 8.5 + k); par = ax.id; } P.height *= 1.25; } },
    { id: 'veil', name: 'Veil (one hanging flower)', he: 'הינומה', arch: 'solitary', why: 'what stayed with the person → how far the veil falls',
      geno(G) { G.merosity = 12; G.petalWhorls = 2; G.height *= 1.2; G.leafN = Math.min(G.leafN, 3); },
      organs(P) { const H = P.height, ps = petals(P); ps.forEach((p, i) => { const w = i % 2; p.L = H * (.62 - .14 * w); p.W = Math.max(3, p.W * .5); p.wide = .28; p.el = (150 + 14 * w) * D; p.curl0 = .35; p.cup = .1; }); } },
    { id: 'leafbloom2', name: 'Leaves becoming petals, continuous', he: 'עלים לפרח, רציף', arch: 'solitary', why: 'childhood at the bottom, now at the top',
      geno(G) { G.leafMode = 'alternate'; G.leafN = 26; G.height *= 1.3; },
      organs(P) { const L = leaves(P).sort((a, b) => (a.at || 0) - (b.at || 0)); L.forEach((l, i) => { const u = i / Math.max(1, L.length - 1); l.L *= 1.3 - .5 * u; l.W *= 1 + .6 * u; l.el = (35 + 55 * u) * D; l.curl0 = -.2 - 1.1 * u * u; if (u > .3) l.role = 'petal'; l.at = .08 + .9 * Math.pow(u, .8); });
        const cp = crownParent(P); for (const p of petals(P)) if (p.parent === cp) { p.L *= .7; } } },
    { id: 'globe', name: 'Globe of petals', he: 'כדור עלי כותרת', arch: 'solitary', why: 'how many moments mattered → how full the sphere is',
      geno(G) { G.height *= .9; },
      organs(P) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); const n = 140;
        for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, el = Math.acos(Math.max(-1, Math.min(1, y))); addOrgan(P, Object.assign({}, tpl, { az: i * 2.39996, el, L: tpl.L * .55, W: tpl.W * .45, curl0: .15, cup: .4, birth: tpl.birth + .4 * i / n, region: 'crown' })); }
        for (const p of petals(P)) if (p.parent === cp && p.id < P.organs.length - n) p.latent = 999; } },
    { id: 'cone', name: 'Spiral cone', he: 'חרוט ספירלי', arch: 'solitary', why: 'age → each turn of the spiral',
      geno(G) {},
      organs(P) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); const n = 90;
        const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: P.G.flowerSize * 2.6, segs: 12, w0: P.G.stemW * .5, w1: P.G.stemW * .1, cmode: 'up', curv: 0, birth: tpl.birth, grow: 2, region: 'crown' });
        for (let i = 0; i < n; i++) { const u = i / n; addOrgan(P, Object.assign({}, tpl, { parent: col.id, at: u, az: i * 2.39996, el: (95 - 60 * u) * D, L: tpl.L * (1.1 - .85 * u), W: tpl.W * (1 - .7 * u), off: 0, curl0: -.3, birth: tpl.birth + 2 * u, region: 'crown' })); }
        for (const p of petals(P)) if (p.parent === cp) p.latent = 999; P.height += P.G.flowerSize * 2.6; } },
    { id: 'stamens', name: 'Inside out (stamens become the flower)', he: 'מבפנים החוצה', arch: 'bowl', why: 'what was inside comes out (a moment seen differently later)',
      geno(G) { G.stamenN = 14; },
      organs(P) { const cp = crownParent(P); if (cp == null) return; for (const p of petals(P)) if (p.parent === cp) { p.L *= .35; }
        const fil = P.organs.find(o => o.kind === 'filament' && o.parent === cp); if (!fil) return; const n = 120;
        for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n; addOrgan(P, Object.assign({}, fil, { az: i * 2.39996, el: Math.acos(y) * .95, L: P.G.flowerSize * (2.2 + 1.2 * ((i * 7) % 5) / 5), head: Math.max(1.2, P.G.flowerSize * .06), birth: fil.birth + .5 * i / n })); } } },
    /* R15l c (Hadar 17:54: yes to thread petals, leaves→petals, inside out; spiral cone "not enough"; no to globe, veil).
       What she likes: fine lines and air, one organ turning into another; not solid masses. */
    { id: 'spiralthreads', name: 'Spiral of threads', he: 'ספירלת חוטים', arch: 'solitary', why: 'age → each turn; long periods → longer threads',
      geno(G) { G.height *= .8; G.leafN = Math.min(G.leafN, 3); },
      organs(P) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); const n = 150, CL = P.G.flowerSize * 5;
        const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: CL, segs: 20, w0: P.G.stemW * .45, w1: P.G.stemW * .08, cmode: 'up', curv: .15, birth: tpl.birth, grow: 3, region: 'crown' });
        for (let i = 0; i < n; i++) { const u = i / n; addOrgan(P, Object.assign({}, tpl, { parent: col.id, at: u, az: i * 2.39996, el: (100 - 70 * u) * D, L: P.G.flowerSize * (3.4 - 2.6 * u), W: Math.max(1.2, tpl.W * .09), wide: .12, full: .6, off: 0, curl0: -.8 - .6 * u, birth: tpl.birth + 3 * u, region: 'crown' })); }
        for (const p of petals(P)) if (p.parent === cp) p.latent = 999; P.height += CL; } },
    { id: 'threadleaves', name: 'Leaves dissolving into threads', he: 'עלים שנפרמים לחוטים', arch: 'solitary', why: 'childhood at the bottom (whole leaves), now at the top (threads, flower)',
      geno(G) { G.leafMode = 'alternate'; G.leafN = 30; G.height *= 1.35; },
      organs(P) { const L = leaves(P).sort((a, b) => (a.at || 0) - (b.at || 0)); L.forEach((l, i) => { const u = i / Math.max(1, L.length - 1); l.at = .06 + .9 * Math.pow(u, .85); l.L *= 1.1 + 1.3 * u; l.W *= Math.max(.08, 1 - 1.15 * u); l.wide = Math.max(.12, .5 - .4 * u); l.el = (40 + 40 * u) * D; l.curl0 = -.3 - 1.2 * u; if (u > .45) l.role = 'petal'; });
        const cp = crownParent(P); for (const p of petals(P)) if (p.parent === cp) { p.L *= 2.8; p.W *= .14; p.wide = .14; p.curl0 = -.9; } } },
    { id: 'stamencolumn', name: 'Column of stamens', he: 'עמוד של אבקנים', arch: 'bowl', why: 'what was inside comes out, layer after layer (one tier per period)',
      geno(G) { G.leafN = Math.min(G.leafN, 3); },
      organs(P) { const cp = crownParent(P); if (cp == null) return; for (const p of petals(P)) if (p.parent === cp) p.L *= .3; const fil = P.organs.find(o => o.kind === 'filament' && o.parent === cp); if (!fil) return; const CL = P.G.flowerSize * 4.2;
        const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: CL, segs: 18, w0: P.G.stemW * .35, w1: P.G.stemW * .1, cmode: 'up', curv: .1, birth: fil.birth, grow: 3, region: 'crown' });
        const n = 220; for (let i = 0; i < n; i++) { const u = i / n, tier = Math.floor(u * 5), v = (u * 5) % 1; addOrgan(P, Object.assign({}, fil, { parent: col.id, at: u, az: i * 2.39996, el: (60 + 50 * v) * D, L: P.G.flowerSize * (2.6 - 1.6 * u) * (.6 + .4 * v), head: Math.max(1, P.G.flowerSize * .05), birth: fil.birth + 3 * u })); }
        P.height += CL; } },
    { id: 'forkpetals', name: 'Petals that branch', he: 'עלי כותרת שמתפצלים', arch: 'solitary', why: 'each turn in the life → one more fork',
      geno(G) { G.leafN = Math.min(G.leafN, 4); },
      organs(P) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); const n = 7, S = P.G.flowerSize;
        const fork = (par, len, depth, az, el, b) => { const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: par, at: 1, az, el, len, segs: 5, w0: Math.max(.35, P.G.stemW * .16 * (depth + 1) / 4), w1: Math.max(.3, P.G.stemW * .12 * depth / 4), cmode: 'up', curv: .35, birth: b, grow: 1.2, region: 'crown' });
          if (depth === 0) { addOrgan(P, Object.assign({}, tpl, { parent: ax.id, at: 1, az: 0, el: 20 * D, L: S * .35, W: S * .14, off: 0, birth: b + 1, region: 'crown' })); return; }
          for (const s2 of [-1, 1]) fork(ax.id, len * .62, depth - 1, s2 * 28 * D + az * .1, 26 * D, b + .8); };
        for (let k = 0; k < n; k++) fork(cp, S * 1.4, 3, k / n * TAU, 78 * D, tpl.birth);
        for (const p of petals(P)) if (p.parent === cp && p !== tpl && !p._k) p.latent = 999; tpl.latent = 999; P.height += S * 2.2; } },
    { id: 'bottlebrush', name: 'Stamens along the whole stem', he: 'אבקנים לאורך כל הגבעול', arch: 'bowl', why: 'every age of the life flowers, from the ground up',
      geno(G) { G.leafN = 4; G.height *= 1.3; },
      organs(P) { const s = stemOf(P), cp = crownParent(P); const fil = P.organs.find(o => o.kind === 'filament'); if (!s || !fil) return; const n = 420;
        for (let i = 0; i < n; i++) { const u = i / n; addOrgan(P, Object.assign({}, fil, { parent: s.id, at: .3 + .7 * u, az: i * 2.39996, el: (88 - 30 * u) * D, L: P.G.flowerSize * (1.2 + 1.1 * Math.sin(u * Math.PI)), head: Math.max(1, P.G.flowerSize * .045), birth: s.birth + s.grow * (.3 + .7 * u) })); }
        for (const p of petals(P)) if (p.parent === cp) { p.L *= 2.2; p.W *= .16; p.wide = .14; p.curl0 = -.9; } } },
    /* R15l d (Hadar 17:59: yes to 13, petals that branch): three ways further */
    { id: 'fork2', name: 'Branching petals, deeper and curling', he: 'מתפצלים, עמוק ומסתלסל', arch: 'solitary', why: 'more turns in the life → more forks',
      geno(G) { G.leafN = Math.min(G.leafN, 4); },
      organs(P) { forkFlower(P, { n: 9, depth: 4, len: 1.5, spread: 34, el: 82, curl: .9, tip: 'petal' }); } },
    { id: 'fork3', name: 'Branching petals ending in threads', he: 'מתפצלים עם קצות חוטים', arch: 'solitary', why: 'branches = turns, threads = long periods',
      geno(G) { G.leafN = Math.min(G.leafN, 4); },
      organs(P) { forkFlower(P, { n: 8, depth: 3, len: 1.4, spread: 30, el: 76, curl: .45, tip: 'thread' }); } },
    { id: 'fork4', name: 'The whole plant branches into petals', he: 'כל הצמח מתפצל לפרחים', arch: 'solitary', why: 'leaves below (childhood) branch more and more toward the flower (now)',
      geno(G) { G.leafN = 2; G.height *= 1.15; },
      organs(P) { forkFlower(P, { n: 7, depth: 3, len: 1.4, spread: 30, el: 80, curl: .5, tip: 'petal' }); const s = stemOf(P); for (let k = 0; k < 6; k++) { const u = k / 5; forkFrom(P, s.id, .25 + .55 * u, k * 2.39996, (70 - 25 * u) * D, P.G.flowerSize * (.7 + .5 * u), 1 + Math.round(u * 2), 'leaf', s.birth + s.grow * (.3 + .6 * u)); } } },
    /* R15m (Hadar 18:02: even more extreme; e.g. square petals, still organic) */
    { id: 'squares', name: 'Square petals', he: 'עלי כותרת מרובעים', arch: 'solitary', why: '',
      geno(G) { G.merosity = 4; G.petalWhorls = 3; },
      organs(P) { petals(P).forEach((p, i) => { const w = Math.floor(i / 4); p.shape = 'square'; p.L *= 1.5 - .3 * w; p.W = p.L * .9; p.cup = .05; p.curl0 = .05; p.az += w * Math.PI / 4 * .5; p.el = (70 - 14 * w) * D; }); } },
    { id: 'pixels', name: 'Pixel petals', he: 'עלי כותרת מפיקסלים', arch: 'bowl', why: '',
      geno(G) { G.merosity = 7; G.petalWhorls = 2; },
      organs(P) { for (const p of petals(P)) { p.shape = 'stepped'; p.pix = 9; p.L *= 1.6; p.W *= 1.1; p.cup = .1; } for (const l of leaves(P)) { l.shape = 'stepped'; l.pix = 8; } } },
    { id: 'triangles', name: 'Triangle fan', he: 'מניפת משולשים', arch: 'solitary', why: '',
      geno(G) { G.merosity = 16; G.petalWhorls = 2; },
      organs(P) { petals(P).forEach((p, i) => { p.shape = 'triangle'; p.L *= 2 - .6 * Math.floor(i / 16); p.W = p.L * .32; p.cup = 0; p.curl0 = .1; p.el = (75 - 25 * Math.floor(i / 16)) * D; }); } },
    { id: 'crystal', name: 'Crystal (diamond facets)', he: 'גביש', arch: 'solitary', why: '',
      geno(G) { G.merosity = 6; G.petalWhorls = 4; },
      organs(P) { petals(P).forEach((p, i) => { const w = Math.floor(i / 6); p.shape = 'diamond'; p.L *= 1.9 - .32 * w; p.W = p.L * .55; p.cup = 0; p.curl0 = 0; p.el = (22 + 18 * w) * D; }); } },
    { id: 'squarefork', name: 'Branching petals ending in squares', he: 'מתפצלים עם ריבועים', arch: 'solitary', why: '',
      geno(G) { G.leafN = Math.min(G.leafN, 4); },
      organs(P) { const n0 = P.organs.length; forkFlower(P, { n: 8, depth: 3, len: 1.4, spread: 30, el: 80, curl: .4, tip: 'petal' }); for (let i = n0; i < P.organs.length; i++) { const o = P.organs[i]; if (o.kind === 'lamina') { o.shape = 'square'; o.W = o.L * .95; o.L *= 1.2; o.W *= 1.2; o.cup = 0; } } } },
    { id: 'squareleaves', name: 'Square leaves becoming square petals', he: 'עלים מרובעים לפרח', arch: 'solitary', why: '',
      geno(G) { G.leafMode = 'alternate'; G.leafN = 22; G.height *= 1.3; },
      organs(P) { const L = leaves(P).sort((a, b) => (a.at || 0) - (b.at || 0)); L.forEach((l, i) => { const u = i / Math.max(1, L.length - 1); l.at = .08 + .88 * Math.pow(u, .85); l.shape = 'square'; l.L *= .7 + .3 * u; l.W = l.L * (.4 + .5 * u); l.cup = 0; l.curl0 = -.1 * u; l.el = (40 + 45 * u) * D; if (u > .4) l.role = 'petal'; });
        for (const p of petals(P)) { p.shape = 'square'; p.W = p.L * .9; } } }
  ];
  /* a forking structure from a parent: each fork splits in two, tips end in a small petal, thread or leaf */
  function forkFrom(P, parent, at, az, el, len, depth, tip, b, o) { o = o || {}; const tplP = petals(P).find(p => p.latent == null) || petals(P)[0], tplL = leaves(P)[0], S = P.G.flowerSize;
    const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent, at, az, el, len, segs: 5, w0: Math.max(.35, P.G.stemW * .14 * (depth + 1) / 3), w1: Math.max(.3, P.G.stemW * .1 * (depth + .5) / 3), cmode: 'up', curv: o.curl || .35, birth: b, grow: 1.2, region: tip === 'leaf' ? 'leaves' : 'crown' });
    if (depth === 0) { const t = tip === 'leaf' && tplL ? tplL : tplP; if (!t) return; const c = Object.assign({}, t, { parent: ax.id, at: 1, az: 0, el: 22 * D, off: 0, birth: b + 1, region: tip === 'leaf' ? 'leaves' : 'crown', latent: null });
      if (tip === 'thread') Object.assign(c, { L: S * 1.1, W: Math.max(1, S * .03), wide: .12, curl0: -.9 }); else if (tip === 'leaf') Object.assign(c, { L: S * .55, W: S * .2 }); else Object.assign(c, { L: S * .35, W: S * .14 });
      addOrgan(P, c); return; }
    for (const s2 of [-1, 1]) forkFrom(P, ax.id, 1, s2 * (o.spread || 28) * D, 26 * D, len * .62, depth - 1, tip, b + .8, o); }
  function forkFlower(P, o) { const cp = crownParent(P); if (cp == null) return; const old = petals(P).filter(p => p.parent === cp), S = P.G.flowerSize;
    for (let k = 0; k < o.n; k++) forkFrom(P, cp, 1, k / o.n * TAU, o.el * D, S * o.len, o.depth, o.tip, (old[0] || {}).birth || 8, { spread: o.spread, curl: o.curl });
    for (const p of old) p.latent = 999; P.height += S * 2.4; }
  function make(dir, seed, voice) {
    R = rng(hash('morph', dir.id, seed));
    const G = makeGenotype(dir.arch, seed, voice, false); dir.geno(G); const P = build(G, voice, null); dir.organs(P); computeAnchors(P); return P;
  }
  /* R15n (Hadar 18:38: "many options, even imperfect"): a mixer that combines 2-4 operators from the vocabulary she
     responded to (threads, geometry, branching, columns, organs turning into others, stamens) on one plant. */
  const OPS = {
    thread: { g(G, r) { G.merosity = 8 + Math.floor(r() * 12); }, o(P, r) { const k = 2 + r() * 3; for (const p of petals(P)) { p.L *= k; p.W *= .1 + r() * .14; p.wide = .14; p.curl0 = -.3 - r() * 1.2; } } },
    shape: { o(P, r) { const sh = ['square', 'triangle', 'diamond', 'stepped'][Math.floor(r() * 4)], px = r() < .35 ? 6 + Math.floor(r() * 6) : 0; for (const p of P.organs) if (p.kind === 'lamina' && (p.role === 'petal' || p.role === 'ray')) { p.shape = sh; if (px) p.pix = px; if (sh === 'square') p.W = p.L * (.6 + r() * .4); } } },
    whorls: { g(G, r) { G.petalWhorls = 2 + Math.floor(r() * 3); G.merosity = 5 + Math.floor(r() * 10); } },
    reflex: { o(P, r) { const e = 110 + r() * 60; for (const p of petals(P)) { p.el = e * D; p.curl0 = -r() * 1.5; } } },
    upright: { o(P, r) { const e = 8 + r() * 25; for (const p of petals(P)) { p.el = e * D; p.L *= 1.4 + r(); } } },
    fork: { o(P, r) { forkFlower(P, { n: 5 + Math.floor(r() * 6), depth: 2 + Math.floor(r() * 3), len: 1 + r(), spread: 20 + r() * 25, el: 50 + r() * 45, curl: .2 + r() * .8, tip: r() < .5 ? 'petal' : 'thread' }); } },
    column: { o(P, r) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); if (!tpl) return; const n = 60 + Math.floor(r() * 140), CL = P.G.flowerSize * (2 + r() * 4), th = r() < .5;
      const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: CL, segs: 16, w0: P.G.stemW * .4, w1: P.G.stemW * .08, cmode: 'up', curv: r() * .4, birth: tpl.birth, grow: 3, region: 'crown' });
      const a = 60 + r() * 60, b = r() * 60; for (let i = 0; i < n; i++) { const u = i / n; addOrgan(P, Object.assign({}, tpl, { parent: col.id, at: u, az: i * 2.39996, el: (a - b * u) * D, L: P.G.flowerSize * (th ? 2.6 : 1.1) * (1 - .75 * u), W: th ? Math.max(1, tpl.W * .08) : tpl.W * (1 - .6 * u), off: 0, curl0: th ? -.9 : -.2, birth: tpl.birth + 3 * u, region: 'crown' })); }
      for (const p of petals(P)) if (p.parent === cp) p.latent = 999; P.height += CL; } },
    leafpetal: { g(G, r) { G.leafMode = 'alternate'; G.leafN = 14 + Math.floor(r() * 16); G.height *= 1.25; }, o(P, r) { const L = leaves(P).sort((a, b) => (a.at || 0) - (b.at || 0)), th = r() < .5; L.forEach((l, i) => { const u = i / Math.max(1, L.length - 1); l.at = .08 + .88 * Math.pow(u, .85); l.el = (35 + 50 * u) * D; l.curl0 = -.2 - u; if (th) { l.L *= 1 + 1.5 * u; l.W *= Math.max(.08, 1 - u); } if (u > .4) l.role = 'petal'; }); } },
    stamens: { g(G) { G.stamenN = 14; }, o(P, r) { const cp = crownParent(P); const fil = P.organs.find(o => o.kind === 'filament'); if (cp == null || !fil) return; for (const p of petals(P)) if (p.parent === cp) p.L *= .2 + r() * .4; const n = 60 + Math.floor(r() * 120), up = r();
      for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n; addOrgan(P, Object.assign({}, fil, { parent: fil.parent, az: i * 2.39996, el: Math.acos(y) * (.4 + .6 * up), L: P.G.flowerSize * (1.5 + 2 * r()), head: Math.max(1, P.G.flowerSize * .05), birth: fil.birth + .5 * i / n })); } } },
    uneven: { o(P, r) { const ps = petals(P), f = 1 + Math.floor(r() * 3); ps.forEach((p, i) => { p.L *= .5 + 1.5 * Math.abs(Math.sin(i / ps.length * Math.PI * f)); }); } },
    tower: { o(P, r) { const cp = crownParent(P); if (cp == null) return; let par = cp, f = 1; const n = 3 + Math.floor(r() * 4), g = .7 + r() * .2; for (let k = 0; k < n; k++) { f *= g; const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: par, at: 1, az: k * 2.4, el: r() * 20 * D, len: P.G.flowerSize * (.3 + r() * .8) * f, segs: 4, w0: P.G.stemW * .35 * f, w1: P.G.stemW * .3 * f, cmode: 'up', curv: .2, birth: 8 + k, grow: 1.2, region: 'crown' }); copyFlower(P, cp, ax.id, f, 8.5 + k); par = ax.id; } P.height *= 1.4; } }
  };
  const OPK = Object.keys(OPS), ARCHS = ['solitary', 'bowl', 'capitulum', 'trumpet', 'solitary', 'bowl'];
  /* R15o (Hadar's pins on the 120 options): reflexed petals were mostly a no (14 of 25), trumpet the weakest base;
     branching, leaves becoming petals and extra whorls were liked most. o.ops/o.arch force a recipe (variations of a
     favourite); o.w weights the operator pool. Without o the sequence is unchanged, so options 1-120 still reproduce. */
  const W3 = { fork: 2.2, leafpetal: 2.2, whorls: 2.5, column: 1.6, upright: 1.8, thread: .35, uneven: 1.3, stamens: .7, shape: 1.8, tower: .6, reflex: .1 }; // 18:54: one shape, fewer threads, real petals
  const W2 = { fork: 3, leafpetal: 2.5, whorls: 2.5, column: 2, upright: 1.6, thread: 1.4, uneven: 1.4, stamens: 1.3, shape: 1.1, tower: .8, reflex: .15 };
  function pickW(r, pool, w) { let s = 0; for (const o of pool) s += w[o] || 1; let x = r() * s; for (let i = 0; i < pool.length; i++) { x -= w[pool[i]] || 1; if (x <= 0) return i; } return pool.length - 1; }
  function mix(seed, o) { const r = rng(hash('mix', seed)); R = r; const k = 2 + Math.floor(r() * 3), ops = []; const pool = [...OPK];
    if (o && o.ops) ops.push(...o.ops); else while (o && o.w && ops.length < Math.min(k, o.kmax || 4) && pool.length) { const p = pool.splice(pickW(r, pool, o.w), 1)[0]; if ((p === 'fork' && (ops.includes('column') || ops.includes('tower'))) || ((p === 'column' || p === 'tower') && ops.includes('fork')) || (p === 'column' && ops.includes('tower')) || (p === 'tower' && ops.includes('column'))) continue; ops.push(p); }
    while (!o && ops.length < k && pool.length) { const o = pool.splice(Math.floor(r() * pool.length), 1)[0]; if ((o === 'fork' && (ops.includes('column') || ops.includes('tower'))) || ((o === 'column' || o === 'tower') && ops.includes('fork')) || (o === 'column' && ops.includes('tower')) || (o === 'tower' && ops.includes('column'))) continue; ops.push(o); }
    // structure first, then surface: fork/column/tower before shape and thread
    const order = ['whorls', 'leafpetal', 'stamens', 'tower', 'column', 'fork', 'reflex', 'upright', 'uneven', 'thread', 'shape']; ops.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const AR = o && o.w ? ['solitary', 'bowl', 'capitulum', 'bowl', 'capitulum', 'solitary'] : ARCHS, a0 = AR[Math.floor(r() * AR.length)], arch = (o && o.arch) || a0, v = (o && o.voice) || simVoice(seed), G = makeGenotype(arch, seed, v, false); for (const o of ops) if (OPS[o].g) OPS[o].g(G, r);
    const P = build(G, v, (o && o.imp) || null); for (const o of ops) if (OPS[o].o) { try { OPS[o].o(P, r); } catch (e) { console.warn('mix op', o, e); } } computeAnchors(P); { let top = 0; for (const a of P.anchors) if (a && a[1] > top) top = a[1]; P.height = Math.max(P.height, top / 1.05);
      if (o && o.fit) { let t = 0; P.organs.forEach((g, i) => { const a = P.anchors[i]; if (a && g.L) t = Math.max(t, a[1] + g.L); }); P.height = Math.max(P.height, t / 1.02); } } P.mix = ops; return P; }  // o.fit: frame tall/upturned heads (fix round 1)
  /* R15p (Hadar 19:03: round 2 still repeats one style, thin lines with small tips; she wants other kinds of flower,
     not based on that style). A second vocabulary with no threads, forks or stamen bursts: real petals and leaves pushed
     in size, number, layering and outline, on all 15 plant architectures (spikes, umbels, bells, bracts...). */
  const OPS2 = {
    giant: { g(G, r) { G.flowerSize *= 1.8 + r() * 1.4; } },
    broad: { o(P, r) { const k = 1.6 + r() * 1.2; for (const p of petals(P)) { p.W *= k; p.L *= 1.1 + r() * .3; } } },
    layers: { g(G, r) { G.petalWhorls = 4 + Math.floor(r() * 4); G.merosity = Math.max(G.merosity, 5 + Math.floor(r() * 5)); } },
    spiral: { o(P, r) { const ps = petals(P), m = new Map(); for (const p of ps) { const l = m.get(p.parent) || []; l.push(p); m.set(p.parent, l); } const e0 = 15 + r() * 25, e1 = 75 + r() * 30;
      for (const l of m.values()) l.forEach((p, i) => { const u = i / Math.max(1, l.length - 1); p.az = i * 2.39996; p.el = (e0 + (e1 - e0) * u) * D; p.L *= .55 + .7 * u; }); } },
    bigleaves: { g(G, r) { G.leafLen = Math.min(G.leafLen * (1.4 + r() * .5), G.height * .55); G.leafLW *= .7; G.leafN = Math.max(G.leafN, 4); } },
    many: { g(G, r) { G.nFlowers = Math.round(G.nFlowers * (1.8 + r())); G.perTier = Math.round(G.perTier * 1.5); } },
    pagoda: { o(P, r) { const cp = crownParent(P); if (cp == null) return; const tpl = petals(P).find(p => p.parent === cp); if (!tpl) return; const n = 40 + Math.floor(r() * 60), CL = P.G.flowerSize * (2 + r() * 3);
      const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: CL, segs: 16, w0: P.G.stemW * .4, w1: P.G.stemW * .1, cmode: 'up', curv: r() * .3, birth: tpl.birth, grow: 3, region: 'crown' });
      const a = 55 + r() * 40; for (let i = 0; i < n; i++) { const u = i / n; addOrgan(P, Object.assign({}, tpl, { parent: col.id, at: u, az: i * 2.39996, el: (a - 25 * u) * D, L: tpl.L * (1.1 - .8 * u), W: tpl.W * (1.2 - .7 * u), off: 0, curl0: -.15, birth: tpl.birth + 3 * u, region: 'crown' })); }
      for (const p of petals(P)) if (p.parent === cp) p.latent = 999; P.height += CL; } },
    shape: OPS.shape, uneven: OPS.uneven, leafpetal: OPS.leafpetal, whorls: OPS.whorls, upright: OPS.upright, tower: OPS.tower,
    // R15r (Hadar 19:33-19:34 on the old sketch sheets: triangle fan 17 and column of stamens 12 "also interesting")
    triangle: { g(G, r) { G.merosity = Math.max(G.merosity, 10 + Math.floor(r() * 10)); G.petalWhorls = Math.max(G.petalWhorls || 1, 2); },
      o(P, r) { const w = .22 + r() * .16, k = 1.3 + r() * .7; for (const p of petals(P)) { p.shape = 'triangle'; p.L *= k; p.W = p.L * w; p.cup = 0; p.curl0 = .1; } } },
    stamencol: { g(G) { G.stamenN = Math.max(G.stamenN || 0, 10); }, o(P, r) { const cp = crownParent(P); if (cp == null) return; const fil = P.organs.find(o => o.kind === 'filament' && o.parent === cp) || P.organs.find(o => o.kind === 'filament'); if (!fil) return;
      for (const p of petals(P)) if (p.parent === cp) p.L *= .35; const CL = P.G.flowerSize * (2.5 + r() * 2.5), T = 3 + Math.floor(r() * 4), n = 120 + Math.floor(r() * 120);
      const col = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: cp, at: 1, az: 0, el: 0, len: CL, segs: 18, w0: P.G.stemW * .35, w1: P.G.stemW * .1, cmode: 'up', curv: .1, birth: fil.birth, grow: 3, region: 'crown' });
      for (let i = 0; i < n; i++) { const u = i / n, v = (u * T) % 1; addOrgan(P, Object.assign({}, fil, { parent: col.id, at: u, az: i * 2.39996, el: (60 + 50 * v) * D, L: P.G.flowerSize * (2.4 - 1.5 * u) * (.6 + .4 * v), head: Math.max(1, P.G.flowerSize * .05), birth: fil.birth + 3 * u })); }
      P.height += CL; } }
  };
  const ARCH2 = ['solitary', 'raceme', 'umbel', 'cyme', 'pendant', 'capitulum', 'corymb', 'panicle', 'spike', 'whorled', 'spathe', 'trumpet', 'bracts', 'bowl'];
  const W4 = { giant: 2, broad: 2.2, layers: 2, spiral: 1.6, bigleaves: 1.2, many: 1, pagoda: 1.4, shape: 1.6, uneven: 1, leafpetal: 1.5, whorls: 1, upright: 1, tower: .7 };
  // Round-3 ratings (Hadar 2026-12-28): favoured umbel/capitulum/raceme/corymb/bracts, spiral/leafpetal/bigleaves/uneven/giant.
  const W5 = { giant: 1.8, broad: 1.2, layers: .8, spiral: 2.4, bigleaves: 1.8, many: 1, pagoda: .3, shape: 1, uneven: 1.5, leafpetal: 2.5, whorls: .6, upright: 1.2, tower: .5 };
  const AW5 = { umbel: 3, capitulum: 2.5, raceme: 2, corymb: 2, bracts: 1.6, cyme: 1.4, trumpet: .7, solitary: .6, panicle: .5, bowl: .5, spike: .4, pendant: .4, whorled: .3, spathe: .15 };
  // Round-4 ratings (72 pins, 19:24-19:29): umbel/capitulum/cyme/corymb/solitary best; upright/leafpetal/giant best ops; tower/pagoda/layers dropped (top spikes, clumps).
  const W6 = { giant: 2, broad: 1.2, layers: .3, spiral: 2, bigleaves: 1, many: 1.2, pagoda: .05, shape: .9, uneven: .8, leafpetal: 2.5, whorls: 1.5, upright: 2.2, tower: .05, triangle: 1.4, stamencol: .9 };
  const AW6 = { umbel: 3.5, capitulum: 3, cyme: 2, corymb: 2, solitary: 1.5, raceme: 1.2, bracts: 1.2, panicle: .8, trumpet: .4, whorled: .3, spike: .2, bowl: .4, pendant: .2, spathe: .1 };
  function mix2(seed, o) { o = o || {}; const r = rng(hash('mix2', seed)); R = r; const k = 2 + Math.floor(r() * 2), ops = o.ops ? o.ops.slice() : [], pool = Object.keys(OPS2).filter(x => (o.w || W4)[x] != null);  // new ops only when the weights name them, so rounds 3-4 reproduce
    while (!o.ops && ops.length < k && pool.length) { const p = pool.splice(pickW(r, pool, o.w || W4), 1)[0]; if ((p === 'pagoda' && ops.includes('tower')) || (p === 'tower' && ops.includes('pagoda'))) continue; ops.push(p); }
    const order = ['giant', 'layers', 'many', 'bigleaves', 'whorls', 'triangle', 'leafpetal', 'tower', 'pagoda', 'stamencol', 'spiral', 'upright', 'broad', 'uneven', 'shape']; ops.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const arch = o.arch || (o.aw ? ARCH2[pickW(r, ARCH2, o.aw)] : ARCH2[Math.floor(r() * ARCH2.length)]), v = o.voice || simVoice(seed), G = makeGenotype(arch, seed, v, false);
    if (G.flowerSize < 24 && !ops.includes('giant')) G.flowerSize *= 2.2;   // not too small to use in the experience
    for (const o of ops) if (OPS2[o].g) OPS2[o].g(G, r);
    const P = build(G, v, o.imp || null); for (const o of ops) if (OPS2[o].o) { try { OPS2[o].o(P, r); } catch (e) { console.warn('mix2 op', o, e); } } computeAnchors(P); { let top = 0; for (const a of P.anchors) if (a && a[1] > top) top = a[1]; P.height = Math.max(P.height, top / 1.05);
      if (o.fit) { let t = 0; P.organs.forEach((g, i) => { const a = P.anchors[i]; if (a && g.L) t = Math.max(t, a[1] + g.L); }); P.height = Math.max(P.height, t / 1.02); } } P.mix = ops; return P; }  // o.fit: frame tall/upturned heads (fix round 1)
  /* R15s (Hadar 19:46: "you keep repeating the same style and don't learn what worked"). Every round so far kept one
     body plan (stem, leaves, one head, roots) and only changed parameters. These change the body plan itself.
     From her ratings: heads built of many small units, triangle petals, columns, one organ turning into another = yes;
     a single flat flower on a thin stem, or parts that look stuck together = no. Sketches [DES], not tied to a life yet. */
  const hideCrown = P => { const cp = crownParent(P); for (const o of P.organs) if (o.latent == null && o.parent === cp && o.kind !== 'axis') o.latent = 999; return cp; };
  const tplOf = P => P.T || ({ p: petals(P).find(x => x.latent == null) || petals(P)[0], l: leaves(P)[0], f: P.organs.find(o => o.kind === 'filament') });
  const tri = (c, L, w) => Object.assign(c, { shape: 'triangle', L, W: L * w, cup: 0, curl0: .1, wide: .5, full: 1 });
  function head(P, par, S, b, o) { o = o || {}; const t = tplOf(P).p, n = o.n || 12, rings = o.rings || 2;
    for (let w = 0; w < rings; w++) for (let k = 0; k < n; k++) { const c = Object.assign({}, t, { parent: par, at: 1, az: k / n * TAU + w * Math.PI / n, el: ((o.el || 70) - w * (o.dw || 18)) * D, off: S * .05, birth: b + .3 * w, region: 'crown', latent: null });
      if (o.tri) tri(c, S * (1 - .22 * w), o.tri); else Object.assign(c, { L: S * (1 - .2 * w), W: S * (1 - .2 * w) * .45 }); addOrgan(P, c); } }
  const BODY = {
    // 1. the whole plant is one fan: many stalks spread from one point in a single plane, each ending in triangles
    fan: { arch: 'solitary', g(G) { G.height *= .45; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const V = P.V || {}, n = V.n || 15, R0 = (P.G.height * 1.9 + S * 4) * (V.len || 1), spread = V.spread || 82, tw = V.tw || .32, ntri = V.ntri || 7, crv = V.curv || .05;
      for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, len = R0 * (.75 + .25 * Math.cos(u * 1.4)); const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: s.id, at: 1, az: u < 0 ? Math.PI : 0, el: Math.abs(u) * spread * D, len, segs: 14, w0: P.G.stemW * .3, w1: P.G.stemW * .12, cmode: 'up', curv: crv, birth: s.birth + s.grow, grow: 2, region: 'crown' });
        const t = tplOf(P).p; for (let k = 0; k < ntri; k++) addOrgan(P, tri(Object.assign({}, t, { parent: ax.id, at: (V.from || .55) + (1 - (V.from || .55)) * k / (ntri - 1), az: (k % 2 ? 1 : -1) * Math.PI / 2 + (u < 0 ? Math.PI : 0), el: 55 * D, off: 0, birth: ax.birth + 1 + k * .2, region: 'crown', latent: null }), S * (V.tsz || 1) * (.5 + .6 * k / (ntri - 1)), tw)); }
      P.height += R0; } },
    // 2. the stem bends into a hoop; small heads all along it look outward
    hoop: { arch: 'solitary', g(G) { G.height *= .55; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); let par = s.id; const V = P.V || {}, n = V.n || 16, Lk = P.G.height * .32 * (V.lk || 1);
      for (let i = 0; i < n; i++) { const ax = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: par, at: 1, az: 0, el: (V.bend || 21) * D, len: Lk, segs: 4, w0: P.G.stemW * (.6 - .025 * i), w1: P.G.stemW * (.58 - .025 * i), cmode: 'none', cvec: [0, 0, 0], curv: 0, birth: s.birth + s.grow + i * .3, grow: .6, region: 'crown' });
        const hp = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: ax.id, at: 1, az: Math.PI / 2, el: 80 * D, len: S * .5, segs: 3, w0: P.G.stemW * .2, w1: P.G.stemW * .15, cmode: 'none', cvec: [0, 0, 0], curv: 0, birth: ax.birth + .5, grow: .6, region: 'crown' });
        head(P, hp.id, S * (.45 + .35 * Math.sin(i / (n - 1) * Math.PI)), hp.birth + .5, { n: 10, rings: 2, el: 62, tri: .34 }); par = ax.id; }
      P.height += Lk * 4; } },
    // 3. one continuous spiral of organs up the stem: leaf at the bottom, then petal, then stamen at the top
    gradient: { arch: 'solitary', g(G) { G.height *= 1.4; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, T = tplOf(P); hideCrown(P); for (const l of leaves(P)) l.latent = 999; const n = 150;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), sz = S * 2.2 * Math.sin(Math.PI * (.12 + .8 * u)) + S * .4, base = { parent: s.id, at: .1 + .9 * u, az: i * 2.39996, off: 0, birth: s.birth + s.grow * (.2 + .8 * u), latent: null };
        if (u < .3 && T.l) addOrgan(P, Object.assign({}, T.l, base, { L: sz, W: sz * .32, el: (60 - 20 * u) * D, curl0: -.3, region: 'leaves' }));
        else if (u < .8) addOrgan(P, tri(Object.assign({}, T.p, base, { el: (70 - 40 * (u - .3)) * D, region: 'crown' }), sz, .2 + .3 * (u - .3)));
        else if (T.f) addOrgan(P, Object.assign({}, T.f, base, { L: sz * 1.3, el: (20 + 30 * r()) * D, head: Math.max(1, S * .06), region: 'crown' })); }
      if (P.G.colGrad) { const C = P.G.rgb, ks = [C.leaf, C.petal, C.tip, C.center], col = u => { const x = Math.min(2.999, u * 3), i = Math.floor(x), f = x - i; return ks[i].map((v, j) => v + (ks[i + 1][j] - v) * f); };
        P.organs.forEach(o => { if (o.latent == null && o.parent === s.id && o.kind !== 'axis') { const c = col(o.at); o.rgbA = c.map(v => v * .8); o.rgbB = col(Math.min(1, o.at + .08)); } }); } } },
    // 4. the head turns to face you, so its inside is the picture: concentric rings of triangles round an open centre
    face: { arch: 'capitulum', g(G) { G.flowerSize *= 2.6; G.leafN = 4; }, o(P, r) { const cp = crownParent(P), S = P.G.flowerSize, s = stemOf(P); if (cp == null) return; hideCrown(P);
      const nk = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: s.id, at: 1, az: -Math.PI / 2, el: (P.V && P.V.tilt != null ? P.V.tilt : 80) * D, len: S * .5, segs: 6, w0: P.G.stemW * .6, w1: P.G.stemW * .5, cmode: 'none', cvec: [0, 0, 0], curv: 0, birth: s.birth + s.grow, grow: 1, region: 'crown' });
      const V = P.V || {}, nr = V.rings || 4; for (let w = 0; w < nr; w++) head(P, nk.id, S * (1.3 - (1 / nr) * 1.1 * w), nk.birth + 1 + w * .3, { n: (V.n || 18) + w * 3, rings: 1, el: (V.el0 || 88) - w * (V.dEl || 14), tri: V.tri === 0 ? 0 : (V.tri || .26) + .05 * w });
      const f = tplOf(P).f; if (f) for (let i = 0; i < (V.nst || 70); i++) addOrgan(P, Object.assign({}, f, { parent: nk.id, at: 1, az: i * 2.39996, el: Math.sqrt(i / 70) * 70 * D, L: S * .3 * (V.stL || 1), head: Math.max(1, S * .03), birth: nk.birth + 2, latent: null })); } },
    // 5. no stem at all: a wide rosette of leaves on the ground and a huge open bowl sitting right in it
    rosette: { arch: 'bowl', g(G) { G.height *= .12; G.flowerSize *= 2.4; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, T = tplOf(P); for (const l of leaves(P)) l.latent = 999; if (!T.l) return;
      for (let i = 0; i < 26; i++) { const u = i / 25; addOrgan(P, Object.assign({}, T.l, { parent: s.id, at: .05, az: i * 2.39996, el: (82 - 30 * u) * D, L: S * (2.2 - .9 * u), W: S * (2.2 - .9 * u) * .3, curl0: -.4 - .5 * (1 - u), off: 0, birth: s.birth + .2 * i, latent: null, region: 'leaves' })); }
      for (const p of petals(P)) { p.L *= 1.2; p.W *= 1.3; } } },
    // 6. the stem splits like an umbel, and every ray ends in a small dome of its own: a dome made of domes
    domes: { arch: 'solitary', g(G) { G.height *= .8; G.leafN = 4; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const V = P.V || {}, n = V.n || 11, m = V.m || 9;
      for (let i = 0; i < n; i++) { const q = Math.sqrt((i + .5) / n), ray = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: s.id, at: 1, az: i * 2.39996, el: q * (V.spread || 68) * D, len: S * 4.2 * (V.rl || 1), segs: 8, w0: P.G.stemW * .3, w1: P.G.stemW * .2, cmode: 'up', curv: .15, birth: s.birth + s.grow, grow: 1.5, region: 'crown' });
        for (let k = 0; k < m; k++) { const q2 = Math.sqrt((k + .5) / m), pd = addOrgan(P, { kind: 'axis', role: 'pedicel', parent: ray.id, at: 1, az: k * 2.39996, el: q2 * 70 * D, len: S * 1.1, segs: 4, w0: P.G.stemW * .1, w1: P.G.stemW * .08, cmode: 'up', curv: .1, birth: ray.birth + 1.5, grow: 1, region: 'crown' });
          head(P, pd.id, S * .32 * (V.hs || 1), pd.birth + 1, { n: V.hn || 6, rings: V.rings || 1, el: V.hel || 60, tri: V.tri }); } }
      P.height += S * 5.5; } }
  };
  /* R15u (Hadar 20:10 "show me other kinds of flowers"): six more body plans, built from what she kept (heads of many units,
     triangles, columns, domes, a head that faces you, heads that follow a curve). [DES] sketches. */
  const ax = (P, par, at, az, el, len, w, b, o) => addOrgan(P, Object.assign({ kind: 'axis', role: 'pedicel', parent: par, at, az, el: el * D, len, segs: Math.max(4, Math.round(len / 10)), w0: w, w1: w * .7, cmode: 'up', curv: .1, birth: b, grow: 1.5, region: 'crown' }, o || {}));
  function column(P, par, S, b, o) { o = o || {}; const c = ax(P, par, 1, 0, o.el || 0, S * (o.h || 1.4), S * .09, b, { curv: .03 }); const f = P.T.f || tplOf(P).f || { kind: 'filament', role: 'stamen', region: 'crown', grow: 1 }, k = o.n || 90;
    if (f) for (let i = 0; i < k; i++) addOrgan(P, Object.assign({}, f, { parent: c.id, at: .05 + .93 * i / k, az: i * 2.39996, el: (60 + 25 * (i / k)) * D, L: S * (o.fl || .16) * (1 - .5 * i / k), head: Math.max(.9, S * .025), birth: b + 1, latent: null, region: 'crown' }));
    return c; }
  Object.assign(BODY, {
    // 7. candelabra: the stem splits low into upright arms, each ending in a column of stamens wrapped in triangles
    candelabra: { arch: 'solitary', g(G) { G.height *= .6; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = 5;
      for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, a = ax(P, s.id, 1, u < 0 ? Math.PI : 0, Math.abs(u) * 85, P.G.height * (.9 - .25 * Math.abs(u)), P.G.stemW * .5, s.birth + s.grow, { curv: .45 });
        column(P, a.id, S * 1.4, a.birth + 1.5, { h: 1.3, n: 110 }); head(P, a.id, S * 1.3, a.birth + 1.6, { n: 9, rings: 1, el: 35, tri: .3 }); } P.height += P.G.height; } },
    // 8. weeping arch: one stem rises and bends over; heads sit on its back and hang down from it, opening downward
    weeping: { arch: 'solitary', g(G) { G.height *= .8; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); let par = s.id; const n = 12, Lk = P.G.height * .2;
      for (let i = 0; i < n; i++) { const a = ax(P, par, 1, 0, i < 2 ? 4 : 15, Lk, P.G.stemW * (.55 - .03 * i), s.birth + s.grow + i * .3, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        if (i > 1) { const sz = S * 1.6 * (.35 + .55 * Math.sin((i - 1) / (n - 1) * Math.PI)); const h = ax(P, a.id, 1, Math.PI / 2, 120, S * .5, P.G.stemW * .15, a.birth + .5, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); head(P, h.id, sz, h.birth + .5, { n: 11, rings: 2, el: 40, tri: .3 }); }
        par = a.id; } P.height += Lk * 3; } },
    // 9. one stem splits in two; the two heads face away from each other, each showing its inside
    twins: { arch: 'capitulum', g(G) { G.flowerSize *= 2; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const f = P.T.f;
      for (const side of [0, Math.PI]) { const a = ax(P, s.id, 1, side, 62, P.G.height * .6, P.G.stemW * .55, s.birth + s.grow, { curv: .08 }); const nk = ax(P, a.id, 1, side + Math.PI / 2, 70, S * .3, P.G.stemW * .4, a.birth + 1, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        for (let w = 0; w < 3; w++) head(P, nk.id, S * (1.1 - .3 * w), nk.birth + 1 + w * .3, { n: 16 + w * 3, rings: 1, el: 85 - w * 15, tri: .28 });
        if (f) for (let i = 0; i < 40; i++) addOrgan(P, Object.assign({}, f, { parent: nk.id, at: 1, az: i * 2.39996, el: Math.sqrt(i / 40) * 60 * D, L: S * .25, head: Math.max(1, S * .03), birth: nk.birth + 2, latent: null })); }
      P.height += P.G.height * .4; } },
    // 10. a dome made of stamen columns: umbel rays, each ending in its own small column
    columns: { arch: 'solitary', g(G) { G.height *= .8; G.leafN = 4; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = 19;
      for (let i = 0; i < n; i++) { const q = Math.sqrt((i + .5) / n), a = ax(P, s.id, 1, i * 2.39996, q * 75, S * 3.4, P.G.stemW * .25, s.birth + s.grow, { curv: .15 });
        column(P, a.id, S * 1.1, a.birth + 1.5, { h: 1.1, n: 60, fl: .2, el: q * 30 }); } P.height += S * 5.5; } },
    // 11. a cup of big triangle bracts, green outside turning to petal colour, holding a tall column
    bractcup: { arch: 'solitary', g(G) { G.height *= .7; G.leafN = 2; G.flowerSize *= 1.6; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const T = P.T, C = P.G.rgb;
      for (let w = 0; w < 3; w++) for (let k = 0; k < 7; k++) { const c = tri(Object.assign({}, T.p, { parent: s.id, at: 1, az: k / 7 * TAU + w * .45, el: (22 + w * 12) * D, off: 0, birth: s.birth + s.grow + w * .3, region: 'crown', latent: null }), S * (3 - .6 * w), .6);
        const m = (P.V && P.V.solid) ? .35 + w * .3 : w / 2; c.rgbA = C.leaf.map((v, j) => v + (C.petal[j] - v) * m); c.rgbB = C.leaf.map((v, j) => v + (C.tip[j] - v) * Math.min(1, m + .3)); addOrgan(P, c); }
      column(P, s.id, S, s.birth + s.grow + 1, { h: 2, n: 130, fl: .14 }); P.height += S * 2.4; } },
    // 12. bells: a short raceme of big hanging bells, each tipped toward you so its inside (stamens, rings) shows
    bells: { arch: 'solitary', g(G) { G.height *= .9; G.leafN = 3; G.flowerSize *= 1.3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = 6, f = P.T.f;
      for (let i = 0; i < n; i++) { const at = .55 + .45 * i / (n - 1), p = ax(P, s.id, at, i * 2.39996 * .5 - .6, 70, S * 1.2, P.G.stemW * .2, s.birth + s.grow * at, { curv: .5 });
        const nk = ax(P, p.id, 1, -Math.PI / 2, 120, S * .25, P.G.stemW * .15, p.birth + 1, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); const sz = S * 1.5 * (1.1 - .35 * i / n);
        for (let w = 0; w < 2; w++) head(P, nk.id, sz * (1 - .3 * w), nk.birth + .5, { n: 10, rings: 1, el: 28 + w * 12, tri: .38 });
        if (f) for (let k = 0; k < 18; k++) addOrgan(P, Object.assign({}, f, { parent: nk.id, at: 1, az: k * 2.39996, el: (5 + 20 * r()) * D, L: sz * .7, head: Math.max(1, S * .035), birth: nk.birth + 1, latent: null })); } } }
  });
  /* R15v: round-3 kinds all liked except bells; these combine what she kept (columns, faces, arcs, fans, bract cups). [DES] */
  const faceAt = (P, par, S, b, o) => { o = o || {}; const nk = ax(P, par, 1, o.az || 0, o.el != null ? o.el : 70, S * .3, P.G.stemW * .4, b, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
    for (let w = 0; w < 3; w++) head(P, nk.id, S * (1.1 - .3 * w), nk.birth + 1 + w * .3, { n: 16 + w * 3, rings: 1, el: 85 - w * 15, tri: .28 });
    const f = P.T.f; if (f) for (let i = 0; i < 40; i++) addOrgan(P, Object.assign({}, f, { parent: nk.id, at: 1, az: i * 2.39996, el: Math.sqrt(i / 40) * 60 * D, L: S * .25, head: Math.max(1, S * .03), birth: nk.birth + 2, latent: null })); return nk; };
  function cup(P, par, S, b, k) { const T = P.T, C = P.G.rgb; for (let w = 0; w < 3; w++) for (let j = 0; j < 7; j++) { const c = tri(Object.assign({}, T.p, { parent: par, at: 1, az: j / 7 * TAU + w * .45, el: (22 + w * 12) * D, off: 0, birth: b + w * .3, region: 'crown', latent: null }), S * (3 - .6 * w), .6);
      const m = .35 + w * .3; c.rgbA = C.leaf.map((v, i) => v + (C.petal[i] - v) * m); c.rgbB = C.petal.map((v, i) => v + (C.tip[i] - v) * .5); addOrgan(P, c); }
    column(P, par, S, b + 1, { h: 2, n: k || 130, fl: .14 }); }
  Object.assign(BODY, {
    // 13. a crown: one face in the middle, ringed by upright stamen columns
    crown: { arch: 'capitulum', g(G) { G.flowerSize *= 1.8; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); faceAt(P, s.id, S, s.birth + s.grow, { el: 80, az: -Math.PI / 2 });
      for (let i = 0; i < 9; i++) { const a = ax(P, s.id, 1, i / 9 * TAU, 55, S * 1.5, P.G.stemW * .3, s.birth + s.grow, { curv: .6 }); column(P, a.id, S * 1.1, a.birth + 1, { h: 1.3, n: 70, fl: .2 }); } P.height += S * 2.8; } },
    // 14. a fountain: several arcs rise from one point and bend outward, heads along each, facing down
    fountain: { arch: 'solitary', g(G) { G.height *= .5; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const V = P.V || {}, na = V.na || 5;
      for (let j = 0; j < na; j++) { let par = s.id; const az = j / na * TAU + .3, Lk = P.G.height * .3 * (V.lk || 1), ns = V.ns || 8;
        for (let i = 0; i < ns; i++) { const a = ax(P, par, 1, i ? 0 : az, i ? (V.bend || 17) : (V.el0 || 25), Lk, P.G.stemW * (.4 - .03 * i), s.birth + s.grow + i * .3, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
          if (i > 1) { const h = ax(P, a.id, 1, Math.PI / 2, 120, S * .4, P.G.stemW * .12, a.birth + .5, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); head(P, h.id, S * (V.hs || 1) * (V.grow ? .35 + .6 * (i - 1) / (ns - 2) : .4 + .5 * Math.sin((i - 1) / (ns - 1) * Math.PI)), h.birth + .5, { n: 10, rings: 2, el: 40, tri: .3 }); }
          par = a.id; } } P.height += P.G.height * 1.3; } },
    // 15. a ladder of fans: small flat fans of triangles open in pairs up the whole stem, largest in the middle
    fanladder: { arch: 'solitary', g(G) { G.height *= 1.2; G.leafN = 0; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); for (const l of leaves(P)) l.latent = 999; const V = P.V || {}, n = V.n || 7, t = P.T.p, rot = V.flat ? 0 : .4;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), sz = S * (.35 + .55 * Math.sin(Math.PI * (.15 + .7 * u))); for (const side of [0, Math.PI]) { const a = ax(P, s.id, .3 + .7 * u, side + i * rot, 70, S * .3, P.G.stemW * .2, s.birth + s.grow * u, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        for (let k = 0; k < 7; k++) addOrgan(P, tri(Object.assign({}, t, { parent: a.id, at: 1, az: side + i * rot + (k / 6 - .5) * 2.2, el: (50 + 30 * Math.abs(k / 6 - .5)) * D, off: 0, birth: a.birth + 1, region: 'crown', latent: null }), sz * (V.fs || 1), .3)); } }
      column(P, s.id, S * .7, s.birth + s.grow + 1, { h: 1, n: 60 }); } },
    // 16. a candelabra of faces: four arms, each ending in a head that looks a different way
    faces4: { arch: 'capitulum', g(G) { G.height *= .7; G.leafN = 3; G.flowerSize *= 1.2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize * ((P.V && P.V.hs) || 1); hideCrown(P); const sp = (P.V && P.V.spread) || 60;
      for (let i = 0; i < 4; i++) { const u = i / 3 * 2 - 1, a = ax(P, s.id, 1, u < 0 ? Math.PI : 0, Math.abs(u) * sp + 8, P.G.height * (.7 - .2 * Math.abs(u)) * ((P.V && P.V.al) || 1), P.G.stemW * .45, s.birth + s.grow, { curv: .35 }); faceAt(P, a.id, S * (1 - .2 * Math.abs(u)), a.birth + 1, { az: -Math.PI / 2, el: 60 + 20 * Math.abs(u) }); }
      P.height += P.G.height * .8; } },
    // 17. a spike of columns: a tall stem with small stamen columns standing out all along it, longest at the bottom
    colspike: { arch: 'solitary', g(G) { G.height *= 1.2; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = 26;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), a = ax(P, s.id, .35 + .65 * u, i * 2.39996, 55 - 25 * u, S * (.6 - .3 * u), P.G.stemW * .15, s.birth + s.grow * u, { curv: .3 }); column(P, a.id, S * (.8 - .4 * u), a.birth + 1, { h: 1, n: 30, fl: .25 }); } } },
    // 18. three bract cups on one plant, each holding its own column
    cups3: { arch: 'solitary', g(G) { G.height *= .7; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P);
      const V = P.V || {}; for (let i = 0; i < 3; i++) { const u = i - 1, a = ax(P, s.id, 1, u < 0 ? Math.PI : 0, Math.abs(u) * (V.spread || 40), P.G.height * (.55 - .15 * Math.abs(u)) * (V.al || 1) * (u ? 1 : (V.mid || 1)), P.G.stemW * .5, s.birth + s.grow, { curv: V.curv != null ? V.curv : .3 }); cup(P, a.id, S * (V.cs || 1) * (1.1 - .2 * Math.abs(u)), a.birth + 1, 90); }
      P.height += P.G.height * .6; } }
  });
  /* R15x (Hadar 21:34): colour combinations from colour theory, readable as points on black and on a projection.
     Schemes are hue relations (analogous, complementary, split-complementary, triad). Every colour is kept light and
     saturated enough to read on black; blues and violets get extra lightness because they look darker at equal L. [DES] */
  const hsl = (h, s_, l) => { h = ((h % 360) + 360) % 360 / 360; const q = l < .5 ? l * (1 + s_) : l + s_ - l * s_, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); };
  const lift = h => { h = ((h % 360) + 360) % 360; return h > 200 && h < 300 ? .1 : h > 40 && h < 80 ? -.06 : 0; };
  const SCHEMES = { analogous: [0, 35, -35], complementary: [0, 180, 20], split: [0, 150, 210], triad: [0, 120, 240] };
  function paint(P, scheme, hue) { const off = SCHEMES[scheme] || SCHEMES.analogous, cs = off.map((o, i) => { const h = hue + o, l = (i ? .7 : .64) + lift(h); return { a: hsl(h, .58, l - .12), b: hsl(h, .68, Math.min(.86, l + .1)) }; });
    const lam = P.organs.filter(o => o.latent == null && o.kind === 'lamina' && o.role !== 'leaf'), byPar = {};
    for (const o of lam) (byPar[o.parent] = byPar[o.parent] || []).push(o);
    for (const k in byPar) { const g = byPar[k], mx = Math.max(...g.map(o => o.L)); for (const o of g) { const c = o.L > mx * .82 ? cs[0] : cs[1]; o.rgbA = c.a; o.rgbB = c.b; } }
    for (const o of P.organs) if (o.latent == null && (o.kind === 'filament' || o.role === 'center')) { o.rgbA = cs[2].a; o.rgbB = cs[2].b; }
    P.paint = scheme + ':' + hue; return P; }
  /* R15z (Hadar 23:19: a visual summary, keep the base, add more experimental kinds that still read as flowers). [DES] */
  Object.assign(BODY, {
    // 19. globe: rays in every direction, down too, each ending in a small star of triangles (a full sphere, not a dome)
    globe: { arch: 'solitary', g(G) { G.height *= .9; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = (P.V && P.V.n) || 60;
      for (let i = 0; i < n; i++) { const el = Math.acos(1 - 2 * (i + .5) / n) / D, a = ax(P, s.id, 1, i * 2.39996, Math.min(150, el), S * 2.6, P.G.stemW * .12, s.birth + s.grow, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        head(P, a.id, S * .38, a.birth + 1, { n: 6, rings: 1, el: 55, tri: .35 }); } P.height += S * 3; } },
    // 20. helix: faces climb the stem in a spiral staircase, biggest at the bottom
    helix: { arch: 'capitulum', g(G) { G.height *= 1.3; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const n = (P.V && P.V.n) || 9;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), a = ax(P, s.id, .35 + .65 * u, i * 1.2, 75, S * .9, P.G.stemW * .25, s.birth + s.grow * u, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); faceAt(P, a.id, S * (.9 - .45 * u), a.birth + 1, { az: 0, el: 40 }); } } },
    // 21. nest: three cups one inside the other, each higher and narrower, a column at the heart
    nest: { arch: 'solitary', g(G) { G.height *= .7; G.leafN = 2; G.flowerSize *= 1.4; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P);
      for (let w = 0; w < 3; w++) { const a = ax(P, s.id, 1, 0, 0, S * .8 * w + 1, P.G.stemW * .3, s.birth + s.grow + w * .3, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); const k = 9 - w * 2;
        for (let j = 0; j < k; j++) addOrgan(P, tri(Object.assign({}, t, { parent: a.id, at: 1, az: j / k * TAU + w * .5, el: (55 - w * 15) * D, off: 0, birth: a.birth + 1, region: 'crown', latent: null }), S * (2.4 - .55 * w), .5)); }
      column(P, s.id, S, s.birth + s.grow + 1, { h: 3.2, n: 110, fl: .12 }); P.height += S * 3.4; } },
    // 22. comet: one big face looking up, with a long veil of stamens falling down around the stem
    comet: { arch: 'capitulum', g(G) { G.flowerSize *= 1.8; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const nk = faceAt(P, s.id, S, s.birth + s.grow, { el: 0, az: 0 }); const f = P.T.f || { kind: 'filament', role: 'stamen', region: 'crown', grow: 1 };
      for (let i = 0; i < 120; i++) addOrgan(P, Object.assign({}, f, { parent: nk.id, at: 1, az: i * 2.39996, el: (115 + 40 * r()) * D, L: S * (1.4 + 1.2 * r()), head: Math.max(1, S * .03), birth: nk.birth + 2, latent: null })); P.height += S; } },
    // 23. pagoda: flat rings of triangles stacked up the stem, wide at the bottom, a column on top
    pagoda: { arch: 'solitary', g(G) { G.height *= 1.1; G.leafN = 0; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P); for (const l of leaves(P)) l.latent = 999; const n = (P.V && P.V.n) || 5;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), k = 16 - 2 * i; for (let j = 0; j < k; j++) addOrgan(P, tri(Object.assign({}, t, { parent: s.id, at: .4 + .6 * u, az: j / k * TAU + i * .3, el: (88 - 10 * u) * D, off: 0, birth: s.birth + s.grow * u, region: 'crown', latent: null }), S * (1.6 - 1.1 * u), .32)); }
      column(P, s.id, S * .6, s.birth + s.grow + 1, { h: 1.4, n: 60 }); } },
    // 24. tulip spike: closed upright cups (petals curving in) stepping up a spike
    tulips: { arch: 'solitary', g(G) { G.height *= 1.1; G.leafN = 2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P); const n = 9;
      for (let i = 0; i < n; i++) { const u = i / (n - 1), a = ax(P, s.id, .4 + .6 * u, i * 2.39996, 50 - 20 * u, S * .7, P.G.stemW * .2, s.birth + s.grow * u, { curv: .5 }); const sz = S * (1 - .5 * u);
        for (let j = 0; j < 7; j++) addOrgan(P, tri(Object.assign({}, t, { parent: a.id, at: 1, az: j / 7 * TAU, el: 14 * D, off: sz * .05, birth: a.birth + 1, region: 'crown', latent: null }), sz, .55)); } } }
  });
  /* R15z2 (Hadar 23:24: stranger, but still a flower; think what makes a flower). Each plan keeps the parts that make us
     read "flower" (petals round a centre, stamens, a stem, radial order) and pushes ONE of them somewhere new. [DES] */
  const neck = (P, par, S, b, az, el) => ax(P, par, 1, az, el, S * .3, P.G.stemW * .4, b, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
  const stam = (P, par, S, b, n, L, spread) => { const f = P.T.f || { kind: 'filament', role: 'stamen', region: 'crown', grow: 1 }; for (let i = 0; i < n; i++) addOrgan(P, Object.assign({}, f, { parent: par, at: 1, az: i * 2.39996, el: Math.sqrt(i / n) * (spread || 60) * D, L: S * L, head: Math.max(1, S * .03), birth: b, latent: null, region: 'crown' })); };
  Object.assign(BODY, {
    // 25. a whole life on one stem: seed head at the bottom, then a falling flower, an open one, opening ones, a closed bud on top
    lifeline: { arch: 'solitary', g(G) { G.height *= 1.25; G.leafN = 3; G.flowerSize *= 1.2; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P);
      const st = [[150, 9, .7, 0], [118, 10, 1.05, 0], [88, 12, 1.15, 1], [62, 11, 1, 1], [38, 9, .8, 0], [18, 7, .6, 0], [7, 6, .45, 0]];
      st.forEach(([el, n, sz, st2], i) => { const u = i / (st.length - 1), a = ax(P, s.id, .38 + .62 * u, i * 2.39996, i === st.length - 1 ? 0 : 58, i === st.length - 1 ? 1 : S * .9, P.G.stemW * .2, s.birth + s.grow * u, { curv: .35 });
        if (i === 0) { stam(P, a.id, S, a.birth + 1, 90, .9, 180); head(P, a.id, S * .5, a.birth + 1, { n: 5, rings: 1, el: 150, tri: .25 }); return; }
        head(P, a.id, S * sz, a.birth + 1, { n, rings: 2, el, dw: Math.min(14, el * .3), tri: .3 }); if (st2) stam(P, a.id, S, a.birth + 1.5, 30, .35, 40); }); } },
    // 26. every petal is a flower: one big face whose "petals" are rays, each ending in a small flower of its own
    ringflowers: { arch: 'capitulum', g(G) { G.flowerSize *= 1.5; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); const nk = neck(P, s.id, S, s.birth + s.grow, -Math.PI / 2, 75), n = (P.V && P.V.n) || 9;
      for (let k = 0; k < n; k++) { const a = ax(P, nk.id, 1, k / n * TAU, 84, S * 1.5, P.G.stemW * .12, nk.birth + 1, { cmode: 'none', cvec: [0, 0, 0], curv: 0 }); head(P, a.id, S * .55, a.birth + 1, { n: 7, rings: 2, el: 62, tri: .34 }); stam(P, a.id, S * .5, a.birth + 1.5, 10, .3, 40); }
      head(P, nk.id, S * .55, nk.birth + 1, { n: 14, rings: 2, el: 86, tri: .2 }); stam(P, nk.id, S, nk.birth + 2, 50, .28, 70); } },
    // 27. antler petals: a face whose petals fork twice, each fork ending in a small triangle
    antler: { arch: 'capitulum', g(G) { G.flowerSize *= 1.6; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P); const nk = neck(P, s.id, S, s.birth + s.grow, -Math.PI / 2, 75), n = (P.V && P.V.n) || 11;
      const leafy = (par, L, b) => { addOrgan(P, tri(Object.assign({}, t, { parent: par, at: 1, az: 0, el: 0, off: 0, birth: b, region: 'crown', latent: null }), L, .32)); for (let j = 0; j < 3; j++) addOrgan(P, tri(Object.assign({}, t, { parent: par, at: .3 + .2 * j, az: j % 2 ? Math.PI / 2 : -Math.PI / 2, el: 50 * D, off: 0, birth: b, region: 'crown', latent: null }), L * .45, .3)); };
      for (let k = 0; k < n; k++) { const a = ax(P, nk.id, 1, k / n * TAU, 82, S * .9, P.G.stemW * .14, nk.birth + 1, { curv: .05 });
        for (const sd of [-1, 1]) { const b1 = ax(P, a.id, 1, sd * Math.PI / 2, 28, S * .6, P.G.stemW * .1, a.birth + 1, { curv: .05 }); for (const sd2 of [-1, 1]) { const b2 = ax(P, b1.id, 1, sd2 * Math.PI / 2, 26, S * .38, P.G.stemW * .08, b1.birth + 1, { curv: .05 }); leafy(b2.id, S * .45, b2.birth + 1); } } }
      head(P, nk.id, S * .4, nk.birth + 1, { n: 12, rings: 2, el: 75, tri: .3 }); stam(P, nk.id, S, nk.birth + 2, 40, .22, 60); } },
    // 28. florets grow into petals: one face packed by the golden angle, tiny triangles at the heart growing into long petals at the rim
    spiralface: { arch: 'capitulum', g(G) { G.flowerSize *= 2.2; G.leafN = 4; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P); const nk = neck(P, s.id, S, s.birth + s.grow, -Math.PI / 2, (P.V && P.V.tilt) || 70), n = (P.V && P.V.n) || 240;
      for (let i = 0; i < n; i++) { const u = Math.sqrt((i + 1) / n), L = S * (.08 + 1.5 * Math.pow(u, 4)); addOrgan(P, tri(Object.assign({}, t, { parent: nk.id, at: 1, az: i * 2.39996, el: (8 + 82 * u) * D, off: S * .55 * u, birth: nk.birth + 1 + u, region: 'crown', latent: null }), L, .18 + .2 * (1 - u))); }
      stam(P, nk.id, S, nk.birth + 2, 70, .14, 85); } },
    // 29. a flower that keeps flowering: from the heart of each open flower a new neck grows and opens again, smaller, three times
    telescope: { arch: 'capitulum', g(G) { G.flowerSize *= 1.6; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize; hideCrown(P); let par = s.id, el = 55, az = -Math.PI / 2;
      for (let i = 0; i < 4; i++) { const sz = S * (1.25 - .27 * i), nk = ax(P, par, 1, az, el, i ? sz * 1.1 : S * .3, P.G.stemW * (.4 - .07 * i), s.birth + s.grow + i, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        head(P, nk.id, sz, nk.birth + .5, { n: 13 - i, rings: 2, el: 78, dw: 20, tri: .3 }); if (i === 3) stam(P, nk.id, S, nk.birth + 1, 40, .3, 60); par = nk.id; el = 30; az = i % 2 ? .6 : -.6; } } },
    // 30. a lip: an open face with small upper petals and one long lower petal of triangles falling down in steps
    lip: { arch: 'capitulum', g(G) { G.flowerSize *= 1.5; G.leafN = 3; }, o(P, r) { const s = stemOf(P), S = P.G.flowerSize, t = P.T.p; hideCrown(P); const V = P.V || {}, nk = neck(P, s.id, S, s.birth + s.grow, -Math.PI / 2, 70), dn = V.dn != null ? V.dn : 0;
      for (let k = 0; k < 7; k++) { const az = dn + Math.PI * (.35 + 1.3 * k / 6); addOrgan(P, tri(Object.assign({}, t, { parent: nk.id, at: 1, az, el: 80 * D, off: 0, birth: nk.birth + 1, region: 'crown', latent: null }), S * (.7 + .25 * Math.sin(k / 6 * Math.PI)), .38)); }
      let par = nk.id; for (let i = 0; i < 9; i++) { const a = ax(P, par, 1, i ? 0 : dn, i ? 14 : 85, S * .35, P.G.stemW * .1, nk.birth + 1 + i * .2, { cmode: 'none', cvec: [0, 0, 0], curv: 0 });
        for (const sd of [-1, -.4, .4, 1]) addOrgan(P, tri(Object.assign({}, t, { parent: a.id, at: 1, az: sd * Math.PI / 2, el: (70 - 3 * i) * D, off: 0, birth: a.birth + .5, region: 'crown', latent: null }), S * (.3 + .1 * i), .7)); par = a.id; }
      stam(P, nk.id, S, nk.birth + 2, 30, .3, 45); } }
  });
  // R15y: one dominant hue for the flower, a contrasting accent only on the smaller group (centre / stamens / tips)
  function paint2(P, pal) { const h = pal.h, s = pal.s != null ? pal.s : .55, l = (pal.l != null ? pal.l : .66) + lift(h), ah = pal.a, as = pal.as != null ? pal.as : .62, al = (pal.al != null ? pal.al : .68) + lift(ah);
    const sh = (hh, ss, ll) => ({ a: hsl(hh, ss, ll - .12), b: hsl(hh, Math.min(1, ss + .1), Math.min(.88, ll + .1)) });
    const main0 = sh(h, s, l), main1 = sh(h, s, Math.min(.84, l + .07)), acc = sh(ah, as, al);
    const live = P.organs.filter(o => o.latent == null), lam = live.filter(o => o.kind === 'lamina' && o.role !== 'leaf'), fil = live.filter(o => o.kind === 'filament' || o.role === 'center' || o.kind === 'florets');
    const wt = g => g.reduce((t, o) => t + (o.L || o.len || 1) * (o.w || o.W || 1), 0), petalsMain = pal.swap ? wt(lam) < wt(fil) : wt(lam) >= wt(fil);
    const A = petalsMain ? lam : fil, Bg = petalsMain ? fil : lam, byPar = {};
    for (const o of A) (byPar[o.parent] = byPar[o.parent] || []).push(o);
    for (const k in byPar) { const g = byPar[k], mx = Math.max(...g.map(o => o.L || o.len || 1)); for (const o of g) { const c = (o.L || o.len || 1) > mx * .82 ? main0 : (pal.inner ? acc : main1); o.rgbA = c.a; o.rgbB = c.b; } }
    for (const o of Bg) { o.rgbA = acc.a; o.rgbB = acc.b; }
    P.paint = 'pal:' + h + '/' + ah; return P; }
  function body(plan, seed, V) { const B = BODY[plan], r = rng(hash('body', plan, seed)); R = r; const v = simVoice(seed), G = makeGenotype(B.arch, seed, v, false); if (G.flowerSize < 24) G.flowerSize *= 2.2; B.g(G, r); if (V && V.colGrad) G.colGrad = 1;
    const P = build(G, v, null); P.V = V || {}; P.T = tplOf(P); try { B.o(P, r); } catch (e) { console.warn('body', plan, e); } computeAnchors(P);
    let t = 0; P.organs.forEach((g, i) => { const a = P.anchors[i]; if (a && g.latent == null) t = Math.max(t, a[1] + (g.L || g.len || 0) * .5); }); P.height = Math.max(P.height, t / 1.02); if (V && V.scheme) paint(P, V.scheme, V.hue || 0); if (V && V.pal) paint2(P, V.pal); P.mix = ['body:' + plan + (V && V.tag ? ':' + V.tag : '')]; return P; }
  /* R16 (Hadar 23:57: the new flowers must work like the existing families, "according to everything").
     forIdentity: given the participant's identity (family resolved by roots + seed, voice, imported roots), decide
     deterministically whether this life grows one of the APPROVED new body plans, and build it with the same roots.
     Only plans Hadar kept (not the ones she called weird or still to refine). Colour comes from the person's own
     petal hue, moved out of sea/toxic greens and teals, with one small warm accent on stamens/centre. [DES] */
  const KIN = { solitary: ['bractcup', 'candelabra', 'fav58', 'fav114', 'fav116'], bowl: ['bractcup', 'candelabra', 'fav82', 'fav53'], capitulum: ['faces4', 'twins'], umbel: ['domes', 'columns'], corymb: ['domes', 'columns'],
    raceme: ['colspike', 'fanladder'], spike: ['colspike', 'fanladder'], whorled: ['fanladder', 'colspike'], pendant: ['weeping'], catkin: ['weeping'],
    cyme: ['candelabra', 'columns', 'fav235'], panicle: ['candelabra', 'columns'], trumpet: ['weeping', 'bractcup'], spathe: ['bractcup', 'candelabra'], bracts: ['bractcup', 'domes', 'fav383'] };
  // Hadar's favourites from the option rounds (x5, YES!!!!!, "כן כן כן"), as recipes grown from the participant's own seed
  const FAVS = { fav53: [1, 'bowl', ['column', 'uneven']], fav58: [1, 'solitary', ['stamens', 'upright', 'thread', 'shape']], fav82: [1, 'bowl', ['whorls', 'fork']], fav114: [1, 'solitary', ['stamens', 'fork', 'shape']],
    fav116: [1, 'solitary', ['leafpetal', 'fork', 'reflex', 'thread']], fav235: [2, 'cyme', ['spiral', 'upright']], fav383: [2, 'bracts', ['bigleaves', 'broad', 'uneven']] };
  // Hadar 2026-12-29 00:34: the open arc (hoop) is removed completely; in the field it reached the grass and read as a double flower
  const FORM_NAME = { bractcup: 'Bract cup (new form)', candelabra: 'Candelabra (new form)', faces4: 'Four faces (new form)', twins: 'Twins (new form)', domes: 'Dome of domes (new form)', columns: 'Columns (new form)',
    colspike: 'Spike of columns (new form)', fanladder: 'Ladder of fans (new form)', weeping: 'Weeping arch (new form)', hoop: 'Open arc (new form)' };
  const PLAN_V = { hoop: { n: 11, bend: 15 }, faces4: { spread: 75, hs: .85, al: 1.2 } };
  function palFor(G) { const c = (G.col && G.col.petal) || [300, 50, 70]; let h = ((c[0] % 360) + 360) % 360; const s = c[1] > 1 ? c[1] / 100 : c[1];
    if (s < .2) return { h: 42, s: .28, l: .82, a: 45, as: .7 };            // pale flowers stay cream with a gold heart
    if (h >= 150 && h < 205) h = 230; else if (h >= 75 && h < 150) h = 45;   // no turquoise, mint or bright green as flower colour
    const a = h >= 200 && h < 300 ? 50 : h >= 300 || h < 20 ? 45 : 15;      // violet/blue + yellow, pink/red + gold, gold/orange + coral
    return { h, a }; }
  /* flowers that a good moment makes grow later (latent groups) come from the original family; give them this plant's
     palette and, for body plans, its triangle petals, so new growth looks like more of the same plant, not a pasted one */
  function restyleLatent(P, pal, keepShape) { const h = pal.h, ah = pal.a, l = (pal.l != null ? pal.l : .66) + lift(h), s_ = pal.s != null ? pal.s : .55, al = .68 + lift(ah);
    const mA = hsl(h, s_, l - .12), mB = hsl(h, Math.min(1, s_ + .1), Math.min(.88, l + .1)), aA = hsl(ah, .62, al - .12), aB = hsl(ah, .72, Math.min(.88, al + .1));
    for (const o of P.organs) { if (o.latent == null || o.latent === 999) continue; if (o.kind === 'lamina' && o.role !== 'leaf') { o.rgbA = mA; o.rgbB = mB; if (!keepShape) tri(o, (o.L || 10) * 1.1, .3); } else if (o.kind === 'filament' || o.role === 'center' || o.kind === 'florets') { o.rgbA = aA; o.rgbB = aB; } } }
  function forIdentity(G, voice, imp, share) { share = share == null ? .5 : share; if (!(share > 0)) return null; if (G.arch === 'catkin' || G.arch === 'spathe') share = 1; /* Hadar 2026-12-29: bare hanging catkins and the closed spathe do not read as a flower; such a life always grows an approved new form */ const opts = KIN[G.arch]; if (!opts) return null;
    const r = rng(hash('r16-form', G.seed, G.arch)); if (r() >= share) return null; const plan = opts[Math.floor(r() * opts.length)], B = BODY[plan], F = FAVS[plan];
    if (F) { const P = (F[0] === 1 ? mix : mix2)(G.seed, { ops: F[2], arch: F[1], voice, imp: imp || null, fit: 1 }), pal = palFor(G); paint2(P, pal); restyleLatent(P, pal, 1); P.mix = ['fav:' + plan]; P.form = { plan, family: G.arch, pal }; P.G.name = 'Favourite ' + plan.slice(3) + ' (new form)'; return P; }
    R = rng(hash('body', plan, G.seed)); const G2 = makeGenotype(B.arch, G.seed, voice, false); if (G2.flowerSize < 24) G2.flowerSize *= 2.2; B.g(G2, R);
    const P = build(G2, voice, imp || null), V = Object.assign({}, PLAN_V[plan] || {}); P.V = V; P.T = tplOf(P); try { B.o(P, R); } catch (e) { console.warn('forIdentity', plan, e); return null; }
    computeAnchors(P); let t = 0; P.organs.forEach((g, i) => { const an = P.anchors[i]; if (an && g.latent == null) t = Math.max(t, an[1] + (g.L || g.len || 0) * .5); }); P.height = Math.max(P.height, t / 1.02);
    const pal = palFor(G); paint2(P, pal); restyleLatent(P, pal); for (const o of P.organs) if (o.kind === 'axis' && o.cmode === 'none') o.droopK = .15; if (plan === 'hoop' || plan === 'weeping') { const st = stemOf(P); if (st) st.droopK = .4; }   // chained arcs: each link drooping compounds into a collapse
    P.mix = ['body:' + plan]; P.form = { plan, family: G.arch, pal }; P.G.name = FORM_NAME[plan] || plan; return P; }
  window.SB = window.SB || {}; SB.morph = { body, forIdentity, palFor, KIN, BODY, paint, paint2, SCHEMES, mix2, OPS2, W5, AW5, W6, AW6, DIRS, make, mix, OPS, W2, W3 };
})();
