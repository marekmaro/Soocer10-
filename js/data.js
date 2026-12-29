/* Exercise library, 12-week plan, tests and shop. Every text is [polish, dutch]. */
(function () {
  // ---- Poses for the block figure (degrees). a=arm forward, o=arm out, e=elbow, t=thigh forward, s=thigh out, k=knee.
  // Suffix 1 = viewer's left, 2 = viewer's right. b=torso bend, w=torso sideways, p=pitch, q=roll, r=yaw, x/y/z=move.
  const P = {
    std: { o: 7 },
    rdy: { t: 42, k: 68, s: 16, b: 24, a: 40, o: 24, e: 40 },
    cst: { t: 25, k: 42, s: 10, b: 12, a: 58, o: -24, e: 66 },
    up: { a: 168, o: -14, e: 12 },
    upj: { a: 168, o: -14, e: 12, y: 1.1, t2: 82, k2: 92, k1: 12 },
    scp: { t: 48, k: 74, s: 8, b: 74, a: 82, o: -20, e: 4 },
    knl: { t: 0, k: 92, a: 40, o: 20, e: 40 },
    blk: { t1: 82, k1: 82, s1: 34, t2: 6, k2: 96, s2: 12, b: 12, a: 22, o: 58, e: 12 },
    bar: { t1: 82, k1: 82, s1: 20, t2: 4, k2: 94, s2: 24, b: 52, a: 74, o: -20, e: 6 },
    dvR: { q: 76, a: 168, o: -12, e: 6, t1: 46, k1: 62, t2: 12, k2: 26, y: 1, x: -.2 },
    dvL: { q: -76, a: 168, o: -12, e: 6, t2: 46, k2: 62, t1: 12, k1: 26, y: 1, x: .2 },
    ldR: { q: 88, a: 150, o: -14, e: 20, t1: 55, k1: 70, t2: 20, k2: 40, x: -.1 },
    ldL: { q: -88, a: 150, o: -14, e: 20, t2: 55, k2: 70, t1: 20, k1: 40, x: .1 },
    sit: { t: 92, k: 24, a: 62, o: -22, e: 40 },
    sfR: { t: 92, k: 45, q: 84, a: 120, o: -14, e: 10, x: -.1 },
    sfL: { t: 92, k: 45, q: -84, a: 120, o: -14, e: 10, x: .1 },
    kfR: { t: 22, k: 88, q: 84, a: 150, o: -14, e: 8, x: -.1 },
    kfL: { t: 22, k: 88, q: -84, a: 150, o: -14, e: 8, x: .1 },
    sq: { t: 96, k: 112, b: 34, a: 86, s: 12 },
    run1: { t1: 72, k1: 84, t2: -26, k2: 36, a1: -42, a2: 52, e: 84, b: 12 },
    run2: { t2: 72, k2: 84, t1: -26, k1: 36, a2: -42, a1: 52, e: 84, b: 12 },
    cr: { t: 72, k: 92, b: 46, a: -46 },
    ld: { t: 62, k: 84, b: 36, a: 78 }
  };
  const m = (p, o) => Object.assign({}, P[p], o);
  const side = -58;

  // ---- Exercises: id, category, places (h home, o outside, g goal), min age, load 1-3, themes, flags
  // flags: d falls (soft ground), j jump, s sprint/slippery, h high ball, p partner, w wall, 2 swap sides halfway, b ball, S needs the sensor ball, C signals on screen
  const X = [];
  const add = (id, c, at, age, load, th, fl, fr, pl, nl, o) => X.push(Object.assign({ id, c, at, age, load, th: th ? th.split(' ') : [], fl, fr, tx: [pl, nl] }, o));

  // Warm-up
  add('jacks', 'w', 'hog', 6, 1, 'coord', 'j', [[P.std], [{ o: 150, s: 26, y: .6 }]],
    ['Pajacyki', 'Stań prosto, ręce w dole.|Podskocz: nogi szeroko, ręce nad głowę.|Podskocz z powrotem.', 'Ląduj miękko na palcach.', 'Rób krok w bok zamiast skoku.', 'Co piąty pajacyk skocz wysoko.'],
    ['Jumping jacks', 'Sta rechtop, armen omlaag.|Spring: benen wijd, armen boven je hoofd.|Spring terug.', 'Land zacht op je tenen.', 'Stap opzij in plaats van springen.', 'Spring elke vijfde keer extra hoog.'], { ms: 420 });
  add('knees', 'w', 'hog', 6, 1, 'feet coord speed', '', [[m('run1', { b: 0, r: side })], [m('run2', { b: 0, r: side })]],
    ['Wysokie kolana', 'Truchtaj w miejscu.|Podnoś kolana do wysokości bioder.|Pracuj rękami.', 'Plecy proste, patrz przed siebie.', 'Maszeruj zamiast biec.', 'Na sygnał przyspiesz na 5 sekund.'],
    ['Knieën hoog', 'Dribbel op de plaats.|Til je knieën op tot je heupen.|Gebruik je armen.', 'Rug recht, kijk vooruit.', 'Marcheer in plaats van rennen.', 'Versnel op een signaal 5 seconden.'], { ms: 320 });
  add('hips', 'w', 'hog', 6, 1, '', '2', [[{ o: 40 }], [{ t2: 85, k2: 90, o: 40 }], [{ t2: 70, s2: 62, k2: 90, o: 40 }]],
    ['Otwórz bramkę', 'Podnieś kolano do przodu.|Odprowadź je szeroko w bok.|Postaw stopę i zmień nogę.', 'Biodra zostają nieruchome.', 'Trzymaj się ściany.', 'Idź do przodu, krok za krokiem.'],
    ['Open het hek', 'Til je knie naar voren.|Draai hem wijd naar buiten.|Zet je voet neer en wissel van been.', 'Houd je heupen stil.', 'Houd je vast aan de muur.', 'Loop vooruit, stap voor stap.'], { ms: 700, key: 2 });
  add('round', 'w', 'hog', 6, 1, 'stance', 'b', [[{ a: 50, o: -28, e: 60, s: 12 }, 'h'], [{ a2: -20, o2: 45, e2: 20, a1: 50, o1: 10, s: 12 }, [1.7, 2.3, .3]], [{ a: -38, o: -10, s: 12 }, [0, 2, -1.1]], [{ a1: -20, o1: 45, e1: 20, a2: 50, o2: 10, s: 12 }, [-1.7, 2.3, .3]]],
    ['Piłka dookoła ciała', 'Trzymaj piłkę przed brzuchem.|Prowadź ją dookoła pasa.|W połowie czasu zmień kierunek.', 'Palce szeroko, patrz przed siebie.', 'Rób to powoli.', 'Kręć też wokół głowy i kolan.'],
    ['Bal rond je lichaam', 'Houd de bal voor je buik.|Draai hem rond je middel.|Wissel halverwege van richting.', 'Vingers wijd, kijk vooruit.', 'Doe het rustig.', 'Draai ook rond je hoofd en knieën.'], { ms: 380 });
  add('worm', 'w', 'hog', 7, 1, 'core', '', [[{ r: side }], [{ b: 100, t: 20, k: 15, a: 100, r: side }], [{ p: 70, a: 92, r: side, z: 0 }]],
    ['Gąsienica', 'Schyl się i oprzyj ręce o ziemię.|Idź rękami do przodu, aż do deski.|Wróć rękami do stóp i wstań.', 'Brzuch napięty.', 'Ugnij kolana.', 'Dodaj jedną pompkę w desce.'],
    ['Rups', 'Buig en zet je handen op de grond.|Loop met je handen naar de plank.|Loop terug naar je voeten en sta op.', 'Span je buik aan.', 'Buig je knieën.', 'Doe één push-up in de plank.'], { ms: 900, key: 1 });

  // Goalkeeping
  add('stance', 'k', 'hog', 6, 1, 'stance', '', [[m('rdy', { y: .12, b: 16 })], [P.rdy], [P.rdy]],
    ['Postawa: stop!', 'Podskakuj lekko na palcach.|Co kilka sekund krzyknij „stop”.|Zastygnij w pozycji bramkarza na 2 sekundy.', 'Ugięte kolana, ręce przed sobą, ciężar na palcach.', 'Zostań w postawie i tylko się kołysz.', 'Przed „stop” zrób szybki obrót.'],
    ['Basishouding: stop!', 'Veer licht op je tenen.|Roep om de paar seconden „stop”.|Bevries 2 seconden in de keepershouding.', 'Knieën gebogen, handen voor je, gewicht op je tenen.', 'Blijf in de houding en wieg alleen.', 'Maak voor „stop” een snelle draai.'], { ms: 520, key: 1 });
  add('toss', 'k', 'hog', 6, 1, 'stance high', 'b', [[P.cst, 'h'], [{ a: 120, o: -14, e: 20 }, [0, 5.6, .9]], [P.up, 'h'], [P.cst, 'h']],
    ['Podrzut i chwyt „W”', 'Podrzuć piłkę nad głowę.|Złap ją wysoko: kciuki i palce tworzą „W”.|Przytul piłkę do klatki.', 'Patrz na piłkę aż do rąk.', 'Podrzucaj nisko.', 'Klaśnij, zanim złapiesz.'],
    ['Opgooien en W-greep', 'Gooi de bal boven je hoofd.|Vang hem hoog: duimen en vingers maken een „W”.|Klem de bal tegen je borst.', 'Kijk naar de bal tot in je handen.', 'Gooi laag op.', 'Klap voordat je vangt.'], { ms: 620, key: 2 });
  add('wall', 'k', 'og', 7, 1, 'stance react', 'bw', [[m('cst', { r: 90 }), 'h'], [m('rdy', { r: 90, a: 80 }), [3.4, 2.6, 0]], [m('cst', { r: 90 }), 'h']],
    ['Ściana: rzut i chwyt', 'Stań 2–3 metry od ściany.|Rzuć piłkę oburącz w ścianę.|Złap ją chwytem „W”.', 'Po rzucie od razu wróć do postawy.', 'Pozwól piłce raz się odbić.', 'Podejdź bliżej albo rzucaj w różne miejsca.'],
    ['Muur: gooien en vangen', 'Ga 2–3 meter van de muur staan.|Gooi de bal met twee handen tegen de muur.|Vang hem met de W-greep.', 'Ga na elke worp meteen terug naar de basishouding.', 'Laat de bal één keer stuiteren.', 'Ga dichterbij of gooi op andere plekken.'], { ms: 480, prop: 'wall' });
  add('chest', 'k', 'hog', 6, 1, 'stance', 'bp', [[P.rdy, [-.6, 2.2, 5]], [P.cst, 'h'], [P.cst, 'h']],
    ['Chwyt na klatkę', 'Partner rzuca piłkę na wysokość brzucha.|Zrób mały krok do piłki.|Złap i przytul ją do klatki.', 'Łokcie blisko siebie.', 'Partner stoi bliżej i rzuca lekko.', 'Partner rzuca raz w lewo, raz w prawo.'],
    ['Vangen op de borst', 'Je partner gooit de bal op buikhoogte.|Doe een kleine stap naar de bal.|Vang en klem hem tegen je borst.', 'Ellebogen dicht bij elkaar.', 'Je partner staat dichtbij en gooit zacht.', 'Je partner gooit om en om links en rechts.'], { ms: 560 });
  add('shuffle', 'k', 'hog', 6, 2, 'feet angle', 's', [[m('rdy', { x: -1.8, s: 8 })], [m('rdy', { x: 0, s: 28 })], [m('rdy', { x: 1.8, s: 8 })], [m('rdy', { x: 0, s: 28 })]],
    ['Krok dostawny', 'Ustaw dwa znaczniki 3 metry od siebie.|Przesuwaj się bokiem w postawie bramkarza.|Dotknij znacznika i wracaj.', 'Stopy się nie krzyżują i nie stykają.', 'Zmniejsz odległość do 2 metrów.', 'Na końcu złap piłkę lub klaśnij.'],
    ['Zijwaartse aansluitpas', 'Zet twee markeringen 3 meter uit elkaar.|Beweeg zijwaarts in de keepershouding.|Tik de markering aan en ga terug.', 'Je voeten kruisen niet en raken elkaar niet.', 'Maak de afstand 2 meter.', 'Vang aan het eind een bal of klap.'], { ms: 380, prop: 'cones' });
  add('star', 'k', 'hog', 7, 2, 'feet', 's', [[P.rdy], [m('rdy', { x: 1.8, s2: 38, b: 52, w: 16, a: 62 })], [P.rdy], [m('rdy', { x: -1.8, s1: 38, b: 52, w: -16, a: 62 })]],
    ['Gwiazda bramkarza', 'Ustaw 5 znaczników w gwiazdę, ty w środku.|Doskocz do znacznika i dotknij go ręką.|Wróć do środka, do postawy.', 'Małe, szybkie kroki.', 'Użyj 3 znaczników.', 'Partner woła numer znacznika.'],
    ['Keepersster', 'Leg 5 markeringen in een ster, jij in het midden.|Ga snel naar een markering en tik hem aan.|Ga terug naar het midden, in de houding.', 'Kleine, snelle passen.', 'Gebruik 3 markeringen.', 'Je partner roept het nummer.'], { ms: 460, prop: 'cones', key: 1 });
  add('drop', 'k', 'og', 9, 2, 'feet high', 'bhs', [[P.rdy, [0, 3, 5]], [m('run1', { r: 130, z: -.6, n: 0 }), [0, 5.4, 2.4]], [m('upj', { r: 40, z: -1.4 }), 'h']],
    ['Piłka za plecy', 'Podrzuć piłkę wysoko za siebie.|Obróć biodra i biegnij krokiem skrzyżnym.|Złap piłkę nad głową.', 'Nie biegnij tyłem: obróć się bokiem.', 'Podrzucaj niżej i bliżej.', 'Złap w wyskoku.'],
    ['Bal achter je', 'Gooi de bal hoog achter je.|Draai je heupen en loop met kruispassen.|Vang de bal boven je hoofd.', 'Loop niet achteruit: draai zijwaarts.', 'Gooi lager en dichterbij.', 'Vang hem in een sprong.'], { ms: 640, key: 2 });
  add('scoop', 'k', 'hog', 6, 1, 'low', 'b', [[m('rdy', { r: 28 }), [1.4, .42, 4.4]], [m('scp', { r: 28 }), 'h'], [m('cst', { r: 28 }), 'h']],
    ['Zgarnij piłkę', 'Potocz piłkę o ścianę lub do partnera.|Schyl się, dłonie jak koszyczek przy ziemi.|Wtocz piłkę na klatkę.', 'Nogi blisko siebie, za piłką.', 'Zacznij od piłki, która leży.', 'Zrób przed chwytem dwa kroki w bok.'],
    ['Schep de bal op', 'Rol de bal tegen een muur of naar je partner.|Buk, handen als een kommetje bij de grond.|Rol de bal op je borst.', 'Benen dicht bij elkaar, achter de bal.', 'Begin met een stilliggende bal.', 'Doe eerst twee passen opzij.'], { ms: 620, key: 1 });
  add('barrier', 'k', 'hog', 7, 1, 'low one', '2b', [[P.rdy, [-.2, .42, 5]], [P.bar, 'h'], [P.cst, 'h']],
    ['Bariera z kolana', 'Piłka toczy się w twoją stronę.|Opuść jedno kolano tuż przy drugiej stopie.|Zgarnij piłkę i wstań.', 'Między kolanem a stopą nie ma dziury.', 'Ćwicz bez piłki.', 'Piłka toczy się raz z lewej, raz z prawej.'],
    ['Kniebarrière', 'De bal rolt naar je toe.|Zak met één knie vlak naast je andere voet.|Schep de bal op en sta op.', 'Geen gat tussen je knie en je voet.', 'Oefen zonder bal.', 'De bal rolt om en om van links en rechts.'], { ms: 640, key: 1 });
  add('sitfall', 'k', 'hog', 7, 1, 'dive', 'db', [[P.sit, 'h'], [P.sfR, 'h'], [P.sit, 'h'], [P.sfL, 'h']],
    ['Padanie z siadu', 'Usiądź na macie lub trawie z piłką w rękach.|Przewróć się na bok.|Wróć do siadu i zmień stronę.', 'Padaj na bok, nie na brzuch ani łokieć.', 'Rób to powoli, bez piłki.', 'Partner rzuca piłkę obok ciebie.'],
    ['Vallen vanuit zit', 'Ga op een mat of gras zitten met de bal in je handen.|Rol op je zij.|Kom terug en wissel van kant.', 'Val op je zij, niet op je buik of elleboog.', 'Doe het rustig, zonder bal.', 'Je partner gooit de bal naast je.'], { ms: 720, key: 1, prop: 'mat' });
  add('kneefall', 'k', 'hog', 8, 2, 'dive low', 'db', [[P.knl, [1.6, .5, 3.4]], [P.kfR, 'h'], [P.knl, 'h'], [P.kfL, 'h']],
    ['Padanie z klęku', 'Uklęknij, ręce przed sobą.|Sięgnij do piłki z boku i padnij na bok.|Przyciągnij piłkę i wróć.', 'Najpierw ręce do piłki, potem ciało.', 'Połóż piłkę nieruchomo obok.', 'Piłka toczy się trochę dalej.'],
    ['Vallen vanaf je knieën', 'Ga op je knieën, handen voor je.|Reik naar de bal en val op je zij.|Trek de bal naar je toe en kom terug.', 'Eerst handen naar de bal, dan je lichaam.', 'Leg de bal stil naast je.', 'De bal rolt iets verder weg.'], { ms: 720, key: 1, prop: 'mat' });
  add('squatfall', 'k', 'og', 9, 2, 'dive low', 'db', [[P.sq, [2, .42, 3.2]], [P.ldR, 'h'], [P.sq, 'h'], [P.ldL, 'h']],
    ['Padanie z przysiadu', 'Zejdź nisko do przysiadu.|Odepchnij się nogą bliżej piłki.|Padnij na bok i zakryj piłkę.', 'Ląduj: łydka, biodro, bok, ramię.', 'Wróć do padania z klęku.', 'Po chwycie szybko wstań.'],
    ['Vallen vanuit hurkzit', 'Ga diep in de hurkzit.|Duw je af met het been dicht bij de bal.|Val op je zij en dek de bal af.', 'Land: kuit, heup, zij, schouder.', 'Ga terug naar vallen vanaf je knieën.', 'Sta na het vangen snel op.'], { ms: 720, key: 1 });
  add('dive', 'k', 'g', 10, 3, 'dive react', 'dbp', [[P.rdy, [1.2, 1, 5]], [P.dvR, 'h'], [P.ldR, 'h'], [P.rdy, [-1.2, 1, 5]], [P.dvL, 'h'], [P.ldL, 'h']],
    ['Parada z krokiem', 'Zacznij w postawie na środku bramki.|Zrób krok do piłki i wybij się w bok.|Złap lub odbij piłkę w bok.', 'Skacz lekko do przodu, nie do tyłu.', 'Piłka leci nisko i blisko.', 'Piłka leci pół metra od słupka.'],
    ['Duik met stap', 'Begin in de basishouding midden in het doel.|Stap naar de bal en zet zijwaarts af.|Vang of tik de bal opzij.', 'Spring iets naar voren, niet naar achteren.', 'De bal komt laag en dichtbij.', 'De bal komt een halve meter naast de paal.'], { ms: 560, key: 1, prop: 'goal' });
  add('high', 'k', 'og', 8, 2, 'high talk', 'bhj', [[P.rdy, [0, 3, 4]], [P.upj, 'h'], [P.cst, 'h']],
    ['Wyskok z kolanem', 'Podrzuć piłkę wysoko przed siebie.|Wybij się z jednej nogi, drugie kolano w górę.|Złap w najwyższym punkcie.', 'Wołaj głośno „Moja!”.', 'Łap bez wyskoku.', 'Partner rzuca, a ty dobiegasz 3 kroki.'],
    ['Springen met knie', 'Gooi de bal hoog voor je op.|Zet af met één been, andere knie omhoog.|Vang op het hoogste punt.', 'Roep hard „Los!”.', 'Vang zonder te springen.', 'Je partner gooit en jij neemt 3 passen aanloop.'], { ms: 640, key: 1 });
  add('punch', 'k', 'og', 10, 2, 'high', 'bhpj', [[P.rdy, [0, 3.6, 5]], [{ a: 150, o: -22, e: 50, y: .7, t2: 70, k2: 80 }, [0, 5, 1.4]], [m('rdy', { a: 110, o: -20 }), [-2, 5.4, 5]]],
    ['Piąstkowanie', 'Partner rzuca wysoką piłkę.|Złącz obie pięści, kciuki na zewnątrz.|Wybij piłkę wysoko i na bok.', 'Uderzaj w środek piłki.', 'Używaj lekkiej lub piankowej piłki.', 'Uderz po dwóch krokach rozbiegu.'],
    ['Stompen', 'Je partner gooit een hoge bal.|Houd je vuisten tegen elkaar, duimen buiten.|Stomp de bal hoog en opzij.', 'Raak het midden van de bal.', 'Gebruik een zachte bal.', 'Stomp na twee passen aanloop.'], { ms: 560, key: 1 });
  add('arc', 'k', 'hog', 7, 1, 'angle feet', '', [[m('rdy', { x: -1.7, r: -34, z: -.4 })], [m('rdy', { x: 0, z: .5 })], [m('rdy', { x: 1.7, r: 34, z: -.4 })], [m('rdy', { x: 0, z: .5 })]],
    ['Łuk przed bramką', 'Zrób bramkę z dwóch butów i zaznacz łuk przed nią.|Poruszaj się po łuku: lewo, środek, prawo.|W każdym miejscu zatrzymaj się w postawie.', 'Stój zawsze między piłką a środkiem bramki.', 'Chodź powoli.', 'Partner prowadzi piłkę, ty za nią podążasz.'],
    ['Boog voor het doel', 'Maak een doel van twee schoenen en teken er een boog voor.|Beweeg over de boog: links, midden, rechts.|Stop op elke plek in de basishouding.', 'Sta altijd tussen de bal en het midden van het doel.', 'Loop rustig.', 'Je partner dribbelt, jij volgt de bal.'], { ms: 620, prop: 'cones' });
  add('posts', 'k', 'g', 8, 2, 'angle', 'bp', [[m('rdy', { x: -1.8, r: -30 }), [-3, .42, 5]], [P.rdy, [0, .42, 5]], [m('cst', { x: 1.6, r: 30 }), 'h']],
    ['Zmiana kąta', 'Partner stoi z piłką i zmienia miejsce.|Przesuwaj się od słupka do słupka.|Partner strzela, gdy stoisz spokojnie.', 'Zrób krok do przodu, a bramka zrobi się mniejsza.', 'Tylko dwa miejsca strzału.', 'Partner strzela bez ostrzeżenia.'],
    ['Hoek verkleinen', 'Je partner staat met de bal en wisselt van plek.|Beweeg van paal naar paal.|Je partner schiet als jij stilstaat.', 'Stap naar voren, dan wordt het doel kleiner.', 'Maar twee plekken om te schieten.', 'Je partner schiet zonder waarschuwing.'], { ms: 700, prop: 'goal', key: 1 });
  add('rush', 'k', 'hog', 8, 2, 'one feet', 's', [[m('run1', { z: -1.6, r: 20 })], [m('run2', { z: -.2, r: 20 })], [m('rdy', { z: 1, r: 20, o: 46, s: 26 })], [m('rdy', { z: 1, r: 20, o: 46, s: 26 })]],
    ['Wyjdź i zatrzymaj się', 'Zaznacz piłkę lub znacznik 4 metry przed sobą.|Wybiegnij szybko.|Metr przed nim zatrzymaj się szeroko i nisko.', 'Ostatnie kroki są małe.', 'Wyjdź marszem.', 'Po zatrzymaniu zrób krok w lewo lub prawo.'],
    ['Uitkomen en stoppen', 'Leg een bal of markering 4 meter voor je.|Kom snel uit.|Stop een meter ervoor, breed en laag.', 'De laatste passen zijn klein.', 'Kom wandelend uit.', 'Stap na het stoppen naar links of rechts.'], { ms: 420, key: 2 });
  add('block', 'k', 'hog', 8, 2, 'one', '2', [[P.rdy], [P.blk], [P.blk]],
    ['Blok na kolanie', 'Zacznij w postawie.|Opuść jedno kolano, ręce szeroko i nisko.|Wstań i zmień stronę.', 'Klatka do przodu, twarz do piłki.', 'Trzymaj blok 3 sekundy bez pośpiechu.', 'Partner próbuje lekko kopnąć obok ciebie.'],
    ['Knieblok', 'Begin in de basishouding.|Zak op één knie, armen breed en laag.|Sta op en wissel van kant.', 'Borst naar voren, gezicht naar de bal.', 'Houd het blok rustig 3 seconden vast.', 'Je partner probeert zacht langs je te schieten.'], { ms: 640, key: 1 });
  add('feet', 'k', 'og', 10, 3, 'one dive', 'dbps', [[m('rdy', { z: -.8 }), [0, .42, 5]], [m('rdy', { z: .3, b: 50 }), [.8, .42, 3]], [m('ldR', { z: .8 }), 'h']],
    ['Piłka spod nóg', 'Partner prowadzi piłkę powoli do ciebie.|Wyjdź, zejdź nisko, ręce do piłki.|Połóż się bokiem i zakryj piłkę.', 'Ręce pierwsze, głowa schowana za rękami.', 'Partner zatrzymuje piłkę.', 'Partner próbuje cię minąć w wolnym tempie.'],
    ['Bal van de voeten', 'Je partner dribbelt rustig naar je toe.|Kom uit, ga laag, handen naar de bal.|Ga op je zij liggen en dek de bal af.', 'Handen eerst, hoofd achter je handen.', 'Je partner stopt de bal.', 'Je partner probeert je rustig te passeren.'], { ms: 640, key: 2 });
  add('rollout', 'k', 'hog', 6, 1, 'kick', 'b2', [[{ a2: -48, b: 42, t1: 46, k1: 52, t2: -8, k2: 36, r: 30 }, [1.1, 1.3, -1.3]], [{ a2: 62, b: 48, t1: 56, k1: 66, t2: -14, k2: 46, r: 30 }, [1.4, .42, 1.8]], [{ a2: 82, b: 40, t1: 56, k1: 62, t2: -14, k2: 40, r: 30 }, [2.6, .42, 5]]],
    ['Wyrzut po ziemi', 'Zrób bramkę z dwóch butów 5 metrów dalej.|Wykrok, ręka z piłką do tyłu.|Potocz piłkę przez bramkę.', 'Puść piłkę tuż przy ziemi, żeby nie skakała.', 'Podejdź bliżej.', 'Zwęź bramkę do 50 cm.'],
    ['Uitrollen', 'Maak 5 meter verder een doeltje van twee schoenen.|Stap uit, arm met de bal naar achteren.|Rol de bal door het doeltje.', 'Laat de bal vlak bij de grond los, dan stuitert hij niet.', 'Ga dichterbij staan.', 'Maak het doeltje 50 cm breed.'], { ms: 560, key: 1, prop: 'gate' });
  add('throw', 'k', 'og', 8, 2, 'kick', 'b2h', [[{ a2: -110, o2: 30, a1: 80, b: -10, t1: 34, k1: 24, r: 40 }, 'g2'], [{ a2: 150, a1: 0, b: 12, t1: 40, k1: 40, t2: -20, k2: 20, r: 40 }, 'g2'], [{ a2: 60, a1: -30, b: 30, t1: 40, k1: 44, t2: -30, k2: 30, r: 40 }, [3.4, 4, 4]]],
    ['Wyrzut górą', 'Stań bokiem do celu.|Zamachnij się prostą ręką znad głowy.|Rzuć piłkę do celu 8–10 metrów dalej.', 'Wolna ręka pokazuje cel.', 'Cel 5 metrów dalej.', 'Rzuć od razu po chwycie.'],
    ['Slingerworp', 'Sta zijwaarts naar je doel.|Zwaai met een gestrekte arm over je hoofd.|Gooi de bal naar een doel op 8–10 meter.', 'Je vrije arm wijst naar het doel.', 'Doel op 5 meter.', 'Gooi meteen nadat je de bal vangt.'], { ms: 520, key: 1 });
  add('pass', 'k', 'og', 7, 1, 'kick', 'b2', [[{ t2: -34, k2: 46, a1: 40, o: 24, r: 30 }, [.5, .42, 1.2]], [{ t2: 44, k2: 10, s2: 8, a2: 30, o: 24, r: 30 }, [1.4, .42, 2.6]], [{ t2: 30, k2: 14, a2: 20, o: 24, r: 30 }, [2.6, .42, 5]]],
    ['Podania obiema nogami', 'Podawaj do ściany lub partnera wewnętrzną stroną stopy.|Przyjmij piłkę jednym dotknięciem.|Zmieniaj nogę co 5 podań.', 'Druga stopa stoi obok piłki.', 'Zatrzymuj piłkę podeszwą.', 'Podawaj bez przyjęcia.'],
    ['Passen met twee benen', 'Pass met de binnenkant van je voet naar een muur of partner.|Neem de bal met één keer raken aan.|Wissel elke 5 passes van been.', 'Je andere voet staat naast de bal.', 'Stop de bal met je zool.', 'Pass direct, zonder aannemen.'], { ms: 480, key: 1 });
  add('dropkick', 'k', 'og', 9, 2, 'kick', 'bhs', [[{ a: 60, o: -20, e: 20, r: 30 }, 'h'], [{ t2: -46, k2: 70, a1: 60, o: 30, r: 30 }, [.7, 1, 1.5]], [{ t2: 78, k2: 6, a2: 20, a1: 40, b: -10, o: 40, r: 30 }, [2.4, 4.4, 5]]],
    ['Wykop z ręki', 'Trzymaj piłkę przed nogą, którą kopiesz.|Upuść ją, nie podrzucaj.|Kopnij prostym podbiciem.', 'Celność jest ważniejsza niż siła.', 'Pozwól piłce się odbić.', 'Traf w pole 3 na 3 metry.'],
    ['Uittrap uit de hand', 'Houd de bal voor je trapbeen.|Laat hem vallen, gooi hem niet op.|Trap met je wreef.', 'Precisie is belangrijker dan kracht.', 'Laat de bal eerst stuiteren.', 'Mik op een vak van 3 bij 3 meter.'], { ms: 520, key: 2 });
  add('dropcatch', 'k', 'hog', 7, 2, 'react', 'bp', [[P.rdy, [.7, 4.2, 2.4]], [m('rdy', { b: 40, a: 70 }), [.7, .42, 2.4]], [m('scp', { x: .6, z: .8, b: 55 }), 'h']],
    ['Łap spadającą piłkę', 'Partner trzyma piłkę na wyciągniętej ręce.|Stoisz 2 metry dalej w postawie.|Partner puszcza, ty łapiesz przed drugim odbiciem.', 'Patrz na piłkę, nie na partnera.', 'Stań bliżej.', 'Partner trzyma dwie piłki i puszcza jedną.'],
    ['Vang de vallende bal', 'Je partner houdt de bal met gestrekte arm vast.|Jij staat 2 meter verder in de houding.|Je partner laat los, jij vangt voor de tweede stuit.', 'Kijk naar de bal, niet naar je partner.', 'Ga dichterbij staan.', 'Je partner heeft twee ballen en laat er één los.'], { ms: 480, key: 2 });
  add('tennis', 'k', 'ho', 7, 1, 'react', '2b', [[m('rdy', { r: 24 }), [2, .3, 2.6]], [m('rdy', { r: 24, a2: 70, o2: 4, e2: 20 }), [1.4, 2.4, 1.9]], [m('rdy', { r: 24, a2: 62, o2: 6, e2: 60 }), 'g2']],
    ['Mała piłka, jedna ręka', 'Weź piłkę tenisową lub zwinięte skarpetki.|Odbij o ziemię albo podrzuć.|Łap raz prawą, raz lewą ręką.', 'Druga ręka zostaje w gotowości.', 'Łap oburącz.', 'Stań na jednej nodze.'],
    ['Kleine bal, één hand', 'Pak een tennisbal of opgerolde sokken.|Laat stuiteren of gooi op.|Vang om en om met rechts en links.', 'Je andere hand blijft klaar.', 'Vang met twee handen.', 'Sta op één been.'], { ms: 460, key: 2, small: 1 });
  add('turn', 'k', 'og', 9, 2, 'react stance', 'bp', [[m('rdy', { r: 180 }), [0, 2.4, 5]], [m('rdy', { r: 60, y: .2 }), [0, 2.4, 3.6]], [P.cst, 'h']],
    ['Obrót i chwyt', 'Stań tyłem do partnera w postawie.|Na „hop!” obróć się skokiem.|Złap piłkę, która już leci.', 'Najpierw głowa, potem ciało.', 'Partner rzuca dopiero po obrocie.', 'Partner woła „hop!” w chwili rzutu.'],
    ['Draaien en vangen', 'Sta met je rug naar je partner in de houding.|Draai met een sprong op „hop!”.|Vang de bal die al onderweg is.', 'Eerst je hoofd, dan je lichaam.', 'Je partner gooit pas na de draai.', 'Je partner roept „hop!” tijdens het gooien.'], { ms: 460, key: 2 });
  add('double', 'k', 'g', 10, 3, 'react dive', 'dbp', [[P.rdy, [1, .42, 5]], [P.ldR, 'h'], [P.rdy, [-1.4, 2.4, 4]], [P.dvL, 'h'], [P.ldL, 'h']],
    ['Dwie interwencje', 'Partner strzela pierwszą piłkę nisko.|Obroń i szybko wstań.|Partner od razu rzuca drugą piłkę w inną stronę.', 'Wstawaj bez podpierania się rękami.', 'Zrób 3 sekundy przerwy między piłkami.', 'Dodaj trzecią piłkę.'],
    ['Dubbele redding', 'Je partner schiet de eerste bal laag.|Red hem en sta snel op.|Je partner gooit meteen een tweede bal naar de andere kant.', 'Sta op zonder je handen te gebruiken.', 'Neem 3 seconden pauze tussen de ballen.', 'Voeg een derde bal toe.'], { ms: 540, key: 1, prop: 'goal' });

  // General fitness
  add('squat', 'f', 'hog', 6, 1, 'legs', '', [[{ a: 20, r: side + 20 }], [m('sq', { r: side + 20 })]],
    ['Przysiad', 'Stopy na szerokość barków.|Usiądź jak na niskim krześle.|Wstań, pchając całą stopą.', 'Kolana w tę samą stronę co palce stóp.', 'Usiądź na krześle i wstań.', 'Zatrzymaj się na dole na 2 sekundy.'],
    ['Squat', 'Voeten op schouderbreedte.|Zak alsof je op een lage stoel gaat zitten.|Duw jezelf omhoog met je hele voet.', 'Knieën in dezelfde richting als je tenen.', 'Ga op een stoel zitten en sta op.', 'Blijf onderin 2 seconden stil.'], { ms: 760, key: 1 });
  add('plank', 'f', 'hog', 7, 1, 'core', '', [[{ p: 80, a: 90, e: 90, r: -90 }], [{ p: 80, a: 90, e: 90, r: -90, b: 5 }]],
    ['Deska', 'Oprzyj się na przedramionach i palcach stóp.|Ciało proste jak deska.|Oddychaj spokojnie.', 'Biodra nie opadają.', 'Oprzyj kolana o ziemię.', 'Podnoś na zmianę jedną stopę.'],
    ['Plank', 'Steun op je onderarmen en tenen.|Je lichaam is recht als een plank.|Adem rustig door.', 'Je heupen zakken niet door.', 'Zet je knieën op de grond.', 'Til om en om een voet op.'], { ms: 900 });
  add('bear', 'f', 'hog', 6, 2, 'core coord', '', [[{ b: 78, a1: 116, a2: 70, t1: 44, k1: 48, t2: 74, k2: 72, r: side }], [{ b: 78, a2: 116, a1: 70, t2: 44, k2: 48, t1: 74, k1: 72, r: side }]],
    ['Chód niedźwiedzia', 'Oprzyj ręce i stopy o ziemię.|Kolana w powietrzu.|Idź: prawa ręka z lewą nogą i na zmianę.', 'Małe, ciche kroki.', 'Idź tylko do przodu, z przerwami.', 'Idź też tyłem i bokiem.'],
    ['Berenloop', 'Handen en voeten op de grond.|Je knieën zijn los van de grond.|Loop: rechterhand met linkervoet, en wissel.', 'Kleine, stille passen.', 'Loop alleen vooruit, met pauzes.', 'Loop ook achteruit en zijwaarts.'], { ms: 480 });
  add('bridge', 'f', 'hog', 6, 1, 'legs core', '', [[{ p: -90, t: 66, k: 154, o: 12, r: -90 }], [{ p: -113, t: 0, k: 112, a: -20, o: 12, r: -90 }]],
    ['Mostek biodrowy', 'Połóż się na plecach, ugnij kolana.|Unieś biodra do prostej linii.|Opuść powoli.', 'Pchaj piętami.', 'Rób mniejszy ruch.', 'Unoś się na jednej nodze.'],
    ['Heupbrug', 'Ga op je rug liggen, knieën gebogen.|Til je heupen op tot een rechte lijn.|Laat rustig zakken.', 'Duw met je hielen.', 'Maak de beweging kleiner.', 'Doe het op één been.'], { ms: 820, key: 1 });
  add('stick', 'f', 'hog', 8, 2, 'legs balance', 'j2', [[{ t1: 40, k1: 70, t2: 40, k2: 60, b: 28, o: 30, x: -.9 }], [{ t1: 50, k1: 80, y: 1, o: 60 }], [{ t1: 40, k1: 70, t2: 40, k2: 60, b: 28, o: 30, x: .9 }], [{ t1: 40, k1: 70, t2: 40, k2: 60, b: 28, o: 30, x: .9 }]],
    ['Skok i cisza', 'Stań na jednej nodze.|Skocz w bok i wyląduj na tej samej nodze.|Stój nieruchomo 2 sekundy.', 'Ląduj cicho. Kolano nad stopą, nie ucieka do środka.', 'Ląduj na obu nogach.', 'Skacz dalej lub nad piłką.'],
    ['Spring en sta stil', 'Sta op één been.|Spring opzij en land op hetzelfde been.|Sta 2 seconden stil.', 'Land stil. Knie boven je voet, niet naar binnen.', 'Land op twee benen.', 'Spring verder of over een bal.'], { ms: 520 });
  add('lateral', 'f', 'hog', 8, 2, 'legs speed', 'js', [[m('ld', { x: -1, a: 20, e: 60 })], [{ t: 50, k: 80, y: .8, e: 70, a: 40 }], [m('ld', { x: 1, a: 20, e: 60 })], [{ t: 50, k: 80, y: .8, e: 70, a: 40 }]],
    ['Skoki przez linię', 'Stań bokiem do linii lub sznurka.|Skacz obunóż z jednej strony na drugą.|Odbijaj się od razu.', 'Stopy razem, lekko.', 'Przechodź nad linią krokiem.', 'Policz skoki i pobij wynik.'],
    ['Over de lijn springen', 'Sta zijwaarts naast een lijn of touw.|Spring met twee voeten heen en weer.|Zet meteen weer af.', 'Voeten bij elkaar, licht.', 'Stap over de lijn.', 'Tel je sprongen en verbeter je score.'], { ms: 300, prop: 'line' });
  add('longjump', 'f', 'og', 7, 2, 'legs speed', 'js', [[m('cr', { x: 1.6, r: side })], [{ a: 150, y: 1.3, t: 50, k: 60, r: side }], [m('ld', { x: -1.6, r: side })], [m('ld', { x: -1.6, r: side })]],
    ['Skok w dal z miejsca', 'Ugnij kolana, ręce do tyłu.|Skocz jak najdalej do przodu.|Wyląduj na obu nogach i stój.', 'Zamach rąk daje ci siłę.', 'Skacz bliżej, ale równo.', 'Zrób dwa skoki po kolei.'],
    ['Verspringen uit stand', 'Buig je knieën, armen naar achteren.|Spring zo ver mogelijk naar voren.|Land op twee voeten en sta stil.', 'De armzwaai geeft je kracht.', 'Spring minder ver, maar netjes.', 'Doe twee sprongen achter elkaar.'], { ms: 520, key: 1 });
  add('stork', 'f', 'hog', 6, 1, 'balance coord', '2b', [[{ t1: 72, k1: 84, a: 50, o: -24, e: 40 }, 'h'], [{ t1: 72, k1: 84, a: 164, o: -14, e: 10 }, 'h']],
    ['Bocian z piłką', 'Stań na jednej nodze z piłką w rękach.|Podnieś piłkę nad głowę i opuść.|W połowie czasu zmień nogę.', 'Patrz w jeden punkt.', 'Czubkiem palców dotykaj ziemi.', 'Zamknij oczy na 5 sekund.'],
    ['Ooievaar met bal', 'Sta op één been met de bal in je handen.|Breng de bal boven je hoofd en terug.|Wissel halverwege van been.', 'Kijk naar één punt.', 'Raak de grond licht aan met je teen.', 'Doe 5 seconden je ogen dicht.'], { ms: 900, key: 1 });
  add('lunge', 'f', 'hog', 7, 2, 'legs', '', [[{ r: side + 10 }], [{ t1: 84, k1: 84, t2: -14, k2: 74, r: side + 10 }], [{ r: side + 10 }], [{ t2: 84, k2: 84, t1: -14, k1: 74, r: side + 10 }]],
    ['Wykroki', 'Zrób duży krok do przodu.|Opuść tylne kolano blisko ziemi.|Odepchnij się i zmień nogę.', 'Tułów prosto.', 'Zrób krótszy krok.', 'Trzymaj piłkę i skręcaj się do przedniej nogi.'],
    ['Uitvalspassen', 'Zet een grote stap naar voren.|Laat je achterste knie tot vlak boven de grond zakken.|Duw terug en wissel van been.', 'Houd je bovenlichaam recht.', 'Maak een kleinere stap.', 'Houd een bal vast en draai naar je voorste been.'], { ms: 640, key: 1 });
  add('pushup', 'f', 'hog', 8, 2, 'arms core', '', [[{ p: 60, a: 88, k: 66, r: -90 }], [{ p: 78, a: 62, o: 34, e: 100, k: 72, r: -90 }]],
    ['Pompki na kolanach', 'Oprzyj ręce i kolana o ziemię.|Opuść klatkę, plecy proste.|Wypchnij się w górę.', 'Lepiej mniej, a dokładnie.', 'Rób pompki o ścianę.', 'Rób pompki na palcach stóp.'],
    ['Push-ups op je knieën', 'Handen en knieën op de grond.|Laat je borst zakken, rug recht.|Duw jezelf omhoog.', 'Liever minder en netjes.', 'Doe push-ups tegen de muur.', 'Doe push-ups op je tenen.'], { ms: 760, key: 1 });
  add('bug', 'f', 'hog', 7, 1, 'core', '', [[{ p: -90, t: 90, k: 90, a: 90, r: -90 }], [{ p: -90, t1: 90, k1: 90, t2: 14, k2: 8, a1: 168, a2: 90, r: -90 }], [{ p: -90, t: 90, k: 90, a: 90, r: -90 }], [{ p: -90, t2: 90, k2: 90, t1: 14, k1: 8, a2: 168, a1: 90, r: -90 }]],
    ['Żuczek', 'Połóż się na plecach, ręce i kolana w górze.|Wyprostuj jedną rękę i przeciwną nogę.|Wróć i zmień stronę.', 'Plecy dociśnięte do ziemi.', 'Ruszaj tylko nogami.', 'Trzymaj piłkę między ręką a kolanem.'],
    ['Kevertje', 'Ga op je rug liggen, armen en knieën omhoog.|Strek één arm en het andere been.|Kom terug en wissel.', 'Druk je rug tegen de grond.', 'Beweeg alleen je benen.', 'Klem een bal tussen je hand en knie.'], { ms: 720, key: 1 });
  add('sprint', 'f', 'og', 7, 3, 'speed feet', 's', [[m('run1', { b: 26, r: side })], [m('run2', { b: 26, r: side })]],
    ['Start bramkarza', 'Zaznacz 5 metrów.|Startuj z siadu, leżenia lub tyłem.|Przebiegnij linię i wróć marszem.', 'Pierwsze kroki krótkie i mocne.', 'Startuj ze stania.', 'Startuj na klaśnięcie partnera.'],
    ['Keepersstart', 'Zet 5 meter uit.|Start vanuit zit, lig of met je rug ernaartoe.|Sprint over de lijn en wandel terug.', 'Eerste passen kort en krachtig.', 'Start vanuit stand.', 'Start op een klap van je partner.'], { ms: 220, dose: [4, 15, 40] });
  add('sideplank', 'f', 'hog', 9, 1, 'core', '2', [[{ q: 73, o2: 88, o1: 20, k: 0 }], [{ q: 73, o2: 88, o1: 98, k: 0 }]],
    ['Deska bokiem', 'Połóż się na boku i podeprzyj na ręce.|Unieś biodra do prostej linii.|W połowie czasu zmień stronę.', 'Nie opadaj na bark.', 'Ugnij kolana i oprzyj je o ziemię.', 'Unieś górną nogę.'],
    ['Zijplank', 'Ga op je zij liggen en steun op je arm.|Til je heupen op tot een rechte lijn.|Wissel halverwege van kant.', 'Zak niet in je schouder.', 'Buig je knieën en zet ze op de grond.', 'Til je bovenste been op.'], { ms: 900, key: 1 });

  // Games
  add('record', 'g', 'hog', 6, 1, 'stance react games', 'b', [[P.cst, 'h'], [{ a: 60, o: 10, e: 60 }, [0, 4.8, 1]], [{ a: 80, o: -50, e: 70 }, [0, 4.6, 1]], [P.cst, 'h']],
    ['Rekord chwytów', 'Podrzuć piłkę, klaśnij i złap.|Licz chwyty bez upuszczenia.|Gdy spadnie, licz od nowa.', 'Zapamiętaj swój rekord.', 'Łap bez klaskania.', 'Klaśnij 2 albo 3 razy.'],
    ['Vangrecord', 'Gooi op, klap en vang.|Tel hoeveel je er vangt zonder te laten vallen.|Valt de bal? Begin opnieuw.', 'Onthoud je record.', 'Vang zonder klappen.', 'Klap 2 of 3 keer.'], { ms: 480, key: 2 });
  add('penalty', 'g', 'g', 7, 2, 'react dive games', 'bp', [[P.rdy, [.4, .42, 5.4]], [m('rdy', { x: .8, s2: 34, a2: 80, o2: 40 }), [1.6, 1.6, 2.4]], [m('cst', { x: 1.2 }), 'h']],
    ['Rzuty karne', 'Partner strzela 5 karnych.|Zostań na linii do strzału.|Potem zamieńcie się rolami.', 'Patrz na piłkę i stopę strzelca.', 'Partner strzela lekko.', 'Każda obrona to punkt: kto pierwszy ma 5?'],
    ['Strafschoppen', 'Je partner neemt 5 strafschoppen.|Blijf op de lijn tot het schot.|Wissel daarna van rol.', 'Kijk naar de bal en de voet van de schutter.', 'Je partner schiet zacht.', 'Elke redding is een punt: wie heeft er het eerst 5?'], { ms: 560, prop: 'goal', key: 1 });
  add('duel', 'g', 'hog', 6, 2, 'low react angle games', 'bp', [[P.rdy, [-1.6, .42, 5]], [m('rdy', { x: -1.2, s1: 32, b: 46, a: 72 }), [-1.4, .42, 1.6]], [m('bar', { x: -1 }), 'h']],
    ['Pojedynek bramek', 'Każdy ma bramkę z dwóch butów, 6 metrów od siebie.|Turlajcie piłkę na zmianę do bramki rywala.|Gracie do 5 goli.', 'Po rzucie szybko wróć do postawy.', 'Większa odległość.', 'Większe bramki.'],
    ['Doelduel', 'Ieder heeft een doeltje van twee schoenen, 6 meter uit elkaar.|Rol om en om naar het doel van de ander.|Speel tot 5 goals.', 'Ga na je worp snel terug in de houding.', 'Meer afstand.', 'Grotere doelen.'], { ms: 560, prop: 'gate', key: 2 });
  add('mirror', 'g', 'hog', 6, 2, 'feet angle games', 'p', [[P.rdy], [m('rdy', { x: 1.6, s: 28 })], [P.up], [m('rdy', { x: -1.6, s: 28 })]],
    ['Lustro', 'Stańcie naprzeciwko siebie.|Jedna osoba się rusza, druga kopiuje.|Po minucie zamiana.', 'Zostań w postawie bramkarza.', 'Tylko ruchy w bok.', 'Dodajcie wyskoki i przysiady.'],
    ['Spiegel', 'Sta tegenover elkaar.|De één beweegt, de ander doet het na.|Wissel na een minuut.', 'Blijf in de keepershouding.', 'Alleen zijwaarts bewegen.', 'Voeg sprongen en squats toe.'], { ms: 480 });
  add('target', 'g', 'og', 6, 1, 'kick games', 'b', [[{ t2: -34, k2: 46, a1: 40, o: 24, r: 30 }, [.5, .42, 1.2]], [{ t2: 44, k2: 10, a2: 30, o: 24, r: 30 }, [1.4, .42, 2.6]], [{ t2: 30, k2: 14, o: 24, r: 30 }, [2.6, .42, 5]]],
    ['Snajper', 'Ustaw 3 cele: butelkę, but i kamień.|Trafiaj w nie ręką lub nogą.|Za każdy cel masz punkt.', 'Najpierw wybierz cel, potem kopnij.', 'Podejdź bliżej.', 'Traf słabszą nogą za 2 punkty.'],
    ['Scherpschutter', 'Zet 3 doelen neer: een fles, een schoen en een steen.|Raak ze met je hand of voet.|Elk doel is een punt.', 'Kies eerst je doel, schiet dan.', 'Ga dichterbij staan.', 'Raak met je zwakke been voor 2 punten.'], { ms: 520, key: 1, prop: 'cones' });

  add('smart', 'g', 'og', 7, 2, 'kick games', 'bS', [[{ t2: -46, k2: 74, a1: 60, o: 30, r: 30 }, [.6, .42, 1.3]], [{ t2: 70, k2: 8, a2: 30, a1: 30, b: -6, o: 34, r: 30 }, [1.8, 1.2, 3.4]], [{ t2: 60, k2: 12, a2: 30, o: 34, r: 30 }, [3, 2.6, 6]]],
    ['Wyzwanie z sensorem', 'Włącz sensor w piłce.|Kopnij 5 razy w ścianę, siatkę lub do bramki.|Sprawdź najszybszy strzał i wpisz go po treningu.', 'Druga stopa obok piłki, kopnij prostym podbiciem.', 'Kopnij lżej, ale czysto.', 'Spróbuj też słabszą nogą.'],
    ['Sensoruitdaging', 'Zet de sensor in de bal aan.|Schiet 5 keer tegen een muur, net of in het doel.|Bekijk je hardste schot en vul het na de training in.', 'Je andere voet naast de bal, schiet met je wreef.', 'Schiet zachter, maar zuiver.', 'Probeer ook je zwakke been.'], { ms: 520, key: 1 });

  // Cool-down
  add('child', 'c', 'hog', 6, 1, '', '', [[{ t: 0, k: 90, b: 56, a: 58, r: side }], [{ t: 100, k: 158, b: 84, a: 170, r: side }]],
    ['Pozycja dziecka', 'Uklęknij i usiądź na piętach.|Wyciągnij ręce daleko do przodu.|Oddychaj powoli.', 'Czoło blisko ziemi.', 'Podłóż poduszkę pod biodra.', 'Przesuń ręce w lewo, potem w prawo.'],
    ['Kindhouding', 'Kniel en ga op je hielen zitten.|Strek je armen ver naar voren.|Adem rustig.', 'Voorhoofd dicht bij de grond.', 'Leg een kussen onder je heupen.', 'Schuif je handen naar links en dan naar rechts.'], { ms: 1500, key: 1 });
  add('fold', 'c', 'hog', 6, 1, '', '', [[{ t: 90, k: 4, a: 60, r: side }], [{ t: 90, k: 4, b: 46, a: 78, r: side }]],
    ['Skłon w siadzie', 'Usiądź z prostymi nogami.|Sięgnij dłońmi w stronę stóp.|Zatrzymaj się tam, gdzie lekko ciągnie.', 'Bez szarpania.', 'Ugnij trochę kolana.', 'Dotknij palców stóp.'],
    ['Zittende buiging', 'Ga zitten met rechte benen.|Reik met je handen naar je voeten.|Stop waar het licht trekt.', 'Niet veren.', 'Buig je knieën een beetje.', 'Raak je tenen aan.'], { ms: 1500, key: 1 });
  add('butterfly', 'c', 'hog', 6, 1, '', '', [[{ t: 84, s: 54, k: 138, a: 40, o: -6, e: 20 }], [{ t: 84, s: 66, k: 138, a: 46, o: -6, e: 20, b: 18 }]],
    ['Motyl', 'Usiądź i złącz podeszwy stóp.|Chwyć stopy dłońmi.|Opuść kolana w stronę ziemi.', 'Plecy proste.', 'Odsuń stopy od siebie.', 'Pochyl się lekko do przodu.'],
    ['Vlinder', 'Ga zitten met je voetzolen tegen elkaar.|Pak je voeten vast.|Laat je knieën naar de grond zakken.', 'Rug recht.', 'Zet je voeten verder weg.', 'Buig iets naar voren.'], { ms: 1500, key: 1 });
  add('shoulder', 'c', 'hog', 6, 1, '', '2', [[{ a1: 86, o1: -54, a2: 76, o2: -16, e2: 100 }], [{ a1: 90, o1: -62, a2: 80, o2: -20, e2: 108, w: 4 }]],
    ['Rozciąganie barków', 'Przełóż jedną rękę przed klatką.|Drugą ręką delikatnie ją przyciągnij.|W połowie czasu zmień stronę.', 'Barki nisko.', 'Ciągnij lżej.', 'Obróć głowę w drugą stronę.'],
    ['Schouders rekken', 'Breng één arm voor je borst langs.|Trek hem zacht met je andere arm.|Wissel halverwege van kant.', 'Schouders laag.', 'Trek minder hard.', 'Draai je hoofd de andere kant op.'], { ms: 1500 });
  add('breath', 'c', 'hog', 6, 1, '', '', [[{ p: -90, t: 66, k: 154, a: 22, o: -16, e: 66, r: -90 }], [{ p: -90, t: 66, k: 154, a: 28, o: -16, e: 66, r: -90, b: -3 }]],
    ['Oddech balonik', 'Połóż się i połóż ręce na brzuchu.|Wdech nosem 4 sekundy: brzuch rośnie.|Wydech ustami 6 sekund.', 'Pomyśl o najlepszej obronie z dzisiaj.', 'Oddychaj w swoim tempie.', 'Zamknij oczy i licz oddechy.'],
    ['Ballonademhaling', 'Ga liggen met je handen op je buik.|Adem 4 seconden in door je neus: je buik wordt groter.|Adem 6 seconden uit door je mond.', 'Denk aan je beste redding van vandaag.', 'Adem in je eigen tempo.', 'Doe je ogen dicht en tel je ademhaling.'], { ms: 2400 });

  // ---- Coordination, colour signals, calling and small games
  // flag C shows signals on the screen during the exercise; sig = [colour, word, what to do]
  // dose = [sets, seconds, rest] for short, explosive work; secs = length of one long round
  add('sitcatch', 'w', 'hog', 7, 1, 'coord stance', 'b', [[P.sit, 'h'], [m('sit', { a: 130, e: 10, o: 0 }), [0, 5, .8]], [m('sq', { a: 130, b: 14 }), [0, 5.6, .8]], [P.cst, 'h']],
    ['Siad, rzut, wstań', 'Usiądź z piłką w rękach.|Podrzuć piłkę i szybko wstań.|Złap ją chwytem „W”.', 'Podrzucaj wysoko, żeby mieć czas.', 'Pozwól piłce raz się odbić.', 'Wstań bez podpierania się rękami.'],
    ['Zit, gooi, sta op', 'Ga zitten met de bal in je handen.|Gooi de bal op en sta snel op.|Vang hem met de W-greep.', 'Gooi hoog, dan heb je tijd.', 'Laat de bal één keer stuiteren.', 'Sta op zonder je handen te gebruiken.'], { ms: 620 });
  add('calls', 'k', 'hog', 6, 1, 'talk stance', 'C', [[P.rdy], [{ a1: 60, o1: 20, e1: 100, a2: 168, o2: 14, e2: 6, s: 14, t: 20, k: 34 }], [P.rdy], [m('up', { y: .7 })]],
    ['Okrzyki bramkarza', 'Stań w postawie bramkarza.|Na ekranie pojawi się okrzyk.|Krzycz głośno i od razu zrób ruch.', 'Krótko, głośno i zanim ruszysz.', 'Powtarzaj tylko słowa.', 'Krzycz po polsku i po holendersku.'],
    ['Keeperstaal', 'Ga in de basishouding staan.|Op het scherm komt een woord.|Roep het hard en doe meteen de beweging.', 'Kort, hard en voordat je beweegt.', 'Herhaal alleen de woorden.', 'Roep het in het Nederlands en in het Pools.'], {
      ms: 620, key: 1, both: 1, sig: [
        ['#1d7a34', ['MOJA!', 'LOS!'], ['Bramkarz bierze piłkę: wyskocz po nią', 'De keeper pakt de bal: spring ernaar']],
        ['#1271c4', ['TWOJA!', 'JIJ!'], ['Kolega bierze piłkę: krok w tył i postawa', 'Je medespeler pakt de bal: stap terug, basishouding']],
        ['#b3261e', ['WYBIJ!', 'WEG!'], ['Piłka ma zniknąć: kopnij w powietrzu', 'De bal moet weg: trap in de lucht']],
        ['#6b3fc4', ['PLECY!', 'IN JE RUG!'], ['Rywal jest za kolegą: obejrzyj się', 'Tegenstander achter je medespeler: kijk om']],
        ['#ffc61a', ['GRAJ!', 'TIJD!'], ['Kolega ma czas: pokaż ręką wolne miejsce', 'Je medespeler heeft tijd: wijs naar de ruimte']]]
    });
  add('getup', 'k', 'hog', 8, 2, 'react dive', 'db2', [[P.ldR, [1.6, .42, 2.6]], [m('sit', { q: 24, x: .2 }), [1.6, .42, 2.6]], [m('rdy', { x: .5 }), [1.6, .42, 2.6]], [m('scp', { x: .7, z: .8 }), 'h'], [P.cst, 'h']],
    ['Wstań i zgarnij', 'Połóż się na boku, piłka leży metr przed tobą.|Na „hop!” wstań jak najszybciej.|Zgarnij piłkę i stań w postawie. W połowie czasu zmień bok.', 'Górna noga daje rozpęd, ręce są wolne.', 'Podeprzyj się jedną ręką.', 'Partner rzuca piłkę, gdy tylko wstaniesz.'],
    ['Opstaan en pakken', 'Lig op je zij, de bal ligt een meter voor je.|Sta op „hop!” zo snel mogelijk op.|Pak de bal en ga in de houding staan. Wissel halverwege van kant.', 'Je bovenste been geeft vaart, je handen blijven vrij.', 'Steun op één hand.', 'Je partner gooit de bal zodra je staat.'], { ms: 560, key: 0 });
  add('frontal', 'k', 'hog', 8, 2, 'low one dive', 'db', [[m('knl', { z: -1, r: 40 }), [1.5, .42, 1.8]], [{ p: 46, t: -6, k: 50, a: 140, o: -14, e: 10, z: -.4, r: 40 }, [1.5, .42, 1.8]], [{ p: 84, t: -4, k: 14, a: 160, o: -16, e: 14, z: 0, r: 40, n: -30 }, 'h'], [{ p: 84, t: -4, k: 14, a: 120, o: -30, e: 80, z: 0, r: 40, n: -20 }, 'h']],
    ['Atak piłki na wprost', 'Uklęknij, piłka leży metr przed tobą.|Wyciągnij ręce za piłkę i połóż się za nimi.|Przyciągnij piłkę do klatki i zakryj ją.', 'Ręce pierwsze: lądujesz na przedramionach, nie na brodzie.', 'Zrób to bardzo powoli.', 'Zacznij z klęku na jednej nodze.'],
    ['Frontaal op de bal', 'Ga op je knieën, de bal ligt een meter voor je.|Breng je handen achter de bal en ga erachteraan liggen.|Trek de bal tegen je borst en dek hem af.', 'Handen eerst: je landt op je onderarmen, niet op je kin.', 'Doe het heel rustig.', 'Begin vanaf één knie.'], { ms: 760, key: 2 });
  add('overline', 'k', 'og', 10, 2, 'dive', 'db2', [[m('rdy', { x: -.9 }), [1.9, .42, .6]], [m('dvR', { x: .2, y: .6 }), 'h'], [m('ldR', { x: .6 }), 'h'], [m('cst', { x: .4 }), 'h']],
    ['Padanie nad sznurkiem', 'Połóż obok siebie sznurek lub bluzę, a za nią piłkę.|Zrób krok w bok i odbij się nad przeszkodą.|Wyląduj na boku z piłką w rękach. W połowie czasu zmień stronę.', 'Wybijasz się z nogi bliżej piłki.', 'Zacznij z klęku.', 'Oprzyj sznurek na dwóch butach, najwyżej 20 cm.'],
    ['Vallen over het touw', 'Leg een touw of trui naast je, met de bal erachter.|Stap opzij en zet af over het obstakel.|Land op je zij met de bal in je handen. Wissel halverwege van kant.', 'Zet af met het been dat het dichtst bij de bal is.', 'Begin vanaf je knieën.', 'Leg het touw op twee schoenen, hooguit 20 cm.'], { ms: 620, key: 1, prop: 'line' });
  add('rebound', 'k', 'og', 8, 2, 'react stance', 'bw', [[m('cst', { r: 90, x: -.6 }), 'h'], [m('rdy', { r: 90, x: -.6 }), [3.4, 2.4, 0]], [m('rdy', { r: 90, x: -.4, a: 80, o: 10 }), [1.4, 2.4, .2]], [m('scp', { r: 40, x: .4, z: .8 }), 'h']],
    ['Odbij i dobiegnij', 'Stań 3 metry od ściany i rzuć w nią piłkę.|Odbij ją otwartymi dłońmi w bok.|Dobiegnij i złap, zanim się zatrzyma.', 'Odbijaj w bok, nigdy przed siebie.', 'Złap piłkę od razu, bez odbijania.', 'Stań bliżej ściany.'],
    ['Tikken en erachteraan', 'Sta 3 meter van de muur en gooi de bal ertegen.|Tik hem met open handen opzij.|Ren erheen en pak hem voordat hij stilligt.', 'Tik opzij, nooit recht vooruit.', 'Vang de bal meteen, zonder tikken.', 'Ga dichter bij de muur staan.'], { ms: 500, key: 2, prop: 'wall' });
  add('scan', 'k', 'og', 9, 1, 'kick talk', 'bp', [[{ s: 14, t: 18, k: 26, o: 26, r: 40, n: 0 }, [2.2, .42, 5]], [{ s: 14, t: 18, k: 26, o: 26, r: 110 }, [1.8, .42, 3.6]], [{ t2: 40, k2: 14, s: 10, o: 30, a1: 24, r: 40 }, [.9, .42, 1.6]], [{ t2: 44, k2: 8, o: 30, a1: 30, r: 110 }, [2.6, .42, -.8]]],
    ['Spójrz za plecy', 'Ustaw za sobą dwa znaczniki w różnych kolorach.|Obejrzyj się, zanim partner poda ci piłkę.|Partner woła kolor: przyjmij piłkę i podaj do niego.', 'Stój bokiem, wtedy widzisz całe boisko.', 'Zatrzymaj piłkę, potem szukaj znacznika.', 'Podaj najpóźniej drugim dotknięciem.'],
    ['Kijk over je schouder', 'Zet twee markeringen in andere kleuren achter je.|Kijk om voordat je partner de bal passt.|Je partner roept een kleur: neem aan en pass ernaartoe.', 'Sta open, dan zie je het hele veld.', 'Stop de bal eerst, zoek dan de markering.', 'Pass uiterlijk met je tweede balcontact.'], { ms: 620, key: 2 });
  add('rockup', 'f', 'hog', 7, 1, 'coord core', 'd', [[m('sq', { r: side })], [{ p: -96, t: 118, k: 140, b: 26, a: 96, o: -10, e: 40, r: side, n: 46 }], [m('sq', { r: side })], [{ a: 24, r: side }]],
    ['Kołyska i start', 'Kucnij na macie i zwiń się w kulkę.|Zakołysz się do tyłu na plecy, broda przy klatce.|Wróć i wstań bez pomocy rąk.', 'Okrągłe plecy, głowa nie uderza o ziemię.', 'Pomóż sobie rękami przy wstawaniu.', 'Gdy wstaniesz, podrzuć i złap piłkę.'],
    ['Wiegen en opstaan', 'Hurk op de mat en maak je klein als een bal.|Rol achterover op je rug, kin op je borst.|Rol terug en sta op zonder handen.', 'Ronde rug, je hoofd raakt de grond niet hard.', 'Help met je handen bij het opstaan.', 'Gooi en vang een bal zodra je staat.'], { ms: 720, key: 1, prop: 'mat' });
  add('ladder', 'f', 'hog', 6, 1, 'coord feet speed', 's', [[m('run1', { b: 4, t1: 44, k1: 60, t2: 0, k2: 10, r: 20, z: -.6 })], [m('run2', { b: 4, t2: 44, k2: 60, t1: 0, k1: 10, r: 20, z: 0 })], [m('run1', { b: 4, t1: 44, k1: 60, t2: 0, k2: 10, r: 20, z: .6 })], [m('run2', { b: 4, t2: 44, k2: 60, t1: 0, k1: 10, r: 20, z: 0 })]],
    ['Drabinka', 'Ułóż drabinkę ze sznurków lub narysuj ją kredą.|Przejdź ją: jedna stopa w każdym polu.|Potem dwie stopy w polu, na końcu bokiem.', 'Lekko na palcach, patrz przed siebie.', 'Idź powoli.', 'Na końcu drabinki podrzuć i złap piłkę.'],
    ['Loopladder', 'Leg een ladder van touwtjes of teken hem met krijt.|Ga erdoor: één voet in elk vak.|Daarna twee voeten per vak, tot slot zijwaarts.', 'Licht op je tenen, kijk vooruit.', 'Loop rustig.', 'Gooi en vang aan het eind een bal.'], { ms: 300, prop: 'ladder' });
  add('cross', 'f', 'hog', 7, 1, 'coord feet', 's', [[{ x: -1.2, s: 18, t: 16, k: 24, o: 62 }], [{ x: -.4, t2: 30, s2: -24, k2: 26, t1: -8, s1: 6, k1: 10, o: 62, w: 3 }], [{ x: .4, s: 18, t: 16, k: 24, o: 62 }], [{ x: 1.2, t2: -20, s2: -24, k2: 26, t1: 12, s1: 6, k1: 16, o: 62, w: -3 }]],
    ['Przeplatanka', 'Stań bokiem do kierunku ruchu, ręce szeroko.|Idź w bok: noga raz przed drugą, raz za nią.|Po 5 metrach wróć w drugą stronę.', 'Biodra się kręcą, barki patrzą prosto.', 'Idź powoli, krok po kroku.', 'Rób to biegiem i złap piłkę na końcu.'],
    ['Kruispassen', 'Sta zijwaarts, armen wijd.|Ga opzij: je been om en om voor en achter langs.|Ga na 5 meter terug, de andere kant op.', 'Je heupen draaien, je schouders blijven recht.', 'Loop rustig, stap voor stap.', 'Doe het rennend en vang aan het eind een bal.'], { ms: 420, key: 1 });
  add('slalom', 'f', 'og', 7, 2, 'coord speed feet games', 'bs', [[m('run1', { x: -.7, r: 30, b: 18, t1: 44, k1: 60 }), [-.1, .42, 1.5]], [m('run2', { x: 0, r: 10, b: 18, t2: 44, k2: 60 }), [.5, .42, 1.5]], [m('run1', { x: .7, r: -30, b: 18, t1: 44, k1: 60 }), [.4, .42, 1.6]], [m('run2', { x: 0, r: -10, b: 18, t2: 44, k2: 60 }), [-.3, .42, 1.5]]],
    ['Slalom na czas', 'Ustaw 5 znaczników, co metr jeden.|Przeprowadź piłkę slalomem jak najszybciej.|Wróć spokojnym krokiem i odpocznij.', 'Dużo małych dotknięć piłki.', 'Zrób slalom bez piłki.', 'Prowadź piłkę tylko słabszą nogą.'],
    ['Slalom op tijd', 'Zet 5 markeringen neer, elke meter één.|Dribbel zo snel mogelijk slalom met de bal.|Wandel rustig terug en rust uit.', 'Veel kleine balcontacten.', 'Doe de slalom zonder bal.', 'Dribbel alleen met je zwakke been.'], { ms: 360, prop: 'cones', dose: [4, 15, 40] });
  add('lights', 'f', 'hog', 6, 2, 'coord react speed', 'C', [[m('run1', { b: 4 })], [m('run2', { b: 4 })], [m('run1', { b: 4 })], [P.rdy], [P.rdy]],
    ['Światła bramkarza', 'Połóż telefon tak, żeby widzieć ekran.|Truchtaj w miejscu i czekaj na kolor.|Zrób ruch, który pasuje do koloru.', 'Najpierw spójrz, potem ruszaj.', 'Rób ruchy powoli.', 'Trzymaj piłkę przy klatce.'],
    ['Keeperslichten', 'Leg de telefoon zo dat je het scherm ziet.|Dribbel op de plaats en wacht op een kleur.|Doe de beweging die bij de kleur hoort.', 'Eerst kijken, dan bewegen.', 'Doe de bewegingen rustig.', 'Houd een bal tegen je borst.'], {
      ms: 380, key: 3, sig: [
        ['#b3261e', ['CZERWONE', 'ROOD'], ['Zastygnij w postawie', 'Bevries in de basishouding']],
        ['#1d7a34', ['ZIELONE', 'GROEN'], ['Bardzo szybkie nogi', 'Heel snelle voeten']],
        ['#1271c4', ['NIEBIESKIE', 'BLAUW'], ['Dwa kroki w bok', 'Twee stappen opzij']],
        ['#ffc61a', ['ŻÓŁTE', 'GEEL'], ['Dotknij ziemi oburącz', 'Raak de grond met twee handen']]]
    });
  add('lights2', 'f', 'og', 8, 2, 'coord react kick', 'bC', [[m('run1', { b: 16, t1: 40, k1: 56, r: 24 }), [.7, .42, 1.6]], [m('run2', { b: 16, t2: 40, k2: 56, r: 24 }), [.9, .42, 1.8]], [{ t2: 58, k2: 40, o: 30, b: 10, r: 24 }, [.9, .42, 1.2]], [{ t2: 58, k2: 40, o: 30, b: 10, r: 24 }, [.9, .42, 1.2]]],
    ['Światła z piłką', 'Połóż telefon z boku i prowadź piłkę w małym polu.|Co chwilę spójrz na ekran.|Zrób zadanie, które pasuje do koloru.', 'Głowa w górze, piłka blisko stopy.', 'Prowadź piłkę powoli.', 'Używaj tylko słabszej nogi.'],
    ['Lichten met bal', 'Leg de telefoon aan de kant en dribbel in een klein vak.|Kijk steeds even naar het scherm.|Doe de opdracht die bij de kleur hoort.', 'Hoofd omhoog, bal dicht bij je voet.', 'Dribbel rustig.', 'Gebruik alleen je zwakke been.'], {
      ms: 420, key: 2, sig: [
        ['#b3261e', ['CZERWONE', 'ROOD'], ['Zatrzymaj piłkę podeszwą', 'Stop de bal met je zool']],
        ['#1d7a34', ['ZIELONE', 'GROEN'], ['Sprint z piłką', 'Sprint met de bal']],
        ['#1271c4', ['NIEBIESKIE', 'BLAUW'], ['Zmień kierunek', 'Verander van richting']],
        ['#ffc61a', ['ŻÓŁTE', 'GEEL'], ['Podaj piłkę i biegnij za nią', 'Pass de bal en ren erachteraan']]]
    });
  add('handfoot', 'g', 'hog', 7, 1, 'coord stance games', 'b', [[m('rdy', { a: 76, b: 8 }), [0, 3.4, 1.5]], [m('rdy', { a: 60, b: 8 }), [.2, 4.6, 1.5]], [{ t2: 62, k2: 40, o: 34, a: 30, b: 6 }, [.4, 1.5, 1.6]], [{ t2: 40, k2: 40, o: 34, a: 30, b: 6 }, [.2, 4, 1.5]]],
    ['Ręka, noga', 'Podbijaj piłkę: raz ręką, raz stopą.|Piłka nie może spaść na ziemię.|Licz kontakty i pobij swój rekord.', 'Ugięte kolana, cały czas w gotowości.', 'Pozwól piłce raz się odbić. W domu użyj balonu.', 'Dodaj kolano: ręka, noga, kolano.'],
    ['Hand, voet', 'Houd de bal hoog: om en om met je hand en je voet.|De bal mag niet op de grond vallen.|Tel je contacten en verbeter je record.', 'Knieën gebogen, steeds klaar.', 'Laat de bal één keer stuiteren. Gebruik binnen een ballon.', 'Voeg je knie toe: hand, voet, knie.'], { ms: 420, key: 2 });
  add('mini', 'g', 'og', 7, 2, 'games one react kick', 'bp', [[m('run1', { r: 24, x: -.6, t1: 50, k1: 60 }), [.2, .42, 1.7]], [m('run2', { r: 24, x: 0, t2: 50, k2: 60 }), [.9, .42, 1.9]], [{ t2: -40, k2: 60, a1: 50, o: 30, r: 24, x: .2 }, [1, .42, 1.7]], [{ t2: 60, k2: 8, a2: 24, o: 30, b: -4, r: 24, x: .2 }, [2.6, .8, 5]]],
    ['Małe gry', 'Zróbcie dwie małe bramki i boisko 15 na 10 metrów.|Grajcie 1 na 1, 2 na 2 albo 3 na 3.|Po każdym golu zmieniajcie bramkarza.', 'Gra zastępuje bieganie kółek, więc bądź cały czas w ruchu.', 'Większe bramki i mniejsze boisko.', 'Gol liczy się tylko po podaniu lub zwodzie.'],
    ['Kleine partijtjes', 'Maak twee kleine doelen en een veld van 15 bij 10 meter.|Speel 1 tegen 1, 2 tegen 2 of 3 tegen 3.|Wissel na elk doelpunt van keeper.', 'Spelen komt in plaats van rondjes rennen, dus blijf bewegen.', 'Grotere doelen en een kleiner veld.', 'Een doelpunt telt alleen na een pass of schijnbeweging.'], { ms: 440, key: 2, prop: 'gate', secs: 240 });
  add('tag', 'g', 'og', 6, 2, 'games speed coord', 'bps', [[m('run1', { r: side, x: .4, b: 14 }), [-1, .42, .6]], [m('run2', { r: side, x: .2, b: 14 }), [-1.3, .42, .7]], [m('run1', { r: 40, x: 0, b: 20 }), [.9, .42, 1.3]], [m('run2', { r: 40, x: .2, b: 20 }), [1.2, .42, 1.5]]],
    ['Berek z piłką', 'Każdy prowadzi swoją piłkę w polu 8 na 8 metrów.|Jedna osoba goni i dotyka drugą ręką.|Po 15 sekundach przerwa i zamiana ról.', 'Uciekaj ze zmianą kierunku, nie po prostej.', 'Bawcie się bez piłek.', 'Prowadź piłkę tylko słabszą nogą.'],
    ['Tikkertje met bal', 'Ieder dribbelt met een eigen bal in een vak van 8 bij 8 meter.|Eén persoon is tikker en tikt de ander met de hand.|Na 15 seconden pauze en wisselen van rol.', 'Ontsnap met een draai, niet in een rechte lijn.', 'Speel zonder ballen.', 'Dribbel alleen met je zwakke been.'], { ms: 340, dose: [4, 15, 30] });
  add('calf', 'c', 'hog', 6, 1, '', '2', [[{ r: 90, x: 1.1, b: 16, a: 78, e: 10, t1: 34, k1: 34, t2: -22, k2: 0 }], [{ r: 90, x: 1.3, b: 24, a: 74, e: 30, t1: 44, k1: 50, t2: -28, k2: 0 }]],
    ['Łydki przy ścianie', 'Oprzyj ręce o ścianę lub drzewo, jedna noga z tyłu.|Dociśnij piętę tylnej nogi do ziemi.|W połowie czasu zmień nogę.', 'Stopy prosto, tylne kolano wyprostowane.', 'Zrób mniejszy krok.', 'Ugnij lekko tylne kolano.'],
    ['Kuiten rekken', 'Zet je handen tegen een muur of boom, één been naar achteren.|Duw de hiel van je achterste been op de grond.|Wissel halverwege van been.', 'Voeten recht vooruit, achterste knie gestrekt.', 'Maak een kleinere stap.', 'Buig je achterste knie een beetje.'], { ms: 1500, key: 1, prop: 'wall' });

  // ---- Shield: protective warm-up built on the seven exercises and five levels of FIFA 11+ Kids, in our own words.
  // lvl = [polish, dutch], five levels each; dose = [sets, seconds, rest]
  const SH = (id, fl, fr, pl, nl, lp, ln, o) => add(id, 's', 'hog', 7, 1, 'shield', fl, fr, [pl[0], lp[0], pl[1], '', ''], [nl[0], ln[0], nl[1], '', ''], Object.assign({ lvl: [lp, ln] }, o));
  const one = { t1: 88, k1: 96, t2: 8, k2: 14, o: 40, b: 6, r: 22 }, oneR = { t2: 88, k2: 96, t1: 8, k1: 14, o: 40, b: 6, r: -22 };
  const skR = { x: 1, t1: -26, k1: 78, s1: -10, t2: 40, k2: 58, b: 34, o1: 70, o2: 40, a1: 50, r: 34 }, skL = { x: -1, t2: -26, k2: 78, s2: -10, t1: 40, k1: 58, b: 34, o2: 70, o1: 40, a2: 50, r: -34 };
  SH('s1', 'C', [[m('run1', { b: 6 })], [m('run2', { b: 6 })], [one], [one]],
    ['Czujne stop', 'Kolano nad stopą, biodra równo, plecy proste.'], ['Oplet-stop', 'Knie boven je voet, heupen recht, rug recht.'],
    ['Truchtaj w miejscu lub dookoła.|Na „STOP!” stań na jednej nodze.|Stój nieruchomo, aż usłyszysz „BIEG”.', 'Truchtaj, ale patrz na ekran zamiast słuchać.|Na czerwone stań na jednej nodze.|Za każdym razem zmień nogę.', 'Truchtaj z piłką w rękach.|Na „STOP!” stań na jednej nodze.|Trzymaj piłkę przed klatką.', 'Truchtaj z piłką w rękach i patrz na ekran.|Na czerwone stań na jednej nodze.|Podnieś piłkę nad głowę.', 'Prowadź piłkę przy nodze.|Na „STOP!” zatrzymaj ją i stań na jednej nodze.|Drugą stopę trzymaj nad piłką.'],
    ['Dribbel op de plaats of in een rondje.|Sta bij „STOP!” op één been.|Sta stil tot je „LOOP” hoort.', 'Dribbel, maar kijk naar het scherm in plaats van luisteren.|Sta bij rood op één been.|Wissel elke keer van been.', 'Dribbel met een bal in je handen.|Sta bij „STOP!” op één been.|Houd de bal voor je borst.', 'Dribbel met een bal in je handen en kijk naar het scherm.|Sta bij rood op één been.|Breng de bal boven je hoofd.', 'Dribbel met de bal aan je voet.|Stop de bal bij „STOP!” en sta op één been.|Houd je andere voet boven de bal.'],
    { ms: 420, key: 2, dose: [3, 45, 15], sigMs: 4500, sig: [['#1d7a34', ['BIEG', 'LOOP'], ['Truchtaj', 'Dribbel']], ['#b3261e', ['STOP!', 'STOP!'], ['Stań na jednej nodze', 'Sta op één been']]] });
  SH('s2', 'j', [[skR], [skR], [{ y: 1, t: 20, k: 44, o: 60 }], [skL], [skL], [{ y: 1, t: 20, k: 44, o: 60 }]],
    ['Skoki łyżwiarza', 'Ląduj cicho. Kolano nie ucieka do środka.'], ['Schaatssprongen', 'Land stil. Je knie zakt niet naar binnen.'],
    ['Skocz w bok z jednej nogi na drugą.|Wyląduj miękko, z ugiętym kolanem.|Stój 3 sekundy, potem skocz z powrotem.', 'Trzymaj piłkę oburącz przed sobą.|Skacz w bok z nogi na nogę.|Po każdym skoku stój 3 sekundy.', 'Połóż piłkę na jednej otwartej dłoni.|Skacz w bok, piłka nie może spaść.|Po każdym skoku stój 3 sekundy.', 'Skacz w bok z piłką w rękach.|Wyląduj, ugnij kolano i dotknij piłką ziemi.|Wyprostuj się i skocz z powrotem.', 'Skacz w bok z piłką w rękach.|Po lądowaniu zrób „wagę”: noga do tyłu, piłka do przodu.|Stój 3 sekundy.'],
    ['Spring opzij van je ene op je andere been.|Land zacht, met een gebogen knie.|Sta 3 seconden stil en spring terug.', 'Houd de bal met twee handen voor je.|Spring opzij van been naar been.|Sta na elke sprong 3 seconden stil.', 'Leg de bal op één open hand.|Spring opzij, de bal mag niet vallen.|Sta na elke sprong 3 seconden stil.', 'Spring opzij met de bal in je handen.|Land, buig je knie en tik met de bal op de grond.|Strek je en spring terug.', 'Spring opzij met de bal in je handen.|Maak na de landing een weegschaal: been naar achteren, bal naar voren.|Sta 3 seconden stil.'],
    { ms: 520, dose: [2, 45, 15] });
  SH('s3', '2b', [[Object.assign({}, one, { a: 70, o: -20, e: 60 }), 'h'], [Object.assign({}, one, { a: 120, o: -10, e: 16 }), [0, 5.6, 1]], [Object.assign({}, one, { a: 70, o: -20, e: 60 }), 'h']],
    ['Stanie na jednej nodze', 'Patrz przed siebie, kolano lekko ugięte.'], ['Op één been', 'Kijk vooruit, je knie licht gebogen.'],
    ['Stań na jednej nodze z piłką.|Rzucaj ją do partnera lub nad siebie i łap.|W połowie czasu zmień nogę.', 'Stań na jednej nodze.|Obejdź piłką uniesioną nogę, potem rzuć i złap.|W połowie czasu zmień nogę.', 'Stań na jednej nodze.|Drugą nogą podawaj piłkę do partnera lub ściany.|W połowie czasu zmień nogę.', 'Stań na jednej nodze.|Odbijaj rzuconą piłkę stopą z powietrza i nie stawiaj nogi.|W połowie czasu zmień nogę.', 'Stań na jednej nodze z piłką w rękach.|Partner lekko cię popycha, a gdy jesteś sam, zamknij oczy.|W połowie czasu zmień nogę.'],
    ['Sta op één been met de bal.|Gooi hem naar je partner of omhoog en vang.|Wissel halverwege van been.', 'Sta op één been.|Draai de bal rond je opgetilde been, gooi en vang.|Wissel halverwege van been.', 'Sta op één been.|Pass de bal met je andere voet naar je partner of een muur.|Wissel halverwege van been.', 'Sta op één been.|Speel een aangegooide bal met je voet uit de lucht terug, zonder je voet neer te zetten.|Wissel halverwege van been.', 'Sta op één been met de bal in je handen.|Je partner duwt je zacht. Ben je alleen? Doe je ogen dicht.|Wissel halverwege van been.'],
    { ms: 640, dose: [2, 40, 15] });
  SH('s4', 'b', [[{ p: 66, a: 86, r: -62 }, [-.2, .42, 1.7]], [{ p: 66, a: 86, r: -62 }, [.1, .42, .3]], [{ p: 66, a: 86, r: -62 }, [.5, .42, -1.3]], [{ p: 66, a: 86, r: -62 }, [.1, .42, .3]]],
    ['Podpory z piłką', 'Ciało proste jak deska, brzuch napięty.'], ['Steunen met bal', 'Je lichaam recht als een plank, buik gespannen.'],
    ['Oprzyj się na dłoniach i palcach stóp.|Przetaczaj piłkę pod sobą z jednej strony na drugą.|Biodra zostają w miejscu.', 'Oprzyj się na przedramionach, golenie połóż na piłce.|Trzymaj ciało prosto.|Oddychaj spokojnie.', 'Oprzyj się na dłoniach i palcach stóp.|Jedną ręką okrążaj piłką drugą dłoń.|Zmieniaj ręce.', 'Oprzyj się na dłoniach i palcach stóp.|Potocz piłkę ręką do stóp.|Odeślij ją stopami z powrotem do rąk.', 'Połóż obie dłonie na piłce.|Trzymaj ciało prosto.|Rób powoli małe pompki.'],
    ['Steun op je handen en tenen.|Rol de bal onder je door van de ene naar de andere kant.|Je heupen blijven stil.', 'Steun op je onderarmen, je schenen op de bal.|Houd je lichaam recht.|Adem rustig.', 'Steun op je handen en tenen.|Rol de bal met één hand om je andere hand.|Wissel van hand.', 'Steun op je handen en tenen.|Rol de bal met je hand naar je voeten.|Speel hem met je voeten terug naar je handen.', 'Leg twee handen op de bal.|Houd je lichaam recht.|Doe rustig kleine push-ups.'],
    { ms: 620, dose: [3, 15, 15] });
  SH('s5', 'j2', [[Object.assign({}, one, { r: side, x: 1, k2: 44, b: 22 })], [Object.assign({}, one, { r: side, x: 0, y: .8 })], [Object.assign({}, one, { r: side, x: -1, k2: 44, b: 22 })], [Object.assign({}, one, { r: side, x: -1, k2: 44, b: 22 })]],
    ['Skoki na jednej nodze', 'Zatrzymaj się po każdym skoku na 3 sekundy.'], ['Hinkelen en stoppen', 'Sta na elke sprong 3 seconden stil.'],
    ['Skocz do przodu na jednej nodze.|Wyląduj na tej samej nodze i stój.|W połowie czasu zmień nogę.', 'Skacz na jednej nodze do przodu i do tyłu.|Po każdym skoku stój.|W połowie czasu zmień nogę.', 'Skacz na jednej nodze w bok, tam i z powrotem.|Po każdym skoku stój.|W połowie czasu zmień nogę.', 'Partner pokazuje kierunek, a gdy jesteś sam, narysuj krzyż i skacz po polach.|Skacz na jednej nodze i stój po skoku.|W połowie czasu zmień nogę.', 'Trzymaj piłkę oburącz.|Skacz na jednej nodze w różne strony i stój po skoku.|W połowie czasu zmień nogę.'],
    ['Hinkel naar voren op één been.|Land op hetzelfde been en sta stil.|Wissel halverwege van been.', 'Hinkel op één been naar voren en naar achteren.|Sta na elke sprong stil.|Wissel halverwege van been.', 'Hinkel op één been opzij, heen en terug.|Sta na elke sprong stil.|Wissel halverwege van been.', 'Je partner wijst een richting. Ben je alleen? Teken een kruis en hinkel van vak naar vak.|Hinkel en sta na elke sprong stil.|Wissel halverwege van been.', 'Houd de bal met twee handen vast.|Hinkel in alle richtingen en sta na elke sprong stil.|Wissel halverwege van been.'],
    { ms: 520, dose: [2, 45, 15] });
  SH('s6', 'b', [[{ p: -60, t: 45, k: 105, a: -88, o: 12, n: 20, r: -72 }, [-2.4, .42, 1]], [{ p: -60, t1: 74, k1: 62, t2: 45, k2: 105, a: -88, o: 12, n: 20, r: -72 }, [-2.4, .42, 1]], [{ p: -60, t: 45, k: 105, a: -88, o: 12, n: 20, r: -72 }, [-2.4, .42, 1]], [{ p: -60, t2: 74, k2: 62, t1: 45, k1: 105, a: -88, o: 12, n: 20, r: -72 }, [-2.4, .42, 1]]],
    ['Pająk', 'Biodra wysoko, brzuch patrzy w niebo.'], ['Spin', 'Heupen hoog, je buik kijkt naar de lucht.'],
    ['Usiądź, oprzyj dłonie za sobą i unieś biodra.|Dotykaj piłki na zmianę lewą i prawą stopą.|Biodra nie opadają.', 'Usiądź, oprzyj dłonie za sobą.|Unieś biodra wysoko, aż zrobi się stół.|Trzymaj 3 sekundy i opuść.', 'Unieś biodra, brzuch w górę.|Idź jak krab, stopami do przodu.|Potem wróć.', 'Idź jak krab.|Prowadź przy tym piłkę stopami.|Biodra zostają wysoko.', 'Połóż stopy na piłce, dłonie za sobą, biodra w górze.|Idź na rękach i tocz piłkę stopami.|Rób małe kroki.'],
    ['Ga zitten, handen achter je, en til je heupen op.|Tik om en om met je linker- en rechtervoet op de bal.|Je heupen zakken niet.', 'Ga zitten met je handen achter je.|Til je heupen hoog op tot je een tafel bent.|Houd 3 seconden vast en zak terug.', 'Til je heupen op, buik omhoog.|Loop als een krab, voeten vooruit.|Loop daarna terug.', 'Loop als een krab.|Dribbel intussen de bal met je voeten.|Je heupen blijven hoog.', 'Leg je voeten op de bal, handen achter je, heupen omhoog.|Loop op je handen en rol de bal met je voeten mee.|Maak kleine stappen.'],
    { ms: 460, dose: [3, 15, 15] });
  SH('s7', 'd2', [[m('sq', { r: 30 })], [{ p: 70, q: 30, t: 120, k: 140, b: 50, a: 70, e: 60, r: 30, n: 72 }], [{ p: 170, q: 40, t: 120, k: 140, b: 60, a: 60, e: 80, r: 30, n: 76 }], [{ p: 290, q: 20, t: 116, k: 136, b: 50, a: 70, e: 40, r: 30, n: 66 }], [m('sq', { p: 360, r: 30, n: 22 })], [{ p: 360, r: 30, o: 12, n: 40 }]],
    ['Przetoczenie przez ramię', 'Ramię, bark, plecy po skosie. Głowa schowana, nie dotyka ziemi.'], ['Zijwaartse rol', 'Arm, schouder, schuin over je rug. Hoofd ingetrokken, raakt de grond niet.'],
    ['Kucnij na macie lub trawie.|Przetocz się po skosie przez ramię i plecy.|Wstań. W połowie czasu zmień stronę.', 'Zacznij ze stania, zejdź powoli do przysiadu.|Przetocz się po skosie i wstań.|W połowie czasu zmień stronę.', 'Zacznij ze stania.|Zrób przetoczenie płynnie i szybciej, od razu wstań.|W połowie czasu zmień stronę.', 'Idź powoli do przodu.|Z marszu zrób przetoczenie i wstań.|W połowie czasu zmień stronę.', 'Truchtaj lekko do przodu.|Z biegu zrób przetoczenie i truchtaj dalej.|W połowie czasu zmień stronę.'],
    ['Hurk op een mat of gras.|Rol schuin over je arm en rug.|Sta op. Wissel halverwege van kant.', 'Begin in stand en zak rustig naar hurkzit.|Rol schuin over je arm en rug en sta op.|Wissel halverwege van kant.', 'Begin in stand.|Rol vloeiend en sneller en sta meteen op.|Wissel halverwege van kant.', 'Loop rustig naar voren.|Rol vanuit het lopen en sta op.|Wissel halverwege van kant.', 'Dribbel rustig naar voren.|Rol vanuit de looppas en dribbel verder.|Wissel halverwege van kant.'],
    { ms: 420, key: 1, prop: 'mat', cut: 1, dose: [2, 40, 15] });

  // ---- Skills (themes)
  const SK = {
    stance: ['Postawa i chwyt', 'Houding en vangen'], feet: ['Szybkie nogi', 'Snelle voeten'], low: ['Niskie piłki', 'Lage ballen'],
    dive: ['Bezpieczne padanie', 'Veilig vallen'], angle: ['Ustawienie w bramce', 'Positie in het doel'], high: ['Wysokie piłki', 'Hoge ballen'],
    one: ['Jeden na jednego', 'Eén tegen één'], kick: ['Wyrzuty i podania', 'Uitgooien en passen'], react: ['Refleks', 'Reflexen'], talk: ['Komunikacja', 'Coachen']
  };
  // Names of every theme, also the general ones that are not a plan topic
  const TH = Object.assign({}, SK, {
    coord: ['Koordynacja', 'Coördinatie'], speed: ['Szybkość', 'Snelheid'], legs: ['Mocne nogi', 'Sterke benen'], core: ['Mocny brzuch i plecy', 'Sterke buik en rug'],
    balance: ['Równowaga', 'Balans'], arms: ['Mocne ręce', 'Sterke armen'], games: ['Małe gry', 'Kleine partijtjes']
  });
  // ---- Kinds of training the child or parent can pick instead of the plan. B = share of time per part
  const TYPES = [
    { id: 'tech', g: 'k', ic: 'glove', th: ['stance', 'low'], nm: ['Technika i chwyt', 'Techniek en vangen'], why: ['Postawa, chwyt „W”, piłki po ziemi.', 'Houding, W-greep, lage ballen.'] },
    { id: 'move', g: 'k', ic: 'swap', th: ['feet', 'angle'], nm: ['Szybkie nogi w bramce', 'Snelle voeten in het doel'], why: ['Krok dostawny, ustawienie, zmiana kąta.', 'Aansluitpas, positie, hoek verkleinen.'] },
    { id: 'dive', g: 'k', ic: 'goal', th: ['dive', 'low'], nm: ['Padanie i atak piłki', 'Vallen en op de bal af'], why: ['Bezpieczne lądowanie: siad, klęk, potem stanie.', 'Veilig landen: zit, knieën, daarna stand.'] },
    { id: 'field', g: 'k', ic: 'talk', th: ['one', 'high', 'talk'], nm: ['Wyjścia, 1 na 1 i okrzyki', 'Uitkomen, 1 tegen 1 en coachen'], why: ['Wysokie piłki, odwaga, „moja!”.', 'Hoge ballen, durf, „los!”.'] },
    { id: 'dist', g: 'k', ic: 'ball', th: ['kick'], nm: ['Gra nogami i wyrzuty', 'Meevoetballen en uitgooien'], why: ['Podania, przyjęcie, wyrzut dołem i górą.', 'Passen, aannemen, uitrollen en werpen.'] },
    { id: 'react', g: 'k', ic: 'clock', th: ['react'], nm: ['Refleks', 'Reflexen'], why: ['Mała piłka, odbicia, druga interwencja.', 'Kleine bal, rebounds, tweede redding.'] },
    { id: 'coord', g: 'f', ic: 'star', th: ['coord', 'balance'], nm: ['Koordynacja i zwinność', 'Coördinatie en behendigheid'], why: ['Światła, drabinka, równowaga, kołyski.', 'Lichten, loopladder, balans, rollen.'] },
    { id: 'speed', g: 'f', ic: 'storm', th: ['speed', 'legs'], nm: ['Szybkość i miękkie skoki', 'Snelheid en zachte sprongen'], why: ['Krótkie starty po 15 sekund i długie przerwy.', 'Korte starts van 15 seconden met lange pauzes.'] },
    { id: 'core', g: 'f', ic: 'heart', th: ['core', 'arms'], nm: ['Mocny brzuch i plecy', 'Sterke buik en rug'], why: ['Tylko własne ciało, bez ciężarów.', 'Alleen je eigen lichaam, zonder gewichten.'] },
    { id: 'games', g: 'f', ic: 'cup', th: ['games'], nm: ['Małe gry', 'Kleine partijtjes'], why: ['Kondycja z zabawy zamiast biegania kółek.', 'Conditie door te spelen, niet door rondjes te rennen.'], B: { w: .16, k: .2, f: .1, g: .46, c: .08 } },
    { id: 'shield', g: 'f', ic: 'shield', th: ['shield'], nm: ['Tylko Tarcza, 15 minut', 'Alleen het Schild, 15 minuten'], why: ['Rozgrzewka, która chroni przed urazami.', 'Warming-up die blessures helpt voorkomen.'] }
  ];
  // ---- Match rules. A star marks what we could not confirm in a document of the federation.
  const MATCH = {
    pl: {
      nm: ['Polska', 'Polen'], cols: ['Orlik U10–U11', 'Młodzik U12–U13'], rows: [
        [['Zawodnicy', 'Spelers'], ['6 na 6, na większym boisku 7 na 7', '6 tegen 6, op een groter veld 7 tegen 7'], ['9 na 9', '9 tegen 9']],
        [['Bramka', 'Doel'], ['5 × 2 m*', '5 × 2 m*'], ['5 × 2 m, wolno też grać na duże', '5 × 2 m, grote doelen mogen ook']],
        [['Piłka', 'Bal'], ['nr 4*', 'maat 4*'], ['nr 4*', 'maat 4*']],
        [['Czas', 'Speeltijd'], ['turniej: co najmniej 60 min', 'toernooi: minstens 60 min'], ['2 × 40 min', '2 × 40 min']],
        [['Aut', 'Uitbal'], ['wrzut rękami', 'inworp met de handen'], ['wrzut rękami', 'inworp met de handen']],
        [['Rzut karny', 'Strafschop'], ['9 m*', '9 m*'], ['9 m*, na duże bramki 11 m', '9 m*, bij grote doelen 11 m']]]
    },
    nl: {
      nm: ['Holandia', 'Nederland'], cols: ['JO10', 'JO11–JO12'], rows: [
        [['Zawodnicy', 'Spelers'], ['6 na 6', '6 tegen 6'], ['8 na 8', '8 tegen 8']],
        [['Bramka', 'Doel'], ['5 × 2 m', '5 × 2 m'], ['5 × 2 m', '5 × 2 m']],
        [['Piłka', 'Bal'], ['nr 4, 290 g', 'maat 4, 290 g'], ['nr 5 lekka, 320 g', 'maat 5 licht, 320 g']],
        [['Czas', 'Speeltijd'], ['2 × 25 min', '2 × 25 min'], ['2 × 30 min', '2 × 30 min']],
        [['Aut', 'Uitbal'], ['wprowadzenie piłki nogą*', 'indribbelen*'], ['wprowadzenie piłki nogą', 'indribbelen']],
        [['Bramkarz łapie', 'Keeper mag pakken'], ['do 7 m od linii bramkowej', 'tot 7 m van de achterlijn'], ['w polu oznaczonym pachołkami', 'in het gebied tussen de pionnen']],
        [['Podanie nogą od kolegi', 'Terugspeelbal'], ['nie wolno łapać', 'niet oppakken'], ['nie wolno łapać', 'niet oppakken']]]
    }
  };
  // ---- 12-week plan: three worlds of four weeks, the 4th is lighter and ends with a boss test
  const PLAN = [
    { th: 'stance', th2: 'coord', goal: ['Łapię piłkę pewnie, chwytem „W”.', 'Ik vang de bal zeker met de W-greep.'] },
    { th: 'feet', th2: 'coord', goal: ['Ruszam się szybko i nie krzyżuję nóg.', 'Ik beweeg snel en kruis mijn voeten niet.'] },
    { th: 'low', th2: 'balance', goal: ['Zgarniam piłki po ziemi bez dziury między nogami.', 'Ik pak lage ballen zonder gat tussen mijn benen.'] },
    { boss: 1, goal: ['Lżejszy tydzień. Sprawdzam, co już umiem.', 'Rustigere week. Ik test wat ik al kan.'] },
    { th: 'dive', th2: 'core', goal: ['Padam na bok miękko i bez strachu.', 'Ik val zacht op mijn zij en zonder angst.'] },
    { th: 'angle', th2: 'talk', goal: ['Wiem, gdzie stać, żeby bramka była mała.', 'Ik weet waar ik moet staan om het doel klein te maken.'] },
    { th: 'high', th2: 'speed', goal: ['Łapię wysokie piłki w najwyższym punkcie.', 'Ik vang hoge ballen op het hoogste punt.'] },
    { boss: 2, goal: ['Lżejszy tydzień. Porównuję się z testem startowym.', 'Rustigere week. Ik vergelijk met mijn starttest.'] },
    { th: 'one', th2: 'talk', goal: ['Wychodzę odważnie i zatrzymuję się na czas.', 'Ik kom dapper uit en stop op tijd.'] },
    { th: 'kick', th2: 'games', goal: ['Zaczynam akcję celnym wyrzutem lub podaniem.', 'Ik begin de aanval met een zuivere worp of pass.'] },
    { th: 'react', th2: 'coord', goal: ['Reaguję szybko, także na drugą piłkę.', 'Ik reageer snel, ook op de tweede bal.'] },
    { boss: 3, goal: ['Finał! Duży test i nowy cykl.', 'Finale! Grote test en een nieuwe cyclus.'] }
  ];
  const WORLDS = [['Świat 1: Podstawy', 'Wereld 1: De basis'], ['Świat 2: Akcja', 'Wereld 2: Actie'], ['Świat 3: Mecz', 'Wereld 3: De wedstrijd']];

  // ---- Tests (same ones before the cycle and every week). kd: time (count yourself), hits (tap each throw), tries (best of three), legs (stopwatch per leg), pad (on screen)
  const fr = id => X.find(e => e.id === id);
  // Real films on YouTube, picked by title and description. k = what they show, l = language
  const FILMS = [
    { id: 'kTKb5DuX7q4', l: 'pl', k: ['stance', 'high'], t: 'Piłkarski Elementarz #3: Technika chwytu' },
    { id: 'bKTLyAT47Tk', l: 'pl', k: ['stance'], t: 'Extra Time: nauka prawidłowej postawy bramkarskiej z Andrzejem Dawidziukiem' },
    { id: 'dEjisusxePk', l: 'pl', k: ['dive', 'low', 'coord'], t: 'Trening bramkarski dzieci U-10 w Osowcu (koordynacja, chwyt, technika padu)' },
    { id: 'z6GXSqTCaZg', l: 'pl', k: ['dive', 'low', 'feet'], t: 'Grupowy trening bramkarski U-11, 12, 13' },
    { id: '1U3Bmx3MUhw', l: 'pl', k: ['react'], t: 'TURBO FA: ćwiczenia poprawiające refleks i chwyt dla najmłodszych' },
    { id: '6hNKR7vJ7DE', l: 'pl', k: ['feet', 'coord', 'react'], t: 'Trening bramkarski z rebounderem i drabinką koordynacyjną, klasa 6' },
    { id: 'edCBLzbXVAc', l: 'pl', k: ['legs', 'core', 'arms', 'balance', 'speed'], t: 'Trening ogólnorozwojowy dla dzieci 9-10 lat' },
    { id: 'VMd6qF62zEY', l: 'pl', k: ['core', 'coord'], t: 'Ćwiczenia ogólnorozwojowe z piłką dla dzieci' },
    { id: 'ydpr_f2Rsyg', l: 'nl', k: ['stance', 'high'], t: 'Drie vangtechnieken die je als keeper niet mag missen!' },
    { id: 'LOuM82DTFhs', l: 'nl', k: ['dive', 'low'], t: 'Keeperstraining Dirk Demol, KVK Ninove U8/U9 (laag vallen naar de bal)' },
    { id: 'kKHvIZDI6hQ', l: 'nl', k: ['feet', 'angle', 'dive', 'coord'], t: 'ADO Den Haag U-11 keeperstraining, Arben Kasolli' },
    { id: '8s_n5Enev84', l: 'nl', k: ['one', 'dive'], t: 'Professionele keeperstraining voor kinderen (instappen en insnijden)' },
    { id: '8JWoafaXtN0', l: 'en', k: ['dive'], t: 'Goalkeeper Diving Progression, Youth Keepers' },
    { id: 'lshxX3S9ShU', l: 'en', k: ['feet', 'angle'], t: '7 Goalkeeper Footwork Drills You Can Practice at Home' }
  ];
  const TESTS = [
    { id: 'catch', kd: 'time', th: 'stance', secs: 30, max: 60, ex: 'toss', nm: ['Chwyty w 30 sekund', 'Vangen in 30 seconden'], u: ['chwytów', 'keer gevangen'], chk: ['pewny chwyt', 'goed vangen'],
      how: ['Stań prosto z piłką w obu rękach.|Podrzuć ją wyżej niż głowa i złap oburącz.|Powtarzaj, aż usłyszysz sygnał końca.', 'Sta rechtop met de bal in twee handen.|Gooi de bal hoger dan je hoofd en vang hem met twee handen.|Ga door tot je de eindtoon hoort.'],
      ok: ['Piłka leci wyżej niż głowa i łapiesz ją dwiema rękami.', 'De bal gaat hoger dan je hoofd en je vangt hem met twee handen.'], no: ['Piłka spada na ziemię albo rzut jest za niski.', 'De bal valt op de grond of je gooit te laag.'],
      cnt: ['Licz udane chwyty', 'Tel elke goede vangst'], q: ['Ile było udanych chwytów?', 'Hoe vaak heb je goed gevangen?'] },
    { id: 'feet', kd: 'time', th: 'feet', secs: 20, max: 60, ex: 'shuffle', dia: 1, nm: ['Szybkie nogi, 20 sekund', 'Snelle voeten, 20 seconden'], u: ['dotknięć', 'keer getikt'], chk: ['szybkie nogi', 'snelle voeten'],
      how: ['Połóż dwa buty 3 metry od siebie i stań przy jednym.|Przesuwaj się bokiem do drugiego buta i dotknij go ręką.|Wracaj tak samo. Powtarzaj, aż usłyszysz sygnał końca.', 'Leg twee schoenen 3 meter uit elkaar en ga bij één schoen staan.|Schuif zijwaarts naar de andere schoen en tik hem aan met je hand.|Ga zo terug. Ga door tot je de eindtoon hoort.'],
      ok: ['Ręka dotyka buta. Każde dotknięcie to 1 punkt.', 'Je hand raakt de schoen. Elke tik is 1 punt.'], no: ['Ręka nie sięga buta albo nogi się krzyżują.', 'Je hand raakt de schoen niet of je kruist je voeten.'],
      cnt: ['Licz dotknięcia butów', 'Tel elke tik op een schoen'], q: ['Ile razy ręka dotknęła buta?', 'Hoe vaak tikte je een schoen aan?'] },
    { id: 'aim', kd: 'hits', th: 'kick', max: 10, ex: 'rollout', dia: 1, nm: ['Celny wyrzut', 'Zuiver uitrollen'], u: ['z 10', 'van de 10'], chk: ['celność', 'zuiver mikken'],
      how: ['Połóż dwa buty 50 cm od siebie. To twoja bramka.|Odejdź od niej na 5 metrów.|Potocz piłkę ręką po ziemi, tak żeby przejechała między butami.|Zrób to 10 razy. Po każdym rzucie dotknij „Trafiony” albo „Obok”.', 'Leg twee schoenen 50 cm uit elkaar. Dat is je doel.|Ga er 5 meter vandaan staan.|Rol de bal met je hand over de grond tussen de schoenen door.|Doe dit 10 keer. Tik na elke worp op „Raak” of „Mis”.'],
      ok: ['Piłka przejeżdża między butami, nawet gdy dotknie buta.', 'De bal rolt tussen de schoenen door, ook als hij een schoen raakt.'], no: ['Piłka mija bramkę albo zatrzymuje się przed nią.', 'De bal gaat ernaast of stopt voor het doel.'],
      q: ['Twoje trafienia', 'Jouw treffers'] },
    { id: 'jump', kd: 'tries', th: 'legs', max: 300, ex: 'longjump', dia: 1, nm: ['Skok w dal z miejsca', 'Verspringen uit stand'], u: ['cm', 'cm'], chk: ['silne nogi', 'sterke benen'],
      how: ['Naklej taśmę albo narysuj linię kredą. Stań palcami tuż za nią.|Zamachnij się rękami i skocz obiema nogami jak najdalej.|Wyląduj na obu stopach i nie ruszaj się.|Zmierzcie od linii do pięty, która jest bliżej. Masz 3 skoki.', 'Plak tape of teken een lijn met krijt. Ga met je tenen vlak achter de lijn staan.|Zwaai met je armen en spring met twee voeten zo ver mogelijk.|Land op twee voeten en sta stil.|Meet van de lijn tot de hiel die het dichtst bij de lijn is. Je hebt 3 sprongen.'],
      ok: ['Lądujesz na obu stopach i stoisz pewnie.', 'Je landt op twee voeten en blijft staan.'], no: ['Przewracasz się, podpierasz ręką albo nadeptujesz linię.', 'Je valt, steunt met je hand of staat op de lijn.'],
      safe: ['Skacz w butach. Nie skacz na mokrym ani śliskim.', 'Houd je schoenen aan. Spring niet op een natte of gladde vloer.'], q: ['Wpisz swoje skoki', 'Vul je sprongen in'] },
    { id: 'balance', kd: 'legs', th: 'balance', secs: 60, up: 1, max: 60, ex: 'stork', fig: { ms: 1500, fr: [[{ t1: 72, k1: 84, a: 4, o: 46, e: 62, r: -18 }], [{ t1: 72, k1: 84, a: 4, o: 46, e: 62, w: 5, r: -18 }]] }, fig2: { ms: 1500, fr: [[{ t2: 72, k2: 84, a: 4, o: 46, e: 62, r: 18 }], [{ t2: 72, k2: 84, a: 4, o: 46, e: 62, w: -5, r: 18 }]] }, nm: ['Bocian z zamkniętymi oczami', 'Ooievaar met ogen dicht'], u: ['s', 's'], chk: ['równowaga', 'evenwicht'],
      how: ['Stań na lewej nodze. Ręce połóż na biodrach.|Zamknij oczy, gdy usłyszysz sygnał startu.|Stój jak najdłużej, najwięcej 60 sekund.|Potem zrób to samo na prawej nodze.', 'Ga op je linkerbeen staan met je handen in je zij.|Doe je ogen dicht als je de starttoon hoort.|Blijf zo lang mogelijk staan, hoogstens 60 seconden.|Doe daarna hetzelfde op je rechterbeen.'],
      ok: ['Stoisz na jednej nodze i masz zamknięte oczy.', 'Je staat op één been met je ogen dicht.'], no: ['Druga noga dotyka ziemi, otwierasz oczy albo zdejmujesz ręce z bioder. Wtedy: stop.', 'Je andere voet raakt de grond, je ogen gaan open of je handen gaan uit je zij. Dan: stop.'],
      safe: ['Niech ktoś stoi obok. Odsuń się od mebli i ścian.', 'Laat iemand naast je staan. Blijf weg van meubels en muren.'], cnt: ['Dotknij STOP, gdy noga dotknie ziemi', 'Tik op STOP als de voet de grond raakt'], q: ['Twój czas', 'Jouw tijd'] },
    { id: 'reflex', kd: 'pad', th: 'react', low: 1, max: 1500, game: 1, ex: 'dropcatch', dia: 1, nm: ['Refleks na ekranie', 'Reflex op het scherm'], u: ['ms', 'ms'], chk: ['refleks', 'snel reageren'],
      how: ['Usiądź i połóż telefon przed sobą.|Dotknij dużego pola i czekaj.|Gdy pojawi się piłka, dotknij jej jak najszybciej.|Zrób to 5 razy. Wynik policzy się sam.', 'Ga zitten en leg de telefoon voor je neer.|Tik op het grote vlak en wacht.|Verschijnt de bal? Tik er zo snel mogelijk op.|Doe dit 5 keer. De score wordt vanzelf berekend.'],
      ok: ['Dotykasz dopiero wtedy, gdy widzisz piłkę.', 'Je tikt pas als je de bal ziet.'], no: ['Dotykasz za wcześnie. Wtedy powtarzasz tę próbę.', 'Je tikt te vroeg. Dan doe je die poging opnieuw.'], q: ['Twój refleks', 'Jouw reflex'] }
  ];
  const WARM = ['knees', 'jacks', 'round', 'hips', 'worm', 'toss']; // three minutes before the tests

  // ---- Shop. Prices are paid with coins from training only.
  const SHOP = [
    ['shirt', ['Koszulka', 'Shirt'], [
      ['orange', 0, { c: '#ff7a1a', d: '#ffffff' }, ['Pomarańczowa', 'Oranje']], ['redwhite', 0, { c: '#ffffff', d: '#dc143c' }, ['Biało-czerwona', 'Wit-rood']],
      ['lemon', 60, { c: '#ffd91a', d: '#1c2b3a' }, ['Cytrynowa', 'Citroen']], ['mint', 60, { c: '#2fd3a0', d: '#0d3b36' }, ['Miętowa', 'Mint']],
      ['violet', 90, { c: '#8a4bff', d: '#ffe14d' }, ['Fioletowa', 'Paars']], ['shadow', 140, { c: '#20262e', d: '#5dff8f' }, ['Cień', 'Schaduw']],
      ['lava', 180, { c: '#c81e1e', d: '#ffb300', k: 'lava' }, ['Lawa', 'Lava']], ['gold', 320, { c: '#f2b705', d: '#fff3b0', k: 'lava' }, ['Złota', 'Goud']]]],
    ['glove', ['Rękawice', 'Handschoenen'], [
      ['white', 0, { c: '#f4f6f8' }, ['Białe', 'Wit']], ['red', 40, { c: '#e5322d' }, ['Czerwone', 'Rood']], ['blue', 40, { c: '#1f7ae0' }, ['Niebieskie', 'Blauw']],
      ['lime', 70, { c: '#9be321' }, ['Limonkowe', 'Limoen']], ['diamond', 220, { c: '#6ff0ee' }, ['Diamentowe', 'Diamant']], ['goldg', 260, { c: '#f2b705' }, ['Złote', 'Goud']]]],
    ['hat', ['Na głowę', 'Op je hoofd'], [
      ['none', 0, {}, ['Nic', 'Niets']], ['cap', 50, { c: '#1f7ae0' }, ['Czapka', 'Pet']], ['band', 40, { c: '#e5322d' }, ['Opaska', 'Hoofdband']],
      ['beanie', 60, { c: '#2fae5a' }, ['Zimowa czapka', 'Muts']], ['cat', 130, { c: '#33363d' }, ['Kocie uszy', 'Kattenoren']],
      ['robot', 170, { c: '#aeb8c2' }, ['Antena robota', 'Robotantenne']], ['crown', 350, { c: '#f2b705' }, ['Korona', 'Kroon']]]],
    ['ball', ['Piłka', 'Bal'], [
      ['classic', 0, { c: '#ffffff', d: '#1c2b3a' }, ['Klasyczna', 'Klassiek']], ['fire', 50, { c: '#ff7a1a', d: '#7a1f00' }, ['Ognista', 'Vuur']],
      ['ice', 50, { c: '#bdf3ff', d: '#1f7ae0' }, ['Lodowa', 'IJs']], ['cube', 160, { c: '#ffffff', d: '#1c2b3a', cube: 1 }, ['Kwadratowa', 'Vierkant']]]],
    ['pet', ['Zwierzak', 'Dier'], [
      ['none', 0, {}, ['Nic', 'Niets']], ['duck', 180, { c: '#ffd91a' }, ['Kaczka', 'Eend']], ['dog', 240, { c: '#b9783f' }, ['Pies', 'Hond']], ['dragon', 400, { c: '#35b56a' }, ['Smok', 'Draak']]]]
  ];
  const FREE = {
    skin: ['#f6d3b3', '#e8b48a', '#c98f5f', '#94613a', '#5f3d26'],
    hairc: ['#2a1c14', '#6b4426', '#d9a441', '#b8481f', '#8f9aa5', '#2f6fe0'],
    hair: ['short', 'long', 'spiky', 'none'], face: ['smile', 'focus', 'wow']
  };
  window.GK = { P, X, SK, TH, FILMS, TYPES, MATCH, PLAN, WORLDS, TESTS, WARM, SHOP, FREE, ex: fr };
})();
