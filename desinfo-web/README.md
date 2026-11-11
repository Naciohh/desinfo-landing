# DESINFO · landing

Sitio estático de una sola página para el evento DESINFO (28—30 oct 2027, Palacio Libertad).
HTML, CSS y JavaScript sin dependencias ni paso de build. Es responsive: el mismo HTML se
reacomoda de celular a monitor grande, con los fondos de borde a borde.

| Archivo | Qué es |
|---|---|
| `index.html` | La landing completa, con la demo de 45 segundos jugable en la Sección 04. |
| `assets/css/desinfo.css` | Estilos. Mobile primero; cortes en 640, 760, 1024, 1100 y 1200 px. |
| `assets/js/desinfo.js` | Menú, cuenta regresiva, instalaciones, linterna del tablero, pistas, juego, preguntas, y la marca (piezas, loader y entradas). |
| `assets/marca/` | Kit de marca: imagotipo, isotipo, piezas sueltas con `composicion.json`, cursores y favicons. |
| `assets/img/` | Imágenes en WebP, salidas de `RECURSOS/`. `og.jpg` es la imagen para compartir. |
| `juego.html` | Redirige a la demo (`#seccion-04`), para que no se rompan links viejos. |
| `design/` | Tableros del canvas de diseño original (`.dc.html`), solo como referencia. |

## Probar en la compu

```bash
cd landing
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Marca

- **Imagotipo** (`assets/marca/imagotipo/`): versión `claro` (bloque crema) para fondos oscuros, `oscuro` para fondos claros. La portada y el pie usan la clara porque están sobre fondo oscuro. En el menú va solo el isotipo claro (`isotipo/isotipo-claro-64.webp` y `-128.webp`).
- **Piezas** (`assets/marca/piezas/`): isotipo y las letras D, E, S, I, N, F, O, cada una en `nombre.webp`, `nombre@2x.webp` y `nombre@3x.webp`. `composicion.json` da la posición de cada pieza sobre un lienzo de 1200 × 312,5 (las medidas son las de la versión 1x). La portada, el pie y el loader arman el logo con estas piezas.
  - Los recortes actuales son **provisorios**. Para cambiarlos por las letras originales: reemplazá los archivos con el mismo nombre. Si cambian de tamaño o de lugar, actualizá `composicion.json`. Si solo hay una resolución, dejá `escalas: [1]` en el objeto `MARCA` al principio del bloque de marca de `desinfo.js`. No hace falta tocar nada más.
  - Las versiones @2x y @3x actuales se exportaron de los originales de `recursos-marca/` (rama `logos-nuevos`) con el mismo corte que el kit.
- **Loader**: el isotipo cae como un sello sobre la «i», vuelve a su lugar, aparecen N, F, O y después D, E, S. Sale solo en la primera visita de la sesión, dura unos 2,5 s, se saltea con un clic, un toque o una tecla, y no aparece con «reducir movimiento».
- **Cursor** (`assets/marca/cursores/`): crema (`cursor-oscuro`) sobre fondos oscuros y oscuro (`cursor-claro`) sobre papel y rojo. Lo decide la clase de cada sección o tarjeta, en el bloque «Cursor de la marca» de `desinfo.css`. En enlaces y botones queda la mano del sistema. No se aplica en pantallas táctiles.
- **Favicon** (`assets/marca/favicon/`): isotipo oscuro para pestañas claras y claro para pestañas oscuras, más `apple-touch-icon.png`.

## Publicar

En Vercel: framework **Other**, sin comando de build, con la carpeta del sitio como raíz.
Cuando haya dominio final, cambiá en `index.html` la ruta de `og:image` por la URL completa
(algunas redes no leen rutas relativas).

## Pendiente

- Animaciones de scroll con GSAP (ScrollTrigger, ScrambleText, DrawSVG) descriptas en las notas de animación del diseño.
- Reemplazar las piezas provisorias por las letras originales sueltas.
- Fecha de apertura de reservas, temas y oradores de las charlas, institución en el footer.
