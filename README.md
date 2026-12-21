# Rubicon Educación

La experiencia de alumno incluye **24 módulos gratuitos, 72 microlecciones y 24 pruebas de módulo**. Los cuatro pilares están distribuidos en cinco niveles. El [catálogo](src/curriculum/catalog.ts) conserva los enlaces históricos y las claves que identifican el progreso.

La rama de referencia es `main`. [La beta de Ample](https://rubicon-beta.ample.run/) tiene un ciclo de publicación independiente. Para saber qué versión tienes abierta consulta **Yo**. Codex y Claude Code comparten la [guía de trabajo](AGENTS.md).

## Probar la experiencia de alumno

Usa Node.js 24 y una terminal POSIX. Estos comandos sirven el candidato en el equipo local con una base temporal.

```sh
npm ci
npm run build:comunidad
HOST=127.0.0.1 PORT=8787 DB_PATH=:memory: STATIC_DIR=dist-comunidad CUENTAS=0 PLUS=0 PULSO_SERVICIO=0 npm run servidor
```

Abre [Inicio](http://127.0.0.1:8787/). El progreso de práctica se conserva en el navegador. Usa un perfil de prueba para empezar desde cero.

| Sección | Qué puedes probar |
| --- | --- |
| [Aprender](http://127.0.0.1:8787/#ruta) | Empezar, retomar, hacer el test de ubicación y recorrer los cinco niveles hasta el [proyecto final](http://127.0.0.1:8787/#curso/proyecto-final). |
| Aprender → Más opciones | Explorar el [perfil voluntario de 12 preguntas](docs/audits/perfil-comparado.md). El test de conocimientos se abre al terminar las 72 lecciones. Ninguno certifica aptitud para invertir. |
| [Laboratorios](http://127.0.0.1:8787/#laboratorios) | Banco, tasas, devaluación, [Radar de Carteras](http://127.0.0.1:8787/#radar-carteras) y [El Enjambre](http://127.0.0.1:8787/#el-enjambre). |
| [El Pulso](http://127.0.0.1:8787/#el-pulso) | Tres [lecturas históricas con fuentes](docs/el-pulso-integracion.md). El buzón de ensayo es local. |

El [Radar](docs/audits/radar-instrumentos.md) usa series simuladas con referencias a instrumentos reales y seis gráficos de riesgo. El Enjambre reproduce tres simulaciones en 3D y ofrece barras cuando falta WebGL. Los titulares escritos por el alumno usan una aproximación local. Los insumos proceden de [portfolio-radar](https://github.com/mastergio1/portfolio-radar/tree/66f441892c8284da5b660e175cf3f1857994a3ff) y [ENJAMBRE-AI-AGENTS](https://github.com/mastergio1/ENJAMBRE-AI-AGENTS/tree/fc795b885c989d59061ea8e98493e1d589e755b5). Los generadores opcionales están en [radar.py](scripts/radar.py) y [enjambre-replays.py](scripts/enjambre-replays.py). La aplicación incluye los resultados y funciona sin instalar Python. Las cifras de práctica son ficticias. La revisión financiera corresponde al equipo humano.

## Pruebas locales

```sh
npx playwright install chromium webkit
npm test
npm run build
npm run test:e2e
npm run test:buzon
```

La suite de navegador utiliza cuatro servidores locales y datos de prueba. Para probar el candidato en WebKit, con Chromium y WebKit instalados por Playwright, usa `npm run test:e2e -- --browser=webkit candidato.spec.ts perfil-beta.spec.ts enjambre.spec.ts pulso-muestras.spec.ts`. El buzón de ensayo comprueba altas, bajas, reintentos y ediciones simuladas de diario y fin de semana en ambos motores.

| Comando | Carpeta | Alcance |
| --- | --- | --- |
| `npm run build:comunidad` | `dist-comunidad` | Candidato de alumno con 24 módulos y API local. |
| `npm run build` | `dist` | Distribución histórica de ocho módulos para regresión. |
| `npm run build:editorial` | `dist-editorial` | Vista de revisión con borradores. |
| `npm run build:comunidad-completa` | `dist-completa` | Pruebas de funciones opcionales con datos ficticios. |
| `npm run build:buzon` | `dist-buzon` | Prueba del boletín en memoria. |

Las cuentas, Plus y el servicio de suscripción se habilitan solo mediante configuración explícita. En una prueba de guardado con dos avances diferentes, la sincronización espera a que se elija una copia. Queda pendiente arbitrar escrituras simultáneas desde dos sesiones ya abiertas antes de habilitar el servicio. Ejecutar las pruebas o actualizar GitHub no publica una nueva versión en Ample.
