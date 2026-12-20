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

/** Texto del caso sin el selector de moneda (sus botones dicen «US$ dólares»). */
async function caseText(page: import("@playwright/test").Page) {
  return page.locator("main").evaluate((main) => {
    const copy = main.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(".currency-choice").forEach((e) => e.remove());
    return copy.textContent ?? "";
  });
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

test("con Internacional el caso usa pesos de ejemplo y nunca bolívares", async ({ page }) => {
  await chooseCountry(page, "neutro");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/reto/b");
  await expect(page.locator(".course-scene")).toContainText("Ambas opciones entregan 1.000 pesos");
  await expect(page.locator(".course-scene")).not.toContainText("Bs");
  await expect(page.locator(".course-scene")).not.toContainText("bolívar");
});

test("Chile está entre los países y el caso sale en pesos chilenos", async ({ page }) => {
  await page.goto(editorial + "/?hoy=2026-12-14#yo");
  await page.getByRole("radio", { name: /Chile/ }).click();
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/reto/b");
  await expect(page.locator(".course-scene")).toContainText("Ambas opciones entregan CLP\u00a020.000");
  await expect(page.locator(".course-scene")).not.toContainText("Bs");
});

test("el laboratorio de devaluación habla de la moneda del país", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "ar" })),
  );
  await page.goto("/?hoy=2026-12-14#laboratorio-devaluacion");
  const lab = page.locator("article.market-lab");
  await expect(lab.locator(".dek")).toContainText("activo en pesos argentinos");
  await expect(lab).not.toContainText("bolívar");
  await expect(lab).not.toContainText("Bs");
  // Los porcentajes y el resultado en dólares no cambian con la moneda.
  const results = page.getByRole("region", { name: "Comparación en dólares" });
  await expect(results).toContainText("US$88,00");
  await page.getByLabel("Pesos argentinos por US$1 al cierre").selectOption("1000");
  await expect(results).toContainText("US$132,00");
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await expect(lab.locator(".bank-exam")).toContainText("pesos argentinos");
  await page.getByLabel("Valor al cierre en US$").fill("80");
  await page.getByLabel("Valor de un peso argentino en dólares").selectOption("weaker");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(page.getByRole("heading", { name: "Caso resuelto" })).toBeVisible();
  await expect(lab.locator(".bank-exam")).not.toContainText("Bs");
});

test("el laboratorio parte de una cotización cercana a la del país y escribe los decimales como México", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "mx" })),
  );
  await page.goto("/?hoy=2026-12-14#laboratorio-devaluacion");
  const opening = page.locator("article.market-lab .opening");
  await expect(opening).toContainText("MX$ 24");
  await expect(opening).toContainText("US$100.00");
  await expect(page.locator("article.market-lab")).not.toContainText("US$88,00");
});

test("la cifra se puede escribir con símbolo y, si falla, se ve la esperada", async ({ page }) => {
  await chooseCountry(page, "co");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/reto/b");
  const amount = page.getByLabel(/Costo de B/);
  await expect(amount).toHaveAttribute("inputmode", "numeric");
  await amount.fill("abc");
  await page.getByRole("button", { name: "Confirmar decisión" }).click();
  await expect(page.getByRole("alert")).toContainText("Elige una decisión.");
  await expect(page.getByRole("alert")).toContainText("No pudimos leer «abc»");
  await page.getByRole("radio", { name: "B", exact: true }).check();
  await amount.fill("COP 9.000");
  await page.getByRole("button", { name: "Confirmar decisión" }).click();
  await page.getByRole("radio", { name: /La cuota de COP 22.400 cabe/ }).check();
  await page.getByRole("radio", { name: "A", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar el caso" }).click();
  await expect(page.locator(".number-compare")).toContainText(/Escribiste COP.9\.000 · Esperado COP.9\.600/);
});

test("la lección dibuja el estado de cuenta y cierra con la proyección de la deuda", async ({ page }) => {
  await chooseCountry(page, "co");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/leccion/2");
  const table = page.getByRole("table", { name: /Estado de cuenta de la tarjeta de Valeria/ });
  await expect(table).toBeVisible();
  await expect(table.getByRole("row", { name: /Pago mínimo/ })).toContainText("US$10");
  await page.getByRole("button", { name: "US$6" }).click();
  await expect(page.locator(".lesson-solved")).toHaveText("✓ ¡Bien!");
  await expect(page.locator(".lesson-takeaway")).toContainText("26 meses");
  await expect(page.locator(".lesson-takeaway")).toContainText("US$257,99");
  await expect(page.locator(".lesson-takeaway")).toContainText("12 meses");
  // La cifra final se ve grande, no al tamaño del texto.
  const size = await page.locator(".lesson-takeaway strong").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(size).toBeGreaterThanOrEqual(24);
});

test("las páginas que convierten muestran la tasa de referencia de los casos", async ({ page }) => {
  await chooseCountry(page, "co");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/monedas/leccion/3");
  await expect(page.locator(".case-rate")).toContainText("US$1 = COP 4.000");
  await expect(page.getByRole("table", { name: /Los dos servicios/ })).toContainText("COP 3.680");
  // Una lección sin dólares no la necesita.
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/leccion/2");
  await expect(page.locator(".case-rate")).toHaveCount(0);
});

test("en España (1 € = US$1) no se muestra la línea de tasa", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "es", onboarded: true })),
  );
  await page.goto(editorial + "/?hoy=2026-12-14#curso/monedas/leccion/3");
  await expect(page.getByRole("table", { name: /Los dos servicios/ })).toBeVisible();
  await expect(page.locator(".case-rate")).toHaveCount(0);
});

test("el estado de cuenta de Valeria se completa tecleando, con una pista por celda", async ({ page }) => {
  await chooseCountry(page, "co");
  await page.goto(editorial + "/?hoy=2026-12-14#curso/deudas/leccion/2");
  const interest = page.getByLabel("Intereses del mes (2 %), en dólares");
  const balance = page.getByLabel("Nuevo saldo, en dólares");
  // Sin escribir nada, pide una cifra en vez de dar la fórmula de entrada.
  await page.getByRole("button", { name: "Comprobar la tabla" }).click();
  await expect(page.locator(".fill-table .fill-note")).toHaveText("Escribe una cifra en una casilla punteada y comprueba.");
  await interest.fill("4");
  await page.getByRole("button", { name: "Comprobar la tabla" }).click();
  await expect(page.locator(".fill-table .fill-note")).toContainText("Intereses del mes (2 %): correcto. Ahora completa «Nuevo saldo».");
  await expect(balance).toBeFocused();
  await balance.fill("190");
  await page.getByRole("button", { name: "Comprobar la tabla" }).click();
  // La celda acertada queda fija; la otra recibe su pista y el foco.
  await expect(page.locator(".fill-table .fill-note")).toContainText("Nuevo saldo: todavía no.");
  await expect(page.locator(".fill-table .fill-note")).toContainText("Suma los intereses");
  await expect(balance).toBeFocused();
  await expect(balance).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("row", { name: /Intereses del mes/ })).toContainText("US$4 ✓");
  await balance.fill("194");
  await balance.press("Enter");
  await expect(page.locator(".fill-table .lesson-solved")).toContainText("¡Tabla completa!");
  await expect(page.getByRole("button", { name: "Comprobar la tabla" })).toHaveCount(0);
  // Saltarse la tabla también vale: al ver el ejemplo, las cifras aparecen resueltas.
  await page.reload();
  await page.getByRole("button", { name: "Ver ejemplo guiado" }).click();
  await expect(page.getByRole("row", { name: /Nuevo saldo/ })).toContainText("US$194 (resuelto)");
  await expect(page.getByRole("row", { name: /Nuevo saldo/ })).not.toContainText("✓");
});

test("con Chile, el módulo 1.2 y el de comisiones van en pesos chilenos, sin dólares", async ({ page }) => {
  await chooseCountry(page, "cl");
  await page.goto(editorial + "/?hoy=2026-12-14#organiza-compromisos");
  await page.reload();
  await expect(page.locator("main")).toContainText("CLP\u00a0105.000");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$|USD|dólar/);
  await page.goto(editorial + "/?hoy=2026-12-14#ahorra-meta");
  await page.reload();
  await expect(page.locator("main")).toContainText("CLP");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$|USD|dólar/);
  await page.goto(editorial + "/?hoy=2026-12-14#practica-decision");
  await page.reload();
  await expect(page.locator("main")).toContainText("CLP\u00a090.000");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$|USD/);
});

test("con Chile, el caso del módulo 1.2 se resuelve escribiendo pesos chilenos", async ({ page }) => {
  await chooseCountry(page, "cl");
  await page.goto(editorial + "/?hoy=2026-12-14#organiza-compromisos");
  await page.reload();
  await page.getByRole("link", { name: /Ir a la prueba del módulo/ }).or(page.getByRole("button", { name: /Ir a la prueba del módulo/ })).first().click();
  await expect(page.locator("main")).toContainText("Saldo antes del cobroCLP\u00a045.500");
  await page.getByLabel("Pago que atenderías primero").selectOption({ label: "Medicinas" });
  await page.getByLabel("Margen en CLP").fill("-9.500");
  await page.getByRole("radio", { name: /Reservé los necesarios/ }).check();
  await page.getByRole("button", { name: "Comprobar mi plan" }).click();
  await expect(page.locator("main")).toContainText("Plan de pagos logrado");
  await expect(page.locator("main")).toContainText("El margen es −CLP\u00a09.500");
});

test("con Internacional, el módulo 1.1 escribe «pesos» y no confunde $ con US$", async ({ page }) => {
  await chooseCountry(page, "neutro");
  await page.goto(editorial + "/?hoy=2026-12-14#organiza-saldos");
  await page.reload();
  await expect(page.locator("main")).toContainText("pesos");
  await expect(page.locator("main")).not.toContainText(/(?<!US|MX)\$\s?\d/);
  await page.goto(editorial + "/?hoy=2026-12-14#organiza-compromisos");
  await page.reload();
  await expect(page.locator("main")).toContainText("US$");
});

test("con Chile, se puede elegir ver los laboratorios y módulos en dólares, y la elección se guarda", async ({ page }) => {
  await chooseCountry(page, "cl");
  await page.goto(editorial + "/?hoy=2026-12-14#laboratorio-tasas");
  await page.reload();
  const choice = page.getByRole("group", { name: "Ver los montos en" });
  const local = choice.getByRole("button", { name: /pesos chilenos/ });
  const usd = choice.getByRole("button", { name: /dólares/ });
  await expect(local).toHaveAttribute("aria-pressed", "true");
  const results = page.getByRole("region", { name: "Comparación de precios" });
  await expect(results).toContainText("CLP\u00a088.000");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$/);
  await usd.click();
  await expect(usd).toHaveAttribute("aria-pressed", "true");
  await expect(results).toContainText("US$88,00");
  await expect(page.getByText("único pago de US$110")).toBeVisible();
  // La elección vale para todos los casos en dólares y sobrevive a recargar.
  await page.goto(editorial + "/?hoy=2026-12-14#organiza-compromisos");
  await page.reload();
  await expect(page.locator("main")).toContainText("US$");
  await expect.poll(() => caseText(page)).not.toContain("CLP");
  await page.getByRole("group", { name: "Ver los montos en" }).getByRole("button", { name: /pesos chilenos/ }).click();
  await expect(page.locator("main")).toContainText("CLP\u00a0105.000");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$/);
});

test("con Chile, el reto de tasas se responde en pesos chilenos", async ({ page }) => {
  await chooseCountry(page, "cl");
  await page.goto(editorial + "/?hoy=2026-12-14#laboratorio-tasas");
  await page.reload();
  await page.getByRole("button", { name: "Resolver un caso nuevo" }).click();
  await expect(page.locator("main")).toContainText("Un bono paga CLP\u00a0120.000");
  await page.getByLabel("Precio ajustado en CLP").fill("120.000");
  await page.getByLabel("Efecto de la tasa").selectOption("up");
  await page.getByRole("button", { name: "Comprobar resultado" }).click();
  await expect(page.locator("main")).not.toContainText("Revisa el caso");
  await expect.poll(() => caseText(page)).not.toMatch(/US\$/);
});

test("con Venezuela no aparece la elección: los casos ya están en dólares", async ({ page }) => {
  await chooseCountry(page, "ve");
  await page.goto(editorial + "/?hoy=2026-12-14#laboratorio-tasas");
  await page.reload();
  await expect(page.getByRole("region", { name: "Comparación de precios" })).toContainText("US$88,00");
  await expect(page.getByRole("group", { name: "Ver los montos en" })).toHaveCount(0);
});

test("con Chile, el laboratorio bancario y el Radar también van en pesos chilenos", async ({ page }) => {
  await chooseCountry(page, "cl");
  for (const route of ["#laboratorio-bancario", "#radar-carteras"]) {
    await page.goto(editorial + "/?hoy=2026-12-14" + route);
    await page.reload();
    await expect(page.getByRole("group", { name: "Ver los montos en" })).toBeVisible();
    await expect.poll(() => caseText(page)).toContain("CLP");
    await expect.poll(() => caseText(page)).not.toMatch(/US\$|USD/);
  }
});
