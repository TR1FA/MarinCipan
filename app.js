'use strict';
const VERZIJA = '1.4';
const KAT = { torte: 'Torte', kolaci: 'Kolači', sitni: 'Sitni kolači', pite: 'Pite i testa', krem: 'Kremovi i deserti' };
const OZN = { novo: 'Novo', 'iz sveta': 'Iz sveta', 'bez pečenja': 'Bez pečenja', posno: 'Posno', brzo: 'Brzo', slava: 'Za slavu', 'rođendan': 'Za rođendan', 'dečji': 'Za decu', 'čokolada': 'Čokolada', 'voće': 'Voće', leto: 'Za leto', 'bez glutena': 'Bez glutena' };
const BOJE = { bis: '#EBCB86', kak: '#5F3A25', ora: '#A5743F', cok: '#38190F', van: '#F9EAB9', bel: '#FFFFFF', mal: '#D2436A', vis: '#8A1737', kaj: '#F0A040', kar: '#C27A2C', pis: '#93B25A', kok: '#FBF8EE', kek: '#CFA468' };
const TEZ = ['', 'Lako', 'Srednje', 'Zahtevno'];
const JED = { kom: ['kom', 'kom', 'kom'], 'kašika': ['kašika', 'kašike', 'kašika'], 'kašičica': ['kašičica', 'kašičice', 'kašičica'], kesica: ['kesica', 'kesice', 'kesica'], prstohvat: ['prstohvat', 'prstohvata', 'prstohvata'], pakovanje: ['pakovanje', 'pakovanja', 'pakovanja'], list: ['list', 'lista', 'listova'], g: ['g', 'g', 'g'], ml: ['ml', 'ml', 'ml'] };
const PORC = { sitni: ['komad', 'komada', 'komada'], krem: ['porcija', 'porcije', 'porcija'], x: ['parče', 'parčeta', 'parčadi'] };

/* ---------- pomoćno ---------- */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oblik = (n, o) => { if (!Number.isInteger(n)) return o[1]; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? o[0] : a > 1 && a < 5 && (b < 12 || b > 14) ? o[1] : o[2]; };
const golo = s => s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const vreme = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
function broj(x) {
  const c = Math.floor(x + 1e-9), o = x - c, r = [[.25, '¼'], [.5, '½'], [.75, '¾']].find(q => Math.abs(q[0] - o) < .01);
  return r ? (c || '') + r[1] : String(Math.round(x * 100) / 100).replace('.', ',');
}
function zaokruzi(n, u) {
  if (u === 'g' || u === 'ml') return n >= 100 ? Math.round(n / 5) * 5 : n >= 20 ? Math.round(n) : Math.max(.5, Math.round(n * 2) / 2);
  if (u === 'kom' || u === 'pakovanje' || u === 'list') return Math.max(.5, Math.round(n * 2) / 2);
  return Math.max(.25, Math.round(n * 4) / 4);
}
function kol(n, u) {
  if (n == null) return '';
  n = zaokruzi(n, u);
  if (u === 'g' && n >= 1000) return broj(n / 1000) + ' kg';
  if (u === 'ml' && n >= 1000) return broj(n / 1000) + ' l';
  return broj(n) + (u ? ' ' + (JED[u] ? oblik(n, JED[u]) : u) : '');
}
let tt; function poruka(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---------- podaci na telefonu ---------- */
const KLJUC = 'maricipan';
const S = Object.assign({ srce: [], lista: [], kupljeno: {}, dodato: [], beleske: {}, moji: [], mera: {} }, (() => { try { return JSON.parse(localStorage.getItem(KLJUC)) || {}; } catch { return {}; } })());
function cuvaj() { try { localStorage.setItem(KLJUC, JSON.stringify(S)); } catch { poruka('Telefon nema mesta za čuvanje.'); } znacka(); }
const baza = new Promise((ok, ne) => { const r = indexedDB.open('maricipan', 1); r.onupgradeneeded = () => r.result.createObjectStore('slike', { keyPath: 'id' }).createIndex('r', 'r'); r.onsuccess = () => ok(r.result); r.onerror = () => ne(r.error); });
baza.catch(() => {});
const uBazi = async (nacin, f) => { const d = await baza; return new Promise((ok, ne) => { const t = d.transaction('slike', nacin), q = f(t.objectStore('slike')); t.oncomplete = () => ok(q.result); t.onerror = () => ne(t.error); t.onabort = () => ne(t.error); }); };
const slikeZa = r => uBazi('readonly', s => s.index('r').getAll(r)).catch(() => []);
let naslovne = {};
async function ucitajNaslovne() { try { for (const s of await uBazi('readonly', s => s.getAll())) naslovne[s.r] = s.d; } catch { } }
async function smanji(fajl) {
  const b = await createImageBitmap(fajl, { imageOrientation: 'from-image' }), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82);
}
async function dodajSliku(r, fajl) { const d = await smanji(fajl); await uBazi('readwrite', s => s.put({ id: r + '-' + Date.now(), r, d })); naslovne[r] = d; }

const svi = () => [...S.moji, ...RECEPTI];
const nadji = id => svi().find(r => r.id === id);
const porc = r => PORC[r.k] || PORC.x;
const imaSrce = id => S.srce.includes(id);

/* ---------- presek torte ---------- */
const presek = r => { const l = r.l || [['bis'], ['van'], ['bis']]; return `<div class="presek${l.length > 7 ? ' mnogo' : ''}">${l.map(q => `<i style="background:${BOJE[q[0]]}"></i>`).join('')}</div>`; };
const crtez = r => { const l = (r.l || []).length > 7; return `<div class="crtez${l ? ' mnogo' : ''}" role="img" aria-label="Crtež preseka: ${esc(r.n)}">${presek(r)}</div>`; };
function foto(r, velika) {
  const moja = !r.f && naslovne[r.id];
  if (moja) return `<img src="${moja}" alt="${esc(r.n)}">`;
  if (!r.f) return crtez(r);
  return `<img src="img/${velika ? '' : 'm/'}${r.id}.webp" alt="${esc(r.n)}"${velika ? '' : ' loading="lazy"'}>`;
}
const SRCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15.200 4 9.400A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.200C20 15.200 12 20 12 20z"/></svg>';
const kartica = r => `<article class="kart"><a href="#/r/${r.id}"><div class="sl">${foto(r)}</div><h3>${esc(r.n)}</h3><p>${vreme(r.tp + r.tr)}, ${TEZ[r.w].toLowerCase()}</p></a><button class="srce" data-srce="${r.id}" aria-pressed="${imaSrce(r.id)}" aria-label="Omiljeno: ${esc(r.n)}">${SRCE}</button></article>`;

/* ---------- početna ---------- */
const F = { k: '', o: '', q: '' }; let skrol = 0;
function filtrirani() {
  const q = golo(F.q.trim()).split(/\s+/).filter(Boolean);
  return [...S.moji, ...RECEPTI.filter(r => r.f), ...RECEPTI.filter(r => !r.f)].filter(r => {
    if (F.k && r.k !== F.k || F.o && !r.t.includes(F.o)) return false;
    if (!q.length) return true;
    r._t ??= golo([r.n, KAT[r.k], ...r.t, ...r.s.flatMap(s => s[1].map(i => i[2]))].join(' '));
    return q.every(w => r._t.includes(w));
  });
}
function pocetna() {
  const slikani = RECEPTI.filter(r => r.f && r.k === 'torte'), dan = slikani.length ? slikani[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % slikani.length] : null;
  $('#app').innerHTML = `<header class="vrh"><h1 class="znak">MarinCipan</h1><p>Torte i kolači iz Marijine sveske</p></header>
<div class="trazi"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg><input id="q" type="search" placeholder="Naziv ili namirnica, npr. višnje" aria-label="Pretraga recepata" value="${esc(F.q)}" autocomplete="off"></div>
<div class="red kat">${[['', 'Sve'], ...Object.entries(KAT)].map(([k, n]) => `<button data-k="${k}" aria-pressed="${F.k === k}">${n}</button>`).join('')}</div>
<div class="red ozn">${Object.entries(OZN).map(([k, n]) => `<button class="cip" data-o="${k}" aria-pressed="${F.o === k}">${n}</button>`).join('')}</div>
<div id="dan">${dan ? `<a class="dan" href="#/r/${dan.id}"><img src="img/${dan.id}.webp" alt=""><div><h2>${esc(dan.n)}</h2><p>Današnji predlog</p></div></a>` : ''}</div><div id="mreza"></div>`;
  mreza();
  $('#q').oninput = e => { F.q = e.target.value; mreza(); };
}
function mreza() {
  const l = filtrirani(); $('#dan').hidden = !!(F.k || F.o || F.q.trim());
  $('#mreza').innerHTML = l.length ? `<section class="mreza">${l.map(kartica).join('')}</section>` : `<div class="prazno"><h2>Nema takvog recepta</h2><p>Probajte sa manje reči ili uklonite filtere.</p><button class="dug s" data-ocisti>Prikaži sve recepte</button></div>`;
}

/* ---------- recept ---------- */
const precnik = r => { const m = /^(?:dva kalupa|kalup|obruč|krug)(?: za tart)? (\d+) cm$/.exec(r.o || ''); return m && (r.k === 'torte' || r.k === 'kolaci') ? +m[1] : 0; };
const mera = id => S.mera[id] || 1;
const sastojci = (r, f) => r.s.map(([n, l]) => `<h3>${esc(n)}</h3><ul class="sas">${l.map(i => `<li><b>${kol(i[0] == null ? null : i[0] * f, i[1])}</b><span>${esc(i[2])}${i[3] ? `<small>${esc(i[3])}</small>` : ''}</span></li>`).join('')}</ul>`).join('');
async function recept(id) {
  const r = nadji(id); if (!r) { location.hash = '#/'; return; }
  const f = mera(id), d0 = precnik(r), kom = Math.max(1, Math.round(r.p * f)), nal = S.lista.find(x => x.id === id), ima = {};
  const leg = (r.l || []).filter(q => !ima[q.join()] && (ima[q.join()] = 1)).reverse();
  $('#app').innerHTML = `<div class="slika">${foto(r, true)}
<a class="okr l" href="#/" data-nazad aria-label="Nazad"><svg viewBox="0 0 24 24"><path d="m14.500 5-7 7 7 7"/></svg></a>
<button class="okr d2" data-podeli="${id}" aria-label="Podeli recept"><svg viewBox="0 0 24 24"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6"/></svg></button>
<button class="okr d" data-srce="${id}" aria-pressed="${imaSrce(id)}" aria-label="Omiljeno">${SRCE}</button></div>
<article class="list"><h1>${esc(r.n)}</h1><p class="op">${esc(r.d || '')}</p>
<dl class="cinj"><div><dt>Priprema</dt><dd>${vreme(r.tp)}</dd></div><div><dt>${r.tr ? 'Pečenje ili kuvanje' : 'Pečenje'}</dt><dd>${r.tr ? vreme(r.tr) : 'Bez pečenja'}</dd></div><div><dt>Hlađenje i odmaranje</dt><dd>${r.th ? vreme(r.th) : 'Nije potrebno'}</dd></div><div><dt>Težina</dt><dd>${TEZ[r.w]}</dd></div>${r.o ? `<div><dt>Posuda</dt><dd>${esc(r.o)}</dd></div>` : ''}</dl>
${r.l && r.l.length > 1 ? `<section class="odel"><h2>Presek</h2><div class="ps">${presek(r)}<ul>${leg.map(q => `<li><i style="background:${BOJE[q[0]]}"></i>${esc(q[1])}</li>`).join('')}</ul></div></section>` : ''}
<section class="odel"><h2>Namirnice</h2><div class="mera"><span>Za <b>${kom}</b> ${oblik(kom, porc(r))}</span><div class="kor"><button data-mera="-1" aria-label="Manje">−</button><button data-mera="1" aria-label="Više">+</button></div></div>
${d0 ? `<div class="kalup"><span class="tiho">Kalup</span><div class="red">${[18, 20, 22, 24, 26, 28].concat([18, 20, 22, 24, 26, 28].includes(d0) ? [] : d0).sort((a, b) => a - b).map(d => `<button class="cip" data-d="${d}" aria-pressed="${Math.abs(f - (d / d0) ** 2) < .001}">${d} cm</button>`).join('')}</div></div>` : ''}
${sastojci(r, f)}${f !== 1 ? `<p class="nap">Količine su preračunate. Brojevi u postupku važe za osnovnu meru, ${r.p} ${oblik(r.p, porc(r))}. Pečenje proverite čačkalicom, jer se vreme menja sa veličinom.</p>` : ''}</section>
<section class="odel"><h2>Postupak</h2><ol class="kor2">${r.c.map(c => `<li><span>${esc(c)}</span></li>`).join('')}</ol>${r.b ? `<div class="savet"><h2>Savet</h2><p>${esc(r.b)}</p></div>` : ''}</section>
<section class="odel"><h2>Moje fotografije</h2><p class="tiho">Slikajte svoju tortu. Fotografija ostaje samo na ovom telefonu.</p><div class="moje" id="moje"></div><label class="dug s" style="margin-top:12px;cursor:pointer">Dodaj fotografiju<input type="file" accept="image/*" id="slika" hidden></label></section>
<section class="odel"><h2>Beleška</h2><textarea id="bel" aria-label="Beleška uz recept" placeholder="Na primer: manje šećera, peći 5 minuta duže">${esc(S.beleske[id] || '')}</textarea></section>
<div class="izvor">${r.i ? `<span>Sastojci prema receptu sa <a href="${esc(r.i)}" target="_blank" rel="noopener">${esc(new URL(r.i).hostname)}</a></span>` : ''}${r.f ? `<span>Fotografija: ${esc(r.f[0] || 'nepoznat autor')}, ${esc(r.f[1])}, <a href="${esc(r.f[2])}" target="_blank" rel="noopener">${esc(new URL(r.f[2]).hostname.replace(/^(www|commons)\./, ''))}</a>, isečeno</span>` : ''}${r.moj ? `<button class="dug s" data-izmeni="${id}">Izmeni recept</button><button class="dug s" data-obrisi="${id}">Obriši recept</button>` : ''}</div>
<div class="dole"><button class="dug s" data-lista="${id}">${nal ? (nal.f === f ? 'Na listi je, ukloni' : 'Promeni meru na listi') : 'Dodaj u nabavku'}</button><button class="dug" data-kuvaj="${id}">Počni da praviš</button></div></article>`;
  $('#bel').oninput = e => { if (e.target.value.trim()) S.beleske[id] = e.target.value; else delete S.beleske[id]; cuvaj(); };
  $('#slika').onchange = async e => { const x = e.target.files[0]; if (!x) return; try { await dodajSliku(id, x); poruka('Fotografija je sačuvana.'); moje(id); } catch { poruka('Ova slika ne može da se otvori. Probajte drugu.'); } };
  moje(id);
}
async function moje(id) { const l = await slikeZa(id), e = $('#moje'); if (e) e.innerHTML = l.map(s => `<div><img src="${s.d}" alt="Moja fotografija"><button data-brisi="${s.id}" data-r="${id}" aria-label="Obriši fotografiju">×</button></div>`).join(''); }

/* ---------- nabavka ---------- */
const ODELJENJA = [
  ['Voće', /^(jagode|maline|višnje|trešnje|šljive|kruške|bundeva|krompir|kesten|kandiran|kolutovi ananasa|sok od ananasa|borovnice|šumsko voće|kivi|banane|jabuke|limun$|sok od limuna|sok od pomorandže|sok od višanja|pomorandža|ananas|šargarepa|suvo grožđe|suvo voće|rabarbara|kajsije|ribizle|urme)/],
  ['Jaja i mlečno', /^(jaja|belanca|mleko$|maslac|kisela pavlaka|slatka pavlaka|krem sir|mladi sir|rikota|mleveno salo|maskarpone|jogurt|grčki jogurt|kondenzovano|svinjska mast|posni margarin|biljno mleko)/],
  ['Brašno, šećer i pečenje', /^(brašno|heljdino|šećer|krupni šećer|kokičasta|braon šećer|vanilin|prašak|soda|gustin|kakao|griz|prezle|pirinač|ovsene pahuljice|suvi kvasac|želatin|puding|posni puding|smesa za|šlag|posni šlag|mleko u prahu|preliv|kokos)/],
  ['Orasi i semenke', /^(orasi|lešnici|bademi|listići badema|pistaći|mleveni mak|pšenica|kikiriki|indijski orah|puter od badema)/],
  ['Čokolada, keks i kore', /(čokolad|keks|piškote|oblande|rozen|testo$|tanke kore|kadaif|bombone|krem od lešnika|marcipan|mlečni karamel)/],
  ['Začini, ulje i ostalo', /./]];
const ISTO = { 'mleveni orasi': 'orasi', 'seckani orasi': 'orasi', 'mleveni lešnici': 'lešnici', 'seckani lešnici': 'lešnici', 'mleveni bademi': 'bademi', 'seckani bademi': 'bademi' };
function spisak() {
  const m = {};
  for (const { id, f } of S.lista) {
    const r = nadji(id); if (!r) continue;
    for (const [, l] of r.s) for (const i of l) {
      let [n, u, ime, , x] = i; if (x || ime === 'voda') continue;
      if (n != null) n *= f;
      ime = ISTO[ime] || ime;
      if ((ime === 'ulje' || ime === 'mleko') && u === 'kašika') { n *= 15; u = 'ml'; }
      if (ime === 'prašak za pecivo' && u === 'g') { n /= 10; u = 'kesica'; }
      const e = m[ime] ??= { ime, k: {}, za: new Set() }; e.k[u || ''] = n == null ? null : (e.k[u || ''] || 0) + n; e.za.add(r.n);
    }
  }
  for (const e of Object.values(m)) e.t = Object.entries(e.k).filter(q => q[1] != null).map(([u, n]) => kol(['kom', 'kesica', 'pakovanje', 'list'].includes(u) ? Math.ceil(n - .01) : n, u)).join(' + ');
  const o = ODELJENJA.map(([n]) => [n, []]);
  for (const e of Object.values(m).sort((a, b) => a.ime.localeCompare(b.ime, 'sr-Latn'))) o[ODELJENJA.findIndex(q => q[1].test(e.ime))][1].push(e);
  return o.filter(q => q[1].length);
}
/* Kad se promeni potrebna količina, kvačica se skida jer možda treba dokupiti. */
const kupljeno = e => S.kupljeno[e.ime] === e.t;
const ostalo = () => spisak().flatMap(q => q[1]).filter(e => !kupljeno(e)).length + S.dodato.filter(d => !d.x).length;
function znacka() { const n = ostalo(), b = $('#broj'); b.hidden = !n; b.textContent = n; }
function nabavka() {
  const sp = spisak(), sve = sp.flatMap(q => q[1]).length + S.dodato.length, ost = ostalo();
  $('#app').innerHTML = `<div class="str"><h1>Lista za nabavku</h1>${sve ? `<p>${ost ? `Još ${ost} od ${sve}` : 'Sve je kupljeno. Može da se peče.'}</p><div class="napr"><i style="width:${100 - 100 * ost / sve}%"></i></div>` : ''}
${S.lista.length ? `<div class="birane">${S.lista.map(({ id, f }) => { const r = nadji(id); if (!r) return ''; const n = Math.max(1, Math.round(r.p * f)); return `<div class="bir"><div class="sl">${foto(r)}</div><div><a href="#/r/${id}">${esc(r.n)}</a><p>${n} ${oblik(n, porc(r))}</p></div><button class="x" data-skini="${id}" aria-label="Ukloni ${esc(r.n)}">×</button></div>`; }).join('')}</div>` : ''}
${sve ? '' : `<div class="prazno"><h2>Lista je prazna</h2><p>Otvorite recept i dodajte ga u nabavku. Namirnice iz više recepata se same sabiraju.</p><a class="dug" href="#/">Izaberi recept</a></div>`}
<div class="nab">${sp.map(([n, l]) => `<h2>${n}</h2>${l.map(e => `<label><input type="checkbox" data-kup="${esc(e.ime)}" data-kol="${esc(e.t)}"${kupljeno(e) ? ' checked' : ''}><span>${esc(e.ime)}${S.lista.length > 1 ? `<small>${esc([...e.za].join(', '))}</small>` : ''}</span><b>${e.t}</b></label>`).join('')}`).join('')}
${S.dodato.length ? `<h2>Moje stavke</h2>${S.dodato.map((d, i) => `<div class="st"><input type="checkbox" id="d${i}" data-dod="${i}"${d.x ? ' checked' : ''}><label for="d${i}" style="display:block;min-height:0;border:0">${esc(d.t)}</label><button class="x" data-dodx="${i}" aria-label="Obriši ${esc(d.t)}">×</button></div>`).join('')}` : ''}</div>
<form class="dodaj" id="dod"><input class="polje" name="t" placeholder="Dodaj još nešto, npr. svećice" aria-label="Nova stavka" autocomplete="off"><button class="dug s">Dodaj</button></form>
${sve ? `<div class="akc"><button class="dug w" data-posalji>Pošalji listu</button><button class="dug s w" data-isprazni>Isprazni listu</button></div>` : ''}</div>`;
}
const tekstListe = () => ['Lista za nabavku', ...S.lista.map(x => '• ' + nadji(x.id)?.n), ...spisak().map(([n, l]) => [n, l.filter(e => !kupljeno(e))]).filter(q => q[1].length).map(([n, l]) => `\n${n}\n` + l.map(e => `- ${e.ime}${e.t ? ', ' + e.t : ''}`).join('\n')), ...(S.dodato.some(d => !d.x) ? ['\nOstalo\n' + S.dodato.filter(d => !d.x).map(d => '- ' + d.t).join('\n')] : [])].join('\n');
async function podeli(t, n) {
  if (navigator.share) { try { await navigator.share({ title: n, text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t); poruka('Kopirano. Nalepite u poruku.'); } catch { poruka('Deljenje nije dostupno u ovom pregledaču.'); }
}

/* ---------- moja sveska ---------- */
function sveska() {
  const om = S.srce.map(nadji).filter(Boolean);
  $('#app').innerHTML = `<div class="str"><h1>Moja sveska</h1><p>Omiljeni i sopstveni recepti</p><div class="akc"><a class="dug w" href="#/novi">Upiši svoj recept</a></div></div>
${S.moji.length ? `<div class="str"><h2>Moji recepti</h2></div><section class="mreza">${S.moji.map(kartica).join('')}</section>` : ''}
${om.length ? `<div class="str"><h2>Omiljeni</h2></div><section class="mreza">${om.map(kartica).join('')}</section>` : `<div class="prazno"><h2>Još nema omiljenih</h2><p>Dodirnite srce na fotografiji recepta i naći ćete ga ovde.</p></div>`}
<div class="str"><h2>Rezervna kopija</h2><p class="tiho">Beleške, recepti i fotografije čuvaju se samo na ovom telefonu. Povremeno sačuvajte kopiju.</p><div class="akc"><button class="dug s" data-izvoz>Sačuvaj kopiju</button><label class="dug s" style="cursor:pointer">Vrati iz kopije<input type="file" id="uvoz" accept=".json,application/json" hidden></label></div>
<p class="izvor">MarinCipan ${VERZIJA}. Recepti su napisani za ovu aplikaciju. Izvor i autor fotografije navedeni su na dnu svakog recepta.</p></div>`;
  $('#uvoz').onchange = e => e.target.files[0] && uvoz(e.target.files[0]);
}
async function izvoz() {
  const sl = await uBazi('readonly', s => s.getAll()).catch(() => []), b = new File([JSON.stringify({ maricipan: 1, S, sl })], `MarinCipan kopija ${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [b] })) { try { await navigator.share({ files: [b] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = b.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const ispravanRecept = r => r && /^moj-\d+$/.test(r.id) && typeof r.n === 'string' && KAT[r.k] && [r.p, r.tp, r.tr, r.th].every(Number.isFinite) && TEZ[r.w] && Array.isArray(r.t) && Array.isArray(r.c) && Array.isArray(r.s) && r.s.every(s => Array.isArray(s) && Array.isArray(s[1]) && s[1].every(i => Array.isArray(i) && typeof i[2] === 'string' && (i[0] === null || Number.isFinite(i[0]))));
async function uvoz(f) {
  try {
    const j = JSON.parse(await f.text()); if (j.maricipan !== 1 || !j.S) throw 0;
    if (!confirm('Kopija će zameniti beleške, listu i sopstvene recepte na ovom telefonu. Nastaviti?')) return;
    const n = j.S, id = x => typeof x === 'string' && /^[a-z0-9-]+$/.test(x);
    S.moji = (n.moji || []).filter(ispravanRecept).map(({ id, n, k, p, o, tp, tr, th, w, t, s, c, d }) => ({ id, n, k, p, o: String(o || ''), tp, tr, th, w, t, s, c, d: String(d || ''), moj: 1 }));
    S.srce = (n.srce || []).filter(id); S.lista = (n.lista || []).filter(x => id(x?.id) && x.f > 0);
    S.dodato = (n.dodato || []).filter(d => typeof d?.t === 'string'); S.beleske = n.beleske || {}; S.kupljeno = n.kupljeno || {};
    S.mera = Object.fromEntries(Object.entries(n.mera || {}).filter(q => q[1] > 0));
    for (const s of j.sl || []) if (id(s.r) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(s.d)) await uBazi('readwrite', b => b.put({ id: s.r + '-' + String(s.id).replace(/\D/g, ''), r: s.r, d: s.d }));
    cuvaj(); await ucitajNaslovne(); poruka('Kopija je vraćena.'); sveska();
  } catch { poruka('Ovaj fajl nije kopija iz aplikacije MarinCipan.'); }
}
function citajRed(t) {
  const m = /^(\d+(?:[.,]\d+)?|\d+\/\d+)\s*(kg|g|gr|ml|dl|l|kom|kašik[aeu]|kašičic[aeu]|kesic[aeu]|prstohvata?|pakovanj[ae]|list(?:a|ova)?)?\.?\s+(.+)$/i.exec(t.trim());
  if (!m) return [null, '', t.trim()];
  let n = m[1].includes('/') ? m[1].split('/').reduce((a, b) => a / b) : +m[1].replace(',', '.'), u = (m[2] || 'kom').toLowerCase();
  if (!Number.isFinite(n)) return [null, '', t.trim()];
  if (u === 'kg') { n *= 1000; u = 'g'; } else if (u === 'l') { n *= 1000; u = 'ml'; } else if (u === 'dl') { n *= 100; u = 'ml'; } else if (u === 'gr') u = 'g';
  u = ({ 'kaši': 'kašika', kesi: 'kesica', prst: 'prstohvat', pako: 'pakovanje', list: 'list' })[u.slice(0, 4)] && (/^kašičic/.test(u) ? 'kašičica' : ({ 'kaši': 'kašika', kesi: 'kesica', prst: 'prstohvat', pako: 'pakovanje', list: 'list' })[u.slice(0, 4)]) || u;
  return [n, u, m[3].trim()];
}
function novi(id) {
  const r = id && S.moji.find(x => x.id === id), v = r || { n: '', d: '', k: 'torte', p: 12, tp: 60, tr: 30, th: 0, w: 1, o: '', s: [], c: [] };
  $('#app').innerHTML = `<div class="str"><h1>${r ? 'Izmena recepta' : 'Novi recept'}</h1><form class="nov" id="nov">
<label>Naziv<input class="polje" name="n" required maxlength="80" value="${esc(v.n)}"></label>
<label>Kratak opis<input class="polje" name="d" maxlength="200" value="${esc(v.d)}"></label>
<div class="dva"><label>Vrsta<select class="polje" name="k">${Object.entries(KAT).map(([k, n]) => `<option value="${k}"${k === v.k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Težina<select class="polje" name="w">${[1, 2, 3].map(w => `<option value="${w}"${w === v.w ? ' selected' : ''}>${TEZ[w]}</option>`).join('')}</select></label>
<label>Broj porcija<input class="polje" type="number" name="p" min="1" max="500" required value="${v.p}"></label><label>Posuda<input class="polje" name="o" placeholder="kalup 24 cm" value="${esc(v.o)}"></label>
<label>Priprema, min<input class="polje" type="number" name="tp" min="0" value="${v.tp}"></label><label>Pečenje, min<input class="polje" type="number" name="tr" min="0" value="${v.tr}"></label></div>
<label>Hlađenje, min<input class="polje" type="number" name="th" min="0" value="${v.th}"></label>
<label>Namirnice<span>Svaka u svom redu, količina napred: 200 g brašno</span><textarea name="s" rows="8" required>${esc(v.s.flatMap(s => s[1]).map(i => (i[0] == null ? '' : String(i[0]).replace('.', ',') + ' ' + i[1] + ' ') + i[2]).join('\n'))}</textarea></label>
<label>Postupak<span>Svaki korak u svom redu</span><textarea name="c" rows="8" required>${esc(v.c.join('\n'))}</textarea></label>
<label>Fotografija<input type="file" name="f" accept="image/*"></label><button class="dug w">Sačuvaj recept</button></form></div>`;
  $('#nov').onsubmit = async e => {
    e.preventDefault(); const q = new FormData(e.target), redovi = x => String(q.get(x)).split('\n').map(t => t.trim()).filter(Boolean), n = x => Math.max(0, Math.round(+q.get(x) || 0));
    const z = { id: r?.id || 'moj-' + Date.now(), n: q.get('n').trim(), d: q.get('d').trim(), k: q.get('k'), p: Math.max(1, n('p')), o: q.get('o').trim(), tp: n('tp'), tr: n('tr'), th: n('th'), w: +q.get('w'), t: n('tr') ? [] : ['bez pečenja'], s: [['Sastojci', redovi('s').map(citajRed)]], c: redovi('c'), moj: 1 };
    if (!z.n || !z.c.length || !z.s[0][1].length) { poruka('Upišite naziv, namirnice i postupak.'); return; }
    if (r) S.moji[S.moji.indexOf(r)] = z; else S.moji.unshift(z);
    cuvaj(); const f = q.get('f'); if (f?.size) try { await dodajSliku(z.id, f); } catch { poruka('Recept je sačuvan, ali slika ne može da se otvori.'); }
    location.hash = '#/r/' + z.id;
  };
}

/* ---------- uputstvo ---------- */
let instal = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instal = e; if (location.hash === '#/uputstvo') uputstvo(); });
addEventListener('appinstalled', () => { instal = null; poruka('MarinCipan je instaliran.'); if (location.hash === '#/uputstvo') uputstvo(); });
const instalirana = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const ZNAK = { deli: '<path d="M12 15V4m0 0L8 8m4-4 4 4M7 11H5v9h14v-9h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>', meni: '<g fill="#17382E" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>', kuca: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10.500 18h3"/>', veb: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17-5-5-5-12 0-17z"/>' };
const koraci = l => `<ol class="ink">${l.map(([z, t]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ZNAK[z]}</svg><span>${t}</span></li>`).join('')}</ol>`;
function uputstvo() {
  const ip = `<section class="odel"><h2>iPhone i iPad</h2>${koraci([['veb', 'Otvorite ovu stranicu u pregledaču <b>Safari</b>. Ako ste link dobili Viberom, prvo izaberite otvaranje u Safariju.'], ['deli', 'Dodirnite <b>Podeli</b>, kvadrat sa strelicom. Ako ga nema, nalazi se iza dugmeta sa tri tačke.'], ['plus', 'Spustite listu i izaberite <b>Dodaj na početni ekran</b>.'], ['kuca', 'Dodirnite <b>Dodaj</b>. Ubuduće otvarajte MarinCipan preko ikonice.']])}</section>`,
    an = `<section class="odel"><h2>Android</h2>${koraci([['veb', 'Otvorite ovu stranicu u pregledaču <b>Chrome</b>.'], ['meni', 'Dodirnite <b>meni</b> sa tri tačke, gore desno.'], ['plus', 'Izaberite <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni ekran</b>.'], ['kuca', 'Potvrdite. Ikonica se pojavi među aplikacijama.']])}</section>`;
  const p = [['Pronađite kolač', 'Na strani Recepti birajte vrstu, oznaku ili pišite u pretragu. Radi i po namirnici: upišite „višnje“ i videćete sve recepte sa višnjama.'],
    ['Prilagodite količinu', 'U receptu dugmad plus i minus menjaju broj parčadi. Kod okruglih torti možete da izaberete i prečnik svog kalupa. Namirnice se same preračunaju.'],
    ['Napravite listu za nabavku', 'Dodirnite „Dodaj u nabavku“ na svakom receptu koji pravite. Iste namirnice se sabiraju. U prodavnici štiklirajte kupljeno, a listu možete i da pošaljete Viberom.'],
    ['Pravite korak po korak', '„Počni da praviš“ prikazuje po jedan korak krupnim slovima. Ekran se ne gasi, a dugme „Meri“ odbrojava vreme pečenja. Zvono se čuje samo dok je aplikacija otvorena.'],
    ['Vodite svoju svesku', 'Srce čuva omiljene. U Mojoj svesci možete da upišete svoj recept, a uz svaki recept da dodate belešku i fotografiju.'],
    ['Sačuvajte kopiju', 'Sve što upišete ostaje samo na ovom telefonu. Kopiju pravite u Mojoj svesci, naročito pre promene telefona ili brisanja aplikacije.'],
    ['Crtež umesto fotografije', 'Neki recepti nemaju fotografiju, pa crtež prikazuje slojeve. Kada dodate svoju sliku, ona zauzme njegovo mesto.']];
  $('#app').innerHTML = `<div class="str"><h1>Uputstvo</h1><p>Instalacija i kako se koristi MarinCipan</p>
${instalirana() ? '<div class="savet"><h2>Aplikacija je instalirana</h2><p>Uputstvo ispod možete da pošaljete nekome ko je još nema.</p></div>' : instal ? '<div class="akc"><button class="dug w" data-instaliraj>Instaliraj na ovaj telefon</button></div>' : ''}
<div class="akc"><button class="dug s w" data-link>Pošalji link za aplikaciju</button></div>
${IOS ? ip + an : an + ip}
<section class="odel"><h2>Rad bez interneta</h2><p>Recepti rade i bez interneta. Fotografije se čuvaju tek kad ih prvi put otvorite, a ovde možete sve da preuzmete odjednom. Najbolje je preko bežične mreže.</p><div class="akc"><button class="dug s w" data-sveslike>Preuzmi sve fotografije</button></div></section>
<section class="odel"><h2>Kako se koristi</h2>${p.map(([n, t]) => `<details class="pit"><summary>${n}</summary><p>${t}</p></details>`).join('')}</section>
<section class="odel"><h2>Nove verzije</h2><p>Aplikacija se sama osveži kad je otvorite sa internetom. Ako i dalje vidite staru, potpuno je zatvorite i otvorite ponovo.</p><p class="nap">Ovo je verzija ${VERZIJA}, sa ${RECEPTI.length} recepata.</p></section></div>`;
}
async function sveSlike(b) {
  const l = RECEPTI.filter(r => r.f).flatMap(r => [`img/${r.id}.webp`, `img/m/${r.id}.webp`]); let n = 0, los = 0; b.disabled = true;
  const radi = async () => { while (l.length) { try { const o = await fetch(l.pop()); if (!o.ok) throw 0; await o.blob(); } catch { los++; } n++; b.textContent = `Preuzeto ${n} od ${uk}`; } }, uk = l.length;
  await Promise.all([radi(), radi(), radi(), radi()]); b.disabled = false; b.textContent = los ? 'Nije sve preuzeto, pokušaj ponovo' : 'Sve fotografije su preuzete';
}

/* ---------- kuvanje korak po korak ---------- */
let kuv = null, budan = null;
async function drziBudno() { try { budan = await navigator.wakeLock?.request('screen'); } catch { } }
document.addEventListener('visibilitychange', () => { if (kuv && document.visibilityState === 'visible') drziBudno(); });
function kuvaj(id) { kuv = { r: nadji(id), i: 0, s: false }; history.pushState({ kuv: 1 }, ''); document.body.classList.add('kuva'); drziBudno(); korak(); }
function zatvoriKuvanje() { kuv = null; $('.kuvaj')?.remove(); document.body.classList.remove('kuva'); budan?.release?.().catch?.(() => { }); budan = null; }
const vremena = t => [...t.matchAll(/(\d+)\s+(minut|sat)/g)].map(m => [+m[1] * (m[2] === 'sat' ? 60 : 1), kol2(+m[1], m[2])]).filter(q => q[0] <= 720);
const kol2 = (n, v) => n + ' ' + (v === 'sat' ? oblik(n, ['sat', 'sata', 'sati']) : oblik(n, ['minut', 'minuta', 'minuta']));
function korak() {
  const { r, i, s } = kuv, k = r.c[i], kraj = i === r.c.length - 1; let e = $('.kuvaj');
  if (!e) { e = document.createElement('section'); e.className = 'kuvaj'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Pravljenje: ' + r.n); document.body.append(e); }
  e.innerHTML = `<header><button data-kz>Zatvori</button><span>Korak ${i + 1} od ${r.c.length}</span><button data-ks>${s ? 'Postupak' : 'Namirnice'}</button></header><div class="presek">${r.c.map((_, j) => `<i class="${j <= i ? 'g' : ''}"></i>`).join('')}</div>
${s ? `<div class="tekst" style="display:block">${sastojci(r, mera(r.id))}</div>` : `<div class="tekst"><p class="k">${esc(k)}</p>${mera(r.id) !== 1 && /\d+ (g|ml|kaš|kom)/.test(k) ? '<p class="nap">Količina u ovom koraku je za osnovnu meru. Preračunatu pogledajte u namirnicama.</p>' : ''}<div class="tj">${vremena(k).map(([m, t]) => `<button data-taj="${m}">Meri ${t}</button>`).join('')}</div></div>`}
<footer><button data-kn="-1"${i ? '' : ' disabled'}>Nazad</button><button data-kn="1">${kraj ? 'Gotovo' : 'Sledeći korak'}</button></footer>`;
}
let zvuk, T = (() => { try { return JSON.parse(localStorage.getItem(KLJUC + '-t')) || []; } catch { return []; } })().filter(t => t.kraj > Date.now() - 36e5);
const cuvajT = () => { try { localStorage.setItem(KLJUC + '-t', JSON.stringify(T)); } catch { } };
function zvoni() { try { zvuk ??= new (window.AudioContext || window.webkitAudioContext)(); zvuk.resume(); for (let i = 0; i < 6; i++) { const o = zvuk.createOscillator(), g = zvuk.createGain(), t = zvuk.currentTime + i * .45; o.frequency.value = i % 2 ? 880 : 660; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g).connect(zvuk.destination); o.start(t); o.stop(t + .42); } } catch { } navigator.vibrate?.([400, 200, 400, 200, 400]); }
function meri(m, ime) { try { zvuk ??= new (window.AudioContext || window.webkitAudioContext)(); zvuk.resume(); } catch { } T.push({ kraj: Date.now() + m * 6e4, ime, z: 0 }); cuvajT(); otkucaj(); }
function otkucaj() {
  $('#tajmeri').innerHTML = T.map((t, i) => { const s = Math.max(0, Math.ceil((t.kraj - Date.now()) / 1000)); if (!s && !t.z) { t.z = 1; cuvajT(); zvoni(); } const h = Math.floor(s / 3600); return `<div class="taj${s ? '' : ' kraj'}"><b>${s ? (h ? h + ':' : '') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : 'Gotovo'}</b><span>${esc(t.ime)}</span><button class="x" data-tajx="${i}" aria-label="Zaustavi merenje">×</button></div>`; }).join('');
}
setInterval(() => T.length && otkucaj(), 1000);

/* ---------- dodiri ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a[data-nazad]'); if (!b) return; const d = b.dataset, id = /^#\/r\/(.+)/.exec(location.hash)?.[1];
  if ('nazad' in d) { if (istorija > 1) { e.preventDefault(); history.back(); } }
  else if (d.srce) { const i = S.srce.indexOf(d.srce); if (i < 0) S.srce.unshift(d.srce); else S.srce.splice(i, 1); cuvaj(); b.setAttribute('aria-pressed', i < 0); poruka(i < 0 ? 'Dodato u omiljene.' : 'Uklonjeno iz omiljenih.'); }
  else if ('k' in d) { F.k = d.k; $$('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); mreza(); }
  else if (d.o) { F.o = F.o === d.o ? '' : d.o; $$('[data-o]').forEach(x => x.setAttribute('aria-pressed', x.dataset.o === F.o)); mreza(); }
  else if ('ocisti' in d) { F.k = F.o = F.q = ''; pocetna(); }
  else if (d.mera || d.d) {
    const r = nadji(id); let f = d.d ? (d.d / precnik(r)) ** 2 : Math.max(1, Math.round(r.p * mera(id)) + +d.mera * (r.p >= 20 ? 5 : 1)) / r.p;
    f = Math.min(10, f); if (Math.abs(f - 1) < 1e-6) delete S.mera[id]; else S.mera[id] = f; cuvaj(); const y = scrollY, x = $('.kalup .red')?.scrollLeft; await recept(id); scrollTo(0, y); if (x) $('.kalup .red').scrollLeft = x;
  }
  else if (d.lista) { const i = S.lista.findIndex(x => x.id === d.lista), f = mera(d.lista); let t; if (i < 0) { S.lista.push({ id: d.lista, f }); t = 'Namirnice su dodate u nabavku.'; } else if (S.lista[i].f !== f) { S.lista[i].f = f; t = 'Mera na listi je promenjena.'; } else { S.lista.splice(i, 1); t = 'Uklonjeno iz nabavke.'; } cuvaj(); poruka(t); b.textContent = S.lista.some(x => x.id === d.lista) ? 'Na listi je, ukloni' : 'Dodaj u nabavku'; }
  else if (d.skini) { S.lista = S.lista.filter(x => x.id !== d.skini); cuvaj(); nabavka(); }
  else if (d.dodx) { S.dodato.splice(+d.dodx, 1); cuvaj(); nabavka(); }
  else if ('posalji' in d) podeli(tekstListe(), 'Lista za nabavku');
  else if ('isprazni' in d) { if (confirm('Isprazniti celu listu za nabavku?')) { S.lista = []; S.kupljeno = {}; S.dodato = []; cuvaj(); nabavka(); } }
  else if (d.podeli) { const r = nadji(d.podeli); podeli([r.n, r.d, '', 'NAMIRNICE', ...r.s.flatMap(([n, l]) => ['', n + ':', ...l.map(i => `- ${kol(i[0] == null ? null : i[0] * mera(r.id), i[1])} ${i[2]}`.replace('-  ', '- '))]), '', 'POSTUPAK', ...r.c.map((c, i) => `${i + 1}. ${c}`), ...(r.moj ? [] : ['', 'https://tr1fa.github.io/MarinCipan/#/r/' + r.id])].join('\n'), r.n); }
  else if (d.brisi) { if (confirm('Obrisati ovu fotografiju?')) { await uBazi('readwrite', s => s.delete(d.brisi)); delete naslovne[d.r]; await ucitajNaslovne(); moje(d.r); } }
  else if (d.izmeni) location.hash = '#/izmeni/' + d.izmeni;
  else if (d.obrisi) { if (confirm('Obrisati ovaj recept?')) { S.moji = S.moji.filter(r => r.id !== d.obrisi); S.srce = S.srce.filter(x => x !== d.obrisi); S.lista = S.lista.filter(x => x.id !== d.obrisi); for (const s of await slikeZa(d.obrisi)) await uBazi('readwrite', q => q.delete(s.id)); cuvaj(); location.hash = '#/sveska'; } }
  else if ('izvoz' in d) izvoz();
  else if ('instaliraj' in d) { if (instal) { instal.prompt(); await instal.userChoice.catch(() => { }); instal = null; uputstvo(); } }
  else if ('link' in d) podeli('MarinCipan, torte i kolači: https://tr1fa.github.io/MarinCipan/', 'MarinCipan');
  else if ('sveslike' in d) sveSlike(b);
  else if (d.kuvaj) kuvaj(d.kuvaj);
  else if ('kz' in d) history.back();
  else if ('ks' in d) { kuv.s = !kuv.s; korak(); }
  else if (d.kn) { if (+d.kn > 0 && kuv.i === kuv.r.c.length - 1) { history.back(); poruka('Prijatno!'); } else { kuv.i += +d.kn; kuv.s = false; korak(); } }
  else if (d.taj) meri(+d.taj, kuv.r.n + ', korak ' + (kuv.i + 1));
  else if (d.tajx) { T.splice(+d.tajx, 1); cuvajT(); otkucaj(); }
});
document.addEventListener('change', e => { const d = e.target.dataset; if (d.kup) { if (e.target.checked) S.kupljeno[d.kup] = d.kol; else delete S.kupljeno[d.kup]; } else if (d.dod) S.dodato[+d.dod].x = e.target.checked; else return; cuvaj(); const y = scrollY; nabavka(); scrollTo(0, y); });
document.addEventListener('submit', e => { if (e.target.id !== 'dod') return; e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return; S.dodato.push({ t, x: false }); cuvaj(); const y = scrollY; nabavka(); scrollTo(0, y); });

/* ---------- strane ---------- */
let istorija = 0, pret = null;
async function strana() {
  const h = location.hash.replace(/^#\/?/, ''), [a, b] = h.split('/');
  if (pret === '') skrol = pret_y; istorija++; pret = h;
  $$('#tabs a').forEach(x => x.dataset.t === (['nabavka', 'uputstvo'].includes(a) ? a : ['sveska', 'novi', 'izmeni'].includes(a) ? 'sveska' : 'recepti') ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (a === 'r') await recept(b); else if (a === 'nabavka') nabavka(); else if (a === 'sveska') sveska(); else if (a === 'uputstvo') uputstvo(); else if (a === 'novi') novi(); else if (a === 'izmeni') novi(b); else pocetna();
  scrollTo(0, a ? 0 : skrol);
  document.title = a === 'r' && nadji(b) ? nadji(b).n + ' | MarinCipan' : 'MarinCipan';
}
let pret_y = 0; addEventListener('scroll', () => { if (pret === '') pret_y = scrollY; }, { passive: true });
history.scrollRestoration = 'manual';
addEventListener('hashchange', strana);
addEventListener('popstate', () => { if (kuv) zatvoriKuvanje(); });
ucitajNaslovne().finally(() => { strana(); znacka(); });
navigator.storage?.persist?.().catch?.(() => { });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
