import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function playRound(page: Page) {
  for (let i = 0; i < 10; i++) {
    if (await page.locator(".round.done").count()) return;
    if (await page.locator(".cart").count()) {
      const items = page.locator(".cart li");
      for (let j = 0; j < (await items.count()); j++)
        if (await items.nth(j).locator(".need").count()) await items.nth(j).locator("button").click();
      await page.getByRole("button", { name: /^Pagar con/ }).click();
    } else {
      await page.locator(".choices button:not([disabled])").first().click();
    }
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
}

test("el inicio muestra la racha, la meta del día y el siguiente módulo de la ruta", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  const today = page.getByRole("region", { name: "Empieza tu racha hoy" });
  await expect(today).toBeVisible();
  await expect(today.getByRole("link", { name: /Continuar mi ruta/ })).toContainText(
    "Módulo 1: ¿Dónde está mi dinero?",
  );
  await expect(page.getByRole("link", { name: /Mi juego: racha de 0 días/ })).toBeVisible();
});

test("el reto del día suma puntos, enciende la racha y otorga el primer logro", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  await page.getByRole("radio", { name: /Venezuela/ }).click();
  await page.getByRole("button", { name: "Listo" }).click();
  await page.getByRole("link", { name: /Reto del día/ }).click();
  await expect(page.locator(".roundbar")).toBeVisible();
  await playRound(page);
  await expect(page.locator(".score")).toContainText("correctas");
  await expect(page.locator(".toasts")).toContainText("Logro: Primer paso");
  await expect(page.getByRole("link", { name: /Mi juego: racha de 1 día/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-14");
  await expect(page.getByRole("link", { name: /Practicar otra ronda/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-14#yo");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nivel 1: Curioso");
  await expect(page.locator(".badges .won")).toContainText(["Primer paso"]);
});

test("la racha sobrevive un día perdido gracias a un protector", async ({ page }) => {
  await page.goto("/?hoy=2026-12-10#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-12#reto");
  await expect(page.locator(".toasts")).toContainText("Un protector salvó tu racha");
  await playRound(page);
  await expect(page.getByRole("link", { name: /Mi juego: racha de 2 días/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-12#yo");
  await expect(page.locator(".cal.frozen")).toHaveCount(1);
});

test("terminar una lección de un módulo cuenta para la racha", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  await page.getByRole("link", { name: "Abrir módulo de saldos" }).click();
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await expect(page.locator(".toasts")).toContainText("+10 XP");
  await expect(page.getByRole("link", { name: /Mi juego: racha de 1 día, 10 puntos/ })).toBeVisible();
});

test("el carrito muestra precios en la moneda del país elegido", async ({ page }) => {
  // El 2026-12-12 toca Carrito al límite.
  await page.goto("/?hoy=2026-12-12");
  await page.getByRole("radio", { name: /Colombia/ }).click();
  await page.goto("/?hoy=2026-12-12#reto");
  await expect(page.locator(".cart")).toContainText("COP");
  await expect(page.getByRole("button", { name: /Pagar con transferencia inmediata/ })).toBeVisible();
});
