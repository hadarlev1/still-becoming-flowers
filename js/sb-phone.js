/* Still Becoming · shared pieces of the phone pages (flower.html, field.html). R16v, Hadar 2026-12-29 22:49.
   - the set of flowers (registry.json beside the page, or a named set folder such as scan-test/)
   - growing a flower from its code, and a still picture of it for the field and the side-by-side browse
   - the short story of a flower, made only from the kinds of moments its code carries (sb-story.js legacy skeleton:
     how it was, sudden or slow, chosen or not, whether it stayed or still goes on; never which part of life, never an age)
   - the share sheet: the link, a video of it growing with its music, the music alone, or a picture. */
(function () {
  'use strict';
  const he = /^he\b/.test(navigator.language || '');
  const Q = new URLSearchParams(location.search);
  const SET = (/^[a-z0-9-]{1,24}$/.exec(Q.get('set') || '') || [''])[0], SETDIR = SET ? SET + '/' : '', SETQ = SET ? '&set=' + SET : '';

  function grow(f) {
    const r4 = (SB.mapping && SB.mapping.choice('acoustics-roots') === 'frame-growth') ? null : (f.rootF ? (() => { const rec = rootsRecord(f.rootF, 'participant recording', ''); return { imported: rec.imported }; })() : null);
    const imp = r4 ? r4.imported : null, { G } = makeIdentity(f.arch, f.seed, f.voice, f.mode, imp);
    const PM = SB.morph && SB.morph.forIdentity ? SB.morph.forIdentity(G, f.voice, imp, f.newForm != null ? f.newForm : .5) : null, P = PM || build(G, f.voice, imp);
    stretchDevelopment(P, f.age); genUnits(P, 1); const res = resolve(P, f.events, app.mapping); return { P, res };
  }
  const growCode = code => { const f = SB.flowerCode.decode(code); const g = withSnapshot(f.snap, () => grow(f)); return { f, P: g.P, res: g.res }; };

  /* every shared flower of the set, in the registry's order: codes only (anonymous) */
  let listP = null;
  const list = () => listP || (listP = fetch(SETDIR + 'registry.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(J => (J.refs || []).map(r => r.meta && r.meta.link).filter(l => l && /^[\w.-]+\.html#[\w~.-]+$/.test(l)).map(l => l.replace(/^.*#/, ''))));

  /* a still picture of a grown flower: w × h pixels, the soil line at g */
  function still(code, w, h, o) {
    o = o || {}; const G = growCode(code), S = devStates(G.P, G.res, G.f.age, G.f.snap);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const R = new Raster(c.getContext('2d'));
    const C = makeCam({ x: 0, y: 0, w, h: h * (o.hk || .86) }, G.P, { zoom: o.zoom || .9, yaw: o.yaw != null ? o.yaw : .4, pitch: o.pitch != null ? o.pitch : .12, panx: 0, pany: 0 });
    R.clear([0, 0, 0]); drawPlant(G.P, S, C, R, { mode: 'single', us: 1.1, dens: 1 }); R.put();
    return { c, g: C.oy + C.cy * C.scale, f: G.f };
  }

  /* the story: in time order (the code keeps when each moment was), with no part of life and no age */
  function story(f) {
    if (!SB.story || !f.events || !f.events.length) return '';
    const sk = SB.story.legacy(f.events).map(m => Object.assign(m, { t: 1 }));
    return SB.story.text(sk, he ? 'he' : 'en');
  }

  /* saving a file on a phone: the system share sheet (which offers "Save image / Save video" on iPhone), else a download */
  async function saveFile(blob, name) {
    const file = new File([blob], name, { type: blob.type });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Still Becoming' }); return 'shared'; } }
    catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'downloaded';
  }

  /* the share sheet: four ways, each a plain row; opened from the page's Share button */
  const TS = he ? { title: 'לשתף את הפרח', link: 'קישור לפרח', linkS: 'מי שיפתח אותו יראה אותו גדל', video: 'סרטון', videoS: 'הפרח גדל עם המנגינה שלו', music: 'המנגינה', musicS: 'רק המוזיקה של הפרח', image: 'תמונה', imageS: 'הפרח כפי שהוא עכשיו', close: 'סגירה' }
    : { title: 'Share the flower', link: 'Link to the flower', linkS: 'whoever opens it sees it grow', video: 'Video', videoS: 'the flower growing, with its music', music: 'The music', musicS: 'only the flower’s music', image: 'Picture', imageS: 'the flower as it is now', close: 'Close' };
  function sheet(acts) {
    let el = document.getElementById('sbsheet');
    if (!el) {
      el = document.createElement('div'); el.id = 'sbsheet'; el.hidden = true;
      el.innerHTML = `<div class="bk" data-x></div><div class="pn" role="dialog" aria-modal="true" aria-labelledby="sbsh-t"><div class="gr"></div><h2 id="sbsh-t"></h2><div class="rows"></div><button class="cl" type="button" data-x></button></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-x]')) closeSheet(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) closeSheet(); });
    }
    el.querySelector('h2').textContent = TS.title; el.querySelector('.cl').textContent = TS.close;
    const rows = el.querySelector('.rows'); rows.textContent = '';
    for (const [k, fn] of [['link', acts.link], ['video', acts.video], ['music', acts.music], ['image', acts.image]]) {
      if (!fn) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rw';
      const i = document.createElement('span'); i.className = 'ic ic-' + k; i.setAttribute('aria-hidden', 'true');
      const t = document.createElement('span'); t.className = 'tx'; const s1 = document.createElement('b'); s1.textContent = TS[k]; const s2 = document.createElement('small'); s2.textContent = TS[k + 'S']; t.append(s1, s2);
      b.append(i, t); b.addEventListener('click', () => { closeSheet(); fn(); }); rows.appendChild(b);
    }
    el.hidden = false; requestAnimationFrame(() => el.classList.add('on')); setTimeout(() => { const f = rows.querySelector('button'); f && f.focus(); }, 60);
  }
  function closeSheet() { const el = document.getElementById('sbsheet'); if (!el) return; el.classList.remove('on'); setTimeout(() => { el.hidden = true; }, 320); }

  /* the music alone as a file: the kept piece, or (without one) the opening notes rendered here */
  async function wavOf(buf) {
    const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate, dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const C = []; for (let c = 0; c < ch; c++) C.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, C[c][i])); dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    return new Blob([dv], { type: 'audio/wav' });
  }

  window.SB = window.SB || {};
  SB.phone = { he, SET, SETDIR, SETQ, grow, growCode, list, still, story, saveFile, sheet, closeSheet, wavOf };
})();
