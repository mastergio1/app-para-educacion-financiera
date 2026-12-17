import { expect, test } from "@playwright/test";

/** Estas pruebas usan los casos tal como están escritos: en bolívares, con Venezuela. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("rubicon:juego:v1"))
      localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "ve" }));
  });
});

test("completa las lecciones, practica un registro y acredita solo un caso nuevo", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#organiza-saldos"; });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Dónde está mi dinero?",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  await page.getByLabel("Importe en Bs").fill("201");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await expect(page.getByRole("alert")).toContainText("saldo");
  await page.getByLabel("Importe en Bs").fill("100,00");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  const practice = page.getByRole("region", { name: "Saldos de práctica" });
  await expect(practice).toContainText("US$28,00");
  await page.getByLabel("Movimiento").selectOption("transfer");
  await page.getByLabel("Importe en Bs").fill("250");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await expect(practice).toContainText("Bs 550,00");
  await expect(practice).toContainText("US$28,00");
  await page.getByRole("button", { name: "Resolver el caso" }).click();
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Saldo final del banco en Bs").fill("680");
  await page.getByLabel("Total equivalente en US$").fill("0");
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa tus saldos" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page.getByLabel("Saldo final del banco en Bs").fill("800");
  await page.getByLabel("Total equivalente en US$").fill("25,00");
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Saldo reconstruido" }),
  ).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText("Reconstrucción de saldos lograda"),
  ).toBeVisible();
  await expect(page.getByText("Diagnóstico bancario pendiente")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Por practicar" }),
  ).toBeVisible();
});

test("las lecciones se reanudan sin acreditar la competencia ni alterar logros previos", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("rubicon:banco:v1:mastered", "1");
    localStorage.setItem("rubicon:comisiones:v1:mastered", "1");
  });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/#organiza-saldos");
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(
    page.getByRole("heading", { name: "Sigue la transferencia" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText("Reconstrucción de saldos pendiente"),
  ).toBeVisible();
  await expect(page.getByText("Diagnóstico bancario logrado")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "¡Lo lograste!" }),
  ).toBeVisible();
});

test("el diagnóstico inicial da orientación y persiste separado de la competencia", async ({
  page,
}) => {
  await page.goto("/#organiza-saldos");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await page.getByLabel("Saldo final del banco en Bs").fill("320");
  await page.getByLabel("Total equivalente en US$").fill("0");
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Empieza con las lecciones" }),
  ).toBeVisible();
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText("Diagnóstico inicial: conviene practicar."),
  ).toBeVisible();
  await expect(
    page.getByText("Reconstrucción de saldos pendiente"),
  ).toBeVisible();
});
