// Botón de la pantalla de carga. Va en un archivo propio (no en onclick) para cumplir la
// política de contenido del servidor, y no depende del paquete principal, que pudo fallar.
document.querySelector("[data-recargar]")?.addEventListener("click", () => location.reload());
