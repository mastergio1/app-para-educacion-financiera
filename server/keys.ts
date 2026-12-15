// Genera las claves VAPID para los avisos. Guárdalas como variables del servidor; no las subas al repositorio.
import webpush from "web-push";
const keys = webpush.generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}\nVAPID_PRIVATE_KEY=${keys.privateKey}\nVAPID_SUBJECT=mailto:tu-correo@ejemplo.org`);
