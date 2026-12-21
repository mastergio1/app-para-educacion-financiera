/**
 * Banco de contenido de los formatos de juego de Rubicon:
 * «¿Estafa o no?», «¿Mito o realidad?» y las preguntas rápidas del Cofre semanal.
 *
 * Español neutro, nombres y entidades ficticias. Contenido educativo: no es una
 * recomendación de inversión.
 *
 * Plantillas (las reemplaza fill() en locale.ts según el país):
 * - {L:n}: importe de referencia en US$ que se muestra en moneda local.
 * - {USD:n}: importe que siempre se muestra en dólares.
 * - {PAGO}, {SUPERVISOR}, {REGULADOR}, {BONO} y {COSTO}: nombres locales del pago
 *   instantáneo, de a quién reportar fraudes, del regulador de valores, del pago
 *   extra de diciembre y de la tasa de costo total de un crédito.
 * No escribas importes literales («US$1.404»): en algunos países se leen como decimales.
 * Evita poner artículos o «a» justo antes de una plantilla de nombre (el género cambia).
 *
 * Criterios para no regalar la respuesta:
 * - En «¿Estafa o no?», el remitente nunca delata si es legítimo (se puede falsificar)
 *   y el contexto que hace falta va en una línea «Contexto: …», escrita igual en
 *   estafas y en mensajes seguros. Hay mensajes seguros con enlaces.
 * - En «¿Mito o realidad?», hay realidades con palabras absolutas y mitos con
 *   palabras prudentes, para que el tono no indique la respuesta.
 * - En las preguntas rápidas, la opción correcta es la más corta, la del medio o la
 *   más larga en partes parecidas.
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
      "Compra aprobada: {L:11} en Comidas Lía con tu tarjeta terminada en 4821. Si no la reconoces, llama al número que está al reverso de tu tarjeta.",
    scam: false,
    clue: "Solo informa, no trae enlace y te remite al número de tu tarjeta.",
    explanation:
      "Una alerta segura informa y te deja llamar tú por un canal que ya conoces. Ojo: el remitente se puede falsificar; nunca llames a un número del mensaje.",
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
      "Nadie del banco pide ese código, y el número en pantalla se falsifica. Cuelga. Si caíste, avisa a tu banco y repórtalo ante {SUPERVISOR}.",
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
      "Hola, soy Sofía, cambié de número. Estoy en apuros: ¿me mandas {L:150} por {PAGO} ya? Mañana te devuelvo, no me llames que no puedo hablar.",
    scam: true,
    clue: "Número nuevo, urgencia y te pide que no llames.",
    explanation:
      "Es el clásico «familiar en apuros»: llama al número de siempre de Sofía. Si ya pagaste, avisa a tu banco y repórtalo ante {SUPERVISOR}.",
    module: 6,
  },
  {
    id: "scam-06",
    channel: "Correo",
    from: "StreamPlus",
    message:
      "Contexto: pagas StreamPlus cada mes desde streamplus.com. Recibo: renovamos tu plan mensual por {L:9}. Ves el detalle en streamplus.com/cuenta o en la app. No necesitas hacer nada.",
    scam: false,
    clue: "Recibo esperado, enlace al dominio de siempre y no te pide nada.",
    explanation:
      "El enlace va al dominio oficial, sin guiones ni palabras añadidas, y no pide datos. Para ir a lo seguro, abre tú la app en vez de tocar el enlace.",
    module: 6,
  },
  {
    id: "scam-07",
    channel: "Correo",
    from: "TiendaYa",
    message:
      "¡Ganaste un teléfono nuevo en nuestro sorteo de aniversario! Para enviártelo solo debes pagar {L:12} de envío con tu tarjeta en tiendaya-ganadores.net.",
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
      "Contexto: anoche dividiste la cuenta de una pizza con Carla. «Ya te mandé los {L:12} de la pizza por {PAGO}. Revísalo cuando puedas.»",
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
      "Contexto: publicaste tu currículum en una bolsa de empleo. «Trabaja desde casa: {L:300} semanales calificando productos. Solo paga {L:25} por tu kit de inscripción y empieza hoy.»",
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
      "Contexto: un primo te agregó a un grupo. «Inversión garantizada: 20 % semanal. Entra con {L:100} y trae a 3 amigos para subir de nivel.»",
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
      "Contexto: vendes tu bicicleta en Mercado Vecino por {L:200}. «Te pagué {L:250} por {PAGO}, me equivoqué. Te mando la captura: devuélveme los {L:50} de diferencia a esta cuenta, por favor.»",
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
      "Contexto: vendes tu bicicleta en Mercado Vecino por {L:200}. «Hola, me interesa. ¿Nos vemos en un lugar público y te pago por {PAGO} al recibirla?»",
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
      "El soporte real nunca pide tu clave por privado. Si la diste, cámbiala, avisa a tu banco y repórtalo ante {SUPERVISOR}.",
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
      "Contexto: tu plan de teléfono cuesta {L:15} al mes. Tu factura del mes por {L:15} ya está disponible en la app. Recuerda: nunca te pediremos claves por SMS.",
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
      "Contexto: en Café Brisa, el cartel de la caja dice «Paga a Café Brisa S.A.». Escaneas el QR pegado en tu mesa y tu app muestra: «Pagar {L:9} a Juan P.».",
    scam: true,
    clue: "El QR cobra a otra persona, no a la que indica el cartel de la caja.",
    explanation:
      "Hay quien pega su propio QR encima del original. Antes de confirmar, compara el destinatario con el cartel y, si dudas, pregunta en caja.",
    module: 6,
  },
  {
    id: "scam-20",
    channel: "Correo",
    from: "Banco Horizonte",
    message:
      "Contexto: la web de tu banco es bancohorizonte.com. Actualizamos el contrato de tu tarjeta. Puedes leerlo en bancohorizonte.com/contratos o en tu app. No necesitas hacer nada.",
    scam: false,
    clue: "Enlace al dominio exacto del banco, sin urgencia y sin pedir datos.",
    explanation:
      "Revisa que la dirección sea exactamente la del banco, sin letras ni palabras de más, y que no pida claves. Si dudas, escríbela tú o abre la app.",
    module: 6,
  },
  {
    id: "scam-21",
    channel: "Correo",
    from: "StreamPlus",
    message:
      "Contexto: pagas StreamPlus cada mes desde streamplus.com. No pudimos cobrar tu suscripción. Actualiza tu tarjeta en 24 horas o perderás tu cuenta: streamplus-pagos.co/actualizar",
    scam: true,
    clue: "Te apura con 24 horas y el enlace no es streamplus.com.",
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
      "Contexto: esperas un paquete de una compra por internet. Tu paquete está retenido. Paga {L:2} de tasa de reenvío aquí: reparto-express-entregas.info",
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
      "Compra de {L:480} en ElectroMax. Si no la reconoces, llama ya al 0800-555-0199.",
    scam: true,
    clue: "Te da su propio número en vez del de tu tarjeta.",
    explanation:
      "Llamarías a los estafadores. Usa solo el número de tu tarjeta o de la app. Si llamaste, avisa a tu banco y repórtalo ante {SUPERVISOR}.",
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
      "Parte de ese saldo ya tiene dueño: el pago de la vivienda de la próxima semana o un cargo pendiente. Primero resta lo comprometido.",
    module: 2,
  },
  {
    id: "myth-03",
    statement:
      "Las suscripciones baratas nunca llegan a pesar de verdad en tu presupuesto.",
    truth: false,
    explanation:
      "Cuatro suscripciones de {L:8} son {L:32} al mes y {L:384} al año. Lo pequeño y repetido pesa más de lo que parece.",
    module: 3,
  },
  {
    id: "myth-04",
    statement:
      "Pagar al menos el mínimo de la tarjeta de crédito normalmente te libra de pagar intereses ese mes.",
    truth: false,
    explanation:
      "El mínimo solo evita el cargo por atraso. Lo pendiente genera intereses, y muchas tarjetas, si no pagas el total, los cobran sobre el saldo completo.",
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
      "Si tienes {L:900} entre cuenta y ahorro y debes {L:300} en la tarjeta, tu patrimonio es {L:600}.",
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
      "Si solo puedes ahorrar {L:5} a la semana, probablemente convenga esperar a ganar más para empezar.",
    truth: false,
    explanation:
      "{L:5} a la semana son {L:260} al año. Al principio importa más el hábito que el monto; el monto puede crecer después.",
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
      "{L:100} al 10 % anual: {L:110} el primer año y {L:121} el segundo. Ese {L:1} extra es interés sobre interés.",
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
      "Tienes {L:20} en efectivo, {L:75} en la cuenta y {L:10} en una billetera digital. ¿Cuánto dinero tienes en total?",
    correct: "{L:105}",
    wrong: ["{L:95}", "{L:85}"],
    whyWrong: [
      "Olvidaste sumar los {L:10} de la billetera digital: también son tu dinero.",
      "Dejaste fuera los {L:20} en efectivo; el dinero en mano también cuenta.",
    ],
    explanation:
      "{L:20} + {L:75} + {L:10} = {L:105}. Saber dónde está cada parte te ayuda a no olvidar ninguna.",
    module: 1,
  },
  {
    id: "quick-02",
    prompt:
      "Tu app muestra {L:110}, pero todavía no descuenta una compra de {L:15} que hiciste ayer. ¿Cuánto tienes disponible de verdad?",
    correct: "{L:95}",
    wrong: ["{L:110}", "{L:125}"],
    whyWrong: [
      "Es lo que muestra la app, pero esos {L:15} ya los gastaste aunque no aparezcan.",
      "Sumaste la compra en vez de restarla: gastar te deja con menos, no con más.",
    ],
    explanation:
      "Esa compra ya está gastada aunque la app aún no la reste: {L:110} − {L:15} = {L:95}.",
    module: 1,
  },
  {
    id: "quick-03",
    prompt:
      "Cobras {L:1200} y el pago de tu vivienda, de {L:450}, vence en 5 días. ¿Cuánto te queda para el resto de tus gastos del mes?",
    correct: "{L:750}",
    wrong: ["{L:1200}", "{L:1650}"],
    whyWrong: [
      "La vivienda vence pronto: esos {L:450} ya tienen dueño aunque sigan en tu cuenta.",
      "Sumaste el pago de la vivienda; es dinero que sale, no dinero que entra.",
    ],
    explanation:
      "Los {L:450} de la vivienda ya tienen dueño aunque sigan en tu cuenta. Lo libre es {L:1200} − {L:450} = {L:750}.",
    module: 2,
  },
  {
    id: "quick-04",
    prompt:
      "Haces entregas por app y ganaste {L:60}, {L:110} y {L:85} las últimas tres semanas. ¿Con qué monto semanal conviene cubrir tus gastos fijos?",
    correct: "{L:60}, la semana más baja",
    wrong: ["{L:110}, la mejor semana", "{L:85}, el de la semana más reciente"],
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
      "Pagas música por {L:6}, almacenamiento en la nube por {L:3} y dos servicios de video de {L:9} cada uno. ¿Cuánto pagas al año?",
    correct: "{L:324}",
    wrong: ["{L:27}", "{L:1404}"],
    whyWrong: [
      "{L:27} es lo que pagas al mes; la pregunta es por el año entero.",
      "Multiplicaste por 52 semanas, pero son cobros mensuales: se multiplica por 12.",
    ],
    explanation:
      "{L:6} + {L:3} + {L:9} + {L:9} = {L:27} al mes, y por 12 meses son {L:324}. Las suscripciones hormiga suman.",
    module: 3,
  },
  {
    id: "quick-06",
    prompt:
      "Ganas {L:450} al mes. Con la regla 50/30/20, ¿cuánto iría a ahorro y pago de deudas?",
    correct: "{L:90}",
    wrong: ["{L:135}", "{L:225}"],
    whyWrong: [
      "{L:135} es el 30 %, la parte que la regla deja para gustos y deseos.",
      "{L:225} es el 50 %, la parte que la regla reserva para necesidades.",
    ],
    explanation:
      "El 20 % de {L:450} es {L:90}. La regla 50/30/20 es un punto de partida: ajústala a tu realidad.",
    module: 3,
  },
  {
    id: "quick-07",
    prompt:
      "Debes {L:500} en la tarjeta y pagas solo el mínimo. ¿Qué pasa con la deuda?",
    correct: "Genera intereses, quizá sobre el saldo completo",
    wrong: [
      "Queda congelada sin intereses hasta que pagues",
      "El banco perdona el resto al mes siguiente",
    ],
    whyWrong: [
      "Nada se congela: el banco cobra intereses sobre lo que no pagaste, o sobre todo el saldo.",
      "Una deuda no se perdona sola; si no la pagas, crece con intereses y cargos.",
    ],
    explanation:
      "El mínimo evita el atraso, no los intereses. Y si no pagas el total, muchas tarjetas quitan el periodo sin intereses y cobran sobre el saldo completo.",
    module: 4,
  },
  {
    id: "quick-08",
    prompt:
      "Un teléfono cuesta {L:300} de contado o 6 cuotas «sin interés» de {L:55}. ¿Cuánto pagas de más en cuotas?",
    correct: "{L:30}",
    wrong: ["{L:0}", "{L:330}"],
    whyWrong: [
      "«Sin interés» no significa sin costo: suma las 6 cuotas y compara con el contado.",
      "{L:330} es el total en cuotas; lo que pagas de más es la diferencia con el contado.",
    ],
    explanation:
      "6 × {L:55} = {L:330}: pagas {L:30} más, aunque digan «sin interés». Las cuotas solo ganan si la inflación supera el 3 % mensual (unos 18 % en 6 meses).",
    module: 4,
  },
  {
    id: "quick-09",
    prompt:
      "Tienes {L:1100} entre cuenta y ahorros, y debes {L:250} en la tarjeta. ¿Cuál es tu patrimonio?",
    correct: "{L:850}",
    wrong: ["{L:1100}", "{L:1350}"],
    whyWrong: [
      "Eso es solo lo que tienes; falta restar los {L:250} que debes.",
      "Sumaste la deuda: lo que debes se resta de lo que tienes, no se suma.",
    ],
    explanation:
      "Patrimonio = lo que tienes − lo que debes. {L:1100} − {L:250} = {L:850}.",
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
      "Guardar dinero nuevo lo sube. Pagar deuda con ahorro baja igual lo que tienes y lo que debes. La consola a crédito suma deuda y un bien que se deprecia.",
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
      "Quieres juntar {L:600} para un curso dentro de 6 meses. ¿Cuánto apartas cada mes?",
    correct: "{L:100}",
    wrong: ["{L:60}", "{L:3600}"],
    whyWrong: [
      "Dividiste entre 10; la meta se reparte entre los 6 meses que tienes.",
      "Multiplicaste en vez de dividir: la meta total se reparte entre los meses.",
    ],
    explanation:
      "{L:600} ÷ 6 = {L:100}. Partir la meta en cuotas mensuales la vuelve alcanzable.",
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
      "Tus gastos esenciales son {L:350} al mes. ¿De cuánto sería un fondo de emergencia de 3 meses?",
    correct: "{L:1050}",
    wrong: ["{L:350}", "{L:700}"],
    whyWrong: [
      "{L:350} cubre solo un mes de gastos esenciales; la meta era de 3.",
      "{L:700} alcanza para 2 meses; te falta uno para llegar a 3.",
    ],
    explanation:
      "3 × {L:350} = {L:1050}. Muchas guías sugieren de 3 a 6 meses de gastos esenciales, en un lugar de fácil acceso.",
    module: 8,
  },
  {
    id: "quick-15",
    prompt:
      "Inviertes {L:200} al 5 % anual compuesto. ¿Cuánto tienes al terminar el segundo año?",
    correct: "{L:220.5}",
    wrong: ["{L:220}", "{L:210}"],
    whyWrong: [
      "Eso es interés simple: el segundo año también ganas sobre los {L:10} del primero.",
      "{L:210} es lo que tienes al terminar el primer año, no el segundo.",
    ],
    explanation:
      "Año 1: {L:210}. Año 2: 5 % de {L:210} = {L:10.5}. Total {L:220.5}.",
    module: 9,
  },
  {
    id: "quick-16",
    prompt:
      "Envías {USD:200} a tu familia. La app cobra {USD:5} de comisión y cambia el resto a un tipo 3 % peor que el de referencia. ¿Qué te cuesta más?",
    correct: "El tipo de cambio",
    wrong: ["La comisión de {USD:5}", "Cuestan exactamente lo mismo"],
    whyWrong: [
      "La comisión se ve más, pero el tipo de cambio peor te cuesta {USD:5.85}.",
      "3 % de {USD:195} ≈ {USD:5.85}: algo más que los {USD:5} de comisión.",
    ],
    explanation:
      "3 % de {USD:195} ≈ {USD:5.85}, más que la comisión visible de {USD:5}. Compara siempre cuánto recibe tu familia al final.",
    module: 10,
  },
  {
    id: "quick-17",
    prompt:
      "Cada viernes pides comida por app y gastas {L:12}. ¿Cuánto suma ese hábito en un año?",
    correct: "{L:624}",
    wrong: ["{L:48}", "{L:4380}"],
    whyWrong: [
      "{L:48} es solo un mes (4 viernes); un año tiene unos 52 viernes.",
      "Multiplicaste por 365 días, pero solo pides los viernes: unas 52 veces al año.",
    ],
    explanation:
      "52 viernes × {L:12} = {L:624}. Pedir comida no es pecado: solo vale saber cuánto cuesta el hábito.",
    module: 11,
  },
  {
    id: "quick-18",
    prompt:
      "Pagas {L:90} una vez al año para renovar documentos. ¿Cuánto conviene apartar cada mes?",
    correct: "{L:7.5}",
    wrong: ["{L:9}", "{L:15}"],
    whyWrong: [
      "Dividiste entre 10, pero el año tiene 12 meses para repartir el gasto.",
      "Dividiste entre 6: con {L:15} al mes juntarías el doble de lo que necesitas.",
    ],
    explanation:
      "{L:90} ÷ 12 = {L:7.5}. Así el gasto anual no te toma por sorpresa.",
    module: 12,
  },
  {
    id: "quick-19",
    prompt:
      "¿Qué riesgo tiene guardar tus ahorros en una stablecoin dentro de una plataforma?",
    correct: "Que el emisor o la plataforma fallen",
    wrong: [
      "Ninguno, porque siempre vale exactamente {USD:1}",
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
      "Un fondo rinde 9 % al año antes de comisiones y cobra 1,5 % anual. ¿Cuánto rinde para ti, aproximadamente?",
    correct: "7,5 %",
    wrong: ["9 %", "10,5 %"],
    whyWrong: [
      "9 % es antes de comisiones; la comisión se paga de esa ganancia.",
      "La comisión se resta, no se suma: es un costo para ti, no un premio.",
    ],
    explanation:
      "La comisión se resta de lo que ganas: 9 % − 1,5 % ≈ 7,5 %. Lo que ganas no siempre es lo que te queda.",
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
    correct: "Suele bajar de precio",
    wrong: ["Sube con las tasas", "No cambia nunca"],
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
    correct: "Diversificación con una sola compra",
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
      "La inflación del año fue 10,5 % y tu cuenta te pagó 2,5 %. ¿Cuál fue tu rendimiento real, aproximadamente?",
    correct: "Cerca de −8 %",
    wrong: ["Cerca de +2,5 %", "Cerca de +13 %"],
    whyWrong: [
      "+2,5 % es lo que pagó la cuenta; falta restarle la inflación del 10,5 %.",
      "Sumaste la inflación, pero hay que restarla: reduce lo que puedes comprar.",
    ],
    explanation:
      "Aproximadamente 2,5 % − 10,5 % = −8 %. Tu dinero creció, pero ahora compra menos que antes.",
    module: 18,
  },
  {
    id: "quick-25",
    prompt:
      "Lees: «Empresa Lumo anuncia ganancias récord». ¿Qué es lo más sensato?",
    correct: "Investigar más antes de decidir",
    wrong: [
      "Comprar ya, antes que el resto",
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
      "Un dato de un amigo sobre qué va a subir",
      "La app con más notificaciones",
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
    correct: "1 de 6, igual que en cada tiro",
    wrong: [
      "Menos de 1 de 6, porque ya salió mucho",
      "Más de 1 de 6, porque va en racha",
    ],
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
    prompt: "¿Cuál de estas combinaciones de inversiones está más diversificada?",
    correct: "Acciones de muchos países, bonos y efectivo",
    wrong: ["Tres acciones tecnológicas grandes", "Cinco criptomonedas distintas"],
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
    correct: "Pasarlo a opciones de menor riesgo y fácil acceso",
    wrong: [
      "Arriesgar más para llegar más rápido a la meta",
      "No cambiar nada, porque el plan ya funcionaba",
    ],
    whyWrong: [
      "Con 6 meses no hay tiempo de recuperarte si cae justo antes de que lo necesites.",
      "Que funcionara a 5 años no sirve a 6 meses: si cae justo antes, no habrá tiempo de recuperarlo.",
    ],
    explanation:
      "Con poco plazo no hay tiempo para recuperarse de una caída. Cuando la meta se acerca, se prioriza proteger el dinero.",
    module: 24,
  },
  {
    id: "quick-31",
    prompt:
      "Recibes {L:600} de {BONO}. Debes {L:400} en una tarjeta al 60 % anual y no tienes fondo de emergencia. ¿Qué reparto tiene más sentido?",
    correct: "Pagar la tarjeta, empezar tu fondo y guardar algo para gustos",
    wrong: [
      "Todo en regalos y salidas de fin de año",
      "Todo a una inversión y seguir pagando solo el mínimo de la tarjeta",
    ],
    whyWrong: [
      "Si todo se va en gastos, la deuda al 60 % sigue creciendo en enero.",
      "Ninguna inversión segura rinde 60 % al año, y eso es lo que te cobra la tarjeta.",
    ],
    explanation:
      "Pagar una deuda al 60 % equivale a ganar 60 % seguro. Con lo que sobra, empieza tu fondo y date un gusto planeado.",
    module: 3,
  },
  {
    id: "quick-32",
    prompt:
      "Cobras {L:800} de {BONO} en diciembre y sabes que en enero llegan gastos fuertes: impuestos, un seguro y la matrícula de un curso. ¿Qué conviene hacer?",
    correct: "Apartar ya una parte para enero",
    wrong: [
      "Gastarlo en diciembre y ver en enero cómo se resuelve",
      "Pagar enero con la tarjeta y saldarla poco a poco",
    ],
    whyWrong: [
      "Los gastos de enero llegan igual, y sin dinero apartado terminas en deuda cara.",
      "Financiar con tarjeta gastos que ya conocías te hace pagar intereses evitables.",
    ],
    explanation:
      "Un pago extra es buen momento para cubrir gastos que ya sabes que vienen. Separarlo antes de gastar evita empezar el año con deudas.",
    module: 3,
  },
  {
    id: "quick-33",
    prompt:
      "Dos préstamos cobran la misma tasa de interés mensual, pero uno suma comisiones y un seguro obligatorio. ¿Qué comparas para elegir?",
    correct: "Comparar {COSTO}",
    wrong: ["Comparar la tasa mensual", "Comparar solo la cuota"],
    whyWrong: [
      "La tasa mensual es igual en los dos: no muestra las comisiones ni el seguro.",
      "Una cuota baja puede esconder más meses o cargos; mira el costo total.",
    ],
    explanation:
      "Solo con {COSTO} ves intereses, comisiones y seguros juntos en una cifra. Si la tasa es igual, el préstamo con cargos sale más caro.",
    module: 4,
  },
];
