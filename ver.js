// Ver: un feed que se arma solo con lo publicado en Editar. Si la base no responde, usa la última copia
;(async () => {
  const $ = (i) => document.getElementById(i),
    el = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    },
    IMG = /^image\/(png|jpe?g|webp|gif|avif)$/,
    PDF = "application/pdf",
    MAXP = 12
  let ents = [],
    pz = [],
    url = {}
  try {
    if (!CAU.lista) throw 0
    ;[ents, pz] = await Promise.race([Promise.all([CAU.entregables(1), CAU.piezas(1)]), new Promise((_, n) => setTimeout(n, 9000))])
    // quien está ingresado también lee lo interno: acá se muestra solo lo público
    ents = ents.filter((e) => e.publicado)
    pz = pz.filter((p) => p.publicado)
    url = await Promise.race([CAU.links(pz.filter((p) => p.tipo === "archivo").map((p) => p.destino), 21600), new Promise((_, n) => setTimeout(n, 9000))])
  } catch (e) {
    try {
      const c = await (await fetch("copia/publico.json", { cache: "no-cache" })).json()
      ents = c.entregables
      pz = c.piezas
      url = Object.fromEntries(pz.filter((p) => p.tipo === "archivo").map((p) => [p.destino, "copia/" + p.destino]))
    } catch (x) {}
  }
  const dir = (p) => (p.tipo === "archivo" ? url[p.destino] : /^https:\/\//.test(p.destino) ? p.destino : ""),
    // los gráficos con versión vertical la usan en el feed; en grande, la que entre mejor
    par = (u) => (/\.par\.webp$/.test(u) ? u.replace(/\.par\.webp$/, ".v.webp") : u)
  let ta
  const avisar = (t) => {
    $("aviso").textContent = t
    $("aviso").classList.add("ver")
    clearTimeout(ta)
    ta = setTimeout(() => $("aviso").classList.remove("ver"), 2600)
  }

  // ---------- qué va en cada publicación
  const L = []
  for (const e of ents) {
    const p = pz.filter((p) => p.entregable === e.n && (p.tipo === "app" ? p.destino === "relevamiento" : dir(p))),
      im = p.filter((p) => IMG.test(p.mime)),
      ap = p.filter((p) => p.tipo === "app"),
      pd = p.filter((p) => p.mime === PDF),
      ot = p.filter((p) => !im.includes(p) && !ap.includes(p) && !pd.includes(p))
    if (!p.length && !e.texto_publico) continue
    L.push({ ...e, im, ap, pd, ot, pdf: !im.length && !ap.length && pd.length > 0, k: im.length + ap.length || (pd.length ? 2 : 0) })
  }
  const m = $("m"),
    H = HISTORIA.arma(L)
  m.removeAttribute("aria-busy")
  $("car0")?.remove()
  if (!L.length) return m.append(el("p", "vacio", "Pronto vas a poder seguir acá el trabajo del plan."))
  const ini = el("section", "ini")
  ini.append(el("h1", "", H.titulo), el("p", "", H.intro))
  const circ = el("nav", "circ")
  circ.setAttribute("aria-label", "Publicaciones")
  if (L.length > 1) m.append(circ)
  m.append(ini)

  // ---------- ver en grande
  let gL = [],
    gI = 0
  const D = $("foto"),
    pintaG = () => {
      const x = gL[gI],
        i = el("img")
      $("gr").classList.remove("z")
      i.src = innerWidth > innerHeight ? x.g : par(x.g)
      i.alt = x.alt
      i.onclick = (e) => {
        const g = $("gr"),
          r = i.getBoundingClientRect(),
          fx = (e.clientX - r.left) / r.width,
          fy = (e.clientY - r.top) / r.height
        if (g.classList.toggle("z")) g.scrollTo(i.offsetWidth * fx - innerWidth / 2, i.offsetHeight * fy - innerHeight / 2)
      }
      $("gr").replaceChildren(i)
      $("ga").hidden = gI < 1
      $("gs").hidden = gI > gL.length - 2
    },
    grande = (l, i) => {
      gL = l
      gI = i
      pintaG()
      D.showModal()
    }
  const mapa = (t) => {
    const f = el("iframe")
    f.src = "/relevamiento/"
    f.title = t
    f.allow = "fullscreen"
    $("gr").classList.remove("z")
    $("gr").replaceChildren(f)
    $("ga").hidden = $("gs").hidden = true
    D.showModal()
  }
  $("ga").onclick = () => (gI--, pintaG())
  $("gs").onclick = () => (gI++, pintaG())
  $("cx").onclick = () => D.close()
  D.onclose = () => $("gr").replaceChildren()
  D.onkeydown = (e) => {
    if (e.key === "ArrowRight" && !$("gs").hidden) $("gs").click()
    if (e.key === "ArrowLeft" && !$("ga").hidden) $("ga").click()
  }

  // ---------- los PDF se ven como láminas. El lector se baja solo cuando hace falta
  let lector
  const pdfjs = () =>
    (lector =
      lector ||
      import("./lib/pdf/pdf.min.js").then((l) => {
        l.GlobalWorkerOptions.workerSrc = "lib/pdf/pdf.worker.min.js"
        return l
      }))
  async function paginas(u, c) {
    const d = await (await pdfjs()).getDocument({ url: u, isEvalSupported: false }).promise,
      n = Math.min(d.numPages, MAXP),
      p1 = await d.getPage(1),
      v1 = p1.getViewport({ scale: 1 })
    c.pis.style.setProperty("--ar", Math.min(1.91, Math.max(0.8, v1.width / v1.height)))
    c.pis.replaceChildren()
    for (let i = 1; i <= n; i++) {
      const la = el("div", "lam"),
        cv = el("canvas"),
        b = el("button")
      b.setAttribute("aria-label", `Página ${i} de ${d.numPages}. Abrir el documento`)
      b.onclick = () => window.open(u, "_blank", "noopener")
      b.append(cv)
      la.append(b)
      la.dibuja = async () => {
        la.dibuja = null
        const p = await d.getPage(i),
          v = p.getViewport({ scale: 1 }),
          e = Math.min(3, (c.pis.clientWidth * Math.min(2.5, devicePixelRatio || 1) * 1.15) / v.width),
          w = p.getViewport({ scale: e })
        cv.width = w.width
        cv.height = w.height
        await p.render({ canvasContext: cv.getContext("2d"), viewport: w }).promise
      }
      c.pis.append(la)
    }
    c.tx = Array.from({ length: n }, (_, i) => `Página ${i + 1} de ${d.numPages}.` + (i === n - 1 && d.numPages > n ? " El resto está en el documento completo." : ""))
    c.arma()
  }

  // ---------- carrusel
  function carrusel(nombre) {
    const c = { car: el("div", "car"), pis: el("div", "pis"), tx: [], i: 0 },
      nu = el("span", "nu"),
      a = el("button", "fle a", "‹"),
      s = el("button", "fle s", "›"),
      pun = el("div", "pun")
    a.setAttribute("aria-label", "Anterior")
    s.setAttribute("aria-label", "Siguiente")
    c.pis.tabIndex = 0
    c.pis.setAttribute("role", "group")
    c.pis.setAttribute("aria-label", nombre)
    c.car.append(c.pis, nu, a, s)
    c.pun = pun
    const va = (d) => c.pis.scrollTo({ left: (c.i + d) * c.pis.clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" })
    a.onclick = () => va(-1)
    s.onclick = () => va(1)
    const marca = () => {
      const n = c.pis.children.length
      nu.hidden = n < 2
      nu.textContent = `${c.i + 1}/${n}`
      a.hidden = c.i < 1
      s.hidden = c.i > n - 2
      ;[...pun.children].forEach((x, i) => x.classList.toggle("on", i === c.i))
      for (const j of [c.i, c.i + 1]) {
        const l = c.pis.children[j]
        if (l && l.dibuja) l.dibuja().catch(() => {})
      }
      if (c.ll) (c.ll.textContent = c.tx[c.i] || ""), (c.ll.hidden = !c.tx.some(Boolean))
    }
    c.arma = () => {
      const n = c.pis.children.length
      pun.replaceChildren(...(n > 1 && n < 16 ? Array.from({ length: n }, () => el("i")) : []))
      marca()
    }
    c.pis.onscroll = () => {
      const i = Math.round(c.pis.scrollLeft / (c.pis.clientWidth || 1))
      if (i !== c.i) (c.i = i), marca()
    }
    return c
  }

  const cerca = new IntersectionObserver((l) => l.forEach((x) => x.isIntersecting && (cerca.unobserve(x.target), x.target.carga())), { rootMargin: "700px" })
  L.forEach((e, q) => {
    const h = H.posts[q],
      a = el("article", "pub"),
      cab = el("div", "cab"),
      lo = el("img"),
      ti = el("div")
    a.id = "entregable-" + e.n
    lo.src = "lib/logo.png"
    lo.alt = ""
    ti.append(el("b", "", e.titulo), el("small", "", e.estado === "entregado" ? "Terminado" : "En estudio"))
    cab.append(lo, ti)
    a.append(cab)
    const c = carrusel(e.titulo),
      gr = e.im.map((p) => ({ g: dir(p), alt: p.titulo }))
    for (const p of e.ap) {
      const la = el("div", "lam"),
        b = el("button"),
        i = el("img")
      i.src = "publico/02/mapa.webp"
      i.alt = "Abrir el mapa con fotos"
      b.append(i)
      b.onclick = () => mapa(p.titulo)
      la.append(b)
      c.pis.append(la)
      c.tx.push("")
    }
    e.im.forEach((p, i) => {
      const la = el("div", "lam"),
        b = el("button"),
        x = el("img")
      x.src = par(dir(p))
      x.alt = p.titulo
      x.loading = i ? "lazy" : "eager"
      b.setAttribute("aria-label", "Ver en grande: " + p.titulo)
      b.append(x)
      b.onclick = () => grande(gr, i)
      la.append(b)
      c.pis.append(la)
      c.tx.push(p.detalle || (e.im.length > 1 ? p.titulo + "." : ""))
      if (!i && !e.ap.length) x.onload = () => c.pis.style.setProperty("--ar", Math.min(1.91, Math.max(0.8, x.naturalWidth / x.naturalHeight)))
    })
    if (e.pdf) {
      const la = el("div", "lam"),
        b = el("button", "doc"),
        t = el("span", "", e.titulo)
      t.append(el("small", "", "Abrir el documento"))
      b.append(t)
      b.onclick = () => window.open(dir(e.pd[0]), "_blank", "noopener")
      la.append(b)
      c.pis.append(la)
      a.carga = () => paginas(dir(e.pd[0]), c).catch((x) => console.warn("No se pudo mostrar el PDF", x))
      cerca.observe(a)
    }
    if (c.pis.children.length) a.append(c.car, c.pun)
    // acciones
    const ac = el("div", "acc")
    if (e.ap.length) {
      const b = el("button", "pri", "Recorrer el mapa")
      b.onclick = () => mapa("Mapa del relevamiento")
      ac.append(b)
    }
    for (const p of [...e.pd, ...e.ot]) {
      const x = el("a", "bot", p.mime === PDF ? (e.pd.length > 1 ? p.titulo : "Abrir el PDF") : p.titulo)
      x.href = dir(p)
      x.target = "_blank"
      x.rel = "noopener"
      ac.append(x)
    }
    const co = el("button", "", "Compartir")
    co.onclick = async () => {
      const u = location.origin + location.pathname + "#" + a.id
      try {
        if (navigator.share) await navigator.share({ title: e.titulo, url: u })
        else await navigator.clipboard.writeText(u), avisar("Link copiado.")
      } catch (x) {}
    }
    ac.append(co)
    a.append(ac)
    const tx = el("div", "tex"),
      p1 = el("p")
    p1.append(el("b", "", "Siempre Unión "), h.texto)
    c.ll = el("p", "ll")
    c.ll.setAttribute("aria-live", "polite")
    tx.append(p1, c.ll)
    a.append(tx)
    m.append(a)
    c.arma()
    // círculos de arriba
    const k = el("a"),
      s = el("span"),
      i = el("i")
    k.href = "#" + a.id
    if (e.im.length) (i.style.backgroundImage = `url("${par(dir(/\.par\.webp$/.test(dir(e.im[0])) ? e.im[0] : e.im[1] || e.im[0])).replace(/"/g, "%22")}")`), (i.style.backgroundSize = /\.par\.webp$/.test(dir(e.im[0])) ? "150%" : "auto 175%")
    else if (e.ap.length || e.pdf) i.innerHTML = e.ap.length ? '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/></svg>'
    else i.textContent = q + 1
    s.append(i)
    k.append(s, h.corto)
    circ.append(k)
  })
  const ci = el("p", "cie")
  ci.append(el("b", "", "Esto sigue"), H.cierre)
  m.append(ci)
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})()
