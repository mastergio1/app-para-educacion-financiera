import { expect, test } from "@playwright/test";

test("el módulo de saldos muestra y califica los importes en la moneda del país elegido", async ({
  page,
}) => {
  await page.goto("/?hoy=2026-12-14#yo");
  await page.getByRole("radio", { name: /Colombia/ }).click();
  await page.goto("/?hoy=2026-12-14");
  await page.getByText("Prefiero explorar: ver todo lo de hoy").click();
  await page.getByRole("link", { name: /Continuar mi ruta/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "¿Dónde está mi dinero?",
  );
  const cover = page.getByRole("region", { name: "Tu cuaderno de ejemplo" });
  await expect(cover).toContainText("COP 64.000");
  await expect(cover).toContainText("Efectivo en COP");
  await expect(cover).toContainText("US$1 = COP 4.000");
  await expect(page.locator("main")).not.toContainText("Bs");

  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await expect(page.locator("main")).toContainText(
    "COP 16.000 − COP 8.000 = COP 8.000",
  );
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await expect(page.locator("main")).toContainText(
    "COP 72.000 ÷ 4.000 = US$18,00",
  );
  await page.getByRole("button", { name: "Abrir práctica" }).click();
  await page.getByLabel("Importe en COP").fill("8.000");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  const practice = page.getByRole("region", { name: "Saldos de práctica" });
  await expect(practice).toContainText("COP 8.000");
  await expect(practice).toContainText("US$28,00");

  await page.getByRole("button", { name: "Resolver el caso" }).click();
  await expect(page.locator("main")).toContainText("US$1 = COP 3.200");
  // Caso 1 en bolívares: banco Bs 680, total US$25,50. En COP (k = 80): 54.400.
  await page.getByLabel("Saldo final del banco en COP").fill("680");
  await page.getByLabel("Total equivalente en US$").fill("25,50");
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Revisa tus saldos" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("COP 54.400");
  await page.getByRole("button", { name: "Intentar otro caso" }).click();
  // Caso 2: banco Bs 800 → COP 64.000; total US$25,00.
  await page.getByLabel("Saldo final del banco en COP").fill("64.000");
  await page.getByLabel("Total equivalente en US$").fill("25,00");
  await page.getByRole("button", { name: "Comprobar saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Saldo reconstruido" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("4.000 COP/US$");
});
