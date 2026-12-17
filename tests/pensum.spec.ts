import { expect, test } from "@playwright/test";

/** Estas pruebas usan los casos tal como están escritos: en bolívares, con Venezuela. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("rubicon:juego:v1"))
      localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "ve" }));
  });
});
test("el catálogo distingue lo que se cursa de lo que espera revisión y respeta logros anteriores", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:ahorro:v1:mastered", "1"),
  );
  // El pensum ya no está en la navegación del estudiante, pero su enlace sigue abriendo.
  await page.goto("/#pensum");
  await expect(
    page.getByRole("heading", { name: "Pensum completo" }),
  ).toBeVisible();
  await expect(page.getByText("1 de 8 competencias logradas")).toBeVisible();
  await expect(
    page.getByText("Aún no disponible", { exact: true }),
  ).toHaveCount(16);
  await page.goto("/#curso/presupuesto-mensual/reto/a");
  await expect(
    page.getByRole("heading", { name: "Módulo en revisión" }),
  ).toBeVisible();
});
test("el candidato permite abrir la lección y reanudarla tras recargar sin red", async ({
  page,
  context,
}) => {
  await page.goto("http://127.0.0.1:4174/#pensum");
  await page.getByRole("link", { name: /Mi presupuesto mensual/ }).click();
  await page.getByRole("link", { name: /Registrar ingresos/ }).click();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Registrar ingresos" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ver ejemplo guiado" }).click();
  await page.getByRole("link", { name: "Completar y continuar" }).click();
  await expect(page).toHaveURL(/leccion\/2$/);
  await page.goto("http://127.0.0.1:4174/#pensum");
  await expect(
    page.getByText("1 de 72 lecciones completadas"),
  ).toBeVisible();
  await expect(page.getByText("0 de 24 competencias logradas")).toBeVisible();
});

import { courses as written } from "../src/curriculum/courses.ts";
import { catalog } from "../src/curriculum/catalog.ts";
import { localizeCourse } from "../src/curriculum/localize.ts";
import { caseMoney } from "../src/localMoney.ts";
// Así se ven con Venezuela (y sin país elegido): las plantillas {tasa:N} quedan como el número.
const courses = written.map((unit) => localizeCourse(unit, caseMoney));
for (const unit of courses)
  test(
    "tres lecciones y dos variantes de " + unit.id,
    async ({ page }) => {
      const base = "http://127.0.0.1:4174/";
      const entry = catalog.find((x) => x.id === unit.id)!;
      await page.goto(base + entry.route);
      await expect(
        page.getByRole("heading", { name: entry.title, exact: true }),
      ).toBeFocused();
      await page
        .getByRole("link", { name: unit.lessons[0].title, exact: true })
        .click();
      for (const lesson of unit.lessons) {
        await expect(
          page.getByText(lesson.explanation, { exact: true }),
        ).toHaveCount(0);
        await page
          .getByRole("button", {
            name: lesson.check.alternatives[0],
            exact: true,
          })
          .click();
        await expect(page.getByRole("status")).toHaveText(
          lesson.check.followUps![lesson.check.alternatives[0]],
        );
        await page
          .getByRole("button", { name: lesson.check.correct[0], exact: true })
          .click();
        await expect(
          page.getByText(lesson.explanation, { exact: true }),
        ).toBeVisible();
        await page.getByRole("link", { name: "Completar y continuar" }).click();
      }
      expect(
        await page.evaluate(
          (key) => localStorage.getItem(key),
          entry.prefix + "mastered",
        ),
      ).toBeNull();
      for (const [index, c] of unit.cases.entries()) {
        await page.getByRole("button", { name: "Confirmar decisión" }).click();
        await expect(page.getByRole("alert")).toBeVisible();
        await page.getByLabel(c.decision.correct[0], { exact: true }).check();
        if (c.numeric)
          await page
            .getByLabel(c.numeric.label, { exact: true })
            .fill(String(c.numeric.answer).replace(".", ","));
        await page.getByRole("button", { name: "Confirmar decisión" }).click();
        await page
          .getByLabel(
            index === 0 ? c.reason.alternatives[0] : c.reason.correct[0],
            { exact: true },
          )
          .check();
        await page.getByLabel(c.change.correct[0], { exact: true }).check();
        await page.getByRole("button", { name: "Comprobar el caso" }).click();
        await expect(page.getByText(c.solution, { exact: true })).toBeVisible();
        await expect(
          page.getByRole("heading", {
            name: index === 0 ? "Revisa el caso" : "¡Lo lograste!",
          }),
        ).toBeFocused();
        expect(
          await page.evaluate(
            (key) => localStorage.getItem(key),
            entry.prefix + "mastered",
          ),
        ).toBe(index === 0 ? null : "1");
        if (index === 0)
          await page
            .getByRole("link", { name: "Resolver la otra variante" })
            .click();
      }
      await page.goto(base + "#progreso");
      await page.reload();
      await expect(
        page.getByText("1 de 24 competencias logradas"),
      ).toBeVisible();
      await expect(
        page.getByText("3 de 72 lecciones completadas"),
      ).toBeVisible();
    },
  );
test("el escenario de El Enjambre cambia una sola condición y conecta noticias con carteras", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#aprende-noticias");
  await page.getByRole("link", { name: "El Enjambre", exact: true }).click();
  await page.getByRole("combobox", { name: "Escenario" }).selectOption("1");
  await page.getByRole("button", { name: /Miraría cuántos/ }).click();
  await expect(page.getByText(/Faltan US\$10 para mañana/)).toBeVisible();
  await page.getByRole("button", { name: "Cambiar una condición" }).click();
  await expect(page.getByRole("status")).toContainText("45 días");
  await page
    .getByRole("link", { name: "Radar de Carteras", exact: true })
    .click();
  await expect(page).toHaveURL(/#radar-carteras$/);
  await page
    .getByRole("link", { name: "Aplicar el Radar al módulo de carteras" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Construir y evaluar una cartera" }),
  ).toBeVisible();
});

test("se recupera la dirección del módulo tras interrumpirse la descarga", async ({
  browser,
}) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    const resource = "**/assets/CourseRunner-*.js";
    await page.route(resource, (route) => route.abort());
    await page.goto("http://127.0.0.1:4174/#curso/deudas/leccion/2");
    await expect(
      page.getByRole("heading", { name: "La carga se interrumpió" }),
    ).toBeVisible();
    await page.unroute(resource);
    await page.getByRole("button", { name: "Reintentar la carga" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      courses.find((x) => x.id === "deudas")!.lessons[1].title,
    );
  } finally {
    await context.close();
  }
});
test("se puede profundizar directamente sin registrar un logro ni una lectura", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#curso/cartera");
  await page
    .getByRole("link", { name: "Profundizar con otro supuesto" })
    .click();
  await page
    .getByRole("button", { name: "60 % porque era su peso de apertura." })
    .click();
  await expect(page.getByRole("status")).toContainText("US$82");
  await page.getByRole("button", { name: "Aproximadamente 51,22 %." }).click();
  await expect(page.getByText("Así se resuelve")).toBeVisible();
  await page.goto("http://127.0.0.1:4174/#progreso");
  await page
    .getByText("Avance de los módulos en revisión", { exact: true })
    .click();
  await expect(
    page.getByText("0 de 72 lecciones completadas"),
  ).toBeVisible();
  await expect(page.getByText("0 de 24 competencias logradas")).toBeVisible();
});
test("en la revisión una cifra acertada y un fundamento equivocado tienen resultados distintos", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#progreso");
  await page
    .getByRole("button", { name: "Practicar el reto", exact: false })
    .first()
    .click();
  await page.getByLabel("Resultado neto en US$").fill("-0,75");
  const reason = page.getByRole("group", {
    name: "¿Qué operación justifica tu resultado?",
  });
  await reason
    .getByRole("radio", {
      name: "Restar el porcentaje directamente a los dólares.",
    })
    .check();
  await page.getByRole("button", { name: /Comprobar/ }).click();
  await expect(
    page.getByText("Fundamento · por revisar", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("rubicon:comisiones:v1:mastered"),
    ),
  ).toBeNull();
  await page.getByRole("button", { name: "Probar otro caso" }).click();
  await page.getByLabel("Resultado neto en US$").fill("1,00");
  await reason
    .getByRole("radio", {
      name: "Descontar la comisión de la ganancia bruta del período.",
    })
    .check();
  await page.getByRole("button", { name: /Comprobar/ }).click();
  await expect(
    page.getByText("Fundamento · correcto", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("rubicon:comisiones:v1:mastered"),
    ),
  ).toBe("1");
});

test("las lecciones históricas de revisión muestran la explicación antes de registrar la lectura", async ({
  page,
}) => {
  for (const [route, title, button] of [
    ["#aprende-comisiones", "Comenzar módulo", "Siguiente lección"],
    ["#organiza-saldos", "Empezar las lecciones", "Siguiente lección"],
  ]) {
    await page.goto("http://127.0.0.1:4174/" + route);
    await page.getByRole("button", { name: title }).click();
    await expect(page.getByRole("button", { name: button })).toHaveCount(0);
    await page.getByRole("button", { name: "Ver ejemplo guiado" }).click();
    await page.getByRole("button", { name: button }).click();
  }
  await page.goto("http://127.0.0.1:4174/#progreso");
  await expect(
    page.getByText("2 de 72 lecciones completadas"),
  ).toBeVisible();
  await expect(page.getByText("0 de 24 competencias logradas")).toBeVisible();
});
test("las dos interpretaciones de noticias se comparan con la evidencia del expediente", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#aprende-noticias");
  await page.getByRole("button", { name: "Ir al reto" }).click();
  await page.setViewportSize({ width: 320, height: 760 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  for (const [idx, answers] of [
    [2, 0, 1],
    [0, 2, 2],
  ].entries()) {
    await page
      .getByRole("radio", {
        name:
          idx === 0
            ? "La de la vocera: más sacos siempre dejan más ganancia."
            : "La cautela de la operaria: faltan producción comparable y otros consumos.",
      })
      .check();
    for (const [i, answer] of answers.entries())
      await page
        .getByRole("group")
        .nth(i)
        .getByRole("radio")
        .nth(answer)
        .check();
    await page.getByRole("button", { name: "Comprobar mi lectura" }).click();
    await expect(
      page.getByRole("heading", {
        name: idx === 0 ? "Revisa el contraste" : "Lectura crítica lograda",
      }),
    ).toBeVisible();
    if (idx === 0)
      await page.getByRole("button", { name: "Intentar otro caso" }).click();
  }
});
