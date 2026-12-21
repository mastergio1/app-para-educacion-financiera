import { test, expect } from "@playwright/test";

const entry = "http://127.0.0.1:4176/#el-enjambre";

test("candidato · Enjambre con giro 3D si existe WebGL, comparación y titular local", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(entry);
  const button = (name:string) => page.getByRole("button", {name, exact:true});
  const step = page.getByRole("slider", {name:"Paso de la simulación"});
  // La importación de Three y la inicialización de WebGL son asíncronas.
  // Esperamos a que el motor elija una vista, y comprobamos el contenido de esa vista.
  const fallback = page.getByText("Vista sin 3D", { exact: true });
  await expect(button("Girar el enjambre").or(fallback)).toBeVisible({ timeout: 15000 });
  const has3d = await button("Girar el enjambre").isVisible();
  console.log("Escena", has3d ? "WebGL 3D" : "barras");
  if (has3d) {
    await expect(page.locator(".sw-field canvas")).toBeVisible();
    await button("Girar el enjambre").click();
    await button("Ver barras").click();
    await button("Ver 3D").click();
    await expect(page.locator(".sw-field canvas")).toBeVisible();
  } else {
    await expect(page.locator(".sw-bars")).toBeVisible();
  }
  await button("Reproducir").click();
  await expect(step).not.toHaveValue("0");
  await button("Pausar").click();
  await step.press("End");
  await expect(page.locator(".sw-prices")).toContainText(/92,61.*96,41/);
  await page.getByLabel("Comparar con").selectOption("2");
  await expect(page.locator(".sw-prices")).toContainText("85,02");
  await button("Pánico").click();
  await expect(step).toHaveValue("0");
  await page.getByText("Escribir otro titular").click();
  const input = page.getByLabel("Tu titular ficticio");
  await input.fill("Un titular sin señal");
  await button("Simular titular").click();
  await expect(page.getByRole("alert")).toContainText("Falta una señal");
  await input.fill("Hubo pérdidas");
  await button("Simular titular").click();
  await expect(page.getByRole("heading",{name:"Hubo pérdidas"})).toBeFocused();
  await expect(page.locator(".sw-stage")).toContainText("Aproximación local");
  await expect(page.getByLabel("Comparar con")).toHaveCount(0);
  await step.press("End");
  await expect(page.locator(".sw-prices")).toContainText("93,79");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", await page.evaluate(()=>innerWidth));
  expect(errors).toEqual([]);
});

test("candidato · Enjambre sin WebGL conserva datos, teclado y ejercicio anterior", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type === "webgl2" ? null : Reflect.apply(get, this, [type,...rest]);
      }
    });
  });
  await page.goto(entry);
  await expect(page.getByText("Vista sin 3D")).toBeVisible();
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.locator(".sw-prices")).toContainText("96,44");
  await page.getByRole("combobox",{name:"Escenario"}).selectOption("1");
  await page.getByRole("button",{name:/Miraría cuántos/}).click();
  await expect(page.getByText(/Faltan US\$10 para mañana/)).toBeVisible();
  await page.getByRole("button",{name:"Cambiar una condición"}).click();
  await expect(page.getByRole("status")).toContainText("45 días");
  await page.getByRole("link",{name:"Radar de Carteras",exact:true}).click();
  await expect(page).toHaveURL(/#radar-carteras$/);
});

test("candidato · guía sin red separa fuentes y simulación y permite corregir una lectura", async ({page, context}) => {
  await page.goto(entry);
  const button = (name:string) => page.getByRole("button", {name, exact:true});
  const history = page.locator(".sw-history");
  const guide = page.locator(".sw-reading");
  await expect(history).toContainText("21 de septiembre de 2022");
  await expect(history.getByRole("link")).toHaveAttribute("href", /federalreserve\.gov\/.*monetary20220921a\.htm$/);
  const saved = await page.evaluate(()=>localStorage.getItem("rubicon:juego:v1"));
  await context.setOffline(true);
  await button("Recorte").click();
  await expect(history).toContainText("18 de septiembre de 2024");
  await expect(history.getByRole("link")).toHaveAttribute("href", /federalreserve\.gov\/.*monetary20240918a\.htm$/);
  await button("Guiarme con este caso").press("Enter");
  await expect(guide.getByRole("heading")).toBeFocused();
  await expect(guide).toContainText("107,43");
  await expect(page.getByRole("slider")).toHaveValue("3");
  await button("Ver el paso 32").click();
  await expect(page.getByRole("slider")).toHaveValue("32");
  await guide.getByRole("button", {name:/demuestra/}).click();
  await expect(guide).toContainText("Revisa la fuente");
  await guide.getByRole("button", {name:/por debajo/}).click();
  await expect(guide).toContainText("Compara 96,41 con 92,61");
  await guide.getByRole("button", {name:/por encima/}).click();
  await expect(guide).toContainText("Correcto. 96,41 es mayor que 92,61");
  await button("Guiarme con este caso").click();
  await button("Ver el paso 32").click();
  await expect(guide.getByRole("button", {pressed:false})).toHaveCount(3);
  await expect(guide.locator("[aria-live]")).toBeEmpty();
  await page.getByText("¿Cómo se conecta con acciones, ETF y bonos?").click();
  await expect(page.getByText(/Quedan US\$97,50/)).toBeVisible();
  await expect(page.getByRole("link", {name:/Explorar los instrumentos/})).toHaveAttribute("href", "#radar-carteras");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", await page.evaluate(()=>innerWidth));
  await page.getByLabel("Comparar con").selectOption("2");
  await expect(guide).toHaveCount(0);
  await button("Pánico").click();
  await expect(history).toContainText("10 de marzo de 2023");
  await expect(history.getByRole("link")).toHaveAttribute("href", /fdic\.gov\/.*2023-arfinal\.pdf/);
  await button("Guiarme con este caso").click();
  await button("Ver el paso 32").click();
  await guide.getByRole("button", {name:/por debajo/}).click();
  await expect(guide).toContainText("Correcto. 85,02 es menor que 96,41");
  await page.getByRole("slider").press("Home");
  await expect(guide).toHaveCount(0);
  await page.getByRole("combobox",{name:"Escenario"}).selectOption("1");
  await expect(page.locator(".course-scene")).toContainText("acciones de Apple");
  expect(await page.evaluate(()=>localStorage.getItem("rubicon:juego:v1"))).toEqual(saved);
});
