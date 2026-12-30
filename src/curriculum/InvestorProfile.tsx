import { useLayoutEffect, useState } from "react";
import type { CourseProps } from "./Curriculum";
import { attitude, blocks, dimensions, isAnswer, observations } from "./profile";
import "./profile.css";

const explanations = {
  "Sin perfil": "Para describir un estilo hacen falta al menos tres respuestas de actitud. Puedes dejarlo aquí.",
  "Estilo prudente": "En la mayoría de los casos prefieres que el saldo cambie poco, incluso cuando también se limita la posible ganancia.",
  "Estilo equilibrado": "Tus respuestas se concentran en variaciones intermedias o se reparten por igual entre dos niveles cercanos.",
  "Estilo dinámico": "En la mayoría de los casos dices que te sentirías cómodo con variaciones grandes, incluso a la baja.",
  "Estilo mixto": "Hay una diferencia entre los escenarios. En al menos uno indicas cautela y en otro te sientes cómodo con el riesgo. Mira en qué situación cambia tu reacción.",
};
const emphasis = ["Mayor cautela", "Respuesta intermedia", "Mayor comodidad con el riesgo"];
const learning = [
  "En Evolución, el eje horizontal marca las jornadas y el vertical muestra el valor partiendo de 100.",
  "En Evolución, compara las dos líneas en la misma jornada. Si se superponen, revisa si el reparto coincide con el de referencia.",
  "Compara dos repartos en el Radar. ¿Cómo cambian la caída máxima y la pérdida media de los peores días?",
];

export function InvestorProfile({ titleRef }: Pick<CourseProps, "titleRef">) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, display] = useState(0);
  const [review, setReview] = useState(false);
  const block = blocks[step];
  const {style, low, mid, high, count} = attitude(answers);
  const notes = observations(answers);
  const missing = dimensions.slice(0,6).filter((_,i) => !isAnswer(answers[i]));
  const limit = answers[4] === 0 ? "Perder US$20 dejaría gastos básicos sin cubrir."
    : answers[3] === 0 ? "Necesitarías casi todo o todo esta semana."
    : answers[3] === 1 ? "Necesitarías una parte esta semana."
    : answers[4] === 1 ? "Perder US$20 te obligaría a ajustar tu meta."
    : answers[5] === 0 ? "Un pago atrasado te obligaría a usar lo apartado."
    : answers[1] === 0 ? "Necesitarías retirar dinero en menos de un año."
    : missing.length ? "Faltan datos para conocer tu margen." : "";
  const response = (i: number) => dimensions[i].answers[answers[i]] || "Sin respuesta";
  // Mueve el foco después de actualizar el título para que se anuncie el nuevo paso.
  useLayoutEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step, titleRef]);
  function edit(index: number) { setReview(true); display(index); }
  return <article className="course-work investor-profile">
    <a href="#ruta">← Aprender</a>
    <p className="eyebrow">Perfil de inversionista · Gratis y opcional</p>
    <h1 ref={titleRef} tabIndex={-1}>{block ? block.title : style}</h1>
    {block ? <>
      <div className="profile-path">
        <span>Paso {step + 1} de {blocks.length}</span>
        <span>{answers.filter(isAnswer).length} de {dimensions.length} respuestas</span>
      </div>
      <div className="profile-track" aria-hidden="true">{blocks.map((b,i)=>
        <i key={b.title} className={i<=step ? "filled" : ""}/>)}</div>
      <p className="profile-intro">{block.intro}</p>
      {step === 0 && <p>Puedes omitir preguntas. Tu avance en el curso se mantiene. Tus respuestas se borran al salir o recargar y no se envían.</p>}
      {step === 1 && isAnswer(answers[0]) && <p>Tu meta elegida · <b>{response(0)}</b></p>}
      {dimensions.slice(block.start,block.end).map((d,offset)=>{
        const i = block.start + offset;
        return <fieldset key={d.label}>
          <legend>{i+1}. {d.question}</legend>
          {[...d.answers,"No lo sé o prefiero omitir"].map((text,j)=>
            <label key={text}>
              <input type="radio" name={"dimension-"+i} checked={answers[i]===j}
                onChange={()=>{const next=answers.slice(); next[i]=j; setAnswers(next);}}/>
              {text}
            </label>)}
        </fieldset>;
      })}
      <div className="profile-actions">
        <button className="primary" onClick={()=>display(review ? blocks.length : step+1)}>
          {review ? "Actualizar resultado" : step+1 === blocks.length ? "Ver mi perfil orientativo" : "Continuar"}
        </button>
        {step>0 && <button className="textbtn" onClick={()=>display(step-1)}>Anterior</button>}
        {review && step+1<blocks.length && <button className="textbtn" onClick={()=>display(step+1)}>Revisar el paso siguiente</button>}
      </div>
    </> : <>
      <div className="profile-intro">
        {limit && <strong className="profile-limit">Tu meta · {limit}</strong>}
        {explanations[style]}
      </div>
      <p>Es una lectura de tu actitud en este caso ficticio. No certifica aptitud, no predice lo que harás ni recomienda inversiones.</p>
      <section className="profile-card">
        <h2>Qué influyó en tu estilo</h2>
        <p>{count} de 4 respuestas de actitud</p>
        <div className="profile-signals">{[low,mid,high].map((n,i)=>
          <div key={i}><strong>{n}</strong><span>{emphasis[i]}</span></div>)}</div>
        {dimensions.slice(6,10).map((d,i)=><p key={d.label}><strong>{d.label}</strong><br/>{response(i+6)}
          {isAnswer(answers[i+6]) && <small className="profile-reading">{emphasis[answers[i+6]]}</small>}</p>)}
        {answers[6]===2 && answers[8]===0 && <p>Al imaginar el año aceptas una variación de US$25. Cuando ves el saldo en US$80, incluso una caída menor te inquietaría. Elegir antes y reaccionar después son situaciones distintas.</p>}
        {answers[6]===0 && answers[8]===2 && <p>Al elegir prefieres casi ninguna variación, aunque ver el saldo en US$80 te dejaría en calma. Estar tranquilo cuando algo ocurre no implica que lo hayas elegido.</p>}
        {answers[8]===2 && answers[9]===0 && <p>La caída inicial te dejaría en calma. Lo que te pesaría es seguir en pérdidas durante meses.</p>}
        <details><summary>Cómo se obtiene el resultado</summary>
          <p>Leemos solo las preguntas 7 a 10. Con menos de tres respuestas válidas no damos una etiqueta. Si aparecen los dos extremos, el estilo es mixto. Cuando predomina un extremo con más de la mitad de las respuestas y no hay ninguna en el opuesto, el estilo es prudente o dinámico. Los demás casos son equilibrados.</p>
          <p>En el ejercicio de azar, el promedio de cada opción es US$100. Los saldos posibles se alejan de ese promedio en US$0, US$6 o US$20. No hay una opción que dé más puntos.</p>
          <p>Esta regla educativa es propia de Rubicon Lab y no está validada como evaluación financiera. Comparamos cuestionarios de Vanguard, Charles Schwab, Banco Ciudad y Scotiabank, incluidas versiones históricas. Estas entidades no evaluaron este ejercicio.</p>
        </details>
        <button className="textbtn" onClick={()=>edit(2)}>Revisar mi actitud</button>
      </section>
      <h2>¿Podrías cubrir una pérdida en este caso?</h2>
      <p>El plazo y los gastos pueden limitar tus opciones aunque te sientas cómodo con el riesgo. Se leen por separado.</p>
      {!!missing.length && <p className="profile-note">Faltan datos de la meta o del margen. Dejamos esas condiciones abiertas.</p>}
      {!!notes.length && <ul className="profile-notes">{notes.map(note=><li key={note}>{note}</li>)}</ul>}
      <dl className="profile-facts">{dimensions.slice(0,6).map((d,i)=>
        <div key={d.label}><dt>{d.label}</dt><dd>{response(i)}</dd></div>)}</dl>
      <button className="textbtn" onClick={()=>edit(1)}>Revisar mi margen para perder</button>
      <h2>Cómo se calcula el cambio de valor</h2>
      <p>{isAnswer(answers[11]) ? (answers[11]===1 ? "Acertaste. " : "Elegiste «"+response(11)+"». ") : "Puedes comprobarlo así. "}
        El 20 % de US$80 son US$16. Terminas con <strong>US$96</strong>. Volver de 80 a 100 exigiría subir un 25 %.</p>
      <p>{learning[answers[10]] ?? learning[0]} Esta práctica no cambia tu estilo.</p>
      <div className="profile-actions">
        <button className="primary" onClick={()=>edit(0)}>Revisar respuestas</button>
        <button className="textbtn" onClick={()=>{setAnswers([]);setReview(false);display(0);}}>Empezar de nuevo</button>
      </div>
      <p>Al abrir otro laboratorio se descartan tus respuestas.</p>
      <div className="course-links"><a href="#radar-carteras">Practicar en Radar de Carteras</a><a href="#el-enjambre">Observar una reacción colectiva</a></div>
    </>}
    <p><a href="#curso/proyecto-final">Volver al proyecto final</a></p>
  </article>;
}
