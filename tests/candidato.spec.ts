import { expect, test } from "@playwright/test";

// La versión que se publica en la beta («candidato»), servida sin servidor de comunidad.
const app = "http://127.0.0.1:4176";

test("en la beta, Plus y Planes no se abren ni escribiendo su dirección", async ({ page }) => {
  for (const hash of ["#plus", "#planes"]) {
    await page.goto(`${app}/?hoy=2026-12-20${hash}`);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Por dónde empiezas?");
    await expect(page.getByText(/Rubicon Plus|Planes de Rubicon/)).toHaveCount(0);
  }
  // El aviso de la beta habla al estudiante, no al equipo.
  await expect(page.locator("main")).toContainText("Todo es práctica con dinero ficticio");
  await expect(page.locator("main")).not.toContainText("revisión humana");
});

test("el primer día, Aprender muestra el nivel, Continuar y el test; lo demás va en «Más opciones»", async ({ page }) => {
  await page.goto(`${app}/?hoy=2026-12-20#ruta`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aprender");
  await expect(page.getByRole("link", { name: /Continuar: ¿Dónde está mi dinero\?/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Haz el test de ubicación" })).toBeVisible();
  await expect(page.locator(".curriculum-totals")).toContainText("0 de 24 módulos logrados");
  // Nada de jerga ni de promesas lejanas a la vista.
  await expect(page.locator("main")).not.toContainText(/competencias|Imprescindibles|Test del inversor/);
  await expect(page.getByLabel("Elegir mi siguiente módulo")).toBeHidden();
  await page.locator("summary", { hasText: "Más opciones" }).click();
  await expect(page.getByLabel("Elegir mi siguiente módulo")).toBeVisible();
  // Los módulos se numeran del 1 al 24, igual que dentro de cada módulo.
  const first = page.locator("details.level.here li").first();
  await expect(first.locator(".level-index")).toHaveText("1 ★");
  await expect(page.locator("main")).toContainText("Llevas 0 de 4 módulos clave de este nivel.");
  await page.goto(`${app}/?hoy=2026-12-20#organiza-saldos`);
  await page.reload();
  await expect(page.locator(".eyebrow").first()).toContainText("MÓDULO 1 DE 24");
  await expect(page.getByRole("button", { name: "¿Cuánto sé de este tema?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ir a la prueba del módulo →" })).toBeVisible();
});

test("la primera lección empieza por su tema, con el país a un toque", async ({ page }) => {
  await page.goto(`${app}/?hoy=2026-12-20#empieza`);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Dónde está mi dinero?");
  await expect(page.locator("main")).toContainText("7 tarjetas, unos 4 minutos");
  await expect(page.locator("main")).not.toContainText(/bus|apartaste/);
  await page.getByRole("button", { name: /Empezar/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tienes dinero en 3 lugares");
});

test("los módulos del pensum hablan de prueba, no de reto", async ({ page }) => {
  await page.goto(`${app}/?hoy=2026-12-20#curso/proyecto-final`);
  await page.reload();
  await expect(page.locator(".eyebrow").first()).toContainText("Módulo 24 de 24");
  await expect(page.getByRole("heading", { name: "Prueba del módulo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Hacer la prueba" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Otro caso parecido" })).toBeVisible();
  await expect(page.getByRole("link", { name: "¿Y si cambia algo?" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Arma un plan para un mes con ingresos que cambian");
  await expect(page.locator("main")).not.toContainText(/variante|supuesto|condición verificable|Reto pendiente/);
});
