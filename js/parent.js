/* The parent's page: shows the code for the child's phone and when the last data came in.
   The statistics themselves are drawn by app.js (view "usage"). */
(function () {
  const Y = GKSync, $ = s => document.querySelector(s), box = $('#link');
  const get = () => { try { return JSON.parse(localStorage.getItem('gk-langs')) === 'nl' ? 'nl' : 'pl'; } catch (e) { return 'pl'; } }; let lang = get();
  const _ = (p, n) => lang === 'nl' ? n : p, when = t => new Date(t).toLocaleString(lang === 'nl' ? 'nl-NL' : 'pl-PL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  function closed() {
    document.documentElement.lang = lang;
    $('#main').innerHTML = `<section class="band"><div class="wrap stack"><h1>${_('Statystyki rodzica', 'Statistieken voor ouders')}</h1><p class="lead">${_('Ta strona pokazuje dane tylko z prywatnego linku. Otwórz ją z linku, który masz zapisany.', 'Deze pagina toont alleen gegevens via een privélink. Open haar met de link die je hebt bewaard.')}</p></div></section>`;
  }
  function qr(t) {
    const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="${_('Kod QR dla telefonu dziecka', 'QR-code voor de telefoon van je kind')}"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#000" d="${d}"/></svg>`;
  }
  let shown = '';
  function phone() {
    lang = get(); const S = GKCore.S, dead = S.mode === 'device', wait = S.mode === 'local', has = !!Y.at || ['ses', 'tst', 'use'].some(c => Object.keys(S[c]).length), key = [lang, has, Y.at, S.mode].join(); if (key === shown) return; shown = key; const open = (box.querySelector('details') || {}).open;
    const code = `<div class="conq">${qr(Y.link())}<div class="stack"><p>${_('Zeskanuj kod aparatem telefonu dziecka. Otworzy się aplikacja, już połączona z tą stroną.', 'Scan de code met de camera van de telefoon van je kind. De app gaat open en is al verbonden met deze pagina.')}</p><p>${_('Potem w menu przeglądarki wybierz „Dodaj do ekranu głównego”. Dziecko otwiera aplikację zawsze stamtąd.', 'Kies daarna in het browsermenu ‘Toevoegen aan startscherm’. Je kind opent de app altijd vanaf daar.')}</p><button class="b sm" data-act="copy">${_('Skopiuj link dla telefonu', 'Link voor de telefoon kopiëren')}</button><p class="mut">${_('Kod i link są prywatne. Kto je ma, widzi i może zmieniać dane.', 'De code en de link zijn privé. Wie ze heeft, kan de gegevens zien en wijzigen.')}</p></div></div>`;
    box.innerHTML = `<div class="wrap stack"><h2>${_('Telefon dziecka', 'Telefoon van je kind')}</h2><p class="lead" role="status">${dead ? _('Baza Firebase nie wpuszcza tej strony. Sprawdź, czy zasady są wklejone w zakładce „Rules” i czy naciśnięto „Publish”. Strona próbuje ponownie sama.', 'De Firebase-database laat deze pagina niet toe. Controleer of de regels in het tabblad ‘Rules’ staan en of op ‘Publish’ is gedrukt. De pagina probeert het vanzelf opnieuw.') : wait ? _('Łączę z bazą… Jeśli to trwa długo, sprawdź internet i adres bazy.', 'Verbinden met de database… Duurt dit lang, controleer dan het internet en het adres van de database.') : has ? _('Ostatnie dane:', 'Laatste gegevens:') + ' <b>' + when(Y.at) + '</b>. ' + _('Telefon wysyła je po treningu, co kilka minut i przy zamykaniu aplikacji.', 'De telefoon stuurt ze na een training, om de paar minuten en bij het sluiten van de app.') : _('Baza działa. Teraz połącz telefon.', 'De database werkt. Verbind nu de telefoon.')}</p>
    ${dead || wait ? '' : has ? `<details ${open ? 'open' : ''}><summary>${_('Połącz telefon jeszcze raz lub dodaj drugi', 'Telefoon opnieuw verbinden of een tweede toevoegen')}</summary>${code}</details>` : code}</div>`;
    document.body.classList.toggle('nodata', !has);
  }

  addEventListener('click', async e => {
    if (e.target.closest('[data-do=lang]')) return setTimeout(phone, 0);
    const b = e.target.closest('[data-act=copy]'); if (!b) return;
    try { await navigator.clipboard.writeText(Y.link()); b.textContent = _('Skopiowane', 'Gekopieerd'); } catch (x) { prompt(_('Skopiuj link:', 'Kopieer de link:'), Y.link()); }
  });
  if (Y.on()) { const s = document.createElement('script'); s.src = 'js/app.js'; s.onload = () => { phone(); GKCore.on(phone); setInterval(phone, 3000); }; document.body.append(s); } else closed();
})();
