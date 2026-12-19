---
name: risograph-illustration
description: >-
  Genera ilustraciones crayola/risograph para el contenido de las ventanas de
  devfolio: portada, cover superior, franja o lámina en la proporción que pida
  el hueco (horizontal, cuadrada, 3:2, 9:16 u otra). Paleta verde, café,
  amarillo y cielo cremoso, con naranja, rosa, rojo, teal o violeta solo como
  acento chico. Usar cuando se pidan ilustraciones, texturas, portadas, covers,
  sidebars, risografía, risograph o crayola. No usar para iconos de la barra
  de tareas ni para los packs de iconos pixel.
---

# Ilustración risográfica

Estilo fijo del sitio: **crayola/risograph, colores vivos/cremosos/earthy/verde**.

Va dentro del contenido de una ventana: portada o cover superior, franja lateral, o una lámina suelta. Una lámina por superficie. No es wallpaper, no es icono, no es textura de repetición. About queda fuera hasta que se pida.

La proporción la decide el hueco, no un formato fijo. Elegir la que deje el sujeto entero y un margen crema en el borde que se recorta:

| Hueco                        | Proporción                  |
| ---------------------------- | --------------------------- |
| Cover superior del contenido | Horizontal ancha, 3:2 o 2:1 |
| Franja lateral               | Vertical, 9:16              |
| Tarjeta o vacío cuadrado     | 1:1                         |
| Otro                         | La del contenedor           |

Antes de generar, leer las láminas de referencia. Enseñan la impresión, no una sola proporción.

- [examples/sidebar-capybara-riso.jpg](examples/sidebar-capybara-riso.jpg) — vertical, capibara café entre hojas.
- [examples/sidebar-garden-window-riso.jpg](examples/sidebar-garden-window-riso.jpg) — vertical, monitor con girasol.
- [examples/sidebar-projects-plant-riso.jpg](examples/sidebar-projects-plant-riso.jpg) — franja de Proyectos, planta sobre un escritorio.
- [examples/sidebar-blog-notebook-riso.jpg](examples/sidebar-blog-notebook-riso.jpg) — franja del blog, cuaderno abierto.
- [examples/sidebar-contact-envelope-riso.jpg](examples/sidebar-contact-envelope-riso.jpg) — franja de Contacto, sobre en el pasto.
- [examples/sidebar-cv-page-riso.jpg](examples/sidebar-cv-page-riso.jpg) — franja del currículum, hoja doblada.
- [examples/sidebar-settings-dials-riso.jpg](examples/sidebar-settings-dials-riso.jpg) — franja de Ajustes, radio con una hoja.
- [examples/desktop-print-riso.jpg](examples/desktop-print-riso.jpg) — fondo del escritorio, capibara a la izquierda.
- [examples/cover-projects-plant-riso.jpg](examples/cover-projects-plant-riso.jpg) — portada 16:9, planta sobre un escritorio.
- [examples/cover-blog-notebook-riso.jpg](examples/cover-blog-notebook-riso.jpg) — portada 16:9, cuaderno abierto.
- [examples/cover-contact-envelope-riso.jpg](examples/cover-contact-envelope-riso.jpg) — portada 16:9, sobre en el pasto.

Copiar su impresión, no su composición. El capibara es café cálido, nunca verde. La lámina se apoya en papel, verde, café y, si hay cielo, un azul polvo. Amarillo y naranja viven en el sujeto (sol, pétalo, tierra). Rosa, rojo, teal y violeta son acentos chicos: como mucho dos por lámina, y nunca la forma más grande. Un ramillete con un color distinto en cada flor está mal. Flúor, lima neón, rosa chillón, violeta eléctrico y cielo azul rey están mal. Un solo oliva apagado también.

## Tintas

| Placa            | Hex       | Uso                                                    |
| ---------------- | --------- | ------------------------------------------------------ |
| Papel crema      | `#F4E6C8` | Fondo. Grano visible.                                  |
| Musgo            | `#2F6B45` | Hojas oscuras. Verde de planta, no neón. Solo plantas. |
| Savia            | `#C5D15A` | Hojas claras. Chartreuse cremoso. Solo plantas.        |
| Amarillo         | `#E6C04A` | Sol, pétalos.                                          |
| Naranja          | `#E07A3A` | Centro de flor, tierra.                                |
| Café             | `#A86B3C` | Animales, madera, pelo.                                |
| Arena            | `#E4C49A` | Panza, pelo claro, carcasa.                            |
| Rosa             | `#D97886` | Acento chico: oreja o una flor.                        |
| Rojo             | `#C75A4A` | Acento chico, opcional.                                |
| Teal             | `#3E8F8A` | Acento chico: pantalla o agua.                         |
| Violeta          | `#7A6A9A` | Acento chico, casi nunca.                              |
| Cielo (opcional) | `#7EB0D4` | Solo cielo. Azul polvo, no azul rey.                   |
| Tinta            | `#3C2F26` | Contorno, poco.                                        |

Musgo y savia no pintan animales, piel ni hardware. La mezcla de dos tintas se lee como sobreimpresión, no como un degradado digital.

## Impresión

- Formas planas. El tono sale de trama de puntos (halftone), no de blur ni de luz.
- Borde ceroso, tipo crayón: contorno irregular, tinta que se salta, granulado.
- Desregistro de 2–4 px. La placa musgo cae un poco abajo a la derecha de la savia.
- Motas de tinta y papel sin cubrir en los bordes.
- Margen crema en el borde que se va a recortar. En una portada horizontal, a los lados. En una franja vertical, arriba.
- Proporción según la tabla de huecos. Decirla en el pedido.
- Un solo sujeto claro. Plantas, el capibara, o hardware viejo del que crece algo. Tiene que leerse al ancho real del hueco.
- Sin texto, letras, logos, marcos de ventana, brillo, pelo fotorrealista, render 3D ni sombra que no sea tinta.

## Cómo pedir la imagen

Usar este bloque. Cambiar el sujeto y la proporción. La frase del cielo se deja solo cuando la escena lo tiene. El margen crema va en el borde que se recorta.

```
[PROPORCIÓN] illustration, risograph crayon print on warm cream paper #F4E6C8.
[SUJETO]. Flat shapes, waxy crayon edges, visible halftone dots and paper grain.
Quiet color, not neon and not a single olive. Base inks: leaf green #2F6B45,
creamy chartreuse #C5D15A for plants only, warm chestnut #A86B3C, sand #E4C49A,
yellow #E6C04A, orange #E07A3A. Animals are chestnut, never green.
At most two small accents from dusty rose #D97886, brick red #C75A4A, muted teal #3E8F8A.
Do not give every flower a different color. No hot pink, no neon lime, no electric purple.
Optional powder-blue sky #7EB0D4, never royal blue.
Slight misregistration. Generous cream margin along the edge that will be cropped.
No text, no letters, no logo, no frame, no UI, no photorealism, no glossy 3D.
```

Guardar la lámina aceptada en `examples/` con nombre `<hueco>-<sujeto>-riso.jpg` y no retocar el color fuera de esta paleta.
