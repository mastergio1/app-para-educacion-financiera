/**
 * Banco de contenido de los formatos de juego de Rubicon:
 * «¿Estafa o no?», «¿Mito o realidad?» y las preguntas rápidas del Cofre semanal.
 *
 * Español neutro, importes solo en US$, nombres y entidades ficticias.
 * Contenido educativo: no es una recomendación de inversión.
 */
import type { ScamItem, MythItem, QuickQuestion } from "./types.ts";

export const scams: ScamItem[] = [
  {
    id: "scam-01",
    channel: "SMS",
    from: "BcoHorizonte-Alertas",
    message:
      "Tu cuenta será bloqueada hoy. Confirma tus datos en horizonte-seguridad-verifica.com para evitarlo.",
    scam: true,
    clue: "Enlace con un dominio raro y amenaza de bloqueo inmediato.",
    explanation:
      "Los bancos no te piden confirmar datos por un enlace. Si dudas, entra tú a la app oficial o llama al número de tu tarjeta.",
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
      "Una alerta segura informa y te deja llamar tú por un canal que ya conoces. Igual revisa que el monto coincida con tu compra.",
    module: 6,
  },
  {
    id: "scam-03",
    channel: "Llamada",
    from: "Número desconocido",
    message:
      "Hola, soy del área de seguridad de Banco Horizonte. Detectamos un cargo raro; para anularlo, dime el código que te acaba de llegar por SMS.",
    scam: true,
    clue: "Te piden el código que acaba de llegar a tu teléfono.",
    explanation:
      "Ese código autoriza operaciones en tu cuenta. Nadie del banco lo necesita. Cuelga y llama tú al número impreso en tu tarjeta.",
    module: 6,
  },
  {
    id: "scam-04",
    channel: "SMS",
    from: "TiendaYa",
    message:
      "(Acabas de pedir entrar a tu cuenta.) Tu código de verificación es 482913. No lo compartas con nadie: TiendaYa nunca te lo pedirá.",
    scam: false,
    clue: "Lo pediste tú hace un momento y te advierte que no lo compartas.",
    explanation:
      "Recibir un código que acabas de solicitar es normal. Úsalo tú en la app; el peligro empieza solo si alguien te lo pide.",
    module: 6,
  },
  {
    id: "scam-05",
    channel: "WhatsApp",
    from: "Número nuevo (sin guardar)",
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
    from: "StreamPlus <recibos@streamplus.com>",
    message:
      "Recibo: renovamos tu plan mensual por US$9. Puedes cancelarlo cuando quieras desde Ajustes > Suscripción en la app.",
    scam: false,
    clue: "Es un recibo esperado y te manda a la app, no a un enlace.",
    explanation:
      "Un recibo de algo que sí pagas es normal. Buena excusa para preguntarte: ¿sigues usando esa suscripción?",
    module: 6,
  },
  {
    id: "scam-07",
    channel: "Correo",
    from: "Premios TiendaYa <premios@tiendaya-ganadores.net>",
    message:
      "¡Ganaste un teléfono nuevo! Para enviártelo solo debes pagar US$12 de envío con tu tarjeta en este enlace.",
    scam: true,
    clue: "Para recibir un premio te piden pagar primero.",
    explanation:
      "Si no participaste en ningún sorteo, no ganaste. Y un premio real no se cobra pagando: ese «envío» es el negocio del estafador.",
    module: 6,
  },
  {
    id: "scam-08",
    channel: "WhatsApp",
    from: "Carla (contacto guardado)",
    message:
      "Ya te transferí los US$12 de la pizza de anoche. Revísalo cuando puedas.",
    scam: false,
    clue: "Contacto conocido que no pide nada; puedes confirmarlo en tu app.",
    explanation:
      "No te pide dinero ni datos. Aun así, confirma en la app de tu banco que el dinero llegó; una captura no es prueba.",
    module: 6,
  },
  {
    id: "scam-09",
    channel: "Red social",
    from: "Empleos Remotos Global",
    message:
      "Trabaja desde casa: US$300 semanales calificando productos. Solo paga US$25 por tu kit de inscripción y empieza hoy.",
    scam: true,
    clue: "Un empleo que te cobra por entrar.",
    explanation:
      "Un empleador te paga a ti, no al revés. Cobrar por «kit», capacitación o inscripción es una señal clásica de oferta falsa.",
    module: 6,
  },
  {
    id: "scam-10",
    channel: "Correo",
    from: "Recursos Humanos de Estudio Nodo",
    message:
      "Te damos la bienvenida al equipo. El lunes firmas tu contrato en la oficina y tu primer pago llega el día 30 por transferencia.",
    scam: false,
    clue: "No te cobra nada: el dinero va de la empresa hacia ti.",
    explanation:
      "Una oferta real te paga a ti y no pide dinero por adelantado. Igual, investiga la empresa antes de entregar tus documentos.",
    module: 6,
  },
  {
    id: "scam-11",
    channel: "WhatsApp",
    from: "Grupo Inversores Élite",
    message:
      "Inversión garantizada: 20 % semanal. Entra con US$100 y trae a 3 amigos para subir de nivel.",
    scam: true,
    clue: "Ganancia altísima «garantizada» y premios por reclutar gente.",
    explanation:
      "Un 20 % semanal compuesto daría más de un millón por ciento al año. Si pagan por reclutar, es pirámide: los primeros cobran con dinero de los nuevos.",
    module: 22,
  },
  {
    id: "scam-12",
    channel: "App",
    from: "Banco Horizonte (app oficial)",
    message:
      "(Acabas de cambiar de teléfono.) Se inició sesión en un dispositivo nuevo. Si no fuiste tú, bloquea el acceso desde Ajustes o llama al número de tu tarjeta.",
    scam: false,
    clue: "Llega dentro de la app oficial y coincide con tu cambio de teléfono.",
    explanation:
      "Estas alertas protegen tu cuenta. Como fuiste tú, no hay nada que hacer; si no, actúa desde la app, nunca desde un enlace.",
    module: 6,
  },
  {
    id: "scam-13",
    channel: "App",
    from: "Comprador en Mercado Vecino",
    message:
      "Te pagué US$250 por tu bicicleta de US$200, me equivoqué. Te mando la captura: devuélveme los US$50 de diferencia a esta cuenta, por favor.",
    scam: true,
    clue: "Paga de más y te pide devolver la diferencia.",
    explanation:
      "El «pago» suele ser una captura falsa o una transferencia que luego se revierte. Revisa tu saldo real en tu app y no devuelvas nada antes.",
    module: 6,
  },
  {
    id: "scam-14",
    channel: "App",
    from: "Chat de Mercado Vecino",
    message:
      "Hola, me interesa tu bicicleta. ¿Nos vemos en un lugar público y te pago por transferencia instantánea al recibirla?",
    scam: false,
    clue: "Paga al recibir, en persona y sin pedirte datos.",
    explanation:
      "Entregar en un sitio público y cobrar en el momento es lo sano. Confirma en tu app que el dinero llegó antes de soltar la bicicleta.",
    module: 6,
  },
  {
    id: "scam-15",
    channel: "Red social",
    from: "@Soporte_BancoHorizonte_Ayuda",
    message:
      "Vimos tu queja. Para ayudarte, envíanos por mensaje privado tu usuario, tu clave y el número de tu tarjeta.",
    scam: true,
    clue: "Una cuenta de «soporte» que pide tu clave por privado.",
    explanation:
      "El soporte real nunca pide tu clave. Las cuentas falsas buscan a quien se queja en público. Escribe solo por los canales de la app oficial.",
    module: 6,
  },
  {
    id: "scam-16",
    channel: "Llamada",
    from: "Banco Horizonte (llamaste tú)",
    message:
      "Llamas al número del reverso de tu tarjeta. El agente te pide confirmar tu fecha de nacimiento y aclara que nunca te pedirá claves ni códigos.",
    scam: false,
    clue: "Llamaste tú al número oficial y no te piden claves.",
    explanation:
      "Cuando tú inicias la llamada al número oficial, el riesgo baja mucho. Aun así, ninguna persona necesita tu clave ni tus códigos.",
    module: 6,
  },
  {
    id: "scam-17",
    channel: "Llamada",
    from: "«Tu compañía telefónica»",
    message:
      "Te llamamos para activar tu chip nuevo. Dame el código que te va a llegar por SMS para confirmar el cambio.",
    scam: true,
    clue: "Piden un código para «activar» un chip que no pediste.",
    explanation:
      "Con ese código pueden pasar tu número a otro chip y recibir tus claves por SMS. Si tu teléfono pierde señal sin razón, avisa a tu operador y banco.",
    module: 6,
  },
  {
    id: "scam-18",
    channel: "SMS",
    from: "Telefonía Nube",
    message:
      "Tu factura del mes por US$15 ya está disponible en la app. Recuerda: nunca te pediremos claves por SMS.",
    scam: false,
    clue: "Monto esperado, sin enlace y sin pedirte nada.",
    explanation:
      "Informa algo que ya conoces y te manda a la app que tienes instalada. Si el monto no te cuadra, revisa desde ahí.",
    module: 6,
  },
  {
    id: "scam-19",
    channel: "App",
    from: "Pago por QR en Café Brisa",
    message:
      "Escaneas el QR pegado en la mesa y tu app muestra: «Pagar US$9 a Juan P.», en vez de a Café Brisa.",
    scam: true,
    clue: "El nombre de quien cobra no coincide con el del negocio.",
    explanation:
      "Hay quien pega su propio QR encima del original. Antes de confirmar, revisa el nombre del destinatario y, si dudas, pregunta en caja.",
    module: 6,
  },
  {
    id: "scam-20",
    channel: "Correo",
    from: "Banco Horizonte <avisos@bancohorizonte.com>",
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
    from: "StreamPlus <facturacion@streamplus-pagos.co>",
    message:
      "No pudimos cobrar tu suscripción. Actualiza tu tarjeta en 24 horas o perderás tu cuenta: streamplus-pagos.co/actualizar",
    scam: true,
    clue: "Dominio distinto al oficial y un plazo de 24 horas.",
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
      "Tu paquete está retenido. Paga US$2 de tasa de reenvío aquí: reparto-express-entregas.info",
    scam: true,
    clue: "Cobro pequeño por un paquete que no esperas, con enlace.",
    explanation:
      "El monto es pequeño para que no lo pienses: buscan los datos de tu tarjeta. Revisa el envío en la app de la tienda donde compraste.",
    module: 6,
  },
];

export const myths: MythItem[] = [
  {
    id: "myth-01",
    statement:
      "Anotar dónde está tu dinero (efectivo, cuenta y billetera digital) es el primer paso para ordenar tus finanzas.",
    truth: true,
    explanation:
      "No puedes decidir sobre dinero que no ves. Una lista simple de dónde está cada parte evita sorpresas y olvidos.",
    module: 1,
  },
  {
    id: "myth-02",
    statement:
      "Si tu app del banco muestra saldo, todo ese dinero está libre para gastar.",
    truth: false,
    explanation:
      "Parte de ese saldo ya tiene dueño: el alquiler de la próxima semana o un cargo pendiente. Primero resta lo comprometido.",
    module: 2,
  },
  {
    id: "myth-03",
    statement: "Las suscripciones pequeñas no afectan tu presupuesto.",
    truth: false,
    explanation:
      "Cuatro suscripciones de US$8 son US$32 al mes y US$384 al año. Lo pequeño y repetido pesa más de lo que parece.",
    module: 3,
  },
  {
    id: "myth-04",
    statement:
      "Si pagas solo el mínimo de la tarjeta de crédito, no te cobran intereses.",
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
      "Si hay cargo por servicio, seguro obligatorio o el precio en cuotas es mayor, pagas más. Compara el total, no solo la cuota.",
    module: 4,
  },
  {
    id: "myth-06",
    statement:
      "Si te atrasas en una cuota de «compra ahora, paga después», lo único que pierdes es el descuento.",
    truth: false,
    explanation:
      "Suelen cobrar cargos por atraso y pueden afectar tu historial de crédito. Es una deuda como cualquier otra, aunque se vea amigable.",
    module: 4,
  },
  {
    id: "myth-07",
    statement: "Tu patrimonio es lo que tienes menos lo que debes.",
    truth: true,
    explanation:
      "Si tienes US$900 entre cuenta y ahorro y debes US$300 en la tarjeta, tu patrimonio es US$600.",
    module: 5,
  },
  {
    id: "myth-08",
    statement:
      "Activar la verificación en dos pasos hace más difícil que roben tu cuenta, aunque alguien sepa tu clave.",
    truth: true,
    explanation:
      "Con la clave sola no basta: falta el segundo paso. Por eso los estafadores te piden ese código. Nunca lo compartas.",
    module: 6,
  },
  {
    id: "myth-09",
    statement: "Si no puedes ahorrar mucho, no vale la pena ahorrar.",
    truth: false,
    explanation:
      "US$5 a la semana son US$260 al año. Al principio importa más el hábito que el monto; el monto puede crecer después.",
    module: 7,
  },
  {
    id: "myth-10",
    statement:
      "Un fondo de emergencia debe estar donde puedas usarlo rápido y sin perder valor, aunque rinda poco.",
    truth: true,
    explanation:
      "Su trabajo es estar disponible cuando se rompe el teléfono, no ganar mucho. Aquí manda la liquidez.",
    module: 8,
  },
  {
    id: "myth-11",
    statement:
      "Si tu cuenta te paga 3 % al año y la inflación es de 6 %, tu poder de compra aumenta.",
    truth: false,
    explanation:
      "Tienes más dinero, pero compra menos: tu rendimiento real es negativo, cerca de −3 % al año.",
    module: 8,
  },
  {
    id: "myth-12",
    statement:
      "Con el interés compuesto ganas intereses también sobre los intereses anteriores.",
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
      "Enviar una remesa solo cuesta la comisión que aparece en pantalla.",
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
      "Para planificar el año basta con multiplicar por 12 tus gastos de un mes.",
    truth: false,
    explanation:
      "Faltan los gastos que no son mensuales: renovar documentos, regalos de fin de año, mantenimiento. Anótalos y divídelos entre 12.",
    module: 12,
  },
  {
    id: "myth-17",
    statement:
      "Una stablecoin es tan segura como tener dólares en una cuenta bancaria.",
    truth: false,
    explanation:
      "Depende de su emisor, sus reservas y la plataforma que la guarda. Puede perder su paridad o quedar bloqueada, sin las protecciones de un depósito.",
    module: 13,
  },
  {
    id: "myth-18",
    statement:
      "Una comisión anual de 2 % parece pequeña, pero en muchos años puede comerse una parte grande de tu ganancia.",
    truth: true,
    explanation:
      "Si una inversión rinde 7 % al año y pagas 2 %, te queda 5 %. En 30 años terminarías con cerca de 43 % menos.",
    module: 14,
  },
  {
    id: "myth-19",
    statement:
      "Cuando compras una acción, te vuelves dueño de una pequeña parte de la empresa.",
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
    statement: "Los bonos nunca pierden valor.",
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
      "Si la economía de un país crece, la bolsa de ese país sube ese mismo año.",
    truth: false,
    explanation:
      "Los precios ya reflejan expectativas y dependen de muchas cosas. Puede crecer la economía y caer la bolsa, o al revés.",
    module: 18,
  },
  {
    id: "myth-24",
    statement:
      "Si una noticia dice que una empresa va a crecer, hay que comprar su acción ya.",
    truth: false,
    explanation:
      "El precio suele ajustarse rápido a las noticias públicas. Una noticia es información para analizar, no una orden de compra.",
    module: 19,
  },
  {
    id: "myth-25",
    statement:
      "Antes de invertir conviene saber cuánto podrías perder y si necesitarás ese dinero pronto.",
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
      "Solvente: lo que tiene supera lo que debe. Líquida: tiene efectivo hoy para pagar. Puede tener edificios y no tener caja este mes.",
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
      "Tener cinco criptomonedas distintas es estar bien diversificado.",
    truth: false,
    explanation:
      "Si todas suben y bajan juntas, diversificas poco. Diversificar es combinar activos que no se mueven igual.",
    module: 23,
  },
  {
    id: "myth-29",
    statement:
      "Si un fondo rindió 30 % el año pasado, rendirá algo parecido este año.",
    truth: false,
    explanation:
      "Los rendimientos pasados no garantizan los futuros. Un año excelente puede venir seguido de uno malo.",
    module: 23,
  },
  {
    id: "myth-30",
    statement:
      "Revisar tu plan financiero una o dos veces al año ayuda a ajustarlo a cambios en tus ingresos o metas.",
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
    explanation:
      "20 + 45 + 10 = US$75. Saber dónde está cada parte te ayuda a no olvidar ninguna.",
    module: 1,
  },
  {
    id: "quick-02",
    prompt:
      "Tu app muestra US$80 de saldo, pero hay un cargo pendiente de US$15 por una compra de ayer. ¿Cuánto tienes disponible de verdad?",
    correct: "US$65",
    wrong: ["US$80", "US$95"],
    explanation:
      "El cargo pendiente ya está gastado aunque no aparezca descontado: US$80 − US$15 = US$65.",
    module: 1,
  },
  {
    id: "quick-03",
    prompt:
      "Cobras US$400 y el alquiler de US$180 vence en 5 días. Sin otros compromisos, ¿cuánto puedes gastar libremente hoy?",
    correct: "US$220",
    wrong: ["US$400", "US$180"],
    explanation:
      "Los US$180 del alquiler ya tienen dueño aunque sigan en tu cuenta. Lo libre es US$400 − US$180 = US$220.",
    module: 2,
  },
  {
    id: "quick-04",
    prompt:
      "Haces entregas por app y ganaste US$60, US$110 y US$85 las últimas tres semanas. ¿Con qué monto semanal conviene cubrir tus gastos fijos?",
    correct: "US$60, la semana más floja",
    wrong: ["US$110, la mejor semana", "US$85, la más reciente"],
    explanation:
      "Si cubres lo fijo con tu peor semana, las semanas buenas se vuelven ahorro y no una sorpresa.",
    module: 2,
  },
  {
    id: "quick-05",
    prompt:
      "Pagas música por US$6, nube por US$3 y dos servicios de video de US$9 cada uno. ¿Cuánto pagas al año?",
    correct: "US$324",
    wrong: ["US$27", "US$216"],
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
    explanation:
      "6 × US$55 = US$330. Aunque digan «sin interés», terminas pagando US$30 más que de contado.",
    module: 4,
  },
  {
    id: "quick-09",
    prompt:
      "Tienes US$700 entre cuenta y ahorros, y debes US$250 en la tarjeta. ¿Cuál es tu patrimonio?",
    correct: "US$450",
    wrong: ["US$700", "US$950"],
    explanation:
      "Patrimonio = lo que tienes − lo que debes. US$700 − US$250 = US$450.",
    module: 5,
  },
  {
    id: "quick-10",
    prompt: "¿Cuál de estas acciones aumenta tu patrimonio?",
    correct: "Ahorrar parte de lo que cobras por un trabajo freelance",
    wrong: [
      "Pagar una deuda con dinero de tu ahorro",
      "Comprar una consola a crédito",
    ],
    explanation:
      "Guardar dinero nuevo lo sube. Pagar deuda con ahorro solo mueve dinero: bajan lo que tienes y lo que debes por igual.",
    module: 5,
  },
  {
    id: "quick-11",
    prompt:
      "Te llaman «del banco» y te piden el código que acaba de llegarte por SMS. ¿Qué haces?",
    correct: "Cuelgo y llamo al número de mi tarjeta",
    wrong: [
      "Se lo doy si saben mi nombre y mi saldo",
      "Les doy solo la mitad del código",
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
    wrong: ["US$24", "US$60"],
    explanation:
      "US$240 ÷ 6 = US$40. Partir la meta en cuotas mensuales la vuelve alcanzable.",
    module: 7,
  },
  {
    id: "quick-13",
    prompt: "¿Qué hace más probable que cumplas tu meta de ahorro?",
    correct: "Programar una transferencia automática el día que cobras",
    wrong: [
      "Ahorrar lo que sobre a fin de mes",
      "Dejar el ahorro en la misma cuenta de tus gastos",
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
    wrong: ["US$300", "US$600"],
    explanation:
      "3 × US$300 = US$900. Muchas guías sugieren de 3 a 6 meses de gastos esenciales, en un lugar de fácil acceso.",
    module: 8,
  },
  {
    id: "quick-15",
    prompt:
      "Inviertes US$100 al 10 % anual compuesto. ¿Cuánto tienes al terminar el segundo año?",
    correct: "US$121",
    wrong: ["US$120", "US$110"],
    explanation:
      "Año 1: US$110. Año 2: 10 % sobre US$110 = US$11 más. Total US$121: el interés también gana interés.",
    module: 9,
  },
  {
    id: "quick-16",
    prompt:
      "Envías US$200 a tu familia. La app cobra US$5 de comisión y usa un tipo de cambio 3 % peor que el de referencia. ¿Qué te cuesta más?",
    correct: "El tipo de cambio",
    wrong: ["La comisión de US$5", "Cuestan exactamente lo mismo"],
    explanation:
      "Un 3 % sobre unos US$200 son casi US$6, más que la comisión visible. Compara siempre cuánto recibe tu familia al final.",
    module: 10,
  },
  {
    id: "quick-17",
    prompt:
      "Cada viernes pides comida por app y gastas US$12. ¿Cuánto suma ese hábito en un año?",
    correct: "US$624",
    wrong: ["US$144", "US$480"],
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
    explanation:
      "US$60 ÷ 12 = US$5. Así el gasto anual no te toma por sorpresa.",
    module: 12,
  },
  {
    id: "quick-19",
    prompt:
      "¿Qué riesgo tiene guardar tus ahorros en una stablecoin dentro de una plataforma?",
    correct: "Que el emisor o la plataforma fallen y pierdas el acceso",
    wrong: [
      "Ninguno: siempre vale exactamente US$1",
      "Solo el de olvidar tu contraseña",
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
    explanation:
      "Los bonos nuevos pagan más, así que el tuyo debe bajar de precio para seguir siendo atractivo.",
    module: 16,
  },
  {
    id: "quick-23",
    prompt:
      "¿Qué ofrece un ETF de un índice amplio frente a comprar una sola acción?",
    correct: "Más diversificación en una sola compra",
    wrong: ["Ganancia garantizada", "Cero riesgo de pérdidas"],
    explanation:
      "Reparte tu dinero entre muchas empresas. Baja el riesgo de una sola, pero puede caer si cae el mercado.",
    module: 17,
  },
  {
    id: "quick-24",
    prompt:
      "La inflación del año fue 5 % y tu cuenta te pagó 2 %. ¿Cuál fue tu rendimiento real, aproximadamente?",
    correct: "Cerca de −3 %",
    wrong: ["+2 %", "+7 %"],
    explanation:
      "Aproximadamente 2 % − 5 % = −3 %. Tu dinero creció, pero ahora compra menos que antes.",
    module: 18,
  },
  {
    id: "quick-25",
    prompt:
      "Lees: «Empresa Lumo anuncia ganancias récord». ¿Qué es lo más sensato?",
    correct: "Informarte más: el precio quizá ya refleja la noticia",
    wrong: ["Comprar ya, antes que los demás", "Vender todo lo que tienes"],
    explanation:
      "Cuando tú lees la noticia, el mercado ya la conoce. Úsala para investigar, no como orden de compra.",
    module: 19,
  },
  {
    id: "quick-26",
    prompt: "Antes de tu primera inversión, ¿qué conviene tener resuelto?",
    correct: "Un fondo de emergencia y las deudas caras bajo control",
    wrong: [
      "Un dato de un amigo sobre qué va a subir",
      "La app con más notificaciones",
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
    explanation:
      "El dado no tiene memoria. Creer que «ya toca» o que «está en racha» es la falacia del jugador.",
    module: 22,
  },
  {
    id: "quick-29",
    prompt: "¿Cuál de estas carteras está más diversificada?",
    correct: "Un fondo de acciones de muchos países, bonos y algo de efectivo",
    wrong: [
      "Tres acciones de empresas tecnológicas",
      "Cinco criptomonedas distintas",
    ],
    explanation:
      "Mezcla activos que no se mueven igual. Tres empresas del mismo sector o cinco criptos suelen caer juntas.",
    module: 23,
  },
  {
    id: "quick-30",
    prompt:
      "Tu meta cambió: necesitarás tu dinero en 6 meses, no en 5 años. ¿Qué ajuste tiene más sentido?",
    correct: "Pasarlo a opciones de menor riesgo y fácil acceso",
    wrong: ["Arriesgar más para llegar más rápido", "No cambiar nada"],
    explanation:
      "Con poco plazo no hay tiempo para recuperarse de una caída. Cuando la meta se acerca, se prioriza proteger el dinero.",
    module: 24,
  },
];
