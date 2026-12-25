// Menu della specialità nel prontuario. Senza JavaScript si vedono tutte.
(function () {
  const s = document.querySelector('#spec'), v = [...s.options].map(o => o.value);
  const leggi = () => { try { return localStorage.getItem('spec') || ''; } catch { return ''; } };
  const daAncora = () => document.getElementById(location.hash.slice(1))?.closest('.spec')?.dataset.spec;
  const vaiAncora = () => document.getElementById(location.hash.slice(1)).scrollIntoView();
  const ancora = daAncora();
  const chiesta = ancora || new URLSearchParams(location.search).get('s') || leggi();
  s.value = v.includes(chiesta) ? chiesta : v[0];
  const mostra = () => { for (const d of document.querySelectorAll('.spec')) d.hidden = !!s.value && d.dataset.spec !== s.value; };
  s.closest('form').hidden = v.length < 2; s.closest('form').onsubmit = e => e.preventDefault();
  s.onchange = () => { try { localStorage.setItem('spec', s.value); } catch {} history.replaceState(null, '', '?s=' + s.value); mostra(); };
  addEventListener('hashchange', () => { const k = daAncora(); if (k && k !== s.value) { s.value = k; mostra(); vaiAncora(); } });
  mostra(); if (ancora) vaiAncora();
})();
