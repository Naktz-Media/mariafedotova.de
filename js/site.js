(() => {
  const d = document
  d.documentElement.classList.add('js')

  // Menü auf kleinen Bildschirmen
  const b = d.querySelector('.burger'), m = d.getElementById('menu')
  const set = o => { m.classList.toggle('open', o); b.setAttribute('aria-expanded', o) }
  b.addEventListener('click', () => set(!m.classList.contains('open')))
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('open')) { set(false); b.focus() } })
  d.addEventListener('click', e => { if (!e.target.closest('.head')) set(false) })

  // Handy und Tablet: Kopfzeile verschwindet beim Runterscrollen und kommt beim Hochscrollen zurück
  const head = d.querySelector('.head')
  let last = scrollY
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, d.documentElement.scrollHeight - innerHeight)), h = head.offsetHeight
    head.classList.toggle('stuck', y > 4)
    if (y <= h || m.classList.contains('open')) head.classList.remove('away')
    else if (Math.abs(y - last) < 6) return
    else head.classList.toggle('away', y > last)
    last = y
  }, { passive: true })
  head.addEventListener('focusin', () => head.classList.remove('away'))

  // Lange Stimmen kürzen, mit Knopf zum Aufklappen
  const mq = matchMedia('(max-width:600px)')
  d.querySelectorAll('.quote,.voice,.gr').forEach(q => {
    const t = q.querySelector('.more'), k = q.querySelector('blockquote')
    q.classList.add('clip')
    if (k.scrollHeight <= k.clientHeight + 40) return q.classList.remove('clip')
    const label = () => { t.textContent = q.classList.contains('clip') ? (mq.matches ? t.dataset.phone : t.dataset.more) : t.dataset.less }
    t.hidden = false
    label(); mq.addEventListener('change', label)
    t.addEventListener('click', () => {
      const open = !q.classList.toggle('clip')
      t.setAttribute('aria-expanded', open)
      label()
      if (!open && mq.matches && q.getBoundingClientRect().top < 0) q.scrollIntoView({ block: 'center', inline: 'nearest' })
    })
  })

  // Handy: lange Texte zum Aufklappen, Punkte unter den Karten zum Wischen, Leiste am unteren Rand
  let undo = []
  const phone = () => {
    undo.forEach(f => f()); undo = []
    if (!mq.matches) return
    d.querySelectorAll('[data-fold]').forEach(x => {
      const rest = [...x.children].slice(+x.dataset.fold).filter(e => !e.matches('.btn'))
      if (rest.length < 2 && !(rest[0]?.textContent.length > 200)) return
      const t = d.createElement('button')
      t.type = 'button'; t.className = 'more fold-b'
      const set = o => { rest.forEach(e => { e.hidden = !o }); t.setAttribute('aria-expanded', o); t.textContent = o ? x.dataset.less : x.dataset.more }
      t.addEventListener('click', () => { const o = rest[0].hidden; set(o); if (!o && x.getBoundingClientRect().top < 0) x.scrollIntoView() })
      set(false);
      (x.matches('ul') ? x : rest.at(-1)).after(t)
      undo.push(() => { t.remove(); rest.forEach(e => { e.hidden = false }) })
    })
    d.querySelectorAll('.steps,.greviews,.voices,.quotes,.signs.wide').forEach(x => {
      const p = d.createElement('div'), n = x.children.length, had = x.hasAttribute('tabindex')
      p.className = 'dots'; p.setAttribute('aria-hidden', 'true')
      p.innerHTML = '<i></i>'.repeat(n)
      const on = () => { const k = Math.round(x.scrollLeft / Math.max(1, x.scrollWidth - x.clientWidth) * (n - 1)); [...p.children].forEach((i, j) => i.classList.toggle('on', j === k)) }
      x.addEventListener('scroll', on, { passive: true }); on()
      if (!had) x.tabIndex = 0
      x.after(p)
      undo.push(() => { p.remove(); x.removeEventListener('scroll', on); if (!had) x.removeAttribute('tabindex') })
    })
  }
  phone(); mq.addEventListener('change', phone)
  const bar = d.querySelector('.bar')
  if (bar && 'IntersectionObserver' in window) {
    const seen = new Set()
    const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); bar.classList.toggle('on', !seen.size) })
    d.querySelectorAll('.hero,.band-t:has(.btn),.foot').forEach(x => io.observe(x))
  }

  // Inhalte beim Scrollen einblenden, Wellen zeichnen
  const items = [...d.querySelectorAll('main section:not(.legal) :is(h1,h2,h3,p,img,.btn,.form,li,article:not(.gr),.quote,.voice,.greviews)')].filter(x => !x.parentElement.closest('li,article,.quote,.voice,.form,.greviews'))
  items.forEach(x => { x.classList.add('rv'); x.style.setProperty('--d', Math.min([...x.parentElement.children].indexOf(x), 5) * 80 + 'ms') })
  const all = [...items, ...d.querySelectorAll('.lines-l,.lines-r,.lines-hero')].map(x => x.matches('.lines') ? x.parentElement : x)
  const show = x => { x.classList.add('in'); if (x.matches('section')) x.querySelectorAll(':scope>.lines').forEach(l => l.classList.add('in')) }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' })
    all.forEach(x => io.observe(x))
  } else all.forEach(show)

  // Formular: öffnet eine fertige E-Mail, es gibt keinen Server dahinter
  const f = d.querySelector('.form')
  if (!f) return
  f.noValidate = true
  const fields = [...f.querySelectorAll('input,textarea')]
  const check = i => {
    const bad = !i.checkValidity() || (i.type !== 'checkbox' && !i.value.trim()), e = d.getElementById(i.id + '-err')
    i.setAttribute('aria-invalid', bad)
    e.hidden = !bad
    e.textContent = bad ? e.dataset.msg : ''
    return !bad
  }
  fields.forEach(i => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') check(i) }))
  f.addEventListener('submit', e => {
    e.preventDefault()
    const bad = fields.filter(i => !check(i))
    if (bad.length) return bad[0].focus()
    const [n, a] = f.dataset.labels.split('|'), v = id => d.getElementById(id).value.trim()
    const body = `${v('message')}\n\n${n}: ${v('name')}\n${a}: ${v('email')}`
    const s = f.querySelector('.done')
    s.textContent = s.dataset.msg
    location.href = `mailto:${f.dataset.to}?subject=${encodeURIComponent(f.dataset.subject)}&body=${encodeURIComponent(body)}`
  })
})()
