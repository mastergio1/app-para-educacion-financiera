import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

async function answer(page: Page, choices: number[]) {
  const form = page.getByRole("form", { name: "Tu lectura del caso" });
  for (const [n, choice] of choices.entries())
    await form.getByRole("group").nth(n).getByRole("radio").nth(choice).check();
  await form.getByRole("button", { name: "Comprobar mi lectura" }).click();
}
test("contrasta los dos documentos históricos y clasifica un hecho, un juicio y una inferencia", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir módulo de noticias" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Una noticia no es una orden de compra",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Contrasta quién midió qué",
  );
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  await expect(
    page.getByRole("link", { name: "Consultar el informe del BLS" }),
  ).toHaveAttribute("href", /bls.gov.*cpi_09112024/);
  await expect(
    page.getByRole("link", { name: "Consultar el comunicado de la Fed" }),
  ).toHaveAttribute("href", /federalreserve.gov.*20240918/);
  await page
    .getByText("Comparar dos posturas de la reunión", { exact: true })
    .click();
  await expect(page.getByText(/Bowman votó en contra/)).toBeVisible();
  await page.getByRole("button", { name: "Interpretación atribuida" }).click();
  await expect(page.getByRole("status")).toContainText("Dato documentado");
  await page.getByRole("button", { name: "Siguiente frase" }).click();
  await page.getByRole("button", { name: "Interpretación atribuida" }).click();
  await expect(page.getByRole("status")).toContainText("Así es");
  await page.getByRole("button", { name: "Siguiente frase" }).click();
  await page.getByRole("button", { name: "Conclusión sin demostrar" }).click();
  await expect(page.getByRole("status")).toContainText("agosto");
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("3 de 3 lecciones de noticias completadas"),
  ).toBeVisible();
  await expect(page.getByText("Lectura crítica pendiente")).toBeVisible();
});
test("solo un caso nuevo completo acredita; las fuentes y el progreso siguen disponibles sin conexión", async ({
  page,
  context,
}) => {
  await page.goto("/#aprende-noticias");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await expect(
    page.getByText("Expediente ficticio", { exact: false }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await answer(page, [2, 1, 1]);
  await expect(
    page.getByRole("heading", { name: "Revisa el contraste" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("reproduce");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await answer(page, [0, 2, 2]);
  await expect(
    page.getByRole("heading", { name: "Lectura crítica lograda" }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(page.getByText("Lectura crítica lograda")).toBeVisible();
  await expect(
    page.getByText("0 de 3 lecciones de noticias completadas"),
  ).toBeVisible();
});
test("el diagnóstico se conserva sin acreditar el reto ni alterar los módulos anteriores", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:instrumentos:v1:mastered", "1"),
  );
  await page.goto("/#aprende-noticias");
  await page.getByRole("button", { name: "Hacer diagnóstico inicial" }).click();
  await answer(page, [1, 2, 0]);
  await expect(
    page.getByRole("heading", { name: "Diagnóstico completado" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Hacer diagnóstico inicial" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Progreso", exact: true }).click();
  await expect(
    page.getByText("Diagnóstico de noticias con los tres criterios correctos."),
  ).toBeVisible();
  await expect(page.getByText("Lectura crítica pendiente")).toBeVisible();
  await expect(
    page.getByText("Comparación de instrumentos lograda"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Abrir módulo de noticias" }).click();
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await answer(page, [1, 0, 1]);
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await answer(page, [0, 2, 0]);
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await answer(page, [1, 1, 0]);
  await expect(
    page.getByRole("heading", { name: "Lectura crítica lograda" }),
  ).toBeVisible();
});
