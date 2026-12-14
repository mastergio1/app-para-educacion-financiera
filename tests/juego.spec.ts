import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function playRound(page: Page) {
  for (let i = 0; i < 20; i++) {
    if (await page.locator(".round.done").count()) return;
    if (await page.locator(".cart").count()) {
      const items = page.locator(".cart button", { hasText: "marca del súper" });
      for (let j = 0; j < (await items.count()); j++) await items.nth(j).click();
      await page.getByRole("button", { name: /^Pagar con/ }).click();
    } else if (await page.locator(".sortlist").count()) {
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
  // La personalización aparece después de la primera actividad, no antes.
  await expect(page.getByRole("button", { name: "Listo" })).toHaveCount(0);
  await page.getByRole("link", { name: /Reto del día/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ordena el dinero");
  await playRound(page);
  await expect(page.locator(".score")).toContainText("correctas");
  await expect(page.locator(".toasts")).toContainText("Logro: Primer paso");
  await expect(page.locator(".tomorrow")).toContainText("Carrito al límite");
  await page.getByRole("radio", { name: /Venezuela/ }).click();
  await page.getByRole("button", { name: "Listo" }).click();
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
  // Los martes toca Carrito al límite.
  await page.goto("/?hoy=2026-12-15#yo");
  await page.getByRole("radio", { name: /Colombia/ }).click();
  await page.goto("/?hoy=2026-12-15#reto");
  await expect(page.locator(".cart")).toContainText("COP");
  await expect(page.locator(".cart")).toContainText("marca del súper");
  await expect(page.getByRole("button", { name: "Pagar con Bre-B" })).toBeVisible();
});

test("Caza la comisión: tocar la línea del costo escondido explica cuánto cuesta al año", async ({ page }) => {
  // Los viernes toca Caza la comisión.
  await page.goto("/?hoy=2026-12-18#reto");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caza la comisión");
  await expect(page.locator(".receipt")).toBeVisible();
  await page.locator(".receipt button").first().click();
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(page.locator(".receipt .is-right")).toHaveCount(1);
});

test("una ronda con errores da una segunda oportunidad y los manda al repaso", async ({ page }) => {
  // Los jueves toca Duelo de ofertas; la primera opción no siempre es la correcta.
  await page.goto("/?hoy=2026-12-17#reto");
  for (let i = 0; i < 3; i++) {
    await page.locator(".choices button").first().click();
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
  const retry = await page.locator(".retry-banner").count();
  if (retry) {
    await playRound(page);
    await expect(page.locator(".round-notes")).toContainText("segunda oportunidad");
    await page.goto("/?hoy=2026-12-18");
    await expect(page.getByRole("link", { name: /Repaso exprés/ })).toBeVisible();
  } else await expect(page.locator(".score")).toContainText("3/3");
});

test("el calendario de Yo va de lunes a domingo", async ({ page }) => {
  await page.goto("/?hoy=2026-12-16#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-16#yo");
  await expect(page.locator(".cal-head")).toHaveText(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]);
  await expect(page.locator(".cal")).toHaveCount(28);
  await expect(page.locator(".cal.future")).toHaveCount(4);
  await expect(page.locator(".badge-progress").first()).toBeVisible();
});
