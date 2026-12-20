import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const app = "http://127.0.0.1:4175";
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: "reduce" as const };
const inbox = ".e2e-datos/codigos.jsonl";

/** Último código enviado a ese correo (el servidor de pruebas los anota en un archivo). */
function lastCode(email: string) {
  const lines = readFileSync(inbox, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { to: string; code: string });
  return lines.filter((l) => l.to === email).at(-1)!.code;
}

async function signIn(page: Page, email: string) {
  await page.goto(`${app}/?hoy=2026-12-20#yo`);
  const box = page.getByRole("region", { name: "Guardar mi progreso" });
  await box.getByLabel("Tu correo").fill(email);
  await box.getByRole("button", { name: "Enviarme un código" }).click();
  await expect(box).toContainText(`Te enviamos un código a ${email}`);
  await box.getByLabel("Código de 6 dígitos").fill(lastCode(email));
  await box.getByRole("button", { name: "Entrar" }).click();
}

test("con el correo, el nivel del test vuelve en otro teléfono y no hay que repetirlo", async ({ browser }) => {
  const email = `ana-${Date.now()}@ejemplo.com`;
  // Teléfono 1: hace el test, queda en el Nivel 2 y guarda su progreso.
  const one = await browser.newContext(phone);
  const a = await one.newPage();
  await a.goto(`${app}/?hoy=2026-12-20#ubicacion`);
  await a.getByRole("button", { name: "Empezar el test" }).click();
  for (const answer of ["US$22", "Nada: faltan US$10 para lo necesario", "Cancelar la plataforma que no usa: bajan a US$18"])
    await a.getByRole("button", { name: answer }).click();
  for (let i = 0; i < 2; i++) await a.getByRole("button", { name: "No lo sé" }).click();
  await expect(a.getByRole("heading", { level: 1 })).toHaveText("Empiezas en el Nivel 2: Ahorro sin sustos");
  await expect(a.locator(".save-hint")).toContainText("guarda tu progreso con tu correo");
  await signIn(a, email);
  const box = a.getByRole("region", { name: "Guardar mi progreso" });
  await expect(box).toContainText(`Tu progreso se guarda solo con ${email}`);
  await expect(box.getByRole("status")).toContainText("Tu progreso queda guardado con tu correo");

  // Teléfono 2, sin nada: entra con el mismo correo y el avance vuelve solo.
  const two = await browser.newContext(phone);
  const b = await two.newPage();
  await signIn(b, email);
  await b.waitForURL(/#yo/);
  await expect(b.getByRole("region", { name: "Guardar mi progreso" })).toContainText(`Tu progreso se guarda solo con ${email}`);
  await b.goto(`${app}/?hoy=2026-12-20`);
  await expect(b.getByRole("heading", { level: 1 })).toHaveText("Una meta que sí puedo sostener");
  await expect(b.locator(".next-lesson")).toContainText("Nivel 2 · Ahorro sin sustos");

  // Si el teléfono ya tenía avance, se pregunta cuál usar.
  const three = await browser.newContext(phone);
  await three.addInitScript(() => {
    if (sessionStorage.getItem("ya")) return;
    sessionStorage.setItem("ya", "1");
    localStorage.setItem("rubicon:saldos:v1:lesson-1", "1");
  });
  const c = await three.newPage();
  await signIn(c, email);
  const choice = c.getByRole("group", { name: "¿Qué progreso usas?" });
  await expect(choice).toContainText("Encontramos un progreso guardado");
  await choice.getByRole("button", { name: "Traer el progreso guardado" }).click();
  await expect(c.getByRole("region", { name: "Guardar mi progreso" })).toContainText(`Tu progreso se guarda solo con ${email}`);
  await c.goto(`${app}/?hoy=2026-12-20`);
  await expect(c.getByRole("heading", { level: 1 })).toHaveText("Una meta que sí puedo sostener");
  expect(await c.evaluate(() => localStorage.getItem("rubicon:saldos:v1:lesson-1"))).toBeNull();

  // Salir en un teléfono deja el avance donde está; la cuenta sigue en los otros.
  await b.goto(`${app}/?hoy=2026-12-20#yo`);
  await b.getByRole("button", { name: "Salir en este teléfono" }).click();
  await expect(b.getByRole("region", { name: "Guardar mi progreso" }).getByLabel("Tu correo")).toBeVisible();
  await Promise.all([one.close(), two.close(), three.close()]);
});

test("sin servidor de correo, «Guardar mi progreso» no aparece", async ({ page }) => {
  await page.goto("/?hoy=2026-12-20#yo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yo");
  await expect(page.getByRole("region", { name: "Guardar mi progreso" })).toHaveCount(0);
});
