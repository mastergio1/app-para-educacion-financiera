import type { PulseIssue } from "./pulsePolicy";

export const drafts: readonly PulseIssue[] = [
  {
    kind: "diaria",
    editionDate: "2026-12-07",
    verifiedOn: "2026-12-07",
    approval: null,
    id: "empleo",
    topic: "Empleo · Estados Unidos",
    headline: "Dos encuestas para leer el empleo de noviembre",
    lead: "La oficina de estadísticas laborales estadounidense describió poco cambio en noviembre. Para entender el titular conviene mirar a quién le preguntó cada encuesta.",
    source: {
      publisher: "Bureau of Labor Statistics (BLS)",
      title: "The Employment Situation — November 2026",
      url: "https://www.bls.gov/news.release/archives/empsit_12042026.htm",
      date: "2026-12-04",
      locator:
        "Primer párrafo y apartados Household Survey Data y Establishment Survey Data.",
      usage:
        "Cifras puntuales atribuidas y redacción propia. El documento original se consulta en la fuente.",
    },
    facts: [
      {
        id: "nominas",
        origin: "primario",
        entity: "Estados Unidos",
        period: "Noviembre frente a octubre de 2026",
        metric: "Variación del empleo en nóminas no agrícolas",
        value: "−6.000",
        unit: "puestos",
      },
      {
        id: "desempleo",
        origin: "primario",
        entity: "Estados Unidos",
        period: "Noviembre de 2026",
        metric: "Tasa de desempleo",
        value: "4,0",
        unit: "% de la fuerza laboral",
      },
    ],
    analysis: [
      "La encuesta a establecimientos cuenta puestos en nómina. La encuesta a hogares permite estimar qué proporción de la fuerza laboral está desempleada. Una persona con dos empleos puede ocupar dos puestos y seguir siendo una sola persona en la encuesta de hogares.",
    ],
    limit:
      "Estos resultados describen a Estados Unidos. Para responder una pregunta sobre empleo en Venezuela haría falta una medición local con su propia población y período.",
    exercise: {
      prompt:
        "¿Qué cifra responde a la pregunta «qué parte de la fuerza laboral estaba desempleada»?",
      options: [
        "La variación de −6.000 puestos.",
        "La tasa de desempleo del 4,0 %.",
        "La suma de ambos indicadores.",
      ],
      answer: 1,
      explanation:
        "El 4,0 % tiene como denominador la fuerza laboral. Los −6.000 expresan un cambio mensual en el número de puestos.",
    },
    course: "07",
  },
  {
    kind: "diaria",
    editionDate: "2026-12-07",
    verifiedOn: "2026-12-07",
    approval: null,
    id: "tasas",
    topic: "Tasas · Estados Unidos",
    headline: "La Fed mantuvo su tasa de referencia en octubre",
    lead: "El comité de política monetaria dejó el rango objetivo de los fondos federales entre el 3,75 % y el 4,00 %. La decisión tiene fecha y un mercado concreto.",
    source: {
      publisher: "Reserva Federal de Estados Unidos (FOMC)",
      title: "Federal Reserve issues FOMC statement",
      url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm",
      date: "2026-10-28",
      locator:
        "Primera decisión del comunicado de la reunión del 28 de octubre.",
      usage:
        "Cifras puntuales atribuidas y redacción propia. El documento original se consulta en la fuente.",
    },
    facts: [
      {
        id: "rango",
        origin: "primario",
        entity: "Comité Federal de Mercado Abierto",
        period: "Decisión del 28 de octubre de 2026",
        metric: "Rango objetivo de la tasa de fondos federales",
        value: "3,75–4,00",
        unit: "% anual",
      },
    ],
    analysis: [
      "El rango orienta el mercado estadounidense de fondos a un día. Para evaluar una oferta de ahorro en dólares en Venezuela, todavía hay que leer quién se compromete a pagar, cuándo se puede retirar el dinero y qué costos se descuentan.",
    ],
    limit:
      "El comunicado fija el rango de esa reunión. Por sí solo deja abierta la tasa que una persona podría obtener con un producto concreto.",
    exercise: {
      prompt: "¿Qué dato puedes atribuir directamente al comunicado?",
      options: [
        "El interés garantizado de una cuenta personal.",
        "El rendimiento de cualquier bono en dólares.",
        "El rango objetivo que mantuvo el comité.",
      ],
      answer: 2,
      explanation:
        "El sujeto de la decisión es el comité y la variable es la tasa de fondos federales. El rendimiento de una cuenta depende de su contrato.",
    },
    course: "05",
  },
  {
    kind: "diaria",
    editionDate: "2026-12-07",
    verifiedOn: "2026-12-07",
    approval: null,
    id: "remesas",
    topic: "Remesas · América Latina y el Caribe",
    headline: "Qué cuentan las remesas de una región",
    lead: "El Banco Mundial estimó que en 2023 América Latina y el Caribe recibió US$156.000 millones en remesas. Para una familia que organiza sus gastos importa saber cuánto recibirá en su propio envío.",
    source: {
      publisher: "Banco Mundial",
      title: "Remittances Slowed in 2023, Expected to Grow Faster in 2024",
      url: "https://www.worldbank.org/en/news/press-release/2024/06/26/remittances-slowed-in-2023-expected-to-grow-faster-in-2024",
      date: "2024-06-26",
      locator:
        "Apartado regional Latin America and the Caribbean de la nota del 26 de junio.",
      usage:
        "Cifras puntuales atribuidas y redacción propia. El documento original se consulta en la fuente.",
    },
    facts: [
      {
        id: "flujos",
        origin: "primario",
        entity: "América Latina y el Caribe",
        period: "Año 2023",
        metric: "Remesas recibidas, estimación regional",
        value: "156.000",
        unit: "millones de US$",
      },
      {
        id: "variacion",
        origin: "primario",
        entity: "América Latina y el Caribe",
        period: "2023 frente a 2022",
        metric: "Crecimiento de las remesas recibidas",
        value: "7,7",
        unit: "% interanual",
      },
    ],
    analysis: [
      "El crecimiento del total regional reúne muchos envíos y destinos. Una familia puede recibir menos aunque el total crezca. Para hacer su presupuesto necesita la moneda, el importe neto y la fecha en que podrá usar el dinero.",
    ],
    limit:
      "El comunicado reúne varios países. Para conocer el flujo venezolano se necesita la serie de Venezuela y su cobertura.",
    exercise: {
      prompt: "¿Qué describe el crecimiento del 7,7 %?",
      options: [
        "El cambio de las remesas de toda la región frente al año anterior.",
        "El aumento del último envío de cada hogar venezolano.",
        "La comisión de enviar dinero a Venezuela.",
      ],
      answer: 0,
      explanation:
        "El porcentaje compara dos totales anuales de la región. Para calcular una comisión individual harían falta los términos del envío.",
    },
    course: "07",
  },
  {
    kind: "diaria",
    editionDate: "2026-12-07",
    verifiedOn: "2026-12-07",
    approval: null,
    id: "crudo",
    topic: "Petróleo · Venezuela",
    headline: "Un barril producido y un dólar cobrado miden cosas distintas",
    lead: "En su informe de febrero de 2024, la agencia estadounidense de información energética situó la producción venezolana de crudo de 2023 en 742.000 barriles diarios.",
    source: {
      publisher: "U.S. Energy Information Administration (EIA)",
      title: "Country Analysis Brief: Venezuela",
      url: "https://www.eia.gov/international/content/analysis/countries_long/Venezuela/pdf/venezuela_2024.pdf",
      date: "2024-02-08",
      locator:
        "Página numerada 5, sección Petroleum and Other Liquids, antes de la figura 7.",
      usage:
        "Cifras puntuales atribuidas y redacción propia. El documento original se consulta en la fuente.",
    },
    facts: [
      {
        id: "produccion",
        origin: "primario",
        entity: "Venezuela",
        period: "Promedio diario de 2023",
        metric: "Producción de petróleo crudo",
        value: "742.000",
        unit: "barriles por día",
      },
    ],
    analysis: [
      "La producción mide el volumen extraído. Para estimar los ingresos de exportación faltan el volumen efectivamente vendido al exterior y el precio de venta. Para estimar la ganancia también habría que conocer los costos.",
    ],
    limit:
      "El período termina en 2023. Esta cifra histórica por sí sola deja sin resolver la producción de hoy y el precio que se cobró por cada barril.",
    exercise: {
      prompt: "¿Qué magnitud documenta el informe?",
      options: [
        "Los ingresos por exportación.",
        "El volumen de crudo producido por día.",
        "La ganancia neta por barril.",
      ],
      answer: 1,
      explanation:
        "La unidad es barriles por día. Para calcular ingresos por exportaciones hacen falta los barriles vendidos al exterior y su precio.",
    },
    course: "07",
  },
  {
    kind: "dominical",
    editionDate: "2026-12-13",
    verifiedOn: "2026-12-07",
    approval: null,
    id: "mercadolibre",
    topic: "Empresas · América Latina",
    headline: "MercadoLibre, de los ingresos a la ganancia",
    lead: "Una empresa puede registrar miles de millones en ingresos y conservar una fracción como beneficio. El informe anual de MercadoLibre permite seguir ese recorrido en tres renglones del mismo ejercicio.",
    source: {
      publisher: "MercadoLibre, Inc. · archivo público de la SEC",
      title: "Form 10-K, fiscal year ended December 31, 2025",
      url: "https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm",
      date: "2026-02-25",
      locator:
        "Form 10-K, Part II, Items 7 y 8. Estados consolidados de resultados, columna 2025, importes reportados en millones de dólares.",
      usage:
        "Cifras puntuales atribuidas y redacción propia. El documento original se consulta en la fuente.",
    },
    facts: [
      {
        id: "ingresos",
        origin: "primario",
        entity: "MercadoLibre, Inc. y subsidiarias consolidadas",
        period: "Ejercicio terminado el 31 de diciembre de 2025",
        metric: "Ingresos netos e ingresos financieros",
        value: "28.893",
        unit: "millones de US$",
      },
      {
        id: "operativo",
        origin: "primario",
        entity: "MercadoLibre, Inc. y subsidiarias consolidadas",
        period: "Ejercicio terminado el 31 de diciembre de 2025",
        metric: "Resultado operativo",
        value: "3.201",
        unit: "millones de US$",
      },
      {
        id: "neto",
        origin: "primario",
        entity: "MercadoLibre, Inc. y subsidiarias consolidadas",
        period: "Ejercicio terminado el 31 de diciembre de 2025",
        metric: "Ganancia neta",
        value: "1.997",
        unit: "millones de US$",
      },
    ],
    analysis: [
      "MercadoLibre reúne comercio electrónico y servicios financieros. Por eso el primer renglón combina ingresos netos e ingresos financieros. El valor de todas las compras efectuadas en su plataforma respondería a otra pregunta.",
      "Al pasar al resultado operativo ya se han descontado costos y gastos de operación. La distancia entre los dos primeros renglones invita a examinar el costo de prestar los servicios y los gastos de operar la plataforma.",
      "La ganancia neta incorpora además partidas posteriores al resultado operativo, entre ellas los impuestos. Para evaluar cuánto efectivo generó el negocio durante el año, el siguiente documento que conviene leer es el estado de flujos de efectivo.",
    ],
    limit:
      "Los importes corresponden a todo el grupo y al ejercicio 2025. Para estimar el resultado de un país o el rendimiento obtenido por un accionista harían falta datos adicionales.",
    exercise: {
      prompt:
        "¿Qué cifra usarías para responder cuánto ganó el grupo en todo 2025 después de considerar los impuestos?",
      options: [
        "US$28.893 millones de ingresos netos e ingresos financieros.",
        "US$3.201 millones de resultado operativo.",
        "US$1.997 millones de ganancia neta.",
      ],
      answer: 2,
      explanation:
        "La ganancia neta incorpora los rubros posteriores al resultado operativo. Los tres renglones se refieren al mismo ejercicio y utilizan la misma unidad.",
    },
    course: "05",
  },
];
