// Abre la mesa: ingreso, datos y alternativas. Sin ingresar no se descarga nada del programa
const V_MESA = new URLSearchParams(document.currentScript.src.split("?")[1] || "").get("m")
;(async () => {
  const cartel = (t, b) => {
    const d = document.getElementById("abre")
    d.innerHTML = ""
    const p = document.createElement("p")
    p.textContent = t
    d.append(p)
    const a = document.createElement("a")
    a.href = b[1]
    a.textContent = b[0]
    d.append(a)
  }
  try {
    if (!CAU.lista) return cartel("La base todavía no está conectada.", ["Volver", "./"])
    const yo = await CAU.yo()
    if (!yo) return location.replace("./?a=" + encodeURIComponent("mesa.html" + location.search))
    const [d, filas, diagramas] = await Promise.all([CAU.datos(), CAU.alternativas(), CAU.diagTodo()])
    if (!d.programa || !d.base || !d.existente) return cartel("Faltan los datos de la mesa. Se cargan una sola vez desde los entregables.", ["Ir a cargarlos", "./"])
    window.CAU_DATOS = { programa: JSON.parse(d.programa), base: JSON.parse(d.base), existente: JSON.parse(d.existente), secuencia: d.secuencia || "", plazas: d.plazas || "{}", diagramas, ambientes: d.ambientes || "", estructura: d.estructura || "", planos: d.planos || "", vistas: Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith("vista:"))) }
    window.CAU_WEB = { nube: CAU, yo, filas }
    const s = document.createElement("script")
    s.src = "mesa.js" + (V_MESA ? "?v=" + V_MESA : "")
    s.onload = () => document.getElementById("abre").remove()
    s.onerror = () => cartel("No se pudo abrir la mesa.", ["Probar de nuevo", location.href])
    document.body.append(s)
  } catch (e) {
    cartel("No se pudo conectar. Revisá internet y probá de nuevo.", ["Probar de nuevo", location.href])
  }
})()
