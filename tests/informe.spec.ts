import { expect, test } from "@playwright/test";
const route = "#el-pulso/mercadolibre/informe";
const title = "MercadoLibre, ¿cuánto quedó de cada US$100?";
test("el informe Plus no se distribuye en el paquete habitual ni se abre por enlace directo", async ({
  page,
}) => {
  await page.goto("/" + route);
  await expect(
    page.getByRole("heading", { name: "El Pulso", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Todavía no hay ediciones aprobadas."),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  const scripts = await page.evaluate(async () => {
    const cacheName = (await caches.keys()).find((name) =>
      name.startsWith("rubicon-aula-"),
    )!;
    const cache = await caches.open(cacheName);
    const requests = (await cache.keys()).filter((request) =>
      new URL(request.url).pathname.endsWith(".js"),
    );
    return Promise.all(
      requests.map(async (request) => (await cache.match(request))!.text()),
    );
  });
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts)
    expect(script).not.toContain("Prueba con el ejercicio 2023");
  await page.goto("/#planes");
  await expect(
    page.getByRole("link", { name: "Ver muestra del informe Plus" }),
  ).toHaveCount(0);
});
test.describe("muestra editorial", () => {
  test.use({ baseURL: "http://127.0.0.1:4174" });
  test("planes, resumen gratuito e informe llevan al mismo expediente y respetan el progreso", async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem("rubicon:ahorro:v1:mastered", "1"),
    );
    await page.goto("/#planes");
    await page
      .getByRole("link", { name: "Ver muestra del informe Plus" })
      .click();
    await expect(page.getByRole("heading", { name: title })).toBeFocused();
    await page.getByRole("link", { name: "Leer el resumen gratuito" }).click();
    await expect(
      page.getByRole("heading", {
        name: "MercadoLibre, de los ingresos a la ganancia",
      }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Ver muestra del informe Plus" })
      .click();
    await expect(page).toHaveURL(/#el-pulso\/mercadolibre\/informe$/);
    await page.getByRole("button", { name: "Progreso", exact: true }).click();
    await expect(page.getByText("1 de 24 competencias logradas")).toBeVisible();
  });
  test("permite predecir, localizar la evidencia y corregir solo el error sin conexión", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/" + route);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await page
      .getByRole("button", { name: "Quedó más por cada US$100" })
      .click();
    await expect(
      page.getByText(/Compara cuánto creció el denominador/),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Quedó menos por cada US$100" })
      .click();
    await expect(
      page.getByText(/1,58 puntos porcentuales/).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ver el estado de resultados en la SEC" }),
    ).toHaveAttribute("href", /meli-20251231.htm#.+229$/);
    await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    const field = page.getByLabel("Margen operativo de 2023, en %");
    await expect(field).toBeFocused();
    await field.fill("14,611");
    await page
      .getByLabel(
        "Resultado operativo e ingresos netos e ingresos financieros.",
      )
      .check();
    await page
      .getByLabel(
        "La ganancia operativa aumentó y quedó menos por cada US$100 de ingresos.",
      )
      .check();
    await page
      .getByLabel("La morosidad por cohorte de créditos a igual antigüedad.")
      .check();
    await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
    await expect(page.getByRole("alert")).toContainText("hasta dos decimales");
    await expect(field).toBeFocused();
    await field.fill("6,53");
    await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
    await expect(page.getByText("Cálculo · por revisar")).toBeVisible();
    await expect(
      page.getByText(/Ese porcentaje corresponde a la ganancia neta/),
    ).toBeVisible();
    await expect(page.getByText("Riesgo · correcto")).toBeVisible();
    await page.getByLabel("Margen operativo de 2023, en %").fill("14,61");
    await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
    await expect(
      page.getByRole("heading", { name: "Lectura fundamentada" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
