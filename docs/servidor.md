# Servidor de la comunidad

Rubicon funciona completo sin servidor: lecciones, retos, racha, temporadas, modo aula y piloto viven en el teléfono. El servidor solo agrega lo que necesita a otras personas:

- **Liga de la semana:** grupos de hasta 15 personas que suman XP de lunes a domingo. Sube 1 de cada 3 personas con XP (hasta 3); los 3 últimos bajan, pero solo en grupos de 10 o más. Hay seis ligas: Bronce, Plata, Oro, Zafiro, Rubí y Diamante. La semana de un grupo se cierra la primera vez que alguien de ese grupo abre la comunidad la semana siguiente: desde ahí el resultado queda guardado y los días que lleguen tarde ya no lo cambian. Quien se salta semanas entra en la liga que le dejó su última semana jugada.
- **Amigos por solicitud:** se pide amistad con un código (`AMIGO-K7M2Q9XB`) o un enlace de invitación, y la otra persona tiene que **aceptar**. Hasta entonces no ve nada ni puede animar. «Rechazar» y «Bloquear» impiden nuevas solicitudes de esa persona (sin avisarle). Cada uno puede cambiar su código si lo publicó por error. Los amigos ven la racha del otro, si ya jugó hoy, su XP de la semana y la **racha juntos** (días seguidos en que jugaron los dos), y pueden animarse una vez por día a quien todavía no jugó.
- **Avisos:** un recordatorio diario a la hora que cada persona elige, solo si ese día todavía no jugó, y como mucho un aviso al día con los ánimos de sus amigos. Usa Web Push, sin apps de terceros.

## Qué datos guarda (y cuáles no)

| Guarda | No guarda |
|---|---|
| Apodo elegido de dos listas cerradas («Colibrí Constante»), con rasgos que no cambian con el género | Nombre, correo, teléfono, colegio |
| País del paquete (para la bandera) y zona horaria (para saber qué día es «hoy» y la hora del aviso) | Respuestas, lecciones, aciertos |
| Días con actividad y su XP (los de hace más de 400 días se borran solos) | Ubicación o dirección IP en la base de datos |
| Racha que informa la app, amigos, solicitudes (30 días), bloqueos, liga de cada semana (8 semanas), ánimos (7 días) | Contraseñas: la sesión es un código al azar guardado en el teléfono |
| Fecha de creación y último día de uso: **un perfil sin uso en 6 meses se borra con todo lo suyo** | |
| Si activa avisos: hora e identificador técnico del servicio de avisos del navegador (se borran al desactivarlos) | |

Qué ve quién: en la liga, cualquiera del grupo ve el apodo, el país y la XP de la semana. Solo los amigos aceptados ven además la racha y si ya jugó hoy. Como el apodo no es texto libre, nadie puede escribir su nombre ni un insulto. «Salir y borrar mis datos» elimina el perfil, los amigos, las solicitudes, las ligas y los avisos del servidor; el progreso del teléfono no se toca.

## Ponerlo en marcha

Necesita Node 22.13 o más reciente (usa `node:sqlite`, incluido en Node) y un disco que no se borre entre reinicios.

```bash
npm ci
```

```bash
npm run servidor:claves
```

Ese comando imprime `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `VAPID_SUBJECT`. Guárdalas como variables de entorno del servidor (no en el repositorio). Cambia `VAPID_SUBJECT` por un correo de contacto real del proyecto: los servicios de avisos lo usan si hay un problema.

```bash
npm run build:comunidad
```

```bash
PORT=8787 DB_PATH=./datos/comunidad.db STATIC_DIR=dist-comunidad npm run servidor
```

Así el mismo servidor sirve la app y la comunidad en `/api`, en un solo dominio. Los avisos necesitan HTTPS (en `localhost` funcionan sin él para probar).

### Variables

| Variable | Para qué | Por omisión |
|---|---|---|
| `PORT`, `HOST` | Dónde escucha | `8787`, `0.0.0.0` |
| `DB_PATH` | Archivo SQLite | `./datos/comunidad.db` |
| `STATIC_DIR` | Carpeta de la app construida con `npm run build:comunidad` | — (solo API) |
| `ALLOWED_ORIGINS` | Dominios de la app si se sirve aparte (separados por comas) | — |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Avisos | sin avisos |
| `TRUST_PROXY=1` | Detrás de Ample, Render, Railway u otro proxy: toma la dirección que el proxy agrega **al final** de `X-Forwarded-For` (las anteriores las escribe el cliente) y envía `Strict-Transport-Security`. En Fly.io (`FLY_APP_NAME` presente) usa `Fly-Client-IP` | apagado |
| `ANY_DAY=1` | Acepta cualquier fecha de «hoy» (pruebas y demostraciones con `?hoy=`) | apagado |
| `PLUS_SECRET_FILE` | Archivo donde el servidor crea (la primera vez) y guarda la clave que firma los comprobantes Plus. Va en el disco persistente | clave nueva en cada arranque |
| `PLUS_WHATSAPP` | WhatsApp de ventas de Plus, solo dígitos con código de país (`58414…`). Sin él, la app dice que la venta abre pronto | — |
| `PLUS=0` | Apaga las rutas de Plus | encendido |

Si la app se publica en otro dominio (por ejemplo un hosting estático), constrúyela con `VITE_API_URL=https://api.tu-dominio/api npm run build` y pon ese dominio en `ALLOWED_ORIGINS`.

### Dónde alojarlo

Cualquier servicio que corra Node con disco persistente: un VPS pequeño, Render, Railway o Fly.io (con volumen). Para el piloto alcanza la opción más pequeña: SQLite aguanta miles de personas en un solo proceso. Haz copia diaria con `POST /api/tareas` y `BACKUP_DIR` (usa `VACUUM INTO`, consistente con el servidor en marcha). No copies solo el `.db` con `cp` en caliente: lo que está en el WAL se pierde. **Corre una sola instancia por base**: si un despliegue arranca la versión nueva junto a la vieja, `busy_timeout` las hace esperar unos segundos en vez de fallar, pero no está pensado para dos procesos permanentes.

### Beta en Ample

La beta vive en **https://rubicon-beta.ample.run** (app «Rubicon Educación (beta)» en la cuenta de Ample del proyecto). La configuración está en `ample.toml`:

- Servidor Node 24 con un disco persistente de 1 GB montado en `/data`: ahí están la base (`/data/comunidad.db`), las copias diarias (`/data/copias`, se guardan 14), las claves de los avisos (`/data/vapid.json`) y la de los comprobantes Plus (`/data/plus.key`). Las claves las crea el servidor la primera vez.
- Variables del despliegue: `DB_PATH=/data/comunidad.db`, `BACKUP_DIR=/data/copias`, `STATIC_DIR=dist-comunidad`, `TRUST_PROXY=1`, `PORT=8787`, `VAPID_FILE=/data/vapid.json`, `VAPID_SUBJECT=https://rubicon-beta.ample.run`, `PLUS_SECRET_FILE=/data/plus.key` y `APP_VERSION` con el commit. Cuando haya número de ventas, se suma `PLUS_WHATSAPP`.
- Una tarea programada de Ample llama a `POST /api/tareas` cada 5 minutos con su `Ample-Job-Token`: manda los recordatorios aunque nadie haya entrado (Ample duerme el servicio sin visitas) y hace la copia del día.
- Para publicar una versión nueva: exportar el commit (`git archive`), subirlo al espacio de trabajo `rubicon-beta` y desplegar con las mismas variables. Si la base se pierde, se restaura copiando la última copia de `/data/copias` sobre `/data/comunidad.db` con el servicio detenido.

Las copias quedan en el mismo disco: protegen de un error, no de perder el disco. Antes del lanzamiento, sacar una copia fuera de Ample cada semana.

## Rubicon Plus

El mismo servidor activa Plus. Las tablas son propias (`plus_accounts`, `plus_codes`) y no dependen del perfil de la comunidad: se puede tener Plus sin entrar a las ligas.

- **Cuenta sin datos personales.** La primera vez que alguien empieza la prueba o canjea un código, el servidor crea una cuenta y devuelve una **clave Plus** (`PLUS-XXXX-XXXX-XXXX-XXXX`). La app la guarda y la muestra para que la persona la anote: con ella recupera Plus en otro teléfono. El servidor guarda solo su hash.
- **Rutas** (todas sin cabecera de sesión; la clave viaja en el cuerpo, nunca en la dirección):

| Ruta | Qué hace |
|---|---|
| `GET /api/plus/info` | Devuelve el WhatsApp de ventas (`PLUS_WHATSAPP`) o `null` |
| `POST /api/plus/prueba` | 7 días gratis, una vez por cuenta. Sin clave, crea la cuenta. Hasta 15 pruebas nuevas por día y por dirección, y el teléfono recuerda que ya usó la suya aunque se quite Plus |
| `POST /api/plus/canjear` | Activa un código `RUB-…`. Los días se suman desde hoy o desde el vencimiento, lo que sea más tarde. Cada código sirve una vez |
| `POST /api/plus/estado` | Estado de una cuenta a partir de su clave |

- **Contra los intentos al azar:** los códigos tienen unos 59 bits y las claves unos 79; además, cada dirección tiene 20 códigos o claves inexistentes por hora.
- **Comprobante firmado:** cada respuesta trae un comprobante (HMAC con la clave de `PLUS_SECRET_FILE`) que dice hasta cuándo hay Plus. La app lo guarda para funcionar sin conexión, y acepta un Plus vencido 3 días más solo si no pudo confirmar con el servidor. El servidor lo usará para entregar los informes completos sin consultar la base.
- **Limpieza:** las cuentas vencidas hace más de 400 días y sin uso en ese tiempo se borran solas.

### Crear códigos para vender

```bash
npm run plus:codigos -- --plan anual --cantidad 20 --lote diciembre
```

```bash
npm run plus:codigos -- --resumen
```

El primero imprime los códigos **una sola vez** (en la base queda su hash): guárdalos al crearlos. El segundo muestra cuántos se usaron de cada lote, cuántas cuentas hay y cuántas pruebas se usaron, sin datos personales. Con `--codigos RUB-…,RUB-…` se registran códigos ya escritos (por ejemplo, impresos en tarjetas de regalo).

En la beta de Ample, el comando se corre como tarea de Ample sobre el servicio (`node server/codigos.ts --plan anual --cantidad 10`), que usa la misma base de `/data`; los códigos salen en el resultado de la tarea.

## Seguridad

- La sesión es `id.token` al azar; el servidor guarda solo el hash del token y lo compara en tiempo constante. Un perfil borrado responde `401` con `code: "sesion_invalida"`: solo eso borra la sesión del teléfono (un 401 de una red escolar no).
- **Contacto con menores:** la amistad necesita que la otra persona acepte; los códigos tienen 8 caracteres (casi un billón de combinaciones), cada perfil puede fallar 10 códigos por día y enviar 20 solicitudes por día; se puede rechazar, bloquear y cambiar el código.
- Límite de 120 peticiones por minuto por perfil (sin sesión, por dirección; en IPv6 por /64) y 60 perfiles nuevos por hora desde una misma dirección, para que un aula detrás de un solo router pueda entrar. Cuerpos de hasta 16 KB; la fecha del teléfono solo puede ir un día adelante o atrás.
- **La XP la informa la app:** el servidor pone un tope de 400 por día y solo acepta días de las últimas 5 semanas, nunca futuros. Alguien que modifique la app podría sumar hasta ese tope; para un piloto alcanza, pero no es una liga a prueba de trampas.
- Una dirección mal formada responde 400 sin detener el servidor; los errores inesperados responden 500 y quedan en el registro.
- Cabeceras `nosniff` y `no-referrer`; la app servida lleva una política de contenido estricta (solo recursos propios, sin marcos ajenos). Las respuestas de la API no se guardan en caché. Los archivos de la app no pueden salir de `STATIC_DIR`.

## Pruebas

- `node --test tests/servidor.test.ts`: reglas de liga y racha, cierre de semana, perfiles, solicitudes y bloqueo, códigos al azar, ánimos, avisos a la hora elegida, borrado, límites y direcciones mal formadas.
- `tests/comunidad.spec.ts` (Playwright): la app con comunidad servida por este servidor en el puerto 4175, con base de datos en memoria.

## Antes del lanzamiento público

- Términos y política de privacidad (el público incluye menores: revisar la ley de protección de datos de cada país donde se lance).
- Correo real en `VAPID_SUBJECT`, dominio con HTTPS y copias de seguridad automáticas.
- Prueba de carga con el número de personas esperado y monitoreo de errores.

### Defensas agregadas tras las pruebas de carga y abuso

- **Avisos:** solo se aceptan suscripciones de servicios de los navegadores (FCM, Mozilla, Apple y Windows), por HTTPS en el puerto 443 y sin credenciales en la URL. Cada envío tiene un tiempo máximo de 10 s en `web-push` y de 15 s en la app. Salen 20 a la vez, así que un servicio colgado no frena a los demás. La limpieza corre antes de los envíos.
- **Códigos de amigo:** animar, aceptar y bloquear responden lo mismo exista o no el código («No encontramos a esa persona entre tus amigos o solicitudes»). El contador de 10 fallos por día ya no se vacía de golpe.
- **Solicitudes:** como máximo 30 pendientes por persona. Cambiar el código borra las que llegaron con el anterior.
- **Ligas:** a una semana cerrada no entra nadie. Lo ya cerrado no se reescribe. Los nombres de grupo no se repiten aunque se vacíe uno, y la colocación va en una transacción.
- **Base de datos:** índices para los borrados en cascada y la limpieza por fecha (con 20 000 perfiles la purga tardaba 34 s), más `busy_timeout` de 5 s.
- **Conexiones:** 10 s para las cabeceras y 15 s por petición, hasta 2000 conexiones, y al apagar se cortan las que sigan abiertas a los 10 s.
- **Carga medida:** con 3000 jugadores y 200 peticiones simultáneas no hubo errores, a unas 970 peticiones por segundo (p95 214 ms y 156 MB de memoria).
