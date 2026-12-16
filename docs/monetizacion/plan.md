# Plan para implementar Rubicon Plus

Diciembre de 2026. Qué beneficios extra trae Plus, cómo se construyen en esta app y cómo se activa el pago.
Las investigaciones de respaldo están en [modelos.md](modelos.md) y [venezuela.md](venezuela.md).

## 1. La regla de partida

Todo lo que se necesita para **aprender** sigue gratis: los 24 módulos, los niveles, el test, el reto del día, las ligas, los laboratorios básicos y El Pulso.
Plus vende **profundidad y herramientas para tu vida real**, no el temario. Así lo hacen las apps que funcionan (Duolingo, Khan Academy, Sololearn), y cuidamos la confianza de padres y docentes.

Nunca va en Plus:
- ventaja en las ligas;
- protectores de racha comprados;
- vidas que se acaban;
- anuncios en la versión gratis.

## 2. Los beneficios de Plus

### A. «Mis finanzas»: tus números reales (el beneficio principal)

Lo que aprendes en los módulos, aplicado a tu propio dinero. Los datos quedan **solo en el teléfono**.

| Herramienta | Qué hace | Se apoya en |
|---|---|---|
| **Mi presupuesto en Bs y US$** | Ingresos y gastos del mes en las dos monedas, con la tasa que tú anotas. Muestra lo libre de verdad y avisa cuando un gasto se come el margen. | Módulos 1, 2 y 3 (`ledger.ts`, `commitments.ts`) |
| **Mis metas** | Metas reales con aporte semanal, avance y aviso para apartar el dinero. Muestra cuánto pierde la meta con la inflación si se guarda en bolívares. | Módulos 7 y 10 (`SavingsModule`), avisos del servidor |
| **Mi plan de deudas** | Ordena tus deudas y compara pagar primero la más cara o la más pequeña, con la fecha en que terminas. | Módulo 4 (deudas) |
| **Mi fondo de emergencia** | Cuántos meses te cubre tu reserva y cuánto falta para llegar a 3. | Módulo 8 (`ReserveModule`) |
| **Exportar** | Tu presupuesto en PDF o CSV para compartir con tu familia. | — |

### B. «Empresa bajo la lupa» completa

- **Cada domingo, el informe completo:** cómo gana dinero la empresa, sus estados financieros, sus riesgos y las preguntas abiertas, con enlace al documento original.
- **Archivo** con todos los informes anteriores y un buscador.
- Gratis sigue el resumen corto del domingo.

Base que ya existe: el informe de muestra sobre MercadoLibre (`CompanyReport.tsx`, `companyReport.ts`) y el flujo de aprobación editorial de El Pulso.

### C. Laboratorios avanzados

| Laboratorio | Qué agrega | Base que ya existe |
|---|---|---|
| **Radar de Carteras completo** | 7 dimensiones: concentración, diversificación, pérdidas extremas, choques, secuencia de rendimientos, factores y riesgo cambiario. | `RadarLab.tsx`, `portfolio.ts` |
| **Simulador de tarjeta y préstamos** | Cuotas, interés real, pago mínimo y costo total, con tus cifras. | Módulo 4, `fees.ts` |
| **Proyección con inflación** | Cuánto valdrá tu ahorro en 1, 3 y 5 años en Bs y en US$. | Laboratorio de devaluación (`marketLabs.ts`) |

### D. Práctica a tu medida

- **«Repasa mis errores»:** una ronda con las preguntas que fallaste en retos y lecciones, sin límite.
- **Modo examen por nivel:** 15 preguntas con informe de los temas flojos.
- Gratis sigue el repaso exprés de cada día.

### E. Extras que gustan a los jóvenes

- Temas de color, marcos para el perfil e insignia «Plus». Son solo cosméticos y no dan ventaja en el juego.
- **Copia de tu avance en la nube**: recuperas tu progreso si cambias de teléfono y puedes usar varios dispositivos. Solo se guarda el progreso, no tus finanzas.

## 3. Cómo se activa el pago (técnico)

### Derecho a Plus en el servidor

Se reutiliza el servidor de comunidad (`server/`, SQLite):

- Tabla `plus_accounts`: cuenta, plan (prueba, mensual o anual), vence, origen (prueba o código) y si ya usó la prueba.
- Tabla `plus_codes`: hash del código, plan, días, lote, qué cuenta lo usó y cuándo.
- Rutas nuevas:
  - `POST /api/plus/estado` devuelve el estado y la fecha de vencimiento.
  - `POST /api/plus/canjear` activa un código.
  - `POST /api/plus/prueba` da 7 días, una sola vez por cuenta.
  - `GET /api/plus/info` devuelve el WhatsApp de ventas.
- **Sin conexión:** el servidor entrega un comprobante firmado con la fecha de vencimiento. La app lo guarda y lo acepta sin conexión hasta 3 días después de vencido.
- **Cuenta:** la cuenta Plus es aparte del perfil de la comunidad, para tener Plus sin entrar a las ligas. Se identifica con una **clave Plus** (`PLUS-…`) que la persona anota para recuperar Plus en otro teléfono. No se pide correo a nadie.

Detalle técnico y cómo crear los códigos: [servidor.md](../servidor.md#rubicon-plus).

### Contenido protegido

- **Informes completos y archivo:** el servidor los entrega solo con un derecho Plus vigente. No van dentro de la app, para que no se puedan copiar.
- **Herramientas y laboratorios:** van en la app y se desbloquean con el comprobante. Es más simple y funciona sin conexión; el riesgo de que alguien lo salte es bajo.

### En la interfaz

- Componente `PlusGate`: muestra una **vista previa real** (la primera sección del informe o 2 de las 7 dimensiones del Radar) y después «Desbloquear con Plus».
- **Pantalla `#plus`:** beneficios, precio, «Probar 7 días gratis», «Tengo un código» y «Cómo pagar».
- **Si la persona es menor de 18** (lo dice al ver cómo pagar): ve «Pídele a tu representante», con un enlace para compartir por WhatsApp. Nunca un botón de pago directo.
- La página de Planes pasa a mostrar los beneficios reales de Plus.

### Cobro, en este orden

1. **Códigos prepagados:**
   - Se pagan por pago móvil, transferencia, Zelle o Binance Pay.
   - Al principio se confirman a mano y se entrega el código por WhatsApp; un script crea los códigos (`npm run plus:codigos -- --plan anual --cantidad 20`).
   - Sirven también para regalar.
2. **Pago móvil verificado de forma automática** (por ejemplo con Pabilo): cuando entra el pago, el servidor crea el código y lo activa solo.
3. **Google Play**, si se publica la app en la tienda: allí sí hay renovación automática.

Stripe y Paddle no operan en Venezuela; Hotmart solo sirve con tarjeta extranjera.

## 4. Precio para empezar a probar

| | Mensual | Anual |
|---|---|---|
| Venezuela (se cobra en Bs a la tasa BCV) | US$2,99 | US$19,99 (≈ US$1,67 al mes) |
| Resto de Latinoamérica | US$3,99 en moneda local | US$29,99 |

Además:
- **Familiar** (hasta 4 personas, con panel para el representante): US$4,99 al mes. Va en la última fase.
- **Prueba:** 7 días gratis, sin pedir medio de pago.

## 5. Orden de construcción

| Fase | Qué se construye | Resultado |
|---|---|---|
| **1. Base de Plus** ✅ | Tablas y rutas del servidor, comprobante firmado, pantalla `#plus`, `PlusGate`, prueba de 7 días, canje de códigos y script de códigos. Página de Planes con los beneficios reales. Primer beneficio: la insignia Plus del perfil. | Ya se puede cobrar con códigos; el valor llega con la fase 2. |
| **2. Mis finanzas** | Presupuesto en Bs y US$, metas reales con aviso, fondo de emergencia y exportar. «Repasa mis errores» y temas de color. | El primer paquete que justifica pagar. |
| **3. Empresa bajo la lupa** | Informe semanal servido desde el servidor, archivo con buscador y vista previa gratis. | Contenido nuevo cada semana: la razón para seguir pagando. |
| **4. Laboratorios avanzados** | Radar de 7 dimensiones, simulador de tarjeta y préstamos, proyección con inflación, plan de deudas y modo examen. | Plus completo. |
| **5. Cuenta y cobro automático** | Copia en la nube, pago móvil verificado y plan familiar con panel del representante. | Menos trabajo manual al cobrar. |

Cada fase lleva pruebas automáticas y de navegador, como hasta ahora, y se despliega en la beta antes de fusionar.

## 6. Qué medir

- Cuántos ven la pantalla de Plus.
- Cuántos empiezan la prueba y cuántos canjean un código después.
- Qué beneficio se usa más.
- Cuántos renuevan.

Todo en conteos anónimos, sin datos personales.

Meta inicial: que 2 de cada 100 jugadores activos pasen de la prueba a pagar.
