/* R12b · the short anonymous story on a field flower's card (Hadar, 2026-12-23 21:46).
   Made from what the person actually described in the conversation, after the note-taker's structure:
   which part of life, how it was (difficult / good / mixed / ordinary), sudden or gradual, chosen or not,
   whether it stayed with them, whether it is happening now. Only fields marked as said are used. [DES]
   Never: names, ages, dates, places, quotes, health or the body (said as a plain "change"), or any link
   between moments that the person did not make: a later good change is told as later, never as a repair.
   What is unknown stays out of the sentence. Kept as a skeleton (no words), so it reads in either language. */
(function () {
  'use strict';
  const SAFE_DOM = ['family', 'close relationships', 'work / study', 'place / home', 'inner life', 'wider world'];

  /* from the run's life events (they still carry src: which fields were said) */
  function skeleton(events, ageNow) {
    return (events || []).slice().sort((a, b) => a.onset - b.onset).map(e => {
      const s = e.src || {}, said = k => s[k] === 'said';
      return {
        d: said('domain') && SAFE_DOM.includes(e.domain) ? e.domain : null,
        q: said('quality') && ['difficult', 'positive', 'mixed', 'neutral'].includes(e.quality) ? e.quality : null,
        p: said('pace') ? (e.pace < .2 ? 's' : e.pace > .7 ? 'g' : null) : null,
        c: said('control') ? (e.control > .6 ? 1 : e.control < .3 ? 0 : null) : null,
        l: said('lasting') ? 1 : null,
        o: s.continuity === 'said' && e.continuity === 'ongoing' ? 1 : null,
        now: s.onset === 'now' || (s.onset === 'stage' && ageNow != null && e.onset >= ageNow - .5) ? 1 : null,
        t: s.onset === 'said' || s.onset === 'stage' || s.onset === 'now' ? 1 : 0,    // is the order in time known?
        st: s.onset === 'now' ? 'now' : (s.onset === 'said' || s.onset === 'stage') ? (e.onset < 12 ? 'child' : e.onset < 18 ? 'teen' : e.onset < 30 ? 'young' : 'adult') : null   // 2026-12-28: a broad stage of life only, never an age
      };
    });
  }
  /* an imagined meadow plant's life (no person told it): every value is the imagined one, so all of it can be said */
  function imagined(events) {
    return (events || []).slice().sort((a, b) => a.onset - b.onset).map(e => ({
      d: SAFE_DOM.includes(e.domain) && !(e.onset < 12 && e.domain === 'work / study') ? e.domain : null, q: ['difficult', 'positive', 'mixed', 'neutral'].includes(e.quality) ? e.quality : null,
      p: e.pace < .2 ? 's' : e.pace > .7 ? 'g' : null, c: e.control > .6 ? 1 : e.control < .3 ? 0 : null,
      l: e.lasting >= .75 ? 1 : null, o: e.continuity === 'ongoing' ? 1 : null, now: null, t: 1,
      st: e.onset < 12 ? 'child' : e.onset < 18 ? 'teen' : e.onset < 30 ? 'young' : 'adult' }));
  }
  /* an entry that joined before R12b: its stripped events lost src, so only values that differ from the defaults count */
  function legacy(events) {
    return (events || []).slice().sort((a, b) => a.onset - b.onset).map(e => ({
      d: null, q: ['difficult', 'positive', 'mixed', 'neutral'].includes(e.quality) ? e.quality : null,
      p: e.pace < .2 ? 's' : e.pace > .7 ? 'g' : null, c: e.control > .6 ? 1 : e.control < .3 ? 0 : null,
      l: e.lasting >= .8 ? 1 : null, o: e.continuity === 'ongoing' ? 1 : null, now: null, t: 0 }));
  }

  /* consecutive moments that read as one: same quality, same now-ness, at most three */
  function groups(sk) {
    const G = [];
    for (const m of sk) {
      const g = G[G.length - 1];
      if (g && g.q === m.q && g.now === m.now && g.m.length < 3 && m.q !== 'neutral') g.m.push(m); else G.push({ q: m.q, now: m.now, m: [m] });
    }
    return G;
  }

  const EN = {
    dom: { family: 'in their family', 'close relationships': 'in a close relationship', 'work / study': 'in their work or studies', 'place / home': 'in where they lived', 'inner life': 'within themselves', 'wider world': 'in the world around them' },
    num: ['', 'one', 'two', 'three'],
    noun(q, k) {
      const n = k === 1 ? 'a' : this.num[k];
      if (q === 'difficult') return k === 1 ? 'a difficult change' : n + ' difficult changes';
      if (q === 'positive') return k === 1 ? 'a good change' : n + ' good changes';
      if (q === 'mixed') return k === 1 ? 'a change' : n + ' changes';
      if (q === 'neutral') return 'a steady, ordinary period';
      return k === 1 ? 'a change' : n + ' changes';
    },
    where(ms, now) {
      const d = ms.map(m => m.d);
      if (d.every(x => !x)) return '';
      if (ms.length === 1) return ' ' + (now && d[0] === 'place / home' ? 'in where they live' : this.dom[d[0]]);
      if (d.every(x => x === d[0])) return (ms.length === 2 ? ', both ' : ', all ') + this.dom[d[0]];
      const ks = d.filter(Boolean); if (ks.length < ms.length) return '';
      return ms.length === 2 ? ', one ' + this.dom[ks[0]] + ' and one ' + this.dom[ks[1]] : '';
    },
    how(ms, q, now) {
      if (q === 'neutral') return '';
      const k = ms.length, ps = ms.map(m => m.p), cs = ms.map(m => m.c);
      if (k === 1) {
        const a = ps[0] === 's' ? 'came suddenly' : ps[0] === 'g' ? (now ? 'is unfolding slowly' : 'came slowly') : '', b = cs[0] === 0 ? 'was not their choice' : cs[0] === 1 ? 'was their own choice' : '';
        return a || b ? ', which ' + [a, b].filter(Boolean).join(' and ') : '';
      }
      if (ps.every(p => p === 's')) return k === 2 ? ', both of them sudden' : ', each of them sudden';
      if (ps.every(p => p === 'g')) return k === 2 ? ', both slow to unfold' : ', all slow to unfold';
      return '';
    },
    after(ms) {
      const k = ms.length, l = ms.filter(m => m.l).length, o = ms.filter(m => m.o).length;
      if (o === k) return k === 1 ? ' It is still going on.' : ' They are still going on.';
      if (l === k) return k === 1 ? ' It has stayed with them.' : (k === 2 ? ' Both' : ' All of them') + ' have stayed with them.';
      if (l) return ' One of them has stayed with them.';
      return '';
    },
    mixed: (k, now) => now ? (k === 1 ? ' that is both hard and good' : ' that are both hard and good') : k === 1 ? ' that was both hard and good' : ' that were both hard and good',
    open: x => 'This person went through ' + x + '.', openN: x => 'This person\u2019s story begins with ' + x + '.',
    later: x => 'Later came ' + x + '.', also: x => 'There was also ' + x + '.', now: x => 'Now they are in the middle of ' + x + '.',
    more: k => 'The story holds ' + (k === 1 ? 'one more change' : k + ' more changes') + ' as well.',
    none: 'Few particular moments were told. This flower grew mostly from the voice and the rhythm of the conversation.',
    priv: 'The story behind this flower was kept private.'
  };
  const HE = {
    dom: { family: 'במשפחה', 'close relationships': 'בקשר קרוב', 'work / study': 'בעבודה או בלימודים', 'place / home': 'במקום המגורים', 'inner life': 'בעולם הפנימי', 'wider world': 'בעולם שמסביב' },
    num: ['', 'אחד', 'שני', 'שלושה'],
    noun(q, k) {
      if (q === 'difficult') return k === 1 ? 'שינוי קשה' : (k === 2 ? 'שני' : 'שלושה') + ' שינויים קשים';
      if (q === 'positive') return k === 1 ? 'שינוי טוב' : (k === 2 ? 'שני' : 'שלושה') + ' שינויים טובים';
      if (q === 'mixed') return k === 1 ? 'שינוי' : (k === 2 ? 'שני' : 'שלושה') + ' שינויים';
      if (q === 'neutral') return 'תקופה יציבה ורגילה';
      return k === 1 ? 'שינוי' : (k === 2 ? 'שני' : 'שלושה') + ' שינויים';
    },
    where(ms) {
      const d = ms.map(m => m.d);
      if (d.every(x => !x)) return '';
      if (ms.length === 1) return ' ' + this.dom[d[0]];
      if (d.every(x => x === d[0])) return (ms.length === 2 ? ', שניהם ' : ', כולם ') + this.dom[d[0]];
      const ks = d.filter(Boolean); if (ks.length < ms.length) return '';
      return ms.length === 2 ? ', אחד ' + this.dom[ks[0]] + ' ואחד ' + this.dom[ks[1]] : '';
    },
    how(ms, q, now) {
      if (q === 'neutral') return '';
      const k = ms.length, ps = ms.map(m => m.p), cs = ms.map(m => m.c);
      if (k === 1) {
        const a = ps[0] === 's' ? 'הגיע בבת אחת' : ps[0] === 'g' ? (now ? 'מתקדם לאט' : 'התרחש לאט') : '', b = cs[0] === 0 ? 'לא נבחר' : cs[0] === 1 ? 'נבחר' : '';
        return a && b ? ', ש' + a + ' ו' + b : a || b ? ', ש' + (a || b) : '';
      }
      if (ps.every(p => p === 's')) return k === 2 ? ', שניהם בבת אחת' : ', כולם בבת אחת';
      if (ps.every(p => p === 'g')) return k === 2 ? ', שניהם לאט' : ', כולם לאט';
      return '';
    },
    after(ms, q) {
      const k = ms.length, l = ms.filter(m => m.l).length, o = ms.filter(m => m.o).length, f = q === 'neutral';
      if (o === k) return k === 1 ? (f ? ' היא עדיין נמשכת.' : ' הוא עדיין נמשך.') : ' הם עדיין נמשכים.';
      if (l === k) return k === 1 ? (f ? ' היא נשארה חלק מהסיפור.' : ' הוא נשאר חלק מהסיפור.') : (k === 2 ? ' שניהם' : ' כולם') + ' נשארו חלק מהסיפור.';
      if (l) return ' אחד מהם נשאר חלק מהסיפור.';
      return '';
    },
    mixed: (k, now) => now ? (k === 1 ? ' שהוא גם קשה וגם טוב' : ' שהם גם קשים וגם טובים') : k === 1 ? ' שהיה גם קשה וגם טוב' : ' שהיו גם קשים וגם טובים',
    open: x => 'בסיפור הזה ' + x + '.', openN: x => 'הסיפור הזה מתחיל ב' + x + '.',
    later: (x, k) => 'מאוחר יותר ' + (k > 1 ? 'הגיעו ' : 'הגיע ') + x + '.', also: x => 'בסיפור יש גם ' + x + '.', now: (x, k) => 'בהווה ' + (k > 1 ? 'מתרחשים ' : 'מתרחש ') + x + '.',
    more: k => 'בסיפור יש עוד ' + (k === 1 ? 'שינוי אחד' : k + ' שינויים') + '.',
    none: 'מעט רגעים מסוימים סופרו. הפרח הזה צמח בעיקר מהקול ומהקצב של השיחה.',
    priv: 'הסיפור שמאחורי הפרח הזה נשמר פרטי.'
  };

  /* 2026-12-28 (Hadar: the card's paragraph read as illogical: "In this story a change. Later came a difficult change. There
     are also changes."). Now three short sentences about the shape of the story, not a list of changes: how many moments and
     how they were; when in life they sit (broad stages only); what is still going on. Same limits as before: only what was
     said, no places, ages, names or health, and nothing that links a later moment to an earlier one. */
  const W = {
    en: { num: ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],
      q: { difficult: ['hard', 'hard'], positive: ['good', 'good'], mixed: ['both hard and good', 'both hard and good'], neutral: ['ordinary', 'ordinary'] },
      head: (n, parts) => n === 1 ? 'A story told in one moment' + (parts.length ? ', ' + parts[0].replace(/^one /, 'a ') + ' one' : '') + '.' : 'A story told in ' + (W.en.num[n] || n) + ' moments' + (parts.length ? ': ' + list(parts, 'and') : '') + '.',
      part: (k, w) => (W.en.num[k] || k) + ' ' + w,
      st: { child: 'childhood', teen: 'the teenage years', young: 'young adulthood', adult: 'later years', now: 'the present' },
      span: (a, b) => a === b ? 'Most of it sits in ' + W.en.st[a] + '.' : 'It reaches from ' + W.en.st[a] + ' to ' + W.en.st[b] + '.',
      dom: { family: 'family', 'close relationships': 'close relationships', 'work / study': 'work and studies', 'place / home': 'the places they lived', 'inner life': 'their inner life', 'wider world': 'the world around them' },
      about: ds => 'It is mostly about ' + list(ds, 'and') + '.',
      going: k => k === 1 ? 'One part of it is still going on.' : 'Some of it is still going on.',
      stayed: k => k === 1 ? 'One part has stayed with them.' : 'Several parts have stayed with them.' },
    he: { num: ['אף', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה'], cons: ['', 'אחד', 'שני', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה'],
      q: { difficult: ['קשה', 'קשים'], positive: ['טוב', 'טובים'], mixed: ['שהיה גם קשה וגם טוב', 'שהיו גם קשים וגם טובים'], neutral: ['רגיל', 'רגילים'] },
      head: (n, parts) => n === 1 ? 'סיפור ברגע אחד' + (parts.length ? ', ' + parts[0].replace(/^אחד /, '') : '') + '.' : 'סיפור ב' + (n <= 8 ? W.he.cons[n] : n) + ' רגעים' + (parts.length ? ': ' + list(parts, 'ו') + '.' : '.'),
      part: (k, w) => k === 1 ? 'אחד ' + w : (W.he.num[k] || k) + ' ' + w,
      st: { child: 'הילדות', teen: 'גיל ההתבגרות', young: 'תחילת הבגרות', adult: 'שנים מאוחרות יותר', now: 'ההווה' },
      span: (a, b) => a === b ? 'רובו נמצא ב' + W.he.st[a] + '.' : 'הוא נמשך מ' + W.he.st[a] + ' ועד ' + W.he.st[b] + '.',
      dom: { family: 'משפחה', 'close relationships': 'קשרים קרובים', 'work / study': 'עבודה ולימודים', 'place / home': 'המקומות שבהם גרו', 'inner life': 'העולם הפנימי', 'wider world': 'העולם שמסביב' },
      about: ds => 'הוא בעיקר על ' + list(ds, 'ו') + '.',
      going: k => k === 1 ? 'חלק אחד ממנו עדיין נמשך.' : 'חלק ממנו עדיין נמשך.',
      stayed: k => k === 1 ? 'חלק אחד נשאר איתם.' : 'כמה חלקים נשארו איתם.' }
  };
  function list(a, and) { if (a.length < 2) return a[0] || ''; return and === 'ו' ? a.slice(0, -1).join(', ') + ' ו' + a[a.length - 1] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  const ORDER = ['child', 'teen', 'young', 'adult', 'now'];
  function text(sk, lang) {
    const L = lang === 'he' ? HE : EN, w = lang === 'he' ? W.he : W.en;
    if (!sk || !sk.length) return L.none;
    const n = sk.length, cnt = {};
    sk.forEach(m => { if (m.q) cnt[m.q] = (cnt[m.q] || 0) + 1; });
    const parts = ['difficult', 'positive', 'mixed', 'neutral'].filter(q => cnt[q]).map(q => w.part(cnt[q], w.q[q][cnt[q] === 1 ? 0 : 1]));
    const out = [w.head(n, parts)];
    const sts = sk.map(m => m.st).filter(Boolean).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    if (sts.length >= 2) { const c = {}; sts.forEach(x => c[x] = (c[x] || 0) + 1); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; out.push(c[top] >= sts.length * .7 ? w.span(top, top) : w.span(sts[0], sts[sts.length - 1])); }
    const dc = {}; sk.forEach(m => { if (m.d) dc[m.d] = (dc[m.d] || 0) + 1; }); const ds = Object.keys(dc).sort((a, b) => dc[b] - dc[a]).slice(0, 2).map(d => w.dom[d]);
    if (ds.length) out.push(w.about(ds));
    const o = sk.filter(m => m.o || m.now).length, l = sk.filter(m => m.l).length;
    if (o) out.push(w.going(o)); else if (l) out.push(w.stayed(l));
    return out.slice(0, 4).join(' ');
  }
  /* 2026-12-28 16:07 (Hadar: the paragraph's length was right, "like a paragraph", but the wording was bad): the story told as
     a short life, in order, one plain sentence per moment (at most five, then how many more): when in life (a broad stage only),
     how it was, which part of life, sudden or slow, chosen or not, whether it stayed or still goes on. Only what was said.
     "Then" means only later in time; nothing says a later moment answered or repaired an earlier one. */
  const P = {
    en: {
      st: { child: 'In childhood,', teen: 'As a teenager,', young: 'As a young adult,', adult: 'Later in life,' },
      stThen: { child: 'Later, still in childhood,', teen: 'Later, as a teenager,', young: 'Later, as a young adult,', adult: 'Later in life,' }, same: 'Around the same time,',
      dom: { family: 'in the family', 'close relationships': 'in a close relationship', 'work / study': 'at work or in their studies', 'place / home': 'in the place they lived', 'inner life': 'in their inner world', 'wider world': 'in the world around them' },
      domNow: { 'place / home': 'in the place they live' },
      core(m, now) { const d = m.d ? ' ' + ((now && this.domNow[m.d]) || this.dom[m.d]) : '', v = now ? (m.p === 'g' ? 'is slowly unfolding' : 'is happening') : m.p === 's' ? 'happened suddenly' : m.p === 'g' ? 'unfolded slowly' : 'happened';
        if (m.q === 'neutral') return (now ? 'life is steady and ordinary' : 'life was steady and ordinary') + d;
        if (m.q === 'mixed') return 'something ' + v + d + (now ? ' that is both hard and good' : ' that was both hard and good');
        if (m.q === 'difficult' || m.q === 'positive') return 'something ' + (m.q === 'difficult' ? 'hard ' : 'good ') + v + d;
        return 'something ' + (now ? (m.p === 'g' ? 'is slowly changing' : 'is changing') : m.p === 's' ? 'changed suddenly' : m.p === 'g' ? 'changed slowly' : 'changed') + d; },
      sent: (lead, x) => (lead ? lead + ' ' + x : x[0].toUpperCase() + x.slice(1)) + '.', today: x => 'Today ' + x + '.',
      after(m, now, k) { const ch = m.q === 'neutral' || m.c == null ? '' : m.c ? (now ? 'It is their own choice' : 'It was their own choice') : (now ? 'It is not their choice' : 'It was not their choice');
        const tail = now ? '' : m.o ? 'it is still going on' : m.l ? (k ? 'that stayed with them too' : 'it stayed with them') : '';
        if (ch && tail) return ' ' + ch + ', and ' + tail.replace(/^that /, 'it ').replace(/ too$/, ' as well') + '.';
        if (ch) return ' ' + ch + '.'; if (tail) return ' ' + tail[0].toUpperCase() + tail.slice(1) + '.'; return ''; },
      more: k => 'There ' + (k === 1 ? 'is one more moment' : 'are ' + k + ' more moments') + ' in the story.' },
    he: {
      st: { child: 'בילדות', teen: 'בגיל ההתבגרות', young: 'בתחילת הבגרות', adult: 'בשנים מאוחרות יותר' },
      stThen: { child: 'אחר כך, עוד בילדות,', teen: 'אחר כך, בגיל ההתבגרות,', young: 'אחר כך, בתחילת הבגרות,', adult: 'בשנים מאוחרות יותר' }, same: 'באותו זמן',
      dom: { family: 'במשפחה', 'close relationships': 'בקשר קרוב', 'work / study': 'בעבודה או בלימודים', 'place / home': 'במקום שבו גרו', 'inner life': 'בעולם הפנימי', 'wider world': 'בעולם שמסביב' },
      domNow: { 'place / home': 'במקום שבו גרים' },
      core(m, now) { const d = m.d ? ' ' + ((now && this.domNow[m.d]) || this.dom[m.d]) : '', pc = m.p === 's' ? ', בבת אחת' : m.p === 'g' ? ', לאט לאט' : '', v = now ? 'קורה' : 'קרה';
        if (m.q === 'neutral') return (now ? 'החיים יציבים ורגילים' : 'החיים היו יציבים ורגילים') + d;
        if (m.q === 'mixed') return v + ' משהו' + d + (now ? ' שהוא גם קשה וגם טוב' : ' שהיה גם קשה וגם טוב') + pc;
        if (m.q === 'difficult' || m.q === 'positive') return v + ' משהו ' + (m.q === 'difficult' ? 'קשה' : 'טוב') + d + pc;
        return (now ? 'משהו משתנה' : 'משהו השתנה') + d + pc; },
      sent: (lead, x) => (lead ? lead + ' ' + x : x) + '.', today: x => 'היום ' + x + '.',
      after(m, now, k) { const ch = m.q === 'neutral' || m.c == null ? '' : m.c ? (now ? 'זו בחירה שלהם' : 'זו הייתה בחירה שלהם') : (now ? 'זו לא בחירה שלהם' : 'זו לא הייתה בחירה שלהם');
        const tail = now ? '' : m.o ? 'זה עדיין נמשך' : m.l ? (k ? 'גם זה נשאר איתם' : 'זה נשאר איתם') : '';
        if (ch && tail) return ' ' + ch + ', ו' + tail.replace(/^גם /, '') + (k && !m.o ? ' גם כן' : '') + '.';
        if (ch) return ' ' + ch + '.'; if (tail) return ' ' + tail + '.'; return ''; },
      more: k => 'בסיפור יש עוד ' + (k === 1 ? 'רגע אחד' : k + ' רגעים') + '.' }
  };
  /* 2026-12-28 16:49 (Hadar: the paragraph could also hold the inner threads people share, "he thought he was behind and today
     thinks otherwise", "always compares himself", so a visitor sees that others feel it too; only if it was said). The
     note-taker names a theme from a fixed list only when the visitor said it in their own words (hil/agent/notes_v3.md);
     the sentence is a fixed one, with no detail of their story. */
  const TH = {
    en: { comparing: ['They used to compare themselves with others.', 'They compare themselves with others.', 'They have always compared themselves with others.', 'They used to compare themselves with others, and no longer do.'],
      behind: ['They felt they were behind.', 'They feel they are behind.', 'They have always felt a little behind.', 'They once felt they were behind; today they see it differently.'],
      not_moving: ['They were afraid they were not moving forward enough.', 'They are afraid they are not moving forward enough.', 'They have always feared not moving forward enough.', 'They once feared they were not moving forward enough, and no longer do.'],
      view_changed: ['Over time they came to see their life differently.', 'Today they see their life differently than they once did.', 'Their way of seeing their life keeps changing.', 'Today they see their life differently than they once did.'],
      belonging: ['They looked for where they belong.', 'They are looking for where they belong.', 'They have always looked for where they belong.', 'They looked for where they belong, and found it.'],
      alone: ['There was a time they felt alone.', 'They feel alone at times.', 'They have often felt alone.', 'There was a time they felt alone; they no longer do.'],
      people: ['The people around them shaped who they became.', 'The people around them shape who they are.', 'The people around them have always shaped them.', 'The people around them shaped who they became.'],
      own_thing: ['They found something that is their own.', 'They have something that is their own.', 'They have always had something of their own.', 'They found something that is their own.'],
      keeps_going: ['Something held them up.', 'Something keeps them going.', 'Something has always kept them going.', 'Something held them up.'],
      starting_over: ['At some point they started over.', 'They are starting over.', 'They have started over more than once.', 'At some point they started over.'],
      letting_go: ['They learned to let go of something.', 'They are learning to let go.', 'They have always had to learn to let go.', 'They learned to let go of something.'],
      searching: ['They were searching for their way.', 'They are still figuring things out.', 'They have always been searching.', 'They were searching for their way, and found it.'] },
    he: { comparing: ['פעם השוו את עצמם לאחרים.', 'הם משווים את עצמם לאחרים.', 'תמיד השוו את עצמם לאחרים.', 'פעם השוו את עצמם לאחרים, והיום כבר לא.'],
      behind: ['הרגישו שהם מאחור.', 'מרגישים שהם מאחור.', 'תמיד הרגישו קצת מאחור.', 'פעם הרגישו שהם מאחור, והיום הם חושבים אחרת.'],
      not_moving: ['פחדו שהם לא מתקדמים מספיק.', 'פוחדים שהם לא מתקדמים מספיק.', 'תמיד פחדו שהם לא מתקדמים מספיק.', 'פעם פחדו שהם לא מתקדמים מספיק, והיום כבר לא.'],
      view_changed: ['עם הזמן התחילו לראות את החיים שלהם אחרת.', 'היום הם רואים את החיים שלהם אחרת ממה שראו פעם.', 'הדרך שבה הם רואים את החיים שלהם ממשיכה להשתנות.', 'היום הם רואים את החיים שלהם אחרת ממה שראו פעם.'],
      belonging: ['חיפשו איפה הם שייכים.', 'מחפשים איפה הם שייכים.', 'תמיד חיפשו איפה הם שייכים.', 'חיפשו איפה הם שייכים, ומצאו.'],
      alone: ['הייתה תקופה שהרגישו לבד.', 'לפעמים מרגישים לבד.', 'הרבה פעמים הרגישו לבד.', 'הייתה תקופה שהרגישו לבד, והיום כבר לא.'],
      people: ['האנשים שסביבם עיצבו את מי שהם.', 'האנשים שסביבם מעצבים את מי שהם.', 'האנשים שסביבם תמיד עיצבו אותם.', 'האנשים שסביבם עיצבו את מי שהם.'],
      own_thing: ['מצאו משהו שהוא שלהם.', 'יש להם משהו שהוא שלהם.', 'תמיד היה להם משהו משלהם.', 'מצאו משהו שהוא שלהם.'],
      keeps_going: ['משהו החזיק אותם.', 'משהו מחזיק אותם.', 'משהו תמיד החזיק אותם.', 'משהו החזיק אותם.'],
      starting_over: ['בשלב מסוים התחילו מחדש.', 'מתחילים עכשיו מחדש.', 'התחילו מחדש יותר מפעם אחת.', 'בשלב מסוים התחילו מחדש.'],
      letting_go: ['למדו לשחרר משהו.', 'לומדים לשחרר.', 'תמיד היו צריכים ללמוד לשחרר.', 'למדו לשחרר משהו.'],
      searching: ['חיפשו את הדרך שלהם.', 'עדיין מחפשים את הדרך.', 'תמיד חיפשו.', 'חיפשו את הדרך שלהם, ומצאו.'] }
  };
  const WHEN = { then: 0, now: 1, always: 2, then_not_now: 3 };
  function themeText(themes, lang) {
    const T = TH[lang === 'he' ? 'he' : 'en'], seen = new Set();
    return (themes || []).filter(t => t && T[t.theme] && !seen.has(t.theme) && seen.add(t.theme)).slice(0, 3).map(t => T[t.theme][WHEN[t.when] != null ? WHEN[t.when] : 0]).join(' ');
  }
  function cleanThemes(themes) { return (themes || []).filter(t => t && TH.en[t.theme]).slice(0, 4).map(t => ({ theme: t.theme, when: WHEN[t.when] != null ? t.when : 'then' })); }
  function textLife(sk, lang, themes) {
    const base = textLife0(sk, lang), th = themeText(themes, lang);
    return th ? (sk && sk.length ? base + ' ' + th : th) : base;
  }
  function textLife0(sk, lang) {
    const L = lang === 'he' ? HE : EN, w = lang === 'he' ? P.he : P.en;
    if (!sk || !sk.length) return L.none;
    const shown = sk.slice(0, 5), out = []; let prevSt = null, kept = 0;
    shown.forEach((m, i) => {
      const now = !!(m.now || m.st === 'now'), x = w.core(m, now);
      const lead = now ? null : m.st ? (i && prevSt === m.st ? w.same : i && m.t ? w.stThen[m.st] : w.st[m.st]) : (i ? (lang === 'he' ? 'בנוסף' : 'At another time,') : null);
      out.push((now ? w.today(x) : w.sent(lead, x)) + w.after(m, now, kept));
      if (!now && !m.o && m.l) kept++;
      prevSt = m.st || prevSt;
    });
    if (sk.length > 5) out.push(w.more(sk.length - 5));
    return out.join(' ');
  }
  /* the paragraph before 2026-12-28: at most four sentences about moments, in the order they happened (or were told) */
  function textR12(sk, lang) {
    const L = lang === 'he' ? HE : EN;
    if (!sk || !sk.length) return L.none;
    const G = groups(sk), out = [], shown = G.slice(0, 4), rest = G.slice(4).reduce((a, g) => a + g.m.length, 0);
    shown.forEach((g, i) => {
      const k = g.m.length;
      let x = L.noun(g.q, k) + L.where(g.m, g.now) + (g.q === 'mixed' ? L.mixed(k, g.now) : '') + L.how(g.m, g.q, g.now);
      let s = i === 0 ? (g.now ? L.now(x, k) : g.q === 'neutral' ? L.openN(x) : L.open(x))
        : g.now ? L.now(x, k) : g.m[0].t && G[i - 1].m[G[i - 1].m.length - 1].t ? L.later(x, k) : L.also(x);
      if (L === HE && g.q === 'neutral' && (g.now || (i && g.m[0].t))) s = s.replace('מתרחש ', 'מתרחשת ').replace('הגיע ', 'הגיעה ');
      out.push(s + (g.now && g.m.every(m => m.o) ? '' : L.after(g.m, g.q)));   // 'now' already says it goes on
    });
    if (rest) out.push(L.more(rest));
    return out.join(' ');
  }

  window.SB = window.SB || {};
  SB.story = { skeleton, legacy, text: textLife, shape: text, imagined, cleanThemes, themeText, PRIVATE: { en: EN.priv, he: HE.priv } };
  if (typeof module !== 'undefined') module.exports = SB.story;
})();
