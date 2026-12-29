// Diagramas de relaciones por sector. Cada burbuja, flecha y posición es una fila: así dos personas pueden editar a la vez
;(async () => {
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
    nf = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    m2 = (x) => nf.format(x) + " m²",
    r4 = (x) => Math.round(x * 1e4) / 1e4,
    azar = () => Math.random().toString(36).slice(2, 11),
    CLAVE = "cau-diag-pend"
  const cartel = (t, a, h) => ($("abre").innerHTML = `<p>${esc(t)}</p><a class="bot" href="${esc(h)}">${esc(a)}</a>`)
  let yo, S, MIN
  try {
    if (!CAU.lista) return cartel("La base todavía no está conectada.", "Volver", "./")
    yo = await CAU.yo()
    if (!yo) return location.replace("./?a=diagramas.html")
    const d = await CAU.datos()
    if (!d.programa) return cartel("Faltan los datos del programa. Se cargan una sola vez desde los entregables.", "Ir a cargarlos", "./")
    const p = JSON.parse(d.programa)
    S = p.p
    MIN = p.min || {}
  } catch (e) {
    console.error(e)
    return cartel("No se pudo conectar. Revisá internet y probá de nuevo.", "Probar de nuevo", "diagramas.html")
  }
  let sec = null, // sector abierto
    I = new Map(), // filas del sector
    N = new Map(), // burbujas y pasos, con lo que se dibuja
    F = [], // flechas
    pend = new Map(),
    atras = [],
    adel = [],
    sel = null,
    traza = null,
    v = { x: 0, y: 0, z: 1 },
    ap = new Map(),
    arr = null,
    cola = false,
    turno = 0,
    TD = new Map(), // pasos, partes, flechas y recorridos de todos los sectores
    G0 = null,
    via = [], // recorrido resaltado
    tq = { k: null, t: 0 }
  const G = () => (G0 = G0 || REC.grafo(S, [...TD.values()])),
    trae = (id) => I.get(id) || TD.get(id)
  try {
    pend = new Map(JSON.parse(localStorage.getItem(CLAVE) || "[]"))
  } catch (e) {}

  // ---------- avisos
  let ta
  const avisar = (t) => {
    $("aviso").textContent = t
    $("aviso").classList.add("ver")
    clearTimeout(ta)
    ta = setTimeout(() => $("aviso").classList.remove("ver"), 3400)
  }
  const estado = (t, mal) => (($("gua").innerHTML = mal ? esc(t) : `<span>${esc(t)}</span>`), $("gua").classList.toggle("mal", !!mal))
  function dial(h, f) {
    $("dlg").innerHTML = h
    $("dlg").showModal()
    $("dlg").querySelectorAll("[data-no]").forEach((b) => (b.onclick = () => $("dlg").close()))
    f($("dlg"))
  }
  const pregunta = (t, x, si, f) =>
    dial(`<h2>${esc(t)}</h2><p>${esc(x)}</p><div class="f"><button data-no>Cancelar</button><button class="pri" id="si">${esc(si)}</button></div>`, () => {
      $("si").onclick = () => ($("dlg").close(), f())
    })

  // ---------- guardar
  let subiendo = false,
    tr
  const anota = () => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify([...pend]))
    } catch (e) {}
  }
  async function sube() {
    if (subiendo || !pend.size) return
    subiendo = true
    clearTimeout(tr)
    const l = [...pend]
    estado("Guardando…")
    try {
      await CAU.diagGuarda(
        l.filter((x) => x[1]).map((x) => x[1]),
        l.filter((x) => !x[1]).map((x) => x[0]),
      )
      for (const [k, f] of l) if (pend.get(k) === f) pend.delete(k)
      anota()
      estado("Guardado")
      subiendo = false
      if (pend.size) sube()
    } catch (e) {
      console.error(e)
      subiendo = false
      estado("Sin guardar: reintentando", true)
      tr = setTimeout(sube, 4000)
    }
  }
  addEventListener("online", sube)
  const pon = (id, f) => {
    const t = f || trae(id)
    if (t && t.tipo !== "lugar") (f ? TD.set(id, f) : TD.delete(id)), (G0 = null)
    if (f && f.sector === sec.id) I.set(id, f)
    else I.delete(id)
    pend.set(id, f || null)
  }
  // c = [[id, fila nueva o null]]
  function haz(c, sinHist) {
    const h = c.map(([id, f]) => [id, trae(id) || null, f || null])
    c.forEach(([id, f]) => pon(id, f))
    if (!sinHist) {
      atras.push(h)
      if (atras.length > 100) atras.shift()
      adel = []
    }
    anota()
    rehace()
    clearTimeout(tr)
    tr = setTimeout(sube, 150)
  }
  function vuelve(de, a, i) {
    const h = de.pop()
    if (!h) return
    a.push(h)
    h.forEach((x) => pon(x[0], x[i]))
    anota()
    rehace()
    sube()
  }
  const fila = (id, tipo, d) => ({ id, sector: sec.id, tipo, d }),
    lugar = (k, x, y) => ["l:" + k, fila("l:" + k, "lugar", { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })],
    flecha = (a, b, s) => ["e:" + a + ">" + b, fila("e:" + a + ">" + b, "flecha", { a, b, s: !!s })]

  // ---------- modelo
  const FN = new Map()
  S.forEach((s) => s.u.forEach((u, i) => u.f.forEach((f) => FN.set(f[2], { k: f[2], n: f[0], m: f[1], q: f[4] || 1, u: i, s }))))
  const esCi = (n) => /^(circulaci|paso com|accesos? al campo)/i.test(n)
  function corta(t, w) {
    const o = []
    let l = ""
    for (const p of t.split(" ")) {
      if (l && (l + " " + p).length > w) o.push(l), (l = p)
      else l = l ? l + " " + p : p
    }
    if (l) o.push(l)
    if (o.length > 4) (o.length = 4), (o[3] = o[3].slice(0, w - 1) + "…")
    return o
  }
  function modelo() {
    N = new Map()
    const pa = new Map()
    for (const r of I.values()) if (r.tipo === "parte" && FN.has(r.d.f)) (pa.get(r.d.f) || pa.set(r.d.f, []).get(r.d.f)).push(r)
    let mx = 0
    sec.u.forEach((u, i) =>
      u.f.forEach((f) => {
        const p = pa.get(f[2])
        if (p) p.sort((a, b) => (a.id < b.id ? -1 : 1)).forEach((r) => N.set(r.id, { k: r.id, n: r.d.n, m: r.d.m, u: i, f: f[2], p: true }))
        else N.set(f[2], { k: f[2], n: f[0], m: f[1], q: f[4] || 1, u: i, f: f[2] })
      }),
    )
    N.forEach((n) => (mx = Math.max(mx, n.m)))
    const K = 88 / Math.sqrt(mx || 1)
    N.forEach((n) => {
      n.r = Math.max(24, K * Math.sqrt(n.m))
      n.chica = K * Math.sqrt(n.m) < 24
      n.ci = esCi(n.n)
      n.den = n.r >= 44
      n.t = corta(n.n, n.den ? Math.max(9, Math.round(n.r / 4.2)) : 17)
      if (n.den && (n.t.length * 15 + 15 > n.r * 1.7 || Math.max(...n.t.map((x) => x.length)) * 7.2 > n.r * 1.86)) (n.den = false), (n.t = corta(n.n, 20))
      n.w = n.den ? n.r * 2 : Math.max(n.r * 2, Math.max(...n.t.map((x) => x.length)) * 6.6, 60)
      n.ab = n.den ? n.r : n.r + 8 + n.t.length * 14 + 14
      n.ar = n.r
    })
    for (const r of I.values())
      if (r.tipo === "paso") {
        const c = r.d.t === "calle",
          t = corta(r.d.n, 16),
          u = r.d.u != null && sec.u[r.d.u] ? r.d.u : null
        N.set(r.id, { k: r.id, n: r.d.n, x0: true, calle: c, tp: r.d.t, r: r.d.r, u, m: 0, t, w: c ? 30 : Math.max(...t.map((x) => x.length)) * 7 + 26, ar: c ? Math.max(80, r.d.n.length * 4.6 + 14) : t.length * 8 + 9 })
        const n = N.get(r.id)
        n.ab = n.ar
      }
    F = [...I.values()].filter((r) => r.tipo === "flecha" && N.has(r.d.a) && N.has(r.d.b)).map((r) => ({ id: r.id, a: r.d.a, b: r.d.b, s: r.d.s }))
    // cuántos pasos hay desde la calle, y por dónde se llega
    N.forEach((n) => ((n.d = null), (n.de = null)))
    const ini = [...N.values()].filter((n) => n.calle),
      va = (q) => {
        while (q.length) {
          const a = q.shift()
          for (const f of F) if (f.a === a.k && N.get(f.b).d == null) (N.get(f.b).d = a.d + 1), (N.get(f.b).de = a.k), q.push(N.get(f.b))
        }
      }
    ini.forEach((n) => (n.d = 0))
    va(ini)
    // lo que llega desde otro sector
    const otros = [...N.values()].filter((n) => n.d == null && n.x0 && F.some((f) => f.a === n.k))
    otros.forEach((n) => ((n.d = 1), (n.otro = true)))
    va(otros)
  }
  const titulo = (u) => u.n + ", " + m2(u.m),
    ancho = (u) => Math.min(430, titulo(u).length * 7.9 + 30)
  // ---------- acomodar: de izquierda a derecha según los pasos desde la calle
  function acomoda() {
    const L = new Map(),
      cajas = sec.u
        .map((u, i) => ({ i, l: [...N.values()].filter((n) => n.u === i) }))
        .filter((c) => c.l.length),
      G = 74
    for (const c of cajas) {
      const mx = Math.max(1, ...c.l.map((n) => n.d || 0)),
        cols = new Map()
      c.l.forEach((n) => {
        const d = n.d == null ? mx + 1 : n.d
        ;(cols.get(d) || cols.set(d, []).get(d)).push(n)
      })
      c.d = Math.min(...cols.keys())
      const pos = new Map()
      let x = 0
      const listo = []
      for (const d of [...cols.keys()].sort((a, b) => a - b)) {
        const l = cols.get(d),
          ord = new Map(
            l.map((n) => {
              const p = F.filter((f) => f.b === n.k && pos.has(f.a)).map((f) => pos.get(f.a))
              return [n.k, p.length ? p.reduce((a, b) => a + b, 0) / p.length : 0]
            }),
          )
        l.sort((a, b) => ord.get(a.k) - ord.get(b.k) || (a.ci ? 1 : 0) - (b.ci ? 1 : 0) || b.m - a.m)
        const nc = Math.ceil(l.length / 5.01),
          por = Math.ceil(l.length / nc)
        for (let j = 0; j < nc; j++) {
          const g = l.slice(j * por, j * por + por),
            w = Math.max(...g.map((n) => n.w)),
            h = g.reduce((a, n) => a + n.ar + n.ab, 0) + 26 * (g.length - 1)
          let y = -h / 2 + (nc > 1 && j % 2 ? 34 : 0)
          for (const n of g) {
            pos.set(n.k, y + n.ar)
            listo.push([n.k, x + w / 2, y + n.ar])
            y += n.ar + n.ab + 26
          }
          x += w + (j < nc - 1 ? 34 : G)
        }
      }
      c.wp = x - G
      c.w = Math.max(c.wp, ancho(sec.u[c.i]) - 44)
      c.p = listo
      const ys = listo.flatMap(([k, , y]) => [y - N.get(k).ar, y + N.get(k).ab])
      c.y0 = Math.min(...ys)
      c.h = Math.max(...ys) - c.y0
    }
    // las cajas se acomodan en columnas: se prueban lugares hasta que las flechas crucen menos recuadros ajenos
    const SX = 130,
      SY = 124,
      ubic = (cols) => {
        const L = new Map(),
          R = []
        let x = 0
        for (const col of cols) {
          const h = col.reduce((a, b) => a + b.h + SY, -SY),
            w = Math.max(...col.map((b) => b.w))
          let y = -h / 2
          for (const c of col) {
            const x0 = x + (w - c.w) / 2 + (c.w - c.wp) / 2
            c.p.forEach(([k, a, b]) => L.set(k, [x0 + a, y + b - c.y0]))
            R.push([c.i, x + (w - c.w) / 2 - 22, y - 46, x + (w + c.w) / 2 + 22, y + c.h + 20])
            y += c.h + SY
          }
          x += w + SX
        }
        return { L, R, W: x - SX }
      },
      corta1 = (x1, y1, x2, y2, r) => {
        let a = 0,
          b = 1
        for (const [p, q] of [[x1 - x2, x1 - r[1]], [x2 - x1, r[3] - x1], [y1 - y2, y1 - r[2]], [y2 - y1, r[4] - y1]]) {
          if (!p) { if (q < 0) return false; continue }
          const t = q / p
          p < 0 ? (a = Math.max(a, t)) : (b = Math.min(b, t))
        }
        return a < b
      },
      costo = (cols) => {
        const { L, R, W } = ubic(cols),
          H = Math.max(...R.map((r) => r[4])) - Math.min(...R.map((r) => r[2]))
        let c = 17 / Math.min(1500 / (W + 420), 900 / H, 1.2)
        for (const f of F) {
          const A = N.get(f.a),
            B = N.get(f.b),
            a = L.get(f.a) || (L.get(f.b) && [-150, A.calle ? L.get(f.b)[1] * 0.6 : L.get(f.b)[1]]),
            b = L.get(f.b)
          if (!a || !b) continue
          for (const r of R) if (r[0] !== A.u && r[0] !== B.u && corta1(a[0], a[1], b[0], b[1], r)) c += 2.2
          if (A.u === B.u) continue
          c += Math.hypot(a[0] - b[0], a[1] - b[1]) / 900 + (b[0] < a[0] - 20 ? 3 : 0)
          const dx = b[0] - a[0],
            dy = b[1] - a[1],
            q = dx * dx + dy * dy || 1
          L.forEach((o, k) => {
            if (k === f.a || k === f.b) return
            const t = ((o[0] - a[0]) * dx + (o[1] - a[1]) * dy) / q
            if (t > 0 && t < 1 && Math.hypot(a[0] + dx * t - o[0], a[1] + dy * t - o[1]) < N.get(k).r) c += 3.5
          })
        }
        return c
      }
    let cols = []
    for (const d of [...new Set(cajas.map((c) => c.d))].sort((a, b) => a - b)) cols.push(cajas.filter((c) => c.d === d))
    let mejor = costo(cols)
    for (let vuelta = 0, sigue = true; sigue && vuelta < 12; vuelta++) {
      sigue = false
      for (const c of cajas) {
        const base = cols.map((l) => l.filter((o) => o !== c)).filter((l) => l.length)
        for (let k = 0; k <= base.length; k++) {
          const pru = [[...base.slice(0, k), [c], ...base.slice(k)]]
          if (k < base.length) for (let q = 0; q <= base[k].length; q++) pru.push(base.map((l, n) => (n === k ? [...l.slice(0, q), c, ...l.slice(q)] : l)))
          for (const t of pru) {
            const z = costo(t)
            if (z < mejor - 1e-6) (mejor = z), (cols = t), (sigue = true)
          }
        }
      }
    }
    const fi = ubic(cols)
    fi.L.forEach((p, k) => L.set(k, p))
    const fin = fi.W,
      ex = [...N.values()].filter((n) => n.x0 && n.u == null),
      sale = (n) => n.d > 0 && !n.otro && !F.some((f) => f.a === n.k) && F.some((f) => f.b === n.k && N.get(f.a).u != null),
      vec = (n) => {
        const l = F.filter((f) => f.a === n.k || f.b === n.k)
          .map((f) => L.get(f.a === n.k ? f.b : f.a))
          .filter(Boolean)
          .map((p) => p[1])
        return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0
      },
      pone = (l, x) => {
        const o = l.map((n) => ({ n, y: vec(n) })).sort((a, b) => a.y - b.y)
        const me = o.reduce((a, b) => a + b.y, 0) / (o.length || 1)
        o.forEach((p, i) => i && (p.y = Math.max(p.y, o[i - 1].y + o[i - 1].n.ar + p.n.ar + 26)))
        const co = o.reduce((a, b) => a + b.y, 0) / (o.length || 1) - me
        o.forEach((p) => L.set(p.n.k, [x, p.y - co]))
      }
    pone(ex.filter(sale), fin + 130)
    // un paso entre dos espacios va debajo, a mitad de camino
    const medio = ex.filter((n) => !sale(n) && F.some((f) => f.b === n.k && N.get(f.a).u != null)),
      piso = Math.max(...fi.R.map((r) => r[4]))
    medio.forEach((n, i) => {
      const l = F.filter((f) => f.a === n.k || f.b === n.k).map((f) => L.get(f.a === n.k ? f.b : f.a)).filter(Boolean)
      L.set(n.k, [l.reduce((a, p) => a + p[0], 0) / l.length, piso + 60 + i * 70])
    })
    const iz = ex.filter((n) => !sale(n) && !medio.includes(n)),
      ds = [...new Set(iz.map((n) => n.d || 0))].sort((a, b) => b - a)
    ds.forEach((d, i) => pone(iz.filter((n) => (n.d || 0) === d), -130 - i * 150))
    return L
  }
  const ubica = () => N.forEach((n) => { const l = I.get("l:" + n.k); if (l) (n.x = l.d.x), (n.y = l.d.y) })
  function rehace() {
    modelo()
    ubica()
    const sin = [...N.values()].filter((n) => n.x == null)
    if (sin.length) {
      const L = acomoda(),
        todas = sin.length === N.size
      // si falta alguna suelta, va al lado de su grupo
      sin.forEach((n) => {
        let p = L.get(n.k)
        const me = (l) => (l.length ? [l.reduce((a, o) => a + o.x, 0) / l.length, l.reduce((a, o) => a + o.y, 0) / l.length] : null),
          // si es de un recuadro, se acomoda respecto de sus vecinos del mismo recuadro
          vec = (l) => l.filter((o) => o.x != null && (n.u == null || o.u === n.u))
        let an = me(vec(F.filter((f) => f.b === n.k).map((f) => N.get(f.a)))),
          de = me(vec(F.filter((f) => f.a === n.k).map((f) => N.get(f.b))))
        if (n.u != null && !an && de) an = [de[0] - 260, de[1]]
        if (n.u != null && an && !de) de = [an[0] + 260, an[1]]
        if (!todas && an && de) {
          // entre lo que llega y lo que sigue, corrido si ya hay algo ahí
          p = [(an[0] + de[0]) / 2, (an[1] + de[1]) / 2]
          for (let i = 0; i < 12 && [...N.values()].some((o) => o !== n && o.x != null && Math.abs(o.x - p[0]) < (o.w + n.w) / 2 + 6 && p[1] - n.ar < o.y + o.ab + 6 && p[1] + n.ab > o.y - o.ar - 6); i++) p[1] -= 26
        } else if (!todas) {
          const h = [...N.values()].filter((o) => o.x != null && (n.u == null ? true : o.u === n.u))
          if (h.length) p = n.u == null ? [Math.min(...h.map((o) => o.x)) - 60, Math.max(...h.map((o) => o.y)) + 120] : [h[h.length - 1].x + 20, Math.max(...h.map((o) => o.y + o.ab)) + 40]
        }
        n.x = p[0]
        n.y = p[1]
      })
      if (todas && I.size) {
        sin.forEach((n) => pon(...lugar(n.k, n.x, n.y)))
        anota()
        sube()
      }
    }
    if (sel && !N.has(sel) && !F.some((f) => f.id === sel) && !(TD.get(sel) && TD.get(sel).tipo === "recorrido")) sel = null
    dibuja()
    panel()
    $("un").disabled = !atras.length
    $("re").disabled = !adel.length
  }

  // ---------- dibujo
  const CSS = `text{font-family:Poppins,system-ui,sans-serif;text-anchor:middle;pointer-events:none}.caja{fill:var(--piso);stroke:var(--line);cursor:move}[data-c]:hover .caja{stroke:var(--mut)}.tc{text-anchor:start;font-size:14px;font-weight:600;fill:var(--mut);pointer-events:auto;cursor:move}.b{fill:var(--ink);stroke:var(--ink);stroke-width:1.6}.ci .b{fill:var(--bg);stroke-dasharray:6 4}.n{font-size:12.5px;font-weight:600;fill:var(--ink)}.m{font-size:12px;fill:var(--mut)}.ha text{paint-order:stroke;stroke:var(--piso);stroke-width:5;stroke-linejoin:round}.den .n,.den .m{fill:var(--bg)}.ci .n{fill:var(--ink)}.ci .m{fill:var(--mut)}.pa{fill:var(--bg);stroke:var(--mut);stroke-width:1.5}.ca{fill:var(--calle)}.ct{fill:#fff;font-size:13px;font-weight:600}.fl{fill:none;stroke:var(--fle);stroke-width:1.7}.sug{stroke-dasharray:3 5}.pu{fill:var(--fle)}.lm{stroke:var(--ink);stroke-width:1.6;stroke-dasharray:14 5 2 5}.lt{font-size:12px;fill:var(--mut)}.toca{stroke:transparent;stroke-width:18;fill:none;cursor:pointer}.apaga{opacity:.18}.ruta .fl{stroke:var(--rt,var(--red));stroke-width:3;stroke-dasharray:none}.ruta .pu{fill:var(--rt,var(--red))}.g{cursor:move}.sel .b,.sel .pa,.sel .ca{stroke:var(--red);stroke-width:4;stroke-dasharray:none}.fsel .fl{stroke:var(--red);stroke-width:3}.fsel .pu{fill:var(--red)}.asa{fill:var(--red);cursor:crosshair}.as{fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.nueva{stroke:var(--red);stroke-width:2.5;fill:none;pointer-events:none}`
  const VAR = "--fle:light-dark(#55575f,#b9bbc6);--calle:light-dark(#6b6c78,#5a5c68)"
  const borde = (n, dx, dy, ex = 0) => {
    const d = Math.hypot(dx, dy) || 1
    if (!n.x0) return (n.r + ex) / d
    const w = n.w / 2 + ex,
      h = n.ar + ex
    return Math.min(w / (Math.abs(dx) || 1e-6), h / (Math.abs(dy) || 1e-6))
  }
  // la calle es una barra: la flecha sale a la altura del destino
  function tramo(a, b) {
    let ax = a.x, ay = a.y, bx = b.x, by = b.y
    if (a.calle) ay = Math.max(a.y - a.ar + 8, Math.min(a.y + a.ar - 8, by))
    if (b.calle) by = Math.max(b.y - b.ar + 8, Math.min(b.y + b.ar - 8, ay))
    if (a.calle) ax += (Math.sign(bx - ax) || 1) * 15
    if (b.calle) bx += (Math.sign(ax - bx) || 1) * 15
    const dx = bx - ax,
      dy = by - ay,
      p = a.calle ? 0 : borde(a, dx, dy, 2),
      q = b.calle ? 0 : borde(b, dx, dy, 3)
    if (p + q >= 1) return null
    return [ax + dx * p, ay + dy * p, bx - dx * q, by - dy * q]
  }
  const punta = ([x1, y1, x2, y2]) => {
    const a = Math.atan2(y2 - y1, x2 - x1),
      f = (g, r) => `${(x2 - Math.cos(a + g) * r).toFixed(1)} ${(y2 - Math.sin(a + g) * r).toFixed(1)}`
    return `M${x2.toFixed(1)} ${y2.toFixed(1)}L${f(0.42, 10)}L${f(-0.42, 10)}Z`
  }
  const caminoA = (k) => {
    const c = REC.caminos(G(), k, 1)[0]
    return c || []
  }
  const caminoLocal = (k) => {
    const o = []
    for (let n = N.get(k); n; n = n.de && N.get(n.de)) o.unshift(n.k)
    return o
  }
  const marcos = () =>
    sec.u
      .map((u, i) => {
        const l = [...N.values()].filter((n) => n.u === i)
        if (!l.length) return null
        let x = Math.min(...l.map((n) => n.x - n.w / 2)) - 22,
          w = Math.max(...l.map((n) => n.x + n.w / 2)) + 22 - x
        const f = ancho(u) - w
        if (f > 0) (x -= f / 2), (w += f)
        const y = Math.min(...l.map((n) => n.y - n.ar)) - 46
        return { i, n: u.n, m: u.m, x, y, w, h: Math.max(...l.map((n) => n.y + n.ab)) + 20 - y }
      })
      .filter(Boolean)
  function cuerpo() {
    const nodo = sel && N.get(sel),
      rec = sel && TD.get(sel) && TD.get(sel).tipo === "recorrido" ? TD.get(sel) : null,
      g = G(),
      ca = (via = nodo ? caminoA(sel) : rec ? rec.d.p.map(g.ali) : []),
      ru = new Set(ca.slice(1).map((k, i) => ca[i] + ">" + k)),
      cerca = new Set([...N.keys()].filter((k) => ca.includes(g.ali(k)))),
      ap = !!(nodo || rec)
    if (nodo) F.forEach((f) => (f.a === sel && cerca.add(f.b), f.b === sel && cerca.add(f.a)))
    let h = ""
    for (const c of marcos()) {
      const t = c.n + ", " + m2(c.m),
        max = t.length * 7.9 + 28 <= c.w ? 999 : Math.max(8, Math.floor((c.w - 34) / 8.3))
      h += `<g data-c="${c.i}"><title>${esc(t)}</title><rect class="caja" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="18"/><text class="tc" x="${c.x + 14}" y="${c.y + 23}">${esc(t.length > max ? t.slice(0, max - 1) + "…" : t)}</text></g>`
    }
    // línea municipal: entre la calle y lo que sigue, si hay lugar
    const cs = [...N.values()].filter((n) => n.calle),
      re = [...N.values()].filter((n) => !n.calle)
    if (cs.length && re.length) {
      const a = Math.max(...cs.map((n) => n.x + 15)),
        b = Math.min(...re.map((n) => n.x - n.w / 2 - (n.x0 ? 0 : 22)))
      if (b - a > 24) {
        const x = a + Math.min(34, (b - a) / 2),
          y1 = Math.min(...cs.map((n) => n.y - n.ar)) - 14,
          y2 = Math.max(...cs.map((n) => n.y + n.ar)) + 14
        h += `<path class="lm" d="M${x} ${y1}V${y2}"/><text class="lt" x="${x}" y="${y1 - 7}">Línea municipal</text>`
      }
    }
    for (const f of F) {
      const t = tramo(N.get(f.a), N.get(f.b))
      if (!t) continue
      const d = `M${t[0].toFixed(1)} ${t[1].toFixed(1)}L${t[2].toFixed(1)} ${t[3].toFixed(1)}`,
        r = ru.has(g.ali(f.a) + ">" + g.ali(f.b))
      h += `<g data-f="${esc(f.id)}" class="${f.id === sel ? "fsel" : r ? "ruta" : ap && f.a !== sel && f.b !== sel ? "apaga" : ""}"><path class="fl ${f.s ? "sug" : ""}" d="${d}"/><path class="pu" d="${punta(t)}"/><path class="toca" d="${d}"/></g>`
    }
    for (const n of N.values()) {
      const c = `g ${n.ci ? "ci" : ""} ${n.den ? "den" : n.x0 ? "" : "ha"} ${n.k === sel || (traza && traza.a === n.k) ? "sel" : ""} ${ap && !cerca.has(n.k) && !traza ? "apaga" : ""}`
      h += `<g data-k="${esc(n.k)}" class="${c}" transform="translate(${n.x} ${n.y})" tabindex="0" role="button" aria-label="${esc((n.r && G().N.has(n.r) ? "De otro sector: " : "") + n.n + (n.m ? ", " + m2(n.m) : ""))}">`
      if (n.calle) h += `<rect class="ca" x="-15" y="${-n.ar}" width="30" height="${n.ar * 2}" rx="6"/><text class="ct" transform="rotate(-90)" y="5">${esc(n.n)}</text>`
      else if (n.x0) h += `<rect class="pa" x="${-n.w / 2}" y="${-n.ar}" width="${n.w}" height="${n.ar * 2}" rx="14"/>` + n.t.map((t, i) => `<text class="n" y="${(i - (n.t.length - 1) / 2) * 16 + 4.5}">${esc(t)}</text>`).join("")
      else {
        const y = n.den ? -(n.t.length * 15) / 2 + 4 : n.r + 17
        h += `<circle class="b" r="${n.r}"/>${n.t.map((t, i) => `<text class="n" y="${y + i * (n.den ? 15 : 14)}">${esc(t)}</text>`).join("")}<text class="m" y="${y + n.t.length * (n.den ? 15 : 14)}">${m2(n.m)}</text>`
      }
      h += "</g>"
    }
    return h
  }
  function dibuja() {
    if (!sec) return
    let h = `<style>${CSS}</style><g id="mu" style="${VAR};${TD.get(sel) && TD.get(sel).tipo === "recorrido" ? "--rt:" + REC.per(TD.get(sel).d.q).c : ""}" transform="translate(${v.x} ${v.y}) scale(${v.z})">` + cuerpo()
    const n = sel && N.get(sel)
    if (n && !traza) {
      const x = n.x + (n.x0 ? n.w / 2 : n.r) + 20
      h += `<g data-asa="1"><title>Arrastrá para trazar una flecha</title><circle class="asa" cx="${x}" cy="${n.y}" r="15"/><path class="as" d="M${x - 6} ${n.y}h12m-5-5 5 5-5 5"/></g>`
    }
    if (traza && traza.a && traza.p) h += `<path class="nueva" d="M${N.get(traza.a).x} ${N.get(traza.a).y}L${traza.p[0]} ${traza.p[1]}"/>`
    $("sv").innerHTML = h + "</g>"
    $("sv").classList.toggle("tr", !!traza)
    $("gu").hidden = !traza
    if (traza) $("gu").firstElementChild.textContent = traza.a ? `Desde ${N.get(traza.a).n}: tocá a dónde se pasa` : "Tocá el espacio desde donde sale la flecha"
  }
  const caja = () => {
    const l = [...N.values()],
      q = marcos()
    const x = Math.min(...l.map((n) => n.x - n.w / 2 - (n.calle ? 30 : 0)), ...q.map((c) => c.x)),
      y = Math.min(...l.map((n) => n.y - n.ar - (n.calle ? 36 : 0)), ...q.map((c) => c.y))
    return [x, y, Math.max(...l.map((n) => n.x + n.w / 2), ...q.map((c) => c.x + c.w)) - x, Math.max(...l.map((n) => n.y + n.ab), ...q.map((c) => c.y + c.h)) - y]
  }
  function encuadra() {
    if (!N.size) return
    const [x, y, w, h] = caja(),
      W = $("sv").clientWidth,
      H = $("sv").clientHeight,
      ab = 70
    v.z = Math.min((W - 40) / w, (H - 24 - ab) / h, 1.4)
    v.x = (W - w * v.z) / 2 - x * v.z
    v.y = 16 + (H - 16 - ab - h * v.z) / 2 - y * v.z
    dibuja()
  }
  function zoom(f, x = $("sv").clientWidth / 2, y = $("sv").clientHeight / 2) {
    const z = Math.max(0.12, Math.min(4, v.z * f))
    v.x = x - ((x - v.x) * z) / v.z
    v.y = y - ((y - v.y) * z) / v.z
    v.z = z
    dibuja()
  }

  // ---------- panel
  const listaP = (c, t) => {
    const g = G()
    let a = null
    return c.length > 1
      ? `<h3>${t}</h3><ol>${c
          .map((x, i) => {
            const n = g.N.get(x)
            if (!n) return "<li>Un paso que ya no está</li>"
            const s = n.s !== a && !(n.t === "calle") && n.s !== sec ? n.s.n : ""
            if (n.t !== "calle") a = n.s
            return `<li>${esc(n.n)}${n.t !== "espacio" && n.t !== "calle" && n.t !== "paso" ? ` <small>${esc(REC.TIPOS[n.t].toLowerCase())}</small>` : ""}${s ? `<br><small>${esc(s)}</small>` : ""}${i && !g.F.has(g.ali(c[i - 1]) + ">" + g.ali(x)) ? '<br><small style="color:var(--link)">Ya no hay una flecha hasta acá</small>' : ""}</li>`
          })
          .join("")}</ol>`
      : ""
  }
  const recs = () => [...TD.values()].filter((r) => r.tipo === "recorrido").sort((a, b) => a.d.n.localeCompare(b.d.n, "es")),
    botR = (l) => `<div class="rl">${l.map((r) => `<button data-rr="${esc(r.id)}"><i style="background:${REC.per(r.d.q).c}"></i><span>${esc(r.d.n)}${REC.rotos(G(), r.d.p) ? ' <small style="color:var(--link)">hay que revisarlo</small>' : ""}</span></button>`).join("")}</div>`,
    PEROP = (q) => REC.PER.map((p) => `<option value="${p.k}" ${p.k === q ? "selected" : ""}>${esc(p.n)}</option>`).join(""),
    TIOP = (t) => ["paso", "espera", "filtro", "rampa", "nucleo", "circ"].map((k) => `<option value="${k}" ${k === t ? "selected" : ""}>${REC.TIPOS[k]}</option>`).join("")
  // otros recorridos que usan alguno de los mismos espacios
  const relac = (id, p) => {
    const g = G(),
      m = new Set(p.map(g.ali).filter((k) => g.N.has(k) && g.N.get(k).t !== "calle"))
    return recs()
      .filter((r) => r.id !== id)
      .map((r) => [r, r.d.p.map(g.ali).filter((k) => m.has(k))])
      .filter((x) => x[1].length)
  }
  const relH = (id, p) => {
    const g = G(),
      l = relac(id, p)
    return l.length
      ? `<h3>Se relaciona con</h3><div class="rl">${l.map(([r, c]) => `<button data-rr="${esc(r.id)}"><i style="background:${REC.per(r.d.q).c}"></i><span>${esc(r.d.n)}<br><small style="color:var(--mut)">${c.length > 1 ? `Comparten ${c.length} espacios, de ${esc(g.N.get(c[0]).n.toLowerCase())} a ${esc(g.N.get(c[c.length - 1]).n.toLowerCase())}` : `Comparten ${esc(g.N.get(c[0]).n.toLowerCase())}`}</small></span></button>`).join("")}</div>`
      : ""
  }
  const PASOS = (k) => {
    return listaP(caminoA(k), "Cómo se llega")
  }
  const LEY = `<div class="ley"><svg viewBox="0 0 44 20"><circle cx="22" cy="10" r="8" fill="currentColor"/></svg><span>Espacio, a escala según sus m². Los más chicos están agrandados para poder tocarlos.</span><svg viewBox="0 0 44 20"><circle cx="22" cy="10" r="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.5"/></svg><span>Circulación</span><svg viewBox="0 0 44 20"><rect x="4" y="3" width="36" height="14" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>Paso sin m² en este sector</span><svg viewBox="0 0 44 20"><path d="M2 10h34" stroke="currentColor" stroke-width="2" stroke-dasharray="3 5"/><path d="M42 10l-9-4v8z" fill="currentColor"/></svg><span>Flecha sugerida por Claude, sin confirmar</span><svg viewBox="0 0 44 20"><path d="M2 10h34" stroke="currentColor" stroke-width="2"/><path d="M42 10l-9-4v8z" fill="currentColor"/></svg><span>Flecha confirmada</span></div>`
  function panel() {
    const e = document.activeElement
    if (e && e.closest("#pan") && e.tagName === "INPUT" && e.dataset.k === sel && N.has(sel)) return
    const f = F.find((x) => x.id === sel),
      n = sel && N.get(sel),
      rr = sel && TD.get(sel),
      g = G()
    if (rr && rr.tipo === "recorrido") {
      const m = REC.rotos(g, rr.d.p)
      $("pan").innerHTML = `<h2>${esc(rr.d.n)}</h2><p>${esc(REC.per(rr.d.q).n)}. ${rr.d.p.length} pasos.</p>${m ? '<p style="margin-top:8px;color:var(--link)">Los esquemas cambiaron y este recorrido quedó cortado. Elegí de nuevo por dónde va.</p>' : ""}<div class="f"><button class="pri" data-ac="edr">Cambiar</button><button data-ac="borr">Borrar</button></div>${listaP(rr.d.p, "Pasos")}${relH(rr.id, rr.d.p)}`
    } else if (f) {
      $("pan").innerHTML = `<h2>Flecha</h2><p>De ${esc(N.get(f.a).n)} se pasa a ${esc(N.get(f.b).n)}.</p><p style="margin-top:8px">${f.s ? "Sugerida por Claude: falta que la confirmen." : "Confirmada."}</p><div class="f">${f.s ? '<button class="pri" data-ac="ok">Confirmar</button>' : ""}<button data-ac="med">Agregar un paso en el medio</button><button data-ac="inv">Invertir</button><button data-ac="bf">Borrar</button></div>`
    } else if (n) {
      const ent = F.filter((x) => x.b === n.k),
        her = n.p ? [...N.values()].filter((o) => o.f === n.f && o.p) : [],
        fn = n.f && FN.get(n.f)
      $("pan").innerHTML =
        `<h2>${esc(n.n)}</h2>` +
        (n.x0
          ? `<p>${n.calle ? "Calle" : "Paso"} sin m² en este sector.</p><label class="cam">Nombre<input data-k="${esc(n.k)}" data-c="n" maxlength="80" value="${esc(n.n)}"></label>${n.calle ? "" : `<label class="cam">Qué es<select data-k="${esc(n.k)}" data-c="t">${TIOP(n.tp)}</select></label>`}${n.r && g.N.has(n.r) ? `<p style="margin-top:10px">Es un espacio de otro sector: ${esc(g.N.get(n.r).n)}, en ${esc(g.N.get(n.r).s.n)}. El recorrido sigue ahí.</p>` : ""}${n.calle ? "" : '<div class="f" style="margin-bottom:0"><button data-ac="une">Unir con otro sector</button></div>'}`
          : `<p>${m2(n.m)}${n.q > 1 ? `, ${new Intl.NumberFormat("es-AR").format(n.q)} unidades` : ""}. ${esc(sec.u[n.u].n)}.</p>`) +
        (n.p ? `<label class="cam">Nombre<input data-k="${esc(n.k)}" data-c="n" maxlength="80" value="${esc(n.n)}"></label><label class="cam">Superficie, en m²<input data-k="${esc(n.k)}" data-c="m" inputmode="decimal" value="${nf.format(n.m).replace(/\./g, "")}"></label><p>Es parte de ${esc(fn.n)}, ${m2(fn.m)}. Si cambiás estos m², la diferencia sale de otra parte y el total del programa no cambia.</p>` : "") +
        (!caminoA(n.k).length && !n.calle ? '<p style="margin-top:10px;color:var(--link)">Todavía no se llega desde la calle: falta una flecha.</p>' : "") +
        `<div class="f"><button class="pri" data-ac="rec">Guardar recorrido</button><button data-ac="tz">Trazar flecha</button>${ent.concat(F.filter((x) => x.a === n.k)).some((x) => x.s) ? '<button data-ac="okn">Confirmar sus flechas</button>' : ""}${n.f ? '<button data-ac="div">Dividir</button>' : '<button data-ac="bn">Borrar</button>'}${her.length ? '<button data-ac="uni">Volver a unir</button>' : ""}</div>` +
        PASOS(n.k) +
        (() => {
          const l = recs().filter((r) => r.d.p.some((x) => g.ali(x) === g.ali(n.k)))
          return l.length ? `<h3>Recorridos guardados que pasan por acá</h3>${botR(l)}` : ""
        })()
    } else {
      const sg = F.filter((x) => x.s).length,
        sin = [...N.values()].filter((x) => !x.x0 && !caminoA(x.k).length)
      $("pan").innerHTML =
        `<h2>Desde la calle hacia adentro</h2><p>Cada flecha es un paso directo. Tocá un espacio para ver cómo se llega, con doble clic guardás ese recorrido y arrastrándolo lo movés. Si arrastrás un recuadro, se mueve con todo lo que tiene adentro.</p>` +
        (F.length ? `<p style="margin-top:12px;color:var(--ink)">${sg ? `${F.length - sg} de ${F.length} flechas confirmadas.` : "Todas las flechas están confirmadas."}</p>` : "") +
        (sg ? '<div class="f"><button data-ac="okt">Confirmar todas</button></div>' : "") +
        (sin.length ? `<p style="color:var(--link)">Sin recorrido desde la calle: ${esc(sin.map((x) => x.n).join(", "))}.</p>` : "") +
        (sec.u.some((u) => u.n === "Jugadores y oficiales") ? '<p style="margin-top:12px"><a href="secuencia.html">Abrir el esquema anterior de Jugadores y oficiales</a></p>' : "") +
        (() => {
          const l = recs().filter((r) => r.d.p.some((x) => (g.N.get(x) || {}).s === sec))
          return `<h3>Recorridos guardados</h3>${l.length ? botR(l) : "<p>Ninguno en este sector.</p>"}`
        })() +
        sec.u.map((u, i) => `<h3>${esc(u.n)}</h3><table>${[...N.values()].filter((x) => x.u === i && !x.x0).map((x) => `<tr data-k="${esc(x.k)}"><td>${esc(x.n)}</td><td>${nf.format(x.m)}</td></tr>`).join("")}<tr class="t"><td>Total, m²</td><td>${nf.format(u.m)}</td></tr></table>`).join("") +
        LEY
    }
    $("pan").querySelectorAll("tr[data-k]").forEach((t) => (t.onclick = () => elige(t.dataset.k)))
    $("pan").querySelectorAll("[data-ac]").forEach((b) => (b.onclick = () => ACC[b.dataset.ac](sel)))
    $("pan").querySelectorAll("[data-rr]").forEach((b) => (b.onclick = () => elige(b.dataset.rr)))
    $("pan").querySelectorAll("select").forEach((i) => (i.onchange = () => cambia(i.dataset.k, i.dataset.c, i.value)))
    $("pan").querySelectorAll("input").forEach((i) => {
      i.onkeydown = (x) => x.key === "Enter" && i.blur()
      i.onchange = () => cambia(i.dataset.k, i.dataset.c, i.value)
      i.onblur = () => setTimeout(panel)
    })
  }
  const elige = (k) => {
    sel = k
    dibuja()
    panel()
    $("pan").scrollTop = 0
    dice()
  }
  // al dividir o unir, las flechas siguen a las partes
  const mudaFlechas = (de, a) => {
    const o = new Map()
    for (const f of F) {
      if (!de.includes(f.a) && !de.includes(f.b)) continue
      o.set(f.id, null)
    }
    for (const f of F) {
      if (!o.has(f.id)) continue
      for (const x of de.includes(f.a) ? a : [f.a]) for (const y of de.includes(f.b) ? a : [f.b]) if (x !== y && !(de.includes(f.a) && de.includes(f.b))) {
        const g = flecha(x, y, f.s)
        o.set(g[0], g[1])
      }
    }
    return [...o]
  }
  // guardar o cambiar un recorrido: nombre, quién lo hace y por dónde va
  function dialR(k, r) {
    const g = G(),
      des = r ? r.d.p[r.d.p.length - 1] : g.ali(k),
      l = g.N.has(des) ? REC.caminos(g, des) : []
    if (!l.length) return avisar("Todavía no se llega desde la calle: falta trazar una flecha.")
    const igual = r ? Math.max(0, l.findIndex((c) => c.join() === r.d.p.map(g.ali).join())) : 0,
      dn = g.N.get(des)
    dial(
      `<form><h2>${r ? "Cambiar recorrido" : "Guardar recorrido"}</h2><label class="cam">Nombre<input name="n" required maxlength="80" value="${esc(r ? r.d.n : "De la calle a " + dn.n.toLowerCase())}"></label><label class="cam">Quién lo hace<select name="q">${PEROP(r ? r.d.q : quien(dn))}</select></label><fieldset class="vias" aria-label="Por dónde va">${l
        .map((c, i) => `<label><input type="radio" name="c" value="${i}" ${i === igual ? "checked" : ""}><span>${esc(c.map((x) => g.N.get(x).n).join(" › "))}</span></label>`)
        .join("")}</fieldset><div class="f"><button type="button" data-no>Cancelar</button><button class="pri">Guardar</button></div></form>`,
      (d) => {
        d.querySelector("form").onsubmit = (e) => {
          e.preventDefault()
          const n = e.target.n.value.trim(),
            id = r ? r.id : "r-" + azar()
          if (!n) return
          const p = l[+new FormData(e.target).get("c") || 0]
          d.close()
          sel = id
          haz([[id, { id, sector: "*", tipo: "recorrido", d: { n, q: e.target.q.value, p } }]])
          avisar("Recorrido guardado. Ya aparece en la mesa de trabajo.")
        }
      },
    )
  }
  // quién lo hace, según el sector del espacio
  const quien = (n) => {
    const t = (n.s.n + " " + (n.u ? n.u.n : "") + " " + n.n).toLowerCase()
    return /palco|vip/.test(t) ? "palcos" : /prensa|relator|tv/.test(t) ? "prensa" : /conmebol|autoridad/.test(t) ? "autoridades" : /árbitro/.test(t) ? "arbitros" : /visitantes|visitante/.test(t) ? (/espectadores/.test(t) ? "visitante" : "plantelv") : /espectadores locales/.test(t) ? "local" : /jugadores|plantel/.test(t) ? "plantel" : /ipei|alumnos/.test(t) ? "alumnos" : /eventos|museo|comercial|gastronom/.test(t) ? "publico" : /servicio|infraestructura|depósito|organización/.test(t) ? "servicio" : "socios"
  }
  const ACC = {
    rec: (k) => dialR(k),
    edr: (k) => dialR(null, TD.get(k)),
    borr: (k) => pregunta(`¿Borrar “${TD.get(k).d.n}”?`, "Se borra de los esquemas y de la mesa de trabajo. Los espacios y las flechas quedan. Se puede deshacer.", "Borrar", () => haz([[k, null]])),
    med: (k) => {
      const f = F.find((x) => x.id === k),
        a = N.get(f.a),
        b = N.get(f.b)
      dial(`<form><h2>Agregar un paso en el medio</h2><p>Entre ${esc(a.n)} y ${esc(b.n)}.</p><label class="cam">Nombre<input name="n" required maxlength="80" placeholder="Control de acceso"></label><label class="cam">Qué es<select name="t">${TIOP("filtro")}</select></label><div class="f"><button type="button" data-no>Cancelar</button><button class="pri">Agregar</button></div></form>`, (d) => {
        d.querySelector("form").onsubmit = (e) => {
          e.preventDefault()
          const n = e.target.n.value.trim(),
            t = e.target.t.value,
            x = "x-" + azar(),
            u = a.u != null && a.u === b.u ? a.u : a.calle ? null : (b.u ?? a.u ?? null)
          if (!n) return
          d.close()
          sel = x
          // los recorridos guardados que usaban esa flecha pasan por el paso nuevo
          const g = G(),
            A = g.ali(f.a),
            B = g.ali(f.b),
            rs = recs()
              .filter((r) => r.d.p.some((q, i) => i && g.ali(r.d.p[i - 1]) === A && g.ali(q) === B))
              .map((r) => [r.id, { ...r, d: { ...r.d, p: r.d.p.flatMap((q, i) => (i && g.ali(r.d.p[i - 1]) === A && g.ali(q) === B ? [x, q] : [q])) } }])
          haz([[x, fila(x, "paso", { n, t, ...(u != null ? { u } : {}) })], lugar(x, (a.x + b.x) / 2, (a.y + b.y) / 2), [k, null], flecha(f.a, x, false), flecha(x, f.b, false), ...rs])
        }
      })
    },
    une: (k) => {
      const g = G(),
        r = I.get(k),
        l = [...g.N.values()].filter((n) => n.f && n.s !== sec)
      dial(`<form><h2>Unir con otro sector</h2><p>“${esc(N.get(k).n)}” pasa a ser ese espacio, y los recorridos siguen de un sector al otro.</p><label class="cam">Buscar<input name="b" placeholder="Vestuario, molinetes, rampa"></label><label class="cam">Espacio<select name="r" size="7" style="height:auto"></select></label><div class="f"><button type="button" data-no>Cancelar</button>${r.d.r ? '<button type="button" id="qu">Separar</button>' : ""}<button class="pri">Unir</button></div></form>`, (d) => {
        const fo = d.querySelector("form"),
          nor = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
          ll = () => (fo.r.innerHTML = l.filter((n) => nor(n.n + n.u.n + n.s.n).includes(nor(fo.b.value.trim()))).slice(0, 200).map((n) => `<option value="${esc(n.k)}" ${n.k === r.d.r ? "selected" : ""}>${esc(n.n)}, ${esc(n.u.n)}, ${esc(n.s.n)}</option>`).join(""))
        ll()
        fo.b.oninput = ll
        if ($("qu")) $("qu").onclick = () => {
          const { r: _, ...o } = r.d
          d.close()
          haz([[k, fila(k, "paso", o)]])
        }
        fo.onsubmit = (e) => {
          e.preventDefault()
          if (!fo.r.value) return avisar("Elegí un espacio de la lista.")
          d.close()
          haz([[k, fila(k, "paso", { ...r.d, r: fo.r.value })]])
        }
      })
    },
    tz: (k) => ((traza = { a: k }), dibuja()),
    ok: (k) => { const f = F.find((x) => x.id === k); haz([flecha(f.a, f.b, false)]) },
    okn: (k) => haz(F.filter((f) => f.s && (f.a === k || f.b === k)).map((f) => flecha(f.a, f.b, false))),
    okt: () => pregunta("¿Confirmar todas las flechas?", `Las ${F.filter((f) => f.s).length} flechas sugeridas de este sector quedan como confirmadas.`, "Confirmar", () => haz(F.filter((f) => f.s).map((f) => flecha(f.a, f.b, false)))),
    inv: (k) => {
      const f = F.find((x) => x.id === k),
        g = flecha(f.b, f.a, false)
      if (I.has(g[0])) return avisar("Ya hay una flecha en ese sentido.")
      sel = g[0]
      haz([[k, null], g])
    },
    bf: (k) => {
      const f = F.find((x) => x.id === k)
      pregunta("¿Borrar esta flecha?", `De ${N.get(f.a).n} a ${N.get(f.b).n}. Se puede deshacer.`, "Borrar", () => haz([[k, null]]))
    },
    bn: (k) => pregunta(`¿Borrar “${N.get(k).n}”?`, "También se borran sus flechas. Se puede deshacer.", "Borrar", () => haz([[k, null], ["l:" + k, null], ...F.filter((f) => f.a === k || f.b === k).map((f) => [f.id, null])])),
    div: (k) => {
      const n = N.get(k),
        mi = (MIN[n.f] || [0])[0],
        a = r4(n.m / 2),
        b = r4(n.m - a)
      if (Math.min(a, b) < mi) return avisar(`No se puede dividir: cada parte necesita al menos ${m2(mi)}. ${MIN[n.f][1]}.`)
      const p = ["p-" + azar(), "p-" + azar()],
        q = (i, m) => fila(p[i], "parte", { f: n.f, n: (n.n + " " + (i + 1)).slice(0, 80), m })
      sel = p[0]
      haz([...(n.p ? [[k, null]] : []), ["l:" + k, null], [p[0], q(0, a)], [p[1], q(1, b)], lugar(p[0], n.x, n.y - n.r * 0.8), lugar(p[1], n.x, n.y + n.r * 0.8 + 20), ...mudaFlechas([k], p)])
    },
    uni: (k) => {
      const f = N.get(k).f,
        l = [...N.values()].filter((o) => o.f === f && o.p)
      pregunta(`¿Volver a unir “${FN.get(f).n}”?`, `Sus ${l.length} partes pasan a ser una sola burbuja de ${m2(FN.get(f).m)}, con todas las flechas. Se puede deshacer.`, "Unir", () => {
        sel = f
        haz([...l.flatMap((o) => [[o.k, null], ["l:" + o.k, null]]), lugar(f, l.reduce((a, o) => a + o.x, 0) / l.length, l.reduce((a, o) => a + o.y, 0) / l.length), ...mudaFlechas(l.map((o) => o.k), [f])])
      })
    },
  }
  function cambia(k, c, t) {
    const r = I.get(k),
      n = N.get(k)
    if (!r || !n) return
    if (c === "t") return haz([[k, fila(k, r.tipo, { ...r.d, t })]])
    if (c === "n") {
      t = t.trim()
      if (t && t !== n.n) haz([[k, fila(k, r.tipo, { ...r.d, n: t })]])
      return
    }
    const x = r4(parseFloat(t.replace(/\./g, "").replace(",", "."))),
      mi = (MIN[n.f] || [0.01])[0],
      o = [...N.values()].filter((o) => o.f === n.f && o.p && o.k !== k).sort((a, b) => b.m - a.m)[0]
    if (!(x > 0)) return avisar("Escribí una superficie en m².")
    if (x === n.m || !o) return
    if (x < mi) return avisar(`El mínimo es ${m2(mi)}. ${MIN[n.f] ? MIN[n.f][1] + "." : ""}`)
    const y = r4(o.m - (x - n.m))
    if (y < mi) return avisar(`No alcanza: ${o.n} quedaría con ${m2(Math.max(0, y))}.`)
    haz([[k, fila(k, "parte", { ...r.d, m: x })], [o.k, fila(o.k, "parte", { ...I.get(o.k).d, m: y })]])
  }
  function une(a, b) {
    traza = null
    if (a === b) return dibuja()
    const f = flecha(a, b, false),
      y = I.get(f[0])
    if (y && !y.d.s) {
      avisar("Esa flecha ya está.")
      return dibuja()
    }
    sel = a
    haz([f])
  }

  // ---------- manejo
  const pt = (e) => {
      const r = $("sv").getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    },
    mu = ([x, y]) => [(x - v.x) / v.z, (y - v.y) / v.z],
    en = ([x, y]) => [...N.values()].reverse().find((n) => (n.x0 ? Math.abs(x - n.x) <= n.w / 2 + 6 && Math.abs(y - n.y) <= n.ar + 6 : Math.hypot(x - n.x, y - n.y) <= n.r + 8))
  let raf = 0
  const luego = () => (raf = raf || requestAnimationFrame(() => ((raf = 0), dibuja())))
  $("sv").onpointerdown = (e) => {
    if (e.button) return
    $("sv").setPointerCapture(e.pointerId)
    const p = pt(e)
    ap.set(e.pointerId, p)
    if (ap.size === 2) {
      arr && arr.n && suelta(true)
      const [a, b] = [...ap.values()]
      arr = { t: "pz", d: Math.hypot(a[0] - b[0], a[1] - b[1]), c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
      return
    }
    const q = mu(p),
      g = e.target.closest("[data-asa],[data-k],[data-f],[data-c]"),
      n = en(q)
    if (traza) return (arr = { t: "tz", p, n: n && n.k })
    if (g && g.dataset.asa) {
      traza = { a: sel, p: q }
      return (arr = { t: "asa", p })
    }
    if (g && g.dataset.k) arr = { t: "n", p, q, l: [N.get(g.dataset.k)], k: g.dataset.k }
    else if (g && g.dataset.f) arr = { t: "f", p, k: g.dataset.f, v: { ...v } }
    else if (g && g.dataset.c && (e.pointerType !== "touch" || e.target.classList.contains("tc"))) arr = { t: "n", p, q, l: [...N.values()].filter((n) => n.u === +g.dataset.c) }
    else arr = { t: "v", p, v: { ...v } }
    if (arr.l) arr.l = arr.l.map((n) => ({ k: n.k, x: n.x, y: n.y }))
  }
  $("sv").onpointermove = (e) => {
    const p = pt(e)
    if (!ap.has(e.pointerId)) {
      if (traza && traza.a) (traza.p = mu(p)), luego()
      return
    }
    ap.set(e.pointerId, p)
    if (!arr) return
    if (arr.t === "pz") {
      const [a, b] = [...ap.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      v.x += c[0] - arr.c[0]
      v.y += c[1] - arr.c[1]
      zoom(d / arr.d, ...c)
      arr.d = d
      arr.c = c
      return
    }
    if (!arr.mv && Math.hypot(p[0] - arr.p[0], p[1] - arr.p[1]) < 5) return
    arr.mv = true
    if (arr.t === "n") {
      const q = mu(p)
      arr.l.forEach((o) => {
        const n = N.get(o.k)
        if (n) (n.x = o.x + q[0] - arr.q[0]), (n.y = o.y + q[1] - arr.q[1])
      })
    } else if (arr.t === "asa") traza.p = mu(p)
    else if (arr.v) (v.x = arr.v.x + p[0] - arr.p[0]), (v.y = arr.v.y + p[1] - arr.p[1])
    luego()
  }
  function suelta(corta) {
    const a = arr
    arr = null
    if (a && a.t === "n" && a.mv) haz(a.l.filter((o) => N.has(o.k)).map((o) => lugar(o.k, N.get(o.k).x, N.get(o.k).y)))
    else if (a && !corta && !a.mv) {
      if (a.t === "n" || a.t === "f") {
        const d = a.t === "n" && a.k && tq.k === a.k && Date.now() - tq.t < 420
        tq = { k: a.k, t: Date.now() }
        elige(a.k || null)
        if (d && !N.get(a.k).calle) (tq = { k: null, t: 0 }), dialR(a.k)
      }
      else if (a.t === "v") elige(null)
      else if (a.t === "tz") {
        if (!a.n) traza = null
        else if (!traza.a) traza = { a: a.n }
        else return une(traza.a, a.n)
        dibuja()
      } else if (a.t === "asa") (traza.p = null), dibuja()
    } else if (a && a.t === "asa") {
      const n = traza && en(traza.p)
      if (n) une(traza.a, n.k)
      else (traza = null), dibuja()
    }
    if (cola && !arr) (cola = false), rehace()
  }
  const fin = (e) => {
    ap.delete(e.pointerId)
    if (arr && arr.t === "pz") return ap.size || (arr = null)
    suelta(e.type === "pointercancel")
  }
  $("sv").onpointerup = fin
  $("sv").onpointercancel = fin
  $("sv").addEventListener("wheel", (e) => (e.preventDefault(), zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), ...pt(e))), { passive: false })
  $("sv").onkeydown = (e) => {
    const g = e.target.closest("[data-k]")
    if (!g || (e.key !== "Enter" && e.key !== " ")) return
    e.preventDefault()
    traza ? (traza.a ? une(traza.a, g.dataset.k) : ((traza = { a: g.dataset.k }), dibuja())) : elige(g.dataset.k)
  }
  addEventListener("keydown", (e) => {
    if ($("dlg").open || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return
    const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase()
    if (z === "z") e.preventDefault(), e.shiftKey ? vuelve(adel, atras, 2) : vuelve(atras, adel, 1)
    else if (z === "y") e.preventDefault(), vuelve(adel, atras, 2)
    else if (e.key === "Escape") traza ? ((traza = null), dibuja()) : elige(null)
    else if ((e.key === "Delete" || e.key === "Backspace") && sel) F.some((f) => f.id === sel) ? ACC.bf(sel) : N.has(sel) ? N.get(sel).x0 && ACC.bn(sel) : ACC.borr(sel)
  })
  $("un").onclick = () => vuelve(atras, adel, 1)
  $("re").onclick = () => vuelve(adel, atras, 2)
  $("zp").onclick = () => zoom(1.3)
  $("zm").onclick = () => zoom(1 / 1.3)
  $("zt").onclick = encuadra
  $("tz").onclick = () => ((traza = traza ? null : { a: sel && N.has(sel) ? sel : null }), dibuja())
  $("gu").lastElementChild.onclick = () => ((traza = null), dibuja())
  $("mas").onclick = () =>
    dial(`<h2>${esc(sec.n)}</h2><div style="display:grid;gap:8px;margin-top:14px"><button id="ap">Agregar un paso</button><button id="ac">Agregar una calle</button><button id="gt">Guardar los recorridos del sector</button><button id="or">Ordenar de nuevo</button><button id="im">Bajar imagen</button><button id="ar">Cargar un archivo de cambios</button><input type="file" id="af" accept=".json" hidden><button data-no>Cerrar</button></div>`, () => {
      const nuevo = (t) => {
        $("dlg").close()
        dial(`<form><h2>${t === "calle" ? "Agregar una calle" : "Agregar un paso"}</h2><label class="cam">Nombre<input name="n" required maxlength="80" placeholder="${t === "calle" ? "Bv. Pellegrini" : "Portón, rampa, escalera"}"></label><div class="f"><button type="button" data-no>Cancelar</button><button class="pri">Agregar</button></div></form>`, (d) => {
          d.querySelector("form").onsubmit = (e) => {
            e.preventDefault()
            const n = e.target.n.value.trim(),
              k = "x-" + azar(),
              c = mu([$("sv").clientWidth / 2, $("sv").clientHeight / 2])
            const ub = sel && N.get(sel) ? N.get(sel).u : null
            if (!n) return
            d.close()
            sel = k
            haz([[k, fila(k, "paso", { n, t, ...(ub != null && t !== "calle" ? { u: ub } : {}) })], lugar(k, ...c)])
          }
        })
      }
      $("ap").onclick = () => nuevo("paso")
      $("ac").onclick = () => nuevo("calle")
      $("or").onclick = () => {
        $("dlg").close()
        pregunta("¿Ordenar de nuevo?", "Las burbujas vuelven a acomodarse solas según las flechas. Se puede deshacer.", "Ordenar", () => {
          haz([...acomoda()].map(([k, p]) => lugar(k, ...p)))
          encuadra()
        })
      }
      $("ar").onclick = () => $("af").click()
      $("af").onchange = async (e) => {
        const f = e.target.files[0]
        $("dlg").close()
        if (!f) return
        let c
        try {
          c = JSON.parse(await f.text())
          if (c.portal !== "cau-diagramas" || !Array.isArray(c.cambios) || !c.cambios.every((x) => typeof x.id === "string" && (x.desp === null || (x.desp && x.desp.id === x.id && x.desp.d && x.desp.tipo)))) throw 0
        } catch (x) {
          return avisar("Ese archivo no es de cambios de los diagramas.")
        }
        // solo toca lo que está como cuando se preparó el archivo
        const o = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, o(v[k])])) : v),
          ig = (a, b) => JSON.stringify(o(a || null)) === JSON.stringify(o(b || null)),
          d = (r) => (r ? r.d : null),
          ya = c.cambios.filter((x) => ig(d(trae(x.id)), d(x.desp))),
          va = c.cambios.filter((x) => !ya.includes(x) && ig(d(trae(x.id)), d(x.antes))),
          no = c.cambios.length - ya.length - va.length
        if (!va.length) return avisar(no ? "Esos elementos cambiaron desde que se armó el archivo. No se cargó nada." : "Esos cambios ya estaban cargados.")
        pregunta("¿Cargar estos cambios?", `${c.detalle} Son ${va.length} cambios.${no ? ` Otros ${no} se saltean porque ya los modificaron.` : ""} Se puede deshacer.`, "Cargar", () => {
          haz(va.map((x) => [x.id, x.desp]))
          avisar("Cambios cargados.")
        })
      }
      $("gt").onclick = () => {
        const g = G(),
          ya = new Set(recs().map((r) => g.ali(r.d.p[r.d.p.length - 1]))),
          fi = [...N.values()].filter((n) => !n.x0 && !ya.has(n.k) && !F.some((f) => f.a === n.k && N.get(f.b).u != null)),
          l = fi.map((n) => [n, REC.caminos(g, n.k, 1)[0]]).filter((x) => x[1])
        $("dlg").close()
        if (!l.length) return avisar("Todos los espacios finales de este sector ya tienen su recorrido.")
        pregunta(`¿Guardar ${l.length} ${l.length > 1 ? "recorridos" : "recorrido"}?`, `Uno por cada espacio donde termina el camino, por la vía más corta: ${l.map((x) => x[0].n).join(", ")}. Después podés cambiar cada uno.`, "Guardar", () =>
          haz(l.map(([n, p]) => {
            const id = "r-" + azar()
            return [id, { id, sector: "*", tipo: "recorrido", d: { n: "De la calle a " + n.n.toLowerCase(), q: quien(n), p } }]
          })),
        )
      }
      $("im").onclick = () => ($("dlg").close(), imagen())
    })
  // imagen en claro, con la tipografía adentro
  async function imagen() {
    try {
      const [x, y, w, h] = caja(),
        M = 40,
        ti = 70,
        z = Math.min(2.5, 8000 / Math.max(w, h)),
        b64 = async (p) => {
          const b = await (await fetch("../lib/poppins-latin-" + p + "-normal.woff2")).blob()
          return new Promise((ok) => {
            const r = new FileReader()
            r.onload = () => ok(r.result)
            r.readAsDataURL(b)
          })
        },
        fu = (await Promise.all([400, 600].map(async (p) => `@font-face{font-family:Poppins;font-weight:${p};src:url(${await b64(p)})}`))).join(""),
        s0 = sel
      sel = null
      const c = cuerpo()
      sel = s0
      const W = w + M * 2,
        H = h + M * 2 + ti,
        css = CSS.replace(/var\(--(\w+)\)/g, (_, k) => ({ piso: "#f2f2f5", line: "#dcdde4", mut: "#5b5d68", ink: "#1b1c22", bg: "#fff", fle: "#55575f", calle: "#6b6c78", red: "#e20613" })[k]),
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * z}" height="${H * z}" viewBox="${x - M} ${y - M - ti} ${W} ${H}"><style>${fu}${css}</style><rect x="${x - M}" y="${y - M - ti}" width="${W}" height="${H}" fill="#fff"/><text x="${x}" y="${y - ti}" style="text-anchor:start;font-size:26px;font-weight:600;fill:#1b1c22">${esc(sec.n)}</text><text x="${x}" y="${y - ti + 26}" style="text-anchor:start;font-size:16px;fill:#5b5d68">${m2(sec.m)}${F.some((f) => f.s) ? ". Las flechas punteadas están sin confirmar" : ""}</text>${c}</svg>`,
        im = new Image()
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
      await im.decode()
      const cv = document.createElement("canvas")
      cv.width = W * z
      cv.height = H * z
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height)
      const a = document.createElement("a")
      a.href = URL.createObjectURL(await new Promise((ok) => cv.toBlob(ok, "image/png")))
      a.download = "Diagrama " + sec.n.replace(/[\\/:*?"<>|.]/g, "") + ".png"
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    } catch (e) {
      console.error(e)
      avisar("No se pudo armar la imagen. Probá de nuevo.")
    }
  }

  // ---------- sectores y tiempo real
  $("sec").innerHTML = S.map((s, i) => `<option value="${esc(s.id)}">${i + 1}. ${esc(s.n)}</option>`).join("")
  $("sec").onchange = () => (location.hash = $("sec").selectedIndex + 1)
  async function abre(enc) {
    const s = S[Math.max(1, Math.min(S.length, parseInt(location.hash.slice(1)) || 1)) - 1],
      t = ++turno
    if (sec !== s) (sec = s), (I = new Map()), (atras = []), (adel = []), (sel = null), (traza = null), (enc = true)
    $("sec").value = s.id
    $("m2").textContent = m2(s.m)
    const [l, td] = await Promise.all([CAU.diagramas(s.id), CAU.diagTodo()])
    if (t !== turno) return
    TD = new Map(td.map((r) => [r.id, r]))
    G0 = null
    I = new Map(l.map((r) => [r.id, { id: r.id, sector: r.sector, tipo: r.tipo, d: r.d }]))
    // lo que todavía no subió manda sobre lo que llega
    pend.forEach((f, id) => {
      if (!f) return I.delete(id), TD.delete(id)
      if (f.sector === s.id) I.set(id, f)
      if (f.tipo !== "lugar") TD.set(id, f)
    })
    if (arr) return (cola = true)
    rehace()
    if (enc) encuadra()
    dice()
  }
  const abreBien = (e) =>
    abre(e)
      .then(() => ($("abre").hidden = true))
      .catch((x) => (console.error(x), $("abre").hidden ? estado("Sin conexión", true) : cartel("No se pudo conectar. Revisá internet y probá de nuevo.", "Probar de nuevo", "diagramas.html")))
  addEventListener("hashchange", () => abreBien())
  let gente = []
  const sala = CAU.sala("diagramas", yo.id + "-" + azar(), {
    gente(l) {
      gente = l
      $("gen").innerHTML = [...new Map(l.filter((g) => g && g.p && g.nombre && g.p !== yo.id).map((g) => [g.p, g])).values()].map((g) => `<b style="background:${esc(g.color)}" title="${esc(g.nombre + (g.s ? ", en " + g.s : ""))}">${esc(g.nombre[0])}</b>`).join("")
    },
    dice() {},
  })
  let ds = null
  const dice = () => {
    if (sec && ds !== sec.id) (ds = sec.id), sala.soy({ id: yo.id + "-" + turno, p: yo.id, nombre: yo.nombre, color: yo.color, s: sec.n })
  }
  let tl
  CAU.oye(
    "diagramas",
    (r, o) => {
      const id = r ? r.id : o && o.id
      if (!id || pend.has(id) || !sec) return
      if (r) {
        const f = { id, sector: r.sector, tipo: r.tipo, d: r.d }
        if (r.tipo !== "lugar") TD.set(id, f), (G0 = null)
        else if (r.sector !== sec.id) return
        if (r.sector === sec.id) I.set(id, f)
      } else {
        if (TD.delete(id)) G0 = null
        else if (!I.has(id)) return
        I.delete(id)
      }
      clearTimeout(tl)
      tl = setTimeout(() => (arr ? (cola = true) : rehace()), 40)
    },
    () => sec && (abreBien(), sube()),
    () => estado("Reconectando…", true),
  )
  let tw
  new ResizeObserver(() => (clearTimeout(tw), (tw = setTimeout(() => sec && N.size && encuadra(), 120)))).observe($("lam"))
  await abreBien(true)
  estado("Guardado")
  sube()
})()
