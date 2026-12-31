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
  const ind = el("div", "ind"),
    fijo = el("nav", "fijo"),
    cor = el("div", "cor"),
    fl = (d) => {
      const b = el("button", "fl " + (d < 0 ? "a" : "s"), d < 0 ? "‹" : "›")
      b.setAttribute("aria-label", d < 0 ? "Publicación anterior" : "Publicación siguiente")
      b.onclick = () => va(d)
      return b
    }
  fijo.setAttribute("aria-label", "Ir a otra publicación")
  if (L.length > 1) {
    ind.append(fl(-1), circ, fl(1))
    const d = el("div")
    d.append(fl(-1), cor, fl(1))
    fijo.append(d)
    m.append(ind)
    document.querySelector("header").append(fijo)
  }
  m.append(ini)
  // qué publicación se está mirando: la última que pasó por debajo del índice
  let cual = -1
  const va = (d) => {
      const l = [...m.querySelectorAll(".pub")],
        n = cual + d
      if (n < 0) scrollTo({ top: 0, behavior: "smooth" })
      else if (l[n]) l[n].scrollIntoView()
    },
    mira = () => {
      if (L.length < 2) return
      const l = [...m.querySelectorAll(".pub")]
      let n = -1
      l.forEach((a, j) => a.getBoundingClientRect().top < 150 && (n = j))
      if (n >= 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = l.length - 1
      fijo.classList.toggle("on", ind.getBoundingClientRect().bottom < 60)
      document.querySelectorAll(".fl").forEach((b) => (b.disabled = b.classList.contains("a") ? n < 0 : n > l.length - 2))
      if (n === cual) return
      cual = n
      ;[...cor.children].forEach((c, j) => {
        c.setAttribute("aria-current", String(j === n))
        if (j === n) cor.scrollTo({ left: c.offsetLeft - cor.clientWidth / 2 + c.clientWidth / 2 - cor.offsetLeft, behavior: "smooth" })
      })
    }
  addEventListener("scroll", mira, { passive: true })

  // ---------- ver en grande
  const comparte = async (u, t) => {
      try {
        if (navigator.share) await navigator.share({ title: t, url: u })
        else await navigator.clipboard.writeText(u), avisar("Link copiado.")
      } catch (x) {}
    },
    mapa = (t) => VISOR.marco("/relevamiento/", t),
    guarda = (b, n) => {
      const a = el("a")
      a.href = URL.createObjectURL(b)
      a.download = n
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 20000)
    },
    limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w -]+/g, "").trim(),
    // baja la lámina en PNG, que se abre en cualquier programa
    baja = async (u, t) => {
      avisar("Preparando la lámina…")
      try {
        const i = await createImageBitmap(await (await fetch(u)).blob()),
          c = el("canvas")
        c.width = i.width
        c.height = i.height
        c.getContext("2d").drawImage(i, 0, 0)
        const b = await new Promise((r) => c.toBlob(r, "image/png"))
        guarda(b, "Plan Integral CAU - " + limpio(t) + ".png")
      } catch (x) {
        window.open(u, "_blank", "noopener")
      }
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
    c.gr = Array.from({ length: n }, (_, j) => ({
      alt: `Página ${j + 1}`,
      nota: c.nota,
      baja: () => window.open(u, "_blank", "noopener"),
      dibuja: async () => {
        const p = await d.getPage(j + 1),
          v = p.getViewport({ scale: 1 }),
          k = Math.min(4200 / Math.max(v.width, v.height), 2.5 * (devicePixelRatio || 1) * Math.min(innerWidth / v.width, innerHeight / v.height)),
          w = p.getViewport({ scale: k }),
          cv = el("canvas")
        cv.width = w.width
        cv.height = w.height
        await p.render({ canvasContext: cv.getContext("2d"), viewport: w }).promise
        return cv
      },
    }))
    for (let i = 1; i <= n; i++) {
      const la = el("div", "lam"),
        cv = el("canvas"),
        b = el("button")
      b.setAttribute("aria-label", `Ver en grande la página ${i} de ${d.numPages}`)
      b.onclick = () => c.grande(i - 1)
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
    // deja el carrusel en una lámina, sin animación
    c.pon = (n) => {
      c.i = n
      c.pis.scrollTo({ left: n * c.pis.clientWidth, behavior: "instant" })
      marca()
    }
    let an = 0
    new ResizeObserver(() => {
      if (an && an !== c.pis.clientWidth) c.pon(c.i)
      an = c.pis.clientWidth
    }).observe(c.pis)
    c.pis.onscroll = () => {
      if (an && an !== c.pis.clientWidth) return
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
      ex = e.ap.length
    c.nota = h.texto.replace(/ (Desliz|Pas|Sub)[^.]*\.$/, "")
    c.gr = e.im.map((p) => {
      const u = dir(p)
      return { g: (an) => (an ? u : par(u)), mini: par(u), alt: p.titulo, nota: (p.detalle ? p.detalle + "\n\n" : p.titulo + ".\n\n") + c.nota, baja: () => baja(u, p.titulo) }
    })
    c.grande = (n) => VISOR.abre(c.gr, n, { titulo: e.titulo, id: a.id, comparte, alCerrar: (k) => c.pon(k + ex) })
    a.c = c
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
      b.onclick = () => c.grande(i)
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
      a.carga = () => (a.lista = a.lista || paginas(dir(e.pd[0]), c).catch((x) => console.warn("No se pudo mostrar el PDF", x)))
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
    co.onclick = () => comparte(location.origin + location.pathname + "#" + a.id, e.titulo)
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
    const t = el("a"),
      ti2 = i.cloneNode(true)
    t.href = k.href
    t.append(ti2, h.corto)
    cor.append(t)
  })
  const ci = el("p", "cie")
  ci.append(el("b", "", "Esto sigue"), H.cierre)
  m.append(ci)
  mira()
  // el link puede llevar a una publicación o a una de sus láminas: #entregable-4/2
  const [id, nl] = location.hash.slice(1).split("/"),
    ar = id && document.getElementById(id)
  if (ar) {
    ar.scrollIntoView({ behavior: "instant" })
    if (nl && ar.c) {
      history.replaceState(null, "", "#" + id)
      if (ar.carga) await ar.carga()
      if (ar.c.gr.length) ar.c.grande(Math.max(0, (parseInt(nl) || 1) - 1))
    }
  }
})()
