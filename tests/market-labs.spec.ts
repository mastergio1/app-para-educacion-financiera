import { test, expect } from "@playwright/test";

/** Estas pruebas usan los casos tal como están escritos: en bolívares, con Venezuela. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("rubicon:juego:v1"))
      localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "ve" }));
  });
});

test("desde el banco compara tasa y plazo, restablece y acredita un nuevo bono", async ({
  page,
}) => {
  await page.goto("/#laboratorio-bancario");
  await page
    .getByRole("link", { name: "Tasas de interés", exact: true })
    .click();
  await expect(page).toHaveURL(/#laboratorio-tasas$/);
  const results = page.getByRole("region", { name: "Comparación de precios" });
  await expect(results).toContainText("US$88,00");
  await page.getByLabel("Años hasta el pago").selectOption("2");
  await expect(results).toContainText("US$70,40");
  await expect(results).toContainText("US$90,91");
  await page.getByLabel("Tasa anual de mercado").selectOption("0");
  await expect(results).toContainText("US$110,00");
  await page.getByRole("button", { name: "Restablecer escenario" }).click();
  await expect(page.getByLabel("Años hasta el pago")).toHaveValue("1");
  await expect(results).toContainText("US$88,00");
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Precio ajustado en US$").fill("120");
  await page.getByLabel("Efecto de la tasa").selectOption("down");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa el caso" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await expect(page.getByLabel("Precio ajustado en US$")).toHaveValue("");
  await page.getByLabel("Precio ajustado en US$").fill("100,00");
  await page.getByLabel("Efecto de la tasa").selectOption("down");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Caso resuelto" }),
  ).toBeVisible();
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page.getByText("Valoración de bonos lograda")).toBeVisible();
  await expect(page.getByText("Conversión cambiaria pendiente")).toBeVisible();
});
test("contrasta apreciación y devaluación y resuelve la conversión sin red", async ({
  page,
  context,
}) => {
  await page.goto("/#laboratorio-devaluacion");
  const results = page.getByRole("region", { name: "Comparación en dólares" });
  await expect(results).toContainText("US$88,00");
  await expect(results).toContainText("−12 %");
  await page.getByLabel("Bs por US$1 al cierre").selectOption("1000");
  await expect(results).toContainText("US$132,00");
  await expect(results).toContainText("+32 %");
  await page.getByLabel("Rendimiento local en Bs").selectOption("-10000");
  await expect(results).toContainText("−100 %");
  await page.getByRole("button", { name: "Restablecer escenario" }).click();
  await expect(results).toContainText("US$88,00");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByLabel("Valor al cierre en US$").fill("80");
  await page
    .getByLabel("Valor de un bolívar en dólares")
    .selectOption("weaker");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Caso resuelto" }),
  ).toBeVisible();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page.getByText("Conversión cambiaria lograda")).toBeVisible();
  await expect(page.getByText("Valoración de bonos pendiente")).toBeVisible();
});
test("el acceso antiguo conserva su logro y los tres escenarios admiten navegación y recarga", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:banco:v1:mastered", "1"),
  );
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#laboratorio-bancario"; });
  await page.getByRole("link", { name: "Devaluación", exact: true }).click();
  await page
    .getByRole("link", { name: "Tasas de interés", exact: true })
    .click();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Qué queda al cambiar de moneda?",
  );
  await page
    .getByRole("link", { name: "Liquidez bancaria", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Alcanza el efectivo?",
  );
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page.getByText("Diagnóstico bancario logrado")).toBeVisible();
  await expect(page.getByText("Conversión cambiaria pendiente")).toBeVisible();
});
