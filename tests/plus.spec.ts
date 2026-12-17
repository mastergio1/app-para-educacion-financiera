import { expect, test } from "@playwright/test";

const app = "http://127.0.0.1:4175";
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: "reduce" as const };
const played = { version: 1, country: "ve", onboarded: true, introDone: "2026-12-10" };

test("sin servidor, Plus explica qué trae y que se activa en la versión en línea", async ({ page }) => {
  await page.addInitScript((state) => localStorage.setItem("rubicon:juego:v1", JSON.stringify(state)), played);
  await page.goto("/?hoy=2026-12-16");
  await expect(page.getByRole("link", { name: "Rubicon Plus" })).toHaveCount(0);
  await page.goto("/?hoy=2026-12-16#plus");
  await expect(page.getByRole("heading", { level: 1, name: "Rubicon Plus" })).toBeVisible();
  await expect(page.locator(".plus-benefits li")).toHaveCount(5);
  await expect(page.getByText("Próximamente")).toHaveCount(0);
  await expect(page.getByText(/Plus se activa en la versión en línea/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Probar 7 días gratis" })).toHaveCount(0);
  await expect(page.getByText("Pídele a tu representante")).toHaveCount(0);
  // En el perfil no aparece la vista previa de Plus si no hay cómo activarlo.
  await page.goto("/?hoy=2026-12-16#yo");
  await expect(page.locator(".plus-gate")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("probar 7 días, ver la insignia, sumar un código y recuperar Plus en otro teléfono", async ({ browser }) => {
  const ctx = await browser.newContext(phone);
  await ctx.addInitScript((state) => {
    if (!localStorage.getItem("rubicon:juego:v1")) localStorage.setItem("rubicon:juego:v1", JSON.stringify(state));
  }, played);
  const page = await ctx.newPage();
  // Plus no se ofrece en el perfil del estudiante: se llega por su enlace.
  await page.goto(`${app}/?hoy=2026-12-16#yo`);
  await expect(page.locator(".plus-gate")).toHaveCount(0);
  await page.goto(`${app}/?hoy=2026-12-16#plus`);
  await expect(page.getByRole("heading", { level: 1, name: "Rubicon Plus" })).toBeVisible();
  await expect(page.locator(".plus-price")).toContainText("US$2,99");
  await expect(page.locator(".plus-price")).toContainText("bolívares");

  await page.getByRole("button", { name: "Probar 7 días gratis" }).click();
  const status = page.locator(".plus-status");
  await expect(status).toContainText("Tienes Plus");
  await expect(status).toContainText("Prueba gratis · hasta el 22 de diciembre de 2026 · quedan 7 días");
  const key = (await page.locator(".plus-key .class-code").textContent())!.trim();
  expect(key).toMatch(/^PLUS(-[A-Z2-9]{4}){4}$/);
  await expect(page.getByRole("button", { name: "Probar 7 días gratis" })).toHaveCount(0);

  // Un código suma sus 30 días al final de la prueba; escrito en minúsculas también vale.
  await page.locator("summary", { hasText: "Tengo un código" }).click();
  await page.getByLabel("Código Plus").fill("rub-prue-bapx-us22");
  await page.getByRole("button", { name: "Activar código" }).click();
  await expect(status).toContainText("Mensual · hasta el 21 de enero de 2027");
  await expect(page.getByLabel("Código Plus")).toHaveValue("");
  await page.getByLabel("Código Plus").fill("RUB-PRUE-BAPX-US22");
  await page.getByRole("button", { name: "Activar código" }).click();
  await expect(page.getByRole("alert")).toContainText("ya se usó");

  // La insignia aparece en el perfil y funciona sin conexión.
  await page.goto(`${app}/?hoy=2026-12-17#yo`);
  await expect(page.locator(".me .eyebrow .plus-badge")).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await ctx.setOffline(true);
  await page.reload();
  await expect(page.locator(".me .eyebrow .plus-badge")).toBeVisible();
  await ctx.setOffline(false);

  // Quitar Plus de este teléfono no regala otra prueba gratis.
  await page.goto(`${app}/?hoy=2026-12-18#plus`);
  await page.getByRole("button", { name: "Quitar Plus de este teléfono", exact: true }).click();
  await page.getByRole("button", { name: "Sí, quitar Plus de este teléfono" }).click();
  await expect(page.locator(".plus-key")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Probar 7 días gratis" })).toHaveCount(0);

  // Otro teléfono: con la clave se recupera Plus.
  const other = await browser.newContext(phone);
  const second = await other.newPage();
  await second.goto(`${app}/?hoy=2026-12-18#plus`);
  await second.locator("summary", { hasText: "Ya tengo Plus en otro teléfono" }).click();
  await second.getByLabel("Clave Plus").fill("plus " + key.slice(5).toLowerCase().replaceAll("-", " "));
  await second.getByRole("button", { name: "Recuperar Plus" }).click();
  await expect(second.locator(".plus-status")).toContainText("Mensual · hasta el 21 de enero de 2027");
  await expect(second.locator(".plus-key .class-code")).toHaveText(key);

  // Al vencer, el servidor lo confirma y la app deja de mostrar Plus.
  await second.goto(`${app}/?hoy=2027-01-25#plus`);
  await expect(second.locator(".plus-status")).toContainText("Tu Plus terminó el 21 de enero de 2027");
  await expect(second.locator(".plus-start details[open] summary")).toHaveText("Tengo un código");
  await second.goto(`${app}/?hoy=2027-01-25#yo`);
  await expect(second.locator(".plus-badge")).toHaveCount(0);
  await ctx.close();
  await other.close();
});

test("a quien es menor de 18 no se le muestra ningún pago: se le propone pedírselo a su representante", async ({ browser }) => {
  const ctx = await browser.newContext(phone);
  await ctx.addInitScript((state) => {
    if (!localStorage.getItem("rubicon:juego:v1")) localStorage.setItem("rubicon:juego:v1", JSON.stringify(state));
  }, played);
  const page = await ctx.newPage();
  await page.goto(`${app}/?hoy=2026-12-16#plus`);
  const pay = page.locator(".plus-pay");
  await expect(pay).toContainText("¿tienes 18 años o más?");
  await expect(pay.getByRole("link")).toHaveCount(0);
  await pay.getByRole("button", { name: "No, soy menor de 18" }).click();
  await expect(pay.getByRole("heading", { name: "Pídele a tu representante" })).toBeVisible();
  const share = pay.getByRole("link", { name: "Enviar por WhatsApp" });
  const href = decodeURIComponent((await share.getAttribute("href"))!);
  expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
  expect(href).toContain("#plus");
  await expect(pay.getByRole("link", { name: /Pedir el plan/ })).toHaveCount(0);
  await expect(pay).not.toContainText("Zelle");
  // La elección se recuerda, y se puede corregir.
  await page.reload();
  await expect(pay.getByRole("heading", { name: "Pídele a tu representante" })).toBeVisible();
  await pay.getByRole("button", { name: "Me equivoqué de edad" }).click();
  await pay.getByRole("button", { name: "Sí, tengo 18 o más" }).click();
  await expect(pay).toContainText("pago móvil, transferencia, Zelle o Binance Pay");
  const annual = pay.getByRole("link", { name: "Pedir el plan anual por WhatsApp" });
  expect(decodeURIComponent((await annual.getAttribute("href"))!)).toBe(
    "https://wa.me/584140000000?text=Hola, quiero un código de Rubicon Plus, plan anual (US$19,99).",
  );
  await expect(pay).toContainText("No hay renovación automática");
  // Un código inventado no activa nada.
  await page.locator("summary", { hasText: "Tengo un código" }).click();
  await page.getByLabel("Código Plus").fill("RUB-AAAA-BBBB-CCCC");
  await page.getByRole("button", { name: "Activar código" }).click();
  await expect(page.getByRole("alert")).toContainText("No encontramos ese código");
  await expect(page.locator(".plus-status")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await ctx.close();
});

test("aunque haya servidor, el estudiante no ve Plus ni Planes; su enlace sigue funcionando", async ({ browser }) => {
  const ctx = await browser.newContext(phone);
  await ctx.addInitScript((state) => localStorage.setItem("rubicon:juego:v1", JSON.stringify(state)), played);
  const page = await ctx.newPage();
  await page.goto(`${app}/?hoy=2026-12-16`);
  await expect(page.getByRole("link", { name: /Plus|planes/i })).toHaveCount(0);
  await page.goto(`${app}/?hoy=2026-12-16#plus`);
  await page.getByRole("link", { name: "Comparar Gratis y Plus" }).click();
  await expect(page.getByRole("heading", { name: "Planes de Rubicon" })).toBeVisible();
  await page.getByRole("link", { name: "Ver Rubicon Plus" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Rubicon Plus" })).toBeVisible();
  await ctx.close();
});
