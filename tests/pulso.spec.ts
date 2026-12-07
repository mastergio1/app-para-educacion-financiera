import { test, expect } from "@playwright/test";

test("la app de distribución excluye originales pendientes aun con enlace directo", async ({
  page,
}) => {
  await page.goto("/#el-pulso/mercadolibre");
  await expect(
    page.getByRole("heading", { name: "El Pulso", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Todavía no hay ediciones aprobadas."),
  ).toBeVisible();
  await expect(page.getByText("28.893", { exact: true })).toHaveCount(0);
  const code = await page.locator("script[src]").first().getAttribute("src");
  expect(await (await page.request.get(code!)).text()).not.toContain(
    "meli-20251231.htm",
  );
});

test.describe("Edición de revisión", () => {
  test.use({ baseURL: "http://127.0.0.1:4174" });
  test("abre el archivo, contrasta los datos y lleva al módulo correspondiente", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir El Pulso" }).click();
    await expect(
      page.getByRole("link", { name: "Leer edición", exact: false }),
    ).toHaveCount(5);
    await page.getByRole("link", { name: "Leer edición sobre crudo" }).click();
    await expect(page).toHaveURL(/#el-pulso\/crudo$/);
    await expect(page.getByText("742.000", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Consultar fuente primaria" }),
    ).toHaveAttribute("href", /venezuela_2024\.pdf$/);
    await page
      .getByRole("button", { name: "Los ingresos por exportación." })
      .click();
    await expect(page.getByText("Revisa la unidad")).toBeVisible();
    await page
      .getByRole("button", { name: "El volumen de crudo producido por día." })
      .click();
    await expect(page.getByText("Lectura correcta")).toBeVisible();
    await page.getByRole("link", { name: /Ir al módulo 19/ }).click();
    await expect(page).toHaveURL(/#aprende-noticias$/);
    await page.goBack();
    await expect(page.getByText("742.000", { exact: true })).toBeVisible();
  });
  test("el dominical y sus fuentes permanecen legibles tras recargar sin conexión", async ({
    page,
    context,
  }) => {
    await page.goto("/#el-pulso/mercadolibre");
    await expect(page.getByText("28.893", { exact: true })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText("1.997", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Consultar fuente primaria" }),
    ).toHaveAttribute("href", /sec\.gov/);
    await page.getByRole("link", { name: "Todas las ediciones" }).click();
    await expect(
      page.getByRole("heading", { name: "El Pulso", exact: true }),
    ).toBeVisible();
  });
});
