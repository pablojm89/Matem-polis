# Matemópolis · Lote 0 · Hoja de revisión

> **Cómo se decidió (29-11-2026).**
>
> - **El estilo** lo eligió Pablo directamente, al ver las imágenes: el 1, la maqueta de cartulina.
> - **El tono B** (más actual y con más tensión) lo fijó Claude, por delegación de Pablo.
> - **No se enseñó a alumnos.** Las tablas de decisiones y de preguntas con alumnos de esta hoja (apartados 3, 4 y 6) se quedan sin rellenar: los criterios escritos de antemano no se aplicaron.
> - **La calle** (`l0-calle`) se descartó: los solares salieron como paralelogramos alineados con la acera, no como el rombo de la base. Se rehace en el lote 1, con el texto corregido.
> - **La pluma roja de Tachón** se acepta: es lo único con color que lleva, además de la piel.

**Resumen.** Esta hoja se escribió para decidir, viendo 16 imágenes, lo que el concepto pide al lote de prueba: cuál de los tres estilos, cuál de los dos tonos, si la cámara y la base aguantan de un edificio a otro, si el gris, los toldos y la ola de color quedan bien, si un personaje se mantiene en tres gestos y si Tachón hace gracia. Los criterios de aprobado se escribieron **antes** de ver ninguna imagen. **El lote ya está cerrado:** las 16 imágenes se entregaron y se integraron (issue n.º 1), quedan 9 aprobadas y 7 descartadas (las seis de los estilos 2 y 3 y la lámina de la calle), y están fijados el estilo 1 y el tono B. La decisión no siguió el camino de esta hoja: lo cuenta el recuadro de arriba. De la hoja queda relleno el apartado 1, con lo que da el programa y con lo que Claude ha medido sobre los tres edificios aprobados; las tablas de los apartados 3, 4 y 6 siguen vacías y así se quedan.

Qué hace falta:

- Las 16 imágenes ya integradas y la página `arte/revision.html?lote=0` (o las capturas que prepare Claude).
- **Antes de que Pablo empiece, Claude mide y apunta en el catálogo** la puerta y el toldo de los cinco edificios y los dos solares de `l0-calle` (`arte/README.md`, apartado 7), y copia los resultados del programa en el apartado 1. Sin esas medidas, el mando de los toldos no cambia nada, la ola no sale de la puerta y el montaje no coloca los edificios sobre los solares: la página lo avisa arriba («sin medir»), y las filas de las decisiones 3 y 4 que dependen de ello no se pueden rellenar todavía. **Hecho el 29-11-2026 en los tres edificios aprobados** (las dos Panaderías y la Papelería del estilo 1). No se ha medido en los dos edificios de los estilos descartados ni en la calle, también descartada: la página ya no enseña ninguna imagen descartada, y por eso el aviso «Solares sin medir» sigue saliendo.
- **Con qué se mira.** Pablo revisa imagen a imagen desde el móvil. La parte de los alumnos se hace en el ordenador del aula o en una tableta tumbada, con el modo para alumnos de la página (apartado 4): en un móvil los tres estilos no caben a la vez.
- No se apunta ningún nombre: los alumnos son «alumno 1», «alumno 2», «alumno 3» y «alumno 4».

---

## 1. Lo que ya ha mirado el programa

Al integrar la entrega, el programa mide cada imagen y deja sus avisos en la página de revisión, debajo de cada una. Claude copia aquí el resumen antes de que Pablo empiece.

| Qué mide | Se pide | Resultado |
|---|---|---|
| Imágenes entregadas, de 16 | 16 | 16 |
| Rechazadas (sin fondo transparente, firma que no coincide…) | 0 | 0 |
| La punta delantera de la base de `l0-panaderia-n1` | En el centro del ancho y al 0,94 del alto, con un 2 % de margen | En 0,498 del ancho y 0,945 del alto: cumple |
| El ancho de su base | El 87,9 % del ancho de la imagen, con un 3 % de margen | El 88,8 %: cumple |
| La proporción del rombo de su base (ancho entre alto) | 2, con un 10 % de margen | 1,98: cumple |
| La base de `l0-papeleria-n1` frente a la de la Panadería, alineadas (misma punta y mismo ancho): dice si la cámara es la misma | Coinciden al menos en un 90 % | El 92,7 %: cumple, la cámara es la misma |
| La misma, tal como llegan: dice si además está en su sitio y a su tamaño | Coinciden al menos en un 90 %; si no, cuántos píxeles se ha movido y a qué escala | El 93,4 %: cumple. Llega unos 15 píxeles más baja (punta en 0,96 del alto: es el único aviso de base del lote) y un 1,4 % más grande (ancho, el 90 %); la proporción de su rombo es 1,87 |
| La base de `l0-panaderia-n2` frente a la de su nivel 1, tal como llegan | Coinciden al menos en un 90 % | El 99,2 %: cumple |
| Las bases de `l0e2-panaderia-n1` y `l0e3-panaderia-n1` | Mismas medidas que la primera | Cumplen, sin avisos. Estilo 2: punta en 0,499 y 0,936, ancho el 87,7 %, proporción 2,08. Estilo 3: punta en 0,495 y 0,951, ancho el 87,3 %, proporción 1,97 |
| Medido a mano por Claude: el alto de la puerta de la Panadería y el de la Papelería | Se diferencian en un 15 % como mucho | Un 4 %: cumple. Panadería, 245 píxeles de 1024 (237 en la jamba izquierda y 254 en la derecha); Papelería, 256 (250 y 261). De ancho, 142 y 136 |
| Imágenes con halo, o con el motivo pegado al borde | Ninguna | Con halo, ninguna (entre el 0,3 y el 0,7 % de píxeles a medio transparentar; el límite es el 5 %). Pegadas al borde, 10: **los diez personajes**, que ocupan del 98,2 al 99,7 % del alto de la imagen (márgenes de arriba y de abajo por debajo del 1 %, salvo uno del 1,7 %). No están cortados, pero no dejan sitio; los cinco edificios guardan del 4 al 6 % |
| Imágenes entregadas sobre magenta | Ninguna | Ninguna: las 15 transparentes llegaron con transparencia de verdad |
| Ola de color en el ordenador más flojo del centro (lo mide Pablo con el botón de la página) | 30 imágenes por segundo o más | |

Para leer los avisos de la base: el programa mide la silueta entera. Si la base trae un canto fino por debajo, la punta delantera sale algo más baja (0,95 con 12 píxeles de canto) sin que el rombo se haya movido; y si algo sobresale de la base, el ancho sale mayor. Antes de dar una base por movida, Claude la mira superpuesta a la plantilla.

La fila de la ola en el ordenador más flojo queda vacía: la mide Pablo en el centro. El navegador sin pantalla de Claude da 59 imágenes por segundo con diez edificios a la vez, y ese número no vale para decidirlo.

### Lo que ha medido Claude sobre los tres edificios aprobados (29-11-2026)

Medidas y pruebas hechas por programa (Python y Pillow, con las mismas fórmulas que los filtros del navegador) y mirando cada resultado; la página, abierta con un navegador manejado por programa a 1366 × 768. Lo que dice si algo «parece» es el juicio de Claude, no el de Pablo ni el de ningún alumno.

| Qué | Resultado |
|---|---|
| Centro de la puerta (campo `puerta`, en % de la imagen) | Panadería nivel 1: 50,2 y 69,1. Panadería nivel 2: 47,3 y 69,4. Papelería: 50,7 y 70,1 |
| La edición del nivel 2 y la puerta | La movió 30 píxeles a la izquierda y la estrechó de 142 a 130; el alto no cambia (245 y 246). La base coincide en un 99,2 % |
| Contorno del toldo (campo `toldos`) | Uno por edificio, de 12 o 13 esquinas. Cubre el 99,8 % de la tela; lo que entra sin ser toldo no llega al 0,3 % |
| En gris, ¿cada parte se distingue? | Sí en los tres. Claridad de 0 a 255 en la Panadería: pared 230, acera 195, tejado 163, toldo 105, puerta 100, zócalo 85. En la Papelería: pared 229, toldo 195, acera 186, azotea 130, zócalo 98, puerta 82. Lo más justo: el toldo amarillo sobre la pared blanca (se separan por la sombra de debajo) y el rótulo en blanco sobre la pared (232 frente a 230) |
| En gris, ¿dormido o sucio? | Limpio: parece la misma maqueta en cartulina gris, sin manchas ni borrones. Pero la Panadería, con la puerta abierta y el pan en el escaparate, parece una tienda abierta en blanco y negro más que una cerrada |
| El toldo rojo, girado a seis colores | Sigue pareciendo un toldo en los seis. El color es el pedido en cuatro: rojo, verde, azul y morado. El naranja sale marrón (#AC4F09) y el amarillo, verde oliva (#766200) |
| El toldo amarillo, girado a seis colores | Sigue pareciendo un toldo en los seis y no se ensucia, pero se aclara. El color es el pedido en tres: amarillo, naranja y verde (un verde lima chillón). El rojo sale rosa (#FF8CA6), el azul, celeste (#7ABBFF) y el morado, lila (#C7A3FF), con las dos caras del toldo menos separadas |
| Por qué | El giro del navegador conserva la claridad del color de partida: de un rojo oscuro no sale un amarillo, ni de un amarillo claro un rojo o un añil. Por esa misma cuenta, ningún color de partida daría bien los seis (no se ha probado con más toldos que estos dos) |
| ¿Se cuela el giro en algo que no es toldo? | Con el contorno apuntado, no: ni en las palomillas, ni en la pared, ni en el rótulo (en la página, todo lo que cambia cae dentro del contorno). Con un contorno sin esquinas entrantes, la palomilla izquierda de la Panadería cambiaba de color (176 píxeles) |
| La alternativa: pasar el toldo a gris y teñirlo con el color exacto (probada solo con Pillow, no en la página) | Da tal cual los seis colores que se le pidieron en los dos toldos (rojo teja, amarillo albero y azul añil de la paleta, y un naranja, un verde y un morado elegidos para la prueba). Sobre el amarillo queda limpio; sobre el rojo hay que aclarar 2,3 veces y se nota más el grano del papel |
| La página, a 1366 × 768 | Sin errores y sin desbordar. Ya no salen «Toldos sin medir» ni «Puerta sin medir». El mando gira el toldo y nada más. La ola sale de la puerta de cada edificio, también en el nivel 2, y crece en círculo |

---

## 2. Qué mirar en cada imagen

Veredicto de cada una: **vale**, **editar** (con qué cambiar y qué conservar), **repetir** o **descartar**. En todas, además de lo que dice la tabla, se mira lo que el programa no ve: **¿hay alguna letra o algún número, aunque sea pequeño?**

### Estilo 1 · Maqueta de cartulina

| N.º | Archivo | Qué es | Qué mirar | Veredicto |
|---|---|---|---|---|
| 1 | `l0-panaderia-n1` | La Panadería, nivel 1 | ¿Parece una maqueta hecha a mano y no una foto? ¿Se ven la puerta y el toldo enteros? ¿La base es el rombo, sin nada que se salga? ¿Se reconoce que es una panadería sin rótulo? | |
| 2 | `l0-panaderia-n2` | La Panadería, nivel 2, por edición | ¿Se nota la mejora de un vistazo? ¿El edificio sigue en el mismo sitio y del mismo tamaño? ¿Han cambiado los colores o la luz sin pedirlo? | |
| 3 | `l0-papeleria-n1` | La Papelería, hecha aparte | ¿Parece del mismo juego que la Panadería? ¿La puerta mide lo mismo? ¿La luz viene del mismo lado? | |
| 4 | `l0-calle` | Un tramo de calle con dos solares | ¿Los solares son rombos como la base de los edificios? ¿Están despejados? ¿Es la misma cámara? ¿Se reconoce un barrio andaluz corriente, sin postal? | |
| 5 | `l0-reme-jarras` | Reme, brazos en jarras | ¿Es grande y expresiva? ¿Manda sin parecer antipática? ¿Están el mono, el llavero, el lápiz y el farol? | |
| 6 | `l0-reme-lapiz` | Reme, señalando con el lápiz | ¿Es la misma persona: cara, pelo, ropa, colores y tamaño? | |
| 7 | `l0-reme-farol` | Reme, farol en alto | Lo mismo. ¿Algo toca el borde de la imagen? | |
| 8 | `l0-rafa-tono-a` | Rafa, tono A: vecindario amable | ¿Cae bien? ¿Resulta «ñoño»? ¿Da miedo o parece enfadado? | |
| 9 | `l0-rafa-tono-b` | Rafa, tono B: más actual y con más tensión | Las mismas tres preguntas que en la 8. Además: ¿sigue siendo el mismo Rafa? | |
| 10 | `l0-tachon` | Don Próspero Tachón | ¿Todo gris menos la piel y la pluma? (El texto la pedía gris y salió roja en los tres estilos: se queda roja, y es lo único con color además de la piel.) ¿Se ve la pluma de tachar? ¿Parece un vendedor educado del que no te fías? ¿Da miedo? ¿Hace el ridículo? | |

### Estilo 2 · Juguete o diorama 3D

| N.º | Archivo | Qué es | Qué mirar | Veredicto |
|---|---|---|---|---|
| 11 | `l0e2-panaderia-n1` | La Panadería, nivel 1 | Lo mismo que en la 1. Además: ¿parece una foto de un juguete, con brillos y desenfoque? ¿El recorte tiene halo? | |
| 12 | `l0e2-reme-jarras` | Reme, brazos en jarras | ¿Es un muñeco con cara, o una figura realista y pequeña? | |
| 13 | `l0e2-tachon` | Don Próspero Tachón | Lo mismo que en la 10 | |

### Estilo 3 · Ilustración plana de contorno grueso

| N.º | Archivo | Qué es | Qué mirar | Veredicto |
|---|---|---|---|---|
| 14 | `l0e3-panaderia-n1` | La Panadería, nivel 1 | Lo mismo que en la 1. Además: ¿tiene bastante volumen para lucir al recuperar el color, o parece un icono? | |
| 15 | `l0e3-reme-jarras` | Reme, brazos en jarras | ¿Tiene carácter, o parece sacada de un banco de dibujos? | |
| 16 | `l0e3-tachon` | Don Próspero Tachón | Lo mismo que en la 10 | |

---

## 3. Las seis decisiones, con su criterio escrito antes

### Decisión 1 · El estilo

Se miran juntas, en la página de revisión, la Panadería, Reme y Tachón en los tres estilos. Primero a color; después con el botón **«Ver en gris»**.

| | Estilo 1 · cartulina | Estilo 2 · juguete | Estilo 3 · plana |
|---|---|---|---|
| A Pablo le gusta (de 1 a 5) | | | |
| Lo eligen primero (de 4 alumnos) | | | |
| Algún alumno dice que es «de pequeños» | | | |
| En gris se sigue entendiendo todo | | | |
| El recorte sale limpio, sin halo | | | |

**Criterio.** Vale un estilo si a Pablo le gusta al menos un 4, lo eligen primero al menos dos de los cuatro alumnos y ningún alumno lo llama «de pequeños». Si dos lo cumplen, gana el que tenga menos avisos del programa **en sus tres imágenes comunes** (la Panadería, Reme con los brazos en jarras y Tachón: la 1, la 5 y la 10 del estilo 1, frente a la 11, 12 y 13 y a la 14, 15 y 16). Las otras siete del estilo 1 no cuentan para el desempate: los otros dos estilos no las tienen.

Al leer el resultado hay que recordar dos cosas que no son culpa de ningún estilo: los 16 textos empiezan presentando «un juego educativo de matemáticas para niñas y niños de 8 a 10 años», que puede empujar a los tres hacia lo infantil (supuesto: no se ha probado); y el estilo 1 se dibujó con más imágenes previas en su conversación que los otros dos. Si los tres salen «de pequeños», la ronda de corrección que prevé el apartado 5 empieza por quitar esa presentación del texto.

### Decisión 2 · El tono

Se miran juntos los dos Rafa, cada uno con su frase, y se leen en voz alta las dos versiones de la primera carta de Tachón. Son estas (copiadas de `diseno/05-mundo-y-guion.md`, apartado 12; las cuentas son las mismas en las dos):

| | Carta en el tono A | Carta en el tono B |
|---|---|---|
| Reme, ante el buzón | «Hay carta en el buzón. Sobre gris: mala pinta.» | «Sobre gris. Sin sello. Lo han traído en mano.» |
| La carta | «¡Te doy 9 cajas de 100 ladrillos por el solar de la plaza! Es más de lo que vale.» | «Sé que tienes las llaves. Yo tengo cajas: 9 de 100 ladrillos por el solar. Es más de lo que vale.» |
| Posdata | (no hay) | «P. D.: Todo lo gris de este barrio será mío.» |
| Firma | «Don Próspero Tachón, Megagrís S. L.» | «P. T. · Megagrís S. L.» |
| Reme | «Yo tengo la tasación del solar: 1 000 ladrillos.» | «Megagrís. Los del aparcamiento. Tasación: 1 000 ladrillos.» |
| Tachón, después de que lo pillen | «Un despiste lo tiene cualquiera. Mañana te mando otro papel.» | «Bien visto. Tengo más papeles. Muchos más.» |

| | Tono A · vecindario amable | Tono B · más actual y con más tensión |
|---|---|---|
| La frase de Rafa al inaugurar | «¡Abierto! Llevaba años con ganas de decirlo.» | «Años con la persiana bajada. Se acabó.» |
| A Pablo le convence más | | |
| Lo eligen (de 4 alumnos) | | |
| Alumnos que dicen que es «de pequeños» o «ñoño» | | |
| Alumnos que dicen que da miedo o que está enfadado | | |

Los dos Rafa están dibujados en el mismo estilo, el 1, para que solo cambie el tono. Al preguntar se pide que se fijen en cómo está Rafa y en lo que dice, no en el dibujo.

**Criterio.** Las dos salidas tienen el mismo listón: un tono se descarta si **dos o más** de los cuatro alumnos dicen que es «de pequeños» o «ñoño», o si dos o más dicen que da miedo o que está enfadado. Entre los que quedan, gana el que elijan Pablo y al menos dos alumnos; si no coinciden, decide Pablo. Si se descartan los dos, se reescriben los textos de los dos tonos y se repiten los dos Rafa.

**Si gana el estilo 2 o el 3,** este resultado es provisional: el lote 0 bis dibuja los dos Rafa en el estilo ganador, se repite esta decisión con esa pareja y con los mismos alumnos, y solo entonces se fija el tono.

### Decisión 3 · La cámara, la escala y la base; y el nivel 2 por edición

Se miran la Panadería y la Papelería una al lado de la otra, **una encima de la otra** y montadas sobre la calle; y la Panadería en nivel 1 y nivel 2, también una encima de la otra.

| | Se pide | Resultado |
|---|---|---|
| **La misma cámara:** las dos bases, alineadas por el programa, coinciden | 90 % o más | |
| A simple vista: mismo ángulo, sin que una parezca vista «más desde arriba» | Sí | |
| La puerta de la Papelería mide lo mismo que la de la Panadería (lo mide Claude a mano) | Con un 15 % de margen | |
| La luz viene del mismo lado | Sí | |
| El nivel 2 conserva la base, tal como llega (lo mide el programa) | 90 % o más | |
| El nivel 2 no ha cambiado colores, luz ni la parte que no se pidió | Sí | |
| Los edificios casan sobre los solares de la calle (en el montaje, con los solares ya medidos) | Sí | |
| Se apunta, y no es condición: la base de la Papelería llega en el mismo sitio y al mismo tamaño que la de la Panadería (las dos, tal como llegan) | 90 % o más; si no, cuánto se ha movido | |

**Criterio.** Se aprueba si se cumplen las siete primeras filas. Con una o dos que fallen, se pide una ronda de corrección. La cámara es lo que no tiene arreglo por programa; que una base llegue algo movida o más pequeña sí lo tiene (apartado 5), y por eso la última fila no decide.

### Decisión 4 · El gris, los toldos y la ola de color

En la página de revisión, sobre las Panaderías de los tres estilos y sobre la Papelería. La ola y el fundido se prueban **en el ordenador más flojo del centro**, que es donde importa.

| | Se pide | Resultado |
|---|---|---|
| En gris, cada parte del edificio se distingue de la de al lado | Sí | |
| En gris, el edificio parece dormido y no roto ni sucio | Sí | |
| La ola sale de la puerta y recorre la fachada sin saltos | Sí | |
| Imágenes por segundo de la ola en el ordenador más flojo | 30 o más | |
| Imágenes por segundo del fundido simple en ese ordenador | 30 o más | |
| El toldo rojo cambia de color y sigue pareciendo un toldo | En cuatro de seis colores, al menos | |
| El toldo amarillo cambia de color y sigue pareciendo un toldo | En cuatro de seis colores, al menos | |
| Al girar el color no cambia nada que no sea el toldo | Sí | |

**Criterio.** El gris tiene que cumplirse en el estilo elegido. Si la ola no llega a 30, se cambia por el fundido simple, como prevé el concepto. Si los toldos no convencen, se decide entre menos colores o toldos dibujados aparte.

### Decisión 5 · El personaje en tres gestos y su tamaño

Se miran las tres Reme juntas y el montaje a tamaño de ordenador (1366 × 768).

| | Se pide | Resultado |
|---|---|---|
| Es la misma persona en las tres | Sí, para Pablo y para tres de cuatro alumnos | |
| Mismo tamaño y mismas proporciones | Sí | |
| En el montaje, se le lee la cara desde la silla | Sí | |
| Los tres gestos se distinguen sin leer nada | Sí | |

**Criterio.** Se aprueba con las cuatro filas.

### Decisión 6 · Tachón

Se enseña el Tachón del estilo que vaya ganando, con sus tres frases:

1. «¡Te doy 9 cajas de 100 ladrillos por el solar de la plaza! Es más de lo que vale.»
2. «Los números no mienten. Para eso estoy yo.»
3. «Un despiste lo tiene cualquiera. Mañana te mando otro papel.»

| | Se pide | Resultado |
|---|---|---|
| Alumnos que dicen que les dan ganas de pillarlo | Tres de cuatro | |
| Alumnos que dicen que da miedo | Ninguno | |
| Alumnos que se ríen de él como de un tonto | Ninguno: Tachón sabe contar | |
| Alguno se da cuenta solo de que 9 cajas de 100 no son más que 1 000 | Se apunta; no es condición | |

**Criterio.** Tachón entra en la primera calle si se cumplen las tres primeras filas. Si no, el concepto ya tiene la salida: las trampas las traen los tiques y los presupuestos de los vecinos.

---

## 4. Las preguntas para los alumnos

Tres o cuatro alumnos, **de uno en uno**, para que no se copien la respuesta. Cinco minutos cada uno. Se les enseñan las imágenes sin decir cuál es «la buena» ni cuál ha costado más, y con los estilos en distinto orden para cada alumno. No se les dice que es de matemáticas hasta el final. Se apunta lo que dicen con sus palabras.

**Con qué se enseña.** En el ordenador del aula o en una tableta tumbada, con el modo para alumnos de la página: `arte/revision.html?lote=0&alumno=1&orden=123` para el alumno 1, `orden=231` para el 2, `orden=312` para el 3 y `orden=213` para el 4. En ese modo cada comparación ocupa una pantalla, con sus imágenes en una fila; no salen nombres, ni el del juego, ni estados, ni avisos. Los tres estilos se ven como **A, B y C** en el orden pedido (al pie de la página se dice qué estilo es cada letra, para apuntarlo), y lo demás va numerado: en los dos Rafa, el 1 es el tono A y el 2 es el tono B. Las pantallas van en este orden: la Panadería, Reme y Tachón en los tres estilos; los dos Rafa; las tres Reme; y dos de edificios, que con los alumnos se saltan.

**Antes de enseñar nada (es la pregunta del concepto, apartado 6.5):**

1. ¿A qué juegas ahora? ¿Qué es lo que más te gusta de ese juego?

**Los tres estilos (la Panadería, Reme y Tachón, los tres a la vez):**

2. Si esto fuera un juego, ¿a cuál de los tres jugarías?
3. ¿Hay alguno que te parezca para niños más pequeños que tú?
4. ¿Qué crees que es este sitio? ¿Y esta persona, a qué se dedica?

**Los dos tonos (los dos Rafa, con su frase leída en voz alta):**

5. Fíjate solo en cómo está Rafa y en lo que dice, no en el dibujo. ¿Cuál de los dos te gusta más? ¿Por qué? ¿Alguno te parece para niños más pequeños? ¿Alguno te da miedo o parece enfadado?
6. (Con las dos cartas de Tachón.) ¿Cuál leerías entera? ¿Cuál de los dos Tachón te da más ganas de pillarlo?
7. ¿Hay alguna frase que te suene a libro de texto?

**Tachón (el dibujo y sus tres frases):**

8. ¿Te fías de él? ¿Qué crees que quiere?
9. ¿Te da miedo? ¿Te da risa? ¿Te dan ganas de pillarlo?

**El gris y el color (se pulsa «Ver en gris» y después «Ola de color»):**

10. ¿Qué ha pasado? ¿Te gusta cómo vuelve el color?

**Reme (las tres juntas):**

11. ¿Son la misma persona o son tres distintas?

| Pregunta | Alumno 1 | Alumno 2 | Alumno 3 | Alumno 4 |
|---|---|---|---|---|
| 1. A qué juega y qué le gusta | | | | |
| 2. Estilo que elige | | | | |
| 3. Estilo «de pequeños» | | | | |
| 4. Reconoce el sitio y el oficio | | | | |
| 5. Tono que elige; si alguno es «de pequeños» o da miedo | | | | |
| 6. Carta que leería y Tachón que quiere pillar | | | | |
| 7. Frase que suena a libro de texto | | | | |
| 8 y 9. Tachón: se fía, miedo, risa, ganas de pillarlo | | | | |
| 10. El color que vuelve | | | | |
| 11. Reme: la misma o distintas | | | | |

Tres o cuatro alumnos no son una muestra: sirven para descartar lo que claramente no funciona, no para demostrar que algo gusta.

---

## 5. Tabla de decisión: qué se hace con cada resultado

| Si pasa esto | Se hace esto |
|---|---|
| **Gana el estilo 1** y la decisión 3 está aprobada | Claude fija el estilo (`--elegir-estilo cartulina`), guarda como referencia las imágenes aprobadas y prepara los encargos de la primera calle, que se lanzan después del piloto |
| **Gana el estilo 2 o el 3** | Antes de fijarlo se pide un lote 0 bis de 7 imágenes en ese estilo (el nivel 2, la Papelería, la calle, los otros dos gestos de Reme y los dos Rafa), porque la cámara, la edición, los gestos y los dos tonos solo se han probado en el estilo 1. Con los dos Rafa nuevos se repite la decisión 2 antes de fijar el tono |
| **Ningún estilo cumple el criterio** | Una ronda de corrección del texto del estilo que más se acerque, con las mismas tres imágenes. Si tampoco, se le llevan a Pablo dos estilos nuevos, que es una decisión suya |
| **Gana el tono A** (en el estilo ganador) | Los textos siguen como están (el guion está escrito en A). Claude fija el tono (`--elegir-tono a`) y los personajes de la calle se encargan con el texto del tono A |
| **Gana el tono B** (en el estilo ganador) | Cambian tres grupos de textos y ninguna cuenta: lo que dice Reme en las inauguraciones, las cartas de Tachón y la despedida de cada papel. Claude fija el tono (`--elegir-tono b`) y los personajes de la calle se encargan con el texto del tono B |
| **Las bases no coinciden** (decisión 3), pero el ángulo sí | Una ronda de corrección. Si sigue igual, Claude coloca y escala cada edificio por programa con las medidas que ya toma el integrador |
| **El ángulo cambia de un edificio a otro** | Una ronda de corrección con el texto de la vista reforzado. Si sigue igual, hay que cambiar la vista del mapa, que es una decisión del concepto: se le plantea a Pablo antes de dibujar nada más |
| **El nivel 2 por edición mueve o cambia el edificio** | Una ronda. Si sigue igual, el nivel 2 se dibuja como edificio nuevo con el nivel 1 de referencia, o se reduce a adornos que pone el juego encima |
| **El gris no se entiende** en el estilo elegido | Se ajustan los valores del filtro y se pide más contraste de claridad en el texto del mundo |
| **La ola baja de 30 imágenes por segundo** en el ordenador más flojo | Se cambia por el fundido simple (concepto, apartado 10) |
| **Los toldos no convencen** | Menos colores para elegir, o los toldos como imágenes aparte (una más por tienda) |
| **Reme no es la misma en los tres gestos** | Una ronda adjuntando la primera. Si sigue igual, cada personaje se queda en un gesto y las expresiones las pone el bocadillo |
| **Tachón no cumple su criterio** | Una ronda de dibujo si falla el aspecto. Si falla la idea, sale del juego y las trampas las traen los vecinos |
| **Aparece una letra o un número** en cualquier imagen | Esa imagen se repite siempre, aunque guste |

Como mucho, dos rondas de corrección por imagen (`arte/README.md`, apartado 8).

---

## 6. Las decisiones tomadas

Se rellena al terminar. Con esto, Claude apunta los veredictos, fija el estilo y cierra el lote.

| Decisión | Resultado | Fecha |
|---|---|---|
| 1. Estilo | | |
| 2. Tono | | |
| 3. Cámara, escala y base; nivel 2 por edición | | |
| 4. Gris, toldos y ola de color | | |
| 5. Personaje en tres gestos y tamaño | | |
| 6. Tachón | | |
