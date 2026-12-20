import { useState } from "react";
import type { CourseProps } from "./Curriculum";
import { parseCents } from "../fees";

const scenarios = [
  { company: "Cacao Nube", cash: 800, rent: 500, qty: 4, price: 70, fee: 30, other: 45 },
  { company: "Telas Brisa", cash: 950, rent: 550, qty: 5, price: 65, fee: 25, other: 15 },
];
const key = "rubicon:simulacion-orden:v1";
type Attempt = { variant: number; answers: Record<string, string>; done: boolean };
function fresh(variant = 0): Attempt {
  return { variant, answers: {}, done: false };
}
function restore(): Attempt {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    if (value && [0, 1].includes(value.variant) && typeof value.done === "boolean" &&
        value.answers && Object.values(value.answers).every(x => typeof x === "string")) return value;
  } catch { /* El caso también funciona en memoria. */ }
  return fresh();
}

export function InvestorTest({ titleRef }: Pick<CourseProps, "titleRef">) {
  const [state, setState] = useState(restore);
  const [warning, setWarning] = useState(false);
  const { variant, answers: a, done } = state;
  const { company, cash, rent, qty, price, fee, other } = scenarios[variant];
  const free = cash - rent;
  const subtotal = qty * price;
  const total = subtotal + fee;
  const alt = subtotal + other;
  const fits = total <= free;
  function save(next: Attempt) {
    setState(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setWarning(false);
    } catch { setWarning(true); }
  }
  function change(id: string, value: string) {
    save({ ...state, answers: { ...a, [id]: value } });
  }
  function select(id: string, label: string, choices: string[]) {
    return <label>{label}
      <select required value={a[id] || ""} onChange={e => change(id, e.target.value)}>
        <option value="">Elige una respuesta</option>
        {choices.map((text, i) => <option key={i} value={i}>{text}</option>)}
      </select>
    </label>;
  }
  function amount(id: string, label: string) {
    return <label>{label} (Bs)
      <input required inputMode="decimal" maxLength={12} pattern="[0-9]+([.,][0-9]{1,2})?"
        value={a[id] || ""} onChange={e => change(id, e.target.value)} />
    </label>;
  }
  const confirmed = a.action === "0";
  const decision = fits
    ? (confirmed && a.reason === "1") || (a.action === "1" && ["2", "3"].includes(a.reason))
    : a.action === "1" && a.reason === "0";
  const criteria: [string, boolean, string][] = [
    ["Identificar qué compras", a.asset === "1", "Una acción representa una parte de la empresa. El intermediario tramita la orden. Nadie asegura un dividendo."],
    ["Separar el dinero comprometido", parseCents(a.free || "") === free * 100, "Bs " + cash + " menos Bs " + rent + " deja Bs " + free + ". El cobro pendiente todavía no cuenta."],
    ["Comparar costos completos", parseCents(a.total || "") === total * 100 && parseCents(a.alt || "") === alt * 100,
      qty + " × Bs " + price + " = Bs " + subtotal + ". Suma una comisión por orden. Faro cuesta Bs " + total + " y Ceiba Bs " + alt + "."],
    ["Reconocer el riesgo de pérdida y de venta", a.risk === "0", "A diferencia del efectivo reservado, la acción puede bajar y quizás no encuentres comprador cuando necesites el dinero."],
    ["Detectar una oferta sospechosa", a.alert === "2", "La promesa de ganancia y el pago a una persona son alertas. Descarta el mensaje y contrasta por un canal independiente."],
    ["Interpretar el precio límite", a.limit === "1", "Si solo hay ofertas de venta por encima del límite, la orden queda sin ejecutar. Confirmar no equivale a comprar."],
    ["Justificar la decisión sobre Faro", decision && parseCents(a.margin || "") === Math.abs(free-total)*100,
      fits ? "Sobran Bs " + (free-total) + ". Puedes simular con ese margen o esperar por el riesgo de pérdida o por el menor costo de Ceiba."
           : "Faltan Bs " + (total-free) + ". Descarta esta orden para proteger el alquiler. Identifica ese faltante como razón principal."],
  ];
  function finish(next: Attempt) {
    save(next);
    titleRef.current?.focus();
    window.scrollTo(0, 0);
  }
  return <article className="course-work investor">
    <a href="#ruta">← Aprender</a>
    <p className="eyebrow">Proyecto final · Caso {variant + 1} · Simulación en bolívares</p>
    <h1 ref={titleRef} tabIndex={-1}>{done ? "Resultado de la simulación" : "Test del inversor"}</h1>
    <p>Todo es ficticio. No se envían órdenes ni se mueve dinero.</p>
    {warning && <p role="alert">No pudimos guardar en este dispositivo. Si recargas, puedes perder este intento.</p>}
    {done ? <>
      <p>{company} · {confirmed ? "Elegiste confirmar en la simulación." : "Elegiste no comprar."} Este ejercicio no determina si te conviene invertir.</p>
      {[true, false].map(pass => <section key={String(pass)}>
        <h2>{pass ? "Demostraste en la simulación" : "Por reforzar"}</h2>
        {criteria.every(([, ok]) => ok !== pass) && <p>{pass ? "Aún no hay criterios demostrados." : "Sin pendientes en este caso."}</p>}
        {criteria.filter(([, ok]) => ok === pass).map(([label,, help]) =>
          <p key={label}><strong>{label}</strong>{!pass && <><br />{help}</>}</p>)}
      </section>)}
      <button className="primary" onClick={() => finish(fresh(1 - variant))}>Reintentar con otras cifras</button>
      <p><a href="#curso/proyecto-final/perfil">Perfil de inversionista · Opcional y sin nota</a></p>
      <p><a href="#curso/proyecto-final">Volver al proyecto final</a></p>
    </> : <form onSubmit={e => { e.preventDefault(); finish({ ...state, done: true }); }}>
      <h2>1. Separa lo que ya tiene destino</h2>
      <p>Tienes Bs {cash}. Debes guardar Bs {rent} para el alquiler de mañana. Te deben Bs 100, todavía sin cobrar.</p>
      {amount("free", "¿Cuánto está libre hoy?")}
      <h2>2. Lee el mercado</h2>
      <p>El 18 de diciembre de 2026 a las 10:00, hay {qty} acciones de {company} en venta a Bs {price} cada una. Puedes guardar el efectivo o evaluar esas acciones.</p>
      {select("asset", "¿Qué representa cada acción?", ["Un préstamo a Faro", "Una parte de la empresa", "Un ingreso fijo mensual"])}
      {select("risk", "¿Qué cambia frente a guardar efectivo?", ["Puede bajar y costar venderla", "Puedo vender al mismo precio", "El límite evita pérdidas futuras"])}
      <p>Un desconocido escribe «Ganancia segura hoy. Págame en mi cuenta personal». Es una oferta aparte.</p>
      {select("alert", "¿Qué haces con el mensaje?", ["Probar con poco dinero", "Pedirle una captura del pago", "Descartarlo y verificar por otra vía"])}
      <h2>3. Compara dos intermediarios</h2>
      <p>Faro y Ceiba tramitan órdenes. Por la compra completa, Faro cobra Bs {fee} y Ceiba Bs {other}. Es una comisión fija por orden ejecutada. En este caso no hay otros cargos.</p>
      <p>Calcula el total por {qty} acciones a Bs {price} cada una, con la comisión incluida.</p>
      {amount("total", "Total con Faro")}
      {amount("alt", "Total con Ceiba")}
      <h2>4. Revisa antes de decidir</h2>
      <p>Orden de práctica en Faro · Comprar {qty} acciones de {company}. Límite de Bs {price} por acción, válido solo hoy. Se ejecutan todas juntas o ninguna. Comisión de Bs {fee} si se ejecuta.</p>
      {select("limit", "Si solo quedan vendedores a Bs " + (price+5) + " hasta el cierre, ¿qué ocurre?", ["Pago el precio mayor", "Vence sin compra ni comisión", "Compro al precio anterior"])}
      <p>Vuelve al precio original. Tu prioridad es proteger el alquiler. Si alcanza, puedes simular la compra o descartarla por costo o riesgo.</p>
      {amount("margin", "¿Cuánto sobra o falta con Faro? Escribe la diferencia sin signo")}
      {select("action", "Tu decisión sobre esta orden", ["Confirmar solo en la simulación", "No comprar con Faro"])}
      {select("reason", "¿Qué dato justifica esa decisión?", ["Falta dinero libre", "Alcanza y acepto la posible pérdida", "Alcanza pero prefiero evitar pérdidas", "Alcanza pero Ceiba cobra menos", "Me prometieron una ganancia"])}
      {a.action && <p aria-live="polite">
        {confirmed ? "Simularías la confirmación" : "Descartarías la orden"} en Faro por {qty} acciones de {company}.
        {" "}Tu total estimado es Bs {a.total || "…"} frente a Bs {a.free || "…"} libres.
        Puedes corregir los datos antes de evaluar.
      </p>}
      <button className="primary" type="submit">Evaluar mi decisión</button>
    </form>}
  </article>;
}
