// Ver: se arma solo con lo publicado en Editar. Si la base no responde, usa la última copia
;(async () => {
  const $ = (i) => document.getElementById(i),
    el = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    },
    IMG = /^image\/(png|jpe?g|webp|gif|avif)$/
  let ents = [],
    pz = [],
    url = {}
  try {
    if (!CAU.lista) throw 0
    ;[ents, pz] = await Promise.race([Promise.all([CAU.entregables(1), CAU.piezas(1)]), new Promise((_, n) => setTimeout(n, 9000))])
    // quien está ingresado también lee lo interno: acá se muestra solo lo público
    ents = ents.filter((e) => e.publicado)
    pz = pz.filter((p) => p.publicado)
    url = await CAU.links(pz.filter((p) => p.tipo === "archivo").map((p) => p.destino), 21600)
  } catch (e) {
    try {
      const c = await (await fetch("copia/publico.json", { cache: "no-cache" })).json()
      ents = c.entregables
      pz = c.piezas
      url = Object.fromEntries(pz.filter((p) => p.tipo === "archivo").map((p) => [p.destino, "copia/" + p.destino]))
    } catch (x) {}
  }
  const m = $("m"),
    inst = new Map()
  m.removeAttribute("aria-busy")
  for (const e of ents) {
    const l = pz.filter((p) => p.entregable === e.n && (p.tipo !== "archivo" || url[p.destino]) && (p.tipo !== "app" || p.destino === "relevamiento"))
    if (l.length || e.texto_publico) (inst.get(e.instancia) || inst.set(e.instancia, []).get(e.instancia)).push([e, l])
  }
  if (!inst.size) return m.append(el("p", "vacio", "Pronto vas a poder seguir acá el trabajo del plan."))
  let i = 0
  for (const [n, l] of inst) {
    const s = el("section", "inst")
    s.id = "etapa-" + ++i
    s.append(el("h2", "", n))
    const a = el("a", "bot", n)
    a.href = "#" + s.id
    $("nav").append(a)
    for (const [e, ps] of l) {
      const c = el("article", "ent")
      c.id = "entregable-" + e.n
      c.append(el("h3", "", e.titulo), el("p", "es", e.estado === "entregado" ? "Terminado" : "En estudio"))
      if (e.texto_publico) c.append(el("p", "tx", e.texto_publico))
      const g = el("div", "gal")
      for (const p of ps) {
        if (p.tipo === "app") {
          const d = el("div", "mapa"),
            b = el("button", "ab")
          b.append(el("span", "", "Recorrer el mapa con fotos"))
          b.onclick = () => {
            const f = el("iframe")
            f.src = "/relevamiento/"
            f.title = p.titulo
            f.allow = "fullscreen"
            d.replaceChildren(f)
          }
          d.append(b)
          c.append(d)
          const x = el("a", "", "Abrir el mapa en pantalla completa")
          x.href = "/relevamiento/"
          const q = el("p")
          q.style.marginTop = "10px"
          q.append(x)
          c.append(q)
        } else if (p.tipo === "archivo" && IMG.test(p.mime)) {
          const f = el("figure"),
            b = el("button", "im"),
            im = el("img")
          im.src = url[p.destino]
          im.alt = p.titulo
          im.loading = "lazy"
          b.append(im)
          b.onclick = () => {
            const o = $("foto").querySelector("img")
            o.src = im.src
            o.alt = p.titulo
            $("foto").showModal()
          }
          f.append(b, el("figcaption", "", p.detalle || p.titulo))
          g.append(f)
        } else {
          const a = el("a", "bot fi", p.titulo)
          a.href = p.tipo === "link" ? (/^https:\/\//.test(p.destino) ? p.destino : "#") : url[p.destino]
          a.target = "_blank"
          a.rel = "noopener"
          a.append(el("small", "", p.detalle || (p.tipo === "link" ? "Abrir" : p.mime === "application/pdf" ? "Documento PDF" : "Bajar archivo")))
          g.append(a)
        }
      }
      if (g.children.length) c.append(g)
      s.append(c)
    }
    m.append(s)
  }
  $("nav").hidden = inst.size < 2
  $("foto").querySelector("button").onclick = () => $("foto").close()
  $("foto").onclick = (e) => e.target.tagName !== "BUTTON" && $("foto").close()
  if (location.hash) document.querySelector(CSS.escape ? "#" + CSS.escape(location.hash.slice(1)) : location.hash)?.scrollIntoView()
})()
