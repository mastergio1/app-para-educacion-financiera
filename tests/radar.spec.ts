import { test, expect } from "@playwright/test";

test("desde el aula modifica pesos y shock y evita valorar una cartera incompleta", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir Radar de Carteras" }).click();
  await expect(page).toHaveURL(/#radar-carteras$/);
  const results = page.getByRole("region", { name: "Resultado de la cartera" });
  await expect(results).toContainText("0,25");
  await expect(results).toContainText("US$90,00");
  await page.getByRole("button", { name: "70 % en Cacao" }).click();
  await expect(results).toContainText("0,52");
  await expect(results).toContainText("US$72,00");
  await page.getByLabel("Peso de Cacao").fill("");
  await expect(results).toContainText("Completa los cuatro pesos");
  await expect(results).not.toContainText("US$72,00");
  await page.getByLabel("Peso de Cacao").fill("69");
  await expect(results).toContainText("99 %");
  await page.getByRole("button", { name: "Cuatro partes iguales" }).click();
  await page.getByLabel("Escenario adverso").selectOption("all");
  await expect(results).toContainText("US$80,00");
  await page.getByLabel("Recorrido de la cartera").selectOption("newPeak");
  const history = page.getByRole("region", { name: "Caída desde un máximo" });
  await expect(history).toContainText("40 %");
  await page.getByLabel("Recorrido de la cartera").selectOption("missing");
  await expect(history).toContainText("Falta un cierre");
  await expect(history).not.toContainText("40 %");
});

test("la caída inicial se conserva y solo un caso completo acredita aun sin red", async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:banco:v1:mastered", "1"),
  );
  await page.goto("/#radar-carteras");
  await expect(
    page.getByRole("region", { name: "Caída desde un máximo" }),
  ).toContainText("20 %");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Cartera más concentrada").selectOption("b");
  await page.getByLabel("Pérdida en US$").fill("10");
  await page.getByLabel("Caída máxima en %").fill("10");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa el caso" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("rubicon:radar:v1:mastered")),
    )
    .toBe(null);
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page.getByLabel("Cartera más concentrada").selectOption("b");
  await page.getByLabel("Pérdida en US$").fill("30,00");
  await page.getByLabel("Caída máxima en %").fill("25");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(
    page.getByRole("heading", { name: "Caso resuelto" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Análisis de cartera logrado")).toBeVisible();
  await expect(page.getByText("Diagnóstico bancario logrado")).toBeVisible();
  await page.getByRole("link", { name: "Abrir Radar de Carteras" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Radar de Carteras",
  );
});

test("pondera las ganancias, admite pesos fraccionarios y reconoce retos con concentración igual", async ({
  page,
}) => {
  await page.goto("/#radar-carteras");
  const result = page.getByRole("region", { name: "Resultado de la cartera" });
  for (const [name, weight] of [
    ["Cacao", "0"],
    ["Telar", "99,99"],
    ["Solar", "0,01"],
    ["Río", "0"],
  ]) {
    await page.getByLabel("Peso de " + name).fill(weight);
  }
  await page.getByLabel("Escenario adverso").selectOption("mixed");
  await expect(result).toContainText("Ganancia del escenario");
  await expect(result).toContainText("US$110,00");
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  for (const [i, [choice, loss, drop]] of [
    ["a", "10", "10"],
    ["b", "30", "25"],
    ["same", "20", "20"],
  ].entries()) {
    if (i)
      await page
        .getByRole("button", { name: "Practicar otra variante" })
        .click();
    await page.getByLabel("Cartera más concentrada").selectOption(choice);
    await page.getByLabel("Pérdida en US$").fill(loss);
    await page.getByLabel("Caída máxima en %").fill(drop);
    await page.getByRole("button", { name: "Comprobar resultado" }).click();
    await expect(
      page.getByRole("heading", { name: "Caso resuelto" }),
    ).toBeVisible();
  }
});
