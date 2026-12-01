# Matemópolis · Guía de estilo del arte

**Resumen.** Todo el arte de Matemópolis se dibuja con **una sola cámara** (desde arriba y desde una esquina, sin perspectiva) y cada edificio trae **su propia base**, un rombo de 900 × 450 píxeles colocado siempre en el mismo sitio de una imagen de 1024 × 1024. El estilo **ya está decidido**: es la **maqueta de cartulina** (el estilo 1 del lote 0), con los personajes en el **tono B** (más actual y con más tensión). Lo eligió Pablo viendo las 16 imágenes del lote 0, entregadas el 29-11-2026. Hay una paleta común de ocho colores, comprobada para que se distingan también en gris, y una lista corta de cosas que no pueden aparecer nunca (texto, números, marcas, símbolos religiosos, personas reales y todo lo exacto, que lo dibuja el programa). Esta guía ya recoge lo que enseñó esa primera entrega: lo que salió bien se pide igual y lo que falló se pide de otra manera.

Esta guía la leen dos lectores: quien dibuja (ChatGPT) y quien revisa (Pablo). Los textos que van entre comillas largas o en recuadro son **literales**: son los mismos que la herramienta mete en cada encargo, y una prueba automática vigila que esta guía y el catálogo (`datos/arte.json`) digan lo mismo.

«Comprobado» significa medido o ejecutado, y se dice sobre qué. «(supuesto)» significa decisión sin probar con imágenes reales.

---

## 1. Qué dibuja la IA y qué dibuja el programa

| Lo dibuja ChatGPT | Lo dibuja el juego por programa (nunca se encarga) |
|---|---|
| Edificios, cada uno con su base | Monedas y billetes |
| Láminas de la calle y del barrio | Relojes, con sus cifras y sus agujas |
| Personajes grandes, en tres gestos | Balanzas, jarras y cintas de medir |
| Figuritas de vecinos y de delegado | Las bandejas y cajas de contar de las actividades, y las cuadrículas (una bandeja de adorno, como la de molletes de Rafa, sí se dibuja) |
| Céntimo, el gato | Gráficos, barras, rectas numéricas y bloques |
| Fondos de mostrador | Todos los textos: rótulos, precios, nombres, bocadillos, carteles de Tachón |
| El cartel de la portada (sin título) y el icono | Los iconos de la pantalla, la campana, el farol con sus chispas, la franja de la obra |
| Obras pequeñas y adornos, en hojas de piezas (el reloj de la fachada, con la esfera lisa: las agujas las pone el juego) | La sombra de cada edificio en el suelo, el gris de lo dormido y el color de los toldos |

La regla viene del concepto (apartado 10): la ilustración es el marco y el personaje; todo lo que hay que leer o contar con exactitud lo dibuja el programa. El programa **no** dibuja personas.

---

## 2. La cámara: una sola, desde arriba y desde una esquina

Todo lo que va sobre el mapa (edificios, piezas, láminas) se ve como una maqueta mirada desde arriba y desde una esquina:

- **Proyección isométrica, sin perspectiva.** Las líneas paralelas no se juntan a lo lejos. Un edificio del fondo se dibuja igual de grande que uno de delante.
- **La esquina delantera apunta hacia abajo.** De cada edificio se ven dos fachadas (la izquierda y la derecha) y el tejado.
- **La puerta va siempre en la fachada derecha, y cerrada.** Así la ola de color sale del mismo lado en todos los edificios, y el edificio dormido no parece una tienda abierta.
- **La luz viene siempre de arriba a la izquierda.** La fachada izquierda queda un poco más clara que la derecha.
- **Los mostradores son la excepción:** se ven de frente, a la altura de los ojos (concepto, apartado 10).

Por qué una sola cámara y no una rejilla donde colocar libremente: ningún generador de imágenes mantiene el ángulo y la escala entre treinta edificios solo con palabras. Por eso cada edificio trae su base y se coloca en un solar fijo. **Comprobado en el lote 0:** los tres edificios del estilo 1, hechos por separado y con la plantilla adjunta, salieron con la misma cámara y la misma base (el nivel 2 coincide con su nivel 1 en un 99 %, y la Papelería con la Panadería, en un 93 %). Las líneas de fachada no son del todo paralelas (hay un punto de perspectiva), pero no impide que las bases coincidan.

---

## 3. La base de cada edificio, con medidas

La base es una baldosa de color gris piedra claro con forma de **rombo apaisado**, el doble de ancha que de alta, con un canto fino, como una peana. Es idéntica en todos los edificios. **El rombo de las medidas es la cara de arriba de la base;** el canto queda por debajo. En una imagen de 1024 × 1024 píxeles (las coordenadas se cuentan desde la esquina de arriba a la izquierda):

| Medida | Valor |
|---|---|
| Imagen | 1024 × 1024 píxeles, fondo transparente |
| Rombo de la base | 900 de ancho × 450 de alto |
| Punta izquierda | (62, 737) |
| Punta trasera | (512, 512) |
| Punta derecha | (962, 737) |
| Punta delantera | (512, 962) |
| Margen libre a izquierda, derecha y abajo | 62 píxeles |
| **Ancla** (el punto con el que el juego coloca el edificio en su solar) | La punta delantera: el centro del ancho y el 0,94 del alto de la imagen |
| Hueco de lo construido | Como mucho, el rombo encogido al 80 %: queda un borde de acera alrededor |
| Alto de las paredes de un edificio de una planta | 360 píxeles: dos quintas partes del ancho de la base. Es la caja de la plantilla |
| Línea de en medio de la caja | A 180 píxeles: media pared. En los edificios aprobados cae a la altura del pomo de la puerta |
| Alto de una puerta | Unos 240 píxeles: dos tercios de una planta (en la Panadería y la Papelería aprobadas, 239 y 252) |
| Edificio de dos plantas (los Talleres de tarde) | Todo a siete décimas: el hueco, el 70 % del de una tienda; cada planta, 252 píxeles. Tiene su plantilla, `plantilla-talleres.png` |

Estas medidas son para la plantilla y para el programa que comprueba las entregas. **En el texto de encargo no van medidas en píxeles:** el generador no las cumple, y en el lote 0 las de planta y puerta (180 y 120 píxeles) no se respetaron. Lo que sí se respetó fue la plantilla adjunta.

Comprobado: las cuatro puntas, el margen y el ancla salen de las mismas cuentas en el catálogo (`_base`) y en la herramienta que dibuja la plantilla, y una prueba automática las compara.

**La plantilla.** `arte/referencias/plantilla-base.png` es el dibujo de esa base con una caja encima. La dibuja el programa (`python3 herramientas/encargo_arte.py --plantilla`), no la IA, y se adjunta a cada encargo de edificio como «imagen 1: solo geometría». Es la misma imagen con la que se dibujó el lote 0; lo que cambia es cómo se lee, porque los edificios aprobados enseñaron qué hizo el generador con ella:

- El rombo grande es la cara de arriba de la base, sin el canto.
- El rombo pequeño de dentro es el hueco de lo construido: **las paredes** no se salen de él, y entre él y el borde de la base queda una franja de acera. El toldo, las macetas y lo que va junto a la pared caben en esa franja, sin salirse de la base (en la Panadería aprobada las paredes llegan justo al rombo pequeño y el toldo sale a la acera).
- **La caja marca hasta dónde suben las paredes de un edificio de una planta.** Su línea de en medio queda a media pared, a la altura del pomo: **no es el alto de las puertas,** que son más altas y llegan a unos dos tercios de la caja (comprobado poniendo la plantilla encima de la Panadería y la Papelería aprobadas; al preparar el lote 1 se escribió que era el alto de las puertas, y un lector en frío lo midió). El tejado va por encima de la caja. (La plantilla se dibujó pensando en «dos plantas», pero las dos aprobadas, que son de una, llenan la caja entera.)
- El fondo blanco y las líneas de la plantilla no se copian: la imagen se entrega con fondo transparente. En el lote 0 no se copiaron en ninguno de los cinco edificios.

El texto literal con el que se explica en cada encargo:

> solo geometría. El rombo grande es la cara de arriba de la base, en su sitio y de su tamaño; el canto de la base queda por debajo. El rombo pequeño de dentro es el hueco de lo construido: las paredes no se salen de él; el toldo, las macetas y lo que va junto a la pared caben en la acera, entre él y el borde de la base. La caja marca hasta dónde suben las paredes de un edificio de una planta. Su línea de en medio queda a media pared, a la altura del pomo de una puerta: las puertas son más altas y llegan a unos dos tercios de la caja. El tejado va por encima de la caja. No copies sus líneas, su color ni su fondo blanco.

Un edificio bajo queda **apoyado abajo y centrado solo a lo ancho**: por encima del tejado sobra sitio, y no se rellena ni se agranda el edificio. **Un edificio de dos plantas (los Talleres de tarde) no cabe a la escala de una tienda:** con el hueco y las plantas de la Panadería, dos plantas se salen de la imagen por arriba (calculado con las medidas de la tabla: la esquina trasera del hueco está en y = 557 y dos plantas son 720 píxeles). Por eso va sobre la misma base, pero todo él a siete décimas, como ya hace el colegio, y lleva su propia plantilla, `arte/referencias/plantilla-talleres.png`: el mismo rombo grande, un hueco más pequeño y la caja de sus dos plantas, con la línea de en medio donde acaba la planta baja. Así la caja queda a un 10 % del borde de arriba, con sitio para el pretil. Sus puertas y ventanas salen algo más pequeñas que las de las tiendas. El texto con el que se explica:

> solo geometría. El rombo grande es la cara de arriba de la base, la misma de todos los edificios, en su sitio y de su tamaño; el canto de la base queda por debajo. El rombo pequeño de dentro es el hueco de este edificio, más pequeño que el de una tienda: las paredes no se salen de él. La caja marca hasta dónde suben las paredes de las dos plantas, y su línea de en medio, dónde acaba la planta baja. La azotea y su pretil quedan justo encima de la caja, lejos del borde de arriba. No copies sus líneas, su color ni su fondo blanco.

El texto literal de la vista de un edificio:

> Vista de maqueta, desde arriba y desde una esquina, en proyección isométrica y sin perspectiva: las líneas paralelas no se juntan a lo lejos. La esquina delantera apunta hacia abajo; de un edificio se ven dos fachadas (la izquierda y la derecha) y el tejado. Todo descansa sobre una base de baldosa gris piedra claro, la misma en todos los edificios: un rombo apaisado, el doble de ancho que de alto, con una punta hacia abajo y un canto fino, como una peana. La base mide el 88 % del ancho de la imagen, ni más ni menos: deja un 6 % libre a cada lado. Queda apoyada abajo: su punta delantera cae en el centro del ancho, a un 6 % del alto por encima del borde de abajo (el canto queda por debajo, sin tocar el borde), y su punta de atrás queda a media altura de la imagen. Si el edificio no cabe, se encoge el edificio: la base ni se agranda ni se baja. Lo construido ocupa el centro de la base y deja a la vista una franja de acera alrededor; nada sobresale de la base por los lados ni por delante. Centrado solo a lo ancho: por encima queda fondo vacío, y el motivo no se sube ni se agranda para llenarlo. A pleno color. Un solo motivo, entero y sin tocar ningún borde; sin personas ni animales.

**Reglas de la base.**

1. El rombo no se mueve ni cambia de tamaño. Si el edificio no cabe, el edificio se hace más pequeño.
2. Nada sobresale de la base por los lados ni por delante: ni toldos, ni macetas, ni escalones.
3. **Sin sombra en el suelo.** Dentro de la imagen solo va la sombra propia del edificio y la que hace sobre su base. La sombra sobre la calle la pinta el juego, igual para todos.
4. El nivel 2 de un edificio se **edita** a partir de su nivel 1 y conserva la base, la cámara, la luz, los colores y **la puerta en su sitio**. En el lote 0 la edición conservó la base (99 %) pero movió la puerta 30 píxeles: por eso la puerta se mide en cada nivel y el texto de edición pide que no se mueva. Desde el lote 2 se edita la imagen **aprobada y ya colocada** del nivel 1 (`arte/referencias/aprobadas/`), no la que se entregó, y el texto pide también que **el toldo no se mueva** (el teñido lo busca en su sitio: la mancha amarilla más alta) y que **nada se ensanche**: en el lote 0, «ensancha el escaparate» movió la puerta y sacó el toldo por la esquina. Lo nuevo va donde hay sitio libre, casi siempre en la acera de delante.
5. Lo que no es un edificio pero ocupa un solar (el Huerto, el tablón, el puesto provisional) usa la misma base y la misma plantilla.
6. **El andamio no lleva base.** El juego lo pone encima de un edificio que ya trae la suya: si llevara baldosa, taparía las paredes de lo que tiene debajo. Usa la plantilla solo para saber dónde pisa y hasta dónde sube.
7. Cada edificio nuevo adjunta, además de la plantilla, **un edificio aprobado** (la Panadería del lote 0) para el estilo y la escala: puertas y ventanas del mismo tamaño que las suyas. Las dos excepciones son el colegio y los Talleres de tarde, que van algo más pequeños y siguen su propia plantilla.

**El colegio** ocupa dos solares. Su base es doble: dos rombos unidos por un lado, que forman un paralelogramo alargado con el lado largo en la fachada derecha, en una imagen apaisada de 1536 × 1024. Tiene su propia plantilla, `arte/referencias/plantilla-colegio.png`, dibujada por programa con estas medidas (catálogo, `_base_doble`):

| Medida | Valor |
|---|---|
| Imagen | 1536 × 1024 píxeles, fondo transparente |
| Ancho de cada uno de los dos rombos | 640 píxeles (en los demás edificios, 900) |
| Esquina izquierda | (288, 814) |
| Esquina trasera | (928, 494) |
| Esquina derecha | (1248, 654) |
| Esquina delantera (el ancla) | (608, 974): el 0,396 del ancho y el 0,951 del alto |
| Alto de cada planta en la caja | 192 píxeles: tres décimas del ancho de un rombo |

Cada rombo del colegio mide 640 píxeles y no 900 para que quepan sus dos plantas y el tejado: el juego lo escala por ese ancho, de modo que cada rombo suyo mida lo que un solar. Sus plantas quedan algo más bajas que las de una tienda (tres décimas del rombo frente a cuatro). Que ChatGPT respete esta plantilla es **(supuesto)**: se ve con la entrega del lote 1.

> Vista de maqueta, desde arriba y desde una esquina, en proyección isométrica y sin perspectiva, con la misma cámara que los demás edificios del juego: la esquina delantera apunta hacia abajo y se ven dos fachadas (la izquierda, corta, y la derecha, larga) y el tejado. Todo descansa sobre una base de baldosa gris piedra claro con un canto fino, como una peana. La base es doble: como dos rombos apaisados unidos por un lado, forma un paralelogramo alargado cuyos lados largos suben hacia la derecha. Queda centrada a lo ancho y apoyada abajo: su esquina delantera cae a la izquierda del centro, muy cerca del borde inferior, sin tocarlo. Nada sobresale de la base; por encima del tejado queda fondo vacío. A pleno color. Un solo motivo, entero y sin tocar ningún borde; sin personas ni animales.

**La lámina de la calle** trae dibujados los solares vacíos. En el lote 0 se pidió solo con palabras y salió con los solares como paralelogramos alineados con la acera (lados largos a unos −11°, cortos a unos 45°; el mejor encaje con un rombo fue del 76 al 78 %): se descartó. Ahora lleva **su propia plantilla**, `arte/referencias/plantilla-calle.png`, dibujada por programa, con cada solar en su sitio, y adjunta además un edificio aprobado para que se entienda el encaje:

- **Cada solar es el rombo de la base, más pequeño:** el doble de ancho que de alto, con una punta hacia abajo. Sus cuatro lados van en diagonal; ninguno es paralelo a la calle ni a los bordes de la imagen.
- **Dos filas horizontales y la calle entre las dos,** como en la maqueta del mapa (`diseno/maquetas/02-mapa.html`): al fondo, los Talleres, el Aula, el colegio (su solar doble, en el centro), la Conserjería y el Huerto; delante, corrida medio solar, la Panadería, la Papelería, el tablón, el solar libre y la Frutería. Son nueve rombos y un paralelogramo.
- **Cada solar va rodeado de albero** (o del suelo de la placita, en el tablón y el solar libre) y no toca la calle ni a su vecino: así se distingue y se puede medir.
- **Sin bancos, farolas, buzones, fuentes ni árboles sueltos:** son piezas que el jugador compra y que el juego coloca aparte.

Dónde va cada solar en la plantilla está en el catálogo (`_lamina_calle`, en píxeles de una imagen de 1536 × 1024: la punta delantera y el ancho, 212). Como la IA no acierta medidas al píxel, la posición y el ancho de cada solar se miden después sobre la lámina entregada y se apuntan en el campo `solares` de la lámina; el juego coloca cada edificio haciendo coincidir su ancla con la punta delantera del solar. Casi todo lo que se posa en un solar trae su propia base y lo tapa, así que un solar algo movido se nota poco; el que se ve vacío es el solar libre de la plaza. Que ChatGPT copie el reparto de la plantilla es **(supuesto)**.

> Lámina apaisada con la misma cámara que los edificios del juego: vista desde arriba y desde una esquina, isométrica y sin perspectiva (nada se hace más pequeño hacia el fondo; no hay horizonte ni cielo). Es el tablero sobre el que el juego coloca los edificios: cada edificio trae su propia base de rombo y se posa en un solar. Cada solar es ese mismo rombo, más pequeño: una losa lisa de baldosa gris piedra claro, el doble de ancha que de alta, con una punta hacia abajo, otra hacia arriba y una a cada lado. Los solares no giran con la calle: sus cuatro lados van en diagonal y ninguno es paralelo a la calle, a la acera ni a los bordes de la imagen. Todos quedan vacíos y despejados: nada los pisa, nada los tapa y nada les hace sombra. Sin edificios, sin personas y sin animales.

---

## 4. Escala y tamaño de los personajes

El concepto pide personajes **pocos, grandes y expresivos**. De los juegos probados en la investigación, las figuras realistas y diminutas fueron lo menos atractivo.

| Qué | Cómo se dibuja | Cómo se ve en pantalla (a 1366 × 768) |
|---|---|---|
| **Personajes grandes** (Reme, el dire, la seño de apoyo, Rafa, Yoli, Tachón) | De cuerpo entero, de pie, en 1024 × 1536, fondo transparente. Cabeza grande: el cuerpo mide entre tres y cuatro cabezas (los aprobados del lote 0, unas tres y media, aunque el texto pedía entre cuatro y cinco). El cuerpo ocupa **tres cuartos del alto** de la imagen. Girados un poco hacia la derecha; el juego los voltea si hace falta | Junto a su bocadillo y en la pantalla de trabajo, con el cuerpo de unos 430 píxeles de alto (supuesto; en las maquetas, quien habla junto a su bocadillo es un cuadrado de unos 58 píxeles, donde solo cabe la cara: está por decidir) |
| **Figuritas** (vecinos con manía, población, delegados, Céntimo) | En hojas de 1536 × 1024 con hasta seis, bien separadas y a la misma escala (las piezas de obra, no: cada una llena su hueco y el juego la ajusta). Silueta muy clara y cabeza grande | En el mapa, de unos 64 píxeles de alto (supuesto) |
| **Edificios** | En 1024 × 1024, con su base | En el mapa, cada solar mide unos 150 píxeles de ancho; en la inauguración se ve mucho más grande, a pantalla entera, y por eso se guarda a 1024 |

**El tamaño del cuerpo, fijo.** En el lote 0 el texto pedía «casi todo el alto» y los diez personajes llenaron del 98 al 100 % del alto, con menos de un 1 % de margen arriba y abajo (comprobado: medidos uno a uno). Ninguno llegó cortado, pero así no cabe un brazo levantado sin encoger la figura. Desde el lote 1:

- **El cuerpo, de la coronilla a las suelas, ocupa unos tres cuartos del alto de la imagen,** centrado a lo ancho.
- **Los pies, siempre a la misma altura:** a una octava parte del alto por encima del borde de abajo. Así el personaje no salta al cambiar de gesto.
- **Margen de más de un 3 % por cada lado,** también con un brazo levantado: queda un octavo del alto libre por encima de la cabeza para eso.
- El juego escala al personaje **por el cuerpo**, no por la imagen (catálogo, `_personaje`). Si uno llega más grande o más pequeño y no está cortado, se recoloca por programa, sin pedírselo otra vez a ChatGPT.

El texto literal de la vista de un personaje:

> Personaje de cuerpo entero, de pie, girado un poco hacia la derecha de la imagen. Cabeza grande: el cuerpo mide entre tres y cuatro cabezas de alto. Tamaño fijo, el mismo en todos los personajes y en todos sus gestos: de la coronilla a las suelas, el cuerpo ocupa unos tres cuartos del alto de la imagen, centrado a lo ancho, con las suelas siempre a la misma altura, a una octava parte del alto por encima del borde de abajo. Lo demás queda vacío: es el sitio de un brazo levantado o de lo que lleve en alto. Nada se acerca a los bordes: ni el brazo más alto, ni las manos, ni los pies, ni lo que lleve; alrededor de todo queda un margen libre de más de un 3 % de la imagen por cada lado. La cara se ve entera: ni las manos ni lo que lleve la tapan. Cada mano es la de su brazo: antes de dibujarla, mira de qué brazo sale; enseña la palma o el dorso que le toca a ese brazo y el pulgar queda del lado que le corresponde. Cinco dedos en cada mano. Sin suelo, sin sombra en el suelo y sin fondo.

Tres reglas:

1. **El mismo personaje es el mismo en sus tres gestos.** El primero se dibuja solo; los otros dos se piden adjuntando el primero: misma cara, mismo pelo, misma ropa, mismos colores, mismo tamaño y los pies a la misma altura. Comprobado en el lote 0: Reme salió igual en sus tres gestos, y con el mismo alto (99,1, 99,2 y 98,8 %).
2. **Lo que cambia de sitio con el gesto se dice en el gesto, no en la descripción.** El lápiz y el farol de Reme, el trapo de Rafa: la descripción dice que los lleva y cada gesto dice dónde. Si la descripción dijera «un lápiz en la oreja» y el gesto «el lápiz en la mano», saldrían dos.
3. **Las figuritas del mapa no van a escala con las puertas.** Si se dibujaran a escala medirían unos 15 píxeles y no se verían. Son figuras grandes a propósito, como las fichas de un juego de mesa sobre un tablero **(supuesto: decisión de esta guía)**.

**Las imágenes aprobadas, como referencia, y a su tamaño.** Los personajes del lote 1 que ya existían en el lote 0 (Reme y Rafa) se vuelven a entregar adjuntando la imagen aprobada. En el lote 0 el tamaño iba solo en el texto y los diez personajes llenaron la imagen; lo que iba en una imagen adjunta (la base de los edificios) se cumplió en los cinco. Por eso la referencia que se adjunta no es la aprobada tal cual, que llena la imagen y pediría lo contrario que el texto, sino una copia **colocada a su tamaño** en `arte/referencias/a-tamano/`: el mismo dibujo, sin tocar un píxel, pegado en una imagen más grande con el cuerpo a tres cuartos del alto y los pies a su altura. La hace el programa (`python3 herramientas/encargo_arte.py --plantilla`). El texto que la explica, igual en las dos:

> este mismo personaje, ya aprobado, pegado tal cual en una imagen más grande. Vale para reconocerlo (la cara, el pelo, la ropa y los colores), para el estilo y para el tamaño: el cuerpo ocupa la misma parte de la imagen que aquí, con los pies a la misma altura y el mismo sitio libre por encima y a los lados. El gesto es el que diga QUÉ SE VE. Se entrega como imagen nueva, al tamaño de FORMATO.

A un personaje nuevo (el dire, Yoli) se le adjunta uno de esos dos, para el estilo y para el tamaño:

> otro personaje del juego, ya aprobado, pegado tal cual en una imagen más grande. Vale para el estilo (el papel recortado por capas, el acabado y la proporción entre la cabeza y el cuerpo) y para el tamaño: el cuerpo ocupa la misma parte de la imagen que aquí, con los pies a la misma altura y el mismo sitio libre por encima y a los lados. No copies su cara, su ropa ni su gesto.

**Desde el lote 1, el tamaño y el sitio los remata el programa.** Aun con la referencia a su tamaño, los personajes del lote 1 llegaron con el cuerpo entre el 76 y el 87 % del alto, y el segundo y el tercer gesto, hasta un 12 % más grandes que el primero. El integrador deja el primer gesto con el cuerpo a tres cuartos del alto y los pies al 87,5 %, e iguala a él los demás; a los edificios les pone la base sobre su plantilla (`arte/README.md`, apartado 6). Nunca agranda ni deforma. Las aprobadas del lote 1 que se guardan en `arte/referencias/aprobadas/` salen ya ajustadas: para los lotes siguientes se adjuntan esas. `a-tamano/` solo crece con Tachón, que no tiene ningún gesto aprobado en el lote 1. Desde el lote 2, el segundo y el tercer gesto se piden en una segunda tanda, con el primero ya aprobado y colocado, y el texto dice qué mide lo mismo: la cabeza, la altura de las suelas y lo que lleva.

**Los gestos caben a lo ancho.** Con el cuerpo a tres cuartos del alto, el cuerpo mide más de alto que la imagen de ancho: un brazo estirado de lado o los dos brazos abiertos del todo no caben. Los gestos se piden hacia arriba (los brazos en uve, el codo doblado), que es donde la vista deja sitio, y nunca «hacia delante», que en el lote 0 salió hacia el espectador, en escorzo. Cada gesto dice además qué deja de llevar (el llavero del dire, la caja de Yoli), porque el primer gesto se adjunta y lo que lleva en la mano se copiaría.

---

## 5. Paleta y luz

La última columna dice con qué claridad deja cada color el filtro gris del navegador (0 es negro y 100 es blanco). Comprobado por cálculo: entre dos colores cualesquiera de la tabla hay al menos 7 puntos de diferencia, así que ninguno se confunde con otro cuando el lugar está dormido.

| Color | Código | Para qué | Claridad en gris |
|---|---|---|---|
| Blanco cal | #F6F1E7 | Paredes | 95 |
| Gris piedra claro | #CFCAC0 | Bases de los edificios, solares y aceras | 79 |
| Amarillo albero | #E3A93C | Suelo, zócalos y toldos | 68 |
| Naranja | #F08A24 | Naranjas y acentos pequeños | 60 |
| Rojo teja | #D05F45 | Detalles; los tejados, algo más claros | 46 |
| Verde hoja de naranjo | #356B3B | Plantas, puertas y zócalos | 36 |
| Azul añil | #2F4B8F | Zócalos, puertas y la ropa de Reme | 29 |
| Azul tinta | #26324A | Lo más oscuro y, en el estilo 3, el contorno | 19 |

- **Luz:** de media mañana, limpia y cálida, siempre de arriba a la izquierda; sombras cortas.
- **Saturación media.** Ni negro puro ni colores fluorescentes.
- **El gris es de Tachón.** Don Próspero Tachón va de gris de pies a cabeza (traje, camisa, corbata, zapatos, pelo, maletín). **Solo tienen color su piel y su pluma estilográfica roja,** que asoma del bolsillo del pecho. El texto del lote 0 pedía la pluma en gris y salió roja en los tres estilos; Pablo decidió que se queda roja. Ningún otro personaje viste todo de gris: en un barrio a color, el gris es él.

Medido sobre los edificios aprobados, en gris (claridad de 0 a 255): en la Panadería, pared 230, acera 195, tejado 163, toldo 105, puerta 100 y zócalo 85; en la Papelería, pared 229, toldo 195, acera 186, azotea 130, zócalo 98 y puerta 82. Cada parte se distingue. Lo más justo es el toldo amarillo sobre la pared blanca.

El texto literal que lleva cada encargo sobre el mundo, la paleta y la luz. Hay dos. El largo va en todo lo que tiene decorado (edificios, láminas, hojas de piezas, mostradores, portada e icono):

> Un barrio andaluz de hoy, corriente y reconocible, de vecinos de toda la vida: casas bajas encaladas con zócalo de color, tejas de barro, azoteas con pretil, rejas sencillas, macetas, suelo de albero y aceras de baldosa. Esto es el ambiente: en la imagen va solo lo que nombra QUÉ SE VE. Paleta común: blanco cal (#F6F1E7), amarillo albero (#E3A93C), azul añil (#2F4B8F), verde hoja de naranjo (#356B3B), rojo teja (#D05F45), naranja (#F08A24) y gris piedra claro (#CFCAC0) para las bases y las aceras. Colores limpios y vivos, de saturación media; nada de negro puro ni de colores fluorescentes. Luz de media mañana, limpia y cálida, que viene siempre de arriba a la izquierda; sombras cortas. Cada cosa se distingue de la de al lado también por lo clara u oscura que es, no solo por su color, porque el juego enseña la misma imagen en blanco y negro cuando el lugar está dormido.

El corto va en lo que no lleva ni suelo ni fondo (personajes y figuritas). En el lote 0 los personajes llevaban el largo, con el decorado de la calle y una frase de tono que repetía lo que ya dice el TONO:

> Un barrio andaluz de hoy, de vecinos de toda la vida; quien sale en la imagen viste ropa corriente, de calle o de trabajo. Paleta común: blanco cal (#F6F1E7), amarillo albero (#E3A93C), azul añil (#2F4B8F), verde hoja de naranjo (#356B3B), rojo teja (#D05F45), naranja (#F08A24), además de los tonos de piel y de pelo. Colores limpios, de saturación media; nada de negro puro ni de colores fluorescentes. Luz limpia y cálida, de arriba a la izquierda.

---

## 6. Cómo se dibuja un andaluz de barrio sin tópicos

El barrio de Matemópolis es un barrio andaluz **de hoy y corriente**, el que un niño ve al salir del colegio. No es una postal.

| Sí | No |
|---|---|
| Casas bajas encaladas con zócalo de color | Monumentos, patios de postal, rejas recargadas |
| Tejas de barro, azoteas con pretil, toldos y persianas | Casetas de feria como decorado permanente |
| Naranjos en alcorques, macetas, suelo de albero, aceras de baldosa | Farolillos, abanicos y mantones como adorno de todo |
| Panadería, papelería, quiosco, pista de petanca, templete de música | Tablaos, plazas de toros, bodegas |
| Ropa de calle normal: mono de trabajo, chándal, delantal, sudadera, rebeca | Trajes de flamenca, trajes de corto, sombreros cordobeses |
| Chocolatada de reapertura, banda en el templete | Procesiones, romerías, cruces de mayo y cualquier fiesta religiosa |
| Gente que trabaja: conserje, panadero, papelera, entrenador | Gente que canta, baila o duerme la siesta |

**Las personas.** Los modelos de imagen no dan variedad si no se les pide: hay que describir a cada personaje, uno a uno, y no escribir «vecinos diversos» (investigación de arte, apartado 8). Reglas para describirlos:

1. **Cada personaje se describe por lo que hace y lo que lleva,** no por su origen: Reme, por su mono, su llavero y su farol; Rafa, por la harina hasta en las cejas.
2. **Orígenes, edades y cuerpos variados, sin subrayarlos.** Ningún personaje se define por eso ni lleva un traje que lo señale.
3. **Oficios repartidos sin tópico:** la jefa de obras es la conserje; el panadero se lía con las cuentas y lo reconoce; la papelera es la ordenada.
4. **La discapacidad es un rasgo más.** El entrenador Quique entrena desde su silla de ruedas y una figurita de delegado va en silla; nadie lo comenta y ninguno posa de forma «inspiradora».
5. **Los mayores no son torpes ni los niños son monos.** Humor de vecindario: está en lo que les pasa, no en su aspecto.
6. **Nadie se parece a una persona real.** Tampoco el dire, que es el avatar del maestro: lleva chándal y silbato, y no una cara copiada de una foto.
7. **Ropa sin marcas ni escudos.** Los chándales de equipo son lisos.
8. **En el texto de encargo no van nombres propios.** Ni «Reme» ni «la Panadería de Rafa» ni el nombre de la empresa de Tachón: lo que se nombra puede acabar escrito en un rótulo. Se dice «la conserje de un colegio», «una panadería de barrio», «un vendedor trajeado». Los nombres van en el catálogo (campo `nombre`) y en las tablas del encargo.

El aspecto de cada personaje está en `diseno/05-mundo-y-guion.md` (apartados 3 y 4) y, pasado a texto de encargo y completado con lo que se ve en las imágenes aprobadas (el bigote y la camisa de cuadros de Rafa, los pendientes y las botas de Reme), en el catálogo.

---

## 7. El estilo elegido: maqueta de cartulina, en el tono B

El lote 0 dibujó los mismos tres motivos (la Panadería, Reme y Tachón) en tres estilos. **Pablo eligió el estilo 1, la maqueta de cartulina.** Los otros dos se quedan en el catálogo como archivo, con sus imágenes descartadas en `arte/lote-0/`.

### Estilo 1 · Maqueta de cartulina (el del juego)

El texto que lleva cada encargo desde el lote 1:

> Maqueta de cartulina, papel recortado y cartón, hecha a mano con el acabado de un maquetista profesional: planos de color lisos y mates, capas de papel superpuestas con un pequeño grosor visible en los bordes, pliegues y solapas sencillos y textura suave de cartulina. Formas simples y de silueta clara, con proporciones compactas, un poco achatadas. Sombras cortas y suaves solo dentro del propio objeto. Todo nítido: sin desenfoque, sin profundidad de campo, sin viñeta, sin brillos ni destellos y sin aspecto de fotografía.

Y, solo donde hay personas (personajes y figuritas), esta frase más. En un edificio «sin personas» sobraba:

> Las personas son figuras de papel recortado por capas, de cabeza grande y cara muy expresiva (ojos, cejas y boca grandes).

**Qué ha cambiado respecto del texto con el que se dibujó el lote 0, y por qué.** Aquel empezaba por «Maqueta escolar hecha a mano […], como un trabajo de clase muy bien acabado» y pedía proporciones «de juguete»; cada encargo se presentaba además como «un juego educativo de matemáticas para niñas y niños de 8 a 10 años». Pablo pidió el arte «épico, nada ñoño», y esas palabras empujan a lo infantil. Se han quitado las tres y la primera línea ya no dice ni la edad ni «educativo»:

> Matemópolis, un juego de gestión: el jugador recibe las llaves de un barrio entero, dormido y en gris, y lo reabre lugar a lugar hasta devolverle el color. Arte de videojuego actual, con oficio y con carácter.

Todo lo demás del texto es lo mismo, palabra por palabra: los planos lisos y mates, las capas de papel con su grosor, los pliegues, la textura de cartulina, las formas simples y compactas, las sombras cortas y la nitidez. Comparado con las cinco imágenes aprobadas, las sigue describiendo. Y cada encargo adjunta ahora una de ellas, que fija el estilo mejor que las palabras. El texto exacto con el que se dibujó cada imagen del lote 0 se conserva en el catálogo (campo `encargo` de las imágenes `l0-…`): el de una imagen aprobada o descartada ya no se vuelve a montar.

- **A favor:** el más tolerante a que dos imágenes no salgan idénticas (concepto, apartado 10); bordes duros, que se recortan limpios. En el lote 0 todas llegaron con transparencia de verdad y con menos de un 1 % de halo.
- **Riesgo:** Que parezca infantil, o que el modelo lo convierta en una foto de una maqueta, con desenfoque y sombras largas. En el lote 0 no pasó ninguna de las dos cosas.

### Estilo 2 · Juguete o diorama 3D (descartado; archivos `l0e2-…`)

> Diorama de juguete en tres dimensiones, como la maqueta de plástico mate y madera pintada de un juego de construcción actual: volúmenes redondeados y macizos, esquinas suaves, materiales lisos con muy poco brillo y colores limpios. Las personas son muñecos de juguete de cabeza grande y manos grandes, con la cara muy expresiva (ojos, cejas y boca grandes); nunca figuras realistas ni diminutas. Iluminación de estudio suave y uniforme, la misma en todas las imágenes; sombras suaves solo dentro del propio objeto. Todo nítido de delante a atrás: sin desenfoque, sin profundidad de campo, sin viñeta, sin reflejos de cristal, sin destellos y sin aspecto de fotografía de producto.

### Estilo 3 · Ilustración plana actual, de contorno grueso y personajes grandes (descartado; archivos `l0e3-…`)

> Ilustración plana actual, como la de una serie de animación de hoy: contorno exterior grueso y uniforme de color azul tinta (#26324A), formas geométricas simples y redondeadas, colores lisos sin degradados ni texturas y una sola sombra propia, en un tono más oscuro del mismo color. Las personas son grandes y muy expresivas: cabeza grande, ojos, cejas y boca grandes, manos grandes y posturas que se entienden por la silueta. Sin sombra proyectada, sin volumen pintado, sin brillos y sin trazo de lápiz ni de acuarela.

### Los dos tonos de personaje

El lote 0 dibujó al mismo Rafa en dos tonos. **Se fijó el tono B.** Lo fijó Claude, por delegación de Pablo, viendo los dos Rafa; no se enseñó a alumnos (`arte/lote-0/REVISION.md`, «Cómo se decidió»).

> **Tono A.** «Vecindario amable». Formas redondeadas, postura abierta y relajada, sonrisa franca y mirada cálida; luz suave. El gesto dice «pasa, que estás en tu casa».

> **Tono B.** «Más actual y con más tensión». Formas más angulosas y postura dinámica y decidida (el peso en una pierna, los hombros hacia delante), una ceja levantada, media sonrisa y mirada directa al espectador; más contraste entre lo claro y lo oscuro de los colores, con las mismas sombras que pide el estilo. Decidido, con aire de protagonista, no de personaje de cuento. Sin enfado, sin amenaza y sin nada que dé miedo.

El tono B entra solo en el texto de todo lo que tiene cara en la calle: los 18 personajes y las hojas de delegados, de vecinos con manía y de población. No entra en los edificios, las láminas, las piezas ni Céntimo, que es un gato con cara de pocos amigos y no debe sonreír por obligación. Detrás del tono va siempre esta frase, porque el tono pide «media sonrisa» y hay gestos que piden reír con la boca abierta:

> El tono manda en la actitud y en el acabado; si QUÉ SE VE pide otra expresión, otra mirada u otra postura, manda QUÉ SE VE.

---

## 8. Lo que no debe aparecer nunca

El texto literal que cierra todos los encargos:

> Nada de texto, letras ni números en ninguna parte. Lo que en la realidad llevaría algo escrito (rótulos, carteles, pizarras, papeles, etiquetas, libros, relojes, pantallas) es liso y de un solo color, sin rayas, garabatos ni dibujos encima. Nada de monedas, billetes, relojes con cifras, balanzas con escala, reglas graduadas, calendarios, cuadrículas ni gráficos: todo lo que hay que leer o contar con exactitud lo dibuja el juego. Nada de marcas, logotipos, escudos ni banderas. Nada de símbolos religiosos. Nada de personas reales ni de parecidos con personas reales; nada de personajes de series, juegos o películas. Nada de armas, de violencia ni de cosas que den miedo. Nada de trajes regionales, toros ni tópicos de postal.

Antes decía que rótulos y papeles iban «en blanco o con rayitas que no se pueden leer». Las rayitas se han quitado: son justo lo que el generador convierte en garabatos con forma de letra. Ahora todo lo que llevaría algo escrito es **liso y de un solo color**. En el lote 0 no se coló ninguna letra ni ningún número en las 16 imágenes (comprobado al revisar la entrega, mirándolas).

| No | Por qué |
|---|---|
| Texto, letras y números, ni grandes ni pequeños | El modelo no los escribe bien y el juego pone todos los textos. En La Lupa ya se coló un número dibujado que contradecía un caso |
| Monedas, billetes, relojes con cifras, balanzas con escala, reglas, calendarios, cuadrículas y gráficos | Tienen que ser exactos: los dibuja el programa |
| Marcas, logotipos, escudos y banderas | Derechos y neutralidad. Tampoco el logotipo de un buzón o de un autobús |
| Símbolos religiosos | El concepto pide un barrio «sin religión». Ni cruces, ni imágenes, ni hornacinas, ni espadañas con campanas |
| Personas reales y parecidos; personajes de series, juegos o películas | Privacidad y derechos. Tampoco una foto de nadie como referencia, y menos de alumnado |
| Armas, violencia y cosas que den miedo | Edad del alumnado. Tachón no da miedo |
| Trajes regionales, toros y tópicos de postal | Apartado 6 de esta guía |
| Sombra en el suelo, halo, brillo alrededor o tablero de cuadros dibujado | Rompen el recorte, el filtro gris y la ola de color |
| Personas o animales encima de un edificio o de una lámina | Los pone el juego, para poder moverlos |
| En las descripciones: nombres propios y palabras como «en blanco» o «sin letras» | Lo que se nombra puede acabar dibujado. Se dice «una tablilla lisa y vacía, de color blanco cal» |

Lo que el programa de integración no puede ver y hay que mirar siempre a mano en cada entrega: **letras o números colados**.

---

## 9. Para que el filtro gris, los toldos y la ola de color funcionen

En Matemópolis un lugar dormido es **la misma imagen** vista en gris, y al inaugurarlo el color sale de la puerta y recorre la fachada. El niño elige además el color de los toldos de dos tiendas. Nada de eso se dibuja aparte: lo hace el navegador sobre la imagen. Para que salga bien, las imágenes tienen que cumplir esto.

### El filtro gris

Lo que hace el juego:

```css
.dormido { filter: grayscale(1) brightness(1.05) contrast(0.9); }
```

**Comprobado sobre los tres edificios aprobados del lote 0,** con ese filtro exacto: cada parte se distingue y parecen una maqueta gris limpia, no sucia. Lo que tiene que cumplir la imagen:

1. **Cada cosa se distingue de la de al lado por lo clara u oscura que es,** no solo por su color. Una puerta verde sobre una pared roja de la misma claridad desaparece en gris. La paleta del apartado 5 ya está separada.
2. **Nada importante se dice solo con el color** (también por el daltonismo: el rojo y el verde son la pareja que más se confunde).
3. **Sin manchas grandes muy oscuras** y sin negro puro: en gris se vuelven un borrón.
4. **Se dibuja siempre a color,** también lo que en el juego solo se verá dormido (la Frutería, la lámina del barrio entero). El gris lo pone el juego.
5. **La puerta, cerrada.** En el lote 0 la Panadería se pidió con la puerta abierta, y en gris, con la puerta abierta y el pan a la vista, parece una tienda abierta en blanco y negro, no una dormida. El escaparate sí enseña su género: es lo que dice qué tienda es.
6. **La imagen no lleva persianas bajadas** salvo donde se pide expresamente (la Frutería y la lámina del barrio dormido). El mismo dibujo sirve para dormido y para abierto.

### La ola de color

Lo que hace el juego: pone dos copias de la misma imagen, la gris debajo y la de color encima, y destapa la de color en un círculo que crece desde la puerta. No hace falta ninguna imagen más.

```css
.ola .color        { clip-path: circle(0% at var(--px) var(--py)); }
.ola.suelta .color { clip-path: circle(105% at var(--px) var(--py)); transition: clip-path 0.9s ease-in-out; }
```

**Comprobado en `arte/revision.html` sobre los tres edificios aprobados:** la ola sale de la puerta de cada uno, también en el nivel 2. Lo que tiene que cumplir la imagen:

1. **La puerta, en la fachada derecha, entera y a la vista,** sin nada delante. Su posición se mide sobre la imagen entregada, **en cada nivel**, y se apunta en el catálogo (campo `puerta`, en tantos por ciento).
2. **Fondo transparente de verdad, sin halo.** Con dos copias una encima de otra, un halo se ve el doble.
3. **Sin sombra en el suelo:** en gris se queda como una mancha alrededor del edificio.
4. **Peso contenido.** Si en el ordenador más flojo del centro la ola baja de 30 imágenes por segundo, se cambia por un fundido simple, como prevé el concepto. La página `arte/revision.html` mide ese número con las dos formas. **Sin medir todavía en un ordenador del centro.**

### El color de los toldos

**Girar el tono no vale.** Se probó sobre los dos toldos del lote 0 (`filter: hue-rotate(...)`): el giro conserva la claridad del color de partida, así que ningún toldo da los seis colores. Del rojo salen bien cuatro y del amarillo, tres.

**Lo que hace el juego: teñir, por programa.** Está hecho y probado en el navegador, dentro de `arte/revision.html` (bloque «TEÑIDO DE TOLDOS», escrito para copiarlo al juego tal cual):

1. **Busca el toldo.** Marca los píxeles de color amarillo albero y los junta en manchas de píxeles que se tocan. El toldo es la mancha grande que queda **más arriba**: los alféizares y la repisa del escaparate son del mismo amarillo, pero quedan más abajo y no lo tocan.
2. **Lo tiñe.** Cada píxel del toldo se pinta con el color pedido, más claro o más oscuro según lo claro que era: las caras en sombra y los pliegues se conservan. Lo demás no se toca.
3. **Solo en los edificios que llevan toldo,** que son los que lo dicen en el catálogo (`toldo_que_se_tine`). En los demás no se busca nada: el zócalo del colegio es del mismo amarillo.

Buscar el toldo cuesta de 50 a 160 milisegundos por imagen (medido en Chromium, sin pantalla) y se hace una vez; cambiar de color, 2. Sobre un toldo claro el teñido queda limpio; sobre uno oscuro hay que aclarar mucho y sale el grano del papel. Por eso todos los toldos se piden amarillos.

**Los seis colores** (decididos por Pablo el 29-11-2026; en el catálogo, `_toldos`): el amarillo albero con que llega el dibujo, **sin teñir,** y rojo teja, naranja, verde hoja, azul añil y morado (#6A3FA0), teñidos. Hasta que el niño elige (jornada 8), todos los toldos van en amarillo. Solo se eligen los de la Panadería y la Papelería.

Lo que tiene que cumplir la imagen:

1. **Un toldo por tienda, de un solo color, amarillo albero, claro y liso:** sin rayas, sin flecos, sin dibujos y sin sombras duras encima; de caras planas y bordes rectos.
2. **Separado del alero y de la tablilla** por un trozo de pared blanca, y sin tocar nada más que sea amarillo: lo que lo toque se teñiría con él.
3. **Nada delante del toldo:** ni una farola, ni una rama, ni una tablilla.
4. **Las palomillas, debajo y sin asomar por los costados.**
5. **Entero dentro de la base, y por encima de todo lo demás que sea amarillo** en esa fachada.
6. **No hay que medir su contorno.** Solo si el programa coge otra mancha, o si un toldo llega de otro color (los tres del lote 0), se apunta una zona en el catálogo (campo `toldos`; `README.md`, apartado 7).

El texto literal que lleva la descripción de cada tienda con toldo:

> El toldo es de un solo color, amarillo albero (#E3A93C), claro y liso: sin rayas, sin flecos, sin dibujos y sin sombras duras encima, de caras planas y bordes rectos. Queda separado del alero y de la tablilla por un trozo de pared blanca, no tiene nada delante y cabe entero dentro de la base. Las palomillas que lo sujetan quedan debajo, sin asomar por los costados.

El toldo del puesto provisional es otra cosa: es de color rojo teja y no cambia de color.

---

## 10. Formato de cada tipo de imagen

| Tipo | Se pide (PNG) | Fondo | En el juego (.webp) | Nombre |
|---|---|---|---|---|
| Edificio o pieza sobre un solar | 1024 × 1024 | Transparente | 1024 × 1024 como mucho | `<lugar>-n1`, `<lugar>-n2`, `andamio`… |
| El colegio | 1536 × 1024 | Transparente | 1536 × 1024 | `colegio-n1`, `colegio-n2` |
| Personaje grande | 1024 × 1536 | Transparente | 683 × 1024 | `<personaje>-<gesto>` |
| Hoja de figuritas o de piezas | 1536 × 1024 | Transparente | La hoja entera y cada elemento recortado (`<hoja>-1`, `<hoja>-2`…) | `hoja-<qué>` |
| Lámina de la calle | 1536 × 1024 | Opaco | 1536 × 1024 | `lamina-calle-colegio` |
| Lámina del barrio dormido | 1536 × 1024 | Opaco | 1920 × 1080, recortada a 16:9 | `lamina-barrio-dormido` |
| Fondo de mostrador | 1536 × 1024 | Opaco | 1024 × 683 | `mostrador-<tienda>` |
| Cartel de la portada | 1536 × 1024 | Transparente | 1536 × 1024 | `portada` |
| Icono | 1024 × 1024 | Opaco | 512 × 512, y un recorte del centro de 64 × 64 en PNG para la pestaña (`icono-pestana.png`) | `icono` |

Solo se piden los tres tamaños recomendados para el generador de imágenes de ChatGPT (1024 × 1024, 1536 × 1024 y 1024 × 1536). En el lote 0 los edificios llegaron a 1254 × 1254, con la proporción pedida: vale. Los nombres van en minúsculas, sin tildes, sin eñes y con guiones; el catálogo es la única lista válida. Las imágenes del lote 0 empiezan por `l0` y no se usan en el juego.

En una hoja, cada elemento es **de un solo bloque** y no toca a su vecino: el integrador corta cada uno **por su silueta** (una mancha de píxeles que se tocan), y una silla separada de su quiosco contaría como un elemento más. El texto dice que no es una hoja de papel ni un recortable (sin recuadros, líneas, pestañas ni etiquetas entre los elementos). Las figuritas van todas a la misma escala; las piezas de obra, no: cada una llena su hueco y el juego ajusta después su tamaño. Desde el lote 2, la vista de las hojas pide además **un 5 % de margen** por cada lado y **una franja vacía entre fila y fila** (en la hoja de delegados las dos filas llegaron a 7 píxeles y casi sin margen), y la de figuritas, **los mismos ojos en todas las personas**, grandes, redondos y abiertos: de dónde es cada una se nota en la piel y en el pelo (la sexta figurita de delegados llegó con los ojos rasgados y hubo que retocarla). Desde el lote 2, la vista de las figuritas y la de los personajes piden además **cada mano, la de su brazo**, con el pulgar del lado que le toca (una mano izquierda de Yoli llegó dibujada como una derecha y necesitó dos retoques), y la lista «Antes de entregar» lo pregunta.

Los **fondos de mostrador** se enseñan en la zona de «quién pide», que en las maquetas es casi cuadrada (unos 368 × 399 a 1366 × 768): el juego puede enseñar solo el cuadrado central de la imagen (de 1024 × 1024, de x = 256 a x = 1280), y lo que distingue a cada tienda cabe dentro de él, a 60 píxeles como poco de sus lados: la zona recorta unos 40 por cada lado.

La **lámina del barrio dormido** y el **cartel de la portada** se piden con las mismas medidas (01-12-2026): a 1366 × 768 la lámina pierde un 8 % arriba y otro abajo (pasa a 16:9); el panel del cartel tapa el rectángulo que va del 18 % al 82 % del ancho y del 27 % al 80 % del alto de la lámina; el colegio y la Conserjería, con la ventana que se enciende, van entre el 10 % y el 25 % del alto. En la imagen del cartel (1536 × 1024), el panel va del 4 % al 96 % del ancho y del 12 % al 88 % del alto, con una cenefa de como mucho un 5 % del ancho por lado y un centro liso de al menos el 80 % × 60 %: a esa escala, unos 760 × 380 píxeles de pantalla, donde el juego escribe todo lo del cartel.

---

## 11. Qué está comprobado y qué es supuesto

**Comprobado con la primera entrega real (lote 0, 16 imágenes, 29-11-2026):**

- La plantilla de la base se respeta: los cinco edificios llegaron con la punta delantera entre 0,936 y 0,960 del alto (se pedía 0,94), el ancho entre el 87,3 y el 90 % y el rombo entre 1,87 y 2,08 de proporción. Las líneas y el fondo de la plantilla no se copiaron.
- Dos edificios hechos por separado conservan cámara, escala y base (93 %), y el nivel 2 por edición conserva la base (99 %), aunque movió la puerta.
- Un personaje se mantiene igual en tres gestos.
- No se cuela texto y la transparencia es de verdad.
- El filtro gris y la ola desde la puerta, sobre los tres edificios aprobados.
- El estilo 1 le gusta a Pablo. No se ha enseñado a alumnos.

**Comprobado por cálculo o por programa:**

- Las medidas de la base, de la base doble y de los solares de la lámina son las mismas en el catálogo y en la herramienta que dibuja las plantillas (prueba automática).
- La claridad en gris de los ocho colores de la paleta.
- Los textos literales de esta guía son los del catálogo (prueba automática).

**Supuesto, hasta que llegue el lote 1:**

- Que ChatGPT respete la plantilla de la lámina de la calle, la de la base doble del colegio y la del edificio de dos plantas. Son nuevas.
- Que el cuerpo de los personajes salga a tres cuartos del alto con el texto y con la referencia colocada a su tamaño. Si no, se recoloca por programa.
- Que el estilo no se mueva con la presentación nueva (sin «escolar» ni «trabajo de clase»). Para eso cada encargo adjunta una imagen aprobada.
- Que el edificio de dos plantas salga a siete décimas, como marca su plantilla, y que no desentone junto a las tiendas.
- Que los gestos pedidos «en uve» y «con el codo doblado» quepan a lo ancho, y que los mostradores aguanten el recorte al cuadrado central (la disposición de esa pantalla es de maqueta).
- El teñido de los toldos en Firefox y en un ordenador del centro (en Chromium está probado).
- Que la ola vaya fluida en el ordenador más flojo del centro.
- Los tamaños en pantalla de personajes y figuritas.
