// Junta los archivos «rubicon-piloto.csv» de varios teléfonos y arma la tabla de la sección 7
// de la propuesta. Uso: node scripts/piloto-resumen.mjs carpeta-o-archivos...
// También acepta una sola hoja con muchas filas (las cabeceras repetidas se ignoran).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const files = process.argv.slice(2).flatMap((p) =>
  statSync(p).isDirectory()
    ? readdirSync(p)
        .filter((f) => f.endsWith(".csv"))
        .map((f) => join(p, f))
    : [p],
);
if (!files.length) {
  console.error("Uso: node scripts/piloto-resumen.mjs <carpeta o archivos .csv>");
  process.exit(1);
}

let header = null;
const rows = [];
for (const file of files)
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = line.split(",");
    if (cells[0] === "formato") {
      header = cells;
      continue;
    }
    if (!header) continue;
    rows.push(Object.fromEntries(header.map((k, i) => [k, cells[i] ?? ""])));
  }

// La misma persona puede enviar su fila dos veces (a los 14 y a los 37 días): se queda la más reciente.
const latest = new Map();
for (const row of rows.splice(0)) {
  const key = row.codigo || Symbol();
  const before = latest.get(key);
  if (!before || Number(row.dias_desde_inicio) >= Number(before.dias_desde_inicio)) latest.set(key, row);
}
rows.push(...latest.values());

const num = (v) => (v === "" ? null : Number(v));
const pct = (n, d) => (d ? `${Math.round((n / d) * 100)} %` : "—");
/** Proporción de «1» entre las filas que ya tienen respuesta (las vacías aún no se pueden medir). */
function share(key, filter = () => true) {
  const known = rows.filter(filter).filter((r) => r[key] !== "");
  const yes = known.filter((r) => r[key] === "1").length;
  return { text: pct(yes, known.length), base: known.length };
}

const intro = share("primera_leccion");
const d1 = share("volvio_d1");
const d7 = share("volvio_d7");
const d30 = share("volvio_d30");
const streak = share("racha_7", (r) => r.primera_leccion === "1");
const kept = share("siguio_tras_protector");
const asked = rows.reduce((t, r) => t + (num(r.preguntas) ?? 0), 0);
const right = rows.reduce((t, r) => t + (num(r.aciertos_primer_intento) ?? 0), 0);

const table = [
  ["Métrica", "Resultado", "Base", "Meta inicial"],
  ["Terminan la primera lección", intro.text, intro.base, "80 % o más"],
  ["Vuelven al día siguiente (D1)", d1.text, d1.base, "Línea base"],
  ["Vuelven la segunda semana (D7)", d7.text, d7.base, "Línea base"],
  ["Vuelven al mes (D30)", d30.text, d30.base, "Línea base"],
  ["Llegan a 7 días de racha (de quienes terminan la 1.ª lección)", streak.text, streak.base, "25 %"],
  ["Siguen una semana después de un protector o descanso", kept.text, kept.base, "Más de 50 %"],
  ["Aciertan al primer intento", pct(right, asked), `${asked} preguntas`, "Entre 60 % y 85 %"],
];
console.log(`Personas: ${rows.length} (de ${files.length} archivo${files.length === 1 ? "" : "s"}; las filas repetidas por código cuentan una vez)\n`);
console.log(table.map((r) => `| ${r.join(" | ")} |`).join("\n").replace(/\n/, "\n|---|---|---|---|\n"));
const countries = Object.entries(Object.groupBy(rows, (r) => r.pais)).map(([k, v]) => `${k}: ${v.length}`);
console.log(`\nPor país: ${countries.join(" · ")}`);
