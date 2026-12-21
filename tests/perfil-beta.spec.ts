import { expect, test } from "@playwright/test";

const app = "http://127.0.0.1:4176/";

test("candidato · perfil opcional sin guardar respuestas ni cambiar logros", async ({page}) => {
  test.setTimeout(95000);
  await page.goto(app);
  await page.getByRole("navigation", {name:"Navegación principal"}).getByText("Aprender").click();
  await expect(page.getByText("0 de 72 lecciones completadas")).toBeVisible();
  await page.locator("summary", { hasText: "Más opciones" }).click();
  await page.getByRole("link", {name:/Perfil de inversionista/}).click();
  const area = page.locator(".investor-profile");
  const groups = area.getByRole("group");
  const heading = area.getByRole("heading",{level:1});
  const click = (name:string) => area.getByRole("button",{name,exact:true}).click();
  const answer = async (pattern:string) => {
    await expect(groups).toHaveCount(pattern.length);
    for(let i=0;i<pattern.length;i++) {
      await expect(groups.nth(i)).toHaveAccessibleName(/¿/);
      await groups.nth(i).getByRole("radio").nth(Number(pattern[i])).check();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  };
  await expect(groups).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const snapshot = () => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  const before=await snapshot();
  const requests:string[]=[];
  page.on("request",req=>{ if (req.method() !== "GET" || ["fetch", "xhr", "ping"].includes(req.resourceType())) requests.push(req.url()); });
  await area.getByRole("radio").first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(area.getByRole("radio").nth(1)).toBeChecked();
  await click("Continuar");
  await click("Anterior");
  await expect(area.getByRole("radio").nth(1)).toBeChecked();
  for(let i=0;i<3;i++) await click("Continuar");
  await click("Ver mi perfil orientativo");
  await expect(heading).toHaveText("Sin perfil");
  await expect(heading).toBeFocused();
  await click("Revisar respuestas");
  await expect(area.getByRole("radio").nth(1)).toBeChecked();
  await click("Actualizar resultado");
  await click("Empezar de nuevo");
  await expect(area.locator("input:checked")).toHaveCount(0);
  await answer("000"); await click("Continuar");
  await answer("000"); await click("Continuar");
  await answer("2222"); await click("Continuar");
  await answer("20");
  await expect(area.locator(".profile-path")).toContainText("12 de 12 respuestas");
  await click("Ver mi perfil orientativo");
  await expect(heading).toHaveText("Estilo dinámico");
  const limit = area.locator(".profile-limit");
  await expect(limit).toContainText("dejaría gastos básicos sin cubrir");
  await expect(limit).toBeInViewport({ratio:1});
  await expect(area).toContainText("Elegiste «En US$100»");
  for(const text of [/menos de un año/,/esta semana/,/absorber la pérdida/,/US\$96/])
    await expect(area).toContainText(text);
  await area.getByText("Cómo se obtiene el resultado").click();
  await expect(area).toContainText("preguntas 7 a 10");
  await click("Revisar mi margen para perder");
  await answer("222"); await click("Actualizar resultado");
  await expect(heading).toHaveText("Estilo dinámico");
  await expect(area).not.toContainText("dejaría gastos básicos sin cubrir");
  await expect(limit).toContainText("menos de un año");
  for(const [pattern, expected] of [["0000","Estilo prudente"],["1122","Estilo equilibrado"],["2200","Estilo mixto"],["0222","Estilo mixto"],["2233","Sin perfil"]]){
    await click("Revisar mi actitud");
    await answer(pattern);
    await click("Actualizar resultado");
    await expect(heading).toHaveText(expected);
    await expect(heading).toBeFocused();
    if(pattern==="2200") await expect(area).toContainText("Elegir antes y reaccionar después");
    if(pattern==="0222") await expect(area).toContainText("Estar tranquilo");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(await snapshot()).toEqual(before);
  expect(requests).toEqual([]);
  await page.reload();
  await expect(groups).toHaveCount(3);
  await expect(area.locator("input:checked")).toHaveCount(0);
  await area.getByText("← Aprender").click();
  await expect(page.getByText("0 de 72 lecciones completadas")).toBeVisible();
});
