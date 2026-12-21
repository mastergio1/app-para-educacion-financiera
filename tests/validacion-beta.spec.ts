import { expect, test } from "@playwright/test";

test("una carga inicial interrumpida permite reintentar en la misma ruta", async ({
  page,
}) => {
  const entry = "**/assets/*.js";
  await page.route(entry, (route) => route.abort("failed"));
  await page.goto("/#practica-decision");
  await expect(
    page.getByRole("button", { name: "Volver a cargar el aula" }),
  ).toBeVisible();
  await page.unroute(entry);
  await page.getByRole("button", { name: "Volver a cargar el aula" }).click();
  await expect(page).toHaveURL(/#practica-decision$/);
  await expect(
    page.getByRole("heading", { name: "Mi primera decisión informada" }),
  ).toBeVisible();
});

test("el diagnóstico de comisiones registra un intento válido sin conceder el logro", async ({
  page,
}) => {
  await page.goto("/#aprende-comisiones");
  await page.getByRole("button", { name: "¿Cuánto sé de este tema?" }).click();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Resultado neto en US$").fill("0,25");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(
    page.getByRole("heading", { name: "Ejercicio inicial completado" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "¿Cuánto sé de este tema?" }),
  ).toHaveCount(0);
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText(
      "Repasa cómo calcular el resultado después de las comisiones.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Por practicar", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("0 de 3 lecciones completadas"),
  ).toBeVisible();
});

test("la cifra resuelta en la lección no aprueba por sí sola el primer caso nuevo", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#aprende-comisiones"; });
  await page.getByRole("button", { name: "Comenzar módulo" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Ir a la prueba del módulo" }).click();
  await page.getByLabel("Resultado neto en US$").fill("-0,50");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa el cálculo" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("−US$0,75");
});

test("desde el aula resuelve la decisión final sin red y vuelve a Progreso después de cerrar la pestaña", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#practica-decision"; });
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Continuar las lecciones" }).click();
  await expect(
    page.getByRole("heading", { name: "Haz preguntas que puedas comprobar" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  const form = page.getByRole("form", { name: "Tu decisión razonada" });
  for (const value of ["identity", "decline", "pressure"])
    await form.locator('input[value="' + value + '"]').check();
  await form.getByRole("button", { name: "Comprobar mi decisión" }).click();
  await expect(
    page.getByRole("heading", { name: "Decisión justificada" }),
  ).toBeVisible();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(page).toHaveURL(/#progreso$/);
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto("/#progreso");
  await expect(
    reopened.getByRole("heading", { name: "Mi progreso" }),
  ).toBeVisible();
  await expect(reopened.getByText("Decisión informada lograda")).toBeVisible();
  await expect(
    reopened.getByText("3 de 3 lecciones de decisión completadas"),
  ).toBeVisible();
  await reopened.evaluate(() => { location.hash = "#practica-decision"; });
  await reopened.goBack();
  await expect(
    reopened.getByRole("heading", { name: "Mi progreso" }),
  ).toBeVisible();
});

test("un fallo temporal de guardado conserva la primera lección al reanudarse y recargar", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    let blocked = true;
    Storage.prototype.setItem = function (key, value) {
      if (blocked && key === "rubicon:comisiones:v1:lesson-1") {
        blocked = false;
        throw new DOMException("Fallo temporal simulado", "QuotaExceededError");
      }
      return write.call(this, key, value);
    };
  });
  await page.goto("/");
  await page.evaluate(() => { location.hash = "#aprende-comisiones"; });
  await page.getByRole("button", { name: "Comenzar módulo" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await expect(
    page.getByText(/Tu navegador bloqueó el guardado/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await page.reload();
  await expect(
    page.getByText("2 de 3 lecciones completadas"),
  ).toBeVisible();
});

test("el diagnóstico guardado desde otra pestaña resuelve el aviso de guardado", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "rubicon:comisiones:v1:diagnostic")
        throw new DOMException(
          "Almacenamiento bloqueado",
          "QuotaExceededError",
        );
      return write.call(this, key, value);
    };
  });
  await page.goto("/#aprende-comisiones");
  await page.getByRole("button", { name: "¿Cuánto sé de este tema?" }).click();
  await page.getByLabel("Resultado neto en US$").fill("0,25");
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText(/Tu navegador bloqueó el guardado/),
  ).toBeVisible();
  await expect(
    page.getByText(/Repasa cómo calcular el resultado después de las comisiones/),
  ).toBeVisible();

  const other = await context.newPage();
  await other.goto("/#aprende-comisiones");
  await other
    .getByRole("button", { name: "¿Cuánto sé de este tema?" })
    .click();
  await other.getByLabel("Resultado neto en US$").fill("-0,25");
  await other.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(
    other.getByRole("heading", { name: "Ejercicio inicial completado" }),
  ).toBeVisible();
  await expect(
    page.getByText("Calculaste bien el resultado después de las comisiones."),
  ).toBeVisible();
  await expect(page.getByText(/Tu navegador bloqueó el guardado/)).toHaveCount(
    0,
  );
});
