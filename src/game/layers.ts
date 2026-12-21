/**
 * Capas de juego en pausa (tesis, cambio 7): emprendimiento, temporadas con su
 * evento semanal y cofre. No se muestran en ninguna pestaña; sus pantallas siguen
 * abriendo por enlace directo y en «#retos/todo», para el equipo. Vuelven si los
 * datos de la beta muestran que se usan: basta con poner `false`.
 */
export const layersPaused = true;
/** Ruta que muestra Retos con las capas en pausa, para revisarlas. */
export const allRetosRoute = "#retos/todo";
/** Logros de las capas en pausa: no se sugieren como «próximo». */
export const pausedAchievements = new Set(["primer-cofre", "domingo-productivo", "emprendedor"]);
/** La liga aparece desde la segunda semana de uso (tesis, cambio 3). */
export const leagueAfterDays = 7;
