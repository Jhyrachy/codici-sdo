(async function () {
  const $ = s => document.querySelector(s), V = document.documentElement.dataset.v;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { unisci, cerca, pulisci } = Nucleo;
  const NOME = { dx: 'ICD-10-IM', px: 'CIPI' };
  let D = {}, I, tipo = 'dx', esiti = {}, limite = 60;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

  const leggi = async f => { const r = await fetch(f + '?v=' + V); if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); };
  try {
    I = await leggi('dati/indice.json');
    await Promise.all(['dx', 'px'].map(async t => {
      const nomi = Object.keys(I.tabelle[t]);
      const righe = await Promise.all(nomi.map(n => leggi('dati/' + I.tabelle[t][n].json)));
      const tab = {}; nomi.forEach((n, i) => tab[n] = { ...I.tabelle[t][n], righe: righe[i] });
      D[t] = unisci(tab, Object.fromEntries(Object.entries(I.specialita).map(([k, s]) => [k, s.filtro[t]])));
    }));
  } catch (e) {
    $('#stato').textContent = 'Non riesco a caricare le tabelle. Controlla la connessione e ricarica la pagina.'; console.error(e); return;
  }

  const ricorda = v => { try { localStorage.setItem('spec', v); } catch {} };
  const ricordata = () => { try { return localStorage.getItem('spec') || ''; } catch { return ''; } };
  const spec = () => $('#spec').value;
  const valida = s => I.specialita[s] ? s : '';
  // sigle valide per la specialità scelta; con "tutte" valgono quelle di ogni specialità
  function sigle() {
    const o = {}; for (const [k, s] of Object.entries(I.specialita)) if (!spec() || spec() === k) for (const [a, p] of Object.entries(s.sigle)) o[a] = [...new Set([...(o[a] || []), ...p])];
    return o;
  }
  function daIndirizzo() {
    const p = new URLSearchParams(location.search);
    $('#spec').value = p.has('s') ? valida(p.get('s')) : p.has('q') ? '' : valida(ricordata());
    if (p.get('t') === 'px' || p.get('t') === 'dx') tipo = p.get('t');
    $('#q').value = p.get('q') || '';
  }
  function indirizzo() {
    const p = new URLSearchParams(), q = $('#q').value.trim();
    if (q) { p.set('q', q); p.set('t', tipo); } if (spec()) p.set('s', spec());
    history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''));
  }

  function evidenzia(t, parole) {
    if (!parole.length) return esc(t);
    // si evidenzia sul testo originale, poi si protegge l'HTML pezzo per pezzo
    const re = new RegExp('(' + parole.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
    return t.split(re).map((x, i) => i % 2 ? '<mark>' + esc(x) + '</mark>' : esc(x)).join('');
  }
  const vaiN = (c, t) => `<a class="nuovo" href="?q=${encodeURIComponent(pulisci(c))}&t=${t}${spec() ? '&s=' + spec() : ''}" data-q="${esc(pulisci(c))}" data-t="${t}">${esc(c)}</a>`;
  const vaiV = (c, t) => `<a class="vecchio" href="?q=${encodeURIComponent(c)}&t=${t}${spec() ? '&s=' + spec() : ''}" data-q="${esc(c)}" data-t="${t}">${esc(c)}</a>`;

  function etichette(v) {
    const e = [], L = v.c.length === 8 ? v.c[7] : '';
    if (tipo === 'px') { if (I.approcci[L] && (L !== 'W' || v.c.startsWith('00.R'))) e.push(I.approcci[L]); if (v.usabile && v.c.includes('Z')) e.push('procedura «altra»'); }
    else { if (v.daga === '1') e.push('daga †'); if (v.asterisco === '1') e.push('asterisco *'); }
    if (!v.usabile) e.push('titolo di gruppo, non utilizzabile');
    return e.map(x => `<span class="et">${esc(x)}</span>`).join('');
  }
  function dettaglioN(v) {
    const righe = [], d = D[tipo];
    const agg = (k, x) => x && righe.push(`<dt>${k}</dt><dd>${x}</dd>`);
    agg('Definizione', esc(v.definizioni)); agg('Comprende', esc(v.incl).replace(/_+/g, '\n')); agg('Esclude', esc(v.escl)); agg('Note', esc(v.note));
    agg('Suggerimenti', esc(v.suggerimenti)); agg('Codici associati', esc(v.associati));
    const da = d.inverso.get(v.c) || [];
    agg('Da ICD-9-CM', da.map(x => `<div>${vaiV(x.c, tipo)} ${x.con.length ? '<b>+ ' + x.con.map(esc).join(' + ') + '</b> ' : ''}${esc(d.vecchi.get(x.c)?.t)}</div>`).join('') || (v.usabile ? 'nessuna corrispondenza nella tabella generale' : ''));
    agg('ICD-9-CM per il DRG', v.drg && `<b>${esc(v.drg.replace(/;/g, ' + '))}</b> <small>(transcodifica speciale)</small>`);
    if (v.padre && d.nuovi.has(v.padre)) agg('Gruppo', vaiN(v.padre, tipo) + ' ' + esc(d.nuovi.get(v.padre).t));
    agg('Validità', esc(v.validita));
    return `<dl>${righe.join('')}</dl><button class="copia" data-copia="${esc(v.c)}">Copia ${esc(v.c)}</button>`;
  }
  function dettaglioV(v) {
    const d = D[tipo];
    return `<p>${v.a.length > 1 ? `<b>${v.a.length} alternative.</b> La scelta dipende dalla documentazione clinica.` : 'Una sola corrispondenza nella tabella generale.'}</p><ul class="alt">` +
      v.a.map(x => `<li>${vaiN(x.n, tipo)} <span>${esc(d.nuovi.get(pulisci(x.n))?.t)}${x.con.length ? ` <small>se in ICD-9-CM c'è anche ${x.con.map(esc).join(' + ')}</small>` : ''}</span></li>`).join('') + '</ul>';
  }
  function riga(v, classe, coda, parole) {
    return `<li class="voce"><button class="testa" aria-expanded="false" data-c="${esc(v.c)}" data-k="${classe}"><span class="cod ${classe}">${esc(v.c)}</span><span class="tit">${evidenzia(v.t, parole)}${coda}</span></button><div class="det" hidden></div></li>`;
  }

  function mostra() {
    const r = esiti[tipo], q = $('#q').value.trim();
    for (const t of ['dx', 'px']) {
      const b = $(`[data-tipo="${t}"]`); b.setAttribute('aria-pressed', t === tipo);
      b.querySelector('i').textContent = esiti[t] ? esiti[t].nuovi.length + esiti[t].vecchi.length : '';
    }
    for (const u of document.querySelectorAll('#avvio [data-spec]')) u.hidden = u.dataset.spec !== spec();
    $('#nota').textContent = I.specialita[spec()]?.nota || ''; $('#avvio').hidden = !!r; $('#esiti').hidden = !r;
    if (!r) { $('#stato').textContent = ''; return; }
    const tot = r.nuovi.length + r.vecchi.length;
    $('#stato').innerHTML = (r.sigla ? `«${esc(q)}» è una scorciatoia di questo sito: mostra i codici ${sigle()[Nucleo.norm(q)].filter(p => [...r.nuovi, ...r.vecchi].some(v => Nucleo.haPrefisso(v.c, p))).map(p => esc(p.replace('=', ''))).join(', ')}. ` : '') +
      (tot ? '' : 'Nessun codice trovato. Prova una parola più breve o un sinonimo. ') +
      (r.fuori ? `<button class="link" id="tutti">Mostra anche ${r.fuori} ${r.fuori === 1 ? 'voce nascosta' : 'voci nascoste'} dai filtri</button>` : '');
    let h = '';
    if (r.nuovi.length) h += `<h2>${NOME[tipo]} <small>dal 1° gennaio 2027</small></h2><ul class="lista">` + r.nuovi.slice(0, limite).map(v => riga(v, 'nuovo', etichette(v), r.parole)).join('') + '</ul>';
    if (r.vecchi.length) h += `<h2>ICD-9-CM <small>e i codici ${NOME[tipo]} corrispondenti</small></h2><ul class="lista">` + r.vecchi.slice(0, limite).map(v =>
      riga(v, 'vecchio', `<span class="frec">→ ${v.a.slice(0, 4).map(x => `<b>${esc(x.n)}</b>`).join(' ')}${v.a.length > 4 ? ` e altri ${v.a.length - 4}` : ''}</span>`, r.parole)).join('') + '</ul>';
    if (Math.max(r.nuovi.length, r.vecchi.length) > limite) h += '<button class="link" id="altri">Mostra altri risultati</button>';
    $('#esiti').innerHTML = h;
  }
  function aggiorna(cambiaTipo) {
    const g = sigle(), o = { spec: spec(), usabili: $('#usabili').checked };
    for (const t of ['dx', 'px']) esiti[t] = cerca(D[t], $('#q').value, o, g);
    const n = t => esiti[t] ? esiti[t].nuovi.length + esiti[t].vecchi.length : 0, a = tipo === 'dx' ? 'px' : 'dx';
    if (cambiaTipo && !n(tipo) && n(a)) tipo = a;
    limite = 60; mostra(); indirizzo();
  }
  function apri(b, si) {
    const v = b.dataset.k === 'nuovo' ? D[tipo].nuovi.get(b.dataset.c) : D[tipo].vecchi.get(b.dataset.c), d = b.nextElementSibling;
    if (!d.innerHTML) d.innerHTML = b.dataset.k === 'nuovo' ? dettaglioN(v) : dettaglioV(v);
    const x = si ?? d.hidden; d.hidden = !x; b.setAttribute('aria-expanded', x);
  }
  function vai(q, t, nuovaVoce) {
    if (nuovaVoce) history.pushState(null, '', location.href);
    $('#q').value = q; if (t) tipo = t;
    const S = spec() && D[tipo].spec[spec()], v = D[tipo].vecchi.get(q);
    if (S && ((D[tipo].nuovi.has(q) && !S.has(q)) || (v && !v.a.some(x => S.has(pulisci(x.n)))))) $('#spec').value = '';
    if (D[tipo].nuovi.get(q)?.usabile === false) $('#usabili').checked = false;
    aggiorna(!t); apriEsatto(); scrollTo({ top: 0 });
  }
  function apriEsatto() { const q = $('#q').value.trim().toUpperCase(); const b = [...document.querySelectorAll('.testa')].find(x => x.dataset.c === q); if (b) apri(b, true); }

  document.addEventListener('click', async e => {
    const a = e.target.closest('[data-q]');
    if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); return vai(a.dataset.q, a.dataset.t, true); }
    const c = e.target.closest('[data-copia]');
    if (c) { try { await navigator.clipboard.writeText(c.dataset.copia); c.textContent = 'Copiato'; } catch { c.textContent = c.dataset.copia + ' (copia a mano)'; } return; }
    const t = e.target.closest('[data-tipo]'); if (t) { tipo = t.dataset.tipo; limite = 60; mostra(); return indirizzo(); }
    if (e.target.id === 'tutti') { $('#spec').value = ''; $('#usabili').checked = false; return aggiorna(); }
    if (e.target.id === 'altri') { limite += 200; return mostra(); }
    const b = e.target.closest('.testa'); if (b) apri(b);
  });
  let timer; $('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => aggiorna(true), 140); });
  $('#modulo').addEventListener('submit', e => { e.preventDefault(); aggiorna(true); $('#q').blur(); });
  $('#usabili').onchange = () => aggiorna();
  $('#spec').onchange = () => { ricorda(spec()); aggiorna(true); };
  addEventListener('popstate', () => { daIndirizzo(); aggiorna(); apriEsatto(); });

  daIndirizzo(); $('#q').disabled = $('#spec').disabled = false; $('#stato').textContent = '';
  if ($('#q').value) { vai($('#q').value, new URLSearchParams(location.search).get('t')); } else { mostra(); indirizzo(); if (matchMedia('(pointer:fine)').matches) $('#q').focus(); }
  document.body.dataset.pronto = '1';
})();
