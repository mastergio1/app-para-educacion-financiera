/**
 * Banco de contenido de los formatos de juego de Rubicon:
 * «¿Estafa o no?», «¿Mito o realidad?» y las preguntas rápidas del Cofre semanal.
 *
 * Español neutro, importes solo en US$, nombres y entidades ficticias.
 * Contenido educativo: no es una recomendación de inversión.
 *
 * Criterios para no regalar la respuesta:
 * - En «¿Estafa o no?», el remitente nunca delata si es legítimo (se puede falsificar)
 *   y el contexto que hace falta va en una línea «Contexto: …», escrita igual en
 *   estafas y en mensajes seguros.
 * - En «¿Mito o realidad?», hay realidades con palabras absolutas y mitos con
 *   palabras prudentes, para que el tono no indique la respuesta.
 * - En las preguntas rápidas, la opción correcta casi nunca es la más larga.
 */
import type { ScamItem, MythItem, QuickQuestion } from "./types.ts";

export const scams: ScamItem[] = [
  {
    id: "scam-01",
    channel: "SMS",
    from: "Banco Horizonte",
    message:
      "Tu cuenta será bloqueada hoy. Confirma tus datos en horizonte-seguridad-verifica.com para evitarlo.",
    scam: true,
    clue: "Enlace con un dominio raro y amenaza de bloqueo inmediato.",
    explanation:
      "Los bancos no te piden confirmar datos por un enlace, y el nombre del remitente se puede falsificar. Si dudas, entra tú a la app oficial.",
    module: 6,
  },
  {
    id: "scam-02",
    channel: "SMS",
    from: "Banco Horizonte",
    message:
      "Compra aprobada: US$11 en Comidas Lía con tu tarjeta terminada en 4821. Si no la reconoces, llama al número que está al reverso de tu tarjeta.",
    scam: false,
    clue: "Solo informa, no trae enlace y te remite al número de tu tarjeta.",
    explanation:
      "Una alerta segura informa y te deja llamar tú por un canal que ya conoces. Ojo: el nombre del remitente se puede falsificar; nunca llames a un número que venga en el mensaje.",
    module: 6,
  },
  {
    id: "scam-03",
    channel: "Llamada",
    from: "Banco Horizonte",
    message:
      "Hola, soy del área de seguridad de Banco Horizonte. Detectamos un cargo raro; para anularlo, dime el código que te acaba de llegar por SMS.",
    scam: true,
    clue: "Te piden el código que acaba de llegar a tu teléfono.",
    explanation:
      "Ese código autoriza operaciones y el número que ves en pantalla se puede falsificar. Nadie del banco lo necesita: cuelga y llama tú al de tu tarjeta.",
    module: 6,
  },
  {
    id: "scam-04",
    channel: "SMS",
    from: "TiendaYa",
    message:
      "Contexto: acabas de pedir entrar a tu cuenta de TiendaYa. Tu código de verificación es 482913. No lo compartas con nadie: TiendaYa nunca te lo pedirá.",
    scam: false,
    clue: "Lo pediste tú hace un momento y te advierte que no lo compartas.",
    explanation:
      "Recibir un código que acabas de solicitar es normal. Úsalo tú en la app; el peligro empieza solo si alguien te lo pide.",
    module: 6,
  },
  {
    id: "scam-05",
    channel: "WhatsApp",
    from: "+1 555 0142",
    message:
      "Hola, soy Sofía, cambié de número. Estoy en apuros: ¿me transfieres US$150 ya? Mañana te devuelvo, no me llames que no puedo hablar.",
    scam: true,
    clue: "Número nuevo, urgencia y te pide que no llames.",
    explanation:
      "Es el clásico «familiar en apuros». Llama al número de siempre de Sofía o hazle una pregunta que solo ella sabría antes de enviar nada.",
    module: 6,
  },
  {
    id: "scam-06",
    channel: "Correo",
    from: "StreamPlus",
    message:
      "Contexto: pagas StreamPlus cada mes. Recibo: renovamos tu plan mensual por US$9. Puedes cancelarlo cuando quieras desde Ajustes > Suscripción en la app.",
    scam: false,
    clue: "Es un recibo esperado y te manda a la app, no a un enlace.",
    explanation:
      "Un recibo de algo que sí pagas es normal. Buena excusa para preguntarte: ¿sigues usando esa suscripción?",
    module: 6,
  },
  {
    id: "scam-07",
    channel: "Correo",
    from: "TiendaYa",
    message:
      "¡Ganaste un teléfono nuevo en nuestro sorteo de aniversario! Para enviártelo solo debes pagar US$12 de envío con tu tarjeta en tiendaya-ganadores.net.",
    scam: true,
    clue: "Para recibir un premio te piden pagar primero.",
    explanation:
      "Si no participaste en ningún sorteo, no ganaste. Y un premio real no se cobra pagando: ese «envío» es el negocio del estafador.",
    module: 6,
  },
  {
    id: "scam-08",
    channel: "WhatsApp",
    from: "Carla",
    message:
      "Contexto: anoche dividiste la cuenta de una pizza con Carla. «Ya te transferí los US$12 de la pizza. Revísalo cuando puedas.»",
    scam: false,
    clue: "Alguien conocido que no pide nada; puedes confirmarlo en tu app.",
    explanation:
      "No te pide dinero ni datos. Aun así, confirma en la app de tu banco que el dinero llegó; una captura no es prueba.",
    module: 6,
  },
  {
    id: "scam-09",
    channel: "Red social",
    from: "Empleos Remotos Global",
    message:
      "Contexto: publicaste tu currículum en una bolsa de empleo. «Trabaja desde casa: US$300 semanales calificando productos. Solo paga US$25 por tu kit de inscripción y empieza hoy.»",
    scam: true,
    clue: "Un empleo que te cobra por entrar.",
    explanation:
      "Un empleador te paga a ti, no al revés. Cobrar por «kit», capacitación o inscripción es una señal clásica de oferta falsa.",
    module: 6,
  },
  {
    id: "scam-10",
    channel: "Correo",
    from: "Estudio Nodo",
    message:
      "Contexto: la semana pasada tuviste dos entrevistas en Estudio Nodo. «Te damos la bienvenida al equipo. El lunes firmas tu contrato en la oficina y tu primer pago llega el día 30 por transferencia.»",
    scam: false,
    clue: "No te cobra nada: el dinero va de la empresa hacia ti.",
    explanation:
      "Una oferta real te paga a ti y no pide dinero por adelantado. De todos modos, investiga la empresa antes de entregar tus documentos.",
    module: 6,
  },
  {
    id: "scam-11",
    channel: "WhatsApp",
    from: "Grupo Familia y amigos",
    message:
      "Contexto: un primo te agregó a un grupo. «Inversión garantizada: 20 % semanal. Entra con US$100 y trae a 3 amigos para subir de nivel.»",
    scam: true,
    clue: "Ganancia altísima «garantizada» y premios por reclutar gente.",
    explanation:
      "Un 20 % semanal compuesto daría más de un millón por ciento al año. Si pagan por reclutar, es pirámide: los primeros cobran con dinero de los nuevos.",
    module: 22,
  },
  {
    id: "scam-12",
    channel: "App",
    from: "Banco Horizonte",
    message:
      "Contexto: ayer cambiaste de teléfono. Aviso dentro de la app: se inició sesión en un dispositivo nuevo. Si no fuiste tú, bloquea el acceso desde Ajustes o llama al número de tu tarjeta.",
    scam: false,
    clue: "Llega dentro de la app oficial y coincide con tu cambio de teléfono.",
    explanation:
      "Estas alertas protegen tu cuenta. Como fuiste tú, no hay nada que hacer; si no, actúa desde la app, nunca desde un enlace.",
    module: 6,
  },
  {
    id: "scam-13",
    channel: "App",
    from: "Mercado Vecino",
    message:
      "Contexto: vendes tu bicicleta en Mercado Vecino por US$200. «Te pagué US$250, me equivoqué. Te mando la captura: devuélveme los US$50 de diferencia a esta cuenta, por favor.»",
    scam: true,
    clue: "Paga de más y te pide devolver la diferencia.",
    explanation:
      "El «pago» suele ser una captura falsa o una transferencia que luego se revierte. Revisa tu saldo real en tu app y no devuelvas nada antes.",
    module: 6,
  },
  {
    id: "scam-14",
    channel: "App",
    from: "Mercado Vecino",
    message:
      "Contexto: vendes tu bicicleta en Mercado Vecino por US$200. «Hola, me interesa. ¿Nos vemos en un lugar público y te pago por transferencia instantánea al recibirla?»",
    scam: false,
    clue: "Paga al recibir, en persona y sin pedirte datos.",
    explanation:
      "Entregar en un sitio público y cobrar en el momento es lo sano. Confirma en tu app que el dinero llegó antes de soltar la bicicleta.",
    module: 6,
  },
  {
    id: "scam-15",
    channel: "Red social",
    from: "Soporte Banco Horizonte",
    message:
      "Contexto: ayer te quejaste del banco en una publicación. Te escriben por privado: «Vimos tu queja. Para ayudarte, envíanos tu usuario, tu clave y el número de tu tarjeta.»",
    scam: true,
    clue: "Una cuenta de «soporte» que pide tu clave por privado.",
    explanation:
      "El soporte real nunca pide tu clave. Las cuentas falsas buscan a quien se queja en público. Escribe solo por los canales de la app oficial.",
    module: 6,
  },
  {
    id: "scam-16",
    channel: "Llamada",
    from: "Banco Horizonte",
    message:
      "Contexto: llamas tú al número impreso al reverso de tu tarjeta. El agente te pide confirmar tu fecha de nacimiento y aclara que nunca te pedirá claves ni códigos.",
    scam: false,
    clue: "Llamaste tú al número oficial y no te piden claves.",
    explanation:
      "Cuando tú inicias la llamada al número oficial, el riesgo baja mucho. Aun así, ninguna persona necesita tu clave ni tus códigos.",
    module: 6,
  },
  {
    id: "scam-17",
    channel: "Llamada",
    from: "Telefonía Nube",
    message:
      "Te llamamos para activar tu chip (tarjeta SIM) nuevo. Dame el código que te va a llegar por SMS para confirmar el cambio.",
    scam: true,
    clue: "Te piden por teléfono el código que te llegará por SMS.",
    explanation:
      "Con ese código pueden pasar tu número a otro chip y recibir tus claves por SMS. Si tu teléfono pierde señal sin razón, avisa a tu operador y banco.",
    module: 6,
  },
  {
    id: "scam-18",
    channel: "SMS",
    from: "Telefonía Nube",
    message:
      "Contexto: tu plan de teléfono cuesta US$15 al mes. Tu factura del mes por US$15 ya está disponible en la app. Recuerda: nunca te pediremos claves por SMS.",
    scam: false,
    clue: "Monto esperado, sin enlace y sin pedirte nada.",
    explanation:
      "Informa algo que ya conoces y te manda a la app que tienes instalada. Si el monto no te cuadra, revisa desde ahí.",
    module: 6,
  },
  {
    id: "scam-19",
    channel: "App",
    from: "Café Brisa",
    message:
      "Contexto: pagas tu café escaneando el QR pegado en la mesa de Café Brisa. Tu app muestra: «Pagar US$9 a Juan P.».",
    scam: true,
    clue: "El nombre de quien cobra no coincide con el del negocio.",
    explanation:
      "Hay quien pega su propio QR encima del original. Antes de confirmar, revisa el nombre del destinatario y, si dudas, pregunta en caja.",
    module: 6,
  },
  {
    id: "scam-20",
    channel: "Correo",
    from: "Banco Horizonte",
    message:
      "Actualizamos el contrato de tu tarjeta. Puedes leerlo cuando quieras en tu app o en cualquier oficina. No necesitas hacer nada.",
    scam: false,
    clue: "No pide datos, no trae enlace ni plazo urgente.",
    explanation:
      "Los avisos legítimos te mandan a la app oficial que ya tienes, sin presionarte. Si no pide nada, no hay nada que robar.",
    module: 6,
  },
  {
    id: "scam-21",
    channel: "Correo",
    from: "StreamPlus",
    message:
      "Contexto: pagas StreamPlus cada mes. No pudimos cobrar tu suscripción. Actualiza tu tarjeta en 24 horas o perderás tu cuenta: streamplus-pagos.co/actualizar",
    scam: true,
    clue: "Te apura con 24 horas y te manda a un enlace para poner tu tarjeta.",
    explanation:
      "Si de verdad hay un problema de pago, lo verás al entrar a la app oficial. No actualices tarjetas desde enlaces que te apuran.",
    module: 6,
  },
  {
    id: "scam-22",
    channel: "Red social",
    from: "El Diario Abierto",
    message:
      "El banco central subió su tasa de referencia medio punto. Analistas esperan que los créditos se encarezcan en los próximos meses.",
    scam: false,
    clue: "Informa un hecho y no te pide comprar ni registrarte.",
    explanation:
      "Una noticia seria informa, sin enlaces para invertir ni urgencia. Úsala para entender qué pasa, no como una orden de compra.",
    module: 19,
  },
  {
    id: "scam-23",
    channel: "Red social",
    from: "Noticias Finanzas Hoy",
    message:
      "Último minuto: famoso inversor revela la plataforma cripto que paga 5 % diario. Los bancos quieren ocultarlo: regístrate antes de que la borren.",
    scam: true,
    clue: "Una supuesta noticia que te empuja a registrarte ya.",
    explanation:
      "Es publicidad disfrazada de noticia. Un medio serio no te da enlaces para invertir ni promete 5 % diario. Una noticia no es una orden de compra.",
    module: 19,
  },
  {
    id: "scam-24",
    channel: "SMS",
    from: "RepartoExpress",
    message:
      "Contexto: esperas un paquete de una compra por internet. Tu paquete está retenido. Paga US$2 de tasa de reenvío aquí: reparto-express-entregas.info",
    scam: true,
    clue: "Cobro pequeño con un enlace que no es el de la tienda donde compraste.",
    explanation:
      "El monto es pequeño para que no lo pienses: buscan los datos de tu tarjeta. Revisa el envío en la app de la tienda donde compraste.",
    module: 6,
  },
  {
    id: "scam-25",
    channel: "SMS",
    from: "Banco Horizonte",
    message:
      "Compra de US$480 en ElectroMax. Si no la reconoces, llama ya al 0800-555-0199.",
    scam: true,
    clue: "Te da su propio número en vez del de tu tarjeta.",
    explanation:
      "Llamarías a los estafadores. Usa solo el número impreso en tu tarjeta o el de la app oficial.",
    module: 6,
  },
];

export const myths: MythItem[] = [
  {
    id: "myth-01",
    statement:
      "Anotar dónde está todo tu dinero (efectivo, cuenta y billetera digital) es el primer paso para ordenar tus finanzas.",
    truth: true,
    explanation:
      "No puedes decidir sobre dinero que no ves. Una lista simple de dónde está cada parte evita sorpresas y olvidos.",
    module: 1,
  },
  {
    id: "myth-02",
    statement:
      "Todo el saldo que muestra tu app del banco es dinero libre para gastar.",
    truth: false,
    explanation:
      "Parte de ese saldo ya tiene dueño: el alquiler de la próxima semana o un cargo pendiente. Primero resta lo comprometido.",
    module: 2,
  },
  {
    id: "myth-03",
    statement:
      "Las suscripciones de pocos dólares nunca llegan a pesar de verdad en tu presupuesto.",
    truth: false,
    explanation:
      "Cuatro suscripciones de US$8 son US$32 al mes y US$384 al año. Lo pequeño y repetido pesa más de lo que parece.",
    module: 3,
  },
  {
    id: "myth-04",
    statement:
      "Pagar al menos el mínimo de la tarjeta de crédito normalmente te libra de pagar intereses ese mes.",
    truth: false,
    explanation:
      "El mínimo te evita el cargo por atraso, pero el saldo que queda sigue generando intereses, y suelen ser altos.",
    module: 4,
  },
  {
    id: "myth-05",
    statement:
      "Unas cuotas «sin interés» pueden salir más caras que pagar de contado.",
    truth: true,
    explanation:
      "Pagas más si hay cargos, seguro obligatorio o pierdes el descuento por pagar de contado. Compara el total. Con inflación alta, una cuota fija puede terminar valiendo menos.",
    module: 4,
  },
  {
    id: "myth-06",
    statement:
      "Si te atrasas en una cuota de «compra ahora, paga después», no pasa nada porque no es un préstamo de verdad.",
    truth: false,
    explanation:
      "Sí es una deuda: suelen cobrar cargos por atraso y pueden afectar tu historial de crédito, aunque la app se vea amigable.",
    module: 4,
  },
  {
    id: "myth-07",
    statement:
      "Tu patrimonio siempre se calcula igual: lo que tienes menos lo que debes.",
    truth: true,
    explanation:
      "Si tienes US$900 entre cuenta y ahorro y debes US$300 en la tarjeta, tu patrimonio es US$600.",
    module: 5,
  },
  {
    id: "myth-08",
    statement:
      "Ningún empleado real de tu banco necesita nunca el código de verificación que te llega por SMS.",
    truth: true,
    explanation:
      "Ese código autoriza operaciones desde tu cuenta. Si alguien te lo pide, aunque diga ser del banco, es una estafa: cuelga y llama tú.",
    module: 6,
  },
  {
    id: "myth-09",
    statement:
      "Si solo puedes ahorrar US$5 a la semana, probablemente convenga esperar a ganar más para empezar.",
    truth: false,
    explanation:
      "US$5 a la semana son US$260 al año. Al principio importa más el hábito que el monto; el monto puede crecer después.",
    module: 7,
  },
  {
    id: "myth-10",
    statement:
      "Un fondo de emergencia debe estar donde puedas usarlo rápido y sin arriesgarlo, aunque rinda poco.",
    truth: true,
    explanation:
      "Su trabajo es estar disponible cuando se rompe el teléfono. Si tu moneda pierde valor rápido, guarda una parte en una moneda más estable, siempre a mano.",
    module: 8,
  },
  {
    id: "myth-11",
    statement:
      "Mientras tu cuenta te pague algún interés, tu poder de compra siempre crece, sin importar la inflación.",
    truth: false,
    explanation:
      "Si te paga 3 % y la inflación es 6 %, tienes más dinero pero compras menos: tu rendimiento real es cerca de −3 %.",
    module: 8,
  },
  {
    id: "myth-12",
    statement:
      "Con el interés compuesto, todos los intereses que dejas invertidos empiezan a generar intereses también.",
    truth: true,
    explanation:
      "US$100 al 10 % anual: US$110 el primer año y US$121 el segundo. Ese US$1 extra es interés sobre interés.",
    module: 9,
  },
  {
    id: "myth-13",
    statement:
      "Ahorrar en dos monedas puede reducir el riesgo de que una devaluación se coma todos tus ahorros.",
    truth: true,
    explanation:
      "Si una moneda pierde valor, la otra amortigua el golpe. No elimina el riesgo, pero lo reparte.",
    module: 10,
  },
  {
    id: "myth-14",
    statement:
      "Para elegir dónde enviar una remesa, normalmente basta con comparar las comisiones que muestra cada app.",
    truth: false,
    explanation:
      "También puede haber un costo escondido en el tipo de cambio. Compara cuánto recibe tu familia al final, no solo la comisión.",
    module: 10,
  },
  {
    id: "myth-15",
    statement:
      "Automatizar tu ahorro suele funcionar mejor que depender de la fuerza de voluntad cada mes.",
    truth: true,
    explanation:
      "Si el dinero se aparta solo el día de cobro, no tienes que decidir cada mes. Menos decisiones, menos tentaciones.",
    module: 11,
  },
  {
    id: "myth-16",
    statement:
      "Para estimar tus gastos del año, en general alcanza con multiplicar por 12 los de un mes típico.",
    truth: false,
    explanation:
      "Faltan los gastos que no son mensuales: renovar documentos, regalos de fin de año, mantenimiento. Anótalos y divídelos entre 12.",
    module: 12,
  },
  {
    id: "myth-17",
    statement:
      "Una stablecoin respaldada en dólares es, en la práctica, casi tan segura como tener dólares en una cuenta bancaria.",
    truth: false,
    explanation:
      "Depende de su emisor, sus reservas y la plataforma que la guarda. Puede perder su paridad o quedar bloqueada, sin el seguro de depósitos que cubre a muchas cuentas bancarias.",
    module: 13,
  },
  {
    id: "myth-18",
    statement:
      "Una comisión anual se cobra todos los años, ganes o pierdas, y en décadas puede comerse una parte grande de tu ganancia.",
    truth: true,
    explanation:
      "Si una inversión rinde 7 % al año y pagas 2 %, te queda 5 %. En 30 años terminarías con cerca de 43 % menos.",
    module: 14,
  },
  {
    id: "myth-19",
    statement:
      "Cualquier acción que compras te hace dueño de una pequeña parte de la empresa.",
    truth: true,
    explanation:
      "Una acción es una fracción de la empresa. Si a la empresa le va bien o mal, el valor de tu parte cambia.",
    module: 15,
  },
  {
    id: "myth-20",
    statement:
      "Cuando las tasas de interés suben, el precio de los bonos que ya existen suele bajar.",
    truth: true,
    explanation:
      "Los bonos nuevos pagan más, así que los viejos, con un pago menor, solo encuentran comprador si bajan de precio.",
    module: 16,
  },
  {
    id: "myth-21",
    statement:
      "Los bonos de gobierno, en general, se pueden considerar inversiones sin riesgo de pérdida.",
    truth: false,
    explanation:
      "Su precio cambia con las tasas y el emisor puede no pagar. Suelen moverse menos que las acciones, pero no son riesgo cero.",
    module: 16,
  },
  {
    id: "myth-22",
    statement:
      "Un ETF que replica un índice amplio te da diversificación con una sola compra.",
    truth: true,
    explanation:
      "Compras una canasta de muchas empresas a la vez. Reduce el riesgo de una sola empresa, aunque no el de que caiga todo el mercado.",
    module: 17,
  },
  {
    id: "myth-23",
    statement:
      "Siempre que la economía de un país crece, su bolsa sube ese mismo año.",
    truth: false,
    explanation:
      "Los precios ya reflejan expectativas y dependen de muchas cosas. Puede crecer la economía y caer la bolsa, o al revés.",
    module: 18,
  },
  {
    id: "myth-24",
    statement:
      "Cualquier noticia de que una empresa va a crecer es una señal para comprar su acción ya.",
    truth: false,
    explanation:
      "El precio suele ajustarse rápido a las noticias públicas. Una noticia es información para analizar, no una orden de compra.",
    module: 19,
  },
  {
    id: "myth-25",
    statement:
      "Cualquier inversión que pueda subir también puede bajar, así que antes de invertir conviene saber cuánto podrías perder.",
    truth: true,
    explanation:
      "Si vas a necesitar el dinero en meses, una caída te obligaría a vender en mal momento. El plazo y la pérdida tolerable van primero.",
    module: 20,
  },
  {
    id: "myth-26",
    statement:
      "Una empresa puede ser solvente y, aun así, tener problemas de liquidez.",
    truth: true,
    explanation:
      "Solvente: lo que tiene supera lo que debe. Líquida: tiene efectivo hoy para pagar. Puede tener edificios y no tener efectivo este mes.",
    module: 21,
  },
  {
    id: "myth-27",
    statement:
      "Si una acción bajó cinco días seguidos, es más probable que suba mañana.",
    truth: false,
    explanation:
      "Es la falacia del jugador: el mercado no reparte turnos. Lo de mañana depende de información nueva, no de la racha.",
    module: 22,
  },
  {
    id: "myth-28",
    statement:
      "Tener cinco criptomonedas distintas probablemente te da una diversificación razonable.",
    truth: false,
    explanation:
      "Si todas suben y bajan juntas, diversificas poco. Diversificar es combinar activos que no se mueven igual.",
    module: 23,
  },
  {
    id: "myth-29",
    statement:
      "Si un fondo rindió 30 % el año pasado, es razonable esperar que rinda algo parecido este año.",
    truth: false,
    explanation:
      "Los rendimientos pasados no garantizan los futuros. Un año excelente puede venir seguido de uno malo.",
    module: 23,
  },
  {
    id: "myth-30",
    statement:
      "Todo plan financiero necesita revisarse cuando cambian tus ingresos o tus metas.",
    truth: true,
    explanation:
      "Cambias de trabajo, de ciudad o de meta. Un plan que no se revisa se queda viejo; uno revisado te sigue sirviendo.",
    module: 24,
  },
];

export const quick: QuickQuestion[] = [
  {
    id: "quick-01",
    prompt:
      "Tienes US$20 en efectivo, US$45 en la cuenta y US$10 en una billetera digital. ¿Cuánto dinero tienes en total?",
    correct: "US$75",
    wrong: ["US$65", "US$55"],
    whyWrong: [
      "Olvidaste sumar los US$10 de la billetera digital: también son tu dinero.",
      "Dejaste fuera los US$20 en efectivo; el dinero en mano también cuenta.",
    ],
    explanation:
      "20 + 45 + 10 = US$75. Saber dónde está cada parte te ayuda a no olvidar ninguna.",
    module: 1,
  },
  {
    id: "quick-02",
    prompt:
      "Tu app muestra US$80, pero todavía no descuenta una compra de US$15 que hiciste ayer. ¿Cuánto tienes disponible de verdad?",
    correct: "US$65",
    wrong: ["US$80", "US$50"],
    whyWrong: [
      "Es lo que muestra la app, pero esos US$15 ya los gastaste aunque no aparezcan.",
      "Restaste la compra dos veces; solo se descuenta una vez: US$80 − US$15.",
    ],
    explanation:
      "Esa compra ya está gastada aunque la app aún no la reste: US$80 − US$15 = US$65.",
    module: 1,
  },
  {
    id: "quick-03",
    prompt:
      "Cobras US$400 y el alquiler de US$180 vence en 5 días. ¿Cuánto te queda para el resto de tus gastos del mes?",
    correct: "US$220",
    wrong: ["US$400", "US$180"],
    whyWrong: [
      "El alquiler vence pronto: esos US$180 ya tienen dueño aunque sigan en tu cuenta.",
      "US$180 es lo que pagas de alquiler, no lo que te queda después de pagarlo.",
    ],
    explanation:
      "Los US$180 del alquiler ya tienen dueño aunque sigan en tu cuenta. Lo libre es US$400 − US$180 = US$220.",
    module: 2,
  },
  {
    id: "quick-04",
    prompt:
      "Haces entregas por app y ganaste US$60, US$110 y US$85 las últimas tres semanas. ¿Con qué monto semanal conviene cubrir tus gastos fijos?",
    correct: "US$60, la semana más baja",
    wrong: ["US$110, la mejor semana", "US$85, el de la semana más reciente"],
    whyWrong: [
      "Si cuentas con tu mejor semana, una semana baja te deja sin pagar algo fijo.",
      "La más reciente puede ser alta o baja por azar. Lo seguro es planear con la peor.",
    ],
    explanation:
      "Si cubres lo fijo con tu peor semana, las semanas buenas se vuelven ahorro y no una sorpresa.",
    module: 2,
  },
  {
    id: "quick-05",
    prompt:
      "Pagas música por US$6, almacenamiento en la nube por US$3 y dos servicios de video de US$9 cada uno. ¿Cuánto pagas al año?",
    correct: "US$324",
    wrong: ["US$27", "US$1.404"],
    whyWrong: [
      "US$27 es lo que pagas al mes; la pregunta es por el año entero.",
      "Multiplicaste por 52 semanas, pero son cobros mensuales: se multiplica por 12.",
    ],
    explanation:
      "6 + 3 + 9 + 9 = US$27 al mes, y por 12 meses son US$324. Las suscripciones hormiga suman.",
    module: 3,
  },
  {
    id: "quick-06",
    prompt:
      "Ganas US$600 al mes. Con la regla 50/30/20, ¿cuánto iría a ahorro y pago de deudas?",
    correct: "US$120",
    wrong: ["US$180", "US$300"],
    whyWrong: [
      "US$180 es el 30 %, la parte que la regla deja para gustos y deseos.",
      "US$300 es el 50 %, la parte que la regla reserva para necesidades.",
    ],
    explanation:
      "El 20 % de US$600 es US$120. La regla 50/30/20 es un punto de partida: ajústala a tu realidad.",
    module: 3,
  },
  {
    id: "quick-07",
    prompt:
      "Debes US$500 en la tarjeta y pagas solo el mínimo. ¿Qué pasa con el resto de la deuda?",
    correct: "Sigue generando intereses",
    wrong: ["Queda congelado sin costo", "Se perdona al mes siguiente"],
    whyWrong: [
      "Nada se congela: el banco cobra intereses sobre todo lo que no pagaste.",
      "Una deuda no se perdona sola; si no la pagas, crece con intereses y cargos.",
    ],
    explanation:
      "El mínimo evita el atraso, no los intereses. Lo que queda pendiente crece cada mes hasta que lo pagues.",
    module: 4,
  },
  {
    id: "quick-08",
    prompt:
      "Un teléfono cuesta US$300 de contado o 6 cuotas «sin interés» de US$55. ¿Cuánto pagas de más en cuotas?",
    correct: "US$30",
    wrong: ["US$0", "US$55"],
    whyWrong: [
      "«Sin interés» no significa sin costo: suma las 6 cuotas y compara con el contado.",
      "US$55 es una cuota. La diferencia es el total en cuotas menos el precio de contado.",
    ],
    explanation:
      "6 × US$55 = US$330: pagas US$30 más, aunque digan «sin interés». Solo convendría si los precios suben más de un 10 % en esos 6 meses.",
    module: 4,
  },
  {
    id: "quick-09",
    prompt:
      "Tienes US$700 entre cuenta y ahorros, y debes US$250 en la tarjeta. ¿Cuál es tu patrimonio?",
    correct: "US$450",
    wrong: ["US$700", "US$950"],
    whyWrong: [
      "Eso es solo lo que tienes; falta restar los US$250 que debes.",
      "Sumaste la deuda: lo que debes se resta de lo que tienes, no se suma.",
    ],
    explanation:
      "Patrimonio = lo que tienes − lo que debes. US$700 − US$250 = US$450.",
    module: 5,
  },
  {
    id: "quick-10",
    prompt: "¿Cuál de estas decisiones aumenta tu patrimonio?",
    correct: "Guardar parte de lo que cobraste por un trabajo extra",
    wrong: [
      "Pagar una parte de tu deuda con el dinero de tu ahorro",
      "Comprar una consola nueva a crédito con tu tarjeta",
    ],
    whyWrong: [
      "Tu ahorro y tu deuda bajan lo mismo: ese día el patrimonio no cambia.",
      "Sumas una deuda y un bien que pierde valor: con el tiempo tu patrimonio baja.",
    ],
    explanation:
      "Guardar dinero nuevo lo sube. Pagar deuda con ahorro baja por igual lo que tienes y lo que debes. La consola a crédito suma una deuda y un bien que pierde valor.",
    module: 5,
  },
  {
    id: "quick-11",
    prompt:
      "Te llaman «del banco» y te piden el código que acaba de llegarte por SMS. ¿Qué haces?",
    correct: "Cuelgo y llamo al número de mi tarjeta",
    wrong: [
      "Se lo doy si saben mi nombre y mi saldo",
      "Les doy solo la mitad del código, por si acaso",
    ],
    whyWrong: [
      "Esos datos se roban o se adivinan; saberlos no prueba que llamen del banco.",
      "Pedirte el código ya delata la estafa: no se comparte ni completo ni a medias.",
    ],
    explanation:
      "Saber tu nombre no prueba nada, y medio código tampoco es buena idea. El banco nunca te pide ese código.",
    module: 6,
  },
  {
    id: "quick-12",
    prompt:
      "Quieres juntar US$240 para un curso dentro de 6 meses. ¿Cuánto apartas cada mes?",
    correct: "US$40",
    wrong: ["US$24", "US$1.440"],
    whyWrong: [
      "Dividiste entre 10; la meta se reparte entre los 6 meses que tienes.",
      "Multiplicaste en vez de dividir: la meta total se reparte entre los meses.",
    ],
    explanation:
      "US$240 ÷ 6 = US$40. Partir la meta en cuotas mensuales la vuelve alcanzable.",
    module: 7,
  },
  {
    id: "quick-13",
    prompt: "¿Qué hace más probable que cumplas tu meta de ahorro?",
    correct: "Apartar en automático el día que cobras",
    wrong: [
      "Ahorrar lo que te sobre al final de cada mes",
      "Dejar el ahorro en la misma cuenta de tus gastos",
    ],
    whyWrong: [
      "A fin de mes casi nunca sobra: los gastos tienden a llenar lo disponible.",
      "Mezclado con tus gastos, el ahorro se usa sin darte cuenta. Sepáralo.",
    ],
    explanation:
      "Apartar primero, y en automático, le gana a esperar que sobre. A fin de mes casi nunca sobra.",
    module: 7,
  },
  {
    id: "quick-14",
    prompt:
      "Tus gastos esenciales son US$300 al mes. ¿De cuánto sería un fondo de emergencia de 3 meses?",
    correct: "US$900",
    wrong: ["US$300", "US$1.800"],
    whyWrong: [
      "US$300 cubre solo un mes de gastos esenciales; la meta era de 3.",
      "US$1.800 alcanza para 6 meses: es una meta mayor, no la de 3.",
    ],
    explanation:
      "3 × US$300 = US$900. Muchas guías sugieren de 3 a 6 meses de gastos esenciales, en un lugar de fácil acceso.",
    module: 8,
  },
  {
    id: "quick-15",
    prompt:
      "Inviertes US$200 al 5 % anual compuesto. ¿Cuánto tienes al terminar el segundo año?",
    correct: "US$220,50",
    wrong: ["US$220", "US$210"],
    whyWrong: [
      "Eso es interés simple: el segundo año también ganas sobre los US$10 del primero.",
      "US$210 es lo que tienes al terminar el primer año, no el segundo.",
    ],
    explanation:
      "Año 1: US$210. Año 2: 5 % de US$210 = US$10,50. Total US$220,50.",
    module: 9,
  },
  {
    id: "quick-16",
    prompt:
      "Envías US$200 a tu familia. La app cobra US$5 de comisión y usa un tipo de cambio 3 % peor que el de referencia. ¿Qué te cuesta más?",
    correct: "El tipo de cambio",
    wrong: ["La comisión de US$5", "Cuestan exactamente lo mismo"],
    whyWrong: [
      "La comisión se ve más, pero el tipo de cambio peor te cuesta casi US$6.",
      "Un 3 % de unos US$195 es casi US$6: más que los US$5 de comisión.",
    ],
    explanation:
      "Un 3 % sobre unos US$200 son casi US$6, más que la comisión visible. Compara siempre cuánto recibe tu familia al final.",
    module: 10,
  },
  {
    id: "quick-17",
    prompt:
      "Cada viernes pides comida por app y gastas US$12. ¿Cuánto suma ese hábito en un año?",
    correct: "US$624",
    wrong: ["US$144", "US$4.380"],
    whyWrong: [
      "Contaste 12 viernes, uno por mes; un año tiene unos 52 viernes.",
      "Multiplicaste por 365 días, pero solo pides los viernes: unas 52 veces al año.",
    ],
    explanation:
      "52 viernes × US$12 = US$624. Pedir comida no es pecado: solo vale saber cuánto cuesta el hábito.",
    module: 11,
  },
  {
    id: "quick-18",
    prompt:
      "Pagas US$60 una vez al año para renovar documentos. ¿Cuánto conviene apartar cada mes?",
    correct: "US$5",
    wrong: ["US$6", "US$10"],
    whyWrong: [
      "Dividiste entre 10, pero el año tiene 12 meses para repartir el gasto.",
      "Con US$10 al mes juntarías US$120, el doble de lo que necesitas.",
    ],
    explanation:
      "US$60 ÷ 12 = US$5. Así el gasto anual no te toma por sorpresa.",
    module: 12,
  },
  {
    id: "quick-19",
    prompt:
      "¿Qué riesgo tiene guardar tus ahorros en una stablecoin dentro de una plataforma?",
    correct: "Que el emisor o la plataforma fallen",
    wrong: [
      "Ninguno, porque siempre vale exactamente US$1",
      "Solo el riesgo de olvidar tu contraseña de acceso",
    ],
    whyWrong: [
      "Puede perder su paridad con el dólar si su emisor o sus reservas fallan.",
      "Olvidar la clave es un riesgo, pero también lo son el emisor y la plataforma.",
    ],
    explanation:
      "Una stablecoin depende de su emisor y de quien la custodia. Si alguno falla, puedes perder dinero o quedar sin acceso.",
    module: 13,
  },
  {
    id: "quick-20",
    prompt:
      "Un fondo rinde 8 % al año antes de comisiones y cobra 2 % anual. ¿Cuánto rinde para ti, aproximadamente?",
    correct: "6 %",
    wrong: ["8 %", "10 %"],
    whyWrong: [
      "8 % es antes de comisiones; la comisión se paga de esa ganancia.",
      "La comisión se resta, no se suma: es un costo para ti, no un premio.",
    ],
    explanation:
      "La comisión se resta de lo que ganas: 8 % − 2 % ≈ 6 %. Lo que ganas no siempre es lo que te queda.",
    module: 14,
  },
  {
    id: "quick-21",
    prompt: "¿Qué compras cuando compras una acción?",
    correct: "Una pequeña parte de una empresa",
    wrong: [
      "Un préstamo que le haces a la empresa",
      "Una promesa de ganancia fija",
    ],
    whyWrong: [
      "Prestarle a una empresa a cambio de pagos pactados es comprar un bono.",
      "Una acción no promete nada fijo: su precio y sus dividendos pueden subir o bajar.",
    ],
    explanation:
      "La acción te hace socio. El préstamo a una empresa con pagos pactados es un bono, no una acción.",
    module: 15,
  },
  {
    id: "quick-22",
    prompt:
      "Si las tasas de interés del mercado suben, ¿qué suele pasar con el precio de un bono que ya tienes?",
    correct: "Baja",
    wrong: ["Sube", "No cambia nunca"],
    whyWrong: [
      "Al revés: los bonos nuevos pagan más, así que el tuyo atrae menos y baja.",
      "Su precio de mercado cambia con las tasas; lo fijo son sus pagos pactados.",
    ],
    explanation:
      "Los bonos nuevos pagan más, así que el tuyo debe bajar de precio para seguir siendo atractivo.",
    module: 16,
  },
  {
    id: "quick-23",
    prompt:
      "¿Qué ofrece un ETF de un índice amplio frente a comprar una sola acción?",
    correct: "Diversificación con una compra",
    wrong: ["Una ganancia garantizada cada año", "Cero riesgo de perder tu dinero"],
    whyWrong: [
      "Un ETF sube y baja con el mercado; nadie puede garantizar ganancias.",
      "Reparte el riesgo de cada empresa, pero si cae todo el mercado, el ETF también cae.",
    ],
    explanation:
      "Reparte tu dinero entre muchas empresas. Baja el riesgo de una sola, pero puede caer si cae el mercado.",
    module: 17,
  },
  {
    id: "quick-24",
    prompt:
      "La inflación del año fue 5 % y tu cuenta te pagó 2 %. ¿Cuál fue tu rendimiento real, aproximadamente?",
    correct: "Cerca de −3 %",
    wrong: ["Cerca de +2 %", "Cerca de +7 %"],
    whyWrong: [
      "+2 % es lo que pagó la cuenta; falta restarle la inflación del 5 %.",
      "Sumaste la inflación, pero hay que restarla: reduce lo que puedes comprar.",
    ],
    explanation:
      "Aproximadamente 2 % − 5 % = −3 %. Tu dinero creció, pero ahora compra menos que antes.",
    module: 18,
  },
  {
    id: "quick-25",
    prompt:
      "Lees: «Empresa Lumo anuncia ganancias récord». ¿Qué es lo más sensato?",
    correct: "Investigar más antes de decidir",
    wrong: [
      "Comprar ya, antes de que los demás se enteren",
      "Vender tus otras inversiones para comprar Lumo",
    ],
    whyWrong: [
      "Cuando tú lees la noticia, el mercado ya la conoce y el precio suele haberse ajustado.",
      "Mover todo por una noticia concentra tu riesgo en una sola empresa.",
    ],
    explanation:
      "Cuando tú lees la noticia, el mercado ya la conoce. Úsala para investigar, no como orden de compra.",
    module: 19,
  },
  {
    id: "quick-26",
    prompt: "Antes de tu primera inversión, ¿qué conviene tener resuelto?",
    correct: "Un fondo de emergencia y sin deudas caras",
    wrong: [
      "Un dato de un amigo sobre qué acción va a subir",
      "La app de inversión con más notificaciones y alertas",
    ],
    whyWrong: [
      "Nadie sabe con certeza qué va a subir; un dato suelto no reemplaza un plan.",
      "Más alertas no te protegen; pueden empujarte a decidir rápido y mal.",
    ],
    explanation:
      "Sin colchón, cualquier imprevisto te obliga a vender en mal momento. Y una deuda cara suele costar más de lo que esperas ganar.",
    module: 20,
  },
  {
    id: "quick-27",
    prompt:
      "Una empresa tiene más bienes que deudas, pero no tiene efectivo para pagar sueldos este mes. ¿Qué problema tiene?",
    correct: "De liquidez",
    wrong: ["De solvencia", "De diversificación"],
    whyWrong: [
      "Es solvente: tiene más bienes que deudas. Le falta efectivo hoy, no patrimonio.",
      "Diversificar es repartir inversiones; aquí el problema es no tener efectivo a tiempo.",
    ],
    explanation:
      "Es solvente porque tiene más de lo que debe, pero le falta efectivo hoy. Eso es un problema de liquidez.",
    module: 21,
  },
  {
    id: "quick-28",
    prompt:
      "Un dado justo salió 6 tres veces seguidas. ¿Qué probabilidad hay de que salga 6 en el próximo tiro?",
    correct: "1 de 6, igual que siempre",
    wrong: ["Menos, porque ya salió mucho", "Más, porque está en racha"],
    whyWrong: [
      "El dado no recuerda tiros anteriores; creer que «ya no toca» es la falacia del jugador.",
      "Las rachas no cambian la probabilidad de un dado justo: sigue siendo 1 de 6.",
    ],
    explanation:
      "El dado no tiene memoria. Creer que «ya toca» o que «está en racha» es la falacia del jugador.",
    module: 22,
  },
  {
    id: "quick-29",
    prompt: "¿Cuál de estas carteras está más diversificada?",
    correct: "Acciones de muchos países, bonos y efectivo",
    wrong: [
      "Tres acciones de empresas tecnológicas grandes",
      "Cinco criptomonedas distintas, en dos billeteras",
    ],
    whyWrong: [
      "Son del mismo sector: si a la tecnología le va mal, suelen caer juntas.",
      "Las criptomonedas suelen subir y bajar juntas; tener varias reparte poco el riesgo.",
    ],
    explanation:
      "Mezcla activos que no se mueven igual. Tres empresas del mismo sector o cinco criptos suelen caer juntas.",
    module: 23,
  },
  {
    id: "quick-30",
    prompt:
      "Tu meta cambió: necesitarás tu dinero en 6 meses, no en 5 años. ¿Qué ajuste tiene más sentido?",
    correct: "Pasarlo a algo de menor riesgo",
    wrong: [
      "Arriesgar más para llegar más rápido a la meta",
      "No cambiar nada y esperar a que todo salga bien",
    ],
    whyWrong: [
      "Con 6 meses no hay tiempo de recuperarte si cae justo antes de que lo necesites.",
      "Si cae poco antes de usarlo, no tendrás tiempo para esperar que se recupere.",
    ],
    explanation:
      "Con poco plazo no hay tiempo para recuperarse de una caída. Cuando la meta se acerca, se prioriza proteger el dinero.",
    module: 24,
  },
];
