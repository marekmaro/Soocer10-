/* The parent's page: connects it once to the private repository and shows the code for the child's phone.
   The statistics themselves are drawn by app.js (view "usage"). */
(function () {
  const Y = GKSync, $ = s => document.querySelector(s), box = $('#link'), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const get = () => { try { return JSON.parse(localStorage.getItem('gk-langs')) === 'nl' ? 'nl' : 'pl'; } catch (e) { return 'pl'; } }; let lang = get(), msg = '', busy = false;
  const _ = (p, n) => lang === 'nl' ? n : p, when = t => new Date(t).toLocaleString(lang === 'nl' ? 'nl-NL' : 'pl-PL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const NEW = 'https://github.com/new?name=' + Y.repo + '&visibility=private&description=Dane+z+aplikacji+Klockowy+bramkarz', PAT = 'https://github.com/settings/personal-access-tokens/new?name=Bramkarz&description=Zapis+postepow+do+' + Y.repo + '&expires_in=366&contents=write';
  const MSG = () => ({
    form: _('To nie wygląda na klucz. Klucz zaczyna się od github_pat_', 'Dit lijkt geen sleutel. Een sleutel begint met github_pat_'),
    dead: _('Klucz jest nieprawidłowy lub wygasł. Utwórz nowy w kroku 2.', 'De sleutel klopt niet of is verlopen. Maak een nieuwe in stap 2.'),
    repo: _('Klucz nie widzi miejsca na dane. Zrób krok 1, a w kroku 2 wybierz to repozytorium:', 'De sleutel ziet de opslagplek niet. Doe stap 1 en kies in stap 2 deze repository:') + ' ' + Y.repo,
    public: _('To repozytorium jest publiczne, więc dane widziałby każdy. Zmień je w ustawieniach GitHuba na prywatne i spróbuj ponownie.', 'Deze repository is openbaar, dus iedereen zou de gegevens zien. Maak hem privé in de instellingen van GitHub en probeer het opnieuw.'),
    wide: _('Ten klucz otwiera też inne prywatne repozytoria. Trafi na telefon dziecka, więc utwórz nowy i wybierz w nim tylko:', 'Deze sleutel opent ook andere privérepository’s. Hij komt op de telefoon van je kind, dus maak een nieuwe en kies alleen:') + ' ' + Y.repo,
    write: _('Klucz może tylko czytać. Utwórz nowy przyciskiem z kroku 2, bo ustawia on też zapis.', 'De sleutel kan alleen lezen. Maak een nieuwe met de knop van stap 2, die stelt ook schrijven in.'),
    empty: _('GitHub nie pozwala zapisać do pustego repozytorium. Otwórz je na GitHubie, dodaj w nim plik README i spróbuj ponownie.', 'GitHub laat niet schrijven in een lege repository. Open hem op GitHub, voeg een README-bestand toe en probeer het opnieuw.'),
    net: _('Nie udało się połączyć z GitHubem. Sprawdź internet i spróbuj ponownie.', 'Verbinden met GitHub is niet gelukt. Controleer het internet en probeer het opnieuw.')
  });
  const step = (n, t, h) => `<li><b class="num">${n}</b><div class="stack"><h2>${t}</h2>${h}</div></li>`;

  function setup() {
    document.documentElement.lang = lang; document.body.classList.add('priv');
    $('#top').innerHTML = `<div class="wrap"><b class="pt">Klockowy bramkarz</b><div class="lang" role="group" aria-label="Język / Taal">${['pl', 'nl'].map(l => `<button data-lang="${l}" aria-pressed="${lang === l}">${l.toUpperCase()}</button>`).join('')}</div></div>`;
    $('#main').innerHTML = `<section class="band"><div class="wrap stack"><h1>${_('Statystyki rodzica', 'Statistieken voor ouders')}</h1><p class="lead">${_('Połącz tę stronę z telefonem dziecka. Robisz to raz. Potrzebujesz swojego konta GitHub, dziecko nie potrzebuje żadnego.', 'Verbind deze pagina met de telefoon van je kind. Dat doe je één keer. Je hebt je eigen GitHub-account nodig, je kind heeft er geen nodig.')}</p>
    <ol class="conn">${step(1, _('Utwórz prywatne miejsce na dane', 'Maak een privéplek voor de gegevens'), `<p>${_('Formularz jest już wypełniony. Naciśnij na dole „Create repository”.', 'Het formulier is al ingevuld. Druk onderaan op ‘Create repository’.')}</p><a class="b" href="${NEW}" target="_blank" rel="noopener">${_('Otwórz krok 1 na GitHubie', 'Stap 1 openen op GitHub')}</a>`)}
    ${step(2, _('Utwórz klucz', 'Maak een sleutel'), `<p>${_('W części „Repository access” wybierz „Only select repositories”, a potem', 'Kies bij ‘Repository access’ voor ‘Only select repositories’ en daarna')} <b>${Y.repo}</b>. ${_('Na dole naciśnij „Generate token” i skopiuj klucz.', 'Druk onderaan op ‘Generate token’ en kopieer de sleutel.')}</p><a class="b" href="${PAT}" target="_blank" rel="noopener">${_('Otwórz krok 2 na GitHubie', 'Stap 2 openen op GitHub')}</a>`)}
    ${step(3, _('Wklej klucz tutaj', 'Plak de sleutel hier'), `<form id="kf" class="stack"><div class="f"><label for="key">${_('Klucz', 'Sleutel')}</label><input id="key" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-describedby="kmsg"></div><p id="kmsg" role="status">${msg ? esc(MSG()[msg]) : ''}</p><button class="b go" style="justify-self:start">${_('Połącz', 'Verbinden')}</button></form>`)}</ol>
    <p class="mut lead">${_('Klucz otwiera tylko to jedno repozytorium i działa 366 dni. Zostaje w tej przeglądarce i na telefonie dziecka. Nie wysyłaj go nikomu innemu.', 'De sleutel opent alleen deze ene repository en werkt 366 dagen. Hij blijft in deze browser en op de telefoon van je kind. Stuur hem aan niemand anders.')}</p></div></section>`;
    $('#kf').onsubmit = async e => {
      e.preventDefault(); if (busy) return; busy = true; const v = $('#key').value.trim(); $('#kmsg').textContent = _('Sprawdzam klucz…', 'Sleutel controleren…');
      try { msg = await Y.join(v); } catch (x) { msg = 'net'; } busy = false; if (!msg) return location.reload(); $('#kmsg').textContent = MSG()[msg];
    };
  }

  function qr(t) {
    const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="${_('Kod QR dla telefonu dziecka', 'QR-code voor de telefoon van je kind')}"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#000" d="${d}"/></svg>`;
  }
  let shown = '';
  function phone() {
    lang = get(); const S = GKCore.S, dead = S.mode === 'device', wait = S.mode === 'local', has = !!Y.at || ['ses', 'tst', 'use'].some(c => Object.keys(S[c]).length), key = [lang, has, Y.at, S.mode].join(); if (key === shown) return; shown = key; const open = (box.querySelector('details') || {}).open;
    const code = `<div class="conq">${qr(Y.link())}<div class="stack"><p>${_('Zeskanuj kod aparatem telefonu dziecka. Otworzy się aplikacja, już połączona z tą stroną.', 'Scan de code met de camera van de telefoon van je kind. De app gaat open en is al verbonden met deze pagina.')}</p><p>${_('Potem w menu przeglądarki wybierz „Dodaj do ekranu głównego”. Dziecko otwiera aplikację zawsze stamtąd.', 'Kies daarna in het browsermenu ‘Toevoegen aan startscherm’. Je kind opent de app altijd vanaf daar.')}</p><button class="b sm" data-act="copy">${_('Skopiuj link zamiast kodu', 'Link kopiëren in plaats van code')}</button><p class="mut">${_('Kod i link zawierają klucz. Otwórz je tylko na telefonie dziecka.', 'De code en de link bevatten de sleutel. Open ze alleen op de telefoon van je kind.')}</p></div></div>`;
    box.innerHTML = `<div class="wrap stack"><h2>${_('Telefon dziecka', 'Telefoon van je kind')}</h2><p class="lead" role="status">${dead ? _('Klucz nie działa: wygasł, został usunięty albo nie widzi danych. Odłącz stronę i połącz ją nowym kluczem. Dane na telefonie i na GitHubie zostają.', 'De sleutel werkt niet: hij is verlopen, verwijderd of ziet de gegevens niet. Ontkoppel de pagina en verbind met een nieuwe sleutel. De gegevens op de telefoon en op GitHub blijven staan.') : wait ? _('Łączę z GitHubem…', 'Verbinden met GitHub…') : has ? _('Ostatnie dane:', 'Laatste gegevens:') + ' <b>' + when(Y.at) + '</b>. ' + _('Telefon wysyła je po treningu, co kilka minut i przy zamykaniu aplikacji.', 'De telefoon stuurt ze na een training, om de paar minuten en bij het sluiten van de app.') : _('Miejsce na dane jest gotowe. Teraz połącz telefon.', 'De plek voor de gegevens is klaar. Verbind nu de telefoon.')}</p>
    ${dead || wait ? '' : has ? `<details ${open ? 'open' : ''}><summary>${_('Połącz telefon jeszcze raz lub dodaj drugi', 'Telefoon opnieuw verbinden of een tweede toevoegen')}</summary>${code}</details>` : code}
    <button class="b sm" data-act="off" style="justify-self:start">${_('Odłącz tę stronę', 'Deze pagina ontkoppelen')}</button></div>`;
    document.body.classList.toggle('nodata', !has);
  }

  addEventListener('click', async e => {
    const l = e.target.closest('[data-lang]'); if (l) { lang = l.dataset.lang; try { localStorage.setItem('gk-langs', JSON.stringify(lang)); } catch (x) { } const v = $('#key').value; setup(); $('#key').value = v; return; }
    if (e.target.closest('[data-do=lang]')) return setTimeout(phone, 0);
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'copy') { try { await navigator.clipboard.writeText(Y.link()); b.textContent = _('Skopiowane', 'Gekopieerd'); } catch (x) { prompt(_('Skopiuj link:', 'Kopieer de link:'), Y.link()); } }
    if (b.dataset.act === 'off') { if (b.dataset.sure) { Y.forget(); try { localStorage.removeItem('gkparent1'); } catch (x) { } location.reload(); } else { b.dataset.sure = 1; b.textContent = _('Na pewno odłączyć? Naciśnij jeszcze raz', 'Zeker weten? Druk nog een keer'); } }
  });
  if (Y.on()) { const s = document.createElement('script'); s.src = 'js/app.js'; s.onload = () => { phone(); GKCore.on(phone); setInterval(phone, 3000); }; document.body.append(s); } else setup();
})();
