/* Still Becoming · a flower in a link (2026-12-28, Hadar: "the flower dots are the code; open it on the phone, not as an app";
   she chose "the flower inside the link, no server").

   The plant is grown from a few inputs: its family, seed and form of identity, the life span, the numbers measured from the
   voice (never the audio), the root score measured from the name, and the told moments as numbers (when, how long, how
   strong, of what kind; never a word, quote, label or name). These are packed, rounded, into about 250 letters and digits.
   The letters become the link's #name, so any phone can open one page that grows the same flower again.
   Nothing is stored anywhere and no server is involved. Rounding changes the numbers slightly (see R14-02).

   The link carries the kind of each moment (for example "family, difficult, at about 20") in a coded form. Anyone who
   decodes the numbers could read that, so it is not shown on the phone page, and it goes only on the paper the person takes home. */
(function () {
  const A32 = '0123456789abcdefghijklmnopqrstuv', VER = 1;
  const DOM = ['body', 'close relationships', 'family', 'work / study', 'place / home', 'inner life', 'wider world'];
  const QUAL = ['positive', 'difficult', 'mixed', 'unclear', 'neutral', 'unknown'];
  const MODES = ['combined', 'voice', 'roots', 'separate'];
  const archs = () => (typeof ARCH_ALL !== 'undefined' ? ARCH_ALL : []);
  const N_KEYS = ['f0', 'f0range', 'f0var', 'f0slope', 'F1', 'F2', 'harm', 'cent', 'bw', 'roll', 'flat', 'flux', 'attack', 'decay', 'dynr', 'unv', 'rate', 'pause', 'ecent', 'eskew', 'mf1', 'mf2', 'mf3', 'mf4', 'mf5', 'mf6', 'mf7', 'mf8'];
  const CH = [['identity-source', ['separate', 'roots', 'voice', 'combined']], ['acoustics-roots', ['frame-growth', 'architecture-genome', 'hybrid']], ['development-continuous', ['lab-only', 'integrated']], ['colour-palette', ['botanical', 'wheel']]];   // the System Mapping choices the flower was grown under
  const K = 24;   // points kept of each root score curve (the curves are read with linear interpolation, any length)

  function W() { const b = []; return { u(v, n) { v = Math.max(0, Math.min(2 ** n - 1, Math.round(v))); for (let i = n - 1; i >= 0; i--) b.push(Math.floor(v / 2 ** i) % 2); }, q(x, lo, hi, n) { this.u(((+x || 0) - lo) / (hi - lo) * (2 ** n - 1), n); }, str() { while (b.length % 5) b.push(0); let s = ''; for (let i = 0; i < b.length; i += 5) s += A32[b[i] * 16 + b[i + 1] * 8 + b[i + 2] * 4 + b[i + 3] * 2 + b[i + 4]]; return s; } }; }
  function R(s) { const b = []; for (const ch of s) { const v = A32.indexOf(ch); if (v < 0) throw new Error('not a flower code'); for (let i = 4; i >= 0; i--) b.push((v >> i) & 1); } let p = 0;
    return { u(n) { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + (b[p++] || 0); return v; }, q(lo, hi, n) { return +(lo + this.u(n) / (2 ** n - 1) * (hi - lo)).toFixed(4); } }; }
  const resample = (a, k) => { if (!a || !a.length) return []; if (a.length <= k) return a.slice(); const o = []; for (let i = 0; i < k; i++) { const p = i / (k - 1) * (a.length - 1), j = Math.floor(p), f = p - j; o.push(a[j] + ((a[Math.min(a.length - 1, j + 1)]) - a[j]) * f); } return o; };

  function encode(f) {   // f: { snap, arch, seed, mode, age, ageKnown, voice, rootF, events }
    const w = W(), ai = Math.max(0, archs().indexOf(f.arch));
    w.u(VER, 3); w.u(ai, 4); w.u(Math.max(0, MODES.indexOf(f.mode)), 2); w.u(f.seed >>> 0, 32); w.u(f.age, 7); w.u(f.ageKnown ? 1 : 0, 1);
    const ch = (f.snap && f.snap.choices) || {}; CH.forEach(([id, opts]) => { const i = opts.indexOf(ch[id]); w.u(i < 0 ? 3 : i, 2); });   // 3 = not recorded
    const v = f.voice || {};
    w.q(v.duration, 0, 12, 8); w.q(v.meanAmplitude, 0, 1, 6); w.u(v.meanPitchHz, 9); w.u(v.pitchRange, 9); w.q(v.meanCentroidHz, 0, 5100, 8); w.q(v.meanTexture, 0, 1, 6);
    w.u(v.phrases, 4); w.u(v.pauses, 4); w.u(v.onsets, 6); w.u((v.sig || 0) >>> 0, 32); w.u(v.contour ? 1 : 0, 1);
    const r = f.rootF; w.u(r ? 1 : 0, 1);
    if (r) {
      w.u(r.seed >>> 0, 32); w.q(r.seconds, 0, 12, 7);
      N_KEYS.forEach(k => w.q(r.n[k], 0, 1, 5));
      const env = resample(r.score.env, K), pn = resample(r.score.pn, K); w.u(env.length, 7); env.forEach(x => w.q(x, 0, 1, 5)); pn.forEach(x => w.q(x, -1, 1, 5));
      const syl = (r.score.syl || []).slice(0, 15); w.u(syl.length, 4); syl.forEach(x => w.q(x, 0, 1, 7));
      const a = r.raw || {}; w.u(a.f0, 9); w.q(a.f0range, 0, 24, 7); w.q(a.cent, 0, 5100, 8); w.q(Math.sqrt(a.flat || 0), 0, 1, 6); w.q(a.pause, 0, 1, 5); w.u(a.syllables, 6); w.q(a.activeSec, 0, 12, 8);
    }
    const ev = (f.events || []).slice(0, 15); w.u(ev.length, 4);
    for (const e of ev) {
      w.u(Math.max(0, DOM.indexOf(e.domain)), 3); w.q(e.onset, 0, 102.3, 10); w.q(Math.min(e.duration, 31.5), 0, 31.5, 6);
      for (const k of ['pace', 'intensity', 'control', 'predictability', 'complexity', 'lasting']) w.q(e[k] == null ? .5 : e[k], 0, 1, 7);
      w.u(Math.max(0, QUAL.indexOf(e.src && e.src.quality === 'unknown' ? 'neutral' : e.quality)), 3); w.u(e.recurrence || 0, 3); w.q(e.interval == null ? 3 : e.interval, 0, 31, 5); w.u(e.continuity === 'ongoing' ? 1 : 0, 1);
      // (a quality nobody stated is read as neutral by transform.js, so it is written as neutral)
      w.u(e.perspectiveAt == null ? 0 : 1, 1); if (e.perspectiveAt != null) w.q(e.perspectiveAt, 0, 102.3, 10);
    }
    // the opening of the person's own piece (2026-12-28: "hear its own music" on the phone): the first notes up to about
    // 12 seconds, at most 90 notes: gap from the previous note (10 ms steps), pitch, loudness, length.
    const mu = (f.notes || []).filter(x => x[0] < (f.musicS || 12)).slice(0, 90); w.u(mu.length, 7); let tp = 0;
    for (const x of mu) { const g = Math.max(0, Math.min(511, Math.round((x[0] - tp) * 100))); w.u(g, 9); tp += g / 100; w.u(x[1], 7); w.u(x[2] >> 3, 4); w.q(Math.min(3.15, x[3] == null ? .4 : x[3]), 0, 3.15, 6); }
    // 2026-12-28 (Hadar chose "the whole piece, stored online"): a random id of the piece kept on the flower site, if any
    if (f.piece && /^[0-9a-v]{8}$/.test(f.piece.id)) { w.u(1, 1); for (const ch of f.piece.id) w.u(A32.indexOf(ch), 5); w.u(f.piece.ext === 'wav' ? 1 : 0, 1); } else w.u(0, 1);
    return 'f' + w.str();   // lower case in the page's link; the printed code carries it in capitals (a QR code stores capitals and digits more compactly)
  }

  function decode(s) {
    s = String(s || '').replace(/^#/, '').toLowerCase(); if (s[0] !== 'f') throw new Error('not a flower code'); const r = R(s.slice(1));
    if (r.u(3) !== VER) throw new Error('flower code of another version');
    const f = { arch: archs()[r.u(4)] || 'solitary', mode: MODES[r.u(2)], seed: r.u(32), age: r.u(7), ageKnown: !!r.u(1) };
    f.snap = { choices: {} }; CH.forEach(([id, opts]) => { const i = r.u(2); if (i < opts.length) f.snap.choices[id] = opts[i]; });
    const v = { source: 'from a flower code', duration: r.q(0, 12, 8), meanAmplitude: r.q(0, 1, 6), meanPitchHz: r.u(9), pitchRange: r.u(9), meanCentroidHz: Math.round(r.q(0, 5100, 8)), meanTexture: r.q(0, 1, 6), phrases: r.u(4), pauses: r.u(4), onsets: r.u(6), sig: r.u(32) };
    if (r.u(1)) v.contour = { env: [0, 1], pitch: [0, 0], cent: [0, 0], segs: [], onsets: [] };   // only its presence matters for the plant (roots grow first)
    f.voice = v;
    if (r.u(1)) {
      const o = { seed: r.u(32), seconds: r.q(0, 12, 7), n: {}, score: {}, raw: {} };
      N_KEYS.forEach(k => o.n[k] = r.q(0, 1, 5));
      const L = r.u(7); o.score.env = []; o.score.pn = []; for (let i = 0; i < L; i++) o.score.env.push(r.q(0, 1, 5)); for (let i = 0; i < L; i++) o.score.pn.push(r.q(-1, 1, 5));
      const ns = r.u(4); o.score.syl = []; for (let i = 0; i < ns; i++) o.score.syl.push(r.q(0, 1, 7)); o.score.pauses = [];
      o.raw = { f0: r.u(9), f0range: r.q(0, 24, 7), cent: Math.round(r.q(0, 5100, 8)), flat: +(r.q(0, 1, 6) ** 2).toFixed(5), pause: r.q(0, 1, 5), syllables: r.u(6), activeSec: r.q(0, 12, 8) };
      f.rootF = o;
    } else f.rootF = null;
    const n = r.u(4); f.events = [];
    for (let i = 0; i < n; i++) {
      const e = { id: 'p' + (i + 1), label: 'Moment ' + (i + 1), domain: DOM[r.u(3)], onset: +r.q(0, 102.3, 10).toFixed(1), duration: +r.q(0, 31.5, 6).toFixed(1) };
      for (const k of ['pace', 'intensity', 'control', 'predictability', 'complexity', 'lasting']) e[k] = +r.q(0, 1, 7).toFixed(2);
      e.quality = QUAL[r.u(3)] || 'unclear'; e.recurrence = r.u(3); e.interval = Math.round(r.q(0, 31, 5)); e.continuity = r.u(1) ? 'ongoing' : 'ended';
      e.perspectiveAt = r.u(1) ? +r.q(0, 102.3, 10).toFixed(1) : null; e.paraphrase = null; e.aftermath = null; e.quote = null;
      f.events.push(e);
    }
    let t = 0; const nm = r.u(7); f.notes = []; for (let i = 0; i < nm; i++) { t += r.u(9) / 100; f.notes.push([+t.toFixed(2), r.u(7), r.u(4) * 8 + 4, r.q(0, 3.15, 6)]); }
    f.piece = null; if (r.u(1)) { let id = ''; for (let i = 0; i < 8; i++) id += A32[r.u(5)]; f.piece = { id, ext: r.u(1) ? 'wav' : 'm4a' }; }
    return f;
  }

  const fromRun = run => ({ snap: run.snap, arch: run.arch, seed: run.seed, mode: run.mode, age: run.life.age, ageKnown: run.life.ageKnown, voice: run.voice, rootF: run.rootF || null, events: run.life.events, notes: (run.music && run.music.job && run.music.job.notes) || [], piece: run.piece || null });
  window.SB = window.SB || {}; SB.flowerCode = { encode, decode, fromRun, K };
})();
