import { test, expect } from "@playwright/test";

/** Estas pruebas usan los casos tal como están escritos: en bolívares, con Venezuela. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("rubicon:juego:v1"))
      localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "ve" }));
  });
});

test("compara precio y plazo en una reserva y retoma el aprendizaje sin conexión", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#ahorra-imprevistos"; });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Imprevistos, inflación y acceso a mi dinero",
  );
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ponle fecha a tu reserva",
  );
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  const result = page.getByRole("region", { name: "Resultado del imprevisto" });
  await expect(result).toContainText("Faltan Bs 300,00");
  await page.getByLabel("Aumento del precio").selectOption("0");
  await expect(result).toContainText("Faltan Bs 100,00");
  await page.getByLabel("Aumento del precio").selectOption("2000");
  await page.getByLabel("Fecha límite para pagar").selectOption("3");
  await expect(result).toContainText("Quedan Bs 300,00");
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await page.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Precio actualizado").fill("900");
  await page.getByLabel("Monto que falta al vencer").fill("0");
  await page
    .getByRole("radio", {
      name: "Pedir un plazo hasta que se libere la reserva",
    })
    .check();
  await page.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa el vencimiento" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Bs 250,00");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  await page.getByLabel("Precio actualizado").fill("1050,00");
  await page.getByLabel("Monto que falta al vencer").fill("0");
  await page.getByRole("radio", { name: "Pagar dentro del plazo" }).check();
  await page.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(
    page.getByRole("heading", { name: "Imprevisto resuelto" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page.getByText("Manejo de la reserva logrado")).toBeVisible();
  await expect(
    page.getByText("3 de 3 lecciones de imprevistos completadas"),
  ).toBeVisible();
  await page.evaluate(() => { location.hash = "#ahorra-imprevistos"; });
  await expect(
    page.getByRole("button", { name: "Volver a la práctica" }),
  ).toBeVisible();
});

test("el diagnóstico no acredita la competencia y se conserva el avance anterior", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:ahorro:v1:mastered", "1"),
  );
  await page.goto("/#ahorra-imprevistos");
  await page.getByRole("button", { name: "¿Cuánto sé de este tema?" }).click();
  await page.getByLabel("Precio actualizado").fill("600");
  await page.getByLabel("Monto que falta al vencer").fill("0");
  await page.getByRole("radio", { name: "Pagar dentro del plazo" }).check();
  await page.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(
    page.getByRole("heading", { name: "Diagnóstico completado" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText(
      "Diagnóstico de imprevistos completado con los tres criterios correctos.",
    ),
  ).toBeVisible();
  await expect(page.getByText("Manejo de la reserva pendiente")).toBeVisible();
  await expect(page.getByText("Plan de ahorro logrado")).toBeVisible();
});

test("solo acredita si coinciden precio, faltante y decisión en el mismo caso", async ({
  page,
}) => {
  await page.goto("/#ahorra-imprevistos");
  await page.getByRole("button", { name: "Ir a la prueba del módulo" }).click();
  const price = page.getByLabel("Precio actualizado");
  const missing = page.getByLabel("Monto que falta al vencer");
  const check = page.getByRole("button", { name: "Comprobar mi decisión" });
  const retry = page.getByRole("button", { name: "Intentar otro caso" });
  await price.fill("750");
  await missing.fill("250");
  await page
    .getByRole("radio", {
      name: "Pedir un plazo hasta que se libere la reserva",
    })
    .check();
  await check.click();
  await retry.click();
  await price.fill("1050");
  await missing.fill("0");
  await page
    .getByRole("radio", {
      name: "Pedir un plazo hasta que se libere la reserva",
    })
    .check();
  await check.click();
  await retry.click();
  await price.fill("1320");
  await missing.fill("520");
  await page
    .getByRole("radio", {
      name: "Revisar el presupuesto porque aun esperando falta dinero",
    })
    .focus();
  await page.keyboard.press("Space");
  await check.click();
  await expect(
    page.getByRole("heading", { name: "Imprevisto resuelto" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("faltarían Bs 320,00");
});
