import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";

async function playRound(page: Page) {
  for (let i = 0; i < 20; i++) {
    if (await page.locator(".round.done").count()) return;
    if (await page.locator(".cart").count()) {
      const items = page.locator(".cart button", { hasText: "marca del súper" });
      for (let j = 0; j < (await items.count()); j++) await items.nth(j).click();
      await page.getByRole("button", { name: "Pagar en caja" }).click();
    } else if (await page.locator(".sortlist .sides").count()) {
      const rows = page.locator(".sortlist li");
      for (let j = 0; j < (await rows.count()); j++) await rows.nth(j).getByRole("button", { name: "Tengo" }).click();
      await page.getByRole("button", { name: "Comprobar" }).click();
    } else if (await page.locator(".receipt").count()) {
      await page.locator(".receipt button").first().click();
    } else {
      await page.locator(".choices button:not([disabled])").first().click();
    }
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
}

test("«Mis datos del piloto» mide el regreso y los aciertos y exporta una fila sin fechas", async ({ page }) => {
  await page.goto("/?hoy=2026-12-10#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-11#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-11#yo");
  const panel = page.locator("details.pilot");
  await expect(panel).not.toHaveAttribute("open", "");
  await panel.locator("summary").click();
  const row = (name: string) => panel.locator(".pilot-list > div", { hasText: name });
  await expect(row("Volviste al día siguiente")).toContainText("Sí");
  await expect(row("Volviste la segunda semana")).toContainText("Todavía es pronto");
  await expect(row("Aciertos al primer intento")).toContainText(/\d+ %|\d+ de 10 preguntas/);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    panel.getByRole("button", { name: "Descargar archivo" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("rubicon-piloto.csv");
  const csv = readFileSync((await download.path())!, "utf8");
  const [header, values] = csv.trim().split("\n");
  expect(header.split(",")[0]).toBe("formato");
  expect(header).toContain("volvio_d1");
  expect(csv).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  const cells = Object.fromEntries(header.split(",").map((k, i) => [k, values.split(",")[i]]));
  expect(cells.volvio_d1).toBe("1");
  expect(cells.dias_activos).toBe("2");
  expect(Number(cells.preguntas)).toBeGreaterThanOrEqual(2);
  await expect(panel.getByRole("status")).toContainText("rubicon-piloto.csv");
});
