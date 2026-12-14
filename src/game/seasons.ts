/**
 * Temporadas: un tema por mes, con un reto especial cada semana (3 preguntas del
 * tema y una tarjeta del formato destacado) y un logro del mes.
 *
 * Mismas reglas que bank.ts: español neutro, entidades ficticias, montos con {L:n}
 * o {USD:n}, nombres locales con {PAGO}, {SUPERVISOR}, {REGULADOR}, {BONO} y {COSTO}.
 * Las fechas comerciales se nombran de forma genérica («las ofertas de fin de
 * noviembre»), sin marcas.
 */
import type { Format } from "./daily.ts";
import type { QuickQuestion } from "./types.ts";

export interface Season {
  /** Mes (1-12). */
  month: number;
  name: string;
  icon: string;
  /** Una frase sobre de qué trata el mes. */
  pitch: string;
  /** Formato del reto del día que acompaña a la temporada. */
  featured: Format;
}

export const seasons: Season[] = [
  { month: 1, name: "Cuesta de enero", icon: "🧾", pitch: "Después de las fiestas, a reconstruir el presupuesto.", featured: "sort" },
  { month: 2, name: "Gastos hormiga", icon: "🐜", pitch: "Los gastos pequeños que, juntos, se comen el mes.", featured: "cart" },
  { month: 3, name: "Mes del consumidor", icon: "🛡️", pitch: "Tus derechos al comprar y cómo no caer en trampas.", featured: "scam" },
  { month: 4, name: "Colchón de emergencia", icon: "☂️", pitch: "Arma el fondo que te salva cuando algo se rompe.", featured: "emergency" },
  { month: 5, name: "Ofertas de mitad de año", icon: "🏷️", pitch: "Descuentos de temporada: cuáles ahorran y cuáles no.", featured: "cart" },
  { month: 6, name: "Deudas bajo control", icon: "💳", pitch: "Tarjetas, cuotas y préstamos sin que te ahoguen.", featured: "offer" },
  { month: 7, name: "Copa del dinero", icon: "⚽", pitch: "Un torneo de preguntas para medir lo que sabes.", featured: "myth" },
  { month: 8, name: "Estudios con presupuesto", icon: "🎒", pitch: "Inscripciones, útiles y cursos sin sustos.", featured: "cart" },
  { month: 9, name: "Detective de comisiones", icon: "🔎", pitch: "Los cobros que se esconden en la letra pequeña.", featured: "fee" },
  { month: 10, name: "Mes del ahorro", icon: "🐷", pitch: "Ahorrar primero, gastar después, y que el ahorro rinda.", featured: "sort" },
  { month: 11, name: "Viernes sin trampa", icon: "🛒", pitch: "Las ofertas de fin de noviembre: contado contra cuotas.", featured: "offer" },
  { month: 12, name: "Pago extra con cabeza", icon: "🎁", pitch: "Reparte el dinero extra de fin de año entre deudas, ahorro y gustos.", featured: "cart" },
];

/** Preguntas de cada temporada, por mes. Ids «temporada-MM-n». */
export const seasonQuestions: Record<number, QuickQuestion[]> = {
  1: [
    {
      id: "temporada-01-1",
      prompt:
        "En diciembre gastaste {L:300} con la tarjeta. En enero cobras {L:700} y tus gastos fijos son {L:350}. Si pagas la tarjeta completa, ¿cuánto te queda para lo variable?",
      correct: "{L:50}",
      wrong: ["{L:350}", "{L:400}"],
      whyWrong: [
        "Olvidaste pagar la tarjeta: esos {L:300} de diciembre salen del sueldo de enero.",
        "Olvidaste restar los {L:350} de gastos fijos, que se pagan sí o sí.",
      ],
      explanation:
        "{L:700} − {L:350} − {L:300} = {L:50}. Lo que gastaste en diciembre se paga con lo que cobras en enero: inclúyelo en tu presupuesto.",
      module: 3,
    },
    {
      id: "temporada-01-2",
      prompt:
        "Te quedó un saldo de {L:300} en la tarjeta por las compras de fin de año. ¿Qué pasa si en enero pagas solo el mínimo?",
      correct: "La mayor parte del saldo sigue cobrando intereses",
      wrong: ["La tarjeta no cobra intereses ese mes", "El banco reporta tu deuda como impaga"],
      whyWrong: [
        "El mínimo evita el atraso, pero lo que queda sin pagar sigue generando intereses.",
        "Pagar el mínimo a tiempo te mantiene al día; no es un impago.",
      ],
      explanation:
        "El pago mínimo cubre poco más que los intereses. Mientras más saldo dejes, más pagas: abona lo más que puedas y no sumes compras nuevas.",
      module: 4,
    },
    {
      id: "temporada-01-3",
      prompt: "Quieres rehacer tu presupuesto después de las fiestas. ¿Por dónde empiezas?",
      correct: "Listar lo que entra y lo que debes",
      wrong: [
        "Fijar un monto para gustos y ajustar lo demás",
        "Esperar a fin de mes para ver cuánto sobró",
      ],
      whyWrong: [
        "Los gustos se definen al final, después de cubrir pagos fijos y deudas.",
        "Si esperas, el dinero se va sin plan: el presupuesto se hace antes de gastar.",
      ],
      explanation:
        "Un presupuesto parte de los números reales: cuánto entra, qué pagos fijos tienes y cuánto debes. Con eso decides cuánto queda para lo variable.",
      module: 3,
    },
    {
      id: "temporada-01-4",
      prompt:
        "Cada enero pagas un seguro de {L:120} y la inscripción de un curso de {L:60}. ¿Cuánto debiste apartar al mes durante el año para no sufrir en enero?",
      correct: "{L:15}",
      wrong: ["{L:180}", "{L:5}"],
      whyWrong: [
        "{L:180} es el total de enero; repartido en 12 meses pesa mucho menos.",
        "{L:5} solo cubre el curso; te faltó el seguro de {L:120}.",
      ],
      explanation:
        "({L:120} + {L:60}) ÷ 12 = {L:15} al mes. Los gastos anuales se vuelven pequeños si los apartas mes a mes.",
      module: 3,
    },
  ],
  2: [
    {
      id: "temporada-02-1",
      prompt:
        "Compras un café de {L:2} cada día laboral, unos 22 días al mes. ¿Cuánto gastas en café al año?",
      correct: "{L:528}",
      wrong: ["{L:44}", "{L:24}"],
      whyWrong: [
        "{L:44} es lo de un mes; la pregunta es por el año completo.",
        "Multiplicaste un solo café por 12 meses, pero son 22 cafés cada mes.",
      ],
      explanation:
        "{L:2} × 22 = {L:44} al mes, y {L:44} × 12 = {L:528} al año. Un gasto pequeño repetido se vuelve grande.",
      module: 3,
    },
    {
      id: "temporada-02-2",
      prompt: "¿Qué hace que un gasto sea un «gasto hormiga»?",
      correct: "Es pequeño, frecuente y casi no lo notas",
      wrong: ["Es un gasto innecesario de cualquier tamaño", "Es un gasto que no puedes evitar"],
      whyWrong: [
        "Lo que lo define es ser pequeño y repetido, no si es necesario o no.",
        "Muchos gastos hormiga son evitables; justo por eso conviene detectarlos.",
      ],
      explanation:
        "Un gasto hormiga no duele en el momento, pero se repite. Sumados al mes, pueden pesar tanto como una cuenta fija.",
      module: 3,
    },
    {
      id: "temporada-02-3",
      prompt:
        "Pagas cuatro suscripciones de {L:3}, {L:4}, {L:5} y {L:8} al mes, pero solo usas las de {L:5} y {L:8}. ¿Cuánto ahorras al año si cancelas las otras?",
      correct: "{L:84}",
      wrong: ["{L:7}", "{L:240}"],
      whyWrong: [
        "{L:7} es el ahorro de un mes; al año se multiplica por 12.",
        "{L:240} es lo que pagas al año por las cuatro, no lo que ahorras.",
      ],
      explanation:
        "{L:3} + {L:4} = {L:7} al mes, y {L:7} × 12 = {L:84} al año. Revisar las suscripciones que no usas es un ahorro fácil.",
      module: 3,
    },
    {
      id: "temporada-02-4",
      prompt: "Quieres que tus gastos hormiga dejen de comerse el mes. ¿Qué funciona mejor?",
      correct: "Registrarlos y ponerles un tope",
      wrong: [
        "Eliminar de golpe todos los gustos pequeños",
        "Pagarlos con tarjeta para acumular puntos",
      ],
      whyWrong: [
        "Los recortes extremos rara vez duran; un tope realista sí se sostiene.",
        "Los puntos valen mucho menos que lo que gastas para ganarlos.",
      ],
      explanation:
        "Lo que no se mide no se controla. Ver la suma real y fijar un tope te deja disfrutar sin que esos gastos se coman el mes.",
      module: 3,
    },
  ],
  3: [
    {
      id: "temporada-03-1",
      prompt:
        "Compras una licuadora con un año de garantía y a los dos meses deja de funcionar por un defecto de fábrica. ¿Qué te corresponde?",
      correct: "Que la tienda la cubra con la garantía",
      wrong: [
        "Nada: al usarla perdiste la garantía",
        "Pagar la reparación y luego reclamar al fabricante",
      ],
      whyWrong: [
        "Usar un producto es normal; la garantía existe justo para las fallas de fábrica.",
        "No tienes que adelantar el pago: una falla cubierta por la garantía no la pagas tú.",
      ],
      explanation:
        "La garantía cubre defectos durante el plazo prometido. Guarda el comprobante y reclama primero en la tienda donde compraste.",
      module: 3,
    },
    {
      id: "temporada-03-2",
      prompt:
        "Compras unos auriculares de {L:30} y la tienda te pregunta si quieres comprobante. ¿Para qué te sirve pedirlo?",
      correct: "Para reclamar garantía o devolución",
      wrong: [
        "Solo hace falta en compras de mucho valor",
        "Solo le sirve a la tienda para pagar impuestos",
      ],
      whyWrong: [
        "Una compra pequeña también puede fallar, y sin comprobante es difícil reclamar.",
        "La tienda lo usa para sus impuestos, pero para ti es la prueba de la compra.",
      ],
      explanation:
        "El comprobante prueba qué compraste, cuándo y a qué precio. Sin él, reclamar una garantía o una devolución se vuelve cuesta arriba.",
      module: 3,
    },
    {
      id: "temporada-03-3",
      prompt:
        "En el estante, el precio de un producto dice {L:12}, pero en la caja te cobran {L:15}. ¿Qué haces?",
      correct: "Pedir que te cobren el precio exhibido",
      wrong: [
        "Pagar {L:15}, que es el precio del sistema",
        "Pagar y no volver a esa tienda",
      ],
      whyWrong: [
        "El error del sistema es de la tienda; el precio que te mostraron es el que aceptaste.",
        "No volver no te devuelve los {L:3} de más: primero reclama en el momento.",
      ],
      explanation:
        "El precio exhibido es una oferta de la tienda. Señalar la diferencia en la caja, con calma, suele resolverlo en el acto.",
      module: 3,
    },
    {
      id: "temporada-03-4",
      prompt:
        "En tu estado de cuenta, una compra de {L:18} que hiciste una vez aparece dos veces, y hay un cargo de {L:90} que no reconoces. ¿Cuánto reclamas al banco?",
      correct: "{L:108}",
      wrong: ["{L:90}", "{L:18}"],
      whyWrong: [
        "Te falta la copia duplicada de {L:18}: también es un cobro que no hiciste.",
        "Olvidaste el cargo de {L:90} que no reconoces; también se reclama.",
      ],
      explanation:
        "La copia de {L:18} más el cargo de {L:90} suman {L:108}. Reclama al banco y, si no resuelve, ante {SUPERVISOR}. Guarda el número de reclamo.",
      module: 6,
    },
  ],
  4: [
    {
      id: "temporada-04-1",
      prompt:
        "Tus gastos esenciales son {L:500} al mes. Quieres un fondo de emergencia de 3 meses y ya tienes {L:600}. ¿Cuánto te falta?",
      correct: "{L:900}",
      wrong: ["{L:1500}", "{L:2100}"],
      whyWrong: [
        "{L:1500} es la meta completa; ya tienes {L:600} avanzados.",
        "Sumaste lo que tienes a la meta, cuando había que restarlo.",
      ],
      explanation:
        "{L:500} × 3 = {L:1500}, y {L:1500} − {L:600} = {L:900}. Calcula el fondo con tus gastos esenciales, no con todo lo que gastas.",
      module: 8,
    },
    {
      id: "temporada-04-2",
      prompt: "¿Dónde conviene guardar tu fondo de emergencia?",
      correct: "En una cuenta aparte, segura y de retiro rápido",
      wrong: [
        "En acciones, para que crezca más rápido",
        "En un depósito a cinco años, que paga más",
      ],
      whyWrong: [
        "Las acciones pueden caer justo cuando necesitas el dinero.",
        "Si lo dejas bloqueado años, sacarlo antes puede costarte una penalidad.",
      ],
      explanation:
        "El fondo de emergencia debe estar disponible el día que lo necesitas y sin riesgo de caer. Separarlo de tu cuenta diaria evita gastarlo sin darte cuenta.",
      module: 8,
    },
    {
      id: "temporada-04-3",
      prompt: "¿En cuál de estos casos sí tiene sentido usar tu fondo de emergencia?",
      correct: "Se daña la herramienta con la que trabajas",
      wrong: [
        "Un cumpleaños que sabías que llegaba este mes",
        "Una oferta del 50 % que vence hoy",
      ],
      whyWrong: [
        "Un gasto que sabías que venía se planea en el presupuesto; no es una emergencia.",
        "Una oferta no es una emergencia, aunque tenga fecha de vencimiento.",
      ],
      explanation:
        "El fondo es para lo imprevisto y necesario: perder ingresos, salud o algo sin lo que no puedes trabajar. Lo previsible va en el presupuesto.",
      module: 8,
    },
    {
      id: "temporada-04-4",
      prompt:
        "Usaste {L:200} de tu fondo para arreglar la moto con la que trabajas. ¿Qué haces ahora?",
      correct: "Reponerlo con un aporte fijo cada mes",
      wrong: [
        "Dejarlo así hasta la próxima emergencia",
        "Pedir un préstamo para rellenarlo",
      ],
      whyWrong: [
        "Si no lo repones, la próxima emergencia te encuentra con menos colchón.",
        "Un fondo hecho con deuda no protege: solo cambia el problema por intereses.",
      ],
      explanation:
        "Un fondo usado cumplió su función. Ahora vuelve a llenarlo con aportes fijos, como si fuera una cuenta más del mes.",
      module: 8,
    },
  ],
  5: [
    {
      id: "temporada-05-1",
      prompt:
        "Unos zapatos deportivos costaban {L:50}. Una semana antes de las ofertas suben a {L:70} y luego anuncian 30 % de descuento. ¿Cuánto pagas y cuánto ahorras frente al precio original?",
      correct: "Pagas {L:49} y ahorras {L:1}",
      wrong: ["Pagas {L:35} y ahorras {L:15}", "Pagas {L:49} y ahorras {L:21}"],
      whyWrong: [
        "Aplicaste el 30 % a {L:50}, pero el descuento se calculó sobre {L:70}.",
        "{L:21} es el descuento sobre {L:70}, un precio que solo duró una semana.",
      ],
      explanation:
        "El 30 % de {L:70} es {L:21}: pagas {L:49}. Frente a los {L:50} de antes, ahorras {L:1}. Anota los precios previos para comparar.",
      module: 3,
    },
    {
      id: "temporada-05-2",
      prompt:
        "Una tienda ofrece 3×2 en camisetas de {L:12} cada una. Solo necesitas una. ¿Qué te conviene?",
      correct: "Comprar solo la que necesitas, a {L:12}",
      wrong: ["Llevar tres: cada una sale a {L:8}", "Llevar tres y guardar dos"],
      whyWrong: [
        "Cada una sale más barata, pero pagas {L:24} en vez de {L:12} por algo que no necesitabas.",
        "Guardar dos que no necesitas es gastar {L:12} más sin un beneficio real.",
      ],
      explanation:
        "En el 3×2 pagas {L:24} por tres, {L:8} cada una. Si solo necesitas una, gastas {L:12} de más. Un descuento solo ahorra si ibas a comprarlo igual.",
      module: 3,
    },
    {
      id: "temporada-05-3",
      prompt:
        "Un producto cuesta {L:40} con 20 % de descuento en una tienda en línea, más {L:9} de envío. En la tienda de tu barrio cuesta {L:40}, sin descuento. ¿Cuánto ahorras comprando en línea?",
      correct: "Nada; en línea pagas {L:1} más",
      wrong: ["Ahorras {L:8}, el 20 %", "Ahorras {L:1}, porque el envío resta poco"],
      whyWrong: [
        "Olvidaste sumar el envío: {L:32} + {L:9} = {L:41}, más que en tu barrio.",
        "Confundiste el signo: en línea pagas {L:41}, que es {L:1} más que {L:40}.",
      ],
      explanation:
        "El 20 % de {L:40} son {L:8}: {L:32} más {L:9} de envío dan {L:41}. Compara siempre el precio final puesto en tu casa.",
      module: 3,
    },
    {
      id: "temporada-05-4",
      prompt: "¿Cómo sabes si un descuento de temporada es real?",
      correct: "Comparando con el precio de semanas antes",
      wrong: [
        "Si el cartel lo anuncia como el mejor precio",
        "Si el descuento es mayor al 40 %",
      ],
      whyWrong: [
        "El cartel lo escribe quien vende; no prueba nada sin un precio anterior para comparar.",
        "Un porcentaje alto puede salir de un precio inflado justo antes de la oferta.",
      ],
      explanation:
        "Un descuento se mide contra lo que costaba antes, no contra el precio tachado. Guarda capturas de los precios que te interesan.",
      module: 3,
    },
  ],
  6: [
    {
      id: "temporada-06-1",
      prompt:
        "Debes {L:300} en una tarjeta al 60 % anual y {L:800} en un préstamo al 25 % anual. Pagas los mínimos y te sobran {L:100}. Con el método avalancha, ¿adónde van?",
      correct: "A la tarjeta, porque cobra la tasa más alta",
      wrong: ["Al préstamo, que es la deuda más grande", "Mitad y mitad, para avanzar en las dos"],
      whyWrong: [
        "El tamaño de la deuda no decide en la avalancha: manda la tasa de interés.",
        "Repartir avanza en las dos, pero deja más dinero en la deuda que más cobra.",
      ],
      explanation:
        "La avalancha paga los mínimos de todo y manda el extra a la deuda con la tasa más alta. Es el método que menos intereses te cobra en total.",
      module: 4,
    },
    {
      id: "temporada-06-2",
      prompt: "¿En qué consiste el método «bola de nieve» para pagar deudas?",
      correct: "Pagar primero la deuda más pequeña",
      wrong: [
        "Pagar primero la deuda con la tasa más alta",
        "Juntar todas las deudas en un préstamo nuevo",
      ],
      whyWrong: [
        "Ese es el método avalancha: ahorra más intereses, pero no es la bola de nieve.",
        "Eso es consolidar deudas; puede ayudar, pero no es la bola de nieve.",
      ],
      explanation:
        "En la bola de nieve pagas los mínimos de todo y el extra va a la deuda más pequeña. Cerrar deudas rápido motiva a seguir.",
      module: 4,
    },
    {
      id: "temporada-06-3",
      prompt:
        "Debes {L:400} en una tarjeta que cobra 5 % de interés al mes. Este mes pagas el mínimo de {L:20}. Sin compras nuevas ni otros cargos, ¿cuánto bajó tu deuda?",
      correct: "Nada: el pago solo cubrió el interés",
      wrong: ["Bajó {L:20}, lo que pagaste", "Bajó un 5 %"],
      whyWrong: [
        "Esos {L:20} se fueron a intereses; ninguna parte redujo lo que debías.",
        "El 5 % es lo que la tarjeta te cobró, no lo que bajó la deuda.",
      ],
      explanation:
        "El 5 % de {L:400} es {L:20} de interés. Tu pago de {L:20} se fue entero a intereses, así que sigues debiendo {L:400}.",
      module: 4,
    },
    {
      id: "temporada-06-4",
      prompt:
        "Pides {L:1000}. En el préstamo A, {COSTO} es de 35 % y se paga en 12 meses. En el B, {COSTO} es de 48 % y se paga en 24 meses, con cuota más baja. ¿Cuál te cuesta menos?",
      correct: "El A",
      wrong: ["El B, porque su cuota mensual es más baja", "Depende solo de cuánto te sobra cada mes"],
      whyWrong: [
        "Una cuota baja con más meses y mayor costo anual termina costando más en total.",
        "Lo que te sobra decide si puedes pagarlo, no cuál crédito es más barato.",
      ],
      explanation:
        "Al comparar {COSTO} ves intereses y cargos en una sola tasa anual. Con menor costo anual y menos meses, el A te cobra menos en total.",
      module: 4,
    },
  ],
  7: [
    {
      id: "temporada-07-1",
      prompt:
        "Este año los precios subieron 10 % y tu sueldo subió 4 %. ¿Qué pasó con tu poder de compra?",
      correct: "Bajó: con tu sueldo compras cerca de 5 % menos",
      wrong: ["Subió 4 %, igual que tu sueldo", "Quedó igual, porque el sueldo también subió"],
      whyWrong: [
        "Ganas 4 % más, pero las cosas cuestan 10 % más: alcanza para menos.",
        "Subió, pero menos que los precios, así que no alcanza para lo mismo.",
      ],
      explanation:
        "Si los precios suben 10 % y tu sueldo 4 %, compras alrededor de 5 % menos. Para no perder, el ingreso debe subir al menos como la inflación.",
      module: 8,
    },
    {
      id: "temporada-07-2",
      prompt:
        "Inviertes con un rendimiento de 8 % anual y reinviertes las ganancias. Según la regla del 72, ¿en cuánto tiempo se duplica tu dinero?",
      correct: "Unos 9 años",
      wrong: ["Unos 12 años y medio", "Unos 15 años"],
      whyWrong: [
        "Eso sería con interés simple; al reinvertir, el dinero crece más rápido.",
        "Demasiado: con 8 % compuesto, 72 ÷ 8 da unos 9 años.",
      ],
      explanation:
        "La regla del 72 estima el tiempo para duplicar: 72 ÷ 8 = 9 años. Con interés compuesto ganas también sobre lo ganado.",
      module: 9,
    },
    {
      id: "temporada-07-3",
      prompt: "¿Qué logras al diversificar tus inversiones?",
      correct: "Reducir el daño si una inversión cae",
      wrong: ["Asegurar que nunca pierdas", "Ganar siempre más que con una sola inversión"],
      whyWrong: [
        "Diversificar reduce el riesgo, pero ninguna mezcla garantiza no perder.",
        "Una sola inversión puede ganar más si le va bien; diversificar busca estabilidad.",
      ],
      explanation:
        "Repartir el dinero en activos distintos evita que una sola caída te arrastre. No elimina el riesgo, lo reparte.",
      module: 17,
    },
    {
      id: "temporada-07-4",
      prompt:
        "Tu moneda pierde valor frente al dólar. ¿Qué pasa con un producto importado que cuesta {USD:100}?",
      correct: "Necesitas más moneda local para pagarlo",
      wrong: [
        "Cuesta igual, porque su precio está en dólares",
        "Se abarata, porque baja la demanda",
      ],
      whyWrong: [
        "En dólares cuesta igual, pero tú pagas en tu moneda, y cada dólar ahora cuesta más.",
        "La demanda puede bajar, pero el precio en tu moneda sube con el tipo de cambio.",
      ],
      explanation:
        "Si cada dólar cuesta más moneda local, todo lo que tiene precio en dólares se encarece para ti, aunque su precio en dólares no cambie.",
      module: 10,
    },
  ],
  8: [
    {
      id: "temporada-08-1",
      prompt:
        "Tu presupuesto escolar es {L:200}. Los útiles cuestan {L:70}, el uniforme {L:45} y los libros {L:80}. ¿Cuánto te sobra?",
      correct: "Sobran {L:5}",
      wrong: ["Sobran {L:85}", "Sobran {L:50}"],
      whyWrong: [
        "Olvidaste restar los {L:80} de los libros.",
        "Olvidaste restar los {L:45} del uniforme.",
      ],
      explanation:
        "{L:70} + {L:45} + {L:80} = {L:195}, y {L:200} − {L:195} = {L:5}. Con tan poco margen, buscar algo usado te deja un colchón.",
      module: 3,
    },
    {
      id: "temporada-08-2",
      prompt: "Antes de comprar la lista de útiles, ¿qué te ahorra más dinero?",
      correct: "Revisar qué hay en casa y comparar precios en dos o tres tiendas",
      wrong: [
        "Comprar todo en la primera tienda para ahorrar tiempo",
        "Elegir siempre las marcas más baratas",
      ],
      whyWrong: [
        "Ahorras tiempo, pero los precios entre tiendas pueden variar bastante.",
        "Lo más barato a veces dura poco y hay que comprarlo dos veces.",
      ],
      explanation:
        "Lo que ya tienes no se compra, y comparar en pocas tiendas suele bajar el total. El precio importa, pero también cuánto dura.",
      module: 3,
    },
    {
      id: "temporada-08-3",
      prompt:
        "Un curso del semestre cuesta {L:300} de contado o 6 cuotas de {L:55}. ¿Qué te dice la diferencia?",
      correct: "Que financiar cuesta {L:30} más",
      wrong: ["Que las cuotas no tienen costo extra", "Que ahorras {L:5} al mes"],
      whyWrong: [
        "6 × {L:55} = {L:330}, más que los {L:300} de contado: sí hay costo.",
        "Cada cuota es {L:5} más que {L:300} ÷ 6 = {L:50}; no ahorras, pagas de más.",
      ],
      explanation:
        "6 × {L:55} = {L:330}; {L:330} − {L:300} = {L:30}, un 10 % más. Compara siempre el total en cuotas con el precio de contado.",
      module: 4,
    },
    {
      id: "temporada-08-4",
      prompt:
        "Tu presupuesto escolar es {L:200} y la lista ya suma {L:160}. Te gusta una mochila de {L:70}; una resistente sin marca cuesta {L:30}. ¿Cuál compras?",
      correct: "La de {L:30}",
      wrong: [
        "La de {L:70} y pagar la diferencia con tarjeta",
        "La de {L:70}, porque seguro dura el doble",
      ],
      whyWrong: [
        "Te pasas del presupuesto y además empiezas el año con deuda.",
        "No sabes si dura más; y aunque así fuera, te saca {L:30} del presupuesto.",
      ],
      explanation:
        "{L:160} + {L:70} = {L:230}, {L:30} más que tu tope. Con la de {L:30} gastas {L:190} y aún te quedan {L:10}.",
      module: 3,
    },
  ],
  9: [
    {
      id: "temporada-09-1",
      prompt:
        "Tu cuenta cobra {L:4} de mantenimiento al mes y {L:1.5} por cada retiro en cajeros de otra red. Retiras ahí 3 veces al mes. ¿Cuánto pagas en comisiones al año?",
      correct: "{L:102}",
      wrong: ["{L:48}", "{L:66}"],
      whyWrong: [
        "{L:48} es solo el mantenimiento; faltan los retiros en cajeros de otra red.",
        "Contaste un retiro al mes, pero son tres de {L:1.5}: {L:4.5} al mes.",
      ],
      explanation:
        "({L:4} + 3 × {L:1.5}) × 12 = {L:8.5} × 12 = {L:102}. Usar cajeros de tu red y cuentas sin mantenimiento ahorra bastante.",
      module: 14,
    },
    {
      id: "temporada-09-2",
      prompt:
        "Pagas una suscripción en dólares con una tarjeta en moneda local. ¿Qué cobro extra suele aparecer?",
      correct: "Una comisión por conversión de moneda",
      wrong: ["Ninguno: el banco convierte gratis", "Un cargo por usar la tarjeta en internet"],
      whyWrong: [
        "Muchos bancos cobran un porcentaje por convertir; revisa el tarifario de tu tarjeta.",
        "Comprar en internet no suele tener cargo aparte; lo que se cobra es la conversión.",
      ],
      explanation:
        "Al pagar en otra moneda, el banco convierte y suele cobrar un porcentaje encima del tipo de cambio. En compras frecuentes, ese costo se nota.",
      module: 14,
    },
    {
      id: "temporada-09-3",
      prompt:
        "Revisando tu préstamo, ves un «seguro de protección» de {L:3} al mes que no recuerdas haber pedido. ¿Qué haces?",
      correct: "Pedir el detalle y reclamar si no lo aceptaste",
      wrong: ["Nada: todos los préstamos lo traen", "Dejar de pagar la cuota hasta que lo quiten"],
      whyWrong: [
        "Algunos seguros son obligatorios, pero no todos; tienes derecho a saber cuál es y si lo aceptaste.",
        "Dejar de pagar genera atrasos e intereses; reclama sin dejar de pagar.",
      ],
      explanation:
        "Son {L:3} × 12 = {L:36} al año. Un cobro que no aceptaste se reclama al banco y, si no resuelve, ante {SUPERVISOR}.",
      module: 14,
    },
    {
      id: "temporada-09-4",
      prompt:
        "Una cuenta «sin mantenimiento» cobra {L:1} por transferencia y haces 10 al mes. Otra cobra {L:5} fijos al mes con transferencias gratis. ¿Cuál te sale más barata?",
      correct: "La de {L:5} al mes",
      wrong: [
        "La «sin mantenimiento», porque no cobra mantenimiento",
        "Cuestan lo mismo al final del mes",
      ],
      whyWrong: [
        "No cobra mantenimiento, pero tus 10 transferencias te cuestan {L:10} al mes.",
        "Una cuesta {L:10} al mes con tu uso y la otra {L:5}: no es lo mismo.",
      ],
      explanation:
        "Sin mantenimiento pagas 10 × {L:1} = {L:10} al mes; la otra, {L:5}. Compara el costo con tu uso real, no por el nombre de la cuenta.",
      module: 14,
    },
  ],
  10: [
    {
      id: "temporada-10-1",
      prompt: "¿Qué significa «págate primero»?",
      correct: "Apartar el ahorro apenas cobras, antes de gastar",
      wrong: ["Ahorrar lo que sobre al final del mes", "Darte un gusto cada vez que cobras"],
      whyWrong: [
        "Al final del mes casi nunca sobra: el gasto se adapta a lo que hay.",
        "Darte gustos está bien con presupuesto, pero eso no es pagarte primero.",
      ],
      explanation:
        "Si el ahorro sale primero, gastas con lo que queda. Una transferencia automática el día de cobro lo hace sin esfuerzo.",
      module: 7,
    },
    {
      id: "temporada-10-2",
      prompt:
        "Quieres juntar {L:1200} para un curso en 10 meses y ya tienes {L:300}. ¿Cuánto debes ahorrar al mes?",
      correct: "{L:90}",
      wrong: ["{L:120}", "{L:150}"],
      whyWrong: [
        "Ignoraste los {L:300} que ya tienes; solo te faltan {L:900}.",
        "Sumaste lo que ya tienes a la meta, cuando había que restarlo.",
      ],
      explanation:
        "{L:1200} − {L:300} = {L:900}, y {L:900} ÷ 10 = {L:90} al mes. Dividir una meta en aportes mensuales la vuelve alcanzable.",
      module: 7,
    },
    {
      id: "temporada-10-3",
      prompt:
        "Ana ahorra {L:50} al mes desde los 20 años y Beto, el mismo monto desde los 30. Con el mismo rendimiento, ¿quién tendrá más a los 60?",
      correct: "Ana, con bastante diferencia",
      wrong: ["Los dos casi lo mismo", "Depende solo de cuánto aporte cada uno"],
      whyWrong: [
        "Ana aporta 120 meses más y su dinero crece más tiempo: la diferencia no es pequeña.",
        "Aportan el mismo monto al mes; lo que cambia es el tiempo, y el tiempo multiplica.",
      ],
      explanation:
        "Ana aporta 10 años más y, con interés compuesto, sus primeros aportes crecen por más tiempo. Empezar temprano pesa tanto como el monto.",
      module: 9,
    },
    {
      id: "temporada-10-4",
      prompt: "¿Por qué funciona programar un ahorro automático el día que cobras?",
      correct: "Porque no depende de tu fuerza de voluntad ni de que sobre",
      wrong: [
        "Porque el banco paga más a los aportes automáticos",
        "Porque así no puedes retirar ese dinero",
      ],
      whyWrong: [
        "La tasa no cambia por ser automático; lo que cambia es tu constancia.",
        "Lo puedes retirar igual; lo que ayuda es que ahorras antes de ver el dinero.",
      ],
      explanation:
        "Lo automático vence a la fuerza de voluntad: el ahorro sale antes de que lo veas como dinero disponible para gastar.",
      module: 11,
    },
  ],
  11: [
    {
      id: "temporada-11-1",
      prompt:
        "En las ofertas de fin de noviembre, un televisor cuesta {L:300} de contado o 12 cuotas de {L:30}. ¿Cuánto pagas de más en cuotas?",
      correct: "{L:60}",
      wrong: ["{L:360}", "Nada: las cuotas son fijas"],
      whyWrong: [
        "{L:360} es el total en cuotas; lo que pagas de más es la diferencia.",
        "Que la cuota sea fija no la hace gratis: 12 × {L:30} supera el contado.",
      ],
      explanation:
        "12 × {L:30} = {L:360}; {L:360} − {L:300} = {L:60}, un 20 % más. Compara siempre el total en cuotas con el precio de contado.",
      module: 4,
    },
    {
      id: "temporada-11-2",
      prompt:
        "Una tienda anuncia «12 cuotas sin interés», pero en cuotas el total es {L:240} y de contado, {L:200}. ¿Es realmente sin interés?",
      correct: "No: financiar te cuesta {L:40}, un 20 % más",
      wrong: ["Sí, porque cada cuota es igual", "Sí, porque la tasa anunciada es 0 %"],
      whyWrong: [
        "Que las cuotas sean iguales no dice nada del costo: mira el total contra el contado.",
        "La tasa dice 0 %, pero el costo está escondido en el precio más alto.",
      ],
      explanation:
        "{L:240} − {L:200} = {L:40}, y {L:40} es el 20 % de {L:200}. Si el precio en cuotas supera al de contado, el interés está en el precio.",
      module: 4,
    },
    {
      id: "temporada-11-3",
      prompt:
        "Un cartel dice «Antes {L:150}, ahora {L:99}». Hace un mes viste el mismo producto a {L:105}. ¿Cuánto ahorras de verdad?",
      correct: "{L:6}",
      wrong: ["{L:51}", "El 34 % que anuncia el cartel"],
      whyWrong: [
        "Mides contra el «antes» del cartel, que no es lo que costaba hace un mes.",
        "Ese porcentaje sale de {L:150}, un precio de referencia que no era el real.",
      ],
      explanation:
        "{L:105} − {L:99} = {L:6}. El precio tachado lo pone la tienda; tu referencia es lo que costaba antes de las ofertas.",
      module: 3,
    },
    {
      id: "temporada-11-4",
      prompt:
        "Ves una oferta «solo por hoy» de algo que no pensabas comprar. ¿Qué regla te protege mejor?",
      correct: "Esperar un día y ver si aún lo quieres",
      wrong: ["Comprarlo si el descuento supera el 50 %", "Pagarlo en cuotas para que pese menos"],
      whyWrong: [
        "Un descuento grande sobre algo que no necesitas sigue siendo un gasto de más.",
        "Las cuotas reparten el pago, pero el gasto impulsivo sigue ahí durante meses.",
      ],
      explanation:
        "La urgencia empuja a decidir sin pensar. Si no lo planeabas y mañana no lo extrañas, perder la oferta no te cuesta nada.",
      module: 22,
    },
  ],
  12: [
    {
      id: "temporada-12-1",
      prompt:
        "Recibes {L:600} de {BONO} y decides: 40 % para deudas, 40 % para tu fondo de emergencia y 20 % para gustos. ¿Cuánto va a gustos?",
      correct: "{L:120}",
      wrong: ["{L:20}", "{L:60}"],
      whyWrong: [
        "Tomaste el porcentaje como monto; el 20 % de {L:600} es {L:120}.",
        "{L:60} sería el 10 %; para gustos apartaste el doble.",
      ],
      explanation:
        "{L:600} × 20 % = {L:120} para gustos; {L:240} a deudas y {L:240} al fondo. Decidir el reparto antes de cobrar evita que todo se vaya en gastos.",
      module: 3,
    },
    {
      id: "temporada-12-2",
      prompt:
        "Tienes {L:150} para regalos y 8 personas en tu lista. Ya gastaste {L:60} en dos regalos. ¿Cuánto te queda por regalo para las 6 que faltan?",
      correct: "{L:15}",
      wrong: ["{L:18.75}", "{L:11.25}"],
      whyWrong: [
        "Dividiste todo el presupuesto entre 8, pero ya gastaste {L:60} en dos regalos.",
        "Restaste lo gastado, pero dividiste entre 8; solo faltan 6 personas.",
      ],
      explanation:
        "{L:150} − {L:60} = {L:90}, y {L:90} ÷ 6 = {L:15} por regalo. Revisar el saldo tras cada compra evita pasarte del total.",
      module: 3,
    },
    {
      id: "temporada-12-3",
      prompt:
        "Dentro de dos semanas cobrarás {L:400} de {BONO}. ¿Cuándo conviene decidir en qué usarlo?",
      correct: "Antes de que llegue, con un plan escrito",
      wrong: ["Cuando llegue, según las ofertas del momento", "En enero, cuando veas qué te falta"],
      whyWrong: [
        "Si decides al cobrar, las ofertas deciden por ti; con un plan, eliges tú.",
        "Para enero, buena parte ya se habrá ido en gastos de fin de año.",
      ],
      explanation:
        "Con un plan previo, el pago extra cubre deudas, fondo y gustos en el orden que tú eliges, no en el que dictan las fiestas.",
      module: 3,
    },
    {
      id: "temporada-12-4",
      prompt:
        "En diciembre compras regalos por {L:240} en 6 cuotas sin interés con tu tarjeta. ¿Qué pasa con tu presupuesto de enero a junio?",
      correct: "Cada mes ya tiene comprometidos {L:40}",
      wrong: ["Nada, porque no pagas intereses", "Solo se nota en enero, el primer mes"],
      whyWrong: [
        "Sin interés no es sin pago: cada cuota resta {L:40} a tu presupuesto.",
        "Las 6 cuotas se cobran de enero a junio, no solo en el primer mes.",
      ],
      explanation:
        "{L:240} ÷ 6 = {L:40} al mes durante medio año. Las cuotas de diciembre son parte de la cuesta de enero: réstalas antes de planear el mes.",
      module: 3,
    },
  ],
};

export function seasonOf(day: string): Season {
  return seasons[Number(day.slice(5, 7)) - 1];
}
