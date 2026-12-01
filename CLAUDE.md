# Celosía — sitio web

Sitio editorial de **Celosía** (https://encelosia.substack.com), de Maria Irene Diaz. Los posts se escriben y publican en Substack; este sitio los muestra con su propio diseño. Nadie copia posts a mano: el sitio lee el feed RSS de Substack cada vez que se construye.

Habla en español con la dueña del sitio. Explica los cambios en palabras simples, sin jerga técnica, y muéstrale una captura antes de publicar algo visual.

## Cómo funciona

- **Astro** genera un sitio estático (`npm run build` → carpeta `dist/`).
- `src/lib/substack.ts` descarga `https://encelosia.substack.com/feed`, limpia el HTML de Substack (quita botones de suscribirse/compartir, rehace galerías, Spotify y YouTube) y entrega la lista de posts.
- Si Substack bloquea la descarga (pasa con algunos servidores en la nube), usa la copia guardada en `data/feed.xml`.
- Solo se muestran los posts publicados **después** de `SHOW_POSTS_AFTER` (en `src/config.ts`). Los posts más viejos siguen en Substack pero no aparecen aquí; es intencional.
- Los títulos con prefijo repetido (`Dominical: …`, `Ahora Mismo: …`) se convierten en categorías/filtros; el resto va a *ensayos*.

## Dónde cambiar cada cosa

| Quiero cambiar… | Archivo |
| --- | --- |
| Textos del hero, las 3 columnas, "Sobre Celosía" | `src/config.ts` |
| Desde qué fecha se muestran posts | `SHOW_POSTS_AFTER` en `src/config.ts` (`null` = mostrar todos) |
| Colores, tipografías, tamaños, cuadrícula | `src/styles/global.css` (variables al inicio: `--ink`, `--paper`, `--serif`, `--sans`) |
| Logo CELOSÍA | `public/logo.svg` (sacado de `CELOSIA_logo.ai`, con `fill="currentColor"`). `src/components/Logo.astro` lo inserta en la página para que tome el color del texto. |
| Cenefa de espirales | `src/lib/border.ts` (dibujo) y `src/components/Border.astro`. Aparece al final del hero y al final de cada post. |
| Página de inicio | `src/pages/index.astro` |
| Página de cada post | `src/pages/posts/[slug].astro` |
| Página "Sobre" | `src/pages/about.astro` |
| Pie de página y formulario de suscripción | `src/components/Footer.astro` |

## Reglas de diseño (no romper)

- El sitio es **solo blanco y negro** (negro `#111111`, blanco `#ffffff`), sin color propio. El póster, la portada de cada post y el pie van en negro con letra blanca. Las fotos se ven en escala de grises y muestran su color al pasar el cursor (en el celular, al pasar por el centro de la pantalla).
- Tipografías: **Source Serif 4** para titulares y lectura, **Archivo** ancha en mayúsculas para etiquetas y datos. El logo es el dibujo de `public/logo.svg`, no una tipografía.
- El hero imita un póster: logo enorme, texto pequeño debajo, tres columnas, foto enmarcada del último post, "Sobre Celosía", cenefa.
- Animaciones: una sola idea, la celosía. Las cosas aparecen abriéndose por franjas horizontales (logo al cargar, fotos al llegar a ellas) y la cenefa se tiende de izquierda a derecha. Siempre respetar "reducir movimiento" del sistema.
- Probar siempre en móvil (390 px de ancho) además de escritorio. No debe haber scroll horizontal.

## Tareas comunes

**Un post nuevo no aparece.** El sitio se reconstruye solo una vez al día y en cada cambio al repo. Para forzarlo ya: en Netlify, *Deploys → Trigger deploy*. Si el log dice `loaded … posts from data/feed.xml`, Substack bloqueó la descarga; actualiza la copia y súbela:

```bash
curl -s https://encelosia.substack.com/feed -o data/feed.xml
```

**Probar cambios antes de publicar.**

```bash
npm install
npm run dev
```

Luego abrir http://localhost:4321. Para revisar el resultado final: `npm run build && npm run preview`.

**Publicar.** Hacer commit y push a la rama que usa Netlify; Netlify construye y publica solo.

## Publicación

- **Netlify** construye desde este repo (`netlify.toml`). El workflow `.github/workflows/netlify-rebuild.yml` le pide a Netlify que reconstruya una vez al día usando el secreto `NETLIFY_BUILD_HOOK`.
- `.github/workflows/deploy.yml` publica también en GitHub Pages. Si solo se usa Netlify, se puede borrar.
- No requiere claves ni contraseñas: el feed de Substack es público.
