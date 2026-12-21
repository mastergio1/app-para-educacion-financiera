import { expect, test } from "@playwright/test";

test("candidato presenta tres muestras históricas de El Pulso antes de suscribirse", async ({ page }) => {
  const traffic: string[] = [];
  page.on("request", request => {
    if (request.url().includes("/api/pulso/") || request.method() === "POST") traffic.push(request.url());
  });
  await page.goto("http://127.0.0.1:4176/");
  await page.getByRole("navigation", {name: "Navegación principal"}).getByRole("link", { name: "El Pulso" }).click();
  await expect(page.getByText(/Tres muestras históricas en revisión/)).toBeVisible();
  const readings = page.locator(".pulse-sources details");
  await expect(readings).toHaveCount(3);
  for (const [i, href] of ["#el-enjambre", "#curso/economia", "#curso/empresa"].entries()) {
    const reading = readings.nth(i);
    await reading.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(reading.locator("a[href^='#']")).toHaveAttribute("href", href);
    await expect(reading.locator("a[href^='https://']")).toHaveCount(i === 1 ? 3 : 1);
    const answers = reading.getByRole("button");
    await answers.nth(i === 1 ? 1 : 0).click();
    await expect(reading.getByRole("status")).toBeVisible();
    await expect(reading.getByRole("status")).not.toContainText("Lectura correcta");
    await answers.nth(i === 1 ? 0 : 1).click();
    await expect(reading.getByRole("status")).toContainText("Lectura correcta");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await reading.locator("summary").click();
  }
  await expect(page.locator(".pulse-inbox").getByRole("status")).toContainText("La suscripción por correo está pausada");
  await expect(page.locator(".pulse-inbox :is(input, form, button, a)")).toHaveCount(0);
  expect(traffic).toEqual([]);
});
