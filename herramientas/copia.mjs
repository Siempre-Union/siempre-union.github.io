// Copia de respaldo de lo publicado, para que Ver funcione aunque la base no responda. Usa la clave pública: no puede leer borradores
import fs from "node:fs"
import path from "node:path"
const c = fs.readFileSync("config.js", "utf8"),
  url = (c.match(/url:\s*"([^"]*)"/) || [])[1],
  clave = (c.match(/clave:\s*"([^"]*)"/) || [])[1]
if (!url || !clave) process.exit(0)
const H = { apikey: clave }
if (clave.startsWith("eyJ")) H.Authorization = "Bearer " + clave
const lee = async (q) => {
  const r = await fetch(`${url}/rest/v1/${q}`, { headers: H })
  if (!r.ok) throw new Error(q + " " + r.status)
  return r.json()
}
const entregables = await lee("entregables?select=n,mes,instancia,titulo,estado,texto_publico,publicado&publicado=eq.true&order=n"),
  todas = await lee("piezas?select=id,entregable,tipo,titulo,detalle,destino,mime,bytes,orden,publicado&publicado=eq.true&order=orden"),
  piezas = []
const van = new Set()
for (const p of todas) {
  if (p.tipo === "archivo") {
    if (!/^\d\d\/[\w-]+(\.[a-z0-9]{1,8})?$/.test(p.destino) || p.bytes > 20 * 1048576) continue
    const f = path.join("copia", p.destino)
    if (!fs.existsSync(f)) {
      const r = await fetch(`${url}/storage/v1/object/entregables/${p.destino}`, { headers: H })
      if (!r.ok) continue
      fs.mkdirSync(path.dirname(f), { recursive: true })
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()))
    }
    van.add(p.destino)
  }
  piezas.push(p)
}
for (const d of fs.readdirSync("copia")) if (/^\d\d$/.test(d)) for (const f of fs.readdirSync("copia/" + d)) if (!van.has(d + "/" + f)) fs.rmSync(`copia/${d}/${f}`)
fs.writeFileSync("copia/publico.json", JSON.stringify({ entregables, piezas }, null, 1))
console.log(entregables.length, "entregables,", piezas.length, "elementos")
