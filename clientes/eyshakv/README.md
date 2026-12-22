# EyshaKv: manteca corporal de hibisco

Landing estática con animación 3D al hacer scroll (three.js incluido en `lib/`, sin build).

- El recorrido de la cámara está en el array `film` de `main.js` (la escena 3D está en `escena.js`): un estado de entrada y otro de salida por sección.
- `img/etiqueta.jpg` y `img/madera.jpg` salen de la foto oficial del producto.
- `img/frasco.webp` es la foto fija que se ve mientras carga el 3D; si cambia el frasco, hay que regenerarla.
- El color de la crema es una suposición; ajustarlo cuando haya foto del frasco abierto.
- Proyecto de Vercel: `cliente-eyshakv`, Root Directory `clientes/eyshakv`.
- Compra: `compra.js` lleva directo al pago de Shopify (`/es/cart/ID:cantidad`) y conserva los parámetros del anuncio (`utm_*`, `fbclid`). Si cambia un precio, un producto o el mínimo de envío gratis, hay que actualizar `index.html` y `compra.js`.
