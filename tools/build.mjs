// Baut alle Seiten aus content/ nach index.html, en/, ru/ …  Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { UI } from './texte.mjs'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const site = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'))
const ORIGIN = 'https://mariafedotova.de'
const MAIL = 'maria.fedotova@web.de', PHONE = '+49 156 30071886', TEL = '+4915630071886'
const WA = 'https://wa.me/4915630071886', TG = 'https://t.me/mariafedotova_therapy'
const LANGS = ['de', 'en', 'ru']
const LANGNAME = { de: 'Deutsch', en: 'English', ru: 'Русский' }
const PAGES = ['startseite', 'ueber-mich', 'paartherapie', 'kontakt', 'erstgespraech', 'danke', 'impressum', 'datenschutz']

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const inline = s => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
const plain = s => s.replace(/\*\*/g, '')

const cache = {}
function load(lang, page) {
  if (cache[lang + page]) return cache[lang + page]
  const raw = readFileSync(join(ROOT, 'content', lang, page + '.md'), 'utf8').replace(/\r/g, '')
  const [, head, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const meta = {}
  for (const l of head.split('\n')) { const m = l.match(/^(\w+): "?(.*?)"?$/); if (m) meta[m[1]] = m[2] }
  const blocks = body.split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
    const m = b.match(/^(#+) ([\s\S]*)$/)
    if (m) return { t: 'h', l: m[1].length, s: m[2] }
    if (b.startsWith('- ')) return { t: 'li', s: b.slice(2) }
    if (b.startsWith('![')) return { t: 'img' }
    return { t: 'p', s: b }
  }).filter(b => b.t !== 'img')
  // Abschnitte nach h1/h2
  const sec = []
  for (const b of blocks) (b.t === 'h' && b.l <= 2) ? sec.push({ h: b.s, b: [] }) : sec.length && sec.at(-1).b.push(b)
  return (cache[lang + page] = { meta, blocks, sec })
}
const pathOf = (lang, page) => new URL(load(lang, page).meta.url).pathname
const P = b => `<p>${inline(b.s).replace(/\n/g, '<br>')}</p>`
const isStrong = b => b.t === 'p' && /^\*\*[^*]+\*\*$/.test(b.s)
// Zwischenüberschrift + Absätze gruppieren
function groups(b) { const g = []; for (const x of b) x.t === 'h' ? g.push({ h: x.s, p: [] }) : g.length && g.at(-1).p.push(x); return g }

function ctx(lang, page) {
  const nf = page === '404', path = nf ? '/' : pathOf(lang, page)
  const up = nf ? '/' : '../'.repeat(path.split('/').filter(Boolean).length) || './'
  const u = UI[lang]
  const href = (p, l = lang) => up + pathOf(l, p).slice(1)
  const img = (n, small, big, w, h, alt, sizes, o = 'loading="lazy"') => `<img src="${up}img/${n}-${big}.webp" srcset="${up}img/${n}-${small}.webp ${small}w, ${up}img/${n}-${big}.webp ${big}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${o}>`
  return { lang, page, path, up, u, href, img, nf }
}
const HALF = '(max-width:860px) 92vw, 48vw', FIRST = 'fetchpriority="high"'

const waves = (cls, paths) => `<svg class="lines ${cls}" viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true">${paths.map(([c, d]) => `<path class="${c}" d="${d}"/>`).join('')}</svg>`
const heroLines = waves('lines-hero', [
  ['t', 'M410 530C470 400 560 385 680 400S820 330 960 330 1240 330 1320 250 1400 90 1450 40'],
  ['w', 'M470 530C540 430 600 425 720 430S880 370 1010 372 1260 362 1340 300 1400 180 1450 140'],
  ['w', 'M520 530C590 455 640 455 750 458S920 410 1050 410 1280 395 1350 340 1410 245 1450 215'],
  ['a', 'M570 530C630 470 690 480 790 486S960 450 1090 448 1300 430 1365 385 1415 310 1450 290']])
const corner = cls => `<svg class="lines ${cls}" viewBox="0 0 420 260" preserveAspectRatio="none" aria-hidden="true"><path class="x" d="M-5 150C60 70 130 120 190 70S260 10 290 -5"/><path class="y" d="M-5 195C70 100 150 150 220 95S300 20 330 -5"/><path class="x" d="M-5 240C80 130 170 180 250 120S340 30 370 -5"/></svg>`
const bandLines = corner('lines-band lines-l') + corner('lines-band lines-r')

const btn = c => `<a class="btn" href="${c.href('erstgespraech')}">${c.u.cta}</a>`
const hero = (c, text, pic) => `<section class="hero${c.page === 'startseite' ? '' : ' hero-in'}">${heroLines}<div class="wrap hero-grid"><div class="hero-text">${text}</div><div class="hero-pic">${pic}</div></div></section>`

// Google-Rezensionen: auf Deutsch im Original, sonst übersetzt und als Übersetzung gekennzeichnet
// Kurzer Fingerabdruck, damit Browser nach jeder Änderung die neue Datei laden
const V = f => createHash('sha1').update(readFileSync(join(ROOT, f))).digest('hex').slice(0, 8)
const REV = JSON.parse(readFileSync(join(ROOT, 'content/google-bewertungen.json'), 'utf8'))
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg>'
const more = (c, id) => `<button class="more" type="button" aria-expanded="false" aria-controls="${id}" data-more="${c.u.more}" data-phone="${c.u.showMore}" data-less="${c.u.less}" hidden>${c.u.more}</button>`
// Auf dem Handy bleiben nur die ersten n Teile offen, der Rest klappt auf (js/site.js)
const fold = (c, n) => ` data-fold="${n}" data-more="${c.u.read}" data-less="${c.u.less}"`
const google = (c, sec) => `<section class="tint-t" aria-labelledby="stimmen"><div class="wrap">
<h2 id="stimmen" class="center">${inline(sec.h)}</h2><p class="center sub">${c.u.google}</p>
<div class="greviews" role="group" tabindex="0" aria-label="${c.u.google}">${REV.map((r, i) => {
  const l = r[c.lang] ? c.lang : r.sprache
  return `<article class="gr"><p class="stars" role="img" aria-label="${c.u.stars}">${STAR.repeat(5)}</p><blockquote id="g${i}"${l === c.lang ? '' : ` lang="${l}"`}>${r[l].map(t => `<p>${esc(t)}</p>`).join('')}</blockquote>${more(c, 'g' + i)}<p class="from"><span class="by">${r.von}</span>${l === r.sprache ? '' : ` <span>${c.u.translated[r.sprache]}</span>`}</p></article>`
}).join('')}</div></div></section>`
// Stimmen von der Website: als Karten (Paartherapie) oder als ruhige Liste neben der Überschrift (Startseite)
const voices = (c, sec, list) => groups(sec.b).map((q, i) => {
  const who = esc(q.p.at(-1).s), ps = q.p.slice(0, -1), by = `<p class="by">${who}</p>`
  const en = c.lang === 'de' && /\b(the|with)\b/.test(ps[0].s)
  return `<figure class="${list ? 'voice' : 'quote'}"><figcaption>${list ? by : ''}<h3>${inline(q.h)}</h3></figcaption><div><blockquote id="q${i}"${en ? ' lang="en"' : ''}>${ps.map(P).join('')}</blockquote>${more(c, 'q' + i)}</div>${list ? '' : by}</figure>`
}).join('')
const quotes = (c, sec, bg) => `<section class="${bg}" aria-labelledby="stimmen"><div class="wrap">
<h2 id="stimmen" class="center">${inline(sec.h)}</h2>
<div class="quotes">${voices(c, sec)}</div></div></section>`
const stories = (c, sec) => `<section aria-labelledby="erfahrungen"><div class="wrap stories"><h2 id="erfahrungen">${c.u.stories}</h2><div class="voices">${voices(c, sec, true)}</div></div></section>`
const ctaBand = (c, s) => `<section class="band band-t" aria-labelledby="start">${bandLines}<div class="wrap narrow center"${fold(c, 2)}>
<h2 id="start">${inline(s.h)}</h2>${s.b.filter(b => b.t === 'p' && !b.s.startsWith('[')).map(P).join('')}${btn(c)}</div></section>`

const R = {
  startseite(c) {
    // 0,1 Titel · 2 Unterzeile · 3–5 Wiederholung · 6 verlieren · 7 arbeiten · 8 Schritte · 9 Weg · 10 Stimmen
    const { sec } = load(c.lang, 'startseite'), u = c.u
    const lose = sec[6].b, work = sec[7], steps = sec[8]
    const si = lose.findIndex(isStrong), signs = lose.slice(1, si), q = lose.find(b => b.t === 'h')
    const after = lose.slice(si + 1).filter(b => b !== q), end = after.pop()
    const g = groups(steps.b); g.at(-1).p = g.at(-1).p.slice(0, 1) // letzter Satz steht im Angebot
    const ab = load(c.lang, 'ueber-mich').sec
    const aboutPs = ab[1].b.filter(b => b.t === 'p' && !isStrong(b))
    const [qt, qa] = plain(q.s).split(' / ')
    return `${hero(c, `<h1>${inline(sec[0].h)}<br>${inline(sec[1].h)}</h1>
<p class="lead">${inline(sec[2].h.replace(/ \/ /g, ' '))}</p><p>${u.who}</p>${btn(c)}`, c.img('maria-raum', 700, 1130, 1130, 862, u.alt.blazer, HALF, FIRST))}

<section aria-labelledby="verlieren"><div class="wrap"><div class="split"><div>
<h2 id="verlieren">${inline(sec[6].h)}</h2><p>${inline(lose[0].s)}</p>
<ol class="signs">${signs.slice(0, -1).map(b => `<li>${inline(b.s)}</li>`).join('')}</ol></div>
<div class="pair">${c.img('wasser', 500, 1000, 1000, 750, u.alt.water, '(max-width:600px) 100vw, (max-width:860px) 46vw, 24vw')}${c.img('haende', 500, 1000, 1000, 750, u.alt.hands, '(max-width:600px) 54vw, (max-width:860px) 46vw, 24vw')}</div></div>
<div class="drift"><div><p class="lead">${inline(signs.at(-1).s)}</p><h3>${inline(plain(lose[si].s))}</h3></div><div${fold(c, 1)}>${after.map(P).join('')}<p class="point">${inline(plain(end.s))}</p></div></div></div></section>

<section class="band band-a" aria-label="Fritz Perls">${bandLines}<div class="wrap narrow center"><blockquote class="perls"><p lang="en">“${esc(qt.replace(/^[„“"]+|[“”"]+$/g, ''))}”</p><footer>${esc(qa.replace(/^— /, ''))}</footer></blockquote></div></section>

<section aria-labelledby="arbeiten"><div class="wrap split work"><div><picture><source media="(max-width:600px)" srcset="${c.up}img/maria-sofa-700.webp 700w, ${c.up}img/maria-sofa-1200.webp 1200w" sizes="100vw" width="1200" height="1060">${c.img('maria-sitzend', 600, 1200, 1200, 1500, u.alt.portrait, '(max-width:860px) 92vw, 40vw')}</picture></div><div${fold(c, 3)}>
<h2 id="arbeiten">${inline(work.h)}</h2>${work.b.map(P).join('')}</div></div></section>

<section class="steps-sec" aria-labelledby="schritte"><div class="wrap"><h2 id="schritte" class="center">${inline(steps.h)}</h2>
<ol class="steps">${g.map((s, i) => `<li><h3>${inline(s.h)}</h3>${c.img(['schritt-1', 'schritt-2', 'grenzen', 'austausch', 'schritt-5'][i], 400, 800, 800, 533, u.alt.steps[i], '(max-width:600px) 92vw, (max-width:1180px) 46vw, 18vw')}${s.p.map(P).join('')}</li>`).join('')}</ol></div></section>

<section class="tint-a" aria-labelledby="angebot"><div class="wrap"><h2 id="angebot" class="center">${u.offer}</h2><p class="center sub">${u.offerSub}</p>
<div class="offers">${u.offers.map(([h, p], i) => `<article><h3>${h}</h3><p>${p}</p><a href="${c.href(['erstgespraech', 'paartherapie', 'kontakt'][i])}">${[u.cta, u.couplesLink, u.ask][i]}</a></article>`).join('')}</div></div></section>

<section class="me-s" aria-labelledby="ueber"><div class="wrap split me"><div><h2 id="ueber">${u.about}</h2><p class="lead">${inline(ab[1].h).replace(/^(.+?\.) (.+)$/, '<span>$1</span> <span>$2</span>')}</p>${P(aboutPs.at(-3))}<ol class="weg">${u.weg.map(([h, s]) => `<li><h3>${h}</h3>${s ? `<p>${s}</p>` : P(aboutPs.at(-3))}</li>`).join('')}</ol><p><a class="link" href="${c.href('ueber-mich')}">${u.moreAbout}</a></p></div>
<div>${c.img('maria-portrait', 700, 1400, 1400, 1091, u.alt.portrait, HALF)}</div></div></section>
${google(c, sec[10])}
${stories(c, sec[10])}
${ctaBand(c, sec[9])}`
  },
  'ueber-mich'(c) {
    const { sec } = load(c.lang, 'ueber-mich'), u = c.u
    const st = sec[1].b, body = st.slice(0, -1), half = body.findIndex((b, i) => i > 7 && isStrong(b)) + 1
    const pt = b => isStrong(b) ? `<p class="point">${inline(plain(b.s))}</p>` : P(b)
    return `${hero(c, `<h1>${inline(sec[0].h.split(' – ')[0])}</h1><p class="lead">${inline(sec[1].h)}</p>`, c.img('maria-portrait', 700, 1400, 1400, 1091, u.alt.portrait, HALF, FIRST))}
<section aria-label="${u.about}"><div class="wrap story"><div class="prose"${fold(c, 3)}>${body.slice(0, half).map(pt).join('')}</div><div class="side">${c.img('maria-feld', 600, 1000, 1000, 800, u.alt.feld, HALF)}</div></div>
<div class="wrap story"><div class="side">${c.img('maria-profil', 600, 1000, 1000, 800, u.alt.profil, HALF)}</div><div class="prose"${fold(c, 3)}>${body.slice(half).map(pt).join('')}</div></div></section>
<section class="band band-a" aria-label="Motto">${bandLines}<div class="wrap narrow center"><blockquote class="perls"><p>${inline(st.at(-1).s)}</p></blockquote></div></section>
<section aria-labelledby="quali"><div class="wrap split top"><div><h2 id="quali">${inline(sec[2].h)}</h2>${sec[2].b.filter(b => b.t === 'p').map(P).join('')}</div><ul class="quali"${fold(c, 4)}>${sec[2].b.filter(b => b.t === 'li').map(b => `<li>${inline(b.s)}</li>`).join('')}</ul></div></section>
${ctaBand(c, sec[3])}`
  },
  paartherapie(c) {
    const { sec } = load(c.lang, 'paartherapie'), u = c.u
    const [lose, strain, work, langs, why, way, say] = sec.slice(-7)
    const lb = lose.b, si = lb.findIndex(isStrong)
    const sb = strain.b, prayer = sb.filter(b => b.t === 'h' && b.l === 3), g = groups(sb.filter(b => !prayer.includes(b))), tail = g.at(-1).p.splice(1)
    return `${hero(c, `<h1>${inline(sec[0].h)}</h1><p class="lead">${inline(sec[1].h.replace(/ \/ /g, ' '))}</p>${btn(c)}`, c.img('paar-strand', 700, 1400, 1400, 933, u.alt.beach, HALF, FIRST))}
<section aria-labelledby="kontaktzu"><div class="wrap"><div class="split top"><h2 id="kontaktzu">${inline(lose.h)}</h2><div${fold(c, 2)}>${lb.slice(0, si).map(P).join('')}</div></div>
<div class="drift"><h3>${inline(plain(lb[si].s))}</h3><div${fold(c, 1)}>${lb.slice(si + 1, -1).map(P).join('')}<p class="point">${inline(plain(lb.at(-1).s))}</p></div></div></div></section>
<section class="tint-a" aria-labelledby="belasten"><div class="wrap"><h2 id="belasten">${inline(strain.h)}</h2><ol class="signs wide">${g.map(s => `<li><h3>${inline(s.h)}</h3>${s.p.map(P).join('')}</li>`).join('')}</ol><div class="two">${tail.map(P).join('')}</div></div></section>
<section class="band band-t" aria-label="Fritz Perls">${bandLines}<div class="wrap narrow center"><blockquote class="prayer"><p>${inline(prayer[0].s).replace(/ \/ /g, '<br>')}</p><footer>${inline(prayer[1].s.replace(/^[–—-] /, ''))}</footer></blockquote></div></section>
<section aria-labelledby="arbeiten"><div class="wrap split"><div>${c.img('paar-gespraech', 700, 1400, 1400, 933, u.alt.talk, HALF)}</div><div${fold(c, 3)}><h2 id="arbeiten">${inline(work.h)}</h2>${work.b.map(P).join('')}<h3>${inline(langs.h)}</h3>${langs.b.map(P).join('')}</div></div></section>
<section class="tint-t" aria-labelledby="warum"><div class="wrap split"><div${fold(c, 3)}><h2 id="warum">${inline(why.h)}</h2>${why.b.map(P).join('')}</div><div>${c.img('maria-profil', 600, 1000, 1000, 800, u.alt.profil, HALF)}</div></div></section>
${quotes(c, say, '')}
${ctaBand(c, way)}`
  },
  kontakt: c => formPage(c, 'kontakt', c.img('maria-sofa', 700, 1200, 1200, 1060, c.u.alt.sofa, HALF, FIRST)),
  erstgespraech: c => formPage(c, 'erstgespraech', c.img('maria-portrait', 700, 1400, 1400, 1091, c.u.alt.portrait, HALF, FIRST)),
  danke: c => hero(c, `<h1>${c.u.thanksText[0]}</h1><p class="lead">${c.u.thanksText[1]}</p><a class="btn" href="${c.href('startseite')}">${c.u.nf[2]}</a>`, c.img('maria-sofa', 700, 1200, 1200, 1060, c.u.alt.sofa, HALF, FIRST)),
  impressum: c => legal(c, 'impressum'),
  datenschutz: c => legal(c, 'datenschutz'),
  404: c => hero(c, `<h1>${c.u.nf[0]}</h1><p class="lead">${c.u.nf[1]}</p><a class="btn" href="/">${c.u.nf[2]}</a><p class="nf-l"><a class="link" href="/en/" lang="en">English</a> <a class="link" href="/ru/" lang="ru">Русский</a></p>`, c.img('schritt-5', 400, 800, 800, 533, c.u.alt.steps[4], HALF, FIRST))
}
function formPage(c, page, pic) {
  const { blocks } = load(c.lang, page), u = c.u
  const f = (id, input) => `<div class="field"><label for="${id}">${u[id]}</label>${input}<p class="err" id="${id}-err" data-msg="${u.err[id]}" hidden></p></div>`
  return `<section class="hero hero-form">${heroLines}<div class="wrap split top"><div><h1>${inline(blocks[0].s)}</h1><p class="lead">${inline(blocks[1].s)}</p>${pic}</div>
<div><form class="form" action="mailto:${MAIL}" method="post" enctype="text/plain" data-to="${MAIL}" data-subject="${page === 'kontakt' ? u.subject : u.subjectFirst}" data-labels="${esc(u.name + '|' + u.email)}">
${f('name', '<input id="name" name="name" type="text" autocomplete="name" required aria-describedby="name-err">')}
${f('email', '<input id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-err">')}
${f('message', '<textarea id="message" name="message" rows="6" required aria-describedby="message-err"></textarea>')}
<div class="field check"><input id="consent" name="consent" type="checkbox" required aria-describedby="consent-err"><label for="consent">${u.consent[0]}<a href="${c.href('datenschutz')}">${u.consent[1]}</a>${u.consent[2]}</label><p class="err" id="consent-err" data-msg="${u.err.consent}" hidden></p></div>
<button class="btn" type="submit">${u.send}</button><p class="hint">${u.hint}</p><p class="done" role="status" data-msg="${u.opened} ${MAIL}"></p></form>
<div class="direct"><h2>${u.direct}</h2><ul><li><a href="mailto:${MAIL}">${MAIL}</a></li><li><a href="tel:${TEL}">${PHONE}</a></li><li><a href="${WA}">WhatsApp</a></li><li><a href="${TG}">Telegram</a></li></ul></div></div></div></section>`
}
function legal(c, page) {
  let out = '', first = true, ul = false
  for (const b of load(c.lang, page).blocks) {
    if (b.t !== 'li' && ul) { out += '</ul>'; ul = false }
    if (b.t === 'h') { const l = first ? 1 : b.l <= 4 ? 2 : 3; first = false; out += `<h${l}>${inline(b.s)}</h${l}>` }
    else if (b.t === 'li') { if (!ul) { out += '<ul>'; ul = true } out += `<li>${inline(b.s)}</li>` }
    else out += P(b)
  }
  return `<section class="legal"><div class="wrap prose">${out}${ul ? '</ul>' : ''}</div></section>`
}

function layout(c, body) {
  const { lang, page, u, up, href, nf } = c
  const meta = nf ? {} : load(lang, page).meta
  const own = { 404: u.nf[0], danke: u.thanks, impressum: u.imprint, datenschutz: u.privacy }[page]
  const title = own ? own + ' | Maria Fedotova' : meta.title
  const index = /^index/.test(meta.robots || ''), url = ORIGIN + c.path
  const cur = p => p === page ? ' aria-current="page"' : ''
  const other = nf ? 'startseite' : page, homeHref = nf ? '/' : href('startseite')
  const nav = [['startseite', u.home], ['ueber-mich', u.about], ['paartherapie', u.couples], ['kontakt', u.contact]]
  const logo = (o, f = `logo.svg?v=${V('img/logo.svg')}" width="2032" height="560`) => `<a class="logo" href="${homeHref}"><img src="${up}img/${f}" alt="Maria Fedotova, ${u.home}"${o}></a>`
  const ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Maria Fedotova, Gestalttherapie', url: ORIGIN + '/', image: ORIGIN + '/img/og.jpg', email: MAIL, telephone: PHONE, address: { '@type': 'PostalAddress', streetAddress: 'Elisabeth-Breuer-Straße 6', postalCode: '51065', addressLocality: 'Köln', addressCountry: 'DE' }, areaServed: ['Köln', 'Leverkusen'], knowsLanguage: LANGS }
  const seo = index ? `<link rel="canonical" href="${url}">
${LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${ORIGIN + pathOf(l, page)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${ORIGIN + pathOf('de', page)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(meta.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${ORIGIN}/img/og.jpg"><meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'
  // Leiste am unteren Rand, nur auf dem Handy und nur auf den Inhaltsseiten
  const bar = ['startseite', 'ueber-mich', 'paartherapie'].includes(page) ? `<nav class="bar" aria-label="${u.contact}"><a class="ic" href="tel:${TEL}" aria-label="${PHONE}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.5 4.2-2 1.6a12 12 0 0 0 6 6l1.6-2 4.2 1.5v2.6a2.1 2.1 0 0 1-2.3 2.1A16.4 16.4 0 0 1 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3z"/></svg></a><a class="ic" href="${WA}" aria-label="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 20.2l1.3-4.4a8.3 8.3 0 1 1 3.2 3.1zM9 8.3c-.4 3.4 3.200 6.800 6.600 6.600l.6-1.500-2-1-1 .9a5 5 0 0 1-2.500-2.500l.9-1-1-2z"/></svg></a><a class="btn" href="${href('erstgespraech')}">${u.cta}</a></nav>\n` : ''
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${meta.description ? `<meta name="description" content="${esc(meta.description)}">\n` : ''}${seo}
<meta name="theme-color" content="#E4FAF7">
<link rel="icon" href="${up}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}fonts/playfair-display-${lang === 'ru' ? 'cyrillic' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}css/site.css?v=${V('css/site.css')}">
<script src="${up}js/site.js?v=${V('js/site.js')}" defer></script>${page === 'startseite' ? `\n<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body>
<a class="skip" href="#inhalt">${u.skip}</a>
<header class="head"><div class="wrap">
${logo('')}
<button class="burger" type="button" aria-expanded="false" aria-controls="menu">${u.menu}</button>
<div class="menu" id="menu"><nav aria-label="${u.nav}">${nav.map(([p, t]) => `<a href="${href(p)}"${cur(p)}>${t}</a>`).join('')}</nav><div class="langs" role="group" aria-label="${u.lang}">${LANGS.map(l => `<a href="${href(other, l)}" lang="${l}" hreflang="${l}" title="${LANGNAME[l]}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</div><a class="btn btn-line" href="${href('erstgespraech')}"${cur('erstgespraech')}>${u.cta}</a></div>
</div></header>
<main id="inhalt" tabindex="-1">
${body}
</main>
<footer class="foot"><div class="wrap">
${logo(' loading="lazy"', 'logo-footer.svg" width="1180" height="920').replace('<img', `<picture><source media="(max-width:600px)" srcset="${up}img/logo-name.svg?v=${V('img/logo-name.svg')}" width="1955" height="276"><img`).replace('</a>', '</picture></a>')}
<p class="f-t"><img src="${up}img/beruf-${u.beruf[0]}.svg?v=${V(`img/beruf-${u.beruf[0]}.svg`)}" width="1955" height="${u.beruf[1]}" alt="${u.beruf[2]}" loading="lazy"></p>
<div class="f-c"><h2>${u.contact}</h2><p>Elisabeth-Breuer-Straße 6<br>51065 ${u.city}</p><p><a href="tel:${TEL}">${PHONE}</a><br><a href="mailto:${MAIL}">${MAIL}</a></p></div>
<div class="f-m"><h2>${u.messenger}</h2><ul><li><a href="${WA}">WhatsApp</a></li><li><a href="${TG}">Telegram</a></li></ul></div>
<div class="f-n"><h2>${u.nav}</h2><ul>${nav.map(([p, t]) => `<li><a href="${href(p)}">${t}</a></li>`).join('')}</ul></div>
<div class="f-l"><h2>${u.langs}</h2><ul>${LANGS.map(l => `<li><a href="${href(other, l)}" lang="${l}" hreflang="${l}">${LANGNAME[l]}</a></li>`).join('')}</ul></div>
<div class="f-r"><h2>${u.legal}</h2><ul><li><a href="${href('impressum')}">${u.imprint}</a></li><li><a href="${href('datenschutz')}">${u.privacy}</a></li></ul></div>
<p class="made"><a href="https://naktz.com/" target="_blank" rel="noopener">Designed by <picture><source media="(max-width:600px)" srcset="${up}img/naktz-hell.webp"><img src="${up}img/naktz.webp" width="303" height="96" alt="Naktz" loading="lazy"></picture></a></p>
</div></footer>
${bar}</body>
</html>
`
}
let n = 0; const urls = []
for (const page of [...PAGES, '404']) for (const lang of page === '404' ? ['de'] : LANGS) {
  const c = ctx(lang, page)
  const file = page === '404' ? join(ROOT, '404.html') : join(ROOT, c.path, 'index.html')
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, layout(c, R[page](c))); n++
  if (page !== '404' && /^index/.test(load(lang, page).meta.robots)) urls.push(ORIGIN + c.path)
}
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nDisallow:\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)
console.log(n + ' Seiten gebaut')
