import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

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

test("el docente crea la clase, un estudiante se une y juega el reto, y el resumen lo cuenta", async ({ browser }) => {
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, baseURL: "http://127.0.0.1:4173" };
  // Docente
  const teacherCtx = await browser.newContext(phone);
  const teacher = await teacherCtx.newPage();
  await teacher.goto("/?hoy=2026-12-15#docente");
  await expect(teacher.getByRole("heading", { level: 1 })).toHaveText("Crea tu clase");
  await teacher.getByRole("button", { name: "Crear la clase" }).click();
  await expect(teacher.getByRole("alert")).toContainText("Escribe un nombre");
  await teacher.getByLabel("Nombre de la clase").fill("4.º año B");
  await teacher.getByRole("button", { name: "Crear la clase" }).click();
  await expect(teacher.getByRole("heading", { level: 1 })).toHaveText("4.º año B");
  const code = (await teacher.locator(".class-code.big").textContent())!;
  expect(code).toMatch(/^AULA-[A-Z2-9]{4}$/);
  const link = (await teacher.locator(".class-link").textContent())!;
  expect(link).toContain(`aula=${code}`);

  // Estudiante: abrir el enlace no une a nadie hasta confirmar.
  const studentCtx = await browser.newContext(phone);
  const student = await studentCtx.newPage();
  const url = new URL(link);
  await student.goto(`/${url.search}&hoy=2026-12-15#unirse`);
  await expect(student.getByRole("heading", { level: 1 })).toHaveText("Unirte a «4.º año B»");
  expect(await student.evaluate(() => localStorage.getItem("rubicon:juego:v1"))).toBeNull();
  await student.getByRole("button", { name: "Unirme a la clase" }).click();
  await expect(student.getByRole("heading", { level: 1 })).toHaveText("¡Ya estás en «4.º año B»!");
  await expect(student.getByRole("heading", { level: 1 })).toBeFocused();
  // El código ya no queda en la dirección.
  expect(student.url()).not.toContain("aula=");
  await student.getByRole("link", { name: /Jugar el reto de la clase/ }).click();
  await expect(student.locator(".round-head .eyebrow")).toContainText("RETO DE LA CLASE");
  await playRound(student);
  await expect(student.locator(".class-note")).toContainText("Este es tu resultado de la semana");
  await expect(student.getByRole("heading", { level: 1 })).toHaveText("¡Reto de la clase listo!");
  const send = student.getByRole("link", { name: /Enviar mi resultado a mi docente/ });
  const message = decodeURIComponent((await send.getAttribute("href"))!.split("text=")[1]);
  expect(message).toContain("Mi resultado del reto de «4.º año B»");
  expect(message).toContain(code);
  const score = (await student.locator(".score").textContent())!.match(/(\d+)\/(\d+)/)!;
  // Practicar otra vez no cambia el resultado que cuenta.
  await student.getByRole("button", { name: /Practicar otra vez/ }).click();
  await playRound(student);
  await expect(student.locator(".class-note")).toContainText(`sigue siendo ${score[1]}/${score[2]}`);
  await student.goto("/?hoy=2026-12-15#yo");
  await expect(student.locator(".my-class")).toContainText(code);
  await expect(student.locator(".my-class")).toContainText(`acertaste ${score[1]} de ${score[2]}`);
  await student.locator("details.pilot summary").click();
  await studentCtx.grantPermissions(["clipboard-read", "clipboard-write"]);
  await student.getByRole("button", { name: "Copiar mis datos" }).click();
  const csv = await student.evaluate(() => navigator.clipboard.readText());
  expect(csv).toContain(code);

  // El docente pega la fila (dos veces: cuenta una) y una de otra clase.
  const other = csv.replace(code, "AULA-ZZZZ").replace(/R-[A-Z2-9]{4}/, "R-ZZZZ");
  await teacher.getByLabel("Filas recibidas").fill(`${csv}\n${csv}\n${other}`);
  const summary = teacher.locator(".group-summary");
  await expect(summary).toContainText("1 estudiante");
  await expect(summary).toContainText("1 de otras clases o sin clase quedaron fuera");
  await expect(summary.locator(".class-challenge")).toContainText("1 lo jugaron");
  await expect(summary.getByRole("row", { name: /Terminan la primera lección/ })).toBeVisible();
  await teacher.getByLabel(/Solo estudiantes de/).uncheck();
  await expect(summary).toContainText("2 estudiantes");
  // Las filas pegadas siguen ahí al volver al modo docente.
  await teacher.goto("/?hoy=2026-12-15#reto-clase");
  await teacher.goto("/?hoy=2026-12-15#docente");
  await expect(teacher.getByLabel("Filas recibidas")).not.toHaveValue("");
  await expect(teacher.locator(".group-summary")).toContainText("1 estudiante");
  // Un mensaje de WhatsApp con fecha y nombre delante también se lee.
  await teacher.getByLabel("Filas recibidas").fill(`[15/12/26, 10:01] Ana: ${message}`);
  await expect(teacher.locator(".group-summary")).toContainText("1 estudiante");
  // El docente que abre su propio enlace no se une a su clase.
  await teacher.goto(`/${url.search}&hoy=2026-12-15#unirse`);
  await expect(teacher.getByRole("button", { name: "Unirme a la clase" })).toHaveCount(0);
  await expect(teacher.locator("article")).toContainText("Esta es tu clase");
  await teacherCtx.close();
  await studentCtx.close();
});

test("sin clase, el reto de clase pide unirse con un código", async ({ page }) => {
  await page.goto("/?hoy=2026-12-15#reto-clase");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Unirte a una clase");
  await page.getByLabel("Código de la clase").fill("hola");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("alert")).toContainText("no parece de una clase");
  await page.getByLabel("Código de la clase").fill("7k3q");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Unirte a la clase AULA-7K3Q");
  await expect(page.locator(".class-code")).toHaveText("AULA-7K3Q");
});
