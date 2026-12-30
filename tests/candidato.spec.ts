import { expect, test } from "@playwright/test";

// La versión que se publica en la beta («candidato»), con su servidor local y la base en memoria.
const app = "http://127.0.0.1:4176";

test("en la beta, Plus y Planes no se abren ni escribiendo su dirección", async ({ page }) => {
  for (const hash of ["#plus", "#planes"]) {
    await page.goto(`${app}/?hoy=2026-12-20${hash}`);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Por dónde empiezas?");
    await expect(page.getByText(/(?:Rubicon|Monikul) Plus|Planes de (?:Rubicon|Monikul)/)).toHaveCount(0);
  }
  // El aviso de la beta habla al estudiante, no al equipo.
  await expect(page.locator("main")).toContainText("Todo es práctica con dinero ficticio");
  await expect(page.locator("main")).not.toContainText("revisión humana");
});

test("el primer día, Aprender muestra el nivel, Empezar y el test; lo demás va en «Más opciones»", async ({ page }) => {
  await page.goto(`${app}/?hoy=2026-12-20#ruta`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aprender");
  await expect(page.getByRole("link", { name: /Empezar · ¿Dónde está mi dinero\?/ })).toBeVisible();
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Dónde tienes más dinero?");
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

test("la actualización conserva los accesos a los laboratorios desde Inicio y al recargar", async ({page}) => {
  await page.goto(app);
  const nav = page.getByRole("navigation", {name: "Navegación principal"});
  await expect(nav.getByRole("link")).toHaveText(["Inicio", "Aprender", "Laboratorios", "El Pulso", "Yo"]);
  await expect(page.getByRole("banner").getByRole("link", {name: "Retos"})).toBeVisible();
  await nav.getByRole("link", { name: "Laboratorios" }).click();
  await expect(page).toHaveURL(/#laboratorios$/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Laboratorios");
  await expect(page.getByRole("link", {name: /Radar de Carteras.*Analizar cartera/})).toBeVisible();
  await expect(page.getByRole("link", {name: /El Enjambre.*Ver simulación/})).toBeVisible();
  await expect(nav.getByRole("link", { name: "Laboratorios" })).toHaveAttribute("aria-current","page");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("las 24 portadas conservan los números y títulos de Aprender", async ({page}) => {
  test.setTimeout(90000);
  await page.goto(app + "/#ruta");
  const entries = page.locator("details.level ol li");
  await expect(entries).toHaveCount(24);
  const modules = await entries.evaluateAll(rows => rows.map(row => {
    const link = row.querySelector("a")!;
    return {
      n: parseInt(row.querySelector(".level-index")!.textContent!, 10),
      title: link.textContent!,
      route: link.hash,
    };
  }));
  expect(modules.map(m => m.n).sort((a,b) => a - b)).toEqual(Array.from({length:24}, (_,i) => i + 1));
  for (const {n, title, route} of modules) {
    await page.goto(app + "/" + route);
    await expect(page.getByRole("heading", {level:1})).toHaveText(title);
    await expect(page.locator("main .eyebrow").first()).toContainText(new RegExp("módulo " + n + " de 24", "i"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("el candidato mantiene cuentas, Plus y suscripciones desactivados", async ({ request }) => {
  for (const path of ["cuenta/info", "plus/info"]) {
    expect((await request.get(`${app}/api/${path}`)).status()).toBe(404);
  }
  const estado = await request.get(`${app}/api/pulso/estado`);
  expect(await estado.json()).toMatchObject({ activo: false });
});

test("Escalones mantiene la identidad al instalar y reserva la firma para bienvenida y créditos", async ({ page }) => {
  const name = "Monikul by Rubicon Lab";
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(app + "/");
  await expect(page).toHaveTitle(name);
  const brand = page.getByRole("button", { name: name + ", inicio" });
  const wordmark = brand.locator(".brand-main");
  const signed = brand.locator(".brand-signed");
  for (const width of [320, 360, 390, 441, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const visible = width < 360 ? wordmark : signed;
    await expect(visible).toBeVisible();
    await expect(width < 360 ? signed : wordmark).toBeHidden();
    await visible.evaluate((img: HTMLImageElement) => img.decode());
    const box = (await visible.boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(259.52239 / (width < 360 ? 60 : 79), 1);
    const button = (await brand.boundingBox())!;
    const retos = (await page.locator(".nav-retos").boundingBox())!;
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.x + button.width).toBeLessThanOrEqual(retos.x);
    expect(retos.y).toBeLessThan(button.y + button.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute("content", name);
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "Monikul");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", name);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://monikul.ample.run/");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://monikul.ample.run/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://monikul.ample.run/monikul-escalones.png");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "./apple-touch-icon.png");
  for (const size of [16, 32]) {
    await expect(page.locator(`link[rel="icon"][sizes="${size}x${size}"]`)).toHaveAttribute("href", `./favicon-${size}.png`);
  }
  const manifest = await page.locator('link[rel="manifest"]').evaluate(async (link: HTMLLinkElement) =>
    (await fetch(link.href)).json());
  expect(manifest).toMatchObject({name, short_name: "Monikul", id: "./", start_url: "./", scope: "./"});
  await page.getByRole("link", { name: "Laboratorios", exact: true }).click();
  await expect(page).toHaveTitle("Laboratorios · " + name);
  await expect(signed).toBeHidden();
  await expect(wordmark).toBeVisible();
  await page.getByRole("link", { name: "Yo", exact: true }).click();
  await expect(page.getByRole("img", { name: "Monikul by Rubicón Lab" })).toBeVisible();
  await brand.click();
  await expect(page).toHaveTitle(name);
  await expect(page.getByRole("heading", { name: "¿Por dónde empiezas?" })).toBeVisible();
});

test("al retomar mantiene la marca, el avance y los datos locales con Plus apagado", async ({ page }) => {
  const plus = JSON.stringify({version: 1, key: "PLUS-TEST-TEST-TEST-TEST", checkedOn: null, adult: null, plus: null});
  const llamadas: string[] = [];
  page.on("request", r => { if (r.url().includes("/api/plus/")) llamadas.push(r.url()); });
  await page.goto(app + "/");
  await page.evaluate(value => {
    localStorage.setItem("rubicon:saldos:v1:lesson-1", "1");
    localStorage.setItem("rubicon:plus:v1", value);
  }, plus);
  await page.reload();
  await page.getByRole("link", { name: /Continuar con la lección 2/ }).first().click();
  await expect(page.getByRole("heading", { name: "Sigue la transferencia" })).toBeVisible();
  await expect(page.locator(".brand-main")).toBeVisible();
  await expect(page.locator(".brand-signed")).toBeHidden();
  await expect(page.locator(".reason-choices button").first()).toHaveCSS("background-color", "rgb(229, 243, 253)");
  await expect(page).toHaveTitle(/Monikul by Rubicon Lab$/);
  expect(await page.evaluate(() => localStorage.getItem("rubicon:plus:v1"))).toBe(plus);
  expect(llamadas).toEqual([]);
});

test("una sesión de correo anterior queda inactiva en la beta sin perder el avance", async ({ page }) => {
  const calls: string[] = [];
  const previous = JSON.stringify({ email: "local@example.test", token: "ficticio", sent: "antes" });
  page.on("request", r => { if (r.url().includes("/api/cuenta")) calls.push(r.method()); });
  await page.goto(app + "/");
  await page.evaluate(value => {
    localStorage.setItem("rubicon:cuenta:v1", value);
    localStorage.setItem("rubicon:saldos:v1:lesson-1", "1");
  }, previous);
  await page.reload();
  await page.getByRole("link", { name: "Yo", exact: true }).click();
  await expect(page).toHaveTitle(/Yo/);
  await expect(page.getByText(/local@example.test|Guardar mi progreso/)).toHaveCount(0);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.reload();
  await page.getByRole("link", { name: "Inicio", exact: true }).click();
  await page.getByRole("link", { name: /Continuar con la lección 2/ }).first().click();
  await expect(page.getByRole("heading", { name: "Sigue la transferencia" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("rubicon:cuenta:v1"))).toBe(previous);
  expect(calls).toEqual([]);
});

test("iconos y tarjeta de compartir cargan con sus dimensiones reales", async ({ page }) => {
  await page.goto(app + "/");
  const manifest = await (await page.request.get(app + "/manifest.webmanifest")).json();
  expect(manifest.icons).toEqual([192, 512].map(size => ({
    src: `icon-${size}.png`, type: "image/png", sizes: `${size}x${size}`
  })));
  const sizes = await page.evaluate(async () => {
    return Promise.all(["favicon-16.png", "favicon-32.png", "apple-touch-icon.png",
      "icon-192.png", "icon-512.png", "monikul-escalones.png"].map(async src => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }));
  });
  expect(sizes).toEqual([[16,16], [32,32], [180,180], [192,192], [512,512], [1200,630]]);
  const ico = await page.request.get(app + "/favicon.ico");
  expect(ico.status()).toBe(200);
  expect(ico.headers()["content-type"]).toContain("image/x-icon");
});
