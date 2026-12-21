import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

function choose(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).click();
}
async function amount(page: Page, value: string) {
  await page.getByRole("textbox").fill(value);
  await choose(page, "Confirmar importe");
}

test("comisiones distingue una predicción acertada por una regla equivocada", async ({
  page,
}) => {
  await page.goto("/#aprende-comisiones");
  await page.getByRole("link", { name: "Practicar con repreguntas" }).click();
  await choose(page, "Intentarlo por mi cuenta");
  await expect(page.getByText(/US\$14,50/)).toHaveCount(0);
  await choose(page, "Con menos dinero");
  await choose(page, "Siempre se pierde cuando hay comisión.");
  await expect(
    page.getByRole("heading", { name: /comisión bajara a US\$0,50/ }),
  ).toBeVisible();
  await choose(page, "Con menos dinero");
  await expect(page.getByRole("status")).toContainText("compara");
  await choose(page, "Con más dinero");
  await expect(page.getByText(/US\$14,50/)).toBeVisible();
});

test("la pista del diez por ciento permite retomar el mismo problema", async ({
  page,
}) => {
  await page.goto("/#practica-comisiones");
  await choose(page, "Intentarlo por mi cuenta");
  await choose(page, "No sé por dónde empezar");
  await expect(page.getByText(/El 10 % de US\$10 es US\$1/)).toBeVisible();
  await amount(page, "1,50");
  await expect(
    page.getByRole("heading", { name: /alcanza para cubrir/i }),
  ).toBeVisible();
  await choose(page, "La ganancia es menor que la comisión.");
  await expect(
    page.getByRole("heading", { name: "El ejemplo resuelto" }),
  ).toBeVisible();
});

test("un caso nuevo separa el cálculo y su fundamento, y conserva el primer intento tras reintentar", async ({
  page,
}) => {
  await page.goto("/#practica-comisiones");
  await choose(page, "Probar un caso más difícil");
  await amount(page, "-0,60");
  await choose(page, "La tasa es positiva.");
  await choose(page, "Si la comisión fuera menor que la ganancia de US$2,40.");
  await expect(
    page.getByText("Fundamento por revisar", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("rubicon:comisiones:v1:mastered"),
    ),
  ).toBeNull();
  await choose(page, "Resolver otro caso");
  await amount(page, "0,80");
  await choose(page, "Ganaste US$2,00 y pagaste US$1,20.");
  await choose(page, "Si la comisión superara los US$2,00.");
  await expect(
    page.getByRole("heading", { name: "Caso justificado" }),
  ).toBeVisible();
  await expect(
    page.getByText(/Primer caso.*fundamento por revisar/i),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("rubicon:comisiones:v1:mastered"),
    ),
  ).toBe("1");
});

test("lectura cambia la repregunta al confundir repetición con confirmación y acepta esperar con evidencia sin red", async ({
  page,
  context,
}) => {
  await page.goto("/#aprende-noticias");
  await page.getByRole("link", { name: "Practicar con repreguntas" }).click();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await choose(page, "Intentarlo por mi cuenta");
  await choose(page, "Compartir que dos fuentes lo confirmaron");
  await choose(page, "Dos portales lo publicaron.");
  await expect(
    page.getByRole("heading", { name: /cuántos registros distintos/i }),
  ).toBeVisible();
  await choose(page, "Un registro");
  await choose(page, "Resolver un caso nuevo");
  await choose(page, "Esperar antes de compartir");
  await choose(
    page,
    "La planilla cuenta inscripciones y falta el registro de asistencia.",
  );
  await choose(
    page,
    "Las listas de asistencia del taller cuentan 18 personas en octubre y 23 en noviembre.",
  );
  await expect(
    page.getByRole("heading", { name: "Caso justificado" }),
  ).toBeVisible();
});

test("la recomendación es por tema y se puede cambiar antes de responder el reto", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("rubicon:comisiones:v1:diagnostic", "wrong");
    localStorage.setItem("rubicon:noticias:v1:diagnostic", "right");
  });
  await page.goto("/#practica-comisiones");
  await expect(page.getByText(/te puede ayudar ver el ejemplo/i)).toBeVisible();
  await choose(page, "Probar un caso más difícil");
  await choose(page, "Cambiar la ayuda");
  await choose(page, "Intentarlo por mi cuenta");
  await page.getByText("Aclarar una palabra", { exact: true }).click();
  await expect(page.getByText(/La comisión es lo que te cobran/)).toBeVisible();
  await page.getByText("Pista para hacer la cuenta", { exact: true }).click();
  await choose(page, "Con menos dinero");
  await choose(page, "Gané US$1,50 y pagué US$2.");
  await amount(page, "1,50");
  await choose(
    page,
    "Porque la ganancia antes de gastos cubre justo la comisión.",
  );
  await choose(page, "Resolver un caso nuevo");
  await amount(page, "-0,60");
  await choose(page, "Ganaste US$2,40 y pagaste US$3,00.");
  await choose(page, "Si la comisión fuera menor que la ganancia de US$2,40.");
  await expect(
    page.getByText(/Ayudas usadas.*Palabra, Procedimiento/),
  ).toBeVisible();
  await page.goto("/#practica-noticias");
  await expect(
    page.getByText(/puedes empezar por el caso más difícil/),
  ).toBeVisible();
});

test("la ruta directa de noticias permite citar el dato verificado y exige reconocer qué cambiaría", async ({
  page,
}) => {
  await page.goto("/#practica-noticias");
  await choose(page, "Probar un caso más difícil");
  await choose(page, "Compartir solo el dato de inscripciones");
  await choose(
    page,
    "La planilla registra 24 inscripciones en octubre y 30 en noviembre.",
  );
  await choose(page, "Una retransmisión de la misma nota.");
  await expect(
    page.getByText("Cambio de condición por revisar", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("rubicon:noticias:v1:mastered"),
    ),
  ).toBeNull();
  await choose(page, "Resolver otro caso");
  await choose(page, "Compartir solo el dato de reservas");
  await choose(page, "El cuaderno cuenta 35 reservas en marzo y 42 en abril.");
  await choose(
    page,
    "Los comprobantes de la feria registran 29 entregas en marzo y 36 en abril.",
  );
  await expect(
    page.getByRole("heading", { name: "Caso justificado" }),
  ).toBeVisible();
  await page.reload();
  await page.evaluate(() => { location.hash = "#progreso"; });
  await expect(
    page.getByText("Lectura crítica lograda", { exact: true }),
  ).toBeVisible();
});
