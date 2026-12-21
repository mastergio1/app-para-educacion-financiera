import { expect, test } from "@playwright/test";

// Servidor desechable tests/pulso-buzon.ts con --fallo-inicial, sin proveedor de correo.
test.use({
  viewport: { width: 320, height: 690 }, isMobile: true, hasTouch: true,
});

test("buzón local de El Pulso con consentimiento, reintento, lecturas y baja", async ({ page, baseURL }) => {
  const base = test.info().config.metadata.localInbox ? baseURL : undefined;
  test.skip(!base, "Requiere el buzón local de prueba");
  expect(base).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
  const sent: unknown[] = [];
  page.on("request", request => {
    if (request.method() === "POST" && request.url().endsWith("/suscribir")) sent.push(request.postDataJSON());
  });
  await page.goto(base + "/");
  await page.getByRole("navigation").getByRole("link", {name: "El Pulso"}).click();
  await expect(page.locator(".pulse-inbox input[type=email]")).toHaveCount(0);
  const submit = page.getByRole("button", {name: "Probar suscripción"});
  await submit.click();
  expect(sent).toHaveLength(0);
  await page.getByRole("checkbox", {name: /Quiero probar/}).check();
  await submit.click();
  await expect(page.getByRole("alert")).toContainText("No pudimos confirmar el alta de prueba");
  await submit.click();
  await page.getByRole("link", {name: "Abrir buzón de prueba"}).click();
  const payload = {email: "lector@example.test", consentimiento: true, modo: "prueba"};
  expect(sent).toEqual([payload, payload]);
  const simulate = async (name: string) => {
    const response = page.waitForResponse(r => r.url().includes("/api/buzon-prueba/simular/"));
    await page.getByRole("button", {name: "Simular · " + name}).click();
    expect((await response).status()).toBe(303);
    await page.waitForLoadState("load");
  };
  await expect(page.getByRole("link")).toHaveCount(0);
  for (const [i, name] of ["Edición diaria", "Resumen semanal", "Apple · Análisis completo del domingo"].entries()) {
    await simulate(name);
    await expect(page.getByRole("link")).toHaveCount(i + 1);
    await simulate(name);
    await expect(page.getByRole("link")).toHaveCount(i + 1);
    await page.getByRole("link", {name}).click();
    await expect(page.locator(".pulse-sources details").nth(i).getByRole("button").first()).toBeVisible();
    if (i === 2) await expect(page.getByText("391.035", {exact: true})).toBeVisible();
    await page.goBack();
  }
  await page.getByRole("button", {name: "Dar de baja"}).click();
  await expect(page.getByText(/Baja de prueba confirmada/)).toBeVisible();
  await page.goto(base + "/api/buzon-prueba");
  await expect(page.getByText(/Buzón vacío/)).toBeVisible();
  await simulate("Edición diaria");
  await expect(page.getByRole("link")).toHaveCount(0);
});
