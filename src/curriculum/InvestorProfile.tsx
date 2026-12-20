import { useState } from "react";
import type { CourseProps } from "./Curriculum";
import { describeProfile, dimensions } from "./profile";

export function InvestorProfile({ titleRef }: Pick<CourseProps, "titleRef">) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState(false);
  const profile = describeProfile(answers);
  const [term, liquidity, loss, fall, preference] = answers;
  const calm = fall === 2;
  const reaction = (i: number) => dimensions[i].answers[answers[i]] || "Sin respuesta";
  function display(show: boolean) {
    setResult(show);
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  return <article className="course-work investor-profile">
    <a href="#ruta">← Aprender</a>
    <p className="eyebrow">Perfil de inversionista · Opcional y gratuito</p>
    <h1 ref={titleRef} tabIndex={-1}>{result ? profile : "¿Cómo vivirías el riesgo?"}</h1>
    {result ? <>
      <h2>Tu actitud declarada</h2>
      <p><strong>Caída de Bs 100 a Bs 80</strong><br />{reaction(3)}</p>
      <p><strong>Variaciones en el juego</strong><br />{reaction(4)}</p>
      {profile === "Sin perfil" ? (
        <p>Falta responder una o ambas preguntas de actitud. Puedes omitirlas y quedarte con las observaciones de tu meta.</p>
      ) : profile === "Estilo mixto" ? (
        <p>{calm ? "La caída te deja en calma, pero prefieres un saldo estable al elegir de antemano."
          : "Aceptarías cambios grandes al elegir, pero incluso una caída pequeña te inquietaría."}</p>
      ) : profile === "Estilo equilibrado" ? (
        <p>{fall === preference ? "En ambos casos tolerarías cambios pequeños."
          : "Una respuesta muestra tolerancia a cambios pequeños y la otra es cercana. Conservamos ese matiz dentro del estilo equilibrado."}</p>
      ) : <p>{calm ? "Ambas respuestas expresan tranquilidad frente a cambios grandes."
        : "Ambas respuestas muestran preferencia por la estabilidad."}</p>}
      <h2>Condiciones de tu meta</h2>
      <p>Estas tres respuestas se leen por separado. No cambian tu estilo.</p>
      {dimensions.slice(0, 3).map((d, i) => <p key={d.label}>
        <strong>{d.label}</strong><br />{reaction(i)}
      </p>)}
      {calm && term === 0 && <p>Aunque la caída te deje en calma, tu meta es cercana. El valor podría seguir bajo cuando necesites el dinero.</p>}
      {calm && (liquidity === 0 || liquidity === 1) && <p>Mantener la calma no garantiza que puedas recuperar el dinero que necesitarías esta semana.</p>}
      {calm && loss === 0 && <p>Podrías sentir calma y aun así quedarte sin dinero para gastos básicos. Tolerar una caída no significa poder absorber la pérdida.</p>}
      {calm && loss === 1 && <p>Aunque mantengas la calma, perder Bs 20 obligaría a ajustar la meta.</p>}
      {fall === 0 && loss === 2 && <p>Podrías cubrir tus gastos y mantener la meta aunque la caída te inquiete.</p>}
      <p>El estilo depende de estos escenarios. Ningún estilo vale más que otro.</p>
      <p>Esto no mide conocimientos, no certifica aptitud ni recomienda inversiones.</p>
      <button className="primary" onClick={() => display(false)}>Revisar respuestas</button>
      <button className="textbtn" onClick={() => { setAnswers([]); display(false); }}>Empezar de nuevo</button>
    </> : <>
      <p>Imagina que apartaste Bs 100 para una meta. Las tres primeras preguntas describen tu situación imaginaria. Las dos últimas exploran tu actitud y determinan el estilo. Usa solo este caso ficticio.</p>
      <p>No hay respuestas correctas ni puntos. Puedes omitir preguntas. Las respuestas se descartan al salir o recargar.</p>
      {dimensions.map((d, i) => <fieldset key={d.label}>
        <legend>{i + 1}. {d.question}</legend>
        {[...d.answers, "No lo sé o prefiero omitir"].map((text, j) =>
          <label key={text}>
            <input type="radio" name={"dimension-" + i} checked={answers[i] === j}
              onChange={() => { const next = answers.slice(); next[i] = j; setAnswers(next); }} />
            {text}
          </label>)}
      </fieldset>)}
      <button className="primary" onClick={() => display(true)}>Ver mi perfil orientativo</button>
    </>}
    <p><a href="#curso/proyecto-final">Volver al proyecto final</a></p>
  </article>;
}
