'use strict';
/* Still Becoming platform: System Mapping (round 5, milestone 2, R5-01).
   The designer's map of the generative system: ten domains, every relationship between them, and for each one the
   input, how it is obtained, the processing, the parameters, the visual and musical change, the reason, how sure we
   are, the alternatives and the experiments that use it. Choosing an alternative is a decision (M-…) stored in
   Design Decisions with history and undo. Engines read the applied choice with SB.mapping.choice(id).
   This page is for Hadar as designer; nothing of it is shown to participants. */
(function () {
  const SB = window.SB, esc = SB.esc, I = SB.icon;
  const M = window.SB_MAPPINGS || { domains: [], mappings: [] };
  const byId = Object.fromEntries(M.mappings.map(m => [m.id, m]));
  const dom = Object.fromEntries(M.domains.map(d => [d.id, d]));
  const STATUS = {
    knowledge: { label: 'Established knowledge', short: 'Knowledge', help: 'A measurement or a botanical or musical fact, with sources.' },
    artistic: { label: 'Artistic proposal', short: 'Proposal', help: 'Our choice [DES]. Not a fact; not yet tested with people.' },
    tested: { label: 'Tested design decision', short: 'Decided', help: 'Compared in experiments and confirmed by Hadar (D-number).' },
    gap: { label: 'Not built yet', short: 'Gap', help: 'Needed by the experience; nothing runs yet.' }
  };
  const decId = m => 'M-' + m.id;
  const D = () => SB.decisions;
  const dstate = m => (D() && D().get(decId(m))) ? D().state(decId(m)) : null;
  const altOf = (m, id) => (m.alternatives || []).find(a => a.id === id);
  /* what the system uses: an applied decision wins over the current code default */
  function choice(id) { const m = byId[id]; if (!m) return null; const s = dstate(m); return (s && s.applied) || m.current; }

  /* ------------------------------------------------------------------ diagram */
  function diagram(focus) {
    const W = 1000, H = 360, cols = 5, rows = 3.2, cx = c => 90 + c * ((W - 180) / (cols - 1)), cy = r => 55 + r * ((H - 110) / (rows - 1));
    const pos = Object.fromEntries(M.domains.map(d => [d.id, [cx(d.col), cy(d.row)]]));
    const edges = M.mappings.filter(m => m.from !== m.to).map(m => {
      const [x1, y1] = pos[m.from], [x2, y2] = pos[m.to];
      const same = M.mappings.filter(o => (o.from === m.from && o.to === m.to)), k = same.indexOf(m) - (same.length - 1) / 2;
      const bow = 0.12 + 0.14 * k, mx = (x1 + x2) / 2 - (y2 - y1) * bow, my = (y1 + y2) / 2 + (x2 - x1) * bow;
      const on = focus ? (focus === m.id || focus === m.from || focus === m.to) : true;
      return `<a href="#/mapping/${esc(m.id)}" class="mp-e" data-s="${m.status}" data-on="${on}"><title>${esc(m.title)} · ${esc(STATUS[m.status].label)}</title><path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}"/><path class="hit" d="M${x1},${y1} Q${mx},${my} ${x2},${y2}"/></a>`;
    }).join('');
    const nodes = M.domains.map(d => {
      const [x, y] = pos[d.id], on = focus ? (focus === d.id || (byId[focus] && (byId[focus].from === d.id || byId[focus].to === d.id))) : true;
      const n = M.mappings.filter(m => m.from === d.id || m.to === d.id).length;
      return `<a href="#/mapping/domain/${d.id}" class="mp-n" data-on="${on}"><title>${esc(d.q)}</title><circle cx="${x}" cy="${y}" r="7"/><text x="${x}" y="${y - 16}" text-anchor="middle">${esc(d.label)}</text><text class="n" x="${x}" y="${y + 24}" text-anchor="middle">${n} link${n === 1 ? '' : 's'}</text></a>`;
    }).join('');
    return `<figure class="mp-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the generative system: ten domains and the relationships between them">${edges}${nodes}</svg>
      <figcaption class="mp-key">${Object.entries(STATUS).map(([k, v]) => `<span data-s="${k}" title="${esc(v.help)}"><i></i>${esc(v.label)}</span>`).join('')}</figcaption></figure>`;
  }

  /* ------------------------------------------------------------------ overview */
  function viewIndex(q) {
    const fs = q.get('status') || '';
    const rows = M.mappings.filter(m => !fs || m.status === fs);
    const n = s => M.mappings.filter(m => m.status === s).length;
    const p = SB.showPage(`<div class="pg mp"><h1>System mapping</h1>
      <p class="lead">How the name, the conversation and the signals become roots, a plant, a life, a piece of music and a place in the field. ${M.mappings.length} relationships, each described from the code that runs today. Choose between alternatives here; your choices are decisions with history, and the system uses a choice once you apply it.</p>
      ${diagram()}
      <div class="mp-filter" role="group" aria-label="Filter by status"><a class="chip" href="#/mapping" aria-pressed="${!fs}">All ${M.mappings.length}</a>${Object.entries(STATUS).map(([k, v]) => `<a class="chip" href="#/mapping?status=${k}" aria-pressed="${fs === k}" title="${esc(v.help)}">${esc(v.label)} ${n(k)}</a>`).join('')}</div>
      <table class="mp-t"><thead><tr><th>Relationship</th><th>Status</th><th>What runs now</th><th>Your choice</th><th>Used by</th></tr></thead><tbody>
      ${rows.map(m => { const s = dstate(m), cur = altOf(m, m.current); return `<tr><td><a href="#/mapping/${esc(m.id)}">${esc(m.title)}</a><div class="muted">${esc(dom[m.from].label)} → ${esc(dom[m.to].label)}</div></td>
        <td><span class="mp-st" data-s="${m.status}">${esc(STATUS[m.status].short)}</span></td><td>${cur ? esc(cur.label) : '<span class="muted">nothing</span>'}</td>
        <td>${s ? (s.alt ? `${esc((altOf(m, s.alt) || {}).label || s.alt)} <span class="muted">· ${esc(D().statusLabel(s.status))}${s.applied ? ', applied' : ''}</span>` : '<span class="muted">not chosen</span>') : '<span class="muted">—</span>'}</td>
        <td>${(m.experiments || []).length} experiment${(m.experiments || []).length === 1 ? '' : 's'}</td></tr>`; }).join('')}</tbody></table>
      <p class="muted">Status words: ${Object.values(STATUS).map(v => `<b>${esc(v.label)}</b>: ${esc(v.help)}`).join(' ')}</p></div>`);
    SB.setTop({ crumbs: [], here: 'System mapping', full: false, related: { research: ['research/phase-05-integration/R5-00_plan-and-audit.md'] } });
    void p; return { a: '', status: fs };
  }

  /* ------------------------------------------------------------------ one relationship */
  function viewOne(id) {
    const m = byId[id]; if (!m) return viewIndex(new URLSearchParams());
    const s = dstate(m), i = M.mappings.indexOf(m), prev = M.mappings[i - 1], next = M.mappings[i + 1];
    const row = (k, v) => v ? `<dt>${esc(k)}</dt><dd>${v}</dd>` : '';
    const list = a => a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const alts = (m.alternatives || []).map(a => {
      const isCur = a.id === m.current, isSel = s && s.alt === a.id, isApp = s && s.applied === a.id;
      return `<div class="mp-alt${isCur ? ' cur' : ''}${isSel ? ' sel' : ''}"><h3>${esc(a.label)}</h3>
        <div class="tags">${isCur ? '<span>runs now</span>' : ''}${a.implemented ? '' : '<span class="warn">not built</span>'}${isSel ? `<span class="acc">${esc(D().statusLabel(s.status))}</span>` : ''}${isApp ? '<span class="acc">applied</span>' : ''}</div>
        <p>${esc(a.desc || '')}</p>
        ${s ? `<div class="acts"><button class="sb-btn" data-size="sm" data-a="prefer" data-v="${esc(a.id)}">${I('bookmark', 13)} Prefer</button><button class="sb-btn" data-size="sm" data-variant="primary" data-a="select" data-v="${esc(a.id)}">${I('check', 13)} Select</button></div>` : ''}</div>`;
    }).join('');
    const p = SB.showPage(`<div class="pg mp mp-one">
      <p class="mp-path">${esc(dom[m.from].label)} <span>→</span> ${esc(dom[m.to].label)}</p>
      <h1>${esc(m.title)}</h1>
      <p><span class="mp-st" data-s="${m.status}" title="${esc(STATUS[m.status].help)}">${esc(STATUS[m.status].label)}</span>${m.decided ? ` <a class="kind" href="#/decisions/${esc(m.decided)}">${esc(m.decided)}</a>` : ''} ${(m.evidence || []).map(e => `<span class="kind mono">[${esc(e)}]</span>`).join(' ')}</p>
      ${diagram(m.id)}<dl class="mp-dl">
        ${row('Input', esc(m.input))}${row('How it is obtained', esc(m.obtained))}${row('Processing', esc(m.processing))}
        ${row('Parameters', list(m.params))}${row('Visual change', esc(m.visual))}${row('Musical change', esc(m.musical))}
        ${row('Why this mapping', esc(m.rationale))}${row('Known limits', m.known ? esc(m.known) : '')}${row('Applies when', m.applies ? esc(m.applies) : '')}
      </dl>
      ${alts ? `<h2>Alternatives</h2><div class="mp-alts">${alts}</div>` : ''}
      ${s ? `<div class="mp-dec">${s.alt ? (s.applied === s.alt ? `${I('check', 15)} <b>${esc((altOf(m, s.alt) || {}).label)}</b> is applied: engines that read this mapping use it. <button class="sb-btn" data-size="sm" data-a="unapply">${I('rotate-ccw', 14)} Stop applying</button>` : `Your choice <b>${esc((altOf(m, s.alt) || {}).label)}</b> is ${esc(D().statusLabel(s.status).toLowerCase())}, not applied. ${(altOf(m, s.alt) || {}).implemented ? `<button class="sb-btn" data-size="sm" data-variant="primary" data-a="apply">${I('check', 14)} Apply to the system</button>` : '<span class="muted">It is not built yet, so it is recorded as a direction.</span>'}`) : '<span class="muted">No choice yet. The code default runs.</span>'}
        ${s.history.length ? ` <button class="sb-btn" data-size="sm" data-variant="ghost" data-a="undo">${I('rotate-ccw', 14)} Undo last change</button> <a href="#/decisions/${esc(decId(m))}">History and notes</a>` : ''}</div>` : ''}
      <h2>Where it is used</h2>
      <div class="mp-used"><div><h3>${I('flask-conical', 15)} Experiments</h3>${(m.experiments || []).map(r => `<div><a href="#/${esc(r)}">${esc(label(r))}</a></div>`).join('') || '<div class="muted">None yet.</div>'}</div>
        <div><h3>${I('book-open', 15)} Research</h3>${(m.docs || []).map(d => `<div><a href="#/research/read/${encodeURI(d)}">${esc(docTitle(d))}</a></div>`).join('') || '<div class="muted">—</div>'}</div>
        <div><h3>${I('file-text', 15)} Code</h3>${(m.code || []).map(c => `<div class="mono">${esc(c)}</div>`).join('') || '<div class="muted">—</div>'}</div></div>
    </div>`);
    p.querySelectorAll('[data-a=prefer],[data-a=select]').forEach(b => b.onclick = () => { D().choose(decId(m), b.dataset.v, b.dataset.a === 'select' ? 'selected' : 'preferred'); SB.route(); });
    const on = (a, f) => { const b = p.querySelector(`[data-a=${a}]`); if (b) b.onclick = () => { f(); SB.route(); }; };
    on('apply', () => D().apply(decId(m))); on('unapply', () => D().unapply(decId(m))); on('undo', () => { const w = D().undo(decId(m)); SB.toast && SB.toast('Undone: ' + w); });
    SB.setTop({ crumbs: [['System mapping', '#/mapping']], here: m.title, full: false, prev: prev ? [prev.title, '#/mapping/' + prev.id] : null, next: next ? [next.title, '#/mapping/' + next.id] : null });
    return { a: m.id, d: [m.from, m.to] };
  }
  function viewDomain(id) {
    const d = dom[id]; if (!d) return viewIndex(new URLSearchParams());
    const ins = M.mappings.filter(m => m.to === id && m.from !== id), outs = M.mappings.filter(m => m.from === id && m.to !== id), self = M.mappings.filter(m => m.from === id && m.to === id);
    const li = (arr, f) => arr.length ? `<ul class="mp-list">${arr.map(m => `<li><a href="#/mapping/${esc(m.id)}">${esc(m.title)}</a> <span class="mp-st" data-s="${m.status}">${esc(STATUS[m.status].short)}</span> <span class="muted">${esc(f(m))}</span></li>`).join('')}</ul>` : '<p class="muted">None.</p>';
    SB.showPage(`<div class="pg mp"><h1>${esc(d.label)}</h1><p class="lead">${esc(d.q)}</p>${diagram(id)}
      <div class="mp-cols2"><div><h2>Comes from</h2>${li(ins, m => dom[m.from].label)}</div><div><h2>Leads to</h2>${li(outs, m => dom[m.to].label)}</div></div>${self.length ? `<h2>Within</h2>${li(self, () => '')}` : ''}</div>`);
    SB.setTop({ crumbs: [['System mapping', '#/mapping']], here: d.label, full: false });
    return { a: 'domain', d: [id] };
  }
  const docTitle = p => { const R = window.SB_RESEARCH; const d = R && R.docs.find(x => x.path === p); return d ? d.title : p.split('/').pop(); };
  function label(route) {
    const parts = route.split('/');
    if (parts[0] === 'lab' && SB.registry && SB.registry.CATS) { const C = SB.registry.CATS[parts[2]]; const it = C && C.items.find(x => x.id === parts[3]); if (it) return 'Lab · ' + it.label; }
    if (route === 'hil') return 'Interaction Lab'; if (route === 'settings/check') return 'Settings · System check';
    return route;
  }

  function route(parts, q) {
    if (parts[0] === 'domain') return viewDomain(parts[1]);
    if (parts[0]) return viewOne(parts[0]);
    return viewIndex(q);
  }
  function rail(cur) {
    const L = (h, t, c, extra = '') => `<a href="${h}"${c ? ` aria-current="${c}"` : ''}>${extra}<span class="lbl">${esc(t)}</span></a>`;
    return L('#/mapping', 'The whole system', !cur.a && !cur.status ? 'page' : '', I('git-compare', 15)) +
      M.domains.map(d => L('#/mapping/domain/' + d.id, d.label, cur.a === 'domain' && cur.d && cur.d[0] === d.id ? 'page' : (cur.d || []).includes(d.id) ? 'true' : '')).join('');
  }
  SB.mapping = { route, rail, choice, list: () => M.mappings, get: id => byId[id], STATUS };
})();
