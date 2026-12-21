// Verificación de solo lectura, previa a preparar una entrega. No publica ni descarga código.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const requireState = (condition, message) => {
  if (!condition) throw new Error(message);
};
requireState(git("branch", "--show-current") === "main", "La entrega debe salir de main.");
requireState(!git("status", "--porcelain"), "Hay cambios locales. Consérvalos antes de continuar.");
requireState(!existsSync("version.txt") && !process.env.APP_VERSION,
  "Hay una versión manual. Comprueba que la compilación pueda leer el commit de Git.");
const head = git("rev-parse", "HEAD");
const remote = git("ls-remote", "--symref", "origin", "HEAD", "refs/heads/main").split("\n");
requireState(remote.includes("ref: refs/heads/main\tHEAD"), "Revisa la rama predeterminada de origin.");
requireState(remote.includes(head + "\tHEAD") && remote.includes(head + "\trefs/heads/main"),
  "El commit local y main en GitHub son distintos. Revisa los cambios antes de preparar la entrega.");
console.log("main coincide con la rama predeterminada de origin.", head);
