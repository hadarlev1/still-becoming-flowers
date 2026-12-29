/* Still Becoming · recognising a printed flower by its own dots (brief 2026-12-28 §14 B)
   ---------------------------------------------------------------------------------------
   No code is added to the drawing. The flower's own arrangement of dots is the identifier:
   1. register: the canonical print (the exact plotter dots, in mm on the page) is drawn at a fixed small scale and its
      local features (ORB keypoints: small corner-like patterns of dots, with a 256-bit description each) are kept,
      with an anonymous id. Nothing about the person is kept here.
   2. identify: a photo (or a frame of the phone camera, or a screenshot of the drawing on another screen) goes through
      the same preparation; its features are compared with each registered flower; the best candidates are checked
      geometrically (a single perspective transform must explain many matches at once: RANSAC homography).
   3. decide: a flower is named only when that geometric check is strong (>= MIN_INLIERS points agree) AND clearly
      stronger than the second best (>= RATIO times). Otherwise the answer is "not sure" (or "no flower"). It never
      returns a nearest guess.
   Tested in the container with 160 generated flowers and 270 simulated photos (research/phase-12-refinement/R16-01).
   Runs in the browser with OpenCV.js (vendor/opencv, Apache 2.0). Same steps as the Python study, so the numbers carry. */
(function () {
  const S = {
    REF_DPI: 60, REF_N: 800, Q_N: 1000, SIZE: 700, BLUR: 1.0, RATIO_TEST: .8, PRE_N: 150, PRE_K: 8, CAND: 4, RANSAC_PX: 6,
    MIN_INLIERS: 40, RATIO: 3, PEN: .35, INK: 30, PAPER: 245, A4: [210, 297]
  };
  let cv = null, readyP = null;
  function ready(src) {
    if (readyP) return readyP;
    readyP = new Promise((res, rej) => {
      // Emscripten's module is itself 'thenable': resolving a promise with it never settles, so resolve with true
      const done = c => { cv = c; res(true); };
      const hook = () => { const c = window.cv; if (!c) return rej(new Error('OpenCV did not load'));
        const ok = () => { try { new c.Mat().delete(); return true; } catch (e) { return false; } };
        if (ok()) return done(c);
        const prev = c.onRuntimeInitialized; c.onRuntimeInitialized = () => { if (prev) prev(); done(c); };
        const t = setInterval(() => { if (ok()) { clearInterval(t); done(c); } }, 200); };
      if (window.cv) return hook();
      const s = document.createElement('script'); s.src = src || (SBSCAN_BASE + 'vendor/opencv/opencv.js'); s.async = true;
      s.onload = hook; s.onerror = () => rej(new Error('OpenCV could not be loaded')); document.head.appendChild(s);
    });
    return readyP;
  }
  const SBSCAN_BASE = (() => { const sc = document.currentScript && document.currentScript.src; return sc ? sc.replace(/js\/sb-scan\.js.*$/, '') : ''; })();

  /* the canonical drawing: plotter dots (mm on A4) as a light-grey page with dark dots */
  function drawDots(xy, dpi, opt) {
    opt = opt || {}; const ss = 2, s = dpi / 25.4 * ss, W = Math.round(S.A4[0] * s), H = Math.round(S.A4[1] * s);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = `rgb(${S.PAPER},${S.PAPER},${S.PAPER})`; g.fillRect(0, 0, W, H);
    g.fillStyle = opt.ink || `rgb(${S.INK},${S.INK},${S.INK})`; const r = Math.max(1, S.PEN / 2 * s);
    g.beginPath(); for (let i = 0; i < xy.length; i += 2) { const x = xy[i] * s, y = xy[i + 1] * s; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } g.fill();
    const o = document.createElement('canvas'); o.width = Math.round(W / ss); o.height = Math.round(H / ss);
    const og = o.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high'; og.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }

  /* the same preparation for registered drawings and for photos */
  /* R16s: where the analysed picture sits in the source, so a page can draw the dots the recogniser read (scan effect) */
  let TF = { k: 1, w: 1, h: 1, x0: 0, y0: 0, sc: 1 };
  const toSrc = (x, y) => [((x / TF.sc) + TF.x0) / TF.k / TF.w, ((y / TF.sc) + TF.y0) / TF.k / TF.h];
  function grayFrom(src) {   // canvas, image, video or ImageData → CV_8UC1
    let m;
    if (src instanceof ImageData) { m = cv.matFromImageData(src); TF = { k: 1, w: src.width, h: src.height, x0: 0, y0: 0, sc: 1 }; }
    else { const c = document.createElement('canvas'); const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
      const k = Math.min(1, 1600 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); TF = { k, w, h, x0: 0, y0: 0, sc: 1 };
      c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); m = cv.matFromImageData(c.getContext('2d').getImageData(0, 0, c.width, c.height)); }
    const g = new cv.Mat(); cv.cvtColor(m, g, cv.COLOR_RGBA2GRAY); m.delete(); return g;
  }
  const rs = (m, f, interp) => { const o = new cv.Mat(); cv.resize(m, o, new cv.Size(Math.max(1, Math.round(m.cols * f)), Math.max(1, Math.round(m.rows * f))), 0, 0, interp); return o; };
  function pct(arr, p) { const a = Float32Array.from(arr).sort(); return a[Math.min(a.length - 1, Math.max(0, Math.floor(p / 100 * (a.length - 1))))]; }
  function prep(g) {   // takes ownership of g, returns a new Mat
    // 1. dark dots on a light ground, whatever the source (a flower on a dark screen is turned over)
    let sm = rs(g, 800 / Math.max(g.rows, g.cols), cv.INTER_LINEAR); const k7 = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(7, 7));
    const th = new cv.Mat(), bh = new cv.Mat(); cv.morphologyEx(sm, th, cv.MORPH_TOPHAT, k7); cv.morphologyEx(sm, bh, cv.MORPH_BLACKHAT, k7);
    if (cv.mean(th)[0] > cv.mean(bh)[0]) cv.bitwise_not(g, g);
    [sm, th, bh, k7].forEach(m => m.delete());
    // 2. crop to the marks, so the flower fills the analysis frame
    const f = 900 / Math.max(g.rows, g.cols); sm = rs(g, f, cv.INTER_AREA);
    const k9 = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(9, 9)), b = new cv.Mat(); cv.morphologyEx(sm, b, cv.MORPH_BLACKHAT, k9);
    cv.GaussianBlur(b, b, new cv.Size(0, 0), 3); const d = b.data; let mx = 0; const sample = []; for (let i = 0; i < d.length; i += 7) sample.push(d[i]);
    const p99 = pct(sample, 99), thr = Math.max(6, p99 * .25); const mask = new cv.Mat(b.rows, b.cols, cv.CV_8UC1);
    for (let i = 0; i < d.length; i++) mask.data[i] = d[i] > thr ? 1 : 0;
    const k5 = cv.Mat.ones(5, 5, cv.CV_8U); cv.morphologyEx(mask, mask, cv.MORPH_OPEN, k5);
    const xs = [], ys = []; for (let y = 0; y < mask.rows; y++) for (let x = 0; x < mask.cols; x++) if (mask.data[y * mask.cols + x]) { xs.push(x); ys.push(y); }
    let crop = g;
    if (xs.length > 50) {
      let x0 = pct(xs, .2), x1 = pct(xs, 99.8), y0 = pct(ys, .2), y1 = pct(ys, 99.8); const pad = .06 * Math.max(x1 - x0, y1 - y0);
      x0 = Math.max(0, Math.floor((x0 - pad) / f)); y0 = Math.max(0, Math.floor((y0 - pad) / f)); x1 = Math.min(g.cols, Math.floor((x1 + pad) / f)); y1 = Math.min(g.rows, Math.floor((y1 + pad) / f));
      if (x1 - x0 > 20 && y1 - y0 > 20) { crop = g.roi(new cv.Rect(x0, y0, x1 - x0, y1 - y0)); TF.x0 = x0; TF.y0 = y0; }
    }
    [sm, k9, b, mask, k5].forEach(m => m.delete());
    // 3. contrast, one size, a little softness (dots merge into the tone the camera sees)
    const n = new cv.Mat(); cv.normalize(crop, n, 0, 255, cv.NORM_MINMAX); if (crop !== g) crop.delete(); g.delete();
    const cl = new cv.CLAHE(2.0, new cv.Size(8, 8)); cl.apply(n, n); cl.delete();
    const sc = S.SIZE / Math.max(n.rows, n.cols), o = rs(n, sc, sc < 1 ? cv.INTER_AREA : cv.INTER_LINEAR); n.delete(); TF.sc = sc;
    cv.GaussianBlur(o, o, new cv.Size(0, 0), S.BLUR); return o;
  }
  function features(img, n) {
    const orb = new cv.ORB(n), kp = new cv.KeyPointVector(), des = new cv.Mat(), none = new cv.Mat();
    orb.setScaleFactor(1.25); orb.setNLevels(8); orb.setEdgeThreshold(15); orb.setPatchSize(31); orb.setFastThreshold(8);   // the long constructor is not bound in OpenCV.js
    orb.detectAndCompute(img, none, kp, des); const N = kp.size(), xy = new Float32Array(N * 2), resp = new Float32Array(N);
    for (let i = 0; i < N; i++) { const k = kp.get(i); xy[2 * i] = k.pt.x; xy[2 * i + 1] = k.pt.y; resp[i] = k.response; }
    const d = new Uint8Array(des.data.slice(0, N * 32)); [orb, kp, des, none].forEach(m => m.delete()); return { n: N, xy, d, resp };
  }

  /* registry: anonymous id → features. Kept in memory; to/from JSON (base64) for a scan page. */
  const reg = { refs: [] };
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function addRef(id, F, meta) {
    const i = reg.refs.findIndex(r => r.id === id); if (i >= 0) { const o = reg.refs[i]; o.mat && o.mat.delete(); reg.refs.splice(i, 1); }
    const r = { id, n: F.n, xy: F.xy, d: F.d, meta: meta || {} }; r.mat = cv.matFromArray(F.n, 32, cv.CV_8U, F.d); reg.refs.push(r); return r;
  }
  async function register(id, xy, meta) {   // xy: flat [x0,y0,x1,y1…] in mm on A4, the exact plotter dots
    await ready(); const g = grayFrom(drawDots(xy, S.REF_DPI)); const p = prep(g); const F = features(p, S.REF_N); p.delete(); return addRef(id, F, meta);
  }
  function toJSON() {
    return { kind: 'still-becoming flower registry', v: 1, settings: { REF_DPI: S.REF_DPI, SIZE: S.SIZE, BLUR: S.BLUR, REF_N: S.REF_N },
      note: 'Anonymous ids and image features of printed flowers only. No names, words or recordings.',
      refs: reg.refs.map(r => ({ id: r.id, n: r.n, xy: b64(new Uint8Array(Int16Array.from(r.xy, v => Math.round(v * 8)).buffer)), d: b64(r.d), meta: r.meta })) };
  }
  async function fromJSON(J) {
    await ready(); clear();
    for (const r of J.refs) { const xy16 = new Int16Array(unb64(r.xy).buffer), xy = Float32Array.from(xy16, v => v / 8); addRef(r.id, { n: r.n, xy, d: unb64(r.d) }, r.meta); }
    return reg.refs.length;
  }
  function clear() { reg.refs.forEach(r => r.mat && r.mat.delete()); reg.refs.length = 0; }

  const inv3 = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, D = a * A + b * B + c * C; if (Math.abs(D) < 1e-12) return null;
    return [A / D, -(b * i - c * h) / D, (b * f - c * e) / D, B / D, (a * i - c * g) / D, -(a * f - c * d) / D, C / D, -(a * h - b * g) / D, (a * e - b * d) / D]; };
  /* identify a photo / frame / screenshot */
  async function identify(src, opt) {
    await ready(); opt = opt || {}; const t0 = performance.now();
    const g0 = grayFrom(src), t1 = performance.now(), p = prep(g0), t2 = performance.now(), Q = features(p, S.Q_N), t3 = performance.now(); p.delete();
    if (Q.n < 30 || !reg.refs.length) return { status: 'none', reason: Q.n < 30 ? 'no flower in view' : 'nothing registered', ms: performance.now() - t0, dots: Float32Array.from({ length: Q.n * 2 }, (_, i) => toSrc(Q.xy[i & ~1], Q.xy[i | 1])[i & 1]), hits: [] };
    const bf = new cv.BFMatcher(cv.NORM_HAMMING, false);
    const ratioMatches = (qm, ref) => { const mm = new cv.DMatchVectorVector(); bf.knnMatch(qm, ref, mm, 2); const good = [];
      for (let i = 0; i < mm.size(); i++) { const v = mm.get(i); if (v.size() >= 2) { const a = v.get(0), b = v.get(1); if (a.distance < S.RATIO_TEST * b.distance) good.push([a.queryIdx, a.trainIdx]); } }
      mm.delete(); return good; };
    // stage 1 (speed): the strongest few query features against every registered flower keeps a short list
    const order = Array.from(Q.resp.keys()).sort((i, j) => Q.resp[j] - Q.resp[i]).slice(0, S.PRE_N), pd = new Uint8Array(order.length * 32);
    order.forEach((i, k) => pd.set(Q.d.subarray(i * 32, i * 32 + 32), k * 32));
    const pm = cv.matFromArray(order.length, 32, cv.CV_8U, pd);
    const short = reg.refs.map(r => ({ r, n: ratioMatches(pm, r.mat).length })).sort((a, b) => b.n - a.n).slice(0, S.PRE_K); pm.delete();
    // stage 2: all query features against the short list
    const qd = cv.matFromArray(Q.n, 32, cv.CV_8U, Q.d), cand = short.map(({ r }) => ({ r, good: ratioMatches(qd, r.mat) }));
    qd.delete(); bf.delete();
    cand.sort((a, b) => b.good.length - a.good.length);
    const top = cand.slice(0, S.CAND).map(c => {
      if (c.good.length < 10) return { r: c.r, inl: 0, m: c.good.length };
      const A = new Float32Array(c.good.length * 2), B = new Float32Array(c.good.length * 2);
      c.good.forEach(([qi, ti], k) => { A[2 * k] = Q.xy[2 * qi]; A[2 * k + 1] = Q.xy[2 * qi + 1]; B[2 * k] = c.r.xy[2 * ti]; B[2 * k + 1] = c.r.xy[2 * ti + 1]; });
      const am = cv.matFromArray(c.good.length, 1, cv.CV_32FC2, A), bm = cv.matFromArray(c.good.length, 1, cv.CV_32FC2, B), mask = new cv.Mat();
      const H = cv.findHomography(am, bm, cv.RANSAC, S.RANSAC_PX, mask); let inl = 0; const hit = [];
      let shape = null;
      if (!H.empty()) { for (let i = 0; i < mask.rows; i++) if (mask.data[i]) { inl++; hit.push(c.good[i][0]); } const h = H.data64F, det = h[0] * h[4] - h[1] * h[3]; if (!(Math.abs(det) > .02 && Math.abs(det) < 50)) inl = 0;
        // R16v (Hadar 2026-12-29: "understand where the flower is"): the registered flower's own points, carried into this
        // picture by the inverse of the found perspective, so a page can light up the drawing itself rather than stray dots
        if (inl >= 8) { const v = inv3(h); if (v) { const n = c.r.n, st = Math.max(1, Math.ceil(n / 420)); shape = [];
          for (let i = 0; i < n; i += st) { const x = c.r.xy[2 * i], y = c.r.xy[2 * i + 1], w = v[6] * x + v[7] * y + v[8]; if (Math.abs(w) < 1e-9) continue; shape.push(toSrc((v[0] * x + v[1] * y + v[2]) / w, (v[3] * x + v[4] * y + v[5]) / w)); } } } }
      [am, bm, mask, H].forEach(m => m.delete()); return { r: c.r, inl, m: c.good.length, hit: inl ? hit : [], shape: inl ? shape : null };
    }).sort((a, b) => b.inl - a.inl);
    const a = top[0] || { inl: 0 }, b = top[1] || { inl: 0 };
    const sure = a.inl >= S.MIN_INLIERS && a.inl >= S.RATIO * Math.max(1, b.inl);
    return { status: sure ? 'match' : (a.inl >= S.MIN_INLIERS ? 'unsure' : 'none'), id: sure ? a.r.id : null, meta: sure ? a.r.meta : null,
      score: a.inl, second: b.inl, best: a.r ? a.r.id : null, features: Q.n,
      dots: Float32Array.from({ length: Q.n * 2 }, (_, i) => toSrc(Q.xy[i & ~1], Q.xy[i | 1])[i & 1]), hits: (a.hit || []).map(qi => toSrc(Q.xy[2 * qi], Q.xy[2 * qi + 1])), shape: a.shape || null, ms: Math.round(performance.now() - t0), steps: { read: Math.round(t1 - t0), prep: Math.round(t2 - t1), orb: Math.round(t3 - t2), match: Math.round(performance.now() - t3) } };
  }

  window.SB = window.SB || {};
  SB.scan = { ready, drawDots, register, identify, toJSON, fromJSON, clear, settings: S, get registry() { return reg.refs; } };
})();
