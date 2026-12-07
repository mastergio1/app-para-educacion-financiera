import { expect, test } from "@playwright/test";

for (const editorial of [false, true]) {
  test(
    "el catálogo de planes distingue acceso, publicación y patrocinio en " +
      (editorial ? "revisión" : "distribución"),
    async ({ page, context }) => {
      const host = editorial
        ? "http://127.0.0.1:4174"
        : "http://127.0.0.1:4173";
      await page.setViewportSize({ width: 320, height: 780 });
      await page.addInitScript(() =>
        localStorage.setItem("rubicon:ahorro:v1:mastered", "1"),
      );
      await page.goto(host + "/");
      await page
        .getByRole("link", { name: "Comparar planes", exact: true })
        .click();
      await expect(page).toHaveURL(/#planes$/);
      await expect(
        page.getByRole("heading", { name: "Planes de Rubicon" }),
      ).toBeFocused();
      await expect(page.getByText("US$0", { exact: true })).toBeVisible();
      await expect(
        page.getByText("US$2,99 al mes · Precio hipotético", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Institucional", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText(/alcance, el volumen y el soporte/),
      ).toBeVisible();
      await expect(
        page.getByText(/24 módulos, 72 microlecciones y 24 retos/).first(),
      ).toBeVisible();
      const company = page.locator("details").filter({
        has: page.getByText("Empresa bajo la lupa", { exact: true }),
      });
      await expect(
        company.getByText(/Informe dominical completo/),
      ).toBeVisible();
      const sample = company.getByRole("link", {
        name: "Ver borrador del resumen",
      });
      if (editorial) {
        await sample.click();
        await expect(page).toHaveURL(/#el-pulso\/mercadolibre$/);
        await page.goBack();
      } else {
        await expect(sample).toHaveCount(0);
        await expect(
          company.getByText("Pendiente de aprobación editorial"),
        ).toBeVisible();
      }
      const lab = page
        .locator("details")
        .filter({ has: page.getByText("Radar de Carteras", { exact: true }) });
      await lab.locator("summary").click();
      await expect(
        lab.getByText(/exposición a factores y riesgo cambiario/),
      ).toBeVisible();
      await lab.getByRole("link", { name: "Abrir el Radar básico" }).click();
      await expect(page).toHaveURL(/#radar-carteras$/);
      await page.goBack();
      await expect
        .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
        .toBe(true);
      await context.setOffline(true);
      await page.reload();
      await expect(
        page.getByRole("heading", { name: "Planes de Rubicon" }),
      ).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
      await expect(
        page.getByRole("button", {
          name: /comprar|suscribir|contratar|pagar/i,
        }),
      ).toHaveCount(0);
      await page
        .getByRole("link", { name: "Abrir el pensum gratuito" })
        .click();
      await expect(page.locator(".pillar-list li")).toHaveCount(24);
      await expect(page.locator(".pillar-list li a")).toHaveCount(
        editorial ? 24 : 8,
      );
      await expect(
        page.getByText(
          editorial
            ? "1 de 24 competencias logradas"
            : "1 de 8 competencias logradas",
        ),
      ).toBeVisible();
      await page
        .getByRole("link", { name: "Comparar planes", exact: true })
        .click();
      await expect(page).toHaveURL(/#planes$/);
    },
  );
}

test("el catálogo explica qué está en revisión y permite comparar lo propuesto con teclado", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#planes");
  const sections = page.locator(".plan-comparison");
  await expect(sections).toHaveCount(7);
  for (const [topic, checks] of [
    ["Formación y práctica", [/finanzas conductuales y gestión de carteras/]],
    ["Finanzas personales", [/están por definir/]],
    [
      "Actualidad económica",
      [
        /Radar Semanal/,
        /ejercicio corto/,
        /biblioteca de investigaciones ampliada/,
      ],
    ],
    ["El Enjambre", [/escenarios básicos/, /Laboratorio ampliado pendiente/]],
    ["Tutor personalizado con IA", [/sujeta a disponibilidad autorizada/]],
  ] as const) {
    const section = sections.filter({
      has: page.getByText(topic, { exact: true }),
    });
    const summary = section.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    for (const text of checks)
      await expect(section.getByText(text).first()).toBeVisible();
  }
  await expect(
    page.getByRole("link", { name: "Ver borradores del Radar Diario" }),
  ).toHaveAttribute("href", "#el-pulso");
  await expect(
    page.getByRole("link", { name: "Probar escenarios en revisión" }),
  ).toHaveAttribute("href", "#el-enjambre");
  await expect(
    page.locator(".plans form, .plans input, .plans button"),
  ).toHaveCount(0);
});
