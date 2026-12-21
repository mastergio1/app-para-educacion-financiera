import { ledgerLessonKeys } from "../src/progress.ts";
import { test, expect } from "@playwright/test";

test("candidato · desde Inicio se pasa de los laboratorios al boletín sin perder logros", async ({page, context}) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => {
    if (r.url().startsWith("http") && new URL(r.url()).hostname !== "127.0.0.1") errors.push(r.url());
  });
  const tab = (name: string) => page.getByRole("navigation", { name:"Navegación principal" })
    .getByRole("link", {name, exact:true});
  await page.goto("http://127.0.0.1:4176/");
  // La primera recarga no debe interrumpir la descarga inicial para uso sin red.
  // Después de recargar también exigimos que la página esté bajo control del worker.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // Solo sembramos una vez. Si se pierde una marca al recargar, la prueba debe fallar.
  await page.evaluate(key => {
    localStorage.setItem("rubicon:banco:v1:mastered", "1");
    localStorage.setItem(key, "1");
  }, ledgerLessonKeys[0]);
  await page.reload();
  await tab("Laboratorios").press("Enter");
  await expect(tab("Laboratorios")).toHaveAttribute("aria-current","page");
  await expect(page.locator(".lab-hub a[href^='#']")).toHaveCount(5);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("link",{name:/Ver simulación/}).click();
  await expect(page.getByRole("slider",{name:"Paso de la simulación"})).toBeVisible();
  await expect(tab("Laboratorios")).toHaveAttribute("aria-current","page");
  await page.getByRole("link",{name:"← Laboratorios"}).click();
  await page.getByRole("link",{name:/Analizar cartera/}).click();
  await page.getByRole("button",{name:"Ver gráficos de riesgo"}).click();
  await expect(page.locator("main")).toContainText("Sharpe");
  await tab("El Pulso").click();
  await expect(tab("El Pulso")).toHaveAttribute("aria-current","page");
  await expect(page.locator("main")).toContainText("Practica con un caso ficticio");
  await expect(page.locator(".pulse-sources details")).toHaveCount(3);
  await expect(page.locator(".pulse-inbox form")).toHaveCount(0);
  await context.setOffline(false);
  await tab("Aprender").click();
  await expect(page.locator("details.level ol a")).toHaveCount(24);
  expect(await page.evaluate(() => localStorage.getItem("rubicon:banco:v1:mastered"))).toBe("1");
  await expect(page.locator("main")).toContainText("1 de 72 lecciones");
  await tab("Inicio").click();
  await page.reload();
  const resume = page.getByRole("link", {name:/Continuar con la lección 2/});
  await expect(resume).toBeVisible();
  await resume.click();
  await expect(page.getByRole("heading",{name:"Sigue la transferencia"})).toBeVisible();
  expect(errors).toEqual([]);
});
