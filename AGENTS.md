# Rubicon Educación

Estas instrucciones son comunes a Codex y Claude Code. La referencia compartida es `origin/main` de `mastergio1/app-para-educacion-financiera`.

## Al empezar

1. Comprueba el repositorio, `git status -sb`, `git worktree list` y `git fetch origin main`. Conserva los cambios locales y el trabajo del otro agente.
2. Para una tarea nueva usa una rama corta desde `origin/main`, con un directorio de trabajo propio si hay otra tarea en curso. Si retomas una tarea compara `git log --left-right --oneline origin/main...HEAD` antes de editar.
3. La primera unificación se hizo en un commit limpio por privacidad. Las ramas históricas contienen documentación interna. Si hay trabajo posterior en una de ellas, identifica y trae solo los cambios que faltan. Evita volver a importar la rama entera.

## Antes de entregar

- Conserva los identificadores del curso, enlaces y claves del progreso local. Los 24 módulos siguen gratis. Separa las prácticas de los datos históricos y de cualquier recomendación.
- Revisa el cambio del otro agente con un nuevo `git fetch origin main`. Integra sobre la punta actual, resuelve conflictos y vuelve a probar el resultado. Nunca fuerces el envío ni borres ramas.
- Sigue las [pruebas locales](README.md#pruebas-locales). Comprueba en particular los 24 módulos, el progreso al recargar y los accesos a Laboratorios y El Pulso. Registra qué se comprobó y el commit.
- El repositorio es público. Revisa los archivos y la autoría de cada commit a incorporar. Excluye credenciales, correos personales, bases de datos, respaldos, propuestas internas y capturas con datos personales.
- Incorpora cambios a GitHub y actualiza la beta solo con autorización para cada acción. Mantén desactivados cuentas por correo, suscripciones reales, envíos y cobros. Conserva los permisos existentes.
- Si se autoriza preparar una entrega, usa una copia limpia de `main`, ejecuta `npm run verificar:main` y después `npm run build:comunidad`. Comprueba el identificador en «Yo». El archivo `version.txt` se reserva para una exportación sin Git y debe coincidir con el commit verificado. El despliegue es un paso independiente.
