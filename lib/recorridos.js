// Recorridos: el grafo de todo el club. Lo usan los esquemas y la mesa de trabajo
window.REC = (() => {
  const PER = [
      ["local", "Hincha local", "#e20613"],
      ["visitante", "Hincha visitante", "#1f6fd1"],
      ["palcos", "Palcos y VIP", "#b8860b"],
      ["plantel", "Plantel local", "#9c1c6b"],
      ["plantelv", "Plantel visitante", "#4b55c4"],
      ["arbitros", "Árbitros", "#5c5f6b"],
      ["prensa", "Prensa", "#0f7f8c"],
      ["autoridades", "Autoridades", "#7a3fc4"],
      ["socios", "Socios y deportistas", "#2f8f3a"],
      ["alumnos", "Alumnos del IPEI", "#c25e00"],
      ["publico", "Público de eventos y museo", "#c2307a"],
      ["servicio", "Personal y servicio", "#7a5a3a"],
    ].map(([k, n, c]) => ({ k, n, c })),
    per = (k) => PER.find((p) => p.k === k) || { k: "", n: "Sin definir", c: "#e20613" },
    TIPOS = { calle: "Calle", paso: "Paso", espera: "Espera", filtro: "Filtro o control", rampa: "Rampa", nucleo: "Escalera o núcleo", circ: "Circulación", espacio: "Espacio" },
    // el tipo de un espacio del programa sale de su nombre
    tipoN = (n) => {
      n = n.toLowerCase()
      return /molinete|control de seguridad|boleter/.test(n) ? "filtro" : /^rampa/.test(n) ? "rampa" : /circulaci\S* verticales|núcleos/.test(n) ? "nucleo" : /^circulaci|^paso común/.test(n) ? "circ" : "espacio"
    }
  // filas: pasos, partes y flechas de todos los sectores
  function grafo(S, filas) {
    const N = new Map(),
      F = new Map(),
      par = new Set(),
      sal = new Map(),
      ent = new Map(),
      ES = new Map()
    S.forEach((s) => s.u.forEach((u) => u.f.forEach((f) => ES.set(f[2], { s, u, f }))))
    for (const r of filas)
      if (r.tipo === "parte" && ES.has(r.d.f)) {
        const e = ES.get(r.d.f)
        par.add(r.d.f)
        N.set(r.id, { k: r.id, n: r.d.n, m: r.d.m, t: tipoN(r.d.n), f: r.d.f, u: e.u, s: e.s })
      } else if (r.tipo === "paso") {
        const s = S.find((s) => s.id === r.sector)
        if (s) N.set(r.id, { k: r.id, n: r.d.n, m: 0, t: r.d.t in TIPOS ? r.d.t : "paso", s, u: r.d.u != null ? s.u[r.d.u] : null, r: r.d.r, suelto: true })
      }
    ES.forEach((e, k) => par.has(k) || N.set(k, { k, n: e.f[0], m: e.f[1], t: tipoN(e.f[0]), f: k, u: e.u, s: e.s }))
    // un paso puede ser un espacio real de otro sector
    const ali = (k) => {
      for (let i = 0; i < 6; i++) {
        const n = N.get(k)
        if (!n || !n.r || !N.has(n.r)) break
        k = n.r
      }
      return k
    }
    const su = (M, a, b) => (M.get(a) || M.set(a, new Set()).get(a)).add(b)
    for (const r of filas) {
      if (r.tipo !== "flecha" || !N.has(r.d.a) || !N.has(r.d.b)) continue
      const a = ali(r.d.a),
        b = ali(r.d.b)
      if (a === b) continue
      F.set(a + ">" + b, r.id)
      su(sal, a, b)
      su(ent, b, a)
    }
    return { N, F, ali, sal, ent }
  }
  // caminos desde la calle hasta un espacio, del más corto al más largo
  function caminos(g, k, max = 8) {
    k = g.ali(k)
    const o = []
    let cola = [[k]],
      n = 0
    while (cola.length && o.length < max && n < 30000) {
      const sig = []
      for (const c of cola) {
        n++
        const a = c[0],
          e = [...(g.ent.get(a) || [])].filter((x) => !c.includes(x))
        if (g.N.get(a).t === "calle" || !e.length) {
          if (c.length > 1 && o.length < max && (g.N.get(a).t === "calle" || g.N.get(a).suelto)) o.push(c)
          continue
        }
        if (c.length < 20) for (const x of e) sig.push([x, ...c])
      }
      cola = sig
    }
    const ca = o.filter((c) => g.N.get(c[0]).t === "calle")
    return ca.length ? ca : o
  }
  // pasos de un recorrido guardado que ya no están en los esquemas
  const rotos = (g, p) => p.slice(1).filter((b, i) => !g.F.has(g.ali(p[i]) + ">" + g.ali(b))).length + p.filter((k) => !g.N.has(k)).length
  return { PER, per, TIPOS, tipoN, grafo, caminos, rotos }
})()
