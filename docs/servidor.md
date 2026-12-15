# Servidor de la comunidad

Rubicon funciona completo sin servidor: lecciones, retos, racha, temporadas, modo aula y piloto viven en el teléfono. El servidor solo agrega lo que necesita a otras personas:

- **Liga de la semana:** grupos de hasta 15 personas que suman XP de lunes a domingo. Los 3 primeros suben de liga; los 3 últimos bajan, pero solo en grupos de 10 o más. Hay seis ligas: Bronce, Plata, Oro, Zafiro, Rubí y Diamante.
- **Amigos:** se agregan con un código (`AMIGO-K7M2Q`) o un enlace de invitación. Cada uno ve la racha del otro, si ya jugó hoy, su XP de la semana y la **racha juntos** (días seguidos en que jugaron los dos). Un amigo puede animar al otro una vez por día.
- **Avisos:** un aviso diario a la hora que cada persona elige, solo si ese día todavía no jugó, y los ánimos de sus amigos. Usa Web Push, sin apps de terceros.

## Qué datos guarda (y cuáles no)

| Guarda | No guarda |
|---|---|
| Apodo elegido de dos listas cerradas («Colibrí Constante») | Nombre, correo, teléfono, colegio |
| País del paquete (para la bandera) | Respuestas, lecciones, aciertos |
| Días con actividad y su XP (los de hace más de 400 días se borran solos) | Ubicación o dirección IP en la base de datos |
| Racha que informa la app, amigos, liga de cada semana (8 semanas) | Contraseñas: la sesión es un código al azar guardado en el teléfono |
| Si activa avisos: hora, zona horaria y la dirección del servicio de avisos del navegador | |

Como el apodo no es texto libre, nadie puede escribir su nombre ni un insulto: no hace falta moderar. «Salir y borrar mis datos» elimina el perfil, los amigos, las ligas y los avisos del servidor; el progreso del teléfono no se toca.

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
| `ANY_DAY=1` | Acepta cualquier fecha de «hoy» (pruebas y demostraciones con `?hoy=`) | apagado |

Si la app se publica en otro dominio (por ejemplo un hosting estático), constrúyela con `VITE_API_URL=https://api.tu-dominio/api npm run build` y pon ese dominio en `ALLOWED_ORIGINS`.

### Dónde alojarlo

Cualquier servicio que corra Node con disco persistente: un VPS pequeño, Render, Railway o Fly.io (con volumen). Para el piloto alcanza la opción más pequeña: SQLite aguanta miles de personas en un solo proceso. Haz copia diaria del archivo `comunidad.db` (por ejemplo con `sqlite3 comunidad.db ".backup copia.db"`).

## Seguridad

- La sesión es `id.token` al azar; el servidor guarda solo el hash del token y lo compara en tiempo constante.
- Límite de 120 peticiones por minuto por dirección (crear perfil cuesta 10), cuerpos de hasta 16 KB, y la fecha del teléfono solo puede ir un día adelante o atrás.
- La XP por día tiene un tope de 400 y solo se aceptan días de las últimas 5 semanas: no se puede inflar la liga con días futuros.
- Cabeceras `nosniff` y `no-referrer`; las respuestas de la API no se guardan en caché. Los archivos de la app no pueden salir de `STATIC_DIR`.

## Pruebas

- `node --test tests/servidor.test.ts`: reglas de liga y racha, perfiles, amigos, ánimos, avisos a la hora elegida, borrado, límites.
- `tests/comunidad.spec.ts` (Playwright): la app con comunidad servida por este servidor en el puerto 4175, con base de datos en memoria.

## Antes del lanzamiento público

- Términos y política de privacidad (el público incluye menores: revisar la ley de protección de datos de cada país donde se lance).
- Correo real en `VAPID_SUBJECT`, dominio con HTTPS y copias de seguridad automáticas.
- Prueba de carga con el número de personas esperado y monitoreo de errores.
