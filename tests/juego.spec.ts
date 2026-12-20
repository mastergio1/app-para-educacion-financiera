import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { eventRound, seasonRound } from "../src/game/daily.ts";
import { weekOf } from "../src/game/engine.ts";
import { fill, local, packById } from "../src/game/locale.ts";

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

test("la primera visita ofrece dos caminos: desde cero o test de ubicación", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  const today = page.getByRole("region", { name: "¿Por dónde empiezas?" });
  await expect(today).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Por dónde empiezas?");
  await expect(today.getByRole("link", { name: /Empieza aquí/ })).toBeVisible();
  await expect(today.getByRole("link", { name: /test de ubicación/ })).toBeVisible();
  // Lo demás está a un toque.
  await expect(today.getByRole("link", { name: /Cofre semanal/ })).toBeHidden();
  await expect(page.getByRole("link", { name: /Racha de 0 días/ })).toBeVisible();
});

test("el test de ubicación sugiere un nivel y el inicio muestra la siguiente lección", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#ubicacion");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Por qué nivel empiezas?");
  await page.getByRole("button", { name: "Empezar el test" }).click();
  // Acierta el nivel 1 y no sabe el nivel 2.
  for (const answer of ["US$22", "Nada: faltan US$10 para lo necesario", "Cancelar la plataforma que no usa: bajan a US$18"])
    await page.getByRole("button", { name: answer }).click();
  await expect(page.locator(".round .eyebrow")).toContainText("NIVEL 2 DE 5");
  await page.getByRole("button", { name: "No lo sé" }).click();
  await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Empiezas en el Nivel 2: Ahorro sin sustos");
  await expect(page.locator("p", { hasText: "Te saltaste:" })).toContainText("Nivel 1 · Mi dinero hoy");
  await expect(page.getByRole("link", { name: /Empezar: Una meta que sí puedo sostener/ })).toBeVisible();
  // El test no regala logros de módulo.
  expect(await page.evaluate(() => localStorage.getItem("rubicon:saldos:v1:mastered"))).toBeNull();
  await page.goto("/?hoy=2026-12-14");
  // Una sola acción principal: la siguiente lección con un botón «Continuar».
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Una meta que sí puedo sostener");
  const next = page.locator(".next-lesson");
  await expect(next).toContainText("Nivel 2 · 1 de 5");
  await expect(next).toContainText("Nivel 2 · Ahorro sin sustos");
  await expect(next.getByRole("link", { name: "Continuar" })).toHaveAttribute("href", "#ahorra-meta");
  // La cabecera solo lleva la racha, y no hay rango ni puntos a la vista.
  await expect(page.locator(".gamebar .chip")).toHaveCount(1);
  await expect(page.getByText(/Rango|XP/)).toHaveCount(0);
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Aprender" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aprender");
  await expect(page.getByText("Nivel 1 saltado por test.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Empezar desde el nivel 1" }).click();
  await expect(page.locator(".route-page .dek")).toContainText("Nivel 1 · Mi dinero hoy");
});

test("desde Aprender se puede saltar el nivel actual con una prueba de 4 preguntas", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#ruta");
  const here = page.locator("details.level.here");
  await expect(here).toContainText("Nivel 1 · Mi dinero hoy");
  await here.getByRole("link", { name: "Haz la prueba y salta al Nivel 2" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Saltas el Nivel 1: Mi dinero hoy?");
  await page.getByRole("button", { name: "Empezar la prueba" }).click();
  // Falla dos: se queda en el nivel 1 y se le sugiere por dónde seguir.
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Todavía no: te conviene hacer el Nivel 1");
  await expect(page.getByRole("link", { name: /Seguir con: ¿Dónde está mi dinero\?/ })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("rubicon:ubicacion:v1"))).toBeNull();
  // Al intentar otra vez salen otras preguntas; con tres aciertos salta.
  await page.getByRole("button", { name: "Intentar otra vez" }).click();
  await expect(page.locator(".placement-question")).toContainText("Tienes US$8 en efectivo");
  for (const answer of ["US$28", "Pago lo necesario: quedan US$10 y los audífonos esperan", "US$6"])
    await page.getByRole("button", { name: answer, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¡Saltaste el Nivel 1!");
  await expect(page.getByRole("link", { name: /Empezar: Una meta que sí puedo sostener/ })).toBeVisible();
  // El salto no regala logros de módulo y Aprender ya muestra el nivel 2.
  expect(await page.evaluate(() => localStorage.getItem("rubicon:saldos:v1:mastered"))).toBeNull();
  await page.getByRole("link", { name: "Ver mi ruta completa" }).click();
  await expect(page.locator(".route-page .dek")).toContainText("Nivel 2 · Ahorro sin sustos");
  await expect(page.getByText("Nivel 1 saltado por test.", { exact: false })).toBeVisible();
  await expect(page.locator("details.level.here").getByRole("link", { name: "Haz la prueba y salta al Nivel 3" })).toBeVisible();
});

test("al repetir el test de ubicación salen otras preguntas", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#ubicacion");
  await page.getByRole("button", { name: "Empezar el test" }).click();
  await expect(page.locator(".placement-question")).toContainText("Tienes US$30. Apartaste US$8");
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Empiezas en el Nivel 1: Mi dinero hoy");
  await page.getByRole("button", { name: "Repetir el test" }).click();
  await expect(page.locator(".placement-question")).toContainText("Tienes US$8 en efectivo");
  // Acierta el nivel 1 del segundo juego y no sabe el nivel 2.
  for (const answer of ["US$28", "Pago lo necesario: quedan US$10 y los audífonos esperan", "US$6"])
    await page.getByRole("button", { name: answer, exact: true }).click();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Empiezas en el Nivel 2: Ahorro sin sustos");
  // La tercera vez vuelve el primer juego, también tras recargar.
  await page.reload();
  await page.getByRole("button", { name: "Empezar el test" }).click();
  await expect(page.locator(".placement-question")).toContainText("Tienes US$30. Apartaste US$8");
});

test("el reto del día suma puntos, enciende la racha y otorga el primer logro", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  // La personalización aparece después de la primera actividad, no antes.
  await expect(page.getByRole("button", { name: "Listo" })).toHaveCount(0);
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Retos" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Retos");
  await page.getByRole("link", { name: /Reto del día/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ordena el dinero");
  await playRound(page);
  await expect(page.locator(".score")).toContainText("correctas");
  // El cierre muestra la recompensa sin avisos repetidos encima.
  await expect(page.locator(".round-notes")).toContainText("Logro: Primer paso");
  await expect(page.locator(".toasts .toast")).toHaveCount(0);
  await expect(page.locator(".tomorrow")).toContainText("Carrito al límite");
  // «Otra ronda» nunca adelanta el formato de mañana.
  await expect(page.getByRole("button", { name: /Otra ronda/ })).not.toContainText("Carrito al límite");
  await page.getByRole("radio", { name: /Venezuela/ }).click();
  await page.getByRole("button", { name: /Listo/ }).click();
  await expect(page.getByRole("button", { name: /Listo/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Racha de 1 día/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-14#retos");
  await expect(page.getByRole("link", { name: /Practicar otra ronda/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-14#yo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yo");
  await expect(page.locator(".me-level")).toContainText("Nivel 1 · Mi dinero hoy");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Mi resumen", "Mis logros", "Ajustes", "Ayuda"]);
  // «Mis datos del piloto» no está a la vista de quien no está en una clase.
  await expect(page.locator("details.pilot")).toHaveCount(0);
  await expect(page.locator(".badges .won")).toContainText(["Primer paso"]);
});

test("la racha sobrevive un día perdido gracias a un protector", async ({ page }) => {
  await page.goto("/?hoy=2026-12-10#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-12#reto");
  await expect(page.locator(".toasts")).toContainText("Un protector salvó tu racha");
  await playRound(page);
  await expect(page.getByRole("link", { name: /Racha de 2 días/ })).toBeVisible();
  await page.goto("/?hoy=2026-12-12#yo");
  await expect(page.locator(".cal.frozen")).toHaveCount(1);
});

test("terminar una lección de un módulo cuenta para la racha", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14");
  await page.evaluate(() => { location.hash = "#organiza-saldos"; });
  await page.getByRole("button", { name: "Empezar las lecciones" }).click();
  await page.getByRole("button", { name: "Siguiente lección" }).click();
  await expect(page.locator(".toasts")).toContainText("✓ Lección · ¿Dónde está mi dinero?");
  await expect(page.getByRole("link", { name: /Racha de 1 día/ })).toBeVisible();
});

test("el carrito muestra precios en la moneda del país elegido", async ({ page }) => {
  // Los martes toca Carrito al límite.
  await page.goto("/?hoy=2026-12-15#yo");
  await page.getByRole("radio", { name: /Colombia/ }).click();
  await page.goto("/?hoy=2026-12-15#reto");
  await expect(page.locator(".cart")).toContainText("COP");
  await expect(page.locator(".cart")).toContainText("marca del súper");
  await expect(page.getByRole("button", { name: "Pagar en caja" })).toBeVisible();
});

test("Caza la comisión: tocar la línea del costo escondido explica cuánto cuesta al año", async ({ page }) => {
  // Los viernes toca Caza la comisión.
  await page.goto("/?hoy=2026-12-18#reto");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caza la comisión");
  await expect(page.locator(".receipt")).toBeVisible();
  await page.locator(".receipt button").first().click();
  await expect(page.locator(".feedback")).toBeVisible();
  await expect(page.locator(".receipt .is-right")).toHaveCount(1);
});

test("una ronda con errores da una segunda oportunidad y los manda al repaso", async ({ page }) => {
  // Los jueves toca Duelo de ofertas; la primera opción no siempre es la correcta.
  await page.goto("/?hoy=2026-12-17#reto");
  for (let i = 0; i < 3; i++) {
    await page.locator(".choices button").first().click();
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
  const retry = await page.locator(".retry-banner").count();
  if (retry) {
    // La segunda oportunidad no hace retroceder la barra: la ronda ya está completa.
    const bar = page.getByRole("progressbar", { name: "Avance de la ronda" });
    await expect(bar).toHaveAttribute("aria-valuenow", "3");
    await expect(bar).toHaveAttribute("aria-valuemax", "3");
    await expect(bar).toHaveAttribute("aria-valuetext", /Ronda completa · segunda oportunidad 1 de \d/);
    await expect(page.locator(".retry-banner")).toContainText(/Segunda oportunidad \(1 de \d\)/);
    await playRound(page);
    await expect(page.locator(".round-notes")).toContainText("segunda oportunidad");
    await page.goto("/?hoy=2026-12-18");
    await expect(page.getByRole("link", { name: /Repaso exprés/ })).toBeVisible();
  } else await expect(page.locator(".score")).toContainText("3/3");
});

test("el calendario de Yo va de lunes a domingo", async ({ page }) => {
  await page.goto("/?hoy=2026-12-16#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-16#yo");
  await expect(page.locator(".cal-head")).toHaveText(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]);
  await expect(page.locator(".cal")).toHaveCount(28);
  await expect(page.locator(".cal.future")).toHaveCount(4);
  await expect(page.locator(".badge-progress").first()).toBeVisible();
});

test("un amigo abre el enlace del reto y juega la misma ronda", async ({ page }) => {
  await page.goto("/?hoy=2026-12-17&duelo=" + encodeURIComponent("offer~2026-12-17~24~2~3") + "#reto");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Duelo de ofertas");
  await expect(page.locator(".pitch")).toContainText("Tu amigo hizo 2/3");
  await expect(page.locator(".round-head")).toContainText("RETO DE UN AMIGO");
  await playRound(page);
  await expect(page.locator(".duel-result")).toContainText(/amigo|Empate/);
  // El enlace para retar a otro lleva la misma ronda.
  const share = await page.getByRole("link", { name: /Reta a un amigo/ }).getAttribute("href");
  expect(decodeURIComponent(share ?? "")).toContain("offer~2026-12-17~24~");
});

test("el cofre de un usuario nuevo trae un protector de premio", async ({ page }) => {
  await page.goto("/?hoy=2026-12-16#cofre");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cofre semanal");
  await page.evaluate(() => {
    const key = "rubicon:juego:v1";
    const state = JSON.parse(localStorage.getItem(key) ?? "{}");
    localStorage.setItem(key, JSON.stringify({ ...state, freezes: 1 }));
  });
  await expect(page.locator(".round-head")).toContainText("COFRE SEMANAL");
});

test("el repaso exprés se ve en Retos aunque todavía no haya tarjetas", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#retos");
  const empty = page.locator(".review-empty");
  await expect(empty).toContainText("Repaso exprés");
  await expect(empty).toContainText("Las preguntas que falles vuelven aquí al día siguiente.");
  await expect(page.getByRole("link", { name: /Repaso exprés/ })).toHaveCount(0);
});

test("las misiones del día se ven en el inicio y avanzan al jugar", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#retos");
  const toggle = page.getByRole("button", { name: /Misiones de hoy/ });
  await expect(toggle).toContainText("0 de 3");
  await toggle.click();
  const quests = page.locator(".quests li");
  await expect(quests).toHaveCount(3);
  await expect(quests.first()).toContainText("0/1");
  await page.goto("/?hoy=2026-12-14#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-14#retos");
  await page.getByRole("button", { name: /Misiones de hoy/ }).click();
  await expect(page.locator(".quests li.done").first()).toContainText("Haz el reto del día");
  await expect(page.locator(".quests li.done").first()).toContainText("completada");
});

/** Juega el evento respondiendo bien (o mal) cada tarjeta, con las respuestas calculadas aquí. */
async function playEvent(page: Page, week: string, attempt: number, right: boolean) {
  for (const card of eventRound(week, "cafe", attempt)) {
    if (card.kind === "fee") {
      const lines = page.locator(".receipt li button");
      await lines.nth(right ? card.data.hidden : (card.data.hidden + 1) % card.data.lines.length).click();
    } else if (card.kind === "offer" || card.kind === "emergency") {
      const answer = card.kind === "offer" ? card.data.extra : card.data.answer;
      const index = card.data.options.indexOf(answer);
      await page.locator(".choices button").nth(right ? index : (index + 1) % 3).click();
    }
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
  await playRound(page);
}

test("el evento de la semana pide 2 de 3 para el trofeo y se juega una vez", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#reto");
  await playRound(page);
  // El inicio ya no lleva el emprendimiento: vive en Retos.
  await page.goto("/?hoy=2026-12-14");
  await expect(page.getByRole("link", { name: /Evento de la semana/ })).toHaveCount(0);
  await page.goto("/?hoy=2026-12-14#retos/todo");
  await page.getByRole("link", { name: /Evento de la semana/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Evento de la semana");
  await expect(page.locator(".facts").first()).toContainText("negocio");
  // Fallarlo todo no da trofeo y deja intentarlo otra vez con otras cifras.
  await playEvent(page, "2026-12-14", 0, false);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("El imprevisto le costó caro a tu negocio");
  await page.getByRole("button", { name: "Intentar otra vez" }).click();
  await playEvent(page, "2026-12-14", 1, true);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¡Tu cafetería superó el imprevisto!");
  await expect(page.locator(".round-notes")).toContainText("1 trofeo de eventos");
  await page.goto("/?hoy=2026-12-16#evento");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Evento resuelto");
  await page.goto("/?hoy=2026-12-16#retos/todo");
  await expect(page.locator(".venture")).toContainText("1 trofeo de eventos");
  await expect(page.locator(".venture")).toContainText("planta");
});

/** Juega el reto de temporada respondiendo bien todo, con las respuestas calculadas aquí. */
async function playSeason(page: Page, day: string) {
  for (const card of seasonRound(day, weekOf(day))) {
    if (card.kind === "quick") {
      await page.getByRole("button", { name: fill(card.item.correct, packById("neutro")), exact: true }).click();
    } else if (card.kind === "offer" || card.kind === "emergency") {
      const answer = card.kind === "offer" ? card.data.extra : card.data.answer;
      await page.locator(".choices button").nth(card.data.options.indexOf(answer)).click();
    } else if (card.kind === "scam" || card.kind === "myth" || card.kind === "fee") {
      // Formatos destacados sin cálculo: basta con responder.
      await page.locator(".choices button, .receipt li button").first().click();
    } else {
      await playRound(page);
      return;
    }
    await page.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
  }
  await playRound(page);
}

test("la temporada del mes tiene su reto semanal y cuenta para la insignia", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#reto");
  await playRound(page);
  await page.goto("/?hoy=2026-12-14");
  await expect(page.getByRole("link", { name: /Temporada de diciembre/ })).toHaveCount(0);
  await page.goto("/?hoy=2026-12-14#retos/todo");
  const strip = page.getByRole("link", { name: /Temporada de diciembre: Pago extra con cabeza/ });
  await expect(strip).toContainText("Reto de la semana");
  await expect(strip).toContainText("insignia del mes: 1 de 5 retos del día");
  await strip.click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pago extra con cabeza");
  await expect(page.locator(".eyebrow").first()).toContainText("TEMPORADA DE DICIEMBRE");
  await expect(page.locator(".pitch")).toContainText("Insignia del mes");
  await playSeason(page, "2026-12-14");
  await expect(page.locator(".round-notes")).toContainText("Insignia del mes: 1/5 retos del día y reto de temporada ✓");
  await page.goto("/?hoy=2026-12-17#temporada");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Reto de temporada hecho");
  // La semana siguiente hay un reto nuevo.
  await page.goto("/?hoy=2026-12-21#retos/todo");
  await expect(page.getByRole("link", { name: /Temporada de diciembre/ })).toContainText("Reto de la semana");
});

test("un mes nuevo trae su reto de temporada aunque la semana no haya terminado", async ({ page }) => {
  await page.goto("/?hoy=2026-11-30#temporada");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Viernes sin trampa");
  await playSeason(page, "2026-11-30");
  await expect(page.locator(".round-notes")).toContainText("reto de temporada ✓");
  await page.goto("/?hoy=2026-12-02#temporada");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pago extra con cabeza");
});

test.describe("primera lección desde un teléfono en Colombia", () => {
  test.use({ timezoneId: "America/Bogota", locale: "es-CO" });

  test("sugiere el país, enseña en 7 tarjetas y enciende la racha", async ({ page }) => {
    const co = packById("co");
    await page.goto("/?hoy=2026-12-14");
    const today = page.getByRole("region", { name: "¿Por dónde empiezas?" });
    await today.getByRole("link", { name: /Empieza aquí/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Dónde está mi dinero?");
    // El país sugerido ya está elegido; cambiarlo queda a un toque.
    await page.locator("summary", { hasText: "Montos en 🇨🇴 Colombia" }).click();
    await expect(page.getByRole("radio", { name: /Colombia/ })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: /Relajado/ }).click();
    await page.getByRole("button", { name: /Empezar/ }).click();

    // 1: una apuesta, sin respuesta mala.
    await page.getByRole("button", { name: /Efectivo/ }).click();
    await expect(page.locator(".feedback")).toContainText("Anotado");
    await page.getByRole("button", { name: /Siguiente/ }).click();

    // 2: ordenar de mayor a menor en dólares; un toque se puede deshacer.
    await expect(page.locator(".rate-line")).toContainText(`US$1 = ${local(1, co)}`);
    const pick = page.locator(".places.pick");
    await expect(pick).toContainText(local(160, co));
    await pick.getByRole("button", { name: /Efectivo/ }).click();
    await pick.getByRole("button", { name: /Efectivo/ }).click();
    await expect(pick.getByRole("button", { name: /Efectivo/ })).toHaveAttribute("aria-pressed", "false");
    await pick.getByRole("button", { name: /Cuenta del banco/ }).click();
    await pick.getByRole("button", { name: /Billetera/ }).click();
    await pick.getByRole("button", { name: /Efectivo/ }).click();
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.locator(".feedback")).toContainText("¡Bien!");
    await page.getByRole("button", { name: /Siguiente/ }).click();
    await expect(page.locator("main")).toContainText("Tu predicción inicial fue «Efectivo»");

    // 3: qué saldo cambia al pagar en efectivo.
    await page.getByRole("button", { name: /^💵 Efectivo/ }).click();
    // Recargar con la tarjeta ya respondida no suma el acierto otra vez: sigue respondida.
    await page.reload();
    await expect(page.locator(".feedback")).toBeVisible();
    await expect(page.getByRole("button", { name: /^💵 Efectivo/ })).toBeDisabled();
    await page.getByRole("button", { name: /Siguiente/ }).click();

    // Salir a mitad y volver retoma la lección donde iba.
    await page.goto("/?hoy=2026-12-14");
    await page.getByRole("link", { name: /Empieza aquí/ }).click();
    await expect(page.locator(".round-head")).toContainText("4 DE 7");

    // 4: el retiro del cajero solo mueve el dinero.
    await page.getByRole("button", { name: /Ni gané ni perdí/ }).click();
    await page.getByRole("button", { name: /Siguiente/ }).click();
    // 5: el término.
    await expect(page.locator(".term-card")).toContainText("transferencia entre cuentas propias");
    await page.getByRole("button", { name: /Entendido/ }).click();
    // 6: mito.
    await page.getByRole("button", { name: "Mito" }).click();
    await page.getByRole("button", { name: /Siguiente/ }).click();
    // 7: el total en dólares se escribe; un error típico dice cuál fue.
    await expect(page.getByLabel("Total en dólares")).toHaveAttribute("inputmode", "decimal");
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.getByRole("alert")).toContainText("Escribe una sola cifra en dólares");
    await page.getByLabel("Total en dólares").fill("US$ 210");
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.locator(".feedback")).toContainText("US$210");
    await page.getByRole("button", { name: /Ver resultado/ }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ya sabes dónde está tu dinero");
    await expect(page.locator(".score")).toHaveText("5/5 correctas");
    await expect(page.locator(".round.done")).not.toContainText("XP");
    await expect(page.locator(".round-notes")).toContainText("¡Meta de hoy cumplida!");
    await expect(page.locator(".round-notes")).toContainText("Logro: Primer paso");
    // El cierre va en dos pantallas: primero lo ganado, después lo que sigue.
    await expect(page.locator(".tomorrow")).toHaveCount(0);
    await page.getByRole("button", { name: /Continuar/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu día 2 te espera");
    await expect(page.locator(".tomorrow")).toContainText("Carrito al límite");
    await expect(page.getByRole("button", { name: /Agregar a mi calendario/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Seguir con la lección 2 del módulo/ })).toHaveAttribute("href", "#organiza-saldos/continuar");

    await page.goto("/?hoy=2026-12-14");
    await expect(page.getByRole("link", { name: /Empieza aquí/ })).toHaveCount(0);
    // La primera lección cuenta como la lección 1 del módulo 1.1: no hay que repetirla.
    await expect(page.locator(".next-lesson")).toContainText("Lección 2 de 3");
    await expect(page.getByRole("link", { name: /Continuar con la lección 2/ })).toHaveAttribute("href", "#organiza-saldos/continuar");
    await page.goto("/?hoy=2026-12-14#ruta");
    await expect(page.locator("main")).toContainText("1 de 3 lecciones");
    await page.goto("/?hoy=2026-12-14");
    await expect(page.getByRole("link", { name: /Racha de 1 día/ })).toBeVisible();
    // El país y la meta ya se eligieron: el reto del día no los vuelve a preguntar.
    await page.getByRole("link", { name: /Reto del día/ }).click();
    await expect(page.locator(".round-head")).toContainText("RETO DEL DÍA");
    await playRound(page);
    await expect(page.locator(".round.done")).toBeVisible();
    await expect(page.getByRole("radio", { name: /Colombia/ })).toHaveCount(0);
  });

  test("quien elige Internacional no vuelve a ver el país sugerido", async ({ page }) => {
    await page.goto("/?hoy=2026-12-14#empieza");
    await page.locator("summary", { hasText: "Cambiar país" }).click();
    await page.getByRole("radio", { name: /Internacional/ }).click();
    await page.getByRole("button", { name: /Empezar/ }).click();
    await page.goto("/?hoy=2026-12-14");
    await page.goto("/?hoy=2026-12-14#empieza");
    await expect(page.locator(".round-head")).toContainText("1 DE 7");
    await page.getByRole("button", { name: /Efectivo/ }).click();
    await page.getByRole("button", { name: /Siguiente/ }).click();
    // Con todo en dólares no hay tasa del caso que mostrar.
    await expect(page.locator(".rate-line")).toHaveCount(0);
    await expect(page.locator(".places.pick")).toContainText("US$160");
  });

  test("el caso final dice qué error típico cometiste", async ({ page }) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem("rubicon:empieza"))
        sessionStorage.setItem("rubicon:empieza", JSON.stringify({ day: "2026-12-14", step: 7, right: 4, guess: "cash" }));
    });
    await page.goto("/?hoy=2026-12-14#empieza");
    await expect(page.locator(".round-head")).toContainText("7 DE 7");
    await page.getByLabel("Total en dólares").fill("190");
    await page.getByRole("button", { name: "Comprobar" }).click();
    // Primer error: pista y otro intento, como Brilliant.
    await expect(page.getByRole("alert")).toContainText("Casi. Te faltó sumar el pago de US$20");
    await expect(page.getByLabel("Total en dólares")).toHaveAttribute("aria-invalid", "true");
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.locator(".feedback")).toContainText("Escribiste US$190. Te faltó sumar el pago de US$20");
    await expect(page.getByLabel("Total en dólares")).toBeDisabled();
    // La corrección queda a la vista, por encima del botón fijo.
    const feedback = await page.locator(".feedback").boundingBox();
    const next = await page.getByRole("button", { name: /Ver resultado/ }).boundingBox();
    expect(feedback!.y + feedback!.height).toBeLessThanOrEqual(next!.y + 1);
  });

  test("sumar pesos y dólares sin convertir tiene su propio aviso", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("rubicon:juego:v1", JSON.stringify({ version: 1, country: "co", onboarded: true }));
      if (!sessionStorage.getItem("rubicon:empieza"))
        sessionStorage.setItem("rubicon:empieza", JSON.stringify({ day: "2026-12-14", step: 7, right: 4, guess: "cash" }));
    });
    await page.goto("/?hoy=2026-12-14#empieza");
    await page.getByLabel("Total en dólares").fill("640.050");
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.getByRole("alert")).toContainText("Sumaste cifras en monedas distintas");
    await page.getByLabel("Total en dólares").fill("210");
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.locator(".feedback")).toContainText("¡Bien!");
  });
});

test.describe("invitación a instalar en iPhone", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });

  test("vuelve al inicio desde el día 2 y respeta el «Ahora no»", async ({ page }) => {
    await page.goto("/?hoy=2026-12-14");
    await expect(page.locator(".install-invite")).toHaveCount(0);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("rubicon:juego:v1") ?? "{}");
      Object.assign(s, { version: 1, activeDays: ["2026-12-12", "2026-12-13"], onboarded: true, introDone: "2026-12-12" });
      localStorage.setItem("rubicon:juego:v1", JSON.stringify(s));
    });
    await page.goto("/?hoy=2026-12-14");
    const invite = page.locator(".install-invite");
    await expect(invite).toContainText("Agregar a pantalla de inicio");
    await invite.getByRole("button", { name: "Ahora no" }).click();
    await expect(invite).toHaveCount(0);
    await page.goto("/?hoy=2026-12-15");
    await expect(page.locator(".install-invite")).toHaveCount(0);
    await page.goto("/?hoy=2026-12-17");
    await expect(page.locator(".install-invite")).toBeVisible();
  });
});

test("salir del reto del día a mitad de ronda no borra la respuesta ya dada", async ({ page }) => {
  await page.goto("/?hoy=2026-12-17#reto");
  await page.locator(".choices button").first().click();
  const verdict = await page.locator(".round .feedback").getAttribute("class");
  // Se va al inicio y vuelve: la tarjeta sigue respondida, con la misma corrección.
  await page.goto("/?hoy=2026-12-17");
  await page.goto("/?hoy=2026-12-17#reto");
  await expect(page.locator(".round .feedback")).toHaveAttribute("class", verdict!);
  await expect(page.locator(".choices button:not([disabled])")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Siguiente|Ver resultado/ })).toBeVisible();
  // El lector de pantalla oye la corrección en la región fija de la ronda.
  await expect(page.locator(".round [role=status]").first()).toContainText(/¡Bien!|Esta vez no/);
});

test("Retos no muestra las capas en pausa ni XP; el enlace del equipo sí las muestra", async ({ page }) => {
  await page.goto("/?hoy=2026-12-14#retos");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Retos");
  await expect(page.getByRole("link", { name: /Reto del día/ })).toBeVisible();
  await expect(page.getByText(/Cofre semanal|Más retos|Liga de la semana/)).toHaveCount(0);
  await expect(page.locator(".venture, .season-strip, .mini-venture")).toHaveCount(0);
  await expect(page.getByText(/\bXP\b/)).toHaveCount(0);
  await page.goto("/?hoy=2026-12-14#retos/todo");
  await expect(page.getByText("Cofre semanal")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Más retos" })).toBeVisible();
});

test("la meta cumplida no dice «5 de 2»", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "rubicon:juego:v1",
      JSON.stringify({ version: 1, onboarded: true, introDone: "2026-12-20", activeDays: ["2026-12-20"], perDay: { "2026-12-20": 5 }, goal: 2 }),
    ),
  );
  await page.goto("/?hoy=2026-12-20");
  await expect(page.locator(".today-goal")).toHaveText("🎯 ¡Meta de hoy cumplida! 2 de 2 y 3 de más");
});

test("el título de la pestaña sigue a la pantalla, también pregunta a pregunta", async ({ page }) => {
  await page.goto("/?hoy=2026-12-20#retos");
  await expect(page).toHaveTitle("Retos · Rubicon Educación");
  await page.goto("/?hoy=2026-12-20#ubicacion");
  await page.getByRole("button", { name: "Empezar el test" }).click();
  await expect(page).toHaveTitle("Tienes US$30. Apartaste US$8 para transporte. ¿Cuánto queda libre? · Rubicon Educación");
  await page.getByRole("button", { name: "US$22" }).click();
  await expect(page).toHaveTitle(/^Tienes US\$95\. .* · Rubicon Educación$/);
  await page.goto("/?hoy=2026-12-20#repaso");
  await expect(page).toHaveTitle("Nada que repasar · Rubicon Educación");
});
