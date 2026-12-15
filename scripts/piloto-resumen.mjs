// Junta los archivos «rubicon-piloto.csv» de varios teléfonos y arma la tabla de la sección 7
// de la propuesta. Es el mismo resumen que muestra el modo docente de la app (#docente).
// Uso: node scripts/piloto-resumen.mjs [--aula AULA-XXXX] carpeta-o-archivos...
// También acepta una sola hoja con muchas filas (las cabeceras repetidas se ignoran).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseRows, percentText, summarize } from "../src/game/classroom.ts";

const args = process.argv.slice(2);
const at = args.indexOf("--aula");
const classCode = at >= 0 ? args.splice(at, 2)[1]?.toUpperCase() : null;
const files = args.flatMap((p) =>
  statSync(p).isDirectory()
    ? readdirSync(p)
        .filter((f) => f.endsWith(".csv"))
        .map((f) => join(p, f))
    : [p],
);
if (!files.length) {
  console.error("Uso: node scripts/piloto-resumen.mjs [--aula AULA-XXXX] <carpeta o archivos .csv>");
  process.exit(1);
}

const rows = files.flatMap((f) => parseRows(readFileSync(f, "utf8")));
const s = summarize(rows, classCode);
const table = [
  ["Métrica", "Resultado", "Base", "Meta del grupo"],
  ...s.metrics.map((m) => [m.label, percentText(m.value) + (m.met === true ? " ✓" : ""), m.baseLabel, m.goal]),
];
console.log(
  `Personas: ${s.people} (de ${files.length} archivo${files.length === 1 ? "" : "s"}; las filas repetidas por código cuentan una vez)` +
    (s.otherClasses ? ` · ${s.otherClasses} de otras clases quedaron fuera` : "") +
    "\n",
);
console.log(table.map((r) => `| ${r.join(" | ")} |`).join("\n").replace(/\n/, "\n|---|---|---|---|\n"));
if (s.classChallenge)
  console.log(
    `\nReto de clase de esta semana: ${s.classChallenge.played} lo jugaron · ${s.classChallenge.right} de ${s.classChallenge.total} aciertos (${percentText(s.classChallenge.right / s.classChallenge.total)})`,
  );
console.log(`\nPor país: ${s.countries.map(([k, n]) => `${k}: ${n}`).join(" · ")}`);
