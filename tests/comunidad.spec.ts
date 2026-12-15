import { expect, test } from "@playwright/test";
import type { Browser } from "@playwright/test";

const app = "http://127.0.0.1:4175";
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: "reduce" as const };

/** Un teléfono con algo de juego guardado: XP en los días indicados. */
async function player(browser: Browser, perDay: Record<string, number>) {
  const ctx = await browser.newContext(phone);
  const days = Object.keys(perDay).sort();
  await ctx.addInitScript((state) => {
    if (!localStorage.getItem("rubicon:juego:v1")) localStorage.setItem("rubicon:juego:v1", JSON.stringify(state));
  }, {
    version: 1,
    country: "ve",
    onboarded: true,
    introDone: days[0],
    activeDays: days,
    perDay,
    xp: Object.values(perDay).reduce((a, b) => a + b, 0),
  });
  return { ctx, page: await ctx.newPage() };
}

test("sin servidor configurado, la app no muestra la comunidad", async ({ page }) => {
  await page.goto("/?hoy=2026-12-15");
  await expect(page.getByRole("link", { name: /Juega con tus amigos|Liga/ })).toHaveCount(0);
  await page.goto("/?hoy=2026-12-15#comunidad");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Comunidad");
  await expect(page.locator("article")).toContainText("funciona sin servidor");
});

test("entrar con un apodo, invitar a un amigo y competir en la liga de la semana", async ({ browser }) => {
  const ana = await player(browser, { "2026-12-07": 30, "2026-12-08": 25 });
  await ana.page.goto(`${app}/?hoy=2026-12-08`);
  await ana.page.getByRole("link", { name: /Juega con tus amigos/ }).click();
  await expect(ana.page.getByRole("heading", { level: 1 })).toHaveText("Juega con tus amigos");
  const options = ana.page.getByRole("radio");
  await expect(options).toHaveCount(3);
  const nick = (await options.first().getAttribute("value"))!;
  await ana.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  await expect(ana.page.getByRole("heading", { level: 1 })).toContainText(nick);
  await expect(ana.page.getByRole("heading", { level: 1 })).toBeFocused();
  // Al sincronizar, entra a la liga Bronce con su XP de la semana.
  await expect(ana.page.getByRole("heading", { name: /Liga Bronce/ })).toBeVisible();
  await expect(ana.page.locator(".league-list li.me")).toContainText("55 XP");
  const code = (await ana.page.locator(".class-code.big").textContent())!.trim();
  expect(code).toMatch(/^AMIGO-[A-Z2-9]{5}$/);
  const share = await ana.page.getByRole("link", { name: /Invitar por WhatsApp/ }).getAttribute("href");
  expect(decodeURIComponent(share!)).toContain(`?amigo=${code}#comunidad`);

  // Leo abre la invitación: al entrar quedan conectados.
  const leo = await player(browser, { "2026-12-08": 80 });
  await leo.page.goto(`${app}/?amigo=${code}&hoy=2026-12-08#comunidad`);
  await expect(leo.page.locator(".community-invite")).toContainText(code);
  await leo.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  await expect(leo.page.locator(".friend-list")).toContainText(nick);
  expect(leo.page.url()).not.toContain("amigo=");
  await expect(leo.page.locator(".friend-list")).toContainText("ya jugó hoy ✓");
  await expect(leo.page.locator(".friend-list")).toContainText("Racha juntos: 1 día");
  // Los dos quedan en el mismo grupo, ordenados por XP.
  await expect(leo.page.locator(".league-list li")).toHaveCount(2);
  await expect(leo.page.locator(".league-list li").first()).toContainText("80 XP");

  // «Tu día» muestra el puesto en la liga.
  await ana.page.goto(`${app}/?hoy=2026-12-08`);
  await expect(ana.page.getByRole("link", { name: /Liga Bronce/ })).toContainText("Vas 2.º de 2");
  await ana.ctx.close();
  await leo.ctx.close();
});

test("animar a un amigo que no jugó hoy; agregar por código; salir borra el perfil", async ({ browser }) => {
  const ana = await player(browser, { "2026-12-14": 20 });
  await ana.page.goto(`${app}/?hoy=2026-12-14#comunidad`);
  await ana.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  const anaCode = (await ana.page.locator(".class-code.big").textContent())!.trim();

  const leo = await player(browser, { "2026-12-14": 10 });
  await leo.page.goto(`${app}/?hoy=2026-12-15#comunidad`);
  await leo.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  await expect(leo.page.getByRole("heading", { name: /Liga/ })).toBeVisible();
  await leo.page.getByLabel("Código de tu amigo").fill("hola");
  await leo.page.getByRole("button", { name: "Agregar", exact: true }).click();
  await expect(leo.page.getByRole("alert")).toContainText("no parece de amigo");
  await leo.page.getByLabel("Código de tu amigo").fill(anaCode.toLowerCase());
  await leo.page.getByRole("button", { name: "Agregar", exact: true }).click();
  const row = leo.page.locator(".friend-list li");
  await expect(row).toContainText("aún no juega hoy");
  await row.getByRole("button", { name: "Animar" }).click();
  await expect(leo.page.getByText(/lo verá al abrir la app/)).toBeVisible();
  await expect(row).toContainText("Animado ✓");

  await ana.page.goto(`${app}/?hoy=2026-12-15#comunidad`);
  await expect(ana.page.locator(".community-news")).toContainText("te animó hoy");
  // Los avisos piden un servidor con claves: este no las tiene.
  await ana.page.getByRole("button", { name: "Activar avisos" }).click();
  await expect(ana.page.getByRole("alert")).toContainText("todavía no envía avisos");

  ana.page.once("dialog", (d) => d.accept());
  await ana.page.getByText("Tus datos en la comunidad").click();
  await ana.page.getByRole("button", { name: "Salir y borrar mis datos" }).click();
  await expect(ana.page.getByRole("heading", { level: 1 })).toHaveText("Juega con tus amigos");
  await leo.page.reload();
  await expect(leo.page.locator(".friends")).toContainText("Todavía no tienes amigos aquí");
  await ana.ctx.close();
  await leo.ctx.close();
});

test("sin conexión se ve lo último guardado", async ({ browser }) => {
  const ana = await player(browser, { "2026-12-21": 15 });
  await ana.page.goto(`${app}/?hoy=2026-12-21#comunidad`);
  await ana.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  await expect(ana.page.locator(".league-list li.me")).toContainText("15 XP");
  await ana.page.route("**/api/**", (route) => route.abort("internetdisconnected"));
  await ana.page.reload();
  await expect(ana.page.getByRole("alert")).toContainText("No hay conexión");
  await expect(ana.page.locator(".league-list li.me")).toContainText("15 XP");
  await ana.ctx.close();
});
