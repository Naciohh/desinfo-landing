# DESINFO

Sitio estático de una sola página para el evento DESINFO (24—31 oct 2027, Palacio Libertad).
HTML, CSS y JavaScript sin dependencias ni paso de build. Es responsive: el mismo HTML se
reacomoda de celular a monitor grande, con los fondos de borde a borde.

| Archivo | Qué es |
|---|---|
| `index.html` | La landing completa, con la demo de 45 segundos jugable en la Sección 04. |
| `assets/css/desinfo.css` | Estilos. Mobile primero; cortes en 640, 760, 1024, 1100 y 1200 px. |
| `assets/js/desinfo.js` | Menú, cuenta regresiva, instalaciones, linterna del tablero, pistas, juego y preguntas. |
| `assets/img/` | Imágenes en WebP. `og.jpg` es la imagen para compartir. |
| `juego.html` | Redirige a la demo (`#seccion-04`), para que no se rompan links viejos. |

## Probar en la compu

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar

En Vercel: framework **Other**, sin comando de build, con la carpeta del sitio como raíz.
Cuando haya dominio final, cambiá en `index.html` la ruta de `og:image` por la URL completa
(algunas redes no leen rutas relativas).

## Pendiente

- Animaciones de scroll con GSAP (ScrollTrigger, ScrambleText, DrawSVG) descriptas en las notas de animación del diseño.
- Fecha de apertura de reservas, temas y oradores de las charlas, institución en el footer.
