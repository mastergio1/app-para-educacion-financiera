const references = [
  {
    topic: "Radar de Carteras",
    note: "Radar usa 252 jornadas ficticias. Para calcular el ratio de Sharpe, resta el 3 % de referencia a la media anualizada y divide el resultado entre la volatilidad anual. En «Riesgo», compara el umbral de pérdida diaria (VaR) con la pérdida media de los días que lo alcanzan o superan (CVaR). Puede haber pérdidas mayores.",
    links: [
      ["William Sharpe · Cómo leer el ratio", "https://web.stanford.edu/~wfsharpe/art/sr/SR.htm"],
      ["Banco de Pagos Internacionales · VaR y pérdidas extremas", "https://www.bis.org/committees/bcbs/basel-framework/standard/mar/10/inforce/2023-01-01/published/2020-03-27"],
    ],
  },
  {
    topic: "El Enjambre",
    note: "Cada punto representa a un participante simulado. Si cien personas repiten un rumor, ¿cuántas fuentes tienes? El color muestra una reacción. Para comprobar el titular, busca el documento original.",
    links: [
      ["Banco de Inglaterra · Modelos con agentes", "https://www.bankofengland.co.uk/quarterly-bulletin/2016/q4/agent-based-models-understanding-the-economy-from-the-bottom-up"],
      ["Investor.gov · Alertas sobre consejos en redes", "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/social-media-stock-scams"],
    ],
  },
  {
    topic: "El Pulso",
    note: "En el apartado 8 del informe anual de Apple de 2024, busca las ventas netas y la ganancia neta. Las cifras están en millones de dólares. ¿Por qué subieron las ventas y bajó la ganancia? La nota 7 detalla los impuestos.",
    links: [
      ["Investor.gov · Cómo leer un informe anual", "https://www.investor.gov/introduction-investing/getting-started/researching-investments/how-read-10-k"],
      ["Apple · Informe de 2024 ante la SEC", "https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm"],
    ],
  },
] as const;

export function LabSources() {
  return (
    <details className="lab-sources">
      <summary>Cómo comprobar los datos y las simulaciones</summary>
      <p>Radar y El Enjambre simulan escenarios. El Pulso incluye ejemplos históricos con fuentes fechadas.</p>
      <p>Los documentos están en inglés. Se abren en otra pestaña y requieren conexión.</p>
      {references.map(({ topic, note, links }) => (
        <section key={topic}>
          <h3>{topic}</h3>
          <p>{note}</p>
          <ul>
            {links.map(([label, url]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" hrefLang="en">
                  {label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  );
}
