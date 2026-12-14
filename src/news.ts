import { caseMoney } from "./localMoney.ts";
import type { ModuleMoney } from "./localMoney.ts";
export const archiveSources = [
  {
    publisher: "Oficina de Estadísticas Laborales de EE. UU. (BLS)",
    date: "2024-09-11",
    title: "El índice de precios de agosto",
    text: "El índice general de precios al consumidor urbano (IPC-U) de Estados Unidos subió un 2,5 % en los doce meses terminados en agosto de 2024, sin ajuste estacional.",
    linkLabel: "Consultar el informe del BLS",
    url: "https://www.bls.gov/news.release/archives/cpi_09112024.htm",
  },
  {
    publisher: "Comité Federal de Mercado Abierto de EE. UU. (FOMC)",
    date: "2024-09-18",
    title: "La decisión sobre las tasas",
    text: "El comité de la Reserva Federal redujo en medio punto porcentual el rango objetivo de la tasa de fondos federales. El nuevo rango quedó entre el 4,75 % y el 5,00 %.",
    linkLabel: "Consultar el comunicado de la Fed",
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm",
  },
] as const;

export const claimKinds = {
  fact: "Dato documentado",
  view: "Interpretación atribuida",
  unsupported: "Conclusión sin demostrar",
};
export const practiceClaims = [
  {
    text: "El 18 de septiembre el comité redujo el rango objetivo en medio punto porcentual.",
    kind: "fact",
    explanation:
      "El comunicado de ese día especifica la decisión, su magnitud y el nuevo rango. Se puede verificar cada elemento en el documento.",
  },
  {
    text: "A juicio del comité, los riesgos para sus objetivos de empleo e inflación estaban aproximadamente equilibrados.",
    kind: "view",
    explanation:
      "El comunicado atribuye esa valoración al comité. Puedes verificar que la expresó y distinguirla de una magnitud medida, como la variación del IPC.",
  },
  {
    text: "El recorte del 18 de septiembre explica la variación de precios medida hasta agosto.",
    kind: "unsupported",
    explanation:
      "El periodo del IPC termina en agosto e incluso su publicación precede al recorte. Ese dato no puede medir un efecto de la decisión posterior.",
  },
] as const;

interface SourceNote {
  title: string;
  date: string;
  text: string;
}
interface ReadingQuestion {
  options: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
}
export interface NewsStory {
  title: string;
  perspective: string;
  sources: readonly [SourceNote, SourceNote];
  questions: readonly [ReadingQuestion, ReadingQuestion, ReadingQuestion];
}
export const questionLabels = [
  "¿Qué hecho puedes sostener con los documentos?",
  "¿Qué aporta la segunda fuente?",
  "¿Qué falta comprobar para evaluar la interpretación?",
] as const;

/**
 * El caso del pasaje está escrito en bolívares (Bs 20 y Bs 25, con la tasa base
 * de Bs 50 por US$) y se muestra en la moneda del país elegido.
 */
export function fareStory(m: ModuleMoney): NewsStory {
  const amounts = [20, 25];
  // Si alguna tarifa no es redonda en la moneda local, ambas llevan decimales.
  const fare = amounts.every((n) => m.bs(n) !== m.bsFull(n)) ? m.bs : m.bsFull;
  const [now, before] = amounts.map(fare);
  return {
    title: "El precio del pasaje",
    perspective:
      "Una vecina cree que la nueva tarifa hará que más personas usen el autobús los lunes.",
    sources: [
      {
        title: "Acta de la cooperativa de transporte",
        date: "2026-12-01",
        text:
          "La cooperativa aprobó un pasaje de " +
          now +
          " para la ruta del mercado a partir del 7 de diciembre. La tarifa anterior era de " +
          before +
          ".",
      },
      {
        title: "Registro de la taquilla del mercado",
        date: "2026-12-07",
        text:
          "Una taquillera anotó el importe de los primeros diez boletos vendidos ese lunes. Los diez se cobraron a " +
          now +
          ". La hoja no registra el total diario de viajeros.",
      },
    ],
    questions: [
      {
        options: [
          "La ruta llevó más viajeros ese lunes.",
          "Los diez boletos observados costaron " + now + " cada uno.",
          "Todos los pasajes del municipio bajaron a " + now + ".",
        ],
        correct: 1,
        explanation:
          "La observación cubre diez boletos de una ruta. El pronóstico de la vecina se refiere al número total de pasajeros.",
      },
      {
        options: [
          "Mide la asistencia de un día completo.",
          "Copia el texto del acta.",
          "Documenta lo cobrado en diez ventas.",
        ],
        correct: 2,
        explanation:
          "La hoja de taquilla aporta una observación de ventas reales dentro del caso, distinta del acuerdo de la cooperativa.",
      },
      {
        options: [
          "Comparar viajeros de lunes equivalentes y revisar otros cambios en la ruta.",
          "Consultar otra vez el precio de uno de los diez boletos.",
          "Contar cuántas personas comparten la opinión.",
        ],
        correct: 0,
        explanation:
          "Para estudiar el posible cambio de uso hacen falta conteos comparables y contexto sobre horarios, capacidad y otras causas.",
      },
    ],
  };
}
export const diagnoseStory: NewsStory = fareStory(caseMoney);
export const challengeStories: readonly NewsStory[] = [
  {
    title: "Más sacos de cacao en noviembre",
    perspective:
      "La vocera de la cooperativa interpreta el aumento de despachos como una señal de que el negocio dejó más ganancia.",
    sources: [
      {
        title: "Libro de despachos de la cooperativa",
        date: "2026-12-02",
        text: "El almacén registró 80 sacos de cacao despachados en octubre y 100 en noviembre de 2026. Cada saco pesaba 50 kg.",
      },
      {
        title: "Boletín de la asociación de vecinos",
        date: "2026-12-03",
        text: "El boletín publicó los mismos conteos y señaló que los tomó del libro de la cooperativa. No consultó facturas ni verificó los envíos por su cuenta.",
      },
    ],
    questions: [
      {
        options: [
          "La cooperativa ganó más por cada saco.",
          "El próximo mes subirán los despachos.",
          "En noviembre se registraron 20 sacos más que en octubre.",
        ],
        correct: 2,
        explanation:
          "El libro permite restar 80 a 100. No registra los ingresos ni los costos que harían falta para estimar la ganancia.",
      },
      {
        options: [
          "Reproduce los conteos de la primera fuente.",
          "Verifica los despachos con un conteo independiente.",
          "Contrasta las ganancias en las facturas.",
        ],
        correct: 0,
        explanation:
          "El boletín reproduce el libro de despachos. Dos publicaciones pueden depender de una sola medición.",
      },
      {
        options: [
          "El número de veces que circuló el boletín.",
          "Los ingresos y costos de la cooperativa en ambos meses.",
          "El peso de un saco en noviembre.",
        ],
        correct: 1,
        explanation:
          "Para comparar ganancias deben conocerse los ingresos y los costos de los dos periodos. Un mayor volumen puede coexistir con una ganancia menor.",
      },
    ],
  },
  {
    title: "Los hornos nuevos de la panadería",
    perspective:
      "El encargado atribuye la caída del consumo eléctrico a los hornos nuevos y cree que ahora se usa menos energía por pan.",
    sources: [
      {
        title: "Cuaderno del medidor de la panadería",
        date: "2026-12-01",
        text: "Para el mismo local, el cuaderno registra consumos totales de 900 kWh en octubre y 720 kWh en noviembre. Los hornos nuevos se instalaron al comenzar noviembre.",
      },
      {
        title: "Informe de un medidor independiente",
        date: "2026-12-02",
        text: "Una asociación técnica usó su propio medidor durante noviembre y obtuvo 720 kWh en ese local. No contó cuántos panes se hornearon.",
      },
    ],
    questions: [
      {
        options: [
          "El local consumió 720 kWh durante noviembre.",
          "Cada pan requirió menos electricidad en noviembre.",
          "Los hornos explican toda la diferencia de consumo.",
        ],
        correct: 0,
        explanation:
          "Ambos registros coinciden en el consumo total de noviembre. La energía por pan requiere además conocer la producción.",
      },
      {
        options: [
          "Calcula el costo de electricidad por pan.",
          "Repite el cuaderno del encargado.",
          "Corrobora el consumo de noviembre con otro medidor.",
        ],
        correct: 2,
        explanation:
          "La asociación obtuvo su propio registro del mismo local y periodo. Esa coincidencia respalda el total, sin aislar la causa del cambio.",
      },
      {
        options: [
          "Cuántas personas coinciden con el encargado.",
          "El precio de venta de un pan en diciembre.",
          "La producción de ambos meses y otros usos de electricidad en el local.",
        ],
        correct: 2,
        explanation:
          "La cantidad de panes permite comparar energía por unidad. Para atribuir cambios a los hornos también hay que revisar qué más consumió electricidad.",
      },
    ],
  },
  {
    title: "Pedidos de uniformes para el taller",
    perspective:
      "La dueña del taller cree que el nuevo catálogo ya aumentó el dinero cobrado en noviembre.",
    sources: [
      {
        title: "Agenda de encargos del taller",
        date: "2026-12-01",
        text: "La agenda registró 30 pedidos de uniformes en octubre y 42 en noviembre de 2026. Cada pedido puede incluir varias prendas y pagarse después de la entrega.",
      },
      {
        title: "Informe de visitas al catálogo",
        date: "2026-12-04",
        text: "La plataforma del catálogo contó 170 visitas durante noviembre. No sigue los pagos, no identifica a los visitantes y no enlaza una visita con un pedido.",
      },
    ],
    questions: [
      {
        options: [
          "El taller cobró 42 uniformes en noviembre.",
          "El taller registró 42 pedidos en noviembre.",
          "Las 170 visitas corresponden a 170 clientes distintos.",
        ],
        correct: 1,
        explanation:
          "La agenda cuenta pedidos. Un pedido puede contener varias prendas y cobrarse en otro mes.",
      },
      {
        options: [
          "Da el importe cobrado a los clientes.",
          "Mide visitas, una actividad distinta de hacer un pedido.",
          "Confirma que cada visitante hizo un pedido.",
        ],
        correct: 1,
        explanation:
          "Visitas y pedidos tienen unidades distintas. Sin relacionar ambos registros resulta imposible saber cuántas visitas terminaron en una venta.",
      },
      {
        options: [
          "Los cobros de ambos meses y su posible relación con el catálogo.",
          "Otra copia del informe de visitas de noviembre.",
          "El número de diseños que caben en el catálogo.",
        ],
        correct: 0,
        explanation:
          "Para evaluar la afirmación hacen falta registros de cobros y evidencia del origen de las ventas. Contar visitas por sí solo deja abiertas ambas preguntas.",
      },
    ],
  },
];

export function gradeReading(
  story: NewsStory,
  answers: readonly (number | null)[],
) {
  return (
    answers.length === story.questions.length &&
    story.questions.every((question, i) => answers[i] === question.correct)
  );
}
