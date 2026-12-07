import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
async function answer(
  page: Page,
  question: string,
  action: string,
  reason: string,
) {
  const form = page.getByRole("form", { name: "Tu decisión razonada" });
  for (const value of [question, action, reason])
    await form.locator('input[value="' + value + '"]').check();
  await form.getByRole("button", { name: "Comprobar mi decisión" }).click();
}
test("revisa las condiciones y compara dos plazos sin acreditar por lectura", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir módulo de decisión" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mi primera decisión informada",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Haz preguntas que puedas comprobar",
  );
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  await page.getByText("¿Qué pasa si el valor cae?", { exact: true }).click();
  await expect(page.getByText(/recibe US\$70/)).toBeVisible();
  await expect(page.getByRole("status")).toContainText("69 días después");
  await page.getByRole("radio", { name: "En 120 días" }).check();
  await expect(page.getByRole("status")).toContainText("30 días antes");
  await expect(page.getByRole("status")).toContainText("pérdida");
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("3 de 3 lecciones de decisión completadas"),
  ).toBeVisible();
  await expect(page.getByText("Decisión informada pendiente")).toBeVisible();
});
test("el reto exige evidencia y conserva una renuncia justificada sin conexión", async ({
  page,
  context,
}) => {
  await page.goto("/#practica-decision");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await page.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await answer(page, "identity", "decline", "popular");
  await expect(
    page.getByRole("heading", { name: "Revisa tu justificación" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("cuenta personal");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await answer(page, "access", "decline", "late");
  await expect(
    page.getByRole("heading", { name: "Decisión justificada" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Decisión informada lograda")).toBeVisible();
  await expect(
    page.getByText("0 de 3 lecciones de decisión completadas"),
  ).toBeVisible();
});
test("diagnóstico separado, conservación de logros previos y dos desenlaces razonados para la oferta documentada", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:noticias:v1:mastered", "1"),
  );
  await page.goto("/#practica-decision");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await answer(page, "cost", "pause", "unknownFee");
  await expect(
    page.getByRole("heading", { name: "Diagnóstico completado" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Hacer diagnóstico inicial" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("Diagnóstico de decisión con los tres criterios correctos."),
  ).toBeVisible();
  await expect(page.getByText("Lectura crítica lograda")).toBeVisible();
  await expect(page.getByText("Decisión informada pendiente")).toBeVisible();
  await page.getByRole("link", { name: "Abrir módulo de decisión" }).click();
  for (const [action, reason] of [
    ["compare", "fits"],
    ["decline", "preferCash"],
  ]) {
    await page.getByRole("button", { name: "Ir al reto" }).click();
    await answer(page, "cost", "pause", "pressure");
    await page.getByRole("button", { name: "Intentar otro caso" }).click();
    await answer(page, "access", "compare", "late");
    await page.getByRole("button", { name: "Intentar otro caso" }).click();
    await answer(page, "loss", action, reason);
    await expect(
      page.getByRole("heading", { name: "Decisión justificada" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Volver al módulo" }).click();
  }
});
