// La historia del feed. Se arma sola con lo publicado: qué hay, en qué orden y qué viene antes y después
window.HISTORIA = (() => {
  const Y = (l) => (l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + (/^h?i(?!e)/i.test(l[l.length - 1]) ? " e " : " y ") + l[l.length - 1]),
    may = (t) => t[0].toUpperCase() + t.slice(1)
  // corto: nombre en los círculos. que: cómo se lo nombra en la introducción
  const E = {
    1: { corto: "Espacios", que: "la lista de todo lo que tiene" },
    2: { corto: "Mapa", que: "un mapa con fotos" },
    3: { corto: "La manzana", que: "cuántos metros cuadrados suma" },
    4: { corto: "Sectores", que: "cómo se usa cada sector" },
    5: { corto: "Planos", que: "los planos de cada nivel" },
    6: { corto: "Qué falta", que: "lo que el club necesita" },
    7: { corto: "Relaciones", que: "cómo se conecta un espacio con otro" },
    8: { corto: "El partido", que: "las primeras decisiones" },
  }
  // texto de entrada de cada publicación. a: número de la anterior publicada (0 si es la primera)
  const T = {
    1: (a) => (a ? "Esto es todo lo que hay, espacio por espacio." : "Empezamos por lo más simple: hacer la lista. Todos los espacios que hoy tiene el club, uno por uno, con su nivel y su superficie."),
    2: (a) => (a === 1 ? "Con la lista en la mano, salimos a caminarla." : a ? "También lo recorrimos a pie." : "Empezamos caminando el club.") + " Sacamos fotos en cada rincón y las ubicamos en el mapa. Tocá un punto y mirá cómo está hoy.",
    3: (a) => (a === 2 ? "Después de recorrerlo, lo medimos." : a === 1 ? "Con la lista hecha, sumamos." : a ? "Medimos todo." : "Empezamos midiendo.") + " ¿Qué tan grande es Unión y en qué se usa ese lugar?",
    4: (a) => (a === 3 ? "Ese total no se reparte parejo. Cada sector tiene su carácter:" : a ? "Miramos de cerca cada sector:" : "Miramos el club por partes. Cada sector tiene su carácter:") + " hay lugares casi todos techados y otros a cielo abierto.",
    5: (a) => (a === 3 || a === 4 ? "Esos números salen de acá." : a === 2 ? "Lo que se ve en las fotos, visto desde arriba." : a === 1 ? "Y así se acomodan esos espacios." : "Empezamos dibujando lo que hay.") + " Son los planos de la manzana como está hoy, nivel por nivel, del subsuelo a los techos.",
    6: (a) => (a && a < 6 ? "Ya sabemos qué hay. Ahora la pregunta es otra: ¿qué nos hace falta?" : "¿Qué necesita Unión para crecer?") + " Pusimos en una lista los espacios que el club tendría que tener.",
    7: (a) => (a === 6 ? "Una lista no alcanza: hay que saber qué va cerca de qué." : "Un club funciona cuando sus espacios están bien conectados.") + " Dibujamos el camino desde la calle hasta cada lugar.",
    8: (a) => (a ? "Con todo eso sobre la mesa, empezamos a tomar partido." : "Empezamos a tomar partido.") + " Son las primeras ideas de cómo ordenar la manzana. Todavía se discuten.",
  }
  const general = (e, a) => (a ? "Seguimos con esto: " : "Empezamos por acá: ") + e.titulo.toLowerCase() + "."
  // cuántas láminas hay para pasar
  const desliza = (k, t) => (k > 1 ? ` ${t === "pdf" ? "Pasá las páginas" : t === 5 ? "Subí de nivel deslizando" : "Deslizá para verlo"}.` : "")
  function arma(l) {
    const ns = l.map((e) => e.n),
      hay = ns.filter((n) => n <= 5),
      sig = ns.filter((n) => n > 5),
      ult = ns[ns.length - 1],
      que = ns.filter((n) => E[n]).map((n) => E[n].que)
    const titulo = !sig.length ? "Lo que hoy tenemos" : !hay.length ? "Hacia dónde vamos" : "De lo que hay a lo que viene"
    const intro = !l.length
      ? ""
      : !sig.length
        ? `Antes de pensar el Unión del futuro, miramos el de hoy. Acá vas a encontrar ${Y(que)}.`
        : !hay.length
          ? `Estamos pensando la manzana de Unión. Acá te contamos ${Y(que.length ? que : ["en qué estamos"])}.`
          : `Primero miramos el Unión de hoy; después, el que queremos. Acá vas a encontrar ${Y(que)}.`
    const cierre = !l.length
      ? ""
      : ult <= 5
        ? (ns.length < 3 ? "Esto recién empieza. " : "Este es el Unión de hoy. ") + "Lo que sigue es preguntarnos qué necesita el club para los próximos años."
        : ult === 6
          ? "Ya sabemos qué hace falta. Lo que sigue es ver cómo se conecta."
          : ult === 7
            ? "Lo que sigue es darle lugar a cada cosa en la manzana."
            : ult === 8
              ? "Lo que sigue es convertir estas ideas en un anteproyecto."
              : "Seguimos trabajando. Volvé a pasar por acá."
    return {
      titulo,
      intro,
      cierre,
      posts: l.map((e, i) => {
        const a = i ? ns[i - 1] : 0
        return { n: e.n, corto: (E[e.n] || { corto: e.titulo.split(" ").slice(0, 2).join(" ") }).corto, texto: e.texto_publico || (T[e.n] ? T[e.n](a) : general(e, a)) + desliza(e.k, e.pdf ? "pdf" : e.n), propio: !!e.texto_publico }
      }),
    }
  }
  return { arma, Y, may }
})()
