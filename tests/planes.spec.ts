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
      // La tesis saca Planes y Plus de la vista del estudiante: el inicio no los enlaza.
      await page.goto(host + "/");
      await expect(page.getByRole("link", { name: /planes|plus/i })).toHaveCount(0);
      await page.goto(host + "/#planes");
      await expect(
        page.getByRole("heading", { name: "Planes de Rubicon" }),
      ).toBeVisible();
      await expect(page.getByText("US$0", { exact: true })).toBeVisible();
      // Sin país elegido se ve el precio de otros países, igual que en la pantalla Plus.
      await expect(
        page.getByText("US$3,99 al mes", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Institucional", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText(/depende del tamaño del grupo/),
      ).toBeVisible();
      await expect(
        page
          .getByText(editorial ? /24 módulos, 72 lecciones y 24 casos/ : /8 módulos, 24 lecciones y 8 casos/)
          .first(),
      ).toBeVisible();
      const company = page.locator("details").filter({
        has: page.getByText("Empresa bajo la lupa", { exact: true }),
      });
      await expect(
        company.getByText(/Informe dominical completo/),
      ).toBeVisible();
      const sample = company.getByRole("link", {
        name: "Leer el resumen del domingo",
      });
      if (editorial) {
        await sample.click();
        await expect(page).toHaveURL(/#el-pulso\/mercadolibre$/);
        await page.goBack();
      } else {
        await expect(sample).toHaveCount(0);
      }
      const lab = page
        .locator("details")
        .filter({
          has: page.getByText("Laboratorios", {
            exact: true,
          }),
        });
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
      await expect(page.getByText(/aprobación editorial|borrador|Próximamente/)).toHaveCount(0);
      await page.getByRole("link", { name: "Ir a Aprender" }).click();
      await expect(page).toHaveURL(/#ruta$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aprender");
      await page.goto(host + "/#pensum");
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
    },
  );
}

test("el catálogo explica qué está en revisión y permite comparar lo propuesto con teclado", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4174/#planes");
  const sections = page.locator(".plan-comparison");
  await expect(sections).toHaveCount(6);
  for (const [topic, checks] of [
    ["Tus finanzas", [/Mis finanzas:/, /solo en tu teléfono/]],
    ["Práctica", [/Repasa mis errores/, /modo examen por nivel/]],
    ["Actualidad económica", [/El Pulso/, /es para todos/]],
    ["Perfil y respaldo", [/insignia Plus/, /no dan ventaja en el juego/]],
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
    page.getByRole("link", { name: "Leer El Pulso" }),
  ).toHaveAttribute("href", "#el-pulso");
  await expect(
    page.getByRole("link", { name: "Ver Rubicon Plus" }),
  ).toHaveAttribute("href", "#plus");
  await expect(
    page.locator(".plans form, .plans input, .plans button"),
  ).toHaveCount(0);
});
