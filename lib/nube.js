// Conexión con la base. Todo lo que el portal le pide a la nube pasa por acá.
window.CAU = (() => {
  const C = window.CAU_CONFIG || {}
  const lista = !!(C.url && C.clave)
  const cli = lista ? supabase.createClient(C.url, C.clave, { auth: window.CAU_PUBLICO ? { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "cau-publico" } : { persistSession: true, autoRefreshToken: true, storageKey: "cau-sesion" } }) : null
  const da = (r) => {
    if (r.error) throw r.error
    return r.data
  }
  let equipo = {}
  const api = {
    lista,
    // quién soy: null si no ingresé, false si la cuenta no es del equipo
    async yo() {
      const { data } = await cli.auth.getSession()
      if (!data.session) return null
      equipo = Object.fromEntries(da(await cli.from("equipo").select("id,nombre,color")).map((e) => [e.id, e]))
      await cli.realtime.setAuth()
      return equipo[data.session.user.id] || false
    },
    quien: (id) => equipo[id] || { nombre: "", color: "#777" },
    async entra(correo, clave) {
      da(await cli.auth.signInWithPassword({ email: correo, password: clave }))
    },
    sale: () => cli.auth.signOut(),
    // los planos de fondo no: pesan, y la mesa los pide de a uno
    async datos() {
      return Object.fromEntries(da(await cli.from("datos").select("clave,valor").not("clave", "like", "plano:%")).map((d) => [d.clave, d.valor]))
    },
    // un dato suelto; null si no está
    async dato(clave) {
      const l = da(await cli.from("datos").select("valor").eq("clave", clave))
      return l.length ? l[0].valor : null
    },
    hayDatos: async () => da(await cli.from("datos").select("clave")).length >= 3,
    async cargaDato(clave, valor) {
      da(await cli.from("datos").upsert({ clave, valor, cambiado: new Date().toISOString() }))
    },
    alternativas: async () => da(await cli.from("alternativas").select("*").order("creada")),
    async guarda(id, v, nombre, estado) {
      return da(await cli.rpc("guardar_alternativa", { p_id: id, p_version: v, p_nombre: nombre, p_estado: estado }))[0]
    },
    async crea(id, nombre, estado) {
      const r = await cli.from("alternativas").insert({ id, nombre, estado }).select("version").single()
      if (r.error && r.error.code === "23505") return 1
      return da(r).version
    },
    async bloquea(id, v) {
      if (!da(await cli.from("alternativas").update({ bloqueada: v }).eq("id", id).select("id")).length) throw new Error("no se encontró")
    },
    async borra(id) {
      da(await cli.from("alternativas").update({ borrada: new Date().toISOString() }).eq("id", id))
    },
    versiones: async (id) => da(await cli.from("versiones").select("id,version,autor,fecha").eq("alternativa", id).order("fecha", { ascending: false }).limit(60)),
    version: async (id) => da(await cli.from("versiones").select("estado").eq("id", id).single()).estado,
    entregables: async (pub) => da(await cli.from("entregables").select(pub ? "n,mes,instancia,titulo,estado,texto_publico,publicado" : "*").order("n")),
    piezas: async (pub) => da(await cli.from("piezas").select(pub ? "id,entregable,tipo,titulo,detalle,destino,mime,bytes,orden,publicado" : "*").order("orden")),
    async cambiaEnt(n, c) {
      da(await cli.from("entregables").update(c).eq("n", n))
    },
    creaPieza: async (p) => da(await cli.from("piezas").insert(p).select("*").single()),
    async cambiaPieza(id, c) {
      da(await cli.from("piezas").update(c).eq("id", id))
    },
    async borraPieza(p) {
      da(await cli.from("piezas").delete().eq("id", p.id))
      if (p.tipo === "archivo") await cli.storage.from("entregables").remove([p.destino])
    },
    async sube(ruta, archivo) {
      da(await cli.storage.from("entregables").upload(ruta, archivo, { contentType: archivo.type || "application/octet-stream", upsert: false }))
    },
    async links(rutas, seg = 3600) {
      if (!rutas.length) return {}
      return Object.fromEntries(da(await cli.storage.from("entregables").createSignedUrls(rutas, seg)).filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]))
    },
    baja: async (ruta, nombre) => da(await cli.storage.from("entregables").createSignedUrl(ruta, 300, { download: nombre })).signedUrl,
    diagramas: async (sector) => da(await cli.from("diagramas").select("id,sector,tipo,d").eq("sector", sector).limit(1000)),
    // todo menos las posiciones, de todos los sectores
    async diagTodo() {
      const o = []
      for (let i = 0; ; i += 1000) {
        const l = da(await cli.from("diagramas").select("id,sector,tipo,d").neq("tipo", "lugar").order("id").range(i, i + 999))
        o.push(...l)
        if (l.length < 1000) return o
      }
    },
    async diagGuarda(filas, borrar) {
      if (borrar.length) da(await cli.from("diagramas").delete().in("id", borrar))
      if (filas.length) da(await cli.from("diagramas").upsert(filas.map((f) => ({ ...f, cambiada: new Date().toISOString() }))))
    },
    // avisa cada cambio de una tabla. alVolver se llama al conectar y cada vez que se reconecta
    oye(tabla, f, alVolver, alCortar) {
      cli
        .channel("cambios-" + tabla)
        .on("postgres_changes", { event: "*", schema: "public", table: tabla }, (e) => f(e.eventType === "DELETE" ? null : e.new, e.old))
        .subscribe((s) => (s === "SUBSCRIBED" ? alVolver && alVolver() : alCortar && alCortar(s)))
    },
    // quiénes están conectados y dónde tienen el cursor
    sala(nombre, clave, { gente, dice }) {
      const c = cli.channel("sala-" + nombre, { config: { private: true, presence: { key: clave }, broadcast: { self: false } } })
      let est = null,
        ok = false
      c.on("presence", { event: "sync" }, () => gente(Object.values(c.presenceState()).map((l) => l[l.length - 1])))
        .on("broadcast", { event: "cur" }, (m) => dice(m.payload))
        .subscribe((s) => {
          ok = s === "SUBSCRIBED"
          if (ok && est) c.track(est)
        })
      return {
        soy(e) {
          est = e
          if (ok) c.track(e)
        },
        habla(p) {
          if (ok) c.send({ type: "broadcast", event: "cur", payload: p })
        },
      }
    },
  }
  return api
})()
