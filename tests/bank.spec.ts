import { expect, test } from "@playwright/test";

test("compara retiros y patrimonio, resuelve otra variante y conserva la competencia", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir laboratorio bancario" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Alcanza el efectivo?",
  );
  const current = page.getByRole("region", { name: "Escenario ajustado" });
  await expect(current).toContainText("Quedan US$150 por pagar");
  await page.getByLabel("Financiación recibida").selectOption("200");
  await expect(current).toContainText("Todos los retiros se pagan");
  await page.getByLabel("Pérdida en créditos").selectOption("150");
  await expect(current).toContainText("Patrimonio negativo");
  await page.getByRole("button", { name: "Restablecer escenario" }).click();
  await expect(current).toContainText("Quedan US$150 por pagar");
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByRole("button", { name: "Comprobar diagnóstico" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Retiros pendientes en US$").fill("99");
  await page.getByLabel("Patrimonio final en US$").fill("70");
  await page.getByRole("button", { name: "Comprobar diagnóstico" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa tu diagnóstico" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page.getByLabel("Retiros pendientes en US$").fill("0");
  await page.getByLabel("Patrimonio final en US$").fill("-30");
  await page.getByRole("button", { name: "Comprobar diagnóstico" }).click();
  await expect(
    page.getByRole("heading", { name: "Diagnóstico correcto" }),
  ).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Alcanza el efectivo?",
  );
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Diagnóstico bancario logrado")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Competencia pendiente" }),
  ).toBeVisible();
});

test("al aprobar comisiones se puede abrir el laboratorio sin perder el logro anterior", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await page.getByRole("button", { name: "Practicar el reto" }).click();
  await page.getByLabel("Resultado neto en US$").fill("-0,50");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await page.getByRole("link", { name: "Abrir laboratorio bancario" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Alcanza el efectivo?",
  );
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Diagnóstico bancario pendiente")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Competencia lograda" }),
  ).toBeVisible();
});

test("el control de retiros admite teclado y mantiene un balance coherente en pantalla estrecha", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#laboratorio-bancario");
  const slider = page.getByRole("slider", { name: /Retiros solicitados/ });
  await slider.focus();
  await slider.press("Home");
  const region = page.getByRole("region", { name: "Escenario ajustado" });
  await expect(region).toContainText("Sin retiros solicitados");
  await slider.press("End");
  await expect(region).toContainText("Quedan US$800 por pagar");
  await page.getByText("Supuestos y balance al cierre").click();
  await expect(
    page.getByText("Patrimonio final", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
