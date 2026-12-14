import { test, expect } from "@playwright/test";

test("organiza la semana, reintenta con otro caso y conserva la competencia sin red", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir módulo de compromisos" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Qué dinero no debo comprometer?",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(
    page.getByRole("heading", { name: "Ordena los vencimientos" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  const summary = page.getByRole("region", { name: "Balance de la semana" });
  await expect(summary).toContainText("Faltan US$10,00");
  await page.getByRole("radio", { name: /Cobro parcial/ }).check();
  await expect(summary).toContainText("Quedan US$15,00 libres");
  await page.getByRole("radio", { name: /Cobro completo/ }).check();
  await expect(summary).toContainText("Quedan US$50,00 libres");
  await page.getByRole("button", { name: "Resolver el caso" }).click();
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page
    .getByLabel("Pago que atenderías primero")
    .selectOption({ label: "Medicinas" });
  await page.getByLabel("Margen en US$").fill("9,50");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa tu plan" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page
    .getByLabel("Pago que atenderías primero")
    .selectOption({ label: "Transporte" });
  await page.getByLabel("Margen en US$").fill("15,00");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Plan de pagos logrado" }),
  ).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Priorización de pagos lograda")).toBeVisible();
  await expect(
    page.getByText("Reconstrucción de saldos pendiente"),
  ).toBeVisible();
});
test("diagnóstico y lectura no acreditan; se conserva el progreso previo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:saldos:v1:mastered", "1"),
  );
  await page.goto("/#organiza-compromisos");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await page
    .getByLabel("Pago que atenderías primero")
    .selectOption({ label: "Alimentos" });
  await page.getByLabel("Margen en US$").fill("10");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Reconociste la prioridad y el margen" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("Diagnóstico de pagos: ambos criterios correctos."),
  ).toBeVisible();
  await expect(page.getByText("Priorización de pagos pendiente")).toBeVisible();
  await expect(
    page.getByText("Reconstrucción de saldos lograda"),
  ).toBeVisible();
});

test("en pantalla de 320 px se lee la portada y se puede acreditar un margen negativo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/#organiza-compromisos");
  await page
    .getByRole("heading", { name: "¿Qué dinero no debo comprometer?" })
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await page
    .getByLabel("Pago que atenderías primero")
    .selectOption("Medicinas");
  await page.getByLabel("Margen en US$").fill("−9,50");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Plan de pagos logrado" }),
  ).toBeVisible();
});
