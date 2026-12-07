import { test, expect } from "@playwright/test";

test("adapta la meta de US$60, guarda una simulación y acredita un caso equivalente sin red", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir módulo de metas" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Una meta que sí puedo sostener",
  );
  await expect(page.getByText("AHORRA · MÓDULO 03")).toBeVisible();
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(
    page.getByRole("heading", { name: "Ponle un tope al aporte" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  const projection = page.getByRole("region", {
    name: "Plan después de la primera semana",
  });
  await expect(projection).toContainText("US$14,00");
  await expect(projection).toContainText("4 semanas más");
  await page.getByLabel("Aporte realizado la primera semana").fill("0");
  await expect(projection).toContainText("US$16,00");
  await page.getByRole("button", { name: "Guardar simulación" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Volver a la práctica" }).click();
  await expect(
    page.getByLabel("Aporte realizado la primera semana"),
  ).toHaveValue("0,00");
  await page.getByLabel("Monto de la meta").fill("");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Guardar simulación" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByLabel("Aporte semanal para mantener la fecha").fill("12");
  await page.getByLabel("Decisión sobre el plan").selectOption("keep");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa tu ajuste" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page.getByLabel("Aporte semanal para mantener la fecha").fill("10,50");
  await page.getByLabel("Decisión sobre el plan").selectOption("keep");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Meta ajustada" }),
  ).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Plan de ahorro logrado")).toBeVisible();
  await expect(page.getByText("Priorización de pagos pendiente")).toBeVisible();
});

test("el diagnóstico orienta sin acreditar y respeta el progreso anterior a 320 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:compromisos:v1:mastered", "1"),
  );
  await page.goto("/#ahorra-meta");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Aporte semanal para mantener la fecha").fill("8");
  await page.getByLabel("Decisión sobre el plan").selectOption("keep");
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(
    page.getByRole("heading", { name: "Identificaste un aporte viable" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("Diagnóstico de ahorro: ambos criterios correctos."),
  ).toBeVisible();
  await expect(page.getByText("Plan de ahorro pendiente")).toBeVisible();
  await expect(page.getByText("Priorización de pagos lograda")).toBeVisible();
});

test("compara el aporte inicial con la revisión y permite pausar la meta", async ({
  page,
}) => {
  await page.goto("/#ahorra-meta");
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  const numbers = page.getByRole("region", {
    name: "Plan después de la primera semana",
  });
  await expect(numbers).toContainText("Aporte semanal del plan inicial");
  await page.getByLabel("Margen semanal para las semanas siguientes").fill("0");
  await expect(numbers.getByRole("heading")).toHaveText("Pausar los aportes");
  await page.getByLabel("Aporte realizado la primera semana").fill("48");
  await expect(numbers.getByRole("heading")).toHaveText("Meta alcanzada");
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Plan de ahorro pendiente")).toBeVisible();
});
