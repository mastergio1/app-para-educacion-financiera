import { test, expect } from "@playwright/test";

test("desde el aula modifica pesos y shock y evita valorar una cartera incompleta", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Laboratorios", exact: true }).click();
  await page.getByRole("link", { name: /Radar de Carteras/ }).click();
  await expect(page).toHaveURL(/#radar-carteras$/);
  const results = page.getByRole("region", { name: "Resultado de la cartera" });
  await expect(results).toContainText("0,25");
  await expect(results).toContainText("US$90,00");
  await page.getByRole("button", { name: "70 % en Apple" }).click();
  await expect(results).toContainText("0,52");
  await expect(results).toContainText("US$72,00");
  await page.getByLabel("Peso de Apple").fill("");
  await expect(results).toContainText("Completa los cuatro pesos");
  await expect(results).not.toContainText("US$72,00");
  await page.getByLabel("Peso de Apple").fill("69");
  await expect(results).toContainText("99 %");
  await page.getByRole("button", { name: "Cuatro partes iguales" }).click();
  await page.getByLabel("Escenario adverso").selectOption("all");
  await expect(results).toContainText("US$88,97");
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
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page.getByText("Análisis de cartera logrado")).toBeVisible();
  await expect(page.getByText("Diagnóstico bancario logrado")).toBeVisible();
  await page.evaluate(() => { location.hash = "#radar-carteras"; });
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
    ["Apple", "0"],
    ["ETF VTI", "99,99"],
    ["Bono a 10 años", "0,01"],
    ["Letra a 3 meses", "0"],
  ]) {
    await page.getByLabel("Peso de " + name).fill(weight);
  }
  await expect(result).toContainText("Sin cambio");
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

test("compara seis gráficos sin red, cambia el reparto y conserva el reto pendiente", async ({ page, context }) => {
  await page.goto("/#radar-carteras");
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  const panel = page.getByRole("region", { name: "Gráficos de riesgo y rendimiento" });
  const button = (name: string) => panel.getByRole("button", { name, exact: true });
  await expect(button("Explorar 6 gráficos")).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Ver gráficos de riesgo" }).press("Enter");
  await expect(panel).toBeFocused();
  await expect(panel).toContainText("0,34");
  await expect(panel).toContainText("US$106,53");
  await button("¿Qué significan estas cifras?").click();
  await expect(panel).toContainText("referencia ficticia del 3 % anual");
  await button("¿Qué significan estas cifras?").click();
  const slider = panel.getByRole("slider", { name: "Explorar jornada" });
  await slider.press("Home");
  await expect(panel).toContainText("US$100,00");
  await slider.press("End");
  for (const [name, text] of [
    ["Caídas", "8,35 %"],
    ["Monte Carlo", "US$89,32 a US$109,28"],
    ["Correlación", "0,79"],
    ["Frontera", "56,13 %"],
    ["Riesgo", "CVaR · 1,68 %"],
  ]) {
    await button(name).click();
    await expect(button(name)).toHaveAttribute("aria-pressed", "true");
    await expect(panel).toContainText(text);
    await expect(panel.getByRole(name === "Correlación" ? "table" : "img")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await button("Probar Apple al 70 %").click();
  await expect(page.getByLabel("Peso de Apple")).toHaveValue("70");
  await expect(panel).toContainText("CVaR · 3,12 %");
  await button("Monte Carlo").click();
  await expect(panel).toContainText("US$79,88 a US$118,28");
  await page.getByLabel("Peso de Apple").fill("69");
  await expect(panel).toContainText("completa los cuatro pesos");
  await expect(panel.getByRole("img")).toHaveCount(0);
  await page.getByLabel("Peso de ETF VTI").fill("11");
  await expect(button("Monte Carlo")).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByRole("img")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("rubicon:radar:v1:mastered"))).toBeNull();
});

test("distingue exposición indirecta, vencimiento y riesgo sin otorgar el reto", async ({ page }) => {
  await page.goto("/#radar-carteras");
  await expect(page.getByRole("article").last()).not.toContainText(/Cacao|Telar|Solar|Río/);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Solo por la acción").press("Enter");
  await expect(page.getByText(/Hay solapamiento/)).toContainText("Revísalo");
  await button("Por las dos").press("Space");
  await expect(page.getByText(/Hay solapamiento/)).toContainText("26,725 %");
  await expect(page.locator(".rd-lookthrough")).toContainText("26,725 %");
  await button("Matrícula de Ana").click();
  await expect(page.getByLabel("Peso de Letra a 3 meses")).toHaveValue("55");
  await expect(page.locator(".rd-lookthrough")).toContainText("11,38 %");
  await button("En dos semanas").click();
  await expect(page.getByText(/Ana puso/)).toContainText("Revísalo");
  await button("En cuatro meses").click();
  await expect(page.getByText(/Ana puso/)).toContainText("Correcto");
  await button("Ver gráficos de riesgo").click();
  const panel = page.getByRole("region", { name: "Gráficos de riesgo y rendimiento" });
  for (const [view, answer] of [
    ["Evolución", "8 %"], ["Caídas", "Sí, desde 120"],
    ["Monte Carlo", "No, puede ir peor"], ["Correlación", "No, ambos pueden caer"],
    ["Frontera", "Indica más variación"], ["Riesgo", "CVaR"],
  ]) {
    await button(view).press("Enter");
    await expect(panel.getByText("Correcto.")).toHaveCount(0);
    await button(answer).press("Enter");
    await expect(panel.getByText("Correcto.")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  expect(await page.evaluate(() => localStorage.getItem("rubicon:radar:v1:mastered"))).toBeNull();
});

test("la franja de la letra distingue cambios pequeños y evita el cero negativo", async ({ page }) => {
  await page.goto("/#radar-carteras");
  for (const name of ["Apple", "ETF VTI", "Bono a 10 años"]) {
    await page.getByLabel("Peso de " + name).fill("0");
  }
  await page.getByLabel("Peso de Letra a 3 meses").fill("100");
  await page.getByRole("button", { name: "Ver gráficos de riesgo" }).click();
  const panel = page.getByRole("region", { name: "Gráficos de riesgo y rendimiento" });
  await panel.getByRole("button", { name: "Monte Carlo" }).click();
  await expect(panel).toContainText("US$99,81 a US$100,20");
  await expect(panel.locator("dd").first()).toHaveText("0");
  const ticks = await panel.locator("svg text[text-anchor=end]").allTextContents();
  expect(new Set(ticks).size).toBe(5);
  expect(await panel.locator("svg text").evaluateAll((nodes) =>
    nodes.every(node => (node as SVGTextElement).getBBox().x >= 0))).toBe(true);
});
