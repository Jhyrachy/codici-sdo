// Unione delle tabelle e ricerca. Nessun accesso alla pagina: si prova anche con Node (verifica_sito.py).
(function (g) {
  const testo = v => { const s = String(v ?? '').trim(); return /^(none|nd|n\.d\.)$/i.test(s) ? '' : s; };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pulisci = c => c.replace(/[†*+]$/, '');
  const elenco = s => String(s || '').split(/[;,]/).map(x => x.trim()).filter(Boolean);

  function radice(w) {
    if (w.length < 4 || /\d/.test(w)) return w;
    let s = w.replace(/(ale|ali)$/, ''); if (s.length < 3) s = w;
    s = s.replace(/[aeiou]+$/, '');
    return s.length >= 3 ? s : w;
  }

  // '=59.8' vale solo per il codice esatto; un prefisso non prende i titoli di blocco ('N10-N16')
  const haPrefisso = (c, p) => p[0] === '=' ? c === p.slice(1) : c === p || (c.startsWith(p) && /[.\w]/.test(c[p.length]));

  // tab = {elenco, generale, speciale}; ogni tabella = {inizio, col, righe}, con le righe identiche al file ufficiale
  function unisci(tab, filtri) {
    const nuovi = new Map(), vecchi = new Map(), inverso = new Map();
    const righe = t => t.righe.slice(t.inizio);
    { const k = tab.elenco.col;
      for (const r of righe(tab.elenco)) {
        const c = testo(r[k.codice]); if (!c) continue;
        const v = { c, t: testo(r[k.titolo]), usabile: k.terminale != null ? testo(r[k.terminale]) === '1' : norm(testo(r[k.tipo])) === 'codificante', drg: '' };
        for (const x of ['tipo', 'padre', 'sezione', 'daga', 'asterisco', 'definizioni', 'incl', 'escl', 'associati', 'note', 'suggerimenti', 'validita', 'ahrq'])
          if (k[x] != null) v[x] = testo(r[k[x]]);
        nuovi.set(c, v);
      } }
    { const k = tab.speciale.col;
      for (const r of righe(tab.speciale)) { const v = nuovi.get(pulisci(testo(r[k.nuovo]))); if (v) v.drg = testo(r[k.vecchio]); } }
    { const k = tab.generale.col;
      for (const r of righe(tab.generale)) {
        const grezzo = testo(r[k.vecchio]), n = testo(r[k.nuovo]); if (!grezzo || !n) continue;
        const m = grezzo.match(/^([^()]+?)\s*(?:\(([^()]*)\))?$/); if (!m) throw new Error('formato inatteso: ' + grezzo);
        const con = elenco(m[2]);
        for (const c of elenco(m[1])) {
          if (!vecchi.has(c)) vecchi.set(c, { c, t: testo(r[k.titolo]), a: [] });
          const e = vecchi.get(c); if (e.a.some(x => x.n === n && x.con.join() === con.join())) continue;
          e.a.push({ n, con });
          const p = pulisci(n); if (!inverso.has(p)) inverso.set(p, []);
          inverso.get(p).push({ c, con });
        }
      } }
    // filtri = {specialità: [prefissi]}; spec = {specialità: insieme dei codici nuovi}
    const spec = {}; for (const s in filtri) spec[s] = new Set([...nuovi.keys()].filter(c => filtri[s].some(p => haPrefisso(c, p))));
    const iN = [...nuovi.values()].map(v => ({ v, t: norm(v.c + ' ' + v.t), x: norm((v.incl || '') + ' ' + (v.definizioni || '')) }));
    const iV = [...vecchi.values()].map(v => ({ v, t: norm(v.c + ' ' + v.t) }));
    return { nuovi, vecchi, inverso, spec, iN, iV };
  }

  // Restituisce {nuovi, vecchi, fuori, parole}. sigle = scorciatoie nostre: {sigla: [prefissi]}
  function cerca(D, domanda, opz, sigle) {
    const S = opz.spec ? D.spec[opz.spec] : null;
    const q = String(domanda || '').trim(), parti = norm(q).split(/\s+/).filter(Boolean);
    if (!parti.length) return null;
    const prefissi = sigle[parti.join(' ')];
    let N, V, parole = [];
    if (prefissi || (parti.length === 1 && /^[a-z]?\d/.test(parti[0]))) {
      const P = prefissi || [parti[0].toUpperCase()];
      const ok = c => P.some(p => haPrefisso(c, p));
      N = D.iN.filter(e => ok(e.v.c)).map(e => e.v); V = D.iV.filter(e => ok(e.v.c)).map(e => e.v);
    } else {
      parole = parti.map(radice);
      const re = parole.map(w => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      const nelTitolo = [], altrove = [];
      for (const e of D.iN) {
        if (re.every(r => r.test(e.t))) nelTitolo.push(e.v);
        else if (re.every(r => r.test(e.t) || r.test(e.x))) altrove.push(e.v);
      }
      N = nelTitolo.concat(altrove); V = D.iV.filter(e => re.every(r => r.test(e.t))).map(e => e.v);
    }
    const n = N.filter(v => (!S || S.has(v.c)) && (!opz.usabili || v.usabile));
    const w = V.filter(v => !S || v.a.some(x => S.has(pulisci(x.n))));
    return { nuovi: n, vecchi: w, fuori: N.length + V.length - n.length - w.length, parole, sigla: !!prefissi };
  }
  g.Nucleo = { unisci, cerca, haPrefisso, norm, pulisci, radice };
})(typeof window !== 'undefined' ? window : globalThis);
