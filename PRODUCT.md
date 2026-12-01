# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Suscriptores de Substack**: ya reciben Celosía por correo; vienen al sitio a leer con calma y a recorrer textos anteriores.
- **Lectores nuevos**: llegan por un enlace, una recomendación o redes, sin conocer Celosía todavía.
- **Contactos profesionales**: editores, marcas o colaboradores que quieren conocer la voz y el trabajo de Maria Irene Diaz como escritora.

## Product Purpose

Celosía es la publicación de Maria Irene Diaz: "mi filtro del mundo desde Panamá: ensayo, cultura y espacio". Se escribe y se publica en Substack (https://encelosia.substack.com). Este sitio es su **vitrina editorial**: muestra los mismos textos con un diseño propio, como una revista, algo que Substack no permite. El éxito es que leer aquí se sienta como leer una publicación con identidad, no un boletín genérico.

## Positioning

Una sola voz, escrita desde Panamá, que cruza ensayo personal, cultura (música, moda, cine, libros) y espacio. El sitio no compite con Substack: Substack es la imprenta y el correo; el sitio es la edición impresa.

## Operating Context

- La autora escribe y publica solo en Substack. Nadie copia posts a mano: el sitio lee el feed RSS en cada build (Astro, estático, Netlify, rebuild diario).
- Ritmo: un ensayo cada dos miércoles, más series con prefijo en el título (`Dominical: …`, `Ahora Mismo: …`) que se convierten en categorías; el resto son *ensayos*.
- `SHOW_POSTS_AFTER` (`src/config.ts`) puede ocultar posts anteriores a una fecha; desde dic 2026 está en `null` y se muestran todos.
- Los posts incluyen fotos, galerías, Spotify y YouTube que el sitio rehace a partir del HTML de Substack.

## Capabilities and Constraints

- Sitio estático en Astro; sin claves ni backend. La suscripción se hace con el formulario que apunta a Substack.
- El contenido depende del feed: títulos, fechas, imágenes y texto vienen de Substack y pueden cambiar sin aviso.
- La dueña no es técnica: los cambios deben explicarse en palabras simples y mostrarse con captura antes de publicar.
- Debe funcionar en móvil (390 px) sin scroll horizontal.

## Brand Commitments

- Nombre: **Celosía** (con tilde), logo en mayúsculas CELOSÍA.
- Idioma: **solo español** en la interfaz, aunque algunos posts tengan títulos en inglés.
- **Sin botones de redes, sin anuncios, sin ventanas emergentes.**
- Logo oficial: `public/logo.svg` (de `CELOSIA_logo.ai`), usado como nombre y título del sitio.
- Reglas visuales fijadas por la dueña (detalle en `CLAUDE.md`): sitio solo en blanco y negro, editorial, sin color propio (antes era naranja; cambiado en dic 2026); fotos en escala de grises con color al pasar el cursor; Source Serif 4 y Archivo ancha en mayúsculas; hero tipo póster con cenefa de espirales.

## Evidence on Hand

- Los textos reales del feed (`data/feed.xml` como copia de respaldo).
- Texto "Sobre Celosía" y blurb en `src/config.ts`.
- No hay testimonios, cifras de suscriptores, prensa ni citas de lectores: no inventarlos.

## Product Principles

1. **El texto manda.** El diseño existe para que leer se sienta como abrir una revista; nada compite con la lectura.
2. **Substack es la fuente.** El sitio nunca exige trabajo extra a la autora; todo sale del feed.
3. **Una voz, un lugar.** Lo personal y lo panameño son el punto de vista, no decoración.
4. **Silencio comercial.** Sin redes, anuncios ni ventanas; la única invitación es suscribirse.
