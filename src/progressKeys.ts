// Política común al exportar, aceptar y restaurar progreso.
// Mantén en el dispositivo las sesiones, las filas del aula y los estados transitorios.
export function isProgressKey(key: string): boolean {
  return /^rubicon:[a-z0-9:-]{1,80}$/.test(key)
    && !/^rubicon:(cuenta|comunidad|plus|plus-prueba|docente|version-nueva|ronda)(:|$)/.test(key)
    && key !== "rubicon:juego:v1:respaldo"
    && key !== "rubicon:juego:v1:respaldo-anterior";
}
