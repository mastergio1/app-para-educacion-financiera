import { expect, test } from "@playwright/test";

const editorial = "http://127.0.0.1:4174";

async function chooseCountry(page: import("@playwright/test").Page, country: string) {
  await page.goto(editorial + "/?hoy=2026-12-14");
  await page.evaluate((id) => {
    const s = JSON.parse(localStorage.getItem("rubicon:juego:v1") ?? "{}");
    Object.assign(s, { version: 1, country: id });
    localStorage.setItem("rubicon:juego:v1", JSON.stringify(s));
  }, country);
}

test("un módulo en revisión muestra los importes y pide la cifra en pesos colombianos", async ({ page }) => {
  await chooseCountry(page, "co");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/reto/b");
  await expect(page.locator(".course-scene")).toContainText("Ambas opciones entregan COP 80.000");
  await expect(page.locator(".course-scene")).not.toContainText("Bs");
  await page.getByRole("radio", { name: "B", exact: true }).check();
  await expect(page.getByLabel(/Costo de B por encima del capital, en pesos colombianos/)).toBeVisible();
  await expect(page.locator("#case-format")).toContainText("sin decimales");
  await page.getByLabel(/Costo de B/).fill("9.600");
  await page.getByRole("button", { name: "Confirmar decisión" }).click();
  await page.getByRole("radio", { name: /La cuota de COP 22.400 cabe/ }).check();
  await page.getByRole("radio", { name: "A", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar el caso" }).click();
  await expect(page.getByRole("heading", { name: "¡Lo lograste!" })).toBeVisible();
  await expect(page.locator(".feedback")).toContainText("Cálculo · correcto");
});

test("con Venezuela el mismo caso sigue en bolívares", async ({ page }) => {
  await chooseCountry(page, "ve");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/reto/b");
  await expect(page.locator(".course-scene")).toContainText("Ambas opciones entregan Bs 1.000");
  await expect(page.getByLabel(/Costo de B por encima del capital, en Bs/)).toBeVisible();
});
