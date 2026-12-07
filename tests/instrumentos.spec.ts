import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

async function answer(
  page: Page,
  instrument: string,
  risk: string,
  decision: string,
) {
  await page.getByLabel("Instrumento de la ficha").selectOption(instrument);
  await page.getByLabel("Origen de la pérdida").selectOption(risk);
  await page.getByLabel("Decisión para este caso").selectOption(decision);
  await page.getByRole("button", { name: "Comprobar la comparación" }).click();
}
test("compara cuatro desenlaces, reanuda y guarda la competencia sin conexión", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Abrir módulo de instrumentos" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Qué estoy comprando y cómo podría perder",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ser dueño de una parte",
  );
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  const comparison = page.getByRole("table", {
    name: "Valor al cierre del año",
  });
  for (const [scenario, expected] of [
    ["0", "US$100,00"],
    ["1", "US$100,00"],
    ["2", "US$80,00"],
    ["3", "US$60,00"],
  ]) {
    await page.getByLabel("Escenario al cierre").selectOption(scenario);
    await expect(
      comparison.getByRole("row").filter({ hasText: "ETF" }),
    ).toContainText(expected);
  }
  await page.getByLabel("Escenario al cierre").selectOption("1");
  await expect(
    comparison.getByRole("row").filter({ hasText: "Bono" }),
  ).toContainText("−US$30,00");
  await page.getByText("Fuentes de las definiciones", { exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Fondos cotizados (ETF)" }),
  ).toHaveAttribute("href", /investor.gov/);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByRole("button", { name: "Comprobar la comparación" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await answer(page, "bond", "default", "stock");
  await expect(
    page.getByRole("heading", { name: "Revisa tu comparación" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await answer(page, "stock", "company", "etf");
  await expect(
    page.getByRole("heading", { name: "Comparación lograda" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("Comparación de instrumentos lograda"),
  ).toBeVisible();
  await expect(
    page.getByText("3 de 3 lecciones de instrumentos completadas"),
  ).toBeVisible();
});
test("el diagnóstico y los logros anteriores se guardan por separado", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:imprevistos:v1:mastered", "1"),
  );
  await page.goto("/#aprende-instrumentos");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await answer(page, "stock", "company", "stock");
  await expect(
    page.getByRole("heading", { name: "Diagnóstico completado" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText(
      "Diagnóstico de instrumentos con los tres criterios correctos.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Comparación de instrumentos pendiente"),
  ).toBeVisible();
  await expect(page.getByText("Manejo de la reserva logrado")).toBeVisible();
  await page
    .getByRole("link", { name: "Abrir módulo de instrumentos" })
    .click();
  await expect(
    page.getByRole("button", { name: "Hacer diagnóstico inicial" }),
  ).toHaveCount(0);
});
test("reconoce cuándo conservar el efectivo y cuándo comparar deuda y participaciones", async ({
  page,
}) => {
  await page.goto("/#aprende-instrumentos");
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await answer(page, "bond", "default", "wait");
  await expect(
    page.getByRole("heading", { name: "Comparación lograda" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Volver al módulo" }).click();
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await answer(page, "stock", "default", "wait");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await answer(page, "stock", "basket", "etf");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await answer(page, "etf", "basket", "bond");
  await expect(
    page.getByRole("heading", { name: "Comparación lograda" }),
  ).toBeVisible();
});
