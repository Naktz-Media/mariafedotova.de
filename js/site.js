(() => {
  const d = document
  d.documentElement.classList.add('js')

  // Menü auf kleinen Bildschirmen
  const b = d.querySelector('.burger'), m = d.getElementById('menu')
  const set = o => { m.classList.toggle('open', o); b.setAttribute('aria-expanded', o) }
  b.addEventListener('click', () => set(!m.classList.contains('open')))
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('open')) { set(false); b.focus() } })
  d.addEventListener('click', e => { if (!e.target.closest('.head')) set(false) })

  // Lange Stimmen kürzen, mit Knopf zum Aufklappen
  d.querySelectorAll('.quote,.voice,.gr').forEach(q => {
    const t = q.querySelector('.more'), k = q.querySelector('blockquote')
    q.classList.add('clip')
    if (k.scrollHeight <= k.clientHeight + 40) return q.classList.remove('clip')
    t.hidden = false
    t.addEventListener('click', () => {
      const open = !q.classList.toggle('clip')
      t.setAttribute('aria-expanded', open)
      t.textContent = open ? t.dataset.less : t.dataset.more
    })
  })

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
