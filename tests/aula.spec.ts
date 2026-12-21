import { expect, test } from "@playwright/test";

test("desde un móvil, leer no acredita y solo resolver una variante guarda la competencia", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#aprende-comisiones"; });
  await page.getByRole("button", { name: "Comenzar módulo" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Ir a la prueba del módulo" }).click();
  await expect(page.getByLabel("Resultado neto en US$")).toBeVisible();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByRole("alert")).toContainText("Escribe");
  await page.getByLabel("Resultado neto en US$").fill("99");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("Revisa el cálculo")).toBeVisible();
  await page.getByRole("button", { name: "Probar otro caso" }).click();
  await expect(page.getByText("US$40,00", { exact: true })).toBeVisible();
  await page.getByLabel("Resultado neto en US$").fill("1,00");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(
    page.getByRole("heading", { name: "¡Lo lograste!" }),
  ).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "¡Lo lograste!", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("leer las tres lecciones y volver al aula deja la competencia pendiente", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#aprende-comisiones"; });
  await page.getByRole("button", { name: "Comenzar módulo" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Ir a la prueba del módulo" }).click();
  await page.getByRole("button", { name: "Volver al módulo" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Por practicar", exact: true }),
  ).toBeVisible();
});

test("estudiar en otra pestaña conserva la competencia que ya se obtuvo", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const other = await context.newPage();
  await other.goto("/");
  await page.evaluate(() => { location.hash = "#progreso"; });
  await page.getByRole("button", { name: "Ir a la prueba del módulo" }).click();
  await page.getByLabel("Resultado neto en US$").fill("-0,75");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(
    page.getByRole("heading", { name: "¡Lo lograste!" }),
  ).toBeVisible();
  await other.evaluate(() => { location.hash = "#aprende-comisiones"; });
  await other.getByRole("button", { name: "Comenzar módulo" }).click();
  await other.getByRole("button", { name: "Siguiente lección" }).click();
  await other.reload();
  await expect(
    other.getByRole("button", { name: "¡Lo lograste!" }),
  ).toBeVisible();
});
