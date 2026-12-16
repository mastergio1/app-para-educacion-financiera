import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

/** Versión visible en «Yo»: fecha de la compilación y commit, para los reportes del piloto y la beta. */
function version(): string {
  if (process.env.APP_VERSION) return process.env.APP_VERSION;
  // Al desplegar sin git (Ample), la exportación deja la versión escrita en version.txt.
  try {
    const written = readFileSync("version.txt", "utf8").trim();
    if (written) return written.slice(0, 60);
  } catch {
    // Sin archivo: se arma con la fecha y el commit.
  }
  const date = new Date().toISOString().slice(0, 10);
  try {
    const sha = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return sha ? `${date} · ${sha}` : date;
  } catch {
    return date;
  }
}

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version()) },
});
