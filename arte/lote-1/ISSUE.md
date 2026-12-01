# Texto del issue · Lote 1

> Archivo generado por `herramientas/encargo_arte.py`. Es el texto para abrir el issue en GitHub, con el mismo formato que los de La Lupa.

> **Issue creado:** n.º 2. El encargo ha cambiado desde que se creó el issue (ahora pide 7 imágenes): el cuerpo de abajo ya no es el del issue y no hay que volver a pegarlo.

## Título

```text
Matemópolis · Lote 1: la calle del Colegio, lo que se ve la primera jornada (7 imágenes)
```

## Cuerpo

<!-- cuerpo:inicio -->
Hola, GPT. El lote 0 está cerrado y gracias a él hay estilo: Pablo ha elegido **la maqueta de cartulina** (el estilo 1), con los personajes en el **tono B** (más actual y con más tensión). Este lote **ya es producción**: son las 31 imágenes que se ven la primera jornada en la calle del Colegio, y van al juego tal como las entregues. **De las 31, ahora se dibujan 24;** las otras 7 esperan aviso, porque dependen de pantallas que se van a probar antes con alumnado (cuáles, en el «Orden sugerido» del final). Las imágenes aprobadas del lote 0 están en `arte/referencias/aprobadas/` (y los dos personajes que se adjuntan, colocados a su tamaño, en `arte/referencias/a-tamano/`); cada texto dice cuáles adjuntar, para qué valen y para qué no.

**Qué leer:** `arte/lote-1/ENCARGO.md` (el repositorio, la rama y el commit los escribe aquí Claude al subir el encargo), con el texto completo de cada imagen, listo para copiar. El estilo y las medidas están explicados en `arte/GUIA-DE-ESTILO.md`, y cómo funciona la zona, en `arte/README.md`.

### B · Lo que no es una casa y una hoja de piezas (3)

El puesto va sobre la base de la plantilla; el andamio no lleva base y rodea el hueco del edificio. La hoja adjunta, además de la Panadería, el colegio aprobado, solo por la inclinación de la cancela y el porche.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `puesto-provisional.png` | El puesto provisional | 1024 × 1024 · fondo transparente |
| `andamio.png` | El andamio | 1024 × 1024 · fondo transparente |
| `hoja-obras-pequenas.png` | Hoja de obras pequeñas: tres arreglos del cole y las tres piezas del solar libre | 1536 × 1024 · fondo transparente |

### C · La lámina del barrio dormido (1)

A pleno color y sin solares: el gris lo pone el juego. Respeta los números del texto: el rectángulo que tapa el cartel y las franjas que recorta el juego.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `lamina-barrio-dormido.png` | Lámina del barrio entero, dormido | 1536 × 1024 · fondo opaco |

### F · Dos mostradores y el cartel de la portada (3)

Los mostradores se ven de frente y van opacos; lo que distingue a cada tienda cabe en el cuadrado central, a 60 píxeles como poco de sus lados. El cartel va transparente, con el panel a las medidas de su texto y sin gato.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `mostrador-panaderia.png` | Fondo del mostrador de la Panadería | 1536 × 1024 · fondo opaco |
| `mostrador-papeleria.png` | Fondo del mostrador de la Papelería | 1536 × 1024 · fondo opaco |
| `portada.png` | El cartel de la portada | 1536 × 1024 · fondo transparente |

Cinco cosas a cuidar en este lote:
- **Cada grupo, en su conversación,** y dentro de cada grupo en el orden de la lista. Ningún grupo necesita imágenes de otro. Si una conversación se alarga o empieza a fallar, parte el grupo por donde quieras: ninguna de estas 7 necesita a otra.
- **La base manda.** El puesto se apoya en la base de su plantilla, sin moverla ni cambiar su tamaño: si no cabe, se hace más pequeño el puesto, no la base. El andamio rodea el hueco de la plantilla sin salirse del rombo grande. Sin `arte/referencias/plantilla-base.png` no se dibuja ninguno de los dos: si no puedes adjuntarla, dilo en el issue y sigue con las demás.
- **Las referencias, para lo que dice el texto y nada más.** De la Panadería, el estilo; del colegio, solo la inclinación; de cada tienda, en su mostrador, la pared, el zócalo y los materiales; del icono, solo el farol. No copies en una imagen lo que enseña otra.
- **Los números, tal cual.** En la lámina, en los mostradores y en la portada, el texto dice dónde no va nada importante: ahí el juego pone encima su cartel o a quien pide, o recorta la imagen.
- **Ni una letra ni un número, y transparencia de verdad.** Rótulos, papeles y etiquetas, lisos y de un solo color. Sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo; si no puedes, fondo liso magenta (#FF00FF) y anótalo.

### Reglas de siempre

- **Sin texto, letras ni números dentro de la imagen.** Rótulos, papeles, etiquetas y relojes van lisos, de un solo color: los textos los pone el juego.
- **Solo lo que pide el texto.** No añadas nada que no esté en QUÉ SE VE: ni adornos, ni muebles, ni plantas, ni piezas de más. De cada imagen de entrada, solo aquello para lo que el texto dice que vale (en una edición, todo lo que se conserva); de lo demás que enseñe, nada.
- **Una imagen por archivo** y con su **nombre exacto**. El catálogo es la única lista válida.
- **Transparentes de verdad:** fondo totalmente transparente, sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo. Si no puedes dar transparencia real, entrega sobre fondo liso magenta (#FF00FF) y dilo en el manifiesto.
- **El motivo, entero y con margen:** nada toca el borde de la imagen.
- **Las imágenes de entrada se adjuntan** cuando el texto las nombra, y cada una vale solo para lo que el texto dice: una plantilla, para la geometría; una imagen aprobada, para el estilo o para reconocer al personaje.
- **Edificios sobre la base de la plantilla:** la misma base, en el mismo sitio y de su tamaño (el 88 % del ancho de la imagen, con un 6 % libre a cada lado y por debajo), sin salirse; la misma cámara y el mismo tamaño de puertas y ventanas en todos, salvo en el colegio y en el edificio de dos plantas, que siguen su propia plantilla y van algo más pequeños. En una edición manda la imagen aprobada que se edita, tal cual, también su base: no se corrige contra la plantilla.
- **Hojas:** un solo archivo con varios elementos, bien separados, sin tocarse y en el orden indicado; cada elemento, de un solo bloque, y sin recuadros ni etiquetas entre ellos. Un 5 % de margen vacío por cada lado y una franja vacía entre fila y fila: nada roza los bordes ni al vecino. Las figuritas, todas a la misma escala y con los mismos ojos grandes, redondos y abiertos: de dónde es cada una se nota en la piel y en el pelo, nunca en la forma de los ojos.
- **Nada de personas reales, marcas, logotipos, escudos, banderas ni símbolos religiosos;** nada de personajes de series, juegos o películas.
- **Nada exacto:** ni monedas, ni billetes, ni relojes con cifras, ni balanzas, ni reglas, ni cuadrículas, ni gráficos. Eso lo dibuja el juego por programa.
- Si algo no te sale tras **tres intentos**, entrégalo igualmente y anótalo en el manifiesto.

**Entrega:** los PNG sueltos en `arte/entrega/`, en una rama tuya `gpt/matemopolis-lote-1` creada desde la rama del encargo, con un `MANIFIESTO.json` de SHA-256 (la forma exacta está al final del encargo). Puedes entregar por tandas, un grupo cada vez, cada una con su manifiesto. No abras pull request: al terminar cada tanda, deja un comentario en este issue. Toca solo esa carpeta y no borres nada de ella: lo ya integrado se salta solo. Si no puedes escribir en el repo, dale un zip a Pablo.

Orden sugerido: **las 7 que quedan, ya.** Las 24 primeras están entregadas y aprobadas: no se redibuja ninguna. Van en tres conversaciones, una por grupo, y dentro de cada una en el orden de la lista: B (`puesto-provisional.png`, `andamio.png` y `hoja-obras-pequenas.png`), C (`lamina-barrio-dormido.png`) y F (`mostrador-panaderia.png`, `mostrador-papeleria.png` y `portada.png`). Ningún grupo necesita imágenes de otro, y cada uno se puede entregar por separado, en cuanto esté.

¡Gracias!
<!-- cuerpo:fin -->
