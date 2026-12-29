// Editar: los 18 entregables, cada uno con su carpeta
;(() => {
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
    EST = { sin: "Sin empezar", curso: "En curso", entregado: "Entregado" },
    APP = { mesa: "mesa.html", relevamiento: "../relevamiento/", secuencia: "secuencia.html", diagramas: "diagramas.html" },
    MAX = 50 * 1048576,
    INT = ["mesa", "secuencia", "diagramas"] // todavía no se publican
  let yo = null,
    ents = [],
    pzs = [],
    links = {},
    subiendo = 0,
    falta = false,
    ta = 0
  const avisar = (t) => {
      $("aviso").textContent = t
      $("aviso").classList.add("ver")
      clearTimeout(ta)
      ta = setTimeout(() => $("aviso").classList.remove("ver"), 3800)
    },
    prueba = async (f, t = "No se pudo guardar. Revisá la conexión y probá de nuevo.") => {
      try {
        await f()
        return true
      } catch (e) {
        console.error(e)
        avisar(t)
        return false
      }
    },
    peso = (b) => (b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"),
    ext = (p) => (p.tipo === "app" ? "Abrir" : p.tipo === "link" ? "Link" : (p.destino.split(".").pop() || "").toUpperCase().slice(0, 5)),
    carpeta = () => ents.find((e) => e.n === +location.hash.slice(1))

  function ingreso(err) {
    $("app").innerHTML = `<form class="ent"><img src="../lib/logo.png" alt="Siempre Unión"><h1>Plan Integral CAU</h1><label>Correo<input type="email" name="c" autocomplete="username" required></label><label>Contraseña<input type="password" name="p" autocomplete="current-password" required></label><p class="err" role="alert">${esc(err || "")}</p><button class="pri">Ingresar</button><a class="bot" href="../">Ver lo publicado</a></form>`
    const f = document.querySelector(".ent")
    f.onsubmit = async (e) => {
      e.preventDefault()
      const b = f.querySelector(".pri")
      b.disabled = true
      try {
        await CAU.entra(f.c.value.trim(), f.p.value)
        inicia()
      } catch (x) {
        b.disabled = false
        f.querySelector(".err").textContent = /invalid/i.test(x.message || "") ? "El correo o la contraseña no coinciden." : "No se pudo conectar. Probá de nuevo."
      }
    }
  }
  const cab = () =>
    `<header><img src="../lib/logo.png" alt="Siempre Unión"><div><h1>Plan Integral CAU</h1><p>Los 18 entregables del plan de trabajo</p></div><span class="seg"><a class="bot" style="border:0;background:transparent;min-height:38px;font-size:14px" href="../">Ver</a><button class="on" aria-current="page">Editar</button></span><button class="yo" id="yo" style="background:${esc(yo.color)}" aria-label="${esc(yo.nombre)}: cuenta">${esc(yo.nombre[0])}</button></header>`

  function pinta() {
    // no redibujar mientras alguien escribe el texto público
    if (document.activeElement && document.activeElement.id === "tp") return
    const e = carpeta()
    $("app").innerHTML = cab() + (e ? hoja(e) : inicio())
    $("yo").onclick = () => {
      $("dlg").innerHTML = `<h2>${esc(yo.nombre)}</h2><div class="men"><button id="dd">Cargar datos de la mesa</button><button id="ds">Salir</button><button id="dc">Cerrar</button></div><input type="file" id="df" accept=".json" hidden>`
      $("dlg").showModal()
      $("dc").onclick = () => $("dlg").close()
      $("ds").onclick = async () => (await CAU.sale(), $("dlg").close(), ingreso())
      $("dd").onclick = () => $("df").click()
      $("df").onchange = (x) => carga(x.target.files[0])
    }
    if ($("cd")) $("cd").onclick = () => $("cf").click()
    if ($("cf")) $("cf").onchange = (x) => carga(x.target.files[0])
    document.querySelectorAll(".carp").forEach((b) => (b.onclick = () => (location.hash = b.dataset.n)))
    if (e) eventos(e)
  }
  function inicio() {
    const m = new Map()
    for (const e of ents) (m.get(e.mes) || m.set(e.mes, []).get(e.mes)).push(e)
    return `<main>${falta ? '<div class="publ" style="margin:0 0 24px"><h3>Falta un paso</h3><p style="margin:6px 0 12px">Cargá el archivo <b>datos-mesa.json</b> para usar la mesa de trabajo. Trae el programa, la base urbana, el modelo existente y tus alternativas.</p><button class="pri" id="cd">Elegir archivo</button><input type="file" id="cf" accept=".json" hidden></div>' : ""}${[...m]
      .map(
        ([k, l]) =>
          `<section class="mes"><h2>Mes ${k}</h2><p>${esc([...new Set(l.map((e) => e.instancia))].join(". "))}</p><div class="carpetas">${l
            .map((e) => {
              const p = pzs.filter((x) => x.entregable === e.n),
                v = e.publicado ? p.filter((x) => x.publicado).length : 0
              return `<button class="carp" data-n="${e.n}" data-e="${e.estado}"><span class="n">${e.n}</span><b>${esc(e.titulo)}</b><span>${EST[e.estado]}${p.length ? ", " + p.length + (p.length > 1 ? " elementos" : " elemento") : ""}${v ? ", " + v + (v > 1 ? " públicos" : " público") : ""}</span></button>`
            })
            .join("")}</div></section>`,
      )
      .join("")}</main>`
  }
  function hoja(e) {
    const p = pzs.filter((x) => x.entregable === e.n).sort((a, b) => a.orden - b.orden)
    return `<div id="hoja"><button class="volver" id="vo">‹ Los 18 entregables</button><h2>${e.n}. ${esc(e.titulo)}</h2><p class="doc">${esc(e.documentacion)}. ${esc(e.formato)}.</p><div class="barra"><span class="seg" role="group" aria-label="Estado">${Object.keys(EST)
      .map((k) => `<button data-es="${k}" class="${e.estado === k ? "on" : ""}" aria-pressed="${e.estado === k}">${EST[k]}</button>`)
      .join("")}</span><button class="pri" id="su">Subir archivos</button><button id="li">Agregar link</button><input type="file" id="fi" multiple hidden></div>${subiendo ? `<p>Subiendo ${subiendo} ${subiendo > 1 ? "archivos" : "archivo"}…</p><div class="sube"><i></i></div>` : ""}<div class="piezas">${p
      .map((x) => {
        const es = /^image\/(png|jpe?g|webp|gif|avif)$/.test(x.mime),
          im = es && (x.tipo === "archivo" ? links[x.destino] : x.destino)
        return `<article class="pz"><button class="mi" data-ab="${x.id}" ${im ? `style="background-image:url('${esc(im)}')" aria-label="Abrir ${esc(x.titulo)}"` : ""}>${im ? "" : esc(ext(x))}</button><div class="da"><b>${esc(x.titulo)}</b><small>${esc(x.detalle || (x.tipo === "archivo" ? peso(x.bytes) : ""))}${x.autor ? (x.detalle || x.bytes ? "<br>" : "") + "Subido por " + esc(CAU.quien(x.autor).nombre) : ""}</small></div><div class="pie"><label class="sw" ${INT.includes(x.destino) ? 'title="La toma de partido se publica con el recorrido, que es la próxima etapa"' : ""}><input type="checkbox" data-pu="${x.id}" ${x.publicado ? "checked" : ""} ${INT.includes(x.destino) ? "disabled" : ""}>Público</label>${x.tipo === "app" ? "" : `<button data-me="${x.id}" aria-label="Más opciones de ${esc(x.titulo)}">⋯</button>`}</div></article>`
      })
      .join("")}</div>${p.length ? "" : '<p class="doc">La carpeta está vacía. Subí archivos o arrastralos hasta acá.</p>'}<section class="publ"><label class="sw"><input type="checkbox" id="pe" ${e.publicado ? "checked" : ""}><b>Mostrar este entregable en Ver</b></label><p>En Ver aparecen solo los elementos marcados como públicos. Si dejás el texto vacío, se escribe solo según lo que esté publicado antes y después. El detalle de cada imagen se lee al pasar a esa imagen.</p><textarea id="tp" maxlength="3900" placeholder="Vacío: el texto se arma solo">${esc(e.texto_publico)}</textarea>${e.publicado ? `<p style="margin-top:10px"><a href="../#entregable-${e.n}" target="_blank">Ver cómo queda</a></p>` : ""}</section></div>`
  }
  function eventos(e) {
    $("vo").onclick = () => (location.hash = "")
    document.querySelectorAll("[data-es]").forEach((b) => (b.onclick = () => cambiaE(e, { estado: b.dataset.es })))
    $("pe").onchange = (x) => cambiaE(e, { publicado: x.target.checked })
    $("tp").onblur = (x) => {
      const t = x.target.value.trim()
      if (t !== e.texto_publico) cambiaE(e, { texto_publico: t })
    }
    $("su").onclick = () => $("fi").click()
    $("fi").onchange = (x) => sube(e, [...x.target.files])
    $("li").onclick = () => nuevoLink(e)
    document.querySelectorAll("[data-ab]").forEach((b) => (b.onclick = () => abre(pzs.find((p) => p.id === b.dataset.ab))))
    document.querySelectorAll("[data-pu]").forEach(
      (b) =>
        (b.onchange = async () => {
          const p = pzs.find((p) => p.id === b.dataset.pu),
            v = b.checked
          if (!(await prueba(() => CAU.cambiaPieza(p.id, { publicado: v })))) return pinta()
          p.publicado = v
          if (v && !e.publicado) await cambiaE(e, { publicado: true })
          avisar(v ? "Ya se ve en Ver." : "Ya no se ve en Ver.")
          pinta()
        }),
    )
    document.querySelectorAll("[data-me]").forEach((b) => (b.onclick = () => menu(pzs.find((p) => p.id === b.dataset.me))))
    const h = $("hoja")
    h.ondragover = (x) => {
      if ([...x.dataTransfer.types].includes("Files")) {
        x.preventDefault()
        h.classList.add("cae")
      }
    }
    h.ondragleave = (x) => x.target === h && h.classList.remove("cae")
    h.ondrop = (x) => {
      x.preventDefault()
      h.classList.remove("cae")
      sube(e, [...x.dataTransfer.files])
    }
  }
  async function cambiaE(e, c) {
    if (await prueba(() => CAU.cambiaEnt(e.n, c))) Object.assign(e, c)
    pinta()
  }
  async function sube(e, l) {
    const g = l.filter((f) => f.size > MAX)
    l = l.filter((f) => f.size && f.size <= MAX)
    if (g.length) avisar(`${g.map((f) => f.name).join(", ")}: pasa los 50 MB. Dejalo en el Drive y agregá el link.`)
    subiendo += l.length
    pinta()
    for (const f of l) {
      const ex = (f.name.match(/\.[a-z0-9]{1,8}$/i) || [""])[0].toLowerCase(),
        ruta = `${String(e.n).padStart(2, "0")}/${crypto.randomUUID()}${ex}`
      await prueba(async () => {
        await CAU.sube(ruta, f)
        const p = await CAU.creaPieza({ entregable: e.n, tipo: "archivo", titulo: f.name.replace(/\.[a-z0-9]{1,8}$/i, "").slice(0, 200) || "Archivo", destino: ruta, mime: f.type || "", bytes: f.size })
        if (!pzs.some((x) => x.id === p.id)) pzs.push(p)
        await firma()
      }, `No se pudo subir ${f.name}. Probá de nuevo.`)
      subiendo--
      pinta()
    }
  }
  async function firma() {
    const r = pzs.filter((p) => p.tipo === "archivo" && /^image\//.test(p.mime) && !links[p.destino]).map((p) => p.destino)
    if (r.length)
      try {
        Object.assign(links, await CAU.links(r, 86400))
      } catch (e) {}
  }
  async function abre(p) {
    if (p.tipo === "app") return p.destino in APP && (location.href = APP[p.destino])
    if (p.tipo === "link") return /^https:\/\//.test(p.destino) && window.open(p.destino, "_blank", "noopener")
    const v = window.open("", "_blank")
    const ok = await prueba(async () => {
      const ver = /^(image\/(png|jpe?g|webp|gif|avif)|application\/pdf)$/.test(p.mime)
      v.location = ver ? Object.values(await CAU.links([p.destino]))[0] : await CAU.baja(p.destino, p.titulo + "." + p.destino.split(".").pop())
    }, "No se pudo abrir el archivo. Probá de nuevo.")
    if (!ok) v && v.close()
  }
  function dial(t, campos, ok, f) {
    $("dlg").innerHTML = `<form><h2>${t}</h2>${campos.map(([n, l, v, x]) => `<label>${l}<input name="${n}" value="${esc(v)}" ${x || ""}></label>`).join("")}<div class="fila"><button type="button" id="dc">Cancelar</button><button class="pri">${ok}</button></div></form>`
    $("dlg").showModal()
    $("dc").onclick = () => $("dlg").close()
    $("dlg").querySelector("form").onsubmit = async (e) => {
      e.preventDefault()
      const d = Object.fromEntries(new FormData(e.target))
      if (await prueba(() => f(d))) {
        $("dlg").close()
        pinta()
      }
    }
  }
  const nuevoLink = (e) =>
    dial("Agregar link", [["t", "Nombre", "", 'required maxlength="200"'], ["u", "Dirección", "", 'type="url" required pattern="https://.*" placeholder="https://"'], ["d", "Detalle (opcional)", "", 'maxlength="500"']], "Agregar", async (d) => {
      const p = await CAU.creaPieza({ entregable: e.n, tipo: "link", titulo: d.t.trim(), destino: d.u.trim(), detalle: d.d.trim() })
      if (!pzs.some((x) => x.id === p.id)) pzs.push(p)
    })
  function menu(p) {
    $("dlg").innerHTML = `<h2>${esc(p.titulo)}</h2><div class="men"><button id="m1">Cambiar nombre y detalle</button><button id="m2">Mover antes</button>${p.tipo === "archivo" ? '<button id="m3">Bajar</button>' : ""}<button id="m4">Borrar</button><button id="dc">Cerrar</button></div>`
    $("dlg").showModal()
    $("dc").onclick = () => $("dlg").close()
    $("m1").onclick = () =>
      dial("Cambiar nombre y detalle", [["t", "Nombre", p.titulo, 'required maxlength="200"'], ["d", "Detalle", p.detalle, 'maxlength="500"']], "Guardar", async (d) => {
        const c = { titulo: d.t.trim(), detalle: d.d.trim() }
        await CAU.cambiaPieza(p.id, c)
        Object.assign(p, c)
      })
    $("m2").onclick = async () => {
      const l = pzs.filter((x) => x.entregable === p.entregable).sort((a, b) => a.orden - b.orden),
        i = l.indexOf(p)
      $("dlg").close()
      if (i < 1) return
      const o = i > 1 ? (l[i - 1].orden + l[i - 2].orden) / 2 : l[0].orden - 1
      if (await prueba(() => CAU.cambiaPieza(p.id, { orden: o }))) p.orden = o
      pinta()
    }
    if ($("m3")) $("m3").onclick = () => prueba(async () => (location.href = await CAU.baja(p.destino, p.titulo + "." + p.destino.split(".").pop())), "No se pudo bajar. Probá de nuevo.")
    $("m4").onclick = () => {
      $("dlg").innerHTML = `<h2>¿Borrar “${esc(p.titulo)}”?</h2><p>${p.tipo === "archivo" ? "El archivo se borra de la web para los dos. No se puede deshacer." : "Se borra el link. Lo que está en esa dirección no cambia."}</p><div class="fila" style="margin-top:16px"><button id="dc">Cancelar</button><button class="pri" id="si">Borrar</button></div>`
      $("dc").onclick = () => $("dlg").close()
      $("si").onclick = async () => {
        if (await prueba(() => CAU.borraPieza(p))) pzs = pzs.filter((x) => x.id !== p.id)
        $("dlg").close()
        pinta()
      }
    }
  }
  // archivo privado con el programa, la base y las alternativas. No pisa alternativas que ya estén
  async function carga(f) {
    if (!f) return
    let d
    try {
      d = JSON.parse(await f.text())
      if (d.portal !== "cau" || !d.datos.programa) throw 0
      ;["programa", "base", "existente"].forEach((k) => JSON.parse(d.datos[k]))
    } catch (e) {
      return avisar("Ese archivo no es el de la mesa. Buscá datos-mesa.json.")
    }
    $("dlg").close()
    avisar("Cargando…")
    let n = 0
    if (
      await prueba(async () => {
        for (const k in d.datos) await CAU.cargaDato(k, d.datos[k])
        const hay = new Set((await CAU.alternativas()).map((a) => a.id))
        for (const a of d.alternativas || []) if (!hay.has(a.id)) (await CAU.crea(a.id, a.nombre, a.estado), n++)
      }, "La carga quedó a medias. Volvé a elegir el mismo archivo.")
    ) {
      falta = false
      avisar(`Listo. ${n ? n + (n > 1 ? " alternativas cargadas." : " alternativa cargada.") : "Los datos quedaron al día."}`)
      pinta()
    }
  }
  let oye = false
  async function inicia() {
    if (!CAU.lista) return ($("app").innerHTML = '<div class="ent"><img src="../lib/logo.png" alt="Siempre Unión"><h1>Plan Integral CAU</h1><p>La base todavía no está conectada.</p></div>')
    try {
      yo = await CAU.yo()
      if (yo === null) return ingreso()
      if (yo === false) {
        await CAU.sale()
        return ingreso("Esa cuenta no es del equipo del plan.")
      }
      const a = new URLSearchParams(location.search).get("a")
      if (a && /^(mesa|secuencia|diagramas)\.html(\?alt=[\w-]+)?$/.test(a)) return location.replace(a)
      const lee = async () => {
        ;[ents, pzs] = await Promise.all([CAU.entregables(), CAU.piezas()])
        await firma()
        pinta()
      }
      falta = !(await CAU.hayDatos())
      await lee()
      if (oye) return
      oye = true
      let t = 0
      const otra = () => {
        clearTimeout(t)
        t = setTimeout(() => lee().catch(() => {}), 250)
      }
      CAU.oye("piezas", otra)
      CAU.oye("entregables", otra)
    } catch (e) {
      console.error(e)
      $("app").innerHTML = '<div class="ent"><h1>No se pudo conectar</h1><p>Revisá internet y probá de nuevo.</p><button class="pri" onclick="location.reload()">Probar de nuevo</button></div>'
    }
  }
  addEventListener("hashchange", () => (pinta(), scrollTo(0, 0)))
  inicia()
})()
