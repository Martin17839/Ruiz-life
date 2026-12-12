# RUIZ LIFE 0.4

Prototipo web 3D desplegado como Cloudflare Worker.

## Despliegue

Cloudflare usa `wrangler.jsonc` para identificar `worker.js` como punto de entrada. El comando de despliegue es `npx wrangler deploy`.

El prototipo incluye un minimapa, peatones con movimiento básico, un vehículo de demostración, un interior genérico y controles táctiles. Three.js se carga desde jsDelivr, así que requiere conexión a internet.

No incluye todavía multijugador, cuentas, guardado ni mapa geográfico exacto.
