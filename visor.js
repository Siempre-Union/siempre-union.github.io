// Visor de láminas: zoom, notas, miniaturas y un link para cada lámina
window.VISOR = (() => {
  const D = document.getElementById("foto"),
    q = (s) => D.querySelector(s),
    el = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    },
    mouse = matchMedia("(hover:hover) and (pointer:fine)"),
    MAX = 8
  let L = [],
    i = 0,
    op = {},
    nodo = null,
    base = [1, 1],
    z = 1,
    x = 0,
    y = 0,
    turno = 0,
    notas = false
  const caja = q("#gr")
  // ---------- zoom: 100 % es la lámina entera en pantalla
  function aplica() {
    const W = caja.clientWidth,
      A = caja.clientHeight,
      mx = Math.max(0, (base[0] * z - W) / 2),
      my = Math.max(0, (base[1] * z - A) / 2)
    x = Math.max(-mx, Math.min(mx, x))
    y = Math.max(-my, Math.min(my, y))
    if (nodo) nodo.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${z})`
    caja.classList.toggle("z", z > 1.001)
    q("#zr").value = Math.log2(z)
    q("#zt").textContent = Math.round(z * 100) + " %"
  }
  function zoom(n, px, py) {
    n = Math.max(1, Math.min(MAX, n))
    const r = caja.getBoundingClientRect(),
      a = (px ?? r.left + r.width / 2) - r.left - r.width / 2,
      b = (py ?? r.top + r.height / 2) - r.top - r.height / 2
    x = a - ((a - x) * n) / z
    y = b - ((b - y) * n) / z
    z = n
    if (z === 1) x = y = 0
    aplica()
  }
  function encaja() {
    if (!nodo) return
    const w = nodo.naturalWidth || nodo.width || 4,
      h = nodo.naturalHeight || nodo.height || 3,
      k = Math.min(caja.clientWidth / w, caja.clientHeight / h)
    base = [w * k, h * k]
    nodo.style.width = base[0] + "px"
    nodo.style.height = base[1] + "px"
    aplica()
  }
  // ---------- qué se ve
  async function pinta() {
    const t = ++turno,
      l = L[i]
    z = 1
    x = y = 0
    q("#ga").hidden = i < 1
    q("#gs").hidden = i > L.length - 2
    q("#gt b").textContent = op.titulo || ""
    q("#gt span").textContent = L.length > 1 ? `${i + 1} de ${L.length}` : ""
    q("#gn").hidden = !l.nota
    q("#no").hidden = !(notas && l.nota)
    q("#gn").setAttribute("aria-expanded", String(notas && !!l.nota))
    q("#gn").textContent = notas && l.nota ? "Ocultar notas" : "Ver notas"
    q("#no").textContent = l.nota || ""
    q("#gd").hidden = !l.baja
    ;[...q("#mi").children].forEach((b, j) => {
      b.setAttribute("aria-current", String(j === i))
      if (j === i) q("#mi").scrollTo({ left: b.offsetLeft - q("#mi").clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" })
    })
    let e
    if (l.dibuja) {
      caja.setAttribute("aria-busy", "true")
      e = await l.dibuja()
      if (t !== turno) return
    } else {
      e = el("img")
      e.src = l.g(caja.clientWidth > caja.clientHeight)
      e.draggable = false
      e.onload = () => e === nodo && encaja()
    }
    e.setAttribute("role", "img")
    e.setAttribute("aria-label", l.alt)
    caja.removeAttribute("aria-busy")
    caja.replaceChildren(e)
    nodo = e
    encaja()
    if (op.alVer) op.alVer(i)
  }
  const dir = (n) => (op.id ? `#${op.id}/${n + 1}` : location.hash)
  function ir(n) {
    if (n < 0 || n >= L.length || n === i) return
    i = n
    history.replaceState(history.state, "", dir(i))
    pinta()
  }
  function abre(l, n, o) {
    L = l
    i = Math.max(0, Math.min(l.length - 1, n))
    op = o || {}
    D.classList.remove("ap")
    q("#mi").hidden = l.length < 2
    q("#mi").replaceChildren(
      ...(l.length < 2
        ? []
        : l.map((p, j) => {
            const b = el("button")
            b.setAttribute("aria-label", `Ir a ${j + 1}: ${p.alt}`)
            b.title = p.alt
            if (p.mini) {
              const m = el("img")
              m.src = p.mini
              m.alt = ""
              m.loading = "lazy"
              b.append(m)
            } else b.textContent = j + 1
            b.onclick = () => ir(j)
            return b
          })),
    )
    history.pushState({ v: 1 }, "", dir(i))
    D.showModal()
    pinta()
  }
  // una aplicación entera, como el mapa
  function marco(src, t) {
    L = []
    op = {}
    turno++
    nodo = null
    D.classList.add("ap")
    const f = el("iframe")
    f.src = src
    f.title = t
    f.allow = "fullscreen"
    caja.replaceChildren(f)
    history.pushState({ v: 1 }, "")
    D.showModal()
  }
  const cierra = () => (history.state && history.state.v ? history.back() : D.close())
  addEventListener("popstate", () => {
    if (D.open && !(history.state && history.state.v)) D.close()
  })
  D.addEventListener("cancel", (e) => {
    e.preventDefault()
    cierra()
  })
  D.addEventListener("close", () => {
    turno++
    nodo = null
    caja.replaceChildren()
    if (op.alCerrar) op.alCerrar(i)
  })
  q("#cx").onclick = cierra
  q("#ga").onclick = () => ir(i - 1)
  q("#gs").onclick = () => ir(i + 1)
  q("#gn").onclick = () => {
    notas = !notas
    q("#no").hidden = !notas
    q("#gn").setAttribute("aria-expanded", String(notas))
    q("#gn").textContent = notas ? "Ocultar notas" : "Ver notas"
    encaja()
  }
  q("#gd").onclick = () => L[i].baja()
  q("#gc").onclick = () => op.comparte && op.comparte(location.origin + location.pathname + dir(i), L[i].alt)
  q("#zr").oninput = (e) => zoom(2 ** +e.target.value)
  q("#zt").onclick = () => zoom(1)
  D.addEventListener("keydown", (e) => {
    if (!L.length || e.target.id === "zr") return
    if (e.key === "ArrowRight") ir(i + 1)
    else if (e.key === "ArrowLeft") ir(i - 1)
    else if (e.key === "+" || e.key === "=") zoom(z * 1.4)
    else if (e.key === "-") zoom(z / 1.4)
    else if (e.key === "0") zoom(1)
    else return
    e.preventDefault()
  })
  // ---------- mouse y dedos
  const de = new Map()
  let p0 = null,
    movio = false,
    toque = 0
  caja.addEventListener(
    "wheel",
    (e) => {
      if (!L.length) return
      e.preventDefault()
      zoom(z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY)
    },
    { passive: false },
  )
  const pin = () => {
    const [a, b] = [...de.values()]
    return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  }
  caja.addEventListener("pointerdown", (e) => {
    if (!L.length || e.button) return
    caja.setPointerCapture(e.pointerId)
    de.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (de.size === 1) {
      movio = false
      p0 = { x: e.clientX, y: e.clientY, ox: x, oy: y }
    } else if (de.size === 2) {
      movio = true
      p0 = { ...pin(), z }
    }
  })
  caja.addEventListener("pointermove", (e) => {
    if (!de.has(e.pointerId) || !p0) return
    de.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (de.size === 2 && p0.d) {
      const n = pin()
      zoom((p0.z * n.d) / p0.d, n.x, n.y)
      return
    }
    if (de.size > 1 || p0.ox == null) return
    const dx = e.clientX - p0.x,
      dy = e.clientY - p0.y
    if (Math.hypot(dx, dy) > 6) movio = true
    if (z > 1) {
      x = p0.ox + dx
      y = p0.oy + dy
      aplica()
    } else if (nodo && e.pointerType !== "mouse") nodo.style.transform = `translate(-50%,-50%) translate(${dx * 0.6}px,0)`
  })
  const suelta = (e) => {
    if (!de.delete(e.pointerId) || !p0) return
    if (de.size) return void (p0 = null)
    const dx = e.clientX - p0.x,
      una = p0.ox != null
    p0 = null
    if (e.type === "pointercancel" || !una) return aplica()
    if (!movio) {
      if (e.pointerType === "mouse") return zoom(z > 1 ? 1 : 2.5, e.clientX, e.clientY)
      if (Date.now() - toque < 320) {
        toque = 0
        return zoom(z > 1 ? 1 : 2.5, e.clientX, e.clientY)
      }
      toque = Date.now()
      return aplica()
    }
    if (z === 1 && e.pointerType !== "mouse" && Math.abs(dx) > 55) {
      const n = i + (dx < 0 ? 1 : -1)
      if (n >= 0 && n < L.length) return ir(n)
    }
    aplica()
  }
  caja.addEventListener("pointerup", suelta)
  caja.addEventListener("pointercancel", suelta)
  let ancha = null
  new ResizeObserver(() => {
    if (!D.open || !L.length) return
    const a = caja.clientWidth > caja.clientHeight
    // al girar el teléfono sigue en la misma lámina, con el dibujo que mejor entra
    if (ancha !== null && a !== ancha && !L[i].dibuja) nodo && (nodo.src = L[i].g(a))
    ancha = a
    encaja()
  }).observe(caja)
  return { abre, marco, mouse }
})()
