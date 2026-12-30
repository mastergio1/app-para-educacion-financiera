import { expect, test } from "@playwright/test";
import type { Browser } from "@playwright/test";

const app = "http://127.0.0.1:4175";
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: "reduce" as const };

/** Un teléfono con algo de juego guardado: XP en los días indicados. */
async function player(browser: Browser, xpDay: Record<string, number>) {
  const ctx = await browser.newContext(phone);
  const days = Object.keys(xpDay).sort();
  const perDay = Object.fromEntries(days.map((d) => [d, 1]));
  await ctx.addInitScript((state) => {
    if (!localStorage.getItem("rubicon:juego:v1")) localStorage.setItem("rubicon:juego:v1", JSON.stringify(state));
  }, {
    version: 1,
    country: "ve",
    onboarded: true,
    introDone: days[0],
    activeDays: days,
    perDay,
    xpDay,
    xp: Object.values(xpDay).reduce((a, b) => a + b, 0),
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
  await ana.page.goto(`${app}/?hoy=2026-12-08#retos/todo`);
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
  expect(code).toMatch(/^AMIGO-[A-Z2-9]{8}$/);
  const share = await ana.page.getByRole("link", { name: /Invitar por WhatsApp/ }).getAttribute("href");
  expect(decodeURIComponent(share!)).toContain(`?amigo=${code}#comunidad`);

  // Leo abre la invitación: al entrar se envía la solicitud, y Ana la acepta.
  const leo = await player(browser, { "2026-12-08": 80 });
  await leo.page.goto(`${app}/?amigo=${code}&hoy=2026-12-08#comunidad`);
  await expect(leo.page.locator(".community-invite")).toContainText(code);
  await leo.page.getByRole("button", { name: "Entrar a la comunidad" }).click();
  await expect(leo.page.locator(".friend-pending")).toContainText(code);
  expect(leo.page.url()).not.toContain("amigo=");
  await ana.page.reload();
  const request = ana.page.locator(".friend-requests li");
  await expect(request).toContainText("Acepta solo si sabes quién es");
  await request.getByRole("button", { name: "Aceptar" }).click();
  await expect(ana.page.locator(".friend-list")).toContainText("ya jugó hoy");
  await leo.page.reload();
  await expect(leo.page.locator(".friend-list")).toContainText(nick);
  await expect(leo.page.locator(".friend-list")).toContainText("ya jugó hoy ✓");
  await expect(leo.page.locator(".friend-list")).toContainText("Racha juntos: 1 día");
  // Los dos quedan en el mismo grupo, ordenados por XP.
  await expect(leo.page.locator(".league-list li")).toHaveCount(2);
  await expect(leo.page.locator(".league-list li").first()).toContainText("80 XP");

  // Retos muestra el puesto en la liga.
  await ana.page.goto(`${app}/?hoy=2026-12-08#retos/todo`);
  await expect(ana.page.getByRole("link", { name: /Liga Bronce/ })).toContainText("Vas 2.º de 2");
  await expect(ana.page.getByRole("link", { name: /Liga Bronce/ })).toContainText("quedan 5 días");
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
  await leo.page.getByRole("button", { name: "Enviar solicitud", exact: true }).click();
  await expect(leo.page.getByRole("alert")).toContainText("no parece de amigo");
  // Un código que no existe: el error se ve abajo, cerca del botón.
  await leo.page.getByLabel("Código de tu amigo").fill("AMIGO-ZZZZZZZZ");
  await leo.page.getByRole("button", { name: "Enviar solicitud", exact: true }).click();
  await expect(leo.page.locator(".community-toast")).toContainText("No encontramos ese código");
  await expect(leo.page.locator(".community-toast")).toBeInViewport();
  await leo.page.getByRole("button", { name: "Cerrar el aviso" }).click();
  await leo.page.getByLabel("Código de tu amigo").fill(anaCode.toLowerCase());
  await leo.page.getByRole("button", { name: "Enviar solicitud", exact: true }).click();
  await expect(leo.page.getByText("Solicitud enviada")).toBeVisible();

  // El ánimo llega DESPUÉS de la sincronización inicial. Ir a Retos cambia
  // solo el fragmento de la URL y debe refrescar la tarjeta sin recargar.
  const sincronizada = ana.page.waitForResponse((r) => r.url() === `${app}/api/actividad` && r.ok());
  await ana.page.goto(`${app}/?hoy=2026-12-15#comunidad`);
  await sincronizada;
  await ana.page.locator(".friend-requests").getByRole("button", { name: "Aceptar" }).click();
  await leo.page.reload();
  const row = leo.page.locator(".friend-list li");
  await expect(row).toContainText("todavía no ha jugado hoy");
  await row.getByRole("button", { name: /Animar/ }).click();
  await expect(leo.page.getByText(/verá tu ánimo/)).toBeVisible();
  await expect(row).toContainText("Ánimo enviado ✓");

  await ana.page.goto(`${app}/?hoy=2026-12-15#retos/todo`);
  await expect(ana.page.getByRole("link", { name: /Liga/ })).toContainText("te animó hoy");
  await ana.page.goto(`${app}/?hoy=2026-12-15#comunidad`);
  await expect(ana.page.locator(".community-news")).toContainText("te animó hoy");
  // Los avisos piden un servidor con claves: este no las tiene.
  await ana.page.getByRole("button", { name: "Activar avisos" }).click();
  await expect(ana.page.getByRole("alert")).toContainText("no están disponibles por ahora");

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

test("el guardado automático no cierra el aviso de una acción fallida", async ({ browser }) => {
  const {ctx, page} = await player(browser, { "2026-12-14": 20 });
  try {
    // El reloj deja la sincronización de los 1.200 ms pendiente hasta que se vea el aviso.
    await page.clock.install({time: new Date("2026-12-14T12:00:00Z")});
    await page.clock.pauseAt(new Date("2026-12-14T12:01:00Z"));
    await page.goto(app + "/?hoy=2026-12-14#comunidad");
    await page.getByRole("button", { name: "Entrar a la comunidad" }).click();
    await expect(page.locator(".class-code.big")).toBeVisible();
    // Retener la respuesta manual mientras vence el reloj de la copia automática.
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route(app + "/api/amigos", async route => {
      await gate;
      await route.continue();
    });
    const requested = page.waitForRequest(r => r.url() === app + "/api/amigos");
    await page.getByLabel("Código de tu amigo").fill("AMIGO-ZZZZZZZZ");
    await page.getByRole("button", { name: "Enviar solicitud", exact: true }).click();
    const toast = page.locator(".community-toast");
    await requested;
    const updated = page.waitForResponse(r => r.url() === app + "/api/actividad" && r.ok());
    await page.clock.fastForward(1500);
    release();
    await expect(toast).toContainText("No encontramos ese código");
    await (await updated).finished();
    await page.clock.runFor(100);
    await expect(page.locator(".league-list li.me")).toContainText("20 XP");
    await expect(toast).toBeInViewport();
    await page.getByRole("button", { name: "Cerrar el aviso" }).click();
    await expect(toast).toHaveCount(0);
  } finally {
    await ctx.close();
  }
});
