{
  // en la web propia los datos y la base los trae el ingreso; en Claude, WEB no existe
  const WEB = window.CAU_WEB
  const G = window.CAU_DATOS.base
  const PR = window.CAU_DATOS.programa
  const EX = window.CAU_DATOS.existente
  const $ = (i) => document.getElementById(i),
    nf = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    n0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }),
    n2 = (x) => nf.format(x),
    r2 = (x) => Math.round(x * 100) / 100,
    PI = Math.PI
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";")
  // ===== espacios: un subsector entero, o sus funciones si se abrió
  const COL = {
    futbol: ["light-dark(#3a3a42,#8c8c98)", "#fff"],
    auto: ["light-dark(#8a8a94,#6d6d78)", "#fff"],
    evento: ["light-dark(#c98812,#b97c0f)", "#fff"],
    deporte: ["light-dark(#16877c,#1f8f84)", "#fff"],
    social: ["light-dark(#2c69ad,#3a78bd)", "#fff"],
    servicio: ["light-dark(#84634a,#8f6d53)", "#fff"],
    aire: ["light-dark(#548f35,#558f38)", "#fff"],
  }
  const fam = (n) =>
    /Espectadores (loc|vis)|Fútbol/.test(n)
      ? "futbol"
      : /Estacion/.test(n)
        ? "auto"
        : /eventos/i.test(n)
          ? "evento"
          : /deportivo|gimnasio|Playón cub|Salones|Núcleo|Piscina|Residencia/i.test(n)
            ? "deporte"
            : /Sede|Social|Educa/.test(n)
              ? "social"
              : /Servicios/.test(n)
                ? "servicio"
                : "aire"
  const E = {},
    SU = {}
  for (const s of PR.p)
    for (const u of s.u) {
      SU[u.id] = u
      u.s = s
      E[u.id] = {
        id: u.id,
        n: u.n.replace(/^(Organización|Deportistas|Socios|Público|Alumnos|Espectadores) - /, "").replace(/ \((hasta )?[\d.]+ (plazas|personas)\)/, ""),
        m: u.m,
        c: fam(s.n),
        u,
        min: 1,
      }
      for (const f of u.f) E[f[2]] = { id: f[2], n: f[0], m: f[1], c: fam(s.n), u, f: true, min: PR.min[f[2]] ? PR.min[f[2]][0] : 1, mf: PR.min[f[2]] && PR.min[f[2]][1], t: f[3], q: f[4] }
    }
  // cada sector, visto como una unidad que se divide en sus subsectores
  for (const s of PR.p) {
    const m = +s.u.reduce((a, u) => a + u.m, 0).toFixed(4),
      u = { id: s.id, n: s.n, m, s, se: 1, f: s.u.map((u) => [E[u.id].n, u.m, u.id]) }
    SU[s.id] = u
    E[s.id] = { id: s.id, n: s.n, m, c: fam(s.n), u, min: 1, se: true }
  }
  // lo existente que no tiene lugar en el programa: se ve y se suma aparte
  const SXE = ["Espacio vacante", "Pileta y Drenner existentes", "Locales a liberar", "Otros existentes", "Canchas auxiliares"],
    AM = {}
  {
    const s = { id: "sx", n: "Existente sin lugar en el programa", m: 0, u: [] },
      u = { id: "sx", n: s.n, m: 0, s, f: [] }
    SXE.forEach((n) => (E[n] = { id: n, n, m: 0, c: "servicio", u, min: 0.01, sx: 1 }))
  }
  let normE = () => {}
  const nomP = (p) => (p.am && AM[p.am] ? AM[p.am].n.charAt(0) + AM[p.am].n.slice(1).toLowerCase() : E[p.e].n)
  const TOT = PR.p.reduce((a, s) => a + s.m, 0),
    CAMPO = PR.campo,
    CANCHA = PR.cancha
  // pieza: {k, e espacio, m m², f forma c|e|r|a, x y centro, g giro en grados, w proporción, pts nudos de la ameba}
  let P = [],
    AB = [],
    seq = 1,
    SQW = 1e6 + Math.floor(Math.random() * 2e9), // en la web cada equipo numera desde un lugar distinto
    sel = null,
    modo = "ed",
    exi = true,
    W = 800,
    A = 600,
    V = { x: 0, y: 0, z: 1 },
    atras = [],
    adel = [],
    arr = null,
    toma = null,
    raf = 0,
    comp = "aux"
  // niveles, símbolos y espacio público
  const SEM =
      '[{"k":9001,"t":"ver","v":[[-644.9,180.0,0],[-659.4,289.1,0],[-661.8,398.2,0],[-690.9,417.6,0],[-690.9,483.0,0],[-579.4,512.1,0],[-564.9,531.5,0],[-579.4,592.1,0],[-603.7,628.4,0],[-594.0,667.2,0],[-499.4,679.3,0],[-492.2,735.1,0],[-286.1,769.0,0],[-274.0,628.4,0],[-261.9,560.6,0],[-240.1,434.5,0],[-215.8,313.3,0],[-194.0,221.2,0],[-228.0,197.0,0],[-305.5,187.3,0],[-390.4,155.8,0],[-451.0,131.5,0],[-511.6,136.4,0],[-584.3,180.0,0]],"e":"CE","n":"Parque Juan de Garay","f":1,"d":""},{"k":9002,"t":"ver","v":[[-1478.5,623.9,0],[-1257.4,552.8,0],[-1049.4,452.4,0],[-551.7,100.4,0],[-358.4,-18.0,0],[-193.8,-112.4,0],[-208.8,-138.4,0],[-373.8,-43.8,0],[-568.3,75.4,0],[-1064.6,426.4,0],[-1268.6,524.8,0],[-1483.9,594.1,0],[-1772.6,606.2,0],[-1771.4,636.2,0]],"e":"CE","n":"Corredor verde oeste","d":"Trazado sobre la satelital. Falta confirmar el nombre."},{"k":9003,"t":"ver","v":[[-35.6,-183.4,0],[384.5,-219.4,0],[575.7,-186.0,0],[793.8,-120.5,0],[983.7,-84.1,0],[989.3,-113.5,0],[801.0,-149.7,0],[582.7,-215.2,0],[386.1,-249.6,0],[-42.2,-212.8,0],[-186.9,-161.3,0],[-176.9,-133.1,0]],"e":"CE","n":"Corredor verde este","d":"Trazado sobre la satelital. Falta confirmar el nombre."},{"k":9004,"t":"plz","v":[[487.5,602.5,0],[492.7,609.3,0],[584.3,633.7,0],[589.4,629.8,0],[609.1,540.7,0],[607.1,537.4,0],[512.0,512.9,0],[506.4,516.4,0]],"e":"CE","n":"Plaza Constituyentes","d":"Contorno del parcelario. Falta confirmar el nombre."},{"k":9005,"t":"tpr","v":[[-4606.5,-726.9,0],[-4470.0,-785.5,0],[-3788.1,-985.3,0],[-3622.3,-1017.8,0],[-3349.8,-1038.2,0],[-3073.4,-1022.7,0],[-2804.9,-968.3,0],[-2510.6,-863.9,0],[-1508.0,-436.4,0],[-1409.7,-404.5,0],[-1262.2,-380.5,0],[-1125.3,-387.4,0],[-985.5,-429.1,0],[-700.9,-586.9,0],[-557.2,-651.3,0],[-413.5,-674.4,0],[-292.3,-670.9,0],[-281.3,-673.2,0]],"e":"CE","n":"Autopista Brigadier López","i":3,"d":""},{"k":9006,"t":"tpr","v":[[-281.3,-673.2,0],[-51.0,-632.0,0],[186.6,-590.8,0]],"e":"CE","n":"Iturraspe","i":3,"d":""},{"k":9007,"t":"tpr","v":[[-281.3,-673.2,0],[-291.0,-559.3,0],[-293.4,-462.4,0],[-264.3,-384.8,0],[-228.0,-287.8,0],[-196.4,-171.5,0],[-177.0,-50.3,0],[-155.2,73.3,0]],"e":"CEM","n":"Av. Presidente Perón","i":3,"d":""},{"k":9008,"t":"nod","v":[[-1461.8,-421.2,0]],"e":"CE","n":"Nodo López","h":0,"d":""}]',
    semilla = () => JSON.parse(SEM),
    PLZ =
      '[{"k":9009,"z":"plz","v":[[-172.6,-81.3,0],[-167.4,-51.8,0],[-161.1,-53.6,0],[-151.4,-60.1,0],[-143.2,-75.4,0],[-142.9,-77.8,0]],"n":"Plaza noroeste"},{"k":9010,"z":"plz","v":[[151.4,-35.8,0],[121.8,-40.2,0],[123.7,-24.3,0],[134.7,-10.9,0],[151.2,-5.8,0]],"n":"Plaza noreste"},{"k":9011,"z":"plz","v":[[-148.1,59.0,0],[-118.9,65.7,0],[-118.7,53.1,0],[-126.9,37.8,0],[-136.6,31.3,0],[-153.3,29.5,0]],"n":"Plaza sudoeste"},{"k":9012,"z":"plz","v":[[178.6,137.1,0],[113.6,121.6,0],[113.0,121.4,0],[112.6,120.6,0],[113.0,119.1,0],[118.9,113.5,0],[142.9,87.4,0],[154.2,72.7,0],[169.5,48.8,0],[171.7,49.1,0]],"n":"Plaza sudeste"}]',
    esPlz = (u) => u.t === "plz" && u.k >= 9009 && u.k <= 9012
  // versión 5: vías de ingreso, bulevares, Parque Federal y corredores. Se suman una sola vez a cada armado
  const SUM5 =
      '[{"t":"avp","v":[[-954.9,-2508.0,0],[-970.5,-2394.7,0],[-987.7,-2397.8,0],[-925.0,-2329.1,0],[-880.2,-2256.4,0],[-811.3,-2034.3,0],[-815.0,-1918.4,0],[-848.4,-1798.9,0],[-1841.6,456.9,0],[-1957.8,627.9,0],[-2208.6,887.7,0],[-2372.1,1129.4,0],[-2437.6,1317.7,0],[-2474.9,1605.0,0],[-2469.3,1758.1,0],[-2439.8,1939.1,0],[-2313.7,2318.5,0],[-2266.4,2598.9,0],[-2237.9,2693.2,0],[-2190.8,2775.4,0],[-2120.7,2851.8,0],[-1800.6,3041.3,0],[-1702.3,3138.9,0],[-1648.2,3215.9,0],[-1613.2,3283.5,0],[-1539.4,3484.7,0],[-1548.3,3487.3,0],[-1319.8,4146.2,0],[-1276.7,4329.7,0],[-1240.3,4402.6,0],[-1182.3,4471.7,0],[-1072.9,4543.3,0],[-992.4,4568.2,0],[-877.7,4569.9,0],[-793.3,4546.6,0],[-386.5,4328.0,0],[-272.6,4254.1,0],[-204.0,4172.6,0],[-100.4,3980.4,0],[-58.7,3933.4,0],[6.3,3885.4,0],[134.7,3837.1,0],[347.9,3835.6,0],[424.4,3822.0,0],[535.6,3769.0,0],[602.0,3708.5,0],[650.6,3640.5,0],[715.4,3494.3,0],[817.9,3082.9,0],[968.1,2691.1,0],[1005.2,2447.7,0],[996.8,2339.4,0],[975.5,2242.4,0],[1015.9,2090.9,0],[1060.0,2011.0,0],[1124.1,1759.6,0],[1154.7,1712.5,0],[1802.4,1558.8,0],[1953.9,1495.4,0],[2108.0,1485.6,0],[2560.3,1389.0,0],[2605.4,1361.4,0],[2720.5,1248.4,0],[2770.6,1210.0,0],[2777.4,1219.8,0],[2904.1,1109.4,0]],"e":"C","n":"Av. de Circunvalación Mar Argentino","i":3,"d":""},{"t":"tpr","v":[[5303.6,968.2,0],[5256.4,937.1,0],[5000.6,944.5,0],[4164.4,1101.6,0],[4082.9,1113.8,0],[3903.5,1122.3,0],[3800.5,1118.1,0],[3666.3,1099.9,0],[3503.7,1055.0,0],[3089.0,966.8,0],[2942.1,858.8,0],[98.5,141.1,0],[105.1,133.9,0]],"e":"C","n":"RN 168, Puente Oroño y Bv. Gálvez","i":3,"d":""},{"t":"tpr","v":[[4635.5,-2475.6,0],[4581.8,-2300.9,0],[4505.8,-2173.7,0],[4244.6,-1911.3,0],[3720.4,-1429.4,0],[3629.6,-1304.9,0],[3592.4,-1224.6,0],[3555.2,-1097.4,0],[3489.4,-819.9,0],[3477.2,-733.6,0],[3481.1,-601.1,0],[3565.7,-326.5,0],[3568.7,-242.8,0],[3554.7,-163.2,0],[3183.8,711.9,0],[3137.2,777.0,0],[3033.6,858.3,0],[2996.7,867.5,0]],"e":"C","n":"Av. 7 Jefes","i":3,"d":""},{"t":"tpr","v":[[-3520.9,3988.4,0],[-2113.6,3707.8,0],[-1576.9,3525.3,0]],"e":"C","n":"Puente Carretero","i":3,"d":"Trazado solo hasta Circunvalación. Falta definir por qué calles llega al club."},{"t":"avp","v":[[-160.3,94.6,0],[1613.9,539.1,0]],"e":"E","n":"Bv. Pellegrini","i":3,"d":""},{"t":"avp","v":[[212.5,-1441.7,0],[207.5,-1327.7,0],[202.5,-1005.8,0],[182.1,-584.4,0],[192.5,-583.0,0],[185.6,-456.3,0],[174.2,-23.0,0],[176.6,53.3,0],[168.9,70.9,0],[156.3,89.3,0],[98.5,141.1,0]],"e":"E","n":"Av. López y Planes","i":2,"d":""},{"t":"avp","v":[[81.8,134.1,0],[67.0,151.0,0],[62.2,168.5,0],[-291.3,1597.0,0]],"e":"E","n":"Av. Gobernador Freyre","i":2,"d":""},{"t":"ver","v":[[1723.1,-714.2,0],[1891.6,-675.9,0],[1893.0,-682.8,0],[1988.4,-659.4,0],[2058.5,-930.8,0],[2150.4,-1378.3,0],[1936.7,-1421.6,0],[1935.1,-1413.5,0],[1827.4,-1434.9,0],[1811.7,-1447.0,0],[1743.5,-1460.9,0],[1717.2,-1379.9,0],[1707.4,-1320.3,0],[1697.1,-1172.7,0],[1695.3,-1068.1,0],[1698.0,-960.1,0]],"e":"C","n":"Parque Federal","d":"Contorno del parcelario, entre Pedro Vittori, Salvador del Carril, Torrent y Las Heras."},{"t":"ver","v":[[1055.1,-64.8,0],[1125.6,-31.7,0],[1225.6,1.3,0],[1337.9,18.8,0],[1422.6,3.8,0],[1497.6,-43.2,0],[1557.5,-128.7,0],[1602.3,-218.4,0],[1663.4,-325.8,0],[1686.0,-400.7,0],[1682.1,-478.5,0],[1713.5,-596.4,0],[1733.7,-687.0,0],[1706.3,-693.0,0],[1686.4,-603.3,0],[1654.5,-483.6,0],[1657.9,-401.8,0],[1637.1,-335.6,0],[1577.8,-231.9,0],[1532.9,-142.1,0],[1480.1,-65.3,0],[1414.7,-23.3,0],[1339.8,-9.2,0],[1233.3,-25.7,0],[1135.2,-58.0,0],[1063.7,-91.5,0],[987.7,-112.5,0],[980.3,-85.5,0]],"e":"CE","n":"Corredor verde a Parque Federal","d":"Sigue la traza ferroviaria libre del parcelario. A controlar en el lugar."},{"t":"ver","v":[[-425.6,73.0,0],[-359.7,195.2,0],[-340.3,184.8,0],[-404.8,65.8,0],[-419.4,15.0,0],[-440.6,21.0,0]],"e":"E","n":"Conexión con Parque Garay","pr":1,"d":"Propuesta: une el corredor verde oeste con el parque."}]',
    sumar5 = (g) => {
      const l = (g.U = g.U || [])
      let k = Math.max(100, 9012, ...[g.P, g.Y, l, g.CT, g.ES3, g.GL].flatMap((a) => (a || []).map((x) => x.k)), ...(g.Q || []).flatMap((q) => [q.k, ...q.p.map((x) => x.k)]))
      for (const x of JSON.parse(SUM5)) if (!l.some((u) => u.n === x.n && u.t === x.t)) l.push({ k: ++k, ...x })
      const o = l.find((u) => u.k === 9002 && /Falta confirmar/.test(u.d || ""))
      if (o) o.d = "Trazado sobre la satelital."
      return g
    },
    semilla5 = () => sumar5({ U: semilla() }).U
  // las plazas de esquina son una situación de día de partido, no parte de la vista general
  const VIEJA = "[[487.1,519.4,0],[622.9,524.2,0],[603.5,645.4,0],[472.6,633.3,0]]",
    migra = (g) => {
      if (g.v >= 5) return g
      if (g.v === 4) return sumar5(Object.assign(g, { v: 5 }))
      if (g.v > 1) g.v = 5
      ;(g.U || []).forEach((u) => {
        if (u.k === 9001 && u.h === 200) delete u.h
        const n = u.k === 9004 && JSON.stringify(u.v) === VIEJA && semilla().find((s) => s.k === 9004)
        if (n) {
          u.v = n.v
          u.d = n.d
        }
      })
      const v = g.U ? g.U.filter(esPlz).map((u) => ({ k: u.k, z: "plz", v: u.v, n: u.n })) : g.Q ? JSON.parse(PLZ) : []
      g.U = g.U ? g.U.filter((u) => !esPlz(u)) : semilla()
      if (v.length && g.Q) {
        let q = g.Q.find((q) => /15 de abril/i.test(q.n))
        if (!q) {
          q = { k: g.Q.some((x) => x.k === 90) ? 89 : 90, n: "Partido en el 15 de Abril", p: [] }
          g.Q.unshift(q)
        }
        q.p.push(...v)
      }
      return sumar5(g)
    }
  let U = [],
    cm = null // comparación abierta
  let N = [-1, 4],
    nl = 0,
    Y = [],
    Q = [],
    si = null,
    pa = null,
    xb = null,
    X = {},
    esc3 = false,
    esN = 0,
    pest = "P",
    dib = null,
    herr = "des",
    nodo = null
  const CA = { exi: false, lim: true, limq: false, sd: false, sim: true, ref: true, urb: true, cor: true, gui: true, iso: true, not: true, los: true }
  const nom = (l) => (l < 0 ? (l === -1 ? "Subsuelo" : "Subsuelo " + -l) : l ? "Nivel " + l : "Planta baja"),
    noc = (l) => (l < 0 ? "SS" + (l < -1 ? -l : "") : l ? "N" + l : "PB"),
    lp = (p) => p.l || 0,
    sy = () => Y.find((y) => y.k === si),
    esen = () => Q.find((q) => q.k === esN),
    parche = () => {
      const w = U.find((u) => u.k === pa)
      if (w) return w
      const q = esen()
      return q && q.p.find((x) => x.k === pa)
    }
  const pz = (k) => P.find((p) => p.k === k),
    // los vomitorios y pasillos de una grada se restan de su espacio y suman en las circulaciones
    puesto = (e) => P.reduce((a, p) => a + (p.e === e ? p.m - (p.gr ? tbDesc(p) : 0) : p.gr && tbCi(p.e) === e ? tbDesc(p) : 0), 0),
    queda = (e) => Math.max(0, +(E[e].m - puesto(e)).toFixed(4)),
    // se puede poner más que lo que pide el programa: cuánto se pasa cada espacio
    demas = (e) => Math.max(0, +(puesto(e) - E[e].m).toFixed(4)),
    LIB = 1e6,
    junto = (s) => AB.includes(s.id),
    abierto = (u) => AB.includes(u) && !SU[u].se,
    // las unidades de un sector: él mismo si está junto, o sus subsectores
    uds = (s) => (junto(s) ? [SU[s.id]] : s.u),
    // una pieza vale si su espacio está hoy en ese grado de división
    vale = (p, ab) => {
      const e = E[p.e],
        j = ab.includes(e.u.s.id)
      return e.se ? j : !j && ab.includes(e.u.id) === !!e.f
    }
  const sinAs = () => lista().reduce((a, e) => a + queda(e), 0),
    deMas = () => lista().reduce((a, e) => a + demas(e), 0)
  const enMesa = () => P.reduce((a, p) => a + (E[p.e] && E[p.e].sx ? 0 : p.m), 0),
    lista = () => PR.p.flatMap((s) => uds(s).flatMap((u) => (abierto(u.id) ? u.f.map((f) => f[2]) : [u.id])))
  let RC = {}, // recorridos: dónde está cada paso y qué se confirmó
    CT = [],
    ES3 = [],
    AN = [], // cotas y textos guardados
    GL = []
  const foto = () => JSON.stringify({ v: 5, P, AB, N, Y, Q, X, H, U, ...(CT.length ? { CT } : {}), ...(ES3.length ? { ES3 } : {}), ...(GL.length ? { GL } : {}), ...(AN.length ? { AN } : {}), ...(Object.keys(RC).length ? { RC } : {}) }),
    poner = (t) => {
      const g = migra(JSON.parse(t)),
        s0 = seq
      P = g.P
      AB = g.AB
      N = g.N || [-1, 4]
      Y = g.Y || []
      X = g.X || decision()
      H = g.H || cotas()
      U = g.U
      CT = g.CT || []
      ES3 = g.ES3 || []
      AN = g.AN || []
      GL = g.GL || []
      RC = g.RC || {}
      Q = g.Q || escenas()
      if (g.Q && !(g.v > 1) && !Q.some((q) => /15 de abril/i.test(q.n))) Q = [{ k: 90, n: "Partido en el 15 de Abril", p: [] }, ...Q]
      Q.forEach((q) =>
        q.p.forEach((x) => {
          if (!x.z) {
            x.z = x.pub ? "pub" : "pri"
            delete x.pub
          }
        }),
      )
      seq =
        Math.max(
          100,
          ...P.map((p) => p.k),
          ...Y.map((p) => p.k),
          ...U.map((p) => p.k),
          ...CT.map((p) => p.k),
          ...ES3.map((p) => p.k),
          ...AN.map((p) => p.k),
          ...GL.map((p) => p.k),
          ...Q.flatMap((q) => [q.k, ...q.p.map((p) => p.k)]),
        ) + 1
      if (WEB) seq = SQW = s0 > SQW && s0 < SQW + 1e6 ? s0 : SQW
      nl = Math.max(N[0], Math.min(N[1], nl))
      normE()
    }
  const decision = () => ({ MALVICINO: { s: "q" }, SEDE: { s: "q" }, IPEI: { s: "q" }, PORTON: { s: "q" } })
  const escenas = () => ["Partido en el 15 de Abril", "Partido en el Malvicino", "Show en el Malvicino", "Entrenamiento de los chicos"].map((n, i) => ({ k: 91 + i, n, p: i ? [] : JSON.parse(PLZ) }))
  const guardar = () => {
      try {
        WEB || localStorage.setItem("mesa-v1", foto())
      } catch (e) {}
      if (typeof AL !== "undefined" && AL.l.length) agenda()
    },
    marca = (t) => {
      atras.push(t || foto())
      if (atras.length > 80) atras.shift()
      adel = []
    }
  let tA
  const avisar = (t, d) => {
    $("aviso").textContent = t
    $("aviso").classList.add("ver")
    clearTimeout(tA)
    tA = setTimeout(() => $("aviso").classList.remove("ver"), d || 3000)
  }
  function inicial() {
    RC = {}
    CT = []
    ES3 = []
    AN = []
    GL = []
    U = semilla5()
    AB = [CAMPO]
    const c = G.cancha
    P = [{ k: 1, e: CANCHA, m: E[CANCHA].m, f: "r", x: c[0], y: c[1], g: c[4], w: c[2] / c[3], l: 0 }]
    Q = escenas()
    X = decision()
    H = cotas()
    seq = 101
  }
  // ===== formas de superficie constante
  const AME = [1.05, 0.82, 1.12, 0.95, 0.8, 1.1, 0.9, 1.02]
  function curva(p) {
    const n = p.length
    let d = `M${p[0][0]} ${p[0][1]}`
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n],
        b = p[i],
        c = p[(i + 1) % n],
        e = p[(i + 2) % n]
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`
    }
    return d + "Z"
  }
  function muestra(p, q = 8) {
    const n = p.length,
      o = []
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n],
        b = p[i],
        c = p[(i + 1) % n],
        e = p[(i + 2) % n],
        c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6],
        c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]
      for (let j = 0; j < q; j++) {
        const t = j / q,
          u = 1 - t
        o.push([0, 1].map((z) => u * u * u * b[z] + 3 * u * u * t * c1[z] + 3 * u * t * t * c2[z] + t * t * t * c[z]))
      }
    }
    return o
  }
  const area = (p) => {
    let s = 0
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      s += a[0] * b[1] - b[0] * a[1]
    }
    return Math.abs(s) / 2
  }
  const cruza = (p) => {
    const n = p.length,
      o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    for (let i = 0; i < n; i++)
      for (let j = i + 2; j < n; j++) {
        if (!i && j === n - 1) continue
        const a = p[i],
          b = p[i + 1],
          c = p[j],
          d = p[(j + 1) % n]
        if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return true
      }
    return false
  }
  // contorno propio de una pieza poligonal: el calcado del CAD o el editado a mano
  const pG = (p) => (p.am ? (AM[p.am] ? AM[p.am].q : [-1, 1, 1, -1].map((x, i) => (x * Math.sqrt(p.m)) / 2).map((x, i) => [x, (i < 2 ? -1 : 1) * (Math.sqrt(p.m) / 2)])) : p.pts),
    muG = (p, q) => (p.f === "g" ? pG(p) : muestra(p.pts, q)),
    camG = (p) => (p.am && AM[p.am] && AM[p.am].h ? AM[p.am].h.map((r) => cam(r) + "Z").join("") : cam(pG(p)) + "Z")
  const escala = (p, k) => p.map((q) => [q[0] * k, q[1] * k]),
    aM2 = (p, m) => escala(p, Math.sqrt(m / area(muestra(p))))
  const medio = (p) => {
    if (p.f === "s") {
      const R = rExt(p)
      return [Math.max(0.3, (R - p.ri) / 2), Math.max(0.3, ((p.ri + R) / 2) * Math.sin(Math.min(rad(p.an) / 2, PI / 2)) * 0.92)]
    }
    if (p.f === "c") {
      const r = Math.sqrt(p.m / PI)
      return [r, r]
    }
    if (p.f === "e") return [Math.sqrt((p.m * p.w) / PI), Math.sqrt(p.m / p.w / PI)]
    if (p.f === "r") {
      const a = Math.sqrt(p.m * p.w)
      return [a / 2, p.m / a / 2]
    }
    return [Math.max(...pG(p).map((q) => Math.abs(q[0]))), Math.max(...pG(p).map((q) => Math.abs(q[1])))]
  }
  const traza = (p) => {
    const [a, b] = medio(p)
    return p.f === "s"
      ? cam(locA(p)) + "Z"
      : p.f === "g"
        ? camG(p)
      : p.f === "a"
        ? curva(p.pts)
        : p.f === "r"
          ? p.vs
            ? cam(locR(p, a, b)) + "Z"
            : `M${-a} ${-b}H${a}V${b}H${-a}Z`
          : `M${-a} 0A${a} ${b} 0 1 1 ${a} 0A${a} ${b} 0 1 1 ${-a} 0Z`
  }
  function forma(p, f) {
    const [a, b] = medio(p)
    p.f = f
    p.w = a / b
    delete p.fm
    if (f === "c") p.g = nA(-rv)
    if (f !== "a") delete p.pts
    else {
      const n = 8
      p.pts = aM2(
        AME.map((r, i) => [Math.cos((i / n) * 2 * PI) * r * a, Math.sin((i / n) * 2 * PI) * r * b]),
        p.m,
      )
    }
  }
  function cantidad(p, m) {
    if (p.am) return false
    const o = E[p.e],
      otra = comp !== "aux" && pz(+comp),
      bol = otra ? otra.m - o.min : LIB,
      t = Math.max(Math.min(o.min, p.m), Math.min(p.m + Math.max(0, bol), m)),
      v = r2(t),
      d = +(v - p.m).toFixed(4)
    if (otra) {
      conM(otra, +(otra.m - d).toFixed(4))
    }
    conM(p, Math.abs(p.m + (otra ? 0 : queda(p.e)) - v) < 0.006 && !otra ? +(p.m + queda(p.e)).toFixed(4) : v)
    return m > t + 0.5
  }
  // mueve un nudo y corrige el resto para que la superficie no cambie
  function nudo(p, i, x, y) {
    const q0 = p.pts.map((q) => q.slice()),
      p1 = q0.map((q) => q.slice())
    p1[i] = [x, y]
    const con = (k) => p1.map((q, j) => (j === i ? q : [q[0] * k, q[1] * k]))
    let a = 0.25,
      b = 3
    if (area(muestra(con(a))) > p.m || area(muestra(con(b))) < p.m) return
    for (let n = 0; n < 24; n++) {
      const k = (a + b) / 2
      area(muestra(con(k))) < p.m ? (a = k) : (b = k)
    }
    const r = con((a + b) / 2)
    if (!cruza(muestra(r, 5))) p.pts = r
  }
  function centrar(p) {
    const m = p.f === "g" ? ((b) => [[b[0], b[1]], [b[2], b[3]]])(caja(p.pts)) : muestra(p.pts),
      s = m.reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]).map((v) => v / m.length),
      c = Math.cos((p.g * PI) / 180),
      n = Math.sin((p.g * PI) / 180)
    p.pts = p.pts.map((q) => [q[0] - s[0], q[1] - s[1]])
    epT(p, 1, 1, -s[0], -s[1])
    p.x += s[0] * c - s[1] * n
    p.y += s[0] * n + s[1] * c
  }
  // ===== mesa
  // giro de la planta: solo cambia cómo se mira, no las coordenadas. Es de cada persona, no de la alternativa
  let rv = 0,
    cR = 1,
    sR = 0
  const gV = (x, y) => [x * cR - y * sR, x * sR + y * cR],
    iV = (x, y) => [x * cR + y * sR, -x * sR + y * cR],
    pX = (x, y) => {
      const q = gV(x, y)
      return [q[0] * V.z + V.x + W / 2, q[1] * V.z + V.y + A / 2]
    },
    ponRv = (g) => {
      rv = ((((g + 180) % 360) + 360) % 360) - 180
      if (Math.abs(rv) < 1e-6) rv = 0
      cR = Math.cos((rv * PI) / 180)
      sR = Math.sin((rv * PI) / 180)
    }
  const cam = (p) => "M" + p.map((q) => q[0] + " " + q[1]).join("L"),
    NV = 'vector-effect="non-scaling-stroke"'
  function fondo() {
    const w = [2, 3, 5, 7]
    $("fondo").innerHTML =
      `<path id="lag" d="${cam(G.lag)}Z" fill="url(#gl)"/>` +
      '<g id="cerca">' +
      `<path d="${G.ve.map((p) => cam(p) + "Z").join("")}" style="fill:var(--manz)"/>` +
      `<path d="${cam(G.plz)}Z" style="fill:var(--verde)"/></g><g id="vias">${w
        .map(
          (_, i) =>
            `<g class="v${i}" fill="none" style="stroke:light-dark(#a9a9b3,#5d5d67)" stroke-linecap="round" stroke-linejoin="round">${G.vi
              .filter((v) => v[0] === i)
              .map((v) => `<path d="${cam(v[1])}" ${NV}/>`)
              .join("")}</g>`,
        )
        .join("")}</g>
  <path id="som" d="${cam(G.mz)}Z" transform="translate(2.2 3)" style="fill:light-dark(#0003,#0008)"/><path id="club" d="${cam(G.mz)}Z" style="fill:var(--club)"/><g id="exi">${G.ex.map((p) => `<path d="${p.map((r) => cam(r) + "Z").join("")}" fill-rule="evenodd" style="fill:var(--ex)"/>`).join("")}</g><path id="lim" d="${cam(G.mz)}Z" fill="none" style="stroke:var(--red)" stroke-width="3" stroke-dasharray="16 5 3 5" ${NV}/>`
  }
  const nod = new Map(),
    NS = "http://www.w3.org/2000/svg"
  function pinta() {
    raf = 0
    if (CA.sd && (hi || sel || si || pa || esN)) CA.sd = false
    for (const i of ["pz", "sy", "hd"]) $(i).style.display = CA.sd ? "none" : ""
    const z = V.z,
      t = (s, x, y, an, px, st = "") => `<text transform="translate(${x} ${y}) rotate(${an})" font-size="${px / z}" style="${st}">${esc(s)}</text>`
    $("v").setAttribute("transform", `translate(${W / 2 + V.x} ${A / 2 + V.y}) scale(${z})${rv ? ` rotate(${rv})` : ""}`)
    $("vias").style.opacity = z < 1.1 ? 1 : z < 1.5 ? (1.5 - z) / 0.4 : 0
    $("cerca").style.opacity = esA() === "C" ? 0 : 1
    recD()
    $("exi").style.display = exiV() && !CA.sd && !esN && esA() !== "C" ? "" : "none"
    $("lim").style.display = CA[esN && !esc3 ? "limq" : "lim"] ? "" : "none"
    $("som").style.display = esN && !esc3 ? "none" : ""
    $("lag").style.display = z < 0.6 ? "" : "none"
    const lej = z < 0.28
    ;[lej ? 0.8 : 2, lej ? 1.6 : 3, lej ? 2.6 : 5, lej ? 3.6 : 7].forEach((w, i) => {
      const g = $("vias").querySelector(".v" + i)
      g.setAttribute("stroke-width", w)
      g.style.display = i === 0 && z < 0.1 ? "none" : ""
      g.style.stroke = i > 1 ? (CA.urb ? "light-dark(#b9bbc5,#50525d)" : "var(--mut)") : ""
    })
    document.body.classList.toggle("nolli", !!esN && !esc3)
    nolli()
    bloques2()
    $("pisos").style.display = esA() !== "M" && !esc3 ? "none" : ""
    $("osm").style.display = z < 1.5 && !esc3 ? "" : "none"
    for (const [k, e] of nod)
      if (!pz(k)) {
        e.remove()
        nod.delete(k)
      }
    const ord = [...P].sort((a, b) => b.m - a.m)
    // lo trazado va debajo del nivel en el que se trabaja
    ;[...ord]
      .sort((a, b) => (lp(a) === nl) - (lp(b) === nl))
      .forEach((p, i) => {
        let e = nod.get(p.k)
        if (!e) {
          e = document.createElementNS(NS, "g")
          e.setAttribute("class", "p")
          e.setAttribute("tabindex", 0)
          e.setAttribute("role", "button")
          e.dataset.k = p.k
          e.innerHTML = `<path class="f" ${NV}/>`
          nod.set(p.k, e)
        }
        if ($("pz").children[i] !== e) $("pz").insertBefore(e, $("pz").children[i] || null)
        e.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${p.g})`)
        e.setAttribute("aria-label", nomP(p) + ", " + n2(p.m) + " m²")
        const f = e.firstChild
        f.setAttribute("d", traza(p))
        if (p.am) f.setAttribute("fill-rule", "evenodd")
        const ac = lp(p) === nl
        e.style.display = ac || trz(lp(p)) ? "" : "none"
        e.style.pointerEvents = ac ? "" : "none"
        const hh = enHi(p)
        e.classList.toggle("lk", quieta(p))
        f.style.cssText = `fill:${!ac && trE() ? "#1f6fd1" : colE(p.e)};fill-opacity:${esN ? (ac ? 0.25 : 0) : hh ? (ac ? 0.95 : 0.5) : (ac ? 0.86 : trE() ? 0.22 * UI.ti : 0.26 * UI.ti) * (hi ? 0.3 : 1)};stroke:${p.k === sel || ms.has(p.k) ? "var(--red)" : hh ? "var(--ink)" : !ac && trE() ? "#1f6fd1" : "var(--bg)"};stroke-opacity:${!ac && trE() ? 0.25 + 0.75 * UI.ti : 1};stroke-width:${p.k === sel || ms.has(p.k) ? 4 : hh || (!ac && trE()) ? 2.5 : 1.5}`
      })
    let h = ""
    const mut = "fill:var(--mut)"
    if (esA() === "M") {
      const tp = CA.sd ? [] : ord.filter((p) => lp(p) === nl && Math.max(...medio(p)) * z > 14).map(cir3)
      G.ca.filter(yaU).forEach((c) => {
        if (!tp.some((q) => dentro([c[1], c[2]], q))) h += t(c[0], c[1], c[2], c[3], Math.min(17, 11 + z * 2), "fill:var(--ink);paint-order:stroke;stroke:var(--calle);stroke-width:" + 3 / z)
      })
      if (z > 1.25) G.cp.forEach((c) => (h += t(c[0], c[1], c[2], c[3], 13, mut)))
      if (z > 1 && !P.length) h += t("Línea municipal", 60, -46, 8, 13, "fill:var(--link)")
    } else {
      if (z > 0.085)
        G.nom.filter(yaU).forEach((c) => {
          if (z > 0.2 || /Autop|Circ|168|Blas/.test(c[0]) || (z > 0.13 && /Bv|Perón|Brown|7 Jefes/.test(c[0]))) {
            const r = (lee(c[3]) * PI) / 180
            h += t(c[0], c[1] + (Math.sin(r) * 6) / z, c[2] - (Math.cos(r) * 6) / z, lee(c[3]), z > 0.2 ? 12 : 11, "fill:var(--ink);paint-order:stroke;stroke:var(--calle);stroke-width:" + 3.5 / z)
          }
        })
      if (CA.ref && !esN) {
        const enU = (c) => U.some((u) => veU(u) && u.n === c[0])
        const eC = esA() === "C"
        h +=
          G.hit
            .map((c) => {
              const u = c[3] === "u",
                y = u ? (eC ? -95 - 3 / z : 18) : c[2]
              return (
                `<circle cx="${c[1]}" cy="${c[2]}" r="${(u ? 0 : 4) / z}" style="fill:${c[3] === "c" ? "var(--ink)" : "var(--link)"};stroke:var(--calle)" stroke-width="2" ${NV}/>` +
                (enU(c)
                  ? ""
                  : t(
                      c[0],
                      c[1] + (c[0][0] === "C" && c[0][1] === "i" ? 46 / z : 0),
                      y + (c[0][0] === "C" && c[0][1] === "i" ? -22 : c[0] === "Puente Colgante" ? 24 : -10) / z,
                      0,
                      u ? 14 : 11.5,
                      `fill:${u ? "var(--link)" : "var(--ink)"};font-weight:700;paint-order:stroke;stroke:var(--calle);stroke-width:${4 / z}`,
                    ))
              )
            })
            .join("") +
          t("Laguna Setúbal", 4900, -1500, 0, 12, "fill:light-dark(#1d6c9c,#8cc8ec);font-style:italic") +
          (z < 0.16 ? G.acc.map((c) => t(c[0], c[1], c[2] + 18 / z, 0, 11, "fill:var(--mut);font-style:italic;paint-order:stroke;stroke:var(--calle);stroke-width:" + 4 / z)).join("") : "")
      }
    }
    h += pendientes(ord, z) + rotulos(ord, z)
    $("tx").innerHTML = h
    urbano()
    simbolos()
    manijas()
    if (si || pa) manijas2()
    if (ab === "gi") manijaPv()
    pintaR()
    if (guia) {
      $("hd").innerHTML += guiaS()
      $("gz").hidden = false
      $("gz").textContent = "Alineado con " + guia.n
      $("gz").style.left = "50%"
      $("gz").style.top = "70px"
    } else if (!gd) $("gz").hidden = true
    if (pest === "U" && modo === "ed" && panelU.e !== esA() && !dib) panelU()
    for (const k of "CEM") $("v" + k).classList.toggle("on", !esc3 && esA() === k)
    mascota()
    $("undo").disabled = !atras.length
    $("redo").disabled = !adel.length
  }
  const redib = () => {
    if (!raf) raf = requestAnimationFrame(pinta)
  }
  function partes(t, w, fs) {
    const o = []
    let l = ""
    for (const p of t.split(" ")) {
      const n = l ? l + " " + p : p
      if (l && n.length * fs * 0.58 > w) {
        o.push(l)
        l = p
      } else l = n
    }
    o.push(l)
    return o
  }
  const manR = (p, h, a, b) => {
      const x = p.fm !== 0 && p.fm !== 2,
        y = p.fm !== 1 && p.fm !== 2,
        v = pvL(p),
        z = V.z,
        e = a * z > 26,
        f = b * z > 26,
        h0 = h
      // donde está el punto de referencia va la manija de mover
      h = (X, Y, t, n) => (Math.hypot(X - v[0], Y - v[1]) * z < 17 ? "" : h0(X, Y, t, n))
      return (
        (x ? h(a, 0, "xR", "Estirar") + h(-a, 0, "xL", "Estirar") : "") +
        (y ? h(0, b, "xB", "Estirar") + h(0, -b, "xT", "Estirar") : "") +
        (p.f === "r" && !p.vs && (x || y) && e && f
          ? h(a, b, "xRB", "Estirar desde la esquina") + h(-a, b, "xLB", "Estirar desde la esquina") + h(a, -b, "xRT", "Estirar desde la esquina") + h(-a, -b, "xLT", "Estirar desde la esquina")
          : "")
      )
    },
    // número de cada lado del arco, junto a su manija
    nu12 = (c, s, z, g) =>
      [
        [s, 1],
        [-s, 2],
      ]
        .map(([y, n]) => `<g class="der" transform="translate(${c} ${y}) rotate(${-g - rv})" pointer-events="none"><text y="${4.3 / z}" font-size="${12 / z}" style="fill:var(--red);font-weight:700">${n}</text></g>`)
        .join(""),
    manA = (p, h) => {
      const R = p.ce ? p.ri + ceD(p, 0) : rExt(p),
        m = rMed(p),
        L = p.ce ? "" : p.fs || "",
        z = V.z,
        t = rad(p.an) / 2,
        c = Math.cos(t) * m - m,
        s = Math.sin(t) * m
      return `<circle cx="${-m}" cy="0" r="${p.ri}" fill="none" style="stroke:var(--red)" stroke-width="1.3" stroke-dasharray="4 5" ${NV} pointer-events="none"/><path d="M${-m} 0L${p.ri - m} 0" style="stroke:var(--red)" stroke-width="1.5" ${NV} pointer-events="none"/>${L.includes("r") ? "" : h(p.ri - m, 0, "ar", "Cambiar el radio")}${L.includes("f") ? "" : h(R - m, 0, "af", "Cambiar el fondo")}${L.includes("a") ? "" : h(c, s, "a1", "Mover solo este lado. Con Shift, los dos") + h(c, -s, "a2", "Mover solo este lado. Con Shift, los dos") + nu12(c, s, z, p.g)}${p.ce ? `<circle cx="${p.ce.x - m}" cy="${p.ce.y}" r="${p.ce.r}" fill="none" style="stroke:var(--red)" stroke-width="1.3" stroke-dasharray="2 5" ${NV} pointer-events="none"/><path d="M${-m} 0L${p.ce.x - m} ${p.ce.y}" style="stroke:var(--red)" stroke-width="1.2" stroke-dasharray="2 4" ${NV} pointer-events="none"/>${h(p.ce.x - m, p.ce.y, "ax", "Mover el centro del borde exterior")}` : ""}`
    }
  function manijas() {
    const p = pz(sel)
    if (!p || modo !== "ed") {
      $("hd").innerHTML = ""
      return
    }
    const z = V.z,
      L = LB[p.k],
      [a, b] = medio(p),
      hT =
        L && lp(p) === nl
          ? `<g class="h ht" data-h="t" transform="translate(${L.x - (L.al / 2 + 13 / z) * sR} ${L.y - (L.al / 2 + 13 / z) * cR}) rotate(${-rv})"><title>Mover el texto</title><circle class="z" r="${18 / z}"/><rect x="${-10 / z}" y="${-10 / z}" width="${20 / z}" height="${20 / z}" rx="${5 / z}" ${NV}/><path d="M${-4.5 / z} ${-4 / z}H${4.5 / z}M0 ${-4 / z}V${5 / z}" ${NV}/></g>`
          : ""
    if (ab === "te" || (TODO && quieta(p))) {
      $("hd").innerHTML = hT
      return
    }
    if (quieta(p) || lp(p) !== nl) {
      $("hd").innerHTML = ""
      return
    }
    const h = (x, y, t, n) => `<g class="h" data-h="${t}" transform="translate(${x} ${y})"><title>${n}</title><circle class="z" r="${22 / z}"/><circle r="${8.5 / z}" ${NV}/></g>`
    if (ab === "gr" || ab === "is") {
      $("hd").innerHTML = ""
      return
    }
    if (ab === "vo") {
      const f = perfil(p)
      if (p.vs) {
        $("hd").innerHTML = `<g transform="translate(${p.x} ${p.y}) rotate(${p.g})">${puntasV(p, h)}</g>`
        return
      }
      if (!f.L || p.f === "s") {
        $("hd").innerHTML = ""
        return
      }
      const r = f.L / 2 + 30 / z,
        q = [
          [p.x + (f.x * f.L) / 2, p.y + (f.y * f.L) / 2],
          [p.x + f.x * r, p.y + f.y * r],
        ]
      $("hd").innerHTML =
        `<path d="${cam(q)}" style="stroke:var(--red)" stroke-width="2" ${NV}/>${h(...q[1], "s", "Girar la pendiente: apunta hacia donde sube")}<text x="${q[1][0]}" y="${q[1][1] + (f.y < -0.3 ? -16 : 27) / z}" font-size="${13 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">Sube</text>`
      return
    }
    $("hd").innerHTML =
      `<g transform="translate(${p.x} ${p.y}) rotate(${p.g})">${p.f === "a" || p.f === "g" ? `<path d="${cam(p.pts)}Z" fill="none" style="stroke:var(--red)" stroke-dasharray="3 5" stroke-width="1" ${NV}/>` : ""}${p.f === "c" ? h(a, 0, "d", "Agrandar o achicar: cambia los m²") : p.f === "a" || p.f === "g" ? p.pts.map((q, i) => h(q[0], q[1], "n" + i, "Mover el nudo")).join("") : p.f === "s" ? manA(p, h) : manR(p, h, a, b)}${puntasV(p, h)}</g>` +
      manGi(!!(ini && ini.G), "h") +
      (p.pv || (p.f !== "c" && p.f !== "a" && p.f !== "g") ? manMo() : "") +
      (TODO ? hT : "")
  }
  // ===== vista
  let vuelo = 0
  function ver(x, y, z) {
    ;[x, y] = gV(x, y)
    const d = { x: -x * z, y: -y * z, z }
    cancelAnimationFrame(vuelo)
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      V = d
      return pinta()
    }
    const o = { ...V },
      cx = -o.x / o.z,
      cy = -o.y / o.z,
      t0 = performance.now()
    ;(function p(t) {
      const q = Math.min(1, Math.max(0, (t - t0) / 650)),
        s = q * q * (3 - 2 * q),
        zz = o.z * Math.pow(z / o.z, s),
        k = Math.abs(z - o.z) < 1e-6 ? s : (1 / zz - 1 / o.z) / (1 / z - 1 / o.z)
      V = { z: zz, x: -(cx + (x - cx) * k) * zz, y: -(cy + (y - cy) * k) * zz }
      pinta()
      if (q < 1) vuelo = requestAnimationFrame(p)
    })(t0)
  }
  const enc2 = (w, h, b) => Math.min(W / (w * Math.abs(cR) + h * Math.abs(sR)), (A - b) / (w * Math.abs(sR) + h * Math.abs(cR)))
  const ir = {
    C: () => ver(850, 1150, Math.min(W / 9600, A / 6900)),
    E: () => ver(-30, 215, enc2(1650, 1120, 0)),
    M: () => {
      const b = esN ? 150 : 0,
        z = enc2(345, b ? 225 : 215, b),
        o = iV(0, (b * 0.42) / z)
      ver(-10 + o[0], 2 + o[1], z)
    },
  }
  // tope de acercamiento, en píxeles por metro: a 800, un centímetro mide 8 píxeles
  const ZMX = 800
  function zoom(f, cx = W / 2, cy = A / 2) {
    cancelAnimationFrame(vuelo)
    const z = Math.max(0.05, Math.min(ZMX, V.z * f)),
      q = z / V.z
    V.x = cx - W / 2 - (cx - W / 2 - V.x) * q
    V.y = cy - A / 2 - (cy - A / 2 - V.y) * q
    V.z = z
    redib()
  }
  // la completa gradas.js: si bajo el mouse hay un vomitorio de la grada elegida
  let tbHay = () => false
  const mun = (x, y) => iV((x - W / 2 - V.x) / V.z, (y - A / 2 - V.y) / V.z)
  // ===== mesa auxiliar
  const radB = (m) => Math.max(5, 38 * Math.sqrt(m / 21037.4)),
    bola = (e, m) => {
      const r = radB(m)
      return `<svg width="${r * 2 + 4}" height="${r * 2 + 4}"><circle cx="${r + 2}" cy="${r + 2}" r="${r}" style="fill:${colE(e)}"/><ellipse cx="${r * 0.72 + 2}" cy="${r * 0.6 + 2}" rx="${r * 0.36}" ry="${r * 0.2}" fill="#fff" opacity=".28" transform="rotate(-28 ${r * 0.72 + 2} ${r * 0.6 + 2})"/></svg>`
    }
  function auxiliar() {
    pisos()
    for (const [i, k] of [
      ["tP", "P"],
      ["tY", "Y"],
      ["tQ", "Q"],
      ["tX", "X"],
      ["tT", "T"],
      ["tA", "A"],
      ["tU", "U"],
      ["tR9", "R"],
    ]) {
      $(i).classList.toggle("on", pest === k)
      $(i).ariaSelected = pest === k
    }
    mesas()
    $("cab").hidden = !"PA".includes(pest)
    document.body.classList.toggle("tabla", pest === "T" && modo === "ed")
    const en = enMesa()
    $("cu").textContent = `Quedan ${n0.format(sinAs())} m² de ${n0.format(TOT)}.`
    $("est").textContent = modo === "ed" ? `${nom(nl)}: ${n0.format(P.reduce((a, p) => a + (lp(p) === nl ? p.m : 0), 0))} m². Manzana: ${n0.format(G.area)} m².${PLZ1.total ? ` Público: ${n0.format(P.reduce((a, p) => a + (enEst(p) ? pubN(p) : 0), 0))} de ${n0.format(PLZ1.total)}.` : ""}` : "En estudio"
    if (pest !== "P") return pest === "Y" ? panelY() : pest === "X" ? panelX() : pest === "T" ? panelT() : pest === "A" ? panelA() : pest === "U" ? panelU() : pest === "R" ? panelR() : panelQ()
    const fs = $("sec").value,
      q = $("q")
        .value.trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
      nor = (s) =>
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
    let h = ""
    for (const s of PR.p) {
      if (fs && s.id !== fs) continue
      let suel = [],
        ab = ""
      for (const u of uds(s)) {
        const op = abierto(u.id),
          it = (op ? u.f.map((f) => f[2]) : [u.id]).filter((e) => queda(e) > 0.005 && (!q || nor(E[e].n + " " + u.n + " " + s.n).includes(q)))
        const c = it
          .sort((a, b) => queda(b) - queda(a))
          .map((e) => `<button class="b${sel === e ? " on" : ""}" data-e="${e}">${bola(e, queda(e))}<span>${esc(E[e].n)}</span><small>${n2(queda(e))} m²</small></button>`)
        if (op) {
          if (c.length) ab += `<div><h3>${esc(u.n)}<button data-j="${u.id}">Reunir</button></h3><div class="cj">${c.join("")}</div></div>`
        } else suel.push(...c)
      }
      if (suel.length) h += `<div><h3>${esc(s.n)}${junto(s) ? `<button data-sp="${s.id}">Separar</button>` : s.u.length > 1 && !s.u.some((u) => u.id === CAMPO) ? `<button data-js="${s.id}" title="Llevar todo el sector como una sola masa">Juntar</button>` : ""}</h3><div class="cj">${suel.join("")}</div></div>`
      h += ab
    }
    const v = lista().filter((e) => (!fs || E[e].u.s.id === fs) && e !== CANCHA && queda(e) <= 0.005 && (!q || nor(E[e].n + " " + E[e].u.n + " " + E[e].u.s.n).includes(q))),
      mas = v.filter((e) => demas(e) > 0.005).sort((a, b) => demas(b) - demas(a)),
      ya = v.filter((e) => demas(e) <= 0.005)
    $("ban").innerHTML =
      (mas.length ? `<div class="mas"><h3>Se pasan del programa</h3>${mas.map((e) => `<button data-hm="${e}" title="Ver sus piezas">${chip(e)}<span>${esc(E[e].n)}<small>${n0.format(puesto(e))} de ${n0.format(E[e].m)} m²</small></span><b>+${n2(demas(e))} m²</b></button>`).join("")}</div>` : "") +
      (h || "<p>No queda nada sin asignar acá.</p>") +
      (ya.length || mas.length
        ? `<details class="ya"${UI.ya ? " open" : ""}><summary>Ya completos (${ya.length + mas.length})</summary><p class="s">Llevá uno a la mesa para sumarle m² por encima del programa.</p><div class="cj">${[...mas, ...ya].map((e) => `<button class="b${sel === e ? " on" : ""}" data-e="${e}">${bola(e, E[e].m * 0.1)}<span>${esc(E[e].n)}</span><small>completo</small></button>`).join("")}</div></details>`
        : "")
    const de = $("ban").querySelector("details")
    if (de)
      de.ontoggle = () => {
        UI.ya = de.open ? 1 : 0
        guardaUI()
      }
  }
  // lo que entra si ya no queda nada: una décima parte de lo que pide el programa
  const extra = (e) => r2(Math.max(E[e].min, E[e].m * 0.1)),
    masTx = (e) => (demas(e) > 0.005 ? `<p class="mas">${esc(E[e].n)} se pasa <b>${n2(demas(e))} m²</b>: suma ${n2(puesto(e))} y el programa pide ${n2(E[e].m)}.</p>` : "")
  // ===== ficha
  function ficha() {
    const f = $("ficha"),
      p = typeof sel === "number" ? pz(sel) : null,
      e = p ? p.e : sel
    document.body.classList.toggle("fe", typeof sel === "string")
    f.hidden = !sel && !si && !pa && !xb && !ms.size
    document.body.classList.toggle("fi", !f.hidden)
    document.body.classList.toggle("fd", !!(si || pa || xb || ms.size || (typeof sel === "number" && !"AT".includes(pest))))
    if (ms.size) return fichaV()
    if (si) return fichaY()
    if (pa) return urb(pa) ? fichaU() : fichaQ()
    if (xb) return fichaX()
    if (!sel) return
    const o = E[e],
      ed = modo === "ed",
      cab = `<div class="ti"><h2>${esc(o.n)}</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">${o.u.se ? "Sector completo" : esc(o.u.s.n) + (o.f ? " · " + esc(o.u.n) : "")}</p>`,
      sq = o.u.id === PR.sub ? '<button id="fS">Ver secuencia espacial</button>' : ""
    if (!p) {
      const q0 = queda(e),
        q = q0 > 0.005 ? q0 : extra(e),
        m = toma && toma.e === e ? toma.m : q
      f.innerHTML =
        cab +
        `<p class="g"><span id="fm">${n2(m)}</span> m²</p><p>Arrastrala a la mesa de trabajo. También podés llevar solo una parte.</p><input type="range" id="fr" aria-label="Cuántos m² llevar" min="${Math.min(o.min, q)}" max="${q}" step="0.01" value="${m}"><p class="s" id="fq"></p><div class="fila"><button class="pri" id="fL">Llevar a la mesa</button>${!o.f && o.u.f.length > 1 ? `<button id="fA">Abrir en ${o.u.se ? "subsectores" : "funciones"}</button>` : ""}${sq}</div>`
      toma = { e, m }
      const ac = () => {
        $("fm").textContent = n2(toma.m)
        $("fq").textContent = q0 <= 0.005 ? `Ya está todo asignado: estos m² quedan por encima del programa.` : toma.m < q - 0.005 ? `En la mesa auxiliar quedan ${n2(q - toma.m)} m².` : "Va entera."
      }
      ac()
      $("fr").oninput = (x) => {
        const v = +x.target.value
        toma.m = v > q - 0.02 ? q : v
        ac()
      }
      $("fL").onclick = () => {
        const [x, y] = mun(W / 2, A / 2)
        colocar(e, toma.m, x, y)
      }
      if ($("fA")) $("fA").onclick = () => abrir(o.u.id)
    } else {
      const he = P.filter((x) => x.e === e && x !== p),
        q = queda(e)
      if (comp !== "aux" && !he.some((x) => x.k === +comp)) comp = "aux"
      const ot = comp === "aux" ? null : pz(+comp),
        tope = () => (ot ? p.m + ot.m - o.min : queda(e) > 1 ? p.m + queda(e) : p.m * 1.25),
        [a, b] = medio(p),
        med = medTx(p)
      f.innerHTML = ed
        ? piezaFicha(p, o, he, q, ot, tope, cab, sq)
        : cab + `<p class="g">${n2(p.m)} m²</p><p class="s">${med}</p><p class="s">${nom(lp(p))}. ${volTx(p)}.</p><div class="fila">${sq}</div>`
      if (ed) {
        oyeVol(p)
        tbOye(p)
        oyeGi()
        oyeA(p)
        oyeC("fC")
        if ($("fZz")) {
          $("fZz").onfocus = (e) => e.target.select()
          $("fZz").onkeydown = (e) => {
            if (e.key === "Enter") e.target.blur()
          }
          $("fZz").onchange = (e) => ponDz(p, e.target.value)
        }
        if ($("fEx"))
          $("fEx").onchange = (e) => {
            if (e.target.value) igualaEx(p, e.target.value)
          }
      }
      if (ed) {
        const ac = () => {
          $("fm").textContent = n2(p.m)
          if (document.activeElement !== $("iA")) $("iA").value = n2(p.m)
          $("iB").value = n2(ot ? ot.m : queda(e))
          if ($("fmas")) $("fmas").innerHTML = masTx(e)
          if ($("fpub")) $("fpub").innerHTML = pubTx(p)
          $("fr").value = p.m
          refMed(p)
        }
        let to = false
        oyeFicha(p)
        const pon = (m) => {
          if (!to) {
            marca()
            to = true
          }
          cantidad(p, m)
          ac()
          guardar()
          redib()
        }
        f.querySelectorAll("[data-f]").forEach(
          (x) =>
            (x.onclick = () => {
              if (p.f === x.dataset.f) return
              marca()
              if (p.f === "c") p.g = nA(-rv)
              forma(p, x.dataset.f)
              cambio()
            }),
        )
        $("fr").oninput = (x) => pon(+x.target.value)
        $("fr").onchange = () => {
          to = false
          cambio()
        }
        $("iA").onfocus = (x) => x.target.select()
        $("iA").onkeydown = (x) => {
          if (x.key === "Enter") x.target.blur()
        }
        $("iA").onchange = (x) => {
          const s = x.target.value.trim().replace(/\s/g, ""),
            v = parseFloat(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s)
          if (isFinite(v)) pon(v)
          cambio()
        }
        $("fl").onchange = (x) => {
          marca()
          p.l = +x.target.value
          nl = p.l
          cambio()
        }
        if ($("fO"))
          $("fO").onchange = (x) => {
            comp = x.target.value
            ficha()
          }
        if ($("fN"))
          $("fN").onclick = () => {
            marca()
            const n = p.pts.length
            let i = 0,
              md = 0
            for (let j = 0; j < n; j++) {
              const u = p.pts[j],
                w = p.pts[(j + 1) % n],
                d = Math.hypot(u[0] - w[0], u[1] - w[1])
              if (d > md) {
                md = d
                i = j
              }
            }
            const u9 = p.pts[i],
              w9 = p.pts[(i + 1) % n],
              m = p.f === "g" ? [(u9[0] + w9[0]) / 2, (u9[1] + w9[1]) / 2] : muestra(p.pts, 2)[i * 2 + 1]
            p.pts.splice(i + 1, 0, m)
            if (p.f !== "g") p.pts = aM2(p.pts, p.m)
            cambio()
          }
        if ($("fM"))
          $("fM").onclick = () => {
            marca()
            const n = p.pts.length
            let i = 0,
              mn = 1e9
            for (let j = 0; j < n; j++) {
              const d = area([p.pts[(j + n - 1) % n], p.pts[j], p.pts[(j + 1) % n]])
              if (d < mn) {
                mn = d
                i = j
              }
            }
            p.pts.splice(i, 1)
            p.pts = aM2(p.pts, p.m)
            cambio()
          }
        if ($("fAs")) $("fAs").onchange = (e) => reasigna([p.k], e.target.value)
        $("fD").onclick = () => {
          marca()
          if (p.vs) {
            const n = parteV(p)
            P.push(n)
            comp = String(n.k)
            cambio()
            return avisar("Dividida por la mitad de la línea base.")
          }
          if (p.f === "s") {
            const m = r2(p.m / 2),
              C = cenA(p),
              n = { ...JSON.parse(JSON.stringify(p)), k: seq++ }
            delete n.tx
            delete n.lk
            for (const [q, s, v] of [
              [p, -1, m],
              [n, 1, r4(p.m - m)],
            ]) {
              const g = q.g,
                a = q.an
              q.m = v
              q.an = a / 2
              q.nf = q.nf ? Math.max(1, Math.round(q.nf / 2)) : 0
              q.g = nA(g + (s * a) / 4)
              delete q.pv
              const R = rMed(q)
              q.x = C[0] + R * Math.cos(rad(q.g))
              q.y = C[1] + R * Math.sin(rad(q.g))
            }
            P.push(n)
            comp = String(n.k)
            cambio()
            return avisar("Dividida: la mitad de la apertura cada una.")
          }
          const m = r2(p.m / 2),
            n = { ...p, k: seq++ }
          delete n.tx
          delete n.lk
          conM(n, +(p.m - m).toFixed(4))
          conM(p, m)
          const an = (p.g * PI) / 180,
            d = medio(p)[0] * 1.02
          const dx = Math.cos(an) * d,
            dy = Math.sin(an) * d
          if (p.lk) {
            n.x += 2 * dx
            n.y += 2 * dy
          } else {
            n.x += dx
            n.y += dy
            p.x -= dx
            p.y -= dy
          }
          P.push(n)
          comp = String(n.k)
          cambio()
          avisar("Dividida en dos partes iguales.")
        }
        if ($("fU"))
          $("fU").onclick = () => {
            marca()
            conM(p, +he.reduce((a, x) => a + x.m, p.m).toFixed(4))
            P = P.filter((x) => !he.includes(x))
            comp = "aux"
            cambio()
            avisar("Unidas: " + n2(p.m) + " m².")
          }
        $("fV").onclick = () => {
          marca()
          devolver(p)
        }
        $("fZ").onclick = () => acercarP(p)
        if ($("fA")) $("fA").onclick = () => abrir(o.u.id, p, "i")
        if ($("fA2")) $("fA2").onclick = () => abrir(o.u.id, p, "d")
      }
    }
    $("fX").onclick = () => elegir(null)
    if ($("fS")) $("fS").onclick = secuencia
  }
  let exA = null
  // avisa cuando algo empieza a pasarse o se pasa más que antes
  function avisaMas() {
    const id = typeof AL !== "undefined" ? AL.a : "",
      m = Object.fromEntries(
        lista()
          .map((e) => [e, demas(e)])
          .filter((x) => x[1] > 0.05),
      )
    if (exA && exA.id === id) {
      const n = Object.keys(m).filter((e) => m[e] > (exA.m[e] || 0) + 0.05)
      if (n.length) avisar(n.length === 1 ? `Te pasaste: ${E[n[0]].n} suma ${n0.format(puesto(n[0]))} m² y el programa pide ${n0.format(E[n[0]].m)} (+${n0.format(m[n[0]])}).` : `Te pasaste del programa en ${n.length} espacios.`, 6500)
    }
    exA = { id, m }
  }
  function cambio() {
    normE()
    guardar()
    avisaMas()
    if (esc3) arma3()
    avisarCruces()
    auxiliar()
    ficha()
    fichaRe()
    $("vacia").hidden = modo === "ed" || P.length > 0
    pinta()
  }
  function elegir(s) {
    if (s !== sel) tbA = null
    if (mv && typeof s === "number") return alterna(s)
    if (ms.size || mv) {
      ms.clear()
      if (mv) {
        mv = false
        document.body.classList.remove("mv")
        $("vb").hidden = true
        $("bV").classList.remove("on")
        $("bV").ariaPressed = false
      }
      if (esc3) setTimeout(arma3)
    }
    if (s !== sel) ab = null
    const hv = hi
    if (hi && (s === null || typeof s === "string" || !enHi(pz(s)))) hi = null
    sel = s
    si = pa = xb = nodo = null
    comp = "aux"
    toma = null
    ficha()
    fichaRe()
    $("ficha").scrollTop = 0
    $("ban")
      .querySelectorAll(".b")
      .forEach((b) => b.classList.toggle("on", b.dataset.e === s))
    if (pest === "T") panelT()
    if (pest === "A") panelA()
    if (hv && !hi && esc3) arma3()
    redib()
  }
  // toda masa nueva entra como rectángulo de 3 a 2, a escuadra con la vista
  const PRO = 1.5
  function colocar(e, m, x, y) {
    if (esc3) dos()
    marca()
    const p = { k: seq++, e, m: +m.toFixed(4), f: "r", x, y, g: nA(-rv), w: PRO, l: nl }
    P.push(p)
    // sin abrir su ficha: la mesa auxiliar sigue a la vista con lo que falta
    sel = si = pa = xb = nodo = null
    comp = "aux"
    toma = null
    cambio()
    const el = nod.get(p.k)
    if (el && el.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) el.animate([{ opacity: 0.25 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], 700)
    return p
  }
  function devolver(p) {
    P.splice(P.indexOf(p), 1)
    sel = null
    cambio()
    avisar(E[p.e].n + " volvió a la mesa auxiliar.")
  }
  // divide un sector en subsectores, o un subsector en funciones.
  // "i": cada parte con la forma y la proporción de la masa madre. "d": repartidas dentro de la misma figura
  async function abrir(u, p, modo = "i") {
    const U0 = SU[u],
      v = P.filter((x) => x.e === u && !x.am),
      hi_ = [...U0.f].sort((a, b) => b[1] - a[1]),
      M = hi_.reduce((a, f) => a + f[1], 0),
      nm = U0.se ? "subsectores" : "funciones"
    if (v.length && v.reduce((a, x) => a + x.m, 0) < M - 0.02) {
      if (!(await preguntar(`¿Dividir ${E[u].n}?`, `En la mesa hay ${n2(v.reduce((a, x) => a + x.m, 0))} de ${n2(M)} m². Al dividir entran completas todas sus partes.`, "Dividir"))) return
    }
    marca()
    AB = U0.se ? AB.filter((x) => x !== u) : [...AB, u]
    P = P.filter((x) => x.e !== u || x.am)
    ms.clear()
    if (v.length) {
      const o = JSON.parse(JSON.stringify(p && v.includes(p) ? p : v[0]))
      const n = modo === "d" && o.f === "r" && !o.vs ? parteD(o, hi_, M) : parteI(o, hi_, M)
      P.push(...n)
      sel = si = pa = xb = nodo = null
      n.forEach((x) => ms.add(x.k))
      ab = null
    } else sel = null
    cambio()
    avisar(`${E[u].n}: ${hi_.length} ${nm}.${v.length ? " Quedaron elegidas para moverlas juntas." : ""}`)
  }
  const hija = (o, f, x) => {
    const n = { ...JSON.parse(JSON.stringify(o)), k: seq++, e: f[2], m: f[1], ...x }
    for (const k of ["tx", "t", "lk", "pv", "vs", "fm", "fs"]) delete n[k]
    return n
  }
  // esquina de arriba a la izquierda de la masa, en sus propios ejes
  const enM = (o, c, x, y) => rot([o.x + c[0] + x, o.y + c[1] + y], [o.x, o.y], o.g || 0)
  function parteI(o, l, M) {
    const c = caja(cir3({ ...o, vs: undefined, x: 0, y: 0, g: 0 })),
      A = c[2] - c[0],
      B = c[3] - c[1],
      it = l.map((f) => {
        const k = Math.sqrt(f[1] / o.m)
        return { f, k, w: A * k, h: B * k }
      })
    // filas: cada una arranca con la más grande que queda y apila en su alto las que entran
    const arma = (W0) => {
      const q = [...it]
      let y = 0,
        an = 0
      const r = []
      while (q.length) {
        const H = q[0].h
        let x = 0
        while (q.length && (!x || x + q[0].w <= W0 + 1e-6)) {
          const w = q[0].w
          let h = 0
          while (q.length && h + q[0].h <= H + 1e-6) {
            const t = q.shift()
            r.push({ t, x, y: y + h })
            h += t.h
          }
          x += w
        }
        an = Math.max(an, x)
        y += H
      }
      return { r, an, al: y }
    }
    let b = null
    for (let i = 0; i <= 60; i++) {
      const z = arma(it[0].w * (1 + i * 0.1)),
        s = Math.max(z.an / A, z.al / B)
      if (!b || s < b.s - 1e-6) b = { ...z, s }
    }
    return b.r.map(({ t, x, y }) => {
      const q = enM(o, c, x + t.w / 2 - ((c[0] + c[2]) / 2) * t.k, y + t.h / 2 - ((c[1] + c[3]) / 2) * t.k),
        e = { x: q[0], y: q[1] }
      if (o.f === "s") e.ri = o.ri * t.k
      if (o.pts) e.pts = o.pts.map((p) => [p[0] * t.k, p[1] * t.k])
      return hija(o, t.f, e)
    })
  }
  function parteD(o, l, M) {
    const [a, b] = medio(o),
      e = M / o.m,
      W0 = 2 * a * Math.sqrt(e),
      H0 = 2 * b * Math.sqrt(e),
      o0 = [-a, -b],
      r = []
    let q = [...l],
      x = 0,
      y = 0,
      w = W0,
      h = H0
    // reparto en franjas, buscando que cada parte sea lo más cuadrada posible
    while (q.length) {
      const L = Math.min(w, h),
        peor = (n) => {
          const s = q.slice(0, n).reduce((a, f) => a + f[1], 0),
            t = s / L
          return Math.max(...q.slice(0, n).map((f) => Math.max(f[1] / t / t, (t * t) / f[1])))
        }
      let n = 1
      while (n < q.length && peor(n + 1) <= peor(n)) n++
      const f = q.splice(0, n),
        t = f.reduce((a, z) => a + z[1], 0) / L
      let d = 0
      for (const z of f) {
        const u = z[1] / t,
          c = w >= h ? { x, y: y + d, w: t, h: u } : { x: x + d, y, w: u, h: t }
        d += u
        const p = enM(o, o0, c.x + c.w / 2, c.y + c.h / 2)
        r.push(hija(o, z, { x: p[0], y: p[1], w: c.w / c.h }))
      }
      if (w >= h) {
        x += t
        w -= t
      } else {
        y += t
        h -= t
      }
    }
    return r
  }
  // el sector entero como una sola masa, o de nuevo en subsectores
  async function juntarS(id) {
    const s = SU[id].s,
      v = P.filter((p) => E[p.e].u.s === s && !p.am)
    if (v.length && !(await preguntar(`¿Juntar ${s.n}?`, `${v.length === 1 ? "La pieza que está en la mesa vuelve" : "Las " + v.length + " piezas que están en la mesa vuelven"} a la mesa auxiliar, y el sector queda como una sola masa. Lo podés deshacer.`, "Juntar"))) return
    marca()
    const ids = s.u.map((u) => u.id)
    P = P.filter((p) => E[p.e].u.s !== s || p.am)
    AB = [...AB.filter((x) => !ids.includes(x)), s.id]
    sel = null
    ms.clear()
    cambio()
    avisar(`${s.n}: una sola masa de ${n2(E[id].m)} m². Arrastrala y dividila cuando quieras.`)
  }
  function separarS(id) {
    abrir(id)
  }
  function reunir(u) {
    marca()
    const f = SU[u].f.map((x) => x[2]),
      n = P.filter((p) => f.includes(p.e) && !p.am).length
    P = P.filter((p) => !f.includes(p.e) || p.am)
    AB = AB.filter((x) => x !== u)
    sel = null
    cambio()
    avisar(n ? "Todas las partes volvieron a la mesa auxiliar." : "Subsector reunido.")
  }
  function secuencia() {
    const d = document.createElement("div")
    d.id = "marco"
    d.innerHTML = '<div><button id="cS">← Volver a la mesa</button></div><iframe src="secuencia.html" title="Secuencia espacial de Jugadores y oficiales"></iframe>'
    if (WEB) {
      d.querySelector("iframe").removeAttribute("src")
      d.querySelector("iframe").srcdoc = window.CAU_DATOS.secuencia
    }
    document.body.append(d)
    $("cS").onclick = () => d.remove()
    $("cS").focus()
  }
  // ===== punteros en la mesa
  const S = $("svg"),
    pt = new Map()
  let ini = null,
    pel = 0
  const loc = (e) => {
      const b = S.getBoundingClientRect()
      return [e.clientX - b.left, e.clientY - b.top]
    },
    sobreAux = (e) => {
      const b = (document.body.classList.contains("fi") && innerWidth <= 820 ? $("ficha") : $("aux")).getBoundingClientRect()
      return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top
    }
  S.onpointerdown = (e) => {
    cancelAnimationFrame(vuelo)
    const p = loc(e)
    pt.set(e.pointerId, p)
    S.setPointerCapture(e.pointerId)
    if (pt.size === 2) {
      caja0()
      if (ini && ini.mov && ini.ft && !ini.nada) marca(ini.ft)
      ini = null
      const [a, b] = [...pt.values()]
      pel = Math.hypot(a[0] - b[0], a[1] - b[1])
      return
    }
    if (pt.size > 2) return
    {
      const k = !dib && modo === "ed" && !e.target.closest(".h") ? kDe(e.target) : null,
        sh = mv || e.shiftKey
      if (!dib && modo === "ed" && !e.target.closest(".h") && (sh || (k && ms.has(k)))) {
        const l = ms.has(k) && !UI.fj ? lisE().filter((q) => !fijoE(q)) : []
        ini = { p, m: mun(...p), mov: false, vs: 1, sh, k, ft: foto(), g: l.length ? l.map((q) => [q, JSON.stringify(q.q)]) : null }
        return
      }
    }
    if (dib) {
      ini = { p, mov: false, dib: true }
      return
    }
    const hs = e.target.closest("[data-n]"),
      so = e.target.closest("[data-s]")
    if (modo === "ed" && hs) {
      ini = { p, m: mun(...p), mov: false, n: hs.dataset.n, ft: foto() }
      return
    }
    if (so) {
      ini = { p, m: mun(...p), mov: false, s: so.dataset.s, ft: foto() }
      return
    }
    const tl = e.target.closest("[data-tl]"),
      h = e.target.closest(".h"),
      g = e.target.closest(".p")
    if (tl || (h && h.dataset.h === "t")) {
      const k = tl ? +tl.dataset.tl : sel,
        q = pz(k),
        l = LB[k]
      if (q && l) {
        ini = { p, m: mun(...p), mov: false, tl: k, o: [l.x - q.x, l.y - q.y], ft: foto() }
        return
      }
    }
    const m = mun(...p),
      q = h ? pz(sel) : g && pz(+g.dataset.k)
    ini = { p, m, q, h: h && h.dataset.h, mov: false, o: q && { x: q.x, y: q.y }, ft: q && foto() }
  }
  S.onpointermove = (e) => {
    if (dib) {
      dib.c = mun(...loc(e))
      redib()
    }
    if (!pt.has(e.pointerId)) return
    const a = pt.get(e.pointerId),
      c = loc(e)
    pt.set(e.pointerId, c)
    if (pt.size === 2) {
      const [q, r] = [...pt.values()],
        d = Math.hypot(q[0] - r[0], q[1] - r[1])
      V.x += (c[0] - a[0]) / 2
      V.y += (c[1] - a[1]) / 2
      zoom(d / (pel || d), (q[0] + r[0]) / 2, (q[1] + r[1]) / 2)
      pel = d
      return
    }
    if (!ini || (!ini.mov && Math.hypot(c[0] - ini.p[0], c[1] - ini.p[1]) < ((ini.h || ini.n) && e.pointerType === "mouse" ? 2 : 5))) return
    ini.mov = true
    const m = mun(...c)
    if (ini.vs) {
      if (ini.g) {
        const mI = imD(
          ini,
          ini.g.map((x) => x[0]),
          m,
          e,
        )
        for (const [q, z] of ini.g) {
          Object.assign(q.q, JSON.parse(z))
          mueveE(q, mI[0] - ini.m[0], mI[1] - ini.m[1])
        }
        if (!ini.pv0) ini.pv0 = [gpv && [...gpv]]
        if (ini.pv0[0]) gpv = [ini.pv0[0][0] + mI[0] - ini.m[0], ini.pv0[0][1] + mI[1] - ini.m[1]]
        redib()
      } else caja0(ini.p, (ini.r = c))
      return
    }
    if (ini.tl) {
      const q = pz(ini.tl)
      if (modo === "ed" && (sel === ini.tl || !quieta(q))) q.tx = [ini.o[0] + m[0] - ini.m[0], ini.o[1] + m[1] - ini.m[1]]
      else {
        ini.nada = 1
        V.x += c[0] - a[0]
        V.y += c[1] - a[1]
      }
      return redib()
    }
    if (modo === "ed" && !ini.dib && (ini.n || ini.s) && !UI.fj) {
      if (ini.n) moverNodo(ini, m, e)
      else {
        const y = ini.s[0] === "y" && Y.find((v) => v.k === +ini.s.slice(1))
        moverS(ini, y && rig(y) ? imD(ini, [ent(y.k)], m, e) : m)
      }
      return redib()
    }
    const p = modo === "ed" && ini.q && !quieta(ini.q) ? ini.q : null
    if (!p) {
      if (ini.q || ini.s || ini.n) ini.nada = 1
      V.x += c[0] - a[0]
      V.y += c[1] - a[1]
      return redib()
    }
    if (!ini.h) {
      // con la mesa auxiliar a la vista, arrastrar no abre propiedades: para eso, un clic
      if (sel !== p.k && !("PA".includes(pest) && $("ficha").hidden)) elegir(p.k)
      {
        const mI = imD(ini, [ent(p.k)], m, e)
        p.x = ini.o.x + mI[0] - ini.m[0]
        p.y = ini.o.y + mI[1] - ini.m[1]
      }
      nod.get(p.k).style.opacity = sobreAux(e) ? 0.35 : 1
      return redib()
    }
    const an = (p.g * PI) / 180,
      dx = m[0] - p.x,
      dy = m[1] - p.y,
      lx = dx * Math.cos(an) + dy * Math.sin(an),
      ly = -dx * Math.sin(an) + dy * Math.cos(an),
      lim = (v) => Math.max(0.09 / p.m, Math.min(p.m / 0.09, v))
    if (ini.h === "s") {
      let d = (Math.atan2(dy, dx) * 180) / PI - p.g
      const r = Math.round(d / 90) * 90
      if (Math.abs(d - r) < 7) d = r
      p.v = { ...vlm(p), d }
      arma3r()
    } else if (ini.h === "m") {
      mueveP(ini, m, e)
      return redib()
    } else if (ini.h === "g") giraG(ini, m, e)
    else if (ini.h === "d") {
      const r = Math.hypot(dx, dy)
      if (cantidad(p, PI * r * r) && !ini.av) {
        ini.av = 1
        avisar("No queda más superficie de este espacio.")
      }
    } else if (ini.h[0] === "x" || ini.h[0] === "a" || ini.h[0] === "e") {
      ini.sh = e.shiftKey
      tiraH(ini, imP(ini, m, e))
      return redib()
    } else nudo(p, +ini.h.slice(1), lx, ly)
    if (ini.h[0] === "n" && p.fm === 2 && !ini.av) {
      ini.av = 1
      avisar(AVF.fija)
    }
    refMed(p)
    if (ini.h === "d") {
      $("fm").textContent = $("iA").value = n2(p.m)
      $("iB").value = n2(comp !== "aux" ? pz(+comp).m : queda(p.e))
    }
    redib()
  }
  const suelta = (e) => {
    if (!pt.delete(e.pointerId)) return
    const i = ini
    ini = null
    guia = null
    if (!i) return
    if (i.vs) {
      caja0()
      if (!i.mov) {
        if (i.k) {
          if (i.sh) alterna(i.k)
          else if (typeof i.k === "string") elegirS("x" + i.k)
          else if (pz(i.k)) elegir(i.k)
          else elegirS((Y.some((y) => y.k === i.k) ? "y" : urb(i.k) ? "u" : "q") + i.k)
        }
        return
      }
      if (i.g) {
        marca(i.ft)
        cambio()
      } else if (e.type === "pointerup" && i.r) enCaja(i.p, i.r)
      return
    }
    if (i.dib) {
      if (!i.mov && e.type === "pointerup") punto(mun(...i.p))
      return
    }
    if (i.tl) {
      if (i.nada) return
      if (i.mov) {
        marca(i.ft)
        cambio()
      } else if (e.type === "pointerup") elegir(i.tl)
      return
    }
    if (i.nada) return
    if (i.n || i.s) {
      if (i.mov && modo === "ed") {
        marca(i.ft)
        cambio()
      } else if (e.type === "pointerup") {
        if (i.n) {
          if (i.n === "g" || i.n === "gr" || i.n === "pv") return
          nodo = nodo === i.n ? null : i.n
          redib()
        } else elegirS(i.s)
      }
      return
    }
    if (!i.mov) {
      if (e.type === "pointerup" && !i.h) elegir(i.q ? i.q.k : null)
      return
    }
    if (!i.q || modo !== "ed") return
    marca(i.ft)
    nod.get(i.q.k).style.opacity = 1
    if (!i.h && sobreAux(e)) return devolver(i.q)
    if (i.q.f === "a" || i.q.f === "g") centrar(i.q)
    cambio()
  }
  S.onpointerup = S.onpointercancel = suelta
  S.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault()
      const p = loc(e)
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), p[0], p[1])
    },
    { passive: false },
  )
  S.ondblclick = (e) => {
    if (dib) return
    if (!e.target.closest(".p")) zoom(1.8, ...loc(e))
  }
  S.onkeydown = (e) => {
    const q = e.target.closest && e.target.closest("[data-s]")
    if (q && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault()
      return elegirS(q.dataset.s)
    }
    const g = e.target.closest && e.target.closest(".p")
    if (!g) return
    const p = pz(+g.dataset.k),
      d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      elegir(p.k)
    } else if (d && modo === "ed") {
      e.preventDefault()
      if (quieta(p)) return avisar("Está bloqueado en su lugar.")
      marca()
      const k = e.shiftKey ? 10 : 1
      const dv = iV(d[0], d[1])
      p.x += dv[0] * k
      p.y += dv[1] * k
      guardar()
      redib()
    } else if ((e.key === "Delete" || e.key === "Backspace") && modo === "ed") {
      e.preventDefault()
      if (quieta(p)) return avisar("Está bloqueado en su lugar.")
      marca()
      devolver(p)
    }
  }
  // ===== arrastre desde la mesa auxiliar
  $("ban").addEventListener("pointerdown", (e) => {
    const b = e.target.closest("[data-e]")
    if (!b || e.button) return
    arr = { id: e.pointerId, b, e: b.dataset.e, x: e.clientX, y: e.clientY, on: false }
  })
  addEventListener("pointermove", (e) => {
    if (!arr || e.pointerId !== arr.id) return
    if (!arr.on) {
      if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 8) return
      arr.on = true
      arr.m = toma && toma.e === arr.e ? toma.m : queda(arr.e) > 0.005 ? queda(arr.e) : extra(arr.e)
      try {
        arr.b.setPointerCapture(e.pointerId)
      } catch (x) {}
    }
    const an = Math.sqrt(arr.m * PRO) * V.z,
      al = an / PRO
    $("gh").innerHTML = `<svg width="${an}" height="${al}" style="position:absolute;left:${-an / 2}px;top:${-al / 2}px"><rect width="${an}" height="${al}" style="fill:${colE(arr.e)}" opacity=".8"/></svg>`
    $("gh").style.transform = `translate(${e.clientX}px,${e.clientY}px)`
  })
  let sinClic = false
  addEventListener("pointerup", (e) => {
    if (!arr || e.pointerId !== arr.id) return
    const a = arr
    arr = null
    $("gh").innerHTML = ""
    if (!a.on) return
    sinClic = true
    setTimeout(() => (sinClic = false), 60)
    const b = S.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return
    colocar(a.e, a.m, ...mun(e.clientX - b.left, e.clientY - b.top), e)
  })
  addEventListener("pointercancel", (e) => {
    if (arr && e.pointerId === arr.id) {
      arr = null
      $("gh").innerHTML = ""
    }
  })
  $("ban").onclick = (e) => {
    if (sinClic) return
    const j = e.target.closest("[data-j]"),
      b = e.target.closest("[data-e]")
    const js = e.target.closest("[data-js]"),
      sp = e.target.closest("[data-sp]")
    const hm = e.target.closest("[data-hm]")
    if (hm) {
      const l = P.filter((p) => p.e === hm.dataset.hm)
      if (l.length === 1) return elegir(l[0].k)
      sel = si = pa = xb = null
      ms.clear()
      l.forEach((p) => ms.add(p.k))
      return cambio()
    }
    if (js) juntarS(js.dataset.js)
    else if (sp) separarS(sp.dataset.sp)
    else if (j) reunir(j.dataset.j)
    else if (b) elegir(b.dataset.e)
  }
  // ===== tabla
  const NV2 = (p) => nom(lp(p)),
    FO = { c: "Círculo", e: "Elipse", r: "Rectángulo", a: "Ameba", s: "Arco", g: "Polígono" },
    filas = () =>
      lista().map((e) => {
        const o = E[e],
          p = P.filter((x) => x.e === e)
        return [
          o.u.s.n,
          o.u.n,
          o.f ? o.n : "Todas las funciones",
          o.m,
          +puesto(e).toFixed(4),
          queda(e),
          demas(e),
          p.length ? p.length + (p.length > 1 ? " piezas: " : " pieza: ") + p.map((x) => FO[x.f] + " en " + NV2(x).toLowerCase()).join(", ") : "En la mesa auxiliar",
        ]
      })
  const TH = ["SECTOR", "SUB SECTOR", "FUNCIÓN", "SUP. TOTAL", "EN LA MESA DE TRABAJO", "EN LA MESA AUXILIAR", "DE MÁS", "FORMA Y NIVEL"]
  let bajar = null
  ;(async () => {
    try {
      bajar = window.claude && window.claude.use ? await window.claude.use("downloads") : null
    } catch (e) {}
    // fuera de Claude no existe ese permiso: baja el navegador, sin pasar por .zip
    if (!bajar)
      bajar = {
        nav: 1,
        async save({ filename, data }) {
          const a = document.createElement("a"),
            u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]))
          a.href = u
          a.download = filename
          document.body.append(a)
          a.click()
          a.remove()
          setTimeout(() => URL.revokeObjectURL(u), 6e4)
          return { status: "saved" }
        },
      }
    $("bE").hidden = $("bX").hidden = !bajar
    if ($("bLam")) $("bLam").hidden = !bajar || !WEB
  })()
  let xl = null
  const libro = () =>
    (xl =
      xl ||
      new Promise((s, n) => {
        const e = document.createElement("script")
        e.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
        e.onload = () => s(window.XLSX)
        e.onerror = () => {
          xl = null
          n(Error())
        }
        document.head.append(e)
      }))
  $("bE").onclick = async () => {
    try {
      const X_ = await libro(),
        d = filas(),
        n = d.length,
        su = (c) => ({ t: "n", f: `SUM(${c}2:${c}${n + 1})`, v: d.reduce((a, r) => a + r["ABCDEFGH".indexOf(c)], 0) }),
        w = X_.utils.aoa_to_sheet([TH, ...d, ["TOTAL", "", "", su("D"), su("E"), su("F"), su("G"), ""]])
      for (let i = 2; i <= n + 2; i++) for (const c of "DEFG") if (w[c + i]) w[c + i].z = "#,##0.00"
      w["!cols"] = [38, 40, 44, 13, 22, 20, 12, 44].map((wch) => ({ wch }))
      const b = X_.utils.book_new()
      X_.utils.book_append_sheet(b, w, "Mesa de trabajo")
      const wx = X_.utils.aoa_to_sheet([
        ["CÓDIGO", "BLOQUE EXISTENTE", "DECISIÓN", "MOTIVO", "SUP. EN PLANTA (m²)"],
        ...Object.keys(BI).map((k) => [k, BI[k], ES[est(k)].n, (X[k] && X[k].m) || "", mod(k) ? mod(k).a : "Sin modelar"]),
      ])
      wx["!cols"] = [14, 32, 14, 60, 20].map((wch) => ({ wch }))
      X_.utils.book_append_sheet(b, wx, "Existente")
      const fp = filasP(),
        np = fp.length,
        wp = X_.utils.aoa_to_sheet([TP, ...fp, ["TOTAL", "", "", "", "", "", "", { t: "n", f: `SUM(H2:H${np + 1})`, v: enMesa() }, "", ""]])
      for (let i = 2; i <= np + 2; i++) for (const c of "FGHI") if (wp[c + i] && wp[c + i].t === "n") wp[c + i].z = "#,##0.00"
      wp["!cols"] = [38, 40, 44, 14, 14, 22, 14, 14, 20, 12, 16, 20, 12].map((wch) => ({ wch }))
      X_.utils.book_append_sheet(b, wp, "En la mesa")
      const tb = tribunas(),
        wt = X_.utils.aoa_to_sheet([["TRIBUNA", "NIVEL", "PIEZAS", "SUP. (m²)", "PÚBLICO"], ...tb.map((t) => [t.n, t.nv, t.l.length, r2(t.m), t.g]), ["TOTAL", "", "", { t: "n", f: `SUM(D2:D${tb.length + 1})`, v: tb.reduce((a, t) => a + t.m, 0) }, { t: "n", f: `SUM(E2:E${tb.length + 1})`, v: tb.reduce((a, t) => a + t.g, 0) }]])
      for (let i = 2; i <= tb.length + 2; i++) {
        if (wt["D" + i]) wt["D" + i].z = "#,##0.00"
        if (wt["E" + i]) wt["E" + i].z = "#,##0"
      }
      wt["!cols"] = [34, 14, 9, 14, 12].map((wch) => ({ wch }))
      if (tb.length) X_.utils.book_append_sheet(b, wt, "Público")
      await bajar.save({
        filename: "Mesa de trabajo CAU - " + act().n.replace(/[^\p{L}\d ._-]/gu, "") + ".xlsx",
        data: new Blob([X_.write(b, { type: "array", bookType: "xlsx" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      })
    } catch (e) {
      avisar("No se descargó. Probá de nuevo o usá Copiar tabla.")
    }
  }
  $("bC").onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        [
          TH,
          ...filas()
            .filter((r) => r[5] > 0.005)
            .map((r) => r.map((v) => (typeof v === "number" ? n2(v) : v))),
        ]
          .map((r) => r.join("\t"))
          .join("\n"),
      )
      avisar("Tabla copiada. Pegala en Excel.")
    } catch (e) {
      avisar("El navegador no dejó copiar.")
    }
  }
  // ===== modelo existente, por bloques
  const BI = {
    TERRENO: "Terreno y veredas",
    CAMPO: "Campo de juego",
    "SUR-ALTA": "Sur alta",
    "SUR-BAJA": "Sur baja",
    "SUR-BAJO": "Locales bajo la Sur",
    "NORTE-1": "Norte, mitad este",
    "NORTE-2": "Norte, mitad oeste",
    "ESTE-N": "Este, tramo norte",
    "ESTE-P": "Este, tramo sobre la pileta",
    OESTE: "Redonda",
    "CODO-NO": "Codo noroeste",
    "CODO-NE": "Codo noreste",
    "CODO-SE": "Codo sudeste",
    MALVICINO: "Malvicino",
    "DRENNER-PB": "Drenner, planta baja",
    DRENNER: "Drenner, piso 1",
    "SALON-PB": "Salón del Malvicino, planta baja",
    "SALON-P1": "Salón multiusos del Malvicino, piso 1",
    SEDE: "Sede social",
    IPEI: "IPEI",
    PILETA: "Pileta",
    PORTON: "Portón histórico",
    "CANCHA-AUX": "Canchas auxiliares",
    BAR: "Bar Unión",
    EXTERIOR: "Playones, patios y accesos",
  }
  const ES = { q: { n: "Queda", c: "#8b8f9e" }, d: { n: "Se demuele", c: "#E20613" }, u: { n: "En duda", c: "#c4c6cf" } },
    SUELO = ["TERRENO", "CAMPO"],
    mod = (b) => EX.b[b],
    est = (b) => (X[b] ? X[b].s : "u")
  for (const b in EX.b) {
    const o = EX.b[b],
      f = (p) =>
        p.map((r) => {
          const q = []
          for (let i = 0; i < r.length; i += 2) q.push([r[i] / 10, r[i + 1] / 10])
          return q
        })
    o.p = f2(o.p, f)
    for (const k in o.z) o.z[k] = f2(o.z[k], f)
    for (const k in o.pl || {}) o.pl[k] = f2(o.pl[k], f)
  }
  function f2(a, f) {
    return a.map(f)
  }
  const camE = (b, l) =>
    ((mod(b).pl && mod(b).pl[l]) || mod(b).p)
      .map((p) => p.map((r) => cam(r) + "Z").join(""))
      .join("")
  const exiV = () => CA.exi || (pest === "X" && modo === "ed"),
    // UI.dm: null sigue a "Lo existente"; true o false manda sobre lo que se demuele
    verD = () => (typeof UI.dm === "boolean" ? UI.dm : exiV()),
    veB = (b) => (CA.sd ? est(b) === "d" : est(b) === "d" ? verD() || xb === b : exiV()),
    ponD = (v) => {
      UI.dm = v
      guardaUI()
      if (CA.sd) solo(false)
      if (!v && xb && est(xb) === "d") {
        xb = null
        ficha()
      }
    },
    refD = () => {
      if (!$("capas").hidden) capas()
      if (pest === "X") auxiliar()
      pinta()
      if (esc3) arma3()
    }
  const hayD = () => Object.keys(BI).some((b) => est(b) === "d")
  const muE = (s) =>
    `<svg class="mu" viewBox="0 0 34 24" aria-hidden="true"><rect x="1" y="1" width="32" height="22" rx="4" fill="${ES[s].c}" stroke="#77777f"/>${s === "u" ? '<path d="M3 21L21 3M13 21L31 3" stroke="#fff" stroke-width="3"/>' : s === "d" ? '<path d="M9 5L25 19M25 5L9 19" stroke="#fff" stroke-width="2.5"/>' : ""}</svg>`
  const rbs = {},
    rotB = (b) => {
      if (rbs[b]) return rbs[b]
      const a = (9.558 * PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a),
        p = mod(b).p.reduce((m, q) => (area(q[0]) > area(m[0]) ? q : m))[0],
        k = caja(p.map((q) => [q[0] * c + q[1] * s, -q[0] * s + q[1] * c])),
        x = (k[0] + k[2]) / 2,
        y = (k[1] + k[3]) / 2
      return (rbs[b] = [x * c - y * s, x * s + y * c, k[2] - k[0], k[3] - k[1]])
    }
  const solo = (v) => {
    CA.sd = v
    if (v) {
      sel = si = pa = nodo = null
      ficha()
    }
  }
  // huella de lo que se demuele, recortada del dibujo de fondo cuando está oculto. Lo que queda encima se conserva
  let kD = "",
    nD = 0
  function recD() {
    const g = $("exi"),
      d = Object.keys(EX.b).filter((b) => !SUELO.includes(b) && est(b) === "d"),
      k = exiV() && !verD() && d.length ? d.join() + "|" + Object.keys(EX.b).filter((b) => est(b) !== "d").length : ""
    if (k === kD) return
    kD = k
    $("v").querySelectorAll("mask").forEach((m) => m.remove())
    if (!k) return g.removeAttribute("mask")
    const id = "edm" + ++nD,
      m = document.createElementNS(NS, "mask"),
      tr = (l, c, w) => l.map((b) => `<path d="${camE(b)}" fill="${c}" stroke="${c}" stroke-width="${w}" fill-rule="evenodd"/>`).join("")
    m.id = id
    for (const [a, v] of Object.entries({ maskUnits: "userSpaceOnUse", x: -400, y: -400, width: 900, height: 900 })) m.setAttribute(a, v)
    m.innerHTML =
      '<rect x="-400" y="-400" width="900" height="900" fill="#fff"/>' +
      tr(d, "#000", 1.2) +
      tr(
        Object.keys(EX.b).filter((b) => !SUELO.includes(b) && est(b) !== "d"),
        "#fff",
        0,
      )
    $("v").querySelector("defs").append(m)
    g.setAttribute("mask", `url(#${id})`)
  }
  const enD = (r) => {
    const s = [0, 1, 2, 3, 4, 5].map((i) => r[Math.floor((i * r.length) / 6)]),
      c = [s.reduce((a, p) => a + p[0], 0) / 6, s.reduce((a, p) => a + p[1], 0) / 6],
      en = (e) => Object.keys(EX.b).some((b) => !SUELO.includes(b) && (est(b) === "d") === e && mod(b).p.some((x) => dentro(c, x[0])))
    return en(true) && !en(false)
  }
  function bloques2() {
    const z = V.z,
      g = $("eb")
    if (esN || (esA() !== "M" && !CA.sd && !xb) || !(exiV() || verD() || xb || CA.sd)) {
      g.innerHTML = ""
      return
    }
    const s = 9 / Math.max(z, 0.8)
    let h = `<defs><pattern id="edu" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s * 0.45}" height="${s}" fill="#8b8f9e" fill-opacity=".55"/></pattern><pattern id="ede" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s}" height="${s}" fill="#E20613" fill-opacity=".22"/><path d="M0 0H${s}M0 0V${s}" stroke="#E20613" stroke-width="${s * 0.22}"/></pattern></defs>`,
      t = ""
    for (const b in BI) {
      if ((SUELO.includes(b) && est(b) !== "d") || !mod(b) || !veB(b)) continue
      const e = est(b),
        nv0 = CA.sd || enNivel(b, nl)
      if (!nv0) {
        if (trE() ? trz(nivelB(b)) : trz(nl + 1) || trz(nl - 1))
          t += `<path d="${camE(b)}" fill="none" style="stroke:light-dark(#a9abb6,#6d707e)" stroke-width="1" stroke-dasharray="3 5" ${NV} pointer-events="none"/>`
        continue
      }
      h += `<path data-s="x${b}" class="sm" tabindex="0" role="button" aria-label="${BI[b]}, ${ES[e].n}" d="${camE(b, CA.sd ? null : nl)}" fill-rule="evenodd" style="fill:${e === "q" ? "light-dark(#c3c6d0,#5c5f6d)" : e === "d" ? "url(#ede)" : "url(#edu)"};stroke:${xb === b || ms.has(b) ? "var(--link)" : e === "d" ? "#E20613" : "light-dark(#7d808d,#9a9dab)"}" stroke-width="${xb === b || ms.has(b) ? 4 : 1.2}" ${NV}/>`
      const r = rotB(b),
        lg = Math.max(r[2], r[3]) * z,
        co = Math.min(r[2], r[3]) * z
      if (xb === b || (co > 20 && lg > BI[b].length * 7.6 + 8))
        t += `<text transform="translate(${r[0]} ${r[1]}) rotate(${r[2] >= r[3] ? 9.56 : -80.44})" font-size="${13 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--club);stroke-width:${4 / z}">${BI[b]}</text>`
    }
    g.innerHTML = h + t
  }
  // cruce de una pieza con cada bloque, en planta y en altura. Se mide por muestreo
  const caja = (p) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        d = -1e9
      for (const q of p) {
        a = Math.min(a, q[0])
        b = Math.min(b, q[1])
        c = Math.max(c, q[0])
        d = Math.max(d, q[1])
      }
      return [a, b, c, d]
    },
    memo = new Map(),
    cjs = {}
  const enP = (m, p) => {
    if (!dentro(m, p[0])) return false
    for (let i = 1; i < p.length; i++) if (dentro(m, p[i])) return false
    return true
  }
  function cruces(p) {
    if (p.e === CANCHA || p.am) return []
    const z0 = cota(lp(p)) + dzP(p),
      k = [p.f, p.db, p.m, p.x, p.y, p.g, p.w, p.ri, p.an, p.nf, z0, p.pts && p.pts.join(), JSON.stringify([p.v, p.vs, p.ce, p.gr]), p.gr && p.gr.i && p.gr.i.aj ? claI() : ""].join("|")
    if (memo.has(k)) return memo.get(k)
    const q = cir3(p),
      pf = perfil(p, q),
      z1 = z0 + pf.b,
      [a, b, c, d] = caja(q),
      n = 44,
      r = []
    for (const B in EX.b) {
      if (SUELO.includes(B) || B === p.db) continue
      const cb = (cjs[B] = cjs[B] || caja(mod(B).p.flatMap((x) => x[0])))
      if (cb[0] > c || cb[2] < a || cb[1] > d || cb[3] < b) continue
      const zs = []
      for (let i = Math.floor(z0 + pf.mn + 0.01); i < z1 - 0.01; i++) for (const x of mod(B).z[i] || []) zs.push([i, x])
      if (!zs.length) continue
      const bx = zs.map((x) => caja(x[1][0]))
      let en = 0,
        to = 0
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const m = [a + ((c - a) * (i + 0.5)) / n, b + ((d - b) * (j + 0.5)) / n]
          if (!dentro(m, q)) continue
          to++
          const l0 = z0 + pf.lo(...m) + 0.01,
            l1 = z0 + pf.hi(...m) - 0.01
          if (zs.some((x, h) => x[0] < l1 && x[0] + 1 > l0 && m[0] >= bx[h][0] && m[0] <= bx[h][2] && m[1] >= bx[h][1] && m[1] <= bx[h][3] && enP(m, x[1]))) en++
        }
      const s = to ? (p.m * en) / to : 0
      if (s > Math.max(1, p.m * 0.004)) r.push([B, s])
    }
    if (memo.size > 600) memo.clear()
    memo.set(k, r)
    return r
  }
  const choques = () =>
    P.flatMap((p) =>
      cruces(p)
        .filter((c) => est(c[0]) === "q")
        .map((c) => [p, ...c]),
    )
  let antes = null
  function avisarCruces() {
    const c = choques(),
      k = new Set(c.map((x) => x[0].k + x[1]))
    if (antes && modo === "ed") {
      const n = c.find((x) => !antes.has(x[0].k + x[1]))
      if (n) avisar(`${E[n[0].e].n} pisa ${BI[n[1]]}, que queda: unos ${n0.format(n[2])} m².`)
    }
    antes = k
  }
  const notaCruces = (p, k) =>
    cruces(p)
      .filter((c) => (k === "q" ? est(c[0]) === "q" : k === "x" ? est(c[0]) !== "q" : 1))
      .map(([b, s]) => {
        const e = est(b)
        return `<p class="cz ${e}">${e === "q" ? "<b>Pisa " + BI[b] + ", que queda.</b>" : e === "d" ? "Ocupa el lugar de " + BI[b] + ", que se demuele." : "Pisa " + BI[b] + ", que está en duda."} Unos ${n0.format(s)} m².</p>`
      })
      .join("")
  function panelX() {
    const c = choques(),
      g = { d: [], q: [], u: [] }
    for (const b in BI) g[est(b)].push(b)
    $("ban").innerHTML =
      `<div class="ent">${c.length ? `<h3>Hay cruces para resolver</h3><div class="lis">${c.map((x) => `<button data-pk="${x[0].k}">${esc(E[x[0].e].n)} pisa ${BI[x[1]]}: unos ${n0.format(x[2])} m²</button>`).join("")}</div>` : ""}<label class="sd" for="dm">Mostrar lo que se demuele<input type="checkbox" role="switch" id="dm" ${CA.sd || verD() ? "checked" : ""}></label><label class="sd" for="sd">Ver solo lo que se demuele<input type="checkbox" role="switch" id="sd" ${CA.sd ? "checked" : ""}></label>${["d", "q", "u"].map((s) => (g[s].length ? `<h3>${ES[s].n}</h3><div class="lis">${g[s].map((b) => `<button data-x="${b}" class="zl">${muE(s)}<span>${BI[b]}${mod(b) ? (SUELO.includes(b) ? "" : ", " + n0.format(mod(b).a) + " m²" + (mod(b).pr ? ", volumen provisorio" : " en planta")) : ", sin modelar"}${s === "d" ? `<br><i>${esc(X[b].m)}</i>` : ""}</span></button>`).join("")}</div>` : "")).join("")}<p class="s">Tocá un bloque para decidir. En la planta ves los de cada nivel.</p></div>`
    $("dm").onchange = (e) => {
      ponD(e.target.checked)
      refD()
    }
    $("sd").onchange = (e) => {
      solo(e.target.checked)
      if (CA.sd && !hayD()) avisar("Todavía no marcaste nada para demoler.")
      refD()
    }
  }
  function fichaX() {
    const b = xb,
      o = mod(b),
      e = est(b),
      f = $("ficha"),
      ed = modo === "ed"
    f.innerHTML = `<div class="ti"><h2>${BI[b]}</h2><button id="fX" aria-label="Cerrar">×</button></div>${o ? (SUELO.includes(b) ? "" : `<p class="g">${n0.format(o.a)} m²</p><p class="s">${o.pr ? "en planta, según el DWG de superficies. El volumen es provisorio, con altura estimada, hasta que esté en Archicad." : o.pl ? "en planta, calcado de los CAD de superficies. Alturas a verificar." : "en planta, según el modelo de Archicad"}</p>`) : "<p>Todavía no está modelado en Archicad. Igual podés decidir.</p>"}${b === "SUR-ALTA" ? '<p class="s">Incluye toda la estructura de la Sur. Si se demuele, queda solo la grada baja. La cubierta está sin verificar.</p>' : o && o.pl ? "" : b === "OESTE" ? '<p class="s">La platea delantera está sin verificar.</p>' : /^CODO/.test(b) ? '<p class="s">Es curvo en el modelo y poligonal en los planos.</p>' : ""}${ed ? `<p class="s">¿Qué pasa con este bloque?</p><div class="fila zt">${["q", "d", "u"].map((s) => `<button data-es="${s}" class="${e === s ? "on" : ""}">${muE(s)}${ES[s].n}</button>`).join("")}</div><div id="xm" ${e === "d" ? "" : "hidden"}><label class="s" for="xt">Motivo de la demolición (obligatorio)</label><textarea id="xt" rows="3" maxlength="400">${esc(e === "d" ? X[b].m : "")}</textarea><div class="fila"><button id="xg" class="pri">${e === "d" ? "Guardar motivo" : "Marcar para demoler"}</button></div><p id="xe" class="er" aria-live="polite"></p></div>` : `<p><b>${ES[e].n}.</b> ${e === "d" ? esc(X[b].m) : ""}</p>`}${o ? '<div class="fila"><button id="xz">Acercar</button></div>' : ""}`
    $("fX").onclick = () => elegir(null)
    if ($("xz"))
      $("xz").onclick = () => {
        const q = caja(o.p.flatMap((x) => x[0]))
        if (esc3) {
          ob.x = (q[0] + q[2]) / 2
          ob.z = (q[1] + q[3]) / 2
          ob.d = Math.max(90, (q[2] - q[0] + q[3] - q[1]) * 1.6)
          ob.y = o.o[2] / 100 + 6
          dib3()
        } else ver((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, Math.min(12, 0.75 * Math.min(W / (q[2] - q[0]), A / (q[3] - q[1]))))
      }
    if (!ed) return
    f.querySelectorAll("[data-es]").forEach(
      (x) =>
        (x.onclick = () => {
          const s = x.dataset.es
          if (s === "d") {
            $("xm").hidden = false
            return $("xt").focus()
          }
          if (s === e) {
            $("xm").hidden = true
            return
          }
          marca()
          X[b] = { s }
          cambio()
        }),
    )
    $("xg").onclick = () => {
      const m = $("xt").value.trim()
      if (m.length < 4) {
        $("xe").textContent = "Escribí por qué se demuele."
        return $("xt").focus()
      }
      marca()
      X[b] = { s: "d", m }
      cambio()
      avisar(BI[b] + " se demuele." + (verD() ? "" : " Está oculto: se prende en Capas."))
    }
    $("xt").oninput = () => ($("xe").textContent = "")
  }
  // ===== cotas de los niveles, según niveles.csv. Cada nivel lleva la suya aunque se borre otro
  let H = null
  const cotas = () => ({ a: EX.niv.map((n) => [n.z, /estim/i.test(n.e) ? 1 : 0]), b: [[-3.5, 1]] })
  const nv = (l) => {
      const v = l < 0 ? H.b : H.a,
        i = l < 0 ? -l - 1 : l
      while (v.length <= i) {
        const u = v[v.length - 1]
        v.push([+(u[0] + (l < 0 ? -3.5 : 3)).toFixed(2), 1])
      }
      return v[i]
    },
    cota = (l) => nv(l)[0],
    cotaT = (l) => {
      const c = nv(l)
      return (c[0] > 0 ? "+" : c[0] ? "-" : "±") + n2(Math.abs(c[0])) + (c[1] ? " est." : "")
    }
  const sacaCota = (L) => {
    nv(L)
    L > 0 ? H.a.splice(L, 1) : H.b.splice(-L - 1, 1)
  }
  // geometría 3D
  const b64 = (s) => {
    const b = atob(s),
      u = new Uint8Array(b.length)
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i)
    return new Uint16Array(u.buffer)
  }
  let geo3 = {},
    ray3 = null
  function geoB(b) {
    if (geo3[b]) return geo3[b]
    const o = mod(b),
      v = b64(o.v),
      i = b64(o.i),
      f = new Float32Array(i.length * 3),
      uv = new Float32Array(i.length * 2)
    for (let k = 0; k < i.length; k++) {
      const j = i[k] * 3,
        x = (v[j] + o.o[0]) / 100,
        z = (v[j + 1] + o.o[1]) / 100,
        y = (v[j + 2] + o.o[2]) / 100
      f.set([x, y, z], k * 3)
      uv.set([(x + z) * 0.12 + y * 0.12, 0], k * 2)
    }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(f, 3))
    g.setAttribute("uv", new T.BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return (geo3[b] = { g, e: new T.EdgesGeometry(g, 25) })
  }
  function rayas() {
    if (ray3) return ray3
    const c = document.createElement("canvas")
    c.width = 16
    c.height = 1
    const k = c.getContext("2d")
    k.fillStyle = "#fff"
    k.fillRect(0, 0, 16, 1)
    k.fillStyle = "#4c5060"
    k.fillRect(0, 0, 7, 1)
    ray3 = new T.CanvasTexture(c)
    ray3.wrapS = ray3.wrapT = T.RepeatWrapping
    return ray3
  }
  function bloques3() {
    if (!esce.userData.l) {
      esce.userData.l = 1
      esce.add(new T.AmbientLight("#fff", 0.55))
      const l = new T.DirectionalLight("#fff", 0.75)
      l.position.set(-120, 260, 160)
      esce.add(l)
    }
    for (const b in EX.b) {
      if (!veB(b)) continue
      const e = est(b),
        su = SUELO.includes(b),
        on = xb === b || ms.has(b),
        op = su ? (e === "d" ? 0.35 : b === "CAMPO" ? 0.3 : 0.12) : e === "d" ? 0.5 : e === "q" ? 0.5 : 0.26
      for (const { l: q, g, e: ed } of partesB(b)) {
        const dy = q * +$("rs").value,
          m = new T.Mesh(
            g,
            new T.MeshLambertMaterial({
              color: on ? K3("#ffffff", "#5b6485") : e === "d" ? "#E20613" : su ? (b === "CAMPO" ? "#3f9a4d" : "#8890a8") : K3("#ffffff", "#b4b9c8"),
              emissive: su || e === "d" ? "#000000" : K3("#6a6a6e", "#33353d"),
              transparent: true,
              opacity: on ? 0.7 : op,
              side: su ? T.DoubleSide : T.FrontSide,
              depthWrite: false,
            }),
          )
        m.userData = { x: b, fijo: 1, l: q }
        m.position.y = dy
        gr.add(m)
        const li = new T.LineSegments(
          ed,
          new T.LineBasicMaterial({ color: e === "d" ? K3("#ff8a90", "#a00410") : K3("#ffffff", "#4b5168"), transparent: true, opacity: su ? 0.12 : e === "u" ? 0.2 : 0.3 }),
        )
        li.userData = { fijo: 1 }
        li.position.y = dy
        gr.add(li)
      }
    }
  }
  // ===== niveles
  const niveles = (v) => {
    let h = ""
    for (let l = N[1]; l >= N[0]; l--) h += `<option value="${l}" ${l === v ? "selected" : ""}>${nom(l)} (${cotaT(l)})</option>`
    return h
  }
  let pzA = ""
  function pisos() {
    if (UI.pn) {
      $("pisos").innerHTML = `<button data-pn="1" class="pn" aria-expanded="false" title="Mostrar los niveles">${noc(nl)}<em>${cotaT(nl)}</em><i></i></button>`
      return
    }
    let h = '<button data-pn="1" class="pn ab" aria-expanded="true" title="Ocultar los niveles"><span>Ocultar niveles</span><i></i></button>'
    for (let l = N[1]; l >= N[0]; l--)
      h += `<button data-l="${l}" class="${l === nl ? "on" : ""}" aria-pressed="${l === nl}" title="${nom(l)}, ${cotaT(l)}">${noc(l)}<em>${cotaT(l)}</em><small>${n0.format(P.reduce((a, p) => a + (lp(p) === l ? p.m : 0), 0))} m²</small></button>`
    const tT =
      UI.tz === "t"
        ? "todos"
        : trE()
          ? UI.tz
              .filter((l) => l !== nl && l >= N[0] && l <= N[1])
              .map(noc)
              .join(", ") || "elegir"
          : "ninguno"
    h += `<button class="mas sub${pzA === "t" ? " ab" : ""}" data-sub="t" aria-expanded="${pzA === "t"}" title="Ver otro nivel debajo del que estás trabajando">Trazar<em>${tT}</em><i></i></button>`
    if (pzA === "t") {
      h += `<div class="seg">${[
        ["n", "Ninguno"],
        ["e", "Elegir"],
        ["t", "Todos"],
      ]
        .map(([k, n]) => `<button data-tz="${k}" class="${(trE() ? "e" : UI.tz) === k ? "on" : ""}" aria-pressed="${(trE() ? "e" : UI.tz) === k}">${n}</button>`)
        .join("")}</div>`
      if (trE()) {
        h += '<div class="tzl">'
        for (let l = N[1]; l >= N[0]; l--)
          h += `<button data-tl="${l}" ${l === nl ? "disabled" : ""} class="${UI.tz.includes(l) && l !== nl ? "on" : ""}" aria-pressed="${UI.tz.includes(l)}">${noc(l)}</button>`
        h += "</div>"
      }
      if (UI.tz !== "n") h += `<label class="tzi">Intensidad<input type="range" id="tzi" min="5" max="100" value="${Math.round(UI.ti * 100)}"></label>`
    }
    if (modo === "ed") {
      h += `<button class="mas sub${pzA === "e" ? " ab" : ""}" data-sub="e" aria-expanded="${pzA === "e"}">Editar niveles<em></em><i></i></button>`
      if (pzA === "e")
        h += `<div><button class="mas" data-mas="1" title="Agregar un nivel arriba">+ Arriba</button><button class="mas" data-mas="-1" title="Agregar un subsuelo">+ Abajo</button></div><button class="mas" data-cn="1">Cambiar alturas</button><button class="mas" data-bn="1" ${nl ? "" : 'disabled title="La planta baja no se borra"'}>Borrar ${noc(nl)}</button>`
    }
    $("pisos").classList.toggle("anc", pzA === "t")
    $("pisos").innerHTML = h
  }
  $("pisos").addEventListener("input", (e) => {
    if (e.target.id !== "tzi") return
    UI.ti = +e.target.value / 100
    guardaUI()
    redib()
  })
  $("pisos").onclick = (e) => {
    const b = e.target.closest("button")
    if (!b) return
    if (b.dataset.pn) {
      UI.pn = !UI.pn
      guardaUI()
      return pisos()
    }
    if (b.dataset.sub) {
      pzA = pzA === b.dataset.sub ? "" : b.dataset.sub
      return pisos()
    }
    const veT = () => {
      guardaUI()
      pisos()
      pinta()
      if (esc3) arma3()
    }
    if (b.dataset.tz) {
      const ab = [nl - 1, nl + 1].find((l) => l >= N[0] && l <= N[1])
      UI.tz = b.dataset.tz === "e" ? (trE() ? UI.tz : [ab]) : b.dataset.tz
      return veT()
    }
    if (b.dataset.tl) {
      const l = +b.dataset.tl
      UI.tz = UI.tz.includes(l) ? UI.tz.filter((x) => x !== l) : [...UI.tz, l]
      return veT()
    }
    if (b.dataset.bn) return borrarNivel(nl)
    if (b.dataset.cn) {
      panelN()
      return $("dnv").showModal()
    }
    if (b.dataset.mas) {
      marca()
      const d = +b.dataset.mas
      if (d > 0) N = [N[0], Math.min(12, N[1] + 1)]
      else N = [Math.max(-4, N[0] - 1), N[1]]
      nl = d > 0 ? N[1] : N[0]
      cambio()
      return
    }
    nl = +b.dataset.l
    const p = typeof sel === "number" && pz(sel)
    if (p && lp(p) !== nl) sel = null
    const y = sy()
    if (y && (nl < y.a || nl > y.b)) si = null
    nodo = null
    avisar(nom(nl) + ", " + cotaT(nl).replace(" est.", " estimado") + ".")
    ficha()
    auxiliar()
    pinta()
    if (esc3) arma3()
  }
  // pregunta antes de borrar
  function preguntar(t, d, si_) {
    return new Promise((r) => {
      const q = $("preg")
      q.innerHTML = `<h2>${esc(t)}</h2><p>${esc(d)}</p><div class="fila"><button id="pSi" class="pri">${esc(si_ || "Borrar")}</button><button id="pNo">Cancelar</button></div>`
      let v = false
      $("pSi").onclick = () => {
        v = true
        q.close()
      }
      $("pNo").onclick = () => q.close()
      q.onclose = () => r(v)
      q.showModal()
      $("pNo").focus()
    })
  }
  async function borrarNivel(L) {
    if (!L) return
    const ps = P.filter((p) => lp(p) === L),
      up = L > 0,
      solo = (y) => y.a === L && y.b === L,
      corre = (l) => (up ? (l >= L ? l - 1 : l) : l <= L ? l + 1 : l),
      nuevo = (y) => {
        let a = y.a,
          b = y.b
        if (up) {
          if (a > L) a--
          if (b >= L) b--
        } else {
          if (b < L) b++
          if (a <= L) a++
        }
        return [a, b]
      },
      cae = (y) => {
        const [a, b] = nuevo(y)
        return solo(y) || (SI[y.t].v && y.b > y.a && b <= a)
      },
      ys = Y.filter(cae)
    const quedan = up ? N[1] > L : N[0] < L,
      d = [
        ps.length ? `${ps.length === 1 ? "Su pieza vuelve" : "Sus " + ps.length + " piezas vuelven"} a la mesa auxiliar.` : "No tiene masas.",
        ys.length ? `Se ${ys.length === 1 ? "borra 1 símbolo" : "borran " + ys.length + " símbolos"}.` : "",
        quedan ? `Los niveles de más ${up ? "arriba bajan" : "abajo suben"} un número y conservan su cota.` : "",
        "Lo podés deshacer.",
      ]
        .filter(Boolean)
        .join(" ")
    if (!(await preguntar("¿Borrar " + nom(L).toLowerCase() + "?", d))) return
    marca()
    P = P.filter((p) => lp(p) !== L)
    P.forEach((p) => {
      const l = lp(p)
      if (up ? l > L : l < L) p.l = corre(l)
    })
    Y = Y.filter((y) => !cae(y))
    Y.forEach((y) => {
      ;[y.a, y.b] = nuevo(y)
    })
    sacaCota(L)
    N = up ? [N[0], N[1] - 1] : [N[0] + 1, N[1]]
    nl = up ? Math.min(L, N[1]) : Math.max(L, N[0])
    sel = si = pa = xb = nodo = null
    cambio()
    avisar("Nivel borrado.")
  }
  // ===== capas
  const clv = (k) => (k === "lim" && esN && !esc3 ? "limq" : k)
  function capas() {
    const sw = [
      ["exi", "Lo existente"],
      ...(hayL() ? [["los", "Losas y estructura de la Sur alta"]] : []),
      ["dm", "Lo que se demuele"],
      ["sd", "Ver solo lo que se demuele"],
      ...(esc3 && !enC() ? [["n3", "Planos de nivel"]] : []),
      ["lim", "Límites municipales"],
      ["sim", "Símbolos"],
      ["urb", "Manchas y flujos urbanos"],
      ["ref", "Referencias de la ciudad"],
      ["cor", "Líneas de corte y observadores"],
      ["gui", "Líneas guía"],
      ["not", "Cotas y textos"],
      ...(enC() ? [["iso", "Isóptica"]] : []),
    ]
    $("capas").innerHTML =
      `<div class="cab"><b>Capas</b><button id="c_fj" aria-pressed="${!!UI.cf}" class="${UI.cf ? "on" : ""}" title="${UI.cf ? "Soltar: se cierra al tocar el plano" : "Dejar fijo: queda abierto mientras trabajás"}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3h6l-1 5 3 3H5l3-3zM10 11v6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>${UI.cf ? "Fijo" : "Fijar"}</button></div><b>Textos de los espacios</b><select id="c_tx" aria-label="Textos de los espacios">${TXO(UI.tx)}</select>` +
      sw.map((x) => `<label for="c_${x[0]}">${x[1]}<input type="checkbox" role="switch" id="c_${x[0]}" ${(x[0] === "dm" ? CA.sd || verD() : x[0] === "n3" ? UI.n3 !== false : CA[clv(x[0])]) ? "checked" : ""}></label>`).join("") +
      `<label for="c_os" style="border-top:1px solid var(--line);margin-top:6px;padding-top:4px">Modo oscuro<input type="checkbox" role="switch" id="c_os" ${osc() ? "checked" : ""}></label><b>Espacio público y privado</b><select id="c_q" aria-label="Situación"><option value="0">No mostrar</option>${Q.filter(
        (q) => modo === "ed" || q.p.length,
      )
        .map((q) => `<option value="${q.k}" ${q.k === esN ? "selected" : ""}>${esc(q.n)}</option>`)
        .join(
          "",
        )}</select><button id="c_so" class="fso"><b>Sol y sombras</b><span>${SO.on ? fecT(SO.d) + ", " + horT(SO.h) : "apagado"}</span></button><p class="s" style="margin:10px 0 0;font-size:13px">Calles: © colaboradores de OpenStreetMap. La laguna es orientativa.</p>`
    for (const x of sw)
      $("c_" + x[0]).onchange = (e) => {
        if (x[0] === "n3") {
          UI.n3 = e.target.checked
          guardaUI()
          return arma3()
        }
        if (x[0] === "sd" || x[0] === "dm") {
          x[0] === "sd" ? solo(e.target.checked) : ponD(e.target.checked)
          if (CA.sd && !hayD()) avisar("Todavía no marcaste nada para demoler.")
          return refD()
        }
        else CA[clv(x[0])] = e.target.checked
        if (pest === "X") auxiliar()
        pinta()
        if (esc3) arma3()
      }
    $("c_so").onclick = () => $("bL").click()
    $("c_fj").onclick = () => {
      if (UI.cf) delete UI.cf
      else UI.cf = true
      guardaUI()
      capas()
      $("c_fj").focus()
    }
    $("c_os").onchange = (e) => ponTema(e.target.checked)
    $("c_q").onchange = (e) => verEsc(+e.target.value)
    $("c_tx").onchange = (e) => ponTx(e.target.value)
  }
  function verEsc(k) {
    esN = k
    pa = nodo = null
    finDib()
    if (k) {
      if (esc3) dos()
      nl = 0
      ir.M()
    }
    if (modo === "ed") pest = k ? "Q" : pest === "Q" ? "T" : pest
    if (!$("capas").hidden) capas()
    ficha()
    auxiliar()
    pinta()
  }
  // ===== símbolos de toma de partido. Codificación provisoria: se cambia toda desde esta tabla
  const SI = {
    ped: { n: "Ingreso peatonal", c: "#E20613", w: 7, f: 1 },
    sec: { n: "Ingreso secundario", c: "#E20613", w: 3.5, f: 1 },
    veh: { n: "Ingreso vehicular", c: "#1f6fd1", w: 7, f: 1, d: "14 8" },
    cir: { n: "Circulación principal", c: "#e07b00", w: 6, f: 2, d: "1 11" },
    cis: { n: "Circulación secundaria", c: "#e07b00", w: 3, f: 2, d: "1 8" },
    eje: { n: "Eje ordenador", c: "#7a3fc4", w: 2.5, d: "22 6 4 6" },
    esc: { n: "Escalera", c: "#0c8f7e", w: 4, f: 1, v: 1 },
    ram: { n: "Rampa", c: "#0c8f7e", w: 4, f: 1, v: 1, d: "10 5" },
    nuc: { n: "Núcleo vertical", c: "#0c8f7e", w: 3, q: 1 },
  }
  const largo = (q) => {
    let s = 0
    for (let i = 1; i < q.length; i++) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])
    return s
  }
  function tramo(q, a, b) {
    const L = largo(q),
      o = []
    let s = 0
    a *= L
    b *= L
    for (let i = 1; i < q.length; i++) {
      const p = q[i - 1],
        r = q[i],
        d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1e-9,
        x = Math.max(a, s),
        y = Math.min(b, s + d)
      if (y > x) {
        const f = (v) => [p[0] + ((r[0] - p[0]) * (v - s)) / d, p[1] + ((r[1] - p[1]) * (v - s)) / d]
        if (!o.length) o.push(f(x))
        o.push(f(y))
      }
      s += d
    }
    return o
  }
  const punta = (q, g) => {
    if (q.length < 2) return ""
    const b = q[q.length - 1]
    let i = q.length - 2
    while (i > 0 && Math.hypot(b[0] - q[i][0], b[1] - q[i][1]) < g * 0.4) i--
    const a = q[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return `M${b[0] + u[0] * g * 0.6} ${b[1] + u[1] * g * 0.6}L${b[0] - u[0] * g * 0.6 - u[1] * g * 0.62} ${b[1] - u[1] * g * 0.6 + u[0] * g * 0.62}L${b[0] - u[0] * g * 0.6 + u[1] * g * 0.62} ${b[1] - u[1] * g * 0.6 - u[0] * g * 0.62}Z`
  }
  function simbolos() {
    const z = V.z
    if (!CA.sim || (esA() === "C" && !si && !ms.size)) {
      $("sy").innerHTML = ""
      return
    }
    let h = ""
    for (const y of Y) {
      const eM = esA() === "M",
        o = eM ? SI[y.t] : { ...SI[y.t], w: SI[y.t].w * 0.5 },
        en = nl >= y.a && nl <= y.b
      if (!en || !veY(y)) continue
      const on = y.k === si || ms.has(y.k),
        g = (o.w * 1.7 + (eM ? 7 : 4)) / z,
        q = y.p
      let x = ""
      const li = (r, op, d) =>
        `<path d="${cam(r)}" fill="none" stroke="${o.c}" stroke-width="${o.w}" stroke-opacity="${op}" stroke-linejoin="round" stroke-linecap="${o.d && !/^1 /.test(o.d) ? "butt" : "round"}" ${d || o.d ? `stroke-dasharray="${d || o.d}"` : ""} ${NV}/>`
      if (rig(y)) {
        h += `<g class="sm" data-s="y${y.k}" tabindex="0" role="button" aria-label="${esc(y.n || o.n)}, ${rango(y)}">${dibY(y, z)}</g>`
        continue
      }
      if (o.q) {
        const c = q[0],
          r = y.s / 2
        x = `<path d="M${c[0] - r} ${c[1] - r}h${y.s}v${y.s}h${-y.s}ZM${c[0] - r} ${c[1] - r}l${y.s} ${y.s}M${c[0] + r} ${c[1] - r}l${-y.s} ${y.s}" fill="${o.c}" fill-opacity=".18" stroke="${o.c}" stroke-width="${o.w}" ${NV}/>`
      } else if (o.v && y.b > y.a) {
        const n = y.b - y.a,
          u = (nl - y.a) / n,
          a = Math.max(0, u - 0.5 / n),
          b = Math.min(1, u + 0.5 / n),
          r = tramo(q, a, b),
          fin = nl === y.b,
          ini = nl === y.a
        x = li(q, 0.22, "2 6") + li(r, 1)
        if (y.t === "esc") {
          const m = largo(q),
            k = Math.max(2, Math.round((m * (b - a)) / 1.2))
          for (let i = 1; i < k; i++) {
            const e = tramo(q, a + ((b - a) * (i - 0.02)) / k, a + ((b - a) * (i + 0.02)) / k),
              v = e[0],
              w = e[e.length - 1],
              d = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1,
              nx = (-(w[1] - v[1]) / d) * 1.1,
              ny = ((w[0] - v[0]) / d) * 1.1
            x += `<path d="M${v[0] - nx} ${v[1] - ny}L${v[0] + nx} ${v[1] + ny}" stroke="${o.c}" stroke-width="1.5" ${NV}/>`
          }
        }
        if (ini) x += `<circle cx="${q[0][0]}" cy="${q[0][1]}" r="${5.5 / z}" fill="${o.c}"/>`
        x += `<path d="${punta(r, g)}" fill="${fin ? o.c : "var(--bg)"}" stroke="${o.c}" stroke-width="2" ${NV}/>`
        if (z > 1.4) {
          const m = ini ? q[0] : fin ? q[q.length - 1] : r[0]
          x += `<text x="${m[0]}" y="${m[1] + 20 / z}" font-size="${13 / z}" style="fill:${o.c};paint-order:stroke;stroke:var(--club);stroke-width:${4 / z}">${ini ? "Sube a " + noc(y.b) : fin ? "Llega de " + noc(y.a) : "Pasa"}</text>`
        }
      } else {
        x = li(q, 1)
        if (o.f) x += `<path d="${punta(q, g)}" fill="${o.c}"/>`
        if (o.f === 2) x += `<path d="${punta([...q].reverse(), g)}" fill="${o.c}"/>`
      }
      const zona = o.q ? "" : `<path d="${cam(q)}" fill="none" stroke="transparent" stroke-width="26" ${NV}/>`
      h += `<g class="sm" data-s="y${y.k}" tabindex="0" role="button" aria-label="${esc(y.n || o.n)}, ${rango(y)}">${on ? (o.q ? `<circle cx="${q[0][0]}" cy="${q[0][1]}" r="${y.s * 0.85}" style="fill:var(--link)" fill-opacity=".2"/>` : `<path d="${cam(q)}" fill="none" style="stroke:var(--link)" stroke-opacity=".25" stroke-width="${o.w + 14}" stroke-linecap="round" ${NV}/>`) : ""}${x}${zona}</g>`
    }
    $("sy").innerHTML = h
  }
  const rango = (y) => (y.a === y.b ? nom(y.a) : "de " + nom(y.a).toLowerCase() + " a " + nom(y.b).toLowerCase())
  const icoS = (t) => {
    const o = SI[t],
      g = o.w * 1.4 + 5
    return o.q
      ? `<svg viewBox="0 0 74 30"><path d="M26 4h22v22H26ZM26 4l22 22M48 4L26 26" fill="none" stroke="${o.c}" stroke-width="2.5"/></svg>`
      : `<svg viewBox="0 0 74 30"><path d="M8 ${o.v ? 24 : 15}L${o.f ? 60 - g * 0.4 : 66} ${o.v ? 8 : 15}" stroke="${o.c}" stroke-width="${o.w * 0.8}" ${o.d ? `stroke-dasharray="${o.d}"` : ""} stroke-linecap="${o.d && !/^1 /.test(o.d) ? "butt" : "round"}"/>${
          o.f
            ? `<path d="${punta(
                [
                  [8, o.v ? 24 : 15],
                  [62, o.v ? 7.4 : 15],
                ],
                g,
              )}" fill="${o.c}"/>`
            : ""
        }${
          o.f === 2
            ? `<path d="${punta(
                [
                  [62, 15],
                  [12, 15],
                ],
                g,
              )}" fill="${o.c}"/>`
            : ""
        }</svg>`
  }
  let rec = "r"
  function panelY() {
    $("ban").innerHTML = `<div class="ent"><h3>Agregar en ${nom(nl).toLowerCase()}</h3><div class="op">${Object.keys(SI)
      .map((t) => `<button data-t="${t}">${icoS(t)}${SI[t].n}</button>`)
      .join(
        "",
      )}</div>${Y.length ? `<h3>En la mesa</h3><p class="s">Se ven en escala manzana. Desde cada uno podés mostrarlo también en entorno.</p><div class="lis">${Y.map((y) => `<button data-y="${y.k}">${esc(y.n || SI[y.t].n)}, ${rango(y)}</button>`).join("")}</div>` : ""}</div>`
  }
  function fichaY() {
    const y = sy(),
      f = $("ficha")
    if (!y) {
      si = null
      f.hidden = true
      return
    }
    const o = SI[y.t],
      ed = modo === "ed"
    if (o.v || o.q) return fichaR()
    f.innerHTML = `<div class="ti"><h2>${esc(y.n || o.n)}</h2><button id="fX" aria-label="Cerrar">×</button></div>${y.n ? `<p class="s">${o.n}</p>` : ""}<p><b>${y.a === y.b ? "Actúa en " + nom(y.a).toLowerCase() : (o.v ? "Va " : "Actúa ") + rango(y)}.</b></p>${ed ? `<div class="num"><label for="ya">${o.v ? "Arranca en" : "Desde"}<select id="ya">${niveles(y.a)}</select></label><label for="yb">${o.v ? "Llega a" : "Hasta"}<select id="yb">${niveles(y.b)}</select></label></div><p class="s">${o.v ? "En el nivel de arranque se ve el inicio y en el de llegada, el final." : "Se repite en todos los niveles del rango."}</p><label class="s" for="yc">Copiar en el mismo lugar</label><select id="yc"><option value="">Elegí el nivel</option><option value="t">Todos los niveles</option>${niveles(null)}</select>${dzY(y)}${enE(y)}<label class="s" for="yn">Nombre (opcional)</label><input id="yn" maxlength="50" value="${esc(y.n || "")}" style="width:100%;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--bg);padding:4px 10px">${o.q ? `<label class="s" for="ys">Lado: <span id="yl">${n2(y.s)}</span> m</label><input type="range" id="ys" min="2" max="25" step="0.5" value="${y.s}">` : ""}${giroH()}<div class="fila">${o.q ? "" : '<button id="yi">Invertir</button>'}<button id="yd">Borrar</button></div>` : ""}`
    $("fX").onclick = () => elegir(null)
    if (!ed) return
    oyeE(y)
    oyeDz(y)
    oyeAc()
    oyeGi()
    $("yc").onchange = (e) => copiaA(e.target.value)
    const lv = () => {
      marca()
      let a = +$("ya").value,
        b = +$("yb").value
      if (a > b) [a, b] = [b, a]
      y.a = a
      y.b = b
      if (nl < a || nl > b) nl = a
      cambio()
    }
    $("ya").onchange = $("yb").onchange = lv
    $("yn").onchange = (e) => {
      marca()
      y.n = e.target.value.trim()
      cambio()
    }
    if ($("yi"))
      $("yi").onclick = () => {
        marca()
        y.p.reverse()
        cambio()
      }
    $("yd").onclick = borrarS
    if ($("ys")) {
      let to = 0
      $("ys").oninput = (e) => {
        if (!to) {
          marca()
          to = 1
        }
        y.s = +e.target.value
        $("yl").textContent = n2(y.s)
        guardar()
        redib()
      }
      $("ys").onchange = () => {
        to = 0
        cambio()
      }
    }
  }
  async function borrarS() {
    const y = sy()
    if (!(await preguntar(y ? `¿Borrar ${(y.n || SI[y.t].n).toLowerCase()}?` : urb(pa) ? `¿Borrar ${urb(pa).n || UR[urb(pa).t].n}?` : "¿Borrar esta zona?", "Lo podés deshacer."))) return
    marca()
    if (si) {
      Y = Y.filter((y) => y.k !== si)
      si = null
    } else if (urb(pa)) {
      U = U.filter((x) => x.k !== pa)
      pa = null
    } else {
      const q = esen()
      q.p = q.p.filter((x) => x.k !== pa)
      pa = null
    }
    nodo = null
    cambio()
  }
  function elegirS(s) {
    if (mv) return
    ms.clear()
    const k = +s.slice(1)
    sel = null
    nodo = null
    xb = null
    if (s[0] === "x") {
      xb = s.slice(1)
      si = pa = null
      ficha()
      $("ficha").scrollTop = 0
      return redib()
    }
    if (s[0] === "y") {
      si = k
      pa = null
    } else {
      if (modo !== "ed" && s[0] !== "u") return
      pa = k
      si = null
    }
    ficha()
    $("ficha").scrollTop = 0
    redib()
  }
  // ===== espacio público y privado: parches sobre la manzana, como las tramas de Archicad
  const bordes = (v) => {
    const o = [],
      n = v.length
    for (let i = 0; i < n; i++) {
      const p = v[i],
        q = v[(i + 1) % n],
        s = p[2] || 0
      o.push([p[0], p[1]])
      if (Math.abs(s) > 0.05) {
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6,
          tx = (q[0] - p[0]) / d,
          ty = (q[1] - p[1]) / d,
          nx = -ty,
          ny = tx,
          R = ((d * d) / 4 + s * s) / (2 * s),
          h = 2 * Math.atan((2 * s) / d),
          cx = (p[0] + q[0]) / 2 + nx * (s - R),
          cy = (p[1] + q[1]) / 2 + ny * (s - R),
          k = Math.max(4, Math.ceil(Math.abs(h) / 0.1))
        for (let j = 1; j < k; j++) {
          const f = -h + (2 * h * j) / k
          o.push([cx + R * (nx * Math.cos(f) + tx * Math.sin(f)), cy + R * (ny * Math.cos(f) + ty * Math.sin(f))])
        }
      }
    }
    return o
  }
  const ZO = {
    pub: { n: "Público", l: "Cualquiera pasa", f: "#fff" },
    plz: { n: "Plaza", l: "Pública, para quedarse y encontrarse", f: "#d3e69a" },
    fil: { n: "Público con entrada", l: "Se pasa por un control", f: "url(#fil)" },
    pri: { n: "Privado", l: "No se puede pasar", f: "#141414" },
  }
  const mu = (z) =>
    `<svg class="mu" viewBox="0 0 34 24" aria-hidden="true"><rect x="1" y="1" width="32" height="22" rx="4" fill="${z === "fil" ? "#a9a9af" : ZO[z].f}" stroke="#77777f"/>${z === "fil" ? '<path d="M3 21L21 3M13 21L31 3" stroke="#fff" stroke-width="3"/>' : ""}</svg>`
  const dentro = (p, v) => {
    let r = false
    for (let i = 0, j = v.length - 1; i < v.length; j = i++) if (v[i][1] > p[1] !== v[j][1] > p[1] && p[0] < ((v[j][0] - v[i][0]) * (p[1] - v[i][1])) / (v[j][1] - v[i][1]) + v[i][0]) r = !r
    return r
  }
  function nolli() {
    const q = esen(),
      ed = modo === "ed",
      z = V.z
    barraQ()
    if (!q || esc3) {
      $("no").innerHTML = ""
      return
    }
    const g = 7 / Math.max(z, 0.6)
    // lo público se pasa unos metros del borde, así se funde con la calle
    $("no").innerHTML =
      `<defs><clipPath id="cm"><path d="${cam(G.mz)}Z"/></clipPath><clipPath id="cb"><path d="${cam(G.mzb)}Z"/></clipPath><pattern id="fil" width="${g}" height="${g}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${g}" height="${g}" fill="#a9a9af"/><rect width="${g * 0.36}" height="${g}" fill="#fff"/></pattern></defs>${q.p.map((x) => `<g ${x.z === "plz" ? "" : `clip-path="url(#${x.z === "pub" ? "cb" : "cm"})"`}><path data-s="q${x.k}" class="sm" tabindex="0" role="button" aria-label="${ZO[x.z].n}" d="${cam(bordes(x.v))}Z" fill="${ZO[x.z].f}"/></g>`).join("")}${
        ed
          ? q.p
              .map(
                (x) =>
                  `<path d="${cam(bordes(x.v))}Z" fill="none" stroke="#E20613" stroke-width="${x.k === pa || ms.has(x.k) ? 3.5 : 1.5}" stroke-dasharray="${x.k === pa || ms.has(x.k) ? "" : "5 4"}" pointer-events="none" ${NV}/>`,
              )
              .join("") +
            (z > 0.9
              ? q.p
                  .map((x) => {
                    const v = bordes(x.v),
                      n = v.length,
                      c0 = v.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]),
                      tapa = q.p.slice(q.p.indexOf(x) + 1).some((o) => dentro(c0, bordes(o.v))),
                      c = tapa ? [c0[0] * 0.35 + v[0][0] * 0.65, c0[1] * 0.35 + v[0][1] * 0.65] : c0
                    return `<text x="${c[0]}" y="${c[1] + 4 / z}" font-size="${13 / z}" style="fill:${x.z === "pri" ? "#fff" : "#141414"};paint-order:stroke;stroke:${x.z === "pri" ? "#141414" : "#fff"};stroke-width:${4 / z}">${esc(x.n || ZO[x.z].n)}</text>`
                  })
                  .join("")
              : "")
          : ""
      }`
  }
  let fo = "r",
    bqv = ""
  function barraQ() {
    const q = esen(),
      b = $("bq"),
      ed = modo === "ed",
      on = q && !esc3 && !dib && !(innerWidth <= 820 && !$("ficha").hidden)
    const c = on ? [q.k, q.n, ed, fo, q.p.length].join("|") : ""
    if (c === bqv) return
    bqv = c
    b.hidden = !on
    if (!on) return
    b.innerHTML = ed
      ? `<b>Editando: ${esc(q.n)}</b><div class="zz">${Object.keys(ZO)
          .map((z) => `<button data-z="${z}">${mu(z)}<span>${ZO[z].n}</span></button>`)
          .join(
            "",
          )}</div><div class="ff"><span>Dibujar con</span><div class="seg"><button data-fo="r" class="${fo === "r" ? "on" : ""}">Rectángulo</button><button data-fo="p" class="${fo === "p" ? "on" : ""}">Polígono</button></div></div>${q.p.length ? "" : "<p>Elegí qué querés pintar y marcalo sobre la manzana. Lo que no pintes queda privado.</p>"}`
      : `<b>${esc(q.n)}</b><div class="zz le">${Object.keys(ZO)
          .map((z) => `<span>${mu(z)}${ZO[z].n}</span>`)
          .join("")}</div>`
  }
  $("bq").onclick = (e) => {
    const b = e.target.closest("button")
    if (!b) return
    if (b.dataset.fo) {
      fo = b.dataset.fo
      barraQ()
    } else empezar({ z: b.dataset.z })
  }
  function panelQ() {
    const q = esen()
    $("ban").innerHTML =
      `<div class="ent"><h3>¿Qué situación querés ver?</h3><div class="lis">${Q.map((x) => `<button data-q="${x.k}" class="${x.k === esN ? "on" : ""}">${esc(x.n)}</button>`).join("")}</div><div class="fila"><button data-d="nue">Nueva situación</button>${q ? '<button data-d="sal">Salir</button>' : ""}</div>${
        q
          ? `<h3>${esc(q.n)}</h3><div class="fila"><button data-d="nom">Cambiar nombre</button><button data-d="dup">Duplicar</button><button data-d="bor">Borrar</button></div><h3>Zonas</h3>${
              q.p.length
                ? `<div class="lis">${[...q.p]
                    .reverse()
                    .map((x) => `<button data-zk="${x.k}" class="zl">${mu(x.z)}<span>${esc(x.n || ZO[x.z].n)}, ${n0.format(area(bordes(x.v)))} m²</span></button>`)
                    .join("")}</div><p class="s">La de arriba tapa a las de abajo.</p>`
                : "<p>Todavía no hay ninguna. Usá los botones que están sobre la manzana.</p>"
            }`
          : `<p>${Object.values(ZO)
              .map((z) => `<b>${z.n}:</b> ${z.l.toLowerCase()}.`)
              .join("<br>")}</p>`
      }<div id="qn" hidden class="fila"><input id="qi" aria-label="Nombre de la situación" maxlength="50" style="flex:1;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--bg);padding:4px 10px"><button id="qo" class="pri">Guardar</button></div></div>`
  }
  function fichaQ() {
    const x = parche(),
      f = $("ficha")
    if (!x) {
      pa = null
      f.hidden = true
      return
    }
    const q = esen(),
      i = q.p.indexOf(x)
    f.innerHTML = `<div class="ti"><h2>${esc(x.n || ZO[x.z].n)}</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">${esc(q.n)}</p><p class="g">${n2(area(bordes(x.v)))} m²</p><p class="s">Tirá de los círculos para mover los nudos y de los rombos para mover los bordes. Tocá uno y ves más opciones.</p><p class="s">Esta zona es:</p><div class="fila zt">${Object.keys(
      ZO,
    )
      .map((z) => `<button data-z="${z}" class="${x.z === z ? "on" : ""}">${mu(z)}${ZO[z].n}</button>`)
      .join(
        "",
      )}</div><div class="fila"><button id="qs" ${i === q.p.length - 1 ? "disabled" : ""}>Traer arriba</button><button id="qb" ${i ? "" : "disabled"}>Llevar abajo</button><button id="qd">Borrar zona</button></div>${giroH()}`
    oyeAc()
    oyeGi()
    $("fX").onclick = () => elegir(null)
    f.querySelectorAll("[data-z]").forEach(
      (b) =>
        (b.onclick = () => {
          if (x.z === b.dataset.z) return
          marca()
          x.z = b.dataset.z
          cambio()
        }),
    )
    const mv = (j) => {
      marca()
      q.p.splice(i, 1)
      q.p.splice(j, 0, x)
      cambio()
    }
    $("qs").onclick = () => mv(q.p.length)
    $("qb").onclick = () => mv(0)
    $("qd").onclick = borrarS
  }
  // nudos y bordes de lo que está elegido
  const pol = () => {
    const y = sy()
    if (y) return { v: y.p, ab: true, y }
    const x = parche()
    return x && (x.e ? { v: x.v, x, ab: UR[x.t].g !== "m", u: x } : { v: x.v, x })
  }
  function medios(o) {
    const v = o.v,
      n = v.length,
      r = []
    for (let i = 0; i < n - (o.ab ? 1 : 0); i++) {
      const a = v[i],
        b = v[(i + 1) % n],
        s = o.ab ? 0 : a[2] || 0,
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      r.push([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / d) * s, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / d) * s])
    }
    return r
  }
  function manijas2() {
    const o = pol()
    if (!o || modo !== "ed" || esc3) {
      return
    }
    if (o.y && rig(o.y)) return manijaG(o)
    if (o.u && UR[o.u.t].g === "p") {
      $("hd").innerHTML = ""
      return
    }
    const z = V.z,
      h = (p, k, c) =>
        `<g class="h" data-n="${k}" transform="translate(${p[0]} ${p[1]})"><circle class="z" r="${20 / z}"/>${c ? `<rect x="${-5.5 / z}" y="${-5.5 / z}" width="${11 / z}" height="${11 / z}" transform="rotate(45)" style="fill:${nodo === k ? "var(--red)" : "#fff"};stroke:var(--red)" stroke-width="2" ${NV}/>` : `<circle r="${8 / z}" style="fill:${nodo === k ? "var(--red)" : "#fff"}" ${NV}/>`}</g>`
    $("hd").innerHTML = (o.y && SI[o.y.t].q ? [] : medios(o).map((p, i) => h(p, "e" + i, 1))).join("") + o.v.map((p, i) => h(p, "n" + i)).join("")
  }
  function mascota() {
    const o = nodo && pol(),
      q = $("pet")
    if (!o || rig(o.y) || nodo === "pv" || nodo === "gr" || modo !== "ed" || esc3) {
      q.hidden = true
      return
    }
    const i = +nodo.slice(1),
      b = nodo[0] === "e",
      p = b ? medios(o)[i] : o.v[i]
    if (!p) {
      nodo = null
      q.hidden = true
      return
    }
    const mn = o.ab ? 2 : 3
    q.hidden = false
    const pp = pX(p[0], p[1])
    q.style.left = Math.max(120, Math.min(W - 120, pp[0])) + "px"
    q.style.top = Math.max(64, pp[1]) + "px"
    q.innerHTML = b
      ? `${o.ab ? "" : `<button data-a="des" class="${herr === "des" ? "on" : ""}">Desplazar borde</button><button data-a="cur" class="${herr === "cur" ? "on" : ""}">Curvar</button>`}<button data-a="ins">Insertar nudo</button>${!o.ab && o.v[i][2] ? '<button data-a="rec">Enderezar</button>' : ""}`
      : `<button data-a="bn" ${o.v.length <= mn ? "disabled" : ""}>Borrar nudo</button>`
  }
  $("pet").onclick = (e) => {
    const a = e.target.closest("button")
    if (!a) return
    const o = pol(),
      i = +nodo.slice(1),
      k = a.dataset.a
    if (k === "des" || k === "cur") {
      herr = k
      return mascota()
    }
    marca()
    if (k === "ins") {
      const m = medios(o)[i]
      o.v.splice(i + 1, 0, [...m, 0])
      if (!o.ab) o.v[i][2] = 0
      nodo = "n" + (i + 1)
    }
    if (k === "rec") o.v[i][2] = 0
    if (k === "bn") {
      o.v.splice(i, 1)
      nodo = null
    }
    cambio()
  }
  function moverNodo(I, m, e) {
    if (I.n === "pv") return arrastraPv(m)
    if (I.n === "gr" || I.n === "g") return giraG(I, m, e)
    const o = pol()
    if (!o) return
    if (rig(o.y)) return
    const i = +I.n.slice(1),
      v = o.v,
      n = v.length
    if (!I.o) {
      I.o = JSON.parse(JSON.stringify(v))
      nodo = I.n
    }
    if (I.n[0] === "n") {
      v[i][0] = I.o[i][0] + m[0] - I.m[0]
      v[i][1] = I.o[i][1] + m[1] - I.m[1]
      return
    }
    const a = I.o[i],
      j = (i + 1) % n,
      b = I.o[j],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / d,
      ny = (b[0] - a[0]) / d,
      s = (m[0] - I.m[0]) * nx + (m[1] - I.m[1]) * ny
    if (!o.ab && herr === "cur") {
      v[i][2] = Math.max(-d, Math.min(d, (I.o[i][2] || 0) + s))
      if (Math.abs(v[i][2]) < 0.4) v[i][2] = 0
      return
    }
    // desplaza el borde paralelo a sí mismo y conserva la dirección de los vecinos
    const corr = (p, q) => {
      const ux = p[0] - q[0],
        uy = p[1] - q[1],
        c = ux * nx + uy * ny,
        l = Math.hypot(ux, uy) || 1
      return Math.abs(c) / l < 0.2 ? [p[0] + nx * s, p[1] + ny * s] : [p[0] + (ux / c) * s, p[1] + (uy / c) * s]
    }
    const pr = I.o[(i + n - 1) % n],
      nx2 = I.o[(j + 1) % n],
      p = o.ab && !i ? [a[0] + nx * s, a[1] + ny * s] : corr(a, pr),
      q = o.ab && j === n - 1 ? [b[0] + nx * s, b[1] + ny * s] : corr(b, nx2)
    v[i][0] = p[0]
    v[i][1] = p[1]
    v[j][0] = q[0]
    v[j][1] = q[1]
  }
  function moverS(I, m) {
    if (I.s[0] === "x" || (I.s[0] === "u" && pa !== +I.s.slice(1))) {
      const d = gV(m[0] - I.m[0], m[1] - I.m[1])
      V.x += d[0] * V.z
      V.y += d[1] * V.z
      I.nada = 1
      return
    }
    const k = +I.s.slice(1)
    if (I.s[0] === "y" ? si !== k : pa !== k) elegirS(I.s)
    const o = pol()
    if (!o) return
    if (!I.o) I.o = JSON.parse(JSON.stringify(o.v))
    o.v.forEach((p, i) => {
      p[0] = I.o[i][0] + m[0] - I.m[0]
      p[1] = I.o[i][1] + m[1] - I.m[1]
    })
  }
  // ===== dibujo por toques
  function empezar(d) {
    if (esc3) dos()
    elegir(null)
    dib = { ...d, p: [] }
    document.body.classList.add("dib")
    barra()
    redib()
    if (innerWidth <= 820) document.body.classList.add("fi")
  }
  function finDib() {
    if (!dib) return
    dib = null
    document.body.classList.remove("dib")
    $("dib").hidden = true
    document.body.classList.toggle("fi", !$("ficha").hidden)
    redib()
  }
  function barra() {
    if (dib.arc) return barraA()
    if (dib.u) return barraU()
    const d = dib,
      o = d.t && SI[d.t],
      n = d.p.length,
      tx = o
        ? o.q || o.v
          ? "Tocá dónde va " + { nuc: "el núcleo", esc: "la escalera", ram: "la rampa" }[d.t] + "."
          : !n
            ? o.v
              ? "Tocá donde arranca."
              : "Tocá el inicio."
            : o.v && rec !== "l"
              ? rec === "u"
                ? "Tocá donde llega: queda en U."
                : "Tocá donde termina."
              : "Seguí tocando, o terminá."
        : ZO[d.z].n + ": " + (fo === "r" ? (n ? "tocá la esquina opuesta." : "tocá una esquina.") : n < 3 ? "tocá los vértices." : "seguí, o terminá.")
    $("dib").hidden = false
    $("dib").innerHTML =
      `<span>${tx}</span>${n >= (o ? 2 : 3) ? '<button class="pri" id="dT">Terminar</button>' : ""}${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    if ($("dT")) $("dT").onclick = terminar
    if ($("dU"))
      $("dU").onclick = () => {
        dib.p.pop()
        barra()
        redib()
      }
    $("dC").onclick = finDib
  }
  const recta = (a, b) => {
    const g = (G.cancha[4] * PI) / 180,
      c = Math.cos(g),
      s = Math.sin(g),
      x = b[0] - a[0],
      y = b[1] - a[1],
      u = x * c + y * s,
      v = -x * s + y * c
    return [
      [a[0], a[1], 0],
      [a[0] + u * c, a[1] + u * s, 0],
      [b[0], b[1], 0],
      [a[0] - v * s, a[1] + v * c, 0],
    ]
  }
  function punto(m) {
    if (dib.arc) return puntoA(m)
    if (dib.u) return puntoU(m)
    const d = dib,
      o = d.t && SI[d.t]
    if (!o && fo === "r" && d.p.length === 1) {
      if (Math.hypot(m[0] - d.p[0][0], m[1] - d.p[0][1]) < 1) return
      d.p = recta(d.p[0], m)
      return terminar()
    }
    if (!o && d.p.length > 2 && Math.hypot(m[0] - d.p[0][0], m[1] - d.p[0][1]) * V.z < 18) return terminar()
    d.p.push([m[0], m[1], 0])
    if (o && (o.q || o.v)) return terminar()
    barra()
    redib()
  }
  function terminar() {
    if (dib && dib.arc) return
    if (dib && dib.u) return terminaU()
    const d = dib,
      o = d.t && SI[d.t]
    if (!d || d.p.length < (o ? (o.q || o.v ? 1 : 2) : 3)) return
    marca()
    let v = d.p
    if (o) {
      v = v.map((q) => [q[0], q[1]])
      const y = { k: seq++, t: d.t, p: v, a: nl, b: nl }
      if (esA() === "E") y.en = 1
      if (o.v) {
        if (nl === N[1]) N = [N[0], N[1] + 1]
        y.b = d.t === "esc" ? N[1] : nl + 1
        y.e = ulT[d.t]
        y.g = G.cancha[4]
        ab = "yt"
      }
      if (o.q) {
        y.s = 8
        y.g = G.cancha[4]
        y.a = N[0]
        y.b = N[1]
      }
      Y.push(y)
      finDib()
      si = y.k
      sel = pa = null
    } else {
      const x = { k: seq++, z: d.z, v }
      esen().p.push(x)
      finDib()
      pa = x.k
      sel = si = null
    }
    cambio()
  }
  const pinta0 = pinta
  pinta = function () {
    pinta0()
    if (!dib) return
    if (dib.arc) return previaA()
    if (dib.u) return previaU()
    const z = V.z,
      o = dib.t && SI[dib.t],
      v = !o && fo === "r" && dib.c && dib.p.length === 1 ? recta(dib.p[0], dib.c) : [...dib.p, ...(dib.c && dib.p.length ? [dib.c] : [])]
    $("hd").innerHTML =
      `${v.length > 1 ? `<path d="${cam(v)}${o ? "" : "Z"}" style="fill:${o ? "none" : dib.z === "pri" ? "#141414" : dib.z === "fil" ? "#a9a9af" : "#fff"};fill-opacity:.5;stroke:var(--red)" stroke-width="3" stroke-dasharray="7 5" ${NV}/>` : ""}${dib.p.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${6 / z}" style="fill:var(--red);stroke:#fff" stroke-width="2" ${NV}/>`).join("")}`
    $("pet").hidden = true
  }
  $("ban").addEventListener("click", async (e) => {
    const b = e.target.closest("button")
    if (!b || "PAU".includes(pest)) return
    const d = b.dataset
    if (d.t) empezar({ t: d.t })
    else if (d.rec) {
      rec = d.rec
      panelY()
    } else if (d.y) {
      const y = Y.find((q) => q.k === +d.y)
      if (nl < y.a || nl > y.b) nl = y.a
      elegirS("y" + y.k)
      auxiliar()
      if (esc3) arma3()
    } else if (d.q) verEsc(+d.q)
    else if (d.x) {
      if (mod(d.x) && !enNivel(d.x, nl)) {
        nl = nivelB(d.x)
        pisos()
      }
      elegirS("x" + d.x)
      if (esc3) arma3()
    } else if (d.pk) {
      const p = pz(+d.pk)
      if (esN) verEsc(0)
      nl = lp(p)
      elegir(p.k)
      pinta()
      if (esc3) arma3()
    } else if (d.zk) elegirS("q" + d.zk)
    else if (d.d === "sal") verEsc(0)
    else if (d.d === "bor") {
      if (!(await preguntar(`¿Borrar la situación “${esen().n}”?`, "Se borran todas sus zonas. Lo podés deshacer."))) return
      marca()
      Q = Q.filter((q) => q.k !== esN)
      esN = 0
      cambio()
      avisar("Situación borrada.")
    } else if (d.d === "dup") {
      marca()
      const q = JSON.parse(JSON.stringify(esen()))
      q.k = seq++
      q.n += " (copia)"
      q.p.forEach((x) => (x.k = seq++))
      Q.push(q)
      esN = q.k
      cambio()
    } else if (d.d === "nue" || d.d === "nom") {
      $("qn").hidden = false
      $("qi").value = d.d === "nom" ? esen().n : ""
      $("qi").focus()
      const ok = () => {
        const v = $("qi").value.trim()
        if (!v) return $("qi").focus()
        marca()
        if (d.d === "nom") esen().n = v
        else {
          const q = { k: seq++, n: v, p: [] }
          Q.push(q)
          esN = q.k
          nl = 0
        }
        cambio()
        if (!$("capas").hidden) capas()
      }
      $("qo").onclick = ok
      $("qi").onkeydown = (x) => {
        if (x.key === "Enter") ok()
      }
    }
  })
  for (const [i, k] of [
    ["tP", "P"],
    ["tY", "Y"],
    ["tQ", "Q"],
    ["tX", "X"],
    ["tT", "T"],
    ["tA", "A"],
    ["tU", "U"],
    ["tR9", "R"],
  ])
    $(i).onclick = () => {
      finDib()
      if (k === "R") rs = null
      pest = k
      if (k !== "Q" && esN) esN = 0
      if (k === "Q" && esc3) dos()
      elegir(null)
      auxiliar()
      $("ban").scrollTop = $("ban").scrollLeft = 0
      pinta()
      if (esc3) arma3()
    }
  // ===== 3D
  let T = null,
    R3 = null,
    cam3 = null,
    esce = null,
    gr = null,
    ob = { a: -0.45, e: 0.62, d: 560, x: 0, y: 16, z: 14 },
    c3 = false
  const tres = () =>
    T
      ? Promise.resolve(T)
      : new Promise((s, n) => {
          const e = document.createElement("script")
          e.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
          e.onload = () => s((T = window.THREE))
          e.onerror = () => n(Error())
          document.head.append(e)
        })
  async function treD() {
    finDib()
    if (esN) verEsc(0)
    avisar("Armando el 3D…")
    try {
      await tres()
      if (!R3) {
        R3 = new T.WebGLRenderer({ antialias: true })
        R3.setPixelRatio(Math.min(2, devicePixelRatio || 1))
        $("tresd").append(R3.domElement)
        cam3 = new T.PerspectiveCamera(38, 1, 1, 6000)
        esce = new T.Scene()
        esce.background = new T.Color(K3("#0d0e13", "#eceef2"))
      }
    } catch (e) {
      return avisar("Este navegador no pudo abrir la vista 3D.")
    }
    esc3 = true
    $("tresd").hidden = $("nvG").hidden = false
    $("svg").style.visibility = "hidden"
    $("pisos").style.display = ""
    $("osm").style.display = "none"
    marcaD()
    nodo = null
    $("pet").hidden = true
    tam3()
    arma3()
    $("aviso").classList.remove("ver")
  }
  function dos() {
    esc3 = false
    $("tresd").hidden = $("nvG").hidden = true
    $("svg").style.visibility = ""
    marcaD()
    pinta()
  }
  const marcaD = () => {
    let c = false
    try {
      c = cv != null
    } catch (e) {}
    const d = esc3 && !c
    $("d2").classList.toggle("on", !esc3)
    $("d3").classList.toggle(
      "on",
      d &&
        (() => {
          try {
            return t3 !== "p"
          } catch (e) {
            return true
          }
        })(),
    )
    $("dp").classList.toggle(
      "on",
      d &&
        (() => {
          try {
            return t3 === "p"
          } catch (e) {
            return false
          }
        })(),
    )
    $("dc").classList.toggle("on", c)
    $("d2").ariaPressed = !esc3
    $("d3").ariaPressed = d
    $("dc").ariaPressed = c
  }
  $("d2").onclick = dos
  $("d3").onclick = treD
  // el botón dice si se ve un solo nivel o están separados
  function pinN3() {
    const t = (solo3 ? nom(nl) : "Niveles") + (+$("rs").value ? ", separados" : ""),
      b = $("gN").querySelector("b")
    if (b.textContent !== t) b.textContent = t
  }
  $("rs").oninput = () => (pinN3(), arma3())
  function tam3() {
    if (!R3) return
    R3.setSize(W, A)
    cam3.aspect = W / A
    cam3.updateProjectionMatrix()
    dib3()
  }
  const dib3 = () => {
      if (!c3) {
        c3 = true
        requestAnimationFrame(() => {
          c3 = false
          cuadro3()
        })
      }
    },
    cuadro3 = () => {
      if (!esc3) return
      if (enC()) return cuadroC()
      $("cs").innerHTML = ""
      cuadroE()
    },
    zoom3 = (f) => {
      if (enC()) return zoomC(1 / f)
      if (esPe()) return camina(f < 1 ? 4 : -4, 0)
      esK = null
      aleja(ob.d * f)
      dib3()
    },
    // mirando de costado, acercarse conserva la altura de la cámara: así se entra debajo de una tribuna
    aleja = (d) => {
      const n = Math.max(6, Math.min(1600, d))
      // en el tope, sigue avanzando
      if (d < n && ob.e < 0.35 && !C3.ax) {
        ob.x -= Math.sin(ob.a) * (n - d)
        ob.z -= Math.cos(ob.a) * (n - d)
      }
      if (ob.e < 0.35 && !C3.ax) ob.y = Math.max(0.3, Math.min(80, ob.y + Math.sin(ob.e) * (ob.d - n)))
      ob.d = n
    },
    // lo más bajo que llega: 30 cm sobre el ±0,00
    bajo3 = () => (C3.ax ? 0.03 : Math.max(-1.4, Math.asin(Math.max(-1, Math.min(1, (0.3 - ob.y) / ob.d)))))
  const alt = (l) => cota(l) + l * +$("rs").value
  const cir3 = (p) => {
    const c = Math.cos((p.g * PI) / 180),
      n = Math.sin((p.g * PI) / 180)
    let q
    if (p.f === "s") q = locA(p)
    else if (p.f === "a" || p.f === "g") q = muG(p, 6)
    else {
      const [a, b] = medio(p)
      q =
        p.f === "r"
          ? p.vs
            ? locR(p, a, b)
            : [
                [-a, -b],
                [a, -b],
                [a, b],
                [-a, b],
              ]
          : Array.from({ length: 48 }, (_, i) => [Math.cos((i / 24) * PI) * a, Math.sin((i / 24) * PI) * b])
    }
    return q.map((u) => [p.x + u[0] * c - u[1] * n, p.y + u[0] * n + u[1] * c])
  }
  function prisma(q, y, h, col, op, d) {
    const f = new T.Shape(q.map((p) => new T.Vector2(p[0], p[1]))),
      g = new T.ExtrudeGeometry(f, { depth: h, bevelEnabled: false })
    g.rotateX(PI / 2)
    g.translate(0, y + h, 0)
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false }))
    m.userData = d || {}
    gr.add(m)
    linea([...q, q[0]], y + h, col, Math.min(1, op * 2.2))
    linea([...q, q[0]], y, col, op)
    return m
  }
  function linea(q, y, col, op = 1) {
    const g = new T.BufferGeometry().setFromPoints(q.map((p) => new T.Vector3(p[0], p.length > 2 ? p[2] : y, p[1])))
    gr.add(new T.Line(g, new T.LineBasicMaterial({ color: col, transparent: true, opacity: op })))
  }
  function tubo(q, r, col, op, d, pu) {
    for (let i = 1; i < q.length; i++) {
      const a = new T.Vector3(q[i - 1][0], q[i - 1][2], q[i - 1][1]),
        b = new T.Vector3(q[i][0], q[i][2], q[i][1]),
        v = b.clone().sub(a),
        L = v.length()
      if (L < 0.01) continue
      const m = new T.Mesh(new T.CylinderGeometry(r, r, L, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op }))
      m.position.copy(a.add(b).multiplyScalar(0.5))
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
      m.userData = d
      gr.add(m)
      if (pu && (i === q.length - 1 || (pu === 2 && i === 1))) {
        const at = i === q.length - 1 && !(pu === 2 && q._x) ? b : null
        for (const f of [i === q.length - 1 ? 1 : 0, pu === 2 && i === 1 ? -1 : 0])
          if (f) {
            const c = new T.Mesh(new T.ConeGeometry(r * 3.2, r * 7, 14), m.material)
            c.position.copy(f > 0 ? b : new T.Vector3(q[0][0], q[0][2], q[0][1]))
            c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().multiplyScalar(f))
            c.userData = d
            gr.add(c)
          }
      }
    }
  }
  function rotulo(s, x, y, z, col, al = 7) {
    const c = document.createElement("canvas"),
      k = c.getContext("2d"),
      f = "600 44px Poppins,sans-serif"
    k.font = f
    c.width = k.measureText(s).width + 20
    c.height = 60
    k.font = f
    k.fillStyle = col
    k.textBaseline = "middle"
    k.fillText(s, 10, 31)
    const p = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }))
    p.scale.set((al * c.width) / 60, al, 1)
    p.position.set(x, y, z)
    gr.add(p)
  }
  const tono = (c) => ({ futbol: "#e58be0", auto: "#f0e76a", evento: "#f2ac2b", deporte: "#2ed0c0", social: "#5aa2f0", servicio: "#c9936c", aire: "#86cf5c" })[c]
  function arma3() {
    if (!T || !esce) return
    if (gr) {
      esce.remove(gr)
      gr.traverse((o) => {
        if (o.geometry && !o.userData.fijo) o.geometry.dispose()
        if (o.material) {
          if (o.material.map && !o.userData.fijo) o.material.map.dispose()
          o.material.dispose()
        }
      })
    }
    gr = new T.Group()
    esce.add(gr)
    const mz = G.mz.slice(0, -1)
    for (const p of G.ve.filter((q) => Math.abs(q[0][0]) < 520 && Math.abs(q[0][1]) < 430)) linea([...p, p[0]], 0, K3("#4a4d5c", "#a3a7b5"), 0.7)
    gr.userData.nv = gr.children.length
    for (let l = N[0]; l <= N[1]; l++) {
      const y = alt(l),
        on = l === nl
      if ((enC() && zEx) || !trz(l)) continue
      // planos de nivel apagados: queda solo el límite sobre el terreno
      if (zEx && UI.n3 === false) {
        if (!l && CA.lim) linea(G.mz, y, K3("#6d7390", "#8d93a8"), 0.55)
        continue
      }
      const f = new T.Shape(mz.map((p) => new T.Vector2(p[0], p[1]))),
        g = new T.ShapeGeometry(f)
      g.rotateX(PI / 2)
      g.translate(0, y, 0)
      gr.add(
        new T.Mesh(
          g,
          new T.MeshBasicMaterial({ color: on ? K3("#ff3b46", "#E20613") : K3("#7f8bb0", "#5b6485"), transparent: true, opacity: on ? 0.09 : 0.035, side: T.DoubleSide, depthWrite: false }),
        ),
      )
      if (CA.lim || on) linea(G.mz, y, on ? K3("#ff3b46", "#E20613") : K3("#6d7390", "#8d93a8"), on ? 1 : 0.55)
      if (on || +$("rs").value > 3) rotulo(nom(l) + "  " + cotaT(l), -172, y + 4, -92, on ? K3("#ff6b74", "#c00510") : K3("#a9aec4", "#5d6377"), on ? 9 : 7)
    }
    gr.userData.n0 = gr.children.length
    bloques3()
    gr.userData.n1 = gr.userData.n2 = gr.children.length
    if (CA.sd) return dib3()
    if (exiV()) for (const p of G.ex) for (const r of p) if (verD() || !enD(r)) linea([...r, r[0]], 0.05, K3("#5b5f72", "#9da2b3"), 0.6)
    gr.userData.n2 = gr.children.length
    for (const p of P) {
      const l = lp(p),
        on = l === nl
      if (!trz(l) && !cA()) continue
      const s = p.k === sel || ms.has(p.k)
      masa(
        p,
        alt(l) + dzP(p) + (subC(p) || (cA() ? 0 : zEx)),
        p.e === CANCHA ? K3("#c9cbd6", "#8f95a6") : col3(p.e),
        s ? 0.86 : (on ? 0.62 : 0.4) * (hi ? (enHi(p) ? 1.4 : 0.22) : 1),
        { p: p.k },
        s,
      )
    }
    if (CA.sim)
      for (const y of Y) {
        const o = SI[y.t],
          c =
            y.k === si || ms.has(y.k) ? K3("#ffffff", "#141418") : !osc() ? o.c : { "#E20613": "#ff4a55", "#1f6fd1": "#58a6ff", "#e07b00": "#ffa436", "#7a3fc4": "#b98cff", "#0c8f7e": "#33e0c8" }[o.c],
          d = { y: y.k },
          r = o.w / 8
        if (!cA() && !hayT(y.a, y.b)) continue
        const g0 = gr.children.length
        if (o.q) {
          const e = esqY(y).map((p) => aM(y, p))
          prisma(e, alt(y.a), alt(y.b) - alt(y.a) + 3.2, c, 0.3, d)
          for (let l = y.a; l <= y.b; l++) {
            linea([e[0], e[2]], alt(l) + 0.1, c, 0.9)
            linea([e[1], e[3]], alt(l) + 0.1, c, 0.9)
          }
        } else if (y.e) solidoY(y, c, 1, d)
        else if (o.v && y.b > y.a) {
          const L = largo(y.p)
          let u = 0
          const q = y.p.map((p, i) => {
            if (i) u += Math.hypot(p[0] - y.p[i - 1][0], p[1] - y.p[i - 1][1])
            return [p[0], p[1], alt(y.a) + ((alt(y.b) - alt(y.a)) * u) / L + 0.5]
          })
          tubo(q, Math.max(0.5, r), c, 1, d, 1)
        } else
          for (let l = y.a; l <= y.b; l++)
            tubo(
              y.p.map((p) => [p[0], p[1], alt(l) + 1]),
              r,
              c,
              l === nl ? 1 : 0.45,
              d,
              o.f,
            )
        if (y.dz) gr.children.slice(g0).forEach((m) => (m.position.y += y.dz))
      }
    ruta3()
    dib3()
  }
  let toca3
  {
    const D3 = $("tresd"),
      q = new Map()
    let mo = 0,
      di = 0
    D3.onpointerdown = (e) => {
      q.set(e.pointerId, [e.clientX, e.clientY])
      D3.setPointerCapture(e.pointerId)
      mo = 0
      di = 0
      const b = D3.getBoundingClientRect()
      rec3 = mv && q.size === 1 && e.button === 0 ? [e.clientX - b.left, e.clientY - b.top] : null
      rp = null
      if (q.size > 1) caja0()
    }
    D3.onpointermove = (e) => {
      const a = q.get(e.pointerId)
      if (!a) return
      const x = e.clientX - a[0],
        y = e.clientY - a[1]
      mo += Math.abs(x) + Math.abs(y)
      q.set(e.pointerId, [e.clientX, e.clientY])
      if (rec3 && q.size === 1) {
        if (mo > 6) {
          const b = D3.getBoundingClientRect()
          caja0(rec3, (rp = [e.clientX - b.left, e.clientY - b.top]))
        }
        return
      }
      const panP = (x, y) => {
        const k = (ob.d / A) * 2 * tanV(C3.fa)
        esK = null
        ob.x -= (Math.cos(ob.a) * x + Math.sin(ob.a) * y) * k
        ob.z -= (-Math.sin(ob.a) * x + Math.cos(ob.a) * y) * k
      },
        // de costado, arrastrar hacia arriba o abajo sube o baja la cámara
        pan = (x, y) => {
          if (ob.e >= 0.35 || C3.ax) return panP(x, y)
          panP(x, 0)
          ob.y = Math.max(0.3, Math.min(80, ob.y + (ob.d / A) * 2 * tanV(C3.fa) * y))
        }
      if (q.size === 2) {
        const [m, n] = [...q.values()],
          d = Math.hypot(m[0] - n[0], m[1] - n[1])
        if (di) aleja((ob.d * di) / d)
        di = d
        pan(x / 2, y / 2)
      } else if (e.shiftKey || e.buttons === 2) pan(x, y)
      else {
        esK = null
        ob.a -= x * 0.006
        ob.e = Math.max(bajo3(), Math.min(1.5707, ob.e + y * 0.005))
      }
      dib3()
    }
    D3.onpointerup = D3.onpointercancel = (e) => {
      const a0 = rec3,
        b0 = rp
      if (q.size === 1 && a0 && b0 && mo > 6) {
        q.delete(e.pointerId)
        rec3 = rp = null
        caja0()
        if (e.type === "pointerup") enCaja(a0, b0)
        return
      }
      if (!q.delete(e.pointerId) || q.size || mo > 6 || e.type !== "pointerup") return
      toca3(e)
    }
    toca3 = (e) => {
      const b = D3.getBoundingClientRect(),
        r = new T.Raycaster()
      r.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam3)
      const h = cA()
        ? chocaC(r, tocables())[0]
        : r.intersectObjects(gr.children.filter((o) => o.isMesh && (o.userData.p || o.userData.y)))[0] ||
          r.intersectObjects(gr.children.filter((o) => o.isMesh && o.userData.x && !SUELO.includes(o.userData.x)))[0]
      if (!h) {
        if (!mv && !e.shiftKey) elegir(null)
      } else if ((e.shiftKey || mv) && modo === "ed") {
        const u = h.object.userData
        alterna(u.p || u.y || u.x)
      } else if (h.object.userData.x) elegirS("x" + h.object.userData.x)
      else if (h.object.userData.p) {
        const p = pz(h.object.userData.p)
        nl = lp(p)
        elegir(p.k)
      } else {
        const y = Y.find((v) => v.k === h.object.userData.y)
        if (nl < y.a || nl > y.b) nl = y.a
        elegirS("y" + y.k)
      }
      auxiliar()
      arma3()
    }
    D3.oncontextmenu = (e) => e.preventDefault()
    D3.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault()
        zoom3(Math.exp(e.deltaY * 0.0012))
      },
      { passive: false },
    )
  }
  marcaD()

  // ===== preferencias de vista: textos y bloqueo general
  let solo3 = false
  const UI = Object.assign(
      { tx: "auto", fj: false, pn: innerWidth <= 820, tz: "t", ti: 0.5 },
      (() => {
        try {
          return JSON.parse(localStorage.getItem("mesa-ui"))
        } catch (e) {
          return null
        }
      })() || {},
    ),
    // qué niveles se ven además del que se trabaja: "t" todos, "n" ninguno o una lista elegida
    trE = () => Array.isArray(UI.tz),
    // en 3D se ven todos, sin importar el trazado de la planta; uno solo si se elige. Exportar (zEx en cero) lleva siempre todos
    trz = (l) => l === nl || !zEx || (esc3 ? !solo3 || t3 === "p" : UI.tz === "t" || (trE() && UI.tz.includes(l))),
    hayT = (a, b) => {
      for (let l = a; l <= b; l++) if (trz(l)) return true
      return false
    },
    guardaUI = () => {
      try {
        localStorage.setItem("mesa-ui", JSON.stringify(UI))
      } catch (e) {}
    }
  // ===== color: el sector da la familia, la función da el tono
  const BH = { futbol: [270, 24, 60], auto: [195, 18, 30], evento: [38, 78, 16], deporte: [176, 60, 15], social: [212, 56, 20], servicio: [25, 34, 14], aire: [100, 44, 22] },
    TN = {}
  for (const id in SU) {
    if (SU[id].se) continue
    const u = SU[id],
      n = u.f.length
    ;[...u.f]
      .sort((a, b) => b[1] - a[1])
      .forEach((f, i) => {
        const [h, s, w] = BH[E[f[2]].c],
          t = n > 1 ? i / (n - 1) : 0
        TN[f[2]] = [(h + ((i % 3) - 1) * w + 360) % 360, s, Math.round(30 + t * 46)]
      })
  }
  TN[CANCHA] = null
  const hs = (h, s, l) => `hsl(${h}, ${s}%, ${l}%)`,
    colE = (e) => (TN[e] ? hs(...TN[e]) : COL[E[e].c][0]),
    txE = (e) => (TN[e] && TN[e][2] > 54 ? "#17171a" : "#fff"),
    col3 = (e) => (!osc() ? hexC(colE(e)) : TN[e] ? hs(TN[e][0], Math.min(90, TN[e][1] + 10), Math.min(86, TN[e][2] + 24)) : tono(E[e].c))
  // ===== medidas
  const dims = (p) => {
    if (p.f === "s") {
      const R = rExt(p)
      return [R - p.ri, (rad(p.an) * (p.ri + R)) / 2]
    }
    if (p.f === "a" || p.f === "g") {
      const m = muG(p),
        x = m.map((q) => q[0]),
        y = m.map((q) => q[1])
      return [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]
    }
    const [a, b] = medio(p)
    return [2 * a, 2 * b]
  }
  function pone(p, i, v) {
    const c = p.f === "e" ? PI / 4 : 1
    if (p.f === "a" || p.f === "g") {
      const d = dims(p),
        k = i ? d[1] / v : v / d[0]
      p.pts = p.pts.map((q) => [q[0] * k, q[1] / k])
      epT(p, k, 1 / k, 0, 0)
    } else p.w = i ? p.m / (c * v * v) : (c * v * v) / p.m
  }
  // cambia los m² y respeta la medida fija
  function conM(p, m) {
    const d = p.fm != null && p.f !== "c" ? dims(p)[p.fm] : 0
    p.m = m
    if (p.f === "a") p.pts = aM2(p.pts, m)
    if (p.f === "g") {
      const k = Math.sqrt(m / area(p.pts))
      p.pts = escala(p.pts, k)
      epT(p, k, k, 0, 0)
    }
    if (d) pone(p, p.fm, d)
  }
  const ejes = (p) => {
      const d = dims(p)
      return d[1] > d[0] + 0.005 ? [1, 0] : [0, 1]
    },
    NM = { r: ["Largo", "Ancho"], e: ["Diámetro mayor", "Diámetro menor"], a: ["Largo total", "Ancho total"], g: ["Largo total", "Ancho total"] },
    medTx = (p) => {
      if (p.ce) return `R ${n2(p.ri)} y ${n2(p.ce.r)} m, ${gr2(p.an)}°, fondo ${n2(ceD(p, -rad(p.an) / 2))} a ${n2(ceD(p, rad(p.an) / 2))} m`
      if (p.f === "s")
        return `R ${n2(p.ri)} m, ${gr2(p.an)}°, fondo ${
          p.vs
            ? extV(p)
                .map((e) => n2(e.d))
                .join(" a ")
            : n2(rExt(p) - p.ri)
        } m`
      if (p.vs && p.f === "r")
        return (
          n2(ejeV(p).L) +
          " m, fondo " +
          extV(p)
            .map((e) => n2(e.d))
            .join(" a ") +
          " m"
        )
      if (p.f === "c") return "Ø " + n2(dims(p)[0]) + " m"
      const d = dims(p),
        x = ejes(p)
      return n2(d[x[0]]) + " × " + n2(d[x[1]]) + " m"
    },
    MQ = matchMedia("(min-width:1181px)")
  MQ.onchange = () => {
    if (pest === "T") auxiliar()
  }
  const num = (t) => {
    const s = t.trim().replace(/\s|m/g, "")
    return parseFloat(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s)
  }
  function medidas(p) {
    if (p.f === "s") return medidasA(p)
    if (p.f === "c")
      return `<div class="num"><label for="iL">Diámetro (m)<input id="iL" inputmode="decimal" value="${n2(dims(p)[0])}"></label></div><p class="s">En el círculo, el diámetro cambia los m².</p>`
    const d = dims(p),
      x = ejes(p),
      n = NM[p.f]
    return `<div class="num">${x.map((i, j) => `<div><label for="iL${j}">${n[j]} (m)<input id="iL${j}" data-ej="${i}" inputmode="decimal" value="${n2(d[i])}"></label><button data-fm="${i}" class="fj${p.fm === i || p.fm === 2 ? " on" : ""}" aria-pressed="${p.fm === i || p.fm === 2}">${p.fm === i || p.fm === 2 ? "Fijo" : "Fijar"}</button></div>`).join("")}</div><p class="s">${p.fm === 2 ? "Las dos están fijas: los m² tampoco cambian." : p.fm != null ? "La medida fija no cambia. Si cambiás la otra, cambian los m²." : "Escribí una medida y la otra se ajusta sola."} El cuadrado rojo del plano queda quieto; se elige en Giro.</p>`
  }
  function refMed(p) {
    const d = dims(p)
    if (p.f === "s")
      for (const [k, v] of [
        ["r", p.ri],
        ["a", p.an],
        ["f", rExt(p) - p.ri],
      ])
        if ($("iS" + k) && document.activeElement !== $("iS" + k)) $("iS" + k).value = n2(v)
    if ($("rpl")) $("rpl").textContent = FO[p.f] + ", " + medTx(p)
    if ($("rvo")) {
      $("rvo").textContent = volTx(p)
      $("vs").innerHTML = corte(p)
      if ($("vn")) $("vn").textContent = volNota(p)
    }
    if ($("iL")) $("iL").value = n2(d[0])
    for (const i of [0, 1]) if ($("iL" + i)) $("iL" + i).value = n2(d[+$("iL" + i).dataset.ej])
  }
  const CAN = (c) =>
      `<svg class="can" viewBox="0 0 20 20" aria-hidden="true"><path d="${c ? "M6 9V6.5a4 4 0 0 1 8 0V9" : "M6 9V6.5a4 4 0 0 1 7.6-1.7"}" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="9" width="12" height="8.5" rx="2" fill="currentColor"/></svg>`,
    OJO = (c) =>
      `<svg class="can" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5h12M10 5v11" fill="none" stroke="currentColor" stroke-width="2.4"/>${c ? "" : '<path d="M3 17L17 3" stroke="currentColor" stroke-width="2"/>'}</svg>`
  function oyeFicha(p) {
    const f = $("ficha"),
      lim = (v, p) => Math.max(0.3, Math.min(p.m / 0.3, v))
    if ($("iL"))
      $("iL").onchange = (x) => {
        const v = num(x.target.value)
        if (v > 0) {
          marca()
          if (cantidad(p, (PI * v * v) / 4)) avisar("No queda más superficie de este espacio.")
        }
        cambio()
      }
    for (const i of [0, 1])
      if ($("iL" + i))
        $("iL" + i).onchange = (x) => {
          const v = num(x.target.value),
            e = +x.target.dataset.ej
          if (v > 0) {
            marca()
            const f = p.fm,
              o = 1 - e
            if (f === 2) p.fm = o
            else if (f === e) delete p.fm
            const r = estira(p, e, v)
            if (r) avisar(AVF[r])
            p.fm = f == null || f === e ? e : f
          }
          cambio()
        }
    f.querySelectorAll("#iL,#iL0,#iL1").forEach((x) => {
      x.onfocus = () => x.select()
      x.onkeydown = (e) => {
        if (e.key === "Enter") x.blur()
      }
    })
    f.querySelectorAll("[data-fm]").forEach(
      (x) =>
        (x.onclick = () => {
          marca()
          const e = +x.dataset.fm
          if (p.fm == null) p.fm = e
          else if (p.fm === 2) p.fm = 1 - e
          else if (p.fm === e) delete p.fm
          else p.fm = 2
          cambio()
        }),
    )
    $("tx1").onchange = (x) => {
      marca()
      const v = x.target.value
      if (v === "") delete p.t
      else p.t = +v
      cambio()
    }
    $("fK").onclick = () => {
      marca()
      p.lk ? delete p.lk : (p.lk = 1)
      cambio()
      avisar(p.lk ? "Bloqueado en su lugar." : "Se puede mover.")
    }
    if ($("fT"))
      $("fT").onclick = () => {
        marca()
        delete p.tx
        cambio()
      }
    $("fG").onclick = () => {
      const id = E[p.e].u.s.id
      pest = "T"
      if (hi && hi.t === "s" && hi.id === id) hi = null
      sel = null
      resaltar({ t: "s", id })
    }
  }
  // ===== resaltado de un sector o subsector entero
  let hi = null
  const enHi = (p) => !!hi && (hi.t === "s" ? E[p.e].u.s.id === hi.id : hi.t === "u" ? E[p.e].u.id === hi.id : p.e === hi.id),
    nomHi = () => (hi.t === "s" ? PR.p.find((s) => s.id === hi.id).n : hi.t === "u" ? SU[hi.id].n : E[hi.id].n)
  function resaltar(h) {
    if (mv) modoVarias(false)
    ms.clear()
    if (CA.sd) CA.sd = false
    hi = h && hi && hi.t === h.t && hi.id === h.id ? null : h
    const p = typeof sel === "number" && pz(sel)
    if (!p || !enHi(p)) sel = null
    si = pa = xb = nodo = null
    if (hi) {
      if (esN) verEsc(0)
      const g = P.filter(enHi)
      if (!g.length) {
        avisar("De este sector todavía no hay nada en la mesa de trabajo.")
      } else if (!g.some((q) => lp(q) === nl)) nl = lp(g[0])
    }
    ficha()
    auxiliar()
    pinta()
    if (esc3) arma3()
    if (hi) requestAnimationFrame(() => hi && acercarHi())
  }
  const acercarHi = () => acercarG(P.filter(enHi))
  function acercarG(gg) {
    const q = gg.flatMap(cir3)
    if (!q.length) return
    const k = caja(q),
      w = k[2] - k[0] + 20,
      h = k[3] - k[1] + 20
    if (esPe()) return encara((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, 8)
    if (esc3) {
      ob.x = (k[0] + k[2]) / 2
      ob.z = (k[1] + k[3]) / 2
      ob.d = Math.max(90, (w + h) * 1.3)
      return dib3()
    }
    ver((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, Math.max(0.5, Math.min(20, 0.72 * Math.min(W / w, A / h))))
  }
  // ===== textos de las piezas
  let LB = {},
    lbK = "",
    lbH = ""
  function rotulos(ord, z) {
    if (UI.tx === "no" || CA.sd || esN || esA() !== "M") {
      LB = {}
      lbK = ""
      return ""
    }
    const an0 = (p) => p.t !== 0 && (hi ? enHi(p) && trz(lp(p)) : lp(p) === nl)
    const vis = ord.filter(an0),
      key = rv.toFixed(3) + "|" + z.toFixed(3) + UI.tx + nl + JSON.stringify(hi) + modo + JSON.stringify(vis)
    if (key === lbK) return lbH
    lbK = key
    LB = {}
    let h = "",
      fu = ""
    const pu = [],
      col = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1],
      cj = vis.map((p) => caja(cir3(p).map((q) => gV(q[0], q[1]))).map((v) => v * z))
    if (!hi && z < 0.4) return (lbH = "")
    vis.forEach((p, i) => {
      // en una forma con hueco o en L, el texto va donde más lugar hay
      const c9 = p.am && AM[p.am] && AM[p.am].ct,
        [a, b] = c9 ? [c9[2] * 1.25, c9[2] * 0.95] : medio(p),
        n = nomP(p).replace(/(\d) m\b/, "$1\u00a0m"),
        ca = Math.abs(Math.cos(((p.g + rv) * PI) / 180)),
        sa = Math.abs(Math.sin(((p.g + rv) * PI) / 180)),
        an = (a * ca + b * sa) * z * 1.62,
        al = (a * sa + b * ca) * z * 1.5,
        fs = Math.max(13, Math.min(20, an / 9)),
        ls = partes(n, an, fs),
        lar = Math.max(...ls.map((s) => s.length)) * fs * 0.58,
        en = !(lar > an * 1.12 || ls.length * fs * 1.15 > al) && lp(p) === nl && Math.max(a, b) / Math.min(a, b) < 8
      let dx = 0,
        dy = 0
      if (p.tx) {
        dx = p.tx[0]
        dy = p.tx[1]
      } else if (c9) [dx, dy] = ((q) => [q[0] - p.x, q[1] - p.y])(rot([p.x + c9[0], p.y + c9[1]], [p.x, p.y], p.g))
      const dn = en && (!p.tx || dentro([p.x + dx, p.y + dy], cir3(p)))
      if (dn) {
        const mm = (ls.length + 1) * fs * 1.15 < al,
          k = ls.length + (mm ? 1 : 0),
          y0 = -(k / 2 - 0.8) * fs * 1.15,
          ce = gV(p.x + dx, p.y + dy),
          X = ce[0] * z,
          Y0 = ce[1] * z,
          r = [X - lar / 2, Y0 - k * fs * 0.6, X + lar / 2, Y0 + k * fs * 0.6]
        pu.push(r)
        LB[p.k] = { x: p.x + dx, y: p.y + dy, al: (k * fs * 1.15) / z, dn: 1 }
        h += `<text transform="translate(${ce[0]} ${ce[1]})" font-size="${fs / z}" style="fill:${txE(p.e)}">${ls.map((s, j) => `<tspan x="0" y="${(y0 + j * fs * 1.15) / z}">${esc(s)}</tspan>`).join("")}${mm ? `<tspan x="0" y="${(y0 + ls.length * fs * 1.15) / z}" style="font-weight:400">${n2(p.m)} m²</tspan>` : ""}</text>`
      } else if (p.tx || p.t === 1 || UI.tx === "todos" || hi) p._ = i
    })
    const af = vis.filter((p) => p._ !== undefined).sort((a, b) => (b.tx ? 1 : 0) - (a.tx ? 1 : 0) || b.m - a.m)
    for (const p of af) {
      const i = p._
      delete p._
      const ls = partes(nomP(p).replace(/(\d) m\b/, "$1\u00a0m"), 128, 13)
      ls.push(n2(p.m) + " m²" + (lp(p) !== nl ? " · " + noc(lp(p)) : ""))
      const w = Math.max(...ls.map((s) => s.length)) * 7.5 + 10,
        al = ls.length * 16 + 6,
        [X, Y0] = gV(p.x * z, p.y * z)
      let c = null
      if (p.tx) c = gV((p.x + p.tx[0]) * z, (p.y + p.tx[1]) * z)
      else {
        const [a, b] = medio(p),
          R = Math.min(a, b) * z
        let mj = 1e9
        for (const d of [10, 26, 48, 76, 110, 150, 200]) {
          for (let t = 0; t < 16; t++) {
            const g = (t * PI) / 8 - PI / 4,
              ux = Math.cos(g),
              uy = Math.sin(g),
              x = X + ux * (R + d + w / 2),
              y = Y0 + uy * (R + d + al / 2),
              r = [x - w / 2, y - al / 2, x + w / 2, y + al / 2]
            let s = d
            for (const q of pu) if (col(r, q)) s += 900
            for (let j = 0; j < cj.length; j++) if (j !== i && col(r, cj[j])) s += 24
            if (s < mj) {
              mj = s
              c = [x, y]
            }
          }
          if (mj < d + 20) break
        }
      }
      const r = [c[0] - w / 2, c[1] - al / 2, c[0] + w / 2, c[1] + al / 2]
      pu.push(r)
      {
        const w0 = iV(c[0] / z, c[1] / z)
        LB[p.k] = { x: w0[0], y: w0[1], al: al / z }
      }
      const q = [Math.max(r[0], Math.min(r[2], X)), Math.max(r[1], Math.min(r[3], Y0))],
        fuera = q[0] !== X || q[1] !== Y0
      if (fuera)
        fu += `<path d="M${X / z} ${Y0 / z}L${q[0] / z} ${q[1] / z}" style="stroke:var(--ink)" stroke-width="1.3" ${NV}/><circle cx="${X / z}" cy="${Y0 / z}" r="${3 / z}" style="fill:var(--ink);stroke:var(--bg)" stroke-width="1" ${NV}/>`
      h += `<g class="tl" data-tl="${p.k}"><rect x="${r[0] / z}" y="${r[1] / z}" width="${w / z}" height="${al / z}" rx="${5 / z}" style="fill:var(--bg);stroke:${colE(p.e)}" fill-opacity=".9" stroke-width="1.6" ${NV}/><text font-size="${13 / z}" style="fill:var(--ink)">${ls.map((s, j) => `<tspan x="${c[0] / z}" y="${(r[1] + 16 + j * 16) / z}" ${j === ls.length - 1 ? 'font-weight="400"' : ""}>${esc(s)}</tspan>`).join("")}</text></g>`
    }
    return (lbH = rv ? `<g class="der" transform="rotate(${-rv})">${fu + h}</g>` : fu + h)
  }
  // ===== tabla de lo dispuesto
  const chip = (e) => `<i class="ch" style="background:${colE(e)}"></i>`,
    puestoU = (u) => P.reduce((a, p) => a + (E[p.e].u === u ? p.m : 0), 0)
  const TXO = (v) =>
      [
        ["auto", "Los que entran"],
        ["todos", "Todos"],
        ["no", "Ninguno"],
      ]
        .map((o) => `<option value="${o[0]}" ${v === o[0] ? "selected" : ""}>${o[1]}</option>`)
        .join(""),
    ponTx = (v) => {
      UI.tx = v
      guardaUI()
      if (!$("capas").hidden) capas()
      if (pest === "T") auxiliar()
      ficha()
      pinta()
    }
  const TP = ["SECTOR", "SUB SECTOR", "FUNCIÓN", "NIVEL", "FORMA", "LARGO O DIÁMETRO (m)", "ANCHO (m)", "SUP. (m²)", "SUP. PROGRAMA (m²)", "BLOQUEADO", "VOLUMEN", "ALTO O ESPESOR (m)", "ÁNGULO (°)"]
  let filasP = () =>
      PR.p.flatMap((s) =>
        uds(s).flatMap((u) =>
          P.filter((p) => E[p.e].u === u).map((p) => {
            const d = dims(p).sort((a, b) => b - a)
            return [
              s.n,
              u.se ? "Todos los subsectores" : u.n,
              E[p.e].f ? E[p.e].n : "Todas las funciones",
              nom(lp(p)),
              FO[p.f],
              r2(d[0]),
              r2(d[1]),
              p.m,
              E[p.e].m,
              p.lk ? "Sí" : "No",
              VN[vlm(p).t],
              vlm(p).h,
              p.vs && vlm(p).a ? r2(vlm(p).a) + " a " + r2(p.vs.a) : vlm(p).a || "",
            ]
          }),
        ),
      )
  {
    // en el Excel: el nombre del ambiente calcado y, al final, lo que no tiene lugar en el programa
    const f0 = filasP
    filasP = () => [
      ...f0(),
      ...P.filter((p) => E[p.e].sx).map((p) => {
        const d = dims(p).sort((a, b) => b - a)
        return ["Existente sin lugar en el programa", p.e, nomP(p), nom(lp(p)), FO[p.f], r2(d[0]), r2(d[1]), p.m, 0, "Sí", VN[vlm(p).t], vlm(p).h, ""]
      }),
    ]
  }
  $("ban").addEventListener("click", (e) => {
    const b = e.target.closest("button")
    if (!b || pest !== "T") return
    const d = b.dataset
    if (d.hi) {
      const [t, id] = d.hi.split("|")
      resaltar({ t, id })
    }
  })
  // ===== bloqueo general
  const quieta = (p) => UI.fj || !!p.lk || !!p.am
  function pintaFj() {
    const b = $("bF")
    b.classList.toggle("on", UI.fj)
    b.ariaPressed = UI.fj
    b.innerHTML = CAN(UI.fj) + `<span>${UI.fj ? "Todo bloqueado" : "Bloquear todo"}</span>`
    b.title = UI.fj ? "Desbloquear: volver a mover piezas" : "Bloquear todo: arrastrar solo desplaza el plano"
    b.ariaLabel = UI.fj ? "Todo bloqueado. Desbloquear" : "Bloquear todo"
    $("gH").querySelector("b").textContent = UI.fj ? "Todo bloqueado" : "Herramientas"
    $("gH").classList.toggle("fjo", UI.fj)
    document.body.classList.toggle("fj", UI.fj)
  }
  $("bF").onclick = () => {
    UI.fj = !UI.fj
    guardaUI()
    pintaFj()
    pinta()
    avisar(UI.fj ? "Todo bloqueado: arrastrar desplaza el plano." : "Las piezas se pueden mover.")
  }
  // ===== ficha por capas: cada tema muestra su valor y se abre al tocarlo
  const TODO = false
  let ab = null
  const acc = (k, t, r, c) => {
    const o = TODO || ab === k
    return `<section class="ac${o ? " ab" : ""}"><button data-ac="${k}" aria-expanded="${o}"><b>${t}</b><span id="r${k}">${r}</span></button><div ${o ? "" : "hidden"}>${c}</div></section>`
  }
  const ICF = {
      s: '<path d="M3 19A15 15 0 0 1 31 19H23A7 7 0 0 0 11 19Z"/>',
      c: '<circle cx="17" cy="12" r="8"/>',
      e: '<ellipse cx="17" cy="12" rx="13" ry="7"/>',
      r: '<path d="M4 5h26v14H4z"/>',
      g: '<path d="M4 19V8l9-4 5 5h12v10z"/>',
      a: '<path d="M7 8c4-6 9-1 14-3s10 4 7 9-8 4-12 5S2 16 7 8z"/>',
    },
    IV = { r: '<path d="M5 6h24v12H5z"/>', l: '<path d="M4 16L30 4v4L4 20z"/>', c: '<path d="M5 20v-6L29 4v16z"/>' },
    carta = (d, k, n, s, on) => `<button data-${d}="${k}" class="ca${on ? " on" : ""}" aria-pressed="${!!on}"><svg viewBox="0 0 34 24" aria-hidden="true">${s}</svg>${n}</button>`
  // ===== volumen: la planta no cambia, cambia el corte. t: r recto, l losa inclinada, c borde recto
  const VN = { r: "Recto", l: "Losa inclinada", c: "Borde recto" },
    vlm = (p) => p.v || { t: "r", h: p.e === CANCHA ? 0.25 : 3.2 },
    rad = (g) => (g * PI) / 180
  // losa con el espesor hacia abajo (v.j): la línea de arranque es la cara de arriba, la que manda el ángulo.
  // mn: cuánto baja respecto de esa línea; en los demás casos, cero
  function perfil(p, q) {
    if (p.gr && tbF(p)) return perfilG(p)
    const f = perfil0(p, q)
    if (f.v.t !== "l" || !f.v.j) return { ...f, mn: 0 }
    return { ...f, lo: (...m) => 2 * f.lo(...m) - f.hi(...m), hi: f.lo, b: f.s, mn: -f.a }
  }
  function perfil0(p, q) {
    const v = vlm(p)
    if (p.vs) return perfilV(p)
    if (v.t === "r") return { v, L: 0, s: 0, lo: () => 0, hi: () => v.h, a: v.h, b: v.h }
    if (p.f === "s") return perfilA(p)
    q = q || cir3(p)
    const g = rad(p.g + v.d),
      x = Math.cos(g),
      y = Math.sin(g),
      r = q.map((m) => m[0] * x + m[1] * y),
      mn = Math.min(...r),
      L = Math.max(...r) - mn,
      t = Math.tan(rad(v.a)),
      f = (m, n) => t * (m * x + n * y - mn),
      e = v.t === "l" ? v.h / Math.cos(rad(v.a)) : v.h
    return { v, L, s: t * L, x, y, lo: v.t === "l" ? f : () => 0, hi: (m, n) => f(m, n) + e, a: e, b: e + t * L }
  }
  const volTx = (p) => {
    if (p.ep && amD(p)) return "Escalones del CAD"
    const v = vlm(p)
    return VN[v.t] + ", " + (v.t === "r" ? n2(v.h) + " m" : n0.format(v.a) + (p.vs ? "° a " + n0.format(p.vs.a) : "") + "°")
  }
  // pendiente inicial: a lo ancho, para que el corte largo quede rectangular
  function ponVol(p, t) {
    const v = vlm(p),
      d = dims(p)
    if (t === "r") p.v = { t, h: 3.2 }
    else p.v = { t, ...(t === "l" ? { j: v.j ?? 1 } : {}), h: t === "l" ? 0.3 : v.t === "c" ? v.h : 0.5, a: v.a || 15, d: v.d ?? (d[1] > d[0] ? 0 : -90) }
  }
  function corte(p) {
    if (vlm(p).t !== "r" && tbSolo(p)) return corteG(p)
    if (p.vs) return corteV(p)
    const f = perfil(p),
      v = f.v,
      L = f.L || dims(p)[0],
      T = f.b,
      k = Math.min(232 / L, 84 / (T - f.mn)),
      w = L * k,
      x = (300 - w) / 2,
      ys = 104,
      y = ys + f.mn * k,
      Y = (h) => y - h * k,
      X = x + w,
      mn = Math.max(3, (v.t === "l" ? f.a : 0) * k),
      tx = (a, b, s, an = "middle") => `<text x="${a}" y="${b}" text-anchor="${an}">${s}</text>`
    if (v.t === "r")
      return `<svg class="cr" viewBox="0 0 300 126"><path class="ma" d="M${x} ${y}V${Y(v.h)}H${X}V${y}Z"/><path class="su" d="M10 ${y}H290"/>${tx(150, Math.max(14, Y(v.h) - 6), n2(v.h) + " m")}${tx(150, 121, n2(L) + " m")}</svg>`
    const md = f.mn ? -mn : mn,
      d = v.t === "l" ? `M${x} ${y}L${X} ${Y(f.s)}V${Y(f.s) - md}L${x} ${y - md}Z` : `M${x} ${y}V${Y(f.a)}L${X} ${Y(f.b)}V${y}Z`
    return `<svg class="cr" viewBox="0 0 300 126"><path class="ma" d="${d}"/><path class="su" d="M10 ${ys}H290"/>${v.t === "l" ? `<path class="gu" d="M${X} ${Y(f.s)}V${ys}"/>${f.mn ? `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/>` : ""}` : ""}${tx(Math.min(296, X + 5), Y(f.b) + (f.b * k > 70 ? 14 : -5), "+" + n2(f.b), X > 262 ? "end" : "start")}${tx(x + w / 2 - 10, Y((f.mn ? 0 : f.a) + f.s / 2) - 10, n0.format(v.a) + "°", "end")}${tx(150, 121, n2(L) + " m")}</svg>`
  }
  const volNota = (p) => {
    const f = perfil(p)
    return f.v.t === "r"
      ? ""
      : p.vs
        ? `Superficie inclinada: ${n2(supV(p))} m². El programa cuenta la planta.`
        : `Sube ${n2(f.s)} m en ${n2(f.L)} m (${n0.format(100 * Math.tan(rad(f.v.a)))} %). Superficie inclinada: ${n2(p.m / Math.cos(rad(f.v.a)))} m². El programa cuenta la planta.`
  }
  const segJ = (j) =>
    `<div class="seg" role="group" aria-label="Hacia dónde va el espesor">${[
      [1, "Hacia abajo"],
      [0, "Hacia arriba"],
    ]
      .map(([k, n]) => `<button data-vj="${k}" class="${j != null && !!j === !!k ? "on" : ""}" aria-pressed="${j != null && !!j === !!k}">${n}</button>`)
      .join("")}</div>`
  const oyeJ = (l) =>
    $("ficha")
      .querySelectorAll("[data-vj]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            marca()
            l.forEach((p) => (p.v = { ...vlm(p), j: +b.dataset.vj }))
            cambio()
          }),
      )
  const volumen = (p) => {
    const v = vlm(p)
    return `${p.ep && amD(p) ? '<p class="s">Conserva los escalones del CAD, con el fondo plano. Si cambiás el ángulo o el espesor, pasa a losa inclinada lisa.</p>' : ""}<div class="cas">${["r", "l", "c"].map((t) => carta("vt", t, VN[t], IV[t], v.t === t)).join("")}</div><div id="vs">${corte(p)}</div>${p.vs ? panelV(p) : ""}${v.t === "r" ? `<div class="num"><label for="vh">Alto (m)<input id="vh" inputmode="decimal" value="${n2(v.h)}"></label></div>` : `${p.vs ? "" : `<input type="range" id="vr" aria-label="Ángulo" min="1" max="60" step="1" value="${v.a}">`}<div class="num"><label for="va" ${p.vs ? "hidden" : ""}>Ángulo (°)<input id="va" inputmode="decimal" value="${+v.a.toFixed(2).replace(/\.?0+$/, "")}"></label><label for="vh">${v.t === "l" ? "Espesor (m)" : "Alto del borde bajo (m)"}<input id="vh" inputmode="decimal" value="${n2(v.h)}"></label></div><p class="s" id="vn">${volNota(p)}</p>${v.t === "l" ? `<p class="s" style="margin-bottom:4px">El espesor va</p>${segJ(v.j || 0)}<p class="s">${v.j ? "La línea de arranque y el ángulo son los de la cara de arriba." : "La línea de arranque y el ángulo son los de la cara de abajo."}</p>` : ""}<button id="vg">Cambiar el lado que sube</button>`}${p.vs ? "" : panelV(p)}${esc3 ? "" : '<button id="v3">Ver en 3D</button>'}`
  }
  const acercarP = (p) => {
    if (enC()) {
      const b = cajaC(ent(p.k)),
        m = 8
      return encuadraC(b[0] - m, b[1] + m, b[2] - m / 2, b[3] + m / 2)
    }
    const g = W > 700 && !$("ficha").hidden
    if (!esc3) {
      const z = Math.min(30, (Math.min(W, A) * (g ? 0.26 : 0.36)) / Math.max(...medio(p)))
      return ver(p.x - (g ? 150 / z : 0), p.y, z)
    }
    if (esPe()) {
      encara(p.x, p.y, alt(lp(p)) + dzP(p) + perfil(p).b / 2)
      return
    }
    ob.d = Math.max(50, Math.max(...dims(p)) * (g ? 3 : 2.4))
    const s = g ? ob.d * 0.13 : 0
    ob.x = p.x - Math.cos(ob.a) * s
    ob.z = p.y + Math.sin(ob.a) * s
    ob.y = alt(lp(p)) + perfil(p).b / 2
    dib3()
  }
  let r3 = 0
  const arma3r = () => {
    if (esc3 && !r3)
      r3 = requestAnimationFrame(() => {
        r3 = 0
        if (esc3) arma3()
      })
  }
  function piezaFicha(p, o, he, q, ot, tope, cab, sq) {
    const x = E[p.e],
      cz = cruces(p),
      cq = cz.some((c) => est(c[0]) === "q")
    return (
      cab +
      `<p class="g"><span id="fm">${n2(p.m)}</span> m²</p><div id="fpub">${pubTx(p)}</div><div id="fmas">${masTx(p.e)}</div>` +
      (cq ? notaCruces(p, "q") : "") +
      acc(
        "pl",
        "Planta",
        FO[p.f] + ", " + medTx(p),
        `<div class="cas" role="group" aria-label="Forma">${["c", "e", "r", "s", "a", ...(p.f === "g" ? ["g"] : [])].map((k) => carta("f", k, FO[k], ICF[k], p.f === k)).join("")}</div>${medidas(p)}${p.f === "a" || p.f === "g" ? `<div class="fila"><button id="fN" ${p.pts.length > (p.f === "g" ? 80 : 15) ? "disabled" : ""}>Agregar nudo</button><button id="fM" ${p.pts.length < 5 ? "disabled" : ""}>Sacar nudo</button></div>` : ""}`,
      ) +
      (!o.f && o.u.f.length > 1
        ? acc(
            "di",
            "Dividir en partes",
            o.u.f.length + (o.u.se ? " subsectores" : " funciones"),
            `<button id="fA" class="pri">Con la forma de esta masa</button>${p.f === "r" && !p.vs ? '<button id="fA2">Dentro de esta misma figura</button>' : ""}<p class="s">Cada ${o.u.se ? "subsector" : "función"} queda con sus m². En la primera, todas repiten esta proporción y este giro${p.f === "r" && !p.vs ? "; en la segunda, se reparten este rectángulo sin dejar huecos" : ""}.</p>`,
          )
        : "") +
      (p.e === CANCHA ? "" : acc("as", "Asignación", esc(E[p.e].n), panelAs(p))) +
      (p.e === CANCHA
        ? acc("vo", "Volumen", "Espesor " + n2(vlm(p).h) + " m", `<div class="num"><label for="vh">Espesor (m)<input id="vh" inputmode="decimal" value="${n2(vlm(p).h)}"></label></div><p class="s">Crece hacia abajo: el césped queda a la misma altura. Esa altura se cambia en Nivel y posición.</p>`)
        : acc("vo", "Volumen", volTx(p), volumen(p) + tbVolH(p)) + tbH(p)) +
      acc(
        "su",
        "Superficie",
        n0.format(p.m) + " de " + n0.format(x.m) + " m²",
        `<div class="num"><label for="iA">Esta pieza<input id="iA" inputmode="decimal" value="${n2(p.m)}" ${todoFijo(p) ? "disabled" : ""}></label><label for="iB">${ot ? "La otra parte" : "Mesa auxiliar"}<input id="iB" disabled value="${n2(ot ? ot.m : q)}"></label></div><input type="range" id="fr" aria-label="Metros de esta pieza" min="${Math.min(o.min, p.m)}" max="${tope()}" step="0.01" value="${p.m}" ${tope() - o.min < 0.02 || todoFijo(p) ? "disabled" : ""}>${he.length ? `<label class="s" for="fO">Repartir con</label><select id="fO"><option value="aux">La mesa auxiliar (${n2(q)} m²)</option>${he.map((h) => `<option value="${h.k}" ${+comp === h.k ? "selected" : ""}>Otra parte (${n2(h.m)} m²)</option>`).join("")}</select>` : ""}${o.mf ? `<p class="s">Mínimo: ${o.min} m². ${esc(o.mf)}.</p>` : ""}<div class="fila"><button id="fD" ${p.m / 2 < o.min ? "disabled" : ""}>Dividir en 2</button>${he.length ? '<button id="fU">Unir todas</button>' : ""}</div>`,
      ) +
      acc(
        "ub",
        "Nivel y posición",
        nom(lp(p)) + (dzP(p) ? " " + sg(dzP(p)) : "") + (p.lk ? ", bloqueada" : ""),
        `<select id="fl" aria-label="Nivel">${niveles(lp(p))}</select>${posH()}${alturaH(p)}${notaCruces(p, "x")}${p.e === CANCHA ? "" : nivC("fC")}<button id="fK" class="${p.lk ? "on" : ""}" aria-pressed="${!!p.lk}">${CAN(p.lk)}${p.lk ? "Bloqueada: tocá para soltar" : "Bloquear en su lugar"}</button>`,
      ) +
      giroH() +
      acc(
        "te",
        "Texto",
        p.t === 0 ? "Oculto" : p.t === 1 ? "Siempre visible" : "Automático",
        `<select id="tx1" aria-label="Texto">${[
          ["", "Automático"],
          ["1", "Siempre visible"],
          ["0", "Oculto"],
        ]
          .map((o) => `<option value="${o[0]}" ${String(p.t ?? "") === o[0] ? "selected" : ""}>${o[1]}</option>`)
          .join(
            "",
          )}</select><p class="s">${UI.tx === "no" ? "Los textos están apagados en Capas." : "Arrastrá la T del plano para moverlo."}</p>${p.tx ? '<button id="fT">Volver el texto a su lugar</button>' : ""}`,
      ) +
      `<div class="fila pie"><button id="fZ">Acercar</button><button id="fG" title="Ver todas las piezas de su sector">Sector</button><button id="fV">Devolver</button>${sq}</div>`
    )
  }
  function oyeVol(p) {
    const f = $("ficha")
    f.querySelectorAll("[data-ac]").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.ac
          ab = ab === k ? null : k
          ficha()
          redib()
          const n = f.querySelector(`[data-ac="${k}"]`)
          if (n) {
            n.focus({ preventScroll: true })
            if (ab) n.parentNode.scrollIntoView({ block: "nearest" })
          }
        }),
    )
    f.querySelectorAll("[data-vt]").forEach(
      (b) =>
        (b.onclick = () => {
          if (vlm(p).t === b.dataset.vt) return
          marca()
          ponVol(p, b.dataset.vt)
          cambio()
        }),
    )
    if ($("v3"))
      $("v3").onclick = async () => {
        await abre3("a")
        if (esc3) {
          acercarP(p)
          ficha()
        }
      }
    let to = false
    const pon = (o) => {
      if (!to) {
        marca()
        to = true
      }
      p.v = { ...vlm(p), ...o }
      if ($("vs")) $("vs").innerHTML = corte(p)
      if ($("vn")) $("vn").textContent = volNota(p)
      $("rvo").textContent = p.e === CANCHA ? "Espesor " + n2(vlm(p).h) + " m" : volTx(p)
      redib()
      arma3r()
    }
    if ($("vr")) {
      $("vr").oninput = (e) => {
        pon({ a: +e.target.value })
        $("va").value = e.target.value
      }
      $("vr").onchange = () => {
        to = false
        cambio()
      }
    }
    for (const [i, k, a, b] of [
      ["va", "a", 1, 60],
      ["vh", "h", 0.05, 40],
    ])
      if ($(i)) {
        $(i).onfocus = (e) => e.target.select()
        $(i).onkeydown = (e) => {
          if (e.key === "Enter") e.target.blur()
        }
        $(i).onchange = (e) => {
          const v = num(e.target.value.replace("°", ""))
          if (isFinite(v)) {
            if (v < a || v > b) avisar(`Tiene que estar entre ${n2(a)} y ${n2(b)}.`)
            pon({ [k]: Math.max(a, Math.min(b, v)) })
          }
          cambio()
        }
      }
    oyeV(p)
    oyeJ([p])
    if ($("vg"))
      $("vg").onclick = () => {
        marca()
        if (p.vs) {
          giraV(p)
          return cambio()
        }
        const v = vlm(p)
        if (p.f === "s") {
          p.v = { ...v, ad: v.ad ? 0 : 1 }
          return cambio()
        }
        const d = (((Math.round(v.d / 90) * 90 + 90) % 360) + 360) % 360
        p.v = { ...v, d }
        cambio()
      }
  }
  // flecha de pendiente en planta: apunta hacia donde sube
  function pendientes(ord, z) {
    if (CA.sd || esN) return ""
    let h = ""
    for (const p of ord) {
      const v = vlm(p)
      if (v.t === "r" || lp(p) !== nl) continue
      const f = perfil(p)
      if (f.L * z < 70) continue
      const c = f.L / 2,
        q = [
          [p.x + f.x * c * 0.5, p.y + f.y * c * 0.5],
          [p.x + f.x * c * 0.8, p.y + f.y * c * 0.8],
        ],
        op = hi && !enHi(p) ? 0.25 : 0.75
      h += `<g opacity="${op}"><path d="${cam(q)}" fill="none" style="stroke:${txE(p.e)}" stroke-width="1.5" ${NV}/><path d="${punta(q, 8 / z)}" style="fill:${txE(p.e)}"/></g>`
    }
    return h
  }
  // volumen en 3D
  const li0 = linea
  function masa(p, y, col, op, d, on) {
    const q = cir3(p),
      f = perfil(p, q),
      ar = p.f === "s" || !!p.vs || tbSolo(p),
      s = ar ? null : new T.Shape(q.map((m) => new T.Vector2(m[0], m[1]))),
      g = tbSolo(p) ? tbGeo(p, y, f) : p.vs ? geoV(p, y, f) : ar ? geoA(p, y, f) : new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false })
    if (!ar) g.rotateX(PI / 2)
    const a = g.attributes.position
    if (!ar)
      for (let i = 0; i < a.count; i++) {
        const m = a.getX(i),
          n = a.getZ(i)
        a.setY(i, y + (a.getY(i) > -0.5 ? f.hi(m, n) : f.lo(m, n)))
      }
    g.computeVertexNormals()
    if (on) {
      linea = (q, y, _, o) => li0(q, y, K3("#ffffff", "#141418"), 1)
    }
    const c = new T.Color(col).multiplyScalar(K3(0.76, 0.9)),
      m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.28), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: !!on }))
    m.renderOrder = on ? -1 : 0
    m.userData = d
    gr.add(m)
    if (tbOn(p)) tbLin(p, y, col, op)
    const r = [...q, q[0]]
    linea(
      r.map((m) => [m[0], m[1], y + f.hi(m[0], m[1])]),
      0,
      col,
      Math.min(1, op * 2),
    )
    linea(
      r.map((m) => [m[0], m[1], y + f.lo(m[0], m[1])]),
      0,
      col,
      Math.min(1, op * 1.4),
    )
    if (q.length < 9 || (ar && p.nf))
      for (const m of q)
        linea(
          [
            [m[0], m[1], y + f.lo(m[0], m[1])],
            [m[0], m[1], y + f.hi(m[0], m[1])],
          ],
          0,
          col,
          Math.min(1, op * 2),
        )
    linea = li0
  }
  // ===== público: cuánta gente entra en cada grada
  // PLZ1.e: lugares y m² por lugar de cada espacio con público, según el programa. Es privado: llega con los datos
  const PLZ1 = (() => {
      let e = {}
      try {
        const x = WEB ? window.CAU_DATOS.plazas : window.CAU_PLAZAS
        e = (typeof x === "string" ? JSON.parse(x) : x) || {}
      } catch (x) {}
      const total = Object.entries(e).reduce((a, [k, v]) => a + (E[k] && v.g === 1 ? v.n : 0), 0)
      return { e, total }
    })(),
    // lugares que pide el programa para un espacio, un subsector o un sector entero
    pide = (e) => {
      if (PLZ1.e[e]) return PLZ1.e[e].n
      const o = E[e]
      if (!o || o.f) return 0
      return o.u.f.reduce((a, f) => a + pide(f[2]), 0)
    },
    enEst = (p) => {
      const g = (e) => (PLZ1.e[e] ? PLZ1.e[e].g === 1 : !E[e].f && E[e].u.f.some((f) => g(f[2])))
      return p.am ? !!PLZ1.e[p.fu] && PLZ1.e[p.fu].g === 1 : g(p.e)
    }
  // por los m² por lugar del programa
  function pubM(p) {
    // en lo calcado cuentan solo las gradas, no los baños ni pasillos del mismo subsector
    if (p.am) return PLZ1.e[p.fu] ? Math.round((p.m * PLZ1.e[p.fu].n) / E[p.fu].m) : 0
    return pide(p.e) ? Math.round((p.m * pide(p.e)) / E[p.e].m) : 0
  }
  // el que vale: contado en las filas si la grada las tiene; si no, el del programa
  function pubN(p) {
    if (pide(p.e) && p.gr && tbOn(p)) {
      const c = tbCuenta(p)
      return tbF(p) ? c.n + c.na : Math.round(((p.m - c.ah) * pide(p.e)) / E[p.e].m)
    }
    return pubM(p)
  }
  // de esos, cuántos van parados. Con filas manda lo elegido en la grada (los lugares para silla de ruedas cuentan como sentados); si no, el espacio del programa
  function pubP(p) {
    if (pide(p.am ? p.fu : p.e) && p.gr && tbF(p)) return p.gr.pa ? tbCuenta(p).n : 0
    const e = E[p.am ? p.fu : p.e],
      f = e ? (e.f ? [p.am ? p.fu : p.e] : e.u.f.map((x) => x[2])) : [],
      s = (q) => f.reduce((a, k) => a + (PLZ1.e[k] && q(PLZ1.e[k]) ? PLZ1.e[k].n : 0), 0),
      n = s(() => 1)
    return n ? Math.round((pubN(p) * s((x) => x.p)) / n) : 0
  }
  // público del estadio en lo que está puesto: total y parados
  const pubE = () => P.reduce((a, p) => (enEst(p) ? [a[0] + pubN(p), a[1] + pubP(p)] : a), [0, 0])
  function pubTx(p) {
    if (!pide(p.e) || (p.am && !PLZ1.e[p.fu])) return ""
    if (p.gr && tbF(p)) return `<p class="pub1"><b>${n0.format(pubN(p))}</b> personas, contadas en las filas<small>Por los ${n2(E[p.e].m / pide(p.e))} m² por lugar del programa serían ${n0.format(pubM(p))}.</small></p>`
    return `<p class="pub1"><b>${n0.format(pubN(p))}</b> personas<small>${n2(E[p.e].m / pide(p.e))} m² por lugar, según el programa</small></p>`
  }
  // cada tribuna con su nombre: de qué lado de la cancha está y qué bandeja es, de abajo hacia arriba
  function tribunas() {
    // si la cancha todavía no está puesta como pieza propia, vale su lugar actual
    const q0 = G.cancha,
      c = P.find((p) => p.e === CANCHA) || { f: "r", x: q0[0], y: q0[1], g: q0[4], w: q0[2] / q0[3], m: q0[2] * q0[3] }
    const [hl, ha] = medio(c),
      g = {}
    for (const p of P) {
      if (!enEst(p)) continue
      let [u, v] = rot([p.x - c.x, p.y - c.y], [0, 0], -c.g)
      if (/palco/i.test(E[p.e].n + E[p.e].u.n)) {
        ;(g.Palcos = g.Palcos || []).push({ p, z: 0 })
        continue
      }
      let a = hl,
        b = ha
      if (hl < ha) [u, v, a, b] = [-v, u, ha, hl]
      // u hacia el este, v hacia el sur
      const q = rot([1, 0], [0, 0], c.g + (hl < ha ? 90 : 0))
      if (q[0] < 0) u = -u, v = -v
      const h = Math.abs(v) > b,
        w = Math.abs(u) > a,
        n = h && w ? "Codo " + (v < 0 ? "nor" : "sur") + (v < 0 ? (u > 0 ? "este" : "oeste") : u > 0 ? "este" : "oeste") : h || (!w && Math.abs(v) / b > Math.abs(u) / a) ? (v < 0 ? "Norte" : "Sur") : u > 0 ? "Este" : "Oeste"
      ;(g[n] = g[n] || []).push({ p, z: cota(lp(p)) + dzP(p) })
    }
    const O = ["Norte", "Codo noreste", "Este", "Codo sureste", "Sur", "Codo suroeste", "Oeste", "Codo noroeste", "Palcos"],
      o = []
    for (const n of O) {
      if (!g[n]) continue
      const l = g[n].sort((a, b) => a.z - b.z)
      let b = 0,
        z = -1e9
      const m = []
      for (const x of l) {
        if (x.z > z + 2.5) m.push([]), b++
        z = x.z
        m[m.length - 1].push(x.p)
      }
      m.forEach((ps, i) =>
        o.push({ id: n + i, o: O.indexOf(n) * 10 + i, n: n.replace("sureste", "sudeste").replace("suroeste", "sudoeste") + (m.length > 1 ? `, ${i + 1}ª bandeja` : ""), nv: [...new Set(ps.map((p) => noc(lp(p))))].join(", "), l: ps, m: ps.reduce((a, p) => a + p.m, 0), g: ps.reduce((a, p) => a + pubN(p), 0) }),
      )
    }
    return o
  }
  function pubT() {
    if (!PLZ1.total) return ""
    const t = tribunas(),
      n = t.reduce((a, x) => a + x.g, 0)
    if (!t.length) return ""
    const f = n - PLZ1.total
    return `<details class="pubT"${UI.pb === 0 ? "" : " open"}><summary><b>${n0.format(n)}</b> personas en el estadio<small>${f < 0 ? `Faltan ${n0.format(-f)} para las ${n0.format(PLZ1.total)} del programa` : f ? `${n0.format(f)} más que las ${n0.format(PLZ1.total)} del programa` : "Lo que pide el programa"}</small></summary><table><tbody>${t.map((x) => `<tr><td><button data-tb="${x.l.map((p) => p.k)}">${esc(x.n)} <em>${esc(x.nv)}</em></button></td><td class="nu">${n0.format(x.g)}<small>${n0.format(x.m)} m²</small></td></tr>`).join("")}</tbody></table></details>`
  }
  // ===== las dos mesas
  const mesa = () => ("PA".includes(pest) ? "a" : "t"),
    ult = { a: "P", t: "T" }
  function mesas() {
    const m = mesa(),
      en = enMesa()
    ult[m] = pest
    for (const [i, k] of [
      ["mA", "a"],
      ["mT", "t"],
    ]) {
      $(i).classList.toggle("on", m === k)
      $(i).ariaSelected = m === k
    }
    $("nA").textContent = n0.format(sinAs()) + " m² sin asignar"
    $("nT").textContent = n0.format(en) + " m² asignados" + (deMas() > 0.5 ? `, ${n0.format(deMas())} de más` : "")
    $("barra").style.width = Math.min(100, (100 * en) / TOT) + "%"
    $("aux").classList.toggle("mt", m === "t")
    for (const i of ["tP", "tA"]) $(i).hidden = !TODO && m !== "a"
    for (const i of ["tT", "tY", "tQ", "tX", "tU"]) $(i).hidden = !TODO && m !== "t"
    $("tR9").hidden = !RQ || m !== "t"
    $("cab").querySelector(".arch").hidden = pest !== "A"
  }
  $("mA").onclick = () => $({ P: "tP", A: "tA" }[ult.a]).click()
  $("mT").onclick = () => $({ T: "tT", Y: "tY", Q: "tQ", X: "tX", U: "tU", R: "tR9" }[ult.t]).click()
  // lo que falta asignar
  function panelA() {
    const fs = $("sec").value,
      nor = (s) =>
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, ""),
      q = nor($("q").value.trim())
    let h = "",
      tot = 0
    for (const s of PR.p) {
      if (fs && s.id !== fs) continue
      let b = "",
        st = 0
      for (const u of uds(s)) {
        const op = abierto(u.id),
          l = (op ? u.f.map((f) => f[2]) : [u.id]).filter((e) => queda(e) > 0.005 && (!q || nor(E[e].n + " " + u.n + " " + s.n).includes(q)))
        if (!l.length) continue
        if (op) b += `<tr class="tu"><th scope="row">${esc(u.n)}</th><td class="nu">${n2(l.reduce((a, e) => a + queda(e), 0))}</td></tr>`
        for (const e of l) {
          const v = queda(e)
          st += v
          b += `<tr class="${sel === e ? "se" : ""}"><td><button data-e="${e}">${chip(e)}<span>${esc(E[e].n)}</span></button></td><td class="nu">${n2(v)}${v < E[e].m - 0.005 ? `<small>de ${n2(E[e].m)}</small>` : ""}</td></tr>`
        }
      }
      if (b) {
        tot += st
        h += `<tr class="ts"><th scope="row">${esc(s.n)}</th><td class="nu">${n2(st)}</td></tr>` + b
      }
    }
    $("ban").innerHTML =
      `<div class="ent tab"><table><thead><tr><th>Todavía sin asignar</th><th class="nu">m²</th></tr></thead><tbody>${h || '<tr><td colspan="2">No queda nada sin asignar acá.</td></tr>'}</tbody><tfoot><tr><th>${fs || q ? "Total de lo que se ve" : "Total sin asignar"}</th><td class="nu">${n2(tot)}</td></tr></tfoot></table><p class="s">Arrastrá un espacio al plano para asignarlo, o tocalo para elegir cuántos m².</p></div>`
  }
  // lo asignado
  function panelT() {
    let h = ""
    const me = MQ.matches,
      c3 = me ? 3 : 2,
      en = enMesa(),
      g = hi ? P.filter(enHi) : [],
      lk = g.length && g.every((p) => p.lk),
      tv = g.some((p) => p.t !== 0)
    for (const s of PR.p) {
      const ps = P.filter((p) => E[p.e].u.s === s)
      if (!ps.length) continue
      const so = hi && hi.t === "s" && hi.id === s.id,
        tot = ps.reduce((a, p) => a + p.m, 0)
      h += `<tr class="ts${so ? " hi" : ""}"><th scope="row" colspan="${c3}"><button data-hi="s|${s.id}" aria-pressed="${!!so}">${esc(s.n)}</button></th><td class="nu">${n2(tot)}${tot < s.m - 0.01 ? `<small>de ${n2(s.m)}</small>` : tot > s.m + 0.01 ? `<small class="mas">+${n2(tot - s.m)}</small>` : "<small>completo</small>"}</td></tr>`
      for (const u of uds(s)) {
        const pu = ps.filter((p) => E[p.e].u === u)
        if (!pu.length) continue
        const uo = hi && hi.t === "u" && hi.id === u.id
        if (abierto(u.id) || pu.length > 1)
          h += `<tr class="tu${uo ? " hi" : ""}"><th scope="row" colspan="${c3}"><button data-hi="u|${u.id}" aria-pressed="${!!uo}">${esc(u.n)}</button></th><td class="nu">${n2(puestoU(u))}${puestoU(u) < u.m - 0.01 ? `<small>de ${n2(u.m)}</small>` : puestoU(u) > u.m + 0.01 ? `<small class="mas">+${n2(puestoU(u) - u.m)}</small>` : ""}</td></tr>`
        for (const e of abierto(u.id) ? u.f.map((f) => f[2]) : [u.id]) {
          const pe = pu.filter((p) => p.e === e),
            dg = P.reduce((a, p) => a + (p.gr && tbCi(p.e) === e ? tbDesc(p) : 0), 0)
          if (dg > 0.05) h += `<tr class="dg"><td colspan="${c3}">${esc(E[e].n)}<small>Vomitorios y pasillos, dentro de las gradas</small></td><td class="nu">${n2(dg)}</td></tr>`
          pe.forEach((p, i) => {
            h += `<tr class="${sel === p.k || ms.has(p.k) ? "se" : ""}"><td><button data-pk="${p.k}">${chip(e)}<span>${esc(nomP(p))}${pe.length > 1 && !p.am ? ` <em>${i + 1} de ${pe.length}</em>` : ""}${p.lk ? " " + CAN(1) : ""}</span></button></td><td>${noc(lp(p))}</td>${me ? `<td class="me">${medTx(p).replace(/ m$/, "")}</td>` : ""}<td class="nu"><input data-m2="${p.k}" inputmode="decimal" aria-label="Metros cuadrados de ${esc(E[e].n)}" value="${n2(p.m)}">${pe.length === 1 && queda(e) > 0.005 ? `<small>de ${n2(E[e].m)}</small>` : ""}</td></tr>`
          })
        }
      }
    }
    const sx9 = P.filter((p) => E[p.e].sx)
    if (sx9.length) {
      h += `<tr class="ts"><th scope="row" colspan="${c3}">Existente sin lugar en el programa</th><td class="nu">${n2(sx9.reduce((a, p) => a + p.m, 0))}<small>aparte</small></td></tr>`
      for (const e of SXE) {
        const l = sx9.filter((p) => p.e === e)
        if (!l.length) continue
        h += `<tr class="tu"><th scope="row" colspan="${c3}">${esc(e)}</th><td class="nu">${n2(l.reduce((a, p) => a + p.m, 0))}</td></tr>`
        for (const p of l) h += `<tr class="${sel === p.k ? "se" : ""}"><td><button data-pk="${p.k}">${chip(e)}<span>${esc(nomP(p))}</span></button></td><td>${noc(lp(p))}</td>${me ? `<td class="me">${medTx(p).replace(/ m$/, "")}</td>` : ""}<td class="nu">${n2(p.m)}</td></tr>`
      }
    }
    $("ban").innerHTML =
      pubT() +
      `<div class="ent tab">${hi ? `<div class="hb"><b>${esc(nomHi())}</b><span>${g.length === 1 ? "1 pieza" : g.length + " piezas"}, ${n2(g.reduce((a, p) => a + p.m, 0))} m²</span>${g.length ? `<button id="hA">Acercar</button><button id="hL">${lk ? "Desbloquear" : "Bloquear"}</button><button id="hT">${tv ? "Ocultar textos" : "Mostrar textos"}</button>` : ""}${g.length ? '<button id="hD">Devolver</button>' : ""}<button id="hQ">Quitar selección</button></div>` : ""}<table><thead><tr><th>Ya asignado</th><th>Nivel</th>${me ? '<th class="me">Medidas (m)</th>' : ""}<th class="nu">m²</th></tr></thead><tbody>${h || `<tr><td colspan="${c3 + 1}">Todavía no asignaste nada. Buscalo en la mesa auxiliar.</td></tr>`}</tbody><tfoot><tr><th colspan="${c3}">Total asignado</th><td class="nu">${n2(en)}<small>de ${n2(TOT)}</small></td></tr></tfoot></table>${h && !hi ? '<p class="s">Tocá un sector para verlo entero en el plano.</p>' : ""}<div class="fila"><button id="tD" ${bajar ? "" : "hidden"}>Descargar Excel</button><button id="tC">Copiar tabla</button>${P.some((p) => p.e !== CANCHA) ? '<button id="tR">Devolver todo</button>' : ""}</div></div>`
    const oye = (i, f) => {
      if ($(i)) $(i).onclick = f
    }
    oye("hA", acercarHi)
    $("ban")
      .querySelectorAll("[data-tb]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const l = b.dataset.tb.split(",").map(Number)
            if (l.length === 1) return elegir(l[0])
            sel = si = pa = xb = null
            ms.clear()
            l.forEach((k) => ms.add(k))
            cambio()
          }),
      )
    const dp = $("ban").querySelector(".pubT")
    if (dp)
      dp.ontoggle = () => {
        UI.pb = dp.open ? 1 : 0
        guardaUI()
      }
    oye("hQ", () => resaltar(null))
    oye("hD", () => devolverVarias(g))
    oye("tR", () => devolverVarias(P))
    oye("hL", () => {
      marca()
      g.forEach((p) => {
        if (lk) delete p.lk
        else p.lk = 1
      })
      cambio()
    })
    oye("hT", () => {
      marca()
      g.forEach((p) => {
        if (tv) p.t = 0
        else delete p.t
      })
      cambio()
    })
    oye("tD", () => $("bE").click())
    oye("tC", async () => {
      try {
        await navigator.clipboard.writeText([TP, ...filasP().map((r) => r.map((v) => (typeof v === "number" ? n2(v) : v)))].map((r) => r.join("\t")).join("\n"))
        avisar("Tabla copiada. Pegala en Excel.")
      } catch (e) {
        avisar("El navegador no dejó copiar.")
      }
    })
    $("ban")
      .querySelectorAll("[data-m2]")
      .forEach((x) => {
        x.onfocus = () => x.select()
        x.onkeydown = (e) => {
          if (e.key === "Enter") x.blur()
        }
        x.onchange = () => {
          const p = pz(+x.dataset.m2),
            v = num(x.value)
          comp = "aux"
          if (p && isFinite(v)) {
            marca()
            const f = cantidad(p, v)
            cambio()
            avisar(f ? "No queda más superficie de este espacio." : Math.abs(p.m - v) > 0.006 ? "El mínimo de este espacio es " + n2(E[p.e].min) + " m²." : "Listo: " + n2(p.m) + " m².")
          } else auxiliar()
        }
      })
  }
  // ===== selección de varias piezas
  let mv = false,
    ms = new Set(),
    rec3 = null,
    rp = null
  const elegibles = () => P.filter((p) => p.e !== CANCHA && !p.lk),
    grupo = () => P.filter((p) => ms.has(p.k))
  function refMs() {
    sel = si = pa = xb = nodo = null
    hi = null
    ficha()
    redib()
    if (pest === "T") panelT()
    if (esc3) arma3()
  }
  function alterna(k) {
    const p = pz(k)
    if (!p) return
    if (p.lk) return avisar("Está bloqueada en su lugar.")
    if (sel && !ms.size && typeof sel === "number" && sel !== k && !pz(sel).lk) ms.add(sel)
    ms.has(k) ? ms.delete(k) : ms.add(k)
    refMs()
  }
  function modoVarias(v) {
    finDib()
    mv = v
    if (!v) ms.clear()
    if (v && esN) verEsc(0)
    document.body.classList.toggle("mv", v)
    $("vb").hidden = !v
    $("bV").classList.toggle("on", v)
    $("bV").ariaPressed = v
    $("vbt").textContent = esc3 ? "Tocá piezas o arrastrá un recuadro. Con el botón derecho o dos dedos movés la vista." : "Tocá piezas o arrastrá un recuadro."
    refMs()
  }
  $("bV").onclick = () => modoVarias(!mv)
  $("vL").onclick = () => modoVarias(false)
  $("vTo").onclick = () => {
    const g = elegibles()
    if (!g.length) return avisar("No hay piezas para seleccionar.")
    ms = new Set(g.map((p) => p.k))
    refMs()
  }
  const caja0 = (a, b) => {
    const r = $("rec")
    r.hidden = !a
    if (a) {
      r.style.left = Math.min(a[0], b[0]) + "px"
      r.style.top = Math.min(a[1], b[1]) + "px"
      r.style.width = Math.abs(a[0] - b[0]) + "px"
      r.style.height = Math.abs(a[1] - b[1]) + "px"
    }
  }
  function enCaja(a, b) {
    const x0 = Math.min(a[0], b[0]),
      x1 = Math.max(a[0], b[0]),
      y0 = Math.min(a[1], b[1]),
      y1 = Math.max(a[1], b[1]),
      en = (q) => q[0] >= x0 && q[0] <= x1 && q[1] >= y0 && q[1] <= y1,
      g = elegibles().filter((p) => {
        if (esc3) {
          if (!trz(lp(p))) return false
          const v = new T.Vector3(p.x, alt(lp(p)) + dzP(p) + perfil(p).b / 2, p.y).project(cam3)
          return v.z < 1 && en([((v.x + 1) * W) / 2, ((1 - v.y) * A) / 2])
        }
        return lp(p) === nl && [[p.x, p.y], ...cir3(p)].some((q) => en(pX(q[0], q[1])))
      })
    g.forEach((p) => ms.add(p.k))
    refMs()
    if (!g.length) avisar("No había piezas en ese recuadro.")
  }
  async function devolverVarias(g) {
    const l = g.filter((p) => !p.lk && p.e !== CANCHA),
      no = g.length - l.length
    if (!l.length) return avisar(no ? "Están bloqueadas: desbloquealas para devolverlas." : "No hay piezas para devolver.")
    if (
      !(await preguntar(
        l.length === 1 ? "¿Devolver 1 pieza a la mesa auxiliar?" : `¿Devolver ${l.length} piezas a la mesa auxiliar?`,
        `Son ${n2(l.reduce((a, p) => a + p.m, 0))} m².${no ? ` ${no === 1 ? "Queda 1 en su lugar" : "Quedan " + no + " en su lugar"}: la cancha o lo que está bloqueado.` : ""} Lo podés deshacer.`,
        "Devolver",
      ))
    )
      return
    marca()
    const s = new Set(l.map((p) => p.k))
    P = P.filter((p) => !s.has(p.k))
    ms.clear()
    hi = null
    sel = null
    cambio()
    avisar(l.length === 1 ? "Volvió a la mesa auxiliar." : "Volvieron a la mesa auxiliar.")
  }
  function fichaV() {
    const g = grupo(),
      f = $("ficha"),
      nv = [...new Set(g.map(lp))].sort((a, b) => a - b)
    f.innerHTML = `<div class="ti"><h2>${g.length === 1 ? "1 pieza" : g.length + " piezas"}</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="g">${n2(g.reduce((a, p) => a + p.m, 0))} m²</p><p class="s">${nv.map((l) => nom(l) + ": " + g.filter((p) => lp(p) === l).length).join(". ")}. ${esc3 ? "" : "Arrastrá una y se mueven todas."}</p><div class="fila"><button class="pri" id="gD">Devolver a la mesa auxiliar</button></div><label class="s" for="gN">Pasar todas al nivel</label><select id="gN"><option value="">Elegir</option>${niveles(null)}</select><div class="fila pie"><button id="gZ">Acercar</button><button id="gL">Bloquear</button></div>`
    $("fX").onclick = () => (mv ? (ms.clear(), refMs()) : elegir(null))
    $("gD").onclick = () => devolverVarias(grupo())
    $("gN").onchange = (e) => {
      if (e.target.value === "") return
      marca()
      const l = +e.target.value
      grupo().forEach((p) => (p.l = l))
      nl = l
      cambio()
    }
    $("gL").onclick = () => {
      marca()
      grupo().forEach((p) => (p.lk = 1))
      ms.clear()
      cambio()
      avisar("Bloqueadas en su lugar.")
    }
    $("gZ").onclick = () => acercarG(grupo())
  }
  // ===== lo existente, vinculado a niveles: cada bloque se corta en la cota de cada nivel
  let ptK = "",
    ptC = {}
  function partesB(b) {
    const K = JSON.stringify([H, N])
    if (K !== ptK) {
      for (const x in ptC)
        ptC[x].forEach((q) => {
          q.g.dispose()
          q.e.dispose()
        })
      ptC = {}
      ptK = K
    }
    if (ptC[b]) return ptC[b]
    const { g, e } = geoB(b),
      a = g.attributes.position.array,
      c = e.attributes.position.array,
      un = SUELO.includes(b),
      cz = []
    let zM = -1e9
    for (let i = 1; i < a.length; i += 3) zM = Math.max(zM, a[i])
    let zm = 1e9
    for (let i = 1; i < a.length; i += 3) zm = Math.min(zm, a[i])
    const L0 = !un && N[0] < 0 && zm < cota(0) - 1 ? -1 : 0,
      cC = (l) => (l === 0 ? cota(0) - 0.05 : cz[l - 1])
    for (let l = 1; l <= N[1]; l++) cz.push(zM - cota(l) < 2.5 ? 1e8 : cota(l) - 0.42)
    const o = []
    const corta = (q, y, s) => {
      const r = []
      for (let i = 0; i < q.length; i++) {
        const u = q[i],
          v = q[(i + 1) % q.length],
          du = (u[1] - y) * s,
          dv = (v[1] - y) * s
        if (du >= 0) r.push(u)
        if ((du > 0 && dv < 0) || (du < 0 && dv > 0)) {
          const t = du / (du - dv)
          r.push([0, 1, 2].map((k) => u[k] + (v[k] - u[k]) * t))
        }
      }
      return r
    }
    for (let l = L0; l <= (un ? 0 : N[1]); l++) {
      const y0 = l > L0 && !un ? cC(l) : -1e9,
        y1 = !un && l < N[1] ? cC(l + 1) : 1e9,
        T3 = [],
        S = []
      for (let i = 0; i < a.length; i += 9) {
        let q = [
          [a[i], a[i + 1], a[i + 2]],
          [a[i + 3], a[i + 4], a[i + 5]],
          [a[i + 6], a[i + 7], a[i + 8]],
        ]
        const mn = Math.min(q[0][1], q[1][1], q[2][1]),
          mx = Math.max(q[0][1], q[1][1], q[2][1])
        if ((mx <= y0 && !(mn === mx && mx === y0)) || mn >= y1) continue
        if (mn < y0) q = corta(q, y0, 1)
        if (mx > y1) q = corta(q, y1, -1)
        for (let k = 2; k < q.length; k++) T3.push(...q[0], ...q[k - 1], ...q[k])
      }
      for (let i = 0; i < c.length; i += 6) {
        let u = [c[i], c[i + 1], c[i + 2]],
          v = [c[i + 3], c[i + 4], c[i + 5]]
        if (u[1] > v[1]) [u, v] = [v, u]
        if (v[1] < y0 || u[1] >= y1) continue
        const m = (y) => {
            const t = (y - u[1]) / (v[1] - u[1])
            return [0, 1, 2].map((k) => u[k] + (v[k] - u[k]) * t)
          },
          p = u[1] < y0 ? m(y0) : u,
          r = v[1] > y1 ? m(y1) : v
        S.push(...p, ...r)
      }
      if (!T3.length) continue
      const G3 = new T.BufferGeometry(),
        E3 = new T.BufferGeometry()
      G3.setAttribute("position", new T.BufferAttribute(new Float32Array(T3), 3))
      G3.computeVertexNormals()
      E3.setAttribute("position", new T.BufferAttribute(new Float32Array(S), 3))
      o.push({ l, g: G3, e: E3 })
    }
    return (ptC[b] = o)
  }
  // niveles que ocupa un bloque, para la planta
  const rgB = {},
    alturaB = (b) => {
      if (rgB[b]) return rgB[b]
      const o = mod(b),
        v = b64(o.v)
      let c = 0
      for (let i = 2; i < v.length; i += 3) c = Math.max(c, v[i])
      return (rgB[b] = [o.o[2] / 100, (o.o[2] + c) / 100])
    },
    enNivel = (b, l) => {
      if (SUELO.includes(b)) return l === 0
      if (mod(b).pl) return !!mod(b).pl[l]
      const [a, c] = alturaB(b),
        y = cota(l),
        t = l < N[1] ? cota(l + 1) : 1e9
      return a < t - 0.6 && c > y + 0.6
    },
    nivelB = (b) => {
      for (let l = N[0]; l <= N[1]; l++) if (enNivel(b, l)) return l
      return 0
    }
  // ===== trabajo de a dos: une los cambios elemento por elemento
  // b: lo último que tenían en común. m: lo mío. r: lo que guardó el otro. Si los dos tocaron el mismo dato, queda el mío
  const igJ = (a, b) => JSON.stringify(a) === JSON.stringify(b),
    unoO = (b, m, r) => {
      const o = { ...r }
      for (const k of new Set([...Object.keys(m), ...Object.keys(b || {})])) if (!igJ(m[k], (b || {})[k])) k in m ? (o[k] = m[k]) : delete o[k]
      return o
    },
    unoL = (b, m, r, un = unoO) => {
      const M = new Map((m || []).map((x) => [x.k, x])),
        B = new Map((b || []).map((x) => [x.k, x])),
        o = []
      for (const x of r || []) {
        const y = M.get(x.k),
          z = B.get(x.k)
        if (y) o.push(un(z, y, x))
        else if (!z || !igJ(z, x)) o.push(x)
      }
      const R = new Set((r || []).map((x) => x.k))
      for (const y of m || []) if (!R.has(y.k) && (!B.has(y.k) || !igJ(B.get(y.k), y))) o.push(y)
      return o
    },
    unoV = (b, m, r) => (igJ(m, b) ? r : m)
  function mezcla(sb, sm, sr) {
    if (sr === sb || sm === sr) return sm
    if (sm === sb) return sr
    const [b, m, r] = [sb, sm, sr].map((s) => migra(JSON.parse(s))),
      o = { v: 5 }
    o.P = unoL(b.P, m.P, r.P)
    o.AB = [...new Set([...r.AB, ...m.AB])].filter((u) => (b.AB.includes(u) ? r.AB.includes(u) && m.AB.includes(u) : true))
    o.N = unoV(b.N, m.N, r.N)
    o.Y = unoL(b.Y, m.Y, r.Y)
    o.Q = unoL(b.Q, m.Q, r.Q, (z, y, x) => ({ ...unoO({ ...z, p: 0 }, { ...y, p: 0 }, { ...x, p: 0 }), p: unoL(z && z.p, y.p, x.p) }))
    o.X = unoO(b.X, m.X, r.X)
    o.H = unoV(b.H, m.H, r.H)
    o.U = unoL(b.U, m.U, r.U)
    for (const k of ["CT", "ES3", "GL", "AN"]) {
      const l = unoL(b[k], m[k], r[k])
      if (l.length) o[k] = l
    }
    const rc = unoO(b.RC || {}, m.RC || {}, r.RC || {})
    if (Object.keys(rc).length) o.RC = rc
    const mal = new Set()
    // si uno juntó o separó un sector y el otro tocó sus partes, ese sector queda como en la base
    const mS = new Set(o.P.filter((p) => !p.am && !vale(p, o.AB) && (E[p.e].se || o.AB.includes(E[p.e].u.s.id))).map((p) => E[p.e].u.s))
    for (const s of mS) {
      const ids = [s.id, ...s.u.map((u) => u.id)]
      o.AB = [...o.AB.filter((x) => !ids.includes(x)), ...r.AB.filter((x) => ids.includes(x))]
      o.P = [...o.P.filter((p) => E[p.e].u.s !== s || p.am), ...r.P.filter((p) => E[p.e].u.s === s && !p.am)]
    }
    for (const p of o.P) {
      const u = E[p.e].u.id
      if (!p.am && !vale(p, o.AB)) mal.add(u)
    }
    for (const u of mal) {
      const ab = r.AB.includes(u)
      o.AB = o.AB.filter((x) => x !== u)
      if (ab) o.AB.push(u)
      o.P = o.P.filter((p) => p.am || E[p.e].u.id !== u || !!E[p.e].f === ab)
    }
    // los niveles que usa alguien tienen que existir
    const lv = o.P.map((p) => p.l || 0)
    o.N = [Math.min(o.N[0], ...lv), Math.max(o.N[1], ...lv)]
    return JSON.stringify(o)
  }

  // ===== la web compartida
  const tabW = Math.random().toString(36).slice(2, 8)
  let salW = null,
    genW = [],
    curW = {},
    apW = false,
    colaW = false,
    estW = "",
    esperaW = 0
  // hay algo del otro sin mostrar y, mientras tanto, seguí editando: une las dos cosas
  const absorbeW = (a) => {
    const f = foto()
    if (f === colaW) return
    a.s = mezcla(colaW, f, a.s)
    a.t = Date.now()
    colaW = f
    pendW()
  }
  const sucia = (a) => a.nu || a.s !== a.b || a.n !== a.bn,
    ponE = (e) => {
      estW = e
      const b = $("gua")
      if (b) {
        b.dataset.e = e
        b.querySelector("span").textContent = { ok: "Guardado", va: "Guardando…", no: "Sin conexión" }[e]
        b.title = { ok: "Los cambios están guardados para los dos", va: "Guardando los cambios", no: "Tus cambios quedan en este navegador y se guardan solos cuando vuelva la conexión" }[e]
      }
    },
    pendW = () => {
      const l = AL.l.filter(sucia).map(({ id, n, s, b, bn, v, nu }) => ({ id, n, s, b, bn, v, nu }))
      try {
        l.length ? localStorage.setItem("cau-pend-" + tabW, JSON.stringify(l)) : localStorage.removeItem("cau-pend-" + tabW)
        localStorage.setItem("cau-abre", AL.a)
        return true
      } catch (e) {
        avisar("El navegador no pudo guardar una copia. No cierres la página hasta ver “Guardado”.")
        return false
      }
    },
    filaW = (f) => ({ id: f.id, n: f.nombre, s: f.estado, b: f.estado, bn: f.nombre, v: f.version, t: Date.parse(f.cambiada) || Date.now(), au: f.autor, cr: f.creada_por || f.autor, q: !!f.bloqueada })
  function iniciaW() {
    AL.l = WEB.filas.filter((f) => !f.borrada).map(filaW)
    // lo que quedó sin guardar la última vez
    for (const k of Object.keys(localStorage).filter((k) => k.startsWith("cau-pend-"))) {
      try {
        for (const p of JSON.parse(localStorage.getItem(k))) {
          const a = AL.l.find((x) => x.id === p.id)
          if (a) {
            a.s = mezcla(p.b, p.s, a.b)
            if (p.n !== p.bn) a.n = p.n
          } else if (p.nu) AL.l.push({ ...p, t: Date.now(), au: WEB.yo.id })
        }
      } catch (e) {}
      localStorage.removeItem(k)
    }
    if (!AL.l.length) AL.l = [{ id: idA(), n: "Alternativa 1", s: foto(), b: "", bn: "", v: 0, nu: 1, t: Date.now(), au: WEB.yo.id }]
    const q = [new URLSearchParams(location.search).get("alt"), localStorage.getItem("cau-abre")]
    AL.a = (q.map((i) => AL.l.find((x) => x.id === i)).find(Boolean) || [...AL.l].sort((a, b) => b.t - a.t)[0]).id
    poner(act().s)
    miraW(act().nu || sucia(act()) ? "e" : "")
    nube = "ok"
    pintaAl()
    pintaFj()
    cambio()
    ponE("ok")
    addEventListener("pointerdown", () => (apW = true), true)
    for (const e of ["pointerup", "pointercancel"]) addEventListener(e, () => setTimeout(() => ((apW = false), colaW && vuelcaW())), true)
    document.addEventListener("focusout", () => setTimeout(() => colaW && vuelcaW()))
    WEB.nube.oye(
      "alternativas",
      (f) => f && llegaW(f),
      async () => {
        // al conectar o reconectar, lo que pasó mientras tanto
        try {
          for (const f of await WEB.nube.alternativas()) llegaW(f)
          ponE(AL.l.some(sucia) ? "va" : "ok")
          subirW()
        } catch (e) {}
      },
      () => ponE("no"),
    )
    addEventListener("online", subirW)
    salaW()
    subirW()
  }
  // llegó un guardado de otro equipo
  function llegaW(f) {
    const a = AL.l.find((x) => x.id === f.id)
    if (f.borrada) {
      if (!a) return
      AL.l = AL.l.filter((x) => x !== a)
      if (!AL.l.length) AL.l = [{ id: idA(), n: "Alternativa 1", s: foto(), b: "", bn: "", v: 0, nu: 1, t: Date.now() }]
      if (AL.a === a.id) {
        if (edA === "p" && foto() !== verW) return nuevaW(foto(), a.n, `${WEB.nube.quien(f.autor).nombre || "El otro equipo"} borró “${a.n}”. Lo que probabas quedó en `)
        abreAlt(AL.l[0].id)
        avisar(`${WEB.nube.quien(f.autor).nombre || "El otro equipo"} borró “${a.n}”. Abierta: ${act().n}.`)
      }
      if ($("dal").open) panelAl()
      return
    }
    if (!a) {
      AL.l.push(filaW(f))
      if ($("dal").open) panelAl()
      return
    }
    if ("bloqueada" in f && !!f.bloqueada !== !!a.q) candadoW(a, !!f.bloqueada, f.autor)
    if (f.version <= a.v) return
    // es mi propio guardado, que volvió antes que la respuesta: no hay nada que unir
    if (a.env && f.estado === a.env && f.version === a.v + 1) return void Object.assign(a, { v: f.version, b: f.estado, bn: f.nombre, au: f.autor, env: null })
    if (a.id === AL.a) guardaAct(1)
    uneW(a, f)
    subirW()
  }
  function uneW(a, f) {
    const b0 = a.b || f.estado,
      s0 = a.s
    a.s = mezcla(b0, a.s, f.estado)
    if (a.n === a.bn) a.n = f.nombre
    if (a.id === AL.a && edA === "e") {
      // deshacer solo toca lo propio: lo del otro se suma también a los pasos guardados
      const l = (h) => {
        try {
          return mezcla(b0, h, f.estado)
        } catch (e) {
          return h
        }
      }
      atras = atras.map(l)
      adel = adel.map(l)
      if (a.s !== s0 && !colaW) colaW = foto()
    }
    Object.assign(a, { b: f.estado, bn: f.nombre, v: f.version, au: f.autor, t: Math.max(a.t || 0, Date.parse(f.cambiada) || 0) })
    delete a.nu
    pendW()
    pintaAl()
    if (a.id === AL.a && !edA) colaW = foto()
    if (colaW) vuelcaW()
    if ($("dal").open) panelAl()
  }
  // muestra lo que llegó, salvo que esté arrastrando algo o escribiendo: ahí espera
  function vuelcaW() {
    const f = document.activeElement
    if (apW || (f && /INPUT|TEXTAREA|SELECT/.test(f.tagName) && f.type !== "range" && f.closest("#ficha,#aux,#pisos"))) return
    if (edA === "e") absorbeW(act())
    else if (foto() !== verW) return void (colaW = false)
    colaW = false
    poner(act().s)
    verW = foto()
    if (typeof sel === "number" && !P.some((p) => p.k === sel)) sel = null
    if (si && !Y.some((y) => y.k === si)) si = null
    for (const k of [...ms]) if (!P.some((p) => p.k === k) && !Y.some((y) => y.k === k) && !U.some((u) => u.k === k)) ms.delete(k)
    cambio()
    if (cm) panelCm()
    subirW()
  }
  let vaW = false
  async function subirW() {
    if (vaW) return
    clearTimeout(esperaW)
    const a = AL.l.find(sucia),
      d = Object.keys(AL.d)[0]
    if (!a && !d) return ponE("ok")
    vaW = true
    ponE("va")
    try {
      if (d) {
        await WEB.nube.borra(d)
        delete AL.d[d]
      } else {
        const s = a.s,
          n = a.n
        if (a.nu) {
          const v = await WEB.nube.crea(a.id, n, s)
          Object.assign(a, { v, b: s, bn: n })
          delete a.nu
        } else {
          a.env = s
          const r = await WEB.nube.guarda(a.id, a.v, n, s)
          a.env = null
          if (!r || r.borrada) llegaW({ id: a.id, borrada: 1, autor: r && r.autor })
          else if (r.ok) r.version >= a.v && Object.assign(a, { v: r.version, b: s, bn: n, au: r.autor })
          else {
            if (a.id === AL.a) guardaAct(1)
            uneW(a, { estado: r.estado, nombre: r.nombre, version: r.version, autor: r.autor })
          }
        }
      }
      pendW()
      vaW = false
      subirW()
    } catch (e) {
      vaW = false
      if (a && e && /bloqueada/.test(e.message || "")) return choqueW(a)
      ponE("no")
      if (e && /JWT|permission|row-level/i.test(e.message || "")) avisar("Se venció tu ingreso. Volvé a entrar; tus cambios están a salvo en este navegador.")
      esperaW = setTimeout(subirW, 5000)
    }
  }
  // quién más está, qué mira y dónde tiene el cursor
  function salaW() {
    const id = WEB.yo.id + ":" + tabW
    salW = WEB.nube.sala("mesa", id, {
      gente(l) {
        genW = l.filter((g) => g && g.id !== id)
        for (const k in curW) if (!genW.some((g) => g.id === k)) delete curW[k]
        pinGe()
      },
      dice(c) {
        curW[c.id] = { ...c, t: Date.now() }
        pinCu()
      },
    })
    let u = ""
    const soy = () => {
      const e = { id, n: WEB.yo.nombre, c: WEB.yo.color, alt: AL.a, sel: typeof sel === "number" ? sel : null }
      const s = JSON.stringify(e)
      if (s !== u) {
        u = s
        salW.soy(e)
      }
    }
    soy()
    setInterval(soy, 400)
    let t = 0
    $("svg").addEventListener("pointermove", (e) => {
      const n = Date.now()
      if (n - t < 120 || !genW.some((g) => g.alt === AL.a)) return
      t = n
      const m = mun(...loc(e))
      salW.habla({ id, alt: AL.a, x: +m[0].toFixed(1), y: +m[1].toFixed(1), l: nl })
    })
  }
  function pinGe() {
    const o = new Map()
    for (const g of genW) if (!o.has(g.id.split(":")[0]) || g.alt === AL.a) o.set(g.id.split(":")[0], g)
    $("gen").innerHTML = [...o.values()]
      .map((g) => {
        const a = AL.l.find((x) => x.id === g.alt),
          j = g.alt === AL.a
        return `<button data-ir="${esc(g.alt)}" style="--c:${/^#[0-9a-f]{6}$/i.test(g.c) ? g.c : "#777"}" title="${esc(g.n)} está en ${j ? "esta alternativa" : esc(a ? a.n : "otra alternativa") + ". Tocá para ir"}"><b>${esc((g.n || "?")[0])}</b><span>${esc(g.n)}${j ? "" : ": " + esc(a ? a.n : "otra")}</span></button>`
      })
      .join("")
    $("gen")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = async () => {
            if (b.dataset.ir === AL.a || !(await saleW()) || !AL.l.some((x) => x.id === b.dataset.ir)) return
            guardaAct()
            abreAlt(b.dataset.ir)
            avisar("Abierta: " + act().n + ".")
          }),
      )
    pinCu()
  }
  function pinCu() {
    const c = $("curs")
    if (esc3 || cm || cv != null) return c.replaceChildren()
    const h = []
    for (const g of genW) {
      if (g.alt !== AL.a) continue
      const co = /^#[0-9a-f]{6}$/i.test(g.c) ? g.c : "#777",
        p = g.sel && P.find((p) => p.k === g.sel),
        u = curW[g.id]
      if (p) h.push(`<i class="qs" style="--c:${co};left:${pX(p.x, p.y)[0]}px;top:${pX(p.x, p.y)[1]}px">${esc(g.n)}</i>`)
      if (u && u.alt === AL.a && Date.now() - u.t < 15000)
        h.push(
          `<i class="qc" style="--c:${co};transform:translate(${pX(u.x, u.y).map((v) => v + "px")})"><svg viewBox="0 0 16 16"><path d="M1 1l5 13 2-6 6-2z"/></svg><b>${esc(g.n)}${u.l === nl ? "" : ", " + esc(noc(u.l))}</b></i>`,
        )
    }
    c.innerHTML = h.join("")
  }
  // volver a una versión anterior
  async function panelVe() {
    const d = $("dal"),
      a = act()
    d.innerHTML = `<div class="ti"><h2>Versiones de ${esc(a.n)}</h2><button id="aX" aria-label="Cerrar">×</button></div><p class="s">Buscando…</p>`
    $("aX").onclick = () => d.close()
    try {
      const l = await WEB.nube.versiones(a.id)
      d.querySelector("p").outerHTML = l.length
        ? `<div class="als">${l.map((v) => `<div class="al"><button data-ve="${v.id}"><b>${cuando(Date.parse(v.fecha))}</b><span>Antes del cambio siguiente${v.autor ? ". Lo último era de " + esc(WEB.nube.quien(v.autor).nombre) : ""}</span></button></div>`).join("")}</div><p class="s">Al elegir una, vuelve ese armado para los dos. Lo podés deshacer.</p>`
        : '<p class="s">Todavía no hay versiones anteriores. Se guarda una cada 10 minutos de trabajo, o cuando cambia quién edita.</p>'
      d.querySelectorAll("[data-ve]").forEach(
        (b) =>
          (b.onclick = async () => {
            try {
              const s = await WEB.nube.version(+b.dataset.ve)
              d.close()
              marca()
              poner(s)
              sel = si = null
              ms.clear()
              cambio()
              avisar("Volvió esa versión. Con Deshacer regresás a la anterior.")
            } catch (e) {
              avisar("No se pudo traer esa versión. Probá de nuevo.")
            }
          }),
      )
    } catch (e) {
      d.querySelector("p").textContent = "No se pudo leer. Revisá la conexión y probá de nuevo."
    }
  }

  // ===== cuidar lo ya armado: nada se guarda en una alternativa hasta que alguien decide editarla
  // edA: "" se mira, "?" está el cartel, "p" se prueba sin guardar, "e" se edita. verW: lo que se veía antes de tocar
  let edA = WEB ? "" : "e",
    verW = ""
  function miraW(m) {
    edA = WEB ? m : "e"
    verW = edA === "e" ? "" : foto()
    pintaPr()
  }
  // cartel con varias salidas. Devuelve la elegida, o la última si se cierra
  function elige(t, d, ops) {
    return new Promise((r) => {
      const q = $("preg")
      let v = ops[ops.length - 1][0]
      q.innerHTML = `<h2>${esc(t)}</h2><p>${esc(d)}</p><div class="ops">${ops.map((o) => `<button data-o="${o[0]}" class="${o[3] || ""}"><b>${esc(o[1])}</b>${o[2] ? `<span>${esc(o[2])}</span>` : ""}</button>`).join("")}</div>`
      q.querySelectorAll("[data-o]").forEach(
        (b) =>
          (b.onclick = () => {
            v = b.dataset.o
            q.close()
          }),
      )
      q.onclose = () => r(v)
      q.showModal()
      q.querySelector("[data-o]").focus()
    })
  }
  const nomW = (n) => {
    const b = n.replace(/ \(\d+\)$/, "").slice(0, 54)
    let i = 2
    while (AL.l.some((x) => x.n === `${b} (${i})`)) i++
    return `${b} (${i})`
  }
  // guarda un armado como alternativa nueva y sigue ahí. La original no cambia
  function nuevaW(s, de, av) {
    const n = { id: idA(), n: nomW(de), t: Date.now(), nu: 1, v: 0, b: "", bn: "", au: WEB.yo.id, s }
    AL.l.push(n)
    const h = [atras, adel, sel, si, nl]
    abreAlt(n.id)
    ;[atras, adel, sel, si] = h
    nl = Math.max(N[0], Math.min(N[1], h[4]))
    cambio()
    subir()
    avisar((av || "Guardado como ") + n.n + ".")
  }
  function volverW() {
    poner(act().s)
    atras = []
    adel = []
    sel = si = pa = nodo = null
    ms.clear()
    miraW("")
    cambio()
  }
  // pasa lo probado a la alternativa, sumado a lo que el otro haya guardado mientras tanto
  function pasaW() {
    const a = act(),
      f = foto(),
      s = mezcla(verW, f, a.s)
    miraW("e")
    if (s !== f) poner(s)
    a.s = s
    a.t = Date.now()
    guardaAL()
    cambio()
    subir()
  }
  async function tocoW() {
    if (edA) return
    const a = act()
    edA = "?"
    // con el dedo o el mouse apretado, el cartel espera
    while (apW) await new Promise((r) => setTimeout(r, 60))
    if (edA !== "?" || act() !== a) return
    if (foto() === verW) return void (edA = "")
    while (document.querySelector("dialog[open]")) await new Promise((r) => setTimeout(r, 200))
    if (dib && dib.p) while (dib) await new Promise((r) => setTimeout(r, 200))
    if (edA !== "?" || act() !== a) return
    if (a.q) {
      const o = await elige(`“${a.n}” está bloqueada`, "Se marcó así para no cambiar algo que ya estaba bien.", [
        ["n", "Copiar como nueva", "Tu cambio queda en una copia. Esta sigue igual."],
        ["d", "Desbloquear y editar", "Vale para los dos."],
        ["c", "Cancelar", "Vuelve a como estaba."],
      ])
      if (edA !== "?" || act() !== a) return
      if (o === "n") return nuevaW(foto(), a.n)
      if (o === "c") return volverW()
      if (!(await ponQ(a, false))) return volverW()
      return pasaW()
    }
    const o = await elige("¿Dónde guardo los cambios?", `Abriste “${a.n}” y empezaste a cambiarla.`, [
      ["n", "Guardar como nueva", "Crea otra alternativa con este cambio. Esta queda como estaba."],
      ["e", "Editar esta", "Se guarda sola y la ven los dos."],
      ["p", "Solo probar", "No se guarda nada hasta que lo decidas."],
    ])
    if (edA !== "?" || act() !== a) return
    if (o === "n") return nuevaW(foto(), a.n)
    if (o === "e") return a.q ? ((edA = ""), tocoW()) : pasaW()
    edA = "p"
    pintaPr()
  }
  function pintaPr() {
    let b = $("prb")
    if (!b) {
      b = document.createElement("div")
      b.id = "prb"
      b.setAttribute("role", "status")
      b.innerHTML = '<b>Probando, sin guardar</b><button data-p="n">Guardar como nueva</button><button data-p="e">Pasar a esta</button><button data-p="c">Descartar</button>'
      $("esc").append(b)
      b.onclick = async (e) => {
        const o = e.target.dataset.p
        if (!o) return
        const a = act()
        if (o === "n") return nuevaW(foto(), a.n)
        if (o === "c") {
          if (foto() !== verW && !(await preguntar("¿Descartar la prueba?", `“${a.n}” vuelve a como estaba guardada.`, "Descartar"))) return
          return volverW()
        }
        if (a.q) {
          if (!(await preguntar(`“${a.n}” está bloqueada`, "Para pasarle los cambios hay que desbloquearla. Vale para los dos.", "Desbloquear y pasar"))) return
          if (!(await ponQ(a, false))) return
        }
        pasaW()
        avisar("Los cambios quedaron en " + a.n + ".")
      }
    }
    b.hidden = edA !== "p"
    if (WEB && $("gua")) $("gua").hidden = edA === "p"
  }
  // antes de irse a otra alternativa
  async function saleW() {
    if (edA !== "p" || foto() === verW) return true
    const h = $("dal").open
    if (h) $("dal").close()
    const o = await elige("Tenés una prueba sin guardar", `Los cambios que probaste en “${act().n}” no se guardaron.`, [
      ["n", "Guardar como nueva"],
      ["d", "Descartar y seguir"],
      ["c", "Volver a la prueba"],
    ])
    if (o === "n") nuevaW(foto(), act().n)
    if (o === "d") volverW()
    return o !== "c"
  }
  addEventListener("beforeunload", (e) => {
    if ((edA === "p" || edA === "?") && foto() !== verW) e.preventDefault()
  })
  async function ponQ(a, v) {
    try {
      await WEB.nube.bloquea(a.id, v)
      a.q = v
      pintaAl()
      return true
    } catch (e) {
      avisar("No se pudo cambiar el candado. Revisá la conexión.")
      return false
    }
  }
  async function trabaW(a, v) {
    if (!a) return
    if (v && a.id === AL.a) guardaAct(1)
    // primero termina de guardarse lo pendiente
    if (v) for (let i = 0; i < 40 && sucia(a); i++) subirW(), await new Promise((r) => setTimeout(r, 150))
    if (v && sucia(a)) avisar("Todavía hay cambios sin guardar. Probá de nuevo en un momento.")
    else if (await ponQ(a, v)) {
      if (a.id === AL.a && v && edA === "e") miraW("")
      avisar(v ? `${a.n}: bloqueada para los dos.` : `${a.n}: ya se puede editar.`)
    }
    if ($("dal").open) panelAl()
  }
  // el otro puso o sacó el candado
  function candadoW(a, v, au) {
    a.q = v
    if (a.id === AL.a) {
      if (v && edA === "e" && !sucia(a) && foto() === a.s) miraW("")
      avisar(`“${a.n}” quedó ${v ? "bloqueada" : "desbloqueada"}.`)
    }
    pintaAl()
    if ($("dal").open) panelAl()
  }
  // guardé justo cuando se bloqueaba: lo mío queda en una copia, no se pierde
  function choqueW(a) {
    const s = a.id === AL.a ? foto() : a.s,
      ac = a.id === AL.a
    Object.assign(a, { s: a.b, n: a.bn, q: true, env: null })
    if (ac) nuevaW(s, a.n, `“${a.n}” se bloqueó. Tus cambios quedaron en `)
    else {
      AL.l.push({ id: idA(), n: nomW(a.n), t: Date.now(), nu: 1, v: 0, b: "", bn: "", au: WEB.yo.id, s })
      pendW()
      subirW()
    }
  }

  // ===== alternativas: cada una es un armado completo. Lo que se edita se guarda en la abierta
  let AL = { a: "", l: [], d: {} },
    base = null,
    nube = "",
    tG = 0,
    tN = 0,
    sube = false
  const idA = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    act = () => AL.l.find((x) => x.id === AL.a)
  const guardaAL = () => {
    if (WEB) return pendW()
    try {
      localStorage.setItem("mesa-alts", JSON.stringify(AL))
      return true
    } catch (e) {
      avisar("El navegador no pudo guardar. Descargá el Excel como respaldo.")
      return false
    }
  }
  // un armado viejo, sin elementos urbanos, no cuenta como cambio
  const igU = (s) => {
    if (!s || /"v":5/.test(s.slice(0, 8))) return s
    try {
      return JSON.stringify(migra(JSON.parse(s)))
    } catch (e) {
      return s
    }
  }
  function guardaAct(solo) {
    clearTimeout(tG)
    tG = 0
    const a = act()
    if (!a) return
    if (edA !== "e") {
      if (foto() !== verW) tocoW()
      return solo === 1 || subir()
    }
    if (colaW) {
      absorbeW(a)
      return solo === 1 || subir()
    }
    const s = foto()
    if (s !== igU(a.s)) {
      a.s = s
      a.t = Date.now()
      guardaAL()
      if (solo !== 1) subir()
    }
  }
  const agenda = () => {
    if (!tG) tG = setTimeout(guardaAct, WEB ? 250 : 500)
  }
  addEventListener("pagehide", () => guardaAct())
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) guardaAct()
  })
  const masa0 = (s) => {
      try {
        return JSON.parse(s).P.reduce((a, p) => a + (SXE.includes(p.e) ? 0 : p.m), 0)
      } catch (e) {
        return 0
      }
    },
    cuando = (t) => {
      if (!t) return ""
      const d = new Date(t),
        h = new Date()
      return (
        (d.toDateString() === h.toDateString() ? "hoy" : d.toLocaleDateString("es-AR", { day: "numeric", month: "short" })) +
        " " +
        d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })
      )
    }
  function pintaAl() {
    const a = act()
    $("alN").textContent = a ? a.n : "Alternativa 1"
    $("alt").classList.toggle("lk", !!(a && a.q))
    $("alt").title = a && a.q ? "Alternativa bloqueada" : "Alternativas"
  }
  function abreAlt(id) {
    const x = AL.l.find((q) => q.id === id)
    if (!x) return
    AL.a = id
    colaW = false
    poner(x.s)
    miraW(x.nu ? "e" : "")
    atras = []
    adel = []
    sel = si = pa = xb = nodo = null
    hi = null
    ab = null
    ms.clear()
    esN = 0
    antes = null
    guardaAL()
    cambio()
    pintaAl()
  }
  const libre = (n) => {
    let i = 1
    while (AL.l.some((x) => x.n === n + " " + i)) i++
    return n + " " + i
  }
  // ---- lista de alternativas: un renglón por cada una, en grupos que se pliegan.
  // El grupo de arranque es quien la creó. alGr guarda lo que se movió a mano: id → "@persona" o nombre del grupo. Es de todos
  let alGr = {},
    alSe = new Set(), // tildadas
    alMe = null, // renglón con las acciones abiertas
    alEd = null // lo que se está escribiendo: { t: "n" nombre de alternativa | "g" grupo nuevo | "r" nombre de grupo, id, v }
  const alCr = (x) => "@" + (x.cr || x.au || ""),
    alKe = (x) => alGr[x.id] || alCr(x),
    alNo = (k) => (k[0] === "@" ? (WEB && k.length > 1 && WEB.nube.quien(k.slice(1)).nombre) || "Sin autor" : k),
    alM2 = (x) => {
      if (x.id === AL.a) return enMesa()
      if (!x.m0 || x.m0[0] !== x.s) x.m0 = [x.s, masa0(x.s)]
      return x.m0[1]
    },
    // público de cada una: se calcula una vez y se rehace solo si cambió
    alPu = (x) => {
      if (x.id === AL.a) return pubE()
      if (!x.p0 || x.p0[0] !== x.s) {
        let v = [0, 0]
        try {
          v = conAlt(x.s, pubE)
        } catch (e) {}
        x.p0 = [x.s, v]
      }
      return x.p0[1]
    },
    alLee = async () => {
      try {
        alGr = JSON.parse((await WEB.nube.dato("grupos")) || "{}")
        if ($("dal").open && !alEd && $("dal").querySelector(".alT")) panelAl()
      } catch (e) {}
    }
  // se vuelve a leer antes de escribir, por si el otro movió algo
  async function alPon(ids, k) {
    try {
      const g = JSON.parse((await WEB.nube.dato("grupos")) || "{}"),
        vi = new Set(AL.l.map((x) => x.id))
      for (const i of Object.keys(g)) if (!vi.has(i)) delete g[i]
      for (const i of ids) {
        const x = AL.l.find((q) => q.id === i)
        if (!x) continue
        if (k === alCr(x)) delete g[i]
        else g[i] = k
      }
      await WEB.nube.cargaDato("grupos", JSON.stringify(g))
      alGr = g
      alSe.clear()
      alMe = alEd = null
      panelAl()
    } catch (e) {
      avisar("No se pudo mover. Revisá la conexión.")
    }
  }
  const alOrd = () => ({ k: "t", d: -1, ...(UI.alO || {}) })
  function alGrupos() {
    const o = alOrd(),
      M = new Map(),
      v = (x) => (o.k === "n" ? x.n : o.k === "m" ? alM2(x) : o.k === "s" ? alPu(x)[0] - alPu(x)[1] : o.k === "p" ? alPu(x)[1] : o.k === "e" ? alPu(x)[0] : x.t || 0)
    for (const x of AL.l) {
      const k = WEB ? alKe(x) : ""
      if (!M.has(k)) M.set(k, [])
      M.get(k).push(x)
    }
    for (const l of M.values()) l.sort((a, b) => o.d * (o.k === "n" ? v(a).localeCompare(v(b), "es", { numeric: true }) : v(a) - v(b)))
    // primero lo mío, después las demás personas y al final los grupos propios
    const yo = WEB ? "@" + WEB.yo.id : "",
      r = (k) => (k === yo ? 0 : k[0] === "@" ? 1 : 2)
    return [...M].sort((a, b) => r(a[0]) - r(b[0]) || alNo(a[0]).localeCompare(alNo(b[0]), "es", { numeric: true }))
  }
  async function alMueve(ids) {
    const ks = [...new Set([...(WEB ? ["@" + WEB.yo.id] : []), ...AL.l.map(alCr), ...Object.values(alGr)])].filter((k) => k !== "@"),
      ya = new Set(ids.map((i) => alKe(AL.l.find((x) => x.id === i)))),
      op = ks.filter((k) => ya.size > 1 || !ya.has(k)),
      e = await elige(ids.length > 1 ? `Mover ${ids.length} alternativas` : `Mover “${AL.l.find((x) => x.id === ids[0]).n}”`, "El grupo cambia para todo el equipo. El contenido no se toca.", [
        ...op.map((k, i) => ["g" + i, alNo(k)]),
        ["+", "Grupo nuevo…"],
        ["", "Cancelar"],
      ])
    if (!e) return
    if (e !== "+") return alPon(ids, op[+e.slice(1)])
    alEd = { t: "g", ids, v: "" }
    panelAl()
  }
  async function alBorra(ids) {
    const l = AL.l.filter((x) => ids.includes(x.id) && !x.q),
      no = ids.length - l.length,
      d = $("dal")
    if (!l.length) return avisar("Están bloqueadas: no se pueden borrar.")
    if (l.length >= AL.l.length) return avisar("Tiene que quedar al menos una alternativa.")
    d.close()
    const si2 = await preguntar(
      l.length > 1 ? `¿Borrar ${l.length} alternativas?` : `¿Borrar “${l[0].n}”?`,
      (l.length > 1 ? l.map((x) => x.n).join(", ") + ". " : "") +
        (no ? `${no === 1 ? "Una está bloqueada y queda" : no + " están bloqueadas y quedan"}. ` : "") +
        (WEB ? (l.length > 1 ? "Desaparecen para todos. La base conserva una copia por si hay que recuperarlas." : "Desaparece para todos. La base conserva una copia por si hay que recuperarla.") : "Esto no se puede deshacer."),
    )
    if (si2) {
      const t = Date.now(),
        ac = l.includes(act())
      AL.l = AL.l.filter((x) => !l.includes(x))
      for (const x of l) AL.d[x.id] = t
      if (ac) abreAlt(AL.l[0].id)
      guardaAL()
      subir()
      avisar(l.length > 1 ? "Alternativas borradas." : "Alternativa borrada.")
      alSe.clear()
      alMe = null
    }
    panelAl()
    d.showModal()
  }
  function panelAl() {
    const d = $("dal"),
      ed = modo === "ed",
      o = alOrd(),
      G2 = alGrupos(),
      pl = UI.alP || {},
      cab2 = (k, n, c = "") => `<button data-ao="${k}" class="${c}${o.k === k ? " on" : ""}" aria-label="Ordenar por ${n.toLowerCase()}">${n}${o.k === k ? `<i class="${o.d < 0 ? "ba" : ""}"></i>` : ""}</button>`,
      campo = (v, b, ph) => `<form class="alE" id="aE"><input id="aI" maxlength="60" aria-label="${ph}" placeholder="${ph}" value="${esc(v)}"><button class="pri">${b}</button><button type="button" id="aEx">Cancelar</button></form>`
    for (const i of [...alSe]) if (!AL.l.some((x) => x.id === i)) alSe.delete(i)
    const acc2 = (x) => {
      const ac = x.id === AL.a
      return `<div class="alA">${ac ? "" : `<button data-cmp="${x.id}">Comparar con la abierta</button>`}${x.q ? "" : `<button data-ar="${x.id}">Renombrar</button>`}<button ${ac ? 'id="aD"' : `data-ad="${x.id}"`}>Duplicar</button>${WEB ? `<button data-am="${x.id}">Mover a…</button>` : ""}${ac && WEB ? '<button id="aV">Versiones anteriores</button>' : ""}${AL.l.length > 1 && !x.q ? `<button data-ab="${x.id}">Borrar</button>` : ""}</div>`
    }
    const ren = (x) => {
      const ac = x.id === AL.a,
        [pn, pp] = PLZ1.total ? alPu(x) : [0, 0],
        pu = PLZ1.total ? `<span class="alM">${n0.format(pn - pp)}</span><span class="alM">${n0.format(pp)}</span><span class="alM alZ">${n0.format(pn)}</span>` : ""
      if (alEd && alEd.t === "n" && alEd.id === x.id) return campo(x.n, "Guardar", "Nombre de la alternativa")
      return `<div class="alR${ac ? " on" : ""}${alSe.has(x.id) ? " se" : ""}">${ed && WEB ? `<label class="alC"><input type="checkbox" data-ac2="${x.id}" aria-label="Elegir ${esc(x.n)}" ${alSe.has(x.id) ? "checked" : ""}></label>` : "<i></i>"}<button data-al="${x.id}" aria-current="${ac}" title="${esc(x.n)}"><b>${esc(x.n)}</b><span class="alM">${n0.format(alM2(x))}</span>${pu}<span class="alF">${x.t ? cuando(x.t) : ""}${WEB && x.au ? `<em>${esc(WEB.nube.quien(x.au).nombre)}</em>` : ""}</span></button>${WEB ? `<button class="alL${x.q ? " on" : ""}" data-lk="${x.id}" aria-pressed="${!!x.q}" ${ed ? "" : "disabled"} aria-label="${x.q ? "Bloqueada. Desbloquear" : "Bloquear"}" title="${x.q ? "Bloqueada: no se puede editar" : "Bloquear"}">${CAN(x.q)}</button>` : ""}${ed ? `<button class="alX" data-ame="${x.id}" aria-expanded="${alMe === x.id}" aria-label="Acciones de ${esc(x.n)}">⋯</button>` : ""}</div>${ed && alMe === x.id ? acc2(x) : ""}`
    }
    const y0 = d.querySelector(".alB") ? d.querySelector(".alB").scrollTop : 0
    d.innerHTML = `<div class="ti"><h2>Alternativas</h2><button id="aX" aria-label="Cerrar">×</button></div><div class="alT${PLZ1.total ? " alPb" : ""}"><div class="alH"><i></i><div>${cab2("n", "Nombre")}${cab2("m", "m²", "alM")}${PLZ1.total ? cab2("s", "Espectadores sentados", "alM") + cab2("p", "Espectadores parados", "alM") + cab2("e", "Espectadores totales", "alM") : ""}${cab2("t", "Último cambio", "alF")}</div></div><div class="alB">${G2.map(([k, l]) => {
      const c = !!pl[k] && !(alEd && l.some((x) => x.id === alEd.id))
      return (WEB ? (alEd && alEd.t === "r" && alEd.id === k ? campo(k, "Guardar", "Nombre del grupo") : `<div class="alG"><button data-ag="${esc(k)}" aria-expanded="${!c}"><i class="${c ? "ce" : ""}"></i><b>${esc(alNo(k))}</b><span>${l.length}</span></button>${ed && k[0] !== "@" ? `<button data-agr="${esc(k)}">Renombrar</button>` : ""}</div>`) : "") + (c ? "" : l.map(ren).join(""))
    }).join("")}</div></div>${alEd && alEd.t === "g" ? campo("", "Mover", "Nombre del grupo nuevo") : alSe.size ? `<div class="alS"><b>${alSe.size} ${alSe.size === 1 ? "elegida" : "elegidas"}</b><button id="aSm">Mover a…</button><button id="aSb">Borrar</button><button id="aSn">Soltar</button></div>` : ""}${ed ? '<div class="fila alN"><button id="aN">Empezar una en blanco</button><button id="aRe">Descargar respaldo</button><button id="aRt">Traer un respaldo</button><input type="file" id="aRf" accept=".json" hidden></div>' : ""}${WEB ? "" : `<p class="s">${nube === "ok" ? "Los cambios se guardan solos, en tu cuenta." : "Los cambios se guardan solos, en este navegador."}</p>`}`
    d.querySelector(".alB").scrollTop = y0
    const on = (i, f) => {
        if ($(i)) $(i).onclick = f
      },
      ca = (a, f) => d.querySelectorAll(`[data-${a}]`).forEach((b) => (b.onclick = () => f(b.getAttribute("data-" + a), b))),
      de = (i) => AL.l.find((x) => x.id === i)
    on("aX", () => d.close())
    ca("ao", (k) => {
      UI.alO = { k, d: o.k === k ? -o.d : k === "n" ? 1 : -1 }
      guardaUI()
      panelAl()
    })
    ca("ag", (k) => {
      UI.alP = { ...pl, [k]: pl[k] ? 0 : 1 }
      guardaUI()
      panelAl()
    })
    ca("agr", (k) => ((alEd = { t: "r", id: k }), panelAl()))
    ca("ame", (i) => {
      alMe = alMe === i ? null : i
      panelAl()
      const b = d.querySelector(`[data-ame="${i}"]`)
      b.focus()
      if (alMe) b.closest(".alR").nextElementSibling.scrollIntoView({ block: "nearest" })
    })
    ca("lk", (i) => trabaW(de(i), !de(i).q))
    ca("cmp", (i) => (d.close(), compara(i)))
    ca("am", (i) => alMueve([i]))
    ca("ab", (i) => alBorra([i]))
    ca("ar", (i) => ((alEd = { t: "n", id: i }), panelAl()))
    ca("ad", (i) => {
      const a = de(i),
        n = { id: idA(), n: nomW(a.n), t: Date.now(), ...(WEB ? { nu: 1, v: 0, b: "", bn: "", au: WEB.yo.id, cr: WEB.yo.id } : {}), s: a.s }
      AL.l.push(n)
      guardaAL()
      subir()
      alMe = n.id
      panelAl()
      avisar(`${n.n}: copia de ${a.n}.`)
    })
    d.querySelectorAll("[data-ac2]").forEach(
      (b) =>
        (b.onchange = () => {
          b.checked ? alSe.add(b.dataset.ac2) : alSe.delete(b.dataset.ac2)
          panelAl()
          d.querySelector(`[data-ac2="${b.dataset.ac2}"]`).focus()
        }),
    )
    on("aSm", () => alMueve([...alSe]))
    on("aSb", () => alBorra([...alSe]))
    on("aSn", () => (alSe.clear(), panelAl()))
    if ($("aE")) {
      const I = $("aI")
      I.focus()
      I.select()
      $("aEx").onclick = () => ((alEd = null), panelAl())
      I.onkeydown = (e) => {
        if (e.key !== "Escape") return
        e.preventDefault()
        e.stopPropagation()
        $("aEx").click()
      }
      $("aE").onsubmit = (e) => {
        e.preventDefault()
        const v = I.value.trim().replace(/^@+/, ""),
          q = alEd
        if (!v) return I.focus()
        if (q.t === "g") return alPon(q.ids, v)
        if (q.t === "r") {
          // el pliegue sigue al nombre
          if (pl[q.id]) UI.alP = { ...pl, [v]: 1 }
          return alPon(AL.l.filter((x) => alGr[x.id] === q.id).map((x) => x.id), v)
        }
        const a = de(q.id)
        alEd = null
        if (a && a.n !== v) {
          a.n = v
          a.t = Date.now()
          guardaAL()
          subir()
          pintaAl()
        }
        panelAl()
      }
    }
    d.querySelectorAll("[data-al]").forEach(
      (b) =>
        (b.onclick = async () => {
          if (b.dataset.al === AL.a) return d.close()
          if (!(await saleW())) return
          guardaAct()
          abreAlt(b.dataset.al)
          d.close()
          avisar("Abierta: " + act().n + ".")
        }),
    )
    on("aD", () => {
      guardaAct()
      const a = act(),
        n = { id: idA(), n: WEB ? nomW(a.n) : libre("Alternativa"), t: Date.now(), ...(WEB ? { nu: 1, v: 0, b: "", bn: "", au: WEB.yo.id, cr: WEB.yo.id } : {}), s: foto() }
      AL.l.push(n)
      AL.a = n.id
      alMe = null
      miraW("e")
      guardaAL()
      subir()
      pintaAl()
      panelAl()
      avisar(`${n.n} arranca como copia de ${a.n}.`)
    })
    on("aRe", respaldo)
    on("aRt", () => $("aRf").click())
    if ($("aRf"))
      $("aRf").onchange = (e) => {
        const f = e.target.files[0]
        d.close()
        if (f) traeResp(f)
      }
    on("aN", async () => {
      if (!(await saleW())) return
      guardaAct()
      const n = {
        id: idA(),
        n: libre("Alternativa"),
        t: Date.now(),
        ...(WEB ? { nu: 1, v: 0, b: "", bn: "", au: WEB.yo.id, cr: WEB.yo.id } : {}),
        s: JSON.stringify({ v: 3, P: [], AB: [], N: [-1, 4], Y: [], Q: escenas(), X: decision(), H: cotas(), U: semilla() }),
      }
      const q = foto()
      inicial()
      N = [-1, 4]
      Y = []
      n.s = foto()
      poner(q)
      AL.l.push(n)
      subir()
      abreAlt(n.id)
      d.close()
      avisar(n.n + ": en blanco, solo con la cancha.")
    })
  }
  $("dal").addEventListener("click", (e) => {
    if (e.target.id === "aV") panelVe()
  })
  $("alt").onclick = () => {
    alMe = alEd = null
    alSe.clear()
    panelAl()
    $("dal").showModal()
    if (WEB) alLee()
  }
  function iniciaAl() {
    if (WEB) return iniciaW()
    try {
      const g = JSON.parse(localStorage.getItem("mesa-alts"))
      if (g && g.l && g.l.length) AL = { a: g.a, l: g.l, d: g.d || {} }
    } catch (e) {}
    const s = foto()
    if (!AL.l.length) {
      const v = P.length <= 1 && !Y.length && AB.length <= 1 && JSON.stringify([Q, U]) === JSON.stringify([escenas(), semilla5()])
      AL.l = [{ id: idA(), n: "Alternativa 1", t: v ? 0 : Date.now(), s }]
      AL.a = AL.l[0].id
    } else {
      if (!act()) AL.a = AL.l[0].id
      const a = act()
      if (igU(a.s) !== s) {
        a.s = s
        a.t = Date.now()
      }
    }
    guardaAL()
    pintaAl()
    conecta()
  }
  // copia en la cuenta: un documento por alternativa, gana el cambio más nuevo
  async function conecta() {
    try {
      const db = window.claude && window.claude.use ? await window.claude.use("db") : null
      if (!db) return
      const c = db.collection("alternativas")
      c.onSnapshot(
        (q) => {
          if (q.metadata.fromCache) return
          junta(q.docs.map((d) => ({ id: d.id, ...d.data() })))
          base = c
          nube = "ok"
          subir()
        },
        () => {
          base = null
          nube = ""
        },
      )
    } catch (e) {}
  }
  function junta(r) {
    let ca = false,
      re = false
    const v = AL.l.length === 1 && !AL.l[0].t && !AL.l[0].u
    guardaAct()
    const pris = v && !AL.l[0].t
    for (const d of r) {
      if (typeof d.t !== "number") continue
      const L = AL.l.find((x) => x.id === d.id)
      if (d.del) {
        if (L && d.t >= L.t) {
          if (AL.l.length > 1) {
            AL.l = AL.l.filter((x) => x !== L)
            ca = true
            if (AL.a === L.id) re = true
          }
        }
        AL.d[d.id] = Math.max(AL.d[d.id] || 0, d.t)
        continue
      }
      if (typeof d.s !== "string" || typeof d.n !== "string") continue
      if (AL.d[d.id] >= d.t) continue
      if (!L) {
        AL.l.push({ id: d.id, n: d.n, t: d.t, s: d.s, u: d.t })
        ca = true
      } else if (d.t > L.t) {
        if (L.id === AL.a && L.s !== d.s) re = true
        Object.assign(L, { n: d.n, t: d.t, s: d.s, u: d.t })
        ca = true
      } else if (d.t === L.t) L.u = d.t
    }
    if (pris && AL.l.length > 1) {
      AL.l.shift()
      re = true
    }
    if (!act() || (pris && re)) AL.a = [...AL.l].sort((a, b) => b.t - a.t)[0].id
    if (ca || re) guardaAL()
    if (re) {
      abreAlt(AL.a)
      avisar("Abierta: " + act().n + ", como la dejaste en tu cuenta.")
    }
    pintaAl()
    if ($("dal").open) panelAl()
  }
  function subir() {
    if (WEB) return subirW()
    clearTimeout(tN)
    tN = setTimeout(async () => {
      if (!base || sube) return
      const x = AL.l.find((q) => q.t && q.t !== q.u),
        k = Object.keys(AL.d).find((i) => AL.d[i] > 0 && !(AL.dv || {})[i])
      if (!x && !k) return
      sube = true
      try {
        if (x) {
          const t = x.t
          await base.doc(x.id).set({ n: x.n, t, s: x.s })
          x.u = t
        } else {
          await base.doc(k).set({ del: true, t: AL.d[k] })
          AL.dv = { ...AL.dv, [k]: 1 }
        }
        guardaAL()
        sube = false
        subir()
      } catch (e) {
        sube = false
        if (e && e.code === "unavailable") setTimeout(subir, 20000)
        else {
          base = null
          nube = ""
        }
      }
    }, 1200)
  }
  // ===== escaleras, rampas y núcleos como bloque: una tipología que se repite en cada nivel, se mueve y gira entera
  const TE = { u: "En U", r: "Recta", l: "En L", c: "Caracol" },
    TR = { u: "En U", r: "Recta", l: "En L" },
    ALZ = 0.175,
    HUE = 0.28,
    rig = (y) => !!(y && (y.e || SI[y.t].q)),
    tips = (y) => (y.t === "ram" ? TR : TE)
  let ulT = { esc: "u", ram: "u" },
    CP = null,
    dup = 0
  const hN = (l) => Math.max(0.5, cota(l + 1) - cota(l)),
    alz = (h) => Math.max(2, Math.ceil(h / ALZ - 1e-6)),
    tramosN = (y) => {
      const r = []
      for (let l = y.a; l < y.b; l++) r.push(l)
      return r.length ? r : [y.a < N[1] ? y.a : N[1] - 1]
    },
    hMax = (y) => Math.max(...tramosN(y).map(hN)),
    anc = (y) => y.w || (y.t === "ram" ? 2 : 1.8),
    larR = (y) => y.L || Math.ceil((hMax(y) / 0.08 / (y.e === "r" ? 1 : 2)) * 2) / 2
  const VU = 5,
    vue = (y, h) => (y.t === "ram" ? 1 : y.e === "u" ? Math.max(1, Math.ceil(h / VU - 1e-6)) : y.e === "c" ? Math.max(1, Math.round(alz(h) / 21)) : 1),
    maxT = (y, h) => Math.ceil(alz(h) / (2 * vue(y, h))),
    largoT = (n, w) => {
      const k = Math.ceil(n / 18)
      return (n - k) * HUE + (k - 1) * w
    }
  // medidas del bloque: las fija el nivel más alto, así la caja es la misma en todos
  function cajE(y) {
    const w = anc(y),
      R = y.t === "ram",
      n = alz(hMax(y)),
      L = larR(y)
    if (y.e === "c") return [2 * w + 0.3, 2 * w + 0.3]
    if (y.e === "r") return [R ? L : largoT(n, w), w]
    const m = R ? L : y.e === "u" ? (Math.max(...tramosN(y).map((l) => maxT(y, hN(l)))) - 1) * HUE : largoT(Math.ceil(n / 2), w)
    return y.e === "u" ? [m + 2 * w, 2 * w + 0.2] : [m + w, m + w]
  }
  // piezas de un tramo entre dos niveles, en ejes del bloque. t: 0 abajo, 1 arriba
  const piC = {}
  function piezas(y, l) {
    const w = anc(y),
      R = y.t === "ram",
      h = hN(l),
      k = [y.t, y.e, w, larR(y), hMax(y), h, y.m || 0].join()
    if (piC[k]) return piC[k]
    const [U, Z] = cajE(y),
      u0 = -U / 2,
      v0 = -Z / 2,
      o = [],
      cm = [],
      n = R ? 0 : alz(h),
      sg = y.m ? -1 : 1,
      q = (g, z, t, d) => o.push({ g: g.map((p) => [p[0], p[1] * sg]), z, t, d }),
      re = (a, b, c, d) => [
        [a, b],
        [c, b],
        [c, d],
        [a, d],
      ]
    // tramo recto: desde (x,v), en dirección dx o dy, con c escalones; devuelve el largo
    const tr = (x, v, dx, dy, i0, i1, Lg) => {
        const c = R ? Math.max(6, Math.round(Lg / 1.5)) : i1 - i0 - 1,
          p = R ? Lg / c : HUE,
          px = -dy,
          py = dx
        for (let i = 0; i < c; i++) {
          const a = i * p,
            b = a + p,
            e = (s) => [
              [x + dx * a, v + dy * a],
              [x + dx * b, v + dy * b],
              [x + dx * b + px * s, v + dy * b + py * s],
              [x + dx * a + px * s, v + dy * a + py * s],
            ],
            f = R ? i0 + ((i1 - i0) * i) / c : (i0 + i + 1) / n,
            f1 = R ? i0 + ((i1 - i0) * (i + 1)) / c : f
          q(e(w), [f, f1], (f + f1) / 2)
        }
        return c * p
      },
      co = (x, v, dx, dy, i0, i1) => {
        const k = Math.ceil((i1 - i0) / 18)
        let d = 0,
          i = i0
        for (let j = 0; j < k; j++) {
          const c = Math.ceil((i1 - i) / (k - j))
          d += tr(x + dx * d, v + dy * d, dx, dy, i, i + c)
          i += c
          if (j < k - 1) {
            const a = x + dx * d,
              b = v + dy * d
            q(
              [
                [a, b],
                [a + dx * w, b + dy * w],
                [a + dx * w - dy * w, b + dy * w + dx * w],
                [a - dy * w, b + dx * w],
              ],
              [i / n, i / n],
              i / n,
              1,
            )
            d += w
          }
        }
        return d
      },
      vu = vue(y, h)
    if (y.e === "c") {
      const r = Z / 2,
        ri = 0.15
      for (let i = 0; i < n - 1; i++) {
        const a = (2 * PI * i * vu) / n,
          b = (2 * PI * (i + 1) * vu) / n,
          m = (a + b) / 2,
          f = (i + 1) / n
        q(
          [
            [ri * Math.cos(a), ri * Math.sin(a)],
            [r * Math.cos(a), r * Math.sin(a)],
            [r * Math.cos(m) * 1.004, r * Math.sin(m) * 1.004],
            [r * Math.cos(b), r * Math.sin(b)],
            [ri * Math.cos(b), ri * Math.sin(b)],
          ],
          [f, f],
          f,
        )
        cm.push([0.62 * r * Math.cos(m), 0.62 * r * Math.sin(m) * sg, f])
      }
      q(
        [
          [ri * Math.cos((2 * PI * (n - 1) * vu) / n), ri * Math.sin((2 * PI * (n - 1) * vu) / n)],
          [r * Math.cos((2 * PI * (n - 1) * vu) / n), r * Math.sin((2 * PI * (n - 1) * vu) / n)],
          [r, 0],
          [ri, 0],
        ],
        [1, 1],
        1,
        1,
      )
    } else if (y.e === "r") {
      if (R) {
        tr(u0, v0, 1, 0, 0, 1, U)
      } else co(u0, v0, 1, 0, 0, n)
      cm.push([u0, 0, 0], [Math.max(...o.map((p) => p.g[1][0])), 0, 1])
    } else if (y.e === "u") {
      const m = U - 2 * w,
        x0 = u0 + w,
        x2 = x0 + m,
        K = 2 * vu
      let i = 0
      for (let j = 0; j < K; j++) {
        const c = R ? 0.5 : Math.ceil((n - i) / (K - j)),
          e = j === K - 1 ? (R ? 1 : n) : i + c,
          f = R ? e : e / n
        if (j % 2 === 0) {
          const L = R ? m : (c - 1) * HUE,
            x = x2 - L
          if (j === 0) q(re(u0, v0, x, v0 + w), [0, 0], 0, 1)
          tr(x, v0, 1, 0, i, e, m)
          q(re(x2, v0, -u0, -v0), [f, f], f, 1)
          cm.push([x, v0 + w / 2, R ? i : i / n], [x2 + w / 2, v0 + w / 2, f], [x2 + w / 2, -v0 - w / 2, f])
        } else {
          const L = R ? m : (c - 1) * HUE
          tr(x2, -v0, -1, 0, i, e, m)
          const x = x2 - L,
            u = j === K - 1
          q(
            u
              ? re(u0, -v0 - w, x, -v0)
              : [
                  [u0, v0],
                  [x0, v0],
                  [x0, 0.1],
                  [x, 0.1],
                  [x, -v0],
                  [u0, -v0],
                ],
            [f, f],
            f,
            1,
          )
          cm.push([x, -v0 - w / 2, f])
          if (!u) cm.push([u0 + w / 2, -v0 - w / 2, f], [u0 + w / 2, v0 + w / 2, f])
        }
        i = e
      }
    } else {
      const a = R ? 0.5 : Math.ceil(n / 2),
        f = R ? 0.5 : a / n,
        m = U - w,
        x = R ? tr(u0, v0, 1, 0, 0, a, m) : co(u0 + m - largoT(a, w), v0, 1, 0, 0, a)
      q(re(-u0 - w, v0, -u0, v0 + w), [f, f], f, 1)
      const e = R ? tr(-u0, v0 + w, 0, 1, a, 1, m) : co(-u0, v0 + w, 0, 1, a, n)
      cm.push([-u0 - w - x, v0 + w / 2, 0], [-u0 - w / 2, v0 + w / 2, f], [-u0 - w / 2, v0 + w + e, 1])
    }
    if (y.e !== "c") cm.forEach((p) => (p[1] *= sg))
    return (piC[k] = { o, cm, n, h, vu })
  }
  const giR = (y) => ((y.g || 0) * PI) / 180,
    aM = (y, p) => {
      const c = Math.cos(giR(y)),
        s = Math.sin(giR(y)),
        o = y.p[0]
      return [o[0] + p[0] * c - p[1] * s, o[1] + p[0] * s + p[1] * c]
    },
    cajaY = (y) => (SI[y.t].q ? [y.s, y.s] : cajE(y)),
    esqY = (y) => {
      const [u, v] = cajaY(y).map((x) => x / 2)
      return [
        [-u, -v],
        [u, -v],
        [u, v],
        [-u, v],
      ]
    }
  // recorta el recorrido entre dos avances
  const cmT = (cm, a, b) => {
    const r = []
    for (let i = 1; i < cm.length; i++) {
      const p = cm[i - 1],
        q = cm[i],
        d = q[2] - p[2],
        en = (t) => (d ? (t - p[2]) / d : 0)
      if (q[2] < a || p[2] > b) continue
      const x = d ? Math.max(0, en(a)) : 0,
        y = d ? Math.min(1, en(b)) : 1,
        f = (k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
      if (!r.length) r.push(f(x))
      r.push(f(y))
    }
    return r
  }
  function dibY(y, z) {
    const o = SI[y.t],
      on = y.k === si || ms.has(y.k),
      ex = esqY(y),
      bx = `<path d="${cam(ex)}Z" fill="${on ? "var(--link)" : "transparent"}" fill-opacity="${on ? 0.16 : 0}" stroke="${o.c}" stroke-width="${on ? 2 : 1.2}" stroke-opacity="${on ? 1 : 0.55}" ${on ? "" : 'stroke-dasharray="3 3"'} ${NV}/>`
    let x = "",
      t = ""
    if (o.q) {
      const r = y.s / 2
      return `<g transform="translate(${y.p[0][0]} ${y.p[0][1]}) rotate(${y.g || 0})">${on ? `<circle r="${y.s * 0.85}" style="fill:var(--link)" fill-opacity=".2"/>` : ""}<path d="M${-r} ${-r}h${y.s}v${y.s}h${-y.s}ZM${-r} ${-r}l${y.s} ${y.s}M${r} ${-r}l${-y.s} ${y.s}" fill="${o.c}" fill-opacity=".18" stroke="${o.c}" stroke-width="${o.w}" ${NV}/></g>`
    }
    const ra = y.t === "ram",
      C0 = y.e === "c" ? 0.5 : 0.36,
      sub = nl < y.b,
      baj = nl > y.a,
      pi = (P, des, has, tenue) => {
        let d = "",
          ds = ""
        for (const p of P.o) {
          if (p.t < des || p.t >= has) continue
          p.d ? (ds += cam(p.g) + "Z") : (d += cam(p.g) + "Z")
        }
        const fin = HUE * z < 2.4 && !ra
        return tenue
          ? `<path d="${d}${ds}" fill="none" stroke="${o.c}" stroke-width=".8" stroke-opacity="${fin ? 0.12 : 0.3}" ${ra ? 'stroke-dasharray="2 3"' : ""} ${NV}/>`
          : `<path d="${ds}" fill="${o.c}" fill-opacity=".1" stroke="${o.c}" stroke-width="1.3" ${NV}/><path d="${d}" fill="${o.c}" fill-opacity="${ra ? 0.16 : 0.2}" stroke="${o.c}" stroke-width="${ra ? 0 : fin ? 0.5 : 1.1}" stroke-opacity="${fin ? 0.45 : 0.9}" ${NV}/>`
      },
      g = 11 / z,
      fl = (r, c) =>
        r.length > 1
          ? `<path d="${cam(r)}" fill="none" stroke="${o.c}" stroke-width="2" ${NV}/><path d="${punta(r, g)}" fill="${o.c}"/>${c ? `<circle cx="${r[0][0]}" cy="${r[0][1]}" r="${3.6 / z}" fill="${o.c}"/>` : ""}`
          : ""
    const A = sub ? piezas(y, nl) : null,
      B = baj ? piezas(y, nl - 1) : null
    const CO = A ? C0 / A.vu : 0,
      cB = B ? 1 - (A ? 1 - C0 : 1) / B.vu : 0
    if (B) x += pi(B, cB, 2)
    if (A) x += pi(A, 0, CO) + (B ? "" : pi(A, CO, 1 / A.vu + 1e-6, 1))
    if (A) x += fl(cmT(A.cm, 0, CO * 0.97), 1)
    if (B) x += fl(cmT(B.cm, cB, 1), 0)
    if (A && y.e !== "c") {
      const r = cmT(A.cm, 0, CO),
        p = r[r.length - 1],
        v = r[r.length - 2] || p,
        dx = p[0] - v[0],
        dy = p[1] - v[1],
        d = Math.hypot(dx, dy) || 1,
        w = anc(y) * 0.62,
        a = dx / d,
        b = dy / d
      x += `<path d="M${p[0] - b * w - a * w * 0.35} ${p[1] + a * w - b * w * 0.35}L${p[0] + b * w + a * w * 0.35} ${p[1] - a * w + b * w * 0.35}" stroke="${o.c}" stroke-width="2.4" ${NV}/>`
    }
    if (z > 2.6) {
      const c = y.p[0],
        k = ex.map((p) => aM(y, p)),
        yb = Math.max(...k.map((p) => p[1])) + 15 / z,
        tx = [sub ? "sube a " + noc(nl + 1) : "", baj ? "baja a " + noc(nl - 1) : ""].filter(Boolean).join(", ")
      t = `<text x="${c[0]}" y="${yb}" text-anchor="middle" font-size="${12.5 / z}" style="fill:${o.c};paint-order:stroke;stroke:var(--club);stroke-width:${4 / z}">${tx[0].toUpperCase() + tx.slice(1)}</text>`
    }
    return `<g transform="translate(${y.p[0][0]} ${y.p[0][1]}) rotate(${y.g || 0})">${bx}${x}<path d="${cam(ex)}Z" fill="transparent"/></g>${t}`
  }
  // 3D: escalones reales en cada nivel, todos en una malla
  function solidoY(y, c, op, d) {
    const V = [],
      A = []
    for (const l of tramosN(y)) {
      if (l >= y.b) break
      const z0 = alt(l),
        H = alt(l + 1) - z0,
        P = piezas(y, l),
        e = y.t === "ram" ? 0.3 : Math.max(0.22, (H / (P.n || 20)) * 1.5)
      for (const p of P.o) {
        const g = p.g.map((q) => aM(y, q)),
          m = g.length,
          zt = g.map((q, i) => {
            const s = m === 4 && (i === 1 || i === 2)
            return z0 + H * (p.z[0] === p.z[1] ? p.z[0] : s ? p.z[1] : p.z[0])
          }),
          T3 = (a, b, c) => V.push(...a, ...b, ...c),
          s = g.map((q, i) => [q[0], zt[i], q[1]]),
          b = g.map((q, i) => [q[0], zt[i] - e, q[1]]),
          tri =
            m === 6
              ? [
                  [0, 1, 2],
                  [0, 2, 3],
                  [0, 3, 5],
                  [3, 4, 5],
                ]
              : Array.from({ length: m - 2 }, (_, i) => [0, i + 1, i + 2])
        tri.forEach(([i, j, k]) => {
          T3(s[i], s[j], s[k])
          T3(b[i], b[k], b[j])
        })
        for (let i = 0; i < m; i++) {
          const j = (i + 1) % m
          T3(s[i], b[i], b[j])
          T3(s[i], b[j], s[j])
          if (y.t !== "ram" || p.d || i % 2 === 0) A.push(...s[i], ...s[j])
        }
      }
    }
    if (!V.length) return
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(V), 3))
    g.computeVertexNormals()
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, transparent: op < 1, opacity: op, side: T.DoubleSide }))
    m.userData = d
    gr.add(m)
    const e = new T.BufferGeometry()
    e.setAttribute("position", new T.BufferAttribute(new Float32Array(A), 3))
    gr.add(new T.LineSegments(e, new T.LineBasicMaterial({ color: "#0b2b28", transparent: true, opacity: 0.55 })))
    if (y.e === "c")
      tubo(
        [
          [...y.p[0], alt(y.a)],
          [...y.p[0], alt(y.b) + 1],
        ],
        0.15,
        c,
        1,
        d,
      )
  }
  // girar con la manija, con imán a los ejes de la manzana y de la cancha
  const manG = (y) => {
    const [u] = cajaY(y)
    return aM(y, [u / 2 + 30 / V.z, 0])
  }
  function girarY(y, m) {
    let g = (Math.atan2(m[1] - y.p[0][1], m[0] - y.p[0][0]) * 180) / PI
    const e9 = G.cancha[4]
    for (const s of [0, 90, 180, -180, -90, e9, e9 + 90, e9 - 90, e9 + 180, e9 - 180]) if (Math.abs(g - s) < 2.5) g = s
    y.g = Math.round(g * 100) / 100
  }
  function manijaG() {
    $("hd").innerHTML = lisE().some(fijoE) ? "" : manGi(!!(ini && ini.G), "n") + (lisE()[0].q.pv ? manMo() : "")
  }
  // cambiar de tipología. Un recorrido viejo, por nudos, pasa a bloque en el mismo lugar
  function ponTipo(y, e) {
    marca()
    if (!y.e) {
      const v = y.p,
        a = v[0],
        b = v[v.length - 1],
        x = v.map((q) => q[0]),
        z = v.map((q) => q[1])
      y.g = Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 1800) / PI) / 10
      y.p = [[(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2]]
    }
    y.e = e
    if (e === "l" || e === "r" || e === "u") delete y.L
    ulT[y.t] = e
    cambio()
  }
  const icT = (e, c = "currentColor") =>
    `<svg viewBox="0 0 34 24" width="34" height="24" fill="none" stroke="${c}" stroke-width="1.7">${{ u: '<path d="M5 3h24v18H5zM5 12h18M9 3v18M13 3v18M17 3v18M21 3v18"/>', r: '<path d="M3 8h28v8H3zM7 8v8M11 8v8M15 8v8M19 8v8M23 8v8M27 8v8"/>', l: '<path d="M4 3h25v18h-8V11H4zM21 3v8h8M8 3v8M12 3v8M16 3v8M21 15h8M21 18h8"/>', c: '<circle cx="17" cy="12" r="10"/><path d="M17 12V2M17 12l7-7M17 12h10M17 12l7 7M17 12v10M17 12l-7 7M17 12H7M17 12l-7-7"/>' }[e]}</svg>`
  // copiar y pegar en el mismo lugar exacto de otro nivel
  function pegaY(j, ls) {
    const s = JSON.parse(j),
      o = SI[s.t],
      d = s.b - s.a
    let u
    for (const l of ls) {
      const y = { ...JSON.parse(j), k: seq++, a: l, b: l }
      if (o.v) {
        if (l >= N[1]) N = [N[0], l + 1]
        y.b = Math.min(Math.max(l + 1, l + d), N[1])
      } else if (d) y.b = Math.min(l + d, N[1])
      if (Y.some((q) => q.t === y.t && q.a === y.a && q.b === y.b && JSON.stringify(q.p) === JSON.stringify(y.p))) y.p = y.p.map((p) => [p[0] + 3, p[1] + 3])
      Y.push(y)
      u = y
    }
    return u
  }
  function copiaA(v) {
    const y = sy()
    if (!y || v === "") return
    const j = JSON.stringify(y),
      ls =
        v === "t" ? Array.from({ length: N[1] - N[0] + 1 }, (_, i) => N[0] + i).filter((l) => !Y.some((q) => q.t === y.t && q.a <= l && q.b >= l && JSON.stringify(q.p) === JSON.stringify(y.p))) : [+v]
    if (!ls.length) return avisar("Ya está en todos los niveles.")
    marca()
    const u = pegaY(j, ls)
    if (ls.length === 1) {
      nl = u.a
      si = u.k
    }
    cambio()
    avisar(ls.length === 1 ? `Copiado en ${nom(u.a)}, en el mismo lugar.` : `Copiado en ${ls.length} niveles, en el mismo lugar.`)
  }
  // partir: desde un nivel, otra escalera con su propia tipología
  function partirY(y, l) {
    marca()
    const n = { ...JSON.parse(JSON.stringify(y)), k: seq++, a: l }
    if (y.L == null && y.t === "ram") n.L = y.L = larR(y)
    y.b = l
    Y.push(n)
    si = n.k
    nl = l
    cambio()
    avisar("Son dos escaleras, en el mismo lugar. Elegí la tipología de esta.")
  }
  const gr1 = (v) => v.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    inp = (i, t, v, s) => `<label for="${i}">${t}<input id="${i}" inputmode="decimal" value="${v}"${s ? " " + s : ""}></label>`
  function fichaR() {
    const y = sy(),
      f = $("ficha"),
      o = SI[y.t],
      ed = modo === "ed",
      nu = !!o.q,
      li = !nu && !y.e,
      ls = y.b > y.a ? tramosN(y) : [],
      R = y.t === "ram",
      c = cajaY(y),
      T = tips(y)
    const niv = ls
        .map((l) => {
          if (li) return ""
          const h = hN(l),
            n = alz(h),
            Lg = larR(y) * (y.e === "r" ? 1 : 2)
          return `<tr><td>${noc(l)} a ${noc(l + 1)}</td><td>${n2(h)} m</td><td>${R ? gr1((h / Lg) * 100) + " %" : n + " de " + gr1((h / n) * 100) + " cm" + (y.e === "u" && vue(y, h) > 1 ? `<br>en ${2 * vue(y, h)} tramos` : "")}</td></tr>`
        })
        .join(""),
      nz =
        ls.length > 1
          ? `<label class="s" for="yh">Usar otra tipología desde</label><select id="yh"><option value="">No, la misma en todos</option>${ls
              .slice(1)
              .map((l) => `<option value="${l}">${nom(l)}</option>`)
              .join("")}</select>`
          : ""
    f.innerHTML = `<div class="ti"><h2>${esc(y.n || o.n)}</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">${y.n ? o.n + ". " : ""}${y.a === y.b ? nom(y.a) : (o.v ? "Va " : "Actúa ") + rango(y)}.</p>${
      ed
        ? `
  ${
    nu
      ? ""
      : acc(
          "yt",
          "Tipología",
          li ? "Por nudos" : T[y.e],
          `${li ? '<p class="s">Está dibujada por nudos. Elegí una tipología y pasa a ser un bloque.</p>' : ""}<div class="cas">${Object.keys(T)
            .map((e) => `<button class="ca${y.e === e ? " on" : ""}" data-te="${e}" aria-pressed="${y.e === e}">${icT(e)}${T[e]}</button>`)
            .join("")}</div>${li ? "" : nz}`,
        )
  }
  ${acc("yv", "Niveles", y.a === y.b ? noc(y.a) : noc(y.a) + " a " + noc(y.b), `<div class="num"><label for="ya">${o.v ? "Arranca en" : "Desde"}<select id="ya">${niveles(y.a)}</select></label><label for="yb">${o.v ? "Llega a" : "Hasta"}<select id="yb">${niveles(y.b)}</select></label></div>${niv ? `<table class="ty"><thead><tr><th>Tramo</th><th>Altura</th><th>${R ? "Pendiente" : "Alzadas"}</th></tr></thead><tbody>${niv}</tbody></table>` : ""}`)}
  ${li ? "" : acc("ym", "Medidas", n2(c[0]) + " × " + n2(c[1]) + " m", `<div class="num">${nu ? inp("ys", "Lado (m)", n2(y.s)) : inp("yw", "Ancho del tramo (m)", n2(anc(y))) + (R ? inp("yL", y.e === "r" ? "Largo (m)" : "Largo de cada tramo (m)", n2(larR(y))) : "")}</div>${nu ? "" : '<button id="yx">Espejar</button>'}`)}
  ${giroH()}
  ${acc("yo", "Nombre", y.n ? esc(y.n) : "Sin nombre", `<input id="yn" class="ynn" maxlength="50" aria-label="Nombre" value="${esc(y.n || "")}">`)}
  ${dzY(y)}${enE(y)}<div class="fila pie">${li ? '<button id="yi">Invertir</button>' : ""}<button id="yk">Duplicar</button><button id="yd">Borrar</button></div>`
        : ""
    }`
    $("fX").onclick = () => elegir(null)
    if (!ed) return
    oyeE(y)
    oyeDz(y)
    oyeAc()
    oyeGi()
    f.querySelectorAll("[data-te]").forEach(
      (b) =>
        (b.onclick = () => {
          if (y.e !== b.dataset.te) ponTipo(y, b.dataset.te)
        }),
    )
    const on = (i, g) => {
        if ($(i)) $(i).onchange = g
      },
      nu2 = (i, mn, mx, g) =>
        on(i, (e) => {
          const v = num(e.target.value)
          if (isFinite(v)) {
            marca()
            g(Math.max(mn, Math.min(mx, v)))
          }
          cambio()
        })
    const lv = () => {
      marca()
      let a = +$("ya").value,
        b = +$("yb").value
      if (a > b) [a, b] = [b, a]
      if (o.v && a === b && y.e) {
        if (b < N[1]) b++
        else a--
      }
      y.a = a
      y.b = b
      if (nl < a || nl > b) nl = a
      cambio()
    }
    on("ya", lv)
    on("yb", lv)
    on("yh", (e) => {
      if (e.target.value !== "") partirY(y, +e.target.value)
    })
    nu2("ys", 2, 25, (v) => (y.s = v))
    nu2("yw", 0.6, 8, (v) => (y.w = v))
    nu2("yL", 2, 80, (v) => (y.L = v))
    nu2("yg", -360, 360, (v) => (y.g = v))
    on("yn", (e) => {
      marca()
      y.n = e.target.value.trim()
      cambio()
    })
    if ($("y9"))
      $("y9").onclick = () => {
        marca()
        y.g = (((y.g || 0) + 90 + 180) % 360) - 180
        cambio()
      }
    if ($("yx"))
      $("yx").onclick = () => {
        marca()
        y.m = y.m ? 0 : 1
        cambio()
      }
    if ($("yi"))
      $("yi").onclick = () => {
        marca()
        y.p.reverse()
        cambio()
      }
    $("yk").onclick = () => {
      marca()
      const n = { ...JSON.parse(JSON.stringify(y)), k: seq++ }
      n.p = n.p.map((p) => [p[0] + 4, p[1] + 4])
      Y.push(n)
      si = n.k
      cambio()
      avisar("Duplicado al lado. Arrastralo a su lugar.")
    }
    $("yd").onclick = borrarS
  }
  // ===== escala urbana: manchas, flujos y nodos. Cada elemento dice en qué escalas se ve y qué le aporta al club
  const UR = {
      ver: { n: "Área verde", g: "m", c: "#2f9e44" },
      plz: { n: "Plaza", g: "m", c: "#8ab800" },
      equ: { n: "Equipamiento", g: "m", c: "#7a3fc4" },
      inf: { n: "Área de influencia", g: "m", c: "#1f6fd1" },
      tpr: { n: "Tránsito principal", g: "l", c: "#e8590c", w: 8, f: 1 },
      avp: { n: "Avenida o bulevar", g: "l", c: "#e8590c", w: 6.5 },
      tse: { n: "Tránsito secundario", g: "l", c: "#f2a104", w: 5, f: 1 },
      pea: { n: "Recorrido peatonal", g: "l", c: "#0c8f7e", w: 4, f: 1, d: "1 9" },
      bor: { n: "Borde o barrera", g: "l", c: "#5b5f72", w: 5, d: "14 8" },
      nod: { n: "Nodo", g: "p", c: "#e8590c" },
    },
    EA = { C: "Ciudad", E: "Entorno", M: "Manzana" }
  const esA = () => {
      const c = Math.min(W / 9600, A / 6900),
        e = Math.min(W / 1650, A / 1120),
        m = Math.min(W / 345, A / 215)
      return V.z < Math.sqrt(c * e) ? "C" : V.z < Math.sqrt(e * m) ? "E" : "M"
    },
    veU = (u) => CA.urb && u.e.includes(esA()),
    urb = (k) => U.find((u) => u.k === k)
  let fu = "p"
  // línea suave que pasa por los puntos
  const sua = (v) => {
    const n = v.length
    if (n < 3) return v.map((p) => [p[0], p[1]])
    const o = []
    for (let i = 0; i < n - 1; i++) {
      const a = v[i - 1] || v[i],
        b = v[i],
        c = v[i + 1],
        d = v[i + 2] || c
      for (let j = 0; j < 7; j++) {
        const t = j / 7,
          f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
        o.push([f(0), f(1)])
      }
    }
    o.push([v[n - 1][0], v[n - 1][1]])
    return o
  }
  // las manchas se dibujan con las esquinas redondeadas; los nudos quedan donde se marcaron
  const redon = (v) => {
      const n = v.length,
        o = []
      if (v.some((p) => Math.abs(p[2] || 0) > 0.05)) return bordes(v)
      for (let i = 0; i < n; i++) {
        const a = v[(i + n - 1) % n],
          b = v[i],
          c = v[(i + 1) % n],
          r = (q) => {
            const d = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1,
              k = Math.min(0.32, 24 / d)
            return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]
          },
          p = r(a),
          q = r(c)
        for (let j = 0; j <= 5; j++) {
          const t = j / 5
          o.push([p[0] * (1 - t) ** 2 + 2 * b[0] * t * (1 - t) + q[0] * t * t, p[1] * (1 - t) ** 2 + 2 * b[1] * t * (1 - t) + q[1] * t * t])
        }
      }
      return o
    },
    midL = (q) => {
      let L = largoL(q) / 2
      for (let i = 1; i < q.length; i++) {
        const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])
        if (d >= L && d) return [q[i - 1][0] + ((q[i][0] - q[i - 1][0]) * L) / d, q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * L) / d]
        L -= d
      }
      return q[0]
    }
  const geoU = (u) => {
      const g = UR[u.t].g
      return g === "m" ? redon(u.v) : g === "l" ? sua(u.v) : [[u.v[0][0], u.v[0][1]]]
    },
    medU = (q) => [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length]
  // punto del contorno de la manzana más cercano
  const alClub = (c) => {
    let m = 1e9,
      r = [0, 0]
    const z = G.mz
    for (let i = 0; i < z.length; i++) {
      const a = z[i],
        b = z[(i + 1) % z.length],
        x = b[0] - a[0],
        y = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((c[0] - a[0]) * x + (c[1] - a[1]) * y) / (x * x + y * y || 1))),
        p = [a[0] + x * t, a[1] + y * t],
        d = Math.hypot(p[0] - c[0], p[1] - c[1])
      if (d < m) {
        m = d
        r = p
      }
    }
    return r
  }
  // ángulo de lectura: nunca cabeza abajo
  const lee = (a) => {
      a = ((((a + 90) % 180) + 180) % 180) - 90
      return a
    },
    enL = (q, d) => {
      for (let i = 1; i < q.length; i++) {
        const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])
        if (d <= l && l) return [q[i - 1][0] + ((q[i][0] - q[i - 1][0]) * d) / l, q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * d) / l]
        d -= l
      }
      return q[q.length - 1]
    }
  // lugar del nombre: acostado sobre el recorrido, en el tramo más recto; si no entra, al costado
  const enVista = (x, y, an) => {
    const [X, Y] = pX(x, y)
    return X > an / 2 + 6 && X < W - an / 2 - 6 && Y > 64 && Y < A - 64
  }
  function sitioL(q, an, sep, z, libre, ob) {
    const L = largoL(q)
    let m = null
    if (L * z > an * 1.15)
      for (const f of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) {
        const s = an / z / 2,
          c = L * f
        if (c - s < 0 || c + s > L) continue
        const a = enL(q, c - s),
          b = enL(q, c + s),
          p = enL(q, c),
          d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          g = lee((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI),
          r = (g * PI) / 180,
          fl = Math.max(
            ...[-0.5, 0, 0.5].map((k) => {
              const w = enL(q, c + s * k * 2 * 0.99)
              return (w[0] - a[0]) * Math.sin(r) - (w[1] - a[1]) * Math.cos(r)
            }),
          ),
          x = a[0] + (b[0] - a[0]) / 2 + Math.sin(r) * (fl + sep / z),
          y = a[1] + (b[1] - a[1]) / 2 - Math.cos(r) * (fl + sep / z),
          de = Math.abs(fl) * z + (enVista(x, y, an) ? 0 : 200) + (libre(x * z, y * z, an, g) ? 0 : 1e3)
        if (!m || de < m.de - 1) m = { x, y, g, de, an: "middle" }
      }
    if (m && m.de < 1e3) return m
    const a = enL(q, L * 0.4),
      b = enL(q, L * 0.6),
      em = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0])
    let r = null
    for (const f of [0.5, 0.35, 0.65, 0.8, 0.2])
      for (const l of [-1, 1]) {
        const p = enL(q, L * f),
          x = em ? p[0] + (l * (sep + 5 + an / 2)) / z : p[0],
          y = em ? p[1] + 4 / z : p[1] + (l < 0 ? -(sep + 3) : sep + 13) / z,
          X = x * z,
          Y = y * z - 4,
          de = ob.reduce((n, o) => n + (Math.abs(o[0] - X) < an / 2 + 3 && Math.abs(o[1] - Y) < 8), 0) * 10 + (libre(X, Y, an, 0) ? 0 : 1e3) + (enVista(x, y, an) ? 0 : 200) + Math.abs(f - 0.5)
        if (!r || de < r.de) r = { x, y, g: 0, de, an: "middle", c: 1 }
      }
    return r
  }
  // no repite el nombre de una calle que ya está marcada como flujo
  const yaU = (c) => !U.some((u) => veU(u) && UR[u.t].g === "l" && u.n && (u.n.split(" ").pop() === c[0].split(" ").pop() || (/168/.test(u.n) && /168/.test(c[0]))))
  function urbano() {
    const z = V.z,
      g = $("ur")
    if (!CA.urb || CA.sd || esN || esc3) {
      g.innerHTML = ""
      return
    }
    let a = "",
      l = "",
      t = ""
    const es0 = esA(),
      F = { C: { w: 0.42, p: 3, t: 11, n: 8 }, E: { w: 0.62, p: 4, t: 12, n: 10 }, M: { w: 1, p: 8, t: 13, n: 13 } }[es0],
      ps = es0 === "C" ? G.hit.map((c) => [c[1] * z, c[2] * z - 12, c[0].length * 7, 16]) : [],
      og = { p: 0, l: 1, m: 2 }
    const cj = (x, y, an, gi) => {
        const r = (gi * PI) / 180,
          c = Math.abs(Math.cos(r)),
          s = Math.abs(Math.sin(r))
        return [x, y, an * c + 13 * s, an * s + 13 * c]
      },
      libre = (x, y, an, gi) => {
        const b = cj(x, y, an, gi)
        return !ps.some((p) => Math.abs(p[0] - b[0]) < (p[2] + b[2]) / 2 + 3 && Math.abs(p[1] - b[1]) < (p[3] + b[3]) / 2 + 1)
      }
    const vis = U.filter(veU).sort((a, b) => og[UR[a.t].g] - og[UR[b.t].g]),
      fl = vis.filter((u) => UR[u.t].f),
      ob = vis
        .filter((u) => UR[u.t].g !== "p")
        .map((u) => {
          const q = geoU(u),
            c = UR[u.t].g === "m" ? [...q, q[0]] : q,
            L = largoL(c),
            n = Math.min(400, Math.ceil((L * z) / 6)),
            r = []
          for (let i = 0; i <= n; i++) {
            const p = enL(c, (L * i) / (n || 1))
            r.push([p[0] * z, p[1] * z])
          }
          return [u, r]
        })
    for (const u of vis) {
      const o = UR[u.t],
        q = geoU(u),
        on = u.k === pa || ms.has(u.k),
        d = cam(q) + (o.g === "m" ? "Z" : ""),
        nt = (u.n || o.n).replace(/Presidente/, es0 === "C" ? "Pte." : "$&"),
        nm = esc(nt),
        ot = ob.filter((x) => x[0] !== u).flatMap((x) => x[1]),
        at = `data-s="u${u.k}" class="sm" tabindex="0" role="button" aria-label="${nm}"`,
        c = o.g === "l" ? midL(q) : medU(q),
        an = nt.length * F.t * 0.56
      let h = "",
        L = null,
        w = 0
      if (u.h)
        h +=
          o.g === "p"
            ? `<circle cx="${c[0]}" cy="${c[1]}" r="${u.h}" fill="${o.c}" fill-opacity=".13" pointer-events="none"/>`
            : `<path d="${d}" fill="${o.g === "m" ? o.c : "none"}" stroke="${o.c}" stroke-width="${2 * u.h}" stroke-linejoin="round" stroke-linecap="round" opacity=".13" pointer-events="none"/>`
      if (u.f) {
        const p = alClub(c)
        let d0 = c
        if (o.g === "m") {
          let m = 1e9
          for (const w of q) {
            const D = Math.hypot(w[0] - p[0], w[1] - p[1])
            if (D < m) {
              m = D
              d0 = w
            }
          }
          if (m * z < 34) d0 = c
        }
        const x = p[0] - d0[0],
          y = p[1] - d0[1],
          D = Math.hypot(x, y)
        if (D * z > 18) {
          const r = []
          for (let i = 0; i <= 16; i++) {
            const s = i / 16,
              b = 4 * s * (1 - s) * 0.12
            r.push([d0[0] + x * s + y * b, d0[1] + y * s - x * b])
          }
          const w = es0 === "C" ? 2 : es0 === "E" ? 4 : 5,
            g = (es0 === "C" ? 8 : es0 === "E" ? 14 : 18) / z
          l += `<g pointer-events="none"><path d="${cam(r)}" fill="none" style="stroke:var(--calle)" stroke-width="${w + 3}" ${NV}/><path d="${cam(r)}" fill="none" stroke="${o.c}" stroke-width="${w}" ${NV}/><path d="${punta(r, g)}" fill="${o.c}"/></g>`
        }
      }
      if (o.g === "m") {
        const k = caja(q),
          ch = Math.max(k[2] - k[0], k[3] - k[1]) * z < 9,
          sb = on ? "var(--red)" : o.c,
          me = (2 * area(q)) / largoL([...q, q[0]]),
          ti = me * 2 * 2.2 < Math.hypot(k[2] - k[0], k[3] - k[1]) * 0.35
        h +=
          `<g ${at}>` +
          (ch
            ? `<circle cx="${c[0]}" cy="${c[1]}" r="${4.5 / z}" fill="${o.c}" fill-opacity=".85"/>`
            : `<path d="${d}" fill="${u.t === "inf" ? "none" : o.c}" fill-opacity="${u.pr ? 0.28 : 0.55}" stroke="${sb}" stroke-width="${on ? 4 : u.t === "inf" ? 2.5 : es0 === "M" ? 2 : 1.2}" stroke-linejoin="round" ${u.pr || u.t === "inf" ? 'stroke-dasharray="8 6"' : ""} ${NV}/>${u.t === "inf" ? `<path d="${d}" fill="${o.c}" fill-opacity=".12" pointer-events="none"/>` : ""}`) +
          "</g>"
        a += h
        // una tira larga lleva el nombre acostado, por su eje; una mancha, en el centro o debajo si no entra
        if (ti) {
          if (me * z > 5 || on) {
            const n = q.length,
              ej = []
            let i0 = 0,
              md = 0
            for (let i = 0; i < n; i++)
              for (let j = i + 1; j < n; j++) {
                const D = Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1])
                if (D > md) {
                  md = D
                  i0 = [i, j]
                }
              }
            const A1 = [],
              B1 = []
            for (let i = i0[0]; i <= i0[1]; i++) A1.push(q[i])
            for (let i = i0[0]; i >= i0[1] - n; i--) B1.push(q[(i + n) % n])
            const la = largoL(A1),
              lb = largoL(B1)
            for (let i = 0; i <= 24; i++) {
              const p = enL(A1, (la * i) / 24),
                r = enL(B1, (lb * i) / 24)
              ej.push([(p[0] + r[0]) / 2, (p[1] + r[1]) / 2])
            }
            L = sitioL(ej, an, me * z > F.t * 0.8 ? -4 : me * z + 4, z, libre, ot)
            if (L.c && !on) L = null
          }
        } else if ((k[2] - k[0]) * z > an * 0.8) L = { x: c[0], y: c[1] + 4 / z, g: 0, an: "middle" }
        else L = { x: c[0], y: k[3] + (F.t + 3) / z, g: 0, an: "middle" }
      } else if (o.g === "l") {
        w = o.w * (0.4 + 0.3 * (u.i || 2)) * F.w
        const e = q[q.length - 1],
          sig = fl.some((v) => v !== u && Math.hypot(v.v[0][0] - e[0], v.v[0][1] - e[1]) < 45)
        a += h
        l += `<g ${at}>${on ? `<path d="${d}" fill="none" style="stroke:var(--link)" stroke-opacity=".35" stroke-width="${w + 12}" stroke-linecap="round" ${NV}/>` : ""}<path d="${d}" fill="none" stroke="${o.c}" stroke-opacity="${u.pr ? 0.6 : 0.92}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o.d ? `stroke-dasharray="${o.d}"` : u.pr ? `stroke-dasharray="${2 * w} ${1.8 * w}"` : ""} ${NV}/>${o.f && !sig ? `<path d="${punta(q, (w * (es0 === "M" ? 1.7 : 1.25) + F.p) / z)}" fill="${o.c}"/>` : ""}<path d="${d}" fill="none" stroke="transparent" stroke-width="22" ${NV}/></g>`
        L = sitioL(q, an, w / 2 + 5, z, libre, ot)
      } else {
        a += h
        l += `<g ${at}><circle cx="${c[0]}" cy="${c[1]}" r="${F.n / z}" fill="${o.c}" fill-opacity=".25" stroke="${on ? "var(--red)" : o.c}" stroke-width="${on ? 4 : 2}" ${NV}/><circle cx="${c[0]}" cy="${c[1]}" r="${(F.n * 0.36) / z}" fill="${o.c}"/><circle cx="${c[0]}" cy="${c[1]}" r="${20 / z}" fill="transparent"/></g>`
        L = { x: c[0], y: c[1] - (F.n + 5) / z, g: 0, an: "middle" }
      }
      if (L) {
        const X = L.x * z,
          Y0 = L.y * z - 4
        if (libre(X, Y0, an, L.g) || on) {
          ps.push(cj(X, Y0, an, L.g))
          t += `<text transform="translate(${L.x} ${L.y}) rotate(${L.g})" font-size="${F.t / z}" pointer-events="none" style="fill:${on ? "var(--link)" : "var(--ink)"};font-weight:600;text-anchor:${L.an};paint-order:stroke;stroke:var(--calle);stroke-width:${3.5 / z}">${nm}</text>`
        }
      }
    }
    g.innerHTML = a + l + t
  }
  const icU = (t) => {
    const o = UR[t]
    return `<svg viewBox="0 0 74 30">${
      o.g === "m"
        ? `<path d="M20 9q8-7 18-4t17 4q4 9-3 13t-18 3-16-3-0-13z" fill="${o.c}" fill-opacity="${t === "inf" ? 0.15 : 0.6}" stroke="${o.c}" stroke-width="2" ${t === "inf" ? 'stroke-dasharray="4 3"' : ""}/>`
        : o.g === "l"
          ? `<path d="M8 21Q30 4 58 13" fill="none" stroke="${o.c}" stroke-width="${o.w * 0.75}" stroke-linecap="round" ${o.d ? `stroke-dasharray="${o.d}"` : ""}/>${
              o.f
                ? `<path d="${punta(
                    [
                      [40, 8],
                      [60, 14],
                    ],
                    o.w + 7,
                  )}" fill="${o.c}"/>`
                : ""
            }`
          : `<circle cx="37" cy="15" r="11" fill="${o.c}" fill-opacity=".25" stroke="${o.c}" stroke-width="2.5"/><circle cx="37" cy="15" r="4" fill="${o.c}"/>`
    }</svg>`
  }
  function panelU() {
    const e = esA(),
      l = U.filter((u) => u.e.includes(e)),
      ot = U.filter((u) => !u.e.includes(e)),
      fi = (u) =>
        `<button data-uk="${u.k}" class="zl"><i class="pu" style="background:${UR[u.t].c}"></i><span>${esc(u.n || UR[u.t].n)}${u.pr ? ", propuesta" : ""}${u.d ? `<br><i>${esc(u.d)}</i>` : ""}</span></button>`
    panelU.e = e
    $("ban").innerHTML = `<div class="ent"><div class="seg es3" role="group" aria-label="Escala">${Object.keys(EA)
      .map((k) => `<button data-ea="${k}" class="${k === e ? "on" : ""}" aria-pressed="${k === e}">${EA[k]}</button>`)
      .join("")}</div><h3>Agregar a escala ${EA[e].toLowerCase()}</h3><div class="op o3">${Object.keys(UR)
      .map((t) => `<button data-u="${t}">${icU(t)}${UR[t].n}</button>`)
      .join(
        "",
      )}</div><h3>Qué tomamos de esta escala</h3>${l.length ? `<div class="lis">${l.map(fi).join("")}</div>` : '<p class="s">Todavía nada. Elegí un elemento de arriba y marcalo en el plano.</p>'}${ot.length ? `<h3>En otras escalas</h3><div class="lis">${ot.map(fi).join("")}</div>` : ""}</div>`
  }
  $("ban").addEventListener("click", (e) => {
    const b = e.target.closest("button")
    if (!b || pest !== "U") return
    const d = b.dataset
    if (d.ea) {
      if (esc3) dos()
      ir[d.ea]()
      setTimeout(() => pest === "U" && panelU(), 750)
    } else if (d.u) empezar({ u: d.u })
    else if (d.uk) {
      const u = urb(+d.uk)
      if (esc3) dos()
      CA.urb = true
      elegirS("u" + u.k)
      if (!u.e.includes(esA())) ir[u.e[0]]()
    }
  })
  // dibujar un elemento urbano
  function barraU() {
    const d = dib,
      o = UR[d.u],
      n = d.p.length,
      m = o.g === "m",
      tx =
        o.g === "p"
          ? "Tocá dónde va el nodo."
          : m
            ? fu === "c"
              ? n
                ? "Tocá hasta dónde llega."
                : "Tocá el centro."
              : fu === "r"
                ? n
                  ? "Tocá la esquina opuesta."
                  : "Tocá una esquina."
                : n < 3
                  ? "Tocá los vértices."
                  : "Seguí, o terminá."
            : n
              ? "Seguí tocando, o terminá."
              : "Tocá desde dónde viene."
    $("dib").hidden = false
    $("dib").innerHTML = `<span>${o.n}: ${tx[0].toLowerCase() + tx.slice(1)}</span>${
      m && !n
        ? `<div class="seg">${[
            ["p", "Polígono"],
            ["c", "Círculo"],
            ["r", "Rectángulo"],
          ]
            .map((f) => `<button data-fu="${f[0]}" class="${fu === f[0] ? "on" : ""}">${f[1]}</button>`)
            .join("")}</div>`
        : ""
    }${n >= (m ? 3 : 2) ? '<button class="pri" id="dT">Terminar</button>' : ""}${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    $("dib")
      .querySelectorAll("[data-fu]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            fu = b.dataset.fu
            barraU()
          }),
      )
    if ($("dT")) $("dT").onclick = terminar
    if ($("dU"))
      $("dU").onclick = () => {
        d.p.pop()
        barra()
        redib()
      }
    $("dC").onclick = finDib
  }
  const circ = (c, m) => {
    const R = Math.max(3 / V.z, Math.hypot(m[0] - c[0], m[1] - c[1])),
      s = -R * (1 - Math.SQRT1_2)
    return [
      [c[0] + R, c[1], s],
      [c[0], c[1] + R, s],
      [c[0] - R, c[1], s],
      [c[0], c[1] - R, s],
    ]
  }
  function puntoU(m) {
    const d = dib,
      g = UR[d.u].g
    if (g === "m" && fu !== "p" && d.p.length === 1) {
      d.p = fu === "c" ? circ(d.p[0], m) : recta(d.p[0], m)
      return terminaU()
    }
    if (g === "m" && fu === "p" && d.p.length > 2 && Math.hypot(m[0] - d.p[0][0], m[1] - d.p[0][1]) * V.z < 18) return terminaU()
    d.p.push([m[0], m[1], 0])
    if (g === "p") return terminaU()
    barra()
    redib()
  }
  function terminaU() {
    const d = dib,
      g = UR[d.u].g
    if (d.p.length < (g === "m" ? 3 : g === "l" ? 2 : 1)) return
    marca()
    const u = { k: seq++, t: d.u, v: d.p, e: esA(), n: "", d: "" }
    if (g === "l") u.i = 2
    U.push(u)
    finDib()
    sel = si = xb = null
    pa = u.k
    ab = "un"
    cambio()
  }
  function previaU() {
    const z = V.z,
      d = dib,
      o = UR[d.u],
      c = d.c,
      v = o.g === "m" && fu !== "p" && c && d.p.length === 1 ? bordes(fu === "c" ? circ(d.p[0], c) : recta(d.p[0], c)) : [...d.p, ...(c && d.p.length ? [c] : [])]
    $("hd").innerHTML =
      (v.length > 1
        ? `<path d="${cam(o.g === "l" ? sua(v) : v)}${o.g === "m" ? "Z" : ""}" fill="${o.g === "m" ? o.c : "none"}" fill-opacity=".35" stroke="${o.c}" stroke-width="4" stroke-dasharray="7 5" ${NV}/>`
        : "") + d.p.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${6 / z}" style="fill:var(--red);stroke:#fff" stroke-width="2" ${NV}/>`).join("")
    $("pet").hidden = true
  }
  const largoL = (q) => q.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0)
  function fichaU() {
    const u = urb(pa),
      f = $("ficha"),
      o = UR[u.t],
      ed = modo === "ed",
      q = geoU(u),
      me = o.g === "m" ? n0.format(area(q)) + " m²" : o.g === "l" ? n0.format(largoL(q)) + " m de recorrido" : "",
      es = [...u.e].map((k) => EA[k]).join(", ")
    f.innerHTML = `<div class="ti"><h2>${esc(u.n || o.n)}</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">${u.n ? o.n : ""}${u.pr ? (u.n ? ", propuesta" : "Propuesta") : ""}${me ? (u.n || u.pr ? ". " : "") + me : ""}</p>${
      ed
        ? acc(
            "un",
            "Nombre y aporte",
            u.d ? "Con nota" : "Sin nota",
            `<input id="un" class="ynn" maxlength="60" aria-label="Nombre" placeholder="Nombre" value="${esc(u.n || "")}"><label class="s" for="ud" style="display:block;margin-top:8px">Qué le aporta o le exige al club</label><textarea id="ud" rows="3" maxlength="400">${esc(u.d || "")}</textarea>`,
          ) +
          acc(
            "ue",
            "Se ve en",
            es,
            Object.keys(EA)
              .map((k) => `<label class="sd">${EA[k]}<input type="checkbox" role="switch" data-ee="${k}" ${u.e.includes(k) ? "checked" : ""}></label>`)
              .join(""),
          ) +
          acc(
            "ut",
            "Dibujo",
            u.pr ? "Propuesta" : "Existente",
            `<div class="num"><label for="uT">Tipo<select id="uT">${Object.keys(UR)
              .filter((t) => UR[t].g === o.g)
              .map((t) => `<option value="${t}" ${t === u.t ? "selected" : ""}>${UR[t].n}</option>`)
              .join(
                "",
              )}</select></label><label for="uP">Estado<select id="uP"><option value="">Existente</option><option value="1" ${u.pr ? "selected" : ""}>Propuesta</option></select></label></div><div class="num">${
              o.g === "l"
                ? `<label for="uI">Intensidad<select id="uI">${[
                    [1, "Baja"],
                    [2, "Media"],
                    [3, "Alta"],
                  ]
                    .map((i) => `<option value="${i[0]}" ${(u.i || 2) === i[0] ? "selected" : ""}>${i[1]}</option>`)
                    .join("")}</select></label>`
                : ""
            }<label for="uH">Radio de influencia (m)<input id="uH" inputmode="decimal" value="${n0.format(u.h || 0)}"></label></div><label class="sd">Flecha hacia el club<input type="checkbox" role="switch" id="uF" ${u.f ? "checked" : ""}></label>`,
          ) +
          giroH() +
          `<div class="fila pie"><button id="uZ">Acercar</button><button id="uK">Duplicar</button><button id="uB">Borrar</button></div>`
        : `${u.d ? `<p>${esc(u.d)}</p>` : ""}<p class="s">Escala: ${es.toLowerCase()}.</p>`
    }`
    $("fX").onclick = () => elegir(null)
    if (!ed) return
    oyeAc()
    oyeGi()
    const on = (i, g) => {
      if ($(i))
        $(i).onchange = (e) => {
          marca()
          g(e.target)
          cambio()
        }
    }
    on("un", (e) => (u.n = e.value.trim()))
    on("ud", (e) => (u.d = e.value.trim()))
    on("uT", (e) => (u.t = e.value))
    on("uP", (e) => {
      if (e.value) u.pr = 1
      else delete u.pr
    })
    on("uI", (e) => (u.i = +e.value))
    on("uH", (e) => {
      const v = num(e.value)
      u.h = isFinite(v) ? Math.max(0, Math.min(3000, v)) : 0
    })
    on("uF", (e) => {
      if (e.checked) u.f = 1
      else delete u.f
    })
    f.querySelectorAll("[data-ee]").forEach(
      (c) =>
        (c.onchange = () => {
          const n = Object.keys(EA)
            .filter((k) => (k === c.dataset.ee ? c.checked : u.e.includes(k)))
            .join("")
          if (!n) {
            c.checked = true
            return avisar("Tiene que verse en alguna escala.")
          }
          marca()
          u.e = n
          cambio()
          if (!n.includes(esA())) avisar("En esta escala ya no se ve.")
        }),
    )
    $("uZ").onclick = () => {
      const k = caja(q),
        w = Math.max(60, k[2] - k[0]),
        h = Math.max(60, k[3] - k[1])
      ver((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, Math.max(0.06, Math.min(8, 0.6 * Math.min(W / w, A / h))))
    }
    $("uK").onclick = () => {
      marca()
      const n = { ...JSON.parse(JSON.stringify(u)), k: seq++ },
        s = 40 / V.z
      n.v = n.v.map((p) => [p[0] + s, p[1] + s, p[2] || 0])
      U.push(n)
      pa = n.k
      cambio()
      avisar("Duplicado al lado. Arrastralo a su lugar.")
    }
    $("uB").onclick = borrarS
  }
  // ===== un trato común para todo lo que se elige: masas, símbolos, zonas y elementos urbanos
  const ent = (k) => {
      let q = pz(k)
      if (q) return { k, q, T: "p" }
      q = Y.find((y) => y.k === k)
      if (q) return { k, q, T: "y" }
      q = urb(k)
      if (q) return { k, q, T: "u" }
      for (const s of Q) {
        q = s.p.find((x) => x.k === k)
        if (q) return { k, q, T: "q" }
      }
      return null
    },
    ptsE = (e) => (e.T === "y" ? e.q.p : e.q.v),
    rigE = (e) => e.T === "p" || (e.T === "y" && rig(e.q))
  const cenE = (e) => (e.T === "p" ? [e.q.x, e.q.y] : rigE(e) ? [...e.q.p[0]] : medU(ptsE(e))),
    angE = (e) => (rigE(e) ? e.q.g || 0 : e.q.gi || 0),
    conE = (e) => (e.T === "p" ? cir3(e.q) : rigE(e) ? esqY(e.q).map((p) => aM(e.q, p)) : e.T === "y" ? e.q.p : e.T === "q" ? bordes(e.q.v) : geoU(e.q)),
    // ángulo que se lee y se escribe: 0 es paralelo a la pantalla, con la orientación actual
    angV = (e) => nA(-(angE(e) + rv)) || 0,
    fijoE = (e) => UI.fj || (e.T === "p" && quieta(e.q)),
    esCa = (e) => e.T === "p" && e.q.e === CANCHA,
    angC = () => (P.find((p) => p.e === CANCHA) || { g: G.cancha[4] }).g
  const rot = (p, c, a) => {
      const s = Math.sin((a * PI) / 180),
        k = Math.cos((a * PI) / 180),
        x = p[0] - c[0],
        y = p[1] - c[1]
      return [c[0] + x * k - y * s, c[1] + x * s + y * k]
    },
    nA = (a) => {
      a = ((((a + 180) % 360) + 360) % 360) - 180
      return Math.round(a * 100) / 100 || 0
    }
  const lisE = () => (ms.size ? [...ms].filter((k) => typeof k === "number") : typeof sel === "number" ? [sel] : si ? [si] : pa ? [pa] : []).map(ent).filter(Boolean)
  function mueveE(e, x, y) {
    if (e.T === "p") {
      e.q.x += x
      e.q.y += y
    } else
      ptsE(e).forEach((p) => {
        p[0] += x
        p[1] += y
      })
  }
  function giraE(e, a, c) {
    const q = e.q
    if (e.T === "p") {
      ;[q.x, q.y] = rot([q.x, q.y], c, a)
      q.g = nA((q.g || 0) + a)
    } else {
      ptsE(e).forEach((p) => {
        const r = rot(p, c, a)
        p[0] = r[0]
        p[1] = r[1]
      })
      if (rigE(e)) q.g = nA((q.g || 0) + a)
      else q.gi = nA((q.gi || 0) + a)
    }
  }
  // punto de referencia: queda guardado con el elemento, en sus propios ejes. En un grupo vale mientras dure la selección
  let gpv = null,
    gpk = ""
  const pivE = () => {
    const l = lisE()
    if (!l.length) return null
    if (l.length > 1 || ms.size) {
      const k = [...ms].join()
      if (k !== gpk) {
        gpk = k
        gpv = null
      }
      if (gpv) return gpv
      const b = caja(l.flatMap(conE))
      return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
    }
    const e = l[0],
      c = cenE(e),
      v = e.T === "p" ? pvL(e.q) : e.q.pv
    return v ? rot([c[0] + v[0], c[1] + v[1]], c, angE(e)) : c
  }
  function ponPiv(p) {
    const l = lisE()
    if (l.length > 1 || ms.size) {
      gpk = [...ms].join()
      gpv = p
      return
    }
    const e = l[0],
      c = cenE(e),
      r = rot(p, c, -angE(e)),
      v = [Math.round((r[0] - c[0]) * 1000) / 1000, Math.round((r[1] - c[1]) * 1000) / 1000]
    if (Math.hypot(...v) < 0.01 && e.T !== "p") delete e.q.pv
    else e.q.pv = v
  }
  const nueve = () => {
    const l = lisE(),
      u = l.length === 1 && !ms.size,
      c = u ? cenE(l[0]) : [0, 0],
      a = u ? angE(l[0]) : 0,
      b = caja(l.flatMap(conE).map((p) => rot(p, c, -a))),
      r = []
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) r.push(rot([b[0] + ((b[2] - b[0]) * i) / 2, b[1] + ((b[3] - b[1]) * j) / 2], c, a))
    return r
  }
  const gr2 = (v) => v.toLocaleString("es-AR", { maximumFractionDigits: 2 })
  const n9H = () => {
    const p = pivE(),
      l = lisE(),
      N9 = nueve(),
      // la grilla se lee como en la pantalla, aunque la pieza o la vista estén giradas
      k = ((Math.round(((l.length === 1 && !ms.size ? angE(l[0]) : 0) + (esc3 ? 0 : rv)) / 90) % 4) + 4) % 4
    return `<div class="n9" role="group" aria-label="Punto de referencia">${N9.map((_, i) => {
      let x = (i % 3) - 1,
        y = Math.floor(i / 3) - 1
      for (let j = 0; j < k; j++) [x, y] = [y, -x]
      return (y + 1) * 3 + x + 1
    })
      .map((j) => [N9[j], j])
      .map(
        ([q, j], i) =>
          `<button data-n9="${j}" class="${Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.05 ? "on" : ""}" aria-label="Punto ${["arriba a la izquierda", "arriba al medio", "arriba a la derecha", "al medio a la izquierda", "central", "al medio a la derecha", "abajo a la izquierda", "abajo al medio", "abajo a la derecha"][i]}"></button>`,
      )
      .join("")}</div>`
  }
  // coordenadas para ubicar: 0,0 de los planos y ejes de la orientación actual: X a la derecha de la pantalla, Y hacia arriba
  const aXY = (p) => {
      const x = p[0] + 172.63,
        y = -p[1] - 81.26
      return [x * cR + y * sR, -x * sR + y * cR]
    },
    dXY = (d) => [d[0] * cR - d[1] * sR, -(d[0] * sR + d[1] * cR)],
    n3 = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 3, useGrouping: false }),
    posT = () => {
      const c = aXY(pivE())
      return `X ${n2(c[0])}, Y ${n2(c[1])}`
    }
  function posH() {
    const c = aXY(pivE()),
      z = lisE().some(fijoE)
    return `<div class="gi" style="margin-top:10px">${n9H()}<div class="num" style="margin:0"><label for="pX">X (m)<input id="pX" inputmode="text" value="${n3(c[0])}" ${z ? "disabled" : ""}></label><label for="pY">Y (m)<input id="pY" inputmode="text" value="${n3(c[1])}" ${z ? "disabled" : ""}></label></div></div><p class="s">${z ? "Está bloqueada: soltala para moverla." : `Del punto rojo de la grilla. Con la misma X o Y, dos piezas quedan alineadas. 0,0: esquina noroeste de tus planos. Los ejes son los de la orientación actual: ${nomRv().toLowerCase()}.`}</p>`
  }
  const parH = () =>
    `<div class="n6">${[
      ["l", "Izquierda"],
      ["c", "Centro"],
      ["r", "Derecha"],
      ["t", "Arriba"],
      ["m", "Medio"],
      ["b", "Abajo"],
    ]
      .map((x) => `<button data-par="${x[0]}">${x[1]}</button>`)
      .join("")}</div><p class="s">Las tres primeras igualan la X y las otras la Y, según la orientación actual. Manda la que está más afuera; en Centro y Medio, el conjunto.</p>`
  function oyePos() {
    for (const [id, i] of [
      ["pX", 0],
      ["pY", 1],
    ])
      if ($(id)) {
        $(id).onfocus = (e) => e.target.select()
        $(id).onkeydown = (e) => {
          if (e.key === "Enter") e.target.blur()
        }
        $(id).onchange = (e) => {
          const v = num(e.target.value.replace("−", "-")),
            c = aXY(pivE()),
            d = [0, 0]
          d[i] = v - c[i]
          if (!isFinite(v) || Math.abs(d[i]) < 0.0004 || Math.abs(d[i]) > 9000) return ficha()
          marca()
          const w = dXY(d)
          lisE().forEach((x) => mueveE(x, w[0], w[1]))
          cambio()
        }
      }
    $("ficha")
      .querySelectorAll("[data-par]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const k = b.dataset.par,
              i = "lcr".includes(k) ? 0 : 1,
              l = lisE().filter((e) => !fijoE(e)),
              cs = l.map((e) => caja(conE(e).map(aXY))),
              mn = Math.min(...cs.map((c) => c[i])),
              mx = Math.max(...cs.map((c) => c[i + 2]))
            if (l.length < 2) return avisar("Elegí dos o más elementos que se puedan mover.")
            marca()
            l.forEach((e, j) => {
              const c = cs[j],
                d = [0, 0]
              d[i] = "lb".includes(k) ? mn - c[i] : "rt".includes(k) ? mx - c[i + 2] : (mn + mx - c[i] - c[i + 2]) / 2
              const w = dXY(d)
              mueveE(e, w[0], w[1])
            })
            gpv = null
            cambio()
            avisar("Alineados.")
          }),
      )
  }
  function giroH() {
    const l = lisE()
    if (!l.length || (esc3 && 0)) return ""
    const u = l.length === 1 && !ms.size,
      a = u ? angV(l[0]) : 0,
      p = pivE(),
      n = nueve(),
      z = l.some(fijoE)
    return acc(
      "gi",
      "Giro",
      u ? gr2(a) + "°" : "Todas juntas",
      z
        ? UI.fj
          ? '<p class="s">Está todo bloqueado. Se suelta en Herramientas.</p>'
          : '<p class="s">Está bloqueada en su lugar.</p><button id="fK2">Soltar para girarla</button>'
        : `<div class="gi">${n9H()}<div><label class="s" for="gA">${u ? "Ángulo (°)" : "Girar (°)"}</label><input id="gA" inputmode="text" value="${u ? gr2(a) : ""}" placeholder="0"><div class="fila"><button data-gd="90" title="Girar 90° a la izquierda">+90</button><button data-gd="-90" title="Girar 90° a la derecha">−90</button></div></div></div><p class="s">Gira sobre el punto de referencia. En el plano, llevá el círculo rojo hasta el punto o la línea con la que querés alinear. Con Alt no se pega.</p><p class="s">0° es paralelo a la pantalla, con la orientación actual: <b>${nomRv().toLowerCase()}</b>. Positivo: antihorario.</p>${u && l[0].T === "p" && l[0].q.f === "s" && l[0].q.pv ? '<button id="gC0">Volver al centro del radio</button>' : ""}`,
    ) + (u ? (l[0].T === "p" ? "" : acc("ps", "Posición", posT(), posH())) : acc("ps", "Alinear entre sí", l.length + " elementos", parH()))
  }
  function oyeGi() {
    const f = $("ficha")
    if ($("gC0"))
      $("gC0").onclick = () => {
        marca()
        delete lisE()[0].q.pv
        cambio()
      }
    if ($("fK2"))
      $("fK2").onclick = () => {
        marca()
        lisE().forEach((e) => e.T === "p" && delete e.q.lk)
        cambio()
      }
    oyePos()
    f.querySelectorAll("[data-n9]").forEach(
      (b) =>
        (b.onclick = () => {
          marca()
          ponPiv(nueve()[+b.dataset.n9])
          cambio()
        }),
    )
    const gi = (d) => {
      const l = lisE(),
        p = pivE()
      if (!l.length || !d) return
      marca()
      l.forEach((e) => giraE(e, d, p))
      if (ms.size) gpv = p
      cambio()
    }
    f.querySelectorAll("[data-gd]").forEach((b) => (b.onclick = () => gi(-b.dataset.gd)))
    if ($("gA")) {
      $("gA").onfocus = (e) => e.target.select()
      $("gA").onkeydown = (e) => {
        if (e.key === "Enter") e.target.blur()
      }
      $("gA").onchange = (e) => {
        const v = num(e.target.value.replace("−", "-").replace("°", ""))
        if (!isFinite(v)) return cambio()
        const l = lisE()
        gi(l.length === 1 && !ms.size ? nA(-v - rv - angE(l[0])) : -v)
      }
    }
  }
  function oyeAc() {
    const f = $("ficha")
    f.querySelectorAll("[data-ac]").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.ac
          ab = ab === k ? null : k
          ficha()
          redib()
          const n = f.querySelector(`[data-ac="${k}"]`)
          if (n) {
            n.focus({ preventScroll: true })
            if (ab) n.parentNode.scrollIntoView({ block: "nearest" })
          }
        }),
    )
  }
  // recta de acción: sale del punto de referencia y sigue el borde o el eje más largo. Sobre ella va la manija de girar
  function rayoG() {
    const l = lisE(),
      P0 = pivE(),
      u = l.length === 1 && !ms.size,
      a = u ? angE(l[0]) : 0,
      q = l.flatMap(conE)
    let b = null
    for (const d of u && l[0].T === "p" && l[0].q.f === "s" ? [0] : [0, 90, 180, -90]) {
      const x = Math.cos(rad(a + d)),
        y = Math.sin(rad(a + d)),
        L = Math.max(...q.map((p) => (p[0] - P0[0]) * x + (p[1] - P0[1]) * y))
      if (!b || L > b.L + 0.01) b = { P: P0, w: a + d, L }
    }
    return b
  }
  function manGi(todo, k) {
    const l = lisE(),
      z = V.z,
      g = ini && ini.G,
      R = g ? { P: g.P, w: g.w + (ini.u || 0), L: g.L } : rayoG(),
      [x, y] = [Math.cos(rad(R.w)), Math.sin(rad(R.w))],
      c = pX(...R.P)
    let r = R.L + 38 / z
    // si el extremo quedó fuera de la pantalla, la manija se acerca por la misma recta
    if (g && g.r && !esc3) r = g.r
    else if (c[0] > 0 && c[0] < W && c[1] > 0 && c[1] < A) {
      const d = gV(x, y)
      for (const [p, v, a, b] of [
        [c[0], d[0], 40, W - 40],
        [c[1], d[1], 78, A - 78],
      ])
        if (Math.abs(v) > 1e-6) r = Math.min(r, Math.max(0, (v > 0 ? b - p : a - p) / v / z))
      r = Math.max(r, 70 / z)
    }
    if (g) g.r = r
    const h = [R.P[0] + x * r, R.P[1] + y * r],
      pa = (s) => [R.P[0] + Math.cos(rad(R.w + s)) * r, R.P[1] + Math.sin(rad(R.w + s)) * r],
      ar = Math.min(40, (34 / (r * z)) * (180 / PI)),
      u = l.length === 1 && !ms.size
    return `${
      todo
        ? `<circle cx="${R.P[0]}" cy="${R.P[1]}" r="${r}" fill="none" style="stroke:var(--red)" stroke-width="1.4" stroke-dasharray="3 5" ${NV} pointer-events="none"/><path d="M${R.P}L${h}" style="stroke:var(--red)" stroke-width="1.6" ${NV} pointer-events="none"/>`
        : `<path d="M${pa(-ar)}A${r} ${r} 0 0 1 ${pa(ar)}" fill="none" style="stroke:var(--red)" stroke-width="2" stroke-linecap="round" ${NV} pointer-events="none"/>`
    }<g class="h" data-${k}="${k === "h" ? "g" : "gr"}" transform="translate(${h[0]} ${h[1]})"><title>Girar: llevalo hasta donde querés alinear</title><circle class="z" r="${22 / z}"/><circle r="${9 / z}" style="fill:var(--red);stroke:#fff" ${NV}/></g>${todo ? `<text x="${h[0]}" y="${h[1] - 17 / z}" font-size="${14 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">${u ? gr2(angV(l[0])) : gr2(nA(-((ini && ini.u) || 0)))}°</text>` : ""}`
  }
  // manija de mover, en el punto de referencia
  const manMo = () => {
    const c = pivE(),
      z = V.z,
      f = 4.2 / z,
      t = 1.9 / z,
      o = 5.6 / z
    return `<g class="h" data-h="m" style="cursor:move" transform="translate(${c[0]} ${c[1]}) rotate(${-rv})"><title>Mover desde este punto</title><circle class="z" r="${20 / z}"/><rect x="${-9 / z}" y="${-9 / z}" width="${18 / z}" height="${18 / z}" rx="${3 / z}" style="fill:var(--red);stroke:#fff" stroke-width="1.8" ${NV}/><path d="M${-f} 0H${f}M0 ${-f}V${f}" style="stroke:#fff" stroke-width="1.6" ${NV}/><path d="${[0, 1, 2, 3].map((i) => { const [a, b] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i]; return `M${a * o} ${b * o}L${a * (o - t) - b * t} ${b * (o - t) + a * t}L${a * (o - t) + b * t} ${b * (o - t) - a * t}Z` }).join("")}" style="fill:#fff"/></g>`
  }
  // mover tomando el punto de referencia: ese punto es el que se pega
  function mueveP(I, m, e) {
    const p = I.q
    if (!I.P0) {
      I.P0 = pivE()
      I.rz = { V: [I.P0], C: [], B: [], K: [I.P0] }
      I.bl = blancos([p.k])
    }
    let d = [m[0] - I.P0[0], m[1] - I.P0[1]]
    pegM = null
    if (imOn(e)) {
      const q = imanM(I.rz, I.bl, d, tolI())
      pegM = q.m
      d = q.d
    }
    p.x = I.o.x + d[0]
    p.y = I.o.y + d[1]
    if ($("pX")) {
      const c = aXY(pivE())
      $("pX").value = n3(c[0])
      $("pY").value = n3(c[1])
    }
  }
  function manijaPv() {
    const l = lisE(),
      z = V.z
    if (!l.length || modo !== "ed" || esc3 || l.some(fijoE)) return
    const c = pivE()
    $("hd").innerHTML =
      manGi(true, "n") +
      `<g class="h" data-n="pv" transform="translate(${c[0]} ${c[1]})"><title>Punto de referencia: arrastralo</title><circle class="z" r="${22 / z}"/><circle r="${8 / z}" style="fill:#fff" ${NV}/><path d="M${-15 / z} 0H${15 / z}M0 ${-15 / z}V${15 / z}" style="stroke:var(--red)" stroke-width="2" ${NV}/></g>`
  }
  // la recta de acción pasa siempre por el mouse; solo se pega a lo que está a pocos píxeles
  function giraG(I, m, ev) {
    const l = lisE()
    if (!l.length || l.some(fijoE)) return
    if (!I.G) {
      const R = rayoG()
      if (esc3) R.w = (Math.atan2(I.m[1] - R.P[1], I.m[0] - R.P[0]) * 180) / PI
      I.G = { ...R, s: l.map((e) => JSON.stringify(e.q)), g: angE(l[0]) }
    }
    const g = I.G,
      u = l.length === 1 && !ms.size,
      e9 = G.cancha[4],
      vx = m[0] - g.P[0],
      vy = m[1] - g.P[1],
      D = Math.hypot(vx, vy),
      di = (p) => nA((Math.atan2(p[1] - g.P[1], p[0] - g.P[0]) * 180) / PI - g.w)
    if (!esc3 && D * V.z < 6) return
    let d = nA((Math.atan2(vy, vx) * 180) / PI - g.w),
      ok = 0
    if (!esc3) g.r = D
    g.tol = esc3 ? 1 : Math.min(1.5, (7 / (D * V.z)) * (180 / PI))
    pegM = guia = null
    if (imOn(ev)) {
      if (!esc3) {
        I.bl = I.bl || blancos(l.map((e) => e.k))
        let b = null
        for (const t of I.bl.V) {
          const k = Math.hypot(t.p[0] - m[0], t.p[1] - m[1]) * V.z
          if (k < 11 && Math.hypot(t.p[0] - g.P[0], t.p[1] - g.P[1]) > 0.5 && (!b || k < b.k)) b = { k, t }
        }
        if (b) {
          d = di(b.t.p)
          g.r = Math.hypot(b.t.p[0] - g.P[0], b.t.p[1] - g.P[1])
          ok = 1
          pegM = { q: [], p: b.t.p, ti: b.t.ti, tx: `Apunta a${b.t.ti ? "l" + nomK(b.t.ti).slice(2) : " la esquina"} de ${b.t.n}` }
        }
      }
      if (!ok) {
        const IM = imanG(I, d)
        // el ángulo de partida no retiene: con mover 2 píxeles ya se suelta
        if (IM && !esc3 && Math.abs(nA(IM.d)) < 0.02 && Math.abs(d) * (PI / 180) * D * V.z > 2) guia = null
        else if (IM) {
          d = IM.d
          ok = 1
        }
      }
      if (!ok)
        for (const s of u ? [0, 45, 90, 135, 180, -135, -90, -45].map((x) => x - rv - g.g).concat([0, 90, 180, -90].map((x) => x + e9 - g.g)) : [0, 45, 90, 135, 180, -45, -90, -135])
          if (Math.abs(nA(d - s)) < g.tol && (esc3 || Math.abs(nA(s)) > 0.02 || Math.abs(d) * (PI / 180) * D * V.z <= 2)) {
            d = s
            ok = 1
            break
          }
    }
    if (!ok) d = u ? Math.round((g.g + d + rv) * 20) / 20 - rv - g.g : Math.round(d * 20) / 20
    l.forEach((e, i) => {
      Object.assign(e.q, JSON.parse(g.s[i]))
      giraE(e, d, g.P)
    })
    I.u = d
    if (ms.size) gpv = g.P
    if ($("gA") && u) $("gA").value = gr2(angV(l[0]))
    if ($("rgi") && u) $("rgi").textContent = gr2(angV(l[0])) + "°"
  }
  function arrastraPv(m) {
    let p = m,
      d = 11 / V.z
    for (const q of [...nueve(), ...lisE().flatMap((e) => (conE(e).length < 60 ? conE(e) : []))]) {
      const k = Math.hypot(q[0] - m[0], q[1] - m[1])
      if (k < d) {
        d = k
        p = q
      }
    }
    ponPiv([p[0], p[1]])
  }
  // ===== selección múltiple para todo, con Shift y clic
  const hayE = (k) => (typeof k === "string" ? !!mod(k) : !!ent(k)),
    kDe = (t) => {
      const g = t.closest(".p,[data-tl]")
      if (g) return +(g.dataset.k || g.dataset.tl)
      const s = t.closest("[data-s]")
      return s ? (s.dataset.s[0] === "x" ? s.dataset.s.slice(1) : +s.dataset.s.slice(1)) : null
    }
  alterna = function (k) {
    const e = typeof k === "number" ? ent(k) : null
    if (typeof k === "number" && !e) return
    if (e && e.T === "p" && e.q.e === CANCHA) return avisar("La cancha queda en su lugar: no entra en la selección.")
    if (e && e.T === "p" && e.q.lk) return avisar("Está bloqueada en su lugar.")
    if (!ms.size) {
      const a = typeof sel === "number" ? sel : si || pa || xb
      if (a && a !== k) {
        const q = typeof a === "number" ? ent(a) : {}
        if (q && !(q.T === "p" && (q.q.lk || q.q.e === CANCHA))) ms.add(a)
      }
    }
    ms.has(k) ? ms.delete(k) : ms.add(k)
    refMs()
  }
  const enCaja0 = enCaja
  enCaja = function (a, b) {
    if (!esc3) {
      const x0 = Math.min(a[0], b[0]),
        x1 = Math.max(a[0], b[0]),
        y0 = Math.min(a[1], b[1]),
        y1 = Math.max(a[1], b[1]),
        en = (q) => {
          const [x, y] = pX(q[0], q[1])
          return x >= x0 && x <= x1 && y >= y0 && y <= y1
        },
        n = ms.size
      if (CA.sim)
        Y.forEach((y) => {
          if (veY(y) && nl >= y.a && nl <= y.b && conE(ent(y.k)).every(en)) ms.add(y.k)
        })
      if (!esN)
        U.forEach((u) => {
          if (veU(u) && geoU(u).every(en)) ms.add(u.k)
        })
      else
        esen().p.forEach((x) => {
          if (bordes(x.v).every(en)) ms.add(x.k)
        })
      if (ms.size > n && !elegibles().some((p) => lp(p) === nl && [[p.x, p.y], ...cir3(p)].some(en))) return refMs()
    }
    enCaja0(a, b)
  }
  async function borraVarias(l) {
    const n = l.length
    if (!n || !(await preguntar(n === 1 ? "¿Borrar 1 elemento?" : `¿Borrar ${n} elementos?`, "Son símbolos, zonas o elementos urbanos. Lo podés deshacer."))) return
    marca()
    const s = new Set(l.map((e) => e.k))
    Y = Y.filter((y) => !s.has(y.k))
    U = U.filter((u) => !s.has(u.k))
    Q.forEach((q) => (q.p = q.p.filter((x) => !s.has(x.k))))
    s.forEach((k) => ms.delete(k))
    cambio()
  }
  fichaV = function () {
    const f = $("ficha"),
      l = lisE(),
      g = grupo(),
      y = l.filter((e) => e.T === "y"),
      o = l.filter((e) => e.T !== "p"),
      xs = [...ms].filter((k) => typeof k === "string"),
      n = ms.size,
      pa1 = [
        [g.length, "masa", "masas"],
        [y.length, "símbolo", "símbolos"],
        [l.filter((e) => e.T === "u").length, "urbano", "urbanos"],
        [l.filter((e) => e.T === "q").length, "zona", "zonas"],
        [xs.length, "existente", "existentes"],
      ].filter((x) => x[0])
    f.innerHTML = `<div class="ti"><h2>${n === g.length ? (n === 1 ? "1 pieza" : n + " piezas") : n + (n === 1 ? " elemento" : " elementos")}</h2><button id="fX" aria-label="Cerrar">×</button></div>${g.length ? `<p class="g">${n2(g.reduce((a, p) => a + p.m, 0))} m²</p>` : ""}<p class="s">${pa1.length > 1 || !g.length ? pa1.map((x) => x[0] + " " + x[x[0] === 1 ? 1 : 2]).join(", ") + ". " : ""}${esc3 || !l.length ? "" : "Arrastrá uno y se mueven todos. "}Shift y clic suma o saca.</p>${g.length ? '<div class="fila"><button class="pri" id="gD">Devolver a la mesa auxiliar</button></div>' : ""}${l.length ? giroH() : ""}${g.some((p) => vlm(p).t === "l") ? `<p class="s" style="margin-bottom:4px">Espesor de las losas</p>${segJ(((l) => (l.every((p) => !!vlm(p).j === !!vlm(l[0]).j) ? vlm(l[0]).j || 0 : null))(g.filter((p) => vlm(p).t === "l")))}` : ""}${g.length || y.length ? `<label class="s" for="gN">Pasar todos al nivel</label><select id="gN"><option value="">Elegir</option>${niveles(null)}</select>` : ""}${xs.length ? `<p class="s">Lo existente seleccionado:</p><div class="fila zt">${["q", "d", "u"].map((s) => `<button data-ex="${s}">${muE(s)}${ES[s].n}</button>`).join("")}</div><div id="xm" hidden><label class="s" for="xt">Motivo de la demolición (obligatorio)</label><textarea id="xt" rows="3" maxlength="400"></textarea><button id="xg" class="pri">Marcar para demoler</button><p id="xe" class="er" aria-live="polite"></p></div>` : ""}${copiab().length ? nivC("gC") : ""}<div class="fila pie">${l.length ? '<button id="gZ">Acercar</button>' : ""}${g.length ? '<button id="gL">Bloquear</button>' : ""}${o.length ? '<button id="gB">Borrar</button>' : ""}</div>`
    const on = (i, h) => {
      if ($(i)) $(i).onclick = h
    }
    oyeAc()
    oyeGi()
    on("fX", () => (mv ? (ms.clear(), refMs()) : elegir(null)))
    on("gD", () => devolverVarias(grupo()))
    oyeC("gC")
    on("gB", () => borraVarias(o))
    on("gL", () => {
      marca()
      g.forEach((p) => (p.lk = 1))
      ms.clear()
      cambio()
      avisar("Bloqueadas en su lugar.")
    })
    on("gZ", () => {
      const k = caja(l.flatMap(conE)),
        w = k[2] - k[0] + 20,
        h = k[3] - k[1] + 20
      if (esc3) return acercarG(g)
      ver((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, Math.max(0.06, Math.min(20, 0.72 * Math.min(W / w, A / h))))
    })
    oyeJ(g.filter((p) => vlm(p).t === "l"))
    if ($("gN"))
      $("gN").onchange = (e) => {
        if (e.target.value === "") return
        marca()
        const L = +e.target.value
        g.forEach((p) => (p.l = L))
        y.forEach(({ q }) => {
          const d = q.b - q.a
          q.a = L
          q.b = Math.min(N[1], L + d)
          if (SI[q.t].v && q.b === q.a) {
            if (q.a > N[0]) q.a--
          }
        })
        nl = L
        cambio()
      }
    f.querySelectorAll("[data-ex]").forEach(
      (b) =>
        (b.onclick = () => {
          const s = b.dataset.ex
          if (s === "d") {
            $("xm").hidden = false
            return $("xt").focus()
          }
          marca()
          xs.forEach((x) => (X[x] = { s }))
          cambio()
        }),
    )
    on("xg", () => {
      const m = $("xt").value.trim()
      if (m.length < 4) {
        $("xe").textContent = "Escribí por qué se demuele."
        return $("xt").focus()
      }
      marca()
      xs.forEach((x) => (X[x] = { s: "d", m }))
      cambio()
      avisar(xs.length + " bloques se demuelen." + (verD() ? "" : " Están ocultos: se prenden en Capas."))
    })
  }
  // ===== exportar. Coordenadas de los planos: 0,0 en la esquina noroeste de la línea municipal, en metros
  const TH0 = -0.1668158418453053,
    aPl = (p) => {
      const x = p[0] + 172.63,
        y = -p[1] - 81.26,
        c = Math.cos(TH0),
        s = Math.sin(TH0)
      return [x * c + y * s, -x * s + y * c]
    }
  const hexC = (() => {
      let c
      return (v) => {
        const m = /^light-dark\((#[0-9a-f]{6})/i.exec(v)
        if (m) return m[1]
        c = c || document.createElement("canvas").getContext("2d")
        c.fillStyle = "#000"
        c.fillStyle = v
        return c.fillStyle
      }
    })(),
    rgbC = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const aci = (h) => {
    const [r, g, b] = rgbC(h).map((v) => v / 255),
      M = Math.max(r, g, b),
      m = Math.min(r, g, b),
      d = M - m
    if (d < 0.12) return M > 0.75 ? 9 : M > 0.35 ? 8 : 7
    let H0 = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4
    return 10 + (Math.round(H0 * 4) % 24) * 10 + (M < 0.45 ? 4 : M < 0.7 ? 2 : 0)
  }
  const sinA = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
    numsP = (d) => {
      const n = d.match(/-?\d+(\.\d+)?(e-?\d+)?/g) || []
      const o = []
      for (let i = 0; i + 1 < n.length; i += 2) o.push([+n[i], +n[i + 1]])
      return o
    }
  // q: "v" lo que se ve, "t" todo, "n" el nivel, "s" la selección
  let EO = { q: "v", ex: true, ur: false }
  // dibujo 2D neutro: de acá salen el DXF, el SVG y el PNG
  function plano(im) {
    const ve = EO.q === "v",
      es = EO.ur || ve ? esA() : "M",
      o = [],
      s = EO.q === "s",
      ok = (k) => !s || ms.has(k) || k === sel || k === si || k === pa || k === xb,
      nvs = EO.q === "n" ? [nl] : Array.from({ length: N[1] - N[0] + 1 }, (_, i) => N[0] + i).filter((l) => !ve || trz(l)),
      pol = (L, c, p, x = {}) => o.push({ L, c: hexC(c), p, cl: 1, ...x }),
      lin = (L, c, p, x = {}) => o.push({ L, c: hexC(c), p, ...x }),
      tx = (L, c, p, t, h) => o.push({ L, c: hexC(c), p: [p], t, h })
    if ((EO.ur || ve) && !s) {
      if (!ve || es !== "M") for (const v of G.vi) lin("CALLES", "#9a9aa5", v[1], { w: [0.8, 1.6, 3, 5][v[0]] })
      for (const p of G.ve) pol("MANZANAS", "#c9c9d2", p, { f: 0.5 })
      pol("MANZANAS", "#c9c9d2", G.plz)
    }
    if (!s && !(ve && !CA[clv("lim")])) pol("LIMITE_MANZANA", "#E20613", G.mz.slice(0, -1), { w: 2 })
    if ((ve ? es === "M" : EO.ex) && !(im && es === "C"))
      for (const b in EX.b) {
        if ((SUELO.includes(b) && b !== "CAMPO") || !ok(b) || (EO.q === "n" && !enNivel(b, nl)) || (est(b) === "d" && UI.dm === false && !s && !ve) || (ve && (!veB(b) || !nvs.some((l) => enNivel(b, l))))) continue
        for (const r of mod(b).p)
          for (const g of r) {
            const q = g
            pol(est(b) === "d" ? "EXISTENTE_DEMOLER" : est(b) === "q" ? "EXISTENTE_QUEDA" : "EXISTENTE_EN_DUDA", est(b) === "d" ? "#E20613" : "#8b8f9e", q, { f: 0.16 })
          }
      }
    if (ve ? CA.urb : EO.ur || s)
      for (const u of U) {
        if (!ok(u.k) || ((im || ve) && !s && !u.e.includes(es))) continue
        const t = UR[u.t],
          q = geoU(u),
          kq = caja(q),
          chi = im && !s && t.g === "m" && Math.max(kq[2] - kq[0], kq[3] - kq[1]) < { C: 400, E: 75, M: 0 }[es],
          L = "URB_" + sinA(t.n).toUpperCase().replace(/ /g, "_"),
          c = t.g === "l" ? midL(q) : medU(q)
        if (t.g === "m") pol(L, t.c, q, { f: u.pr ? 0.25 : 0.5 })
        else if (t.g === "l") {
          lin(L, t.c, q, { w: t.w * 0.6 })
          if (t.f) pol(L, t.c, numsP(punta(q, es === "C" ? 90 : es === "E" ? 26 : 9)), { f: 1 })
        } else
          pol(
            L,
            t.c,
            Array.from({ length: 32 }, (_, i) => [c[0] + (es === "C" ? 90 : 20) * Math.cos((i * PI) / 16), c[1] + (es === "C" ? 90 : 20) * Math.sin((i * PI) / 16)]),
            { f: 0.4 },
          )
        if (u.h && t.g === "p")
          pol(
            L + "_RADIO",
            t.c,
            Array.from({ length: 48 }, (_, i) => [c[0] + u.h * Math.cos((i * PI) / 24), c[1] + u.h * Math.sin((i * PI) / 24)]),
          )
        if (!chi) tx(L, "#222222", c, u.n || t.n, es === "C" ? 70 : es === "E" ? 16 : 3)
      }
    if (im && es === "C") tx("URB", "#E20613", [0, -150], "Unión", 70)
    const pre = (l) => noc(l)
    for (const p of [...P].sort((a, b) => b.m - a.m)) {
      const l = lp(p)
      if (!nvs.includes(l) || !ok(p.k)) continue
      const q = cir3(p),
        b = caja(q),
        h = Math.max(0.6, Math.min(3, (b[2] - b[0]) / (E[p.e].n.length * 0.75)))
      pol(pre(l) + "_MASAS", colE(p.e), q, { f: 0.8 })
      if (tbOn(p) && es === "M") {
        const a = tbPar(p),
          tr = (t0, t1, s) => {
            const n = a.ar && !a.nf ? Math.max(1, Math.ceil(((t1 - t0) * p.an) / 2)) : a.nf ? 4 * a.nf : 1
            return Array.from({ length: n + 1 }, (_, i) => a.pt(t0 + ((t1 - t0) * i) / n, s))
          }
        for (const f of tbCuenta(p).fi) if (f.i) for (const [x, y] of f.l) lin(pre(l) + "_FILAS", "#8b8f9e", tr(x, y, f.s0), { w: 0.5 })
        const pw = ((p.gr.ps && p.gr.ps.w) || 1.2) / 2
        for (const t of tbPas(p)) {
          const d = a.dir(t),
            A2 = a.pt(t, 0),
            D = a.D(t)
          pol(pre(l) + "_PASILLOS", "#ffffff", [[-1, 0], [1, 0], [1, D], [-1, D]].map(([k, s]) => [A2[0] - d[1] * pw * k + d[0] * s, A2[1] + d[0] * pw * k + d[1] * s]), { f: 0.9 })
        }
        for (const v of tbVo(p)) pol(pre(l) + "_VOMITORIOS", "#ffffff", [...tr(v.t0, v.t1, v.s0), ...tr(v.t0, v.t1, v.s1).reverse()], { f: 1 })
      }
      if (im && es !== "M") continue
      tx(pre(l) + "_TEXTOS", "#222222", [p.x, p.y - h * 0.2], nomP(p), h)
      tx(pre(l) + "_TEXTOS", "#222222", [p.x, p.y + h * 1.3], n2(p.m) + " m²", h * 0.8)
    }
    for (const y of Y) {
      if (!ok(y.k) || (ve && (!CA.sim || !veY(y))) || (im && !s && es !== "M" && !veY(y))) continue
      const t = SI[y.t]
      for (const l of nvs) {
        if (l < y.a || l > y.b) continue
        const L = pre(l) + "_SIMBOLOS"
        if (rig(y)) {
          const e = esqY(y).map((p) => aM(y, p))
          pol(L, t.c, e)
          if (t.q) {
            lin(L, t.c, [e[0], e[2]])
            lin(L, t.c, [e[1], e[3]])
          } else if (y.b > y.a) {
            const Z = piezas(y, l < y.b ? l : l - 1)
            for (const p of Z.o)
              pol(
                L,
                t.c,
                p.g.map((q) => aM(y, q)),
                { w: 0.6 },
              )
            lin(
              L,
              t.c,
              Z.cm.map((q) => aM(y, q)),
            )
          }
        } else {
          lin(L, t.c, y.p, { w: t.w * 0.25 })
          if (t.f) pol(L, t.c, numsP(punta(y.p, 4)), { f: 1 })
          if (t.f === 2) pol(L, t.c, numsP(punta([...y.p].reverse(), 4)), { f: 1 })
        }
        if (y.n) tx(pre(l) + "_TEXTOS", "#222222", medU(y.p), y.n, 1.5)
      }
    }
    if (esN)
      for (const x of esen().p) if (ok(x.k)) pol("USO_" + x.z.toUpperCase(), x.z === "plz" ? "#8ab800" : x.z === "pub" ? "#1f6fd1" : x.z === "fil" ? "#8b8f9e" : "#222222", bordes(x.v), { f: 0.15 })
    if (!ve) return o
    if (CA.gui) for (const g of GL) if (!g.c) lin("GUIAS", "#0b7fc2", numsP(lineaG(g)))
    if (CA.cor) for (const c of CT) lin("CORTES", "#141414", [c.a, c.b])
    // elementos que entran en la pantalla, enteros; calles, flujos y guías, que siguen por kilómetros, solo hasta el borde
    return o.flatMap((e) => (!enPan(e.p) ? [] : e.t == null && !e.cl && /^(CALLES|GUIAS|URB_)/.test(e.L) ? recL(e.p).map((p) => ({ ...e, p })) : [e]))
  }
  const dxfT = (ls, ent0) => {
      const o = [
        "0",
        "SECTION",
        "2",
        "HEADER",
        "9",
        "$ACADVER",
        "1",
        "AC1009",
        "9",
        "$DWGCODEPAGE",
        "3",
        "ANSI_1252",
        "0",
        "ENDSEC",
        "0",
        "SECTION",
        "2",
        "TABLES",
        "0",
        "TABLE",
        "2",
        "LTYPE",
        "70",
        "1",
        "0",
        "LTYPE",
        "2",
        "CONTINUOUS",
        "70",
        "0",
        "3",
        "Solid line",
        "72",
        "65",
        "73",
        "0",
        "40",
        "0.0",
        "0",
        "ENDTAB",
        "0",
        "TABLE",
        "2",
        "LAYER",
        "70",
        "" + (ls.length + 1),
        "0",
        "LAYER",
        "2",
        "0",
        "70",
        "0",
        "62",
        "7",
        "6",
        "CONTINUOUS",
      ]
      for (const [n, c] of ls) o.push("0", "LAYER", "2", n, "70", "0", "62", "" + c, "6", "CONTINUOUS")
      o.push("0", "ENDTAB", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES")
      const t = o.concat(ent0, ["0", "ENDSEC", "0", "EOF"]).join("\r\n") + "\r\n",
        b = new Uint8Array(t.length)
      for (let i = 0; i < t.length; i++) {
        const c = t.charCodeAt(i)
        b[i] = c < 256 ? c : 63
      }
      return b
    },
    capaN = (s) =>
      (
        "CAU_" +
        sinA(s)
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, "_")
      ).slice(0, 31),
    f3 = (v) => (Math.round(v * 1000) / 1000).toFixed(3)
  const enPan = (q) => {
    const b = caja(q.map((p) => pX(p[0], p[1])))
    return b[2] > 0 && b[0] < W && b[3] > 0 && b[1] < A
  }
  // recorta una línea con el rectángulo de la pantalla
  const recL = (q) => {
    const o = []
    for (let i = 1; i < q.length; i++) {
      const a = pX(...q[i - 1]),
        b = pX(...q[i]),
        d = [b[0] - a[0], b[1] - a[1]]
      let s = 0,
        t = 1
      for (const [v, k] of [
        [a[0], d[0]],
        [W - a[0], -d[0]],
        [a[1], d[1]],
        [A - a[1], -d[1]],
      ])
        if (Math.abs(k) < 1e-9) {
          if (v < 0) t = -1
        } else if (k > 0) s = Math.max(s, -v / k)
        else t = Math.min(t, -v / k)
      if (t <= s) continue
      const en = (x) => [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * x, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * x]
      const u = o[o.length - 1]
      if (u && s === 0 && u.fin === i - 1) u.push(en(t))
      else o.push([en(s), en(t)])
      if (t === 1) o[o.length - 1].fin = i
    }
    return o.map((p) => [...p])
  }
  function dxf2(C) {
    const l = C ? C.l : plano(),
      L = new Map(),
      o = []
    for (const e of l) {
      const n = capaN(e.L),
        c = aci(e.c)
      if (!L.has(n)) L.set(n, c)
      const p = e.p.map(C ? (q) => [q[0], -q[1]] : aPl)
      if (e.t != null) {
        o.push(
          "0",
          "TEXT",
          "8",
          n,
          "62",
          "7",
          "10",
          f3(p[0][0]),
          "20",
          f3(p[0][1]),
          "30",
          "0.0",
          "40",
          f3(e.h),
          "1",
          e.t.replace(/\s+/g, " "),
          "72",
          "1",
          "11",
          f3(p[0][0]),
          "21",
          f3(p[0][1]),
          "31",
          "0.0",
        )
      } else {
        o.push("0", "POLYLINE", "8", n, "62", "" + c, "66", "1", "10", "0.0", "20", "0.0", "30", "0.0", "70", e.cl ? "1" : "0")
        for (const q of p) o.push("0", "VERTEX", "8", n, "10", f3(q[0]), "20", f3(q[1]), "30", "0.0")
        o.push("0", "SEQEND", "8", n)
      }
    }
    return dxfT([...L], o)
  }
  function svg2(C) {
    const l = C ? C.l : plano(1),
      e = C || EO.q === "s" || !EO.ur ? "M" : esA(),
      pt = C ? C.b :
        EO.q === "s"
          ? l.flatMap((x) => x.p)
          : e === "C"
            ? [
                [-4700, -3300],
                [4300, 4300],
              ]
            : e === "E"
              ? [
                  [-900, -800],
                  [900, 850],
                ]
              : G.mz,
      b = caja(pt),
      mg = Math.max(8, (b[2] - b[0]) * 0.05),
      x = b[0] - mg,
      y = b[1] - mg,
      w = b[2] - b[0] + 2 * mg,
      h = b[3] - b[1] + 2 * mg,
      u = w / 1000,
      pie = 70 * u,
      tt = C ? esc(act().n + " · " + C.n) : esc(act().n) + " · " + (EO.q === "n" ? nom(nl) : EO.q === "s" ? "Selección" : "Todos los niveles") + (e === "M" ? "" : " · Escala " + EA[e].toLowerCase()),
      r = [1000, 500, 200, 100, 50, 20, 10, 5, 2].find((v) => v < w * 0.25) || 1,
      fe = (n) => f3(n)
    return {
      w,
      h: h + pie,
      s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fe(x)} ${fe(y)} ${fe(w)} ${fe(h + pie)}" width="${Math.round(w / u) * 2}" height="${Math.round((h + pie) / u) * 2}" font-family="Poppins, Arial, sans-serif"><rect x="${fe(x)}" y="${fe(y)}" width="${fe(w)}" height="${fe(h + pie)}" fill="#fff"/><defs><clipPath id="k"><rect x="${fe(x)}" y="${fe(y)}" width="${fe(w)}" height="${fe(h)}"/></clipPath></defs><g clip-path="url(#k)">${l.map((q) => (q.t != null ? `<text x="${fe(q.p[0][0])}" y="${fe(q.p[0][1])}" font-size="${fe(q.L.startsWith("URB") ? 13 * u : q.h)}" font-weight="600" text-anchor="middle" fill="${q.c}" paint-order="stroke" stroke="#fff" stroke-width="${fe(2.5 * u)}">${esc(q.t)}</text>` : `<path d="${"M" + q.p.map((p) => fe(p[0]) + " " + fe(p[1])).join("L")}${q.cl ? "Z" : ""}" fill="${q.f ? q.c : "none"}" fill-opacity="${q.f || 0}" stroke="${q.c}" stroke-width="${fe((q.w || 1.2) * u)}" stroke-linejoin="round"/>`)).join("")}</g><g fill="#141414" font-weight="600"><text x="${fe(x + 20 * u)}" y="${fe(y + h + 44 * u)}" font-size="${fe(20 * u)}">${tt}</text>${!C && EO.ur && EO.q !== "s" ? `<text x="${fe(x + 20 * u)}" y="${fe(y + h + 62 * u)}" font-size="${fe(11 * u)}" font-weight="400">Calles: © colaboradores de OpenStreetMap</text>` : ""}<path d="M${fe(x + w - 20 * u - r)} ${fe(y + h + 44 * u)}h${r}" stroke="#141414" stroke-width="${fe(4 * u)}"/><text x="${fe(x + w - 20 * u - r / 2)}" y="${fe(y + h + 33 * u)}" font-size="${fe(16 * u)}" text-anchor="middle">${n0.format(r)} m</text>${C ? "" : `<path d="M${fe(x + w - 30 * u)} ${fe(y + 16 * u)}l${fe(9 * u)} ${fe(28 * u)}l${fe(-9 * u)} ${fe(-6 * u)}l${fe(-9 * u)} ${fe(6 * u)}Z"/><text x="${fe(x + w - 30 * u)}" y="${fe(y + 62 * u)}" font-size="${fe(16 * u)}" text-anchor="middle">N</text>`}</g></svg>`,
    }
  }
  const png2 = (g = svg2()) =>
    new Promise((s, n) => {
      const
        i = new Image(),
        k = 4000 / Math.max(g.w, g.h)
      i.onload = () => {
        const c = document.createElement("canvas")
        c.width = Math.round(g.w * k)
        c.height = Math.round(g.h * k)
        c.getContext("2d").drawImage(i, 0, 0, c.width, c.height)
        c.toBlob((b) => (b ? s(b) : n(Error())), "image/png")
      }
      i.onerror = () => n(Error())
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(g.s)
    })
  // volúmenes: se arman con el mismo 3D de la web, en alturas reales
  async function volumenes() {
    await tres()
    const ve = EO.q === "v" ? visto3() : null,
      cor = ve && cv != null ? { P0: cx, pl: planosC(cx, vm === "2") } : null
    if (!esce) esce = new T.Scene()
    const c0 = { ...CA },
      r = $("rs"),
      r0 = r.value,
      h0 = hi,
      m0 = new Set(ms),
      S0 = [sel, si, pa, xb],
      s = EO.q === "s",
      ok = (k) => !s || m0.has(k) || S0.includes(k),
      V0 = []
    r.value = 0
    hi = null
    ms.clear()
    sel = si = pa = xb = null
    if (!ve) Object.assign(CA, { otr: true, exi: EO.ex, sim: true, sd: false })
    try {
      zEx = 0
      arma3()
      gr.children.forEach((m) => {
        const d = m.userData
        if (!m.isMesh || !(d.p || d.y || d.x) || (d.x && !EO.ex && !ve)) return
        const k = d.p || d.y || d.x
        if (!ok(k) || (ve && !ve.has(claV(d)))) return
        const p = d.p && pz(d.p),
          y = d.y && Y.find((v) => v.k === d.y),
          l = p ? lp(p) : y ? y.a : d.l
        if (EO.q === "n" && (y ? nl < y.a || nl > y.b : l !== nl)) return
        m.updateMatrix()
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
          a = g.attributes.position,
          q = new T.Vector3(),
          id = new Map(),
          v = [],
          t = []
        const pone = (tr) => {
          const z = tr.map((q) => {
            const w = aPl([q.x, q.z]),
              r3 = [w[0], w[1], q.y].map((n) => Math.round(n * 1000) / 1000),
              c = r3.join()
            if (!id.has(c)) {
              id.set(c, v.length)
              v.push(r3)
            }
            return id.get(c)
          })
          if (z[0] !== z[1] && z[1] !== z[2] && z[0] !== z[2]) t.push(z)
        }
        for (let i = 0; i < a.count; i += 3) {
          const tr = [0, 1, 2].map((j) => q.fromBufferAttribute(a, i + j).applyMatrix4(m.matrix).clone())
          if (!cor) {
            pone(tr)
            continue
          }
          const c = recP(tr, cor.pl)
          for (let j = 2; j < c.length; j++) pone([c[0], c[j - 1], c[j]])
        }
        // en un corte 3D, la cara cortada va cerrada
        if (cor && !(d.x && SUELO.includes(d.x)))
          for (const f of rellena(cortaM(m.geometry, m.matrix, cor.P0))) {
            const V2 = (l) => l.map((p) => new T.Vector2(p[0], p[1])),
              ex = V2(f.c),
              hu = f.h.map(V2),
              to = [...ex, ...hu.flat()]
            for (const x of T.ShapeUtils.triangulateShape(ex, hu))
              pone(
                x.map((n) => {
                  const w = deCU(cor.P0, to[n].x)
                  return new T.Vector3(w[0], to[n].y, w[1])
                }),
              )
          }
        if (!t.length) return
        const nm = p ? E[p.e].n : y ? y.n || SI[y.t].n : BI[k],
          col = p ? hexC(colE(p.e)) : y ? SI[y.t].c : est(k) === "d" ? "#E20613" : k === "CAMPO" ? "#3f9a4d" : "#b9bcc6",
          an = V0.find((o) => o.k === k && o.l === l)
        if (an) {
          const n = an.v.length
          an.v.push(...v)
          an.t.push(...t.map((z) => z.map((i) => i + n)))
        } else V0.push({ k, l, n: nm, c: col, v, t, T: p ? "MASAS" : y ? "SIMBOLOS" : "EXISTENTE", e: p && E[p.e], m: p && p.m, es: typeof k === "string" ? ES[est(k)].n : "" })
      })
    } finally {
      zEx = 0.1
      Object.assign(CA, c0)
      r.value = r0
      hi = h0
      m0.forEach((k) => ms.add(k))
      ;[sel, si, pa, xb] = S0
      arma3()
    }
    // la malla de Three queda con Y hacia abajo en planta: se orienta hacia afuera
    for (const o of V0) {
      let w = 0
      for (const [i, j, k] of o.t) {
        const a = o.v[i],
          b = o.v[j],
          c = o.v[k]
        w += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
      }
      if (w < 0) o.t.forEach((z) => z.reverse())
    }
    return V0
  }
  const dxf3 = (L) => {
    const cs = new Map(),
      o = []
    for (const s of L) {
      const n = capaN(noc(s.l) + "_" + s.T + (s.T === "EXISTENTE" ? "_" + s.k : "")),
        c = aci(s.c)
      if (!cs.has(n)) cs.set(n, c)
      for (const t of s.t) {
        const [a, b, d] = t.map((i) => s.v[i])
        o.push("0", "3DFACE", "8", n, "62", "" + c)
        ;[a, b, d, d].forEach((p, i) => o.push("1" + i, f3(p[0]), "2" + i, f3(p[1]), "3" + i, f3(p[2])))
      }
    }
    return dxfT([...cs], o)
  }
  const obj3 = (L) => {
    let n = 1
    const m = new Map(),
      o = ["# Mesa de trabajo CAU. Metros, Y hacia arriba", "mtllib modelo.mtl"]
    for (const s of L) {
      if (!m.has(s.c)) m.set(s.c, "color_" + (m.size + 1))
      o.push("o " + sinA(noc(s.l) + "_" + s.n + "_" + s.k).replace(/[^\w-]+/g, "_"), "usemtl " + m.get(s.c))
      for (const v of s.v) o.push(`v ${f3(v[0])} ${f3(v[2])} ${f3(-v[1])}`)
      for (const t of s.t) o.push("f " + t.map((i) => i + n).join(" "))
      n += s.v.length
    }
    return [
      o.join("\n") + "\n",
      [...m]
        .map(
          ([c, k]) =>
            `newmtl ${k}\nKd ${rgbC(c)
              .map((v) => (v / 255).toFixed(3))
              .join(" ")}\nd 1\n`,
        )
        .join("\n"),
    ]
  }
  function ifc3(L) {
    const o = []
    let n = 0
    const w = (s) => {
        o.push(`#${++n}=${s};`)
        return "#" + n
      },
      tx = (s) =>
        "'" +
        String(s)
          .replace(/[\\']/g, (c) => (c === "'" ? "''" : "\\\\"))
          .replace(/[^\x20-\x7e]/g, (c) => "\\X2\\" + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0") + "\\X0\\") +
        "'",
      AB64 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$",
      id = (s) => {
        let a = 2166136261,
          b = 5381,
          r = ""
        for (const c of "CAU" + s) {
          a = Math.imul(a ^ c.charCodeAt(0), 16777619)
          b = Math.imul(b, 33) ^ c.charCodeAt(0)
        }
        for (let i = 0; i < 22; i++) {
          a = (Math.imul(a ^ (a >>> 15), 2246822519) + b) | 0
          b = (Math.imul(b ^ (b >>> 13), 3266489917) + i) | 0
          r += AB64[((a ^ b) >>> 7) & (i ? 63 : 3)]
        }
        return "'" + r + "'"
      },
      fl = (v) => {
        const s = String(Math.round(v * 1000) / 1000)
        return s.includes(".") ? s : s + "."
      },
      P3 = (x, y, z) => w(`IFCCARTESIANPOINT((${fl(x)},${fl(y)},${fl(z)}))`),
      hc = "$"
    const or = P3(0, 0, 0),
      ax = w(`IFCAXIS2PLACEMENT3D(${or},$,$)`),
      no = w(`IFCDIRECTION((${Math.sin(TH0).toFixed(6)},${Math.cos(TH0).toFixed(6)}))`),
      ct = w(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-5,${ax},${no})`),
      sc = w(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${ct},$,.MODEL_VIEW.,$)`),
      un = w(
        `IFCUNITASSIGNMENT((${w("IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)")},${w("IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)")},${w("IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)")},${w("IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)")}))`,
      ),
      pr = w(`IFCPROJECT(${id("proy")},${hc},${tx("Plan Integral CAU")},$,$,$,$,(${ct}),${un})`),
      ps = w(`IFCLOCALPLACEMENT($,${ax})`),
      si0 = w(`IFCSITE(${id("sitio")},${hc},'Manzana',$,$,${ps},$,$,.ELEMENT.,$,$,$,$,$)`),
      pb = w(`IFCLOCALPLACEMENT(${ps},${ax})`),
      bu = w(`IFCBUILDING(${id("edif")},${hc},${tx(act().n)},$,$,${pb},$,$,.ELEMENT.,$,$,$)`)
    w(`IFCRELAGGREGATES(${id("r1")},${hc},$,$,${pr},(${si0}))`)
    w(`IFCRELAGGREGATES(${id("r2")},${hc},$,$,${si0},(${bu}))`)
    const ls = [...new Set(L.map((s) => s.l))].sort((a, b) => a - b),
      st = [],
      es = {}
    for (const l of ls) {
      const z = cota(l),
        pl = w(`IFCLOCALPLACEMENT(${pb},${w(`IFCAXIS2PLACEMENT3D(${P3(0, 0, z)},$,$)`)})`),
        e = w(`IFCBUILDINGSTOREY(${id("n" + l)},${hc},${tx(nom(l))},$,$,${pl},$,$,.ELEMENT.,${fl(z)})`)
      st.push(e)
      const el = []
      for (const s of L.filter((x) => x.l === l)) {
        const pt = w(`IFCCARTESIANPOINTLIST3D((${s.v.map((v) => `(${fl(v[0])},${fl(v[1])},${fl(v[2] - z)})`).join(",")}))`),
          ma = w(`IFCTRIANGULATEDFACESET(${pt},$,$,(${s.t.map((t) => `(${t.map((i) => i + 1).join(",")})`).join(",")}),$)`)
        if (!es[s.c]) {
          const c = rgbC(s.c).map((v) => fl(v / 255))
          es[s.c] = w(`IFCSURFACESTYLE(${tx(s.c)},.BOTH.,(${w(`IFCSURFACESTYLESHADING(${w(`IFCCOLOURRGB($,${c.join(",")})`)},0.)`)}))`)
        }
        w(`IFCSTYLEDITEM(${ma},(${es[s.c]}),$)`)
        const sh = w(`IFCPRODUCTDEFINITIONSHAPE($,$,(${w(`IFCSHAPEREPRESENTATION(${sc},'Body','Tessellation',(${ma}))`)}))`),
          en = w(`IFCBUILDINGELEMENTPROXY(${id("e" + s.k + "_" + s.l)},${hc},${tx(s.n)},$,${tx(s.T[0] + s.T.slice(1).toLowerCase())},${w(`IFCLOCALPLACEMENT(${pl},${ax})`)},${sh},${tx(s.k)},$)`)
        el.push(en)
        const pp = (k, v) => w(`IFCPROPERTYSINGLEVALUE(${tx(k)},$,IFCLABEL(${tx(v)}),$)`),
          pv = s.e
            ? [pp("Sector", s.e.u.s.n), pp("Subsector", s.e.u.n), pp("Función", s.e.n), w(`IFCPROPERTYSINGLEVALUE(${tx("Superficie de programa")},$,IFCAREAMEASURE(${fl(s.m)}),$)`)]
            : s.es
              ? [pp("Bloque", s.k), pp("Decisión", s.es)]
              : [pp("Tipo", s.n)]
        w(`IFCRELDEFINESBYPROPERTIES(${id("p" + s.k + "_" + s.l)},${hc},$,$,(${en}),${w(`IFCPROPERTYSET(${id("s" + s.k + "_" + s.l)},${hc},'Web',$,(${pv.join(",")}))`)})`)
      }
      if (el.length) w(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${id("c" + l)},${hc},$,$,(${el.join(",")}),${e})`)
    }
    w(`IFCRELAGGREGATES(${id("r3")},${hc},$,$,${bu},(${st.join(",")}))`)
    return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');\nFILE_NAME('mesa.ifc','${new Date().toISOString().slice(0, 19)}',(''),(''),'Mesa de trabajo CAU','Mesa de trabajo CAU','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${o.join("\n")}\nENDSEC;\nEND-ISO-10303-21;\n`
  }
  // zip sin compresión: el guardado de archivos no acepta .dxf, .ifc ni .obj sueltos
  function zip(fs) {
    const te = new TextEncoder(),
      tb = []
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      tb[i] = c >>> 0
    }
    const crc = (b) => {
        let c = ~0
        for (let i = 0; i < b.length; i++) c = tb[(c ^ b[i]) & 255] ^ (c >>> 8)
        return ~c >>> 0
      },
      pt = [],
      ce = []
    let of = 0
    const f = new Date(),
      ho = (f.getHours() << 11) | (f.getMinutes() << 5),
      di = ((f.getFullYear() - 1980) << 9) | ((f.getMonth() + 1) << 5) | f.getDate()
    for (const [n, d] of fs) {
      const b = typeof d === "string" ? te.encode(d) : d,
        nm = te.encode(n),
        c = crc(b),
        h = (ce0) => {
          const v = new DataView(new ArrayBuffer(ce0 ? 46 : 30))
          let p = 0
          const s = (x, k) => {
            k === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true)
            p += k
          }
          s(ce0 ? 0x02014b50 : 0x04034b50, 4)
          if (ce0) s(20, 2)
          s(20, 2)
          s(0x800, 2)
          s(0, 2)
          s(ho, 2)
          s(di, 2)
          s(c, 4)
          s(b.length, 4)
          s(b.length, 4)
          s(nm.length, 2)
          s(0, 2)
          if (ce0) {
            s(0, 2)
            s(0, 2)
            s(0, 2)
            s(0, 4)
            s(of, 4)
          }
          return new Uint8Array(v.buffer)
        }
      pt.push(h(0), nm, b)
      ce.push(h(1), nm)
      of += 30 + nm.length + b.length
    }
    const cs = ce.reduce((a, b) => a + b.length, 0),
      e = new DataView(new ArrayBuffer(22))
    e.setUint32(0, 0x06054b50, true)
    e.setUint16(8, fs.length, true)
    e.setUint16(10, fs.length, true)
    e.setUint32(12, cs, true)
    e.setUint32(16, of, true)
    return new Blob([...pt, ...ce, new Uint8Array(e.buffer)], { type: "application/zip" })
  }
  // ===== lo que se ve: qué vista es, cómo se llama y qué entra en la pantalla
  const nomV = () =>
      cv != null ? nomC(corC(cv)).split(",")[0] : !esc3 ? (esA() !== "M" ? "Planta, " + EA[esA()].toLowerCase() : nl ? "Planta " + nom(nl).toLowerCase() : "Planta baja") : esK != null ? ES3.find((e) => e.k === esK).n : t3 === "p" ? "Peatonal" : "3D",
    es3E = () => esc3 && (cv == null || vm === "3"),
    claV = (d) => (d.es ? "e" + d.es : d.p ? "p" + d.p : d.y ? "y" + d.y : "x" + d.x + "|" + (d.l || 0)),
    mallas = () => gr.children.filter((m) => m.isMesh && m.visible && !m.userData.tapa && (m.userData.p || m.userData.y || m.userData.x || (m.userData.es && enC())))
  // volúmenes visibles, según capas y niveles, que entran en el cuadro de la cámara
  function visto3() {
    cuadro3()
    cam3.updateMatrixWorld()
    const f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam3.projectionMatrix, cam3.matrixWorldInverse)),
      o = new Set(),
      b = new T.Box3()
    for (const m of mallas()) {
      m.updateMatrixWorld()
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
      if (f.intersectsBox(b)) o.add(claV(m.userData))
    }
    return o
  }
  const planosC = (P0, lat) => {
    const d = new T.Vector3(P0.d[0], 0, P0.d[1]),
      q = new T.Vector3(P0.r[0], 0, P0.r[1]),
      w = P0.o[0] * P0.d[0] + P0.o[1] * P0.d[1],
      u = P0.o[0] * P0.r[0] + P0.o[1] * P0.r[1],
      l = [new T.Plane(d, -w)]
    if (P0.f) l.push(new T.Plane(d.clone().negate(), w + P0.f))
    if (lat) l.push(new T.Plane(q, -u), new T.Plane(q.clone().negate(), u + P0.L))
    return l
  }
  // recorta un polígono con planos: queda lo que está adentro
  function recP(c, pl) {
    for (const p of pl) {
      const o = []
      for (let i = 0; i < c.length; i++) {
        const a = c[i],
          b = c[(i + 1) % c.length],
          x = p.distanceToPoint(a),
          y = p.distanceToPoint(b)
        if (x >= 0) o.push(a)
        if (x >= 0 !== y >= 0) o.push(a.clone().lerp(b, x / (x - y)))
      }
      c = o
      if (c.length < 3) return []
    }
    return c
  }
  // corte y fachada en vectores: lo cortado, relleno, y lo que se ve detrás sin las líneas ocultas.
  // Lo oculto se decide con un mapa de profundidad del corte entero, de unos 4 cm por punto
  function vectorC() {
    const P0 = cx,
      mq = maqA(),
      vi = vm === "2" ? null : visto3(),
      l = [],
      M = mallas(),
      pl = planosC(P0, 1),
      b3 = new T.Box3(),
      F = P0.f || 1e9
    let h0 = Math.min(0, cota(N[0])) - 1,
      h1 = altoC() + 2
    const L3 = M.map((m) => {
      m.updateMatrixWorld()
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      b3.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
      h0 = Math.min(h0, b3.min.y - 0.5)
      h1 = Math.max(h1, b3.max.y + 0.5)
      return m
    })
    const mx = Math.min(R3.capabilities.maxTextureSize, W < 821 ? 4096 : 8192),
      k = Math.min(mx / P0.L, mx / (h1 - h0)),
      w = Math.floor(P0.L * k),
      h = Math.floor((h1 - h0) * k),
      ZF = 3000,
      rt = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
      co = new T.OrthographicCamera(-P0.L / 2, P0.L / 2, (h1 - h0) / 2, -(h1 - h0) / 2, 0, ZF),
      c0 = deCU(P0, P0.L / 2),
      mt = [pl, []].map((p) => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, clippingPlanes: p })),
      px = new Uint8Array(w * h * 4),
      vs = new Map(),
      ma = new Map()
    co.position.set(c0[0] - P0.d[0], (h0 + h1) / 2, c0[1] - P0.d[1])
    co.lookAt(c0[0], (h0 + h1) / 2, c0[1])
    co.updateMatrixWorld()
    const bg = esce.background,
      fg = esce.fog,
      sm = R3.shadowMap.enabled,
      cc = R3.getClearColor(new T.Color()).clone(),
      ca = R3.getClearAlpha(),
      est0 = new Set(M)
    try {
      for (const o of [...gr.children, ...esce.children]) {
        if (o === gr) continue
        vs.set(o, o.visible)
        const ta = o.userData && o.userData.tapa && o.visible
        if (est0.has(o) || ta) {
          ma.set(o, o.material)
          o.material = mt[ta ? 1 : 0]
        } else o.visible = false
      }
      esce.background = null
      esce.fog = null
      R3.shadowMap.enabled = false
      R3.localClippingEnabled = true
      R3.setClearColor("#ffffff", 1)
      R3.setRenderTarget(rt)
      R3.clear()
      R3.render(esce, co)
      R3.readRenderTargetPixels(rt, 0, 0, w, h, px)
    } finally {
      R3.setRenderTarget(null)
      vs.forEach((v, o) => (o.visible = v))
      ma.forEach((v, o) => (o.material = v))
      esce.background = bg
      esce.fog = fg
      R3.shadowMap.enabled = sm
      R3.setClearColor(cc, ca)
      rt.dispose()
      mt.forEach((m) => m.dispose())
      arma3()
    }
    const pr = (x, y) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return ZF
        const i = (y * w + x) * 4
        return ((px[i] / 16777216 + px[i + 1] / 65536 + px[i + 2] / 256 + px[i + 3]) / 256) * ZF - 1
      },
      libre = (u, y, d) => {
        const a = Math.floor(u * k),
          b = Math.floor((y - h0) * k)
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (pr(a + i, b + j) >= d - 0.03) return true
        return false
      },
      ya = new Set(),
      A3 = new T.Vector3(),
      ent2 = (c) => (c[0] === "e" ? ["VISTA_ESTRUCTURA", "#5d606c"] : c[0] === "p" ? ["VISTA_MASAS", colE(pz(+c.slice(1)).e)] : c[0] === "y" ? ["VISTA_SIMBOLOS", SI[Y.find((y) => y.k === +c.slice(1)).t].c] : est(c.slice(1).split("|")[0]) === "d" ? ["VISTA_A_DEMOLER", "#E20613"] : ["VISTA_EXISTENTE", "#8b8f9e"])
    // un objeto entra si algo suyo aparece en la pantalla
    const pan = (q) => {
      if (vi) return true
      const b = caja(q.map((p) => pxC(p[0], p[1])))
      return b[2] > 0 && b[0] < W && b[3] > 0 && b[1] < A
    }
    for (const m of L3) {
      const c = claV(m.userData)
      if (vi && !vi.has(c)) continue
      b3.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
      const es = [b3.min.x, b3.max.x].flatMap((x) => [b3.min.z, b3.max.z].map((z) => aCU(P0, x, z)))
      if (Math.max(...es.map((e) => e[1])) < 0 || Math.min(...es.map((e) => e[1])) > F) continue
      if (!pan(es.flatMap((e) => [[e[0], b3.min.y], [e[0], b3.max.y]]))) continue
      const sE0 = sinEs(m.userData),
        eV = edV(m, !!sE0),
        g = eV ? eV[0] : new T.EdgesGeometry(m.geometry, 25),
        a = g.attributes.position,
        [LA, col0] = ent2(c),
        sE = eV ? null : sE0,
        col = mq && UI.es ? (/DEMOLER/.test(LA) ? "#f08a90" : lnE()) : col0
      for (let i = 0; i < a.count; i += 2) {
        const q = [0, 1].map((j) => {
            A3.fromBufferAttribute(a, i + j).applyMatrix4(m.matrixWorld)
            const [u, w] = aCU(P0, A3.x, A3.z)
            return [u, A3.y, w]
          }),
          pE = sE && sE(q[0][1], q[1][1]),
          D = [0, 1, 2].map((j) => q[1][j] - q[0][j])
        let t0 = 0,
          t1 = 1
        for (const [v, d] of [
          [q[0][2] - 0.005, D[2]],
          [F - q[0][2], -D[2]],
          [q[0][0], D[0]],
          [P0.L - q[0][0], -D[0]],
        ])
          if (Math.abs(d) < 1e-9) {
            if (v < 0) t1 = -1
          } else if (d > 0) t0 = Math.max(t0, -v / d)
          else t1 = Math.min(t1, -v / d)
        if (t1 <= t0 || pE) continue
        const at = (t) => [q[0][0] + D[0] * t, q[0][1] + D[1] * t, q[0][2] + D[2] * t],
          LL = Math.hypot(D[0], D[1]) * (t1 - t0)
        if (LL < 0.02) continue
        const n = Math.max(1, Math.min(3000, Math.ceil((LL * k) / 3)))
        let ini = -1
        for (let j = 0; j <= n; j++) {
          const v = j < n && libre(...at(t0 + ((t1 - t0) * (j + 0.5)) / n))
          if (v && ini < 0) ini = j
          if (!v && ini >= 0) {
            const e = [ini, j].map((x) => at(t0 + ((t1 - t0) * x) / n)),
              z = e.map((p) => Math.round(p[0] * 50) + "," + Math.round(p[1] * 50)).sort().join(";")
            ini = -1
            if (Math.hypot(e[0][0] - e[1][0], e[0][1] - e[1][1]) < 0.02 || ya.has(z)) continue
            ya.add(z)
            l.push({ L: LA, c: hexC(col), p: e.map((p) => [p[0], -p[1]]), w: 0.8 })
          }
        }
      }
      g.dispose()
    }
    // lo cortado
    const X = (v, d) => new T.Plane(new T.Vector3(d, 0, 0), v),
      lados = [X(0, 1), X(P0.L, -1)]
    if (capU)
      for (const u of capU)
        for (const x of u.r) {
          let p = llaC(x)
          if (!pan(p)) continue
          if (p.some((v) => v[0] < 0 || v[0] > P0.L)) p = recP(p.map((v) => new T.Vector3(v[0], v[1], 0)), lados).map((v) => [v.x, v.y])
          if (p.length > 2) l.push({ L: "CORTE_UNIDO", c: u.c, p: p.map((v) => [v[0], -v[1]]), cl: 1, f: 1, w: UI.es.g, ct: 1 })
        }
    for (const c of capS)
      for (const q of c.ls) {
        if (!pan(q.c)) continue
        let p = q.c
        if (p.some((v) => v[0] < 0 || v[0] > P0.L)) p = recP(p.map((v) => new T.Vector3(v[0], v[1], 0)), lados).map((v) => [v.x, v.y])
        if (p.length > 2) l.push({ L: "CORTE_ESTRUCTURA", c: c.e.g === "sb" ? "#8a8d99" : UI.es.c3 || "#17181c", p: p.map((v) => [v[0], -v[1]]), cl: 1, f: 1, w: 0.6, ct: 1 })
      }
    for (const c of capL) {
      if (capU && c.e !== "d" && !c.te) continue
      if (mq && c.e === "d" && !CA.sd && UI.dm !== true) continue
      const m = c.T === "m",
        co = m ? (pz(c.k) ? colE(pz(c.k).e) : SI[Y.find((y) => y.k === c.k).t].c) : c.e === "d" ? "#E20613" : "#5d606c"
      for (const q of c.ls) {
        if (!pan(q.c)) continue
        let p = q.c
        if (q.z && p.some((v) => v[0] < 0 || v[0] > P0.L)) p = recP(p.map((v) => new T.Vector3(v[0], v[1], 0)), lados).map((v) => [v.x, v.y])
        if (p.length > 1) l.push({ L: m ? "CORTE_MASAS" : c.e === "d" ? "CORTE_A_DEMOLER" : "CORTE_EXISTENTE", c: hexC(co), p: p.map((v) => [v[0], -v[1]]), cl: q.z ? 1 : 0, f: q.z ? (m ? 0.8 : 0.45) : 0, w: 2.4 })
      }
    }
    for (let n = N[0]; n <= N[1]; n++) {
      const y = -cota(n)
      l.push({ L: n ? "NIVELES" : "TERRENO", c: n ? "#8b8f9e" : "#141414", p: [[0, y], [P0.L, y]], w: n ? 0.6 : 2.4 })
      l.push({ L: "NIVELES_TEXTOS", c: "#222222", p: [[P0.L + 7, y - 0.3]], t: noc(n) + "  " + cotaT(n).replace(" est.", ""), h: Math.max(0.8, P0.L / 130) })
    }
    if (CA.lim)
      for (let i = 0; i < G.mz.length - 1; i++) {
        const a = aCU(P0, ...G.mz[i]),
          b = aCU(P0, ...G.mz[i + 1])
        if (a[1] > 0 === b[1] > 0) continue
        const u = a[0] + ((b[0] - a[0]) * a[1]) / (a[1] - b[1])
        if (u >= -1 && u <= P0.L + 1) l.push({ L: "LIMITE_MUNICIPAL", c: "#E20613", p: [[u, 1], [u, -altoC() - 2]], w: 1.2 })
      }
    for (const g of visGC()) {
      const [a, b] = ptsGC(g),
        v = pt2(a, b),
        t = Math.abs(v[0]) > 1e-6 ? [-a[0] / v[0], (P0.L - a[0]) / v[0]] : [(h0 - a[1]) / v[1], (h1 - a[1]) / v[1]]
      l.push({ L: "GUIAS", c: "#0b7fc2", p: t.map((x) => [a[0] + v[0] * x, -(a[1] + v[1] * x)]), w: 0.8 })
    }
    // hoja: lo que se ve en la pantalla, sin pasarse de las puntas del corte
    const B = vm === "2" ? [Math.max(-2, oc.x - W / 2 / oc.z), Math.min(P0.L + 14, oc.x + W / 2 / oc.z), Math.max(h0, oc.y - A / 2 / oc.z), Math.min(h1, oc.y + A / 2 / oc.z)] : [-2, P0.L + 14, h0, h1]
    return { l, n: nomC(corC(cv)), b: [[B[0], -B[3]], [B[1], -B[2]]] }
  }
  // la planta como está en la pantalla, con su orientación y sus capas, en un SVG que se abre en cualquier programa
  async function fotoP(png) {
    const S0 = [sel, si, pa, xb, nodo],
      m0 = [...ms],
      g0 = gq,
      sv = $("svg"),
      pro = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "opacity", "font-size", "font-weight", "text-anchor", "paint-order"]
    let c
    try {
      sel = si = pa = xb = nodo = gq = null
      ms.clear()
      pinta()
      c = sv.cloneNode(true)
      const o = [...sv.querySelectorAll("*")],
        d = [...c.querySelectorAll("*")],
        fu = []
      o.forEach((e, i) => {
        const n = d[i]
        if (e.closest("defs,mask,pattern")) return
        const t = getComputedStyle(e)
        if (t.display === "none" || t.visibility === "hidden" || ["hd", "im"].includes(e.id)) return fu.push(n)
        if (e.tagName === "g" || e.tagName === "title") {
          if (t.opacity !== "1") n.setAttribute("opacity", t.opacity)
          n.removeAttribute("class")
          return
        }
        const nada = (v) => v === "none" || v === "transparent" || v === "rgba(0, 0, 0, 0)"
        if (e.tagName !== "text" && nada(t.fill) && nada(t.stroke)) return fu.push(n)
        n.removeAttribute("style")
        n.removeAttribute("class")
        for (const p of pro) n.setAttribute(p, t.getPropertyValue(p).replace(/"/g, ""))
        let w = parseFloat(t.strokeWidth) || 0,
          da = t.strokeDasharray
        if (t.vectorEffect === "non-scaling-stroke") {
          const m = e.getCTM(),
            z = Math.hypot(m.a, m.b) || 1
          w /= z
          if (da !== "none") da = da.replace(/[\d.]+(px)?/g, (v) => parseFloat(v) / z)
          n.removeAttribute("vector-effect")
        }
        n.setAttribute("stroke-width", w)
        if (da !== "none") n.setAttribute("stroke-dasharray", da)
      })
      fu.forEach((n) => n.remove())
      c.querySelectorAll("title").forEach((n) => n.remove())
    } finally {
      ;[sel, si, pa, xb, nodo] = S0
      gq = g0
      m0.forEach((k) => ms.add(k))
      pinta()
    }
    const pie = 40,
      fo = getComputedStyle($("esc")).backgroundColor,
      m = [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1].find((v) => v * V.z < W * 0.22) || 0.1,
      L = m * V.z
    let ty = ""
    // en la imagen, la letra viaja adentro
    if (png)
      for (const h of document.styleSheets)
        try {
          for (const q of h.cssRules)
            if (q.type === 5 && /poppins/i.test(q.cssText) && ty.length < 4e5) {
              const u = new URL(/url\("?([^")]+)/.exec(q.cssText)[1], h.href || location.href),
                b = await (await fetch(u)).blob(),
                a = await new Promise((k) => {
                  const f = new FileReader()
                  f.onload = () => k(f.result)
                  f.readAsDataURL(b)
                })
              ty += `@font-face{font-family:Poppins;font-weight:${q.style.getPropertyValue("font-weight") || 400};src:url(${a})}`
            }
        } catch (e) {}
    return {
      w: W,
      h: A + pie,
      s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${A + pie}" width="${Math.round(W * 2)}" height="${Math.round((A + pie) * 2)}" font-family="Poppins, Arial, sans-serif">${ty ? `<style>${ty}</style>` : ""}<defs><clipPath id="hoja"><rect width="${W}" height="${A}"/></clipPath></defs><rect width="${W}" height="${A + pie}" fill="#fff"/><g clip-path="url(#hoja)"><rect width="${W}" height="${A}" fill="${fo}"/>${new XMLSerializer().serializeToString(c.querySelector("#v")).replace(' xmlns="http://www.w3.org/2000/svg"', "")}<g transform="translate(${W - 34} 40) rotate(${rv})"><path d="M0 -22L7 8L0 3L-7 8Z" fill="#141414"/><text y="-26" text-anchor="middle" font-size="12" font-weight="700" fill="#141414">N</text></g></g><g fill="#141414" font-weight="600"><text x="16" y="${A + 25}" font-size="14">${esc(act().n + " · " + nomV())}</text>${esA() === "M" ? "" : `<text x="${W / 2}" y="${A + 25}" font-size="10" font-weight="400" text-anchor="middle">Calles: © colaboradores de OpenStreetMap</text>`}<path d="M${W - 16 - L} ${A + 26}h${L}" stroke="#141414" stroke-width="3"/><text x="${W - 16 - L / 2}" y="${A + 19}" font-size="11" text-anchor="middle">${comaE(m)} m</text></g></svg>`,
    }
  }
  const comaE = (v) => String(v).replace(".", ",")
  // dónde estaba parado el que mira, en las coordenadas de los planos
  function camaraT() {
    const p = cam3.position,
      d = cam3.getWorldDirection(new T.Vector3()),
      a = aPl([p.x, p.z]),
      b = aPl([p.x + d.x * 10, p.z + d.z * 10])
    return [
      "Vista: " + nomV(),
      `Observador X ${f3(a[0])}  Y ${f3(a[1])}  Z ${f3(p.y)}`,
      `Mira hacia X ${f3(b[0])}  Y ${f3(b[1])}  Z ${f3(p.y + d.y * 10)}`,
      cam3.isOrthographicCamera ? "Proyección axonométrica" : `Distancia focal ${focA()} mm (cuadro de 36 x 24 mm)`,
      ...(esPe() && C3.pf === "2" ? [`Dos puntos de fuga: verticales a plomo, con el cuadro corrido ${f3((Math.tan(pe.p) * focA()))} mm en altura`] : []),
      "Metros, coordenadas de los planos.",
    ].join("\r\n")
  }
  async function arma(f) {
    const v = EO.q === "v",
      nv = bajar && bajar.nav,
      n = ("Mesa CAU - " + act().n + (v ? " - " + nomV() : EO.q === "n" ? " - " + nom(nl) : EO.q === "s" ? " - selección" : "")).replace(/[^\p{L}\d ._-]/gu, ""),
      suelto = (x, d) => [n + x, new Blob([d])]
    if (v && f === "png" && esc3) {
      const b = await captura()
      if (!b) throw Error("imagen")
      return [n + ".png", b]
    }
    const C = v && esc3 && !es3E() && (f === "svg" || f === "dxf") ? vectorC() : null
    if (f === "svg") return [n + ".svg", new Blob([(v && !C ? await fotoP() : svg2(C)).s], { type: "image/svg+xml" })]
    if (f === "png") return [n + ".png", await png2(v ? await fotoP(1) : svg2())]
    if (f === "dxf") {
      const d = dxf2(C)
      return nv ? suelto(".dxf", d) : [n + " - DXF 2D.zip", zip([[n + ".dxf", d]])]
    }
    const L = await volumenes()
    if (!L.length) throw Error("vacio")
    if (f === "ifc") return nv ? suelto(".ifc", ifc3(L)) : [n + " - IFC.zip", zip([[n + ".ifc", ifc3(L)]])]
    if (f === "dx3") return nv ? suelto((/3D$/.test(n) ? "" : " 3D") + ".dxf", dxf3(L)) : [n + " - DXF 3D.zip", zip([[n + " 3D.dxf", dxf3(L)]])]
    const [a, b] = obj3(L)
    return [n + " - OBJ.zip", zip([["modelo.obj", a], ["modelo.mtl", b], ...(v ? [["camara.txt", new TextEncoder().encode(camaraT())]] : [])])]
  }
  function panelE() {
    const d = $("dex"),
      hs = ms.size || sel || si || pa || xb,
      v = EO.q === "v",
      s3 = es3E()
    if (EO.q === "s" && !hs) EO.q = "t"
    const F = (k, t, s) => `<button data-fe="${k}"><b>${t}</b><span>${s}</span></button>`,
      f2 = F("dxf", "DXF", "AutoCAD, Archicad") + F("svg", "SVG", "Editable en vectores") + F("png", "PNG", "Imagen"),
      cu = () => {
        const q = s3 ? visto3() : null,
          a = P.filter((p) => (q ? q.has("p" + p.k) : enPan(cir3(p)) && trz(lp(p)))).length
        return `${a} de ${P.length} masas entran en la pantalla.`
      }
    d.innerHTML = `<div class="ti"><h2>Exportar</h2><button id="eX" aria-label="Cerrar">×</button></div><div class="seg es3">${[
      ["v", "Lo que veo"],
      ["t", "Todo"],
      ["n", nom(nl)],
      ["s", "La selección"],
    ]
      .map((x) => `<button data-eq="${x[0]}" class="${EO.q === x[0] ? "on" : ""}" aria-pressed="${EO.q === x[0]}" ${x[0] === "s" && !hs ? "disabled" : ""}>${x[1]}</button>`)
      .join("")}</div>${
      v
        ? `<p><b>${esc(nomV())}</b>${esc3 && !s3 ? "" : ". " + cu()}</p><p class="s">Sale lo que tenés prendido en Capas y en los niveles. ${s3 ? "Los volúmenes van " + (cv != null ? "seccionados por el corte" : "enteros") + ", en su altura real. La imagen sale con la cámara y el estilo de ahora." : esc3 ? "El DXF y el SVG llevan lo cortado y lo que se ve detrás, sin líneas ocultas." : "El DXF lleva los elementos enteros en las coordenadas de tus planos. El SVG y la imagen salen como los ves."}</p><div class="fe">${s3 ? (cv != null ? "" : F("ifc", "IFC", "Archicad, Revit")) + F("dx3", "DXF 3D", "AutoCAD, SketchUp") + F("obj", "OBJ", "Render, con la cámara") + F("png", "PNG", "Imagen de esta vista") : f2}</div>`
        : `<label class="sd">Incluir lo existente${UI.dm === false && hayD() ? " (sin lo que se demuele)" : ""}<input type="checkbox" role="switch" id="eE" ${EO.ex ? "checked" : ""}></label><label class="sd">Incluir ciudad y entorno (solo 2D)<input type="checkbox" role="switch" id="eU" ${EO.ur ? "checked" : ""}></label><p class="s">2D</p><div class="fe">${f2}</div><p class="s">3D</p><div class="fe">${F("ifc", "IFC", "Archicad, Revit")}${F("dx3", "DXF 3D", "AutoCAD, SketchUp")}${F("obj", "OBJ", "Render y modelado")}</div>`
    }<p class="s" id="eM" aria-live="polite">${v ? "" : "DXF e IFC usan las coordenadas de tus planos, en metros."}</p>`
    $("eX").onclick = () => d.close()
    d.querySelectorAll("[data-eq]").forEach(
      (b) =>
        (b.onclick = () => {
          EO.q = b.dataset.eq
          panelE()
        }),
    )
    if ($("eE")) {
      $("eE").onchange = (e) => (EO.ex = e.target.checked)
      $("eU").onchange = (e) => (EO.ur = e.target.checked)
    }
    d.querySelectorAll("[data-fe]").forEach(
      (b) =>
        (b.onclick = async () => {
          const m = $("eM"),
            t = d.querySelectorAll("[data-fe]")
          m.textContent = "Armando el archivo…"
          t.forEach((x) => (x.disabled = true))
          await new Promise((k) => setTimeout(k, 30))
          try {
            const [n, a] = await arma(b.dataset.fe),
              q = await bajar.save({ filename: n, data: a })
            m.textContent = q && q.status === "cancelled" ? "No se guardó." : "Listo: " + n
          } catch (e) {
            m.textContent = e && e.code === "declined" ? "No se guardó." : e && e.message === "vacio" ? "No hay volúmenes para exportar con esa opción." : "No se pudo armar el archivo. Probá de nuevo."
          }
          t.forEach((x) => (x.disabled = false))
        }),
    )
  }
  $("bX").onclick = () => {
    EO.ex = exiV()
    EO.ur = !esc3 && esA() !== "M"
    EO.q = "v"
    panelE()
    $("dex").showModal()
  }
  // un símbolo se ve en escala manzana; en entorno, solo si se lo pide
  const veY = (y) => {
      const e = esA()
      return e === "M" || (e === "E" && !!y.en) || y.k === si || ms.has(y.k) || ms.has(y.k)
    },
    enE = (y) => `<label class="sd">Mostrar también en escala entorno<input type="checkbox" role="switch" id="yE" ${y.en ? "checked" : ""}></label>`,
    oyeE = (y) => {
      if ($("yE"))
        $("yE").onchange = (e) => {
          marca()
          if (e.target.checked) y.en = 1
          else delete y.en
          cambio()
        }
    }
  // ===== modo claro y oscuro. Arranca en claro; lo elegido queda en este navegador
  const osc = () => !!UI.os,
    K3 = (o, c) => (osc() ? o : c)
  function tema() {
    document.documentElement.dataset.m = osc() ? "o" : "c"
    const b = $("bM")
    b.title = b.ariaLabel = osc() ? "Pasar a modo claro" : "Pasar a modo oscuro"
    b.innerHTML = osc()
      ? '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.200v2M1.800 10h2M16.200 10h2M4.200 4.200l1.400 1.400M14.400 14.400l1.400 1.400M4.200 15.800l1.400-1.400M14.400 5.600l1.400-1.400"/></svg>'
      : '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M16.500 12.300A7 7 0 0 1 7.700 3.500a7 7 0 1 0 8.800 8.800z"/></svg>'
  }
  function ponTema(o) {
    UI.os = o
    guardaUI()
    tema()
    if (esce && !cA()) esce.background = new T.Color(K3("#0d0e13", "#eceef2"))
    if (!$("capas").hidden) capas()
    lbK = ""
    pinta()
    if (esc3) arma3()
  }
  $("bM").onclick = () => ponTema(!osc())
  tema()
  // ===== arco: un perfil que gira alrededor de un punto. ri: radio interior, an: apertura, el fondo sale de los m². nf: caras planas (0 = curvo)
  const arcK = (an, nf) => {
      const t = rad(an)
      return nf ? nf * Math.sin(t / nf) : t
    },
    rExt = (p) => {
      if (!p.vs) return Math.sqrt(p.ri * p.ri + (2 * p.m) / arcK(p.an, p.nf))
      const c = cV(p)
      return p.ri + (Math.sqrt(p.ri * p.ri + (2 * p.m * c) / arcK(p.an, p.nf)) - p.ri) / c
    },
    rMed = (p) => (p.ri + rExt(p)) / 2,
    cenA = (p) => {
      const r = rMed(p),
        g = rad(p.g)
      return [p.x - r * Math.cos(g), p.y - r * Math.sin(g)]
    }
  const pasoA = (p) => {
    const n = p.nf || Math.max(6, Math.ceil(p.an / (p.ce ? 1.5 : 3)))
    return Array.from({ length: n + 1 }, (_, i) => rad(-p.an / 2 + (p.an * i) / n))
  }
  const locA = (p) => {
    const R = rExt(p),
      r = p.ri,
      m = (r + R) / 2,
      a = pasoA(p),
      f = (q, s) => [s * Math.cos(q) - m, s * Math.sin(q)]
    return [...a.map((q, i) => f(q, p.ce ? r + ceD(p, q) : p.vs ? r + (R - r) * (1 + p.vs.q * (1 - (2 * i) / (a.length - 1))) : R)), ...(r > 0.01 ? [...a].reverse().map((q) => f(q, r)) : [f(0, 0)])]
  }
  const conC = (p, fn) => {
    const C = cenA(p),
      w = p.pv && rot([p.x + p.pv[0], p.y + p.pv[1]], [p.x, p.y], p.g)
    fn()
    const r = rMed(p),
      g = rad(p.g)
    p.x = C[0] + r * Math.cos(g)
    p.y = C[1] + r * Math.sin(g)
    if (w) {
      const q = rot(w, [p.x, p.y], -p.g)
      p.pv = [q[0] - p.x, q[1] - p.y]
    }
  }
  // radio, apertura y fondo dependen de los m²: se cambia uno y se acomoda el que esté libre; si los otros están fijos, cambian los m²
  function ponArco(p, ch, v) {
    if (p.ce)
      return ceCon(p, () => {
        if (ch === "r") p.ri = r4(Math.max(0, v))
        if (ch === "a") p.an = Math.max(2, Math.min(359, v))
        if (ch === "f") p.ce = { ...p.ce, r: r4(Math.hypot(p.ri + Math.max(0.3, v) - p.ce.x, p.ce.y)) }
      })
    const L = p.fs || ""
    let r = p.ri,
      a = p.an,
      f = rExt(p) - p.ri,
      m = p.m
    if (ch === "r") r = Math.max(0, v)
    if (ch === "a") a = Math.max(2, Math.min(359, v))
    if (ch === "f") f = Math.max(0.3, v)
    const li = ["f", "a", "r"].find((k) => k !== ch && !L.includes(k)),
      nf = p.nf && a / p.nf > 120 ? Math.ceil(a / 120) : p.nf || 0
    if (li === "a") {
      const q = (2 * m) / ar2(p, f, r, nf)
      if (nf) {
        let x = 0,
          y = Math.min(359, nf * 89.9)
        if (arcK(y, nf) < q) return "forma"
        for (let i = 0; i < 40; i++) {
          const z = (x + y) / 2
          arcK(z, nf) < q ? (x = z) : (y = z)
        }
        a = x
      } else a = (q * 180) / PI
      if (a > 359 || a < 2) return "forma"
    } else if (li === "r") {
      r = ((2 * m) / arcK(a, nf) / f - cV(p, nf) * f) / 2
      if (r < 0) return "forma"
    } else if (!li) {
      m = r4((arcK(a, nf) * ar2(p, f, r, nf)) / 2)
      if (m < 0.1) return "forma"
    }
    conC(p, () => {
      p.ri = Math.round(r * 1e4) / 1e4
      p.an = Math.round(a * 1e4) / 1e4
      p.nf = nf
      p.m = m
    })
    return ""
  }
  // apertura de un arco. lado 0: abren los dos; 1 o 2: se mueve solo ese y el otro queda quieto, con el mismo centro
  function ponApe(p, v, lado) {
    if (!lado) return ponArco(p, "a", v)
    if (p.ce) {
      // el otro lado y los dos centros quedan quietos
      const s = lado === 1 ? 1 : -1,
        C = cenA(p),
        a = JSON.stringify(p),
        W1 = rot([p.ce.x, p.ce.y], [0, 0], p.g),
        fijo = p.g - (s * p.an) / 2
      p.an = Math.max(2, Math.min(359, v))
      p.g = nA(fijo + (s * p.an) / 2)
      const c = rot(W1, [0, 0], -p.g)
      const g9 = nA(p.g - JSON.parse(a).g)
      p.ce = { ...p.ce, x: c[0], y: c[1], ...(p.ce.p ? { p: p.ce.p.map((q) => rot(q, [0, 0], -g9)) } : {}) }
      if (!ceOk(p)) {
        Object.assign(p, JSON.parse(a))
        return "forma"
      }
      p.m = r4(ceA(p))
      const R = rMed(p)
      p.x = C[0] + R * Math.cos(rad(p.g))
      p.y = C[1] + R * Math.sin(rad(p.g))
      return ""
    }
    const s = lado === 1 ? 1 : -1,
      C = cenA(p),
      fijo = p.g - (s * p.an) / 2,
      W0 = p.pv && rot([p.x + p.pv[0], p.y + p.pv[1]], [p.x, p.y], p.g),
      rr = ponArco(p, "a", v),
      R = rMed(p)
    p.g = nA(fijo + (s * p.an) / 2)
    p.x = C[0] + R * Math.cos(rad(p.g))
    p.y = C[1] + R * Math.sin(rad(p.g))
    if (W0) {
      const q = rot(W0, [p.x, p.y], -p.g)
      p.pv = [q[0] - p.x, q[1] - p.y]
    }
    return rr
  }
  const r4 = (v) => +v.toFixed(4),
    AVF = { fija: "Esa medida está fija. Soltala en Planta para cambiarla.", m2: "No quedan más m² de este espacio en la mesa auxiliar.", forma: "Con estos m² y las medidas fijas no se puede." }
  const todoFijo = (p) => (p.am ? true : p.f === "s" ? (p.fs || "").length === 3 : p.fm === 2)
  // ===== estirar desde un borde o una esquina: el punto de referencia queda quieto
  const pvL = (p) => {
    if (p.pv) return p.pv
    if (p.vs && p.f === "r") {
      const e = ejeV(p)
      return [-(e.u[0] * e.D + e.w[0] * e.L) / 2, -(e.u[1] * e.D + e.w[1] * e.L) / 2]
    }
    if (p.f === "s") return [-rMed(p), 0]
    if (p.f === "r" || p.f === "e") {
      const [a, b] = medio(p)
      return [-a, -b]
    }
    return [0, 0]
  }
  function anclado(p, fn, n0) {
    if (p.f === "s") return conC(p, fn)
    const [a, b] = medio(p),
      v = pvL(p),
      n = [v[0] / a, v[1] / b],
      k = [n0 && n0[0] != null ? n0[0] : n[0], n0 && n0[1] != null ? n0[1] : n[1]],
      A = rot([p.x + k[0] * a, p.y + k[1] * b], [p.x, p.y], p.g)
    fn()
    const [c, d] = medio(p),
      q = rot([k[0] * c, k[1] * d], [0, 0], p.g)
    p.x = A[0] - q[0]
    p.y = A[1] - q[1]
    if (p.pv) p.pv = [n[0] * c, n[1] * d]
  }
  function estira(p, i, v, n0) {
    if (p.fm === i || p.fm === 2) return "fija"
    v = Math.max(0.3, v)
    let r = ""
    anclado(
      p,
      () => {
        if (p.fm === 1 - i) {
          const o = dims(p)[1 - i],
            m0 = p.m,
            c = p.f === "a" || p.f === "g" ? p.m / dims(p)[0] / dims(p)[1] : p.f === "e" ? PI / 4 : 1,
            t = m0 + LIB
          let m = r4(c * v * o)
          if (m > t + 0.005) {
            m = r4(t)
            r = "m2"
          }
          m = Math.max(0.1, m)
          if (p.f === "a" || p.f === "g") {
            p.m = m
            const d = dims(p)
            p.pts = p.pts.map((q) => (i ? [q[0], (q[1] * (m / c / o)) / d[1]] : [(q[0] * (m / c / o)) / d[0], q[1]]))
            epT(p, i ? 1 : m / c / o / d[0], i ? m / c / o / d[1] : 1, 0, 0)
          } else {
            p.m = m
            pone(p, 1 - i, o)
          }
        } else pone(p, i, Math.min(v, p.m / 0.3))
      },
      n0,
    )
    return r
  }
  function tiraH(I, m) {
    const p = I.q
    if (!I.sn) I.sn = JSON.stringify(p)
    const k0 = p.k
    for (const x of ["pv", "pts", "vs"]) delete p[x]
    Object.assign(p, JSON.parse(I.sn))
    p.k = k0
    const [lx, ly] = ((q) => [q[0] - p.x, q[1] - p.y])(rot(m, [p.x, p.y], -p.g)),
      h = I.h
    let r = ""
    if (h[0] === "e") {
      r = fijoV(p) ? "fija" : tiraV(p, h, m)
      extV(p).forEach((e, i) => {
        if ($("xd" + i)) $("xd" + i).value = n2(e.d)
        if ($("xt" + i)) $("xt" + i).textContent = txV(p, e)
      })
      if ($("vs") && ab === "vo") $("vs").innerHTML = corte(p)
    } else if (p.f === "s") {
      const R = rMed(p),
        ro = Math.hypot(lx + R, ly),
        la = h === "a1" ? 1 : h === "a2" ? 2 : 0,
        th = (Math.atan2(ly, lx + R) * 180) / PI
      let an = 2 * Math.abs(th)
      if (la && !I.sh) {
        // desde el lado que queda quieto hasta el mouse; no salta al cerrar ni al dar la vuelta
        an = ((((la === 1 ? th + p.an / 2 : p.an / 2 - th) % 360) + 360) % 360)
        const u = I.al ?? p.an
        if (Math.abs(an - u) > 180) an = u < 180 ? 2 : 359
        else I.al = an
      }
      if (h === "ax") r = ceCon(p, () => (p.ce = { ...p.ce, x: r4(lx + R), y: r4(ly) }))
      else r = (p.fs || "").includes(la ? "a" : h[1]) ? "fija" : h === "ar" ? ponArco(p, "r", ro) : h === "af" ? ponArco(p, "f", ro - p.ri) : ponApe(p, an, I.sh ? 0 : la)
    } else {
      const [a, b] = medio(p),
        sx = h.includes("R") ? 1 : h.includes("L") ? -1 : 0,
        sy = h.includes("B") ? 1 : h.includes("T") ? -1 : 0,
        n0 = [sx ? -sx : null, sy ? -sy : null],
        vx = sx * lx + a,
        vy = sy * ly + b
      if (sx && sy)
        r =
          p.fm === 2
            ? "fija"
            : p.fm === 0
              ? estira(p, 1, vy, n0)
              : p.fm === 1
                ? estira(p, 0, vx, n0)
                : Math.abs(vx / (2 * a) - 1) > Math.abs(vy / (2 * b) - 1)
                  ? estira(p, 0, vx, n0)
                  : estira(p, 1, vy, n0)
      else r = sx ? estira(p, 0, vx, n0) : estira(p, 1, vy, n0)
    }
    if (r && !I.av) {
      I.av = 1
      avisar(AVF[r])
    }
    if ($("fm")) {
      $("fm").textContent = n2(p.m)
      if ($("iA")) $("iA").value = n2(p.m)
      if ($("iB") && comp === "aux") $("iB").value = n2(queda(p.e))
    }
    refMed(p)
  }
  const conM0 = conM
  conM = function (p, m) {
    if (p.f === "s" && p.ce) {
      // con centro propio, los m² cambian con el radio exterior
      let a = 0.1,
        b = 2000
      const c = { ...p.ce },
        q = (r) => {
          const n = { ...p, ce: { ...c, r } }
          return ceOk(n) ? ceA(n) : 0
        }
      for (let i = 0; i < 60; i++) {
        const k = (a + b) / 2
        q(k) < m ? (a = k) : (b = k)
      }
      ceCon(p, () => (p.ce = { ...c, r: r4(b) }))
      return
    }
    if (p.f === "s") {
      const L = p.fs || ""
      return conC(p, () => {
        const f = rExt(p) - p.ri
        p.m = m
        if (L.includes("f")) {
          const t = { ...p, fs: L }
          const R = p.ri + f
          if (!L.includes("a") || L.length === 3) {
            const q = (2 * m) / ar2(p, f)
            if ((q * 180) / PI <= 359) p.an = (q * 180) / PI
          } else p.ri = Math.max(0, ((2 * m) / arcK(p.an, p.nf) / f - cV(p) * f) / 2)
        }
      })
    }
    anclado(p, () => {
      const F = p.fm
      if (F === 2) p.fm = 0
      conM0(p, m)
    })
  }
  const cantidad0 = cantidad
  cantidad = function (p, m) {
    const o = comp !== "aux" && pz(+comp)
    if (todoFijo(p) || (o && todoFijo(o))) {
      avisar("Tiene todas las medidas fijas: los m² no cambian.")
      return false
    }
    return cantidad0(p, m)
  }
  const nudo0 = nudo
  nudo = function (p, i, x, y) {
    // en el polígono, mover un nudo cambia los m²
    if (p.f === "g") {
      const q = p.pts.map((u) => [...u])
      q[i] = [x, y]
      if (cruza(q) || area(q) < 0.5) return
      p.pts = q
      p.m = r2(area(q))
      return
    }
    if (p.fm === 2) return
    const d = p.fm != null ? dims(p)[p.fm] : 0
    nudo0(p, i, x, y)
    if (d) pone(p, p.fm, d)
  }
  const forma0 = forma
  forma = function (p, f) {
    const de = p.f
    if (f !== "s") {
      forma0(p, f)
      if (de === "s") for (const k of ["ri", "an", "nf", "fs", "pv"]) delete p[k]
      else delete p.pv
      delete p.nf
      return
    }
    const [a, b] = medio(p),
      F = 2 * Math.min(a, b),
      v = p.v
    if (b > a * 1.001) p.g = nA(p.g - 90)
    let an = 90,
      ri = ((2 * p.m) / (PI / 2) / F - F) / 2
    if (ri < 2) {
      an = 180
      ri = ((2 * p.m) / PI / F - F) / 2
    }
    if (ri < 1) {
      an = 300
      ri = 2
    }
    delete p.fm
    delete p.pts
    delete p.pv
    p.f = "s"
    p.an = an
    p.ri = r2(ri)
    p.nf = 0
    if (v && v.t !== "r") {
      p.v = { ...v }
      const d = (((v.d + (b > a * 1.001 ? 90 : 0)) % 360) + 360) % 360
      if (d > 90 && d < 270) p.v.ad = 1
    }
  }
  // dibujo del arco: centro, radio con el arranque, y hasta dónde abre
  function empezarA(p) {
    if (esc3) dos()
    if (quieta(p)) return avisar("Está bloqueada en su lugar.")
    nl = lp(p)
    const k = p.k
    elegir(null)
    dib = { arc: k, p: [], sw: 0 }
    document.body.classList.add("dib")
    barra()
    redib()
    if (innerWidth <= 820) document.body.classList.add("fi")
  }
  function barraA() {
    const n = dib.p.length
    $("dib").hidden = false
    $("dib").innerHTML =
      `<span>${["Tocá el centro: el punto sobre el que gira el perfil.", "Tocá dónde arranca: fija el radio interior.", "Mové y tocá hasta dónde abre."][n]}</span>${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    if ($("dU"))
      $("dU").onclick = () => {
        dib.p.pop()
        dib.sw = 0
        dib.pa = null
        barra()
        redib()
      }
    $("dC").onclick = () => {
      const k = dib.arc
      finDib()
      elegir(k)
    }
  }
  const angA = (m) => (Math.atan2(m[1] - dib.p[0][1], m[0] - dib.p[0][0]) * 180) / PI
  function barre(m) {
    const a = angA(m)
    if (dib.pa == null) dib.pa = angA(dib.p[1])
    dib.sw = Math.max(-359, Math.min(359, dib.sw + nA(a - dib.pa)))
    dib.pa = a
  }
  function piezaA() {
    const { ce: ce_, ...p } = pz(dib.arc),
      C = dib.p[0],
      r = Math.hypot(dib.p[1][0] - C[0], dib.p[1][1] - C[1]),
      F = p.f === "s" && (p.fs || "").includes("f") ? rExt(p) - p.ri : 0
    p.fs = F ? "f" : ""
    p.pv = undefined
    delete p.pv
    p.f = "s"
    p.nf = p.nf || 0
    p.ri = r2(r)
    p.an = Math.max(2, Math.min(359, Math.round(Math.abs(dib.sw) * 10) / 10))
    if (p.nf && p.an / p.nf > 120) p.nf = Math.ceil(p.an / 120)
    p.g = nA(angA(dib.p[1]) + (Math.sign(dib.sw || 1) * p.an) / 2)
    if (F) {
      const m = r4((arcK(p.an, p.nf) * ar2(p, F)) / 2)
      p.m = m
    }
    const R = rMed(p)
    p.x = C[0] + R * Math.cos(rad(p.g))
    p.y = C[1] + R * Math.sin(rad(p.g))
    return p
  }
  function puntoA(m) {
    if (dib.p.length === 1 && Math.hypot(m[0] - dib.p[0][0], m[1] - dib.p[0][1]) < 0.5) return
    if (dib.p.length === 2) {
      barre(m)
      if (Math.abs(dib.sw) < 2) return
      const n = piezaA(),
        p = pz(dib.arc)
      marca()
      if (p.f !== "s") forma(p, "s")
      for (const k of ["pv", "fm", "pts", "ce"]) delete p[k]
      Object.assign(p, n)
      finDib()
      sel = p.k
      ab = "pl"
      return cambio()
    }
    dib.p.push([m[0], m[1], 0])
    barra()
    redib()
  }
  function previaA() {
    const z = V.z,
      d = dib,
      c = d.c
    let h = ""
    if (d.p.length) {
      const C = d.p[0],
        B = d.p[1] || c
      if (B) {
        const r = Math.hypot(B[0] - C[0], B[1] - C[1])
        h += `<circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" style="stroke:var(--red)" stroke-width="1.5" stroke-dasharray="5 5" ${NV}/><path d="M${C[0]} ${C[1]}L${B[0]} ${B[1]}" style="stroke:var(--red)" stroke-width="2" ${NV}/><text x="${(C[0] + B[0]) / 2}" y="${(C[1] + B[1]) / 2 - 7 / z}" font-size="${13 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">R ${n2(r)} m</text>`
      }
      if (d.p[1] && c) {
        barre(c)
        const p = piezaA()
        h += `<path d="${cam(cir3(p))}Z" style="fill:${colE(p.e)};stroke:var(--red)" fill-opacity=".45" stroke-width="2.5" ${NV}/><path d="M${C[0]} ${C[1]}L${c[0]} ${c[1]}" style="stroke:var(--red)" stroke-width="1.5" ${NV}/><text x="${c[0]}" y="${c[1] - 14 / z}" font-size="${14 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">${n0.format(p.an)}°, fondo ${n2(rExt(p) - p.ri)} m</text>`
      }
      h += d.p.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${6 / z}" style="fill:var(--red);stroke:#fff" stroke-width="2" ${NV}/>`).join("")
    }
    $("hd").innerHTML = h
    $("pet").hidden = true
  }
  const medidasA = (p) => {
    const L = p.fs || "",
      c = (k, t, v) =>
        `<div><label for="iS${k}">${t}<input id="iS${k}" data-sa="${k}" inputmode="decimal" value="${n2(v)}"></label>${p.ce ? "" : `<button data-sf="${k}" class="fj${L.includes(k) ? " on" : ""}" aria-pressed="${L.includes(k)}">${L.includes(k) ? "Fijo" : "Fijar"}</button>`}</div>`
    return `<button id="iSd" class="pri">Dibujar radio y apertura</button><div class="num n3">${c("r", "Radio interior (m)", p.ri)}${c("a", "Apertura (°)", p.an)}${c("f", p.ce ? "Fondo al medio (m)" : "Fondo (m)", p.ce ? ceD(p, 0) : rExt(p) - p.ri)}</div><p class="s" style="margin-bottom:4px">Al escribir la apertura, se mueve</p><div class="seg" role="group" aria-label="Qué lado se mueve">${[[0, "Los dos"], [1, "Lado 1"], [2, "Lado 2"]].map(([k, n]) => `<button data-la="${k}" class="${(UI.la || 0) === k ? "on" : ""}" aria-pressed="${(UI.la || 0) === k}">${n}</button>`).join("")}</div><p class="s">En el plano, cada punto numerado mueve solo su lado. Con Shift, los dos.</p><label class="s" for="iSn">Caras</label><select id="iSn"><option value="0">Curvo</option>${Array.from(
      { length: 12 },
      (_, i) => i + 1,
    )
      .filter((n) => p.an / n <= 120)
      .map((n) => `<option value="${n}" ${p.nf === n ? "selected" : ""}>${n === 1 ? "1 cara plana" : n + " caras planas"}</option>`)
      .join("")}</select>${ceH(p)}<p class="s">El perfil es el de Volumen y gira alrededor del centro. ${p.ce ? "" : "Los m² no cambian, salvo que fijes las otras dos medidas."}</p>`
  }
  function oyeA(p) {
    if (p.f !== "s") return
    const f = $("ficha"),
      av = (r) => {
        if (r) avisar(AVF[r])
      }
    if ($("iSd")) $("iSd").onclick = () => empezarA(p)
    ceOye(p)
    f.querySelectorAll("[data-la]").forEach(
      (b) =>
        (b.onclick = () => {
          UI.la = +b.dataset.la
          guardaUI()
          ficha()
        }),
    )
    f.querySelectorAll("[data-sa]").forEach((x) => {
      x.onfocus = () => x.select()
      x.onkeydown = (e) => {
        if (e.key === "Enter") x.blur()
      }
      x.onchange = () => {
        const v = num(x.value.replace("°", ""))
        if (isFinite(v)) {
          marca()
          av(x.dataset.sa === "a" ? ponApe(p, v, UI.la || 0) : ponArco(p, x.dataset.sa, v))
        }
        cambio()
      }
    })
    f.querySelectorAll("[data-sf]").forEach(
      (b) =>
        (b.onclick = () => {
          marca()
          const k = b.dataset.sf,
            L = p.fs || ""
          p.fs = L.includes(k) ? L.replace(k, "") : L + k
          cambio()
        }),
    )
    if ($("iSn"))
      $("iSn").onchange = (e) => {
        marca()
        const n = +e.target.value
        if (p.ce) {
          ceCon(p, () => (p.nf = n))
          return cambio()
        }
        const R = rExt(p),
          m = r4((arcK(p.an, n) * ar2(p, R - p.ri, p.ri, n)) / 2)
        conC(p, () => {
          p.nf = n
          if (p.fs) p.m = m
        })
        cambio()
      }
  }
  // volumen del arco: caras entre radios, para que el plano inclinado sea un cono
  function geoA(p, y, f) {
    const R = rExt(p),
      r = p.ri,
      m = (r + R) / 2,
      a = pasoA(p),
      V0 = [],
      w = (q, s) => rot([p.x + s * Math.cos(q) - m, p.y + s * Math.sin(q)], [p.x, p.y], p.g),
      T3 = (...v) => v.forEach((q) => V0.push(q[0], q[2], q[1])),
      C4 = (A, B, C, D) => T3(A, B, C, A, C, D),
      pt = (q, s) => {
        const u = w(q, s)
        return [
          [...u, y + f.lo(...u, s - r)],
          [...u, y + f.hi(...u, s - r)],
        ]
      }
    for (let i = 0; i < a.length - 1; i++) {
      const [a0, a1] = pt(a[i], r),
        [b0, b1] = pt(a[i], R),
        [c0, c1] = pt(a[i + 1], R),
        [d0, d1] = pt(a[i + 1], r)
      C4(a1, b1, c1, d1)
      C4(a0, d0, c0, b0)
      C4(b0, c0, c1, b1)
      if (r > 0.01) C4(a0, a1, d1, d0)
      if (i === 0) C4(a0, b0, b1, a1)
      if (i === a.length - 2) C4(d0, d1, c1, c0)
    }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(V0), 3))
    g.computeVertexNormals()
    return g
  }
  function perfilA(p) {
    const v = vlm(p),
      F = p.ce ? tbDm(p) : rExt(p) - p.ri,
      C = cenA(p),
      t = Math.tan(rad(v.a)),
      d = (x, y, q) => {
        const s = Math.max(0, Math.min(F, q != null ? q : Math.hypot(x - C[0], y - C[1]) - p.ri))
        return t * (v.ad ? F - s : s)
      },
      e = v.t === "l" ? v.h / Math.cos(rad(v.a)) : v.h,
      g = rad(p.g) + (v.ad ? PI : 0)
    return { v, L: F, s: t * F, x: Math.cos(g), y: Math.sin(g), lo: v.t === "l" ? d : () => 0, hi: (x, y, q) => d(x, y, q) + e, a: e, b: e + t * F }
  }
  // ===== sección variable: cada extremo con su fondo y su inclinación, sobre una línea base común.
  // vs.q: diferencia de fondo respecto del medio (extremo 1: 1+q, extremo 2: 1−q). vs.a: ángulo del extremo 2 (el 1 es v.a). vs.d: hacia dónde sube, en rectángulos
  function dirV(p) {
    const v = vlm(p)
    return (((Math.round((v.t === "r" ? p.vs.d || 0 : v.d || 0) / 90) * 90) % 360) + 360) % 360
  }
  function ejeV(p) {
    const g = rad(dirV(p)),
      x = Math.round(Math.cos(g)),
      y = Math.round(Math.sin(g)),
      [a, b] = medio(p)
    return { u: [x, y], w: [-y, x], D: 2 * (x ? a : b), L: 2 * (x ? b : a) }
  }
  function cV(p, n = p.nf) {
    if (!p.vs) return 1
    const q = p.vs.q
    if (!n) return 1 + (q * q) / 3
    let s = 0
    for (let i = 0; i < n; i++) s += (1 + q * (1 - (2 * i) / n)) * (1 + q * (1 - (2 * (i + 1)) / n))
    return s / n
  }
  function ar2(p, f, r = p.ri, n = p.nf) {
    return 2 * r * f + cV(p, n) * f * f
  }
  function locR(p, a, b) {
    const e = ejeV(p),
      q = p.vs.q
    return [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map((c) => {
      const s = c[0] * e.u[0] + c[1] * e.u[1],
        t = c[0] * e.w[0] + c[1] * e.w[1]
      if (s < 0) return c
      const k = e.D * (t < 0 ? q : -q)
      return [c[0] + e.u[0] * k, c[1] + e.u[1] * k]
    })
  }
  // los dos extremos, también en piezas de sección pareja: fondo, ángulo, alto y puntos de base y de atrás en el plano
  function extV(p) {
    const v = vlm(p),
      q = p.vs ? p.vs.q : 0,
      a1 = v.t === "r" ? 0 : v.a,
      a2 = v.t === "r" ? 0 : p.vs ? p.vs.a : v.a,
      mu = (l) => {
        const r = rot([p.x + l[0], p.y + l[1]], [p.x, p.y], p.g)
        return r
      }
    if (p.f === "s") {
      const m = rMed(p),
        D = rExt(p) - p.ri,
        f = (s, d, a) => {
          const g = rad((s * p.an) / 2),
            l = (r) => mu([r * Math.cos(g) - m, r * Math.sin(g)])
          return { d, a, h: d * Math.tan(rad(a)), b: l(p.ri), t: l(p.ri + d) }
        }
      return p.ce ? [f(-1, ceD(p, -rad(p.an) / 2), a1), f(1, ceD(p, rad(p.an) / 2), a1)] : [f(-1, D * (1 + q), a1), f(1, D * (1 - q), a2)]
    }
    if (p.f !== "r" || (!p.vs && v.t !== "r" && Math.abs((v.d || 0) / 90 - Math.round((v.d || 0) / 90)) > 0.01)) return null
    const e = p.vs ? ejeV(p) : ejeV({ ...p, vs: { q: 0, d: 0 } }),
      f = (s, d, a) => {
        const o = [(e.w[0] * s * e.L) / 2 - (e.u[0] * e.D) / 2, (e.w[1] * s * e.L) / 2 - (e.u[1] * e.D) / 2]
        return { d, a, h: d * Math.tan(rad(a)), b: mu(o), t: mu([o[0] + e.u[0] * d, o[1] + e.u[1] * d]) }
      }
    return [f(-1, e.D * (1 + q), a1), f(1, e.D * (1 - q), a2)]
  }
  function perfilV(p) {
    const v = vlm(p),
      q = p.vs.q,
      ar = p.f === "s",
      e = ar ? null : ejeV(p),
      D = ar ? rExt(p) - p.ri : e.D,
      C = ar ? cenA(p) : null,
      re = v.t === "r",
      a1 = re ? 0 : v.a,
      a2 = re ? 0 : p.vs.a,
      H1 = D * (1 + q) * Math.tan(rad(a1)),
      H2 = D * (1 - q) * Math.tan(rad(a2)),
      e1 = v.t === "l" ? v.h / Math.cos(rad(a1)) : v.h,
      e2 = v.t === "l" ? v.h / Math.cos(rad(a2)) : v.h,
      cl = (x) => Math.max(0, Math.min(1, x)),
      ad = ar && v.ad && !re
    const tk = (x, y, s) => {
        let t
        if (ar) {
          t = cl(0.5 + nA((Math.atan2(y - C[1], x - C[0]) * 180) / PI - p.g) / p.an)
          if (s == null) s = Math.hypot(x - C[0], y - C[1]) - p.ri
        } else {
          const l = rot([x, y], [p.x, p.y], -p.g),
            X = l[0] - p.x,
            Y0 = l[1] - p.y
          t = cl((X * e.w[0] + Y0 * e.w[1]) / e.L + 0.5)
          s = X * e.u[0] + Y0 * e.u[1] + D / 2
        }
        const k = cl(s / Math.max(1e-6, D * (1 + q * (1 - 2 * t))))
        return [t, ad ? 1 - k : k]
      },
      h = (t, k) => k * (H1 + (H2 - H1) * t)
    const g = rad(p.g + (ar ? (ad ? 180 : 0) : dirV(p))),
      lo = (x, y, s) => (v.t === "l" ? h(...tk(x, y, s)) : 0),
      hi = (x, y, s) => {
        const [t, k] = tk(x, y, s)
        return h(t, k) + e1 + (e2 - e1) * t
      }
    return { v, L: re ? 0 : D, s: Math.max(H1, H2), x: Math.cos(g), y: Math.sin(g), lo, hi, a: Math.max(e1, e2), b: Math.max(H1 + e1, H2 + e2) }
  }
  // estaciones a lo largo de la línea base: [base, atrás], en el plano
  function estV(p) {
    const q = p.vs.q,
      ex = []
    if (p.f === "s") {
      const m = rMed(p),
        D = rExt(p) - p.ri,
        A = pasoA(p),
        n = A.length - 1
      A.forEach((g, i) => {
        const d = D * (1 + q * (1 - (2 * i) / n)),
          l = (r) => rot([p.x + r * Math.cos(g) - m, p.y + r * Math.sin(g)], [p.x, p.y], p.g)
        ex.push([l(p.ri), l(p.ri + d), d])
      })
      return ex
    }
    const e = ejeV(p),
      n = 16
    for (let i = 0; i <= n; i++) {
      const t = i / n - 0.5,
        d = e.D * (1 - 2 * q * t),
        o = [e.w[0] * t * e.L - (e.u[0] * e.D) / 2, e.w[1] * t * e.L - (e.u[1] * e.D) / 2],
        l = (s) => rot([p.x + o[0] + e.u[0] * s, p.y + o[1] + e.u[1] * s], [p.x, p.y], p.g)
      ex.push([l(0), l(d), d])
    }
    return ex
  }
  function geoV(p, y, f) {
    const E0 = estV(p),
      V0 = [],
      T3 = (...v) => v.forEach((q) => V0.push(q[0], q[2], q[1])),
      C4 = (A, B, C, D) => T3(A, B, C, A, C, D),
      ar = p.f === "s",
      pt = (u, s) => [
        [...u, y + f.lo(...u, s)],
        [...u, y + f.hi(...u, s)],
      ],
      r = ar ? p.ri : 1
    for (let i = 0; i < E0.length - 1; i++) {
      const [A, B] = [E0[i], E0[i + 1]],
        [a0, a1] = pt(A[0], 0),
        [b0, b1] = pt(A[1], A[2]),
        [c0, c1] = pt(B[1], B[2]),
        [d0, d1] = pt(B[0], 0)
      C4(a1, b1, c1, d1)
      C4(a0, d0, c0, b0)
      C4(b0, c0, c1, b1)
      if (r > 0.01) C4(a0, a1, d1, d0)
      if (i === 0) C4(a0, b0, b1, a1)
      if (i === E0.length - 2) C4(d0, d1, c1, c0)
    }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(V0), 3))
    g.computeVertexNormals()
    return g
  }
  function supV(p) {
    const f = perfilV(p),
      E0 = estV(p),
      N0 = 4
    let S = 0
    const P3 = (e, k) => {
        const x = e[0][0] + (e[1][0] - e[0][0]) * k,
          y = e[0][1] + (e[1][1] - e[0][1]) * k
        return [x, y, f.hi(x, y, e[2] * k)]
      },
      tr = (a, b, c) => {
        const u = b.map((v, i) => v - a[i]),
          w = c.map((v, i) => v - a[i])
        return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2
      }
    for (let i = 0; i < E0.length - 1; i++)
      for (let j = 0; j < N0; j++) {
        const a = P3(E0[i], j / N0),
          b = P3(E0[i], (j + 1) / N0),
          c = P3(E0[i + 1], (j + 1) / N0),
          d = P3(E0[i + 1], j / N0)
        S += tr(a, b, c) + tr(a, c, d)
      }
    return S
  }
  // cambia el fondo de uno o de los dos extremos: la línea base no se mueve y los m² salen de la mesa auxiliar
  function ponExt(p, d1, d2) {
    d1 = Math.max(0, d1)
    d2 = Math.max(0, d2)
    const D = (d1 + d2) / 2
    if (D < 0.3) return "forma"
    const q = Math.max(-1, Math.min(1, (d1 - d2) / (d1 + d2))),
      n = { ...p, vs: { ...p.vs, q } },
      ar = p.f === "s",
      L = ar ? 0 : ejeV(p).L,
      m = r4(ar ? (arcK(p.an, p.nf) * ar2(n, D)) / 2 : D * L)
    if (m < 0.1) return "forma"
    if (ar) {
      conC(p, () => {
        p.vs = { ...p.vs, q }
        p.m = m
      })
      return ""
    }
    const e = ejeV(p),
      B = rot([p.x - (e.u[0] * e.D) / 2, p.y - (e.u[1] * e.D) / 2], [p.x, p.y], p.g)
    p.vs = { ...p.vs, q }
    p.m = m
    p.w = e.u[0] ? D / L : L / D
    const o = rot([(e.u[0] * D) / 2, (e.u[1] * D) / 2], [0, 0], p.g)
    p.x = B[0] + o[0]
    p.y = B[1] + o[1]
    return ""
  }
  const puedeV = (p) => (p.f === "r" || p.f === "s") && !p.ce && p.e !== CANCHA,
    igV = (p, H) => {
      const v = vlm(p)
      if (v.t === "r") return
      const x = extV(p),
        f = (d) => {
          if (d < 0.05) return v.a
          let a = v.a
          for (let i = 0; i < 30; i++) {
            const e = v.t === "l" ? v.h / Math.cos(rad(a)) : v.h
            a = (Math.atan(Math.max(0.02, H - e) / d) * 180) / PI
          }
          return Math.round(Math.max(1, Math.min(60, a)) * 100) / 100
        }
      p.v = { ...v, a: f(x[0].d) }
      p.vs = { ...p.vs, a: f(x[1].d) }
    }
  function ponV(p, si2) {
    marca()
    if (!si2) {
      if (p.f === "s")
        conC(p, () => {
          delete p.vs
        })
      else delete p.vs
      return cambio()
    }
    const v = vlm(p),
      d = dims(p)
    if (v.t === "r") p.vs = { q: 0, a: 15, d: d[1] > d[0] ? 0 : 270 }
    else {
      if (p.f === "r") p.v = { ...v, d: Math.round((v.d || 0) / 90) * 90 }
      p.vs = { q: 0, a: v.a, d: p.v.d || 0 }
    }
    delete p.pv
    cambio()
  }
  // al sacar la sección variable queda el fondo medio, con los mismos m²
  const ponVol0 = ponVol
  ponVol = function (p, t) {
    if (!p.vs) return ponVol0(p, t)
    const d = dirV(p),
      a = p.vs.a
    ponVol0(p, t)
    if (t === "r") p.vs.d = d
    else {
      if (p.f === "r") p.v.d = d
      p.vs.a = a
    }
  }
  const forma1 = forma
  forma = function (p, f) {
    const a = p.vs
    if (f !== "s") delete p.ce
    if (f !== "r" && f !== "s") delete p.gr
    if (a && f !== "r" && f !== "s") delete p.vs
    if (a && f === "r" && p.f === "s") {
      forma1(p, f)
      const d = medio(p)
      if (vlm(p).t === "r") p.vs.d = d[1] > d[0] ? 0 : 270
      return
    }
    forma1(p, f)
  }
  function giraV(p) {
    const v = vlm(p),
      q = p.vs.q,
      a = p.vs.a
    if (p.f === "s") {
      p.v = { ...v, ad: v.ad ? 0 : 1 }
      return
    }
    const d = (dirV(p) + 180) % 360
    p.vs = { q: -q || 0, a: v.t === "r" ? a : v.a, d }
    p.v = v.t === "r" ? p.v : { ...v, a, d }
  }
  // dividir por la mitad de la línea base, sin que cambie el volumen
  function parteV(p) {
    const v = vlm(p),
      x = extV(p),
      q = p.vs.q,
      ar = p.f === "s",
      D = ar ? rExt(p) - p.ri : ejeV(p).D,
      hm = (x[0].h + x[1].h) / 2,
      am = v.t === "r" ? p.vs.a : (Math.atan(hm / D) * 180) / PI,
      T0 = p.m,
      n = { ...JSON.parse(JSON.stringify(p)), k: seq++ }
    delete n.tx
    delete n.lk
    const C = ar ? cenA(p) : null,
      g = p.g,
      an = p.an,
      e = ar ? null : ejeV(p),
      B = ar ? null : rot([p.x - (e.u[0] * D) / 2, p.y - (e.u[1] * D) / 2], [p.x, p.y], g),
      nf = p.nf ? Math.max(1, Math.round(p.nf / 2)) : 0
    for (const [z, s, d1, d2, a1, a2] of [
      [p, -1, x[0].d, D, x[0].a, am],
      [n, 1, D, x[1].d, am, x[1].a],
    ]) {
      const M = (d1 + d2) / 2
      z.vs = { ...z.vs, q: (d1 - d2) / (d1 + d2), a: v.t === "r" ? z.vs.a : a2 }
      if (v.t !== "r") z.v = { ...v, a: a1 }
      delete z.pv
      if (ar) {
        z.an = an / 2
        z.nf = nf
        z.m = (arcK(z.an, nf) * ar2(z, M)) / 2
        z.g = nA(g + (s * an) / 4)
        const R = rMed(z)
        z.x = C[0] + R * Math.cos(rad(z.g))
        z.y = C[1] + R * Math.sin(rad(z.g))
      } else {
        const L = e.L / 2
        z.m = M * L
        z.w = e.u[0] ? M / L : L / M
        const o = rot([(e.w[0] * s * L) / 2 + (e.u[0] * M) / 2, (e.w[1] * s * L) / 2 + (e.u[1] * M) / 2], [0, 0], g)
        z.x = B[0] + o[0]
        z.y = B[1] + o[1]
      }
    }
    const k = T0 / (p.m + n.m)
    if (ar && Math.abs(k - 1) > 1e-6) for (const z of [p, n]) z.m *= k
    p.m = r4(p.m)
    n.m = r4(T0 - p.m)
    tbParte(p, n, 0, 0.5, 0.5, 1.00001)
    return n
  }
  // la pieza de al lado: su extremo más cercano a esta punta de la línea base
  function vecV(p, i) {
    const x = extV(p)
    if (!x) return null
    const z = cota(lp(p)) + dzP(p),
      b = x[i].b
    let m = null
    for (const o of P) {
      if (o === p || vlm(o).t !== vlm(p).t) continue
      if (Math.abs(cota(lp(o)) + dzP(o) - z) > 0.6) continue
      const y = extV(o)
      if (!y) continue
      for (const e of y) {
        const d = Math.hypot(e.b[0] - b[0], e.b[1] - b[1])
        if (d < 4 && (!m || d < m.g)) m = { g: d, d: e.d, a: e.a, o }
      }
    }
    return m && (Math.abs(m.d - x[i].d) > 0.02 || Math.abs(m.a - x[i].a) > 0.02) ? m : null
  }
  const g2 = (v) => gr2(v)
  function panelV(p) {
    if (!puedeV(p)) return ""
    const s = !!p.vs,
      sg2 = `<p class="s ex0" id="exl">Extremos</p><div class="seg" role="group" aria-labelledby="exl"><button data-xv="0" class="${s ? "" : "on"}" aria-pressed="${!s}">Iguales</button><button data-xv="1" class="${s ? "on" : ""}" aria-pressed="${s}">Distintos</button></div>`
    if (!s) return sg2
    const x = extV(p),
      r = vlm(p).t === "r"
    return (
      sg2 +
      `<div class="exs">${x
        .map((e, i) => {
          const w = vecV(p, i)
          return `<fieldset><legend>Extremo ${i + 1}</legend><label for="xd${i}">Fondo (m)<input id="xd${i}" inputmode="decimal" value="${n2(e.d)}"></label>${r ? "" : `<label for="xa${i}">Inclinación (°)<input id="xa${i}" inputmode="decimal" value="${g2(e.a)}"></label>`}<p class="s" id="xt${i}">${txV(p, e)}</p>${w ? `<button data-xw="${i}">Igualar con la de al lado: ${n2(w.d)} m${r ? "" : `, ${g2(w.a)}°`}</button>` : ""}</fieldset>`
        })
        .join("")}</div>`
    )
  }
  const txV = (p, e) => {
    const v = vlm(p)
    if (v.t === "r") return ""
    const z = cota(lp(p)) + dzP(p) + e.h + (v.t === "l" ? (v.j ? 0 : v.h / Math.cos(rad(e.a))) : v.h)
    return `${n2(e.d / Math.cos(rad(e.a)))} m sobre la pendiente. Llega a ${sg(r2(z))}.`
  }
  function oyeV(p) {
    const f = $("ficha")
    f.querySelectorAll("[data-xv]").forEach(
      (b) =>
        (b.onclick = () => {
          const s = b.dataset.xv === "1"
          if (s !== !!p.vs) ponV(p, s)
        }),
    )
    if (!p.vs) return
    const pon = (i, d, a) => {
      const x = extV(p)
      if (d != null) {
        const r = i ? ponExt(p, x[0].d, d) : ponExt(p, d, x[1].d)
        if (r) return avisar(AVF[r])
      }
      if (a != null && vlm(p).t !== "r") {
        if (i) p.vs = { ...p.vs, a }
        else p.v = { ...vlm(p), a }
      }
    }
    for (const i of [0, 1]) {
      const c = (id, fn) => {
        const x = $(id)
        if (!x) return
        x.onfocus = () => x.select()
        x.onkeydown = (e) => {
          if (e.key === "Enter") x.blur()
        }
        x.onchange = () => {
          const v = num(x.value.replace("°", ""))
          if (isFinite(v)) {
            marca()
            fn(v)
          }
          cambio()
        }
      }
      c("xd" + i, (v) => pon(i, v))
      c("xa" + i, (v) => {
        if (v < 1 || v > 60) avisar("Tiene que estar entre 1,00 y 60,00.")
        pon(i, null, Math.max(1, Math.min(60, v)))
      })
    }
    f.querySelectorAll("[data-xw]").forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.xw,
            w = vecV(p, i)
          if (!w) return
          marca()
          pon(i, w.d, w.a)
          cambio()
        }),
    )
  }
  // arrastrar la punta de atrás de un extremo
  function tiraV(p, h, m) {
    const i = h === "e2" ? 1 : 0,
      x = extV(p),
      e = x[i]
    let d
    if (p.f === "s") {
      const C = cenA(p)
      d = Math.hypot(m[0] - C[0], m[1] - C[1]) - p.ri
    } else {
      const u = [e.t[0] - e.b[0], e.t[1] - e.b[1]],
        k = ejeV(p),
        w = rot(k.u, [0, 0], p.g)
      d = (m[0] - e.b[0]) * w[0] + (m[1] - e.b[1]) * w[1]
    }
    d = Math.max(0, d)
    return i ? ponExt(p, x[0].d, d) : ponExt(p, d, x[1].d)
  }
  const fijoV = (p) => (p.f === "s" ? (p.fs || "").includes("f") : p.fm === 2 || p.fm === (ejeV(p).u[0] ? 0 : 1))
  function puntasV(p, h) {
    if (!p.vs) return ""
    const z = V.z,
      lo = (m) => {
        const q = rot(m, [p.x, p.y], -p.g)
        return [q[0] - p.x, q[1] - p.y]
      },
      fj = fijoV(p)
    return extV(p)
      .map((e, i) => {
        const t = lo(e.t),
          b = lo(e.b),
          c = [(t[0] + b[0]) / 2, (t[1] + b[1]) / 2],
          o = e.d * z > 30
        return (
          (fj ? "" : h(t[0], t[1], "e" + (i + 1), "Cambiar el fondo de este extremo")) +
          (o
            ? `<g transform="translate(${c[0]} ${c[1]}) rotate(${-p.g})" pointer-events="none"><circle r="${11 / z}" style="fill:var(--red);stroke:#fff" stroke-width="1.5" ${NV}/><text y="${4.5 / z}" font-size="${13 / z}" style="fill:#fff;font-weight:700">${i + 1}</text></g>`
            : "")
        )
      })
      .join("")
  }
  // los dos perfiles superpuestos: lleno el extremo 1, de línea el 2
  function corteV(p) {
    const v = vlm(p),
      x = extV(p),
      e = x.map((q) => (v.t === "l" ? v.h / Math.cos(rad(q.a)) : v.h)),
      L = Math.max(x[0].d, x[1].d, 0.1),
      ab = v.t === "l" && v.j,
      eM = Math.max(...e),
      T0 = ab ? Math.max(x[0].h, x[1].h) + eM : Math.max(x[0].h + e[0], x[1].h + e[1]),
      k = Math.min(220 / L, 84 / T0),
      x0 = (300 - L * k) / 2,
      y = 104 - (ab ? eM * k : 0),
      f = (i) => {
        const q = x[i],
          X = x0 + q.d * k,
          H = q.h * k,
          E0 = Math.max(3, e[i] * k) * (ab ? -1 : 1)
        return v.t === "l" ? `M${x0} ${y}L${X} ${y - H}V${y - H - E0}L${x0} ${y - E0}Z` : `M${x0} ${y}V${y - e[i] * k}L${X} ${y - H - e[i] * k}V${y}Z`
      },
      tx = (a, b, s, an = "middle") => `<text x="${a}" y="${b}" text-anchor="${an}">${s}</text>`,
      n = (i) => {
        const X = Math.min(288, x0 + x[i].d * k + 11),
          Y0 = Math.max(12, y - (x[i].h + (ab ? 0 : e[i])) * k)
        return [X, Y0]
      }
    const a = n(0),
      b = n(1)
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 15) b[1] = a[1] + 16
    return `<svg class="cr" viewBox="0 0 300 126"><path class="ma" d="${f(0)}"/><path d="${f(1)}" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 3"/><path class="su" d="M10 104H290"/>${tx(...a, "1")}${tx(...b, "2")}${tx(150, 121, v.t === "r" ? `${n2(x[0].d)} m y ${n2(x[1].d)} m` : `${g2(x[0].a)}° y ${g2(x[1].a)}°`)}</svg>`
  }
  // ===== alturas
  let zEx = 0.1
  // guías y regla en corte: gC lo que se está trazando, gD la guía que se arrastra, pegC el punto al que se pegó
  let gC = null,
    gD = null,
    pegC = null
  // la cancha sin altura propia se dibuja 0,90 m arriba, para que no la tape el césped existente. Con altura puesta, aunque sea cero, vale la que se puso
  const subC = (q) => (q.e === CANCHA && q.dz == null && !lp(q) ? 0.9 : 0),
    dzP = (q) => q.dz || 0,
    sg = (v) => (v > 0 ? "+" : v < 0 ? "−" : "±") + n2(Math.abs(v)),
    altE = (e) => (e.T === "p" ? alt(lp(e.q)) : alt(e.q.a)) + dzP(e.q) + subC(e.q)
  // alturas de lo existente debajo de una pieza
  const vexC = {},
    vEx = (b) => {
      if (vexC[b]) return vexC[b]
      const o = mod(b),
        v = b64(o.v),
        r = []
      for (let i = 0; i < v.length; i += 3) r.push([(v[i] + o.o[0]) / 100, (v[i + 1] + o.o[1]) / 100, (v[i + 2] + o.o[2]) / 100])
      return (vexC[b] = r)
    }
  function exBajo(p) {
    const q = cir3(p),
      c = caja(q),
      r = []
    for (const b in EX.b) {
      if (SUELO.includes(b)) continue
      const k = (cjs[b] = cjs[b] || caja(mod(b).p.flatMap((x) => x[0])))
      if (k[0] > c[2] || k[2] < c[0] || k[1] > c[3] || k[3] < c[1]) continue
      let n = 0
      for (let i = 0; i < 18; i++)
        for (let j = 0; j < 18; j++) {
          const m = [c[0] + ((c[2] - c[0]) * (i + 0.5)) / 18, c[1] + ((c[3] - c[1]) * (j + 0.5)) / 18]
          if (dentro(m, q) && enP(m, mod(b).p.find((x) => enP(m, x)) || [[]])) n++
        }
      if (!n) continue
      const v = vEx(b)
      let z = v.filter((m) => dentro(m, q)).map((m) => m[2])
      if (z.length < 4) z = v.map((m) => m[2])
      r.push({ b, n, z0: Math.min(...z), z1: Math.max(...z) })
    }
    return r.sort((a, b) => b.n - a.n)
  }
  function igualaEx(p, b) {
    const x = exBajo(p).find((e) => e.b === b)
    if (!x) return
    marca()
    p.dz = r2(x.z0 - cota(lp(p)))
    const H = x.z1 - x.z0,
      v = { ...vlm(p) },
      L = perfil(p).L
    if (v.t === "r") v.h = r2(Math.max(0.05, H))
    else {
      let a = v.a
      for (let i = 0; i < 30; i++) {
        const e = v.t === "l" ? v.h / Math.cos(rad(a)) : v.h
        a = (Math.atan(Math.max(0.02, H - e) / L) * 180) / PI
      }
      v.a = Math.round(Math.max(1, Math.min(60, a)) * 100) / 100
    }
    p.v = v
    if (p.vs) igV(p, H)
    p.dz = r2(p.dz - perfil(p).mn)
    if (!p.dz) delete p.dz
    cambio()
    avisar(`Va de ${sg(r2(x.z0))} a ${sg(r2(cota(lp(p)) + dzP(p) + perfil(p).b))}, como ${BI[b]}.`)
  }
  // campo de juego: se escribe la cota de la cara de arriba. El modelo de lo existente la tiene a +0,88 (un solo punto medido)
  const CES = 0.88,
    z9 = (p) => cota(lp(p)) + dzP(p) + subC(p),
    sinCa = (c) => !c || c.dz == null,
    usaCe = '<button data-ces="1">Usar +0,88</button>'
  $("ficha").addEventListener("click", (e) => {
    if (!e.target.closest("[data-ces]")) return
    const c = P.find((p) => p.e === CANCHA)
    if (!c) return
    marca()
    c.dz = r2(CES - cota(lp(c)))
    cambio()
    ficha()
    avisar("Campo de juego a +0,88. La isóptica ya usa esa altura.")
  })
  const alturaH = (p) => {
    if (p.e === CANCHA)
      return `<div class="num"><label for="fZz">Cara de arriba, respecto de ±0,00 (m)<input id="fZz" inputmode="text" placeholder="Sin definir" value="${p.dz == null ? "" : sg(r2(cota(lp(p)) + p.dz)).replace("±", "")}"></label></div>${p.dz == null ? `<p class="s mas">Sin definir: la isóptica la está tomando a ±0,00.</p><p class="s">El modelo de lo existente la tiene a +0,88, según un solo punto medido. Falta verificarla en la cancha.</p>${usaCe}` : '<p class="s">Es la altura que usa la isóptica.</p>'}<p class="s" id="fZt">Va de ${sg(r2(z9(p) + perfil(p).mn))} a ${sg(r2(z9(p)))}.</p>`
    const z = cota(lp(p)) + dzP(p),
      x = exBajo(p)
    return `<div class="num"><label for="fZz">Más o menos sobre el nivel (m)<input id="fZz" inputmode="text" value="${dzP(p) ? (dzP(p) > 0 ? "+" : "-") + n2(Math.abs(dzP(p))) : "0"}"></label></div><p class="s" id="fZt">Va de ${sg(r2(z + perfil(p).mn))} a ${sg(r2(z + perfil(p).b))}.</p>${subC(p) ? `<p class="s">Todavía no le pusiste altura: en 3D se dibuja a ${sg(cota(0) + 0.9)} para que no la tape el césped existente.</p>` : ""}${x.length ? `<label class="s" for="fEx">Igualar la altura con lo existente</label><select id="fEx"><option value="">Elegir</option>${x.map((e) => `<option value="${e.b}">${BI[e.b]}: ${sg(r2(e.z0))} a ${sg(r2(e.z1))}</option>`).join("")}</select>` : ""}`
  }
  const ponDz = (q, t) => {
    const v = num(t.replace("−", "-").replace("+", ""))
    if (!isFinite(v)) return cambio()
    marca()
    const d = r2(Math.max(-60, Math.min(60, q.e === CANCHA ? v - cota(lp(q)) : v)))
    if (d || q.e === CANCHA) q.dz = d
    else delete q.dz
    cambio()
  }
  const dzY = (y) =>
      `<label class="s" for="yZ">Más o menos sobre el nivel (m)</label><input id="yZ" class="ynn" inputmode="text" value="${dzP(y) ? (dzP(y) > 0 ? "+" : "-") + n2(Math.abs(dzP(y))) : "0"}">`,
    oyeDz = (y) => {
      if ($("yZ")) $("yZ").onchange = (e) => ponDz(y, e.target.value)
    }
  let arN = true
  function panelN() {
    const d = $("dnv")
    let h = ""
    for (let l = N[1]; l >= N[0]; l--) {
      const c = cota(l),
        s = l < N[1] ? cota(l + 1) - c : null
      h += `<tr><td>${nom(l)}</td><td><input data-ct="${l}" inputmode="text" aria-label="Cota de ${nom(l).toLowerCase()}" value="${c < 0 ? "-" : ""}${n2(Math.abs(c))}"></td><td>${s == null ? "" : n2(s) + " m"}</td></tr>`
    }
    d.innerHTML = `<div class="ti"><h2>Altura de los niveles</h2><button id="nX" aria-label="Cerrar">×</button></div><table class="ty nv"><thead><tr><th>Nivel</th><th>Cota (m)</th><th>Hasta el de arriba</th></tr></thead><tbody>${h}</tbody></table><label class="sd">Mover también los que siguen<input type="checkbox" role="switch" id="nA" ${arN ? "checked" : ""}></label><p class="s">Las masas y los símbolos acompañan a su nivel. Se guarda en esta alternativa.</p>`
    $("nX").onclick = () => d.close()
    $("nA").onchange = (e) => (arN = e.target.checked)
    d.querySelectorAll("[data-ct]").forEach((i) => {
      i.onfocus = () => i.select()
      i.onkeydown = (e) => {
        if (e.key === "Enter") i.blur()
      }
      i.onchange = () => {
        const l = +i.dataset.ct,
          v = num(i.value.replace("−", "-").replace("+", ""))
        if (ponCota(l, v)) avisar(`${nom(l)}: ${cotaT(l)}.`)
        panelN()
      }
    })
  }
  function ponCota(l, v) {
    if (!isFinite(v)) return false
    v = r2(v)
    const d = v - cota(l)
    if (Math.abs(d) < 0.005) return false
    const H0 = JSON.stringify(H)
    marca()
    for (let k = N[0]; k <= N[1]; k++) nv(k)
    nv(l)[0] = v
    nv(l)[1] = 0
    if (arN) {
      if (l >= 0)
        H.a.forEach((c, i) => {
          if (i > l) c[0] = r2(c[0] + d)
        })
      else
        H.b.forEach((c, i) => {
          if (i > -l - 1) c[0] = r2(c[0] + d)
        })
    }
    for (let k = N[0] + 1; k <= N[1]; k++)
      if (cota(k) - cota(k - 1) < 0.5) {
        H = JSON.parse(H0)
        atras.pop()
        avisar(`${nom(k)} quedaría a menos de 0,50 m de ${nom(k - 1).toLowerCase()}.`)
        return false
      }
    cambio()
    return true
  }
  // ===== giro: copia la alineación de lo que está cerca. Primero lo propuesto, después el límite y lo demás
  let guia = null
  function lineasG(ks) {
    const l = ks.flatMap((e) => conE(e)),
      b = caja(l),
      c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2],
      s = new Set(ks.map((e) => e.k)),
      r = [],
      ds = (a, q) => {
        let m = 1e9
        const x = q[0] - a[0],
          y = q[1] - a[1],
          L = x * x + y * y || 1
        for (const p of l) {
          const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / L))
          m = Math.min(m, Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]))
        }
        return m
      },
      add = (q, n, w, mx, ce) => {
        for (let i = 0; i < q.length - (ce ? 0 : 1); i++) {
          const a = q[i],
            k = q[(i + 1) % q.length]
          if (Math.hypot(a[0] - k[0], a[1] - k[1]) < 9) continue
          const d = ds(a, k)
          if (d < mx) r.push({ a: (Math.atan2(k[1] - a[1], k[0] - a[0]) * 180) / PI, s: d * 0.03 + w, q: [a, k], n })
        }
      }
    for (const p of P)
      if (!s.has(p.k) && lp(p) === nl && p.f !== "c" && p.f !== "a" && !(p.am && p.m < 20)) {
        if (p.f === "s") {
          const C = cenA(p),
            R = rExt(p)
          for (const t of [-1, 1]) {
            const g = rad(p.g + (t * p.an) / 2)
            const Q = p.ce ? p.ri + ceD(p, (t * rad(p.an)) / 2) : p.vs ? p.ri + (R - p.ri) * (1 - t * p.vs.q) : R
            add(
              [
                [C[0] + p.ri * Math.cos(g), C[1] + p.ri * Math.sin(g)],
                [C[0] + Q * Math.cos(g), C[1] + Q * Math.sin(g)],
              ],
              E[p.e].n,
              0,
              60,
            )
          }
        } else if (p.f === "r" || p.f === "g") add(cir3(p), nomP(p), 0, 60, 1)
        else {
          const [a] = medio(p)
          add([rot([p.x - a, p.y], [p.x, p.y], p.g), rot([p.x + a, p.y], [p.x, p.y], p.g)], E[p.e].n, 0, 60)
        }
      }
    add(G.mz, "el límite de la manzana", 0.8, 80)
    if (CA.sim)
      for (const y of Y)
        if (!s.has(y.k) && nl >= y.a && nl <= y.b) {
          if (rig(y))
            add(
              esqY(y).map((p) => aM(y, p)),
              y.n || SI[y.t].n,
              0.5,
              40,
              1,
            )
          else add(y.p, y.n || SI[y.t].n, 0.5, 40)
        }
    if (exiV()) for (const b in EX.b) if (!SUELO.includes(b) && veB(b) && enNivel(b, nl)) for (const l of rectosE(b)) add(l.q, BI[b], 1, 40)
    if (CA.urb) for (const u of U) if (!s.has(u.k) && UR[u.t].g === "l") add(u.v, u.n || UR[u.t].n, 1.2, 70)
    return r
  }
  const ejesG = (e) => {
    const q = e.q
    if (e.T === "p") return q.f === "s" ? [q.g - q.an / 2, q.g + q.an / 2] : [q.g || 0]
    if (rig(q)) return [q.g || 0]
    const v = ptsE(e),
      o = []
    for (let i = 0; i < v.length - 1; i++) if (Math.hypot(v[i + 1][0] - v[i][0], v[i + 1][1] - v[i][1]) > 1) o.push((Math.atan2(v[i + 1][1] - v[i][1], v[i + 1][0] - v[i][0]) * 180) / PI)
    return o.slice(0, 6)
  }
  function imanG(I, d) {
    const g = I.G
    if (!g.li) {
      const l = lisE()
      g.li = lineasG(l)
      g.ej = ejesG(l[0])
    }
    let m = null
    for (const x of g.li)
      for (const o of g.ej) {
        let k = (x.a - o - d) % 90
        k = ((k + 135) % 90) - 45
        if (Math.abs(k) < (g.tol || 3)) {
          const s = Math.abs(k) * 0.6 + x.s
          if (!m || s < m.s) m = { s, d: d + k, q: x.q, n: x.n }
        }
      }
    guia = m
    return m
  }
  const guiaS = () => (guia ? `<path d="${cam(guia.q)}" fill="none" style="stroke:var(--link)" stroke-width="5" stroke-opacity=".75" stroke-linecap="round" ${NV} pointer-events="none"/>` : "")
  // ===== copiar y pegar masas y grupos en el mismo lugar
  async function pegaT(l, ls) {
    const pm = l.filter((x) => x.T === "p")
    if (pm.some((x) => !E[x.q.e] || !lista().includes(x.q.e))) return avisar("Ese espacio ahora está abierto en funciones: copiá sus partes.")
    marca()
    const u = []
    for (const L of ls)
      for (const x of l) {
        if (x.T === "y") {
          u.push(pegaY(JSON.stringify(x.q), [L]).k)
          continue
        }
        const n = { ...JSON.parse(JSON.stringify(x.q)), k: seq++, l: L }
        delete n.lk
        if (P.some((o) => o.e === n.e && lp(o) === L && Math.hypot(o.x - n.x, o.y - n.y) < 0.05)) {
          n.x += 3
          n.y += 3
        }
        P.push(n)
        u.push(n.k)
      }
    if (!u.length) {
      atras.pop()
      return
    }
    if (ls.length === 1) nl = ls[0]
    sel = si = pa = xb = nodo = null
    ms.clear()
    if (ls.length === 1) {
      if (u.length === 1) {
        pz(u[0]) ? (sel = u[0]) : (si = u[0])
      } else u.forEach((k) => ms.add(k))
    }
    cambio()
    avisar(ls.length === 1 ? `${u.length === 1 ? "Copiado" : "Copiados"} en ${nom(nl).toLowerCase()}, en el mismo lugar.` : "Copiado en " + ls.length + " niveles, en el mismo lugar.")
  }
  const nivC = (i, l) => `<label class="s" for="${i}">Copiar en el mismo lugar</label><select id="${i}"><option value="">Elegí el nivel</option>${niveles(null)}</select>`,
    copiab = () => lisE().filter((e) => e.T === "y" || (e.T === "p" && e.q.e !== CANCHA)),
    oyeC = (i) => {
      if ($(i))
        $(i).onchange = (e) => {
          if (e.target.value !== "") pegaT(copiab(), [+e.target.value])
        }
    }
  addEventListener("keydown", (e) => {
    if (modo !== "ed" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector("dialog[open]")) return
    const k = e.key.toLowerCase()
    if (k === "c" && !String(getSelection())) {
      const l = copiab()
      if (!l.length) return
      e.preventDefault()
      CP = l.map((x) => ({ T: x.T, q: JSON.parse(JSON.stringify(x.q)) }))
      avisar("Copiado. Andá a otro nivel y pegalo con Ctrl+V.")
    }
    if (k === "v" && CP && !dib) {
      e.preventDefault()
      pegaT(CP, [nl])
    }
  })
  // ===== manejo en 3D: el punto de referencia lleva flechas para mover, aro para girar y cubos para el tamaño
  let gz = null,
    gd = null,
    gzA = 0
  const EJ = { x: "#e03131", y: "#2f9e44", z: "#1c7ed6", r: "#f08c00" }
  function ponGz() {
    if (gz) {
      esce.remove(gz)
      gz.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) o.material.dispose()
      })
      gz = null
    }
    if (!esc3 || modo !== "ed" || !T || !esce) return
    const l = lisE()
    if (!l.length || l.some((e) => fijoE(e) || (esCa(e) && l.length > 1) || e.T === "u" || e.T === "q")) return
    const u = l.length === 1 && !ms.size,
      e = l[0],
      P0 = pivE(),
      h = Math.min(...l.map(altE)),
      a = u ? angE(e) : 0,
      v = u && e.T === "p" ? pvL(e.q) : [0, 0]
    gz = new T.Group()
    gz.position.set(P0[0], h + (cA() ? 0 : 0.1), P0[1])
    gz.rotation.y = -rad(a)
    gz.userData = { h, a }
    const mt = (c, o = 1) => new T.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, opacity: o }),
      ad = (g, c, k, f, o) => {
        const m = new T.Mesh(g, mt(c, o))
        m.renderOrder = o === 0 ? 997 : 999
        if (f) f(m)
        if (k) m.userData.g = k
        gz.add(m)
        return m
      },
      sx = v[0] > 0.01 ? -1 : 1,
      sy = v[1] > 0.01 ? -1 : 1,
      D = { x: [sx, 0, 0], y: [0, 0, sy], z: [0, 1, 0] },
      Y1 = new T.Vector3(0, 1, 0)
    gz.userData.s = [sx, sy]
    const pos = (m, d, t) => {
      const w = new T.Vector3(...d)
      m.quaternion.setFromUnitVectors(Y1, w)
      m.position.copy(w.multiplyScalar(t))
    }
    // la cancha se sube y se baja; en planta se mueve desde la planta
    const sC = esCa(l[0])
    for (const k of sC ? "z" : "xyz") {
      const d = D[k]
      ad(new T.CylinderGeometry(0.016, 0.016, 1, 8), EJ[k], 0, (m) => pos(m, d, 0.5))
      ad(new T.ConeGeometry(0.062, 0.19, 14), EJ[k], 0, (m) => pos(m, d, 1.08))
      ad(new T.CylinderGeometry(0.1, 0.1, 0.42, 8), EJ[k], "m" + k, (m) => pos(m, d, 1.02), 0)
    }
    if (!sC) ad(new T.TorusGeometry(0.8, 0.013, 6, 72), EJ.r, 0, (m) => (m.rotation.x = PI / 2))
    if (!sC) ad(new T.TorusGeometry(0.8, 0.075, 6, 40), EJ.r, "r", (m) => (m.rotation.x = PI / 2), 0)
    if (u && e.T === "p" && !sC) {
      const p = e.q,
        o = []
      if (p.f === "s") {
        if (!(p.fs || "").includes("f")) o.push("x")
        if (!(p.fs || "").includes("a")) o.push("y")
      } else if (p.f === "c") o.push("x")
      else if (p.f !== "a") {
        if (p.fm !== 0 && p.fm !== 2) o.push("x")
        if (p.fm !== 1 && p.fm !== 2) o.push("y")
      }
      o.push("z")
      for (const k of o) {
        ad(new T.BoxGeometry(0.105, 0.105, 0.105), EJ[k], 0, (m) => pos(m, D[k], 0.52))
        ad(new T.BoxGeometry(0.22, 0.22, 0.22), EJ[k], "s" + k, (m) => pos(m, D[k], 0.52), 0)
      }
    }
    ad(new T.SphereGeometry(0.075, 16, 12), "#141418")
    ad(new T.SphereGeometry(0.052, 16, 12), "#ffffff")
    if (!sC) ad(new T.SphereGeometry(0.15, 10, 8), "#ffffff", "mp", null, 0)
    esce.add(gz)
    if (!gzA) {
      gzA = 1
      if (sC) gzA = 0
      else avisar("Flechas: mover. Aro: girar. Cubos: tamaño.")
    }
  }
  const escGz = () => {
    if (gz && enC() && vm === "2") return gz.scale.setScalar(92 / oc.z)
    if (gz) gz.scale.setScalar(cam3.isOrthographicCamera ? (92 * (cam3.top - cam3.bottom)) / A : cam3.position.distanceTo(gz.position) * Math.tan(rad(cam3.fov / 2)) * (W < A ? 0.38 : 0.32))
  }
  const arma30 = arma3
  arma3 = function () {
    arma30()
    ponGz()
    dib3()
  }
  const rayo = (e) => {
      const b = $("tresd").getBoundingClientRect(),
        r = new T.Raycaster()
      cam3.updateMatrixWorld()
      r.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam3)
      return r
    },
    enPl = (r, y) => {
      const o = r.ray.origin,
        d = r.ray.direction,
        t = (y - o.y) / d.y
      return t > 0 && t < 5000 ? [o.x + d.x * t, o.z + d.z * t] : null
    },
    enEj = (r, O, D) => {
      const w = new T.Vector3().subVectors(O, r.ray.origin),
        b = D.dot(r.ray.direction),
        d = 1 - b * b
      return d < 1e-4 ? null : (b * w.dot(r.ray.direction) - w.dot(D)) / d
    }
  function tocaGz(e) {
    if (!gz || e.button || (gC && enC())) return null
    gz.updateMatrixWorld(true)
    const h = rayo(e).intersectObjects(gz.children.filter((m) => m.userData.g))
    if (!h.length) return null
    const o = { mp: 0, sx: 1, sy: 1, sz: 1, mx: 2, my: 2, mz: 2, r: 3 }
    return h.map((x) => x.object.userData.g).sort((a, b) => o[a] - o[b])[0]
  }
  function empGz(e, k) {
    const l = lisE(),
      a = rad(gz.userData.a),
      s = gz.userData.s,
      O = gz.position.clone(),
      D = k[1] === "x" ? new T.Vector3(Math.cos(a) * s[0], 0, Math.sin(a) * s[0]) : k[1] === "y" ? new T.Vector3(-Math.sin(a) * s[1], 0, Math.cos(a) * s[1]) : new T.Vector3(0, 1, 0),
      r = rayo(e)
    gd = {
      k,
      l: l.map((x) => x.k),
      s: l.map((x) => JSON.stringify(x.q)),
      O,
      D,
      ft: foto(),
      t0: enEj(r, O, D),
      p0: enPl(r, O.y),
      gp: gpv && [...gpv],
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      esc: gz.scale.x,
      c: l.length === 1 && l[0].T === "p" ? exBajo(l[0].q).flatMap((x) => [x.z0, x.z1]) : [],
    }
  }
  const repon = (q, s) => {
    for (const k of ["pv", "pts", "dz", "gi", "v", "vs"]) delete q[k]
    Object.assign(q, JSON.parse(s))
  }
  function mueveGz(e) {
    const g = gd,
      r = rayo(e),
      l = g.l.map(ent),
      k = g.k
    let tx = ""
    if (k === "r") {
      const m = enPl(r, g.O.y)
      if (!m || !g.p0) return
      g.I = g.I || { m: g.p0 }
      giraG(g.I, m)
      const u = l.length === 1 && !ms.size
      tx = u ? gr2(angV(l[0])) + "°" : gr2(nA(-(g.I.u || 0))) + "°"
      if (guia) tx += ", alineado con " + guia.n
    } else if (k === "mp" && enC()) tx = mueveC(e)
    else if (enC() && vm === "2" && (k === "mz" || (k[0] === "m" && Math.abs(g.D.x * cx.r[0] + g.D.z * cx.r[1]) > 0.9999))) tx = mueveC(e, k === "mz" ? "y" : "x")
    else if (k === "mp") {
      const m = enPl(r, g.O.y)
      if (!m || !g.p0) return
      const [x, y] = im3(g, l, m[0] - g.p0[0], m[1] - g.p0[1], e)
      l.forEach((q, i) => {
        repon(q.q, g.s[i])
        mueveE(q, x, y)
      })
      if (g.gp) gpv = [g.gp[0] + x, g.gp[1] + y]
      tx = n2(Math.hypot(x, y)) + " m"
    } else {
      const t = enEj(r, g.O, g.D)
      if (t == null || g.t0 == null) return
      let d = t - g.t0
      l.forEach((q, i) => repon(q.q, g.s[i]))
      if (k === "mz") {
        const b = l[0],
          z0 = (b.T === "p" ? cota(lp(b.q)) : cota(b.q.a)) + dzP(b.q) + subC(b.q)
        let z = Math.round((z0 + d) * 20) / 20
        for (const c of [...Array.from({ length: N[1] - N[0] + 1 }, (_, i) => cota(N[0] + i)), ...g.c]) if (Math.abs(z0 + d - c) < 0.22) z = c
        d = z - z0
        l.forEach((q) => {
          const v = r2(dzP(q.q) + subC(q.q) + d)
          if (v || esCa(q)) q.q.dz = v
          else delete q.q.dz
        })
        tx = `Base a ${sg(r2(z))}`
      } else if (k[0] === "m") {
        d = Math.round(d * 100) / 100
        {
          const r = im3(g, l, g.D.x * d, g.D.z * d, e)
          l.forEach((q, i) => repon(q.q, g.s[i]))
          d = r[0] * g.D.x + r[1] * g.D.z
        }
        l.forEach((q) => mueveE(q, g.D.x * d, g.D.z * d))
        if (g.gp) gpv = [g.gp[0] + g.D.x * d, g.gp[1] + g.D.z * d]
        tx = (d < 0 ? "−" : "+") + n2(Math.abs(d)) + " m"
      } else {
        const p = l[0].q
        if (k === "sz") {
          const v = { ...vlm(p) },
            f = perfil(p)
          if (v.t === "r") v.h = r2(Math.max(0.05, v.h + d))
          else if (p.vs) {
            const c = Math.max(0.02, f.s + d) / f.s,
              e = (a) => Math.round(Math.max(1, Math.min(60, (Math.atan(Math.tan(rad(a)) * c) * 180) / PI)) * 100) / 100
            v.a = e(v.a)
            p.vs = { ...p.vs, a: e(p.vs.a) }
          } else v.a = Math.round(Math.max(1, Math.min(60, (Math.atan(Math.max(0.02, f.s + d) / f.L) * 180) / PI)) * 100) / 100
          let gu = ""
          if (enC() && v.t !== "r" && !p.vs && imOn(e)) {
            const c = Math.abs(f.x * cx.r[0] + f.y * cx.r[1])
            for (const q of visGC()) {
              const [a, b] = ptsGC(q),
                h = c > 0.2 && Math.abs(b[0] - a[0]) > 1e-6 ? (Math.atan(Math.abs((b[1] - a[1]) / (b[0] - a[0])) / c) * 180) / PI : 0
              if (h >= 1 && h <= 60 && Math.abs(h - v.a) < 0.6) {
                v.a = r4(h)
                gu = ", paralela a la guía"
              }
            }
          }
          p.v = v
          tx = `Alto ${n2(perfil(p).b)} m, tope a ${sg(r2(cota(lp(p)) + dzP(p) + perfil(p).b))}${gu}`
        } else {
          let rr = ""
          if (p.f === "s") {
            const R = rExt(p)
            if (k === "sx") {
              rr = ponArco(p, "f", R - p.ri + d)
              tx = `Fondo ${n2(rExt(p) - p.ri)} m`
            } else {
              rr = ponApe(p, p.an + ((d / R) * (UI.la ? 180 : 360)) / PI, UI.la || 0)
              tx = `Apertura ${gr2(p.an)}°`
            }
          } else if (p.f === "c") {
            const o = dims(p)[0] / 2 + d
            if (o > 0.2) cantidad(p, PI * o * o)
            tx = "Ø " + n2(dims(p)[0]) + " m"
          } else {
            const i = k === "sx" ? 0 : 1,
              [a, b] = medio(p),
              v = pvL(p),
              n = v[i] / [a, b][i],
              ce = Math.abs(n) < 0.02
            rr = estira(p, i, dims(p)[i] + d * (ce ? 2 : 1))
            tx = medTx(p)
          }
          if (rr && !g.av) {
            g.av = 1
            avisar(AVF[rr])
          }
        }
      }
    }
    if (g.tm && (k === "mp" || k === "mx" || k === "my")) tx += ". " + g.tm
    const z = $("gz")
    z.hidden = false
    z.textContent = tx
    const b = $("esc").getBoundingClientRect()
    z.style.left = Math.max(60, Math.min(b.width - 90, e.clientX - b.left)) + "px"
    z.style.top = Math.max(20, e.clientY - b.top - 44) + "px"
    arma3r()
  }
  {
    const D3 = $("tresd"),
      co = (e) => {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    D3.addEventListener(
      "pointerdown",
      (e) => {
        if (gd) return co(e)
        const k = tocaGz(e)
        if (!k) return
        co(e)
        D3.setPointerCapture(e.pointerId)
        empGz(e, k)
      },
      true,
    )
    D3.addEventListener(
      "pointermove",
      (e) => {
        if (gd) {
          co(e)
          if (e.pointerId === gd.id) {
            gd.mv = 1
            mueveGz(e)
          }
          return
        }
        if (e.pointerType === "mouse" && !e.buttons) D3.style.cursor = tocaGz(e) ? "grab" : ""
      },
      true,
    )
    const fi = (e) => {
      if (!gd) return
      co(e)
      if (e.pointerId !== gd.id) return
      const g = gd
      gd = null
      guia = null
      $("gz").hidden = true
      if (e.type === "pointercancel") {
        g.l.map(ent).forEach((q, i) => repon(q.q, g.s[i]))
        return cambio()
      }
      if (g.mv) {
        if (g.k === "mp" || g.k === "mz") pasaN(g)
        marca(g.ft)
        cambio()
      }
    }
    D3.addEventListener("pointerup", fi, true)
    D3.addEventListener("pointercancel", fi, true)
  }

  // ===== cortes y fachadas: un plano vertical con sentido. La vista usa el mismo 3D, recortado en ese plano
  let cv = null,
    vm = "2",
    cq = null,
    ccv = null,
    camP = null,
    camO = null,
    oc = { x: 0, y: 12, z: 4 },
    cx = null,
    capE = {},
    capL = [],
    capU = null, // lo cortado, unido y con el color del estilo
    armaCU = () => {},
    pintaCU = () => "",
    sinEs = () => null,
    edV = () => null,
    amD = (p) => (p.am ? AM[p.am] : null),
    epT = () => {},
    selC = (l) => l.ls,
    recC = null,
    tC = null
  const AF = {
    N: ["Fachada norte, Cándido Pujato", 8, -1],
    S: ["Fachada sur, Bv. Pellegrini", 14, 1],
    O: ["Fachada oeste, Av. Presidente Perón", 80, -1],
    E: ["Fachada este, Av. López y Planes", 90.5, 1],
  }
  const fach = (k) => {
    const [n, g, s] = AF[k],
      a = rad(g),
      t = [Math.cos(a), Math.sin(a)],
      w = (k === "N" || k === "S" ? [-t[1], t[0]] : [t[1], -t[0]]).map((v) => v * s),
      mz = G.mz,
      q = (p, v) => p[0] * v[0] + p[1] * v[1],
      e = Math.max(...mz.map((p) => q(p, w))) + 3,
      u = mz.map((p) => q(p, t)),
      m = (v) => [t[0] * v + w[0] * e, t[1] * v + w[1] * e]
    const A = m(Math.min(...u) - 8),
      B = m(Math.max(...u) + 8)
    return { k: "f" + k, n, a: A, b: B, w: [-w[0], -w[1]] }
  }
  const corC = (k) => (typeof k === "string" ? AF[k[1]] && fach(k[1]) : CT.find((c) => c.k === k)),
    nomC = (c) => (typeof c.k === "string" ? c.n : "Corte " + c.n)
  const planoC = (c) => {
    const x = c.b[0] - c.a[0],
      y = c.b[1] - c.a[1],
      L = Math.hypot(x, y) || 1,
      t = [x / L, y / L],
      d = c.w || [-t[1] * c.s, t[0] * c.s],
      r = [-d[1], d[0]],
      o = t[0] * r[0] + t[1] * r[1] > 0 ? c.a : c.b
    return { o, r, d, L, f: c.f || 0 }
  }
  const cA = () => (cv != null && zEx ? corC(cv) : null),
    enC = () => cv != null && vm !== "3",
    aCU = (P0, x, z) => [(x - P0.o[0]) * P0.r[0] + (z - P0.o[1]) * P0.r[1], (x - P0.o[0]) * P0.d[0] + (z - P0.o[1]) * P0.d[1]]
  const deCU = (P0, u, w = 0) => [P0.o[0] + P0.r[0] * u + P0.d[0] * w, P0.o[1] + P0.r[1] * u + P0.d[1] * w]
  // intersección de una malla con el plano: tramos con sentido, encadenados en contornos
  function cortaM(g, M, P0) {
    const a = g.attributes.position,
      ix = g.index,
      n = ix ? ix.count : a.count,
      q = new T.Vector3(),
      S = new Map(),
      V0 = [],
      kk = (p) => Math.round(p[0] * 500) + "," + Math.round(p[1] * 500)
    for (let i = 0; i < n; i += 3) {
      const t = [0, 1, 2].map((j) => {
        q.fromBufferAttribute(a, ix ? ix.getX(i + j) : i + j)
        if (M) q.applyMatrix4(M)
        const [u, w] = aCU(P0, q.x, q.z)
        return [u, q.y, w + 1.3e-4]
      })
      const s = t.map((p) => p[2] > 0)
      if (s[0] === s[1] && s[1] === s[2]) continue
      let e, f
      for (let j = 0; j < 3; j++) {
        const A = t[j],
          B = t[(j + 1) % 3]
        if (A[2] > 0 === B[2] > 0) continue
        const k = A[2] / (A[2] - B[2]),
          m = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]
        if (A[2] > 0) e = m
        else f = m
      }
      if (!e || !f || kk(e) === kk(f)) continue
      V0.push([e, f])
    }
    for (const s of V0) {
      const k = kk(s[0])
      if (!S.has(k)) S.set(k, [])
      S.get(k).push(s)
    }
    const o = []
    for (const s of V0) {
      if (s.u) continue
      s.u = 1
      const c = [s[0], s[1]],
        k0 = kk(s[0])
      let k = kk(s[1]),
        v = 0
      while (k !== k0) {
        const x = (S.get(k) || []).find((y) => !y.u)
        if (!x) break
        x.u = 1
        c.push(x[1])
        k = kk(x[1])
        if (++v > 5e4) break
      }
      const z = Math.hypot(c[0][0] - c[c.length - 1][0], c[0][1] - c[c.length - 1][1]) < 0.06
      if (z) c.pop()
      if (c.length > 1) o.push({ c, z: z && c.length > 2 })
    }
    for (const l of o)
      if (l.z) {
        const c = l.c
        let r = 0
        for (let i = 0; i < c.length; i++) {
          const p = c[i],
            w = c[(i + 1) % c.length]
          r += p[0] * w[1] - w[0] * p[1]
        }
        l.a = r / 2
      }
    return o.filter((l) => !l.z || Math.abs(l.a) > 1e-4)
  }
  // contornos a rellenos: el de sentido contrario al mayor es un hueco
  function rellena(ls) {
    const z = ls.filter((l) => l.z).sort((a, b) => Math.abs(b.a) - Math.abs(a.a))
    if (!z.length) return []
    const s = Math.sign(z[0].a),
      ex = z.filter((l) => Math.sign(l.a) === s).map((l) => ({ c: l.c, h: [] }))
    for (const l of z)
      if (Math.sign(l.a) !== s) {
        const e = ex.filter((x) => dentro(l.c[0], x.c)).pop()
        if (e) e.h.push(l.c)
      }
    return ex
  }
  const matC = (P0) =>
    new T.Matrix4().makeBasis(new T.Vector3(P0.r[0], 0, P0.r[1]), new T.Vector3(0, 1, 0), new T.Vector3(-P0.d[0], 0, -P0.d[1])).setPosition(P0.o[0] - P0.d[0] * 0.03, 0, P0.o[1] - P0.d[1] * 0.03)
  function tapaC(rs, col, d, P0) {
    if (!rs.length) return
    const g = new T.ShapeGeometry(
        rs.map((r) => {
          const s = new T.Shape(r.c.map((p) => new T.Vector2(p[0], p[1])))
          s.holes = r.h.map((h) => new T.Path(h.map((p) => new T.Vector2(p[0], p[1]))))
          return s
        }),
      ),
      m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, fog: false }))
    m.applyMatrix4(matC(P0))
    m.userData = { ...d, tapa: 1 }
    m.renderOrder = 3
    gr.add(m)
  }
  function cortaC() {
    capL = []
    const c = cA()
    if (!c || !T || !gr) return
    const P0 = (cx = planoC(c)),
      dv = new T.Vector3(P0.d[0], 0, P0.d[1]),
      pl = [new T.Plane(dv, -(P0.o[0] * P0.d[0] + P0.o[1] * P0.d[1]) + 1e-3)],
      rv = new T.Vector3(P0.r[0], 0, P0.r[1]),
      ro = P0.o[0] * P0.r[0] + P0.o[1] * P0.r[1]
    if (P0.f) pl.push(new T.Plane(dv.clone().negate(), P0.o[0] * P0.d[0] + P0.o[1] * P0.d[1] + P0.f))
    if (vm === "2") {
      pl.push(new T.Plane(rv, -ro), new T.Plane(rv.clone().negate(), ro + P0.L))
    }
    P0.pl = pl
    R3.localClippingEnabled = true
    const fo = vm !== "3",
      dm = fo ? "2p" : "3"
    esce.background = new T.Color(fo ? K3("#14151b", "#ffffff") : K3("#0d0e13", "#eceef2"))
    esce.fog = null
    const L = [...gr.children],
      K0 = [P0.o, P0.r, P0.L].flat().join()
    for (const m of L) {
      const d = m.userData || {},
        k = d.p || d.y || d.x
      if (m.isSprite) {
        if (fo) m.visible = false
        continue
      }
      if (!m.material) continue
      m.material.clippingPlanes = pl
      if (!m.isMesh) {
        if (fo && d.nv) m.visible = false
        else if (k || !d.nv) m.material.opacity = Math.min(1, Math.max(m.material.opacity, 0.55))
        continue
      }
      if (!k) {
        if (fo) m.visible = false
        continue
      }
      const te = hi && d.p && !enHi(pz(d.p)),
        M = m.material
      M.transparent = te
      M.opacity = te ? 0.2 : 1
      M.depthWrite = !te
      M.side = T.DoubleSide
      M.polygonOffset = true
      M.polygonOffsetFactor = 1.5
      M.polygonOffsetUnits = 2
      m.renderOrder = 0
      if (M.color && M.emissive && !(d.p === sel || ms.has(k) || xb === k)) {
        const b = new T.Color(fo ? K3("#3a3c46", "#ffffff") : K3("#8a8d99", "#ffffff"))
        M.color.lerp(b, fo ? 0.5 : 0.18)
      }
      if (d.x && osc() && xb !== d.x && !ms.has(d.x) && est(d.x) !== "d" && d.x !== "CAMPO") {
        M.color.set("#7b7f8e")
        M.emissive.set("#1c1d24")
      }
      if (d.x) continue
      m.updateMatrix()
      const ls = cortaM(m.geometry, m.matrix, P0)
      if (!ls.length) continue
      const s = d.p ? d.p === sel || ms.has(d.p) : d.y === si || ms.has(d.y),
        col = d.p ? colE(pz(d.p).e) : SI[Y.find((y) => y.k === d.y).t].c,
        h = hexC(col)
      tapaC(rellena(ls), te ? "#b9bac2" : h, d.p ? { p: d.p } : { y: d.y }, P0)
      capL.push({ k, ls, s, T: "m", te })
    }
    if (exiV() || verD() || CA.sd)
      for (const b in EX.b) {
        if (!veB(b) || SUELO.includes(b)) continue
        const q = b + K0
        if (!capE[q]) capE[q] = cortaM(geoB(b).g, null, P0)
        const ls = capE[q]
        if (!ls.length) continue
        const e = est(b)
        tapaC(rellena(ls), e === "d" ? "#f3a5aa" : K3("#5d606c", "#c9ccd4"), { x: b }, P0)
        capL.push({ k: b, ls, s: xb === b || ms.has(b), T: "e", e })
      }
    if (Object.keys(capE).length > 160) capE = {}
    armaCU()
    if (!fo) {
      const e = 8,
        h0 = Math.min(0, alt(N[0])) - 1,
        h1 = alt(N[1]) + 10,
        q = [
          [-e, h0],
          [P0.L + e, h0],
          [P0.L + e, h1],
          [-e, h1],
        ].map((p) => {
          const m = deCU(P0, p[0])
          return [m[0], m[1], p[1]]
        })
      linea([...q, q[0]], 0, "#E20613", 0.9)
      gr.children[gr.children.length - 1].userData.mk = 1
      const g = new T.BufferGeometry().setFromPoints([0, 1, 2, 0, 2, 3].map((i) => new T.Vector3(q[i][0], q[i][2], q[i][1])))
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: "#E20613", transparent: true, opacity: 0.06, side: T.DoubleSide, depthWrite: false }))
      gr.add(m)
      const con = (c, z, co) => {
        linea(
          [...c, ...(z ? [c[0]] : [])].map((p) => {
            const m = deCU(P0, p[0], -0.05)
            return [m[0], m[1], p[1]]
          }),
          0,
          co,
          1,
        )
        gr.children[gr.children.length - 1].userData.co = capU ? 1 : 0
      }
      if (capU && UI.es.g) for (const u of capU) for (const x of u.r) for (const c of [x.c, ...x.h]) con(c, 1, "#17181c")
      for (const l of capL) if (!capU || l.s || l.e === "d") for (const s of capU && l.s ? selC(l) : l.ls) con(s.c, s.z, l.s ? "#E20613" : capU ? "#b00010" : K3("#ffffff", "#141418"))
    }
  }
  const arma31 = arma3
  arma3 = function () {
    arma31()
    if (cA() && esce && gr) {
      cortaC()
      dib3()
    } else if (esce && zEx && esce.userData.c) {
      esce.background = new T.Color(K3("#0d0e13", "#eceef2"))
    }
    if (esce) esce.userData.c = !!cA()
  }
  const chocaC = (r, l) => {
    const h = r.intersectObjects(l),
      p = cA() && cx && cx.pl
    return p ? h.filter((x) => (x.object.userData.tapa ? p.slice(1).every((q) => q.distanceToPoint(x.point) > -0.02) : p.every((q) => q.distanceToPoint(x.point) > -0.06))) : h
  }
  const tocables = () => gr.children.filter((o) => o.isMesh && o.visible && (o.userData.p || o.userData.y || (o.userData.x && !SUELO.includes(o.userData.x))))
  // ---- cámaras
  const altoC = () => {
    let a = cota(N[1]) + 3
    for (const p of P) a = Math.max(a, cota(lp(p)) + dzP(p) + perfil(p).b)
    return a
  }
  function encuadraC(u0, u1, h0, h1) {
    if (u0 == null) {
      const c = corC(cv),
        P0 = planoC(c)
      u0 = 0
      u1 = P0.L
      h0 = Math.min(cota(N[0]), 0) - 3
      h1 = altoC() + 2
    }
    const an = W > 700,
      m = an ? 70 : 16,
      tp = an ? 80 : 200,
      bp = an ? 80 : 62
    oc.z = Math.max(0.6, Math.min(60, Math.min((W - 2 * m) / (u1 - u0 || 1), Math.max(80, A - tp - bp) / (h1 - h0 || 1))))
    oc.x = (u0 + u1) / 2
    oc.y = (h0 + h1) / 2 + (tp - bp) / 2 / oc.z
    dib3()
  }
  // media apertura del corte en perspectiva: 25° o la distancia focal elegida
  const anC = () => (C3.fc ? tanV(C3.fc) : Math.tan(rad(25)))
  function cuadroC() {
    const P0 = cx || planoC(corC(cv)),
      m = deCU(P0, oc.x),
      D = vm === "2" ? 800 : A / oc.z / 2 / anC()
    if (vm === "2") {
      if (!camO) camO = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
      const w = W / 2 / oc.z,
        h = A / 2 / oc.z
      Object.assign(camO, { left: -w, right: w, top: h, bottom: -h })
      cam3 = camO
    } else {
      cam3 = camP
      cam3.fov = (2 * Math.atan(anC()) * 180) / PI
      cam3.aspect = W / A
    }
    cam3.position.set(m[0] - P0.d[0] * D, oc.y, m[1] - P0.d[1] * D)
    cam3.lookAt(m[0], oc.y, m[1])
    cam3.updateProjectionMatrix()
    const c = esce.background
    esce.fog = maqA() ? null : new T.Fog(c, D + 15, D + (vm === "2" ? 520 : 700))
    escGz()
    R3.render(esce, cam3)
    capaC()
  }
  const zoomC = (f, x = W / 2, y = A / 2) => {
    const z = Math.max(0.6, Math.min(ZMX, oc.z * f)),
      u = oc.x + (x - W / 2) / oc.z,
      h = oc.y - (y - A / 2) / oc.z
    oc.x = u - (x - W / 2) / z
    oc.y = h + (y - A / 2) / z
    oc.z = z
    dib3()
  }
  const pxC = (u, h) => [(u - oc.x) * oc.z + W / 2, A / 2 - (h - oc.y) * oc.z]
  // ---- dibujo encima: contorno de lo cortado, niveles, línea municipal y medidas
  function capaC() {
    const s = $("cs")
    if (!enC()) {
      s.innerHTML = ""
      return
    }
    const P0 = cx,
      mq = maqA()
    if (!P0) return
    const f = (v) => v.toFixed(1),
      pt = (p) => {
        const q = pxC(p[0], p[1])
        return f(q[0]) + " " + f(q[1])
      },
      ink = mq ? "#141418" : K3("#ffffff", "#141418"),
      mu = K3("#a9aec4", "#5d6377")
    let h = `<defs><pattern id="rc" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="${ink}" stroke-width="1" opacity=".45"/></pattern><pattern id="rd" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V6" stroke="#E20613" stroke-width="2"/></pattern></defs>`,
      t = ""
    const x0 = vm === "2" ? Math.max(0, pxC(0, 0)[0]) : 0,
      x1 = vm === "2" ? Math.min(W, pxC(P0.L, 0)[0]) : W,
      cl = vm === "2" ? `<clipPath id="cc"><rect x="${f(x0)}" y="0" width="${f(Math.max(0, x1 - x0))}" height="${A}"/></clipPath>` : ""
    h += cl
    const ly = []
    for (const l of [0, ...Array.from({ length: N[1] - N[0] + 1 }, (_, i) => N[0] + i).filter(Boolean)]) {
      const y = pxC(0, cota(l))[1]
      if (y < -5 || y > A + 5 || (maqA() && l)) continue
      h += `<path d="M0 ${f(y)}H${W}" stroke="${l ? mu : ink}" stroke-width="${l ? 1 : 2.4}" ${l ? 'stroke-dasharray="14 4 2 4" opacity=".75"' : ""}/>`
      if (ly.some((v) => Math.abs(v - y) < 17)) continue
      ly.push(y)
      if (!maqA())
        t += `<g class="ct" data-l="${l}" transform="translate(${W - 10} ${f(y - 6)})"><title>Cambiar alturas</title><rect x="-104" y="-15" width="110" height="20" fill="transparent"/><text text-anchor="end" fill="${ink}">${noc(l)}  ${cotaT(l).replace(" est.", "")}</text></g>`
    }
    let g = capU ? pintaCU(pt) : ""
    for (const l of capL) {
      if (capU && !l.s && !l.te && l.e !== "d") continue
      if (mq && l.e === "d" && !CA.sd && UI.dm !== true) continue
      const d = (capU && l.s ? selC(l) : l.ls).map((q) => "M" + q.c.map(pt).join("L") + (q.z ? "Z" : "")).join(""),
        w = l.T === "e" ? 1.6 : 2.6
      g += `<path d="${d}" fill="${l.te ? "none" : l.T === "e" ? (l.e === "d" ? "url(#rd)" : "none") : mq ? "none" : "url(#rc)"}" fill-rule="evenodd" stroke="${l.s ? "#E20613" : l.e === "d" ? "#b00010" : ink}" stroke-width="${l.s ? 3.4 : w}" stroke-linejoin="round" opacity="${l.te ? 0.3 : 1}"/>`
    }
    h += `<g ${cl ? 'clip-path="url(#cc)"' : ""}>${g}</g>`
    // línea municipal: donde el plano cruza el borde de la manzana
    const mz = G.mz
    if (CA.lim && !maqA())
      for (let i = 0; i < mz.length - 1; i++) {
        const a = aCU(P0, ...mz[i]),
          b = aCU(P0, ...mz[i + 1])
        if (a[1] > 0 === b[1] > 0) continue
        const u = a[0] + ((b[0] - a[0]) * a[1]) / (a[1] - b[1])
        if (vm === "2" && (u < -1 || u > P0.L + 1)) continue
        const p = pxC(u, 0),
          q = pxC(u, altoC() + 2)
        h += `<path d="M${f(p[0])} ${f(p[1] + 14)}V${f(q[1])}" stroke="#E20613" stroke-width="1.6" stroke-dasharray="12 4 2 4"/>`
        t += `<text x="${f(p[0])}" y="${f(q[1] - 6)}" text-anchor="middle" fill="${K3("#ff6b74", "#c00510")}">L.M.</text>`
      }
    if (vm === "2") {
      const b = extC()
      if (b) {
        const a = pxC(b[0], b[2]),
          c = pxC(b[1], b[3]),
          w = c[0] - a[0],
          m = (x, y, s, an = "middle") => `<text x="${f(x)}" y="${f(y)}" text-anchor="${an}" class="me" fill="${ink}">${s}</text>`
        h += `<rect x="${f(a[0])}" y="${f(c[1])}" width="${f(w)}" height="${f(a[1] - c[1])}" fill="none" stroke="#E20613" stroke-width="1.2" stroke-dasharray="4 4"/>`
        t +=
          m((a[0] + c[0]) / 2, a[1] + 18, n2(b[1] - b[0]) + " m") +
          m(a[0] - 8, (a[1] + c[1]) / 2 + 4, n2(b[3] - b[2]) + " m", "end") +
          m(c[0] + 16, c[1] + 5, sg(r2(b[3])), "start") +
          m(c[0] + 16, pxC(b[0], b[4])[1] + 4, sg(r2(b[4])), "start")
      }
    }
    s.setAttribute("viewBox", `0 0 ${W} ${A}`)
    s.innerHTML = h + t
  }
  // caja de lo elegido, vista en el plano de corte: [u0,u1,h0,h1]
  const cajaC = (e) => {
    const P0 = cx
    if (e.T === "p") {
      const p = e.q,
        q = cir3(p),
        f = perfil(p, q),
        z = cota(lp(p)) + dzP(p) + subC(p),
        u = q.map((m) => aCU(P0, ...m)[0])
      return [Math.min(...u), Math.max(...u), z + f.mn, z + f.b, z]
    }
    const u = conE(e).map((m) => aCU(P0, ...m)[0])
    return [Math.min(...u), Math.max(...u), cota(e.q.a) + dzP(e.q), cota(e.q.b) + dzP(e.q), cota(e.q.a) + dzP(e.q)]
  }
  const extC = () => {
    const l = lisE().filter((e) => e.T === "p" || e.T === "y")
    if (!l.length || !cx) return null
    const b = l.map(cajaC)
    return [Math.min(...b.map((x) => x[0])), Math.max(...b.map((x) => x[1])), Math.min(...b.map((x) => x[2])), Math.max(...b.map((x) => x[3])), Math.min(...b.map((x) => x[4]))]
  }
  // ---- flechas: de frente al corte solo quedan las que se pueden mover en ese plano
  const ponGz1 = ponGz
  ponGz = function () {
    ponGz1()
    if (!gz || !enC() || (!cx && !cv)) return
    const P0 = planoC(corC(cv)),
      d = new T.Vector3(P0.d[0], 0, P0.d[1])
    for (const m of gz.children) {
      if (m.geometry.type === "TorusGeometry") {
        m.visible = false
        m.userData.g = 0
        continue
      }
      if (m.position.length() < 0.1) continue
      const v = m.position.clone().normalize().applyQuaternion(gz.quaternion)
      if (Math.abs(v.dot(d)) > 0.94) {
        m.visible = false
        m.userData.g = 0
      }
    }
  }
  const enPV = (r, O) => {
    const d = new T.Vector3(cx.d[0], 0, cx.d[1]),
      k = d.dot(r.ray.direction)
    if (Math.abs(k) < 1e-5) return null
    const t = d.dot(new T.Vector3().subVectors(O, r.ray.origin)) / k,
      p = r.ray.at(t, new T.Vector3())
    return [aCU(cx, p.x, p.z)[0], p.y]
  }
  // mover libre en el plano del corte, con imán a niveles y a lo que está cerca
  function mueveC(e, eje) {
    const g = gd,
      m = enPV(rayo(e), g.O)
    g.q0 = g.q0 || enPV(rayo({ clientX: g.x0, clientY: g.y0 }), g.O)
    if (!m || !g.q0) return ""
    let x = m[0] - g.q0[0],
      y = m[1] - g.q0[1]
    const l = g.l.map(ent)
    if (!g.im) {
      l.forEach((q, i) => repon(q.q, g.s[i]))
      const b = extC(),
        k = new Set(g.l),
        o = [...P, ...Y].filter((q) => !k.has(q.k)).map((q) => cajaC(ent(q.k))),
        un = (a, n) => {
          const v = new Map()
          for (const p of a) v.set(p[0].toFixed(2) + p[1].toFixed(2), p)
          return [...v.values()].slice(0, n)
        }
      g.im = {
        b,
        h: [...Array.from({ length: N[1] - N[0] + 1 }, (_, i) => cota(N[0] + i)), ...o.flatMap((q) => [q[2], q[3], q[4]]), ...g.c],
        u: o.flatMap((q) => [q[0], q[1]]),
        M: un(
          capL.filter((c) => k.has(c.k)).flatMap((c) => c.ls.flatMap((q) => q.c)),
          80,
        ),
        T: vertC(k),
        G: visGC().map((q) => {
          const [a, c] = ptsGC(q),
            v = pt2(a, c),
            L = lar(v) || 1
          return { a, w: [v[0] / L, v[1] / L], n: [-v[1] / L, v[0] / L] }
        }),
      }
      if (!g.im.M.length) g.im.M = [[b[0], b[4]], [b[1], b[4]], [b[0], b[3]], [b[1], b[3]]]
    }
    const to = vm === "2" ? 8 / oc.z : 0.4,
      I = g.im,
      im = (a, L, d) => {
        let s = null
        for (const v of a)
          for (const c of L) {
            const k = c - v - d
            if (Math.abs(k) < to && (s === null || Math.abs(k) < Math.abs(s))) s = k
          }
        return s === null ? null : d + s
      },
      b = I.b
    if (!eje && e.shiftKey) eje = Math.abs(x) > Math.abs(y) ? "x" : "y"
    if (eje === "x") y = 0
    if (eje === "y") x = 0
    let nx = 0,
      ny = 0,
      nota = ""
    pegC = null
    if (imOn(e)) {
      // primero las guías: una fija la línea, dos fijan el punto
      const lin = (dir) => {
        let r = null
        for (const q of I.G)
          for (const v of I.M) {
            const s = (q.a[0] - v[0] - x) * q.n[0] + (q.a[1] - v[1] - y) * q.n[1],
              c = dir ? pun(q.n, dir) : 1
            if (Math.abs(c) < 0.15) continue
            const k = s / c
            if (Math.abs(k) < to && (!r || Math.abs(k) < Math.abs(r.k))) r = { k, d: dir || q.n, q, v }
          }
        return r
      }
      const g1 = lin(eje === "x" ? [1, 0] : eje === "y" ? [0, 1] : null)
      if (g1) {
        x += g1.d[0] * g1.k
        y += g1.d[1] * g1.k
        nota = ", en la guía"
        if (eje) nx = ny = 1
        else {
          const g2 = lin(g1.q.w)
          if (g2) {
            x += g2.d[0] * g2.k
            y += g2.d[1] * g2.k
            nota = ", en el cruce de dos guías"
            nx = ny = 1
          } else if (Math.abs(g1.q.w[1]) < 1e-4) ny = 1
          else if (Math.abs(g1.q.w[0]) < 1e-4) nx = 1
          else nx = ny = 1
        }
        pegC = [g1.v[0] + x, g1.v[1] + y]
      } else if (!eje) {
        let r = null
        for (const v of I.M)
          for (const t of I.T) {
            const a = t.p[0] - v[0] - x,
              c = t.p[1] - v[1] - y,
              k = Math.hypot(a, c)
            if (k < to && (!r || k < r.k)) r = { k, a, c, t }
          }
        if (r) {
          x += r.a
          y += r.c
          nx = ny = 1
          pegC = r.t.p
          nota = ", en la esquina de " + r.t.n
        }
      }
      if (!ny && eje !== "x") {
        const v = im([b[4], b[3], b[2]], I.h, y)
        if (v !== null) {
          y = v
          ny = 1
        }
      }
      if (!nx && eje !== "y") {
        const v = im([b[0], b[1]], I.u, x)
        if (v !== null) x = v
      }
    }
    const pa_ = oc.z > 400 ? 200 : oc.z > 90 ? 100 : 20
    if (!ny) y = Math.round(y * pa_) / pa_
    l.forEach((q, i) => {
      repon(q.q, g.s[i])
      mueveE(q, cx.r[0] * x, cx.r[1] * x)
      const v = r4(dzP(q.q) + subC(q.q) + y)
      if (v || esCa(q)) q.q.dz = v
      else delete q.q.dz
    })
    if (g.gp) gpv = [g.gp[0] + cx.r[0] * x, g.gp[1] + cx.r[1] * x]
    return `${b[4] - b[2] > 0.001 ? "Arranque" : "Base"} a ${sg(r2(b[4] + y))}, ${n2(Math.abs(x))} m al costado${nota}`
  }
  // si la base queda justo en la cota de otro nivel, la pieza pasa a ese nivel
  function pasaN(g) {
    for (const k of g.l) {
      const p = pz(k)
      if (!p || !dzP(p)) continue
      const z = cota(lp(p)) + dzP(p)
      for (let l = N[0]; l <= N[1]; l++)
        if (Math.abs(cota(l) - z) < 0.006) {
          p.l = l
          p.e === CANCHA ? (p.dz = 0) : delete p.dz
          nl = l
          avisar("Quedó en " + nom(l) + ".")
          break
        }
    }
  }
  {
    const D3 = $("tresd"),
      q = new Map()
    let c0 = null,
      mv0 = 0,
      di = 0
    const co = (e) => {
        e.stopImmediatePropagation()
        e.preventDefault()
      },
      lo = (e) => {
        const b = D3.getBoundingClientRect()
        return [e.clientX - b.left, e.clientY - b.top]
      }
    D3.addEventListener(
      "pointerdown",
      (e) => {
        if (!enC() || mv || gd) return
        co(e)
        cancelAnimationFrame(tC)
        D3.setPointerCapture(e.pointerId)
        q.set(e.pointerId, lo(e))
        mv0 = 0
        di = 0
        c0 = null
        if (q.size > 1 || e.button) return
        if (modo === "ed" && vm === "2" && !e.shiftKey && !gC) {
          const h = chocaC(rayo(e), tocables())[0],
            k = h && (h.object.userData.p || h.object.userData.y),
            n = k && ent(k)
          if (n && !fijoE(n) && !esCa(n)) c0 = { k, x: e.clientX, y: e.clientY, e: { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId } }
          // la pieza va primero, salvo que la guía ya esté elegida
          const n1 = cercaGC(lo(e)),
            n0 = n1 && (!c0 || n1.k === gq) ? n1 : null
          if (n0) c0 = null
          if (n0) gD = { g: n0, s: JSON.stringify(n0), m: mC(lo(e)), ft: foto() }
        }
      },
      true,
    )
    D3.addEventListener(
      "pointermove",
      (e) => {
        if (enC() && gC) {
          gC.c = mC(lo(e))
          gC.ev = { altKey: e.altKey }
          if (!q.has(e.pointerId)) return dib3()
        }
        if (!enC() || !q.has(e.pointerId)) return
        if (gd) return
        co(e)
        const a = q.get(e.pointerId),
          b = lo(e)
        q.set(e.pointerId, b)
        if (q.size === 2) {
          const [m, n] = [...q.values()],
            d = Math.hypot(m[0] - n[0], m[1] - n[1])
          mv0 = 9
          oc.x -= (b[0] - a[0]) / 2 / oc.z
          oc.y += (b[1] - a[1]) / 2 / oc.z
          if (di) zoomC(d / di, (m[0] + n[0]) / 2, (m[1] + n[1]) / 2)
          di = d
          return dib3()
        }
        mv0 += Math.hypot(b[0] - a[0], b[1] - a[1])
        if (gD) {
          if (mv0 >= 5) mueveGC(mC(b), e)
          return
        }
        if (c0) {
          if (mv0 < 6) return
          if (!ms.has(c0.k) && sel !== c0.k && si !== c0.k) {
            if (pz(c0.k)) {
              nl = lp(pz(c0.k))
              elegir(c0.k)
            } else elegirS("y" + c0.k)
            auxiliar()
          }
          arma3()
          if (gz) {
            empGz(c0.e, "mp")
            gd.x0 = c0.x
            gd.y0 = c0.y
            gd.mv = 1
            q.delete(e.pointerId)
            mueveGz(e)
          }
          c0 = null
          return
        }
        oc.x -= (b[0] - a[0]) / oc.z
        oc.y += (b[1] - a[1]) / oc.z
        dib3()
      },
      true,
    )
    const fi = (e) => {
      if (!q.has(e.pointerId)) return
      if (!enC()) return q.delete(e.pointerId)
      co(e)
      q.delete(e.pointerId)
      di = 0
      c0 = null
      if (gD) return sueltaGC()
      if (!q.size && mv0 < 6 && e.type === "pointerup") gC ? puntoGC(mC(lo(e))) : toca3(e)
    }
    D3.addEventListener("pointerup", fi, true)
    D3.addEventListener("pointercancel", fi, true)
    D3.addEventListener(
      "wheel",
      (e) => {
        if (!enC()) return
        co(e)
        zoomC(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)), ...lo(e))
      },
      { capture: true, passive: false },
    )
  }
  $("cs").addEventListener("click", (e) => {
    const g = e.target.closest(".ct")
    if (g && modo === "ed") {
      panelN()
      $("dnv").showModal()
    }
  })
  // ---- entrar, cambiar de modo y salir
  async function abreC(k, m) {
    finDib()
    if (!corC(k)) return
    if (m) vm = m
    const n = cv !== k
    ccv = k
    cq = null
    if (!esc3) await treD()
    if (!esc3) return
    if (!camP) camP = cam3
    cv = k
    cx = planoC(corC(k))
    if ($("rs").value !== "0") $("rs").value = 0
    document.body.classList.add("cor")
    if (n) encuadraC()
    if (vm === "3") mira3(n)
    marcaD()
    panelC()
    pinta()
    arma3()
    ficha()
  }
  function mira3(n) {
    cam3 = camP
    cam3.fov = 38
    cam3.aspect = W / A
    cam3.updateProjectionMatrix()
    if (n !== false) {
      const P0 = planoC(corC(cv)),
        m = deCU(P0, P0.L / 2, 20)
      Object.assign(ob, { x: m[0], z: m[1], y: 8, a: Math.atan2(-P0.d[0], -P0.d[1]) + 0.5, e: 0.42, d: Math.max(120, P0.L * 1.25) })
    }
  }
  function cierraC() {
    if (cv == null) return
    cv = null
    cx = null
    capL = []
    document.body.classList.remove("cor")
    $("cs").innerHTML = ""
    if (camP) {
      cam3 = camP
      cam3.fov = 38
      cam3.aspect = W / A
      cam3.updateProjectionMatrix()
    }
    if (esce) {
      esce.fog = null
      esce.background = new T.Color(K3("#0d0e13", "#eceef2"))
    }
    if (R3) R3.localClippingEnabled = false
    $("cor").hidden = true
    marcaD()
  }
  const dosC = dos
  dos = function () {
    cierraC()
    dosC()
  }
  $("d2").onclick = () => dos()
  $("d3").onclick = async () => {
    if (cv != null) {
      cierraC()
      arma3()
      return ficha()
    }
    if (!esc3) treD()
  }
  $("dc").onclick = () => {
    if (cv != null) return
    abreC(corC(ccv) ? ccv : CT.length ? CT[0].k : "fS")
  }
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    otraL = () => {
      for (const l of LET) if (!CT.some((c) => c.n === l)) return l
      return String(CT.length + 1)
    }
  function panelC() {
    const b = $("cor")
    b.hidden = cv == null
    if (cv == null) return
    const ed = modo === "ed",
      o = (c) => `<option value="${c.k}" ${c.k === cv ? "selected" : ""}>${esc(nomC(c))}</option>`
    const it = (c) => `<button data-ck="${c.k}" class="${c.k === cv ? "on" : ""}" aria-pressed="${c.k === cv}" title="${esc(nomC(c))}">${esc(nomC(c).split(",")[0])}</button>`
    b.innerHTML = `<div class="seg">${[
      ["2", "2D"],
      ["p", "Perspectiva"],
      ["3", "3D"],
    ]
      .map(([k, n]) => `<button data-vm="${k}" class="${vm === k ? "on" : ""}" aria-pressed="${vm === k}">${n}</button>`)
      .join("")}</div>${vm === "2" ? "" : `<button data-cam class="pn${kp === "c" ? " ab" : ""}" aria-expanded="${kp === "c"}" aria-controls="ajk"><span>Cámara</span><i></i></button>`}<button data-pn="1" class="pn${UI.pn ? "" : " ab"}" aria-expanded="${!UI.pn}"><span>${UI.pn ? esc(nomC(corC(cv)).split(",")[0]) : "Ocultar cortes"}</span><i></i></button>${
      UI.pn
        ? ""
        : `<div class="el">${CT.map(it).join("")}${Object.keys(AF)
            .map((k) => it(fach(k)))
            .join("")}</div>`
    }${ed ? `<div class="fc">${typeof cv === "number" ? '<button id="kA">Ajustar</button>' : ""}<button id="kN">Nuevo corte</button></div>` : ""}`
    b.querySelector("[data-pn]").onclick = () => {
      UI.pn = !UI.pn
      guardaUI()
      pisos()
      panelC()
    }
    b.querySelectorAll("[data-ck]").forEach(
      (x) =>
        (x.onclick = () => {
          const v = x.dataset.ck
          abreC(v[0] === "f" ? v : +v)
        }),
    )
    b.querySelectorAll("[data-vm]").forEach(
      (x) =>
        (x.onclick = () => {
          const v = x.dataset.vm
          if (v === vm) return
          vm = v
          if (v === "3") mira3()
          panelK()
          panelC()
          arma3()
        }),
    )
    if ($("kN")) $("kN").onclick = () => empezar({ co: 1 })
    if ($("kA")) $("kA").onclick = () => eligeC(cv)
  }
  // ---- dibujar el corte en planta: dos puntos y el lado hacia donde mira
  const imC = (a, b) => {
      const g = G.cancha[4],
        x = b[0] - a[0],
        y = b[1] - a[1],
        L = Math.hypot(x, y)
      if (L < 1) return b
      const n = (Math.atan2(y, x) * 180) / PI
      for (const s of [g, g + 90, g + 180, g - 90, 0, 90, 180, -90])
        if (Math.abs(nA(n - s)) < 4) {
          const r = rad(s),
            k = x * Math.cos(r) + y * Math.sin(r)
          return [a[0] + Math.cos(r) * k, a[1] + Math.sin(r) * k]
        }
      return b
    },
    ladoC = (a, b, m) => ((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0]) >= 0 ? 1 : -1)
  const barC = barra
  barra = function () {
    if (!dib || !dib.co) return barC()
    const n = dib.p.length
    $("dib").hidden = false
    $("dib").innerHTML =
      `<span>${["Tocá donde empieza el corte.", "Tocá donde termina.", "Tocá el lado hacia donde mira."][n]}</span>${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    if ($("dU"))
      $("dU").onclick = () => {
        dib.p.pop()
        barra()
        redib()
      }
    $("dC").onclick = finDib
  }
  const punC = punto
  punto = function (m) {
    if (!dib || !dib.co) return punC(m)
    const p = dib.p
    if (p.length === 2) {
      marca()
      const c = { k: seq++, n: otraL(), a: p[0].map(r2), b: p[1].map(r2), s: ladoC(p[0], p[1], m) }
      CT.push(c)
      finDib()
      cambio()
      return abreC(c.k, "2")
    }
    if (p.length === 1) {
      m = imC(p[0], m)
      if (Math.hypot(m[0] - p[0][0], m[1] - p[0][1]) < 2) return
    }
    p.push([m[0], m[1]])
    barra()
    redib()
  }
  const simC = (c, on, z) => {
    const P0 = planoC(c),
      d = P0.d,
      k = (v) => v / z,
      A = c.a,
      B = c.b,
      co = on ? "var(--red)" : "var(--ink)",
      L = P0.L || 1,
      tt = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      h = (p, s) => {
        const q = [p[0] + d[0] * k(26), p[1] + d[1] * k(26)],
          w = [-d[1] * k(6), d[0] * k(6)],
          b = [p[0] + d[0] * k(15), p[1] + d[1] * k(15)],
          x = [p[0] + tt[0] * s * k(on ? 24 : 15), p[1] + tt[1] * s * k(on ? 24 : 15)]
        return `<path d="M${p}L${b}" style="stroke:${co}" stroke-width="2" ${NV}/><path d="M${b[0] + w[0]} ${b[1] + w[1]}L${b[0] - w[0]} ${b[1] - w[1]}L${q}Z" style="fill:${co}"/><circle cx="${x[0]}" cy="${x[1]}" r="${k(11)}" style="fill:var(--bg);stroke:${co}" stroke-width="1.8" ${NV}/><text transform="translate(${x[0]} ${x[1]})" y="${k(4.5)}" font-size="${k(13)}" style="fill:${co}">${esc(c.n)}</text>`
      }
    return `<path d="M${A}L${B}" fill="none" style="stroke:${co}" stroke-width="${on ? 2.6 : 1.8}" stroke-dasharray="16 4 3 4" ${NV}/>` + h(A, -1) + h(B, 1)
  }
  function pintaC() {
    const g = $("co"),
      z = V.z
    if (esc3 || esN || CA.sd || !CA.cor || esA() !== "M") {
      g.innerHTML = ""
      return
    }
    let h = ""
    for (const c of CT) {
      const on = c.k === cq
      h += `<g data-co="${c.k}" class="kc" role="button" aria-label="Corte ${esc(c.n)}"><path d="M${c.a}L${c.b}" stroke="transparent" stroke-width="18" ${NV}/>${simC(c, on, z)}${
        on && modo === "ed"
          ? [
              ["a", c.a],
              ["b", c.b],
            ]
              .map(([i, p]) => `<circle data-ce="${i}" cx="${p[0]}" cy="${p[1]}" r="${8 / z}" style="fill:#fff;stroke:var(--red)" stroke-width="3" ${NV}/>`)
              .join("")
          : ""
      }</g>`
    }
    g.innerHTML = h
  }
  const pintC = pinta
  pinta = function () {
    pintC()
    if (dib && dib.co) {
      const p = dib.p,
        c = dib.c
      let h = ""
      if (p.length && c) {
        const b = p[1] || imC(p[0], c)
        h = p[1] ? simC({ n: otraL(), a: p[0], b, s: ladoC(p[0], b, c) }, true, V.z) : `<path d="M${p[0]}L${b}" style="stroke:var(--red)" stroke-width="2.4" stroke-dasharray="16 4 3 4" ${NV}/>`
      }
      $("hd").innerHTML = h + (p.length ? `<circle cx="${p[0][0]}" cy="${p[0][1]}" r="${5 / V.z}" style="fill:var(--red)"/>` : "")
      $("pet").hidden = true
    }
    pintaC()
  }
  {
    let c = null
    const S1 = $("svg")
    S1.addEventListener(
      "pointerdown",
      (e) => {
        if (dib || e.button || mv || e.shiftKey || pt.size || tbHay(e)) return
        const g = e.target.closest("[data-co]")
        if (!g) return
        e.stopImmediatePropagation()
        e.preventDefault()
        const k = +g.dataset.co,
          q = corC(k),
          i = e.target.closest("[data-ce]")
        c = { k, i: i && i.dataset.ce, m: mun(...loc(e)), x: e.clientX, y: e.clientY, s: JSON.stringify(q), ft: foto(), id: e.pointerId }
        S1.setPointerCapture(e.pointerId)
      },
      true,
    )
    S1.addEventListener(
      "pointermove",
      (e) => {
        if (!c || e.pointerId !== c.id) return
        e.stopImmediatePropagation()
        if ((!c.mv && Math.hypot(e.clientX - c.x, e.clientY - c.y) < 5) || modo !== "ed") return
        c.mv = 1
        const q = corC(c.k),
          o = JSON.parse(c.s),
          m = mun(...loc(e))
        cq = c.k
        if (c.i) {
          const f = c.i === "a" ? "b" : "a"
          q[c.i] = imC(o[f], m).map(r2)
        } else {
          const x = m[0] - c.m[0],
            y = m[1] - c.m[1]
          q.a = [r2(o.a[0] + x), r2(o.a[1] + y)]
          q.b = [r2(o.b[0] + x), r2(o.b[1] + y)]
        }
        redib()
      },
      true,
    )
    const f = (e) => {
      if (!c || e.pointerId !== c.id) return
      e.stopImmediatePropagation()
      const d = c
      c = null
      if (d.mv) {
        marca(d.ft)
        cambio()
      }
      eligeC(d.k)
    }
    S1.addEventListener("pointerup", f, true)
    S1.addEventListener("pointercancel", f, true)
  }
  function eligeC(k) {
    if (!esc3) elegir(null)
    else if (sel || si || xb || ms.size) elegir(null)
    cq = k
    ficha()
    redib()
    if (esc3) arma3()
  }
  const eleC = elegir
  elegir = function (s) {
    cq = null
    return eleC(s)
  }
  const eleS = elegirS
  elegirS = function (s) {
    cq = null
    return eleS(s)
  }
  const fichC = ficha
  ficha = function () {
    const c = cq != null && corC(cq)
    if (!c || sel || si || pa || xb || ms.size) {
      if (cq != null && (sel || si || pa || xb || ms.size)) cq = null
      return fichC()
    }
    const f = $("ficha"),
      P0 = planoC(c),
      ed = modo === "ed",
      ab = cv === c.k
    f.hidden = false
    document.body.classList.add("fi")
    document.body.classList.toggle("fd", true)
    f.innerHTML = `<div class="ti"><h2>Corte ${esc(c.n)}</h2><button id="fX" aria-label="Cerrar">×</button></div>${ab ? "" : '<div class="fila"><button class="pri" id="kV">Ver el corte</button></div>'}${ed ? `<div class="num"><label for="kn">Nombre<input id="kn" maxlength="12" value="${esc(c.n)}"></label><label for="kf">Profundidad (m)<input id="kf" inputmode="decimal" placeholder="Todo" value="${c.f ? n2(c.f) : ""}"></label></div><p class="s">Profundidad: hasta dónde se ve detrás del plano. Vacía, se ve todo.</p><div class="fila"><button id="kI">Mirar al otro lado</button><button id="kM">Avanzar 1 m</button><button id="kR">Retroceder 1 m</button></div><div class="fila"><button id="kB">Borrar corte</button></div>` : ""}`
    $("fX").onclick = () => {
      cq = null
      ficha()
      redib()
    }
    if ($("kV")) $("kV").onclick = () => abreC(c.k)
    if (!ed) return
    const ya = () => {
      if (cv != null) {
        cx = planoC(corC(cv))
        panelC()
      }
      cambio()
    }
    $("kn").onchange = (e) => {
      const v = e.target.value.trim()
      if (!v) return ficha()
      marca()
      c.n = v
      ya()
    }
    $("kf").onchange = (e) => {
      const v = parseFloat(e.target.value.replace(",", "."))
      marca()
      if (v > 0) c.f = r2(v)
      else delete c.f
      ya()
    }
    $("kI").onclick = () => {
      marca()
      c.s = -c.s
      ya()
      if (cv === c.k && vm === "3") mira3()
      dib3()
    }
    const av = (s) => {
      marca()
      const d = planoC(c).d
      for (const k of ["a", "b"]) c[k] = [r2(c[k][0] + d[0] * s), r2(c[k][1] + d[1] * s)]
      ya()
    }
    $("kM").onclick = () => av(1)
    $("kR").onclick = () => av(-1)
    $("kB").onclick = async () => {
      if (!(await preguntar(`¿Borrar el corte ${c.n}?`, "Las masas no cambian. Lo podés deshacer."))) return
      marca()
      CT = CT.filter((x) => x !== c)
      GL = GL.filter((x) => x.c !== c.k || x.t)
      cq = null
      if (cv === c.k) dos()
      if (ccv === c.k) ccv = null
      cambio()
      avisar("Corte borrado.")
    }
  }
  // deshacer o cambiar de alternativa puede dejar abierto un corte que ya no está
  const cambC = cambio
  cambio = function () {
    if (cq != null && !corC(cq)) cq = null
    if (cv != null) {
      if (!corC(cv)) dos()
      else {
        cx = planoC(corC(cv))
        panelC()
      }
    }
    cambC()
  }
  // al arrastrar una masa desde la mesa auxiliar sobre un corte, se apoya en el plano y en el nivel de abajo
  const coloC = colocar
  colocar = function (e, m, x, y, ev) {
    if (!enC() || vm !== "2" || !ev) return coloC(e, m, x, y)
    const b = $("tresd").getBoundingClientRect(),
      u = oc.x + (ev.clientX - b.left - W / 2) / oc.z,
      h = oc.y - (ev.clientY - b.top - A / 2) / oc.z
    let l = N[0]
    for (let i = N[0]; i <= N[1]; i++) if (cota(i) <= h + 0.8) l = i
    const q = deCU(cx, Math.max(0, Math.min(cx.L, u)))
    if (typeof cv === "string") {
      const k = cx.d
      q[0] += k[0] * (Math.sqrt(m / PI) + 4)
      q[1] += k[1] * (Math.sqrt(m / PI) + 4)
    }
    marca()
    const p = { k: seq++, e, m: +m.toFixed(4), f: "c", x: q[0], y: q[1], g: 0, w: 1, l }
    P.push(p)
    nl = l
    sel = p.k
    comp = "aux"
    toma = null
    cambio()
    avisar("En " + nom(l) + ".")
    return p
  }

  // ===== maqueta: caras blancas, líneas ocultas y sombra. Captura limpia para dibujar encima
  let sol = null,
    piso = null,
    capt = 0
  const maqA = () => maqB() && esc3 && !!zEx,
    flujo = (y) => !SI[y.t].q && !y.e
  function maqueta() {
    pintQ()
    if (!esce || !R3 || !esce.userData.l) return
    const on = maqA(),
      L = esce.children.filter((o) => o.isLight && o !== sol)
    for (const l of L) {
      if (l.userData.i == null) l.userData.i = l.intensity
      l.intensity = on ? (l.isAmbientLight ? 0.72 : 0) : l.userData.i
    }
    R3.shadowMap.enabled = on
    if (sol) sol.visible = on
    if (piso) piso.visible = on
    if (!on) return
    creaSol()
    sol.visible = piso.visible = true
    R3.shadowMap.needsUpdate = true
    const cp = (cA() && cx && cx.pl) || null
    if (cp) {
      const f = cx.f || 5000,
        q = deCU(cx, cx.L / 2, f / 2)
      piso.position.set(q[0], 0, q[1])
      piso.rotation.y = Math.atan2(cx.d[0], cx.d[1])
      piso.scale.set(1, 1, f / 5000)
    } else {
      piso.position.set(0, 0, 0)
      piso.rotation.y = 0
      piso.scale.set(1, 1, 1)
    }
    esce.background = new T.Color("#ffffff")
    const { n0, n1, n2, nv } = gr.userData,
      G0 = [...gr.children]
    let ver = true
    G0.forEach((m, i) => {
      const d = m.userData || {}
      if (m.isSprite) {
        m.visible = false
        return
      }
      const M = m.material
      if (!M) return
      if (i < n0) {
        if (i < nv) {
          M.color.set("#b9bac1")
          M.opacity = 1
        } else m.visible = false
        return
      }
      if (i >= n1 && i < n2) {
        m.visible = false
        return
      }
      if (i < n1) {
        if (m.isMesh) {
          ver = est(d.x) !== "d" || CA.sd || UI.dm === true
          m.visible = ver
          const su = SUELO.includes(d.x)
          blanca(m, xb === d.x || ms.has(d.x), !su, cp)
          if (est(d.x) === "d") m.material.color.set("#f08a90")
        } else {
          m.visible = ver
          M.color.set("#6d6f78")
          M.opacity = 0.75
        }
        return
      }
      if (d.tapa) {
        if (d.x && est(d.x) === "d" && !CA.sd && UI.dm !== true) m.visible = false
        if (d.p && (d.p === sel || ms.has(d.p))) M.color.set("#E20613")
        else if (d.p && estiV() === 2) M.color.set(hexC(colU(pz(d.p).e)))
        else M.color.set("#3b3c43")
        return
      }
      if (d.mk) {
        m.visible = false
        return
      }
      if (d.co) return
      if (!m.isMesh) {
        if (m.visible) {
          M.color.set(M.color.getHexString() === "e20613" ? "#E20613" : "#141418")
          M.opacity = 1
        }
        return
      }
      if (d.y) {
        const y = Y.find((v) => v.k === d.y)
        if (y && flujo(y)) {
          m.visible = false
          return
        }
      }
      if (d.p || d.y) {
        const s = d.p === sel || ms.has(d.p || d.y) || d.y === si
        blanca(m, s, true, cp)
        if (estiV() === 2) m.material.color.set(s ? "#ff4a55" : hexC(d.p ? colU(pz(d.p).e) : SI[Y.find((v) => v.k === d.y).t].c)).lerp(new T.Color("#ffffff"), s ? 0 : 0.1)
      }
      else m.visible = false
    })
    linea(G.mz, 0.03, "#141418", 1)
    if (cp) gr.children[gr.children.length - 1].material.clippingPlanes = cp
  }
  function creaSol() {
    if (!sol) {
      sol = new T.DirectionalLight("#fff", 0.4)
      sol.position.set(150, 240, -170)
      sol.castShadow = true
      const c = sol.shadow.camera
      Object.assign(c, { left: -215, right: 215, top: 215, bottom: -215, near: 20, far: 720 })
      c.updateProjectionMatrix()
      sol.shadow.mapSize.set(4096, 4096)
      sol.shadow.bias = -0.0005
      sol.shadow.radius = 2
      esce.add(sol)
      R3.shadowMap.type = T.PCFSoftShadowMap
      R3.shadowMap.autoUpdate = false
      piso = new T.Group()
      const g = new T.PlaneGeometry(5000, 5000)
      g.rotateX(-PI / 2)
      const a = new T.Mesh(g, new T.MeshBasicMaterial({ color: "#ffffff", side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 })),
        b = new T.Mesh(g, new T.ShadowMaterial({ opacity: 0.24, fog: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }))
      a.position.y = b.position.y = -0.06
      b.receiveShadow = true
      piso.add(a, b)
      esce.add(piso)
    }
  }
  function blanca(m, s, c, cp) {
    m.material.dispose()
    m.material = new T.MeshLambertMaterial({
      color: s ? "#ffd3d6" : "#ffffff",
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1.5,
      polygonOffsetUnits: 3,
      clippingPlanes: cp,
      clipShadows: !!cp,
      fog: false,
    })
    m.castShadow = c
    m.receiveShadow = true
    m.renderOrder = 0
  }
  const arma32 = arma3
  arma3 = function () {
    arma32()
    maqueta()
  }
  // en "Color por programa" también tienen tono propio los subsectores y sectores sin dividir, dentro de su familia
  const TU = {}
  {
    const n = {}
    for (const q of [Object.keys(SU).filter((k) => !SU[k].se), Object.keys(SU).filter((k) => SU[k].se)])
      for (const k of q) (n[E[k].c] = n[E[k].c] || []).push(k)
    for (const c in n)
      n[c].forEach((k, i) => {
        const [h, s0, w] = BH[c],
          t = (i * 0.618) % 1
        TU[k] = [(h + ((i % 5) - 2) * w * 0.6 + 360) % 360, Math.min(60, s0 + 10), Math.round(36 + t * 34)]
      })
  }
  const colU = (e) => (TU[e] && !TN[e] ? hs(...TU[e]) : colE(e))
  // estilo: true modelo blanco, false rayos X, 2 color por programa. La vista peatonal guarda el suyo
  const ponEs = (v) => {
      esK = null
      if (cv == null && t3 === "p") UI.mqp = v
      else UI.mq = v
      guardaUI()
      arma3()
      pintQ()
      lisE3()
    },
    ESV = [
      ["sB", true, "Modelo blanco"],
      ["sX", false, "Rayos X"],
      ["sC", 2, "Color por programa"],
    ]
  for (const [i, v] of ESV) $(i).onclick = () => ponEs(v)
  const pintQ = () => {
    const v = estiV()
    for (const [i, x] of ESV) {
      const o = x === v
      if ($(i).ariaPressed !== String(o)) {
        $(i).ariaPressed = String(o)
        $(i).classList.toggle("on", o)
      }
    }
    if (esc3) for (const k of "CEM") $("v" + k).classList.remove("on")
  }
  const marcQ = pinta
  pinta = function () {
    marcQ()
    pintQ()
  }
  // la captura se arma con cuatro pasadas corridas un píxel, para que las líneas no salgan finitas
  async function captura() {
    if (!esc3 || capt) return null
    const S0 = [sel, si, pa, xb, cq],
      m0 = [...ms],
      pr = R3.getPixelRatio(),
      ek = esK,
      k = Math.max(1.5, Math.min(4, 3200 / Math.max(W, A))),
      cv2 = document.createElement("canvas")
    let bl = null
    try {
      sel = si = pa = xb = cq = null
      ms.clear()
      capt = 1
      arma3()
      R3.setPixelRatio(k)
      R3.setSize(W, A)
      const w = R3.domElement.width,
        h = R3.domElement.height,
        x = cv2.getContext("2d")
      cv2.width = w
      cv2.height = h
      x.fillStyle = "#fff"
      x.fillRect(0, 0, w, h)
      cuadro3()
      const c = cam3,
        os = osc() && !maqB()
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        c.setViewOffset(w, h, i, j, w, h)
        cuadro3()
        x.globalCompositeOperation = i || j ? (os ? "lighten" : "darken") : "source-over"
        x.drawImage(R3.domElement, 0, 0)
      }
      c.clearViewOffset()
      x.globalCompositeOperation = "source-over"
      if (enC()) {
        const s = $("cs").cloneNode(true)
        s.setAttribute("xmlns", "http://www.w3.org/2000/svg")
        s.setAttribute("width", w)
        s.setAttribute("height", h)
        s.querySelectorAll("text").forEach((t) => t.setAttribute("style", `font:600 13px sans-serif;paint-order:stroke;stroke:${os ? "#14151b" : "#fff"};stroke-width:4px`))
        const i = new Image()
        await new Promise((r, n) => {
          i.onload = r
          i.onerror = n
          i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s))
        })
        x.drawImage(i, 0, 0, w, h)
      }
      const mk = cv == null ? marcoE() : null
      let sa = cv2
      if (mk) {
        sa = document.createElement("canvas")
        const e = w / W
        sa.width = Math.round(mk.w * e)
        sa.height = Math.round(mk.h * e)
        sa.getContext("2d").drawImage(cv2, mk.x * e, mk.y * e, mk.w * e, mk.h * e, 0, 0, sa.width, sa.height)
      }
      bl = await new Promise((r) => sa.toBlob(r, "image/png"))
    } catch (e) {
    } finally {
      capt = 0
      R3.setPixelRatio(pr)
      R3.setSize(W, A)
      ;[sel, si, pa, xb, cq] = S0
      esK = ek
      m0.forEach((q) => ms.add(q))
      arma3()
    }
    return bl
  }

  // ===== sol real: posición calculada para el estadio, con el norte geográfico de la base (OpenStreetMap)
  const LAT = -31.6316,
    LON = -60.7159,
    HUS = -3,
    MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    DM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  const SO = Object.assign({ on: true, pl: true, d: 355, h: 10, i: 0.45 }, UI.so || {}),
    C3 = Object.assign({ fa: 35, fp: 24, o: 1.6, pf: "2", ax: false, as: "" }, UI.c3 || {})
  const mesDia = (n) => {
      let m = 0
      n = Math.max(1, Math.min(365, n))
      while (n > DM[m]) n -= DM[m++]
      return [n, m]
    },
    fecT = (n) => {
      const [d, m] = mesDia(n)
      return d + " " + MES[m]
    },
    horT = (h) => {
      const m = Math.round(h * 60)
      return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")
    }
  // algoritmo de la NOAA; devuelve acimut desde el norte, en sentido horario, y altura
  function solPos(n, h, Y0 = 2026) {
    const [d, m] = mesDia(n),
      D = Date.UTC(Y0, m, d) / 864e5 + 2440587.5 + (h - HUS) / 24,
      t = (D - 2451545) / 36525,
      L = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360,
      M = 357.52911 + t * (35999.05029 - 0.0001537 * t),
      e = 0.016708634 - t * 0.000042037,
      s = (v) => Math.sin(rad(v)),
      c = (v) => Math.cos(rad(v)),
      C = s(M) * (1.914602 - t * 0.004817) + s(2 * M) * (0.019993 - 0.000101 * t) + s(3 * M) * 0.000289,
      om = 125.04 - 1934.136 * t,
      la = L + C - 0.00569 - 0.00478 * s(om),
      ob0 = 23.439291 - t * 0.0130042 + 0.00256 * c(om),
      de = Math.asin(s(ob0) * s(la)),
      y = Math.tan(rad(ob0 / 2)) ** 2,
      eq = ((4 * 180) / PI) * (y * s(2 * L) - 2 * e * s(M) + 4 * e * y * s(M) * c(2 * L) - 0.5 * y * y * s(4 * L) - 1.25 * e * e * s(2 * M)),
      ha = rad(((((h * 60 + eq + 4 * LON - 60 * HUS) % 1440) + 1440) % 1440) / 4 - 180),
      f = rad(LAT),
      al = Math.asin(Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(ha)),
      az = Math.atan2(-Math.cos(de) * Math.sin(ha), Math.sin(de) * Math.cos(f) - Math.cos(de) * Math.sin(f) * Math.cos(ha))
    const D0 = (al * 180) / PI,
      re = D0 > 85 ? 0 : D0 > 5 ? (58.1 / Math.tan(al) - 0.07 / Math.tan(al) ** 3) / 3600 : D0 > -0.575 ? (1735 + D0 * (-518.2 + D0 * (103.4 + D0 * (-12.79 + D0 * 0.711)))) / 3600 : 0
    return { az: ((az * 180) / PI + 360) % 360, al: D0 + re }
  }
  const rumbo = (a) => ["norte", "noreste", "este", "sudeste", "sur", "sudoeste", "oeste", "noroeste"][Math.round(a / 45) % 8]
  function ponSol() {
    if (!sol) return
    const p = solPos(SO.d, SO.h),
      v = p.al > 0.5,
      a = rad(p.az),
      l = rad(Math.max(0.5, p.al)),
      on = SO.on && v,
      mq = maqA(),
      c = sol.shadow.camera,
      D = 420,
      far = p.al < 16 ? 2600 : 1000
    sol.position.set(Math.sin(a) * Math.cos(l) * D, Math.sin(l) * D, -Math.cos(a) * Math.cos(l) * D)
    Object.assign(c, { left: -205, right: 205, top: 205, bottom: -205, near: 10, far })
    c.updateProjectionMatrix()
    sol.shadow.bias = -(0.12 + 0.24 * Math.min(5, 1 / Math.tan(l))) / (far - 10)
    sol.castShadow = on
    sol.intensity = mq ? (v && SO.on ? (0.6 * SO.i) / Math.max(0.3, Math.sin(l)) : 0.12) : 1e-4
    for (const x of esce.children) if (x.isAmbientLight && mq) x.intensity = 1 - 0.6 * (SO.on && v ? SO.i : 0.2)
    if (piso) piso.children[1].material.opacity = Math.min(0.8, 0.56 * SO.i)
    R3.shadowMap.needsUpdate = true
  }
  // en rayos X las masas también dan sombra, solo sobre el piso
  const maq0 = maqueta
  maqueta = function () {
    maq0()
    if (!esce || !R3 || !gr || !esce.userData.l) return
    creaSol()
    const mq = maqA()
    if (!mq && esc3 && zEx && SO.on && vm2()) {
      R3.shadowMap.enabled = true
      sol.visible = piso.visible = true
      piso.children[0].visible = false
      const ot = true
      for (const m of gr.children) if (m.isMesh && (m.userData.p || (m.userData.x && !SUELO.includes(m.userData.x)) || m.userData.y) && !m.userData.tapa && ot) m.castShadow = true
      ubicaPiso()
    } else if (!mq) sol.visible = piso.visible = false
    if (mq && piso) piso.children[0].visible = true
    ponSol()
    bruj()
  }
  const vm2 = () => cv == null || vm !== "2"
  function ubicaPiso() {
    const cp = cA() && cx && cx.pl
    if (cp) {
      const f = cx.f || 5000,
        q = deCU(cx, cx.L / 2, f / 2)
      piso.position.set(q[0], 0, q[1])
      piso.rotation.y = Math.atan2(cx.d[0], cx.d[1])
      piso.scale.set(1, 1, f / 5000)
    } else {
      piso.position.set(0, 0, 0)
      piso.rotation.y = 0
      piso.scale.set(1, 1, 1)
    }
  }
  // sombra en planta: proyección de cada volumen sobre el piso, unida en una sola mancha
  let ssK = "",
    exS = {}
  function pintaS() {
    const g = $("ss")
    if (!g) return
    const p = SO.on && SO.pl && !esc3 && !esN && !CA.sd && esA() === "M" ? solPos(SO.d, SO.h) : null
    if (!p || p.al < 3) {
      if (ssK) {
        g.innerHTML = ""
        ssK = ""
      }
      return
    }
    const ex = exiV(),
      K = JSON.stringify([P, H, Y, SO.d, SO.h, SO.i, ex, X])
    if (K === ssK) return
    ssK = K
    const k = 1 / Math.tan(rad(p.al)),
      sx = -Math.sin(rad(p.az)) * k,
      sy = Math.cos(rad(p.az)) * k,
      o = [],
      f = (v) => v.toFixed(1),
      po = (q) => {
        let a = 0
        for (let i = 0; i < q.length; i++) {
          const u = q[i],
            w = q[(i + 1) % q.length]
          a += u[0] * w[1] - w[0] * u[1]
        }
        if (Math.abs(a) < 0.02) return
        if (a < 0) q.reverse()
        o.push("M" + q.map((u) => f(u[0]) + " " + f(u[1])).join("L") + "Z")
      },
      so = (u, h) => [u[0] + sx * Math.max(0, h), u[1] + sy * Math.max(0, h)],
      vol3 = (q, lo, hi) => {
        const a = q.map((u) => so(u, lo(u))),
          b = q.map((u) => so(u, hi(u)))
        for (let i = 0; i < q.length; i++) {
          const j = (i + 1) % q.length
          po([a[i], a[j], b[j]])
          po([a[i], b[j], b[i]])
        }
        po(b)
        po(a)
      }
    for (const m of P) {
      if (m.e === CANCHA) continue
      const q = cir3(m),
        t = perfil(m, q),
        z = cota(lp(m)) + dzP(m)
      if (z + t.b <= 0.05) continue
      vol3(
        q,
        (u) => z + t.lo(u[0], u[1]),
        (u) => z + t.hi(u[0], u[1]),
      )
    }
    for (const y of Y)
      if (SI[y.t].q) {
        const q = conE(ent(y.k)),
          z = dzP(y)
        vol3(
          q,
          () => cota(y.a) + z,
          () => cota(y.b) + 3.2 + z,
        )
      }
    if (ex) {
      const kk = p.az.toFixed(2) + p.al.toFixed(2) + JSON.stringify(X)
      if (exS.k !== kk) {
        const n = o.length,
          sv = [Math.sin(rad(p.az)) * Math.cos(rad(p.al)), -Math.cos(rad(p.az)) * Math.cos(rad(p.al)), Math.sin(rad(p.al))]
        for (const b in EX.b) {
          if (SUELO.includes(b) || est(b) === "d" || !mod(b)) continue
          const m = mod(b),
            v = b64(m.v),
            ix = b64(m.i),
            q = (j) => [(v[j * 3] + m.o[0]) / 100, (v[j * 3 + 1] + m.o[1]) / 100, (v[j * 3 + 2] + m.o[2]) / 100]
          for (let i = 0; i < ix.length; i += 3) {
            const [A0, B0, C0] = [q(ix[i]), q(ix[i + 1]), q(ix[i + 2])],
              a = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]],
              c = [C0[0] - A0[0], C0[1] - A0[1], C0[2] - A0[2]],
              n0 = (a[1] * c[2] - a[2] * c[1]) * sv[0] + (a[2] * c[0] - a[0] * c[2]) * sv[1] + (a[0] * c[1] - a[1] * c[0]) * sv[2]
            if (n0 <= 0) continue
            po([A0, B0, C0].map((u) => so(u, u[2])))
          }
        }
        exS = { k: kk, o: o.splice(n) }
      }
      o.push(...exS.o)
    }
    g.innerHTML = o.length ? `<path d="${o.join("")}" fill="#0a0c18" fill-opacity="${(0.5 * SO.i + 0.04).toFixed(2)}" fill-rule="nonzero"/>` : ""
  }
  const piS = pinta
  pinta = function () {
    piS()
    pintaS()
    pintaOb()
  }
  // ===== cámaras: peatonal (t3 'p') y aérea (t3 'a')
  let t3 = "a",
    pe = null,
    esK = null,
    mini = (() => {
      try {
        return JSON.parse(localStorage.getItem("mesa-min")) || {}
      } catch (e) {
        return {}
      }
    })()
  const esPe = () => esc3 && cv == null && t3 === "p",
    guaC = () => {
      UI.c3 = C3
      UI.so = SO
      guardaUI()
    }
  const estiV = () => (cv == null && t3 === "p" ? (UI.mqp === undefined ? true : UI.mqp) : UI.mq === 2 ? 2 : !!UI.mq),
    maqB = () => estiV() !== false
  const marcoE = () => {
      const a = C3.as.split(":").map(Number)
      if (a.length < 2) return null
      const r = a[0] / a[1],
        m = W > 700 ? 24 : 8,
        w = Math.min(W - 2 * m, (A - 2 * m) * r)
      return { w, h: w / r, x: (W - w) / 2, y: (A - w / r) / 2 }
    },
    tanV = (f) => {
      const m = marcoE(),
        w = m ? Math.min(m.w, m.h * 1.5) : Math.min(W, 1.5 * A)
      return ((A / w) * 18) / f
    },
    focA = () => (t3 === "p" && cv == null ? C3.fp : C3.fa)
  function camPe() {
    if (!camP) camP = cam3
    cam3 = camP
    const t = tanV(C3.fp),
      y = pe.h + C3.o,
      cp = Math.cos(pe.p),
      d = [Math.sin(pe.a), -Math.cos(pe.a)],
      dos = C3.pf === "2"
    cam3.fov = Math.min(150, (2 * Math.atan(t) * 180) / PI)
    cam3.near = 0.15
    cam3.far = 2600
    cam3.aspect = W / A
    cam3.position.set(pe.x, y, pe.z)
    cam3.up.set(0, 1, 0)
    cam3.lookAt(pe.x + d[0] * (dos ? 1 : cp), y + (dos ? 0 : Math.sin(pe.p)), pe.z + d[1] * (dos ? 1 : cp))
    cam3.updateProjectionMatrix()
    if (dos) {
      cam3.projectionMatrix.elements[9] += Math.tan(pe.p) / Math.tan(rad(cam3.fov / 2))
      cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert()
    }
    cam3.updateMatrixWorld()
  }
  function camAe() {
    if (!camP) camP = cam3
    ob.e = Math.max(ob.e, bajo3())
    const o = ob,
      t = tanV(C3.fa),
      v = [Math.sin(o.a) * Math.cos(o.e), Math.sin(o.e), Math.cos(o.a) * Math.cos(o.e)]
    if (C3.ax) {
      if (!camO) camO = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
      cam3 = camO
      const h = o.d * t,
        w = (h * W) / A
      Object.assign(cam3, { left: -w, right: w, top: h, bottom: -h, near: 1, far: 5000 })
      cam3.position.set(o.x + v[0] * 1800, o.y + v[1] * 1800, o.z + v[2] * 1800)
    } else {
      cam3 = camP
      cam3.fov = (2 * Math.atan(t) * 180) / PI
      cam3.near = Math.max(0.1, Math.min(1, o.d / 80))
      cam3.far = 6000
      cam3.aspect = W / A
      cam3.position.set(o.x + v[0] * o.d, o.y + v[1] * o.d, o.z + v[2] * o.d)
    }
    cam3.lookAt(o.x, o.y, o.z)
    cam3.updateProjectionMatrix()
    cam3.updateMatrixWorld()
  }
  function cuadroE() {
    if (esPe()) {
      if (!pe) peIni()
      camPe()
    } else camAe()
    escGz()
    if (!cm) R3.render(esce, cam3)
    else dosM()
    bruj()
  }
  // el piso del observador: la superficie más alta que tenga debajo
  let pisoV = []
  const rayP = (x, y, z) => {
    const r = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(0, -1, 0), 0, 200),
      l = gr ? gr.children.filter((m) => m.isMesh && m.visible && !m.userData.tapa && (m.userData.p || m.userData.x || m.userData.y)) : [],
      h = r.intersectObjects(l)[0]
    return h ? Math.max(0, h.point.y) : 0
  }
  function peIni() {
    pe = { x: -166, z: 74, h: 0, a: Math.atan2(150, 82), p: 0.05 }
  }
  function camina(ad, la, su = 0) {
    if (!pe) return
    esK = null
    if (su) {
      pe.v = 1
      pe.h = Math.max(-20, Math.min(120, pe.h + su))
    }
    const x = pe.x + Math.sin(pe.a) * ad + Math.cos(pe.a) * la,
      z = pe.z - Math.cos(pe.a) * ad + Math.sin(pe.a) * la
    pe.x = Math.max(-900, Math.min(900, x))
    pe.z = Math.max(-900, Math.min(900, z))
    if (!pe.v) pe.h = rayP(pe.x, pe.h + 0.95, pe.z)
    dib3()
    lisE3()
  }
  const mirar = (x, y) => {
    const k = (tanV(C3.fp) * 2) / A
    pe.a -= x * k
    pe.p = Math.max(-1.25, Math.min(1.25, pe.p + y * k))
    if (C3.pf === "2") pe.p = Math.max(-0.75, Math.min(0.75, pe.p))
    if (Math.abs(x) + Math.abs(y) > 0) esK = null
    dib3()
  }
  function encara(x, z, h) {
    pe.a = Math.atan2(x - pe.x, -(z - pe.z))
    pe.p = Math.max(-0.7, Math.min(0.7, Math.atan2(h - pe.h - C3.o, Math.hypot(x - pe.x, z - pe.z) || 1)))
    dib3()
  }
  let vuP = 0
  function vaA(x, z, h, g, pp = -0.08) {
    const o = { ...pe },
      t0 = performance.now()
    cancelAnimationFrame(vuP)
    esK = null
    delete pe.v
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 450),
        s = k * k * (3 - 2 * k)
      pe.x = o.x + (x - o.x) * s
      pe.z = o.z + (z - o.z) * s
      pe.h = o.h + (h - o.h) * s
      if (g != null) {
        pe.a = o.a + rad(nA(((g - o.a) * 180) / PI)) * s
        pe.p = o.p + (pp - o.p) * s
      }
      dib3()
      if (k < 1) vuP = requestAnimationFrame(f)
      else lisE3()
    }
    vuP = requestAnimationFrame(f)
  }
  {
    const D3 = $("tresd"),
      q = new Map()
    let mo = 0,
      di = 0,
      ul = 0,
      ux = 0,
      uy = 0
    const co = (e) => {
        e.stopImmediatePropagation()
        e.preventDefault()
      },
      lo = (e) => {
        const b = D3.getBoundingClientRect()
        return [e.clientX - b.left, e.clientY - b.top]
      }
    D3.addEventListener(
      "pointerdown",
      (e) => {
        if (!esPe() || mv || gd) return
        co(e)
        cancelAnimationFrame(vuP)
        D3.setPointerCapture(e.pointerId)
        q.set(e.pointerId, lo(e))
        mo = 0
        di = 0
      },
      true,
    )
    D3.addEventListener(
      "pointermove",
      (e) => {
        if (!esPe() || !q.has(e.pointerId) || gd) return
        co(e)
        const a = q.get(e.pointerId),
          b = lo(e)
        q.set(e.pointerId, b)
        mo += Math.hypot(b[0] - a[0], b[1] - a[1])
        if (q.size === 2) {
          const [m, n] = [...q.values()],
            d = Math.hypot(m[0] - n[0], m[1] - n[1])
          if (di) camina((d - di) * 0.06, 0)
          di = d
          return
        }
        if (mo < 4) return
        if (e.shiftKey || e.buttons === 2) camina((b[1] - a[1]) * 0.05, -(b[0] - a[0]) * 0.05)
        else mirar(b[0] - a[0], b[1] - a[1])
      },
      true,
    )
    const fi = (e) => {
      if (!q.has(e.pointerId)) return
      q.delete(e.pointerId)
      if (!esPe()) return
      co(e)
      di = 0
      if (q.size || mo >= 6 || e.type !== "pointerup" || e.button) return
      const t = performance.now(),
        b = lo(e)
      if (t - ul < 380 && Math.hypot(b[0] - ux, b[1] - uy) < 24) {
        ul = 0
        const r = rayo(e),
          l = gr.children.filter((m) => m.isMesh && m.visible && !m.userData.tapa && (m.userData.p || m.userData.x || m.userData.y)),
          h = r.intersectObjects(l)[0],
          g = enPl(r, 0)
        let x,
          z,
          y = 0,
          gi = null
        if (h && (!g || h.distance < r.ray.origin.distanceTo(new T.Vector3(g[0], 0, g[1])))) {
          x = h.point.x
          z = h.point.z
          y = rayP(x, h.point.y + 0.6, z)
          if (h.object.userData.p && h.face) {
            const n = h.face.normal.clone()
            if (n.y < 0) n.negate()
            if (n.y > 0.3 && Math.hypot(n.x, n.z) > 0.15) gi = Math.atan2(n.x, -n.z)
          }
        } else if (g && Math.hypot(g[0] - pe.x, g[1] - pe.z) < 600) {
          ;[x, z] = g
        } else return
        if (sel || si || xb) elegir(null)
        arma3()
        return vaA(x, z, y, gi)
      }
      ul = t
      ux = b[0]
      uy = b[1]
      toca3(e)
    }
    D3.addEventListener("pointerup", fi, true)
    D3.addEventListener("pointercancel", fi, true)
    D3.addEventListener(
      "wheel",
      (e) => {
        if (!esPe()) return
        co(e)
        camina(-e.deltaY * 0.018, 0)
      },
      { capture: true, passive: false },
    )
    const T0 = new Set()
    let ra = 0,
      tu = 0
    const paso = (t) => {
      ra = 0
      if (!T0.size || !esPe()) return T0.clear()
      const d = Math.min(0.05, (t - tu) / 1000 || 0.016)
      tu = t
      const v = (T0.has("shift") ? 14 : 4.5) * d,
        h = (k) => (T0.has(k) ? 1 : 0),
        ad = h("w") + h("arrowup") - h("s") - h("arrowdown"),
        la = h("d") + h("arrowright") - h("a") - h("arrowleft"),
        su = h("e") - h("q")
      if (ad || la || su) camina(ad * v, la * v, su * v * 0.6)
      ra = requestAnimationFrame(paso)
    }
    addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase()
      if (
        !esPe() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) ||
        document.querySelector("dialog[open]") ||
        !["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k)
      )
        return
      if (k !== "shift") e.preventDefault()
      T0.add(k)
      if (!ra) {
        tu = performance.now()
        ra = requestAnimationFrame(paso)
      }
    })
    addEventListener("keyup", (e) => T0.delete(e.key.toLowerCase()))
    addEventListener("blur", () => T0.clear())
  }
  // ===== entrar a cada vista
  async function abre3(t) {
    finDib()
    cancelAnimationFrame(vuP)
    const de = cv != null
    t3 = t
    esK = null
    if (!pe) peIni()
    if (de) cierraC()
    if (!esc3) await treD()
    if (!esc3) return
    if (t === "p") {
      if (!pe) peIni()
      if ($("rs").value !== "0") $("rs").value = 0
    }
    document.body.classList.toggle("pea", t === "p")
    document.body.classList.add("en3")
    marcaD()
    lisE3()
    panelK()
    pinta()
    arma3()
    ficha()
  }
  $("d3").onclick = () => {
    if (esc3 && cv == null && t3 === "a") return
    abre3("a")
  }
  $("dp").onclick = () => {
    if (esPe()) return
    abre3("p")
  }
  const dosE = dos
  dos = function () {
    document.body.classList.remove("pea", "en3")
    dosE()
    lisE3()
    panelK()
    bruj()
  }
  $("d2").onclick = () => dos()
  const abC = abreC
  abreC = async function (k, m) {
    document.body.classList.remove("pea")
    await abC(k, m)
    document.body.classList.toggle("en3", cv == null && esc3)
    lisE3()
    panelK()
  }
  // ===== escenas: cámara, sol y forma de verse, guardadas con la alternativa
  let datE = () => ({
    t: t3,
    c:
      t3 === "p"
        ? { x: r2(pe.x), z: r2(pe.z), h: r2(pe.h), a: Math.round(pe.a * 1e4) / 1e4, p: Math.round(pe.p * 1e4) / 1e4, ...(pe.v ? { v: 1 } : {}), f: C3.fp, o: C3.o, pf: C3.pf }
        : { x: r2(ob.x), y: r2(ob.y), z: r2(ob.z), a: Math.round(ob.a * 1e4) / 1e4, e: Math.round(ob.e * 1e4) / 1e4, d: r2(ob.d), f: C3.fa, ax: C3.ax ? 1 : 0 },
    as: C3.as,
    s: [SO.on ? 1 : 0, SO.d, SO.h, SO.i],
    q: +estiV(),
    x: CA.exi ? 1 : 0,
  })
  async function abreE(k) {
    const e = ES3.find((x) => x.k === k)
    if (!e) return
    const c = e.c
    C3.as = e.as || ""
    ;[SO.on, SO.d, SO.h, SO.i] = [!!e.s[0], e.s[1], e.s[2], e.s[3]]
    CA.exi = !!e.x
    if (e.t === "p") {
      pe = { x: c.x, z: c.z, h: c.h, a: c.a, p: c.p, ...(c.v ? { v: 1 } : {}) }
      Object.assign(C3, { fp: c.f, o: c.o, pf: c.pf })
      UI.mqp = e.q === 2 ? 2 : !!e.q
    } else {
      Object.assign(ob, { x: c.x, y: c.y, z: c.z, a: c.a, e: c.e, d: c.d })
      C3.fa = c.f
      C3.ax = !!c.ax
      UI.mq = e.q === 2 ? 2 : !!e.q
    }
    guaC()
    await abre3(e.t)
    esK = k
    lisE3()
    requestAnimationFrame(() => requestAnimationFrame(() => miniE(k)))
  }
  function miniE(k) {
    try {
      const w = 136,
        h = 80,
        c = document.createElement("canvas")
      c.width = w
      c.height = h
      const s = gz && gz.visible
      if (gz) gz.visible = false
      cuadro3()
      const d = R3.domElement,
        r = w / h,
        m = Math.min(d.width, d.height * r)
      c.getContext("2d").drawImage(d, (d.width - m) / 2, (d.height - m / r) / 2, m, m / r, 0, 0, w, h)
      if (gz) gz.visible = s
      dib3()
      mini[k] = c.toDataURL("image/jpeg", 0.6)
      const v = new Set(ES3.map((x) => String(x.k)))
      for (const q in mini) if (!v.has(q)) delete mini[q]
      localStorage.setItem("mesa-min", JSON.stringify(mini))
      lisE3()
    } catch (e) {}
  }
  function guardaE() {
    marca()
    const b = t3 === "p" ? "Peatonal" : "Aérea"
    let i = 1
    while (ES3.some((x) => x.n === b + " " + i)) i++
    const e = { k: seq++, n: b + " " + i, ...datE() }
    ES3.push(e)
    cambio()
    esK = e.k
    miniE(e.k)
    lisE3()
    avisar("Escena guardada: " + e.n + ".")
  }
  let nomE = null
  function lisE3() {
    const b = $("esn"),
      on = esc3 && cv == null
    b.hidden = !on
    if (!on) return
    const ed = modo === "ed",
      L = ES3.filter((e) => e.t === t3),
      pt = t3 === "p"
    let h = `<div class="seg">${(pt
      ? [
          ["2", "2 puntos de fuga"],
          ["g", "General"],
        ]
      : [
          ["p", "Perspectiva"],
          ["x", "Axonométrica"],
        ]
    )
      .map(([k, n]) => {
        const s = pt ? C3.pf === k : C3.ax === (k === "x")
        return `<button data-pr="${k}" class="${s ? "on" : ""}" aria-pressed="${s}">${n}</button>`
      })
      .join("")}</div>`
    if (!pt && C3.ax)
      h += `<div class="fc dir" role="group" aria-label="Desde dónde se mira">${[
        ["no", "NO", 225],
        ["ne", "NE", 135],
        ["se", "SE", 45],
        ["so", "SO", -45],
      ]
        .map(([k, n, a]) => `<button data-di="${a}" title="Isométrica desde el ${rumbo({ no: 315, ne: 45, se: 135, so: 225 }[k])}">${n}</button>`)
        .join("")}<button data-di="t" title="Desde arriba">Arriba</button></div>`
    h += `<button data-cam class="pn${kp === "c" ? " ab" : ""}" aria-expanded="${kp === "c"}" aria-controls="ajk"><span>Cámara</span><i></i></button>`
    h += `<button data-pn="1" class="pn${UI.pn ? "" : " ab"}" aria-expanded="${!UI.pn}"><span>${UI.pn ? `Escenas (${L.length})` : "Ocultar escenas"}</span><i></i></button>`
    if (!UI.pn) {
      h += `<div class="el">${L.map((e) => {
        const o = e.k === esK
        return `<div class="es${o ? " on" : ""}"><button data-ek="${e.k}" aria-current="${o}">${mini[e.k] ? `<img alt="" src="${mini[e.k]}">` : '<span class="sm0"></span>'}<b>${esc(e.n)}</b></button>${o && ed ? (nomE === e.k ? `<div class="fc"><input id="eI" maxlength="40" aria-label="Nombre" value="${esc(e.n)}"><button data-eo="${e.k}">Listo</button></div>` : `<div class="fc"><button data-er="${e.k}">Renombrar</button><button data-eb="${e.k}">Borrar</button></div>`) : ""}</div>`
      }).join("")}</div>`
    }
    if (ed)
      h += `<div class="fc"><button id="eG">${ulE && ES3.some((e) => e.k === ulE && e.t === t3) && esK == null ? "Nueva escena" : "Guardar escena"}</button>${ulE && ES3.some((e) => e.k === ulE && e.t === t3) && esK == null ? '<button id="eA">Actualizar</button>' : ""}</div>`
    if (pt && ed) h += '<div class="fc"><button id="eU">Ubicar en planta</button></div>'
    if (h !== b._h) {
      b._h = h
      b.innerHTML = h
    }
    if (esK != null) ulE = esK
  }
  let ulE = null
  $("esn").onclick = async (e) => {
    const b = e.target.closest("button")
    if (!b) return
    const d = b.dataset
    if (d.pr) {
      esK = null
      if (t3 === "p") {
        C3.pf = d.pr
        if (d.pr === "2") pe.p = Math.max(-0.75, Math.min(0.75, pe.p))
      } else C3.ax = d.pr === "x"
      guaC()
      lisE3()
      panelK()
      return dib3()
    }
    if (d.di) {
      esK = null
      if (d.di === "t") {
        ob.e = 1.5707
        ob.a = 0
      } else {
        ob.a = rad(+d.di)
        ob.e = Math.atan(Math.SQRT1_2)
      }
      return dib3()
    }
    if (d.pn) {
      UI.pn = !UI.pn
      guardaUI()
      pisos()
      return lisE3()
    }
    if (d.ek) return abreE(+d.ek)
    if (b.id === "eG") return guardaE()
    if (b.id === "eU") return empezar({ ob: 1 })
    if (b.id === "eA") {
      const x = ES3.find((q) => q.k === ulE)
      marca()
      Object.assign(x, datE())
      cambio()
      esK = x.k
      miniE(x.k)
      lisE3()
      return avisar("Escena actualizada.")
    }
    if (d.er) {
      nomE = +d.er
      lisE3()
      $("eI").focus()
      $("eI").select()
      $("eI").onkeydown = (k) => {
        if (k.key === "Enter") $("esn").querySelector("[data-eo]").click()
      }
      return
    }
    if (d.eo) {
      const v = $("eI").value.trim(),
        x = ES3.find((q) => q.k === +d.eo)
      nomE = null
      if (v && v !== x.n) {
        marca()
        x.n = v
        cambio()
      }
      return lisE3()
    }
    if (d.eb) {
      const x = ES3.find((q) => q.k === +d.eb)
      if (!(await preguntar(`¿Borrar la escena “${x.n}”?`, "Lo podés deshacer."))) return
      marca()
      ES3 = ES3.filter((q) => q !== x)
      esK = ulE = null
      cambio()
      lisE3()
      avisar("Escena borrada.")
    }
  }
  const cambE = cambio
  cambio = function () {
    if (esK != null && !ES3.some((e) => e.k === esK)) esK = null
    cambE()
    lisE3()
  }
  // ===== ubicar al observador en planta: dónde se para y hacia dónde mira
  const barO = barra
  barra = function () {
    if (!dib || !dib.ob) return barO()
    const n = dib.p.length
    $("dib").hidden = false
    $("dib").innerHTML = `<span>${n ? "Tocá hacia dónde mira." : "Tocá dónde se para el observador."}</span>${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    if ($("dU"))
      $("dU").onclick = () => {
        dib.p.pop()
        barra()
        redib()
      }
    $("dC").onclick = () => {
      finDib()
      abre3("p")
    }
  }
  const punO = punto
  punto = function (m) {
    if (!dib || !dib.ob) return punO(m)
    if (!dib.p.length) {
      dib.p.push([m[0], m[1]])
      barra()
      return redib()
    }
    const a = dib.p[0]
    if (Math.hypot(m[0] - a[0], m[1] - a[1]) < 1) return
    const z = cota(nl) > 0 ? cota(nl) + 3 : 0.9
    finDib()
    pe = { x: a[0], z: a[1], h: 0, a: Math.atan2(m[0] - a[0], -(m[1] - a[1])), p: 0.04 }
    abre3("p").then(() => {
      if (!esPe()) return
      pe.h = rayP(pe.x, z, pe.z)
      dib3()
    })
  }
  const conoO = (x, y, a, on, z, n) => {
    const R = 34 / z,
      m = Math.atan(18 / (n || 24)),
      p = (s) => [x + Math.sin(a + s) * R, y - Math.cos(a + s) * R],
      q = p(-m),
      r = p(m),
      c = on ? "var(--red)" : "var(--ink)"
    return `<path d="M${x} ${y}L${q}A${R} ${R} 0 0 1 ${r}Z" style="fill:${c};stroke:${c}" fill-opacity=".16" stroke-width="1.5" ${NV}/><circle cx="${x}" cy="${y}" r="${6 / z}" style="fill:${c};stroke:var(--bg)" stroke-width="2" ${NV}/>`
  }
  function pintaOb() {
    const g = $("oj"),
      z = V.z
    if (!g) return
    if (dib && dib.ob && dib.p.length && dib.c) {
      const a = dib.p[0],
        c = dib.c
      $("hd").innerHTML = conoO(a[0], a[1], Math.atan2(c[0] - a[0], -(c[1] - a[1])), true, z, C3.fp)
    }
    if (esc3 || esN || CA.sd || !CA.cor || esA() !== "M") {
      g.innerHTML = ""
      return
    }
    g.innerHTML = ES3.filter((e) => e.t === "p")
      .map(
        (e) =>
          `<g data-oj="${e.k}" style="cursor:pointer"><title>${esc(e.n)}</title>${conoO(e.c.x, e.c.z, e.c.a, false, z, e.c.f)}<text transform="translate(${e.c.x} ${e.c.z + 20 / z})" font-size="${12 / z}" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:${3.5 / z}">${esc(e.n)}</text></g>`,
      )
      .join("")
  }
  $("svg").addEventListener(
    "pointerdown",
    (e) => {
      if (dib || e.button || mv || e.shiftKey || pt.size) return
      const g = e.target.closest("[data-oj]")
      if (!g) return
      e.stopImmediatePropagation()
      e.preventDefault()
      abreE(+g.dataset.oj)
    },
    true,
  )
  // ===== panel de cámara y de sol
  let kp = ""
  function panelK() {
    const b = $("ajk")
    if (kp === "c" && (!esc3 || (cv != null && vm === "2"))) kp = ""
    $("ajk").classList.toggle("sol", kp === "s")
    $("ajk").classList.toggle("cam", kp === "c")
    document.querySelectorAll("[data-cam]").forEach((x) => {
      x.ariaExpanded = String(kp === "c")
      x.classList.toggle("ab", kp === "c")
    })
    $("bru").ariaExpanded = kp === "s"
    $("bL").classList.toggle("on", kp === "s")
    $("bL").ariaExpanded = kp === "s"
    b.hidden = !kp
    if (!kp) return
    const ra = (i, t, v, a, z, s, x) => `<label for="${i}"><span>${t}<b id="${i}v">${x}</b></span><input type="range" id="${i}" min="${a}" max="${z}" step="${s}" value="${v}"></label>`,
      cab = (t) => `<div class="ti"><h2>${t}</h2><button id="kx" aria-label="Cerrar">×</button></div>`
    if (kp === "c") {
      const pt = t3 === "p" && cv == null,
        fo = pt ? "fp" : cv != null && vm === "p" ? "fc" : "fa",
        vf = C3[fo] || Math.round(((A / Math.min(W, 1.5 * A)) * 18) / Math.tan(rad(25))),
        an = (f) => Math.round((2 * Math.atan(18 / f) * 180) / PI)
      b.innerHTML =
        cab("Cámara") +
        (pt ? ra("ko", "Altura del ojo", C3.o, 0.4, 3, 0.05, n2(C3.o) + " m") : "") +
        (fo === "fa" && C3.ax ? "" : ra("kd", "Distancia focal", vf, 10, 120, 1, `${vf} mm, ${an(vf)}°`)) +
        (cv != null ? "" : `<label for="ke"><span>Encuadre</span><select id="ke">${[
          ["", "Libre"],
          ["16:9", "16:9"],
          ["3:2", "3:2"],
          ["4:3", "4:3"],
          ["1:1", "Cuadrado"],
          ["9:16", "9:16 vertical"],
        ]
          .map(([k, n]) => `<option value="${k}" ${C3.as === k ? "selected" : ""}>${n}</option>`)
          .join(
            "",
          )}</select></label>`) + `${pt ? `<p class="s">${matchMedia("(pointer:coarse)").matches ? "Arrastrá para mirar. Dos toques en un lugar te llevan ahí. Separá dos dedos para avanzar." : "Arrastrá para mirar. Doble clic en un lugar te lleva ahí, también arriba de una bandeja. W A S D o las flechas para caminar, Shift más rápido, Q y E para bajar y subir."}</p>` : ""}`
      if ($("ko"))
        $("ko").oninput = (e) => {
          C3.o = +e.target.value
          $("kov").textContent = n2(C3.o) + " m"
          esK = null
          dib3()
        }
      if ($("kd"))
        $("kd").oninput = (e) => {
          const v = +e.target.value
          C3[fo] = v
          $("kdv").textContent = `${v} mm, ${an(v)}°`
          esK = null
          dib3()
        }
      if ($("ke")) $("ke").onchange = (e) => {
        C3.as = e.target.value
        esK = null
        guaC()
        dib3()
        lisE3()
      }
    } else {
      const tx = () => {
        const p = solPos(SO.d, SO.h)
        return p.al < 0.5 ? "El sol está bajo el horizonte: no hay sombra." : `Sol a ${Math.round(p.al)}° de altura, desde el ${rumbo(p.az)} (${Math.round(p.az)}° desde el norte).`
      }
      b.innerHTML =
        cab("Sol y sombras") +
        `<label class="sd" for="ks">Sombras<input type="checkbox" role="switch" id="ks" ${SO.on ? "checked" : ""}></label>` +
        ra("kh", "Hora", SO.h, 5, 21, 1 / 12, horT(SO.h)) +
        ra("kf2", "Fecha", SO.d, 1, 365, 1, fecT(SO.d)) +
        `<div class="fc">${[
          [355, "21 dic"],
          [80, "21 mar"],
          [172, "21 jun"],
          [0, "Ahora"],
        ]
          .map(([v, n]) => `<button data-fd="${v}">${n}</button>`)
          .join("")}</div>` +
        ra("ki", "Intensidad", Math.round(SO.i * 100), 0, 100, 1, Math.round(SO.i * 100) + " %") +
        `<label class="sd" for="kl">Mostrar en planta<input type="checkbox" role="switch" id="kl" ${SO.pl ? "checked" : ""}></label><p class="s" id="kt" aria-live="polite">${tx()}</p><p class="s">Santa Fe, 31,63° S y 60,72° O. Hora oficial argentina.</p>`
      const ya = () => {
          esK = null
          $("khv").textContent = horT(SO.h)
          $("kf2v").textContent = fecT(SO.d)
          $("kiv").textContent = Math.round(SO.i * 100) + " %"
          $("kt").textContent = tx()
          if (esc3) {
            ponSol()
            dib3()
            bruj()
          } else redib()
          bruj()
        },
        g = () => {
          guaC()
          lisE3()
        }
      $("kh").oninput = (e) => {
        SO.h = +e.target.value
        ya()
      }
      $("kf2").oninput = (e) => {
        SO.d = +e.target.value
        ya()
      }
      $("ki").oninput = (e) => {
        SO.i = +e.target.value / 100
        ya()
      }
      for (const i of ["kh", "kf2", "ki"]) $(i).onchange = g
      $("ks").onchange = (e) => {
        SO.on = e.target.checked
        if (esc3) arma3()
        ya()
        g()
      }
      $("kl").onchange = (e) => {
        SO.pl = e.target.checked
        ssK = " "
        ya()
        g()
      }
      b.querySelectorAll("[data-fd]").forEach(
        (x) =>
          (x.onclick = () => {
            const v = +x.dataset.fd
            if (v) SO.d = v
            else {
              const u = new Date(Date.now() + HUS * 36e5)
              SO.d = Math.min(365, DM.slice(0, u.getUTCMonth()).reduce((a, c) => a + c, 0) + u.getUTCDate())
              SO.h = Math.max(5, Math.min(21, u.getUTCHours() + Math.round(u.getUTCMinutes() / 5) / 12))
            }
            $("kh").value = SO.h
            $("kf2").value = SO.d
            ya()
            g()
          }),
      )
    }
    if ($("ko")) $("ko").onchange = guaC
    if ($("kd")) $("kd").onchange = guaC
    $("kx").onclick = () => {
      kp = ""
      panelK()
    }
  }
  $("bL").onclick = () => {
    kp = kp === "s" ? "" : "s"
    cieCa()
    panelK()
  }
  // la cámara se abre al lado de la lista de puntos de vista
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-cam]")) return
    kp = kp === "c" ? "" : "c"
    panelK()
  })
  $("vX").addEventListener("click", () => {
    if (!$("capas").hidden && kp && innerWidth <= 820) {
      kp = ""
      panelK()
    }
  })
  // ===== norte y sol, siempre a la vista; y recuadro del encuadre
  function bruj() {
    const b = $("bru"),
      m = esc3 && cv == null ? marcoE() : null,
      q = $("enc")
    if (m) {
      q.hidden = false
      Object.assign(q.style, { left: m.x + "px", top: m.y + "px", width: m.w + "px", height: m.h + "px" })
    } else q.hidden = true
    if (enC() && esc3) {
      b.hidden = true
      return
    }
    b.hidden = false
    let g = rv
    if (esc3) g = esPe() ? (-pe.a * 180) / PI : (ob.a * 180) / PI
    const p = solPos(SO.d, SO.h),
      v = SO.on && p.al > 0.5,
      r = 17 * Math.cos(rad(Math.max(0, p.al))),
      a = rad(p.az + g),
      h = `<circle r="21"/><g transform="rotate(${g.toFixed(1)})"><path d="M0 -15L5 0H-5Z" class="n"/><path d="M0 15L5 0H-5Z"/><text y="-23.500">N</text></g>${v ? `<circle class="so" cx="${(Math.sin(a) * r).toFixed(1)}" cy="${(-Math.cos(a) * r).toFixed(1)}" r="4"/>` : ""}`
    if (b._h !== h) {
      b._h = h
      b.querySelector("svg").innerHTML = h
    }
  }
  $("bru").onclick = () => $("bL").click()
  const pinB = pinta
  pinta = function () {
    pinB()
    if (!esc3) bruj()
  }
  panelK()
  lisE3()
  bruj()
  pintQ()
  // ===== asignación: una superficie puede pasar a otro espacio del programa. Resta del que tenía y suma en el nuevo
  const opcAs = (e, todos) =>
    (e && E[e] && E[e].sx ? `<option value="${e}" selected>${esc(e)} (actual)</option>` : "") +
    PR.p
      .map((s) => {
        const l = uds(s).flatMap((u) => (abierto(u.id) ? u.f.map((f) => f[2]) : [u.id])).filter((x) => x !== CANCHA)
        return l.length
          ? `<optgroup label="${esc(s.n)}">${l.map((x) => `<option value="${x}" ${x === e ? "selected" : ""}>${esc(E[x].n)} (${x === e ? "actual" : "quedan " + n0.format(queda(x)) + " m²"})</option>`).join("")}</optgroup>`
          : ""
      })
      .join("")
  const panelAs = (p) =>
    `<label class="s" for="fAs">Asignar esta superficie a</label><select id="fAs">${opcAs(p.e)}</select><p class="s">La pieza queda donde está, con la misma forma. Sus m² se restan de ${esc(E[p.e].n)} y se suman al que elijas.</p>`
  // parte de una pieza recta o curva: fracción t de la línea base, desde el extremo 1
  const parteOk = (p) => (p.ce ? false : p.f === "s" ? !p.nf && !!extV(p) : p.f === "r" && !!extV(p))
  function parteT(p, m) {
    const v = vlm(p),
      va = !!p.vs
    if (!va) p.vs = { q: 0, a: v.t === "r" ? 15 : v.a, d: v.t === "r" ? ((d) => (d[1] > d[0] ? 0 : 270))(dims(p)) : v.d || 0 }
    const x = extV(p),
      q = p.vs.q,
      ar = p.f === "s",
      D = ar ? rExt(p) - p.ri : ejeV(p).D,
      T0 = p.m,
      e = ar ? null : ejeV(p),
      g = p.g,
      an = p.an,
      C = ar ? cenA(p) : null,
      B = ar ? null : rot([p.x - (e.u[0] * D) / 2, p.y - (e.u[1] * D) / 2], [p.x, p.y], g),
      dt = (t) => D * (1 + q * (1 - 2 * t)),
      tr = (d1, d2, l) => {
        const M = (d1 + d2) / 2,
          z = { vs: { q: (d1 - d2) / (d1 + d2) }, nf: 0, ri: p.ri }
        return ar ? (arcK(l, 0) * ar2(z, M)) / 2 : M * l
      }
    let a = 0,
      b = 1
    for (let i = 0; i < 60; i++) {
      const c = (a + b) / 2
      tr(x[0].d, dt(c), ar ? an * c : e.L * c) < m ? (a = c) : (b = c)
    }
    const t = (a + b) / 2,
      d = dt(t),
      h = x[0].h + (x[1].h - x[0].h) * t,
      at = v.t === "r" ? 0 : (Math.atan(h / d) * 180) / PI,
      n = { ...JSON.parse(JSON.stringify(p)), k: seq++ }
    delete n.tx
    delete n.lk
    for (const [z, t0, t1, d1, d2, a1, a2] of [
      [n, 0, t, x[0].d, d, x[0].a, at],
      [p, t, 1, d, x[1].d, at, x[1].a],
    ]) {
      const M = (d1 + d2) / 2,
        w = t1 - t0,
        c = (t0 + t1) / 2 - 0.5
      z.vs = { ...z.vs, q: (d1 - d2) / (d1 + d2), a: v.t === "r" ? z.vs.a : a2 }
      if (v.t !== "r") z.v = { ...v, a: a1 }
      delete z.pv
      if (ar) {
        z.an = an * w
        z.m = tr(d1, d2, z.an)
        z.g = nA(g + an * c)
        const R = rMed(z)
        z.x = C[0] + R * Math.cos(rad(z.g))
        z.y = C[1] + R * Math.sin(rad(z.g))
      } else {
        const L = e.L * w
        z.m = M * L
        z.w = e.u[0] ? M / L : L / M
        const o = rot([e.w[0] * c * e.L + (e.u[0] * M) / 2, e.w[1] * c * e.L + (e.u[1] * M) / 2], [0, 0], g)
        z.x = B[0] + o[0]
        z.y = B[1] + o[1]
      }
      if (!va) delete z.vs
    }
    n.m = r4(m)
    p.m = r4(T0 - m)
    tbParte(p, n, t, 1, 0, t)
    return n
  }
  async function reasigna(ks, e) {
    let l = ks.map(pz).filter((p) => p && p.e !== e && p.e !== CANCHA)
    if (!l.length || !E[e]) return ficha()
    const M = l.reduce((a, p) => a + p.m, 0),
      q = queda(e),
      de = [...new Set(l.map((p) => E[p.e].n))],
      fin = (m, x) => {
        hi = null
        cambio()
        avisar(`${n2(m)} m² pasaron de ${de.length === 1 ? de[0] : "varios espacios"} a ${E[e].n}.${x || ""}`)
      }
    if (M <= q + 0.005) {
      marca()
      l.forEach((p) => {
        p.e = e
      })
      return fin(M)
    }
    {
      const o = await elige("Se pasa de lo que pide el programa", `A ${E[e].n} le quedan ${n2(q)} m² y ${l.length > 1 ? "las piezas suman" : "la pieza tiene"} ${n2(M)}.`, [
        ["t", "Asignar todo igual", `Queda con ${n2(M - q)} m² de más.`],
        ...(q < 1 ? [] : [["p", "Asignar solo lo que entra", "Divide o achica para no pasarse."]]),
        ["c", "Cancelar"],
      ])
      if (o === "c") return ficha()
      if (o === "t") {
        marca()
        l.forEach((p) => (p.e = e))
        return fin(M)
      }
    }
    if (l.length === 1) {
      const p = l[0]
      if (!parteOk(p) || p.m - q < 0.3) {
        if (todoFijo(p)) {
          ficha()
          return avisar(`De ${E[e].n} quedan ${n2(q)} m² y la pieza tiene las medidas fijas.`)
        }
        if (!(await preguntar("No alcanzan los m²", `De ${E[e].n} quedan ${n2(q)} m² y la pieza tiene ${n2(p.m)}. Se puede asignar si se achica a lo que queda.`, "Achicar y asignar"))) return ficha()
        marca()
        const f = p.fm
        conM(p, r4(q))
        if (f != null) p.fm = f
        p.e = e
        return fin(q)
      }
      if (
        !(await preguntar(
          "No alcanzan los m²",
          `De ${E[e].n} quedan ${n2(q)} m² y la pieza tiene ${n2(p.m)}. Se puede dividir: ${n2(q)} m² pasan a ese espacio y ${n2(p.m - q)} siguen en ${E[p.e].n}. La forma del conjunto no cambia.`,
          "Dividir y asignar",
        ))
      )
        return ficha()
      marca()
      const n = parteT(p, r4(q))
      n.e = e
      P.push(n)
      sel = n.k
      return fin(q)
    }
    let r = q
    const en = [...l].sort((a, b) => b.m - a.m).filter((p) => p.m <= r + 0.005 && ((r -= p.m), true))
    if (!en.length) {
      ficha()
      return avisar(`De ${E[e].n} quedan ${n2(q)} m²: no alcanza para ninguna de estas piezas.`)
    }
    const s = en.reduce((a, p) => a + p.m, 0)
    if (
      !(await preguntar(
        "No alcanzan los m²",
        `De ${E[e].n} quedan ${n2(q)} m² y las piezas suman ${n2(M)}. Se pueden asignar ${en.length} de ${l.length}, por ${n2(s)} m². Las demás siguen como están.`,
        "Asignar las que entran",
      ))
    )
      return ficha()
    marca()
    en.forEach((p) => {
      p.e = e
    })
    fin(s)
  }
  const fichV0 = fichaV
  fichaV = function () {
    fichV0()
    const g = lisE()
        .filter((x) => x.T === "p" && x.q.e !== CANCHA)
        .map((x) => x.q),
      f = $("ficha"),
      pie = f.querySelector(".pie")
    if (modo !== "ed" || !g.length) return
    const u = g.every((p) => p.e === g[0].e) ? g[0].e : null,
      d = document.createElement("div")
    d.innerHTML = `<label class="s" for="gAs">Asignar ${g.length === 1 ? "la superficie" : "las " + g.length + " superficies"} a</label><select id="gAs">${u ? "" : '<option value="">Elegir</option>'}${opcAs(u)}</select>`
    pie ? f.insertBefore(d, pie) : f.appendChild(d)
    $("gAs").onchange = (e) => {
      if (e.target.value)
        reasigna(
          g.map((p) => p.k),
          e.target.value,
        )
    }
  }
  // ===== barra: un botón por grupo; cada uno dice qué es y qué está elegido
  {
    const bv = $("bv"),
      cie = (x) =>
        document.querySelectorAll("#esc .gm").forEach((g) => {
          if (g === x) return
          g.querySelector(".gp").hidden = true
          g.querySelector(".gb").ariaExpanded = "false"
        })
    // el mismo desplegable sirve en la barra de arriba y en Herramientas
    document.querySelectorAll("#esc .gb").forEach(
      (b) =>
        (b.onclick = () => {
          const g = b.parentNode,
            p = g.querySelector(".gp"),
            o = p.hidden
          if (o) {
            cieCa()
            if (kp) {
              kp = ""
              panelK()
            }
          }
          cie()
          p.hidden = !o
          b.ariaExpanded = String(o)
          if (o) {
            p.style.left = "0"
            const r = p.getBoundingClientRect(),
              e = $("esc").getBoundingClientRect()
            if (r.right > e.right - 6) p.style.left = e.right - 6 - r.right + "px"
          }
        }),
    )
    $("esc").addEventListener(
      "click",
      (e) => {
        if (e.target.closest(".gm .gp button") && !e.target.closest("#esP")) cie()
      },
      true,
    )
    addEventListener(
      "pointerdown",
      (e) => {
        if (!e.target.closest("#esc .gm")) cie()
      },
      true,
    )
    $("esc").addEventListener("keydown", (e) => {
      const g = e.target.closest(".gm")
      if (!g) return
      if (e.key !== "Escape" && e.target.closest("#esP,#nvP")) return
      if (e.key === "Escape") {
        cie()
        g.querySelector(".gb").focus()
        e.stopPropagation()
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const l = [...g.querySelectorAll(".gp button:not([hidden])")]
        if (!l.length) return
        e.preventDefault()
        if (g.querySelector(".gp").hidden) g.querySelector(".gb").click()
        const i = l.indexOf(document.activeElement)
        l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus()
      }
    })
    const pon = (i, v) => {
        const b = $(i).querySelector("b")
        if (b.textContent !== v) b.textContent = v
      },
      oc_ = (e, v) => {
        if (e.hidden !== !!v) e.hidden = !!v
      },
      sin = () => {
        oc_($("gE"), esc3)
        oc_($("gI").parentNode, !esc3)
        oc_($("gV").parentNode, esc3)
        pon("gI", nomEs())
      }
    new MutationObserver(sin).observe(bv, { subtree: true, attributes: true, attributeFilter: ["class", "hidden"] })
    sin()
  }

  // ===== imán: esquinas y bordes de lo que se mueve contra esquinas, bordes y guías de lo demás
  let pegM = null
  const imOn = (e) => UI.im !== false && !(e && e.altKey),
    tolI = () => 11 / V.z,
    pt2 = (a, b) => [b[0] - a[0], b[1] - a[1]],
    lar = (v) => Math.hypot(v[0], v[1]),
    pun = (a, b) => a[0] * b[0] + a[1] * b[1]
  function rasgos(e) {
    const q = e.T === "p" ? cir3(e.q) : conE(e),
      n = q.length,
      ce = e.T === "p" || rigE(e),
      B = []
    for (let i = 0; i < n - (ce ? 0 : 1); i++) {
      const a = q[i],
        b = q[(i + 1) % n]
      if (lar(pt2(a, b)) > 0.02) B.push([a, b])
    }
    let Q = q,
      C = []
    if (e.T === "p" && e.q.f === "s" && !e.q.nf) {
      const m = pasoA(e.q).length
      Q = e.q.ri > 0.01 ? [q[0], q[m - 1], q[m], q[2 * m - 1]] : [q[0], q[m - 1], q[m]]
      C = q
    } else if (e.T === "p" && "cea".includes(e.q.f)) {
      Q = []
      C = q
    }
    return { V: Q.map((p) => [...p]), C: C.map((p) => [...p]), B: B.map((b) => b.map((p) => [...p])), ...centros(e, q, B) }
  }
  // puntos y ejes geométricos de cada forma. M: medios (m), centro (c) y cuadrantes (q). K: centro. A: ejes
  function centros(e, q, B) {
    const M = [],
      A = [],
      p = e.q,
      me = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      eje = (c, g, L) => A.push({ c, u: [Math.cos(rad(g)), Math.sin(rad(g))], h: L })
    let K = null
    if (e.T === "p" && p.f === "s") {
      // arco o cono: el centro del radio, la mitad de cada lado recto y la de cada curva
      const c = cenA(p),
        R = rExt(p),
        a = p.an / 2,
        pu = (g, d) => [c[0] + Math.cos(rad(p.g + g)) * d, c[1] + Math.sin(rad(p.g + g)) * d]
      K = c
      M.push([pu(0, R), "m"], [pu(a, (p.ri + R) / 2), "m"], [pu(-a, (p.ri + R) / 2), "m"])
      if (p.ri > 0.01) M.push([pu(0, p.ri), "m"])
      eje(c, p.g, R)
    } else if (e.T === "p" && (p.f === "c" || p.f === "e")) {
      const [a, b] = medio(p)
      K = [p.x, p.y]
      for (const [x, y] of [
        [a, 0],
        [-a, 0],
        [0, b],
        [0, -b],
      ])
        M.push([rot([K[0] + x, K[1] + y], K, p.g), "q"])
      eje(K, p.g, a)
      eje(K, p.g + 90, b)
    } else if (e.T === "p" && p.f === "a") K = [p.x, p.y]
    else if (e.T === "p" || rigE(e)) {
      const g = p.g || 0,
        b = caja(q.map((v) => rot(v, [0, 0], -g)))
      K = rot([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], [0, 0], g)
      B.forEach((l) => lar(pt2(...l)) > 1 && M.push([me(...l), "m"]))
      eje(K, g, (b[2] - b[0]) / 2)
      eje(K, g + 90, (b[3] - b[1]) / 2)
    }
    if (K) M.push([K, "c"])
    return { M: M.map(([p, ti]) => ({ p, ti })), K: K ? [K] : [], A }
  }
  // lo que se mueve: todos sus puntos. Si son varias, el centro es el del conjunto
  function juntaR(l) {
    const r = l.map(rasgos),
      o = { V: r.flatMap((x) => x.V), C: r.flatMap((x) => x.C), B: r.flatMap((x) => x.B), M: r.flatMap((x) => x.M), K: r.flatMap((x) => x.K) }
    if (l.length > 1) {
      const b = caja(l.flatMap(conE).map((p) => gV(p[0], p[1]))),
        c = iV((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
      o.K = [c]
      o.M = [...o.M.filter((m) => m.ti !== "c"), { p: c, ti: "c" }]
    }
    return o
  }
  const nomK = (t) => ({ m: "el punto medio", c: "el centro", q: "el cuadrante" })[t] || "la esquina",
    NomK = (t) => ({ m: "Punto medio", c: "Centro", q: "Cuadrante" })[t] || "Esquina",
    // como en CAD: cuadrado en la esquina, triángulo en el medio, círculo en el centro, rombo en el cuadrante
    marcaK = (p, t, R, w, col = "#0b7fc2") => {
      const d = R / V.z,
        at = `fill="none" style="stroke:${col}" stroke-width="${w}" stroke-linejoin="round" ${NV}`,
        g = `<g transform="translate(${p[0]} ${p[1]}) rotate(${-rv})">`
      return (
        g +
        (t === "c" ? `<circle r="${d}" ${at}/>` : t === "m" ? `<path d="M0 ${-d * 1.1}L${d} ${d * 0.8}H${-d}Z" ${at}/>` : t === "q" ? `<path d="M0 ${-d * 1.2}L${d * 1.2} 0L0 ${d * 1.2}L${-d * 1.2} 0Z" ${at}/>` : `<rect x="${-d}" y="${-d}" width="${2 * d}" height="${2 * d}" ${at}/>`) +
        "</g>"
      )
    }
  // el modelo existente está redondeado a 10 cm: un borde corto queda torcido hasta medio grado.
  // Cada borde toma la dirección exacta de la cancha o, si no, la del borde más largo de su bloque que coincida dentro de ese redondeo
  const rcE = {}
  function rectosE(b) {
    if (rcE[b]) return rcE[b]
    const o = [],
      ej = [G.cancha[4]]
    for (const x of mod(b).pl ? Object.values(mod(b).pl).flat() : mod(b).p)
      for (const t of x)
        for (let i = 0; i < t.length; i++) {
          const a = t[i],
            c = t[(i + 1) % t.length],
            L = lar(pt2(a, c))
          if (L > 0.6) o.push({ a, c, L, q: [a, c] })
        }
    // calcado de los CAD: los bordes ya son exactos
    if (mod(b).pl) return (rcE[b] = o)
    for (const l of [...o].sort((x, y) => y.L - x.L)) {
      const an = (Math.atan2(l.c[1] - l.a[1], l.c[0] - l.a[0]) * 180) / PI,
        tol = Math.min(3, (Math.atan(0.142 / l.L) * 180) / PI)
      let m = null
      for (const e of ej) {
        const k = ((((e - an) % 90) + 135) % 90) - 45
        if (Math.abs(k) <= tol && (m === null || Math.abs(k) < Math.abs(m))) m = k
      }
      if (m === null) ej.push(an)
      else {
        const g = rad(an + m),
          x = (l.a[0] + l.c[0]) / 2,
          y = (l.a[1] + l.c[1]) / 2,
          u = [(Math.cos(g) * l.L) / 2, (Math.sin(g) * l.L) / 2]
        l.q = [
          [x - u[0], y - u[1]],
          [x + u[0], y + u[1]],
        ]
      }
    }
    return (rcE[b] = o)
  }
  // cuánto le falta a una línea para quedar paralela o perpendicular a la cancha
  const difC = (a, b) => ((((angC() - (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI) % 90) + 135) % 90) - 45
  function blancos(ks, gu = true, tod = false) {
    const s = new Set(ks),
      o = { V: [], B: [], A: [] },
      nv0 = ((z) => (z && z.T === "p" ? lp(z.q) : nl))(ks.length ? ent(ks[0]) : null),
      add = (r, n, f = 1) => {
        r.V.forEach((v) => o.V.push({ p: v, n, f }))
        ;(r.M || []).forEach((v) => o.V.push({ p: v.p, ti: v.ti, n, f: f * 1.2 }))
        ;(r.A || []).forEach((a) => o.A.push({ ...a, w: [-a.u[1], a.u[0]], n, f }))
        r.B.forEach((b) => o.B.push({ q: b, n, f }))
      }
    for (const p of P) if (!s.has(p.k) && (tod || trz(lp(p)))) add(rasgos(ent(p.k)), E[p.e].n, lp(p) === nv0 ? 1 : 1.9)
    if (CA.sim) for (const y of Y) if (!s.has(y.k) && rig(y) && (tod || (nl >= y.a && nl <= y.b))) add(rasgos(ent(y.k)), y.n || SI[y.t].n)
    if (CA.lim) {
      const m = G.mz,
        B = []
      for (let i = 0; i < m.length - 1; i++) B.push([m[i], m[i + 1]])
      add({ V: m, B }, "la línea municipal")
    }
    if (exiV())
      for (const b in EX.b)
        if (!SUELO.includes(b) && est(b) !== "d" && (tod || enNivel(b, nl)))
          add(
            {
              V: rectosE(b).map((l) => l.a),
              B: rectosE(b).map((l) => l.q),
              M: rectosE(b)
                .filter((l) => l.L > 5)
                .map((l) => ({ p: [(l.a[0] + l.c[0]) / 2, (l.a[1] + l.c[1]) / 2], ti: "m" })),
            },
            BI[b],
          )
    if (gu && CA.gui)
      GL.filter((g) => !g.c).forEach((g, i) => {
        if (!s.has(g.k)) o.B.push({ q: [g.a, g.b], n: "la guía", inf: 1 })
      })
    for (const b of o.B) {
      const v = pt2(...b.q),
        L = lar(v)
      b.L = L
      b.u = [v[0] / L, v[1] / L]
      b.w = [-b.u[1], b.u[0]]
    }
    return o
  }
  // devuelve el desplazamiento corregido. u: si el movimiento va por un solo eje
  function imanM(rz, bl, d, T0, u) {
    const sh = (v) => [v[0] + d[0], v[1] + d[1]]
    let mv = null
    const VV = (D, mx, eje) => {
      let b = null
      for (const [v, vk] of [...rz.V.map((v) => [v]), ...(rz.M || []).map((m) => [m.p, m.ti])])
        for (const t of bl.V) {
          const x = t.p[0] - v[0] - D[0],
            y = t.p[1] - v[1] - D[1]
          if (Math.abs(x) > mx || Math.abs(y) > mx) continue
          const l = Math.hypot(x, y)
          // el plano tiene puntos por todos lados: hay que acercarse más, así no le gana a las guías ni a las piezas
          if (l > (t.pl ? mx * 0.6 : mx)) continue
          if (eje) {
            const k = x * eje[0] + y * eje[1]
            if (Math.hypot(x - eje[0] * k, y - eje[1] * k) > 0.004) continue
          }
          const c = l * t.f + (t.f > 1 ? mx * 0.1 : 0) + (vk === t.ti ? 0 : mx * 0.2)
          if (!b || c < b.c) b = { l, c, x, y, t, vk }
        }
      return b
    }
    const LI = (D, mx) => {
      const r = [],
        M = [...rz.V, ...rz.C]
      // el centro de lo que se mueve, sobre el eje de otra forma o sobre una guía
      for (const c of rz.K || []) {
        for (const a of bl.A || []) {
          const x = a.c[0] - c[0] - D[0],
            y = a.c[1] - c[1] - D[1],
            s = x * a.w[0] + y * a.w[1],
            k = -(x * a.u[0] + y * a.u[1])
          if (Math.abs(s) > mx || Math.abs(k) > a.h + 80) continue
          const R = Math.max(a.h, Math.abs(k)) + 14 / V.z
          r.push({
            s,
            w: a.w,
            c: Math.abs(s) * a.f + mx * (a.f > 1 ? 0.3 : 0.15),
            b: { q: [[a.c[0] - a.u[0] * R, a.c[1] - a.u[1] * R], [a.c[0] + a.u[0] * R, a.c[1] + a.u[1] * R]], n: a.n, u: a.u, w: a.w, L: 2 * R, ax: 1 },
          })
        }
        for (const b of bl.B) {
          if (!b.inf) continue
          const s = pun(pt2([c[0] + D[0], c[1] + D[1]], b.q[0]), b.w)
          if (Math.abs(s) < mx) r.push({ s, w: b.w, c: Math.abs(s) + mx * 0.15, b, ce: 1 })
        }
      }
      for (const b of bl.B) {
        for (const v of M) {
          const x = b.q[0][0] - v[0] - D[0],
            y = b.q[0][1] - v[1] - D[1],
            s = x * b.w[0] + y * b.w[1]
          if (Math.abs(s) > mx) continue
          const k = -(x * b.u[0] + y * b.u[1])
          if (!b.inf && (k < -mx || k > b.L + mx)) continue
          r.push({ s, w: b.w, c: Math.abs(s) * (b.f || 1), b })
        }
      }
      for (const m of rz.B) {
        const v = pt2(...m),
          L = lar(v),
          g = [v[0] / L, v[1] / L],
          w = [-g[1], g[0]]
        for (const t of bl.V) {
          if (t.pl) continue
          const x = t.p[0] - m[0][0] - D[0],
            y = t.p[1] - m[0][1] - D[1],
            s = x * w[0] + y * w[1]
          if (Math.abs(s) > mx) continue
          const k = x * g[0] + y * g[1]
          if (k < -mx || k > L + mx) continue
          r.push({ s, w, c: Math.abs(s) * 1.05 * t.f, t })
        }
        if (L < 1) continue
        for (const b of bl.B) {
          if (b.inf || b.L < 1 || Math.abs(g[0] * b.u[1] - g[1] * b.u[0]) > 0.003) continue
          const x = b.q[0][0] - m[0][0] - D[0],
            y = b.q[0][1] - m[0][1] - D[1],
            s = x * b.w[0] + y * b.w[1]
          if (Math.abs(s) > mx) continue
          const k = -(x * b.u[0] + y * b.u[1]),
            k2 = k + pun(v, b.u),
            a = Math.min(k, k2),
            z = Math.max(k, k2),
            ga = Math.max(0, a - b.L, -z)
          if (ga > (b.pl ? 0.05 : 30)) continue
          r.push({ s, w: b.w, c: Math.abs(s) * (ga > 0.05 ? 1.5 : 0.7) + (ga > 0.05 ? mx * 0.15 : 0) + (b.f > 1 ? mx * 0.12 : 0), b, ex: ga > 0.05 })
        }
      }
      return r
    }
    const q = []
    let D = [...d],
      pz_ = null
    if (u) {
      let b = null
      for (const v of rz.V)
        for (const t of bl.V) {
          const x = t.p[0] - v[0] - d[0],
            y = t.p[1] - v[1] - d[1],
            k = x * u[0] + y * u[1],
            l = Math.hypot(x - u[0] * k, y - u[1] * k)
          if (Math.abs(k) < T0 && l < T0 * 0.6 && (!b || Math.abs(k) < Math.abs(b.k))) b = { k, t }
        }
      for (const l of LI(d, T0 * 1.4)) {
        const f = pun(l.w, u)
        if (Math.abs(f) < 0.3) continue
        const k = l.s / f
        if (Math.abs(k) < T0 && (!b || Math.abs(k) < Math.abs(b.k) - 1e-6)) b = { k, l }
      }
      if (!b) return { d, m: null }
      return {
        d: [d[0] + u[0] * b.k, d[1] + u[1] * b.k],
        m: { q: b.l && b.l.b ? [b.l.b] : [], p: b.t ? b.t.p : null, ti: b.t ? b.t.ti : 0, tx: b.t ? NomK(b.t.ti) + " de " + b.t.n : b.l.b ? (b.l.b.ax ? "Centrado con " : "Borde de ") + b.l.b.n : NomK(b.l.t.ti) + " de " + b.l.t.n },
      }
    }
    const a = VV(d, T0 * 1.1)
    if (a) return { d: [d[0] + a.x, d[1] + a.y], m: { q: [], p: a.t.p, ti: a.t.ti, tx: a.vk ? `${NomK(a.vk)} en ${nomK(a.t.ti)} de ${a.t.n}` : `Pegado a${a.t.ti ? "l" + nomK(a.t.ti).slice(2) : " la esquina"} de ${a.t.n}` } }
    let l1 = null
    for (const l of LI(d, T0)) if (!l1 || l.c < l1.c) l1 = l
    if (!l1) return { d, m: null }
    D = [d[0] + l1.w[0] * l1.s, d[1] + l1.w[1] * l1.s]
    if (l1.b) q.push(l1.b)
    const g = [-l1.w[1], l1.w[0]]
    let n1 = l1.b ? l1.b.n : l1.t.n,
      tx = l1.b ? (l1.b.ax ? "Centrado con " : l1.ex ? "En línea con " : "Pegado al borde de ") + n1 : `Toca ${nomK(l1.t.ti)} de ${n1}`,
      pp = l1.t ? l1.t.p : null,
      ppk = l1.t ? l1.t.ti : 0
    if (l1.b && l1.b.inf) tx = l1.ce ? "Centrado en la guía" : "Pegado a la guía"
    if (n1 === "la línea municipal") tx = (l1.ex ? "En línea con " : "Pegado a ") + n1
    const v2 = VV(D, T0 * 1.3, g)
    if (v2) {
      D = [D[0] + v2.x, D[1] + v2.y]
      return { d: D, m: { q, p: v2.t.p, ti: v2.t.ti, tx: tx + (v2.vk || v2.t.ti ? `, ${NomK(v2.vk).toLowerCase()} con ${NomK(v2.t.ti).toLowerCase()}` : ", esquina con esquina") } }
    }
    let l2 = null
    for (const l of LI(D, T0 * 1.2)) {
      const f = pun(l.w, g)
      if (Math.abs(f) < 0.25) continue
      const k = l.s / f
      if (Math.abs(k) < T0 && (!l2 || l.c < l2.c)) l2 = { ...l, k }
    }
    if (l2) {
      D = [D[0] + g[0] * l2.k, D[1] + g[1] * l2.k]
      if (l2.b) q.push(l2.b)
      else {
        pp = l2.t.p
        ppk = l2.t.ti
      }
      const n = l2.b ? l2.b.n : l2.t.n
      tx += l2.b && l2.b.ax ? (l1.b && l1.b.ax && n === n1 ? " en los dos ejes" : " y centrado con " + n) : l2.ce ? " y centrado en la guía" : n === n1 ? " y su otro borde" : " y a " + (l2.b && l2.b.inf ? "otra guía" : n)
    }
    return { d: D, m: { q, p: pp, ti: ppk, tx } }
  }
  function imD(I, l, m, e) {
    const d = [m[0] - I.m[0], m[1] - I.m[1]]
    if (!I.rz) {
      I.rz = juntaR(l)
      I.bl = blancos(l.map((x) => x.k))
    }
    pegM = null
    if (!imOn(e)) return m
    const r = imanM(I.rz, I.bl, d, tolI())
    pegM = r.m
    return [I.m[0] + r.d[0], I.m[1] + r.d[1]]
  }
  // valores a los que se puede pegar un borde que se corre sobre un eje: x es la posición actual
  function imEje(bl, x, u, w, c0, c1, T0) {
    let b = null
    const pr = (v, o) => {
      const k = v - x
      const c = Math.abs(k) * (o.f || 1)
      if (Math.abs(k) < T0 && (!b || c < b.c)) b = { k, c, ...o }
    }
    for (const t of bl.V) {
      const c = pun(t.p, w)
      // del plano, solo las líneas: tiene tantos puntos que siempre habría uno cerca
      if (!t.pl && c > c0 - T0 * 2 && c < c1 + T0 * 2) pr(pun(t.p, u), { p: t.p, n: t.n, f: t.f, ti: t.ti })
    }
    for (const l of bl.B) {
      if (Math.abs(pun(l.u, u)) > 0.004 || l.L < 1) continue
      const a = pun(l.q[0], w),
        z = pun(l.q[1], w)
      if (!l.inf && Math.max(0, Math.min(a, z) - c1, c0 - Math.max(a, z)) > (l.pl ? 0.05 : 30)) continue
      pr(pun(l.q[0], u), { q: l, n: l.n, f: l.f })
    }
    return b
  }
  function imP(I, m, e) {
    const p = I.q,
      h = I.h
    if (!I.bl) {
      I.bl = blancos([p.k])
      const g = rad(p.g)
      I.ge = { u: [Math.cos(g), Math.sin(g)], w: [-Math.sin(g), Math.cos(g)], c: [p.x, p.y], d: medio(p), C: p.f === "s" ? cenA(p) : null }
    }
    pegM = null
    if (!imOn(e)) return m
    const T0 = tolI(),
      G0 = I.ge,
      bl = I.bl,
      mk = (b) => {
        pegM = pegM || { q: [], p: null, tx: "" }
        if (b.q) pegM.q.push(b.q)
        if (b.p) {
          pegM.p = b.p
          pegM.ti = b.ti
        }
        pegM.tx = (b.p ? NomK(b.ti) + " de " : "Borde de ") + b.n
      }
    if (h[0] === "x") {
      let r = [...m]
      const [a, b] = G0.d,
        cu = pun(G0.c, G0.u),
        cw = pun(G0.c, G0.w)
      if (/[RL]/.test(h)) {
        const k = imEje(bl, pun(m, G0.u), G0.u, G0.w, cw - b, cw + b, T0)
        if (k) {
          r = [r[0] + G0.u[0] * k.k, r[1] + G0.u[1] * k.k]
          mk(k)
        }
      }
      if (/[BT]/.test(h)) {
        const k = imEje(bl, pun(m, G0.w), G0.w, G0.u, cu - a, cu + a, T0)
        if (k) {
          r = [r[0] + G0.w[0] * k.k, r[1] + G0.w[1] * k.k]
          mk(k)
        }
      }
      return r
    }
    if (p.f === "s" && h[0] === "a" && h !== "a1" && h !== "a2" && h !== "ax") {
      const C = G0.C,
        v = pt2(C, m),
        R = lar(v)
      let b = null
      for (const t of bl.V) {
        const w = pt2(C, t.p),
          r = lar(w),
          an = Math.abs(nA((Math.atan2(w[1], w[0]) * 180) / PI - p.g))
        if (an > p.an / 2 + 3) continue
        const k = r - R
        if (Math.abs(k) < T0 && (!b || Math.abs(k) < Math.abs(b.k))) b = { k, p: t.p, n: t.n, ti: t.ti }
      }
      if (!b) return m
      mk(b)
      return [C[0] + (v[0] * (R + b.k)) / R, C[1] + (v[1] * (R + b.k)) / R]
    }
    let b = null
    for (const t of bl.V) {
      const l = lar(pt2(m, t.p))
      if (l < T0 * 1.2 && (!b || l < b.l)) b = { l, m: t.p, p: t.p, n: t.n, ti: t.ti }
    }
    if (!b)
      for (const l of bl.B) {
        const x = pt2(l.q[0], m),
          s = pun(x, l.w),
          k = pun(x, l.u)
        if (Math.abs(s) < T0 && (l.inf || (k > -T0 && k < l.L + T0)) && (!b || Math.abs(s) < b.l)) b = { l: Math.abs(s), m: [m[0] - l.w[0] * s, m[1] - l.w[1] * s], q: l, n: l.n }
      }
    if (!b) return m
    mk(b)
    return b.m
  }
  // mover con las flechas de 3D: devuelve el recorrido corregido
  function im3(g, l, x, y, e) {
    if (!imOn(e) || enC()) {
      return [x, y]
    }
    if (!g.rz) {
      l.forEach((q, i) => repon(q.q, g.s[i]))
      g.rz = juntaR(l)
      g.bl = blancos(g.l, false, true)
    }
    const u = g.k === "mp" ? null : [g.D.x, g.D.z],
      r = imanM(g.rz, g.bl, [x, y], Math.max(0.12, Math.min(2.5, gz.scale.x * 0.09)), u)
    g.tm = r.m && r.m.tx
    return r.d
  }
  // ===== líneas guía y elección de una línea: un borde de lo dibujado o dos puntos
  let gq = null
  const lineaG = (g) => {
      const v = pt2(g.a, g.b),
        L = lar(v) || 1,
        w = [v[0] / L, v[1] / L],
        c = mun(W / 2, A / 2),
        k = V.z > 2 ? pun(pt2(g.a, c), w) : 0,
        R = V.z > 2 ? (W + A) / V.z : 6000,
        o = [g.a[0] + w[0] * k, g.a[1] + w[1] * k]
      return `M${o[0] - w[0] * R} ${o[1] - w[1] * R}L${o[0] + w[0] * R} ${o[1] + w[1] * R}`
    },
    angG = (g) => {
      const v = pt2(g.a, g.b)
      let a = (-Math.atan2(v[1], v[0]) * 180) / PI
      a = ((a % 180) + 180) % 180
      return a > 179.995 ? 0 : a
    }
  function cercaL(m, T0) {
    const bl = (dib.bl = dib.bl || blancos(dib.gk || []))
    let b = null
    for (const l of bl.B) {
      const x = pt2(l.q[0], m),
        s = Math.abs(pun(x, l.w)),
        k = pun(x, l.u)
      if (s < T0 && (l.inf || (k > -T0 && k < l.L + T0)) && l.L > 0.5 && (!b || s < b.s)) b = { s, l }
    }
    return b && b.l
  }
  const cercaV = (m, T0) => {
    const t = cercaP(m, T0)
    return t && !t.ti ? t : null
  }
  function cercaP(m, T0) {
    const bl = (dib.bl = dib.bl || blancos(dib.gk || []))
    let b = null
    for (const t of bl.V) {
      const l = lar(pt2(m, t.p))
      if (l < (t.pl ? T0 * 0.6 : T0) && (!b || l < b.l)) b = { l, t }
    }
    return b && b.t
  }
  function segP(a, m, T0) {
    const t = cercaP(m, T0)
    if (t && lar(pt2(a, t.p)) > 0.5) return t.p
    const v = pt2(a, m),
      L = lar(v),
      g = (Math.atan2(v[1], v[0]) * 180) / PI
    let b = null
    for (const l of dib.bl.B) {
      if (l.L < 3) continue
      const h = (Math.atan2(l.u[1], l.u[0]) * 180) / PI
      for (const o of [0, 90, 180, 270]) {
        const k = nA(h + o - g)
        if (Math.abs(k) < 2.5 && (!b || Math.abs(k) < Math.abs(b.k))) b = { k, h: h + o }
      }
    }
    if (b) {
      const r = rad(b.h),
        k = v[0] * Math.cos(r) + v[1] * Math.sin(r)
      return [a[0] + Math.cos(r) * k, a[1] + Math.sin(r) * k]
    }
    return m
  }
  const barL0 = barra
  barra = function () {
    if (!dib || !dib.ln) return barL0()
    const d = dib,
      b = $("dib")
    b.hidden = false
    if (d.L) {
      b.innerHTML = `<div class="alb"><span>Queda sobre la línea:</span><div class="seg" role="group" aria-label="Qué parte se apoya">${[
        ["c", "Borde cercano"],
        ["m", "Centro"],
        ["o", "Borde opuesto"],
      ]
        .map(([k, n]) => `<button data-bo="${k}" class="${d.bo === k ? "on" : ""}" aria-pressed="${d.bo === k}">${n}</button>`)
        .join(
          "",
        )}</div><label class="alg"><input type="checkbox" id="aGi" ${d.gi ? "checked" : ""}> Girar para que quede paralela</label><button id="aOk" class="pri">Listo</button><button id="dC">Cancelar</button></div>`
      b.querySelectorAll("[data-bo]").forEach(
        (x) =>
          (x.onclick = () => {
            d.bo = x.dataset.bo
            aplicaA()
            barra()
          }),
      )
      $("aGi").onchange = (e) => {
        d.gi = e.target.checked
        aplicaA()
      }
      $("aOk").onclick = () => {
        const k = d.ks,
          ft = d.ft
        dib.ft = null
        marca(ft)
        finDib()
        selK(k)
        cambio()
        avisar(k.length === 1 ? "Alineada." : "Alineadas: " + k.length + ".")
      }
      $("dC").onclick = canL
      return
    }
    const n = d.p.length
    b.innerHTML = `<span>${n ? "Tocá el segundo punto." : d.lib ? "Tocá el primer punto de la línea." : d.ln === "vi" ? "Tocá la guía o el borde que querés ver derecho." : d.ln === "al" ? "Tocá el borde o la guía donde alinear." : "Tocá un borde para poner la guía ahí, o cualquier otro lugar para trazarla con dos puntos."}</span>${n ? '<button id="dU">Sacar punto</button>' : d.ln !== "gu" ? `<button id="dL">${d.lib ? "Usar un borde" : "Trazar una línea"}</button>` : ""}<button id="dC">Cancelar</button>`
    if ($("dU"))
      $("dU").onclick = () => {
        d.p.pop()
        barra()
        redib()
      }
    if ($("dL"))
      $("dL").onclick = () => {
        d.lib = !d.lib
        barra()
        redib()
      }
    $("dC").onclick = canL
  }
  function canL() {
    const d = dib
    if (d.ft) {
      repA(d)
    }
    const k = d.ks
    finDib()
    if (k) selK(k)
    if (esc3) arma3()
    redib()
  }
  const repA = (d) =>
      d.ks.forEach((k, i) => {
        const e = ent(k)
        if (e) repon(e.q, d.s0[i])
      }),
    selK = (k) => {
      elegir(null)
      if (k.length === 1) {
        pz(k[0]) ? elegir(k[0]) : elegirS("y" + k[0])
      } else {
        k.forEach((x) => ms.add(x))
        refMs()
      }
    }
  const finL = finDib
  finDib = function () {
    if (dib && dib.ln && dib.ft) repA(dib)
    finL()
  }
  const punL = punto
  punto = function (m) {
    if (!dib || !dib.ln) return punL(m)
    const d = dib,
      T0 = 14 / V.z
    if (d.L) return
    let L = null
    if (!d.p.length && !d.lib && (d.ln !== "gu" || !cercaV(m, T0 * 0.6))) {
      const l = cercaL(m, T0)
      if (l) L = l.q.map((p) => [...p])
    }
    if (!L) {
      if (d.ln !== "gu" && !d.lib && !d.p.length) return avisar("Ahí no hay un borde. Tocá más cerca de uno o elegí “Trazar una línea”.")
      if (!d.p.length) {
        const t = cercaP(m, T0)
        d.p.push(t ? [...t.p] : [m[0], m[1]])
        barra()
        return redib()
      }
      cercaP(m, T0)
      const b = segP(d.p[0], m, T0)
      if (lar(pt2(d.p[0], b)) < 0.5) return
      L = [d.p[0], b]
    }
    if (d.ln === "vi") {
      finDib()
      return aliV(L[0], L[1])
    }
    if (d.ln === "gu") {
      marca()
      const g = { k: seq++, a: [...L[0]], b: [...L[1]] }
      GL.push(g)
      CA.gui = true
      finDib()
      cambio()
      gq = g.k
      ficha()
      redib()
      return avisar("Guía agregada.")
    }
    d.L = L
    d.ft = foto()
    d.s0 = d.ks.map((k) => JSON.stringify(ent(k).q))
    aplicaA()
    barra()
  }
  // cada pieza se apoya en la línea desde el lado en que está; si se pide, antes gira lo mínimo para quedar paralela
  function ejesA(e) {
    const q = e.q
    if (e.T === "p")
      return q.f === "s"
        ? [q.g - q.an / 2, q.g + q.an / 2]
        : q.f === "c" || q.f === "a"
          ? []
          : q.vs
            ? rasgos(e).B.map((b) => (Math.atan2(b[1][1] - b[0][1], b[1][0] - b[0][0]) * 180) / PI)
            : [q.g || 0, (q.g || 0) + 90]
    return [q.g || 0, (q.g || 0) + 90]
  }
  function aplicaA() {
    const d = dib
    repA(d)
    const v = pt2(...d.L),
      L0 = lar(v),
      u = [v[0] / L0, v[1] / L0],
      n = [-u[1], u[0]],
      al = (Math.atan2(u[1], u[0]) * 180) / PI
    for (const k of d.ks) {
      const e = ent(k),
        q = e.q
      if (d.gi) {
        let b = null
        for (const a of ejesA(e)) {
          let x = (al - a) % 180
          x = ((x + 270) % 180) - 90
          if (b === null || Math.abs(x) < Math.abs(b)) b = x
        }
        if (b !== null && Math.abs(b) > 1e-9) {
          const g0 = q.g || 0
          giraE(e, b, cenE(e))
          q.g = g0 + b
          q.g = ((((q.g + 180) % 360) + 360) % 360) - 180
        }
      }
      const s = conE(e).map((p) => pun(pt2(d.L[0], p), n)),
        mn = Math.min(...s),
        mx = Math.max(...s),
        c = pun(pt2(d.L[0], cenE(e)), n),
        t = d.bo === "m" ? -(mn + mx) / 2 : (d.bo === "c") === c >= 0 ? -mn : -mx
      mueveE(e, n[0] * t, n[1] * t)
    }
    lbK = ""
    redib()
  }
  function empAl() {
    const l = lisE().filter((e) => (e.T === "p" || rigE(e)) && !fijoE(e))
    if (!l.length) return avisar("Está bloqueada en su lugar.")
    const ks = l.map((e) => e.k)
    const z = l.find((e) => e.T === "p")
    if (z) nl = lp(z.q)
    empezar({ ln: "al", ks, gk: ks, bo: "c", gi: true })
  }
  function pintaL() {
    const g = $("gu"),
      h0 = $("gu0"),
      im = $("im"),
      z = V.z
    if (!g) return
    const ve = CA.gui && !esc3 && !esN && !CA.sd && esA() !== "C",
      ed = modo === "ed"
    g.innerHTML =
      ve && ed
        ? GL.filter((q) => !q.c).map((q) => `<path d="${lineaG(q)}" style="stroke:${q.k === gq ? "var(--red)" : "#0b7fc2"}" stroke-width="${q.k === gq ? 2.4 : 1.4}" stroke-dasharray="10 5" fill="none" ${NV}/>`).join("")
        : ""
    h0.innerHTML = ve && ed ? GL.filter((q) => !q.c).map((q) => `<path data-gl="${q.k}" d="${lineaG(q)}" stroke="transparent" stroke-width="15" fill="none" style="cursor:move" ${NV}/>`).join("") : ""
    let h = ""
    if (!ini && !gd && !gA) pegM = null
    if (pegM && !esc3) {
      for (const l of pegM.q)
        h += `<path d="${l.inf ? lineaG({ a: l.q[0], b: l.q[1] }) : cam(l.q)}" style="stroke:#0b7fc2" stroke-width="4" stroke-opacity=".8" stroke-linecap="round" fill="none" ${NV}/>`
      if (pegM.p) h += marcaK(pegM.p, pegM.ti, 6.5, 3)
      const b = $("gz")
      if (!guia) {
        b.hidden = false
        b.textContent = pegM.tx
        b.style.left = "50%"
        b.style.top = "76px"
      }
    }
    if (dib && dib.ln && !esc3) {
      const d = dib,
        c = d.c,
        T0 = 14 / z,
        li = (a, b, w = 3) =>
          `<path d="${lineaG({ a, b })}" style="stroke:var(--red)" stroke-width="1.3" stroke-dasharray="8 5" fill="none" ${NV}/><path d="M${a}L${b}" style="stroke:var(--red)" stroke-width="${w}" fill="none" ${NV}/>`,
        pu = (p) => `<rect x="${p[0] - 6 / z}" y="${p[1] - 6 / z}" width="${12 / z}" height="${12 / z}" fill="none" style="stroke:var(--red)" stroke-width="3" ${NV}/>`
      if (d.L) h += li(...d.L)
      else if (c) {
        if (d.p.length) {
          cercaP(c, T0)
          const b = segP(d.p[0], c, T0),
            t = cercaP(b, 0.01)
          if (lar(pt2(d.p[0], b)) > 0.3) h += li(d.p[0], b)
          h += pu(d.p[0]) + (t ? pu(b) : "")
        } else {
          const l = d.lib || (d.ln === "gu" && cercaV(c, T0 * 0.6)) ? null : cercaL(c, T0)
          if (l) h += li(...l.q, 5)
          else {
            const t = (d.ln === "gu" || d.lib) && cercaP(c, T0)
            if (t) h += pu(t.p)
          }
        }
      }
      $("pet").hidden = true
    }
    im.innerHTML = h
    $("hist").classList.toggle("ang", W < 900)
    $("bI").classList.toggle("on", UI.im !== false)
    $("bI").ariaPressed = UI.im !== false
  }
  const pinL = pinta
  pinta = function () {
    pinL()
    pintaL()
  }
  // mientras se mueve o se traza, se ven en chico los puntos a los que se puede pegar
  let ulM = null
  $("svg").addEventListener("pointermove", (e) => (ulM = mun(...loc(e))), true)
  const pinPi = pinta
  pinta = function () {
    pinPi()
    if (esc3 || !ulM || UI.im === false) return
    const bl = (ini && ini.mov && ini.bl) || (dib && (dib.ln || dib.me) && !dib.L && dib.bl)
    if (!bl) return
    const R = 150 / V.z
    $("im").insertAdjacentHTML(
      "afterbegin",
      bl.V.map((t) => [Math.hypot(t.p[0] - ulM[0], t.p[1] - ulM[1]), t])
        .filter((x) => x[0] < R && x[1].f < 1.5)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 40)
        .map((x) => marcaK(x[1].p, x[1].ti, 3, 1.3))
        .join(""),
    )
  }
  // mover una guía arrastrándola; un toque la elige
  let gA = null
  {
    const S1 = $("svg")
    S1.addEventListener(
      "pointerdown",
      (e) => {
        if (dib || e.button || mv || e.shiftKey || pt.size || tbHay(e)) return
        const g = e.target.closest("[data-gl]")
        if (!g || modo !== "ed") return
        e.stopImmediatePropagation()
        e.preventDefault()
        const q = GL.find((x) => x.k === +g.dataset.gl)
        gA = { q, s: JSON.stringify(q), m: mun(...loc(e)), x: e.clientX, y: e.clientY, ft: foto(), id: e.pointerId }
        S1.setPointerCapture(e.pointerId)
      },
      true,
    )
    S1.addEventListener(
      "pointermove",
      (e) => {
        if (!gA || e.pointerId !== gA.id) return
        e.stopImmediatePropagation()
        if (!gA.mv && Math.hypot(e.clientX - gA.x, e.clientY - gA.y) < 5) return
        gA.mv = 1
        const o = JSON.parse(gA.s),
          m = mun(...loc(e)),
          v = pt2(o.a, o.b),
          L = lar(v),
          n = [-v[1] / L, v[0] / L]
        let t = pun(pt2(gA.m, m), n)
        gA.bl = gA.bl || blancos([gA.q.k])
        pegM = null
        if (imOn(e)) {
          let b = null
          for (const p of gA.bl.V) {
            const k = pun(pt2(o.a, p.p), n) - t
            if (lar(pt2(m, p.p)) < (p.pl ? 40 : 260) / V.z && Math.abs(k) < tolI() && (!b || Math.abs(k) < Math.abs(b.k))) b = { k, p }
          }
          if (b) {
            t += b.k
            pegM = { q: [], p: b.p.p, ti: b.p.ti, tx: `Guía por ${nomK(b.p.ti)} de ${b.p.n}` }
          }
        }
        for (const i of ["a", "b"]) gA.q[i] = [o[i][0] + n[0] * t, o[i][1] + n[1] * t]
        redib()
      },
      true,
    )
    const f = (e) => {
      if (!gA || e.pointerId !== gA.id) return
      e.stopImmediatePropagation()
      const d = gA
      gA = null
      if (d.mv) {
        marca(d.ft)
        cambio()
      }
      elegir(null)
      gq = d.q.k
      ficha()
      redib()
    }
    S1.addEventListener("pointerup", f, true)
    S1.addEventListener("pointercancel", f, true)
  }
  const eleL = elegir
  elegir = function (s) {
    gq = null
    return eleL(s)
  }
  const eleM = elegirS
  elegirS = function (s) {
    gq = null
    return eleM(s)
  }
  const ficL = ficha
  ficha = function () {
    const g = gq != null && GL.find((x) => x.k === gq)
    if (g && g.c && enC() && !(sel || si || pa || xb || ms.size) && modo === "ed") return fichaGC(g)
    if (!g || sel || si || pa || xb || ms.size || cq != null || modo !== "ed") {
      gq = null
      ficL()
      const f = $("ficha"),
        pie = f.querySelector(".pie")
      if (!f.hidden && modo === "ed" && pie && lisE().some((e) => e.T === "p" || rigE(e))) {
        const b = document.createElement("button")
        b.id = "fAl"
        b.textContent = "Alinear"
        b.onclick = empAl
        pie.prepend(b)
      }
      return
    }
    const f = $("ficha"),
      d0 = difC(g.a, g.b),
      dC = Math.abs(d0) > 0.004 && Math.abs(d0) < 1 ? d0 : 0
    f.hidden = false
    document.body.classList.add("fi", "fd")
    f.innerHTML = `<div class="ti"><h2>Línea guía</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">Arrastrala para moverla. Las piezas se pegan a ella con el imán.</p>${dC ? `<p class="s">Está torcida ${gr2(Math.abs(dC))}° respecto de la cancha.</p><div class="fila"><button id="gRe">Dejarla a escuadra con la cancha</button></div>` : ""}<div class="num"><label for="gAn">Ángulo (°)<input id="gAn" inputmode="decimal" value="${gr2(((((angG(g) - rv) % 180) + 180.004) % 180) - 0.004 || 0)}"></label><label for="gPa">Paralela a (m)<input id="gPa" inputmode="text" placeholder="5 o -5"></label></div><div class="fila"><button id="gPc">Copiar en paralelo</button><button id="gVi">Alinear la vista</button></div><div class="fila pie"><button id="gBo">Borrar guía</button>${GL.filter((x) => !x.c).length > 1 ? `<button id="gBt">Borrar las ${GL.filter((x) => !x.c).length}</button>` : ""}</div>`
    $("fX").onclick = () => {
      gq = null
      ficha()
      redib()
    }
    $("gAn").onchange = (e) => {
      const v = num(e.target.value.replace("°", ""))
      if (!isFinite(v)) return ficha()
      marca()
      const c = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2],
        r = rad(-v - rv),
        L = Math.max(5, lar(pt2(g.a, g.b)) / 2)
      g.a = [c[0] - Math.cos(r) * L, c[1] - Math.sin(r) * L]
      g.b = [c[0] + Math.cos(r) * L, c[1] + Math.sin(r) * L]
      cambio()
    }
    const co = () => {
      const v = num($("gPa").value.replace("−", "-"))
      if (!isFinite(v) || !v) return $("gPa").focus()
      marca()
      const d = pt2(g.a, g.b),
        L = lar(d),
        n = [(-d[1] / L) * v, (d[0] / L) * v],
        q = { k: seq++, a: [g.a[0] + n[0], g.a[1] + n[1]], b: [g.b[0] + n[0], g.b[1] + n[1]] }
      GL.push(q)
      gq = q.k
      cambio()
      avisar(`Guía paralela a ${n2(Math.abs(v))} m.`)
    }
    $("gPc").onclick = co
    $("gVi").onclick = () => aliV(g.a, g.b)
    if (dC)
      $("gRe").onclick = () => {
        marca()
        const c = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2]
        g.a = rot(g.a, c, dC)
        g.b = rot(g.b, c, dC)
        cambio()
        avisar("Guía a escuadra con la cancha.")
      }
    $("gPa").onkeydown = (e) => {
      if (e.key === "Enter") co()
    }
    $("gBo").onclick = () => {
      marca()
      GL = GL.filter((x) => x !== g)
      gq = null
      cambio()
      avisar("Guía borrada. Lo podés deshacer.")
    }
    if ($("gBt"))
      $("gBt").onclick = async () => {
        if (!(await preguntar("¿Borrar todas las guías de la planta?", "Las piezas no se mueven. Lo podés deshacer."))) return
        marca()
        GL = GL.filter((x) => x.c)
        gq = null
        cambio()
      }
  }
  $("bI").onclick = () => {
    UI.im = UI.im === false
    guardaUI()
    pintaL()
    avisar(UI.im ? "Imán prendido: las piezas se pegan a bordes, esquinas y guías." : "Imán apagado.")
  }
  $("bGu").onclick = () => (cv != null ? iniGC({}) : empezar({ ln: "gu" }))
  // ===== guías y regla en cortes y fachadas. Coordenadas del dibujo: u a lo largo del corte, h la altura
  const mC = (p) => [oc.x + (p[0] - W / 2) / oc.z, oc.y - (p[1] - A / 2) / oc.z],
    // también con los estilos de modelo: antes se ocultaban aunque la capa estuviera prendida
    visGC = () => (enC() && cx && CA.gui ? GL.filter((g) => g.c && (g.t || g.c === cv)) : []),
    ptsGC = (g) =>
      g.t
        ? [
            [0, g.a[2]],
            [Math.max(1, cx.L), g.a[2]],
          ]
        : [g.a, g.b].map((p) => [aCU(cx, p[0], p[1])[0], p[2]]),
    ponGC = (g, a, b) => {
      if (g.t) g.a[2] = g.b[2] = a[1]
      else {
        g.a = [...deCU(cx, a[0]), a[1]]
        g.b = [...deCU(cx, b[0]), b[1]]
      }
    },
    nomCL = (c) => (typeof c.k === "string" ? BI[c.k] : pz(c.k) ? E[pz(c.k).e].n : ((y) => (y ? y.n || SI[y.t].n : "el dibujo"))(Y.find((y) => y.k === c.k)))
  function vertC(sin = new Set()) {
    const v = new Map()
    for (const c of capL) {
      if (sin.has(c.k) || c.te) continue
      const n = nomCL(c)
      for (const q of c.ls) if (q.c.length < 60) for (const p of q.c) v.set(p[0].toFixed(2) + p[1].toFixed(2), { p, n })
    }
    return [...v.values()].slice(0, 1500)
  }
  function bordeC(m, T0) {
    let b = null
    const mi = (a, c, n) => {
      const v = pt2(a, c),
        L = lar(v)
      if (L < 0.05) return
      const u = [v[0] / L, v[1] / L],
        x = pt2(a, m),
        k = pun(x, u),
        s = Math.abs(x[0] * -u[1] + x[1] * u[0])
      const w = s - Math.min(0.45 * T0, L * 0.08 * T0)
      if (s < T0 && k > -T0 && k < L + T0 && (!b || w < b.w)) b = { s, w, q: [a, c], u, L, n, p: [a[0] + u[0] * k, a[1] + u[1] * k] }
    }
    for (const c of capL) {
      if (c.te) continue
      const n = nomCL(c)
      for (const q of c.ls) for (let i = 0; i < q.c.length - (q.z ? 0 : 1); i++) mi(q.c[i], q.c[(i + 1) % q.c.length], n)
    }
    return b
  }
  const vertCM = (m, T0) => {
    let b = null
    for (const t of vertC()) {
      const d = lar(pt2(t.p, m))
      if (d < T0 && (!b || d < b.d)) b = { ...t, d }
    }
    return b
  }
  // punto afinado: esquina, pie de la perpendicular, borde, nivel u horizontal y vertical
  function afinaC(m) {
    const T0 = 10 / oc.z,
      a = gC.p[gC.p.length - 1]
    if (!imOn(gC.ev)) return { p: m }
    const t = vertCM(m, T0)
    if (t) return { p: t.p, tx: "Esquina de " + t.n }
    const e = bordeC(m, T0)
    if (a && e) {
      const k = pun(pt2(e.q[0], a), e.u),
        f = [e.q[0][0] + e.u[0] * k, e.q[0][1] + e.u[1] * k]
      if (k > 0 && k < e.L && lar(pt2(f, m)) < T0 * 1.4 && lar(pt2(f, a)) > 0.02) return { p: f, tx: "Perpendicular a " + e.n }
    }
    if (a) {
      const dx = m[0] - a[0],
        dy = m[1] - a[1]
      if (Math.abs(dy) < T0 && Math.abs(dx) > T0) {
        const c = e && Math.abs(e.u[1]) > 0.05 && [e.q[0][0] + (e.u[0] * (a[1] - e.q[0][1])) / e.u[1], a[1]]
        return c && lar(pt2(c, m)) < T0 * 1.5 ? { p: c, tx: "Horizontal, hasta " + e.n } : { p: [m[0], a[1]], tx: "Horizontal" }
      }
      if (Math.abs(dx) < T0 && Math.abs(dy) > T0) {
        const c = e && Math.abs(e.u[0]) > 0.05 && [a[0], e.q[0][1] + (e.u[1] * (a[0] - e.q[0][0])) / e.u[0]]
        if (c && lar(pt2(c, m)) < T0 * 1.5) return { p: c, tx: "Vertical, hasta " + e.n }
        for (let l = N[0]; l <= N[1]; l++) if (Math.abs(cota(l) - m[1]) < T0) return { p: [a[0], cota(l)], tx: "Vertical, hasta " + nom(l) }
        return { p: [a[0], m[1]], tx: "Vertical" }
      }
    }
    if (e) return { p: e.p, tx: "Sobre " + e.n }
    for (let l = N[0]; l <= N[1]; l++) if (Math.abs(cota(l) - m[1]) < T0) return { p: [m[0], cota(l)], tx: nom(l) }
    return { p: m }
  }
  function iniGC(o) {
    if (vm !== "2") {
      vm = "2"
      panelC()
      arma3()
    }
    cieCa()
    elegir(null)
    arma3()
    gC = { p: [], ...o }
    document.body.classList.add("dib")
    barraGC()
    dib3()
  }
  function finGC() {
    if (!gC) return
    gC = null
    document.body.classList.remove("dib")
    $("dib").hidden = true
    $("gz").hidden = true
    dib3()
  }
  function barraGC() {
    const b = $("dib"),
      n = gC.p.length
    b.hidden = false
    b.innerHTML = gC.me
      ? `<span id="meT">${n ? "Tocá el segundo punto." : "Tocá el primer punto. Se pega a esquinas, bordes y niveles."}</span>${n ? '<button id="dO">Medir otra</button>' : ""}<button id="dC" class="pri">Listo</button>`
      : `<span>${n ? "Tocá el segundo punto." : "Tocá un borde para poner la guía ahí, o cualquier otro lugar para trazarla con dos puntos."}</span>${n ? "" : '<button id="dH">Horizontal</button><button id="dVe">Vertical</button>'}<button id="dC">Cancelar</button>`
    $("dC").onclick = finGC
    if ($("dO"))
      $("dO").onclick = () => {
        gC.p = []
        gC.fin = 0
        barraGC()
        dib3()
      }
    // sin puntería: entra por el centro de la pantalla y después se ajusta en la ficha
    const di = (h) => nuevaGC([oc.x, h ? Math.round(oc.y * 100) / 100 : oc.y], h ? [oc.x + 10, Math.round(oc.y * 100) / 100] : [oc.x, oc.y + 10])
    if ($("dH")) $("dH").onclick = () => di(1)
    if ($("dVe")) $("dVe").onclick = () => di(0)
  }
  function nuevaGC(a, b) {
    marca()
    const g = { k: seq++, c: cv, a: [], b: [] }
    ponGC(g, a, b)
    GL.push(g)
    CA.gui = true
    finGC()
    cambio()
    gq = g.k
    ficha()
    dib3()
    avisar("Guía agregada en " + nomC(corC(cv)).split(",")[0] + ".")
  }
  function puntoGC(m) {
    if (gC.me) {
      if (gC.fin) {
        if (performance.now() - gC.tf < 600) return
        gC.p = []
        gC.fin = 0
      }
      const q = afinaC(m).p,
        a = gC.p[gC.p.length - 1]
      if (a && lar(pt2(a, q)) < 3 / oc.z) {
        gC.fin = gC.p.length > 1 ? 1 : 0
        gC.tf = performance.now()
      } else gC.p.push([...q])
      barraGC()
      return dib3()
    }
    if (!gC.p.length) {
      const T0 = 10 / oc.z,
        e = !vertCM(m, T0 * 0.6) && bordeC(m, T0)
      if (e) return nuevaGC(e.q[0], e.q[1])
      gC.p.push([...afinaC(m).p])
      barraGC()
      return dib3()
    }
    const q = afinaC(m).p
    if (lar(pt2(gC.p[0], q)) < 0.05) return
    nuevaGC(gC.p[0], q)
  }
  function cercaGC(p) {
    if (modo !== "ed") return null
    let b = null
    const m = mC(p)
    for (const g of visGC()) {
      const [a, c] = ptsGC(g),
        v = pt2(a, c),
        L = lar(v) || 1,
        s = (Math.abs((m[0] - a[0]) * v[1] - (m[1] - a[1]) * v[0]) / L) * oc.z
      if (s < 7 && (!b || s < b.s)) b = { s, g }
    }
    return b && b.g
  }
  function mueveGC(m, e) {
    const d = gD,
      g = d.g
    Object.assign(g, JSON.parse(d.s))
    const [a, b] = ptsGC(g),
      v = pt2(a, b),
      L = lar(v) || 1,
      n = [-v[1] / L, v[0] / L],
      T0 = 8 / oc.z
    let t = pun(pt2(d.m, m), n)
    pegC = null
    if (imOn(e)) {
      let r = null
      const pr = (p) => {
        const k = pun(pt2(a, p), n) - t
        if (Math.abs(k) < T0 && (!r || Math.abs(k) < Math.abs(r.k))) r = { k, p }
      }
      for (const x of (d.T = d.T || vertC())) if (lar(pt2(x.p, m)) * oc.z < (x.pl ? 40 : 260)) pr(x.p)
      if (Math.abs(v[1]) < 1e-6) for (let l = N[0]; l <= N[1]; l++) pr([m[0], cota(l)])
      if (r) {
        t += r.k
        pegC = r.p
      } else if (Math.abs(v[1]) < 1e-6) t = Math.round((a[1] + n[1] * t) * 100) / 100 / n[1] - a[1] / n[1]
    }
    const mu = (p) => [p[0] + n[0] * t, p[1] + n[1] * t]
    ponGC(g, mu(a), mu(b))
    d.mv = 1
    gq = g.k
    dib3()
  }
  function sueltaGC() {
    const d = gD
    gD = pegC = null
    if (d.mv) {
      marca(d.ft)
      cambio()
    }
    elegir(null)
    gq = d.g.k
    ficha()
    dib3()
  }
  function fichaGC(g) {
    const f = $("ficha"),
      [a, b] = ptsGC(g),
      v = pt2(a, b),
      ho = Math.abs(v[1]) < 1e-4 * lar(v),
      an = ((((Math.atan2(v[1], v[0]) * 180) / PI + 180.004) % 180) - 0.004) || 0,
      ot = GL.filter((x) => x.c === cv && !x.t)
    f.hidden = false
    document.body.classList.add("fi", "fd")
    f.innerHTML = `<div class="ti"><h2>Línea guía</h2><button id="fX" aria-label="Cerrar">×</button></div><p class="s">${g.t ? "En todos los cortes y fachadas" : esc(nomC(corC(cv)))}. Arrastrala para moverla. Las piezas se pegan a ella con el imán.</p><div class="num">${ho ? `<label for="gHh">Altura (m)<input id="gHh" inputmode="text" value="${n3(a[1])}"></label>` : ""}${g.t ? "" : `<label for="gAn">Ángulo (°)<input id="gAn" inputmode="decimal" value="${gr2(an)}"></label>`}<label for="gPa">Paralela a (m)<input id="gPa" inputmode="text" placeholder="5 o -5"></label></div><div class="fila"><button id="gPc">Copiar en paralelo</button></div>${ho ? `<label class="sd" for="gTo">Ver en todos los cortes y fachadas<input type="checkbox" role="switch" id="gTo" ${g.t ? "checked" : ""}></label>` : ""}<div class="fila pie"><button id="gBo">Borrar guía</button>${ot.length > 1 ? `<button id="gBt">Borrar las ${ot.length} de este corte</button>` : ""}</div>`
    const nu = (id, h) => {
      const x = $(id)
      if (!x) return
      x.onfocus = () => x.select()
      x.onkeydown = (e) => {
        if (e.key === "Enter") id === "gPa" ? $("gPc").click() : x.blur()
      }
      if (h)
        x.onchange = () => {
          const v = num(x.value.replace("−", "-").replace("+", "").replace("°", ""))
          if (!isFinite(v)) return ficha()
          marca()
          h(v)
          cambio()
          dib3()
        }
    }
    $("fX").onclick = () => {
      gq = null
      ficha()
      dib3()
    }
    nu("gHh", (v) => ponGC(g, [a[0], v], [b[0], v]))
    nu("gAn", (v) => {
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        r = rad(v),
        L = Math.max(5, lar(pt2(a, b)) / 2)
      ponGC(g, [c[0] - Math.cos(r) * L, c[1] - Math.sin(r) * L], [c[0] + Math.cos(r) * L, c[1] + Math.sin(r) * L])
    })
    nu("gPa")
    $("gPc").onclick = () => {
      const k = num($("gPa").value.replace("−", "-"))
      if (!isFinite(k) || !k) return $("gPa").focus()
      marca()
      const L = lar(v),
        n = v[0] < 0 || (Math.abs(v[0]) < 1e-9 && v[1] > 0) ? [v[1] / L, -v[0] / L] : [-v[1] / L, v[0] / L],
        q = { ...JSON.parse(JSON.stringify(g)), k: seq++ }
      ponGC(q, [a[0] + n[0] * k, a[1] + n[1] * k], [b[0] + n[0] * k, b[1] + n[1] * k])
      GL.push(q)
      gq = q.k
      cambio()
      dib3()
      avisar(`Guía paralela a ${n2(Math.abs(k))} m.`)
    }
    if ($("gTo"))
      $("gTo").onchange = (e) => {
        marca()
        if (e.target.checked) g.t = 1
        else {
          delete g.t
          g.c = cv
          ponGC(g, a, b)
        }
        cambio()
        dib3()
      }
    $("gBo").onclick = () => {
      marca()
      GL = GL.filter((x) => x !== g)
      gq = null
      cambio()
      dib3()
      avisar("Guía borrada. Lo podés deshacer.")
    }
    if ($("gBt"))
      $("gBt").onclick = async () => {
        if (!(await preguntar("¿Borrar las guías de este corte?", "Las piezas no se mueven. Lo podés deshacer."))) return
        marca()
        GL = GL.filter((x) => !ot.includes(x))
        gq = null
        cambio()
        dib3()
      }
  }
  // dibujo encima del corte
  const capGC = capaC
  capaC = function () {
    capGC()
    if (!enC() || !cx) return
    const f = (v) => v.toFixed(1),
      cu = (p) => `<rect x="${f(p[0] - 6)}" y="${f(p[1] - 6)}" width="12" height="12" fill="none" stroke="#0b7fc2" stroke-width="2.6"/>`,
      li = (a, b, co, w, da) => {
        const p = pxC(...a),
          q = pxC(...b),
          v = pt2(p, q),
          L = lar(v) || 1,
          u = [v[0] / L, v[1] / L],
          k = pun(pt2(p, [W / 2, A / 2]), u),
          R = W + A
        return `<path d="M${f(p[0] + u[0] * (k - R))} ${f(p[1] + u[1] * (k - R))}L${f(p[0] + u[0] * (k + R))} ${f(p[1] + u[1] * (k + R))}" fill="none" stroke="${co}" stroke-width="${w}" ${da ? `stroke-dasharray="${da}"` : ""}/>`
      }
    let h = ""
    for (const g of visGC()) {
      const [a, b] = ptsGC(g),
        on = g.k === gq,
        co = on ? "#E20613" : "#0b7fc2"
      h += li(a, b, co, on ? 2.4 : 1.4, "10 5")
      if (Math.abs(b[1] - a[1]) < 1e-6) {
        const y = pxC(0, a[1])[1]
        if (y > 0 && y < A) h += `<text x="12" y="${f(y - 5)}" text-anchor="start" fill="${co}">${sg(r2(a[1]))}</text>`
      }
    }
    if (pegC && (gd || gD)) h += cu(pxC(...pegC))
    if (gC) {
      const s = gC.c && !gC.fin ? afinaC(gC.c) : null
      if (gC.me) {
        const q = gC.p.map((p) => [...p])
        if (s && q.length && lar(pt2(q[q.length - 1], s.p)) > 2 / oc.z) q.push(s.p)
        const x = q.map((p) => pxC(...p))
        if (x.length > 1) h += `<path d="${cam(x)}" fill="none" stroke="var(--bg)" stroke-width="5"/><path d="${cam(x)}" fill="none" stroke="#0b7fc2" stroke-width="2.4"/>`
        let tt = 0
        for (let i = 1; i < q.length; i++) {
          const L = lar(pt2(q[i - 1], q[i]))
          tt += L
          if (L * oc.z > 34) h += `<text x="${f((x[i - 1][0] + x[i][0]) / 2)}" y="${f((x[i - 1][1] + x[i][1]) / 2 - 8)}" text-anchor="middle" class="me" fill="${K3("#ffffff", "#141418")}">${n2(L)} m</text>`
        }
        h += gC.p.map((p) => ((c) => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="4.5" fill="#0b7fc2" stroke="#fff" stroke-width="1.6"/>`)(pxC(...p))).join("")
        if (q.length > 1 && $("meT")) {
          const v = pt2(q[q.length - 2], q[q.length - 1])
          $("meT").innerHTML = `<b>${n2(lar(v))} m</b> <small>horizontal ${n2(Math.abs(v[0]))} · altura ${n2(Math.abs(v[1]))} · ${gr2((Math.atan2(v[1], Math.abs(v[0])) * 180) / PI)}°</small>${q.length > 2 ? `<br><small>Total ${n2(tt)} m</small>` : ""}`
        }
      } else if (gC.p.length) {
        if (s && lar(pt2(gC.p[0], s.p)) > 0.02) h += li(gC.p[0], s.p, "#E20613", 1.6, "8 5")
        h += cu(pxC(...gC.p[0]))
      } else if (gC.c) {
        const T0 = 10 / oc.z,
          e = !vertCM(gC.c, T0 * 0.6) && bordeC(gC.c, T0)
        if (e) {
          h += li(e.q[0], e.q[1], "#E20613", 1.4, "8 5")
          const p = pxC(...e.q[0]),
            q = pxC(...e.q[1])
          h += `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}" stroke="#E20613" stroke-width="5"/>`
        }
      }
      if (s && (gC.me || gC.p.length || s.tx)) h += cu(pxC(...s.p))
      const z = $("gz")
      z.hidden = !(s && s.tx)
      if (s && s.tx) {
        z.textContent = s.tx
        z.style.left = "50%"
        z.style.top = "76px"
      }
    }
    if (h) $("cs").insertAdjacentHTML("beforeend", h)
  }
  const cieGC = cierraC
  cierraC = function () {
    finGC()
    if (cv != null && gq != null && (GL.find((x) => x.k === gq) || {}).c) gq = null
    cieGC()
  }
  const abrGC = abreC
  abreC = function (k, m) {
    finGC()
    if (k !== cv) gq = null
    return abrGC(k, m)
  }
  // al soltar la selección con Escape, las flechas del corte también se van
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") setTimeout(() => enC() && gz && gz.children.length && !sel && !si && !ms.size && arma3(), 0)
  })
  addEventListener(
    "keydown",
    (e) => {
      if (!gC || document.querySelector("dialog[open]")) return
      if (e.key === "Escape") {
        e.stopImmediatePropagation()
        finGC()
      }
      if (e.key === "Enter" && gC.me && gC.p.length > 1 && !e.target.closest("button")) {
        gC.fin = 1
        gC.tf = 0
        dib3()
      }
    },
    true,
  )
  // ===== regla, como la de Archicad: punto a punto, con tramo, X, Y, ángulo, total y área
  $("bMe").onclick = () => (cv != null ? iniGC({ me: 1 }) : empezar({ me: 1 }))
  function puntoR(m) {
    const T0 = 12 / V.z,
      a = dib.p[dib.p.length - 1]
    if (!imOn(dib.ev)) return { p: m }
    const t = cercaP(m, T0)
    if (t) return { p: t.p, ti: t.ti, tx: NomK(t.ti) + " de " + t.n }
    if (a) {
      // al pie de la perpendicular: el ancho real de una circulación
      let b = null
      for (const l of dib.bl.B) {
        const k = pun(pt2(a, l.q[0]), l.w)
        if (Math.abs(k) < 0.02) continue
        const f = [a[0] + l.w[0] * k, a[1] + l.w[1] * k],
          h = pun(pt2(l.q[0], f), l.u),
          D = lar(pt2(f, m))
        if (D < T0 * 1.3 && (l.inf || (h > -0.05 && h < l.L + 0.05)) && (!b || D < b.D)) b = { D, f, l }
      }
      if (b) return { p: b.f, tx: "Perpendicular a " + b.l.n, pe: 1, l: b.l }
    }
    const l = cercaL(m, T0)
    if (l) {
      const k = pun(pt2(l.q[0], m), l.u)
      return { p: [l.q[0][0] + l.u[0] * k, l.q[0][1] + l.u[1] * k], tx: "Sobre " + l.n, l }
    }
    if (a) {
      const q = segP(a, m, 0)
      if (lar(pt2(q, m)) < 8 / V.z) return { p: q }
    }
    return { p: m }
  }
  const barMe = barra
  barra = function () {
    if (!dib || !dib.me) return barMe()
    const b = $("dib"),
      n = dib.p.length
    b.hidden = false
    b.innerHTML = `<span id="meT">${n ? "" : "Tocá el primer punto. Se pega a esquinas y bordes."}</span>${n ? '<button id="dU">Sacar punto</button><button id="dO">Medir otra</button>' : ""}<button id="dC" class="pri">Listo</button>`
    if (n) {
      $("dU").onclick = () => {
        dib.p.pop()
        dib.fin = 0
        barra()
        redib()
      }
      $("dO").onclick = otraM
    }
    $("dC").onclick = finDib
  }
  const otraM = () => {
    dib.p = []
    dib.fin = 0
    barra()
    redib()
  }
  const punMe = punto
  punto = function (m) {
    if (!dib || !dib.me) return punMe(m)
    if (dib.fin) {
      if (performance.now() - dib.tf < 600) return
      dib.p = []
      dib.fin = 0
    }
    const q = puntoR(m).p,
      a = dib.p[dib.p.length - 1]
    // tocar dos veces el mismo lugar cierra la medición
    if (a && lar(pt2(a, q)) < 3 / V.z) (dib.fin = dib.p.length > 1 ? 1 : 0), (dib.tf = performance.now())
    else dib.p.push([...q])
    barra()
    redib()
  }
  const terMe = terminar
  terminar = function () {
    if (!dib || !dib.me) return terMe()
    if (dib.p.length > 1) dib.fin = 1
    redib()
  }
  $("svg").addEventListener("pointermove", (e) => dib && dib.me && (dib.ev = { altKey: e.altKey }), true)
  addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || dib || gC || (esc3 && cv == null) || modo !== "ed" || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector("dialog[open]")) return
    $("bMe").click()
  })
  const pinMe = pinta
  pinta = function () {
    pinMe()
    if (!dib || !dib.me || esc3) return
    const z = V.z,
      d = dib
    d.bl = d.bl || blancos([])
    const s = d.c && !d.fin ? puntoR(d.c) : null,
      q = d.p.map((p) => [...p])
    if (s && q.length && lar(pt2(q[q.length - 1], s.p)) > 2 / z) q.push(s.p)
    const T = (x, y, t, g) =>
      `<text transform="translate(${x} ${y})" y="${g || 0}" font-size="${14 / z}" style="fill:var(--ink);font-weight:700;paint-order:stroke;stroke:var(--bg);stroke-width:${5 / z}">${t}</text>`
    let h = "",
      tt = 0
    const Q = q.map(aXY),
      ar = Q.length > 2 ? Math.abs(Q.reduce((a, p, i) => a + p[0] * Q[(i + 1) % Q.length][1] - Q[(i + 1) % Q.length][0] * p[1], 0)) / 2 : 0
    if (Q.length > 2) h += `<path d="${cam(q)}Z" style="fill:#0b7fc2" fill-opacity=".1"/><path d="M${q[q.length - 1]}L${q[0]}" style="stroke:#0b7fc2" stroke-width="1.2" stroke-dasharray="3 5" ${NV}/>`
    if (q.length > 1) h += `<path d="${cam(q)}" fill="none" style="stroke:var(--bg)" stroke-width="5" ${NV}/><path d="${cam(q)}" fill="none" style="stroke:#0b7fc2" stroke-width="2.4" ${NV}/>`
    for (let i = 1; i < q.length; i++) {
      const v = pt2(q[i - 1], q[i]),
        L = lar(v),
        // el número va al costado del tramo, no encima
        n = gV(-v[1] / L, v[0] / L),
        k = n[1] > 0 ? -1 : 1,
        o = iV(n[0] * k * (Math.abs(n[0]) * 18 + 13), n[1] * k * (Math.abs(n[0]) * 18 + 13))
      tt += L
      if (L * z > 34) h += T((q[i - 1][0] + q[i][0]) / 2 + o[0] / z, (q[i - 1][1] + q[i][1]) / 2 + o[1] / z, n2(L) + " m", 5 / z)
    }
    h += d.p.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${4.5 / z}" style="fill:#0b7fc2;stroke:#fff" stroke-width="1.6" ${NV}/>`).join("")
    if (s) {
      if (s.l) h += `<path d="${s.l.inf ? lineaG({ a: s.l.q[0], b: s.l.q[1] }) : cam(s.l.q)}" style="stroke:#0b7fc2" stroke-width="4" stroke-opacity=".5" fill="none" ${NV}/>`
      h += marcaK(s.p, s.ti, 5.5, 2.4)
    }
    $("im").innerHTML = h
    $("hd").innerHTML = ""
    $("pet").hidden = true
    if (s && s.tx) {
      $("gz").hidden = false
      $("gz").textContent = s.tx
      $("gz").style.left = "50%"
      $("gz").style.top = "76px"
    }
    if ($("meT") && d.p.length) {
      const n = Q.length
      let t = "Tocá el segundo punto."
      if (n > 1) {
        const a = Q[n - 2],
          b = Q[n - 1],
          dx = b[0] - a[0],
          dy = b[1] - a[1]
        t = `<b>${n2(Math.hypot(dx, dy))} m</b> <small>X ${n2(Math.abs(dx))} · Y ${n2(Math.abs(dy))} · ${gr2((Math.atan2(dy, dx) * 180) / PI)}°</small>${n > 2 ? `<br><small>Total ${n2(tt)} m · Área ${n2(ar)} m²</small>` : ""}`
      }
      $("meT").innerHTML = t
    }
  }
  // ===== orientación de la planta
  let vueR = 0
  function giraV(g) {
    cancelAnimationFrame(vuelo)
    cancelAnimationFrame(vueR)
    const c = mun(W / 2, A / 2),
      g0 = rv,
      d = nA(g - g0),
      t0 = performance.now(),
      pon = (k) => {
        ponRv(k === 1 ? g : g0 + d * k)
        const q = gV(c[0], c[1])
        V = { x: -q[0] * V.z, y: -q[1] * V.z, z: V.z }
        pinta()
      }
    const fin = () => {
      pon(1)
      UI.rv = rv
      guardaUI()
      lbK = ""
      if (!$("ficha").hidden) ficha()
    }
    if (Math.abs(d) < 0.01 || matchMedia("(prefers-reduced-motion:reduce)").matches) return fin()
    ;(function p(t) {
      const q = Math.min(1, Math.max(0, (t - t0) / 350))
      if (q === 1) return fin()
      pon(q * q * (3 - 2 * q))
      vueR = requestAnimationFrame(p)
    })(t0)
  }
  // deja la línea horizontal o vertical: lo que pida menos giro
  function aliV(a, b) {
    const h = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI
    let d = (((-h - rv) % 90) + 90) % 90
    if (d > 45) d -= 90
    giraV(rv + d)
    const k = Math.abs(difC(a, b))
    avisar(k > 0.004 && k < 1 ? `Vista alineada a esa línea, que está torcida ${gr2(k)}° respecto de la cancha.` : "Vista alineada. Las piezas no se movieron.")
  }
  const nomRv = () => (!rv ? "Como los planos" : Math.abs(nA(rv + angC())) < 0.01 ? "Cancha derecha" : "Girada " + gr2(rv) + "°")
  // niveles en 3D
  const lisN3 = () => {
    const h =
      `<option value="t" ${solo3 ? "" : "selected"}>Todos los niveles</option>` +
      Array.from({ length: N[1] - N[0] + 1 }, (_, i) => N[1] - i)
        .map((l) => `<option value="${l}" ${solo3 && l === nl ? "selected" : ""}>Solo ${nom(l).toLowerCase()} (${cotaT(l)})</option>`)
        .join("")
    if ($("n3").innerHTML !== h && $("n3")._h !== h) {
      $("n3").innerHTML = h
      $("n3")._h = h
    }
    $("n3").value = solo3 ? String(nl) : "t"
    pinN3()
  }
  $("n3").onchange = (e) => {
    solo3 = e.target.value !== "t"
    if (solo3) nl = +e.target.value
    const p = typeof sel === "number" && pz(sel)
    if (solo3 && p && lp(p) !== nl) elegir(null)
    pisos()
    arma3()
  }
  $("rCa").onclick = () => giraV(-angC())
  $("rLi").onclick = () => empezar({ ln: "vi" })
  $("r90").onclick = () => giraV(rv + 90)
  $("rPl").onclick = () => giraV(0)
  // los textos sueltos quedan horizontales; los que van sobre una línea, nunca cabeza abajo
  function endereza() {
    if (!rv) return
    for (const t of $("v").querySelectorAll("text")) {
      if (t.closest(".der")) continue
      const o = t.dataset.o !== undefined ? t.dataset.o : (t.dataset.o = t.getAttribute("transform") || ""),
        an = +(/rotate\(([-\d.e]+)/.exec(o) || [0, 0])[1]
      let x
      if (!an) x = o ? `${o} rotate(${-rv})` : `rotate(${-rv} ${t.getAttribute("x") || 0} ${t.hasAttribute("x") ? t.getAttribute("y") || 0 : 0})`
      else {
        const e = nA(an + rv)
        x = e > 90.5 || e < -90.5 ? `${o} rotate(180) translate(0 ${0.7 * parseFloat(t.getAttribute("font-size") || 0)})` : o
      }
      t.setAttribute("transform", x)
    }
  }
  const armN = arma3
  arma3 = function () {
    armN()
    lisN3()
  }
  const pinV = pinta
  pinta = function () {
    pinV()
    if (!esc3) endereza()
    const b = $("gV").querySelector("b"),
      n = nomRv()
    if (b.textContent !== n) b.textContent = n
    $("avS").hidden = !CA.sd
  }
  $("avS").querySelector("button").onclick = () => {
    solo(false)
    if (!$("capas").hidden) capas()
    if (pest === "X") auxiliar()
    pinta()
    if (esc3) arma3()
  }
  if (typeof UI.rv === "number") ponRv(UI.rv)
  pintaL()

  // ===== comparar dos alternativas: misma cámara, una de cada lado de la línea. Solo se mira
  let tcm = 0
  // corre algo con el armado de otra alternativa y deja todo como estaba
  const conAlt = (s, f) => {
    const o = [P, AB, N, Y, Q, X, H, U, CT, ES3, GL, AN, seq, nl, hi]
    hi = null
    try {
      poner(s)
      return f()
    } finally {
      ;[P, AB, N, Y, Q, X, H, U, CT, ES3, GL, AN, seq, nl, hi] = o
    }
  }
  const resumen = () => {
    const l = P.map((p) => ({ p, t: cota(lp(p)) + dzP(p) + perfil(p, cir3(p)).b }))
    const se = {}
    for (const p of P) {
      const x = E[p.e].u.s
      se[x.id] = (se[x.id] || 0) + p.m
    }
    return {
      m: enMesa(),
      q: sinAs(),
      de: deMas(),
      gr: tribunas(),
      pu: pubE()[0],
      pp: pubE()[1],
      pb: P.reduce((a, p) => a + (lp(p) === 0 ? p.m : 0), 0),
      nv: new Set(P.map(lp)).size,
      h: l.length ? Math.max(...l.map((x) => x.t)) : 0,
      se,
    }
  }
  function panelCm() {
    const a = resumen(),
      b = conAlt(cm.s, resumen),
      di = (x, d = 0) => (Math.abs(x) < 0.5 * 10 ** -d ? "=" : (x > 0 ? "+" : "−") + new Intl.NumberFormat("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(x))),
      fi = (n, x, y, f, d) => `<tr><th scope="row">${n}</th><td>${f(x)}</td><td>${f(y)}</td><td>${di(y - x, d)}</td></tr>`,
      m2 = (v) => n0.format(v) + " m²",
      sx = PR.p.filter((s) => a.se[s.id] || b.se[s.id])
    $("cmP").innerHTML =
      `<div class="ti"><h2>Comparar</h2><button id="cmX" aria-label="Salir de la comparación">×</button></div><table><thead><tr><th></th><th scope="col">${esc(act().n)}</th><th scope="col">${esc(cm.n)}</th><th scope="col">Diferencia</th></tr></thead><tbody>` +
      fi("Altura máxima", a.h, b.h, (v) => n2(v) + " m", 2) +
      fi("Superficie asignada", a.m, b.m, m2) +
      fi("Sin asignar", a.q, b.q, m2) +
      (a.de + b.de > 0.5 ? fi("De más", a.de, b.de, m2) : "") +
      fi("En planta baja", a.pb, b.pb, m2) +
      fi("Niveles ocupados", a.nv, b.nv, n0.format) +
      (PLZ1.total && (a.pu || b.pu)
        ? `</tbody><tbody><tr><th colspan="4" class="gr">Espectadores del estadio</th></tr>` +
          fi("Espectadores totales", a.pu, b.pu, n0.format) +
          fi("Espectadores sentados", a.pu - a.pp, b.pu - b.pp, n0.format) +
          fi("Espectadores parados", a.pp, b.pp, n0.format) +
          fi("Contra el programa", a.pu - PLZ1.total, b.pu - PLZ1.total, (v) => (v > 0 ? "+" : "") + n0.format(v)) +
          [...new Map([...a.gr, ...b.gr].map((t) => [t.id, t])).values()]
            .sort((x, y) => x.o - y.o)
            .map((t) => {
              const u = a.gr.find((x) => x.id === t.id) || { m: 0, g: 0 },
                v = b.gr.find((x) => x.id === t.id) || { m: 0, g: 0 },
                c = (x) => (x.m ? `${n0.format(x.g)}<small>${n0.format(x.m)} m²</small>` : "—"),
                d = v.g - u.g
              return `<tr><th scope="row">${esc(t.n)}</th><td>${c(u)}</td><td>${c(v)}</td><td>${di(d)}<small>${di(v.m - u.m)} m²</small></td></tr>`
            })
            .join("")
        : "") +
      `</tbody><tbody><tr><th colspan="4" class="gr">Por sector</th></tr>${sx.map((s) => fi(esc(s.n), a.se[s.id] || 0, b.se[s.id] || 0, m2)).join("")}</tbody></table><p class="s">La altura máxima es la cota más alta de lo que pusiste, medida desde ±0,00. No cuenta lo existente.</p>`
    $("cmX").onclick = () => setModo("ed")
    $("cmA").textContent = act().n
    $("cmB").textContent = cm.n
  }
  function ponLin() {
    const x = Math.round(W * cm.x)
    $("cmL").style.left = x + "px"
    $("svB").style.clipPath = `inset(0 0 0 ${x}px)`
    $("cmL")
      .querySelector("button")
      .setAttribute("aria-valuenow", Math.round(cm.x * 100))
    if (esc3) dib3()
  }
  // planta: copia dibujada de la otra alternativa, con el mismo encuadre
  function otraP() {
    clearTimeout(tcm)
    if (!cm || esc3) return
    cm.en = true
    try {
      conAlt(cm.s, () => pinta())
      const c = $("v").cloneNode(true)
      c.querySelectorAll("[id]").forEach((e) => {
        if (!/^(gl|ed|ra|pt)/.test(e.id)) e.removeAttribute("id")
      })
      c.removeAttribute("id")
      c.querySelectorAll("[tabindex]").forEach((e) => e.removeAttribute("tabindex"))
      $("svB").replaceChildren(c)
      pinta()
    } finally {
      cm.en = false
    }
  }
  const pinCm = pinta
  pinta = function () {
    pinCm()
    if (WEB && !(cm && cm.en)) pinCu()
    if (!cm || cm.en) return
    $("svB").style.display = esc3 ? "none" : ""
    if (esc3) return
    const g = $("svB").firstChild
    if (g) g.setAttribute("transform", $("v").getAttribute("transform"))
    clearTimeout(tcm)
    tcm = setTimeout(otraP, g ? 140 : 0)
  }
  // 3D: dos grupos en la misma escena, cada uno en su mitad
  const tiraG = (g) => {
    esce.remove(g)
    g.traverse((o) => {
      if (o.geometry && !o.userData.fijo) o.geometry.dispose()
      if (o.material) {
        if (o.material.map && !o.userData.fijo) o.material.map.dispose()
        o.material.dispose()
      }
    })
  }
  const armCm = arma3
  arma3 = function () {
    armCm()
    if (!cm || !gr || cm.en) return
    const a = gr
    cm.en = true
    try {
      if (cm.g) tiraG(cm.g)
      gr = null
      conAlt(cm.s, () => armCm())
      cm.g = gr
    } finally {
      gr = a
      cm.en = false
    }
    dib3()
  }
  function dosM() {
    const x = Math.round(W * cm.x)
    R3.setScissorTest(true)
    for (const [g, o, a, b] of [
      [gr, cm.g, 0, x],
      [cm.g, gr, x, W - x],
    ]) {
      if (!g || b < 1) continue
      g.visible = true
      if (o) o.visible = false
      R3.setScissor(a, 0, b, A)
      if (R3.shadowMap.enabled) R3.shadowMap.needsUpdate = true
      R3.render(esce, cam3)
    }
    gr.visible = true
    R3.setScissorTest(false)
  }
  function compara(id) {
    const o = AL.l.find((x) => x.id === id)
    if (!o) return
    guardaAct()
    finDib()
    if (esN) verEsc(0)
    if (cv != null) cierraC()
    setModo("pub")
    cm = { id, n: o.n, s: o.s, x: 0.5 }
    document.body.classList.add("cmp")
    for (const i of ["cmP", "cmL", "cmA", "cmB"]) $(i).hidden = false
    panelCm()
    medir()
    if (esA() !== "M" && !esc3) ir.M()
    ponLin()
    esc3 ? arma3() : otraP()
  }
  function saleC() {
    clearTimeout(tcm)
    if (cm.g && esce) tiraG(cm.g)
    cm = null
    document.body.classList.remove("cmp")
    for (const i of ["cmP", "cmL", "cmA", "cmB"]) $(i).hidden = true
    $("svB").replaceChildren()
    if (gr) gr.visible = true
  }
  {
    const l = $("cmL")
    let id = null
    l.onpointerdown = (e) => {
      id = e.pointerId
      l.setPointerCapture(id)
      e.stopPropagation()
    }
    l.onpointermove = (e) => {
      if (e.pointerId !== id || !cm) return
      const b = $("esc").getBoundingClientRect()
      cm.x = Math.max(0.02, Math.min(0.98, (e.clientX - b.left) / b.width))
      ponLin()
    }
    l.onpointerup = l.onpointercancel = () => (id = null)
    l.onkeydown = (e) => {
      const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key]
      if (!d || !cm) return
      e.preventDefault()
      e.stopPropagation()
      cm.x = Math.max(0.02, Math.min(0.98, cm.x + d))
      ponLin()
    }
    const e1 = elegir,
      e2 = elegirS
    elegir = (s) => (cm ? undefined : e1(s))
    elegirS = (s) => (cm ? undefined : e2(s))
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && cm && !document.querySelector("dialog[open]")) setModo("ed")
    })
  }

  // ===== celular: las mesas y la ficha son una hoja que sube y baja
  const cel = matchMedia("(max-width:820px)")
  {
    const b = document.body,
      R = document.documentElement,
      asa = $("asa"),
      alto = (n) => [52, Math.round(innerHeight * 0.44), Math.round(innerHeight * 0.84)][n]
    let n = 0,
      an = null,
      ar = null
    const pon = () => {
        if (!cel.matches) {
          b.style.removeProperty("--hj")
          b.style.removeProperty("--hp")
          return
        }
        const fi = !$("ficha").hidden,
          nada = (b.classList.contains("dib") && !fi) || (modo === "pub" && !fi && !cm),
          h = nada ? 0 : alto(n)
        R.classList.toggle("hj0", n === 0)
        R.classList.toggle("hj2", n === 2)
        R.classList.toggle("hjn", nada)
        b.style.setProperty("--hj", h + "px")
        b.style.setProperty("--hp", (nada ? 0 : Math.min(h, alto(1)) + 18) + "px")
        asa.setAttribute("aria-valuenow", n)
      },
      a = (v) => {
        n = Math.max(0, Math.min(2, v))
        pon()
      }
    // al elegir algo sube a media altura; al cerrarlo vuelve a donde estaba
    let fi0 = false
    const mira = () => {
      const f = !$("ficha").hidden || !!cm
      if (f && !fi0) {
        an = n
        if (n === 0) n = 1
      } else if (!f && fi0 && an != null) {
        n = an
        an = null
      }
      fi0 = f
      pon()
    }
    new MutationObserver(mira).observe(b, { attributes: true, attributeFilter: ["class"] })
    new MutationObserver(mira).observe($("ficha"), { attributes: true, attributeFilter: ["hidden"] })
    asa.onpointerdown = (e) => {
      ar = { y: e.clientY, h: alto(n), t: performance.now(), m: 0 }
      asa.setPointerCapture(e.pointerId)
      b.classList.add("arr")
    }
    asa.onpointermove = (e) => {
      if (!ar) return
      ar.m = ar.y - e.clientY
      b.style.setProperty("--hj", Math.max(30, Math.min(alto(2), ar.h + ar.m)) + "px")
    }
    asa.onpointerup = asa.onpointercancel = () => {
      if (!ar) return
      const h = ar.h + ar.m,
        v = ar.m / (performance.now() - ar.t)
      b.classList.remove("arr")
      if (Math.abs(ar.m) < 6) a(n === 0 ? 1 : n === 1 ? 2 : 0)
      else if (Math.abs(v) > 0.5) a(n + Math.sign(v))
      else a([0, 1, 2].reduce((m, i) => (Math.abs(alto(i) - h) < Math.abs(alto(m) - h) ? i : m), 0))
      ar = null
    }
    asa.onkeydown = (e) => {
      if (e.key === "ArrowUp") a(n + 1)
      if (e.key === "ArrowDown") a(n - 1)
    }
    $("mesas").addEventListener("click", () => n === 0 && a(1))
    cel.addEventListener("change", pon)
    addEventListener("resize", pon)
    pon()
  }

  // ===== controles
  function setModo(m) {
    if (cm) saleC()
    modo = m
    document.body.classList.toggle("pub", m === "pub")
    $("aux").hidden = $("hist").hidden = m === "pub"
    if (!$("capas").hidden) capas()
    $("mPub").classList.toggle("on", m === "pub")
    $("mEd").classList.toggle("on", m === "ed")
    $("mPub").ariaPressed = m === "pub"
    $("mEd").ariaPressed = m === "ed"
    if (typeof sel === "string" || m === "pub") sel = null
    if (m === "pub") {
      finDib()
      si = pa = xb = null
      ms.clear()
      if (mv) modoVarias(false)
    }
    medir()
    cambio()
  }
  $("mPub").onclick = () => setModo("pub")
  $("mEd").onclick = () => setModo("ed")
  for (const [i, k] of [
    ["vC", "C"],
    ["vE", "E"],
    ["vM", "M"],
  ])
    $(i).onclick = () => {
      if (esc3) dos()
      ir[k]()
    }
  const ponMe = () => {
    document.body.classList.toggle("sm", !!UI.sm)
    $("oM").ariaPressed = String(!UI.sm)
    $("oM").title = UI.sm ? "Mostrar las mesas" : "Ocultar las mesas"
  }
  $("oM").onclick = () => {
    UI.sm = !UI.sm
    guardaUI()
    ponMe()
  }
  ponMe()
  $("zi").parentNode.dataset.z = 1
  function cieCa() {
    if (!UI.cf && !$("capas").hidden) $("vX").click()
  }
  for (const i of ["svg", "tresd"]) $(i).addEventListener("pointerdown", cieCa, true)
  $("vX").onclick = () => {
    const o = $("capas").hidden
    if (!o && UI.cf) {
      delete UI.cf
      guardaUI()
    }
    $("capas").hidden = !o
    $("vX").ariaExpanded = o
    if (o) capas()
  }
  $("zi").onclick = () => (esc3 ? zoom3(1 / 1.25) : zoom(1.4))
  $("zo").onclick = () => (esc3 ? zoom3(1.25) : zoom(1 / 1.4))
  const vol = (a, b) => {
    if (!a.length) return
    b.push(foto())
    poner(a.pop())
    if (typeof sel === "number" ? !pz(sel) : sel && !lista().includes(sel)) sel = null
    if (si && !sy()) si = null
    if (!esen()) {
      esN = 0
    }
    if (pa && !parche()) pa = null
    ms = new Set([...ms].filter(hayE))
    nodo = null
    cambio()
  }
  $("undo").onclick = () => vol(atras, adel)
  $("redo").onclick = () => vol(adel, atras)
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
      if (dib) finDib()
      else if (!$("capas").hidden && !UI.cf) $("vX").click()
      else elegir(null)
    }
    if (e.key === "Enter" && dib && !e.target.closest("button")) terminar()
    if ((e.key === "Delete" || e.key === "Backspace") && (si || pa) && modo === "ed" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      e.preventDefault()
      borrarS()
    }
    if ((e.key === "Delete" || e.key === "Backspace") && ms.size && modo === "ed" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      e.preventDefault()
      const o = lisE().filter((x) => x.T !== "p")
      grupo().length ? devolverVarias(grupo()) : borraVarias(o)
    }
    if (modo === "ed" && (e.ctrlKey || e.metaKey) && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      const k = e.key.toLowerCase()
      if (k === "z") {
        e.preventDefault()
        $(e.shiftKey ? "redo" : "undo").click()
      }
      if (k === "y") {
        e.preventDefault()
        $("redo").click()
      }
    }
  })
  $("sec").innerHTML = '<option value="">Todos los sectores</option>' + PR.p.map((s) => `<option value="${s.id}">${esc(s.n)}</option>`).join("")
  $("sec").onchange = () => {
    const v = $("sec").value
    hi = null
    if (v && P.some((p) => E[p.e].u.s.id === v)) resaltar({ t: "s", id: v })
    else {
      auxiliar()
      pinta()
      if (esc3) arma3()
    }
    $("ban").scrollTop = $("ban").scrollLeft = 0
  }
  $("q").oninput = () => {
    auxiliar()
    $("ban").scrollTop = $("ban").scrollLeft = 0
  }
  // ===== recorridos: los pasos de los esquemas, resueltos en cada alternativa
  // RC: "n"+espacio = dónde está en la mesa ("p12" masa, "y9" símbolo, "@x,y,nivel" punto). "s"+paso = 1 confirmado, 2 vale igual
  const RQ = WEB && window.REC
  let gR = null,
    fR = WEB ? window.CAU_DATOS.diagramas || [] : [],
    rs = null, // recorrido elegido
    aR = null, // espacio que se está ubicando
    dR = null // lo que se dibuja
  const grR = () => (gR = gR || RQ.grafo(PR.p, fR)),
    recR = () => fR.filter((r) => r.tipo === "recorrido").sort((a, b) => a.d.n.localeCompare(b.d.n, "es")),
    VER = { ram: 1, esc: 1, nuc: 1 },
    TIY = { calle: ["ped", "sec", "veh"], paso: ["ped", "sec", "veh"], filtro: ["ped", "sec", "veh"], rampa: ["ram"], nucleo: ["nuc", "esc", "ram"], circ: ["cir", "cis"], espera: [], espacio: [] }
  // geometría de cualquier elemento: contorno o línea, y los niveles que toca
  function geR(k) {
    if (k === "calle") return { k, q: G.mz, ab: 1, a: 0, b: 0, tol: 4 }
    if (k[0] === "@") {
      const [x, y, l] = k.slice(1).split(",").map(Number)
      return { k, q: [[x, y]], ab: 1, a: l, b: l, tol: 12 }
    }
    const i = +k.slice(1)
    if (k[0] === "p") {
      const p = pz(i)
      if (!p) return null
      const g = { k, p, q: cir3(p), a: lp(p), b: lp(p), tol: 1.5 }
      // una grada inclinada llega a los niveles que alcanza su altura
      if (vlm(p).t !== "r" || p.vs) {
        const z = cota(lp(p)) + dzP(p),
          t = z + perfil(p).b
        while (g.a > N[0] && cota(g.a - 1) >= z - 0.6) g.a--
        while (g.b < N[1] && cota(g.b + 1) <= t + 0.6) g.b++
        g.v = g.b > g.a
      }
      return g
    }
    const y = Y.find((y) => y.k === i)
    if (!y || y.t === "eje") return null
    return rig(y) ? { k, y, q: esqY(y).map((p) => aM(y, p)), a: y.a, b: y.b, v: !!VER[y.t], tol: 3 } : { k, y, q: y.p, ab: 1, a: y.a, b: y.b, v: !!VER[y.t], tol: 4 }
  }
  const segR = (p, a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
      return [a[0] + dx * t, a[1] + dy * t]
    },
    laR = (g) => (g.q.length < 2 ? [[g.q[0], g.q[0]]] : g.q.map((p, i) => [p, g.q[(i + 1) % g.q.length]]).slice(0, g.ab ? -1 : undefined)),
    cruR = (a, b, c, d) => {
      const x = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]),
        e = x(a, b, c),
        f = x(a, b, d),
        g = x(c, d, a),
        h = x(c, d, b)
      if (e * f >= 0 || g * h >= 0) return null
      const t = e / (e - f)
      return [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t]
    }
  // el punto donde dos elementos quedan más cerca
  function juR(A, B) {
    if (!B.ab && A.q.some((p) => dentro(p, B.q))) {
      const p = A.q.find((p) => dentro(p, B.q))
      return { d: 0, p, q: p }
    }
    if (!A.ab && B.q.some((p) => dentro(p, A.q))) {
      const p = B.q.find((p) => dentro(p, A.q))
      return { d: 0, p, q: p }
    }
    let m = { d: 1e9 }
    for (const [a, b] of laR(A))
      for (const [c, d] of laR(B)) {
        const x = cruR(a, b, c, d)
        if (x) return { d: 0, p: x, q: x }
        for (const [p, q] of [[a, segR(a, c, d)], [b, segR(b, c, d)], [segR(c, a, b), c], [segR(d, a, b), d]]) {
          const k = Math.hypot(p[0] - q[0], p[1] - q[1])
          if (k < m.d) m = { d: k, p, q }
        }
      }
    return m
  }
  // dónde está un espacio del esquema en esta alternativa
  function ancR(id) {
    const n = grR().N.get(id)
    if (!n) return null
    const v = (RC["n" + id] || []).filter((k) => k[0] === "@" || geR(k))
    if (v.length) return { l: v, a: 1 }
    if (n.t === "calle") return { l: ["calle"] }
    let l = n.f ? P.filter((p) => p.e === n.f) : []
    if (l.length) return { l: l.map((p) => "p" + p.k) }
    // lo que no tiene m² propios hay que ubicarlo; una circulación puede estar incluida en la masa
    if (n.u && !abierto(n.u.id) && (n.f || n.t === "circ")) l = P.filter((p) => p.e === n.u.id)
    if (n.u && n.u.s && junto(n.u.s)) l = P.filter((p) => p.e === n.u.s.id)
    return l.length ? { l: l.map((p) => "p" + p.k), u: n.u.id } : null
  }
  // camino entre dos espacios: contacto directo o por circulaciones, rampas, escaleras y núcleos
  function uneR(A, B) {
    const ge = new Map(),
      G1 = (k) => (ge.has(k) ? ge.get(k) : (ge.set(k, geR(k)), ge.get(k))),
      ys = CA && Y.filter((y) => y.t !== "eje").map((y) => "y" + y.k),
      ju = new Map(),
      J = (a, b) => {
        const k = a + "|" + b
        if (!ju.has(k)) ju.set(k, juR(G1(a), G1(b)))
        return ju.get(k)
      },
      fin = new Set(B.l)
    let cola = [],
      cerca = null
    const visto = new Set()
    for (const k of A.l) {
      const g = G1(k)
      if (g) for (let l = g.a; l <= g.b; l++) cola.push([{ k, l }]), visto.add(k + "|" + l)
    }
    for (let v = 0; v < 5 && cola.length; v++) {
      const sig = []
      for (const c of cola) {
        const u = c[c.length - 1],
          g = G1(u.k)
        for (const k of [...B.l, ...ys]) {
          if (k === u.k || c.some((x) => x.k === k)) continue
          const h = G1(k)
          if (!h) continue
          for (let l = g.v || c.length === 1 ? g.a : u.l; l <= (g.v || c.length === 1 ? g.b : u.l); l++) {
            if (l < h.a || l > h.b) continue
            if (c.length === 1 && !g.v && l !== u.l) continue
            const j = J(u.k, k),
              ok = j.d <= Math.max(g.tol, h.tol)
            if (!ok) {
              if (fin.has(k) && (!cerca || j.d < cerca.d)) cerca = { ...j, l, k: u.k, h: k }
              continue
            }
            const n = [...c.slice(0, -1), { ...u, p: j.p, s: l }, { k, l, q: j.q }]
            if (fin.has(k)) return { ok: true, c: n, via: n.slice(1, -1).map((x) => x.k) }
            if (visto.has(k + "|" + l)) continue
            visto.add(k + "|" + l)
            sig.push(n)
          }
        }
      }
      cola = sig
    }
    return { ok: false, cerca }
  }
  const nyR = (k) => {
    if (k === "calle") return "la línea municipal"
    if (k[0] === "@") return "un punto marcado, " + nom(+k.split(",")[2]).toLowerCase()
    const g = geR(k)
    return !g ? "" : g.y ? `${g.y.n || SI[g.y.t].n}, ${rango(g.y).toLowerCase()}` : `${E[g.p.e].n}, ${nom(lp(g.p)).toLowerCase()}`
  }
  const coR = (k) => {
    const g = k === "calle" || k[0] === "@" ? null : geR(k)
    return k === "calle" ? "la línea municipal" : !g ? "el punto marcado" : g.y ? g.y.n || SI[g.y.t].n : E[g.p.e].n
  }
  // estado de cada paso de un recorrido
  // lo medido vale hasta que cambie algo de la alternativa o de los esquemas
  let mmR = { s: "", g: null, m: new Map() }
  function mideR(r) {
    const s = JSON.stringify([P, Y, RC, N, H, AB])
    if (mmR.s !== s || mmR.g !== grR()) mmR = { s, g: grR(), m: new Map() }
    if (!mmR.m.has(r)) mmR.m.set(r, mide1(r))
    return mmR.m.get(r)
  }
  const MAL = ["no", "falta", "corte", "viejo"]
  // dónde se une este recorrido con los demás, y si esa unión está resuelta
  function unionR(m) {
    const id = new Set(m.ps.map((s) => s.id)),
      o = []
    for (const r of recR()) {
      if (r === m.r) continue
      const q = mideR(r)
      m.ns.forEach((x, i) => {
        if (!x.n || x.n.t === "calle") return
        const j = q.ns.findIndex((y) => y.id === x.id)
        if (j < 0) return
        const en = j && !id.has(q.ps[j - 1].id) ? q.ps[j - 1] : null,
          sa = j < q.ps.length && !id.has(q.ps[j].id) ? q.ps[j] : null,
          fi = j === q.ns.length - 1
        if (!en && !sa && !fi) return
        const p = [en, sa].filter((s) => s && MAL.includes(s.r))
        o.push({ i, r, t: en && sa ? "Se cruza con" : en ? "Acá llega" : sa ? "Acá se separa" : "Acá termina", mal: p.length, p, ot: !p.length && q.mal })
      })
    }
    return o
  }
  function mide1(r) {
    const g = grR(),
      ns = r.d.p.map((k) => ({ id: g.ali(k), n: g.N.get(g.ali(k)) })),
      ps = []
    ns.forEach((x) => (x.a = x.n && ancR(x.id)))
    for (let i = 1; i < ns.length; i++) {
      const a = ns[i - 1],
        b = ns[i],
        id = a.id + ">" + b.id,
        m = RC["s" + id] || 0,
        s = { id, a, b, m }
      if (!a.n || !b.n || !g.F.has(id)) s.e = "viejo"
      else if (!a.a || !b.a) s.e = "falta"
      else if (a.a.u && a.a.u === b.a.u) s.e = "den"
      else if (a.a.l.some((k) => b.a.l.includes(k))) (s.e = "ok"), (s.mis = 1)
      else {
        s.u = uneR(a.a, b.a)
        s.e = s.u.ok ? "ok" : "no"
      }
      s.r = s.e === "ok" ? (m ? "si" : "prop") : s.e === "no" ? (m === 2 ? "igual" : m === 1 ? "corte" : "no") : s.e
      ps.push(s)
    }
    const c = (k) => ps.filter((s) => k.includes(s.r)).length
    return { r, ns, ps, si: c(["si", "igual"]), prop: c(["prop"]), den: c(["den"]), mal: c(["no", "falta", "corte", "viejo"]), corte: c(["corte"]) }
  }
  const uniT = (n) => (n === 1 ? "1 unión sin terminar" : n + " uniones sin terminar"),
    malU = (m) => unionR(m).filter((u) => u.mal).length
  const resR = (m) => {
    const u = malU(m),
      t = resR1(m)
    return u ? `${t}. Tiene ${uniT(u)}` : t
  }
  const resR1 = (m) =>
    m.mal
      ? `${m.corte ? "Se cortó. " : ""}${m.mal === 1 ? "Falta resolver 1 paso" : `Faltan resolver ${m.mal} pasos`} de ${m.ps.length}`
      : m.prop
        ? `${m.prop === 1 ? "Queda 1 paso" : `Quedan ${m.prop} pasos`} por confirmar`
        : m.den
          ? m.den === m.ps.length ? "Todo queda adentro de una masa sin abrir" : `Resuelto. ${m.den === 1 ? "1 paso queda" : m.den + " pasos quedan"} adentro de una masa sin abrir`
          : "Completo"
  // elementos de la mesa que podrían ser ese paso, el más cercano a sus vecinos primero
  function sugR(m, i) {
    const x = m.ns[i],
      t = TIY[x.n.t] || []
    if (!t.length || (x.a && x.a.a) || x.n.t === "calle") return null
    const usa = new Set(m.ns.flatMap((o) => (o !== x && o.a && o.a.a ? o.a.l : []))),
      ve = [m.ns[i - 1], m.ns[i + 1]].flatMap((o) => (o && o.a ? o.a.l : [])).map(geR).filter(Boolean)
    if (!ve.length) return null
    const l = Y.filter((y) => t.includes(y.t) && !usa.has("y" + y.k))
      .map((y) => {
        const g = geR("y" + y.k)
        return { k: "y" + y.k, d: Math.min(...ve.map((v) => (Math.max(v.a, g.a) <= Math.min(v.b, g.b) ? juR(v, g).d : 60))) }
      })
      .sort((a, b) => a.d - b.d)
    return l[0] && l[0].d <= 5 ? l[0].k : null
  }
  const ES_R = { si: ["✓", "Confirmado"], igual: ["✓", "Vale igual, decidido por ustedes"], prop: ["?", "Conecta. Falta confirmar"], den: ["–", "Adentro de la misma masa, sin abrir"], no: ["!", ""], corte: ["!", "Estaba confirmado y se cortó"], falta: ["!", ""], viejo: ["!", "El esquema cambió"] }
  const porR = (s) => {
    if (s.r === "falta") return "Falta ubicar " + (s.a.a ? s.b : s.a).n.n.toLowerCase()
    if (s.e === "ok" && s.u && s.u.via.length) return `${ES_R[s.r][1]}. Por ${s.u.via.map(nyR).join(" y ")}`
    if (s.e !== "no") return ES_R[s.r][1]
    const c = s.u.cerca,
      may = (t) => t[0].toUpperCase() + t.slice(1),
      t = c ? `${may(coR(c.k))} queda a ${n0.format(Math.max(1, c.d))} m de ${coR(c.h)}, en ${nom(c.l).toLowerCase()}` : "Están en distinto nivel: falta una rampa, escalera o núcleo que los una"
    return s.r === "igual" ? ES_R.igual[1] : (s.r === "corte" ? ES_R.corte[1] + ". " : "") + t
  }
  function panelR() {
    const l = recR()
    if (rs && !l.some((r) => r.id === rs)) rs = null
    const b = $("ban"),
      arriba = b.scrollTop
    if (!rs) {
      const M = l.map(mideR),
        gru = new Map()
      for (const m of M) (gru.get(m.r.d.q) || gru.set(m.r.d.q, []).get(m.r.d.q)).push(m)
      b.innerHTML = `<div class="ent"><h3>Recorridos en ${esc(act().n)}</h3><p class="s">${l.length ? "Vienen de los esquemas. Elegí uno para verlo en el plano y resolver sus pasos." : "Todavía no hay recorridos. En los esquemas, hacé doble clic en un espacio para guardar cómo se llega."}</p>${(() => {
        const n = M.filter((m) => m.mal || malU(m)).length
        return l.length ? `<p class="s" style="margin-top:6px"><b style="color:${n ? "var(--link)" : "inherit"}">${n ? (n === 1 ? "1 recorrido inconcluso" : n + " recorridos inconclusos") : "Ningún recorrido inconcluso"}</b> de ${l.length}.</p>` : ""
      })()}${[...gru]
        .map(([q, g]) => `<h3>${esc(RQ.per(q).n)}</h3><div class="rR">${g.map((m) => `<button data-rr="${esc(m.r.id)}"><i style="background:${RQ.per(q).c}"></i><span><b>${esc(m.r.d.n)}</b><small class="${m.mal || malU(m) ? "mal" : ""}">${esc(resR(m))}</small></span></button>`).join("")}</div>`)
        .join("")}<p style="margin-top:14px"><a href="diagramas.html" style="color:var(--link)">Ir a los esquemas</a></p></div>`
      b.querySelectorAll("[data-rr]").forEach((x) => (x.onclick = () => eligeR(x.dataset.rr)))
      return
    }
    const r = l.find((r) => r.id === rs),
      m = mideR(r),
      un = unionR(m),
      li = []
    m.ns.forEach((x, i) => {
      if (i) {
        const s = m.ps[i - 1]
        li.push(
          `<div class="pR ${s.r}"><i>${ES_R[s.r][0]}</i><span>${esc(porR(s))}</span>${s.r === "prop" ? `<button data-ok="${esc(s.id)}">Confirmar</button>` : s.r === "no" || s.r === "corte" ? `<button data-ig="${esc(s.id)}">Vale igual</button>` : s.r === "si" || s.r === "igual" ? `<button data-qu="${esc(s.id)}" aria-label="Quitar la confirmación">Quitar</button>` : ""}</div>`,
        )
      }
      if (!x.n) return li.push('<div class="nR"><b>Un paso que ya no está en los esquemas</b></div>')
      const g = sugR(m, i),
        ub = x.a ? (x.a.u ? "Adentro de " + E[x.a.u].n + ", " + [...new Set(x.a.l.map((k) => nom(geR(k).a).toLowerCase()))].join(" y ") : x.n.t === "calle" && !x.a.a ? "Desde la línea municipal" : [...new Set(x.a.l.map(nyR))].join("; ")) : "Sin ubicar"
      li.push(
        `<div class="nR${x.a ? "" : " mal"}"><b>${esc(x.n.n)}</b><small>${esc(ub)}</small>${g ? `<p>¿Es ${esc(nyR(g))}? <button data-us="${esc(x.id)}|${g}">Sí, usarla</button></p>` : ""}<div class="fila"><button data-ub="${esc(x.id)}">${x.a && x.a.a ? "Cambiar" : "Ubicar en el plano"}</button>${x.a && x.a.a ? `<button data-so="${esc(x.id)}">Quitar</button>` : ""}${!x.a && x.n.u && x.n.f ? `<button data-tr="${esc(abierto(x.n.u.id) ? x.n.f : x.n.u.id)}">Traer de la mesa auxiliar</button>` : ""}</div>${un.filter((u) => u.i === i).map((u) => `<button class="uR${u.mal ? " mal" : ""}" data-un="${esc(u.r.id)}"><i style="background:${RQ.per(u.r.d.q).c}"></i><span>${u.t} “${esc(u.r.d.n)}”${u.mal ? `<small>Inconcluso: ${esc(porR(u.p[0]).replace(/^./, (c) => c.toLowerCase()))}</small>` : u.ot ? "<small>Está inconcluso en otro tramo</small>" : ""}</span></button>`).join("")}</div>`,
      )
    })
    b.innerHTML = `<div class="ent"><div class="fila"><button id="rV">‹ Todos</button><button id="rA">Acercar</button>${m.prop > 1 ? `<button id="rC" class="pri">Confirmar los ${m.prop} que conectan</button>` : ""}</div><h3>${esc(r.d.n)}</h3><p class="s">${esc(RQ.per(r.d.q).n)}. ${esc(resR(m))}.</p><div class="lR" style="--rc:${RQ.per(r.d.q).c}">${li.join("")}</div></div>`
    b.scrollTop = arriba
    const pon = (f) => {
      marca()
      f()
      cambio()
    }
    $("rV").onclick = () => eligeR(null)
    $("rA").onclick = acercaR
    if ($("rC")) $("rC").onclick = () => pon(() => m.ps.forEach((s) => s.r === "prop" && (RC["s" + s.id] = 1)))
    const oye = (a, f) => b.querySelectorAll(`[data-${a}]`).forEach((x) => (x.onclick = () => f(x.dataset[a])))
    oye("ok", (k) => pon(() => (RC["s" + k] = 1)))
    oye("ig", (k) => pon(() => (RC["s" + k] = 2)))
    oye("qu", (k) => pon(() => delete RC["s" + k]))
    oye("so", (k) => pon(() => delete RC["n" + k]))
    oye("us", (k) => pon(() => (RC["n" + k.split("|")[0]] = [k.split("|")[1]])))
    oye("un", (k) => eligeR(k))
    oye("ub", (k) => ubicaR(k))
    oye("tr", (e) => {
      $("tP").click()
      $("sec").value = E[e].u.s.id
      auxiliar()
      elegir(e)
    })
  }
  function eligeR(k) {
    rs = k
    if (pest !== "R") {
      pest = "R"
      if (esN) esN = 0
    }
    elegir(null)
    auxiliar()
    $("ban").scrollTop = 0
    pinta()
    if (esc3) arma3()
  }
  // lo que hay que dibujar: una línea por elementos, con su altura
  function lineaR(m) {
    const T1 = []
    const cen = (g) => (g.ab ? g.q[Math.floor(g.q.length / 2)] : g.p ? [g.p.x, g.p.y] : g.y.p[0]),
      add = (p, l, f) => p && T1.push({ x: p[0], y: p[1], l, f }),
      // recorre un elemento desde donde entra hasta donde sale
      por = (k, q, l0, p, l1) => {
        const g = geR(k)
        if (!g || !q || !p) return
        if (g.y && VER[g.y.t] && l0 !== l1) {
          const su = l1 > l0,
            ls = Array.from({ length: Math.abs(l1 - l0) }, (_, i) => (su ? l0 + i : l0 - 1 - i))
          if (g.y.t === "nuc") return add(g.y.p[0], l0), add(g.y.p[0], l1)
          if (g.y.e) {
            for (const l of ls) {
              const c = piezas(g.y, l).cm.map((c) => [aM(g.y, c), l + c[2]])
              ;(su ? c : c.reverse()).forEach((c) => add(c[0], c[1]))
            }
            return
          }
          const c = g.q.map((q, i) => [q, g.a + ((g.b - g.a) * i) / (g.q.length - 1)]).filter((c) => c[1] >= Math.min(l0, l1) && c[1] <= Math.max(l0, l1))
          return (su ? c : c.reverse()).forEach((c) => add(c[0], c[1]))
        }
        if (g.ab && g.q.length > 1 && g.y) {
          // sobre una circulación se sigue su trazado
          const en = (p) => {
              let m = { d: 1e9 },
                s = 0
              laR(g).forEach(([a, b]) => {
                const c = segR(p, a, b),
                  d = Math.hypot(c[0] - p[0], c[1] - p[1])
                if (d < m.d) m = { d, s: s + Math.hypot(c[0] - a[0], c[1] - a[1]) }
                s += Math.hypot(b[0] - a[0], b[1] - a[1])
              })
              return m.s / (s || 1)
            },
            a = en(q),
            b = en(p),
            c = tramo(g.q, Math.min(a, b), Math.max(a, b))
          return (a <= b ? c : c.reverse()).forEach((c) => add(c, l0))
        }
        add(l0 === l1 || !g.p ? null : cen(g), (l0 + l1) / 2)
      }
    let ult = null // último elemento y por dónde se entró
    const ini = (x) => {
      const k = x.a.l[0],
        g = geR(k)
      ult = { k, q: null, l: g.a }
      return g
    }
    m.ns.forEach((x, i) => {
      if (!i) return
      const s = m.ps[i - 1]
      if (s.e === "ok" && s.u) {
        const c = s.u.c
        if (ult && ult.q && ult.k === c[0].k) por(ult.k, ult.q, ult.l, c[0].p, c[0].s)
        else if (c[0].k !== "calle") add(cen(geR(c[0].k)), c[0].s, i === 1 ? 1 : 0)
        add(c[0].p, c[0].s, c[0].k === "calle" ? 1 : 0)
        for (let j = 1; j < c.length; j++) {
          add(c[j].q, c[j].l)
          if (j < c.length - 1) por(c[j].k, c[j].q, c[j].l, c[j].p, c[j].s), add(c[j].p, c[j].s)
        }
        const f = c[c.length - 1]
        ult = { k: f.k, q: f.q, l: f.l }
        T1[T1.length - 1].f = 1
      } else if (s.e === "no") {
        // falta la conexión: se marca con trazo cortado
        const a = s.u.cerca,
          A1 = geR(s.a.a.l[0]),
          B1 = geR(s.b.a.l[0]),
          p = a ? a.p : A1.k === "calle" ? juR(A1, B1).p : cen(A1),
          q = a ? a.q : cen(B1),
          l = a ? a.l : B1.a
        add(p, a ? a.l : A1.a, i === 1 ? 1 : 0)
        add(q, l)
        T1[T1.length - 1].no = 1
        T1[T1.length - 1].f = 1
        ult = { k: a ? a.h : B1.k, q, l }
      } else if (s.e === "falta") ult = null
    })
    // si el recorrido termina adentro de una masa, llega hasta su centro
    const z = m.ns[m.ns.length - 1]
    if (z.a && T1.length) {
      const g = geR(z.a.l[0])
      if (g && g.p) {
        add(cen(g), ult && ult.k === z.a.l[0] ? ult.l : g.a)
        T1[T1.length - 1].f = 2
      }
    }
    return T1.filter((t, i) => !i || t.no || t.f || Math.hypot(t.x - T1[i - 1].x, t.y - T1[i - 1].y) > 0.05 || t.l !== T1[i - 1].l)
  }
  const activoR = () => {
    if (!RQ || pest !== "R" || !rs || modo !== "ed") return null
    const r = fR.find((r) => r.id === rs)
    if (!r) return null
    const m = mideR(r)
    // los que se unen con este, más tenues
    return { c: RQ.per(r.d.q).c, t: lineaR(m), o: [...new Set(unionR(m).map((u) => u.r))].map((r) => ({ c: RQ.per(r.d.q).c, t: lineaR(mideR(r)) })) }
  }
  function pintaR() {
    let g = $("rutR")
    if (!RQ) return
    if (!g) {
      g = document.createElementNS(NS, "g")
      g.id = "rutR"
      g.setAttribute("pointer-events", "none")
      $("v").insertBefore(g, $("hd"))
    }
    dR = activoR()
    if (!dR || esc3 || !dR.t.length) return (g.innerHTML = "")
    const z = V.z,
      { t, c } = dR
    let h = "",
      halo = ""
    for (const o of dR.o)
      for (let i = 1; i < o.t.length; i++) halo += `<path d="M${o.t[i - 1].x} ${o.t[i - 1].y}L${o.t[i].x} ${o.t[i].y}" fill="none" stroke="${o.c}" stroke-opacity=".45" stroke-width="3" ${o.t[i].no ? 'stroke-dasharray="2 8"' : ""} stroke-linecap="round" ${NV}/>`
    for (let i = 1; i < t.length; i++) {
      const a = t[i - 1],
        b = t[i],
        en = Math.min(a.l, b.l) <= nl && Math.max(a.l, b.l) >= nl,
        d = `M${a.x} ${a.y}L${b.x} ${b.y}`
      halo += `<path d="${d}" fill="none" style="stroke:var(--bg)" stroke-opacity="${en ? 0.9 : 0.5}" stroke-width="9" stroke-linecap="round" ${NV}/>`
      h += `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${en ? 1 : 0.4}" stroke-width="${b.no ? 3 : 5}" ${b.no ? 'stroke-dasharray="3 9"' : ""} stroke-linecap="round" ${NV}/>`
    }
    t.forEach((p, i) => {
      if (p.f) h += `<circle cx="${p.x}" cy="${p.y}" r="${(p.f === 2 || !i ? 8 : 5) / z}" fill="${p.f === 2 ? c : "var(--bg)"}" stroke="${c}" stroke-width="3" ${NV}/>`
      const q = t[i - 1]
      if (q && Math.floor(q.l) !== Math.floor(p.l) && Number.isInteger(p.l)) h += `<text x="${p.x + 10 / z}" y="${p.y - 10 / z}" font-size="${12 / z}" style="text-anchor:start;fill:${c};paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">${esc(nom(p.l))}</text>`
    })
    g.innerHTML = halo + h
  }
  const altR = (l) => {
    const a = Math.floor(l)
    return alt(a) + (l > a ? (alt(a + 1) - alt(a)) * (l - a) : 0) + 1.2
  }
  function ruta3() {
    const d = activoR()
    if (!d || d.t.length < 2 || cA()) return
    const n0 = gr.children.length,
      col = d.c
    for (const o of d.o) for (let i = 1; i < o.t.length; i++) if (!o.t[i].no) tubo([o.t[i - 1], o.t[i]].map((p) => [p.x, p.y, altR(p.l)]), 0.4, o.c, 0.45, {})
    for (let i = 1; i < d.t.length; i++) {
      const a = d.t[i - 1],
        b = d.t[i],
        q = [a, b].map((p) => [p.x, p.y, altR(p.l)])
      if (b.no) {
        const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]),
          k = Math.max(2, Math.round(L / 5)),
          f = (t) => q[0].map((v, j) => v + (q[1][j] - v) * t)
        for (let j = 0; j < k; j++) tubo([f(j / k), f((j + 0.45) / k)], 0.5, col, 1, {})
      } else tubo(q, 0.9, col, 1, {}, i === d.t.length - 1 ? 1 : 0)
    }
    for (const p of d.t)
      if (p.f) {
        const m = new T.Mesh(new T.SphereGeometry(p.f === 2 ? 2.6 : 1.7, 16, 12), new T.MeshBasicMaterial({ color: col, transparent: true }))
        m.position.set(p.x, altR(p.l), p.y)
        gr.add(m)
      }
    // se ve siempre, aunque quede atrás de una masa, y no estorba al tocar
    gr.children.slice(n0).forEach((m) => {
      m.renderOrder = 20
      m.material.depthTest = false
      m.raycast = () => {}
    })
  }
  function acercaR() {
    const d = activoR()
    if (!d || !d.t.length) return avisar("Primero ubicá algún paso.")
    const x = d.t.map((p) => p.x),
      y = d.t.map((p) => p.y),
      c = [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2],
      an = Math.max(...x) - Math.min(...x),
      al = Math.max(...y) - Math.min(...y)
    if (esc3 && !cA()) {
      const l = d.t.map((p) => altR(p.l))
      Object.assign(ob, { x: c[0], z: c[1], y: (Math.min(...l) + Math.max(...l)) / 2, d: Math.max(190, Math.hypot(an, al) * 2.4) })
      return dib3()
    }
    const k = Math.min(5, enc2(an + 40, al + 40, 0)) * 0.85,
      cg = gV(c[0], c[1])
    V = { x: -cg[0] * k, y: -cg[1] * k, z: k }
    pinta()
  }
  // ubicar un paso: se toca una masa, un símbolo o un lugar vacío
  function ubicaR(id) {
    if (esc3) dos()
    elegir(null)
    aR = id
    const n = grR().N.get(id)
    $("avR").hidden = false
    $("avR").firstElementChild.textContent = `Tocá dónde está “${n.n}”: una masa, un símbolo o un lugar libre, en ${nom(nl).toLowerCase()}.`
    $("svg").style.cursor = "crosshair"
    if (innerWidth <= 820) document.body.classList.add("fi")
  }
  const finR = () => {
    aR = null
    $("avR").hidden = true
    $("svg").style.cursor = ""
    document.body.classList.toggle("fi", !$("ficha").hidden)
  }
  const enR = (p) => {
    const g = { q: [p], ab: 1 },
      y = Y.filter((y) => y.t !== "eje" && nl >= y.a && nl <= y.b)
        .map((y) => ["y" + y.k, juR(g, geR("y" + y.k)).d])
        .sort((a, b) => a[1] - b[1])[0]
    if (y && y[1] <= 9 / V.z) return y[0]
    const m = P.filter((q) => lp(q) === nl && dentro(p, cir3(q))).sort((a, b) => a.m - b.m)[0]
    return m ? "p" + m.k : `@${p[0].toFixed(1)},${p[1].toFixed(1)},${nl}`
  }
  if (RQ) {
    const av = document.createElement("div")
    av.id = "avR"
    av.hidden = true
    av.innerHTML = '<span role="status"></span><button>Cancelar</button>'
    $("esc").append(av)
    av.lastElementChild.onclick = finR
    let p0 = null
    $("svg").addEventListener(
      "pointerdown",
      (e) => {
        if (!aR || e.button) return
        p0 = [e.clientX, e.clientY]
        if (e.target.closest("[data-k],[data-s],[data-h],.p,.sm,.h")) e.stopImmediatePropagation()
      },
      true,
    )
    $("svg").addEventListener(
      "click",
      (e) => {
        if (!aR || !p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 6) return
        e.stopImmediatePropagation()
        const k = enR(mun(...loc(e))),
          id = aR,
          n = grR().N.get(id).n
        finR()
        marca()
        RC["n" + id] = [k]
        cambio()
        avisar(`${n}: ${nyR(k)}.`)
      },
      true,
    )
    addEventListener("keydown", (e) => e.key === "Escape" && aR && (e.stopImmediatePropagation(), finR()), true)
    // si alguien cambia los esquemas, los recorridos se actualizan solos
    let t = 0
    const otra = () => {
      clearTimeout(t)
      t = setTimeout(async () => {
        try {
          fR = await WEB.nube.diagTodo()
          gR = null
          if (pest === "R") {
            panelR()
            pinta()
            if (esc3) arma3()
          }
        } catch (e) {}
      }, 500)
    }
    WEB.nube.oye("diagramas", otra, otra)
  }
  // en la ficha de una masa o un símbolo: qué recorridos pasan por ahí
  function fichaRe() {
    if (!RQ || modo !== "ed" || $("ficha").hidden || ms.size) return
    const k = typeof sel === "number" ? "p" + sel : si ? "y" + si : null
    if (!k || (geR(k) || {}).p === undefined && !si) return
    const l = recR().filter((r) => mideR(r).ps.some((s) => [s.a, s.b].some((x) => x.a && x.a.l.includes(k)) || (s.u && s.u.ok && s.u.via.includes(k))))
    if (!l.length) return
    const d = document.createElement("div")
    d.className = "rR"
    d.innerHTML = `<p class="s">Recorridos que pasan por acá</p>${l.map((r) => `<button data-rr="${esc(r.id)}"><i style="background:${RQ.per(r.d.q).c}"></i><span>${esc(r.d.n)}</span></button>`).join("")}`
    d.querySelectorAll("button").forEach((b) => (b.onclick = () => eligeR(b.dataset.rr)))
    $("ficha").append(d)
  }
    // ===== gradas: una masa inclinada puede tener filas, vomitorios y pasillos (p.gr), y un arco puede tener otro centro para el borde exterior (p.ce)
  // Todo es opcional: sin p.gr ni p.ce la pieza es la de siempre.
  // Coordenadas de la grada: t va de 0 a 1 a lo largo (del lado 2 al lado 1), s son metros desde la línea de arranque hacia arriba de la pendiente
  const tbM = new Map(),
    tbK = (p) => [p.f, p.m, p.x, p.y, p.g, p.w, p.ri, p.an, p.nf, JSON.stringify([p.v, p.vs, p.ce, p.gr, p.f === "g" ? p.pts : 0])].join("|"),
    // guarda el resultado mientras la pieza no cambie
    tbMe = (n, p, f, ex = "") => {
      const k = n + ex + tbK(p)
      let r = tbM.get(k)
      if (r === undefined) {
        if (tbM.size > 1500) tbM.clear()
        r = f()
        tbM.set(k, r)
      }
      return r
    }
  function tbPuede(p) {
    const v = vlm(p)
    if (p.e === CANCHA || v.t === "r" || !"rsg".includes(p.f)) return false
    if (p.f === "g" && (!p.pts || p.ep || !rectoG(p.pts))) return false
    return p.f === "s" || !!p.vs || Math.abs((v.d || 0) / 90 - Math.round((v.d || 0) / 90)) < 0.01
  }
  // polígono con todos los lados a escuadra entre sí. El tramo que une un hueco con el borde va y vuelve: no cuenta
  function rectoG(q) {
    const n = q.length,
      ig = (a, b) => Math.abs(a[0] - b[0]) < 1e-3 && Math.abs(a[1] - b[1]) < 1e-3
    return q.every((a, i) => {
      const b = q[(i + 1) % n]
      return Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < 0.03 || q.some((c, j) => ig(c, b) && ig(q[(j + 1) % n], a))
    })
  }
  function tbOn(p) {
    return !!p.gr && tbPuede(p)
  }
  const tbF = (p) => tbOn(p) && !!p.gr.f && !(p.f === "s" && vlm(p).ad && (p.vs || p.ce))
  // fondo del arco con otro centro exterior, en la dirección q (radianes desde el eje de la pieza)
  function ceD(p, q) {
    const c = p.ce,
      u = Math.cos(q) * c.x + Math.sin(q) * c.y,
      d = u * u - c.x * c.x - c.y * c.y + c.r * c.r
    return d < 0 ? NaN : u + Math.sqrt(d) - p.ri
  }
  const ceOk = (p) => {
      for (let i = 0; i <= 24; i++) if (!(ceD(p, rad(p.an) * (i / 24 - 0.5)) > 0.2)) return false
      return true
    },
    ceA = (p) => {
      const a = rad(p.an),
        r = (q) => p.ri + ceD(p, q)
      let s = 0
      if (p.nf) {
        for (let i = 0; i < p.nf; i++) s += (Math.sin(a / p.nf) * (r(a * (i / p.nf - 0.5)) * r(a * ((i + 1) / p.nf - 0.5)) - p.ri * p.ri)) / 2
        return s
      }
      const n = 64
      for (let i = 0; i <= n; i++) s += (i && i < n ? (i % 2 ? 4 : 2) : 1) * (r(a * (i / n - 0.5)) ** 2 - p.ri * p.ri)
      return (s * a) / n / 6
    }
  // cambia el arco de dos centros. El centro interior no se mueve; los m² son los que da la figura
  function ceCon(p, fn) {
    const a = JSON.stringify(p)
    let r = ""
    conC(p, () => {
      fn()
      if (!(p.ri >= 0) || !ceOk(p)) r = "forma"
      else p.m = r4(ceA(p))
      if (!(p.m > 0.1)) r = "forma"
      if (r) for (const k of ["ri", "an", "m", "ce", "nf"]) p[k] = JSON.parse(a)[k]
    })
    return r
  }
  function cePon(p, si2) {
    marca()
    if (!si2) {
      conC(p, () => {
        delete p.ce
      })
      return cambio()
    }
    // arranca igual a lo que hay: el círculo que pasa por los tres puntos del borde exterior
    const x = p.vs && extV(p),
      F = rExt(p) - p.ri,
      a = rad(p.an) / 2,
      at = (q, d) => [(p.ri + d) * Math.cos(q), (p.ri + d) * Math.sin(q)]
    let c = { r: p.ri + F, x: 0, y: 0 }
    if (x && Math.abs(x[0].d - x[1].d) > 0.01) {
      const [A2, B, C] = [at(-a, x[0].d), at(0, F), at(a, x[1].d)],
        d = 2 * (A2[0] * (B[1] - C[1]) + B[0] * (C[1] - A2[1]) + C[0] * (A2[1] - B[1])),
        q = (m) => m[0] * m[0] + m[1] * m[1]
      if (Math.abs(d) > 1e-6) {
        const X0 = (q(A2) * (B[1] - C[1]) + q(B) * (C[1] - A2[1]) + q(C) * (A2[1] - B[1])) / d,
          Y0 = (q(A2) * (C[0] - B[0]) + q(B) * (A2[0] - C[0]) + q(C) * (B[0] - A2[0])) / d
        c = { r: r4(Math.hypot(B[0] - X0, B[1] - Y0)), x: r4(X0), y: r4(Y0) }
      }
    }
    if (p.vs) {
      const n = { ...p, ce: c }
      delete n.vs
      if (!ceOk(n)) c = { r: p.ri + F, x: 0, y: 0 }
    }
    ceCon(p, () => {
      delete p.vs
      p.ce = c
    })
    cambio()
  }
  // ---------- borde exterior por dos puntos: ce.p los guarda desde el centro interior, en los ejes de la pieza
  const ceL = (p, m) => rot(pt2(cenA(p), m), [0, 0], -p.g),
    ceP = (p) => (p.ce && p.ce.p && p.ce.p.every((q) => Math.abs(Math.hypot(q[0] - p.ce.x, q[1] - p.ce.y) - p.ce.r) < 0.02) ? p.ce.p : null)
  // círculo de radio r que pasa por los dos puntos y se abre hacia afuera. Con radio libre, busca el más parecido que sirva
  function ceDos(p, [A, B], r, libre) {
    const v = pt2(A, B),
      d = lar(v),
      m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
      n0 = [-v[1] / (d || 1), v[0] / (d || 1)],
      k = n0[0] * m[0] + n0[1] * m[1] > 0 ? -1 : 1,
      da = (R) => {
        if (d < 0.5 || R < d / 2 - 1e-6) return null
        const h = Math.sqrt(Math.max(0, R * R - (d * d) / 4)) * k,
          c = { r: r4(R), x: m[0] + n0[0] * h, y: m[1] + n0[1] * h, p: [A, B] },
          n = { ...p, ce: c }
        delete n.vs
        return ceOk(n) && [A, B].every((q) => Math.abs(p.ri + ceD(n, Math.atan2(q[1], q[0])) - lar(q)) < 0.02) ? c : null
      }
    let c = da(r)
    if (!c && libre) {
      let b = 1e9
      for (let i = 0; i <= 160; i++) {
        const R = (d / 2) * Math.pow(1.05, i)
        if (Math.abs(Math.log(R / r)) < b) {
          const x = da(R)
          if (x) (c = x), (b = Math.abs(Math.log(R / r)))
        }
      }
    }
    return c
  }
  // abre o cierra la grada para que sus lados pasen por los dos puntos. Los dos centros no se mueven
  function ceAbre(p) {
    const q = ceP(p)
    if (!q) return "forma"
    const [a, b] = q.map((m) => Math.atan2(m[1], m[0])).sort((x, y) => x - y),
      C = cenA(p),
      g = (a + b) / 2,
      s = JSON.stringify(p),
      gi = (m) => rot(m, [0, 0], (-g * 180) / PI),
      an = ((b - a) * 180) / PI
    if (an < 2 || an > 359) return "forma"
    p.an = an
    p.g = nA(p.g + (g * 180) / PI)
    const c = gi([p.ce.x, p.ce.y])
    p.ce = { ...p.ce, x: c[0], y: c[1], p: q.map(gi) }
    if (!ceOk(p)) {
      Object.assign(p, JSON.parse(s))
      return "forma"
    }
    p.m = r4(ceA(p))
    const R = rMed(p)
    p.x = C[0] + R * Math.cos(rad(p.g))
    p.y = C[1] + R * Math.sin(rad(p.g))
    return ""
  }
  const ceTx = (p) => {
    const d = [-0.5, 0, 0.5].map((t) => ceD(p, rad(p.an) * t))
    return `Fondo: ${n2(d[0])} m en el lado 2, ${n2(d[1])} al medio y ${n2(d[2])} en el lado 1.`
  }
  // corrimiento del centro exterior en los ejes de la pantalla
  const ceV = (p) => {
    const w = rot([p.ce.x, p.ce.y], [0, 0], p.g),
      q = aXY([w[0], w[1]]),
      o = aXY([0, 0])
    return [q[0] - o[0], q[1] - o[1]].map((v) => (Math.abs(v) < 5e-4 ? 0 : v))
  }
  function ceH(p) {
    const s = !!p.ce
    return (
      `<p class="s ex0">Borde exterior</p><div class="seg" role="group" aria-label="Borde exterior"><button data-ce="0" class="${s ? "" : "on"}" aria-pressed="${!s}">Mismo centro</button><button data-ce="1" class="${s ? "on" : ""}" aria-pressed="${s}">Centro propio</button></div><button id="ce2">${ceP(p) ? "Marcar otros dos puntos" : "Marcar dos puntos en la planta"}</button>` +
      (s
        ? `<div class="num"><label for="ceD">Diámetro exterior (m)<input id="ceD" inputmode="decimal" value="${n2(p.ce.r * 2)}"></label><label for="ceR">Radio exterior (m)<input id="ceR" inputmode="decimal" value="${n2(p.ce.r)}"></label></div>${
            ceP(p)
              ? `<p class="s">Pasa por los dos puntos que marcaste. Si cambiás el diámetro, los sigue tocando. El mínimo es ${n2(lar(pt2(...p.ce.p)))} m.</p><div class="fila"><button id="ceA">Abrir la grada hasta los puntos</button></div>`
              : ""
          }<p class="s ex0">Centro exterior, desde el interior</p><div class="num"><label for="ceX">En X (m)<input id="ceX" inputmode="text" value="${n2(ceV(p)[0])}"></label><label for="ceY">En Y (m)<input id="ceY" inputmode="text" value="${n2(ceV(p)[1])}"></label></div><p class="s">Los ejes son los de la orientación actual: ${nomRv().toLowerCase()}.${ceP(p) ? " Si lo movés a mano, suelta los puntos." : ""}</p><p class="s">${ceTx(p)} La pendiente se cuenta desde el radio interior: donde hay más fondo, la grada llega más alto. Los m² son los que da esta figura.</p>`
        : "")
    )
  }
  function ceOye(p) {
    const f = $("ficha")
    f.querySelectorAll("[data-ce]").forEach((b) => (b.onclick = () => !!+b.dataset.ce !== !!p.ce && cePon(p, !!+b.dataset.ce)))
    if ($("ce2"))
      $("ce2").onclick = () => {
        if (quieta(p)) return avisar("Está bloqueada en su lugar.")
        nl = lp(p)
        const a9 = ab
        empezar({ ln: "ce", lib: true, ks: [p.k], gk: [p.k], a9 })
      }
    if ($("ceA"))
      $("ceA").onclick = () => {
        marca()
        if (ceAbre(p)) avisar("Con esos puntos la grada no se puede abrir.")
        cambio()
      }
    for (const [i, k] of [
      ["ceD", "d"],
      ["ceR", "r"],
      ["ceX", "x"],
      ["ceY", "y"],
    ])
      if ($(i)) {
        $(i).onfocus = (e) => e.target.select()
        $(i).onkeydown = (e) => {
          if (e.key === "Enter") e.target.blur()
        }
        $(i).onchange = (e) => luego(() => {
          const v = num(e.target.value)
          if (isFinite(v)) {
            marca()
            const q = ceP(p),
              c0 = { r: p.ce.r, x: p.ce.x, y: p.ce.y }
            let c
            if (k === "d" || k === "r") {
              const R = k === "d" ? v / 2 : v
              c = q ? ceDos(p, q, R) : { ...c0, r: R }
            } else {
              const o = ceV(p)
              o[k === "x" ? 0 : 1] = v
              const w = rot(dXY(o), [0, 0], -p.g)
              c = { ...c0, x: w[0], y: w[1] }
            }
            if (!c) avisar(v * (k === "d" ? 1 : 2) < lar(pt2(...q)) ? `Entre los dos puntos hay ${n2(lar(pt2(...q)))} m: el diámetro no puede ser menor.` : "Con ese diámetro el borde exterior corta al interior.")
            else if (ceCon(p, () => (p.ce = c))) avisar("Con esas medidas el borde exterior corta al interior.")
          }
          cambio()
        })
      }
  }
  // ---------- parámetros
  function tbPar(p) {
    return tbMe("par", p, () => {
      const v = vlm(p)
      if (p.f === "s") {
        const C = cenA(p),
          ri = p.ri,
          F = rExt(p) - ri,
          ad = !!v.ad,
          nf = p.nf,
          an = rad(p.an),
          g0 = rad(p.g),
          q = p.vs ? p.vs.q : 0,
          D = (t) => (p.ce ? ceD(p, an * (t - 0.5)) : F * (1 + q * (1 - 2 * t))),
          co = (t, r) => [C[0] + r * Math.cos(g0 + an * (t - 0.5)), C[1] + r * Math.sin(g0 + an * (t - 0.5))],
          ra = (t, s) => (ad ? ri + D(t) - s : ri + s),
          pt = (t, s) => {
            if (!nf) return co(t, ra(t, s))
            const j = Math.max(0, Math.min(nf - 1, Math.floor(t * nf + 1e-9))),
              l = t * nf - j,
              a = co(j / nf, ra(j / nf, s)),
              b = co((j + 1) / nf, ra((j + 1) / nf, s))
            return [a[0] + (b[0] - a[0]) * l, a[1] + (b[1] - a[1]) * l]
          },
          kf = nf ? Math.cos(an / nf / 2) : 1
        return {
          ar: 1,
          C,
          ad,
          nf,
          an,
          kf,
          uni: !p.ce && !q,
          D: nf
            ? (t) => {
                const j = Math.max(0, Math.min(nf - 1, Math.floor(t * nf + 1e-9))),
                  l = t * nf - j
                return D(j / nf) * (1 - l) + D((j + 1) / nf) * l
              }
            : D,
          pt,
          r: (s) => (ad ? ri + F - s : ri + s),
          lon: (s) => {
            const r = Math.max(0.01, ad ? ri + F - s : ri + s)
            return nf ? 2 * nf * r * Math.sin(an / nf / 2) : r * an
          },
          dir: (t) => {
            const a = g0 + (nf ? an * ((Math.max(0, Math.min(nf - 1, Math.floor(t * nf + 1e-9))) + 0.5) / nf - 0.5) : an * (t - 0.5)),
              k = ad ? -1 : 1
            return [Math.cos(a) * k, Math.sin(a) * k]
          },
          inv: (x, y) => {
            const a = nA(((Math.atan2(y - C[1], x - C[0]) - g0) * 180) / PI),
              t = Math.max(0, Math.min(1, rad(a) / an + 0.5)),
              h = Math.hypot(x - C[0], y - C[1])
            let r = h
            if (nf) {
              const j = Math.max(0, Math.min(nf - 1, Math.floor(t * nf + 1e-9)))
              r = (h * Math.cos(rad(a) - an * ((j + 0.5) / nf - 0.5))) / kf
            }
            return [t, ad ? ri + D(t) - r : r - ri]
          },
        }
      }
      // polígono: se trabaja sobre el rectángulo que lo contiene y ok dice qué parte tiene grada
      if (p.f === "g") {
        const b = caja(p.pts),
          o = ejeV({ ...p, vs: 0 }),
          u = o.u,
          w = o.w,
          D = u[0] ? b[2] - b[0] : b[3] - b[1],
          L = u[0] ? b[3] - b[1] : b[2] - b[0],
          c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2],
          lo = (t, s) => [c[0] + w[0] * (t - 0.5) * L + u[0] * (s - D / 2), c[1] + w[1] * (t - 0.5) * L + u[1] * (s - D / 2)],
          af = (m) => [((m[0] - c[0]) * w[0] + (m[1] - c[1]) * w[1]) / L + 0.5, (m[0] - c[0]) * u[0] + (m[1] - c[1]) * u[1] + D / 2],
          un = (l, e) => l.sort((x, y) => x - y).filter((x, i, k) => !i || x - k[i - 1] > e),
          v = p.pts.map(af),
          tt = un([0, 1, ...v.map((x) => x[0])], 0.02 / L),
          ss = un(v.map((x) => x[1]), 0.02),
          ok = (t, s) => dentro(lo(t, s), p.pts),
          di = rot([u[0], u[1]], [0, 0], p.g)
        return {
          kf: 1,
          uni: true,
          D: () => D,
          pt: (t, s) => {
            const m = lo(t, s)
            return rot([p.x + m[0], p.y + m[1]], [p.x, p.y], p.g)
          },
          lon: () => L,
          dir: () => di,
          inv: (x, y) => {
            const l = rot([x, y], [p.x, p.y], -p.g),
              [t, s] = af([l[0] - p.x, l[1] - p.y])
            return [Math.max(0, Math.min(1, t)), s]
          },
          ok,
          tt,
          ss,
          // tramos de una franja que tienen grada en todo su fondo
          fil: (s0, s1) => {
            const r = []
            for (let i = 0; i < tt.length - 1; i++) {
              const m = (tt[i] + tt[i + 1]) / 2
              if (![0.15, 0.5, 0.85].every((k) => ok(m, s0 + (s1 - s0) * k))) continue
              if (r.length && Math.abs(r[r.length - 1][1] - tt[i]) < 1e-9) r[r.length - 1][1] = tt[i + 1]
              else r.push([tt[i], tt[i + 1]])
            }
            return r
          },
        }
      }
      const e = ejeV(p),
        q = p.vs ? p.vs.q : 0,
        g = p.g,
        w = rot([e.u[0], e.u[1]], [0, 0], g)
      return {
        kf: 1,
        uni: !q,
        D: (t) => e.D * (1 + q * (1 - 2 * t)),
        pt: (t, s) => {
          const a = (t - 0.5) * e.L,
            b = s - e.D / 2
          return rot([p.x + e.w[0] * a + e.u[0] * b, p.y + e.w[1] * a + e.u[1] * b], [p.x, p.y], g)
        },
        lon: () => e.L,
        dir: () => w,
        inv: (x, y) => {
          const l = rot([x, y], [p.x, p.y], -g),
            X = l[0] - p.x,
            Y0 = l[1] - p.y
          return [Math.max(0, Math.min(1, (X * e.w[0] + Y0 * e.w[1]) / e.L + 0.5)), X * e.u[0] + Y0 * e.u[1] + e.D / 2]
        },
      }
    })
  }
  const tbDm = (p) =>
    tbMe("dm", p, () => {
      const a = tbPar(p)
      let m = 0
      for (let i = 0; i <= 64; i++) m = Math.max(m, a.D(i / 64))
      return m
    })
  // ---------- filas: cada una con su altura. La huella manda en planta; la contrahuella sale del ángulo
  function tbFilas(p) {
    const iso = p.gr.i && p.gr.i.on && p.gr.i.aj ? claI() + zbI(p) : ""
    return tbMe("fi", p, () => {
      const g = p.gr,
        v = vlm(p),
        a = tbPar(p),
        h = g.h || 0.8,
        hr = h / a.kf,
        D = tbDm(p),
        c = hr * Math.tan(rad(v.a)),
        // gr.hs: la huella de cada fila, cuando viene de los CAD
        sA = g.hs && a.uni && !a.ar ? [0] : null
      if (sA) {
        const pon = (x) => sA[sA.length - 1] + x <= D + 0.02 && sA.push(sA[sA.length - 1] + x)
        for (const x of g.hs) if (!pon(x)) break
        if (sA.length > g.hs.length) while (pon(h));
        if (sA.length < 2) sA.push(D)
      }
      const n = sA ? sA.length - 1 : Math.max(1, Math.floor(D / hr + 1e-3)),
        re = Math.max(0, D - (sA ? sA[n] : n * hr)),
        fo = !sA && a.uni && g.sb === "d" ? re : 0,
        S = (i) => (sA ? sA[i] : fo + i * hr),
        zs = tbAlt(p, n, c, S),
        cM = Math.max(c, ...zs.map((z, i) => (i ? z - zs[i - 1] : 0))),
        c1 = zs.length > 1 ? zs[1] - zs[0] : c,
        e = v.t === "l" ? v.h / Math.cos(rad(v.a)) : v.h,
        up = v.t === "l" ? (v.j ? 0 : c1 + e) : v.h,
        R = []
      if (fo > 0.01) R.push({ s0: 0, s1: fo, z: up })
      for (let i = 0; i < n; i++) R.push({ s0: S(i), s1: S(i + 1), z: zs[i] + up, i })
      if (re > 0.01 && !fo) {
        if (a.uni) R[R.length - 1].s2 = D
        else R.push({ s0: n * hr, s1: D, z: zs[n - 1] + (n > 1 ? zs[n - 1] - zs[n - 2] : c) + up })
      }
      const B = v.t === "c" ? null : [...R.map((r, j) => [r.s0, (j ? R[j - 1].z : R[0].z - c1) - e]), [D, R[R.length - 1].z - e]]
      return {
        h,
        hr,
        c,
        c1,
        cM,
        n,
        re,
        fo,
        e,
        up,
        R,
        D,
        Z: (s) => {
          let r = R[0]
          for (const x of R) if (s >= x.s0 - 1e-6) r = x
          return r.z
        },
        B: (s) => {
          if (!B) return 0
          for (let j = 1; j < B.length; j++)
            if (s <= B[j][0] || j === B.length - 1) {
              const [s0, b0] = B[j - 1],
                [s1, b1] = B[j]
              return s1 - s0 < 1e-9 ? b1 : b0 + (b1 - b0) * Math.max(0, Math.min(1, (s - s0) / (s1 - s0)))
            }
          return 0
        },
      }
    }, iso)
  }
  // el perfil que usan la ficha, los cruces y las medidas
  function perfilG(p) {
    const v = vlm(p),
      a = tbPar(p),
      f = tbFilas(p),
      s = (x, y, q) => Math.max(0, Math.min(f.D, q != null ? q : a.inv(x, y)[1])),
      d = a.dir(0.5),
      z = f.R[f.R.length - 1].z
    return { v, L: f.D, s: z - f.up, x: d[0], y: d[1], lo: (x, y, q) => f.B(s(x, y, q)), hi: (x, y, q) => f.Z(s(x, y, q) - 1e-4), a: f.c + f.e, b: z, mn: Math.min(0, f.B(0)) }
  }
  // lugar de un vomitorio a lo largo, de 0 (lado 2) a 1 (lado 1). Con regla se acomoda solo si la grada cambia de largo
  // o.r: { t: "f" parte del largo | "2" o "1" metros desde ese lado | "a" metros desde el vomitorio anterior, v }
  function voU(o, L, m2, ya) {
    const r = o.r
    if (!r) return o.u == null ? 0.5 : o.u
    if (r.t === "f") return r.v
    if (r.t === "2") return r.v / L + m2
    if (r.t === "1") return 1 - r.v / L - m2
    return (ya.length ? ya[ya.length - 1] : 0) + r.v / L
  }
  const VPO = [
      ["m", "A mano"],
      ["f0.5", "Al medio"],
      ["f0.33333", "A un tercio"],
      ["f0.66667", "A dos tercios"],
      ["f0.25", "A un cuarto"],
      ["f0.75", "A tres cuartos"],
      ["f0.16667", "A un sexto"],
      ["f0.83333", "A cinco sextos"],
      ["2", "A una distancia del lado 2"],
      ["1", "A una distancia del lado 1"],
      ["a", "A una distancia del anterior"],
    ],
    VPQ = [
      ["m", "A mano"],
      ["0", "En la primera fila"],
      ["0.25", "A un cuarto de la altura"],
      ["0.33333", "A un tercio"],
      ["0.5", "A la mitad"],
      ["0.66667", "A dos tercios"],
    ],
    // si se está apretando el mouse sobre otro botón, primero se cumple ese clic y después se redibuja la ficha
    luego = (fn) => (apW ? addEventListener("pointerup", () => setTimeout(fn, 0), { once: true }) : fn())
  // ---------- vomitorios: el hueco en la grada y el paso hasta el nivel de abajo
  function tbVo(p) {
    if (!tbOn(p) || !p.gr.vo || !p.gr.vo.length) return []
    const zb = cota(lp(p)) + dzP(p)
    return tbMe(
      "vo",
      p,
      () => {
        const a = tbPar(p),
          fi = tbF(p) ? tbFilas(p) : null,
          f = perfil(p),
          D = tbDm(p)
        const ya = []
        return p.gr.vo.map((o) => {
          const w = o.w || 2.4,
            hl = o.h || 2.2,
            pe = o.p || 10,
            // altura de salida: a mano, o en una parte del fondo
            os = o.q != null ? o.q * D : o.s || 0
          let s0, s1, zl
          const L0 = a.lon(0)
          if (fi) {
            const F = fi.R.filter((r) => r.i != null),
              i = F.reduce((m, r, j) => (Math.abs(r.s0 - os) < Math.abs(F[m].s0 - os) - 1e-9 ? j : m), 0)
            s0 = F[i].s0
            zl = F[i].z
          } else s0 = Math.max(0, Math.min(D - 0.5, os))
          const me = Math.min(a.lon(s0), a.lon(D)) || L0,
            m2 = Math.min(0.5, w / 2 / me),
            tc = Math.max(m2, Math.min(1 - m2, voU(o, me, m2, ya))),
            q = a.pt(tc, s0),
            Dt = Math.min(a.D(tc - m2), a.D(tc), a.D(tc + m2)),
            lo = (s) => {
              const m = a.pt(tc, s)
              return f.lo(m[0], m[1], s)
            }
          if (!fi) zl = f.hi(q[0], q[1], s0)
          // el hueco sigue hasta que la cara de abajo deja la altura libre
          s1 = Dt
          if (vlm(p).t === "l") {
            if (fi) {
              const x = fi.R.find((r) => r.s0 > s0 + 1e-6 && fi.B(r.s0) >= zl + hl - 1e-6)
              if (x) s1 = Math.min(Dt, x.s0)
            } else for (let s = s0; s < Dt; s += 0.05) if (lo(s) >= zl + hl) { s1 = s; break }
          }
          s1 = Math.max(s0 + 0.3, s1)
          ya.push(tc)
          const za = zb + zl
          let nv = o.n
          if (nv == null || nv < N[0] || nv > N[1]) {
            nv = N[0]
            for (let l = N[0]; l <= N[1]; l++) if (cota(l) <= za + 0.05) nv = l
          }
          const dz = za - cota(nv),
            ad = Math.abs(dz),
            de = Math.max(1.2, Math.min(1.5, s1 - s0)),
            Lr = ad / (pe / 100),
            nE = Math.max(1, Math.ceil(ad / 0.175 - 1e-6)),
            nD = Math.max(0, Math.ceil(nE / 18) - 1),
            Le = nE * 0.28 + nD * 1.5,
            hay = Math.max(0, a.D(tc) - s0 - de),
            ti = ad < 0.03 || o.t === "l" ? "l" : o.t === "r" || (o.t !== "e" && Lr <= hay + 0.02) ? "r" : "e",
            la = ti === "l" ? 0 : ti === "r" ? Lr : Le
          // recorrido del piso, desde la grada hacia atrás: [distancia, altura]
          const pi = [[0, zl]]
          // a nivel elegido a mano: el piso llega hasta donde ya se pasa por debajo de la grada
          if (ti === "l") pi.push([o.t === "l" ? s1 - s0 + 1.2 : Math.max(de, a.D(tc) - s0), zl])
          else {
            pi.push([de, zl])
            const k = dz > 0 ? -1 : 1
            if (ti === "r") pi.push([de + Lr, zl - dz])
            else {
              let x = de,
                z = zl
              for (let i = 1; i <= nE; i++) {
                z += (k * ad) / nE
                pi.push([x, z])
                x += 0.28
                if (i % 18 === 0 && i < nE) x += 1.5
                pi.push([x, z])
              }
            }
            pi.push([de + la + 1.2, zl - dz])
          }
          return { o, w, hl, s0, s1, t0: tc - m2, t1: tc + m2, tc, zl, za, nv, dz, pe, Lr, Le, nE, hay, ti, la, pi, en: la <= hay + 0.02, ar: a.ar ? Math.abs((a.lon(s1) + a.lon(s0)) / 2) * 2 * m2 * (s1 - s0) : w * (s1 - s0) }
        })
      },
      [claI(), zb, N, ...Array.from({ length: N[1] - N[0] + 1 }, (_, i) => cota(N[0] + i))].join(),
    )
  }
  const voTx = (x) =>
    x.ti === "l"
      ? Math.abs(x.dz) < 0.03 ? `Sale a nivel en ${noc(x.nv)}.` : `Sale a nivel, a +${n2(x.za)} m. Necesita una circulación a esa altura.`
      : `${x.dz > 0 ? "Baja" : "Sube"} ${n2(Math.abs(x.dz))} m hasta ${noc(x.nv)}. ` +
        (x.ti === "r" ? `Rampa de ${n2(x.Lr)} m al ${gr2(x.pe)} %` : `Escalera de ${x.nE} escalones y ${n2(x.Le)} m${x.o.t === "e" ? "" : `; la rampa al ${gr2(x.pe)} % pide ${n2(x.Lr)} m`}`) +
        (x.en ? `. Entra debajo de la grada.` : `. Debajo de la grada hay ${n2(x.hay)} m: sobresale ${n2(x.la - x.hay)}.`)
  // ---------- pasillos: se reparten solos y se alinean con los vomitorios
  const tbW = (p) => p.gr.w || 0.5
  // reglas (ps.m): sin regla, por lugares entre pasillos; "n" cantidad (ps.q); "d" metros entre centros en la primera fila (ps.d); "g" grados (ps.g)
  // ps.e puntas con cantidad: "e" tramo entero, "m" medio tramo, "p" pasillo en la punta
  // ps.o arranque con distancia o ángulo: "c" centrado, "2" o "1" desde ese lado, el primero a ps.of. ps.vv: uno en cada vomitorio
  // ps.l: lugares a mano, de 0 a 1 a lo largo. Manda sobre la regla
  function tbReg(p) {
    const ps = p.gr.ps,
      a = tbPar(p),
      L = Math.max(0.1, a.lon(0)),
      h = Math.min(0.5, (ps.w || 1.2) / 2 / L)
    let o = []
    if (ps.m === "n") {
      const n = Math.max(0, Math.min(80, Math.round(ps.q || 0)))
      o = Array.from({ length: n }, (_, i) => (ps.e === "m" ? (i + 0.5) / n : ps.e === "p" ? (n === 1 ? 0.5 : h + ((1 - 2 * h) * i) / (n - 1)) : (i + 1) / (n + 1)))
    } else {
      const g = ps.m === "g" && p.f === "s",
        T1 = g ? p.an : L,
        u = Math.max(2 * h + 0.3 / L, (g ? ps.g || 10 : ps.d || 15) / T1),
        t0 = ps.of == null ? u : Math.max(h, ps.of / T1)
      if (ps.o === "2" || ps.o === "1") for (let t = t0; t <= 1 - h + 1e-6 && o.length < 80; t += u) o.push(ps.o === "1" ? 1 - t : t)
      else {
        const n = Math.min(80, Math.floor((1 - 2 * h) / u + 1e-6) + 1)
        o = Array.from({ length: n }, (_, i) => 0.5 + (i - (n - 1) / 2) * u)
      }
    }
    o.sort((x, y) => x - y)
    if (ps.vv) {
      const ya = new Set()
      for (const v of tbVo(p)) {
        let k = -1
        o.forEach((t, i) => !ya.has(i) && (k < 0 || Math.abs(t - v.tc) < Math.abs(o[k] - v.tc)) && (k = i))
        if (k >= 0) (o[k] = v.tc), ya.add(k)
      }
      o.sort((x, y) => x - y)
    }
    return o.map((t) => Math.max(h, Math.min(1 - h, t)))
  }
  function tbPas(p) {
    if (!tbF(p)) return []
    const ps = p.gr.ps || {}
    if (ps.no) return []
    if (ps.l) return ps.l
    return tbMe(
      "pa",
      p,
      () => {
        if (ps.m) return tbReg(p)
        const a = tbPar(p),
          L = Math.max(a.lon(0), a.lon(tbDm(p))),
          b = (ps.n || 28) * tbW(p),
          w = ps.w || 1.2,
          vo = tbVo(p)
            .map((x) => x.tc * L)
            .sort((x, y) => x - y)
        if (!vo.length) {
          const n = Math.ceil(L / (b + w) - 1e-6)
          return Array.from({ length: n }, (_, k) => (k + 0.5) / n)
        }
        const o = [...vo],
          pu = (e, k) => {
            // desde el extremo hasta el primer pasillo solo se sale por un lado: la mitad de asientos
            const n = Math.max(0, Math.ceil((e - w / 2 - b / 2) / (b + w) - 1e-6)),
              u = e / (n + 0.5)
            for (let i = 1; i <= n; i++) o.push(k > 0 ? vo[vo.length - 1] + u * i : vo[0] - u * i)
          }
        pu(vo[0], -1)
        pu(L - vo[vo.length - 1], 1)
        for (let i = 1; i < vo.length; i++) {
          const d = vo[i] - vo[i - 1],
            n = Math.max(1, Math.ceil((d - w) / b - 1e-6))
          for (let j = 1; j < n; j++) o.push(vo[i - 1] + (d * j) / n)
        }
        return o.map((x) => x / L).sort((x, y) => x - y)
      },
      [claI(), N, cota(lp(p)), dzP(p)].join(),
    )
  }
  // ---------- cuenta de lugares, fila por fila
  function tbCuenta(p) {
    return tbMe(
      "cu",
      p,
      () => {
        const a = tbPar(p),
          vo = tbVo(p),
          ah = vo.reduce((x, v) => x + v.ar, 0),
          o = { n: 0, na: 0, fi: [], ml: 0, ah, ap: 0, ac: [], mx: 0 }
        if (!tbF(p)) return o
        const f = tbFilas(p),
          w = tbW(p),
          ps = (p.gr.ps && p.gr.ps.w) || 1.2,
          pa = tbPas(p),
          F = f.R.filter((r) => r.i != null),
          ac = p.gr.ac && p.gr.ac.n > 0 ? { n: p.gr.ac.n, i: Math.max(0, Math.min(F.length - 1, (p.gr.ac.i || F.length) - 1)) } : null,
          // tramos de la fila donde la huella entra completa
          val = (s) => {
            if (a.uni) return [[0, 1]]
            const n = 240,
              r = []
            let d = null
            const ok = (t) => a.D(t) >= s - 1e-3,
              bus = (x, y) => {
                const q = ok(x)
                for (let k = 0; k < 24; k++) {
                  const m = (x + y) / 2
                  ok(m) === q ? (x = m) : (y = m)
                }
                return (x + y) / 2
              }
            for (let k = 0; k <= n; k++) {
              const t = k / n
              if (ok(t)) {
                if (d == null) d = k ? bus((k - 1) / n, t) : 0
              } else if (d != null) r.push([d, bus((k - 1) / n, t)]), (d = null)
            }
            if (d != null) r.push([d, 1])
            return r
          },
          saca = (l, x, y) => l.flatMap(([u, v]) => (y <= u || x >= v ? [[u, v]] : [...(x > u ? [[u, x]] : []), ...(y < v ? [[y, v]] : [])]))
        let q = null
        for (const r of F) {
          const L = a.lon(a.ad ? r.s1 : r.s0),
            hw = ps / 2 / L
          let l = a.ok ? a.fil(r.s0, r.s1) : val(r.s1)
          for (const v of vo) if (v.s0 < r.s1 - 1e-3 && v.s1 > r.s0 + 1e-3) l = saca(l, v.t0, v.t1)
          const l0 = l
          for (const t of pa) {
            const an = l.reduce((x, y) => x + y[1] - y[0], 0)
            l = saca(l, t - hw, t + hw)
            o.ap += (an - l.reduce((x, y) => x + y[1] - y[0], 0)) * a.lon((r.s0 + r.s1) / 2) * f.h
          }
          // cada lugar para silla de ruedas ocupa 0,90 m de ancho y dos filas de fondo
          if (ac && (r.i === ac.i || r.i === ac.i + 1)) {
            if (r.i === ac.i) {
              let fa = ac.n
              q = []
              for (const [x, y] of l) {
                const n = Math.min(fa, Math.floor(((y - x) * L) / 0.9 + 1e-6))
                if (!n) continue
                q.push({ t0: x, t1: x + (n * 0.9) / L, n, s0: r.s0, s1: Math.min(f.D, r.s0 + 2 * f.hr) })
                fa -= n
                if (!fa) break
              }
              o.ac = q
              o.na = ac.n - fa
              o.fal = fa
            }
            for (const x of q || []) l = saca(l, x.t0, x.t1)
          }
          const seg = []
          let n = 0
          for (const [x, y] of l) {
            const k = Math.floor(((y - x) * L) / w + 1e-6)
            if (k < 1) continue
            const m = (((y - x) * L - k * w) / 2) / L
            seg.push({ t0: x + m, t1: y - m, n: k })
            o.mx = Math.max(o.mx, x > 1e-6 && y < 1 - 1e-6 ? k : k * 2)
            n += k
          }
          o.n += n
          o.ml += l0.reduce((x, y) => x + y[1] - y[0], 0) * L
          o.fi.push({ i: r.i, z: r.z, s0: r.s0, s1: r.s1, l: l0, seg, n })
        }
        return o
      },
      [claI(), N, ...Array.from({ length: N[1] - N[0] + 1 }, (_, i) => cota(N[0] + i)), cota(lp(p)), dzP(p)].join(),
    )
  }
  // m² que la grada le pasa a las circulaciones: huecos de vomitorios y pasillos
  function tbDesc(p) {
    if (!p.gr || !tbOn(p) || !tbCi(p.e)) return 0
    const c = tbCuenta(p)
    return r4(Math.min(p.m, c.ah + c.ap))
  }
  // dónde suman esos m²: las circulaciones horizontales de su mismo subsector
  const tbCc = {}
  function tbCi(e) {
    if (e in tbCc) return tbCc[e]
    const o = E[e]
    let r = null
    if (o && o.f && pide(e)) {
      const l = o.u.f.filter((f) => /^Circulaciones horizontales/i.test(f[0])),
        x = l.find((f) => /tribuna|palco/i.test(f[0])) || l[0]
      r = x && x[2] !== e ? x[2] : null
    }
    return (tbCc[e] = r)
  }
  // ---------- superficie aprovechable debajo
  function tbBajo(p, hm) {
    const z0 = cota(lp(p)) + dzP(p),
      a = tbPar(p),
      f = perfil(p),
      D = tbDm(p)
    let l = N[0]
    for (let i = N[0]; i <= N[1]; i++) if (cota(i) <= z0 + 0.5) l = i
    if (vlm(p).t === "c") return { l, m: 0 }
    let m = 0
    const nt = a.ar ? 40 : 16,
      ns = 120
    for (let i = 0; i < nt; i++) {
      const t = (i + 0.5) / nt,
        dt = a.D(t)
      for (let j = 0; j < ns; j++) {
        const s = ((j + 0.5) / ns) * D
        if (s > dt) break
        if (a.ok && !a.ok(t, s)) continue
        const q = a.pt(t, s)
        if (z0 + f.lo(q[0], q[1], s) - cota(l) >= hm) m += (a.lon(s) / nt) * (D / ns)
      }
    }
    return { l, m }
  }
  // ---------- volumen: una malla cerrada con los escalones, los huecos y los pisos de los vomitorios
  function tbSolo(p) {
    return tbOn(p) || (p.f === "s" && !!p.ce)
  }
  function tbGeo(p, y, f) {
    const a = tbPar(p),
      fi = tbF(p) ? tbFilas(p) : null,
      D = tbDm(p),
      vo = tbVo(p),
      V0 = [],
      T3 = (...v) => v.forEach((q) => V0.push(q[0], q[2], q[1])),
      gi = !!a.ad,
      C4 = (A, B, C, E2) => (gi ? T3(A, C, B, A, E2, C) : T3(A, B, C, A, C, E2)),
      S0 = fi ? [...fi.R.map((r) => r.s0), ...(a.ss || []).filter((s) => s > 0.01 && s < D - 0.01 && !fi.R.some((r) => Math.abs(r.s0 - s) < 0.08)), D].sort((x, y) => x - y) : [0, ...vo.flatMap((v) => [v.s0, v.s1]), ...(a.ss || []), D].sort((x, y) => x - y).filter((x, i, l) => !i || x - l[i - 1] > 1e-4),
      // a qué fila corresponde cada franja
      Rj = fi && S0.slice(0, -1).map((s) => fi.R.reduce((m, r) => (r.s0 <= s + 1e-6 ? r : m), fi.R[0])),
      ts = new Set(a.tt || []),
      nT = a.nf ? a.nf : a.ar ? Math.max(8, Math.ceil(p.an / (p.ce ? 1.5 : 3))) : p.vs && !fi ? 16 : 1
    for (let i = 0; i <= nT; i++) ts.add(i / nT)
    for (const v of vo) ts.add(v.t0), ts.add(v.t1)
    // donde una fila llega al borde de atrás
    if (!a.uni)
      for (const s of S0.slice(1, -1))
        for (let i = 0; i < 48; i++) {
          let x = i / 48,
            z = (i + 1) / 48
          const c = a.D(x) > s
          if (a.D(z) > s === c) continue
          for (let k = 0; k < 40; k++) {
            const m = (x + z) / 2
            a.D(m) > s === c ? (x = m) : (z = m)
          }
          ts.add((x + z) / 2)
        }
    const t = [...ts].sort((x, y) => x - y).filter((x, i, l) => !i || x - l[i - 1] > 1e-7),
      nS = S0.length - 1,
      hay = (i, j) => {
        if (i < 0 || j < 0 || i >= t.length - 1 || j >= nS) return false
        const m = (t[i] + t[i + 1]) / 2,
          s = (S0[j] + S0[j + 1]) / 2
        if (Math.max(a.D(t[i]), a.D(t[i + 1])) <= S0[j] + 1e-4) return false
        if (a.ok && !a.ok(m, s)) return false
        return !vo.some((v) => m > v.t0 && m < v.t1 && s > v.s0 && s < v.s1)
      },
      es = (x, s, j) => {
        const q = a.pt(x, s)
        return [
          [...q, y + (fi ? fi.B(s) : f.lo(q[0], q[1], s))],
          [...q, y + (fi ? Rj[j].z : f.hi(q[0], q[1], s))],
        ]
      }
    for (let i = 0; i < t.length - 1; i++) {
      const Da = a.D(t[i]),
        Db = a.D(t[i + 1])
      for (let j = 0; j < nS; j++) {
        if (!hay(i, j)) continue
        const s0 = S0[j],
          s1 = S0[j + 1],
          sa = Math.max(s0, Math.min(Da, s1)),
          sb = Math.max(s0, Math.min(Db, s1)),
          [a0, a1] = es(t[i], s0, j),
          [b0, b1] = es(t[i], sa, j),
          [c0, c1] = es(t[i + 1], sb, j),
          [d0, d1] = es(t[i + 1], s0, j)
        C4(a1, b1, c1, d1)
        C4(a0, d0, c0, b0)
        if (sa < s1 - 1e-5 || sb < s1 - 1e-5 || !hay(i, j + 1)) C4(b0, c0, c1, b1)
        if (!hay(i, j - 1)) {
          if (!(a.ar && !a.ad && a.r(s0) < 0.01)) C4(a0, a1, d1, d0)
        } else if (fi && Rj[j].z - Rj[j - 1].z > 1e-5) {
          const h = y + Rj[j - 1].z
          C4([a0[0], a0[1], h], a1, d1, [d0[0], d0[1], h])
        }
        if (!hay(i - 1, j)) C4(a0, b0, b1, a1)
        if (!hay(i + 1, j)) C4(d0, d1, c1, c0)
      }
    }
    // cuerpo recto: perfil de arriba [distancia, altura], ancho y espesor, desde un punto y en una dirección
    const cuerpo = (o, d, w, l, e) => {
      const n = [-d[1], d[0]],
        q = (k, s, z) => [o[0] + d[0] * s + (n[0] * w * k) / 2, o[1] + d[1] * s + (n[1] * w * k) / 2, y + z],
        g0 = gi
      const C5 = (A, B, C, E2) => T3(A, B, C, A, C, E2)
      const u = l.filter((x, i) => !i || x[0] - l[i - 1][0] > 1e-6 || Math.abs(x[1] - l[i - 1][1]) > 1e-6)
      let ba = null
      for (let i = 0; i < u.length - 1; i++) {
        const [A, B] = [u[i], u[i + 1]]
        if (B[0] - A[0] < 1e-6) continue
        const a0 = q(-1, A[0], e(A, i)),
          a1 = q(-1, A[0], A[1]),
          b0 = q(-1, B[0], e(B, i)),
          b1 = q(-1, B[0], B[1]),
          c0 = q(1, B[0], e(B, i)),
          c1 = q(1, B[0], B[1]),
          d0 = q(1, A[0], e(A, i)),
          d1 = q(1, A[0], A[1])
        C5(a1, b1, c1, d1)
        C5(a0, d0, c0, b0)
        C5(b0, c0, c1, b1)
        C5(a0, a1, d1, d0)
        C5(a0, b0, b1, a1)
        C5(d0, d1, c1, c0)
        ba = B
      }
      return g0 && ba
    }
    for (const v of vo) cuerpo(a.pt(v.tc, v.s0), a.dir(v.tc), v.w, v.pi, (x) => x[1] - 0.2)
    // en los pasillos cada fila lleva un escalón intermedio
    if (fi) {
      const w = (p.gr.ps && p.gr.ps.w) || 1.2,
        F = fi.R.filter((r) => r.i != null)
      for (const x of tbPas(p))
        for (let i = 0; i < F.length - 1; i++) {
          const r = F[i],
            hw = w / 2 / a.lon(r.s0)
          if (a.D(Math.max(0, x - hw)) < F[i + 1].s0 + 0.05 || a.D(Math.min(1, x + hw)) < F[i + 1].s0 + 0.05 || vo.some((v) => x + hw > v.t0 && x - hw < v.t1 && v.s0 < F[i + 1].s1 - 1e-3 && v.s1 > r.s0 + 1e-3)) continue
          if (a.ok && !(a.ok(x, r.s0 + 0.1) && a.ok(x, F[i + 1].s0 + 0.1))) continue
          const m = (r.s1 - r.s0) / 2,
            z = (F[i + 1].z - r.z) / 2
          if (z < 0.02) continue
          cuerpo(a.pt(x, r.s0), a.dir(x), w, [
            [m, r.z + z],
            [r.s1 - r.s0 - 0.002, r.z + z],
          ], () => r.z + 0.002)
        }
    }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(V0), 3))
    g.computeVertexNormals()
    return g
  }
  // aristas de los escalones y contorno de los huecos, para el 3D
  function tbLin(p, y, col, op) {
    const a = tbPar(p),
      l = [],
      li = (t0, t1, s, z) => {
        const n = a.ar && !a.nf ? Math.max(1, Math.ceil(((t1 - t0) * p.an) / 4)) : a.nf || 1
        let u = null
        const x = [t0, ...Array.from({ length: n - 1 }, (_, i) => (a.nf ? (i + 1) / n : t0 + ((t1 - t0) * (i + 1)) / n)).filter((q) => q > t0 && q < t1), t1]
        for (const t of x) {
          const q = a.pt(t, s)
          if (u) l.push(u[0], y + z, u[1], q[0], y + z, q[1])
          u = q
        }
      }
    if (tbF(p)) for (const f of tbCuenta(p).fi) for (const [x, z] of f.l) li(x, z, f.s0, f.z + 0.01)
    if (!l.length) return
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(l), 3))
    gr.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: col, transparent: true, opacity: Math.min(1, op * 1.3) })))
  }
  // ---------- planta
  let tbS = null, // vomitorio elegido: su lugar en la lista
    tbA = null // pasillo elegido, de la pieza elegida
  // cambia el lugar de un pasillo; los demás quedan donde están
  function tbMueve(p, i, t) {
    const l = [...tbPas(p)],
      h = Math.min(0.5, ((p.gr.ps && p.gr.ps.w) || 1.2) / 2 / Math.max(0.1, tbPar(p).lon(0)))
    if (i == null || l[i] == null) return
    l[i] = +Math.max(h, Math.min(1 - h, t)).toFixed(5)
    p.gr = { ...p.gr, ps: { ...p.gr.ps, l } }
  }
  const tbOrd = (p) => {
    const l = p.gr.ps.l,
      t = l[tbA]
    l.sort((a, b) => a - b)
    if (tbA != null) tbA = l.indexOf(t)
  }
  // qué pasillo hay bajo el mouse
  function tbTocaA(p, e) {
    const a = tbPar(p),
      [t, s] = a.inv(...mun(...loc(e))),
      w = ((p.gr.ps && p.gr.ps.w) || 1.2) / 2
    let r = -1,
      dm = Math.max(w, 8 / V.z)
    if (s < 0 || s > a.D(t) || (a.ok && !a.ok(t, s))) return -1
    tbPas(p).forEach((x, i) => {
      const d = Math.abs(x - t) * a.lon(s)
      if (d <= dm) (r = i), (dm = d)
    })
    return r
  }
  function tbCam(p, t0, t1, s) {
    const a = tbPar(p),
      f = (q) => q[0].toFixed(3) + " " + q[1].toFixed(3)
    if (!a.ar) return `M${f(a.pt(t0, s))}L${f(a.pt(t1, s))}`
    if (!a.nf && (!a.ad || a.uni)) {
      const r = a.r(s),
        tm = (t0 + t1) / 2
      return `M${f(a.pt(t0, s))}A${r} ${r} 0 0 1 ${f(a.pt(tm, s))}A${r} ${r} 0 0 1 ${f(a.pt(t1, s))}`
    }
    const l = [t0]
    const n = a.nf || Math.ceil(p.an / 3)
    for (let i = 1; i < n; i++) if (i / n > t0 && i / n < t1) l.push(i / n)
    return "M" + [...l, t1].map((t) => f(a.pt(t, s))).join("L")
  }
  function tbPlanta() {
    const g = $("grd"),
      z = V.z
    if (!g) return
    if (CA.sd || esN || esc3 || z < 1.2) return void (g.innerHTML = "")
    let h = ""
    for (const p of P) {
      if (lp(p) !== nl || !tbOn(p)) continue
      const a = tbPar(p),
        f = tbF(p) ? tbFilas(p) : null,
        c = tbCuenta(p),
        se = p.k === sel,
        co = txE(p.e),
        op = hi && !enHi(p) ? 0.25 : 1
      h += `<g opacity="${op}">`
      if (f) {
        const paso = f.h * z,
          w = tbW(p),
          de = paso > 5
        // de lejos se ve una fila de cada tantas, para que no se empaste
        const cada = Math.max(1, Math.ceil(3.2 / paso))
        h += `<path d="${c.fi
          .filter((r) => r.i && r.i % cada === 0)
          .flatMap((r) => r.l.map((x) => tbCam(p, x[0], x[1], r.s0)))
          .join("")}" fill="none" stroke="${co}" stroke-opacity=".45" stroke-width="${de ? 1 : 0.7}" ${NV}/>`
        if (de) {
          const d = c.fi.flatMap((r) => r.seg.map((x) => tbCam(p, x.t0, x.t1, r.s0 + f.hr * 0.6))).join("")
          h += p.gr.pa
            ? `<path d="${c.fi.flatMap((r) => r.seg.map((x) => { const m = (x.t1 - x.t0) / x.n / 2; return tbCam(p, x.t0 + m, x.t1, r.s0 + f.hr * 0.5) })).join("")}" fill="none" stroke="${co}" stroke-opacity=".7" stroke-linecap="round" stroke-width="${Math.min(0.32, w * 0.7)}" stroke-dasharray="0.001 ${w - 0.001}"/>`
            : `<path d="${d}" fill="none" stroke="${co}" stroke-opacity=".6" stroke-width="${Math.min(0.42, f.h * 0.52)}" stroke-dasharray="${w * 0.84} ${w * 0.16}" stroke-dashoffset="${-w * 0.08}"/>`
        }
        const pw = (p.gr.ps && p.gr.ps.w) || 1.2
        tbPas(p).forEach((t, i) => {
          const tr = a.ok ? f.R.filter((r) => r.i != null && a.ok(t, (r.s0 + r.s1) / 2)).map((r) => [a.pt(t, r.s0), a.pt(t, r.s2 || r.s1)]) : [[a.pt(t, 0), a.pt(t, a.D(t))]],
            q = tr.map(cam).join("")
          const su = se && tbA === i && ab === "gr"
          h += `<g class="tbP" ${se ? `data-pa="${i}"` : ""}><path d="${q}" stroke="${su ? "var(--red)" : "var(--bg)"}" stroke-opacity="${su ? 0.75 : 0.9}" stroke-width="${pw}"/>${se ? `<path d="${q}" stroke="transparent" stroke-width="${Math.max(pw, 14 / z)}"/>` : ""}</g>`
        })
        for (const x of c.ac) h += `<path d="${tbCam(p, x.t0, x.t1, (x.s0 + x.s1) / 2)}" fill="none" stroke="#1f6fd1" stroke-width="${(x.s1 - x.s0) * 0.72}" stroke-dasharray=".78 .12" stroke-dashoffset="-.06"/>`
      }
      // el pasillo elegido muestra cuánto hay a cada lado, sobre la primera fila
      if (f && se && ab === "gr" && tbA != null && tbPas(p)[tbA] != null) {
        const l = tbPas(p),
          t = l[tbA],
          L = a.lon(0),
          tx = (m, x, k) => `<text transform="translate(${m[0]} ${m[1]}) rotate(${-rv})" y="${k / z}" font-size="${13 / z}" text-anchor="middle" style="fill:var(--red);font-weight:700;pointer-events:none;paint-order:stroke;stroke:var(--bg);stroke-width:${4 / z}">${x}</text>`
        for (const [x, y] of [[l[tbA - 1] ?? 0, t], [t, l[tbA + 1] ?? 1]]) {
          if (y - x < 1e-4) continue
          h += `<path d="${tbCam(p, x, y, 0)}" fill="none" stroke="var(--red)" stroke-width="2" ${NV} pointer-events="none"/>` + tx(a.pt((x + y) / 2, 0), n2((y - x) * L) + " m", 4)
        }
        h += tx(a.pt(t, a.D(t)), "P" + (tbA + 1) + (a.ar ? ", " + gr2(t * p.an) + "°" : ""), -6)
      }
      tbVo(p).forEach((v, i) => {
        const q = [a.pt(v.t0, v.s0), a.pt(v.t0, v.s1), a.pt(v.t1, v.s1), a.pt(v.t1, v.s0)],
          d = a.dir(v.tc),
          o = a.pt(v.tc, v.s0),
          fin = v.pi[v.pi.length - 1][0],
          n = [-d[1] * (v.w / 2), d[0] * (v.w / 2)],
          su = se && tbS === i,
          m = a.pt(v.tc, (v.s0 + v.s1) / 2)
        h += `<g class="tbV" ${se ? `data-vo="${i}"` : ""}><path d="M${o[0] + n[0]} ${o[1] + n[1]}l${d[0] * fin} ${d[1] * fin}l${-2 * n[0]} ${-2 * n[1]}l${-d[0] * fin} ${-d[1] * fin}" fill="none" stroke="${su ? "var(--red)" : "var(--ink)"}" stroke-width="1.2" stroke-dasharray="5 4" ${NV} pointer-events="none"/><path d="${cam(q)}Z" style="fill:var(--bg);stroke:${su ? "var(--red)" : "var(--ink)"}" stroke-width="${su ? 3 : 1.8}" ${NV}/>${
          v.w * z > 13 ? `<text transform="translate(${m[0]} ${m[1]}) rotate(${-rv})" y="${4 / z}" font-size="${11.5 / z}" text-anchor="middle" style="fill:var(--ink);font-weight:700;pointer-events:none">V${i + 1}</text>` : ""
        }</g>`
      })
      h += "</g>"
    }
    g.innerHTML = h
  }
  {
    const g = document.createElementNS(NS, "g")
    g.id = "grd"
    $("pz").after(g)
    // arrastrar un vomitorio o un pasillo de la grada elegida
    let d = null
    $("svg").addEventListener(
      "pointerdown",
      (e) => {
        const p = pz(sel),
          mz = e.target.closest && e.target.closest(".h"),
          // el vomitorio de la grada elegida se agarra aunque se vea chico o tenga un corte encima; con Grada abierta, también si lo tapa un punto de estirar
          vi = tbDed(e),
          pi = vi < 0 && p && tbF(p) && ab === "gr" && e.target.closest && $("svg").contains(e.target) ? tbTocaA(p, e) : -1,
          o = vi >= 0 ? { dataset: { vo: vi } } : pi >= 0 ? { dataset: { pa: pi } } : p && p.gr && !mz && e.target.closest && e.target.closest("[data-pa]")
        if (!o || e.button || !p || modo !== "ed" || dib || quieta(p)) return
        e.stopPropagation()
        d = { p, id: e.pointerId, v: o.dataset.vo != null ? +o.dataset.vo : -1, a: o.dataset.pa != null ? +o.dataset.pa : -1, x: e.clientX, y: e.clientY, mov: 0, ft: foto() }
        tbS = d.v >= 0 ? d.v : null
        tbA = d.a >= 0 ? d.a : null
        ab = "gr"
        ficha()
        redib()
        if (tbA != null && $("gPi")) $("gPi").scrollIntoView({ block: "center" })
        $("svg").setPointerCapture(e.pointerId)
      },
      true,
    )
    $("svg").addEventListener(
      "pointermove",
      (e) => {
        if (!d || e.pointerId !== d.id) return
        e.stopPropagation()
        if (!d.mov && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return
        if (!d.mov) d.mov = 1
        const [t, s] = tbPar(d.p).inv(...mun(...loc(e)))
        if (d.v >= 0) {
          const l = d.p.gr.vo.map((x) => ({ ...x })),
            v = tbVo(d.p)[d.v]
          l[d.v].u = +t.toFixed(5)
          delete l[d.v].r
          delete l[d.v].q
          l[d.v].s = r2(Math.max(0, s - (v.s1 - v.s0) / 2))
          d.p.gr = { ...d.p.gr, vo: l }
        } else {
          // se pega a un vomitorio o al medio entre sus vecinos; con Alt, no
          const l = tbPas(d.p),
            pg = [...tbVo(d.p).map((v) => v.tc), ((l[d.a - 1] ?? 0) + (l[d.a + 1] ?? 1)) / 2],
            c = UI.im === false || e.altKey ? null : pg.find((x) => Math.abs(x - t) * tbPar(d.p).lon(Math.max(0, s)) * V.z < 7)
          tbMueve(d.p, d.a, c ?? t)
        }
        redib()
      },
      true,
    )
    const fin = (e) => {
      if (!d || e.pointerId !== d.id) return
      e.stopPropagation()
      const x = d
      d = null
      if (!x.mov) return
      marca(x.ft)
      if (x.a >= 0) tbOrd(x.p)
      cambio()
    }
    for (const e of ["pointerup", "pointercancel"]) $("svg").addEventListener(e, fin, true)
  }
  function tbDed(e) {
    const p = pz(sel)
    if (!p || !p.gr || modo !== "ed" || quieta(p) || !e.target.closest || (e.target.closest(".h") && ab !== "gr")) return -1
    return document.querySelector("#grd [data-vo]") && $("svg").contains(e.target) ? tbToca(p, e) : -1
  }
  tbHay = (e) => tbDed(e) >= 0
  // qué vomitorio hay bajo el mouse: adentro del hueco o a menos de 16 px de su centro
  function tbToca(p, e) {
    const m = mun(...loc(e)),
      a = tbPar(p),
      [t, s] = a.inv(...m)
    let r = -1,
      dm = 16 / V.z
    tbVo(p).forEach((v, i) => {
      const c = a.pt(v.tc, (v.s0 + v.s1) / 2),
        d = t >= v.t0 && t <= v.t1 && s >= v.s0 && s <= v.s1 ? 0 : Math.hypot(c[0] - m[0], c[1] - m[1])
      if (d < dm) (r = i), (dm = d)
    })
    return r
  }
  // marcar los dos puntos en la planta, con imán
  const barCe = barra
  barra = function () {
    if (!dib || dib.ln !== "ce") return barCe()
    const b = $("dib"),
      n = dib.p.length
    b.hidden = false
    b.innerHTML = `<span>${n ? "Tocá el segundo punto del borde exterior." : "Tocá el primer punto por donde pasa el borde exterior."}</span>${n ? '<button id="dU">Sacar punto</button>' : ""}<button id="dC">Cancelar</button>`
    if ($("dU"))
      $("dU").onclick = () => {
        dib.p.pop()
        barra()
        redib()
      }
    $("dC").onclick = () => {
      const a9 = dib.a9
      canL()
      ab = a9
      ficha()
    }
  }
  const ceR0 = (p) => (p.ce ? p.ce.r : rExt(p)),
    punCe = punto
  punto = function (m) {
    if (!dib || dib.ln !== "ce") return punCe(m)
    const t = cercaP(m, 14 / V.z),
      q = t ? [...t.p] : [m[0], m[1]],
      k = dib.ks[0],
      p = pz(k)
    if (!dib.p.length) {
      dib.p.push(q)
      barra()
      return redib()
    }
    const c = ceDos(p, [ceL(p, dib.p[0]), ceL(p, q)], ceR0(p), true)
    if (!c) return avisar("Por esos dos puntos no pasa un borde exterior que deje afuera al interior. Probá con otro.")
    const r0 = ceR0(p),
      a9 = dib.a9
    finDib()
    marca()
    const e = ceCon(p, () => {
      delete p.vs
      p.ce = c
    })
    elegir(k)
    ab = a9
    cambio()
    avisar(e ? "Con esos puntos el borde exterior corta al interior." : Math.abs(c.r - r0) > 0.01 ? `Pasa por los dos puntos con ${n2(c.r * 2)} m de diámetro. Cambialo en la ficha.` : "El borde exterior pasa por los dos puntos.")
  }
  const pinCe = pintaL
  pintaL = function () {
    if (!dib || dib.ln !== "ce") {
      pinCe()
      // los dos puntos del borde exterior, a la vista mientras la pieza está elegida
      const p = !dib && !esc3 && modo === "ed" && pz(sel),
        q = p && p.f === "s" && ceP(p)
      if (q) {
        const C = cenA(p),
          l = 5 / V.z
        $("im").innerHTML += q
          .map((m) => {
            const w = rot(m, [0, 0], p.g)
            return `<rect x="${C[0] + w[0] - l}" y="${C[1] + w[1] - l}" width="${2 * l}" height="${2 * l}" style="fill:#0b7fc2;stroke:#fff" stroke-width="1.5" ${NV} pointer-events="none"/>`
          })
          .join("")
      }
      return
    }
    const d = dib
    d.L = null
    dib = null
    pinCe()
    dib = d
    if (esc3) return
    const z = V.z,
      p = pz(d.ks[0]),
      t = d.c && cercaP(d.c, 14 / z),
      q = t ? t.p : d.c,
      pu = (m) => `<rect x="${m[0] - 6 / z}" y="${m[1] - 6 / z}" width="${12 / z}" height="${12 / z}" fill="none" style="stroke:var(--red)" stroke-width="3" ${NV}/>`
    let h = d.p.map(pu).join("") + (t ? pu(t.p) : "")
    if (d.p.length && q) {
      const c = ceDos(p, [ceL(p, d.p[0]), ceL(p, q)], ceR0(p), true)
      if (c) {
        const C = cenA(p),
          w = rot([c.x, c.y], [0, 0], p.g),
          n = { ...p, ce: c }
        delete n.vs
        n.m = ceA(n)
        n.x = C[0] + rMed(n) * Math.cos(rad(p.g))
        n.y = C[1] + rMed(n) * Math.sin(rad(p.g))
        h += `<path d="${cam(cir3(n))}Z" style="fill:${colE(p.e)};stroke:var(--red)" fill-opacity=".35" stroke-width="2" ${NV}/><circle cx="${C[0] + w[0]}" cy="${C[1] + w[1]}" r="${c.r}" fill="none" style="stroke:var(--red)" stroke-width="1.3" stroke-dasharray="6 5" ${NV}/>`
      }
    }
    $("im").innerHTML = h
    $("hd").innerHTML = ""
    $("pet").hidden = true
  }
  const pinG = pinta
  pinta = function () {
    pinG()
    tbPlanta()
  }
  // ---------- ficha
  // las medidas del escalón, también a mano en Volumen
  function tbVolH(p) {
    if (!tbF(p)) return ""
    const f = tbFilas(p),
      v = p.gr.cs || (isI(p).on && isI(p).aj)
    return `<h3 class="tbT">Escalones</h3><div class="num n3"><label for="gv_h">Huella (m)<input id="gv_h" data-g="h" inputmode="decimal" value="${n2(f.h)}"></label><label for="gv_c">Contrahuella (m)<input id="gv_c" data-g="c" inputmode="decimal" value="${v ? "varía" : (+f.c.toFixed(3)).toLocaleString("es-AR")}"></label></div><p class="s">${f.n} filas. La huella cambia cuántas entran; la contrahuella cambia el ángulo.</p>`
  }
  function tbTx(p) {
    if (!tbOn(p)) return "Lisa"
    const c = tbCuenta(p),
      v = tbVo(p).length
    return [tbF(p) ? `${c.fi.length} filas, ${n0.format(c.n + c.na)} lugares` : "Lisa", v ? v + (v > 1 ? " vomitorios" : " vomitorio") : ""].filter(Boolean).join(", ")
  }
  function tbH(p) {
    if (p.e === CANCHA || !"rsg".includes(p.f)) return ""
    let h = ""
    if (p.f === "g" && p.ep && filasE(p)) h = `<p class="s">Tiene los escalones del CAD, todavía sin filas que se puedan editar.</p><button id="gC" class="pri">Pasar a filas editables</button>`
    else if (p.f === "g" && (p.ep || !rectoG(p.pts))) h = `<p class="s">Esta planta no es a escuadra o sus filas no son paralelas. Para tener filas, vomitorios e isóptica, elegí Arco o Rectángulo en Planta.</p>`
    else if (vlm(p).t === "r") h = `<p class="s">Las filas y los vomitorios van sobre una masa inclinada. Elegí Losa inclinada o Borde recto en Volumen.</p>`
    else if (!tbPuede(p)) h = `<p class="s">La pendiente está girada en diagonal. Para poner filas tiene que subir hacia uno de los lados.</p><button id="gE" class="pri">Llevarla al lado más cercano</button>`
    else {
      const g = p.gr || {},
        fi = tbF(p),
        f = fi && tbFilas(p),
        c = tbOn(p) ? tbCuenta(p) : null,
        ps = g.ps || {},
        c1 = (k, t, v, x = "") => `<label for="g_${k}">${t}<input id="g_${k}" data-g="${k}" inputmode="decimal" value="${v}" ${x}></label>`,
        sg3 = (k, l, v) => `<div class="seg" role="group">${l.map(([a, n]) => `<button data-gs="${k}|${a}" class="${String(v) === String(a) ? "on" : ""}" aria-pressed="${String(v) === String(a)}">${n}</button>`).join("")}</div>`
      h = sg3("f", [[0, "Lisa"], [1, "Con filas"]], fi ? 1 : 0)
      if (p.f === "s" && vlm(p).ad && (p.vs || p.ce)) h += `<p class="s">Con el fondo distinto en cada lado, las filas necesitan que la grada suba hacia afuera.</p>`
      if (fi) {
        h +=
          sg3("pa", [[0, "Sentados"], [1, "Parados"]], g.pa ? 1 : 0) +
          `<div class="num n3">${c1("h", "Huella (m)", n2(f.h))}${c1("c", "Contrahuella (m)", g.cs || (isI(p).on && isI(p).aj) ? "varía" : (+f.c.toFixed(3)).toLocaleString("es-AR"))}${c1("a", "Ángulo (°)", gr2(vlm(p).a))}</div>` +
          tbIsoH(p) +
          (f.h < 0.395 ? `<p class="s mas">Con ${n2(f.h)} m de huella no entra una persona por fila: los lugares contados dan de más.</p>` : "") +
          `<div class="num">${c1("w", "Ancho por persona (m)", n2(tbW(p)))}</div>` +
          `<p class="s">${c.fi.length} filas y ${n0.format(c.ml)} m de fila. ${f.re > 0.02 && tbPar(p).uni ? `Sobran ${n2(f.re)} m de fondo: ` : ""}</p>` +
          (f.re > 0.02 && tbPar(p).uni ? sg3("sb", [["a", "Pasillo atrás"], ["d", "Pasillo adelante"]], g.sb === "d" ? "d" : "a") : "") +
          (p.vs && Math.abs(p.vs.a - vlm(p).a) > 0.05 ? `<p class="s">Las filas van a nivel, así que toda la grada usa la inclinación del extremo 1.</p>` : "")
      }
      // vomitorios
      h += `<h3 class="tbT">Vomitorios</h3>`
      tbVo(p).forEach((v, i) => {
        const o = v.o,
          ab2 = tbS === i,
          L = tbPar(p).lon(v.s0)
        h += `<div class="tbO${ab2 ? " on" : ""}"><button data-gv="${i}" aria-expanded="${ab2}"><b>V${i + 1}</b><span>${n2(v.w)} m, ${v.ti === "l" ? "a nivel" : v.ti === "r" ? "rampa" : "escalera"} a ${noc(v.nv)}</span></button>${
          ab2
            ? `<div class="num">${c1(`vo.${i}.w`, "Ancho (m)", n2(v.w))}${c1(`vo.${i}.h`, "Altura libre (m)", n2(v.hl))}</div>${voSe(`gp${i}`, "Lugar a lo largo", VPO.filter((x) => x[0] !== "a" || i), !o.r ? "m" : o.r.t === "f" ? "f" + o.r.v : o.r.t)}<div class="num">${
                o.r && o.r.t !== "f" ? c1(`vo.${i}.rm`, o.r.t === "a" ? "Entre centros (m)" : "Del borde al hueco (m)", n2(o.r.v)) : ""
              }${!o.r ? c1(`vo.${i}.u`, "Centro, desde el lado 2 (m)", n2(v.tc * L)) + c1(`vo.${i}.u1`, "Centro, desde el lado 1 (m)", n2((1 - v.tc) * L)) : ""}</div>${o.r ? `<p class="s">Queda con el centro a ${n2(v.tc * L)} m del lado 2 y a ${n2((1 - v.tc) * L)} m del lado 1.</p>` : ""}${voSe(`gq${i}`, "Salida en altura", VPQ, o.q == null ? "m" : String(o.q))}<div class="num">${o.q == null ? (fi ? c1(`vo.${i}.i`, "Sale en la fila", f.R.filter((r) => r.i != null && r.s0 <= v.s0 + 1e-4).length) : c1(`vo.${i}.s`, "Desde el borde bajo (m)", n2(v.s0))) : ""}</div><label class="s" for="g_nv">Llega al nivel</label><select id="g_nv" data-gn="${i}"><option value="">Automático (${noc(v.nv)})</option>${niveles(o.n == null ? null : o.n)}</select>${sg3(`vt${i}`, [["a", "Auto"], ["l", "A nivel"], ["r", "Rampa"], ["e", "Escalera"]], o.t || "a")}<div class="num">${c1(`vo.${i}.p`, "Pendiente máxima (%)", gr2(v.pe))}</div><p class="s${v.en ? "" : " mas"}">${voTx(v)}</p><div class="fila">${tbVo(p).length > 1 ? `<button data-gt="${i}">Usar estas medidas en todos</button>` : ""}<button data-gq="${i}">Quitar</button></div>`
            : `<p class="s${v.en ? "" : " mas"}">${voTx(v)}</p>`
        }</div>`
      })
      h += `<button id="gV+">Agregar vomitorio</button><div class="num gRe"><label for="gRn">Repartir parejo, cantidad<input id="gRn" inputmode="numeric" value="${Math.max(2, tbVo(p).length)}"></label></div><div class="fila"><button data-gr2="i">En partes iguales</button><button data-gr2="c">Uno por tramo</button></div><p class="s">En partes iguales: 1 al medio, 2 a tercios, 3 a cuartos. Uno por tramo: cada uno en el centro de su parte. Si la grada cambia de largo, se reacomodan.</p>`
      if (fi) {
        h +=
          `<h3 class="tbT">Pasillos</h3>` +
          sg3("pn", [[1, "Con pasillos"], [0, "Sin"]], ps.no ? 0 : 1) +
          (ps.no
            ? ""
            : tbPaH(p, c, c1, sg3)) +
          `<h3 class="tbT">Lugares para silla de ruedas</h3><div class="num">${c1("ac.n", "Cantidad", (g.ac && g.ac.n) || 0)}${c1("ac.i", "En la fila", (g.ac && g.ac.i) || c.fi.length - 1)}</div>${c.fal ? `<p class="s mas">Entran ${c.na}: en esa fila faltan ${c.fal}.</p>` : c.na ? `<p class="s">Cada uno ocupa 0,90 m y el fondo de dos filas.</p>` : ""}`
      }
      if (c && c.ah + c.ap > 0.05)
        h += `<p class="s">${c.ah > 0.05 ? `Vomitorios: ${n2(c.ah)} m². ` : ""}${c.ap > 0.05 ? `Pasillos: ${n2(c.ap)} m². ` : ""}${tbCi(p.e) ? `Se restan de ${esc(E[p.e].n)} y suman en ${esc(E[tbCi(p.e)].n)}: quedan ${n2(p.m - tbDesc(p))} m² netos.` : "Ya están dentro de los m² de este espacio."}</p>`
      if (vlm(p).t === "l") {
        const hm = UI.hm || 2.4,
          b = tbBajo(p, hm)
        h += `<h3 class="tbT">Debajo de la grada</h3><div class="num">${c1("hm", "Altura libre mínima (m)", n2(hm))}</div><p class="s">${n0.format(b.m)} m² aprovechables sobre ${nom(b.l).toLowerCase()}, sin contar la estructura.</p>`
      }
    }
    return acc("gr", "Grada", tbTx(p), h) + isoH(p)
  }
  // pasillos: la regla, lo que da, y el que se quiera mover
  function tbPaH(p, c, c1, sg3) {
    const ps = p.gr.ps || {},
      a = tbPar(p),
      l = tbPas(p),
      L = a.lon(0),
      La = a.lon(tbDm(p)),
      m = ps.m || "a",
      ar = p.f === "s",
      se = l.slice(1).map((t, i) => t - l[i]),
      [x0, x1] = [Math.min(...se), Math.max(...se)],
      ra = (k) => (Math.abs(x1 - x0) * k < 0.02 ? n2(x0 * k) : `entre ${n2(x0 * k)} y ${n2(x1 * k)}`),
      sl = (i, t, o, v) => `<label class="s" for="${i}">${t}</label><select id="${i}">${o.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("")}</select>`
    let h = `<p class="s ex0">Cómo se reparten</p>` + sg3("pm", [["a", "Lugares"], ["n", "Cantidad"], ["d", "Distancia"], ...(ar ? [["g", "Ángulo"]] : [])], m)
    h += `<div class="num">${
      m === "n" ? c1("ps.q", "Cantidad de pasillos", ps.q || 0) : m === "d" ? c1("ps.d", "Entre centros (m)", n2(ps.d)) : m === "g" ? c1("ps.g", "Entre pasillos (°)", gr2(ps.g)) : c1("ps.n", "Lugares entre pasillos", ps.n || 28)
    }${c1("ps.w", "Ancho (m)", n2(ps.w || 1.2))}</div>`
    if (m === "n") h += sl("gPe", "En las puntas", [["e", "Un tramo entero"], ["m", "Medio tramo"], ["p", "Un pasillo en cada punta"]], ps.e || "e")
    if (m === "d" || m === "g") {
      h += sl("gPo", "Desde dónde", [["c", "Centrados"], ["2", "Desde el lado 2"], ["1", "Desde el lado 1"]], ps.o || "c")
      if (ps.o === "1" || ps.o === "2") h += `<div class="num">${c1("ps.of", `El primero, a (${m === "g" ? "°" : "m"})`, m === "g" ? gr2(ps.of ?? ps.g) : n2(ps.of ?? ps.d))}</div>`
    }
    if (m !== "a" && tbVo(p).length) h += `<label class="s gPv"><input type="checkbox" id="gPv" ${ps.vv ? "checked" : ""}> Acomodar uno en cada vomitorio</label>`
    h += `<p class="s">${l.length} ${l.length === 1 ? "pasillo" : "pasillos"}${ps.l ? ", con lugares puestos a mano" : ""}.${se.length ? ` Entre centros, ${ra(L)} m en la primera fila${ar && Math.abs(La - L) > 0.05 ? ` y ${ra(La)} m en la última` : ""}${ar ? ` (${Math.abs(x1 - x0) * p.an < 0.02 ? gr2(x0 * p.an) : `entre ${gr2(x0 * p.an)} y ${gr2(x1 * p.an)}`}°)` : ""}.` : ""} El tramo más largo tiene ${n0.format(c.mx)} lugares${c.mx > (ps.n || 28) ? " (los que salen por un solo lado cuentan doble)" : ""}.</p>`
    if (l.length) {
      const i = tbA != null && l[tbA] != null ? tbA : null
      h += sl("gPi", "Mover uno", [["", "Elegilo acá o tocalo en la planta"], ...l.map((t, k) => [String(k), `Pasillo ${k + 1}, a ${n2(t * L)} m del lado 2`])], i == null ? "" : String(i))
      if (i != null) {
        const t = l[i]
        h += `<div class="num">${ar ? c1("pq.g", "Ángulo desde el lado 2 (°)", gr2(t * p.an)) + c1("pq.g1", "Ángulo desde el lado 1 (°)", gr2((1 - t) * p.an)) : ""}${c1("pq.2", "Desde el lado 2 (m)", n2(t * L))}${c1("pq.1", "Desde el lado 1 (m)", n2((1 - t) * L))}${i ? c1("pq.a", `Al pasillo ${i} (m)`, n2((t - l[i - 1]) * L)) : ""}${i < l.length - 1 ? c1("pq.s", `Al pasillo ${i + 2} (m)`, n2((l[i + 1] - t) * L)) : ""}</div><p class="s">Entre centros, sobre la primera fila.${ar ? " El pasillo sigue siempre el radio." : ""} También podés arrastrarlo en la planta.</p><div class="fila"><button id="gPq">Quitar este</button></div>`
      }
    }
    return h + `<div class="fila"><button id="gPm">Agregar uno</button>${ps.l ? '<button id="gPa">Volver al reparto</button>' : ""}</div>`
  }
  const voSe = (i, t, l, v) => `<label class="s" for="${i}">${t}</label><select id="${i}">${(l.some((x) => x[0] === v) ? l : [[v, "Reparto parejo"], ...l]).map(([a, n]) => `<option value="${a}" ${a === v ? "selected" : ""}>${n}</option>`).join("")}</select>`
  function tbOye(p) {
    isoOye(p)
    const f = $("ficha"),
      con = (fn) => {
        marca()
        const g = JSON.parse(JSON.stringify(p.gr || {}))
        fn(g)
        if (!g.f && !(g.vo && g.vo.length)) delete p.gr
        else p.gr = g
        cambio()
      }
    if ($("gC"))
      $("gC").onclick = () => {
        marca()
        gradaE(p)
        cambio()
        avisar("Ya tiene filas: se editan acá y en Visual y comodidad.")
      }
    if ($("gE"))
      $("gE").onclick = () => {
        marca()
        const v = vlm(p)
        p.v = { ...v, d: Math.round((v.d || 0) / 90) * 90 }
        cambio()
      }
    f.querySelectorAll("[data-gs]").forEach(
      (b) =>
        (b.onclick = () => {
          const [k, v] = b.dataset.gs.split("|")
          con((g) => {
            if (k === "f") +v ? (g.f = 1) : delete g.f
            else if (k === "pa") {
              +v ? (g.pa = 1) : delete g.pa
              // medidas de arranque de cada caso, para no dejar a la gente parada con la huella de una butaca
              if (+v && !g.h) g.h = 0.4
              else if (!+v && g.h === 0.4) delete g.h
            } else if (k === "sb") g.sb = v
            else if (k === "pn") g.ps = { ...g.ps, no: +v ? undefined : 1 }
            else if (k === "pm") {
              // arranca con lo que hay, para que no salte
              const l = tbPas(p),
                L = tbPar(p).lon(0),
                u = l.length > 1 ? (l[l.length - 1] - l[0]) / (l.length - 1) : 0.5,
                { l: _, m: _m, ...o } = g.ps || {}
              tbA = null
              g.ps = o
              if (v !== "a") o.m = v
              if (v === "n") o.q = l.length || 1
              if (v === "d") o.d = r2(u * L)
              if (v === "g") o.g = r2(u * p.an)
              delete o.of
            } else if (k.startsWith("vt")) v === "a" ? delete g.vo[+k.slice(2)].t : (g.vo[+k.slice(2)].t = v)
          })
        }),
    )
    f.querySelectorAll("[data-gv]").forEach(
      (b) =>
        (b.onclick = () => {
          tbS = tbS === +b.dataset.gv ? null : +b.dataset.gv
          tbA = null
          ficha()
          redib()
        }),
    )
    f.querySelectorAll("[data-gq]").forEach(
      (b) =>
        (b.onclick = () => {
          tbS = null
          con((g) => g.vo.splice(+b.dataset.gq, 1))
        }),
    )
    if ($("gV+"))
      $("gV+").onclick = () => {
        // en el medio del tramo libre más largo
        const l = [0, ...tbVo(p).map((x) => x.tc), 1].sort((a, b) => a - b)
        let u = 0.5,
          m = 0
        for (let i = 1; i < l.length; i++) if (l[i] - l[i - 1] > m + 1e-6) (m = l[i] - l[i - 1]), (u = (l[i] + l[i - 1]) / 2)
        tbS = ((p.gr && p.gr.vo) || []).length
        con((g) => {
          g.vo = [...(g.vo || []), { u: +u.toFixed(5), s: r2(tbDm(p) * 0.3) }]
        })
      }
    tbVo(p).forEach((w, i) => {
      if ($("gp" + i))
        $("gp" + i).onchange = (e) =>
          con((g) => {
            const o = g.vo[i],
              v = e.target.value,
              L = tbPar(p).lon(w.s0),
              m2 = (w.t1 - w.t0) / 2,
              an = i ? tbVo(p)[i - 1].tc : 0
            o.u = +w.tc.toFixed(5)
            if (v === "m") delete o.r
            else if (v[0] === "f") o.r = { t: "f", v: +v.slice(1) }
            // arranca desde donde está, para que no salte
            else o.r = { t: v, v: r2(Math.max(0, v === "2" ? (w.tc - m2) * L : v === "1" ? (1 - w.tc - m2) * L : (w.tc - an) * L)) }
          })
      if ($("gq" + i))
        $("gq" + i).onchange = (e) =>
          con((g) => {
            const o = g.vo[i]
            o.s = r2(w.s0)
            e.target.value === "m" ? delete o.q : (o.q = +e.target.value)
          })
    })
    f.querySelectorAll("[data-gt]").forEach(
      (b) =>
        (b.onclick = () =>
          con((g) => {
            const o = g.vo[+b.dataset.gt]
            g.vo.forEach((x) => {
              for (const k of ["w", "h", "p", "t", "n", "q", "s"]) k in o ? (x[k] = o[k]) : delete x[k]
            })
            avisar("Todos quedaron con las mismas medidas, salida y nivel.")
          })),
    )
    f.querySelectorAll("[data-gr2]").forEach(
      (b) =>
        (b.onclick = () => {
          const n = Math.max(1, Math.min(20, Math.round(num($("gRn").value) || 1))),
            ig = b.dataset.gr2 === "i"
          tbS = null
          con((g) => {
            const l = [...(g.vo || [])].slice(0, n),
              m = l[0] || { s: r2(tbDm(p) * 0.3) }
            while (l.length < n) l.push(JSON.parse(JSON.stringify(m)))
            g.vo = l.map((o, i) => {
              const v = +(ig ? (i + 1) / (n + 1) : (i + 0.5) / n).toFixed(5)
              return { ...o, u: v, r: { t: "f", v } }
            })
          })
        }),
    )
    if ($("gRn")) {
      $("gRn").onfocus = (e) => setTimeout(() => e.target.select(), 0)
      $("gRn").onkeydown = (e) => {
        if (e.key === "Enter") e.target.blur()
      }
    }
    if ($("gPa")) $("gPa").onclick = () => ((tbA = null), con((g) => delete g.ps.l))
    const psC = (i, k) => $(i) && ($(i).onchange = (e) => ((tbA = null), con((g) => {
        g.ps = { ...g.ps, [k]: k === "vv" ? (e.target.checked ? 1 : undefined) : e.target.value }
        delete g.ps.l
        if (k === "o") delete g.ps.of
      })))
    psC("gPe", "e")
    psC("gPo", "o")
    psC("gPv", "vv")
    if ($("gPi"))
      $("gPi").onchange = (e) => {
        tbA = e.target.value === "" ? null : +e.target.value
        tbS = null
        ficha()
        redib()
      }
    if ($("gPq"))
      $("gPq").onclick = () => {
        const l = tbPas(p).filter((_, i) => i !== tbA)
        tbA = null
        con((g) => (g.ps = { ...g.ps, l }))
      }
    if ($("gPm"))
      $("gPm").onclick = () => {
        // en el medio del tramo libre más largo
        const q = tbPas(p),
          x = [0, ...q, 1]
        let u = 0.5,
          m = 0
        for (let i = 1; i < x.length; i++) if (x[i] - x[i - 1] > m + 1e-6) (m = x[i] - x[i - 1]), (u = (x[i] + x[i - 1]) / 2)
        const l = [...q, +u.toFixed(5)].sort((a, b) => a - b)
        tbA = l.indexOf(+u.toFixed(5))
        tbS = null
        con((g) => (g.ps = { ...g.ps, l }))
      }
    if ($("g_nv"))
      $("g_nv").onchange = (e) =>
        con((g) => {
          const o = g.vo[+e.target.dataset.gn]
          e.target.value === "" ? delete o.n : (o.n = +e.target.value)
        })
    f.querySelectorAll("[data-g]").forEach((x) => {
      x.onfocus = () => x.select()
      x.onkeydown = (e) => {
        if (e.key === "Enter") x.blur()
      }
      x.onchange = () => luego(() => {
        const v = num(x.value.replace(/[°%]/g, "")),
          k = x.dataset.g,
          li = (a, b) => {
            if (v < a || v > b) avisar(`Tiene que estar entre ${gr2(a)} y ${gr2(b)}.`)
            return Math.max(a, Math.min(b, v))
          }
        if (!isFinite(v)) return cambio()
        if (k === "hm") {
          UI.hm = li(1, 8)
          guardaUI()
          return ficha()
        }
        if (k === "a" || k === "c") {
          marca()
          const f0 = tbFilas(p)
          if (p.gr.cs || isI(p).aj) {
            const { cs, ...g } = p.gr
            p.gr = { ...g, ...(g.i ? { i: { ...g.i, aj: 0 } } : {}) }
          }
          p.v = { ...vlm(p), a: k === "a" ? li(1, 60) : (Math.atan(li(0.05, 1.2) / f0.hr) * 180) / PI }
          return cambio()
        }
        if (k.startsWith("pq.")) {
          const q = k.slice(3),
            l = tbPas(p),
            L = tbPar(p).lon(0)
          marca()
          tbMueve(p, tbA, q === "g" ? v / p.an : q === "g1" ? 1 - v / p.an : q === "2" ? v / L : q === "1" ? 1 - v / L : q === "a" ? l[tbA - 1] + v / L : l[tbA + 1] - v / L)
          tbOrd(p)
          return cambio()
        }
        // cambiar la regla reparte de nuevo; el ancho, no
        if (/^ps\.[qdgn]$|^ps\.of$/.test(k)) {
          tbA = null
          const L = tbPar(p).lon(0),
            j = k.slice(3)
          if (p.gr.ps && p.gr.ps.l) avisar("Se repartieron de nuevo. Con Deshacer vuelven los que moviste.")
          return con((g) => {
            g.ps = { ...g.ps, [j]: j === "n" ? Math.round(li(4, 80)) : j === "q" ? Math.round(li(0, 80)) : j === "of" ? li(0, g.ps.m === "g" ? p.an : L) : j === "g" ? li(0.5, 180) : li(1.5, 200) }
            delete g.ps.l
          })
        }
        con((g) => {
          if (k === "h") {
            // cambiar la huella deja quieta la pendiente
            g.h = li(0.25, 3)
            delete g.cs
            delete g.hs
          } else if (k === "w") g.w = li(0.3, 2)
          else if (k === "ps.w") g.ps = { ...g.ps, w: li(0.6, 6) }
          else if (k === "ac.n") g.ac = { ...g.ac, n: Math.round(li(0, 2000)) }
          else if (k === "ac.i") g.ac = { n: 0, ...g.ac, i: Math.round(li(1, 200)) }
          else {
            const [, i, q] = k.split("."),
              o = g.vo[+i],
              w = tbVo(p)[+i]
            if (q === "u" || q === "u1") {
              const f = v / tbPar(p).lon(w.s0)
              o.u = +Math.max(0, Math.min(1, q === "u" ? f : 1 - f)).toFixed(5)
              delete o.r
            }
            else if (q === "i") {
              const F = tbFilas(p)
              o.s = r4(F.R.find((r) => r.i === Math.round(li(1, F.n)) - 1).s0)
              delete o.q
            } else if (q === "s") (o.s = li(0, tbDm(p))), delete o.q
            else if (q === "rm") o.r = { ...o.r, v: li(0, tbPar(p).lon(w.s0)) }
            else o[q] = q === "w" ? li(0.9, 20) : q === "h" ? li(1.8, 8) : li(1, 30)
          }
        })
      })
    })
  }
  // el corte de la ficha, con los escalones y el primer vomitorio
  function corteG(p) {
    const a = tbPar(p),
      f = perfil(p),
      fi = tbF(p) ? tbFilas(p) : null,
      vo = tbVo(p),
      v = vo[tbS != null && vo[tbS] ? tbS : 0],
      t = v ? v.tc : 0.5,
      D = a.D(t),
      q = (s) => a.pt(t, s),
      hi2 = (s) => (fi ? fi.Z(s) : f.hi(...q(s), s)),
      lo2 = (s) => (fi ? fi.B(s) : f.lo(...q(s), s)),
      pf = v ? v.pi : [],
      lim = (D2) => pf.filter((x) => v.s0 + x[0] <= D2 + 4)
    const pl = lim(D),
      y0 = Math.min(lo2(0), ...pl.map((x) => x[1] - 0.2)),
      y1 = hi2(D - 1e-3),
      k = Math.min(250 / D, 96 / Math.max(0.5, y1 - y0)),
      X = (s) => (300 - D * k) / 2 + s * k,
      Y0 = (z) => 118 - (z - y0) * k,
      tr = (s0, s1) => {
        const u = [],
          l = []
        if (fi) {
          for (const r of fi.R) {
            const x0 = Math.max(s0, r.s0),
              x1 = Math.min(s1, D, r.s2 || r.s1)
            if (x1 - x0 < 1e-4) continue
            u.push([x0, r.z], [x1, r.z])
            l.push([x0, fi.B(x0)], [x1, fi.B(x1)])
          }
        } else {
          u.push([s0, hi2(s0)], [s1, hi2(s1)])
          l.push([s0, lo2(s0)], [s1, lo2(s1)])
        }
        return "M" + [...u, ...l.reverse()].map((m) => X(m[0]).toFixed(1) + " " + Y0(m[1]).toFixed(1)).join("L") + "Z"
      }
    return `<svg class="cr" viewBox="0 0 300 126"><path class="ma" d="${v ? tr(0, v.s0) + (v.s1 < D - 0.01 ? tr(v.s1, D) : "") : tr(0, D)}"/>${v && pl.length > 1 ? `<path class="su" d="M${pl.map((x) => X(v.s0 + x[0]).toFixed(1) + " " + Y0(x[1]).toFixed(1)).join("L")}"/>` : ""}</svg>`
  }
  // al dividir una grada, cada parte se queda con sus vomitorios
  function tbParte(p, n, a0, a1, b0, b1) {
    if (!p.gr) return
    if (p.gr.vo) p.gr.vo = p.gr.vo.map(({ r, ...o }) => ({ ...o, u: r && r.t !== "f" ? o.u ?? 0.5 : r ? r.v : o.u ?? 0.5 }))
    const s = JSON.stringify(p.gr),
      f = (x, y) => {
        const g = JSON.parse(s)
        if (g.vo) g.vo = g.vo.filter((o) => o.u >= x && o.u < y).map((o) => ({ ...o, u: +((o.u - x) / (y - x)).toFixed(5) }))
        if (g.ps) {
          delete g.ps.l
          if (g.ps.m === "n") g.ps.q = Math.max(1, Math.round(g.ps.q * (y - x)))
        }
        return g
      }
    p.gr = f(a0, a1)
    n.gr = f(b0, b1)
    for (const q of [p, n]) if (!q.gr.f && !(q.gr.vo && q.gr.vo.length)) delete q.gr
  }
  // ===== isóptica: qué ve cada fila por encima de la de adelante, y si la grada es cómoda y segura
  // p.gr.i: { on, aj ajustar la geometría, c margen buscado (m), o altura del ojo, d y h foco, cf margen propio de una fila }
  // p.gr.cs: contrahuella propia de cada fila, cuando no sigue ni al ángulo ni a la isóptica
  const LM0 = { c1: 60, c2: 90, c3: 120, as: 35, ap: 25, am: 30, n: 28, w: 0.5, pl: 0.4, es: 0.2 },
    lm = () => ({ ...LM0, ...(UI.lm || {}) }),
    clC = (c) => {
      const l = lm(),
        m = c * 1000 + 0.05
      return m >= l.c3 ? 3 : m >= l.c2 ? 2 : m >= l.c1 ? 1 : 0
    },
    ClN = ["Mala", "Justa", "Buena", "Óptima"],
    ClC = ["#d0121f", "#c98200", "#2f9e44", "#0b7285"],
    isI = (p) => p.gr.i || {},
    ojoI = (p) => isI(p).o || (p.gr.pa ? 1.6 : 1.2),
    // parados: la gente se corre de costado, así que se mira por encima de la que está dos filas adelante
    saI = (p) => (p.gr.pa ? 2 : 1),
    adI = (p) => (p.gr.h || 0.8) * 0.55
  function canI() {
    const q0 = G.cancha,
      c = P.find((p) => p.e === CANCHA)
    return c ? { p: c, z: cota(lp(c)) + dzP(c) } : { p: { f: "r", x: q0[0], y: q0[1], g: q0[4], w: q0[2] / q0[3], m: q0[2] * q0[3] }, z: 0 }
  }
  // distancia de un punto a la línea de cancha más cercana
  function disI(m) {
    const c = canI().p,
      [a, b] = medio(c),
      q = rot(m, [c.x, c.y], -c.g),
      x = Math.abs(q[0] - c.x) - a,
      y = Math.abs(q[1] - c.y) - b
    return Math.hypot(Math.max(0, x), Math.max(0, y))
  }
  const claI = () => {
    const c = canI()
    return [c.p.x, c.p.y, c.p.g, c.p.m, c.p.w, c.z].join()
  }
  // distancia de la primera línea al foco: manda el punto de la grada que está más cerca de la cancha
  function focI(p) {
    return tbMe(
      "fo",
      p,
      () => {
        const a = tbPar(p)
        let d = 1e9,
          t0 = 0.5
        for (let i = 0; i <= 24; i++) {
          if (a.ok && !a.ok(i / 24 || 0.001, 0.05)) continue
          const x = disI(a.pt(i / 24, 0))
          if (x < d - 1e-6) (d = x), (t0 = i / 24)
        }
        const at = disI(a.pt(t0, tbDm(p)))
        return { D: Math.max(0.3, d + (isI(p).d || 0)), d, t: t0, mal: at < d - 0.5, h: isI(p).h || 0 }
      },
      claI(),
    )
  }
  const zbI = (p) => cota(lp(p)) + dzP(p) - canI().z
  function tbAlt(p, n, c, S) {
    const i = p.gr.i,
      cs = p.gr.cs
    if (i && i.on && i.aj && tbPuede(p)) {
      const f = focI(p),
        v = vlm(p),
        k = saI(p),
        up = v.t === "c" ? v.h : v.j ? 0 : c + v.h / Math.cos(rad(v.a)),
        R0 = zbI(p) + up + ojoI(p) - f.h,
        D = (j) => f.D + S(j) + adI(p),
        C = (j) => (i.cf && i.cf[j] != null ? i.cf[j] : i.c || 0.09),
        z = [0]
      for (let j = 1; j < n; j++) {
        const a = j - k
        // la recta desde el foco, apoyada en el margen buscado sobre la cabeza de adelante
        const q = a < 0 ? null : ((R0 + z[a] + C(j)) * D(j)) / D(a) - R0
        z.push(q == null ? NaN : Math.max(z[j - 1] + 0.08, Math.min(z[j - 1] + 1.2, q)))
        if (k === 2 && j === 1) z[1] = Math.max(0.08, Math.min(0.6, (((R0 + C(2)) * D(2)) / D(0) - R0) / 2))
      }
      return z
    }
    const z = [0]
    for (let j = 1; j < n; j++) z.push(z[j - 1] + (cs && cs[j] != null ? cs[j] : c))
    return z
  }
  // margen de cada fila
  function isoI(p) {
    return tbMe(
      "is",
      p,
      () => {
        const f = focI(p),
          F = tbFilas(p).R.filter((r) => r.i != null),
          k = saI(p),
          e = zbI(p) + ojoI(p) - f.h,
          R = F.map((r) => e + r.z),
          D = F.map((r) => f.D + r.s0 + adI(p)),
          r = F.map((x, j) => ({ i: j, z: x.z, c: j < k ? null : R[j] * (D[j - k] / D[j]) - R[j - k] })),
          l = r.filter((x) => x.c != null)
        const mi = l.length ? Math.min(...l.map((x) => x.c)) : null
        return { r, mi, me: l.length ? l.reduce((a, x) => a + x.c, 0) / l.length : null, n: [0, 1, 2, 3].map((q) => l.filter((x) => clC(x.c) === q).length), f }
      },
      claI() + zbI(p),
    )
  }
  // ---------- qué tapa la vista: otras masas entre el ojo y la cancha
  function tapaI(p) {
    const ot = P.filter((o) => o !== p && o.e !== CANCHA)
    return tbMe(
      "ta",
      p,
      () => {
        const a = tbPar(p),
          F = tbFilas(p).R.filter((r) => r.i != null),
          c = canI(),
          zb = cota(lp(p)) + dzP(p),
          O = ot.map((o) => {
            const q = cir3(o),
              f = perfil(o, q),
              z = cota(lp(o)) + dzP(o)
            return { o, q, f, z, b: caja(q), z0: z + (f.mn || 0), z1: z + f.b }
          }),
          // la línea cercana, el centro de la cancha y una pelota alta sobre el centro
          B = [
            ["la línea de cancha más cercana", null, 0],
            ["el centro de la cancha", [c.p.x, c.p.y], 0],
            ["una pelota a 10 m sobre el centro", [c.p.x, c.p.y], 10],
          ],
          r = B.map(() => null)
        const near = (m) => {
          const [A2, B2] = medio(c.p),
            q = rot(m, [c.p.x, c.p.y], -c.p.g),
            l = [Math.max(-A2, Math.min(A2, q[0] - c.p.x)), Math.max(-B2, Math.min(B2, q[1] - c.p.y))]
          return rot([c.p.x + l[0], c.p.y + l[1]], [c.p.x, c.p.y], c.p.g)
        }
        for (const t of [0.12, 0.5, 0.88])
          for (const f of F) {
            if (a.D(t) < f.s1 - 1e-3 || (a.ok && !a.ok(t, (f.s0 + f.s1) / 2))) continue
            const m = a.pt(t, f.s0 + adI(p)),
              z = zb + f.z + ojoI(p)
            B.forEach((x, n) => {
              if (r[n] && r[n].i <= f.i) return
              const g = x[1] || near(m),
                gz2 = c.z + x[2],
                L = Math.hypot(g[0] - m[0], g[1] - m[1]),
                lo = Math.min(z, gz2),
                hi2 = Math.max(z, gz2),
                bx = [Math.min(m[0], g[0]), Math.min(m[1], g[1]), Math.max(m[0], g[0]), Math.max(m[1], g[1])]
              for (const o of O) {
                if (o.b[0] > bx[2] || o.b[2] < bx[0] || o.b[1] > bx[3] || o.b[3] < bx[1] || o.z0 > hi2 || o.z1 < lo) continue
                const N2 = Math.max(12, Math.ceil(L / 0.6))
                for (let j = 1; j < N2; j++) {
                  const u = j / N2,
                    y = [m[0] + (g[0] - m[0]) * u, m[1] + (g[1] - m[1]) * u],
                    h = z + (gz2 - z) * u
                  if (h < o.z0 || h > o.z1 || !dentro(y, o.q)) continue
                  if (h > o.z + o.f.lo(...y) + 0.02 && h < o.z + o.f.hi(...y) - 0.02) {
                    r[n] = { i: f.i, o: o.o, x: x[0] }
                    break
                  }
                }
                if (r[n] && r[n].i === f.i) break
              }
            })
          }
        return r.filter(Boolean)
      },
      claI() + ot.map((o) => tbK(o) + lp(o) + dzP(o)).join("/") + JSON.stringify(H),
    )
  }
  // ---------- comodidad y seguridad
  // cada renglón: [qué, valor, 0 no cumple | 1 justo | 2 bien, comentario]
  function segI(p) {
    const l = lm(),
      v = vlm(p),
      fi = tbF(p) ? tbFilas(p) : null,
      pa = p.gr && p.gr.pa,
      o = []
    let am = v.t === "r" ? 0 : p.vs && !fi ? Math.max(v.a, p.vs.a) : v.a
    if (fi) am = (Math.atan(fi.cM / fi.hr) * 180) / PI
    const li = pa ? l.ap : l.as
    o.push(["Pendiente", gr2(+am.toFixed(1)) + "°", am > li + 0.05 ? 0 : !pa && am > l.am + 0.05 ? 1 : 2, am > li + 0.05 ? `Supera los ${gr2(li)}° para público ${pa ? "parado" : "sentado"}.` : !pa && am > l.am + 0.05 ? "Empinada: entra, pero impresiona y cansa." : "Dentro de lo cómodo."])
    if (!fi) return o
    const c = tbCuenta(p),
      m = fi.cM / 2
    o.push(["Escalón de los pasillos", n0.format(m * 100) + " cm", m > l.es + 0.002 ? 1 : 2, m > l.es + 0.002 ? `Dos por fila. Más de ${n0.format(l.es * 100)} cm cansa y es más fácil tropezar.` : "Dos por fila, cómodo de subir."])
    if (!pa) {
      const q = fi.h - 0.4
      o.push(["Paso entre filas", n0.format(q * 100) + " cm", q < l.pl - 0.002 ? 0 : 2, q < l.pl - 0.002 ? `Menos de los ${n0.format(l.pl * 100)} cm de paso. Hace falta más huella.` : "Con la butaca plegada, de 40 cm."])
      if (tbW(p) < l.w - 0.001) o.push(["Ancho por butaca", n2(tbW(p)) + " m", 0, `Menos de ${n2(l.w)} m.`])
    }
    if (!(p.gr.ps && p.gr.ps.no)) o.push(["Lugares entre pasillos", n0.format(c.mx), c.mx > l.n ? 0 : 2, c.mx > l.n ? `Más de ${l.n}. Los tramos con salida por un solo lado cuentan doble.` : "Dentro de lo recomendado."])
    else o.push(["Pasillos", "Sin pasillos", 0, "La gente no tiene por dónde salir de la fila."])
    const vo = tbVo(p),
      N2 = c.n + c.na
    if (vo.length) {
      const w = vo.reduce((a, x) => a + x.w, 0),
        e = vo.some((x) => x.w < 1.2)
      o.push(["Público por vomitorio", n0.format(N2 / vo.length), e ? 0 : 2, `${n0.format(N2 / w)} personas por metro de salida.${e ? " Hay uno de menos de 1,20 m." : " Falta la norma para decir si alcanza."}`])
    } else o.push(["Salidas", "Sin vomitorios", 1, "Todos salen por arriba o por abajo de la grada."])
    return o
  }
  const SeC = ["#d0121f", "#c98200", "#2f9e44"],
    veI = (o) => {
      const m = Math.min(...o.map((x) => x[2]))
      return m === 2 ? ["Cómoda", 2] : m === 1 ? ["Se puede mejorar", 1] : ["Fuera de las referencias", 0]
    }
  let fiI = null // fila elegida
  function isoTx(p) {
    if (vlm(p).t === "r") return ""
    const s = veI(segI(p)),
      i = tbF(p) && isI(p).on ? isoI(p) : null
    return (i && i.mi != null ? "Visual " + ClN[clC(i.mi)].toLowerCase() + ", " : "") + s[0].toLowerCase()
  }
  const badI = (t, c) => `<b class="bdI" style="background:${c}">${t}</b>`
  function isoH(p) {
    if (!tbPuede(p)) return ""
    const l = lm(),
      fi = tbF(p),
      i = fi ? isI(p) : {},
      c1 = (k, t, v, x = "") => `<label for="i_${k}">${t}<input id="i_${k}" data-i="${k}" inputmode="decimal" value="${v}" ${x}></label>`,
      s3 = (k, L, v) => `<div class="seg" role="group">${L.map(([a, n]) => `<button data-is="${k}|${a}" class="${+v === +a ? "on" : ""}" aria-pressed="${+v === +a}">${n}</button>`).join("")}</div>`
    let h = ""
    if (!fi) h += `<p class="s">La visual se calcula fila por fila. Activá “Con filas” en Grada.</p>`
    else {
      h += s3("on", [[0, "Sin isóptica"], [1, "Calcular isóptica"]], i.on ? 1 : 0)
      if (i.on) {
        const r = isoI(p),
          f = r.f,
          n = r.r.length,
          q = fiI != null && fiI < n ? fiI : null
        {
          const c = P.find((x) => x.e === CANCHA)
          h += sinCa(c) ? `<p class="s mas">El campo de juego no tiene altura: la isóptica lo toma a ±0,00.</p>${c ? usaCe : ""}` : `<p class="s">Campo de juego a ${sg(r2(canI().z))}. Se cambia tocando la cancha.</p>`
        }
        if (f.mal) h += `<p class="s mas">Esta grada sube hacia la cancha: girá la pendiente en Volumen.</p>`
        else if (f.D < 1) h += `<p class="s mas">La primera fila está pegada al foco o lo pisa: la isóptica no se puede calcular bien. Alejá la grada o corré el foco hacia adentro.</p>`
        else if (i.aj && r.mi < (i.c || 0.09) - 0.001 && !i.cf) h += `<p class="s mas">No llega al margen buscado: la contrahuella tiene un tope de 1,20 m.</p>`
        if (r.mi != null)
          h +=
            `<p class="visI">${badI(ClN[clC(r.mi)], ClC[clC(r.mi)])} <span>La peor fila ve <b>${n0.format(r.mi * 1000)} mm</b> por encima de la de adelante. Promedio: ${n0.format(r.me * 1000)} mm.</span></p><div class="baI" role="img" aria-label="Filas por calidad visual">${r.n.map((x, j) => (x ? `<i style="flex:${x};background:${ClC[j]}" title="${ClN[j]}: ${x} filas"></i>` : "")).join("")}</div><p class="s">${r.n.map((x, j) => (x ? `${x} ${ClN[j].toLowerCase()}${x > 1 && j !== 3 ? "s" : x > 1 ? "s" : ""}` : "")).filter(Boolean).join(", ")}.</p>`
        h +=
          `<div class="num">${c1("c", "Margen buscado (mm)", n0.format((i.c || 0.09) * 1000))}${c1("o", "Altura del ojo (m)", n2(ojoI(p)))}${c1("d", "Foco, dentro de la línea (m)", n2(i.d || 0))}${c1("h", "Foco, altura (m)", n2(i.h || 0))}</div><p class="s">Foco a ${n2(f.D)} m de la primera fila${i.d || i.h ? "" : ", en la línea de cancha más cercana"}.${p.gr.pa ? " Parados: se compara con la persona que está dos filas adelante." : ""}</p>` +
          `<p class="s ex0">Ajustar la grada a la isóptica</p>${s3("aj", [[0, "No, solo informar"], [1, "Sí"]], i.aj ? 1 : 0)}<p class="s">${i.aj ? `La altura de cada fila sigue a la curva: contrahuellas de ${n2(Math.min(...r.r.slice(1).map((x, j) => x.z - r.r[j].z)))} a ${n2(Math.max(...r.r.slice(1).map((x, j) => x.z - r.r[j].z)))} m. Al apagarlo, la grada queda como está.` : "La grada no cambia aunque la visual no cumpla."}</p>` +
          `<h3 class="tbT">Fila por fila</h3><div class="num">${c1("fi", `Fila (1 a ${n})`, q == null ? "" : q + 1)}${q ? (i.aj ? c1("cf", "Margen de esta fila (mm)", n0.format((i.cf && i.cf[q] != null ? i.cf[q] : i.c || 0.09) * 1000)) : c1("cs", "Contrahuella de esta fila (m)", n2(r.r[q].z - r.r[q - 1].z))) : ""}</div>` +
          (q == null
            ? `<p class="s">Escribí un número, o tocá una persona en el corte.</p>`
            : r.r[q].c == null
              ? `<p class="s">No tiene a nadie adelante.</p>`
              : `<p class="s">${badI(ClN[clC(r.r[q].c)], ClC[clC(r.r[q].c)])} Ve ${n0.format(r.r[q].c * 1000)} mm por encima. Está ${n2(r.r[q].z - r.r[0].z)} m más alta que la primera fila.</p>`) +
          (i.cf || p.gr.cs ? `<button id="iCl">Volver todas las filas a la regla general</button>` : "") +
          `<button id="iCo" class="pri">Ver en corte</button>`
        const ta = tapaI(p)
        h += `<h3 class="tbT">Qué tapa la vista</h3>${ta.length ? ta.map((x) => `<p class="s mas">Desde la fila ${x.i + 1}, ${esc(E[x.o.e].n)} en ${noc(lp(x.o))} tapa ${x.x}.</p>`).join("") : `<p class="s">Ninguna otra masa tapa la cancha ni una pelota a 10 m de altura. No cuenta lo existente.</p>`}`
      }
    }
    const s = segI(p),
      v = veI(s)
    h +=
      `<h3 class="tbT">Comodidad y seguridad</h3><p class="visI">${badI(v[0], SeC[v[1]])}</p><ul class="liI">${s.map((x) => `<li><i style="background:${SeC[x[2]]}"></i><span><b>${x[0]}: ${x[1]}</b>${x[3]}</span></li>`).join("")}</ul>` +
      `<p class="s">Referencias de FIFA, UEFA y la Green Guide británica. No verifica la norma argentina.</p>` +
      `<details class="lmI"${UI.lmA ? " open" : ""}><summary>Cambiar los límites</summary><div class="num">${[
        ["as", "Pendiente máx. sentados (°)"],
        ["ap", "Pendiente máx. parados (°)"],
        ["am", "Cómoda hasta (°)"],
        ["n", "Lugares entre pasillos"],
        ["c1", "Visual justa desde (mm)"],
        ["c2", "Buena desde (mm)"],
        ["c3", "Óptima desde (mm)"],
      ]
        .map(([k, t]) => c1("lm." + k, t, gr2(l[k])))
        .join("")}</div><p class="s">Se guardan en este navegador.</p>${UI.lm ? '<button id="iLm">Volver a los de arranque</button>' : ""}</details>`
    return acc("is", "Visual y comodidad", isoTx(p), h)
  }
  function tbIsoH(p) {
    const f = tbFilas(p)
    if (isI(p).on && isI(p).aj) return `<p class="s">La contrahuella la pone la isóptica: hasta ${n2(f.cM)} m. Para volver al ángulo, apagá el ajuste en Visual y comodidad.</p>`
    return p.gr.cs ? `<p class="s">Hay filas con contrahuella propia, hasta ${n2(f.cM)} m. Si escribís la contrahuella o el ángulo, quedan todas iguales.</p>` : ""
  }
  function isoOye(p) {
    const f = $("ficha"),
      con = (fn) => {
        marca()
        const g = JSON.parse(JSON.stringify(p.gr))
        g.i = g.i || {}
        fn(g)
        p.gr = g
        cambio()
        if (enC()) dib3()
      },
      // la grada queda con la forma que tiene ahora
      hela = (g) => {
        const r = tbFilas(p).R.filter((x) => x.i != null)
        g.cs = r.map((x, j) => (j ? r4(x.z - r[j - 1].z) : 0))
      }
    f.querySelectorAll("[data-is]").forEach(
      (b) =>
        (b.onclick = () => {
          const [k, v] = b.dataset.is.split("|")
          if (!!+v === !!isI(p)[k]) return
          con((g) => {
            if (k === "aj" && +v) delete g.cs
            if ((k === "aj" || k === "on") && !+v && isI(p).aj && isI(p).on) {
              hela(g)
              delete g.i.aj
            }
            if (+v) g.i[k] = 1
            else delete g.i[k]
          })
        }),
    )
    const lmD = f.querySelector(".lmI")
    if (lmD)
      lmD.ontoggle = () => {
        UI.lmA = lmD.open ? 1 : 0
        guardaUI()
      }
    if ($("iLm"))
      $("iLm").onclick = () => {
        delete UI.lm
        guardaUI()
        ficha()
        redib()
      }
    if ($("iCl"))
      $("iCl").onclick = () =>
        con((g) => {
          delete g.i.cf
          delete g.cs
        })
    if ($("iCo")) $("iCo").onclick = () => verI(p)
    f.querySelectorAll("[data-i]").forEach((x) => {
      x.onfocus = () => x.select()
      x.onkeydown = (e) => {
        if (e.key === "Enter") x.blur()
      }
      x.onchange = () => luego(() => {
        const v = num(x.value),
          k = x.dataset.i,
          li = (a, b) => {
            if (v < a || v > b) avisar(`Tiene que estar entre ${gr2(a)} y ${gr2(b)}.`)
            return Math.max(a, Math.min(b, v))
          }
        if (k === "fi") {
          fiI = isFinite(v) && v >= 1 ? Math.min(isoI(p).r.length, Math.round(v)) - 1 : null
          ficha()
          if (enC()) dib3()
          return
        }
        if (!isFinite(v)) return cambio()
        if (k.startsWith("lm.")) {
          UI.lm = { ...(UI.lm || {}), [k.slice(3)]: li(1, 500) }
          guardaUI()
          ficha()
          if (enC()) dib3()
          return
        }
        con((g) => {
          if (k === "c") g.i.c = li(0, 400) / 1000
          else if (k === "o") g.i.o = li(0.8, 2.2)
          else if (k === "d") g.i.d = r2(li(-30, 60))
          else if (k === "h") g.i.h = r2(li(0, 20))
          else if (k === "cf") g.i.cf = { ...g.i.cf, [fiI]: li(0, 400) / 1000 }
          else if (k === "cs") {
            if (!g.cs) hela(g)
            g.cs[fiI] = r4(li(0.05, 1.2))
          }
        })
      })
    })
  }
  // abre un corte que pasa por la mitad de la grada, de frente a la cancha. Usa uno que ya sirva o crea otro
  async function verI(p) {
    const a = tbPar(p),
      d = a.dir(0.5),
      sir = (c) => {
        const P0 = planoC(c)
        return Math.abs(P0.r[0] * d[0] + P0.r[1] * d[1]) > 0.97 && filI(p, P0).length > 2
      }
    let c = CT.find(sir)
    if (!c) {
      const f = focI(p),
        // evita caer justo sobre un pasillo o un vomitorio
        lib = [0.5, 0.46, 0.54, 0.42, 0.58, 0.38, 0.62].find((t) => !tbVo(p).some((v) => t > v.t0 && t < v.t1) && (!a.ok || a.ok(t, 0.1))) || 0.5,
        e = a.dir(lib),
        o = a.pt(lib, 0),
        D = a.D(lib)
      marca()
      c = { k: seq++, n: otraL(), a: [o[0] - e[0] * (f.d + 25), o[1] - e[1] * (f.d + 25)].map(r2), b: [o[0] + e[0] * (D + 15), o[1] + e[1] * (D + 15)].map(r2), s: 1 }
      CT.push(c)
      cambio()
      avisar(`Se agregó el Corte ${c.n}, por el medio de la grada.`)
    }
    CA.iso = true
    await abreC(c.k, "2")
    const P0 = planoC(c),
      l = filI(p, P0)
    if (l.length) {
      const z = cota(lp(p)) + dzP(p),
        u = [l[0].u, l[l.length - 1].u, focU(p, P0, l[0].u)]
      encuadraC(Math.min(...u) - 3, Math.max(...u) + 3, Math.min(0, z) - 1, z + perfil(p).b + 3)
    }
  }
  // dónde cruza el corte cada fila: u a lo largo del corte
  function filI(p, P0) {
    const a = tbPar(p),
      F = tbFilas(p).R.filter((r) => r.i != null),
      vo = tbVo(p),
      n = Math.ceil(P0.L / 0.1),
      o = []
    let b = null
    for (let i = 0; i <= n; i++) {
      const u = (P0.L * i) / n,
        m = deCU(P0, u),
        [t, s] = a.inv(...m),
        q = a.pt(t, s),
        ok = Math.hypot(q[0] - m[0], q[1] - m[1]) < 0.05 && s > -0.05 && s < a.D(t) && (!a.ok || a.ok(t, Math.max(0.01, s)))
      if (ok && b)
        for (const r of F) {
          const x = r.s0 + adI(p)
          if (b.s <= x === s <= x || r.s1 > a.D(t) + 1e-3) continue
          const k = (x - b.s) / (s - b.s || 1)
          if (!vo.some((v) => t > v.t0 && t < v.t1 && r.s0 >= v.s0 - 1e-3 && r.s1 <= v.s1 + 1e-3)) o.push({ i: r.i, u: b.u + (u - b.u) * k, z: r.z, t })
        }
      b = ok ? { u, s } : null
    }
    const v = new Map()
    for (const x of o) if (!v.has(x.i)) v.set(x.i, x)
    return [...v.values()].sort((x, y) => x.i - y.i)
  }
  // el foco en este corte: donde cruza la línea de cancha más cercana, más lo que se haya corrido
  function focU(p, P0, u0) {
    const c = cir3(canI().p),
      l = []
    for (let i = 0; i < c.length; i++) {
      const a = aCU(P0, ...c[i]),
        b = aCU(P0, ...c[(i + 1) % c.length])
      if (a[1] > 0 === b[1] > 0) continue
      l.push(a[0] + ((b[0] - a[0]) * a[1]) / (a[1] - b[1]))
    }
    const f = focI(p),
      d = tbPar(p).dir(0.5),
      k = d[0] * P0.r[0] + d[1] * P0.r[1] > 0 ? -1 : 1
    if (!l.length) return u0 + k * (f.D + adI(p))
    const n = l.sort((x, y) => Math.abs(x - u0) - Math.abs(y - u0))[0]
    return n + k * (isI(p).d || 0)
  }
  const verdI = () => enC() && cx && vm === "2" && CA.iso !== false && !CA.sd
  const capI = capaC
  capaC = function () {
    capI()
    if (!verdI()) return
    const h = dibI(cx, pxC, oc.z)
    if (h) $("cs").insertAdjacentHTML("beforeend", h)
  }
  // visuales, personas y foco. pxC lleva de metros a pantalla (o a la hoja de una lámina); z es cuánto mide un metro
  function dibI(P0, pxC, z) {
    const f1 = (v) => v.toFixed(1)
    let h = ""
    for (const p of P) {
      if (!p.gr || !isI(p).on || !tbF(p)) continue
      const d = tbPar(p).dir(0.5),
        co = d[0] * P0.r[0] + d[1] * P0.r[1]
      if (Math.abs(co) < 0.5) continue
      const l = filI(p, P0)
      if (l.length < 2) continue
      const k = co > 0 ? -1 : 1,
        zb = cota(lp(p)) + dzP(p),
        zc = canI().z + (isI(p).h || 0),
        uf = focU(p, P0, l[0].u),
        F = pxC(uf, zc),
        oj = ojoI(p),
        pa = p.gr.pa,
        sa = saI(p),
        se = p.k === sel,
        M = new Map(l.map((x) => [x.i, x])),
        // el margen real en este corte
        ma = (x) => {
          const y = M.get(x.i - sa)
          if (!y) return null
          const Da = Math.abs(y.u - uf),
            Db = Math.abs(x.u - uf)
          return Db < 0.1 ? null : (zb + x.z + oj - zc) * (Da / Db) - (zb + y.z + oj - zc)
        }
      const li = [],
        ge = []
      for (const x of l) {
        const c = ma(x),
          e = pxC(x.u, zb + x.z + oj),
          col = c == null ? K3("#a9aec4", "#5d6377") : ClC[clC(c)],
          on = se && fiI === x.i
        li.push(`<path d="M${f1(e[0])} ${f1(e[1])}L${f1(F[0])} ${f1(F[1])}" stroke="${on ? "#E20613" : col}" stroke-width="${on ? 2.2 : 0.9}" opacity="${on ? 1 : 0.5}"/>`)
        // persona de perfil, en metros: x hacia la cancha
        const m = (a, b) => {
            const q = pxC(x.u + k * a, zb + x.z + b)
            return f1(q[0]) + " " + f1(q[1])
          },
          w = Math.max(1.4, 0.13 * z)
        let g = `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(Math.max(1.8, 0.115 * z))}" fill="${col}"/>`
        if (z > 7)
          g += pa
            ? `<path d="M${m(-0.03, oj - 0.2)}L${m(-0.03, 0.82)}L${m(-0.01, 0.02)}" stroke="${col}" stroke-width="${f1(w * 1.4)}"/>`
            : `<path d="M${m(-0.08, oj - 0.2)}L${m(-0.13, 0.5)}L${m(0.24, 0.5)}L${m(0.27, 0.02)}" stroke="${col}" stroke-width="${f1(w * 1.25)}"/><path d="M${m(-0.3, 0.41)}L${m(0.14, 0.41)}M${m(-0.24, 0.4)}L${m(-0.24, 0)}" stroke="${K3("#c9cbd6", "#3b3f4d")}" stroke-width="${f1(Math.max(1, 0.05 * z))}" stroke-linecap="butt"/>`
        if (c != null && z * tbFilas(p).h > 26) g += `<text x="${f1(e[0] + k * -0.16 * z)}" y="${f1(e[1] - 0.17 * z)}" text-anchor="${k > 0 ? "end" : "start"}" fill="${col}" style="font-size:12px">${n0.format(c * 1000)}</text>`
        if (on && c != null) {
          const y = M.get(x.i - sa),
            a = pxC(y.u, zb + y.z + oj),
            b = pxC(y.u, zb + y.z + oj + c)
          g += `<path d="M${f1(a[0] - 7)} ${f1(a[1])}h14M${f1(b[0] - 7)} ${f1(b[1])}h14M${f1(a[0])} ${f1(a[1])}V${f1(b[1])}" stroke="#E20613" stroke-width="2"/><text x="${f1(F[0] + (e[0] - F[0]) * 0.35)}" y="${f1(F[1] + (e[1] - F[1]) * 0.35 - 10)}" text-anchor="middle" class="me" fill="#E20613">Fila ${x.i + 1}: ${n0.format(c * 1000)} mm, ${ClN[clC(c)].toLowerCase()}</text>`
        }
        ge.push(`<g class="peI" data-pi="${p.k}|${x.i}">${g}<circle cx="${f1(e[0])}" cy="${f1(e[1] + 0.4 * z)}" r="${f1(Math.max(7, 0.38 * z))}" fill="transparent"/></g>`)
      }
      h += `<g fill="none" stroke-linejoin="round" stroke-linecap="round" ${se || !sel ? "" : 'opacity=".45"'}>${li.join("")}${ge.join("")}<g class="foI" data-fo="${p.k}"><circle cx="${f1(F[0])}" cy="${f1(F[1])}" r="16" fill="transparent"/><circle cx="${f1(F[0])}" cy="${f1(F[1])}" r="7" fill="#fff" stroke="#E20613" stroke-width="2.6"/><path d="M${f1(F[0] - 12)} ${f1(F[1])}h24M${f1(F[0])} ${f1(F[1] - 12)}v24" stroke="#E20613" stroke-width="1.6"/></g><text x="${f1(F[0])}" y="${f1(F[1] + 28)}" text-anchor="middle" fill="#E20613">Foco</text></g>`
    }
    return h
  }
  {
    // el foco se arrastra en el corte; tocar una persona elige su fila
    let d = null
    const s = $("cs"),
      en = (e) => {
        const b = s.getBoundingClientRect()
        return [oc.x + (e.clientX - b.left - W / 2) / oc.z, oc.y - (e.clientY - b.top - A / 2) / oc.z]
      }
    s.addEventListener("pointerdown", (e) => {
      const f = e.target.closest("[data-fo]"),
        q = e.target.closest("[data-pi]")
      if (e.button || (!f && !q) || modo !== "ed" || gC) return
      e.stopPropagation()
      const k = f ? +f.dataset.fo : +q.dataset.pi.split("|")[0],
        p = pz(k)
      if (!p) return
      if (q) {
        fiI = +q.dataset.pi.split("|")[1]
        ab = "is"
        sel !== k ? elegir(k) : ficha()
        dib3()
        return
      }
      d = { p, id: e.pointerId, ft: foto(), mov: 0 }
      s.setPointerCapture(e.pointerId)
    })
    s.addEventListener("pointermove", (e) => {
      if (!d || e.pointerId !== d.id) return
      const [u, z] = en(e),
        p = d.p,
        P0 = cx,
        l = filI(p, P0)
      if (!l.length) return
      d.mov = 1
      const q = tbPar(p).dir(0.5),
        k = q[0] * P0.r[0] + q[1] * P0.r[1] > 0 ? -1 : 1,
        b0 = focU({ ...p, gr: { ...p.gr, i: { ...p.gr.i, d: 0 } } }, P0, l[0].u)
      let D = Math.round(((u - b0) * k) / 0.05) * 0.05,
        H2 = Math.max(0, Math.round((z - canI().z) / 0.05) * 0.05)
      if (Math.abs(D) * oc.z < 8) D = 0
      if (H2 * oc.z < 8) H2 = 0
      p.gr = { ...p.gr, i: { ...p.gr.i, d: r2(D), h: r2(H2) } }
      if (isI(p).aj) arma3()
      else dib3()
    })
    for (const n of ["pointerup", "pointercancel"])
      s.addEventListener(n, (e) => {
        if (!d || e.pointerId !== d.id) return
        const x = d
        d = null
        if (!x.mov) return
        marca(x.ft)
        cambio()
      })
  }
  // ===== cotas y textos que quedan guardados en la planta y en los cortes
  // AN: { k, T: "c" cota | "t" texto, l nivel (en planta) o c corte, a y b puntas, o separación de la línea, p lugar, t texto }
  const anV = () => AN.filter((x) => (cv != null ? x.c === cv && vm === "2" : x.c == null && x.l === nl && !esc3)),
    // geometría de una cota: línea corrida, líneas de referencia y centro del número. Mismas unidades que las puntas
    cotG = (a, b, o) => {
      const v = pt2(a, b),
        L = lar(v) || 1e-6,
        u = [v[0] / L, v[1] / L],
        n = [-u[1], u[0]],
        A2 = [a[0] + n[0] * o, a[1] + n[1] * o],
        B2 = [b[0] + n[0] * o, b[1] + n[1] * o]
      return { L, u, n, a: A2, b: B2, m: [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2] }
    }
  let anU = null
  // dibuja en píxeles: px pasa de metros a pantalla
  function anD(x, px, on) {
    const co = on ? "#E20613" : osc() ? "#f3f3f6" : "#1b1c22",
      bg = osc() ? "#14151b" : "#ffffff",
      f = (v) => v.toFixed(1)
    if (x.T === "t") {
      const p = px(...x.p)
      return `<g data-an="${x.k}" class="anG">${x.t
        .split("\n")
        .map((t, i) => `<text x="${f(p[0])}" y="${f(p[1] + i * 18)}" font-size="14" font-weight="600" fill="${co}" stroke="${bg}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(t)}</text>`)
        .join("")}</g>`
    }
    const g = cotG(x.a, x.b, x.o || 0),
      A2 = px(...g.a),
      B2 = px(...g.b),
      a = px(...x.a),
      b = px(...x.b)
    let an = (Math.atan2(B2[1] - A2[1], B2[0] - A2[0]) * 180) / PI
    if (an > 90.01 || an < -89.99) an += 180
    const m = [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2],
      t = (p) => `M${f(p[0] - 4)} ${f(p[1] + 4)}l8 -8`
    return `<g data-an="${x.k}" class="anG"><path d="M${f(A2[0])} ${f(A2[1])}L${f(B2[0])} ${f(B2[1])}" stroke="transparent" stroke-width="16" fill="none"/><path d="M${f(a[0])} ${f(a[1])}L${f(A2[0])} ${f(A2[1])}M${f(b[0])} ${f(b[1])}L${f(B2[0])} ${f(B2[1])}" stroke="${co}" stroke-width="0.8" opacity=".6" fill="none"/><path d="M${f(A2[0])} ${f(A2[1])}L${f(B2[0])} ${f(B2[1])}${t(A2)}${t(B2)}" stroke="${co}" stroke-width="${on ? 2.2 : 1.3}" fill="none"/><text transform="translate(${f(m[0])} ${f(m[1])}) rotate(${f(an)})" y="-5" text-anchor="middle" font-size="13" font-weight="600" fill="${co}" stroke="${bg}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${n2(g.L)}</text></g>`
  }
  {
    // en planta van en una capa propia, en píxeles, por encima de todo
    const s = document.createElementNS(NS, "svg")
    s.id = "anS"
    s.setAttribute("aria-hidden", "true")
    $("svg").after(s)
  }
  const pinAn = pinta
  pinta = function () {
    pinAn()
    const s = $("anS"),
      v = CA.not !== false && !esc3 && !CA.sd && !esN && esA() === "M" ? anV() : []
    s.innerHTML = v.map((x) => anD(x, pX, anU === x.k)).join("")
  }
  const capAn = capaC
  capaC = function () {
    capAn()
    if (!enC() || CA.not === false || CA.sd) return
    const h = anV()
      .map((x) => anD(x, pxC, anU === x.k))
      .join("")
    if (h) $("cs").insertAdjacentHTML("beforeend", h)
  }
  const refAn = () => (esc3 ? dib3() : redib())
  // de una medición ya hecha a cotas guardadas: una por tramo
  function anMed(l) {
    if (l.length < 2) return
    marca()
    for (let i = 1; i < l.length; i++) {
      if (lar(pt2(l[i - 1], l[i])) < 0.02) continue
      AN.push({ k: seq++, T: "c", ...(cv != null ? { c: cv } : { l: nl }), a: l[i - 1].slice(0, 2).map(r4), b: l[i].slice(0, 2).map(r4), o: 0 })
    }
    CA.not = true
    cambio()
    avisar("Quedó como cota. Arrastrala para separarla, tocala para borrarla.")
  }
  const barAn = barra
  barra = function () {
    barAn()
    if (!dib || !dib.me || dib.p.length < 2) return
    const b = document.createElement("button")
    b.textContent = "Dejar como cota"
    b.onclick = () => {
      const l = dib.p
      finDib()
      anMed(l)
    }
    $("dC").before(b)
  }
  const barAg = barraGC
  barraGC = function () {
    barAg()
    if (!gC || !gC.me || gC.p.length < 2) return
    const b = document.createElement("button")
    b.textContent = "Dejar como cota"
    b.onclick = () => {
      const l = gC.p
      finGC()
      anMed(l)
    }
    $("dC").before(b)
  }
  function pideT(t, v) {
    return new Promise((r) => {
      const q = $("preg")
      let o = null
      q.innerHTML = `<h2>${esc(t)}</h2><textarea id="pTx" rows="3" maxlength="400" aria-label="Texto">${esc(v || "")}</textarea><div class="fila"><button id="pSi" class="pri">Listo</button><button id="pNo">Cancelar</button></div>`
      $("pSi").onclick = () => {
        o = $("pTx").value.trim()
        q.close()
      }
      $("pNo").onclick = () => q.close()
      q.onclose = () => r(o)
      q.showModal()
      $("pTx").focus()
    })
  }
  {
    const b = document.createElement("button")
    b.id = "bTxt"
    b.textContent = "Texto"
    b.title = "Escribir una nota en la planta o en el corte"
    $("bMe").after(b)
    b.onclick = async () => {
      if (esc3 && !enC()) return avisar("Los textos van en Planta o en un corte 2D.")
      const t = await pideT("Texto")
      if (!t) return
      marca()
      const x = { k: seq++, T: "t", ...(cv != null ? { c: cv } : { l: nl }), p: (cv != null ? [oc.x, oc.y] : mun(W / 2, A / 2)).map(r4), t }
      AN.push(x)
      CA.not = true
      anU = x.k
      cambio()
      avisar("Arrastralo a su lugar.")
    }
    // arrastrar o tocar una cota o un texto
    let d = null
    const ini9 = (e, s) => {
        const g = e.target.closest && e.target.closest("[data-an]")
        if (!g || e.button || modo !== "ed" || dib || gC) return
        const x = AN.find((q) => q.k === +g.dataset.an)
        if (!x) return
        e.stopPropagation()
        d = { x, id: e.pointerId, x0: e.clientX, y0: e.clientY, ft: foto(), o: JSON.parse(JSON.stringify(x)), mov: 0, pl: s === $("anS") }
        anU = x.k
        s.setPointerCapture(e.pointerId)
        refAn()
      },
      mue9 = (e) => {
        if (!d || e.pointerId !== d.id) return
        e.stopPropagation()
        const D = [e.clientX - d.x0, e.clientY - d.y0]
        if (!d.mov && Math.hypot(...D) < 4) return
        d.mov = 1
        const v = d.pl ? iV(D[0] / V.z, D[1] / V.z) : [D[0] / oc.z, -D[1] / oc.z],
          x = d.x
        if (x.T === "t") x.p = [r4(d.o.p[0] + v[0]), r4(d.o.p[1] + v[1])]
        else {
          const n = cotG(x.a, x.b, 0).n
          x.o = r2((d.o.o || 0) + v[0] * n[0] + v[1] * n[1])
        }
        refAn()
      },
      fin9 = async (e) => {
        if (!d || e.pointerId !== d.id) return
        e.stopPropagation()
        const q = d
        d = null
        if (q.mov) {
          marca(q.ft)
          anU = null
          return cambio()
        }
        const x = q.x,
          o = await elige(x.T === "t" ? "Texto" : `Cota de ${n2(cotG(x.a, x.b, 0).L)} m`, x.T === "t" ? x.t : "Mide entre los puntos donde la pusiste. No cambia sola si movés las piezas.", [
            ...(x.T === "t" ? [["e", "Cambiar el texto"]] : []),
            ["b", x.T === "t" ? "Borrar el texto" : "Borrar la cota"],
            ["c", "Dejar como está"],
          ])
        anU = null
        if (o === "b") {
          marca()
          AN = AN.filter((y) => y.k !== x.k)
          return cambio()
        }
        if (o === "e") {
          const t = await pideT("Texto", x.t)
          if (t) {
            marca()
            const y = AN.find((y) => y.k === x.k)
            if (y) y.t = t
            return cambio()
          }
        }
        refAn()
      }
    for (const s of [$("anS"), $("cs")]) {
      s.addEventListener("pointerdown", (e) => ini9(e, s))
      s.addEventListener("pointermove", mue9)
      s.addEventListener("pointerup", fin9)
      s.addEventListener("pointercancel", fin9)
    }
  }
  // ===== láminas: hojas A3 y A4 a escala, con rótulo, que salen en un PDF
  // Se guardan aparte de la alternativa (dato "laminas:<id>"), así una bloqueada se puede imprimir y lo que se prueba no las toca.
  // LM: { au autores, no nota, l: [{ k, n título, z A3|A4, o h|v, d: [{ k, t p planta | c corte | e 3D | t tabla, f marco en mm, e escala, c centro, rv giro, ... }] }] }
  let LM = null,
    LMb = "",
    LMi = "",
    lmS = 0, // lámina a la vista
    lmD = 0, // dibujo elegido
    lmC = new Map(), // cortes y vistas 3D ya calculados
    lmT = 0,
    lmO = null
  const AUT = "Tomás Pigozzi, TCN. Conrado González",
    NOT = "Anteproyecto en estudio. Superficies y medidas de prediseño, sin precisión de obra.",
    ESCS = [50, 100, 200, 250, 500, 750, 1000, 1250, 1500, 2000],
    // qué se ve de entrada en cada dibujo
    VP = { exi: 1, dm: 0, lim: 1, sim: 1, tx: 2, co: 1, ca: 1, cor: 0, tr: 0, fi: 1, col: 1 },
    VC = { exi: 1, dm: 0, lim: 1, niv: 1, vi: 1, iso: 0, co: 1, col: 1 },
    lmH = (s) => {
      const [a, b] = s.z === "A3" ? [420, 297] : [297, 210]
      return s.o === "v" ? [b, a] : [a, b]
    },
    lmR = (s) => (s.z === "A3" ? 26 : 22),
    // lugar libre para dibujar: x, y, ancho, alto
    lmA = (s) => {
      const [w, h] = lmH(s)
      return [8, 18, w - 16, h - 18 - lmR(s) - 14]
    }
  const lmHoy = () => new Date()
  function lmGuarda() {
    clearTimeout(lmT)
    lmT = setTimeout(async () => {
      if (!LM) return
      const id = LMi,
        cl = "laminas:" + id
      try {
        if (!WEB) return localStorage.setItem(cl, JSON.stringify(LM))
        // junta con lo que haya guardado el otro
        const r = await WEB.nube.dato(cl)
        const m0 = JSON.stringify(LM)
        let s = m0
        if (r && r !== LMb) s = JSON.stringify({ ...LM, l: unoL((LMb ? JSON.parse(LMb) : { l: [] }).l, LM.l, JSON.parse(r).l) })
        await WEB.nube.cargaDato(cl, s)
        LMb = s
        // lo que trajo el otro entra sin pisar lo que se cambió mientras se guardaba
        if (LM && id === LMi && s !== m0) {
          LM = { ...LM, l: unoL(JSON.parse(m0).l, LM.l, JSON.parse(s).l) }
          lmS = Math.min(lmS, LM.l.length - 1)
          lmUI()
        }
        lmEst("Guardado")
      } catch (e) {
        lmEst("Sin conexión: no se guardó")
      }
    }, 700)
  }
  const lmEst = (t) => $("lmE") && ($("lmE").textContent = t)
  // ---------- dibujos nuevos
  const lmK = () => Date.now() * 1000 + Math.floor(Math.random() * 1000)
  function lmCentro(d) {
    if (d.t === "p") {
      const r = d.rv || 0,
        q = G.mz.map((p) => rot(p, [0, 0], r)),
        b = caja(q)
      return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
    }
    if (d.t === "c") {
      const c = corC(d.cv)
      if (!c) return [0, 0]
      return [planoC(c).L / 2 + 3, -(altoC() + Math.min(0, cota(N[0]))) / 2]
    }
    return [0, 0]
  }
  // la escala más grande de la lista en la que entra completo
  function lmEsc(d) {
    let w = 1,
      h = 1
    if (d.t === "p") {
      const b = caja(G.mz.map((p) => rot(p, [0, 0], d.rv || 0)))
      w = b[2] - b[0]
      h = b[3] - b[1]
    } else if (d.t === "c") {
      const c = corC(d.cv)
      if (c) w = planoC(c).L + 16
      h = altoC() - Math.min(0, cota(N[0])) + 4
    }
    const m = Math.max((w * 1000) / d.f[2], (h * 1000) / d.f[3])
    return ESCS.find((e) => e >= m) || Math.ceil(m / 500) * 500
  }
  function lmDib(t, x = {}, f) {
    const d = { k: lmK(), t, f, v: t === "p" ? { ...VP } : t === "c" ? { ...VC } : {}, ...x }
    if (t === "p") d.rv = UI.rv || 0
    if (t === "p" || t === "c") {
      d.c = lmCentro(d)
      d.e = lmEsc(d)
    } else if (t === "e") (d.c = [0, 0]), (d.e = 100)
    return d
  }
  function lmNueva(t, x, z = "A3") {
    const s = { k: lmK(), n: "", z, o: "h", d: [] }
    s.d.push(lmDib(t, x, lmA(s)))
    return s
  }
  const lmNom = (d) => (d.t === "p" ? (d.l === 0 ? "Planta baja" : "Planta " + nom(d.l).toLowerCase()) : d.t === "c" ? (corC(d.cv) ? nomC(corC(d.cv)) : "Corte borrado") : d.t === "e" ? (ES3.find((e) => e.k === d.es) || { n: "Vista 3D" }).n : "Superficies y público"),
    lmTi = (s) => s.n || (s.d[0] ? lmNom(s.d[0]) : "Lámina")
  function lmJuego(z) {
    const l = []
    for (let i = N[0]; i <= N[1]; i++) if (P.some((p) => lp(p) === i)) l.push(lmNueva("p", { l: i }, z))
    for (const c of CT) l.push(lmNueva("c", { cv: c.k }, z))
    for (const k of Object.keys(AF)) l.push(lmNueva("c", { cv: "f" + k }, z))
    for (const e of ES3) l.push(lmNueva("e", { es: e.k }, z))
    l.push(lmNueva("t", {}, z))
    return l
  }
  // ---------- la hoja como lista de figuras en milímetros. De acá salen la vista previa y el PDF
  // figura: { p puntos, cl cerrada, f relleno, fo opacidad, s trazo, w ancho, da guiones } | { t texto, x, y, h alto, c color, b negrita, an ancla, r giro } | { im imagen } | { rec recorte } | { fin }
  const medT = (() => {
    let c
    return (t, h, b) => {
      c = c || document.createElement("canvas").getContext("2d")
      c.font = `${b ? "bold " : ""}100px Arial, Helvetica, "Liberation Sans", sans-serif`
      return (c.measureText(t).width * h) / 100
    }
  })()
  const osco = (h) => {
    const [r, g, b] = rgbC(h)
    return r * 0.3 + g * 0.59 + b * 0.11 < 140
  }
  // corre algo con otras capas y piezas, y deja todo como estaba
  function lmCon(d, fn) {
    const C0 = { ...CA },
      E0 = EO,
      P0 = P,
      u = [UI.dm, nl, hi, esN]
    try {
      const o = new Set(d.oc || [])
      if (o.size) P = P.filter((p) => !o.has(p.k))
      Object.assign(CA, { exi: !!d.v.exi, lim: !!d.v.lim, sim: d.v.sim !== 0, sd: false, gui: false, urb: false, cor: false, not: false, iso: false })
      UI.dm = !!d.v.dm
      hi = null
      esN = 0
      return fn()
    } finally {
      Object.assign(CA, C0)
      EO = E0
      P = P0
      ;[UI.dm, nl, hi, esN] = u
    }
  }
  const gris = (c) => {
    const [r, g, b] = rgbC(c),
      v = Math.round(r * 0.3 + g * 0.59 + b * 0.11)
        .toString(16)
        .padStart(2, "0")
    return "#" + v + v + v
  }
  function lmPlanta(d, o) {
    const [fx, fy, fw, fh] = d.f,
      s = 1000 / d.e,
      cx9 = fx + fw / 2,
      cy9 = fy + fh / 2,
      r = d.rv || 0,
      v = d.v,
      X = (p) => {
        const q = r ? rot(p, [0, 0], r) : p
        return [cx9 + (q[0] - d.c[0]) * s, cy9 + (q[1] - d.c[1]) * s]
      },
      L = (l, x) => o.push({ p: l.map(X), ...x }),
      co = (c) => (v.col ? c : gris(c))
    lmCon(d, () => {
      if (v.ca) {
        for (const p of G.ve) L(p, { cl: 1, f: "#dcdce3", fo: 0.55, s: "#b9b9c4", w: 0.1 })
        L(G.plz, { cl: 1, f: v.col ? "#cfe3bd" : "#e4e4e4", fo: 0.7 })
      }
      EO = { q: "n", ex: !!v.exi, ur: false }
      if (v.tr)
        for (let l = N[0]; l < d.l; l++) {
          nl = l
          for (const p of P) if (lp(p) === l) L(cir3(p), { cl: 1, s: "#8b8f9e", w: 0.13, da: [1.2, 0.8] })
        }
      // la cancha ubica a los demás niveles
      const ch9 = P.find((p) => p.e === CANCHA)
      if (ch9 && lp(ch9) !== d.l) L(cir3(ch9), { cl: 1, s: "#8b8f9e", w: 0.2, da: [2.4, 1] })
      nl = d.l
      const l = plano(0)
      for (const e of l) {
        if (/_TEXTOS$/.test(e.L)) continue
        const m = /_(MASAS|FILAS|PASILLOS|VOMITORIOS|SIMBOLOS)$/.exec(e.L),
          q = m && m[1]
        if (!v.fi && q && /FILAS|PASILLOS|VOMITORIOS/.test(q)) continue
        if (q === "SIMBOLOS" && !v.sim) continue
        if (e.L === "LIMITE_MANZANA" && !v.lim) continue
        const x =
          e.L === "LIMITE_MANZANA"
            ? { s: v.col ? "#E20613" : "#222222", w: 0.4, da: [5, 1.4, 0.8, 1.4] }
            : /^EXISTENTE/.test(e.L)
              ? { f: co(e.c), fo: 0.16, s: co(e.c), w: 0.13, ...(/DEMOLER/.test(e.L) ? { da: [1.4, 0.9] } : {}) }
              : q === "MASAS"
                ? { f: v.col ? e.c : "#b4b4ba", fo: v.col ? 0.6 : 0.4, s: "#1b1c22", w: 0.25 }
                : q === "FILAS"
                  ? { s: "#1b1c22", w: 0.05 }
                  : q === "PASILLOS"
                    ? { f: "#ffffff", fo: 0.85 }
                    : q === "VOMITORIOS"
                      ? { f: "#ffffff", fo: 1, s: "#1b1c22", w: 0.2 }
                      : { s: co(e.c), w: Math.min(0.5, 0.16 * (e.w || 1)), ...(e.f ? { f: co(e.c), fo: e.f } : {}) }
        L(e.p, { cl: e.cl, ...x })
      }
      if (v.ca && d.e <= 2500)
        for (const c of [...G.ca, ...(d.e <= 1000 ? G.cp : [])]) {
          const p = X([c[1], c[2]])
          let g = c[3] + r
          g = ((((g + 90) % 180) + 180) % 180) - 90
          o.push({ t: c[0], x: p[0], y: p[1], h: Math.min(3, 2600 / d.e + 0.6), c: "#5b5d68", an: "m", r: g, hb: 1 })
        }
      // nombres: entran en la pieza o no se ponen
      if (+v.tx)
        for (const p of [...P].filter((p) => lp(p) === d.l).sort((a, b) => b.m - a.m)) {
          const q = cir3(p).map(X),
            c9 = p.am && AM[p.am] && AM[p.am].ct,
            c = X(c9 ? rot([p.x + c9[0], p.y + c9[1]], [p.x, p.y], p.g) : [p.x, p.y]),
            b = c9 ? [0, 0, c9[2] * 2.6 * s, c9[2] * 1.5 * s] : caja(q),
            w = (p.f === "r" || (p.am && !c9)) ? Math.max(...dims(p)) * s : b[2] - b[0],
            h = (p.f === "r" || (p.am && !c9)) ? Math.min(...dims(p)) * s : b[3] - b[1],
            t = [nomP(p), ...(+v.tx > 1 ? [n2(p.m) + " m²"] : []), ...(+v.tx > 2 && pide(p.e) && pubN(p) ? [n0.format(pubN(p)) + " personas"] : [])],
            nf9 = v.fi && p.gr && tbF(p)
          let g = 0
          if (p.f === "r" || (p.am && !c9)) {
            const D = dims(p)
            g = p.g + r + (D[1] > D[0] ? 90 : 0)
            g = ((((g + 90) % 180) + 180) % 180) - 90
          }
          let H2 = Math.min(3, (h * 0.8) / (t.length * 1.25))
          const an = Math.max(...t.map((x, i) => medT(x, 1, !i)))
          H2 = Math.min(H2, (w * 0.92) / an)
          if (H2 < 1.3) continue
          const cl = v.col && !nf9 && osco(hexC(colE(p.e))) ? "#ffffff" : "#111111",
            a = rad(g)
          t.forEach((x, i) => {
            const y = (i - (t.length - 1) / 2) * H2 * 1.25 + H2 * 0.35
            o.push({ t: x, x: c[0] - Math.sin(a) * y, y: c[1] + Math.cos(a) * y, h: H2, c: cl, b: !i, an: "m", r: g, hb: nf9 ? 1 : 0 })
          })
        }
      if (v.cor)
        for (const c of CT) {
          const P0 = planoC(c),
            a = X(c.a),
            b = X(c.b),
            u = pt2(a, b),
            D = lar(u) || 1,
            w = rot(P0.d, [0, 0], r)
          o.push({ p: [a, b], s: "#111111", w: 0.35, da: [6, 1.5, 1, 1.5] })
          for (const [q, k] of [
            [a, -1],
            [b, 1],
          ]) {
            const m = [q[0] + (u[0] / D) * 4 * k, q[1] + (u[1] / D) * 4 * k]
            o.push({ p: Array.from({ length: 24 }, (_, i) => [m[0] + 2.8 * Math.cos((i * PI) / 12), m[1] + 2.8 * Math.sin((i * PI) / 12)]), cl: 1, f: "#ffffff", fo: 1, s: "#111111", w: 0.3 }, { t: c.n, x: m[0], y: m[1] + 1.1, h: 3, b: 1, an: "m", c: "#111111" })
            o.push({ p: [[m[0] + w[0] * 5.4, m[1] + w[1] * 5.4], [m[0] + w[0] * 3 - w[1] * 1.6, m[1] + w[1] * 3 + w[0] * 1.6], [m[0] + w[0] * 3 + w[1] * 1.6, m[1] + w[1] * 3 - w[0] * 1.6]], cl: 1, f: "#111111", fo: 1 })
          }
        }
      if (v.co) for (const x of AN) if (x.c == null && x.l === d.l) lmCota(x, X, o)
    })
    // norte
    const n = rot([0, -1], [0, 0], r),
      c = [fx + fw - 11, fy + fh - 11],
      m = [-n[1], n[0]]
    o.push(
      { p: Array.from({ length: 32 }, (_, i) => [c[0] + 6 * Math.cos((i * PI) / 16), c[1] + 6 * Math.sin((i * PI) / 16)]), cl: 1, f: "#ffffff", fo: 0.9, s: "#111111", w: 0.2 },
      { p: [[c[0] + n[0] * 5.4, c[1] + n[1] * 5.4], [c[0] + m[0] * 2, c[1] + m[1] * 2], [c[0] - m[0] * 2, c[1] - m[1] * 2]], cl: 1, f: "#E20613", fo: 1 },
      { t: "N", x: c[0] + n[0] * 8, y: c[1] + n[1] * 8 + 1, h: 2.8, b: 1, an: "m", c: "#111111" },
    )
  }
  function lmCota(x, X, o) {
    if (x.T === "t") {
      const p = X(x.p)
      x.t.split("\n").forEach((t, i) => o.push({ t, x: p[0], y: p[1] + i * 3.4, h: 2.7, c: "#111111", hb: 1 }))
      return
    }
    const g = cotG(x.a, x.b, x.o || 0),
      [A2, B2, a, b] = [g.a, g.b, x.a, x.b].map(X)
    let an = (Math.atan2(B2[1] - A2[1], B2[0] - A2[0]) * 180) / PI
    if (an > 90.01 || an < -89.99) an += 180
    const n = [Math.sin(rad(an)), -Math.cos(rad(an))],
      k = { s: "#111111", w: 0.13 }
    o.push({ p: [A2, B2], ...k }, { p: [a, A2], s: "#777777", w: 0.09 }, { p: [b, B2], s: "#777777", w: 0.09 })
    for (const q of [A2, B2]) o.push({ p: [[q[0] - 0.8, q[1] + 0.8], [q[0] + 0.8, q[1] - 0.8]], s: "#111111", w: 0.3 })
    o.push({ t: n2(g.L), x: (A2[0] + B2[0]) / 2 + n[0] * 0.8, y: (A2[1] + B2[1]) / 2 + n[1] * 0.8, h: 2.3, c: "#111111", an: "m", r: an, hb: 1 })
  }
  // clave de lo que ya se calculó: si no cambió nada de lo que se ve, no se vuelve a hacer
  const lmCl = (d) => foto() + "|" + [d.cv, d.es, d.v.exi, d.v.dm, d.v.lim, d.v.iso, (d.oc || []).join(), String(UI.mq), UI.mq ? JSON.stringify(UI.es) : ""].join("|")
  async function lmCorteL(d) {
    const k = "c" + lmCl(d)
    if (lmC.has(k)) return lmC.get(k)
    const o = lmCon
    let r = null
    // las capas tienen que quedar puestas mientras se arma el 3D
    const C0 = { ...CA },
      P0 = P,
      u = UI.dm,
      S0 = [sel, si, pa, xb],
      m0 = [...ms],
      mq0 = UI.mq
    try {
      const oc9 = new Set(d.oc || [])
      if (oc9.size) P = P.filter((p) => !oc9.has(p.k))
      Object.assign(CA, { exi: !!d.v.exi, lim: !!d.v.lim, sim: true, sd: false, gui: false, not: false, iso: false })
      UI.dm = !!d.v.dm
      UI.mq = mq0 || false
      sel = si = pa = xb = null
      ms.clear()
      await abreC(d.cv, "2")
      encuadraC()
      const v = vectorC()
      r = { es: mq0 ? { ...UI.es } : null, l: v.l, iso: d.v.iso ? dibI(cx, (a, b) => [a * 40, -b * 40], 40) : "" }
    } finally {
      Object.assign(CA, C0)
      P = P0
      UI.dm = u
      UI.mq = mq0
      ;[sel, si, pa, xb] = S0
      m0.forEach((x) => ms.add(x))
    }
    if (lmC.size > 24) lmC.delete(lmC.keys().next().value)
    lmC.set(k, r)
    return o && r
  }
  async function lmCorte(d, o) {
    if (!corC(d.cv)) return o.push({ t: "Este corte ya no existe en la alternativa.", x: d.f[0] + d.f[2] / 2, y: d.f[1] + d.f[3] / 2, h: 4, c: "#E20613", an: "m" })
    const R = await lmCorteL(d),
      s = 1000 / d.e,
      v = d.v,
      X = (p) => [d.f[0] + d.f[2] / 2 + (p[0] - d.c[0]) * s, d.f[1] + d.f[3] / 2 + (p[1] - d.c[1]) * s],
      co = (c) => (v.col ? c : gris(c)),
      ord = (e) => (/^NIVELES|TERRENO|LIMITE/.test(e.L) ? 0 : /^VISTA/.test(e.L) ? 1 : 2)
    for (const e of [...R.l].sort((a, b) => ord(a) - ord(b))) {
      if (/^VISTA/.test(e.L) && !v.vi) continue
      if (/^NIVELES/.test(e.L) && !v.niv) continue
      if (e.t) {
        const p = X(e.p[0])
        o.push({ t: e.t, x: Math.min(p[0], d.f[0] + d.f[2] - 1), y: p[1] - 0.6, h: 2.3, c: "#333333", an: "e", hb: 1 })
        continue
      }
      const x =
        e.L === "TERRENO"
          ? { s: "#111111", w: 0.7 }
          : e.L === "NIVELES"
            ? { s: "#8b8f9e", w: 0.13, da: [4, 1.2, 0.8, 1.2] }
            : e.L === "LIMITE_MUNICIPAL"
              ? { s: v.col ? "#E20613" : "#222222", w: 0.3, da: [4, 1.2, 0.8, 1.2] }
              : R.es && /^VISTA/.test(e.L)
                ? { s: co(e.c), w: 0.1 }
              : e.ct
                ? { ...(R.es.g ? { s: "#17181c", w: R.es.g * 0.2 } : {}), f: v.col ? e.c : gris(e.c), fo: 1 }
              : /^VISTA/.test(e.L)
                ? { s: /DEMOLER/.test(e.L) ? co("#E20613") : /EXISTENTE/.test(e.L) ? "#9a9da8" : "#4a4c56", w: 0.11 }
                : { s: "#111111", w: e.L === "CORTE_EXISTENTE" ? 0.35 : 0.5, ...(e.cl ? { f: v.col ? e.c : "#55565c", fo: e.f } : {}) }
      o.push({ p: e.p.map(X), cl: e.cl, ...x })
    }
    if (R.iso) lmSvg(R.iso, (x, y) => X([x / 40, y / 40]), s / 40, o)
    if (v.co) for (const x of AN) if (x.c === d.cv) lmCota(x, (p) => X([p[0], -p[1]]), o)
  }
  // pasa el dibujo de la isóptica, que es SVG, a figuras de la hoja
  function lmSvg(h, X, k, o) {
    const s = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${h}</svg>`, "image/svg+xml").documentElement
    const va = (e, w) => {
      for (const n of [...e.children]) {
        const g = (a) => n.getAttribute(a),
          op = w.op * (g("opacity") ? +g("opacity") : 1),
          st = g("stroke") || w.st,
          fi = g("fill") || w.fi
        if (n.tagName === "g") {
          va(n, { op, st, fi })
          continue
        }
        const nada = (c) => !c || c === "none" || c === "transparent"
        if (n.tagName === "circle") {
          if (nada(fi) && nada(st)) continue
          const [x, y, r] = ["cx", "cy", "r"].map((a) => +g(a)),
            c = X(x, y)
          o.push({ p: Array.from({ length: 16 }, (_, i) => [c[0] + r * k * Math.cos((i * PI) / 8), c[1] + r * k * Math.sin((i * PI) / 8)]), cl: 1, ...(nada(fi) ? {} : { f: hexC(fi), fo: op }), ...(nada(st) ? {} : { s: hexC(st), w: 0.2 }) })
        } else if (n.tagName === "path") {
          let l = null,
            x = 0,
            y = 0
          const W2 = Math.max(0.09, Math.min(1.2, (+g("stroke-width") || 1) * k * (op < 0.6 ? 0.6 : 1))),
            fin = () => l && l.length > 1 && o.push({ p: l, s: hexC(st), w: W2, op })
          for (const m of g("d").matchAll(/([MLHVhv])([^MLHVhv]*)/g)) {
            const v = m[2].trim().split(/[\s,]+/).map(Number)
            if (m[1] === "M") fin(), (l = []), ([x, y] = v)
            else if (m[1] === "L") [x, y] = v
            else if (m[1] === "h") x += v[0]
            else if (m[1] === "v") y += v[0]
            else if (m[1] === "H") x = v[0]
            else y = v[0]
            l.push(X(x, y))
          }
          fin()
        } else if (n.tagName === "text") {
          const p = X(+g("x"), +g("y"))
          const h2 = Math.max(1.1, Math.min(2.4, 12 * k))
          if (12 * k > 0.7) o.push({ t: n.textContent, x: p[0], y: p[1], h: h2, c: hexC(fi), an: { middle: "m", end: "e" }[g("text-anchor")], hb: 1 })
        }
      }
    }
    va(s, { op: 1, st: "none", fi: "none" })
  }
  async function lm3D(d, o) {
    const e = ES3.find((x) => x.k === d.es),
      [fx, fy, fw, fh] = d.f
    if (!e) return o.push({ t: "Esta escena ya no existe en la alternativa.", x: fx + fw / 2, y: fy + fh / 2, h: 4, c: "#E20613", an: "m" })
    const k = "e" + foto() + d.es + (d.oc || []).join()
    let im = lmC.get(k)
    if (!im) {
      const P0 = P
      try {
        const oc9 = new Set(d.oc || [])
        if (oc9.size) P = P.filter((p) => !oc9.has(p.k))
        if (cv != null) dos()
        await abreE(d.es)
        const b = await captura()
        if (!b) return
        const i = await createImageBitmap(b),
          c = document.createElement("canvas")
        c.width = i.width
        c.height = i.height
        const g = c.getContext("2d")
        g.fillStyle = "#fff"
        g.fillRect(0, 0, c.width, c.height)
        g.drawImage(i, 0, 0)
        im = { w: i.width, h: i.height, u: c.toDataURL("image/jpeg", 0.92) }
      } finally {
        P = P0
      }
      lmC.set(k, im)
    }
    // entra completa; con acercamiento, se recorta
    const q = Math.min(fw / im.w, fh / im.h) * ((d.e || 100) / 100),
      w = im.w * q,
      h = im.h * q
    o.push({ im, x: fx + fw / 2 - w / 2 + d.c[0], y: fy + fh / 2 - h / 2 + d.c[1], w, h })
  }
  function lmTabla(d, o) {
    const [fx, fy, fw, fh] = d.f,
      sec = PR.p.map((s) => ({ n: s.n, a: P.reduce((a, p) => a + (E[p.e].u.s === s ? p.m : 0), 0), m: s.m })).filter((x) => x.a > 0.005),
      tr = tribunas(),
      nT = Math.max(sec.length + 2, tr.length + 4),
      v = fw > fh,
      ro = v ? nT : sec.length + tr.length + 7,
      h = Math.min(9, (fh - 4) / (ro + 1)),
      H2 = Math.min(3.6, h * 0.5),
      cw = v ? (fw - 12) / 2 : fw,
      fila = (x, y, w, c, b, li) => {
        const z = [0, 0.52, 0.76, 1]
        c.forEach((t, i) => {
          if (t == null) return
          let u = String(t),
            q = H2
          const mx = i ? w * 0.23 : w * 0.54
          while (medT(u, q, b) > mx && q > H2 * 0.72) q *= 0.95
          while (medT(u, q, b) > mx && u.length > 4) u = u.slice(0, -2).trimEnd() + "…"
          o.push({ t: u, x: x + (i ? w * z[i] : 0), y: y + h * 0.66, h: q, b, c: "#111111", an: i ? "e" : undefined })
        })
        o.push({ p: [[x, y + h], [x + w, y + h]], s: li ? "#E20613" : "#cfd0d8", w: li ? 0.4 : 0.12 })
      },
      sg9 = (n) => (Math.abs(n) < 0.5 ? "=" : (n > 0 ? "+" : "−") + n0.format(Math.abs(n)))
    let y = fy + 2
    fila(fx, y, cw, ["Superficies por sector (m²)", "Asignado", "Programa", "Diferencia"], 1, 1)
    for (const s of sec) fila(fx, (y += h), cw, [s.n, n0.format(s.a), n0.format(s.m), sg9(s.a - s.m)])
    const sa = sec.reduce((a, s) => a + s.a, 0)
    fila(fx, (y += h), cw, ["Total asignado", n0.format(sa), n0.format(TOT), sg9(sa - TOT)], 1)
    if (tr.length) {
      const x = v ? fx + cw + 12 : fx
      y = v ? fy + 2 : y + h * 2
      fila(x, y, cw, ["Público del estadio", "Nivel", "Sup. (m²)", "Personas"], 1, 1)
      for (const t of tr) fila(x, (y += h), cw, [t.n, t.nv, n0.format(t.m), n0.format(t.g)])
      const g = tr.reduce((a, t) => a + t.g, 0)
      fila(x, (y += h), cw, ["Total", "", n0.format(tr.reduce((a, t) => a + t.m, 0)), n0.format(g)], 1)
      if (PLZ1.total) fila(x, (y += h), cw, ["Programa", "", "", n0.format(PLZ1.total)]), fila(x, (y += h), cw, ["Diferencia", "", "", sg9(g - PLZ1.total)], 1)
      o.push({ t: "Gradas con filas: lugares contados. Las demás: m² por lugar del programa.", x, y: y + h * 1.7, h: H2 * 0.85, c: "#5b5d68" })
    }
  }
  let lmLogo = null
  const logoL = () =>
    (lmLogo =
      lmLogo ||
      new Promise((r) => {
        const i = new Image()
        i.onload = () => {
          const c = document.createElement("canvas"),
            k = Math.min(1, 500 / i.height)
          c.width = Math.round(i.width * k)
          c.height = Math.round(i.height * k)
          const g = c.getContext("2d")
          g.fillStyle = "#fff"
          g.fillRect(0, 0, c.width, c.height)
          g.drawImage(i, 0, 0, c.width, c.height)
          r({ w: c.width, h: c.height, u: c.toDataURL("image/jpeg", 0.95) })
        }
        i.onerror = () => r(null)
        i.src = document.querySelector("header img").src
      }))
  // rótulo: banda roja arriba y ficha abajo, con la gráfica de las láminas ya publicadas
  async function lmRot(s, n, tot, o) {
    const [w, h] = lmH(s),
      R = lmR(s),
      ch = s.z === "A4",
      a = act(),
      y0 = h - 8 - R,
      k = ch ? 0.86 : 1,
      f = lmHoy(),
      fe = f.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }) + ", " + f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }),
      T9 = (t, x, y, h9, c, b, an) => o.push({ t, x, y, h: h9, c, b, an }),
      cab = (t, m) => {
        let u = t
        return (h9, b) => {
          while (medT(u, h9, b) > m && u.length > 4) u = u.slice(0, -2).trimEnd() + "…"
          return u
        }
      }
    o.push({ p: [[8, 6], [w - 8, 6], [w - 8, 12.5], [8, 12.5]], cl: 1, f: "#E20613", fo: 1 })
    T9("CLUB ATLÉTICO UNIÓN DE SANTA FE  ·  PLAN INTEGRAL CAU 2026", 11, 10.4, 3 * k, "#ffffff", 1)
    T9(`LÁMINA ${String(n).padStart(2, "0")} / ${String(tot).padStart(2, "0")}`, w - 11, 10.4, 3 * k, "#ffffff", 1, "e")
    o.push({ p: [[8, y0], [w - 8, y0]], s: "#E20613", w: 0.6 })
    const L = await logoL(),
      wl = L ? ((R - 8) * L.w) / L.h : 0,
      xl = w - 8 - Math.max(wl, 22),
      ut = xl - 8 - 6,
      c1 = ut * 0.36,
      c2 = ut * 0.34,
      x1 = 8,
      x2 = x1 + c1,
      x3 = x2 + c2,
      m = "#6b6d78"
    let t = lmTi(s).toUpperCase(),
      ht = 6 * k
    while (medT(t, ht, 1) > c1 - 5 && ht > 3.2) ht *= 0.95
    T9(cab(t, c1 - 5)(ht, 1), x1, y0 + 7.5 * k, ht, "#111111", 1)
    const es = s.d.filter((d) => d.t === "p" || d.t === "c"),
      ig = es.length && es.every((d) => d.e === es[0].e)
    T9("ESCALA: " + (!es.length ? "sin escala" : ig ? "1:" + n0.format(es[0].e) : "indicada en cada dibujo"), x1, y0 + 13 * k, 2.6 * k, m)
    if (ig) {
      const e = es[0].e,
        q = [1, 2, 5, 10, 20, 25, 50, 100, 200].filter((v) => (v * 4000) / e < c1 - 26).pop() || 1,
        u = (q * 1000) / e,
        yb = y0 + 18.5 * k
      for (let i = 0; i < 4; i++) o.push({ p: [[x1 + u * i, yb], [x1 + u * (i + 1), yb], [x1 + u * (i + 1), yb + 1.3], [x1 + u * i, yb + 1.3]], cl: 1, f: i % 2 ? "#ffffff" : "#111111", fo: 1, s: "#111111", w: 0.13 })
      T9("0", x1, yb - 0.7, 2 * k, m)
      T9(n0.format(q * 4) + " m", x1 + u * 4, yb - 0.7, 2 * k, m, 0, "e")
    }
    T9("ALTERNATIVA", x2, y0 + 5 * k, 2.2 * k, m)
    T9(cab(a.n, c2 - 5)(4.4 * k, 1), x2, y0 + 10.4 * k, 4.4 * k, "#E20613", 1)
    T9(edA === "p" ? "Prueba sin guardar" : `${WEB ? "Versión " + n0.format(a.v || 1) + ", " : ""}guardada ${new Date(a.t || Date.now()).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" })} ${new Date(a.t || Date.now()).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}`, x2, y0 + 15 * k, 2.6 * k, m)
    T9("Impresa " + fe, x2, y0 + 19 * k, 2.6 * k, m)
    T9("DIBUJANTES", x3, y0 + 5 * k, 2.2 * k, m)
    T9(cab(LM.au || AUT, ut - c1 - c2)(2.8 * k), x3, y0 + 9 * k, 2.8 * k, "#111111")
    // nota en varios renglones
    let l = "",
      y = y0 + 13.5 * k
    for (const p of (LM.no || NOT).split(" ")) {
      if (medT(l + " " + p, 2.3 * k) > ut - c1 - c2 - 2) T9(l, x3, y, 2.3 * k, m), (y += 3 * k), (l = p)
      else l = l ? l + " " + p : p
    }
    if (l && y < h - 8.5) T9(l, x3, y, 2.3 * k, m)
    if (L) {
      o.push({ im: L, x: w - 8 - Math.max(wl, 22) / 2 - wl / 2, y: y0 + 2, w: wl, h: R - 8 })
      T9("SIEMPRE UNIÓN", w - 8 - Math.max(wl, 22) / 2, h - 9.2, 2.5 * k, "#E20613", 1, "m")
    }
  }
  async function lmHoja(s, n, tot) {
    const o = [],
      [w, h] = lmH(s)
    for (const d of s.d) {
      o.push({ rec: d.f })
      if (d.t === "p") lmPlanta(d, o)
      else if (d.t === "c") await lmCorte(d, o)
      else if (d.t === "e") await lm3D(d, o)
      else lmTabla(d, o)
      o.push({ fin: 1 })
      if (s.d.length > 1) o.push({ t: lmNom(d) + (d.t === "p" || d.t === "c" ? "  ·  1:" + n0.format(d.e) : ""), x: d.f[0], y: d.f[1] + d.f[3] + 3.4, h: 2.8, b: 1, c: "#111111" })
    }
    await lmRot(s, n, tot, o)
    return { o, w, h }
  }
  // ---------- vista previa
  function lmSVG(H9) {
    const f = (v) => +v.toFixed(3)
    let h = "",
      q = 0
    for (const e of H9.o) {
      if (e.rec) {
        const i = "lmc" + q++
        h += `<clipPath id="${i}"><rect x="${f(e.rec[0])}" y="${f(e.rec[1])}" width="${f(e.rec[2])}" height="${f(e.rec[3])}"/></clipPath><g clip-path="url(#${i})">`
      } else if (e.fin) h += "</g>"
      else if (e.im) h += `<image href="${e.im.u}" x="${f(e.x)}" y="${f(e.y)}" width="${f(e.w)}" height="${f(e.h)}" preserveAspectRatio="none"/>`
      else if (e.t != null) h += `<text transform="translate(${f(e.x)} ${f(e.y)})${e.r ? ` rotate(${f(e.r)})` : ""}" font-size="${f(e.h)}" ${e.b ? 'font-weight="700"' : ""} fill="${e.c}" ${e.an ? `text-anchor="${e.an === "m" ? "middle" : "end"}"` : ""} ${e.hb ? `stroke="#fff" stroke-width="${f(e.h * 0.28)}" stroke-linejoin="round" paint-order="stroke"` : ""}>${esc(e.t)}</text>`
      else h += `<path d="M${e.p.map((p) => f(p[0]) + " " + f(p[1])).join("L")}${e.cl ? "Z" : ""}" fill="${e.f || "none"}" ${e.f && e.fo < 1 ? `fill-opacity="${e.fo}"` : ""} ${e.s ? `stroke="${e.s}" stroke-width="${e.w}" stroke-linejoin="round" ${e.da ? `stroke-dasharray="${e.da}"` : ""} ${e.op && e.op < 1 ? `stroke-opacity="${f(e.op)}"` : ""}` : ""}/>`
    }
    return h
  }
  // ---------- PDF: vectores y texto de verdad, sin librerías
  async function lmPDF(hs, ti) {
    const enc = new TextEncoder(),
      ob9 = [],
      nuevo = (c) => ob9.push(c),
      K = 72 / 25.4,
      f = (v) => (Math.round(v * 1000) / 1000).toString(),
      lat = (t) => {
        const m = { "−": 0x96, "–": 0x96, "—": 0x97, "…": 0x85, "“": 0x93, "”": 0x94, "‘": 0x91, "’": 0x92, "•": 0x95, "€": 0x80 }
        return [...t].map((c) => m[c] || (c.charCodeAt(0) < 256 ? c.charCodeAt(0) : 63))
      },
      tx9 = (t) =>
        "(" +
        lat(t)
          .map((c) => (c === 40 || c === 41 || c === 92 ? "\\" + String.fromCharCode(c) : c < 32 || c > 126 ? "\\" + c.toString(8).padStart(3, "0") : String.fromCharCode(c)))
          .join("") +
        ")",
      col = (h) => rgbC(h).map((v) => f(v / 255)).join(" "),
      zip9 = async (u) => {
        const s = new Blob([u]).stream().pipeThrough(new CompressionStream("deflate"))
        return new Uint8Array(await new Response(s).arrayBuffer())
      },
      flujo = (d, b) => ({ d, b })
    nuevo(null) // 1 catálogo
    nuevo(null) // 2 páginas
    nuevo("<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>")
    nuevo("<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>")
    const gs = new Map(),
      ims = new Map(),
      pg = []
    const alfa = (a, b) => {
        const k = f(a) + "|" + f(b)
        if (!gs.has(k)) gs.set(k, { n: "G" + gs.size, o: nuevo(`<</Type/ExtGState/ca ${f(a)}/CA ${f(b)}>>`) })
        return gs.get(k).n
      },
      img = (i) => {
        if (!ims.has(i.u)) {
          const b = Uint8Array.from(atob(i.u.split(",")[1]), (c) => c.charCodeAt(0))
          ims.set(i.u, { n: "I" + ims.size, o: nuevo(flujo(`/Type/XObject/Subtype/Image/Width ${i.w}/Height ${i.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, b)) })
        }
        return ims.get(i.u).n
      }
    for (const H9 of hs) {
      const c = [`${f(K)} 0 0 ${f(-K)} 0 ${f(H9.h * K)} cm 1 J 1 j`]
      let g = "",
        s9 = "",
        f9 = "",
        w9 = "",
        d9 = ""
      const lim = () => (g = s9 = f9 = w9 = d9 = "")
      for (const e of H9.o) {
        if (e.rec) c.push(`q ${e.rec.map(f).join(" ")} re W n`), lim()
        else if (e.fin) c.push("Q"), lim()
        else if (e.im) c.push(`q /${alfa(1, 1)} gs ${f(e.w)} 0 0 ${f(-e.h)} ${f(e.x)} ${f(e.y + e.h)} cm /${img(e.im)} Do Q`)
        else if (e.t != null) {
          const a = rad(e.r || 0),
            co = Math.cos(a),
            si9 = Math.sin(a),
            an = e.an ? medT(e.t, e.h, e.b) * (e.an === "m" ? 0.5 : 1) : 0,
            m = `${f(co)} ${f(si9)} ${f(si9)} ${f(-co)} ${f(e.x - co * an)} ${f(e.y - si9 * an)} Tm`,
            q = alfa(1, 1)
          if (g !== q) c.push(`/${q} gs`), (g = q)
          c.push(`q BT /F${e.b ? 2 : 1} ${f(e.h)} Tf ${m} ${e.hb ? `1 Tr 1 1 1 RG ${f(e.h * 0.28)} w ${tx9(e.t)} Tj ${m} 0 Tr ` : ""}${col(e.c)} rg ${tx9(e.t)} Tj ET Q`)
        } else {
          const q = alfa(e.f ? (e.fo ?? 1) : 1, e.op || 1)
          if (g !== q) c.push(`/${q} gs`), (g = q)
          if (e.f && f9 !== e.f) c.push(col(e.f) + " rg"), (f9 = e.f)
          if (e.s) {
            if (s9 !== e.s) c.push(col(e.s) + " RG"), (s9 = e.s)
            if (w9 !== e.w) c.push(f(e.w) + " w"), (w9 = e.w)
            const d = e.da ? e.da.join(" ") : ""
            if (d9 !== d) c.push(`[${d}] 0 d`), (d9 = d)
          }
          c.push(e.p.map((p, i) => `${f(p[0])} ${f(p[1])} ${i ? "l" : "m"}`).join(" ") + (e.cl ? " h" : "") + (e.f && e.s ? " B" : e.f ? " f" : " S"))
        }
      }
      const z = await zip9(enc.encode(c.join("\n"))),
        k = nuevo(flujo("/Filter/FlateDecode", z))
      pg.push(nuevo(() => `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(H9.w * K)} ${f(H9.h * K)}]/Resources 6 0 R/Contents ${k} 0 R>>`))
      if (pg.length === 1 && ob9.length < 6) ob9
    }
    // los recursos van al final, compartidos por todas las páginas
    const rs = nuevo(`<</Font<</F1 3 0 R/F2 4 0 R>>/ExtGState<<${[...gs.values()].map((x) => `/${x.n} ${x.o} 0 R`).join("")}>>/XObject<<${[...ims.values()].map((x) => `/${x.n} ${x.o} 0 R`).join("")}>>>>`)
    const d0 = new Date(),
      p2 = (v) => String(v).padStart(2, "0"),
      inf = nuevo(`<</Title${tx9(ti)}/Author${tx9(LM.au || AUT)}/Creator${tx9("Mesa de trabajo, Plan Integral CAU")}/CreationDate(D:${d0.getFullYear()}${p2(d0.getMonth() + 1)}${p2(d0.getDate())}${p2(d0.getHours())}${p2(d0.getMinutes())}00)>>`)
    ob9[0] = "<</Type/Catalog/Pages 2 0 R>>"
    ob9[1] = `<</Type/Pages/Count ${pg.length}/Kids[${pg.map((x) => x + " 0 R").join(" ")}]>>`
    const pa9 = [],
      of = []
    let n = 0
    const pon = (x) => {
      const b = typeof x === "string" ? enc.encode(x) : x
      pa9.push(b)
      n += b.length
    }
    pon("%PDF-1.4\n%\u00e2\u00e3\n")
    ob9.forEach((x, i) => {
      of.push(n)
      pon(`${i + 1} 0 obj\n`)
      if (typeof x === "function") x = x().replace("/Resources 6 0 R", `/Resources ${rs} 0 R`)
      if (typeof x === "string") pon(x)
      else {
        pon(`<<${x.d}/Length ${x.b.length}>>\nstream\n`)
        pon(x.b)
        pon("\nendstream")
      }
      pon("\nendobj\n")
    })
    const x0 = n
    pon(`xref\n0 ${ob9.length + 1}\n0000000000 65535 f \n${of.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${ob9.length + 1}/Root 1 0 R/Info ${inf} 0 R>>\nstartxref\n${x0}\n%%EOF\n`)
    return new Blob(pa9, { type: "application/pdf" })
  }
  // ---------- pantalla de láminas
  async function abreLm() {
    finDib()
    if (esc3 && gC) finGC()
    if (edA !== "p") guardaAct(1)
    lmO = { esc3, cv, vm, t3, nl, sel, V: { ...V }, oc: { ...oc }, ob: { ...ob }, pe: { ...pe }, mq: UI.mq, mqp: UI.mqp, C3: { ...C3 }, SO: { ...SO }, exi: CA.exi }
    sel = si = pa = xb = null
    ms.clear()
    let d = $("lam")
    if (!d) {
      d = document.createElement("section")
      d.id = "lam"
      d.setAttribute("aria-label", "Láminas para imprimir")
      document.body.append(d)
    }
    d.hidden = false
    document.body.classList.add("lamA")
    d.innerHTML = '<p class="lmV">Buscando las láminas…</p>'
    LMi = act().id
    let r = null
    try {
      r = WEB ? await WEB.nube.dato("laminas:" + LMi) : localStorage.getItem("laminas:" + LMi)
    } catch (e) {
      avisar("No se pudieron leer las láminas guardadas. Revisá la conexión.")
      return cierraLm()
    }
    LMb = r || ""
    LM = r ? JSON.parse(r) : { l: [] }
    lmS = Math.max(0, Math.min(lmS, LM.l.length - 1))
    lmD = 0
    lmUI()
  }
  async function cierraLm() {
    $("lam").hidden = true
    document.body.classList.remove("lamA")
    LM = null
    const o = lmO
    if (!o) return
    lmO = null
    Object.assign(C3, o.C3)
    Object.assign(SO, o.SO)
    UI.mq = o.mq
    UI.mqp = o.mqp
    CA.exi = o.exi
    nl = o.nl
    if (o.cv != null && corC(o.cv)) {
      await abreC(o.cv, o.vm)
      Object.assign(oc, o.oc)
      dib3()
    } else if (o.esc3) {
      Object.assign(ob, o.ob)
      pe = o.pe
      await abre3(o.t3)
    } else {
      if (esc3) dos()
      V = o.V
      pinta()
    }
    auxiliar()
    if (typeof o.sel === "number" && pz(o.sel)) elegir(o.sel)
    else ficha()
  }
  const lmSh = () => LM.l[lmS],
    lmDr = () => lmSh() && (lmSh().d[lmD] || lmSh().d[0])
  function lmUI() {
    const d = $("lam"),
      s = lmSh()
    if (!LM || d.hidden) return
    const li = LM.l.map((x, i) => `<button class="lmI9${i === lmS ? " on" : ""}" data-ls="${i}" aria-current="${i === lmS}"><b>${String(i + 1).padStart(2, "0")}</b><span>${esc(lmTi(x))}<small>${x.z}${x.d[0] && x.d[0].e && x.d[0].t !== "e" ? ", 1:" + n0.format(x.d[0].e) : ""}</small></span></button>`).join("")
    d.innerHTML = `<header class="lmC"><div><h2>Láminas</h2><p>${esc(act().n)} <span id="lmE"></span></p></div><button id="lmP" class="pri" ${LM.l.length ? "" : "disabled"}>Descargar PDF</button><button id="lmP1" ${s ? "" : "disabled"}>Solo esta</button><button id="lmX">Cerrar</button></header>
      <nav class="lmL" aria-label="Láminas">${li}<div class="lmN"><b>${LM.l.length ? "Agregar" : "Empezá por acá"}</b>${LM.l.length ? "" : '<button data-lj="A3" class="pri">Armar el juego completo en A3</button><button data-lj="A4">Armar el juego completo en A4</button>'}<button data-ln="p">Planta</button><button data-ln="c">Corte o fachada</button><button data-ln="e">Vista 3D</button><button data-ln="t">Tabla de m² y público</button>${WEB && AL.l.length > 1 ? `<label class="s" for="lmTr">Copiar las de otra alternativa</label><select id="lmTr"><option value="">Elegí cuál</option>${AL.l.filter((a) => a.id !== LMi).map((a) => `<option value="${a.id}">${esc(a.n)}</option>`).join("")}</select>` : ""}</div></nav>
      <div class="lmH"><div id="lmG"></div></div><aside class="lmF">${s ? lmPanel(s) : ""}</aside>`
    lmOye()
    if (s) lmVer()
    else $("lmG").innerHTML = '<p class="lmV">Todavía no hay láminas en esta alternativa. El juego completo pone una planta por nivel con algo asignado, los cortes, las fachadas, las escenas guardadas y la tabla.</p>'
  }
  const lmSel = (i, t, l, v) => `<label for="${i}">${t}<select id="${i}">${l.map(([a, n]) => `<option value="${esc(String(a))}" ${String(a) === String(v) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`,
    lmChk = (k, t, v) => `<label class="lmK"><span>${t}</span><input type="checkbox" role="switch" data-lv="${k}" ${v ? "checked" : ""}></label>`
  function lmPanel(s) {
    const d = lmDr()
    let h =
      `<h3>Lámina ${lmS + 1}</h3><label for="lmN">Título<input id="lmN" maxlength="70" value="${esc(s.n)}" placeholder="${esc(lmTi({ ...s, n: "" }))}"></label><div class="num">${lmSel("lmZ", "Hoja", [["A3", "A3"], ["A4", "A4"]], s.z)}${lmSel("lmO", "Posición", [["h", "Apaisada"], ["v", "Vertical"]], s.o)}</div><div class="fila"><button data-lm="-1" ${lmS ? "" : "disabled"}>Subir</button><button data-lm="1" ${lmS < LM.l.length - 1 ? "" : "disabled"}>Bajar</button><button id="lmDu">Duplicar</button><button id="lmBo">Borrar</button></div>`
    if (s.d.length > 1) h += `<h3>Dibujos</h3><div class="seg" role="group">${s.d.map((x, i) => `<button data-ld="${i}" class="${x === d ? "on" : ""}" aria-pressed="${x === d}">${i + 1}. ${esc(lmNom(x))}</button>`).join("")}</div>`
    if (d) {
      h += `<h3>${esc(lmNom(d))}</h3>`
      if (d.t === "p") h += lmSel("lmQ", "Nivel", Array.from({ length: N[1] - N[0] + 1 }, (_, i) => [N[1] - i, nom(N[1] - i)]), d.l)
      if (d.t === "c") h += lmSel("lmQ", "Corte o fachada", [...CT.map((c) => [c.k, "Corte " + c.n]), ...Object.keys(AF).map((k) => ["f" + k, fach(k).n])], d.cv)
      if (d.t === "e") h += lmSel("lmQ", "Escena", ES3.map((e) => [e.k, e.n]), d.es)
      if (d.t === "p" || d.t === "c") {
        h += `<div class="num">${lmSel("lmEs", "Escala", [...new Set([...ESCS, d.e])].sort((a, b) => a - b).map((e) => [e, "1:" + n0.format(e)]), d.e)}<label for="lmEo">Otra (1 : …)<input id="lmEo" inputmode="numeric" value="${d.e}"></label></div>`
        if (d.t === "p") h += `<label for="lmRv">Giro de la planta (°)<input id="lmRv" inputmode="decimal" value="${gr2(d.rv || 0)}"></label>`
      }
      if (d.t === "e") h += `<label for="lmZo">Acercamiento (%)<input id="lmZo" type="range" min="100" max="400" step="5" value="${d.e}"></label>`
      if (d.t !== "t") h += `<p class="s">En la hoja: arrastrá el dibujo para elegir qué parte entra, y los bordes rojos para recortar. La escala no cambia.</p><div class="fila"><button id="lmCe">Centrar</button><button id="lmLl">Ocupar toda la hoja</button></div>`
      const v = d.v
      if (d.t === "p")
        h += `<h3>Qué se muestra</h3>${lmSel("lmTx", "Nombres", [[0, "Ninguno"], [1, "Solo el nombre"], [2, "Nombre y m²"], [3, "Nombre, m² y público"]], v.tx)}${lmChk("col", "Color", v.col)}${lmChk("fi", "Filas, pasillos y vomitorios", v.fi)}${lmChk("sim", "Símbolos", v.sim)}${lmChk("co", "Cotas y textos", v.co)}${lmChk("exi", "Lo existente", v.exi)}${lmChk("dm", "Lo que se demuele", v.dm)}${lmChk("lim", "Línea municipal", v.lim)}${lmChk("ca", "Calles y manzanas", v.ca)}${lmChk("cor", "Líneas de corte", v.cor)}${lmChk("tr", "Contorno de los niveles de abajo", v.tr)}`
      if (d.t === "c")
        h += `<h3>Qué se muestra</h3>${lmChk("col", "Color", v.col)}${lmChk("vi", "Lo que se ve detrás", v.vi)}${lmChk("iso", "Isóptica", v.iso)}${lmChk("co", "Cotas y textos", v.co)}${lmChk("niv", "Niveles", v.niv)}${lmChk("exi", "Lo existente", v.exi)}${lmChk("dm", "Lo que se demuele", v.dm)}${lmChk("lim", "Línea municipal", v.lim)}`
      if (d.t !== "t") {
        const l = P.filter((p) => d.t !== "p" || lp(p) === d.l),
          o = new Set(d.oc || [])
        if (l.length) h += `<details class="lmOc"${UI.lmOc ? " open" : ""}><summary>Piezas (${l.filter((p) => !o.has(p.k)).length} de ${l.length} a la vista)</summary>${l.map((p) => `<label class="lmK"><span>${esc(E[p.e].n)}<small>${noc(lp(p))}, ${n0.format(p.m)} m²</small></span><input type="checkbox" role="switch" data-lo="${p.k}" ${o.has(p.k) ? "" : "checked"}></label>`).join("")}</details>`
      }
      if (s.d.length > 1) h += `<button id="lmQd">Sacar este dibujo de la lámina</button>`
    }
    h += `<details class="lmOc"><summary>Sumar otro dibujo a esta lámina</summary><p class="s">Entra al lado y después lo acomodás.</p><div class="fila"><button data-l2="p">Planta</button><button data-l2="c">Corte</button><button data-l2="e">3D</button><button data-l2="t">Tabla</button></div></details><details class="lmOc"><summary>Rótulo</summary><label for="lmAu">Dibujantes<input id="lmAu" maxlength="120" value="${esc(LM.au || AUT)}"></label><label for="lmNo">Nota<textarea id="lmNo" rows="3" maxlength="260">${esc(LM.no || NOT)}</textarea></label><p class="s">Vale para todas las láminas de esta alternativa.</p></details>`
    return h
  }
  function lmCambia(re) {
    lmEst("Guardando…")
    lmGuarda()
    if (re === 1) lmUI()
    else lmVer()
  }
  function lmX(t) {
    if (t === "p") return { l: P.some((p) => lp(p) === nl) ? nl : lp(P[0] || {}) }
    if (t === "c") return { cv: CT[0] ? CT[0].k : "f" + Object.keys(AF)[0] }
    if (t === "e") return { es: (ES3[ES3.length - 1] || {}).k }
    return {}
  }
  function lmOye() {
    const d = $("lam"),
      on = (i, f, e = "onclick") => $(i) && ($(i)[e] = f),
      s = lmSh(),
      r = lmDr()
    on("lmX", cierraLm)
    on("lmP", () => lmBaja(LM.l))
    on("lmP1", () => lmBaja([s]))
    const T9 = (q, f) => d.querySelectorAll(`[data-${q}]`).forEach((b) => (b.onclick = () => f(b.dataset[q])))
    T9("ls", (i) => {
      lmS = +i
      lmD = 0
      lmUI()
    })
    T9("lj", (z) => {
      LM.l.push(...lmJuego(z))
      lmS = 0
      lmCambia(1)
    })
    const falta = (t) => t === "e" && !ES3.length && (avisar("Primero guardá una escena en 3D o en Peatonal: la lámina usa esa cámara."), true)
    T9("ln", (t) => {
      if (falta(t)) return
      LM.l.push(lmNueva(t, lmX(t), s ? s.z : "A3"))
      lmS = LM.l.length - 1
      lmD = 0
      lmCambia(1)
    })
    T9("l2", (t) => {
      if (falta(t)) return
      // reparte el lugar en partes iguales, en columnas
      const a = lmA(s),
        n = s.d.length + 1,
        ho = a[2] > a[3],
        cs = n <= 3 ? n : Math.ceil(n / 2),
        fs = n <= 3 ? 1 : 2,
        [C, F] = ho ? [cs, fs] : [fs, cs]
      s.d.push(lmDib(t, lmX(t), a))
      s.d.forEach((x, i) => {
        const w = (a[2] - 6 * (C - 1)) / C,
          h = (a[3] - 8 * (F - 1)) / F
        x.f = [a[0] + (i % C) * (w + 6), a[1] + Math.floor(i / C) * (h + 8), w, h]
        if (x.t === "p" || x.t === "c") x.e = Math.max(x.e, lmEsc(x))
      })
      lmD = s.d.length - 1
      lmCambia(1)
    })
    T9("lm", (v) => {
      const j = lmS + +v
      ;[LM.l[lmS], LM.l[j]] = [LM.l[j], LM.l[lmS]]
      lmS = j
      lmCambia(1)
    })
    T9("ld", (i) => {
      lmD = +i
      lmUI()
    })
    on("lmDu", () => {
      const c = JSON.parse(JSON.stringify(s))
      c.k = lmK()
      c.d.forEach((x, i) => (x.k = lmK() + i))
      LM.l.splice(++lmS, 0, c)
      lmCambia(1)
    })
    on("lmBo", async () => {
      if (!(await preguntar("¿Borrar esta lámina?", `“${lmTi(s)}” se saca de la lista. La alternativa no cambia.`))) return
      LM.l.splice(lmS, 1)
      lmS = Math.max(0, lmS - 1)
      lmCambia(1)
    })
    on("lmTr", async (e) => {
      const a = AL.l.find((x) => x.id === e.target.value)
      if (!a) return
      const q = await WEB.nube.dato("laminas:" + a.id).catch(() => null),
        x = q && JSON.parse(q)
      if (!x || !x.l.length) return avisar(`${a.n} no tiene láminas.`)
      LM.l.push(...x.l.map((y, i) => ({ ...y, k: lmK() + i })))
      LM.au = LM.au || x.au
      LM.no = LM.no || x.no
      avisar("Copiadas. Las que usaban un corte o una escena que acá no existe lo avisan en la hoja.")
      lmCambia(1)
    }, "onchange")
    on("lmN", (e) => ((s.n = e.target.value.trim()), lmCambia(1)), "onchange")
    const hoja = () => {
      const a = lmA(s)
      if (s.d.length === 1) {
        s.d[0].f = a
        if (s.d[0].t === "p" || s.d[0].t === "c") s.d[0].e = lmEsc(s.d[0])
      } else {
        // conserva el reparto en proporción
        const b = [Math.min(...s.d.map((x) => x.f[0])), Math.min(...s.d.map((x) => x.f[1])), Math.max(...s.d.map((x) => x.f[0] + x.f[2])), Math.max(...s.d.map((x) => x.f[1] + x.f[3]))]
        for (const x of s.d) x.f = [a[0] + ((x.f[0] - b[0]) * a[2]) / (b[2] - b[0]), a[1] + ((x.f[1] - b[1]) * a[3]) / (b[3] - b[1]), (x.f[2] * a[2]) / (b[2] - b[0]), (x.f[3] * a[3]) / (b[3] - b[1])]
      }
    }
    on("lmZ", (e) => ((s.z = e.target.value), hoja(), lmCambia(1)), "onchange")
    on("lmO", (e) => ((s.o = e.target.value), hoja(), lmCambia(1)), "onchange")
    on("lmAu", (e) => ((LM.au = e.target.value.trim()), lmCambia()), "onchange")
    on("lmNo", (e) => ((LM.no = e.target.value.trim()), lmCambia()), "onchange")
    if (!r) return
    on("lmQ", (e) => {
      const v = e.target.value
      if (r.t === "p") r.l = +v
      else if (r.t === "c") {
        r.cv = /^f/.test(v) ? v : +v
        r.c = lmCentro(r)
        r.e = lmEsc(r)
      } else r.es = +v
      lmCambia(1)
    }, "onchange")
    const esca = (v) => {
      if (!isFinite(v) || v < 5 || v > 100000) return avisar("Escribí el número de la escala. Por ejemplo, 500 para 1:500."), lmUI()
      r.e = Math.round(v)
      lmCambia(1)
    }
    on("lmEs", (e) => esca(+e.target.value), "onchange")
    on("lmEo", (e) => esca(num(e.target.value.replace(/^1\s*:/, ""))), "onchange")
    on("lmRv", (e) => {
      const v = num(e.target.value)
      if (isFinite(v)) {
        // gira alrededor de lo que está en el centro de la hoja
        r.c = rot(r.c, [0, 0], v - (r.rv || 0))
        r.rv = v
      }
      lmCambia(1)
    }, "onchange")
    on("lmZo", (e) => ((r.e = +e.target.value), lmCambia()), "oninput")
    on("lmCe", () => ((r.c = lmCentro(r)), lmCambia()))
    on("lmLl", () => ((r.f = lmA(s)), lmCambia()))
    on("lmTx", (e) => ((r.v.tx = +e.target.value), lmCambia()), "onchange")
    on("lmQd", () => {
      s.d.splice(s.d.indexOf(r), 1)
      lmD = 0
      lmCambia(1)
    })
    d.querySelectorAll("[data-lv]").forEach((b) => (b.onchange = () => ((r.v[b.dataset.lv] = b.checked ? 1 : 0), lmCambia())))
    d.querySelectorAll("[data-lo]").forEach(
      (b) =>
        (b.onchange = () => {
          const o = new Set(r.oc || []),
            k = +b.dataset.lo
          b.checked ? o.delete(k) : o.add(k)
          r.oc = [...o]
          lmCambia()
        }),
    )
    const oc9 = d.querySelector(".lmOc")
    if (oc9 && oc9.querySelector("[data-lo]"))
      oc9.ontoggle = () => {
        UI.lmOc = oc9.open ? 1 : 0
        guardaUI()
      }
  }
  // dibuja la hoja y, encima, el marco del dibujo elegido
  let lmVa = 0,
    lmCo = false
  async function lmVer() {
    const t = ++lmVa
    if (lmCo) return
    lmCo = true
    try {
      let q
      do {
        q = lmVa
        const s = lmSh()
        if (!s || !LM) return
        const g = $("lmG"),
          nu = s.d.some((d) => (d.t === "c" && !lmC.has("c" + lmCl(d))) || (d.t === "e" && ES3.some((e) => e.k === d.es) && !lmC.has("e" + foto() + d.es + (d.oc || []).join())))
        if (nu) {
          g.dataset.va = "1"
          await new Promise((r) => setTimeout(r, 30))
        }
        const H9 = await lmHoja(s, lmS + 1, LM.l.length)
        if (!LM) return
        if (q === lmVa) {
          g.innerHTML = `<svg id="lmV9" viewBox="0 0 ${H9.w} ${H9.h}" style="aspect-ratio:${H9.w}/${H9.h};--r:${H9.w / H9.h}" font-family="Arial, Helvetica, sans-serif"><rect width="${H9.w}" height="${H9.h}" fill="#fff"/>${lmSVG(H9)}<g id="lmM"></g></svg>`
          lmMarco()
        }
        delete g.dataset.va
      } while (q !== lmVa && LM)
    } catch (e) {
      console.error(e)
      if ($("lmG")) $("lmG").innerHTML = '<p class="lmV">No se pudo dibujar esta lámina. Probá con otra opción o recargá la mesa.</p>'
    } finally {
      lmCo = false
    }
    return t
  }
  function lmMarco() {
    const m = $("lmM"),
      r = lmDr()
    if (!m || !r) return
    const [x, y, w, h] = r.f,
      b = (k, X, Y, W2, H2) => `<rect data-lb="${k}" x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="transparent" style="cursor:${{ l: "ew-resize", r: "ew-resize", t: "ns-resize", b: "ns-resize", m: "move" }[k]}"/>`
    m.innerHTML =
      lmSh()
        .d.map((d, i) => (d === r ? "" : `<rect data-lq="${i}" x="${d.f[0]}" y="${d.f[1]}" width="${d.f[2]}" height="${d.f[3]}" fill="transparent" style="cursor:pointer"/>`))
        .join("") +
      `<rect data-lb="p" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="#E20613" stroke-width=".5" stroke-dasharray="3 1.5" style="cursor:${r.t === "t" ? "default" : "grab"}"/>` +
      b("l", x - 2, y, 4, h) +
      b("r", x + w - 2, y, 4, h) +
      b("t", x, y - 2, w, 4) +
      b("b", x, y + h - 2, w, 4) +
      [[x, y + h / 2], [x + w, y + h / 2], [x + w / 2, y], [x + w / 2, y + h]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.9" fill="#fff" stroke="#E20613" stroke-width=".6" pointer-events="none"/>`).join("") +
      `<g data-lb="m" style="cursor:move"><rect x="${x + w / 2 - 9}" y="${y + 3}" width="18" height="6" rx="3" fill="#E20613"/><text x="${x + w / 2}" y="${y + 7.1}" font-size="3" text-anchor="middle" fill="#fff" font-weight="700">Mover marco</text></g>`
    let d = null
    const mm = (e) => {
      const s = $("lmV9"),
        p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse())
      return [p.x, p.y]
    }
    m.onpointerdown = (e) => {
      const q = e.target.closest("[data-lq]")
      if (q) {
        lmD = +q.dataset.lq
        return lmUI()
      }
      const g = e.target.closest("[data-lb]")
      if (!g || (g.dataset.lb === "p" && r.t === "t")) return
      e.preventDefault()
      d = { k: g.dataset.lb, a: mm(e), f: [...r.f], c: [...(r.c || [0, 0])], t: 0 }
      m.setPointerCapture(e.pointerId)
    }
    m.onpointermove = (e) => {
      if (!d) return
      const p = mm(e),
        D = [p[0] - d.a[0], p[1] - d.a[1]],
        f = [...d.f],
        [Wh, Hh] = lmH(lmSh()),
        y1 = Hh - lmR(lmSh()) - 10,
        // de milímetros en la hoja a metros del dibujo
        k = r.t === "e" ? 1 : r.e / 1000
      d.t = 1
      if (d.k === "p") r.c = r.t === "e" ? [d.c[0] + D[0], d.c[1] + D[1]] : [d.c[0] - D[0] * k, d.c[1] - D[1] * k]
      else if (d.k === "m") {
        f[0] = Math.max(4, Math.min(Wh - 4 - f[2], f[0] + D[0]))
        f[1] = Math.max(14, Math.min(y1 - f[3], f[1] + D[1]))
        r.f = f
      } else {
        if (d.k === "l") {
          const x9 = Math.max(4, Math.min(d.f[0] + d.f[2] - 20, d.f[0] + D[0]))
          f[2] += f[0] - x9
          f[0] = x9
        }
        if (d.k === "r") f[2] = Math.max(20, Math.min(Wh - 4 - f[0], f[2] + D[0]))
        if (d.k === "t") {
          const y9 = Math.max(14, Math.min(d.f[1] + d.f[3] - 15, d.f[1] + D[1]))
          f[3] += f[1] - y9
          f[1] = y9
        }
        if (d.k === "b") f[3] = Math.max(15, Math.min(y1 - f[1], f[3] + D[1]))
        r.f = f
        // recortar no mueve el dibujo: el centro acompaña al marco
        const q = [f[0] + f[2] / 2 - d.f[0] - d.f[2] / 2, f[1] + f[3] / 2 - d.f[1] - d.f[3] / 2]
        if (r.t === "p" || r.t === "c") r.c = [d.c[0] + q[0] * k, d.c[1] + q[1] * k]
        if (r.t === "e") r.c = [d.c[0] - q[0], d.c[1] - q[1]]
      }
      // mientras se arrastra se mueve solo el marco o la figura; al soltar se redibuja
      const pr = m.querySelector('[data-lb="p"]')
      if (d.k !== "p") {
        ;["x", "y", "width", "height"].forEach((n, i) => pr.setAttribute(n, r.f[i]))
      } else {
        const g = $("lmV9").querySelectorAll("g[clip-path]")[lmSh().d.indexOf(r)]
        if (g) {
          if (!g.firstChild.lm9) {
            const w9 = document.createElementNS(NS, "g")
            w9.lm9 = 1
            w9.append(...g.childNodes)
            g.append(w9)
          }
          g.firstChild.setAttribute("transform", `translate(${D[0]} ${D[1]})`)
        }
      }
    }
    m.onpointerup = m.onpointercancel = () => {
      if (!d) return
      const t = d.t
      d = null
      if (t) lmCambia()
    }
  }
  async function lmBaja(l) {
    const b = [$("lmP"), $("lmP1")]
    b.forEach((x) => (x.disabled = true))
    try {
      const hs = []
      for (const s of l) {
        lmEst(`Armando la lámina ${hs.length + 1} de ${l.length}…`)
        await new Promise((r) => setTimeout(r, 20))
        while (lmCo) await new Promise((r) => setTimeout(r, 50))
        lmCo = true
        try {
          hs.push(await lmHoja(s, LM.l.indexOf(s) + 1, LM.l.length))
        } finally {
          lmCo = false
        }
      }
      const f = lmHoy(),
        n = `Plan Integral CAU - ${act().n} - ${l.length > 1 || LM.l.length === 1 ? "Láminas" : "Lámina " + (LM.l.indexOf(l[0]) + 1)} - ${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}.pdf`.replace(/[^\p{L}\d ._-]/gu, "")
      await bajar.save({ filename: n, data: await lmPDF(hs, `Plan Integral CAU. ${act().n}`) })
      lmEst("PDF listo. Imprimilo al 100 %, sin ajustar a la página.")
    } catch (e) {
      console.error(e)
      lmEst("No se pudo armar el PDF")
      avisar("No se pudo armar el PDF. Probá con menos láminas.")
    }
    b.forEach((x) => x && (x.disabled = false))
  }
  // ---------- copia de respaldo de todas las alternativas
  async function respaldo() {
    if (edA !== "p") guardaAct(1)
    const la = {}
    if (WEB)
      for (const a of AL.l) {
        const r = await WEB.nube.dato("laminas:" + a.id).catch(() => null)
        if (r) la[a.id] = JSON.parse(r)
      }
    const f = lmHoy(),
      d = { portal: "cau", tipo: "respaldo", fecha: f.toISOString(), alternativas: AL.l.map((a) => ({ id: a.id, nombre: a.n, version: a.v || 0, bloqueada: !!a.q, estado: a.s, ...(la[a.id] ? { laminas: la[a.id] } : {}) })) }
    await bajar.save({ filename: `Respaldo alternativas CAU ${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}.json`, data: new Blob([JSON.stringify(d)], { type: "application/json" }) })
    avisar(`Respaldo de ${AL.l.length} alternativas descargado. Guardalo en el Drive.`)
  }
  // trae un respaldo: cada alternativa entra como nueva, sin tocar las que hay
  async function traeResp(f) {
    try {
      const d = JSON.parse(await f.text())
      if (d.portal !== "cau" || !Array.isArray(d.alternativas)) throw 0
      const l = d.alternativas.filter((a) => typeof a.estado === "string" && JSON.parse(a.estado).P)
      if (!l.length) throw 0
      if (!(await preguntar(`¿Traer ${l.length} alternativas?`, "Entran como nuevas. Si el nombre ya existe, se le suma la fecha del respaldo. Las que ya tenés no cambian.", "Traer"))) return
      const t = d.fecha ? new Date(d.fecha).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }) : "respaldo"
      for (const a of l) {
        const id = idA()
        AL.l.push({ id, n: AL.l.some((x) => x.n === a.nombre) ? nomW(`${a.nombre} ${t}`.slice(0, 54)) : a.nombre.slice(0, 60), t: Date.now(), nu: 1, v: 0, b: "", bn: "", au: WEB ? WEB.yo.id : undefined, s: a.estado })
        if (WEB && a.laminas) await WEB.nube.cargaDato("laminas:" + id, JSON.stringify(a.laminas))
      }
      guardaAL()
      subir()
      panelAl()
      avisar("Listo: entraron como alternativas nuevas.")
    } catch (e) {
      avisar("Ese archivo no es un respaldo de la mesa.")
    }
  }
  {
    const b = document.createElement("button")
    b.id = "bLam"
    b.textContent = "Láminas"
    b.title = "Armar láminas A3 y A4 a escala y bajarlas en PDF"
    $("bX").after(b)
    b.onclick = abreLm
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && LM && !document.querySelector("dialog[open]")) {
        e.stopImmediatePropagation()
        cierraLm()
      }
    }, true)
  }
  // ===== lo existente, ambiente por ambiente, calcado de los CAD de superficies (dato "ambientes")
  // p.am: ambiente del que sale la pieza; su contorno no se guarda en la alternativa. p.fu: a qué espacio se asignó
  const AML = (() => {
      try {
        return JSON.parse((WEB && window.CAU_DATOS.ambientes) || "{}").a || []
      } catch (e) {
        return []
      }
    })(),
    parE = (r) => {
      const o = []
      for (let i = 0; i < r.length; i += 2) o.push([r[i], r[i + 1]])
      return o
    }
  for (const a of AML) {
    AM[a.i] = a
    a.q = parE(a.q)
    if (a.h) a.h = a.h.map(parE)
    if (a.e) a.e = a.e.map(([r, z0, z1]) => [parE(r), z0, z1])
  }
  const amB = (b) => AML.filter((a) => a.b === b && a.f !== CANCHA),
    yaE = (b) => P.filter((p) => p.am && AM[p.am] && AM[p.am].b === b),
    nuE = (b) => {
      const s = new Set(P.map((p) => p.am))
      return amB(b).filter((a) => !s.has(a.i))
    },
    // en qué división está hoy el espacio: función, subsector o sector entero
    divE = (f) => {
      const e = E[f]
      if (!e || e.sx) return f
      const l = [f, e.u.id, e.u.s.id].find((x) => E[x] && vale({ e: x }, AB))
      return l || (e.u.f && e.u.f[0] ? e.u.f[0][2] : f)
    },
    sumE = (l) => l.reduce((a, x) => a + x.m, 0)
  normE = () => {
    for (const p of P)
      if (p.am) {
        if (!E[p.fu]) p.fu = E[p.e] ? p.e : SXE[3]
        if (!E[p.e] || !vale(p, AB)) p.e = divE(p.fu)
        // se cambió la asignación a mano: queda la elegida
        else if (p.e !== divE(p.fu)) p.fu = p.e
      }
  }
  function traeE(bs) {
    const l = bs.flatMap(nuE)
    if (!l.length) return
    marca()
    for (const a of l) {
      const e = E[a.f]
      if (!e || e.sx) continue
      const u = e.u
      if (e.f && !junto(u.s) && !AB.includes(u.id) && !P.some((p) => p.e === u.id && !p.am)) AB = [...AB, u.id]
    }
    const lv = l.map((a) => a.l)
    while (N[0] > Math.min(...lv)) N[0]--
    while (N[1] < Math.max(...lv)) N[1]++
    for (const a of l) {
      const f = E[a.f] ? a.f : SXE[3],
        z = a.e ? [Math.min(...a.e.map((x) => x[1])), Math.max(...a.e.map((x) => x[2]))] : a.a
      P.push({ k: seq++, e: divE(f), m: a.m, f: "g", x: a.x, y: a.y, g: a.g, w: 1, l: a.l, dz: +(a.z - cota(a.l)).toFixed(3), v: { t: "r", h: +(z[1] - z[0]).toFixed(3) }, am: a.i, fu: f })
    }
    if (bs.includes("CAMPO") && !P.some((p) => p.e === CANCHA)) {
      const c = G.cancha
      P.push({ k: seq++, e: CANCHA, m: E[CANCHA].m, f: "r", x: c[0], y: c[1], g: c[4], w: c[2] / c[3], l: 0, lk: 1 })
    }
    for (const b of bs) if (est(b) !== "q") X[b] = { s: "q" }
    sel = si = pa = nodo = null
    ms.clear()
    cambio()
    if (!$("ficha").hidden) ficha()
    avisar(`${l.length} ambientes en la mesa: ${n0.format(sumE(l))} m².`)
  }
  function sacaE(bs, mu) {
    const s = new Set(bs),
      l = P.filter((p) => p.am && AM[p.am] && s.has(AM[p.am].b))
    if (!l.length) return
    if (!mu) marca()
    P = P.filter((p) => !l.includes(p))
    sel = null
    cambio()
    if (!$("ficha").hidden) ficha()
    avisar(`${l.length} ambientes salieron de la mesa: ${n0.format(sumE(l))} m².`)
  }
  const cuE = (n) => n + (n === 1 ? " ambiente" : " ambientes")
  // resumen antes de traer: por nivel, a qué espacio va, y qué no tiene lugar en el programa
  function resE(b) {
    const l = amB(b)
    if (!l.length) return ""
    const nu = nuE(b),
      ya = yaE(b),
      nv = {},
      fu = {}
    for (const a of l) {
      nv[a.l] = (nv[a.l] || 0) + a.m
      fu[a.f] = (fu[a.f] || 0) + a.m
    }
    const F = Object.entries(fu).sort((x, y) => y[1] - x[1]),
      pr = F.filter(([f]) => E[f] && !E[f].sx),
      sp = F.filter(([f]) => !E[f] || E[f].sx),
      pu = (f) => P.reduce((a, p) => a + (!p.am && (p.e === f || p.e === E[f].u.id || p.e === E[f].u.s.id) ? p.m : 0), 0),
      otr = pr.filter(([f]) => pu(f) > 0.5),
      dt = l.filter((a) => a.mt)
    return `<div class="exT"><h3>Al programa</h3><p class="s">${cuE(l.length)}, ${n2(sumE(l))} m²: ${Object.keys(nv)
      .sort((x, y) => x - y)
      .map((k) => nom(+k) + " " + n0.format(nv[k]))
      .join(", ")}.</p><details><summary>A dónde va cada m²</summary><table class="exD">${pr.map(([f, m]) => `<tr><td>${esc(E[f].n)}<small>${esc(E[f].u.s.n)}</small></td><td>${n2(m)}<small>de ${n2(E[f].m)}</small></td></tr>`).join("")}${sp.map(([f, m]) => `<tr class="sp"><td>${esc((E[f] || E[SXE[3]]).n)}<small>Sin lugar en el programa: se suma aparte</small></td><td>${n2(m)}</td></tr>`).join("")}</table></details>${
      dt.length
        ? `<details><summary>${dt.length} con m² distintos al texto del CAD</summary><table class="exD">${dt.map((a) => `<tr><td>${esc(a.n)}<small>${nom(a.l)}</small></td><td>${n2(a.m)}<small>el texto dice ${n2(a.mt)}</small></td></tr>`).join("")}</table><p class="s">Vale el contorno dibujado.</p></details>`
        : ""
    }${nu.length && otr.length ? `<p class="s">Ya pusiste masas de ${esc(otr.slice(0, 3).map(([f]) => E[f].n).join(", "))}${otr.length > 3 ? ` y ${otr.length - 3} más` : ""}. Traer lo existente se suma a eso.</p>` : ""}<div class="fila">${nu.length ? `<button id="exA" class="pri">${ya.length ? `Traer los ${nu.length} que faltan` : "Traer al programa"}</button>` : ""}${ya.length ? `<button id="exS">Devolver ${ya.length === l.length ? "todo" : ya.length}</button>` : ""}</div></div>`
  }
  const fichaX9 = fichaX
  fichaX = function () {
    fichaX9()
    const b = xb
    if (!b || modo !== "ed") return
    const d = document.createElement("div")
    d.innerHTML = resE(b)
    $("ficha").append(d)
    if ($("exA"))
      $("exA").onclick = async () => {
        if (est(b) === "d" && !(await preguntar(`¿Traer ${BI[b]}?`, "Está marcado para demoler. Si lo traés, pasa a “Queda”.", "Traer"))) return
        traeE([b])
      }
    if ($("exS")) $("exS").onclick = () => sacaE([b])
    const g = $("xg") && $("xg").onclick
    if (g && yaE(b).length)
      $("xg").onclick = async () => {
        g()
        if (est(b) === "d" && (await preguntar(`¿Sacar ${BI[b]} de la mesa?`, `Hay ${cuE(yaE(b).length)} de este bloque asignados al programa. Si se demuele, esos m² vuelven a la mesa auxiliar.`, "Sacar"))) sacaE([b])
      }
  }
  const panelX9 = panelX
  panelX = function () {
    panelX9()
    if (modo !== "ed") return
    const d = document.createElement("div")
    d.className = "ent exP"
    if (!AML.length) {
      if (!WEB) return
      d.innerHTML = '<h3>Lo existente, calcado de los CAD</h3><p class="s">Falta cargar el archivo datos-existente.json. Se hace una sola vez y sirve para los dos.</p><button id="exC" class="pri">Cargar el archivo</button><input type="file" id="exF" accept=".json" hidden>'
      $("ban").prepend(d)
      $("exC").onclick = () => $("exF").click()
      $("exF").onchange = async (e) => {
        try {
          const j = JSON.parse(await e.target.files[0].text()).datos
          if (!j || !j.ambientes || !j.existente || !JSON.parse(j.ambientes).a.length || !JSON.parse(j.existente).b.IPEI) throw 0
          $("exC").disabled = true
          $("exC").textContent = "Cargando…"
          for (const k of ["ambientes", "existente"]) await WEB.nube.cargaDato(k, j[k])
          guardaAct()
          setTimeout(() => location.reload(), 1200)
        } catch (x) {
          avisar("No se pudo cargar. Tiene que ser datos-existente.json.")
          $("exC").disabled = false
          $("exC").textContent = "Cargar el archivo"
        }
      }
      return
    }
    const q = Object.keys(BI).filter((b) => est(b) === "q" && nuE(b).length),
      y = Object.keys(BI).filter((b) => yaE(b).length)
    d.innerHTML = `<h3>Lo que queda, al programa</h3>${y.length ? `<p class="s">En la mesa: ${esc(y.map((b) => BI[b]).join(", "))}. ${n0.format(sumE(y.flatMap(yaE)))} m².</p>` : ""}${q.length ? `<button id="exQ" class="pri">Traer ${q.length === 1 ? esc(BI[q[0]]) : "los " + q.length + " bloques que quedan"}</button>` : `<p class="s">${y.length ? "Todo lo que marcaste como “Queda” ya está en la mesa." : "Marcá qué bloques quedan y traelos de una vez, calcados de los CAD."}</p>`}`
    $("ban").prepend(d)
    if ($("exQ"))
      $("exQ").onclick = async () => {
        const l = q.flatMap(nuE)
        if (await preguntar("¿Traer lo que queda?", `${q.map((b) => BI[b]).join(", ")}: ${cuE(l.length)}, ${n0.format(sumE(l))} m². Entran en su lugar y se descuentan de la mesa auxiliar. Lo podés deshacer.`, "Traer")) traeE(q)
      }
  }
  // ficha de un ambiente: no se mueve ni se deforma
  function fichaE(p) {
    const a = AM[p.am] || { n: "Ambiente", b: "", q: [] },
      f = $("ficha"),
      o = E[p.e],
      ed = modo === "ed"
    f.innerHTML = `<div class="ti"><h2>${esc(nomP(p))}</h2><button id="fX" aria-label="Cerrar">×</button></div>${ed ? `<button id="exD" class="pri">Editar</button><p class="s">${a.e ? (filasE(p) ? "Queda con las mismas filas y alturas, y se abren Volumen, Grada y Visual y comodidad." : "Sus filas no son paralelas: se edita la planta y el volumen. Para la isóptica, después pasala a arco o rectángulo.") : "Pasa a editarse como cualquier otra pieza: planta, volumen y posición."} Mientras tanto está fija, para no correrla sin querer.</p>` : ""}<p class="s">Existente${a.b ? ", " + esc(BI[a.b]) : ""}. ${nom(lp(p))}.</p><p class="g">${n2(p.m)} m²</p>${a.mt ? `<p class="s">El texto del CAD dice ${n2(a.mt)} m². Vale el contorno.</p>` : ""}<div>${pubTx(p)}</div><p class="s">${o.sx ? "Sin lugar en el programa: se suma aparte." : `Cuenta para ${esc(o.n)}: ${n0.format(puesto(p.e))} de ${n0.format(o.m)} m².`}</p>${
      ed
        ? acc("as", "Asignación", esc(o.n), panelAs(p)) +
          `<div class="fila"><button id="exZ">Acercar</button><button id="exB">Ver ${esc(BI[a.b] || "bloque")}</button></div><button id="exV">Devolver</button>`
        : ""
    }`
    $("fX").onclick = () => elegir(null)
    if (!ed) return
    $("ficha").querySelectorAll("[data-ac]").forEach((b) => (b.onclick = () => ((ab = ab === b.dataset.ac ? null : b.dataset.ac), ficha())))
    if ($("fAs")) $("fAs").onchange = (e) => reasigna([p.k], e.target.value)
    $("exZ").onclick = () => acercarP(p)
    $("exB").onclick = () => elegirS("x" + a.b)
    $("exV").onclick = () => {
      marca()
      devolver(p)
    }
    $("exD").onclick = () => adaptaE(p)
  }
  function adaptaE(p) {
    const a = AM[p.am]
    if (!a) return
    marca()
    p.pts = a.q.map((q) => [...q])
    p.de = a.n
    p.db = a.b
    if (a.e && filasE(p)) {
      delete p.am
      p.dz = +(a.z - cota(lp(p))).toFixed(3)
      gradaE(p, a.e)
    } else if (a.e) {
      // grada: losa con la pendiente media, apoyada en la primera fila
      const s = [...a.e].sort((x, y) => x[2] - y[2]),
        ce = (r) => r.reduce((t, q) => [t[0] + q[0] / r.length, t[1] + q[1] / r.length], [0, 0]),
        z = s.map((x) => x[2]),
        b = ce(s.filter((x) => x[2] <= z[0] + 0.01).flatMap((x) => x[0])),
        c = ce(s.filter((x) => x[2] >= z[z.length - 1] - 0.01).flatMap((x) => x[0])),
        L = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1
      // se ve igual que antes de adaptarla; la losa lisa de abajo vale si después se le cambia el volumen
      p.v = { t: "l", j: 1, h: 0.3, a: +((Math.atan2(z[z.length - 1] - z[0], L) * 180) / PI).toFixed(2), d: +((Math.atan2(c[1] - b[1], c[0] - b[0]) * 180) / PI).toFixed(2) }
      p.dz = +(a.z + z[0] - cota(lp(p))).toFixed(3)
      p.ep = { i: a.i, s: [1, 1], o: [0, 0], v: JSON.stringify(p.v) }
    } else {
      const y = a.a || [a.e[0][1], a.e[0][2]]
      p.v = { t: "r", h: +(y[1] - y[0]).toFixed(3) }
      p.dz = +(a.z + y[0] - cota(lp(p))).toFixed(3)
    }
    delete p.am
    delete p.fu
    ab = p.gr ? "gr" : "vo"
    cambio()
    ficha()
    avisar("Ya se edita como las demás. Lo existente sigue abajo, en su bloque.")
  }
  // filas de una grada de los CAD, si son paralelas: hacia dónde suben (k cuartos de vuelta), dónde empieza cada una y su altura.
  // Las franjas de menos de 20 cm en las puntas son restos del borde: se suman a la fila de al lado
  function filasE(p, e) {
    const a = p.am ? AM[p.am] : amD(p),
      q = p.am ? a && a.q : p.pts
    e = e || (a && a.e)
    if (!e || !q || !rectoG(q)) return null
    const b = caja(q)
    for (let k = 0; k < 4; k++) {
      const u = [[1, 0], [0, 1], [-1, 0], [0, -1]][k],
        M = new Map()
      for (const [r, , z] of e) {
        const s = r.map((m) => m[0] * u[0] + m[1] * u[1]),
          c = Math.round(z * 100),
          v = M.get(c) || [1e9, -1e9, z]
        M.set(c, [Math.min(v[0], ...s), Math.max(v[1], ...s), z])
      }
      const l = [...M.values()].sort((x, y) => x[2] - y[2])
      if (l.length < 2 || l.some((x, i) => i && Math.abs(x[0] - l[i - 1][1]) > 0.05)) continue
      const x0 = Math.min(b[0] * u[0] + b[1] * u[1], b[2] * u[0] + b[3] * u[1]),
        D = k % 2 ? b[3] - b[1] : b[2] - b[0],
        s = l.map((x, i) => (i ? x[0] - x0 : 0))
      if (s[1] < 0.2 && l.length > 2) l.shift(), s.shift(), (s[0] = 0)
      if (D - s[s.length - 1] < 0.2 && l.length > 2) l.pop(), s.pop()
      return { k, D, s, z: l.map((x) => x[2]) }
    }
    return null
  }
  // pasa la pieza a una grada con filas que se ve igual: cada fila con su huella y su altura
  function gradaE(p, e) {
    const f = filasE(p, e)
    if (!f) return
    const n = f.s.length,
      hs = f.s.map((x, i) => r4((i < n - 1 ? f.s[i + 1] : f.D) - x)),
      h = [...hs].sort((x, y) => x - y)[n >> 1],
      cs = f.z.map((z, i) => (i ? r4(z - f.z[i - 1]) : 0)),
      cm = (f.z[n - 1] - f.z[0]) / (n - 1),
      // si solo difieren por el redondeo del CAD, es una sola contrahuella
      par = cs.every((c, i) => !i || Math.abs(c - cm) < 0.015),
      a = Math.atan(cm / h),
      pa = /popular|visitante|hinchada/i.test(p.de || "")
    p.v = { t: "l", j: 1, h: +(ESB * Math.cos(a)).toFixed(3), a: +((a * 180) / PI).toFixed(4), d: [0, 90, 180, -90][f.k] }
    p.dz = +((p.dz || 0) + f.z[0]).toFixed(3)
    // los pasillos no están marcados en los CAD: arranca sin ellos, para no cambiar los m²
    p.gr = { f: 1, h, hs, ...(par ? {} : { cs }), ps: { no: 1 }, ...(pa ? { pa: 1 } : {}) }
    delete p.ep
    const b = caja(p.pts),
      w = b[2] - b[0],
      t = b[3] - b[1]
    // si es un rectángulo, pasa a la forma Rectángulo y se estira como cualquiera
    if (Math.abs(area(p.pts) - w * t) < 0.002 * w * t) {
      const c = rot([p.x + (b[0] + b[2]) / 2, p.y + (b[1] + b[3]) / 2], [p.x, p.y], p.g)
      p.x = c[0]
      p.y = c[1]
      p.f = "r"
      p.w = w / t
      delete p.pts
    } else centrar(p)
  }
  const ficha9 = ficha
  ficha = function () {
    const p = typeof sel === "number" && !ms.size && !si && !pa && !xb ? pz(sel) : null
    if (!p || !p.am) return ficha9()
    document.body.classList.remove("fe")
    $("ficha").hidden = false
    document.body.classList.add("fi")
    document.body.classList.toggle("fd", !"AT".includes(pest))
    fichaE(p)
  }
  // volumen: un prisma, o una fila por escalón
  const enRe = (a, m, p) => {
      const q = rot(m, [p.x, p.y], -p.g)
      return [q[0] - p.x, q[1] - p.y]
    },
    perfil9 = perfil
  // una grada adaptada conserva los escalones del CAD (p.ep) hasta que se le cambia el volumen:
  // i ambiente, s escala y o corrimiento de sus filas dentro de la pieza, v volumen con el que se adaptó
  const epC = new Map()
  const conEp = (p) => !!(p.ep && p.f === "g" && p.pts && AM[p.ep.i] && AM[p.ep.i].e && p.ep.v === JSON.stringify(p.v) && !p.gr && !p.vs)
  amD = (p) => {
    if (p.am) return AM[p.am]
    if (!conEp(p)) return null
    const k = JSON.stringify([p.ep, p.pts, p.x, p.y, p.g])
    if (epC.has(k)) return epC.get(k)
    if (epC.size > 300) {
      for (const a of epC.values()) delete geoE[a.i], delete fonG[a.i], delete conG[a.i]
      epC.clear()
    }
    const o = AM[p.ep.i],
      [sx, sy] = p.ep.s,
      [ox, oy] = p.ep.o,
      C = window.ClipperLib,
      K = 1000,
      B = o.e.map(([r, , z]) => [r.map((q) => [q[0] * sx + ox, q[1] * sy + oy]), z])
    let e = B.map(([r, z]) => [r, z - 1, z])
    const cj = (l) => l.map((q) => q.map((v) => v.toFixed(2)).join()).join(";"),
      igual = cj(p.pts) === cj(o.q.map((q) => [q[0] * sx + ox, q[1] * sy + oy]))
    if (C && !igual) {
      const ida = (r) => { const q = r.map((v) => ({ X: Math.round(v[0] * K), Y: Math.round(v[1] * K) })); return C.Clipper.Orientation(q) ? q : q.reverse() },
        vt = (q) => q.map((v) => [v.X / K, v.Y / K]),
        op = (t, a, b) => {
          const c = new C.Clipper(),
            r = new C.Paths()
          c.AddPaths(a, C.PolyType.ptSubject, true)
          c.AddPaths(b, C.PolyType.ptClip, true)
          c.Execute(C.ClipType[t], r, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
          return r.filter((q) => Math.abs(C.Clipper.Area(q)) > 2e4)
        },
        F = [ida(p.pts)]
      e = B.flatMap(([r, z]) => op("ctIntersection", [ida(r)], F).map((q) => [vt(q), z - 1, z]))
      // lo que la planta tiene de más sigue a la altura de la fila más cercana
      for (const q of op("ctDifference", F, B.map(([r]) => ida(r)))) {
        if (!C.Clipper.Orientation(q)) continue
        const u = vt(q),
          m = u.reduce((t, v) => [t[0] + v[0] / u.length, t[1] + v[1] / u.length], [0, 0])
        let d = 1e9,
          z = 0
        for (const [r, h] of B) { const t = disP(m, r); if (t < d) (d = t), (z = h) }
        e.push([u, z - 1, z])
      }
      if (!e.length) return null
    }
    const a = { i: "ep" + epC.size + "_" + Math.random().toString(36).slice(2, 7), b: "", x: p.x, y: p.y, g: p.g, z: 0, q: p.pts, e }
    const f = fonE(a)
    a.e = a.e.map((x, i) => [x[0], Math.min(...f[i].map((v) => v[0])), x[2]])
    epC.set(k, a)
    return a
  }
  // la planta se corrió o se estiró: las filas la siguen
  epT = (p, kx, ky, dx, dy) => {
    if (!p.ep) return
    p.ep = { ...p.ep, s: [p.ep.s[0] * kx, p.ep.s[1] * ky], o: [p.ep.o[0] * kx + dx, p.ep.o[1] * ky + dy] }
  }
  perfil = function (p, q) {
    const a = amD(p)
    // el campo de juego: la altura que se escribe es la de la cara de arriba
    if (!a && p.e === CANCHA) {
      const f = perfil9(p, q),
        h = f.v.h || 0.25
      return { ...f, lo: () => -h, hi: () => 0, a: 0, b: 0, mn: -h }
    }
    if (!a) return perfil9(p, q)
    const v = vlm(p)
    if (!a.e) return { v, L: 0, s: 0, mn: a.a[0], lo: () => a.a[0], hi: () => a.a[1], a: a.a[1], b: a.a[1] }
    const mn = Math.min(...a.e.map((x) => x[1])),
      mx = Math.max(...a.e.map((x) => x[2])),
      en = (m, n) => {
        const u = enRe(a, [m, n], p)
        return a.e.find((x) => dentro(u, x[0]))
      }
    return { v, L: 0, s: 0, mn, lo: (m, n) => (en(m, n) || [0, mn])[1], hi: (m, n) => (en(m, n) || [0, 0, mx])[2], a: mx, b: mx }
  }
  // ---------- cara de abajo de las gradas: un plano inclinado que pasa a ESB por debajo de cada rincón, no un escalón por fila
  const ESB = 0.15,
    fonG = {}
  const disP = (p, r) => {
    let d = 1e9
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        x = b[0] - a[0],
        y = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)))
      d = Math.min(d, Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]))
    }
    return d
  }
  // por cada franja, en cada vértice: [altura de abajo, si es un extremo de la grada]
  function fonE(a) {
    if (fonG[a.i]) return fonG[a.i]
    const zs = [...new Set(a.e.map((x) => x[2]))].sort((x, y) => x - y),
      df = zs.slice(1).map((z, i) => z - zs[i]).sort((x, y) => x - y),
      h = df[df.length >> 1] || 0,
      de = (z, q) => (z == null ? null : Math.min(...a.e.filter((x) => x[2] === z).map((x) => disP(q, x[0]))))
    return (fonG[a.i] = a.e.map(([r, , z]) => {
      const i = zs.indexOf(z)
      let b = r.map((q) => de(zs[i - 1], q)),
        s = r.map((q) => de(zs[i + 1], q))
      // sin fila pegada de ese lado, es un borde
      if (b[0] == null || Math.min(...b) > 0.1) b = null
      if (s[0] == null || Math.min(...s) > 0.1) s = null
      const mb = b && Math.max(...b),
        ms = s && Math.max(...s),
        z0 = b && z - zs[i - 1] < 1.7 * h ? zs[i - 1] : z - h
      return r.map((_, k) => {
        const f = b && s ? b[k] / (b[k] + s[k] || 1) : s ? 1 - s[k] / (ms || 1) : b ? b[k] / (mb || 1) : 0.5
        return [z0 + (z - z0) * f - ESB, (!b && f < 0.1) || (!s && f > 0.9)]
      })
    }))
  }
  // triángulos de la cara de abajo, mirando hacia abajo. En una franja larga se cose el borde bajo con el alto:
  // un triángulo entre puntos lejanos de un mismo arco la dejaría ondulada
  const arS = (q) => q.reduce((t, u, j) => { const k = q[(j + 1) % q.length]; return t + u[0] * k[1] - k[0] * u[1] }, 0)
  // triángulos de un contorno, todos mirando hacia abajo
  function trP(q) {
    const l = T.ShapeUtils.triangulateShape(q.map((p) => new T.Vector2(p[0], p[1])), []),
      a = l.reduce((t, [a, b, c]) => t + arS([q[a], q[b], q[c]]), 0)
    return a > 0 ? l : l.map(([a, b, c]) => [a, c, b])
  }
  function trF(q, z) {
    const n = q.length,
      o = [],
      su = arS(q) > 0,
      pon = (a, b, c) => o.push(su ? [a, b, c] : [a, c, b]),
      m = (Math.min(...z) + Math.max(...z)) / 2,
      al = z.map((v) => v > m),
      cam = al.filter((v, i) => v !== al[(i + 1) % n]).length
    if (n > 10 && cam === 2) {
      const i0 = al.findIndex((v, i) => !v && al[(i + n - 1) % n]),
        R = [...Array(n).keys()].map((i) => (i + i0) % n),
        B = R.filter((i) => !al[i]),
        A = R.filter((i) => al[i]).reverse(),
        L = (C) => {
          const l = [0]
          for (let i = 1; i < C.length; i++) l.push(l[i - 1] + Math.hypot(q[C[i]][0] - q[C[i - 1]][0], q[C[i]][1] - q[C[i - 1]][1]))
          return l.map((v) => v / (l[l.length - 1] || 1))
        },
        lb = L(B),
        la = L(A)
      let i = 0,
        j = 0
      while (i < B.length - 1 || j < A.length - 1)
        if (j === A.length - 1 || (i < B.length - 1 && lb[i + 1] <= la[j + 1])) pon(B[i], B[i + 1], A[j]), i++
        else pon(B[i], A[j + 1], A[j]), j++
      return o
    }
    return trP(q)
  }
  // el bloque entero, con la misma cara de abajo que sus ambientes
  const geoBF = geoB,
    fonB = {}
  geoB = function (b) {
    if (fonB[b]) return fonB[b]
    const o = geoBF(b),
      L = AML.filter((a) => a.b === b && a.e)
    fonB[b] = o
    // en los bloques calcados las paredes vienen al revés que las tapas: sin darlas vuelta, el corte no cierra
    if (mod(b).pl) {
      const q = o.g.attributes.position.array
      for (let i = 0; i < q.length; i += 9) {
        const ux = q[i + 3] - q[i],
          uz = q[i + 5] - q[i + 2],
          vx = q[i + 6] - q[i],
          vz = q[i + 8] - q[i + 2]
        if (Math.abs(ux * vz - uz * vx) > 1e-5) continue
        for (let k = 3; k < 6; k++) [q[i + k], q[i + k + 3]] = [q[i + k + 3], q[i + k]]
      }
      o.g.computeVertexNormals()
    }
    if (!L.length) return o
    // una fila suelta (pasillo o bandeja) viene unida a las demás: va con ellas
    {
      const t = new Set(L.flatMap((a) => a.e.map((x) => Math.round((a.z + x[2]) * 100) + "|" + Math.round((a.z + x[1]) * 100))))
      for (const a of AML) if (a.b === b && a.a && !a.e && t.has(Math.round((a.z + a.a[1]) * 100) + "|" + Math.round((a.z + a.a[0]) * 100))) L.push(a)
    }
    // las gradas del bloque se cambian por los mismos sólidos de sus ambientes, que ya tienen la cara de abajo plana
    const M = new Map(),
      c = (v) => Math.round(v * 10)
    for (const a of L) {
      const co = Math.cos(rad(a.g)),
        n = Math.sin(rad(a.g))
      for (const [r, z0, z1] of a.e || (a.h || [a.q]).map((q) => [q, ...a.a]))
        for (const q of r) {
          const e = [a.x + q[0] * co - q[1] * n, a.y + q[0] * n + q[1] * co, a.z + z0, a.z + z1, Math.round((a.z + z0) * 100) + "|" + Math.round((a.z + z1) * 100)],
            k = c(e[0]) + "," + c(e[1])
          M.has(k) ? M.get(k).push(e) : M.set(k, [e])
        }
    }
    const enRe2 = (a, m) => {
        const co = Math.cos(rad(a.g)),
          n = Math.sin(rad(a.g)),
          x = m[0] - a.x,
          y = m[1] - a.y
        return [x * co + y * n, -x * n + y * co]
      },
      q = o.g.attributes.position.array,
      me = new Map(),
      es = (x, y, z) => {
        const k = [x, y, z].map((v) => Math.round(v * 200)).join()
        if (me.has(k)) return me.get(k)
        // a qué filas puede pertenecer este vértice
        const r = new Set()
        for (let u = -1; u < 2; u++)
          for (let v = -1; v < 2; v++) for (const e of M.get(c(x) + u + "," + (c(z) + v)) || []) if (Math.hypot(e[0] - x, e[1] - z) < 0.09 && (Math.abs(e[2] - y) < 0.012 || Math.abs(e[3] - y) < 0.012)) r.add(e[4])
        me.set(k, r)
        return r
      },
      n = []
    for (let i = 0; i < q.length; i += 9) {
      const A = es(q[i], q[i + 1], q[i + 2]),
        B = A.size && es(q[i + 3], q[i + 4], q[i + 5]),
        D = B && B.size && es(q[i + 6], q[i + 7], q[i + 8])
      if (D && [...A].some((k) => B.has(k) && D.has(k))) {
        // una tapa es de la grada si su centro cae sobre una fila
        const pl = Math.abs(q[i + 1] - q[i + 4]) + Math.abs(q[i + 1] - q[i + 7]) < 0.01,
          m = [(q[i] + q[i + 3] + q[i + 6]) / 3, (q[i + 2] + q[i + 5] + q[i + 8]) / 3]
        if (!pl || L.some((a) => { const u = enRe2(a, m); return (a.e ? a.e.map((x) => x[0]) : a.h || [a.q]).some((r) => dentro(u, r) || disP(u, r) < 0.02) })) continue
      }
      for (let k = 0; k < 9; k++) n.push(q[i + k])
    }
    const pon = (l) => {
        const g = new T.BufferGeometry()
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(l), 3))
        return g
      },
      r0 = pon(n),
      E3 = new T.EdgesGeometry(r0, 25),
      l = [...E3.attributes.position.array]
    recBl(b, n, l)
    for (const a of L) {
      const m = baseE(null, a)
      m.v.forEach((v, i) => n.push(i % 3 === 1 ? v + a.z : v))
      m.l.forEach((v, i) => l.push(i % 3 === 1 ? v + a.z : v))
    }
    r0.dispose()
    E3.dispose()
    o.g.dispose()
    o.e.dispose()
    o.g = pon(n)
    o.g.setAttribute("uv", new T.BufferAttribute(new Float32Array(Array.from({ length: (n.length / 3) * 2 }, (_, i) => (i % 2 ? 0 : (n[(i / 2) * 3] + n[(i / 2) * 3 + 2] + n[(i / 2) * 3 + 1]) * 0.12))), 2))
    o.g.computeVertexNormals()
    o.e = pon(l)
    return o
  }
  // en el bloque los ambientes vienen unidos: cada triángulo se recorta con la grada que tiene arriba
  function recBl(b, n, l) {
    const M = AML.filter((a) => a.b === b && a.a && !a.e).map((a) => ({ a, B: bajosG(a), c: Math.cos(rad(a.g)), s: Math.sin(rad(a.g)) })).filter((m) => m.B.length)
    if (!M.length) return
    const o = []
    for (let i = 0; i < n.length; i += 9) {
      const t = n.slice(i, i + 9),
        x = (t[0] + t[3] + t[6]) / 3,
        y = (t[2] + t[5] + t[8]) / 3,
        zx = Math.max(t[1], t[4], t[7]),
        m = M.find(({ a, c, s }) => {
          if (zx > a.z + a.a[1] + 0.06) return false
          const u = [(x - a.x) * c + (y - a.y) * s, -(x - a.x) * s + (y - a.y) * c]
          return dentro(u, a.q) || disP(u, a.q) < 0.03
        })
      o.push(...(m ? m.B.reduce((q, g) => recorG(q, g, m.a.z + m.a.a[0] + 0.05), t) : t))
    }
    n.length = 0
    for (const v of o) n.push(v)
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(n), 3))
    const e = new T.EdgesGeometry(g, 25)
    l.length = 0
    for (const v of e.attributes.position.array) l.push(v)
    g.dispose()
    e.dispose()
  }
  const geoE = {}
  // gradas de filas parejas, con el plano que pasa por debajo de sus escalones: f da su altura en cada punto
  let bajL = null
  function bajosG(a) {
    bajL =
      bajL ||
      AML.filter((g) => g.e).flatMap((g) => {
        const q = filasE({ am: g.i })
        if (!q || q.s.length < 3) return []
        const n = q.s.length,
          m = (q.z[n - 1] - q.z[0]) / (q.s[n - 1] - q.s[0]),
          u = [[1, 0], [0, 1], [-1, 0], [0, -1]][q.k],
          b = caja(g.q),
          x0 = Math.min(b[0] * u[0] + b[1] * u[1], b[2] * u[0] + b[3] * u[1]),
          c = Math.min(...q.s.slice(1).map((s, i) => q.z[i] - m * s)) - ESB - 0.05,
          co = Math.cos(rad(g.g)),
          se = Math.sin(rad(g.g)),
          lo = (x, y) => [(x - g.x) * co + (y - g.y) * se, -(x - g.x) * se + (y - g.y) * co],
          s = (x, y) => lo(x, y).reduce((t, v, i) => t + v * u[i], -x0)
        return [{ g, D: q.D, s, f: (x, y) => g.z + c + m * s(x, y), en: (x, y) => dentro(lo(x, y), g.q) }]
      })
    const q = a.q.map((m) => { const c = Math.cos(rad(a.g)), n = Math.sin(rad(a.g)); return [a.x + m[0] * c - m[1] * n, a.y + m[0] * n + m[1] * c] }),
      z = a.z + a.a[1]
    if (/TORRE/.test(a.n)) return []
    // qué parte del ambiente queda debajo de la grada
    // (un pasillo puede salir por delante: ahí queda a nivel de piso)
    const bq = caja(q),
      pa = /BAJO PUJATO/.test(a.n),
      cub = (g) => {
        let d = 0,
          e = 0
        for (let i = 0; i < 100; i++) {
          const m = [bq[0] + ((bq[2] - bq[0]) * ((i % 10) + 0.5)) / 10, bq[1] + ((bq[3] - bq[1]) * (Math.floor(i / 10) + 0.5)) / 10]
          if (dentro(m, q)) d++, g.en(...m) && e++
        }
        return d ? e / d : 0
      }
    return bajL.filter((g) => q.some((m) => g.f(...m) < z - 0.02) && cub(g) >= (pa ? 0.2 : 0.5) && (pa || q.every((m) => g.s(...m) > -0.6)) && q.some((m) => g.f(...m) > a.z + a.a[0] + 0.3))
  }
  // corta los triángulos por el plano y baja lo que lo pasa. El volumen sigue cerrado: se mueven vértices, no se saca nada
  function recorG(v, g, z0) {
    const f = (p) => Math.max(z0, g.f(p[0], p[2])),
      o = [],
      parte = (L, d) =>
        L.flatMap((t) => {
          const k = t.map(d)
          if (k.every((x) => x <= 1e-4) || k.every((x) => x >= -1e-4)) return [t]
          const P1 = [],
            P2 = []
          for (let i = 0; i < 3; i++) {
            const a = t[i],
              b = t[(i + 1) % 3],
              x = k[i],
              y = k[(i + 1) % 3]
            if (x <= 0) P1.push(a)
            if (x >= 0) P2.push(a)
            if (x * y < 0) {
              const m = a.map((w, j) => w + ((b[j] - w) * x) / (x - y))
              P1.push(m)
              P2.push(m)
            }
          }
          return [P1, P2].flatMap((q) => q.slice(2).map((_, i) => [q[0], q[i + 1], q[i + 2]]))
        })
    for (let i = 0; i < v.length; i += 9) {
      let L = [[0, 3, 6].map((k) => [v[i + k], v[i + k + 1], v[i + k + 2]])]
      L = parte(L, (p) => g.f(p[0], p[2]) - z0)
      L = parte(L, (p) => p[1] - g.f(p[0], p[2]))
      for (const t of L) for (const p of t) o.push(p[0], Math.min(p[1], Math.max(f(p), Math.min(p[1], z0))), p[2])
    }
    return o
  }
  function baseE(p, a) {
    if (geoE[a.i]) return geoE[a.i]
    const c = Math.cos(rad(a.g)),
      n = Math.sin(rad(a.g)),
      w = (q) => [a.x + q[0] * c - q[1] * n, a.y + q[0] * n + q[1] * c],
      v = [],
      l = [],
      ab = [],
      an = (r, y) => r.forEach((q, i) => { const k = r[(i + 1) % r.length]; l.push(q[0], y, q[1], k[0], y, k[1]) }),
      pieza = (rs, z0, z1) => {
        const s = new T.Shape(rs[0].map((q) => new T.Vector2(q[0], q[1])))
        for (const h of rs.slice(1)) s.holes.push(new T.Path(h.map((q) => new T.Vector2(q[0], q[1]))))
        const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }),
          k = g.index ? g.toNonIndexed() : g,
          o = k.attributes.position
        for (let i = 0; i < o.count; i++) v.push(o.getX(i), o.getZ(i) > 0.5 ? z1 : z0, o.getY(i))
        g.dispose()
      }
    if (a.e)
      a.e.forEach(([r, , z1], i) => {
        const q = r.map(w),
          f = fonE(a)[i],
          zb = f.map((x) => x[0]),
          t = trF(q, zb),
          su = arS(q) > 0,
          P3 = (k, y) => v.push(q[k][0], y, q[k][1])
        for (const x of t) for (const k of x) P3(k, zb[k])
        for (const x of trP(q)) for (const k of [x[0], x[2], x[1]]) P3(k, z1)
        q.forEach((_, j) => {
          const k = (j + 1) % q.length,
            [A, B] = su ? [j, k] : [k, j]
          P3(B, zb[B]), P3(A, zb[A]), P3(A, z1)
          P3(B, zb[B]), P3(A, z1), P3(B, z1)
        })
        an(q, z1)
        q.forEach((u, j) => {
          const k = (j + 1) % q.length
          if (Math.abs(f[j][0] - f[k][0]) > 0.04 || (f[j][1] && f[k][1])) ab.push(u[0], f[j][0], u[1], q[k][0], f[k][0], q[k][1])
        })
      })
    else {
      const rs = (a.h || [a.q]).map((r) => r.map(w))
      pieza(rs, a.a[0], a.a[1])
      // debajo de una grada, el techo sigue su pendiente en vez de atravesarla
      const B = bajosG(a)
      if (B.length) {
        for (let i = 1; i < v.length; i += 3) v[i] += a.z
        const r = B.reduce((t, g) => recorG(t, g, a.z + a.a[0] + 0.05), v)
        for (let i = 1; i < r.length; i += 3) r[i] -= a.z
        const g = new T.BufferGeometry()
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(r), 3))
        const e = new T.EdgesGeometry(g, 20)
        g.dispose()
        return (geoE[a.i] = { v: new Float32Array(r), l: new Float32Array(e.attributes.position.array), ab })
      }
      for (const r of rs) {
        an(r, a.a[1])
        an(r, a.a[0])
        if (a.a[1] - a.a[0] > 0.5 && r.length < 24) r.forEach((q) => l.push(q[0], a.a[0], q[1], q[0], a.a[1], q[1]))
      }
    }
    return (geoE[a.i] = { v: new Float32Array(v), l: new Float32Array([...l, ...ab]), ab })
  }
  const masa9 = masa
  masa = function (p, y, col, op, d, on) {
    const a = amD(p)
    if (!a) return masa9(p, y, col, op, d, on)
    const b = baseE(p, a),
      sube = (u) => {
        const r = new Float32Array(u)
        for (let i = 1; i < r.length; i += 3) r[i] += y
        return new T.BufferAttribute(r, 3)
      },
      g = new T.BufferGeometry(),
      c = new T.Color(col).multiplyScalar(K3(0.76, 0.9))
    g.setAttribute("position", sube(b.v))
    g.computeVertexNormals()
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.28), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: !!on }))
    m.renderOrder = on ? -1 : 0
    m.userData = d
    gr.add(m)
    const e = new T.BufferGeometry()
    e.setAttribute("position", sube(b.l))
    gr.add(new T.LineSegments(e, new T.LineBasicMaterial({ color: on ? K3("#ffffff", "#141418") : col, transparent: true, opacity: on ? 1 : Math.min(1, op * 1.5) })))
  }
  // ===== estilo del modelo y del corte. UI.es: l líneas %, s tono de caras %, e escalones, c relleno, c2 relleno de lo existente,
  // g contorno (px), u unir, m color del relleno: "u" uno solo, "n" nuevo y existente, "s" por sector; n nombre del estilo; b modelo blanco de antes
  const ESP = {
      Estudio: { l: 30, s: 15, e: 1, c: "#565a66", g: 1.5, u: 1 },
      "Lleno negro": { l: 22, s: 0, e: 0, c: "#17181c", g: 0, u: 1 },
      Línea: { l: 34, s: 0, e: 0, c: "#ffffff", g: 3, u: 1 },
      Unión: { l: 24, s: 10, e: 0, c: "#e20613", g: 0, u: 1 },
      "Modelo blanco": { l: 70, s: 60, e: 1, c: "#3b3c43", g: 2.6, u: 1, b: 1, hu: 0 },
    },
    preE = (n) => ({ hu: 1, mu: 20, lo: 25, cu: 1, c3: "#17181c", ...ESP[n], m: "u", c2: "#b9bcc6", n }),
    eSt = () => {
      if (!UI.es) UI.es = preE("Estudio")
      // estilos guardados antes de que se pudiera ahuecar
      if (UI.es.hu == null) Object.assign(UI.es, { hu: UI.es.b ? 0 : 1, mu: 20, lo: 25, cu: 1, c3: "#17181c" })
      return UI.es
    },
    gri = (a, t) => {
      const v = Math.round(255 - ((255 - a) * t) / 100)
        .toString(16)
        .padStart(2, "0")
      return "#" + v + v + v
    },
    lnE = () => gri(20, eSt().l),
    fzE = () => gri(195, eSt().s),
    TIN = "#17181c"
  function nomEs() {
    const v = estiV()
    return v === false ? "Rayos X" : v === 2 ? "Color por programa" : (UI.es ? UI.es.n : "Estudio") || "Propio"
  }
  if (!UI.es) {
    eSt()
    if (!UI.mq) UI.mq = true
    guardaUI()
  }
  // ---------- lo cortado: se une lo que se toca y se cierran rendijas de hasta 4 cm
  const colC = (l) => {
    const s = eSt(),
      p = l.T === "m" && pz(l.k)
    if (s.m === "s" && p && !p.am) return hexC(colU(p.e))
    if (s.m === "s" && p) return E[p.e].sx ? s.c2 : hexC(colU(p.e))
    return s.m !== "u" && (l.T === "e" || (p && p.am)) ? s.c2 : s.c
  }
  function uneC() {
    const s = eSt(),
      o = [],
      g = new Map(),
      C = window.ClipperLib
    const HU = s.hu && C ? huecC(C) : null
    for (const l of capL) {
      if (l.te || l.e === "d") continue
      const c = colC(l)
      if (!s.u || !C) {
        o.push({ c, r: HU ? HU.de(rellena(l.ls)) : rellena(l.ls), ab: l.ls.filter((q) => !q.z) })
        continue
      }
      if (!g.has(c)) g.set(c, [])
      g.get(c).push(l)
    }
    const K = 1000,
      ida = (r, sg) => {
        const q = r.map((p) => ({ X: Math.round(p[0] * K), Y: Math.round(p[1] * K) }))
        if (C.Clipper.Orientation(q) !== sg) q.reverse()
        return q
      },
      vta = (q) => q.map((p) => [p.X / K, p.Y / K])
    for (const [c, l] of g) {
      const P9 = l.flatMap((x) => (HU ? HU.de(rellena(x.ls)) : rellena(x.ls)).flatMap((r) => [ida(r.c, true), ...r.h.map((h) => ida(h, false))]))
      if (!P9.length) continue
      const k = new C.Clipper()
      let u = new C.Paths()
      k.AddPaths(P9, C.PolyType.ptSubject, true)
      k.Execute(C.ClipType.ctUnion, u, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
      for (const d of [20, -20]) {
        const f = new C.ClipperOffset(4, 1),
          n = new C.Paths()
        f.AddPaths(u, C.JoinType.jtMiter, C.EndType.etClosedPolygon)
        f.Execute(n, d)
        u = n
      }
      const t = new C.PolyTree(),
        k2 = new C.Clipper()
      k2.AddPaths(C.Clipper.CleanPolygons(u, 3), C.PolyType.ptSubject, true)
      k2.Execute(C.ClipType.ctUnion, t, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
      o.push({ c, r: C.JS.PolyTreeToExPolygons(t).map((x) => ({ c: vta(x.outer), h: x.holes.map(vta) })), ab: [] })
    }
    // lo existente va debajo de lo nuevo
    return o.sort((a, b) => (b.c === s.c2) - (a.c === s.c2))
  }
  // espacios: quedan los muros, la losa de piso (hacia abajo) y la de arriba. Lo demás, vacío
  function huecC(C) {
    const s = eSt(),
      K = 1000,
      mu = (s.mu / 100) * K,
      lo = (s.lo / 100) * K,
      T0 = C.PolyType,
      op = (t, a, b) => {
        const k = new C.Clipper(),
          o = new C.Paths()
        if (a.length) k.AddPaths(a, T0.ptSubject, true)
        if (b && b.length) k.AddPaths(b, T0.ptClip, true)
        k.Execute(C.ClipType[t], o, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
        return o
      },
      ida = (r, sg) => {
        const q = r.map((p) => ({ X: Math.round(p[0] * K), Y: Math.round(p[1] * K) }))
        if (C.Clipper.Orientation(q) !== sg) q.reverse()
        return q
      },
      mv = (P9, x, y) => P9.map((r) => r.map((p) => ({ X: p.X + x, Y: p.Y + y }))),
      cam = (r) => [ida(r.c, true), ...r.h.map((h) => ida(h, false))],
      // es un espacio si es alto, ancho y no una losa inclinada ni una grada
      esp = (r) => {
        const x = r.c.map((p) => p[0]),
          y = r.c.map((p) => p[1]),
          w = Math.max(...x) - Math.min(...x),
          h = Math.max(...y) - Math.min(...y),
          a = Math.abs(r.c.reduce((t, p, i) => { const q = r.c[(i + 1) % r.c.length]; return t + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
        return h > 1.8 && w > 0.6 && a / (w * h) > 0.55
      }
    const E9 = capL.filter((l) => !l.te && l.e !== "d" && !(l.T === "m" && !pz(l.k))).flatMap((l) => rellena(l.ls).filter(esp).map(cam)),
      U = op("ctUnion", E9.flat())
    // muro entero contra el exterior, medio de cada lado entre dos espacios
    const Ui = mu ? op("ctIntersection", mv(U, mu, 0), mv(U, -mu, 0)) : U,
      vac = E9.map((e) => {
        let v = mu ? op("ctIntersection", mv(e, mu / 2, 0), mv(e, -mu / 2, 0)) : e
        v = op("ctIntersection", v, Ui)
        if (lo) {
          const t = op("ctIntersection", v, mv(e, 0, -lo))
          // sin cubierta: arriba de todo queda abierto
          v = s.cu ? t : op("ctUnion", t, op("ctDifference", v, mv(U, 0, -lo)))
        }
        return v
      }),
      V = op("ctUnion", vac.flat())
    const tree = (P9) => {
      const t = new C.PolyTree(),
        k = new C.Clipper()
      if (!P9.length) return []
      k.AddPaths(P9, T0.ptSubject, true)
      k.Execute(C.ClipType.ctUnion, t, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
      const vt = (q) => q.map((p) => [p.X / K, p.Y / K])
      return C.JS.PolyTreeToExPolygons(t).map((x) => ({ c: vt(x.outer), h: x.holes.map(vt) }))
    }
    return {
      de: (rs) =>
        rs.flatMap((r) => {
          if (!esp(r)) return [r]
          const e = cam(r)
          return tree(op("ctUnion", op("ctDifference", e, V), lo ? op("ctDifference", op("ctDifference", mv(e, 0, -lo), e), V) : []))
        }),
    }
  }
  // un contorno con huecos como un solo anillo, para los formatos que no los admiten
  const llaC = (r) => {
    let a = [...r.c]
    for (const h of r.h) {
      let b = [1e9]
      a.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j] }))
      a = [...a.slice(0, b[1] + 1), ...h.slice(b[2]), ...h.slice(0, b[2] + 1), ...a.slice(b[1])]
    }
    return a
  }
  // contorno de lo elegido: uno solo, no uno por escalón
  selC = (l) => {
    const C = window.ClipperLib
    if (!C || l.ls.length < 2) return l.ls
    const K = 1000
    let u = l.ls.filter((q) => q.z).map((q) => { const r = q.c.map((p) => ({ X: Math.round(p[0] * K), Y: Math.round(p[1] * K) })); return C.Clipper.Orientation(r) ? r : r.reverse() })
    for (const d of [20, -20]) {
      const f = new C.ClipperOffset(4, 1),
        n = new C.Paths()
      f.AddPaths(C.Clipper.SimplifyPolygons(u, C.PolyFillType.pftNonZero), C.JoinType.jtMiter, C.EndType.etClosedPolygon)
      f.Execute(n, d)
      u = n
    }
    return [...u.map((q) => ({ c: q.map((p) => [p.X / K, p.Y / K]), z: 1 })), ...l.ls.filter((q) => !q.z)]
  }
  armaCU = () => {
    capU = maqA() ? uneC() : null
    if (!capU) return
    for (const m of gr.children) {
      const d = m.userData || {},
        l = d.tapa && capL.find((x) => x.k === (d.p || d.y || d.x))
      if (l && !l.te && l.e !== "d") m.material.visible = false
    }
    for (const u of capU) tapaC(u.r, u.c, { co: 1 }, cx)
  }
  pintaCU = (pt) => {
    const s = eSt()
    return capU
      .map((u) => {
        const d = (q, z) => "M" + q.map(pt).join("L") + (z ? "Z" : ""),
          w = s.g ? `stroke="${TIN}" stroke-width="${s.g}" stroke-linejoin="round"` : ""
        return `<path d="${u.r.flatMap((r) => [d(r.c, 1), ...r.h.map((h) => d(h, 1))]).join("")}" fill="${u.c}" fill-rule="evenodd" ${w}/>${u.ab.length ? `<path d="${u.ab.map((q) => d(q.c)).join("")}" fill="none" stroke="${TIN}" stroke-width="${s.g || 1}"/>` : ""}`
      })
      .join("")
  }
  // ---------- gradas lisas: sin una línea por escalón, solo el contorno de cada tramo
  const altB = {},
    lisB = {},
    conG = {}
  const escB = (b) => {
      if (altB[b]) return altB[b]
      const s = new Set()
      for (const a of AML) if (a.b === b && a.e) for (const x of a.e) for (const z of [x[1], x[2]]) s.add(Math.round((a.z + z) * 100))
      return (altB[b] = s)
    },
    enEs = (s, y) => s.has(Math.round(y * 100)),
    // contorno de un tramo, pegado a la grada: el borde de cada fila que no toca otra fila, y el salto entre una y la siguiente
    conE9 = (a) => {
      if (conG[a.i]) return conG[a.i]
      const c = Math.cos(rad(a.g)),
        n = Math.sin(rad(a.g)),
        w = (q) => [a.x + q[0] * c - q[1] * n, a.y + q[0] * n + q[1] * c],
        o = [],
        V = [],
        cj = a.e.map(([r]) => [Math.min(...r.map((q) => q[0])) - 0.1, Math.min(...r.map((q) => q[1])) - 0.1, Math.max(...r.map((q) => q[0])) + 0.1, Math.max(...r.map((q) => q[1])) + 0.1]),
        pon = (q, z) => {
          const v = V.find((x) => Math.abs(x[0][0] - q[0]) < 0.03 && Math.abs(x[0][1] - q[1]) < 0.03)
          v ? v[1].push(z) : V.push([q, [z]])
        }
      a.e.forEach(([r, , z], i) =>
        r.forEach((p, j) => {
          const q = r[(j + 1) % r.length],
            m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
          if (a.e.some(([s], k) => k !== i && m[0] > cj[k][0] && m[0] < cj[k][2] && m[1] > cj[k][1] && m[1] < cj[k][3] && (dentro(m, s) || disP(m, s) < 0.03))) return
          const A = w(p),
            B = w(q)
          o.push(A[0], z, A[1], B[0], z, B[1])
          pon(p, z)
          pon(q, z)
        }),
      )
      for (const [q, z] of V) {
        const b = Math.min(...z),
          t = Math.max(...z),
          A = w(q)
        if (t - b > 0.02) o.push(A[0], b, A[1], A[0], t, A[1])
      }
      return (conG[a.i] = o)
    }
  // bordes de un bloque existente sin sus escalones
  function bordeL(b, l, e) {
    const k = b + "|" + l + "|" + ptK
    if (lisB[k]) return lisB[k]
    const s = escB(b),
      a = e.attributes.position.array,
      o = []
    for (let i = 0; i < a.length; i += 6) if (!(enEs(s, a[i + 1]) && enEs(s, a[i + 4]))) for (let j = 0; j < 6; j++) o.push(a[i + j])
    for (const x of AML)
      if (x.b === b && x.e && x.l === l) {
        const r = conE9(x)
        for (let i = 0; i < r.length; i++) o.push(i % 3 === 1 ? r[i] + x.z + 0.02 : r[i])
      }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(o), 3))
    return (lisB[k] = g)
  }
  sinEs = (d) => {
    if (!maqA() || eSt().e) return null
    if (d.x) {
      const s = escB(d.x)
      return s.size ? (y0, y1) => enEs(s, y0) && enEs(s, y1) : null
    }
    const p = d.p && pz(d.p),
      a = p && amD(p)
    if (a && a.e) {
      const z = alt(lp(p)) + dzP(p) + (cA() ? 0 : zEx),
        s = new Set(a.e.flatMap((x) => [x[1], x[2]]).map((v) => Math.round((z + v) * 100)))
      return (y0, y1) => enEs(s, y0) && enEs(s, y1)
    }
    if (p && p.gr && tbF(p)) {
      const z = alt(lp(p)) + dzP(p) + (cA() ? 0 : zEx),
        s = new Set(tbFilas(p).R.map((r) => Math.round((z + r.z) * 100)))
      return (y0, y1) => enEs(s, y0) && enEs(s, y1)
    }
    return null
  }
  // líneas de lo calcado para exportar y para las láminas: las mismas que se ven
  edV = (m, sE) => {
    const d = m.userData
    if (d.x) {
      const q = partesB(d.x).find((v) => v.l === (d.l || 0))
      return q && escB(d.x).size ? [(sE ? bordeL(d.x, q.l, q.e) : q.e).clone(), 1] : null
    }
    const p = d.p && pz(d.p),
      a = p && amD(p)
    if (!a || !a.e) return null
    const y = alt(lp(p)) + dzP(p) + (cA() ? 0 : zEx),
      g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(new Float32Array([...(sE ? [...conE9(a), ...baseE(p, a).ab] : baseE(p, a).l)].map((v, j) => (j % 3 === 1 ? v + y : v))), 3))
    return [g, 1]
  }
  const maqE = maqueta
  maqueta = function () {
    maqE()
    if (!maqA() || !gr || !esce || !esce.userData.l) return
    const s = eSt(),
      ln = lnE(),
      fz = fzE(),
      pl2 = enC() && vm === "2",
      cp = (cA() && cx && cx.pl) || null,
      { nv } = gr.userData
    let ant = {}
    const nue = []
    gr.children.forEach((m, i) => {
      const d = m.userData || {},
        M = m.material
      if (!M || m.isSprite || d.co) return
      if (i < nv) return M.color.set(gri(20, s.l * 0.8))
      if (d.tapa) {
        const l = capL.find((x) => x.k === (d.p || d.y || d.x))
        if (l && !l.te && l.e !== "d" && !l.s) M.color.set(colC(l))
        return
      }
      if (!m.isMesh) {
        if (!m.visible) return
        if (M.color.getHexString() === "e20613") return
        M.color.set(ln)
        M.opacity = 1
        if (!s.e && m.isLineSegments) {
          const p = ant.p && pz(ant.p),
            a = p && amD(p)
          let g = null
          if (ant.x && escB(ant.x).size) g = bordeL(ant.x, ant.l, m.geometry)
          else if (a && a.e) {
            const y = alt(lp(p)) + dzP(p) + (cA() ? 0 : zEx) + 0.02
            g = new T.BufferGeometry()
            g.setAttribute("position", new T.BufferAttribute(new Float32Array([...conE9(a), ...baseE(p, a).ab].map((v, j) => (j % 3 === 1 ? v + y : v))), 3))
          } else if (!(p && p.gr && tbF(p))) return
          m.visible = false
          if (g) {
            const n = new T.LineSegments(g, M.clone())
            n.position.copy(m.position)
            n.userData = { fijo: ant.x ? 1 : 0 }
            if (cp) n.material.clippingPlanes = cp
            nue.push(n)
          }
        }
        return
      }
      if (!d.p && !d.y && !d.x) return
      ant = d
      if (!m.visible) return
      const el = d.p === sel || d.y === si || xb === d.x || ms.has(d.p || d.y || d.x)
      if (!el && !(d.x && est(d.x) === "d") && estiV() !== 2 && !s.b) M.color.set(fz)
      // en el corte 2D las caras van planas, todas del mismo tono
      if (pl2 && !s.b) {
        m.material = new T.MeshBasicMaterial({ color: M.color, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3, clippingPlanes: cp, fog: false })
        M.dispose()
      }
    })
    nue.forEach((n) => gr.add(n))
    // menos tono, menos diferencia entre caras
    if (!s.b && sol) {
      const k = 0.25 + (0.75 * s.s) / 100
      for (const x of esce.children) if (x.isAmbientLight) x.intensity = 1 - (1 - x.intensity) * k
      sol.intensity *= k
    }
    // el límite de la manzana, último en entrar, acompaña las líneas
    if (R3) R3.shadowMap.needsUpdate = true
  }
  // ---------- panel: con un toque se elige; lo demás es opcional
  const caE = document.createElement("div")
  caE.id = "esP"
  $("sB").hidden = true
  $("sB").parentNode.prepend(caE)
  let esR = 0
  const aplE = (r) => {
    guardaUI()
    if (!esR)
      esR = requestAnimationFrame(() => {
        esR = 0
        if (estiV() === false || (r && estiV() !== 2)) cv == null && t3 === "p" ? (UI.mqp = true) : (UI.mq = true)
        esK = null
        arma3()
        pintQ()
        lisE3()
        panE()
      })
  }
  const SWA = [
    ["Gris oscuro", "#565a66"],
    ["Gris claro", "#b9bcc6"],
    ["Negro", "#17181c"],
    ["Blanco", "#ffffff"],
    ["Rojo Unión", "#e20613"],
  ]
  let esF = ""
  function panE() {
    const s = eSt(),
      v = estiV(),
      co = cv != null,
      F = [v, co, s.m, s.n, s.hu, hayL()].join()
    const re = (i, t) => $(i) && ($(i).textContent = t)
    if (F !== esF || !caE.firstChild) {
      esF = F
      const foco = caE.contains(document.activeElement) ? document.activeElement.id : ""
      caE.innerHTML =
        `<div class="esG" role="group" aria-label="Estilos">${Object.keys(ESP)
          .map((n) => `<button data-en="${n}" class="${v === true && s.n === n ? "on" : ""}" aria-pressed="${v === true && s.n === n}"><svg viewBox="0 0 40 22" aria-hidden="true"><path d="M1 21V3H39V21Z" fill="${gri(195, ESP[n].s)}" stroke="${gri(20, ESP[n].l)}"/><path d="M6 6H13V9H19V12H25V15H32V21H26L6 10Z" fill="${ESP[n].c}" ${ESP[n].g ? `stroke="${TIN}" stroke-width="${ESP[n].g * 0.6}"` : ""}/></svg>${n}</button>`)
          .join("")}</div>` +
        (v === false
          ? ""
          : `<h4>Modelo</h4><label for="esl">Líneas<input type="range" id="esl" min="0" max="100" step="1"><output id="eslo"></output></label>${v === 2 ? "" : '<label for="ess">Tono de caras<input type="range" id="ess" min="0" max="100" step="1"><output id="esso"></output></label>'}<label for="ese" class="esC">Escalones de las gradas<input type="checkbox" role="switch" id="ese"></label>` +
            (co
              ? `<h4>Corte</h4><label for="esm">Color<select id="esm"><option value="u">Uno solo</option><option value="n">Existente y nuevo</option><option value="s">Por sector</option></select></label>${s.m === "s" ? "" : swE("c", s.m === "n" ? "Nuevo" : "Relleno")}${s.m === "u" ? "" : swE("c2", "Existente")}<label for="esg">Contorno<input type="range" id="esg" min="0" max="4" step="0.5"><output id="esgo"></output></label><label for="esu" class="esC">Unir lo cortado<input type="checkbox" role="switch" id="esu"></label><h4>Espacios en el corte</h4><label for="esh" class="esC">Ver vacíos, con muros y losas<input type="checkbox" role="switch" id="esh"></label>${s.hu ? '<label for="esw">Muros<input type="range" id="esw" min="0" max="60" step="5"><output id="eswo"></output></label><label for="esz">Losas<input type="range" id="esz" min="0" max="60" step="5"><output id="eszo"></output></label><label for="esk" class="esC">Cubierta arriba de todo<input type="checkbox" role="switch" id="esk"></label>' : ""}${hayL() ? swE("c3", "Estructura") : ""}`
              : '<p class="s">El relleno y el contorno de lo cortado aparecen acá cuando estás en un corte.</p>'))
      caE.querySelectorAll("[data-en]").forEach(
        (b) =>
          (b.onclick = () => {
            UI.es = { ...preE(b.dataset.en), m: s.m, c2: s.c2, c3: s.c3, ...(b.dataset.en === "Modelo blanco" ? {} : { hu: s.hu, mu: s.mu, lo: s.lo, cu: s.cu }) }
            cv == null && t3 === "p" ? (UI.mqp = true) : (UI.mq = true)
            aplE(1)
          }),
      )
      const on = (i, k, f, ev) => {
        if ($(i))
          $(i)[ev || "oninput"] = (e) => {
            const o = eSt()
            o[k] = f(e.target)
            if (k === "s") delete o.b
            if (o.n && ESP[o.n] && k !== "m") o.n = ""
            aplE()
          }
      }
      on("esl", "l", (t) => +t.value)
      on("ess", "s", (t) => +t.value)
      on("esg", "g", (t) => +t.value)
      on("ese", "e", (t) => (t.checked ? 1 : 0), "onchange")
      on("esu", "u", (t) => (t.checked ? 1 : 0), "onchange")
      on("esw", "mu", (t) => +t.value)
      on("esz", "lo", (t) => +t.value)
      on("esh", "hu", (t) => (t.checked ? 1 : 0), "onchange")
      on("esk", "cu", (t) => (t.checked ? 1 : 0), "onchange")
      on("esm", "m", (t) => t.value, "onchange")
      for (const k of ["c", "c2", "c3"]) {
        caE.querySelectorAll(`[data-sw="${k}"]`).forEach(
          (b) =>
            (b.onclick = () => {
              const o = eSt()
              o[k] = b.dataset.c
              if (k === "c") o.n = ""
              aplE()
            }),
        )
        on("esi" + k, k, (t) => t.value)
      }
      if (foco && $(foco)) $(foco).focus()
    }
    for (const [i, k] of [["esl", "l"], ["ess", "s"], ["esg", "g"], ["esw", "mu"], ["esz", "lo"]]) if ($(i) && document.activeElement !== $(i)) $(i).value = s[k]
    re("eslo", s.l + " %")
    re("esso", s.s + " %")
    re("esgo", s.g ? String(s.g).replace(".", ",") : "sin")
    re("eswo", s.mu ? s.mu + " cm" : "sin")
    re("eszo", s.lo ? s.lo + " cm" : "sin")
    if ($("esh")) $("esh").checked = !!s.hu
    if ($("esk")) $("esk").checked = !!s.cu
    if ($("ese")) $("ese").checked = !!s.e
    if ($("esu")) $("esu").checked = !!s.u
    if ($("esm")) $("esm").value = s.m
    for (const k of ["c", "c2", "c3"]) {
      caE.querySelectorAll(`[data-sw="${k}"]`).forEach((b) => {
        const o = b.dataset.c === s[k]
        b.classList.toggle("on", o)
        b.ariaPressed = String(o)
      })
      if ($("esi" + k)) $("esi" + k).value = s[k]
    }
  }
  function swE(k, t) {
    return `<div class="esS" role="group" aria-label="${t}"><span>${t}</span>${SWA.map(([n, c]) => `<button data-sw="${k}" data-c="${c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join("")}<input type="color" id="esi${k}" aria-label="Otro color" title="Otro color"></div>`
  }
  const pinE = pinta
  pinta = function () {
    pinE()
    if (esc3) panE()
  }
  // una escena guarda su estilo; las anteriores se ven con el modelo blanco de antes
  const datE9 = datE
  datE = () => ({ ...datE9(), est: copE(eSt()) })
  function copE(o) {
    return JSON.parse(JSON.stringify(o))
  }
  const abreEE = abreE
  abreE = async function (k) {
    const e = ES3.find((x) => x.k === k)
    if (e) UI.es = e.est ? copE(e.est) : e.q ? preE("Modelo blanco") : eSt()
    await abreEE(k)
    panE()
  }
  // ===== estructura real de la Sur alta (dato "estructura", de los planos de Astori): losas, columnas y vigas
  // cada elemento es un perfil (y, z) que corre de x0 a x1, en coordenadas de los CAD
  const EST = (() => {
      try {
        return JSON.parse((WEB && window.CAU_DATOS.estructura) || "{}")
      } catch (e) {
        return {}
      }
    })(),
    hayL = () => !!(EST.e && EST.e.length),
    verL = () => hayL() && CA.los !== false && !CA.sd,
    // la base de la Sur baja se va si se demuele la Sur baja
    grL = (g) => est(g === "sb" ? "SUR-BAJA" : "SUR-ALTA") !== "d",
    aML = (x, y) => [x * EST.m[0] - y * EST.m[1] + EST.m[2], -(x * EST.m[1] + y * EST.m[0]) + EST.m[3]]
  let geL = null,
    capS = []
  function geoL() {
    if (geL) return geL
    geL = {}
    for (const g of ["sa", "sb"]) {
      const o = []
      for (const e of EST.e) {
        if (e.g !== g) continue
        const q = parE(e.p),
          n = q.length,
          [a, b] = e.x.map((x) => q.map(([y, z]) => { const w = aML(x, y); return [w[0], z, w[1]] })),
          ar = q.reduce((t, p, i) => t + p[0] * q[(i + 1) % n][1] - q[(i + 1) % n][0] * p[1], 0),
          tr = (x, y, z) => (ar > 0 ? o.push(...x, ...y, ...z) : o.push(...x, ...z, ...y))
        for (const t of T.ShapeUtils.triangulateShape(q.map((p) => new T.Vector2(p[0], p[1])), [])) {
          const [i, j, k] = ar > 0 ? t : t
          o.push(...a[i], ...a[k], ...a[j], ...b[i], ...b[j], ...b[k])
        }
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          tr(a[i], a[j], b[j])
          tr(a[i], b[j], b[i])
        }
      }
      const G3 = new T.BufferGeometry()
      G3.setAttribute("position", new T.BufferAttribute(new Float32Array(o), 3))
      G3.computeVertexNormals()
      geL[g] = { g: G3, e: new T.EdgesGeometry(G3, 25) }
    }
    return geL
  }
  // en el corte, cada elemento por su cuenta: así se lee dónde termina cada losa
  const gE1 = []
  function corL(P0) {
    const o = []
    EST.e.forEach((e, i) => {
      if (!grL(e.g)) return
      const ys = e.p.filter((_, j) => j % 2 === 0),
        c = [Math.min(...ys), Math.max(...ys)].flatMap((y) => e.x.map((x) => aCU(P0, ...aML(x, y))))
      if (Math.min(...c.map((q) => q[1])) > 0 || Math.max(...c.map((q) => q[1])) < 0) return
      if (!gE1[i]) {
        const s = EST.e, k = geL
        EST.e = [e]
        geL = null
        const r = geoL()[e.g]
        gE1[i] = r.g
        r.e.dispose()
        EST.e = s
        geL = k
      }
      const ls = cortaM(gE1[i], null, P0)
      if (ls.length) o.push({ e, ls })
    })
    return o
  }
  const arma3L = arma3
  arma3 = function () {
    arma3L()
    capS = []
    if (!esce || !gr || !verL()) return
    const G = geoL(),
      mq = maqA(),
      s = eSt(),
      cp = (cA() && cx && cx.pl) || null,
      pl = enC() && vm === "2"
    for (const g of ["sa", "sb"]) {
      if (!grL(g)) continue
      const c = mq ? gri(195, Math.min(100, s.s + 22)) : K3("#6a6d7a", "#b4b7c2"),
        o = { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3, clippingPlanes: cp, color: c },
        m = new T.Mesh(G[g].g, mq && !(pl && !s.b) ? new T.MeshLambertMaterial(o) : pl ? new T.MeshBasicMaterial({ ...o, fog: false }) : new T.MeshLambertMaterial(o)),
        l = new T.LineSegments(G[g].e, new T.LineBasicMaterial({ color: mq ? lnE() : K3("#c9ccd8", "#3b3d47"), clippingPlanes: cp }))
      m.castShadow = m.receiveShadow = mq
      m.userData = { co: 1, es: g, fijo: 1 }
      l.userData = { co: 1, es: g, fijo: 1 }
      gr.add(m, l)
    }
    if (cA()) {
      capS = corL(cx)
      for (const q of capS) {
        const r = rellena(q.ls)
        tapaC(r, s.c3 || TIN, { co: 1 }, cx)
      }
    }
    if (R3) R3.shadowMap.needsUpdate = true
    dib3()
  }
  const capaL = capaC
  capaC = function () {
    capaL()
    if (!enC() || !capS.length || !verL()) return
    const pt = (p) => pxC(p[0], p[1]).map((v) => v.toFixed(1)).join(" "),
      s = eSt()
    let h = "",
      t = ""
    const ya = []
    for (const { e, ls } of capS) {
      h += `<path d="${ls.map((q) => "M" + q.c.map(pt).join("L") + "Z").join("")}" fill="${e.g === "sb" ? "#8a8d99" : s.c3 || TIN}" stroke="${TIN}" stroke-width="${e.g === "sb" ? 1 : 0.6}"/>`
      if (e.t !== "l" || oc.z < 9) continue
      const q = ls.flatMap((l) => l.c),
        a = Math.min(...q.map((p) => p[0])),
        b = Math.max(...q.map((p) => p[0])),
        y = Math.max(...q.map((p) => p[1])),
        ab = e.g === "sb" ? 17 + (y - Math.min(...q.map((p) => p[1]))) * oc.z : -5
      if (b - a > 12 || b - a < 2) continue
      const p = pxC((a + b) / 2, y),
        x = e.g === "sb" ? "Base Sur baja (a verificar)" : "Losa " + sg(r2(y))
      if (ya.some((v) => Math.abs(v[0] - p[0]) < 90 && Math.abs(v[1] - p[1] - ab) < 15)) continue
      ya.push([p[0], p[1] + ab])
      if (UI.lt !== false) t += `<text x="${p[0].toFixed(1)}" y="${(p[1] + ab).toFixed(1)}" text-anchor="middle" font-size="12" fill="${TIN}" stroke="#fff" stroke-width="3" paint-order="stroke">${x}</text>`
    }
    const w = vm === "2" ? 'clip-path="url(#cc)"' : ""
    $("cs").insertAdjacentHTML("beforeend", `<g ${w} pointer-events="none">${h}${t}</g>`)
  }
  // planta: borde de las losas del nivel, con columnas
  const pinLo = pinta
  pinta = function () {
    pinLo()
    let g = $("loS")
    if (!g) {
      const a = $("anS")
      if (!a) return
      g = document.createElementNS(NS, "svg")
      g.id = "loS"
      g.setAttribute("aria-hidden", "true")
      g.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"
      a.parentNode.insertBefore(g, a)
    }
    if (!verL() || esc3 || esN || esA() !== "M") return void (g.innerHTML = "")
    const z = cota(nl),
      f = (p) => pX(...aML(...p)).map((v) => v.toFixed(1)).join(" "),
      r = (x0, x1, y0, y1) => `M${f([x0, y0])}L${f([x1, y0])}L${f([x1, y1])}L${f([x0, y1])}Z`
    let h = "",
      q = ""
    const L = []
    for (const e of EST.e) {
      if (!grL(e.g)) continue
      const p = parE(e.p),
        ys = p.map((v) => v[0]),
        zs = p.map((v) => v[1]),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys),
        z0 = Math.min(...zs),
        z1 = Math.max(...zs)
      if (e.t === "c" && z0 <= z + 0.6 && z1 > z + 0.6) h += r(...e.x, y0, y1)
      if (e.t === "l" && Math.abs(z1 - z) < 0.65) L.push([...e.x, y0, y1, e])
    }
    // tramos contiguos iguales: un solo contorno
    if (window.ClipperLib && L.length)
      for (const k of ["sa", "sb"]) {
        const C = ClipperLib,
          c = new C.Clipper(),
          u = new C.Paths()
        c.AddPaths(L.filter((l) => l[4].g === k).map(([a, b, y, w]) => [[a, y], [b, y], [b, w], [a, w]].map((p) => ({ X: Math.round(p[0] * 1000), Y: Math.round(p[1] * 1000) }))), C.PolyType.ptSubject, true)
        c.Execute(C.ClipType.ctUnion, u, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero)
        for (const s of u) q += `<path d="M${s.map((p) => f([p.X / 1000, p.Y / 1000])).join("L")}Z" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/><path d="M${s.map((p) => f([p.X / 1000, p.Y / 1000])).join("L")}Z" fill="none" stroke="${k === "sa" ? "#0b57d0" : "#b45309"}" stroke-width="2.2" stroke-dasharray="${k === "sa" ? "none" : "8 5"}"/>`
        const s = L.filter((l) => l[4].g === k)
        if (s.length) {
          const [x, y] = k === "sa" ? [192, -106] : [192, -98.2],
            w = pX(...aML(x, y)),
            b = pX(...aML(x + 10, y)),
            an = (Math.atan2(b[1] - w[1], b[0] - w[0]) * 180) / PI
          q += `<text transform="translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) rotate(${an.toFixed(1)})" text-anchor="middle" font-size="12.5" font-weight="600" fill="${k === "sa" ? "#0b57d0" : "#92400e"}" stroke="#fff" stroke-width="4" paint-order="stroke">${k === "sa" ? "Losa de la Sur alta" : "Base de la Sur baja, sin verificar"}</text>`
        }
      }
    g.innerHTML = q + (h ? `<path d="${h}" fill="${TIN}" stroke="#fff" stroke-width=".8"/>` : "")
  }
  // Existente: cargar el archivo una sola vez
  const panelXL = panelX
  panelX = function () {
    panelXL()
    if (modo !== "ed" || !WEB || hayL() || !AML.length) return
    const d = document.createElement("div")
    d.className = "ent exP"
    d.innerHTML = '<h3>Losas y estructura de la Sur alta</h3><p class="s">Falta cargar el archivo datos-estructura.json. Se hace una sola vez y sirve para los dos.</p><button id="loC" class="pri">Cargar el archivo</button><input type="file" id="loF" accept=".json" hidden>'
    $("ban").prepend(d)
    $("loC").onclick = () => $("loF").click()
    $("loF").onchange = async (e) => {
      try {
        const j = JSON.parse(await e.target.files[0].text()).datos
        if (!j || !JSON.parse(j.estructura).e.length) throw 0
        $("loC").disabled = true
        $("loC").textContent = "Cargando…"
        await WEB.nube.cargaDato("estructura", j.estructura)
        guardaAct()
        setTimeout(() => location.reload(), 1200)
      } catch (x) {
        avisar("No se pudo cargar. Tiene que ser datos-estructura.json.")
        $("loC").disabled = false
        $("loC").textContent = "Cargar el archivo"
      }
    }
  }
  // ===== planos de fondo: plantas y cortes de los DWG, para trazar encima. Solo líneas, sin textos, cotas ni rótulos
  // dato "planos" = índice; cada plano va aparte (clave "plano:…") y se baja recién cuando se prende
  const PLI = (() => {
      try {
        const o = JSON.parse((WEB && window.CAU_DATOS.planos) || "{}")
        return o.p && o.c ? o : null
      } catch (e) {
        return null
      }
    })(),
    PLM = [Math.cos(-0.1668158418453053), Math.sin(-0.1668158418453053), -172.63, -81.26],
    plP = (x, y) => [x * PLM[0] - y * PLM[1] + PLM[2], -(x * PLM[1] + y * PLM[0]) + PLM[3]],
    PLD = {}, // ya bajados: por grosor, zonas { b: caja, p: trazo }
    plN = () => (UI.pc === "s" || typeof UI.pc === "number" ? UI.pc : "n"),
    plK = () => (Array.isArray(UI.pk) ? UI.pk : []),
    plI = () => (UI.pi > 0 ? UI.pi : 0.85)
  function plAbre(s) {
    const o = JSON.parse(s),
      R = o.l.map((t) => {
      const v = b64(t),
        M = new Map(),
        S = [] // los tramos sueltos, para engancharse
      // por zonas de 30 m: se dibujan solo las que entran en la pantalla, cada una de una vez
      for (let i = 0; i < v.length; ) {
        const f = i + 1 + v[i] * 2
        let g = null,
          u = 0
        for (let j = i + 1; j < f; j += 2, u++) {
          const x = (v[j] + o.o[0]) / 100,
            y = (v[j + 1] + o.o[1]) / 100
          if (u) S.push((v[j - 2] + o.o[0]) / 100, (v[j - 1] + o.o[1]) / 100, x, y)
          if (g) {
            g.p.lineTo(x, y)
            g.b = [Math.min(g.b[0], x), Math.min(g.b[1], y), Math.max(g.b[2], x), Math.max(g.b[3], y)]
          }
          if (!g || u % 60 === 0) {
            const k = Math.floor(x / 30) + "," + Math.floor(y / 30)
            g = M.get(k)
            if (!g) M.set(k, (g = { b: [x, y, x, y], p: new Path2D() }))
            g.p.moveTo(x, y)
            g.b = [Math.min(g.b[0], x), Math.min(g.b[1], y), Math.max(g.b[2], x), Math.max(g.b[3], y)]
          }
        }
        i = f
      }
      return Object.assign([...M.values()], { S })
    })
    // columnas y demás macizos: llenos
    if (o.m && o.m.length) {
      R.q = o.m
      R.m = new Path2D()
      for (const q of o.m) {
        for (let i = 0; i < q.length; i += 2) i ? R.m.lineTo(q[i] / 100, q[i + 1] / 100) : R.m.moveTo(q[0] / 100, q[1] / 100)
        R.m.closePath()
      }
    }
    return R
  }
  const plRef = () => (esc3 ? dib3() : redib())
  // devuelve el plano si ya está; si no, lo pide y redibuja al llegar
  function plDa(k) {
    const d = PLD[k]
    if (d !== undefined) return Array.isArray(d) ? d : null
    PLD[k] = 0
    WEB.nube
      .dato(k)
      .then((s) => {
        if (!s) throw 0
        PLD[k] = plAbre(s)
        plRef()
      })
      .catch(() => {
        delete PLD[k]
        avisar("No se pudo bajar el plano. Probá de nuevo.")
        if (k.startsWith("plano:c:")) UI.pk = plK().filter((x) => x !== k)
        else UI.pc = "n"
        guardaUI()
        plPan()
      })
    return null
  }
  const plC = document.createElement("canvas")
  plC.id = "plC"
  plC.setAttribute("aria-hidden", "true")
  plC.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"
  $("cs").before(plC)
  let plV = false
  function plLimpia() {
    const r = Math.min(2, devicePixelRatio || 1),
      w = Math.round(W * r),
      h = Math.round(A * r)
    if (plC.width !== w || plC.height !== h) {
      plC.width = w
      plC.height = h
    } else if (plV) {
      const x = plC.getContext("2d", { willReadFrequently: true })
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.clearRect(0, 0, w, h)
    }
    plV = false
    return r
  }
  // f lleva de metros del plano a píxeles de pantalla; es lineal, alcanza con tres puntos
  function plDib(d, f, r, co) {
    const x = plC.getContext("2d", { willReadFrequently: true }),
      o = f(0, 0),
      a = f(1, 0),
      b = f(0, 1),
      m = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]],
      D = m[0] * m[3] - m[1] * m[2],
      z = Math.sqrt(Math.abs(D))
    if (!z) return
    // ventana visible, en metros del plano
    const e = [
        [0, 0],
        [W, 0],
        [W, A],
        [0, A],
      ].map(([p, q]) => [((p - o[0]) * m[3] - (q - o[1]) * m[2]) / D, ((q - o[1]) * m[0] - (p - o[0]) * m[1]) / D]),
      c = [0, 1].flatMap((i) => [Math.min(...e.map((q) => q[i])), Math.max(...e.map((q) => q[i]))])
    x.setTransform(m[0] * r, m[1] * r, m[2] * r, m[3] * r, o[0] * r, o[1] * r)
    x.strokeStyle = co
    x.lineJoin = "round"
    const g = Math.max(0.55, Math.min(1, z / 8))
    for (const [i, w, al] of [
      [2, 0.6, 0.55],
      [1, 0.9, 0.8],
      [0, 1.9, 1],
    ]) {
      if (i === 2 && z < 2.2) continue
      x.lineWidth = (w * g) / z
      x.globalAlpha = al * plI()
      for (const t of d[i]) if (t.b[2] >= c[0] && t.b[0] <= c[1] && t.b[3] >= c[2] && t.b[1] <= c[3]) x.stroke(t.p)
    }
    if (d.m) {
      x.globalAlpha = plI()
      x.fillStyle = co
      x.fill(d.m)
    }
    x.globalAlpha = 1
    plV = true
  }
  // como la referencia de trazado de Archicad: con un plano prendido, el modelo se ve, se difumina o se apaga.
  // mp: la propuesta; me: lo existente traído de los CAD. Solo cambia la vista
  const plMo = (k) => (["d", "n"].includes(UI[k]) ? UI[k] : "v"),
    plMi = () => (UI.mi > 0 ? UI.mi : 0.2),
    plF = (k) => (plMo(k) === "n" ? 0 : plMo(k) === "d" ? plMi() : 1)
  let plS = [1, 1] // lo que se aplica ahora: propuesta, existente
  const plCo = () => (osc() ? "#9ec1ff" : "#123f8c"),
    plPl = () => PLI && PLI.p.find((p) => p.l === (plN() === "s" ? nl : plN()))
  const rotPl = rotulos,
    penPl = pendientes,
    plVe = (l) => (plS[0] === 1 && plS[1] === 1 ? l : l.filter((p) => plS[p.am ? 1 : 0] === 1 || p.k === sel))
  rotulos = (l, z) => rotPl(plVe(l), z)
  pendientes = (l, z) => penPl(plVe(l), z)
  const pinPl = pinta
  pinta = function () {
    const hay = !esc3 && !!plPl() && !esN && !CA.sd && esA() === "M",
      n = hay ? [plF("mp"), plF("me")] : [1, 1],
      cam_ = n[0] !== 1 || n[1] !== 1 || plS[0] !== 1 || plS[1] !== 1
    plS = n
    pinPl()
    if (cam_ && !esc3) {
      for (const [k, e] of nod) {
        const p = pz(k),
          f = !p || k === sel || ms.has(k) ? 1 : n[p.am ? 1 : 0]
        e.style.opacity = f === 1 ? "" : f
        if (!f) e.style.display = "none"
      }
      for (const [i, f] of [
        ["sy", n[0]],
        ["exi", n[1]],
        ["eb", n[1]],
        ["loS", n[1]],
        ["ss", Math.min(...n)], // las sombras
      ])
        if ($(i)) $(i).style.opacity = f === 1 ? "" : f
      $("sy").style.pointerEvents = n[0] ? "" : "none"
      $("eb").style.pointerEvents = n[1] ? "" : "none"
    }
    if (esc3) return enC() ? undefined : void plLimpia()
    const r = plLimpia(),
      p = plPl()
    if (!p || esN || CA.sd || esA() !== "M") return
    const d = plDa(p.k)
    if (d) plDib(d, (x, y) => pX(...plP(x, y)), r, plCo())
  }
  // un corte dibujado se ve en cualquier corte de la mesa que le sea paralelo, en su lugar real
  function plEn(c, P0) {
    const a = plP(...c.o),
      b = plP(c.o[0] + c.d[0], c.o[1] + c.d[1]),
      q = aCU(P0, ...a),
      s = (b[0] - a[0]) * P0.r[0] + (b[1] - a[1]) * P0.r[1]
    return { ok: Math.abs(s) > 0.985, u: q[0], s: Math.sign(s), w: q[1] }
  }
  const capPl = capaC
  capaC = function () {
    capPl()
    const r = plLimpia()
    if (!enC() || vm !== "2" || !cx || !PLI || CA.sd) return
    const x = plC.getContext("2d", { willReadFrequently: true })
    x.save()
    const x0 = pxC(0, 0)[0],
      x1 = pxC(cx.L, 0)[0]
    x.setTransform(r, 0, 0, r, 0, 0)
    x.beginPath()
    x.rect(Math.max(0, x0), 0, Math.max(0, Math.min(W, x1) - Math.max(0, x0)), A)
    x.clip()
    for (const c of PLI.c) {
      if (!plK().includes(c.k)) continue
      const e = plEn(c, cx)
      if (!e.ok) continue
      const d = plDa(c.k)
      if (d) plDib(d, (u, h) => pxC(e.u + e.s * u, h), r, /^Proy/.test(c.g) ? (osc() ? "#ffb877" : "#b45309") : plCo())
    }
    x.restore()
  }
  // en corte el modelo es un solo dibujo: un control para todo
  const plHC = () => enC() && vm === "2" && cx && PLI && !CA.sd && PLI.c.some((c) => plK().includes(c.k) && plEn(c, cx).ok),
    plFC = () => (plHC() ? plF("mc") : 1)
  const capPF = capaC
  capaC = function () {
    capPF()
    const f = plFC(),
      c = R3 && R3.domElement
    if (c) {
      c.style.opacity = f === 1 ? "" : f
      c.parentNode.style.background = f === 1 ? "" : osc() ? "#14151b" : "#fff"
    }
    if (f !== 1) $("cs").querySelectorAll("g[clip-path]").forEach((g) => (g.style.opacity = f))
  }
  const armPl = arma3
  arma3 = function () {
    armPl()
    // apagado del todo no se puede tocar sin querer
    if (gr && !plFC()) for (const o of gr.children) if (o.userData.p || o.userData.y || o.userData.x) o.visible = false
  }
  // abre un corte que pase por el lugar del plano; si no hay, lo agrega
  async function plVa(c) {
    const a = plP(...c.o),
      v = plP(c.o[0] + c.d[0], c.o[1] + c.d[1]),
      d = [v[0] - a[0], v[1] - a[1]],
      p = (u) => [a[0] + d[0] * u, a[1] + d[1] * u]
    let k = CT.find((t) => {
      const P0 = planoC(t),
        e = plEn(c, P0),
        u = [c.c[0], c.c[2]].map((q) => e.u + e.s * q)
      return e.ok && Math.abs(e.w) < 1.5 && Math.min(...u) > -3 && Math.max(...u) < P0.L + 3
    })
    if (!k) {
      marca()
      k = { k: seq++, n: otraL(), a: p(c.c[0] - 12).map(r2), b: p(c.c[2] + 12).map(r2), s: 1 }
      CT.push(k)
      cambio()
      avisar(`Se agregó el Corte ${k.n}, donde va el plano.`)
    }
    if (!plK().includes(c.k)) UI.pk = [...plK(), c.k]
    guardaUI()
    await abreC(k.k, "2")
  }
  // ---- líneas del plano como referencia: el imán, las guías, la regla y Alinear se enganchan a ellas
  const plR = () => UI.pr !== false
  // lo que se ve en pantalla, de lo más grueso a lo más fino, con un tope para que no se ponga lento.
  // f pasa de metros del plano a la vista; z, píxeles por metro; c, la ventana en coordenadas de la vista
  function plRas(d, f, z, c, tope) {
    const B = [],
      V = new Map(),
      n = "una línea del plano",
      pon = (p, n, ti) => {
        const k = p[0].toFixed(2) + "," + p[1].toFixed(2)
        if (p[0] >= c[0] && p[0] <= c[2] && p[1] >= c[1] && p[1] <= c[3] && !V.has(k)) V.set(k, { p, ti, n, pl: 1, f: ti ? 1.3 : 1.05 })
      }
    if (d.q)
      for (const m of d.q) {
        const q = [0, 2, 4, 6].map((i) => f(m[i] / 100, m[i + 1] / 100)),
          nc = "una columna del plano"
        q.forEach((p) => pon(p, nc))
        pon([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], nc, "c")
      }
    for (const g of d) {
      const S = g.S
      for (let i = 0; i < S.length && B.length < tope; i += 4) {
        const L = Math.hypot(S[i + 2] - S[i], S[i + 3] - S[i + 1])
        if (L * z < 5) continue
        const a = f(S[i], S[i + 1]),
          b = f(S[i + 2], S[i + 3])
        if (Math.max(a[0], b[0]) < c[0] || Math.min(a[0], b[0]) > c[2] || Math.max(a[1], b[1]) < c[1] || Math.min(a[1], b[1]) > c[3]) continue
        const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
        B.push({ q: [a, b], n, f: 1.1, L, u, w: [-u[1], u[0]], pl: 1 })
        pon(a, n)
        pon(b, n)
        if (L * z > 36) pon([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, "m")
      }
    }
    return { B, V: [...V.values()] }
  }
  let plPK = "",
    plPR = null
  const plKey = () => {
    const p = !esc3 && plR() && !esN && !CA.sd && esA() === "M" && plPl()
    return p && Array.isArray(PLD[p.k]) ? [p.k, V.x, V.y, V.z, rv, W, A].join() : ""
  }
  function plEnP() {
    const k = plKey()
    if (!k) return null
    if (k !== plPK) {
      const e = [mun(0, 0), mun(W, 0), mun(W, A), mun(0, A)]
      plPR = plRas(PLD[plPl().k], plP, V.z, [Math.min(...e.map((q) => q[0])), Math.min(...e.map((q) => q[1])), Math.max(...e.map((q) => q[0])), Math.max(...e.map((q) => q[1]))], 7000)
      plPK = k
    }
    return plPR
  }
  const blaPl = blancos
  blancos = function (ks, gu, tod) {
    // lo apagado no se ve: tampoco atrae
    const oc_ = esc3 || (plS[0] && plS[1]) ? [] : P.filter((p) => !plS[p.am ? 1 : 0] && !ks.includes(p.k)).sort((a, b) => (lp(b) === nl) - (lp(a) === nl)).map((p) => p.k),
      o = blaPl([...ks, ...oc_], gu, tod),
      r = plEnP()
    if (r) {
      o.B.push(...r.B)
      o.V.push(...r.V)
    }
    return o
  }
  // las herramientas de dos puntos guardan la lista: se rehace si cambia la vista o llega el plano
  const plFr = () => {
      const k = plKey()
      if (dib && dib.plk !== k) {
        dib.bl = null
        dib.plk = k
      }
    },
    cLPl = cercaL,
    cPPl = cercaP,
    sPPl = segP
  cercaL = function (m, T0) {
    plFr()
    return cLPl(m, T0)
  }
  cercaP = function (m, T0) {
    plFr()
    return cPPl(m, T0)
  }
  segP = function (a, m, T0) {
    // para trazar paralelo, del plano cuentan solo las líneas que están al lado
    cercaP(m, T0)
    const B = dib.bl.B,
      t = 24 / V.z,
      ce = (l, p) => {
        const x = pt2(l.q[0], p),
          k = pun(x, l.u)
        return Math.abs(pun(x, l.w)) < t && k > -t && k < l.L + t
      }
    dib.bl.B = B.filter((l) => !l.pl || ce(l, a) || ce(l, m))
    try {
      return sPPl(a, m, T0)
    } finally {
      dib.bl.B = B
    }
  }
  // en corte
  let plCK = "",
    plCR = null
  function plEnC() {
    if (!enC() || vm !== "2" || !cx || !PLI || CA.sd || !plR()) return null
    const l = PLI.c.filter((c) => plK().includes(c.k) && Array.isArray(PLD[c.k]) && plEn(c, cx).ok)
    if (!l.length) return null
    const k = [l.map((c) => c.k), cv, cx.o, cx.r, oc.x, oc.y, oc.z, W, A].join()
    if (k !== plCK) {
      const a = mC([0, A]),
        b = mC([W, 0])
      plCR = { B: [], V: [] }
      for (const c of l) {
        const e = plEn(c, cx),
          r = plRas(PLD[c.k], (u, h) => [e.u + e.s * u, h], oc.z, [Math.max(0, a[0]), a[1], Math.min(cx.L, b[0]), b[1]], 5000)
        plCR.B.push(...r.B)
        plCR.V.push(...r.V)
      }
      plCK = k
    }
    return plCR
  }
  const vCPl = vertC,
    bCPl = bordeC
  vertC = function (sin) {
    const r = plEnC(),
      v = plFC() ? vCPl(sin) : []
    return r ? v.concat(r.V) : v
  }
  bordeC = function (m, T0) {
    const r = plEnC()
    let b = plFC() ? bCPl(m, T0) : null
    if (r)
      for (const l of r.B) {
        const x = pt2(l.q[0], m),
          k = pun(x, l.u),
          s = Math.abs(pun(x, l.w))
        if (s < T0 && k > -T0 && k < l.L + T0 && (!b || s < b.s - 1e-6)) b = { s, w: s, q: l.q, u: l.u, L: l.L, n: l.n, p: [l.q[0][0] + l.u[0] * k, l.q[0][1] + l.u[1] * k] }
      }
    return b
  }
  const plInt = '<label class="tzi">Intensidad del plano<input type="range" class="plI" min="10" max="100" value="VV"></label>',
    plFal = '<p class="plT">Falta cargar datos-planos.json. Se hace una sola vez y sirve para los dos.</p><button class="mas" data-plf="1">Cargar los planos</button><input type="file" class="plF" accept=".json" hidden>'
  async function plCarga(f) {
    try {
      const j = JSON.parse(await f.text()).datos,
        i = JSON.parse(j.planos),
        l = [...i.p, ...i.c]
      if (!l.length || l.some((x) => !j[x.k])) throw 0
      let n = 0
      for (const x of l) {
        avisar(`Cargando planos: ${++n} de ${l.length}.`)
        await WEB.nube.cargaDato(x.k, j[x.k])
      }
      await WEB.nube.cargaDato("planos", j.planos)
      guardaAct()
      setTimeout(() => location.reload(), 1200)
    } catch (e) {
      avisar("No se pudo cargar. Tiene que ser datos-planos.json.")
    }
  }
  function plOye(b) {
    const i = b.querySelector(".plI"),
      f = b.querySelector(".plF"),
      g = b.querySelector("[data-plf]")
    if (i)
      i.oninput = (e) => {
        e.stopPropagation()
        UI.pi = +i.value / 100
        guardaUI()
        plRef()
      }
    if (g)
      g.onclick = (e) => {
        e.stopPropagation()
        f.click()
      }
    if (f) f.onchange = () => f.files[0] && plCarga(f.files[0])
  }
  // ---- panel Trazar: botón propio arriba, al lado de Capas. Planta: plano existente y otros niveles. Corte 2D: cortes de los CAD
  const pisPl = pisos
  pisos = function () {
    if (pzA === "t") pzA = ""
    pisPl()
    const t = $("pisos").querySelector('[data-sub="t"]')
    if (t) t.remove()
    plPan()
  }
  const panPl = panelC
  panelC = function () {
    panPl()
    plPan()
  }
  const plCt = (k, n) =>
      `<b>${n}</b><div class="seg">${[
        ["v", "Ver"],
        ["d", "Difuminar"],
        ["n", "Apagar"],
      ]
        .map(([v, x]) => `<button data-plm="${k}|${v}" class="${plMo(k) === v ? "on" : ""}" aria-pressed="${plMo(k) === v}">${x}</button>`)
        .join("")}</div>`,
    plCi = (l) => (l.some((k) => plMo(k) === "d") ? `<label class="tzi">Cuánto se ve lo difuminado<input type="range" class="plO" min="5" max="80" value="${Math.round(plMi() * 100)}"></label>` : "")
  const plRe = () => `<label class="plK"><input type="checkbox" class="plU" ${plR() ? "checked" : ""}><span>Usar sus líneas como referencia<small>${UI.im === false && plR() ? "El imán está apagado: prendelo en Herramientas." : "El imán, las guías, la regla y Alinear se enganchan a ellas."}</small></span></label>`
  function plPan() {
    const b = $("trz"),
      co = cv != null && vm === "2",
      pl = !esc3,
      cu = co ? planoC(corC(cv)) : null,
      on = PLI ? (co ? PLI.c.some((c) => plK().includes(c.k) && plEn(c, cu).ok) : pl && !!plPl()) : false
    $("vT").classList.toggle("hay", on)
    if (b.hidden) return
    const in_ = plInt.replace("VV", Math.round(plI() * 100))
    let h = '<div class="cab"><b>Trazar</b><button data-plx>Cerrar</button></div>'
    if (!co && !pl) h += '<p class="plT">Los planos de fondo se ven en Planta y en Corte 2D.</p>'
    else if (WEB && !PLI) h += `<b>Planos existentes</b>${modo === "ed" ? plFal : '<p class="plT">Todavía no están cargados.</p>'}`
    if (pl) {
      if (PLI)
        h += `<label class="plQ">Plano existente<select class="plS"><option value="n">Ninguno</option><option value="s">El del nivel en que estoy</option>${PLI.p.map((q) => `<option value="${q.l}">${q.n}</option>`).join("")}</select></label>${plN() === "s" && !plPl() ? `<p class="plT">No hay plano de ${esc(nom(nl))}.</p>` : ""}${plN() === "n" ? "" : in_ + plRe()}`
      if (PLI && plPl()) h += plCt("mp", "Mi propuesta") + plCt("me", "Lo existente, traído de los CAD") + plCi(["mp", "me"])
      const m = trE() ? "e" : UI.tz
      h += `<b>Otros niveles de la propuesta</b><div class="seg">${[
        ["n", "Ninguno"],
        ["e", "Elegir"],
        ["t", "Todos"],
      ]
        .map(([k, n]) => `<button data-tz="${k}" class="${m === k ? "on" : ""}" aria-pressed="${m === k}">${n}</button>`)
        .join("")}</div>`
      if (m === "e") {
        h += '<div class="tzl">'
        for (let l = N[1]; l >= N[0]; l--) h += `<button data-tl="${l}" ${l === nl ? "disabled" : ""} class="${UI.tz.includes(l) && l !== nl ? "on" : ""}" aria-pressed="${UI.tz.includes(l)}">${noc(l)}</button>`
        h += "</div>"
      }
      if (UI.tz !== "n") h += `<label class="tzi">Intensidad de los niveles<input type="range" class="plN" min="5" max="100" value="${Math.round(UI.ti * 100)}"></label>`
    }
    if (co && PLI) {
      let g = ""
      h += (on ? in_ + plRe() + plCt("mc", "Modelo") + plCi(["mc"]) : "") + '<div class="plL">'
      for (const c of PLI.c) {
        const e = plEn(c, cu),
          aq = e.ok && Math.abs(e.w) < 1.5
        if (c.g !== g) h += `<b>${(g = c.g)}</b>`
        h += `<div><label title="${esc(c.t)}"><input type="checkbox" data-plk="${c.k}" ${plK().includes(c.k) && e.ok ? "checked" : ""} ${e.ok ? "" : "disabled"}><span>${esc(c.n)}<small>${aq ? "En este corte" : e.ok ? `A ${n0.format(Math.abs(e.w))} m ${e.w > 0 ? "hacia adelante" : "hacia atrás"}` : "No es paralelo a este corte"}</small></span></label>${modo === "ed" && !aq ? `<button data-plv="${c.k}" title="Abrir un corte en el lugar de este plano">Ir</button>` : ""}</div>`
      }
      h += "</div>"
    }
    if (PLI && modo === "ed" && PLI.v < "2027-01-01b") h += '<p class="plT">Hay una versión corregida de los planos: sin lo tapado y con las columnas llenas.</p><button class="mas" data-plf="1">Cargar la versión nueva</button><input type="file" class="plF" accept=".json" hidden>'
    const y = (b.querySelector(".plL") || {}).scrollTop
    b.innerHTML = h
    if (y) b.querySelector(".plL") && (b.querySelector(".plL").scrollTop = y)
    const ve = () => {
      guardaUI()
      plPan()
      plRef()
    }
    b.querySelector("[data-plx]").onclick = () => $("vT").click()
    const s = b.querySelector(".plS"),
      n = b.querySelector(".plN")
    if (s) {
      s.value = String(plN())
      s.onchange = () => {
        UI.pc = s.value === "n" || s.value === "s" ? s.value : +s.value
        ve()
      }
    }
    if (n)
      n.oninput = () => {
        UI.ti = +n.value / 100
        guardaUI()
        redib()
      }
    b.querySelectorAll("[data-plm]").forEach(
      (x) =>
        (x.onclick = () => {
          const [k, v] = x.dataset.plm.split("|")
          UI[k] = v
          ve()
          if (esc3) arma3()
        }),
    )
    const u_ = b.querySelector(".plU")
    if (u_)
      u_.onchange = () => {
        UI.pr = u_.checked
        ve()
      }
    const o_ = b.querySelector(".plO")
    if (o_)
      o_.oninput = () => {
        UI.mi = +o_.value / 100
        guardaUI()
        plRef()
      }
    b.querySelectorAll("[data-tz]").forEach(
      (x) =>
        (x.onclick = () => {
          const k = x.dataset.tz,
            ab = [nl - 1, nl + 1].find((l) => l >= N[0] && l <= N[1])
          UI.tz = k === "e" ? (trE() ? UI.tz : ab == null ? [] : [ab]) : k
          ve()
        }),
    )
    b.querySelectorAll("[data-tl]").forEach(
      (x) =>
        (x.onclick = () => {
          const l = +x.dataset.tl
          UI.tz = UI.tz.includes(l) ? UI.tz.filter((v) => v !== l) : [...UI.tz, l]
          ve()
        }),
    )
    b.querySelectorAll("[data-plk]").forEach(
      (x) =>
        (x.onchange = () => {
          UI.pk = x.checked ? [...plK(), x.dataset.plk] : plK().filter((k) => k !== x.dataset.plk)
          ve()
          if (UI.mc && UI.mc !== "v") arma3()
        }),
    )
    b.querySelectorAll("[data-plv]").forEach((x) => (x.onclick = () => plVa(PLI.c.find((c) => c.k === x.dataset.plv))))
    plOye(b)
  }
  $("vT").onclick = () => {
    const o = $("trz").hidden
    $("trz").hidden = !o
    $("vT").ariaExpanded = o
    // la primera vez se prende solo: el plano del nivel en que se está
    if (o && PLI && UI.pc === undefined) {
      UI.pc = "s"
      guardaUI()
      plRef()
    }
    // no conviven abiertos, salvo que Capas esté fijo
    if (o && !UI.cf && !$("capas").hidden) $("vX").click()
    plPan()
  }
  // los paneles de la izquierda arrancan debajo de la barra, también cuando pasa a dos renglones
  new ResizeObserver(() => {
    $("izq").style.top = $("bv").offsetTop + $("bv").offsetHeight + 8 + "px"
  }).observe($("bv"))
  $("vX").addEventListener("click", () => {
    if (!$("capas").hidden && !UI.cf && !$("trz").hidden) $("vT").click()
  })
  // las guías de la planta se ven en el corte como una vertical, donde lo cruzan. Se mueven desde la planta
  const capGP = capaC
  capaC = function () {
    capGP()
    if (!enC() || vm !== "2" || !cx || !CA.gui || CA.sd) return
    let h = ""
    for (const g of GL) {
      if (g.c) continue
      const a = aCU(cx, ...g.a),
        b = aCU(cx, ...g.b),
        d = b[1] - a[1]
      // casi paralela al corte: no lo cruza en un lugar útil
      if (Math.abs(d) < 0.05 * Math.hypot(b[0] - a[0], d)) continue
      const u = a[0] + ((b[0] - a[0]) * -a[1]) / d
      if (u < 0 || u > cx.L) continue
      const x = pxC(u, 0)[0].toFixed(1)
      h += `<path d="M${x} 0V${A}" stroke="#0b7fc2" stroke-width="1.3" stroke-dasharray="2 5" fill="none"><title>Guía de la planta</title></path>`
    }
    if (h) $("cs").insertAdjacentHTML("beforeend", `<g class="guP">${h}</g>`)
  }
  // ===== pararse en un lugar: desde el 3D general o ya en Peatonal, se toca una grada, un piso o el suelo y la vista queda ahí
  let paO = false, // eligiendo
    paM = null, // marca con forma de persona
    paG = null, // en qué grada se está parado: { pa }
    paR = 0
  const paL = () => gr.children.filter((m) => m.isMesh && m.visible && !m.userData.tapa && (m.userData.p || m.userData.x || m.userData.y))
  // el lugar que se está tocando. En una contrahuella, el escalón que la sigue; en una fila, el medio de la huella
  function paraP(e) {
    const r = rayo(e),
      h = r.intersectObjects(paL())[0],
      g = enPl(r, 0)
    if (!h || (g && h.distance > r.ray.origin.distanceTo(new T.Vector3(g[0], 0, g[1])) + 0.05)) return g && Math.hypot(...g) < 700 ? { x: g[0], z: g[1], y: 0 } : null
    let { x, y, z } = h.point
    const n = h.face.normal.clone()
    if (n.dot(r.ray.direction) > 0) n.negate()
    if (Math.abs(n.y) < 0.5) {
      const l = Math.hypot(n.x, n.z) || 1
      x -= (n.x / l) * 0.25
      z -= (n.z / l) * 0.25
    }
    const q = { x, z },
      p = pz(h.object.userData.p),
      f = p && p.gr && tbF(p)
    if (f) {
      const a = tbPar(p),
        [t, s] = a.inv(x, z),
        w = tbFilas(p).R.find((v) => v.i != null && s >= v.s0 - 0.01 && s < v.s1 + 0.01)
      if (w && Math.hypot(...pt2(a.pt(t, s), [x, z])) < 0.3) {
        const m = a.pt(t, Math.min(w.s0 + adI(p), (w.s0 + w.s1) / 2))
        Object.assign(q, { x: m[0], z: m[1], fi: w.i + 1 })
      }
    }
    q.y = rayP(q.x, y + 0.7, q.z)
    const d = p && E[p.am ? p.fu : p.e]
    if (p) q.n = nomP(p)
    else if (h.object.userData.x) q.n = BI[h.object.userData.x]
    // es una grada si tiene filas, si viene con escalones de los CAD o si el programa le pone público
    if (p && (f || (amD(p) && amD(p).e) || (d && pide(p.am ? p.fu : p.e)))) q.pa = f ? !!p.gr.pa : !!(PLZ1.e[p.am ? p.fu : p.e] || {}).p
    else if (h.object.userData.x && q.y > 0.6) q.pa = /^(NORTE|ESTE|CODO)/.test(h.object.userData.x)
    return q
  }
  function paMarca(q) {
    if (!paM) {
      const m = new T.MeshBasicMaterial({ color: "#E20613", depthTest: false, transparent: true, opacity: 0.9 })
      paM = new T.Group()
      const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.26, 1.35, 10), m),
        k = new T.Mesh(new T.SphereGeometry(0.17, 12, 8), m),
        a = new T.Mesh(new T.RingGeometry(0.5, 0.72, 28), m)
      c.position.y = 0.68
      k.position.y = 1.55
      a.rotation.x = -PI / 2
      a.position.y = 0.05
      paM.add(c, k, a)
      paM.renderOrder = 9
      esce.add(paM)
    }
    const v = paM.visible
    paM.visible = !!q
    if (q) {
      paM.position.set(q.x, q.y, q.z)
      // de lejos se agranda, para que se encuentre
      paM.scale.setScalar(Math.max(1, cam3.isOrthographicCamera ? (cam3.top * 2) / A * 9 : cam3.position.distanceTo(paM.position) / 45))
    }
    if (q || v) dib3()
  }
  function paPon(v) {
    if (paO === v) return
    paO = v
    document.body.classList.toggle("paE", v)
    let b = $("paA")
    if (!b) {
      b = document.createElement("div")
      b.id = "paA"
      b.setAttribute("role", "status")
      b.innerHTML = "<span>Tocá dónde querés pararte: una grada, un piso o el suelo.</span><button>Cancelar</button>"
      $("esc").append(b)
      b.querySelector("button").onclick = () => paPon(false)
    }
    b.hidden = !v
    if (!v) paMarca(null)
    lisE3()
  }
  async function paVa(q) {
    const c = canI(),
      en = q.pa != null,
      di = Math.hypot(c.p.x - q.x, c.p.y - q.z),
      a = Math.atan2(c.p.x - q.x, -(c.p.y - q.z))
    // sentado o parado, según la grada; en el suelo, de pie
    if (en) C3.o = q.pa ? 1.6 : 1.2
    else if (C3.o === 1.2) C3.o = 1.6
    guaC()
    const p = Math.max(-0.7, Math.min(0.1, Math.atan2(c.z - q.y - C3.o, di || 1)))
    paPon(false)
    if (sel || si || xb) elegir(null)
    if (t3 === "p") vaA(q.x, q.z, q.y, en ? a : null, p)
    else {
      pe = { x: q.x, z: q.z, h: q.y, a, p }
      await abre3("p")
    }
    paG = en ? { pa: q.pa } : null
    lisE3()
    if (en) avisar(`${q.fi ? `Fila ${q.fi}, ` : ""}${q.n || "grada"}. A ${n0.format(di)} m del centro de la cancha.`)
  }
  const toP = toca3
  toca3 = (e) => {
    if (!paO || cv != null) return toP(e)
    const q = paraP(e)
    q ? paVa(q) : avisar("Ahí no hay dónde pararse.")
  }
  $("tresd").addEventListener("pointermove", (e) => {
    if (!paO || e.buttons || e.pointerType === "touch" || paR) return
    paR = requestAnimationFrame(() => {
      paR = 0
      if (paO && esc3) paMarca(paraP(e))
    })
  })
  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || !paO) return
      e.stopImmediatePropagation()
      paPon(false)
    },
    true,
  )
  const caP = camina
  camina = function (...a) {
    if (paG) {
      paG = null
      lisE3()
    }
    caP(...a)
  }
  const a3P = abre3
  abre3 = async function (t) {
    paPon(false)
    paG = null
    await a3P(t)
  }
  const doP = dos
  dos = function () {
    paPon(false)
    paG = null
    doP()
  }
  const acP = abreC
  abreC = async function (...a) {
    paPon(false)
    paG = null
    await acP(...a)
  }
  const liP = lisE3
  lisE3 = function () {
    liP()
    const b = $("esn"),
      v = $("paB")
    if (v) v.remove()
    if (b.hidden) return
    const d = document.createElement("div")
    d.id = "paB"
    d.innerHTML = `<button class="${paO ? "on" : ""}" aria-pressed="${paO}">Pararse en un lugar</button>${paG && esPe() ? `<div class="seg" role="group" aria-label="Altura de la vista"><button data-po="1.2" class="${C3.o === 1.2 ? "on" : ""}" aria-pressed="${C3.o === 1.2}">Sentado</button><button data-po="1.6" class="${C3.o === 1.6 ? "on" : ""}" aria-pressed="${C3.o === 1.6}">Parado</button></div>` : ""}`
    b.querySelector(".seg").after(d)
    d.onclick = (e) => {
      const q = e.target.closest("button")
      if (!q) return
      e.stopPropagation()
      if (!q.dataset.po) return paPon(!paO)
      C3.o = +q.dataset.po
      guaC()
      lisE3()
      panelK()
      dib3()
    }
  }
  $("d3").onclick = () => (esc3 && cv == null && t3 === "a" ? 0 : abre3("a"))
  $("dp").onclick = () => (esPe() ? 0 : abre3("p"))
  $("d2").onclick = () => dos()
  // ===== vista de cada uno: capas, nivel, encuadre y cámara. Se guarda por alternativa y por usuario
  // (dato "vista:<alternativa>:<usuario>"), fuera de la alternativa: no la modifica ni cuenta como cambio
  const VSU = WEB ? WEB.yo.id : "yo",
    VSK = ["tx", "tz", "ti", "pc", "pk", "pi", "mp", "me", "mc", "mi", "pr", "dm", "n3", "mq", "mqp", "es"],
    VSC = (id) => `vista:${id}:${VSU}`,
    VSM = {}
  let vsI = null, // alternativa que se está mirando
    vsU = "", // lo último guardado
    vsS = new Map(), // lo que falta subir
    vsR = 0,
    vsE = null, // lo que tenía puesto antes de abrir una escena
    vsP = 0 // mientras se acomoda una vista no se guarda
  const copV = (o) => JSON.parse(JSON.stringify(o)),
    igVs = (a, b) => JSON.stringify(a) === JSON.stringify(b),
    temV = () => copV({ exi: CA.exi, mq: UI.mq ?? null, mqp: UI.mqp ?? null, es: eSt(), C3, SO })
  function leeVis(id) {
    if (VSM[id] !== undefined) return VSM[id]
    const l = [(WEB && window.CAU_DATOS.vistas && window.CAU_DATOS.vistas[VSC(id)]) || null]
    try {
      l.push(localStorage.getItem(VSC(id)))
    } catch (e) {}
    const q = l
      .map((x) => {
        try {
          return x && JSON.parse(x)
        } catch (e) {
          return null
        }
      })
      .filter(Boolean)
      .sort((a, b) => b.t - a.t)[0]
    return (VSM[id] = q || null)
  }
  function fotoV() {
    const t = vsE ? mezE(temV()) : temV(),
      c = mun(W / 2, A / 2),
      u = {}
    for (const k of VSK) if (UI[k] !== undefined) u[k] = UI[k]
    u.mq = t.mq
    u.mqp = t.mqp
    u.es = t.es
    return {
      ca: { ...CA, exi: t.exi },
      ui: u,
      n: nl,
      q: esN,
      s: solo3 ? 1 : 0,
      g: +rv.toFixed(3),
      e: [+c[0].toFixed(2), +c[1].toFixed(2), +V.z.toPrecision(5), Math.round(Math.min(W, A))],
      m: cv != null ? ["c", cv, vm] : esc3 ? ["3", t3] : ["p"],
      o: Object.fromEntries(Object.entries(ob).map(([k, v]) => [k, typeof v === "number" ? +v.toFixed(3) : v])),
      p: pe ? Object.fromEntries(Object.entries(pe).map(([k, v]) => [k, typeof v === "number" ? +v.toFixed(3) : v])) : null,
      c3: t.C3,
      so: t.SO,
    }
  }
  // de lo que puso la escena se vuelve a lo propio, salvo lo que se cambió a mano con la escena abierta
  const mezE = (a) => {
    const r = {}
    for (const k in a) r[k] = igVs(a[k], vsE.e[k]) ? vsE.u[k] : a[k]
    return r
  }
  function saleE() {
    if (!vsE || lmO) return
    const r = mezE(temV())
    vsE = null
    CA.exi = r.exi
    for (const k of ["mq", "mqp", "es"]) r[k] == null ? delete UI[k] : (UI[k] = r[k])
    Object.assign(C3, r.C3)
    Object.assign(SO, r.SO)
    guaC()
    if (!$("capas").hidden) capas()
  }
  async function subeVis() {
    clearTimeout(vsR)
    for (const [id, s] of [...vsS]) {
      if (!WEB) vsS.delete(id)
      else
        try {
          await WEB.nube.cargaDato(VSC(id), s)
          if (vsS.get(id) === s) vsS.delete(id)
        } catch (e) {
          vsR = setTimeout(subeVis, 30000)
          return
        }
    }
  }
  function guaVis() {
    if (vsI == null || vsP || cm || lmO || !$("esc").clientWidth) return
    if (vsI !== AL.a) {
      vsI = AL.a
      vsU = ""
    }
    const f = fotoV(),
      s = JSON.stringify(f)
    if (s === vsU) return
    vsU = s
    const o = (VSM[vsI] = { ...f, t: Date.now() }),
      x = JSON.stringify(o)
    try {
      localStorage.setItem(VSC(vsI), x)
    } catch (e) {}
    vsS.set(vsI, x)
    clearTimeout(vsR)
    vsR = setTimeout(subeVis, 3000)
  }
  async function ponVis(id) {
    vsI = id
    vsE = null
    const o = leeVis(id)
    if (!o) return
    vsP++
    try {
      cancelAnimationFrame(vuelo)
      cancelAnimationFrame(vueR)
      for (const k in CA) if (typeof o.ca[k] === "boolean") CA[k] = o.ca[k]
      if (CA.sd && !hayD()) CA.sd = false
      for (const k of VSK) o.ui[k] == null ? k !== "tx" && k !== "tz" && k !== "ti" && k !== "es" && delete UI[k] : (UI[k] = o.ui[k])
      // vistas guardadas antes de que existiera el estilo: arrancan con el de entrada
      if (!o.ui.es && !UI.mq) UI.mq = true
      else if (o.ui.es) UI.es = copV(o.ui.es)
      Object.assign(C3, o.c3)
      Object.assign(SO, o.so)
      guaC()
      nl = Math.max(N[0], Math.min(N[1], o.n))
      esN = Q.some((q) => q.k === o.q) ? o.q : 0
      if (modo === "ed") pest = esN ? "Q" : pest === "Q" ? "T" : pest
      solo3 = !!o.s
      if (o.g !== rv) {
        ponRv(o.g)
        UI.rv = o.g
        guardaUI()
      }
      // en otra pantalla se conserva lo que entra, no la escala
      const k = Math.min(W, A) / o.e[3],
        z = o.e[2] * (Math.abs(k - 1) < 0.15 ? 1 : k),
        q = gV(o.e[0], o.e[1])
      V = { x: -q[0] * z, y: -q[1] * z, z }
      Object.assign(ob, o.o)
      if (o.p) pe = { ...o.p }
      lbK = ""
      if (!$("capas").hidden) capas()
      const m = o.m
      if (m[0] === "c" && corC(m[1])) {
        await abreC(m[1], m[2])
        Object.assign(ob, o.o)
        dib3()
      } else if (m[0] === "3") await abre3(m[1])
      else if (esc3) dos()
      pisos()
      ficha()
      auxiliar()
      pinta()
      if (esc3) arma3()
    } finally {
      vsP--
      vsU = JSON.stringify(fotoV())
    }
  }
  const abreAltV = abreAlt
  abreAlt = function (id) {
    if (vsI != null) {
      guaVis()
      saleE()
    }
    abreAltV(id)
    if (vsI != null) ponVis(id)
  }
  // una escena se ve como se guardó y no cambia la vista propia
  const abreEV = abreE
  abreE = async function (k) {
    if (lmO) return abreEV(k)
    const u = vsE ? mezE(temV()) : temV()
    vsP++
    try {
      vsE = null
      await abreEV(k)
      vsE = { u, e: temV() }
    } finally {
      vsP--
    }
  }
  const abre3V = abre3
  abre3 = function (t) {
    if (!vsP) saleE()
    return abre3V(t)
  }
  const abreCV = abreC
  abreC = function (k, m) {
    if (!vsP) saleE()
    return abreCV(k, m)
  }
  const dosV = dos
  dos = function () {
    if (!vsP) saleE()
    dosV()
  }
  const iniVis = () => {
    ponVis(AL.a)
    vsI = AL.a
    setInterval(guaVis, 1000)
    document.addEventListener("visibilitychange", () => document.hidden && (guaVis(), subeVis()))
    addEventListener("pagehide", guaVis)
  }

  function medir() {
    const b = $("esc").getBoundingClientRect()
    W = b.width || 800
    A = b.height || 600
    document.body.style.setProperty("--eh", b.top + "px")
    document.body.style.setProperty("--ft", $("pr").getBoundingClientRect().bottom + "px")
  }
  let ok = false
  try {
    const g = WEB ? null : localStorage.getItem("mesa-v1")
    if (g) {
      poner(g)
      ok = P.every((p) => E[p.e] && p.m > 0 && vale(p, AB))
    }
  } catch (e) {}
  if (!ok) inicial()
  pintaFj()
  fondo()
  setModo("ed")
  iniciaAl()
  V = { x: -5 * Math.min(W / 620, A / 470), y: -5 * Math.min(W / 620, A / 470), z: Math.min(W / 620, A / 470) }
  pinta()
  const obs = new ResizeObserver(() => {
    const w = W,
      a = A,
      cx = -V.x / V.z,
      cy = -V.y / V.z
    medir()
    if (w !== W || a !== A) {
      redib()
      if (esc3) tam3()
    }
  })
  obs.observe($("esc"))
  if (UI.cf && innerWidth > 820) $("vX").click()
  iniVis()
}
