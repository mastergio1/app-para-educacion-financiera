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

async function signIn(page: Page, email: string, restores = false) {
  await page.goto(`${app}/?hoy=2026-12-20#yo`);
  const box = page.getByRole("region", { name: "Guardar mi progreso" });
  await box.getByLabel("Tu correo").fill(email);
  await box.getByRole("button", { name: "Enviarme un código" }).click();
  await expect(box).toContainText(`Te enviamos un código a ${email}`);
  await box.getByLabel("Código de 6 dígitos").fill(lastCode(email));
  // Una restauración redibuja «Yo» en la misma URL. Esperar la URL sola deja pasar la página anterior.
  const loaded = restores ? page.waitForEvent("load") : null;
  await box.getByRole("button", { name: "Entrar" }).click();
  await loaded;
}

test("con el correo, el nivel del test vuelve en otro teléfono y no hay que repetirlo", async ({ browser }) => {
  const email = `ana-${Date.now()}@example.test`;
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
  await signIn(b, email, true);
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
  const restored = c.waitForEvent("load");
  await choice.getByRole("button", { name: "Traer el progreso guardado" }).click();
  await restored;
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

test("con dos avances, ni esperar, ni ocultar la app, ni recargar eligen una copia", async ({ browser }) => {
  test.setTimeout(60000);
  const email = `copias-${Date.now()}@example.test`;
  const first = "rubicon:saldos:v1:lesson-1";
  const second = "rubicon:saldos:v1:lesson-2";
  const state = (p: Page) => p.evaluate(keys => keys.map(k => localStorage.getItem(k)), [first, second]);
  const a = await browser.newPage(phone);
  await a.addInitScript(key => localStorage.setItem(key, "1"), first);
  await signIn(a, email);
  await expect(a.locator(".save-progress [role=status]")).toContainText("Tu progreso queda guardado");
  await a.close();

  // El fallo simulado debe pasar por el interceptor de Playwright también en WebKit.
  const b = await browser.newPage({ ...phone, serviceWorkers: "block" });
  await b.clock.install();
  await b.addInitScript(key => {
    if (!sessionStorage.getItem("iniciado")) {
      sessionStorage.setItem("iniciado", "1");
      localStorage.setItem(key, "1");
    }
  }, second);
  const writes: string[] = [];
  b.on("request", req => {
    if (req.method() === "PUT" && req.url().endsWith("/cuenta/progreso")) writes.push(req.method());
  });
  await signIn(b, email);
  const choice = b.getByRole("group", { name: "¿Qué progreso usas?" });
  await expect(choice).toBeVisible();
  await b.clock.fastForward(21000);
  await b.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await b.reload();
  await expect(choice).toBeVisible();
  await b.clock.fastForward(21000);
  expect(await state(b)).toEqual([null, "1"]);
  expect(writes).toHaveLength(0);

  // Incluso después de un fallo al elegir la copia local, el servidor conserva la primera.
  const keep = choice.getByRole("button", { name: "Quedarme con el de este teléfono" });
  await b.route("**/api/cuenta/progreso", r => r.abort(), {times: 1});
  await keep.click();
  await expect(b.getByRole("alert")).toContainText("Sin conexión");
  await expect(choice).toBeVisible();
  await b.clock.fastForward(21000);
  expect(writes).toHaveLength(1);
  const c = await browser.newPage(phone);
  await signIn(c, email, true);
  expect(await state(c)).toEqual(["1", null]);
  await c.close();

  await keep.click();
  await expect(b.locator(".save-progress [role=status]")).toContainText("Se guardó el progreso de este teléfono");
  expect(writes).toHaveLength(2);
  await b.route("**/api/cuenta/progreso", r => r.fulfill({ status: 503, json: { error: "Guardado temporalmente no disponible." } }));
  await b.getByRole("button", { name: "Guardar ahora" }).click();
  await expect(b.getByRole("alert")).toContainText("temporalmente no disponible");
  await expect(b.locator(".save-progress [role=status]")).toHaveCount(0);
  await b.close();
  const d = await browser.newPage(phone);
  await signIn(d, email, true);
  expect(await state(d)).toEqual([null, "1"]);
  await d.close();
});
