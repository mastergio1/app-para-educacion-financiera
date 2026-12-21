import { PulseExercise } from "./PulseExercise";

const fed = "https://www.federalreserve.gov/newsevents/pressreleases/monetary20220921a.htm";
const boe = "https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2022/september-2022";
const apple = "https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm";

// Las muestras para practicar no se publican en pulseCatalog ni se envían por correo.
export const sampleRoutes = ["diaria", "sabado", "domingo"].map(day => "#el-pulso/muestra-" + day);

export function PulseSources({ hash }: { hash: string }) {
  return <section className="pulse-sources" aria-labelledby="pulse-docs">
    <h2 id="pulse-docs">Practica con noticias del archivo</h2>
    <p className="pulse-meta">Tres muestras históricas en revisión. Abre una para consultar la fuente y responder una pregunta. Las cifras corresponden a las fechas indicadas.</p>
    <details open={hash === sampleRoutes[0]}>
      <summary>
        <span className="pulse-kicker">Diario de mercados · 21 sep 2022</span>
        ¿Una subida de tasas anticipa una caída de la bolsa?
      </summary>
      <p>La Reserva Federal de Estados Unidos elevó el rango objetivo de la tasa de fondos federales al <strong>3 %–3,25 %</strong>. También anticipó nuevas subidas.</p>
      <p>Un crédito más caro puede frenar la inversión de las empresas. La reacción de la bolsa también depende de lo que ya esperaba el mercado.</p>
      <a target="_blank" rel="noopener noreferrer" href={fed}>Comunicado de la Reserva Federal · 21 sep 2022 ↗</a>
      <PulseExercise hint="Busca qué decidió el comité" exercise={{
        prompt: "¿Qué confirma el comunicado?",
        options: ["Que la bolsa cayó ese día.", "Que el comité elevó su rango objetivo."],
        answer: 1,
        explanation: "Para comprobar una caída habría que comparar el valor de un índice antes y después del anuncio. El comunicado solo documenta la decisión y sus motivos.",
      }} />
      <a href="#el-enjambre">Simular reacciones en El Enjambre</a>
    </details>
    <details open={hash === sampleRoutes[1]}>
      <summary>
        <span className="pulse-kicker">Sábado · Resumen del 19 al 23 sep 2022</span>
        Dos bancos centrales subieron sus tasas. ¿Cuánto cambió cada una?
      </summary>
      <p>El miércoles, la Reserva Federal anunció un rango del 3 % al 3,25 %. El jueves, el Banco de Inglaterra publicó que subió su tasa en 0,5 puntos porcentuales hasta el <strong>2,25 %</strong>.</p>
      <p>En Estados Unidos el rango anterior iba del 2,25 % al 2,50 %. Ambos extremos subieron 0,75 puntos porcentuales. ¿Cambió en esa misma medida el costo de pedir un crédito? Los comunicados no lo dicen.</p>
      <p><a target="_blank" rel="noopener noreferrer" href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20220727a.htm">Reserva Federal · 27 jul 2022 ↗</a></p>
      <p><a target="_blank" rel="noopener noreferrer" href={fed}>Reserva Federal · 21 sep 2022 ↗</a></p>
      <a target="_blank" rel="noopener noreferrer" href={boe}>Banco de Inglaterra · 22 sep 2022 ↗</a>
      <PulseExercise hint="Vuelve al nivel anterior" exercise={{
        prompt: "¿Cuál era la tasa británica antes de la subida?",
        options: ["1,75 %", "2,75 %", "0,5 %"],
        answer: 0,
        explanation: "Resta el aumento al nivel final. De 1,75 % a 2,25 % hay medio punto porcentual. Para saber cuánto costaron los créditos harían falta datos de los bancos que los concedieron.",
      }} />
      <a href="#curso/economia">Practicar tasas y crédito</a>
    </details>
    <details open={hash === sampleRoutes[2]}>
      <summary>
        <span className="pulse-kicker">Domingo · Empresa bajo la lupa · Apple</span>
        ¿Por qué subieron las ventas y bajó la ganancia en 2024?
      </summary>
      <h3>De dónde vienen los ingresos</h3>
      <p>Apple vende dispositivos como el iPhone y servicios como el almacenamiento en la nube. En 2024, frente a 2023, los ingresos por servicios aumentaron US$10.969 millones y las ventas de productos bajaron US$3.219 millones. En conjunto, las ventas crecieron US$7.750 millones.</p>
      <p>Las ventas netas recogen ingresos por ventas, aunque el dinero puede llegar en otra fecha. La utilidad neta es la ganancia después de costos, gastos e impuestos.</p>
      <table>
        <caption>Millones de dólares de EE. UU. · Ejercicios fiscales de 53 semanas en 2023 y 52 en 2024.</caption>
        <thead><tr><th scope="col">Cuenta</th><th scope="col">2023</th><th scope="col">2024</th></tr></thead>
        <tbody>
          <tr><th scope="row">Productos</th><td>298.085</td><td>294.866</td></tr>
          <tr><th scope="row">Servicios</th><td>85.200</td><td>96.169</td></tr>
          <tr><th scope="row">Ventas netas</th><td>383.285</td><td>391.035</td></tr>
          <tr><th scope="row">Ganancia antes de impuestos</th><td>113.736</td><td>123.485</td></tr>
          <tr><th scope="row">Impuestos sobre la renta</th><td>16.741</td><td>29.749</td></tr>
          <tr><th scope="row">Utilidad neta</th><td>96.995</td><td>93.736</td></tr>
        </tbody>
      </table>
      <h3>Qué cambió en la ganancia</h3>
      <p>El gasto por impuestos subió 13.008 millones, más que el aumento de 9.749 millones de la ganancia antes de impuestos. Por eso la utilidad neta bajó 3.259 millones.</p>
      <p>En la nota 7, Apple identifica un cargo fiscal excepcional neto de US$10.246 millones por una decisión sobre ayudas estatales. Explica parte del aumento. Para saber qué gastos podrían repetirse, habría que volver a leer esa nota en el siguiente ejercicio.</p>
      <h3>Un riesgo que conviene contrastar</h3>
      <p>El iPhone aportó US$201.183 millones, algo más de la mitad de las ventas de 2024. Si la demanda de ese producto cae, ¿bastaría el crecimiento de los servicios para compensarlo? Un solo año no permite asegurarlo.</p>
      <a target="_blank" rel="noopener noreferrer" href={apple}>Apple ante la SEC · Informe al 28 sep 2024 · Parte I, punto 1 y parte II, puntos 7 y 8, nota 7 ↗</a>
      <PulseExercise hint="Compara ambas variaciones" exercise={{
        prompt: "¿Qué dato explica la caída de la utilidad neta?",
        options: ["Apple vendió menos.", "Subieron más los impuestos que la ganancia antes de impuestos.", "El cargo excepcional explica todo el aumento de impuestos."],
        answer: 1,
        explanation: "Las ventas subieron. El aumento del gasto en impuestos superó en 3.259 millones al incremento de la ganancia previa. Eso describe el ejercicio y no predice el precio de la acción.",
      }} />
      <a href="#curso/empresa">Practicar cómo analizar una empresa</a>
    </details>
  </section>;
}
