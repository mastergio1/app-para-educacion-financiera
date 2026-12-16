# Rubicon Educación: monetización en Venezuela y América Latina

**Informe de investigación de mercado.** Fecha de corte: 16 de diciembre de 2026.

**Convenciones**
- Cada dato lleva su fuente (URL) y la fecha del dato o de la publicación.
- **[NO VERIFICADO]** señala lo que no se pudo confirmar con una fuente primaria o reciente.
- Tasas de cambio usadas para convertir:
  - BCV: 939,56 Bs/US$ (15-dic-2026).
  - COP: 3.504 por US$ (dic-2026).
  - MXN: 19,84 por US$ (14-dic-2026).
  - ARS oficial: 1.626 por US$ (dic-2026).
  - PEN: 3,471 por US$ (13-dic-2026).
  - Las fuentes de estas tasas están en la sección 2 y en la sección 4.

---

## 1. Resumen (10 líneas)

1. Ningún actor venezolano combina lo que tiene Rubicon: lecciones, retos gamificados, laboratorios con dinero ficticio, noticias con fuentes y contenido para menores con moneda local.
2. Los bancos (Banesco, Mercantil, Provincial, Bancamiga) dan charlas presenciales, antifraude o para emprendedores, y tienen portales viejos sin seguimiento. G-Talent vende cursos profesionales (US$12,99 o US$67 al año). Hotmart y Binance Academy son genéricos.
3. La capacidad de pago es muy baja. El ingreso mínimo integral es de US$240, y casi todo son bonos. El asalariado privado gana en promedio unos US$230 (ENCOVI, mayo 2025). La canasta alimentaria cuesta unos US$755 (agosto 2026).
4. Los venezolanos ya pagan suscripciones en US$: Netflix desde US$3,99, Spotify US$6,49 (estudiante US$3,49), Google AI Plus US$4,99, Disney+ US$12,49.
5. Precio recomendado para Venezuela: **US$2,99 al mes o US$24 al año** para el plan individual, fijado en US$ y cobrado en Bs a la tasa BCV del día. Plan familia de **US$4,99 al mes**. Plan docente o escuela por aula.
6. Precio recomendado para el resto de LatAm: **US$3,99 a 4,99 al mes, o US$29,99 a 39,99 al año**, en moneda local. Argentina más barato.
7. Stripe no opera con empresas venezolanas (lista oficial, dic-2026). Paddle bloquea a Venezuela como vendedor y como comprador. Hotmart solo acepta compradores venezolanos con tarjetas extranjeras en US$.
8. En Venezuela casi no existe el cobro recurrente automático. Lo realista es vender **períodos prepagados** (mes, trimestre o año) por pago móvil, con verificación automática (Pabilo o API C2P bancaria), USDT o Binance Pay, y Cashea para el plan anual.
9. Google Play admite a Venezuela para registro de comerciantes. Empaquetar la PWA (TWA) permite el cobro recurrente para usuarios con tarjeta y para el resto de LatAm.
10. Riesgos principales:
    - Inflación de 306,8 % interanual (noviembre 2026) y brecha cambiaria de alrededor de 16 %.
    - Fraude digital de +228 % en 2025, que genera desconfianza.
    - Cobro a menores: debe pagar el representante.
    - Sanciones en flexibilización, pero con bancos y procesadores cautelosos.
    - Nuevas reglas de facturación del SENIAT.

---

## 2. Capacidad de pago en Venezuela

| Indicador | Valor | Fecha | Fuente |
|---|---|---|---|
| Salario mínimo legal | Bs 130 (alrededor de US$0,14), congelado desde marzo de 2022 | dic-2026 | https://www.bloomberglinea.com/economia/lista-de-paises-con-el-salario-minimo-mas-bajo-de-latinoamerica-al-cierre-de-2026/ (04-dic-2026) |
| Ingreso mínimo integral (sector privado y público activos) | US$240 al mes: Bs 130 + US$200 de "Ingreso Integral" (ex bono de guerra) + US$40 de cestaticket, pagados en Bs a tasa BCV. No se usan para calcular prestaciones. | anunciado el 30-abr-2026 | https://eldiario.com/2026/04/30/gobierno-aumento-salario-minimo/ ; https://www.infobae.com/venezuela/2026/05/05/venezuela-aplaza-de-nuevo-la-reforma-salarial-el-aumento-a-240-dolares-ira-en-bonos-no-en-salario/ |
| Pensión | US$70 | abr-2026 | https://eldiario.com/2026/04/30/gobierno-aumento-salario-minimo/ |
| Remuneración promedio, asalariado privado (ENCOVI) | US$230,1 al mes. Público: US$116,9. Cuenta propia: US$171,0. | datos de mayo 2025, publicados el 07-may-2026 | https://elucabista.com/wp-content/uploads/2023/01/ENCOVI-2025_presentacion_UCAB-07-05-2026.pdf |
| Salario promedio, sector industrial (Conindustria) | Alrededor de US$550 al mes. Obreros: US$298. Técnicos: US$500. Gerentes: más de US$1.150. | 2T-2026 (publicado el 03-sep-2026) | https://eldiario.com/2026/09/03/aumento-salarios-conindustria/ |
| Docentes de colegios privados | US$330 a 380 al mes (salario integral promedio) | 02-jun-2026 | https://eldiario.com/2026/06/02/salario-docentes-colegios-privados/ |
| Canasta alimentaria familiar (Cendas-FVM) | US$755,36 (Bs 581.625) en agosto. US$730,59 en abril. US$677,17 en enero. | ago-2026 | https://finanzasdigital.com/canasta-alimentaria-familiar-subio-12-5-en-agosto-y-alcanzo-los-bs-581-625/ ; https://finanzasdigital.com/canasta-alimentaria-abril-2026/ |
| Pobreza de ingresos (hogares) | 68,5 %. Extrema: 31,7 %. | ENCOVI 2025 (publicada en may-2026) | https://finanzasdigital.com/encovi-pobreza-venezuela-2025/ |
| Bonos estatales | 76,7 % de los hogares recibió al menos un bono. Valor promedio por hogar: US$37,6. | ENCOVI 2025 | PDF ENCOVI (arriba) |
| Remesas (total) | US$3.500 a 4.000 millones al año, alrededor de 4 % del PIB. Remesa promedio de unos US$80 al mes según Oliveros; otra estimación da unos US$65. | 13-may-2026 | https://lapatilla.com/2026/05/13/asdrubal-oliveros-remesas-en-venezuela-alcanzan-los-cuatro-mil-millones-de-dolares/ |
| Hogares que reciben remesas | 23,4 % (ENCOVI 2021, vía Anova). **[NO VERIFICADO para 2025-2026]**: la presentación de ENCOVI 2025 no lo publica. | 2021 | https://www.lasillavacia.com/red-de-expertos/viviendo-del-exterior-la-fuerza-de-las-remesas-en-venezuela/ |
| Peso de las divisas en las transacciones | Ecoanalítica: 84,2 % en Bs y 10,2 % en US$ (abril 2025). Otras mediciones por ciudad daban 45 % a 67 % en divisas. **[No hay cifra de 2026 verificada.]** | abr-2025 | https://www.bloomberglinea.com/latinoamerica/venezuela-esta-realmente-ante-una-rebolivarizacion-de-su-economia-el-dolar-sigue-fuerte/ |
| Inflación (BCV) | Noviembre: 3,7 % mensual (la menor en 26 meses). 306,8 % interanual. 258,2 % acumulada en el año. | dic-2026 | https://finanzasdigital.com/inflacion-venezuela-noviembre-2026/ ; https://www.portafolio.co/internacional/inflacion-en-venezuela-baja-al-3-7-en-noviembre-y-alcanza-su-menor-nivel-en-mas-de-dos-anos-507587 |
| Tipo de cambio BCV | 939,5581 Bs/US$ | 15-dic-2026 | https://finanzasdigital.com/tasa-de-cambio-bcv-15-diciembre-2026/ |
| Paralelo (Binance P2P USDT) | 1.092,18 Bs/US$. Brecha de alrededor de 16,6 % (19,2 % el 26-nov). | 08-dic-2026 | https://www.elcaribe.com.do/panorama/dolar-venezuela-hoy-8-diciembre-2026/ |

**Lectura.** Un hogar asalariado formal ronda los US$230 a 550 por persona ocupada. Una suscripción de US$3 equivale al 1,25 % del ingreso integral de US$240, y es comparable con Netflix Básico (US$3,99). Más de US$5 al mes compite con Spotify y con gastos básicos.

---

## 3. Competencia venezolana: tabla con brechas

**Leyenda de brechas**
- G = gamificación
- P = práctica (simuladores o dinero ficticio)
- R = rigor y fuentes
- M = adaptación a menores
- L = moneda y contexto local (Bs, BCV, IGTF)
- O = uso sin conexión

| Actor | Qué ofrece y formato | Precio | Calidad aparente | Qué le falta | Fuente y fecha |
|---|---|---|---|---|---|
| **Banesco** | Responsabilidad social: becas UCAB, programa de microempresarios, alfabetización digital. Su programa de formación en línea gratuito tuvo 60.393 egresados en 2019. No se halló un curso o app de finanzas personales en 2026. | Gratis | Institucional, enfocado en emprendedores | G, P, M, L, O. Sin contenido juvenil ni de práctica. | https://finanzasdigital.com/banesco-presento-su-balance-social-primer-trimestre-2026/ (2026) ; https://lapatilla.com/2020/02/06/banesco/ (2020) |
| **Mercantil** | Jornadas presenciales de prevención de estafas en oficinas de Caracas; charlas para mujeres y niños en su hoja de ruta sostenible. No se halló un curso en línea. | Gratis | Puntual y presencial | G, P, M (digital), L, O | https://finanzasdigital.com/mercantil-impulsa-la-prevencion-de-estafas-en-linea-con-jornadas-educativas-en-sus-oficinas/ ; https://finanzasdigital.com/mercantil-presento-las-acciones-de-su-hoja-de-ruta-sostenible-de-2024/ **[fecha exacta no verificada]** |
| **BBVA Provincial / Fundación** | Portal "Adelante con tu futuro" con píldoras y un curso en línea para jóvenes; talleres con voluntarios. | Gratis | Correcto pero antiguo (2016-2018). **[Vigencia 2026 no verificada]** | G, P, L actualizado, O | https://www.bbva.com/es/sostenibilidad/la-fundacion-bbva-provincial-lanza-curso-digital-educacion-financiera-jovenes/ |
| **Bancamiga** | Charlas de ciberseguridad "en el marco de sus jornadas de educación financiera" (nov-2025). Formó a 4.061 emprendedores en 2025, con PNUD. Patrocinó Technovation Girls. | Gratis | Bueno para emprendedores; poco para personas | G, P, M, L, O | https://lapatilla.com/2025/11/28/bancamiga-impulsa-primer-ciclo-de-charlas-sobre-ciberseguridad-con-clientes/ ; https://lapatilla.com/2026/01/20/bancamiga-consolido-su-liderazgo-social-en-2025-impulsando-la-innovacion-el-emprendimiento-y-la-educacion/ |
| **BNC** | No se halló contenido educativo propio. Es aliado de la billetera Kontigo. | n/d | n/d | Todo | **[NO VERIFICADO]** ; https://www.criptonoticias.com/mercados/kontigo-activa-conversion-de-dolares-a-usdc-en-banco-nacional-de-credito-de-venezuela/ |
| **Banca en línea (estudio académico)** | Bancaribe, Banco de Venezuela, Activo (con UCAB), Bicentenario, Provincial y Banplus (podcasts) tienen portales o programas. El estudio concluye que la mayoría **no tiene mecanismos de control y seguimiento**, que el material no es individualizado y que el interés está más en vender productos. | Gratis | Básica | G, P, R pedagógico, O | https://www.redalyc.org/journal/880/88077329002/88077329002.pdf (datos 2022, publicado en mar-2024) |
| **Cashea** (BNPL) | No se halló contenido educativo. Tiene más de 10 millones de usuarios y 40.000 comercios. Es relevante como **medio de pago**: G-Talent vende cursos en cuotas con Cashea (mínimo US$25). | n/a | n/a | No es competidor de contenido | https://ecosistemastartup.com/cashea-levanta-100m-en-2026-lecciones-para-founders-latam/ (2026) ; https://www.g-talent.net/blogs/noticias/g-talentnet-y-cashea-se-alian-para-impulsar-la-educacion-online-en-venezuela |
| **Ubii** | Pagos (app, POS, tarjeta, "Cobro Activo" por pago móvil). No se halló contenido educativo. | n/a | n/a | No es competidor de contenido | https://www.descubre.vc/ubii ; https://apps.apple.com/ve/app/cobro-activo/id1565024328 |
| **Yummy** | No se halló contenido educativo. | n/a | n/a | **[NO VERIFICADO]** | (sin fuente) |
| **Kontigo** (neobanco en USDC) | Dice "fomentar la educación financiera" con círculos de confianza. Producto: ahorro en USDC, crédito, BTC con pago móvil. Sufrió un hackeo a 1.005 usuarios en ene-2026 y hay una investigación de autoridades de EE. UU. | App gratis | Producto financiero, no educativo | G, P, R, M | https://dplnews.com/?p=226162 ; https://www.diariobitcoin.com/empresas/autoridades-de-eeuu-abren-investigacion-en-contra-de-la-app-cripto-venezolana-kontigo/ |
| **Binance Academy** (español) | Artículos, cursos y "Learn and Earn" con recompensas en tokens. 3,1 millones de personas completaron cursos. | Gratis | Buena en cripto; sesgo comercial | M (Binance exige mayoría de edad), L (Bs, presupuesto), finanzas personales generales | https://www.iprofesional.com/finanzas/387977-educacion-cripto-clave-para-el-futuro-del-ecosistema (05-ago-2026) |
| **G-Talent** (plataforma de origen venezolano) | Más de 90 cursos de finanzas en video (flujo de caja, presupuesto, Excel, Power BI, cripto con Lilue García) y certificaciones. Membresías: PLUS US$67 al año en promoción (normal US$120) y LITE US$15,99 al mes. Acepta Bs, Cashea, pago móvil y Zelle (manual, enviando el ID a soporte). | Cursos de US$12,99 (normal US$27); certificaciones de US$47 a 67 | Profesional y orientada al empleo | G, P (simuladores), M (no es para adolescentes), noticias, O. Es su competidor más cercano en precio y pagos locales. | https://www.g-talent.net/collections/finanzas (consultado el 16-dic-2026) ; https://www.g-talent.net/pages/black-friday |
| **Junior Achievement Américas, "Domino Mis Cuentas"** | Programa escolar de educación financiera con Deloitte en 13 países, Venezuela incluida, desde mar-2026. | Gratis (escuelas) | Metodología probada **[alcance en Venezuela no verificado]** | P digital, G, O, L | https://jaamericas.org/new-blog/domino-mis-cuentas |
| **Val-U** (startup venezolana) | Integra bitcoin y finanzas en el currículo escolar (por ejemplo, valor posicional con el precio de BTC). Más de 5.000 alumnos en Venezuela y México; forma a docentes. | **[Precio no verificado]** | Innovadora, nicho cripto | Educación financiera general amplia, G, laboratorios | https://www.criptonoticias.com/comunidad/democratizando-educacion-financiera-ninos-venezolanos-bitcoin/ (12-may-2026) |
| **UCAB / Global Money Week 2026** | Eventos estudiantiles (con Polonia y la Fundación Czepczyński). | Gratis | Puntual | Continuidad | https://www.gov.pl/web/venezuela-en/poland-ucab-and-the-czepczynski-family-foundation-promote-financial-education-in-venezuela-during-global-money-week-2027 |
| **Bolsa de Valores de Caracas / SUNAVAL** | Convenio con la UCV para cultura bursátil; diplomado en Finanzas Sostenibles con PNUD; "escuela virtual" de SUNAVAL **[no verificada]**. | Variable | Técnico, para adultos | M, G, P | https://finanzasdigital.com/bolsa-de-valores-de-caracas-y-ucv-firman-convenio-educativo/ ; https://www.undp.org/es/node/573686 |
| **Podcast "Tertulia y Dinero"** | Conversación semanal sobre economía, banca y negocios en Venezuela (episodio del 13-dic-2026). | Gratis | Buen análisis; no es estructurado | Pedagogía, G, P, M | https://podcastrepublic.net/podcast/1569132015 |
| **Hotmart** (cursos hispanos) | Decenas de cursos genéricos de finanzas personales, por ejemplo "Código Libertad" a US$4,90 de lanzamiento. Compradores en Venezuela: **solo con tarjeta de un banco extranjero en US$**. | US$5 a 100+ (único pago) | Muy variable; sin curaduría | L, M, G, P, R | https://hotmart.com/es/marketplace/productos/codigo-libertad-tu-mapa-de-transformacion-financiera/Q105977730O ; https://help.hotmart.com/es/article/20545369199117/ |
| **Creadores venezolanos (Instagram, TikTok, YouTube)** | No se pudo verificar ningún creador venezolano grande y activo en 2026. Hay un antecedente: "Contando Manzanas" (Rodrigo Albornoz), con unos 20.000 seguidores en 2018. | Gratis o cursos propios | Variable | **[NO VERIFICADO: falta un mapeo manual de cuentas]** | https://elestimulo.com/elinteres/financiero-2/2018-04-17/proyecto-contando-manzanas-ensena-finanzas-a-los-venezolanos-inmigrantes/ |

**Conclusión competitiva.** La brecha más clara está en la **práctica con dinero ficticio**, los **retos diarios gamificados**, el **contenido adaptado a 14-17 años y a docentes**, la **contextualización en Bs, BCV, IGTF y pago móvil** y las **noticias con fuentes**. Nadie cubre ese conjunto. G-Talent es la referencia de precio y de medios de pago locales, pero apunta al adulto profesional.

---

## 4. Precios de suscripciones digitales: Venezuela y la región

### 4.1 Venezuela (todos los precios se publican en US$)

| Servicio | Precio en Venezuela | Fecha | Fuente |
|---|---|---|---|
| Netflix | Básico US$3,99 · Estándar US$5,99 · Premium US$7,99 al mes | 26-ene-2026 | https://eldiario.com/2026/01/26/cuanto-gasta-venezolano-ver-deportes-plataformas-streaming/ |
| Spotify Premium | Individual US$6,49 · Estudiantes US$3,49 · Duo US$8,99 · Familiar US$11,49 al mes. Prueba de 3 meses gratis hasta el 31-dic-2026. | consultado el 16-dic-2026 | https://www.spotify.com/ve/premium/ |
| Disney+ | Estándar US$12,49 al mes (US$103,99 al año) · Premium US$17,99 al mes (US$150,99 al año) | página del 11-dic-2025 | https://help.disneyplus.com/es-VE/article/disneyplus-price |
| Google AI (Gemini, incluye Google One) | AI Plus US$4,99 · AI Pro US$19,99 · Ultra desde US$99,99 al mes. Promoción de AI Plus en Venezuela: US$0,49 a 1,29 los primeros meses. | consultado el 16-dic-2026 ; promoción del 19-nov-2026 | https://gemini.google/ve/subscriptions/?hl=es-419 ; https://tecnobits.net/como-pagar-gemini-desde-venezuela-con-la-tarjeta-binance/ |
| Google One 100 GB | US$1,99 al mes (página LatAm). **[Precio específico de Venezuela no verificado]** | dic-2026 | https://one.google.com/about/plans?hl=es-419 |
| YouTube Premium | Disponible en Venezuela; Premium Lite llegó a Venezuela. **[Precio en Venezuela NO VERIFICADO]**. Referencia de EE. UU.: US$15,99 y Lite US$8,99 (abr-2026). | 2026 | https://support.google.com/youtube/answer/6307365 ; https://ppc.land/youtube-premium-lite-rolls-out-to-belgium-venezuela-peru-and-guatemala/ |
| ChatGPT | Plus US$20 al mes; Go US$8 al mes (precio global según un blog). **[Precio y aceptación de tarjetas en Venezuela no verificados]**. Fuentes de terceros dicen que solo funcionan tarjetas internacionales o virtuales. | 2026 | https://help.openai.com/es-419/articles/10421635 ; https://www.titikey.com/es/article/article-1777343758238 |
| Super Duolingo | US$7,99 al mes individual; familiar US$5,99 por miembro (Panamá, Venezuela y Ecuador). **[Fuente de terceros, fecha no verificada]** | s/f | https://www.papora.com/es/aprender-ingles/super-duolingo-precio/ |
| Platzi (precio global en US$, sin precio para Venezuela) | Basic US$49 al mes · Expert US$199 al año (normal US$249) · Duo US$259 al año | consultado el 16-dic-2026 | https://platzi.com/precios/ |
| G-Talent | PLUS US$67 al año (promoción) · LITE US$15,99 al mes · cursos de US$12,99 | consultado el 16-dic-2026 | https://www.g-talent.net/collections/finanzas |
| Google Play / App Store | Los servicios anteriores cobran en US$ en la tienda de Venezuela (inferido). **[Moneda oficial de facturación de Google Play y App Store para Venezuela NO VERIFICADA]**. Un usuario reporta que el saldo de tarjetas de regalo de EE. UU. no sirve con región Venezuela y que la tarjeta virtual de Binance sí funcionó. | nov-2026 | https://tecnobits.net/como-pagar-gemini-desde-venezuela-con-la-tarjeta-binance/ |

**Patrón.** El venezolano que paga suscripciones lo hace en US$ y casi siempre con una **tarjeta internacional o virtual** (Binance, Zinli, Ubii Visa prepagada). Los precios "Venezuela" de las globales están entre US$3,49 y 7,99.

### 4.2 Región: precios locales convertidos a US$

| Servicio | Colombia | México | Argentina | Perú | Fecha y fuente |
|---|---|---|---|---|---|
| Spotify Individual | COP 18.500 (≈US$5,28) | MXN 139 (≈US$7,01) | ARS 4.499 + impuestos (≈US$2,77 antes de impuestos) | S/ 20,90 (≈US$6,02) | 16-dic-2026: https://www.spotify.com/co/premium/ · /mx/ · /ar/ · /pe/ |
| Spotify Estudiantes | COP 10.100 (≈US$2,88) | MXN 74 (≈US$3,73) | ARS 2.299 (≈US$1,41) | S/ 11,90 (≈US$3,43) | ídem |
| Super Duolingo individual | COP 27.900 (≈US$7,96) | MXN 149 (≈US$7,51) | US$4,99 a 5,49 | S/ 29,90 (≈US$8,61) | Terceros, sin fecha: https://www.papora.com/es/aprender-ingles/super-duolingo-precio/ ; https://opentherank.com/es/education-pricing/duolingo/ **[no oficial]** |
| Coursera Plus | **[no verificado]** | MXN 670 al mes (≈US$33,8) o MXN 4.590 al año (≈US$231) | **[no verificado]** | **[no verificado]** | sep-2025: https://www.prnewswire.com/mx/comunicados-de-prensa/coursera-presenta-precios-adaptados-a-la-region-para-que-el-aprendizaje-sea-hasta-un-40-mas-asequible-en-mexico-302555599.html |
| Platzi | US$199 al año (precio único en US$) | ídem | ídem | ídem | https://platzi.com/precios/ (dic-2026) |
| Crehana Premium | **[no verificado]** | **[no verificado]** | **[no verificado]** | **[no verificado]**. En Bolivia: US$65 al año. | https://www.crehana.com/bo/premium/ **[fecha no verificada]** |
| Salario mínimo 2026 | COP 1.746.882 (≈US$446; ≈US$535 con auxilio de transporte) | ≈US$536,6 | ARS 406.400 (≈US$251) | S/ 1.230 (≈US$354) desde oct/nov-2026 | https://www.bloomberglinea.com/latinoamerica/salario-minimo-2027-que-paises-de-america-latina-ya-definieron-cuanto-subira-y-cuales-lo-negocian/ ; https://www.bloomberglinea.com/economia/lista-de-paises-con-el-salario-minimo-mas-bajo-de-latinoamerica-al-cierre-de-2026/ |

**Fuentes de las tasas de cambio**
- MXN: https://www.eldolar.info/es-MX/mexico/dia/20261214 (14-dic-2026).
- PEN: https://www.expreso.com.pe/economia/cual-es-el-precio-del-dolar-hoy-en-peru-asi-cotiza-el-tipo-de-cambio-este-domingo-13-de-diciembre-precio-dolar-hoy-peru-tipo-cambio-13-diciembre-noticia/1339455/ (13-dic-2026).
- COP y ARS: ticker de la página de Bloomberg Línea del 04-dic-2026.

**Peso de Spotify Individual sobre el ingreso de referencia**

| País | Precio Spotify | Ingreso de referencia | Peso |
|---|---|---|---|
| Venezuela | US$6,49 | US$240 (ingreso integral) | 2,7 % |
| Colombia | ≈US$5,28 | ≈US$446 (salario mínimo) | 1,2 % |
| México | ≈US$7,01 | ≈US$536,6 | 1,3 % |
| Argentina | ≈US$2,77 | ≈US$251 | 1,1 % |
| Perú | ≈US$6,02 | ≈US$354 | 1,7 % |

Venezuela es, en términos relativos, el país más caro para el usuario. Esto justifica un precio menor allí.

---

## 5. Medios de pago: qué sirve para el cobro recurrente y qué no

### 5.1 Uso real en Venezuela

- **Pago móvil:**
  - 42 % de las operaciones, con tarjetas de débito y crédito en 52 % y "otros" (Zelle, cripto) en 6 %, según Cavecom-e (23-mar-2026): https://finanzasdigital.com/cavecom-e-reporta-expansion-del-ecosistema-de-pagos-digitales-en-venezuela/
  - Otra declaración de Cavecom-e lo sube al 63 % de las operaciones comerciales (16-oct-2026): https://criptonoticias.com/comunidad/adopcion/pagomovil-63-operaciones-venezuela-compite-usdt
  - **Las cifras de Cavecom-e son inconsistentes entre sí.**
- **USDT y Binance P2P:** movió unos US$5.949 millones entre el 11-jun y el 20-oct-2026, el equivalente al 83 % de las divisas que inyecta el BCV (Ecoanalítica): https://finanzasdigital.com/mercado-p2p-binance-moviliza-83-por-ciento-divisas-bcv-ecoanalitica/
- **Binance Pay en comercios (vía Crixto):** el usuario paga en USDT con QR y el comercio recibe Bs en su banco (desde ago-2025): https://eldiario.com/2025/08/02/binance-pay-crixto-pagos-usdt-venezuela/ . **Tarjeta Binance** en despliegue gradual en Venezuela, útil para pagar suscripciones (04-sep-2026): https://eldiario.com/2026/09/04/tarjeta-binance-venezuela/
- **Cashea:** más de 10 millones de usuarios y 40.000 comercios (2026). Tuvo una filtración de datos en feb-2026 y fallas de pago con unos 200 comercios en nov-2026.
  - https://ecosistemastartup.com/cashea-levanta-100m-en-2026-lecciones-para-founders-latam/
  - https://lapatilla.com/2026/02/22/cashea-confirmo-filtracion-de-datos-de-sus-clientes-en-venezuela-que-tan-grave-es-el-incidente/
  - https://eldiario.com/2026/11/23/problemas-con-cashea/
- **Zelle:** uso extendido pero informal. Exige una cuenta en EE. UU. y tiene riesgo de cierre de cuentas. **[No hay datos de volumen de 2026]**: https://www.rankia.co/blog/inversion-finanzas-venezuela/7564844-zelle-venezuela-como-usar-riesgos
- **PayPal:** se puede recibir, pero retirar a un banco venezolano no es directo (AirTM, abr-2026): https://www.airtm.com/en/blog/personal-finances/how-to-withdraw-money-from-paypal-in-venezuela-2025/
- **Efectivo en divisas:** común en el comercio físico y sujeto a IGTF del 3 %. No sirve para una app.

### 5.2 Pasarelas y aptitud para suscripciones

| Opción | ¿Funciona con Venezuela? | ¿Cobro recurrente automático? | Comentario | Fuente y fecha |
|---|---|---|---|---|
| **Stripe** | **No** para empresas venezolanas (Venezuela no está en la lista; en LatAm solo Brasil y México) | — | Solo sería posible con una entidad extranjera, por ejemplo una LLC en EE. UU., sujeta a KYC. **[Viabilidad para dueños residentes en Venezuela no verificada]** | https://stripe.com/global (16-dic-2026) |
| **Paddle** | **No**: Venezuela figura como país no admitido y las transacciones se bloquean | — | Descartado | https://www.paddle.com/help/legal/sanctions/which-countries-are-supported-by-paddle |
| **Lemon Squeezy** | **[NO VERIFICADO]**: hay noticias de migración a Stripe | — | No recomendable | https://docs.lemonsqueezy.com/help/getting-started/supported-countries |
| **Hotmart** | Compradores en Venezuela solo con tarjeta extranjera en US$ (desde oct-2023); no acepta tarjetas venezolanas | Sí, con tarjeta | Útil solo para la diáspora y el resto de LatAm. Comisiones altas. | https://help.hotmart.com/es/article/20545369199117/ |
| **Google Play Billing** (si la PWA se publica como TWA en Play Store) | **Sí**: Venezuela admite registro de desarrollador y de comerciante, con moneda US$ | **Sí** | Mejor vía para el cobro recurrente real y para precios locales en LatAm. El venezolano necesita una tarjeta aceptada (internacional o Binance). Comisión de Google para suscripciones: 15 % **[dato conocido, no reverificado hoy]**. **[Pago al desarrollador en banco venezolano no verificado]** | https://support.google.com/googleplay/android-developer/answer/9306917?hl=es (©2026) |
| **App Store** (wrapper iOS) | Existe la tienda de Venezuela **[moneda y pagos no verificados]** | Sí | Comisión de 15 % a 30 %. Opcional en una segunda fase. | — |
| **Binance Pay Merchant** | Sí, con usuarios Binance (muy extendido en Venezuela); comercios vía Crixto | **Sí, con "Direct Debit"** (contratos periódicos, aviso 24 h antes; requiere aprobación de Binance) | Encaja con el público adulto venezolano. No sirve para menores (cuentas 18+). | https://developers.binance.com/docs/binance-pay/api-directdebit-pay-apply (changelog 2025-06) |
| **Pago móvil con verificación automática** (Pabilo, plugin WooCommerce) | Sí: Banco de Venezuela, Mercantil, Banesco, Provincial | **No** (cada período se paga a mano) | Genera un enlace por pedido y verifica por webhook. Ideal para prepago mensual, trimestral o anual. **[Tarifas no verificadas]** | https://es-mx.wordpress.org/plugins/pabilo-payment-gateway-for-woocommerce/ (v1.0.5, mar-2026) |
| **Mercantil C2P / botón de pago** | Sí (C2P: el comercio cobra con la clave del cliente y un OTP) | No | Documentación solo de terceros. **[Producto oficial de botón web no verificado]** | https://www.mintlify.com/Zeto96/tmt-doc-6/api-reference/payments/mercantil |
| **Activo Banco Universal (APIs para empresas)** | Sí (2026) | **[No verificado]** | Alternativa de integración bancaria directa | https://ecosistemastartup.com/?p=101347 |
| **Ubii Pagos** | Sí (Cobro Activo por pago móvil; POS) | No | No se halló una API pública de checkout web. **[No verificado]** | https://apps.apple.com/ve/app/cobro-activo/id1565024328 |
| **Instapago** | Sí (tarjetas, Bs) | **No** (sin pagos recurrentes) | | https://cartdna.com/es-mx/shopify-payment-methods/instapago |
| **Cashea** | Sí (G-Talent lo usa para cursos de más de US$25) | No (son cuotas de una compra) | Ideal para vender el **plan anual** en cuotas sin intereses | https://www.g-talent.net/blogs/noticias/g-talentnet-y-cashea-se-alian-para-impulsar-la-educacion-online-en-venezuela |
| **Zelle / transferencia en Bs / PayPal** | Sí, manual | No | Conciliación manual y riesgo de fraude o reversos. Solo como respaldo. | ver 5.1 |
| **Tarjetas de regalo de Google Play** | **[NO VERIFICADO]**: no se confirmó su venta oficial en Venezuela; el saldo de EE. UU. falla con región Venezuela | — | No confiar en esta vía | https://support.google.com/googleplay/answer/3422734?hl=es |

**Esquema recomendado**

1. **Venezuela:** precio en US$ y cobro en Bs a la tasa BCV del día por pago móvil, con verificación automática y **períodos prepagados**: mensual, trimestral con descuento y anual con descuento, este último también en cuotas con Cashea. Como alternativa en divisas, USDT o Binance Pay (Direct Debit para la renovación automática de adultos). Recordatorios de renovación por correo o push. Así se evita depender de tarjetas.
2. **Resto de LatAm y diáspora:** Google Play Billing (TWA) con precios locales por país. Opcionalmente, Hotmart o una entidad extranjera con Stripe para la web.
3. **Escuelas y docentes:** facturas por período escolar, por transferencia en Bs o en divisas.

### 5.3 Impuestos y facturación

- **IVA 16 %:** alícuota general. Conviene publicar los precios con IVA incluido. **[Alícuota vigente para servicios digitales de educación no reverificada; existen exoneraciones vigentes por decreto de ene-2026 cuyo alcance no se verificó]**: https://www.pwc.com/ve/es/assets/documentos/stl/NAC-Exoneracion-IVA-Decreto-5207-Ene2026.pdf
- **IGTF:**
  - 3 % sobre pagos en divisas o cripto fuera del sistema financiero nacional; se calcula sobre el total con IVA.
  - Desde jul-2024 la alícuota es del 0 % para transacciones en Bs y para ciertas operaciones de personas jurídicas.
  - Las personas naturales que pagan sin intermediación financiera siguen al 3 %.
  - **Cobrar en Bs evita el IGTF al cliente.**
  - Fuentes: https://www.pwc.com/ve/es/publicaciones/assets/PublicacionesNew/Boletines/Modificación de la Alícuota de IGTF 2 al 0 (Julio 2024).pdf ; https://www.forvismazars.com/ve/en/insights/forvis-mazars-insights/se-fija-en-0-la-alicuota-del-igtf ; uso vigente reportado en jul-2026: https://www.diariolasamericas.com/america-latina/nueva-ley-impuestos-caos-la-economia-venezuela-n4245986
  - Hay una reforma tributaria en discusión (08-dic-2026): https://eldiario.com/2026/12/08/reforma-tributaria-seniat-an/ **[contenido no verificado]**
- **Facturación SENIAT:**
  - La **Providencia SNAT/2026/00093** (Gaceta Oficial N° 43.484, 21-oct-2026) permite emitir facturas por medios digitales o electrónicos, imprentas digitales autorizadas o máquinas fiscales, que pasan a ser opcionales.
  - Plazo de adaptación de 180 días: vigencia esperada en abr-2027.
  - Fuentes: https://www.crowe.com/ve/news/analisis-de-la-nueva-providencia-administrativa-snat202600093 ; https://assets.kpmg.com/content/dam/kpmgsites/ve/pdf/2026/11/Nuevas%20normas%20para%20la%20emisi%C3%B3n%20de%20facturas%20y%20otros%20documentos%20fiscales.pdf.coredownload.inline.pdf
  - Para vender en Venezuela hace falta RIF jurídico y facturar vía **imprenta digital autorizada**, con integración por API desde la app.

---

## 6. Rango de precio recomendado

### 6.1 Venezuela

| Plan | Precio sugerido | En Bs (tasa BCV del 15-dic-2026: 939,56) | Justificación |
|---|---|---|---|
| **Gratis** (se mantiene) | US$0 | — | Lecciones base, un reto diario y noticias. Es el embudo y la misión social. |
| **Premium individual mensual** | **US$2,99** (rango US$2,49 a 3,49) | ≈Bs 2.809 | Por debajo de Netflix Básico (US$3,99) y de Spotify Estudiantes (US$3,49). Es el 1,25 % del ingreso integral de US$240. G-Talent LITE cuesta US$15,99, así que Rubicon queda muy por debajo con más interactividad. |
| **Premium trimestral** | US$7,99 (≈11 % de descuento) | ≈Bs 7.507 | Reduce la fricción de pagar a mano cada mes por pago móvil |
| **Premium anual** | **US$24** (rango US$19,99 a 29,99), en cuotas con Cashea | ≈Bs 22.549 | US$2 al mes. Comparable con G-Talent PLUS (US$67 en promoción), que es un producto adulto. |
| **Familia** (1 representante + hasta 3 jóvenes, con panel del representante) | **US$4,99 al mes o US$39 al año** | ≈Bs 4.688 al mes | El adolescente no paga: paga el representante. Se ancla bajo Spotify Duo (US$8,99). |
| **Docente** | US$1,99 al mes o gratis con verificación | — | Los docentes privados ganan entre US$330 y 380 y los públicos menos. Son prescriptores y canal de adquisición. |
| **Escuela o aula** (hasta 40 alumnos, panel docente, reportes) | US$15 a 25 al mes por aula, o US$0,50 a 1 por alumno al mes, facturado por lapso escolar | — | La compra institucional evita el problema de cobrar a menores. Hay competencia gratuita de JA y Val-U, así que hay que diferenciarse por la práctica y los reportes. |

**Reglas**
- Precio ancla en US$ y cobro en Bs a la tasa BCV del día. No conviene fijar precios en Bs: la inflación es de 3,7 % mensual y 306,8 % interanual.
- Revisar el ancla en US$ cada 6 meses.
- Precio de lanzamiento: primer mes a US$0,99 o una prueba de 7 días, en la línea de la promoción de Google AI Plus en Venezuela.

### 6.2 Resto de América Latina

| País | Mensual sugerido | Anual sugerido | Referencia |
|---|---|---|---|
| Colombia | COP 14.900 a 17.900 (≈US$4,25 a 5,11) | COP 119.000 a 149.000 | Spotify Individual COP 18.500 |
| México | MXN 79 a 99 (≈US$4,0 a 5,0) | MXN 649 a 799 | Spotify MXN 139; Duolingo MXN 149 |
| Perú | S/ 14,90 a 17,90 (≈US$4,3 a 5,2) | S/ 119 a 149 | Spotify S/ 20,90 |
| Argentina | US$2,99, o ARS ≈4.500 a 5.000 + impuestos con ajuste trimestral | US$24 | Spotify ARS 4.499 (≈US$2,77) |
| Diáspora (EE. UU., España) | US$5,99 a 7,99 | US$49 a 59 | Producto premium en moneda fuerte |

**Justificación**
- Estos precios quedan por debajo de Spotify y Duolingo en cada país, y entre un tercio y la mitad de Platzi (US$199 al año) o Coursera México (≈US$231 al año).
- Rubicon es nicho y nuevo: su precio debe ser de "segunda suscripción".
- Google Play permite fijar precios por país y gestiona los impuestos locales.

### 6.3 Qué justifica cobrar ("más calidad que cualquier opción venezolana")

Para el plan premium:
- Laboratorios ilimitados.
- Informes de análisis de empresas completos.
- Retos avanzados y ligas.
- Certificados verificables.
- Modo sin conexión completo.
- Panel del representante o docente.
- Noticias con alertas.
- Simuladores con datos de BCV, IGTF y pago móvil reales.

Lo esencial (lecciones base y un reto al día) debe seguir gratis, por misión y por la baja capacidad de pago.

---

## 7. Riesgos

| Riesgo | Situación (fecha y fuente) | Mitigación |
|---|---|---|
| **Sanciones y desbancarización** | OFAC flexibilizó con las licencias GL 56 y GL 57 (14-abr-2026): se suspenden sanciones a Banco de Venezuela, Banco Digital de los Trabajadores y Banco del Tesoro, y se permiten servicios financieros. Hubo licencias modificadas el 28-sep-2026 **[contenido no verificado]**. Aun así, Paddle bloquea a Venezuela y los bancos extranjeros son cautelosos. Kontigo está investigada en EE. UU. por mover fondos con el Banco de Venezuela. Fuentes: https://www.lexis.com.ec/noticias/estados-unidos-levanta-sanciones-al-banco-central-de-venezuela-y-banca-publica ; https://ofac.treasury.gov/recent-actions/20260928 ; https://www.diariobitcoin.com/empresas/autoridades-de-eeuu-abren-investigacion-en-contra-de-la-app-cripto-venezolana-kontigo/ | No depender de una sola pasarela. Evitar bancos públicos sancionados o recién liberados como cuenta receptora del flujo internacional. Consultar a un abogado de sanciones si se usa una entidad en EE. UU. |
| **Cobro a menores (14-17)** | La LOPNNA reconoce una capacidad progresiva y el deber de orientación de padres y representantes. No hay una norma clara sobre compras en línea de adolescentes **[régimen específico no verificado]**: https://oig.cepal.org/sites/default/files/2007_lopnna_ven.pdf ; https://vlexvenezuela.com/vid/capacidad-ejercicio-ninos-adolescentes-795801717 . Binance exige mayoría de edad. | El pago lo hace siempre el representante, con una cuenta de representante vinculada y consentimiento explícito. Sin compras dentro de la cuenta del menor y sin anuncios dirigidos a menores. Plan escuela como vía institucional. Minimizar los datos del menor. |
| **Confianza y fraude** | Fraude digital en Venezuela +228 % en 2025 (AppGate, el mayor alza de LatAm). Sudeban alertó sobre nuevas modalidades (14-may-2026). Filtración de datos de Cashea (feb-2026) y hackeo de Kontigo (ene-2026). Fuentes: https://bloomberglinea.com/tecnologia/de-venezuela-a-el-salvador-los-paises-de-latam-donde-mas-aumento-el-fraude-digital/ ; https://eldiario.com/2026/05/14/estafa-digital-sudeban/ | Nunca pedir claves bancarias ni capturas de pantalla por WhatsApp. Usar verificación automática por webhook. Publicar RIF, razón social y canales oficiales verificados. Factura SENIAT. Política de reembolso clara. Contenido antifraude gratuito como gancho de confianza. |
| **Inflación y tipo de cambio** | Inflación interanual de 306,8 % (nov-2026), aunque la mensual baja a 3,7 %. Brecha BCV-Binance de alrededor de 16,6 % (08-dic-2026). Fuentes: ver sección 2. | Precio en US$ y cobro en Bs a la tasa BCV del día. Recalcular a diario de forma automática. Si se cobra en USDT, usar el precio en US$ sin recargo por la brecha. |
| **Volatilidad de ingresos y alta morosidad** | El 68,5 % de los hogares es pobre (ENCOVI 2025). El ingreso integral es casi todo bonos. | Freemium generoso, planes anuales en cuotas con Cashea, plan familia y canal B2B escolar. Medir la conversión, que en edtech LatAm suele estar entre 1 % y 5 % **[cifra de referencia no verificada]**. |
| **Dependencia de tiendas de apps** | 15 % a 30 % de comisión y reglas de "Familias" si el público incluye menores **[política no reverificada]**. | Combinar: web con pago local en Venezuela y tienda de apps para el resto. |
| **Cumplimiento tributario** | IVA 16 %, IGTF 3 % en divisas y nueva providencia de facturación (vigencia esperada en abr-2027). Reforma tributaria en curso (dic-2026). | Asesor tributario local, imprenta digital integrada por API y precios con IVA incluido. |
| **Calidad y rigor** | El público incluye menores y el informe de análisis de empresas puede leerse como asesoría de inversión. **[Regulación SUNAVAL sobre recomendaciones no verificada]** | Aviso de "contenido educativo, no asesoría". Fuentes citadas. Revisión editorial. Comité o asesor financiero acreditado. |

---

## 8. Lo que no se pudo verificar (pendientes)

- Precio de YouTube Premium en Venezuela.
- Precio y moneda de ChatGPT Go o Plus en Venezuela, y aceptación de tarjetas venezolanas.
- Precio oficial de Duolingo en Venezuela, que solo viene de un sitio de terceros.
- Moneda oficial de facturación de Google Play y App Store en Venezuela, y forma de pago al desarrollador venezolano.
- Venta oficial de tarjetas de regalo de Google Play en Venezuela.
- Porcentaje de hogares que reciben remesas o ingresos en divisas en 2025-2026.
- Volumen de Zelle en 2026.
- Contenido educativo de BNC, Cashea, Ubii y Yummy, con resultado negativo en búsquedas.
- Lista de creadores venezolanos grandes y activos de finanzas personales en Instagram, TikTok y YouTube; requiere revisión manual.
- Tarifas de Pabilo, Binance Pay (tras el fin de la exención del 02-jul-2026) y Ubii.
- Alcance en Venezuela de JA "Domino Mis Cuentas"; precio de Val-U.
- Contenido de las licencias OFAC del 28-sep-2026 y de la reforma tributaria de dic-2026.
- Alícuota de IVA aplicable a la educación digital y exoneraciones vigentes.
