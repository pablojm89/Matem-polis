# Matemópolis · La zona de arte

**Resumen.** Esta carpeta es el sitio donde se le pasa trabajo al creador de imágenes de ChatGPT y donde vuelve hecho. Funciona como la de La Lupa, con un encargo por lote: el catálogo (`datos/arte.json`) dice qué imágenes hacen falta, un programa escribe el encargo con un texto completo por imagen, ChatGPT las dibuja, otro programa las comprueba y las integra, y Pablo decide viéndolas desde el móvil. El **lote 0** (16 imágenes de prueba) está entregado, integrado y **cerrado**: Pablo eligió el **estilo 1, la maqueta de cartulina,** y se fijó el **tono B**; quedaron 9 imágenes aprobadas y 7 descartadas. El **lote 1** (las 31 imágenes de la primera calle que se ven la primera jornada) está **lanzado** (issue n.º 2): llegaron 24 y, tras tres rondas de retoques, están las 24 aprobadas; las otras 7, que esperaban al piloto, **se piden desde el 01-12-2026** por decisión de Pablo, con un comentario en el issue (`lote-1/REVISION.md`). El **lote 2** (las otras 17) está escrito entero, con sus cuatro grupos y su presentación: solo falta subirlo y crear su issue.

«Comprobado» significa ejecutado o medido, y se dice sobre qué (29-11-2026). «(supuesto)» significa sin probar con imágenes de verdad.

---

## 1. Qué se encarga y qué no

Se encargan los edificios, las láminas, los personajes, las figuritas, los fondos de mostrador, el cartel de la portada y el icono. **No se encarga nada exacto:** monedas, relojes, balanzas, cuadrículas, gráficos, las bandejas y cajas de contar de las actividades, iconos de la pantalla y todos los textos los dibuja el juego por programa (una bandeja de adorno, como la de molletes que lleva Rafa, sí se dibuja). Si una imagen necesita un rótulo o un reloj, va en blanco. El detalle está en `GUIA-DE-ESTILO.md`.

---

## 2. El circuito completo

| Paso | Quién | Qué hace | Dónde queda |
|---|---|---|---|
| 1. Catálogo | Claude | Añade cada imagen al catálogo: nombre, lote, tipo, tamaño, fondo, descripción, dónde se usa y estado | `datos/arte.json` |
| 2. Encargo del lote | Claude | Ejecuta `python3 herramientas/encargo_arte.py <lote>`. El programa monta el texto completo de cada imagen y escribe el encargo y el texto del issue | `arte/lote-<n>/ENCARGO.md` y `arte/lote-<n>/ISSUE.md` |
| 3. Lanzar | Claude; Pablo solo lo revisa | Claude sube el encargo a GitHub y ejecuta `encargo_arte.py --subido <lote>`, que escribe en `ISSUE.md` el repositorio, la rama y el commit. Sube ese cambio y crea el issue (o le da a Pablo el título y el cuerpo ya completos, para pegarlos tal cual). Después lo apunta con `encargo_arte.py --lanzado <lote> <n.º de issue>` | Un issue por lote |
| 4. Generar | ChatGPT | Lee el encargo y dibuja las imágenes en el orden indicado, cada una con su texto, copiado tal cual | — |
| 5. Entrega | ChatGPT (o Pablo, a mano) | Deja los PNG sueltos (sin subcarpetas), con su nombre exacto, y un `MANIFIESTO.json`. Puede entregar por tandas (un grupo cada vez, cada una con su manifiesto de nombre nuevo). Fuera de una ronda de corrección no borra nada de la carpeta: lo ya integrado se salta solo. No abre pull request: avisa con un comentario en el issue | `arte/entrega/`, en la rama `gpt/matemopolis-lote-<n>`, creada desde la rama que nombra el issue |
| 6. Integración | Claude | Saca los PNG de esa rama sin fusionarla (`git fetch origin gpt/matemopolis-lote-<n> && git archive FETCH_HEAD arte/entrega \| tar -x`) y ejecuta `python3 herramientas/integrar_arte.py --borrar`. El programa comprueba, **ajusta el sitio y el tamaño de personajes y edificios** (apartado 6), convierte a `.webp` y apunta los avisos. En las hojas corta cada elemento **por su silueta**. Después Claude mide sobre las imágenes lo que la página de revisión necesita y lo apunta en el catálogo: la puerta de cada edificio, cuáles llevan toldo y los solares de cada lámina (apartado 7) | `arte/<id>.webp` (las muestras del lote 0, en `arte/lote-0/`) |
| 7. Revisión | Pablo, desde el móvil | Mira las imágenes en `arte/revision.html` o en las capturas que le enseña Claude, y decide una a una. Para el lote 0 estaba previsto enseñárselas además a tres o cuatro alumnos, con la hoja `arte/lote-0/REVISION.md`; Pablo decidió sin ese jurado | Sus veredictos, en el issue o dictados a Claude |
| 8. Correcciones | Claude y ChatGPT | Claude apunta cada veredicto con `integrar_arte.py --veredicto …`. Lo que hay que editar o repetir vuelve a salir solo en el encargo, con un recuadro propio que ya lleva la nota de Pablo. Claude sube el encargo nuevo y `arte/referencias/para-editar/`, ejecuta `encargo_arte.py --subido <lote>`, sube ese cambio y publica **en el mismo issue** el comentario de correcciones que trae `ISSUE.md` al final (no se crea otro issue). Una vez publicado, apunta la ronda en `_lotes.<n>.comentario_publicado`: así `ISSUE.md` deja de pedir que se publique. ChatGPT lo rehace en la misma rama, dejando en `arte/entrega/` solo los PNG de esa ronda, y se vuelve al paso 6 | `datos/arte.json`, `ENCARGO.md`, `ISSUE.md` y, para editar, `arte/referencias/para-editar/` |
| 9. Cierre | Claude | Cuando todo está aprobado o descartado, el lote queda «cerrado». Las imágenes que fijan el estilo se guardan en PNG como referencia. Al cerrar el lote 0, además, se fijaron el estilo y el tono de todo el juego (`--elegir-estilo` y `--elegir-tono`). El texto de encargo de una imagen aprobada o descartada ya no se vuelve a montar: queda como el texto con el que se dibujó | `arte/referencias/aprobadas/` |

Hay dos maneras de hacer los pasos 4 y 5, y el encargo vale para las dos:

- **ChatGPT con acceso al repositorio** (como en La Lupa): lee el encargo, genera y sube a su rama.
- **Pablo, a mano, desde la aplicación de ChatGPT:** abre `ENCARGO.md`, copia el recuadro de una imagen, lo pega, adjunta las imágenes de entrada que nombre el texto, descarga el resultado y le pone el nombre exacto. Después sube los PNG a `arte/entrega/` o se los pasa a Claude en un zip. Sin manifiesto, el integrador avisa («entrega a mano») y sigue.

---

## 3. Quién hace qué

| | Hace | No hace |
|---|---|---|
| **Pablo** | Revisa el issue antes de que salga, mira las imágenes y decide | No renombra, no convierte y no edita `arte.json` |
| **ChatGPT** | Dibuja y entrega en `arte/entrega/`. Anota sus dudas en el campo `notas` del manifiesto o en el issue | No toca nada fuera de `arte/entrega/`: ni el catálogo, ni los `.webp`, ni los encargos |
| **Claude** | Mantiene el catálogo, genera los encargos, los sube y prepara el issue, integra, mide lo que la imagen necesita (puerta, toldos, solares) y apunta los veredictos | No decide si una imagen gusta. No sube a ningún sitio fotos ni datos de alumnado |

---

## 4. Dónde está cada cosa

```
(raíz del repositorio)
├── datos/arte.json              El catálogo: la única lista válida. Estilos, vistas, prohibiciones, lotes y una entrada por imagen
├── arte/
│   ├── README.md                Esta página
│   ├── GUIA-DE-ESTILO.md        Cámara, base con medidas, escala, paleta, estilos candidatos y lo que nunca debe aparecer
│   ├── revision.html            Página para mirar un lote: gris, ola de color, toldos teñidos, la calle montada y los recortes (arte/revision.html?lote=1)
│   ├── lote-0/
│   │   ├── ENCARGO.md           El encargo del lote, generado: un texto completo por imagen
│   │   ├── ISSUE.md             El texto del issue de GitHub, generado
│   │   ├── REVISION.md          La hoja con la que se decidió el lote 0 (al final, sin enseñarlo a alumnos)
│   │   └── l0-….webp            Las muestras del lote 0, integradas (no se usan en el juego)
│   ├── lote-1/, lote-2/…        Los encargos de los lotes siguientes
│   ├── entrega/                 Aquí llegan los PNG y el MANIFIESTO.json. Normalmente está vacía
│   ├── referencias/             Lo que se adjunta a los encargos, siempre en PNG
│   │   ├── plantilla-base.png   La base de los edificios, dibujada por programa
│   │   ├── plantilla-talleres.png La misma base, con el hueco y la caja del edificio de dos plantas, dibujada por programa
│   │   ├── plantilla-colegio.png  La base doble del colegio, dibujada por programa
│   │   ├── plantilla-calle.png  La lámina de la calle con cada solar en su sitio, dibujada por programa
│   │   ├── aprobadas/           Las imágenes aprobadas que se adjuntan en los encargos: cinco del lote 0 y trece del lote 1, estas ya ajustadas
│   │   ├── a-tamano/            Reme, Rafa y Tachón del lote 0, pegados en una imagen más grande (Tachón, para el lote 2)
│   │   ├── para-editar/         Las entregas que Pablo manda editar, en PNG, para adjuntarlas (se vacía sola)
│   │   └── rechazadas/          Ejemplos de «así no» (aparece con la primera)
│   └── <id>.webp                Las imágenes del juego, integradas. Con ellas, los recortes de cada hoja (<id>-1.webp…) y el icono de la pestaña (icono-pestana.png)
├── herramientas/
│   ├── encargo_arte.py          Catálogo → encargo e issue de un lote
│   ├── integrar_arte.py         Entrega → comprobaciones → ajuste → .webp; los veredictos y el reajuste
│   └── ajuste_arte.py           El ajuste de sitio y tamaño de personajes y edificios (lo usa el integrador)
└── pruebas/arte.test.js         Compara el inventario del concepto y las obras de economia.json con el catálogo, vigila los encargos y prueba las dos herramientas
```

---

## 5. Nombres, tamaños, formato y transparencia

- **Nombre:** `<id>.png`, con el `<id>` exacto del catálogo: minúsculas, sin tildes ni eñes, palabras con guiones. Un nombre que no esté en el catálogo no se integra. Las del lote 0 empiezan por `l0-` (estilo 1), `l0e2-` (estilo 2) o `l0e3-` (estilo 3).
- **Rutas:** todo cuelga de la raíz de este repositorio (`arte/...`, `datos/...`, `herramientas/...`). El encargo y el issue nombran las carpetas así; la herramienta lo saca de git, de modo que si el juego viviera dentro de una carpeta de otro repositorio saldrían con las rutas de allí.
- **Formato de entrega:** PNG. En el juego quedan en `.webp`, que pesa mucho menos; la conversión la hace el integrador.
- **Tamaños:** solo tres. Cuadrado de 1024 × 1024 (edificios e icono), apaisado de 1536 × 1024 (láminas, hojas, fondos, el colegio y el cartel de la portada) y vertical de 1024 × 1536 (personajes).
- **Transparencia:** edificios, personajes, hojas y el cartel de la portada van con **fondo transparente de verdad**: sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo. Láminas, fondos de mostrador e icono van opacos y llenan todo el rectángulo.
- **Si ChatGPT no consigue transparencia:** entrega sobre **magenta liso (#FF00FF)** y lo dice en el manifiesto. El integrador quita el magenta y avisa para que se miren los bordes. Un tablero de cuadros dibujado se rechaza.
- **Margen:** el motivo entero, sin tocar ningún borde.
- **Personajes:** el cuerpo, de la coronilla a las suelas, ocupa tres cuartos del alto, con los pies a una octava parte del borde de abajo (`_personaje` en el catálogo). Las imágenes aprobadas del lote 0 llenan la imagen; por eso lo que se adjuntó en el lote 1 fue su copia de `arte/referencias/a-tamano/`, colocada ya a ese tamaño por programa. Aun así llegaron del 76 al 87 % del alto: desde el lote 1 el integrador deja cada personaje a su tamaño (apartado 6), y las aprobadas del lote 1 que hay en `arte/referencias/aprobadas/` ya van así. **Desde el lote 2,** el primer gesto de un personaje nuevo adjunta un personaje aprobado ya colocado (la seño de apoyo, a Reme; Tachón, a sí mismo, en `a-tamano/l0-tachon.png`), y el segundo y el tercero se piden **en una segunda tanda**, con el primero ya aprobado y colocado (`aprobadas/<primer gesto>.png`): en el lote 1 llegaron hasta un 11 % más grandes que el primero. Mientras esa imagen no existe, el encargo la lista como «todavía no está» y `--subido` no la exige.
- **Hojas:** hasta seis elementos sueltos, bien separados y de una sola pieza cada uno. El integrador los recorta uno a uno (`<hoja>-1.webp`, `<hoja>-2.webp`…) si encuentra tantos como dice el catálogo. **Corta por la silueta, no por un rectángulo:** cada elemento es una mancha grande de píxeles que se tocan, y en su recorte no entra nada del vecino aunque estén tan juntos que sus cajas se pisen (en la hoja de delegados, las dos filas quedan a 7 píxeles). Una mota suelta se va con el elemento que tenga a menos de 32 píxeles; si no tiene ninguno, se tira. Un trozo suelto grande cuenta como un elemento más: salen más de los que dice el catálogo y el programa avisa sin recortar. Desde el lote 2 el texto pide **un 5 % de margen** por cada lado y **una franja vacía entre filas**, y en las figuritas, **los mismos ojos** en todas las personas.

La tabla completa por tipo de imagen está en el apartado 10 de `GUIA-DE-ESTILO.md`.

### El manifiesto

`arte/entrega/MANIFIESTO.json` acompaña a la entrega y lleva la firma SHA-256 de cada archivo, para saber que lo que llega es lo que se generó:

```json
{ "lote": 1, "archivos": [ { "nombre": "panaderia-n1.png", "sha256": "…", "ancho": 1024, "alto": 1024, "modo": "nueva", "adjuntas": ["plantilla-base.png", "l0-panaderia-n1.png"], "notas": "" } ] }
```

- `modo` dice si la imagen se generó desde cero (`"nueva"`) o se editó otra (`"edicion"`).
- `adjuntas` dice qué imágenes de entrada entraron de verdad como imagen adjunta: la plantilla, la referencia aprobada, el primer gesto.
- En `notas` ChatGPT cuenta lo que le haya costado («va sobre magenta», «el toldo me sale con flecos»).

Los dos primeros son campos fijos desde el lote 1 y **no son obligatorios**: el integrador los lee si vienen, los guarda junto a la imagen (`medida.declarado`) y avisa solo si contradicen el encargo (se pedía una generación nueva y fue una edición, o no se adjuntó una imagen que el texto nombra). Un manifiesto sin ellos, como el del lote 0, se integra igual. La nota también se guarda, y la página de revisión la enseña.

- **Entrega por tandas:** vale un solo `MANIFIESTO.json` al que se le van añadiendo archivos, o uno por tanda (`MANIFIESTO-D.json`, `MANIFIESTO-E.json`…): el integrador los lee todos juntos. Por zip, un zip por tanda, con los PNG sueltos y su manifiesto.
- Un archivo que está en la entrega y no en el manifiesto se integra con un aviso. Uno que está en el manifiesto y no llega se lista al final («En el manifiesto pero sin archivo»). Si el `ancho` y el `alto` declarados no son los del archivo, aviso.
- **Lo ya integrado no se repite.** El integrador apunta en el catálogo la firma de cada PNG que integra (`firmas_integradas`). Como la rama de ChatGPT conserva los PNG de la entrega anterior, al volver a sacarla llegan otra vez: un archivo idéntico a uno ya integrado se salta y se dice, sin tocar su estado, sus avisos ni la nota de Pablo. Si Pablo había pedido una corrección y lo que llega es el archivo de antes, la corrección sigue pendiente.

---

## 6. Qué comprueba el programa al integrar

Un **rechazo** deja la imagen sin integrar, en `arte/entrega/`. Un **aviso** la integra y lo apunta para que Pablo lo vea al revisarla.

| Comprobación | Si falla |
|---|---|
| El nombre está en el catálogo | Se deja sin tocar y se avisa. Si es un error de nombre evidente (un guion bajo, una mayúscula), Claude lo renombra a mano y vuelve a integrar: entra con el aviso «no figura en el manifiesto» |
| No es, byte a byte, un archivo que ya se integró | Se salta y se dice; no cambia nada en el catálogo |
| La imagen ya está encargada (no está «pendiente del estilo») y no está ya aprobada | Rechazo |
| La firma coincide con la del manifiesto | Rechazo |
| Se abre como imagen y mide al menos la mitad de lo pedido | Rechazo |
| Mide lo pedido y tiene su proporción | Aviso |
| Transparentes: tiene canal alfa y las cuatro esquinas transparentes | Rechazo (salvo que venga sobre magenta: se le quita y se avisa) |
| Transparentes: al menos el 15 % es fondo | Rechazo |
| Transparentes: menos del 5 % está a medio transparentar (halo, brillo, sombra) | Aviso |
| Transparentes: el motivo queda a más del 3 % de cada borde | Aviso: puede estar cortado |
| Personajes: llegó con los pies fuera del 87,5 % del alto (con un 4 % de margen) o sin sitio arriba | El programa lo recoloca y lo dice en un aviso |
| Personajes: un gesto llegó más de un 3 % más grande o más pequeño que el primero | El programa lo iguala y lo dice en un aviso |
| Personajes: para que quepa entero, el cuerpo no puede ir centrado, o no llega a tres cuartos del alto | Aviso, y queda apuntado el eje del cuerpo |
| Edificios: la base llegó movida o a otro tamaño (coincidía con la plantilla en menos de un 95 %) | El programa la coloca y lo dice en un aviso, con la coincidencia de antes y la de después |
| Edificios: la base llega más pequeña que la plantilla | Aviso: se lleva a su sitio, pero no se agranda |
| Edificios: ya ajustada, otra punta de la base queda a más de un 2 % del ancho de la suya | Aviso: la base tiene otra forma (otra cámara u otra base). No se arregla por programa |
| Edificios, ya ajustados: la punta delantera cae en su sitio y la silueta tiene el ancho de la base (con un 2 % y un 3 % de margen; la punta puede caer hasta un 3 % más abajo, por el canto) | Aviso: algo sobresale de la base, o el ajuste no ha podido medirla. El andamio, que no lleva base, no pasa por estas comprobaciones |
| Edificios, ya ajustados: el rombo de la base es el doble de ancho que de alto (con un 10 % de margen) | Aviso: puede ser otra cámara |
| Edificios con pareja (el nivel 2 con su nivel 1): las dos bases, ya ajustadas, coinciden al menos en un 90 % | Aviso. Con un edificio integrado antes de que existiera el ajuste (las muestras del lote 0) ya no se compara: manda la plantilla |
| Manifiesto: lo que promete ha llegado y mide lo que dice | Aviso |
| Manifiesto, si lo declara: el modo (nueva o edición) es el pedido y se adjuntaron las imágenes de entrada | Aviso |
| Hojas: se distinguen tantos elementos (manchas grandes de píxeles que se tocan) como dice el catálogo | Aviso, y no se recorta |
| Una imagen que vuelve corregida tenía medidas tomadas a mano (`puerta`, `toldos`, `solares`) | Aviso: hay que comprobarlas sobre la imagen nueva |
| Opacas: no tienen zonas transparentes | Aviso, y se ponen sobre blanco |

Los umbrales venían de lo medido en el arte de La Lupa, que no tenía bases. **Revisados con la entrega real del lote 0** (cinco edificios): el ancho (del 87,3 al 90 %, frente al 87,9 ± 3 %), la proporción del rombo (de 1,87 a 2,08, frente a 2 ± 10 %) y la coincidencia de bases (93 y 99 %, frente al 90 %) caben con holgura y **se quedan como estaban**. Solo se ha tocado uno: la punta delantera cayó entre 0,936 y 0,960 del alto y se pedía 0,94 ± 0,02, de modo que la Papelería, aprobada y con la misma base que la Panadería, daba aviso por estar justo en 0,96. Es el canto de la base, que queda por debajo del rombo de la plantilla: ahora la punta puede caer hasta 0,03 por debajo (y 0,02 por encima, como antes). Lo de los personajes es nuevo y sale de la misma entrega: los diez llenaban del 98 al 100 % del alto. Tres cosas que hay que saber al leer los avisos de la base:

- La punta delantera se mide en la fila opaca más baja y el ancho, en toda la silueta: el programa no distingue la base de lo demás. Un **canto** de la base de 12 píxeles no da aviso (la punta cae en 0,95); uno de 24, sí, aunque el rombo esté en su sitio. Una maceta que sobresale 30 píxeles da aviso de ancho sin que la base haya cambiado.
- La coincidencia «tal como llegan» es muy estricta: baja del 90 % con unos 11 píxeles de desplazamiento o un 5 % de escala (simulado con siluetas dibujadas por programa). Por eso se mide también alineada, que es la que dice si la **cámara** es la misma.
- Todo esto son avisos, no rechazos: ninguna imagen se queda fuera por la base.

### El ajuste de sitio y tamaño

ChatGPT dibuja bien, pero no coloca con exactitud. En el lote 1 las nueve bases llegaron entre un 1 y un 22 % grandes, y el segundo y el tercer gesto de cada personaje, hasta un 12 % más grandes que el primero. El integrador lo arregla al integrar, sin volver a pedir la imagen (`herramientas/ajuste_arte.py`). Solo hace dos cosas, y siempre a la imagen entera: **moverla y cambiarla de tamaño**, con la misma escala a lo ancho y a lo alto. **Nunca la agranda** (el PNG original no se estira) **y nunca la deforma.**

- **Personajes.** De la silueta quita lo fino (brazos, lápices, asas, faroles) y se queda con el cuerpo: de la coronilla a las suelas. El **primer gesto** de cada personaje queda con el cuerpo a tres cuartos del alto, los pies al 87,5 % y el cuerpo centrado. Los demás gestos se igualan a él. Cuánto más grande llegó cada uno se saca de tres medidas (el cuerpo, el tamaño de la cabeza y la distancia de la cara a las suelas) y se usa la de en medio: así un moño más alto no encoge al personaje entero. Si un gesto no cabe a lo ancho (un llavero con el brazo estirado), el cuerpo se corre lo justo a un lado y se apunta dónde queda su eje.
- **Quién es el primer gesto.** Los gestos de un personaje son las imágenes de tipo personaje del mismo lote cuyo nombre solo cambia en la última palabra (`reme-jarras`, `reme-lapiz`, `reme-farol`). El primero es el de menor `orden`. Si llega en otra tanda, los demás se igualan al `.webp` que ya hay, sin tocarlo. Si todavía no ha llegado, se colocan sin él y el aviso pide reajustar cuando llegue.
- **Edificios.** Mide la cara de arriba de la base (sus puntas izquierda, derecha y delantera, descontando el canto). Escala la imagen para que la base tenga el **ancho** de la plantilla y la mueve para que la **punta delantera** caiga en la de la plantilla (`_base`; `_base_doble` si la imagen es apaisada). Después, todos los edificios tienen la punta delantera en el mismo punto y el mismo ancho: el juego los coloca igual a todos.
- **Lo que no arregla.** Si la base tiene otra forma (otra cámara, otra base), la punta y el ancho quedan en su sitio, pero las otras puntas no. Se avisa y se apunta. En el lote 1 le pasa al Huerto (rombo de 1,8 a 1 en vez de 2 a 1).
- **El colegio tiene base propia.** La base de `colegio-n1` no sigue su plantilla y Pablo la aceptó así. Lleva en el catálogo el campo `base_propia`, con su punta delantera y su ancho medidos; el integrador la coloca con esas medidas (es decir, la deja como llegó) y no la fuerza contra la plantilla. `escala_en_la_calle` es la escala con la que tapa entero su solar doble. Un edificio que se compara con él (`comparar_con`, como hará `colegio-n2`) hereda su base propia.
- **No se ajustan:** las hojas (se recortan por silueta, apartado 5), el andamio (no lleva base), el cartel de la portada y las imágenes opacas (láminas, fondos, icono).

**`medida` describe la imagen tal como queda en `arte/`**, ya ajustada. Lo que hizo el ajuste está en `medida.ajuste`:

| Campo | En | Qué dice |
|---|---|---|
| `factor` | Todos | Por cuánto se ha multiplicado el PNG original. Nunca pasa de 1 |
| `escala` | Todos | Lo mismo, pero respecto de como habría quedado sin ajustar (el PNG entero dentro de su imagen final). 0,95 es «un 5 % más pequeña que como llegó» |
| `desplazamiento` | Todos | `[x, y]`: dónde queda la esquina de arriba a la izquierda del original ya escalado, en píxeles de la imagen final |
| `llego` | Todos | Cómo llegó. Personajes: `cuerpo` y `pies`, en tantos por uno del alto. Edificios: `punta` y `ancho` de la base en píxeles, y `pendientes` de sus dos lados delanteros (0,5 en la plantilla) |
| `referencia` | Personajes | El gesto con el que se iguala (él mismo, si es el primero) |
| `tamano_respecto_a_la_referencia` | Personajes | Las tres medidas (`cuerpo`, `cabeza`, `cara_a_suelas`), la `usada` y el `desacuerdo` entre ellas. 1,12 es «llegó un 12 % más grande que el primer gesto» |
| `tamano_despues` | Personajes | La misma cuenta, repetida sobre lo que ha salido. Tiene que dar 1 |
| `cuerpo` | Personajes | La parte del alto que ocupa el cuerpo después: 0,75 |
| `eje_del_cuerpo` | Personajes | Dónde queda el eje del cuerpo, en tantos por uno del ancho: 0,5 si va centrado |
| `corrido` | Personajes | Cuánto se ha corrido a un lado para que quepa, en tantos por uno del ancho (0 si no ha hecho falta) |
| `plantilla` | Edificios | `comun` (la de `_base` o `_base_doble`) o `propia` (la de `base_propia`) |
| `punta`, `ancho`, `canto` | Edificios | La punta delantera de la cara de arriba de la base, su ancho y el alto del canto, medidos después, en píxeles |
| `coincidencia_con_la_plantilla` | Edificios | `antes` y `despues`: cuánto se solapa la cara de arriba de la base con el rombo de la plantilla, de 0 a 1 |
| `resto`, `resto_maximo` | Edificios | A cuántos píxeles queda cada punta de la suya después de ajustar, y el mayor de todos |
| `forma` | Edificios | `casa` (resto de menos de un 1 % del ancho), `resto pequeño` (hasta un 2 %), `otra forma` (más) o `propia` |

**Volver a ajustar lo ya integrado.** `python3 herramientas/integrar_arte.py --reajustar <carpeta>` rehace el `.webp`, la medida y los avisos de las imágenes ya integradas a partir de sus PNG originales (los de la rama de ChatGPT). **No cambia el estado, la ronda, la nota de Pablo ni las firmas,** estén aprobadas o con corrección pedida. Solo toca personajes, edificios con base, hojas (las vuelve a recortar) y el icono (vuelve a sacar el recorte de la pestaña), y solo si el PNG es, byte a byte, el que está integrado; lo demás lo deja y lo dice. Hace falta cuando cambia el ajuste o el corte, o cuando el primer gesto de un personaje llega después que los otros. Así se ajustaron las 21 imágenes del lote 1 y se rehicieron los seis recortes de delegados, que se habían integrado antes.

**Solo necesita Pillow.** Las 21 imágenes se ajustan en unos 15 segundos; lo que tarda de verdad es convertir a `.webp` (unos 3 segundos por imagen, como antes). Se probó primero con numpy y da lo mismo: no hace falta.

**Lo que ningún programa ve** y hay que mirar siempre: letras o números colados, que el estilo se parezca al de las demás, que la escala de puertas y ventanas sea la misma y que el personaje sea el mismo en sus tres gestos.

---

## 7. La revisión de Pablo, desde el móvil

`arte/revision.html?lote=<n>` enseña el lote entero en una página que cabe en el móvil:

- las comparaciones del lote, si las tiene, una al lado de otra en el ordenador y una debajo de otra en el móvil (en el lote 0: los tres estilos, los dos tonos, los tres gestos, nivel 1 y nivel 2, y los dos edificios, también uno encima del otro);
- un botón para **ver todo en gris**, otro para reproducir la **ola de color** y otro para el **fundido simple**, que además dicen cuántas imágenes por segundo ha dado el navegador;
- un mando para **teñir los toldos**: salen en amarillo, como llegan, y el mando prueba los seis colores. Solo en los edificios que llevan toldo;
- **la calle montada** (lote 1): los nueve edificios sobre sus solares, toda despierta y con casi todo dormido, como empieza el juego;
- los **recortes de cada hoja**, sueltos, para mirarles el filo sobre fondo claro y oscuro;
- un **montaje a tamaño de ordenador** (lote 0), con la calle, los dos edificios y un personaje con su bocadillo;
- cada imagen con su estado, los avisos del programa, la nota de quien dibuja y, si la hay, la corrección pedida.

**Todo lo que la página coloca sale del catálogo.** Lo apunta Claude después de integrar, midiendo sobre la imagen, en tantos por ciento de ella. Si falta una medida, la página lo dice arriba («Puerta sin medir», «Solares sin medir»), para que nadie mueva un mando, no vea nada y piense que falla el dibujo:

| Campo | Dónde | Forma | Para qué |
|---|---|---|---|
| `puerta` | Edificios | `[x, y]`: el centro de la puerta | La ola de color sale de ahí |
| `toldo_que_se_tine` | Edificios con toldo | `true` | Solo en estos se busca el toldo y se tiñe |
| `toldos` | Edificios, solo si hace falta | Una lista de zonas; cada una, las esquinas `[x, y]` de un polígono | Dónde buscar el toldo, o qué teñir si no llegó amarillo |
| `solares` | Láminas | Una lista de `{ "lugar", "imagen", "punta": [x, y], "ancho": a }`: la punta delantera de cada solar, su ancho y la imagen que va en él. El del colegio lleva además `"doble": true` | La calle montada pone cada edificio con la punta delantera de su base en la del solar, y a su ancho |
| `_toldos` | Común | `colores` (seis, cada uno con `id` y `nombre`, y con `hex`, con `paleta` o con `sin_tenir`), `por_defecto` y `se_eligen_en` | Los colores de toldo, en un solo sitio |
| `pestana` | El icono | `recorte` (izquierda, arriba, derecha, abajo), `lado` en píxeles y `archivo` | El integrador saca de ahí el icono de la pestaña (`arte/icono-pestana.png`) |
| `calle` | `_lotes`, en el lote 1 | `lamina` y `despiertos_al_empezar` | Qué lámina monta la página y qué edificios deja a color en la calle dormida |

Cómo se mide. Cada medida se comprueba dibujándola encima de una copia de la imagen y mirándola:

- **`puerta`:** el centro de las cuatro esquinas del marco. Se mide **en cada nivel**, no se copia del nivel 1: en la Panadería del lote 0, la edición del nivel 2 movió la puerta 30 píxeles. En el Tablón, que no tiene puerta, es el centro del tablero; en el Huerto, la portezuela de la valla.
- **Los toldos no se miden.** El toldo llega amarillo albero y el programa lo encuentra solo: de las manchas grandes de ese amarillo, la que queda más arriba. Los alféizares y la repisa del escaparate son del mismo color, pero quedan más abajo y no lo tocan. Después lo tiñe del color pedido conservando sus sombras y sus caras (`GUIA-DE-ESTILO.md`, apartado 9). Basta apuntar `toldo_que_se_tine`. Así van la Panadería, la Papelería y la Frutería del lote 1, y los niveles 2 de la Panadería y la Papelería (lote 2: el campo ya está puesto, porque se editan sin tocar el toldo); los Talleres llevan marquesina, que no se tiñe.
- **`toldos` solo hace falta en dos casos.** Si el programa coge otra mancha: una zona alrededor del toldo, **ceñida**, porque si el amarillo no llena al menos un 30 % de la zona se tiñe la zona entera. O si el toldo no llegó amarillo: su contorno exacto, con las esquinas que haga falta. Así van los tres edificios del lote 0, con 12 o 13 esquinas.
- **`solares`:** la punta delantera y el ancho de la **cara de arriba** de cada losa; el canto no cuenta. Solo valen si el solar es un rombo como el de la base (las dos diagonales, una horizontal y otra vertical). Los de `l0-calle` salieron como paralelogramos alineados con la acera y no se apuntaron. Los de `lamina-calle-colegio` son algo más altos que la base (1,86 a 1, no 2 a 1): al montar, la losa asoma unos píxeles por detrás de cada edificio.
- **El colegio** no va al ancho de su solar: va con su `base_propia`, a la escala `escala_en_la_calle` (apartado 6).

**Los colores de toldo** los decidió Pablo (29-11-2026) y están en `_toldos`: el amarillo con que llega el dibujo, sin teñir, y rojo teja, naranja, verde hoja, azul añil y morado, teñidos. Cuatro toman su código de `_paleta`; el morado lleva el suyo. Hasta que el niño elige (jornada 8) todos van en amarillo, y solo se eligen los de la Panadería y la Papelería.

**Lo que el juego necesitará medir además** (todavía no lo usa la página de revisión, y se apunta igual, después de integrar): `ventanas` en los Talleres de tarde (el contorno de cada una de las ocho, que el juego enciende por programa), `ventana` en la lámina del barrio dormido (la de la Conserjería, que el juego enciende en la portada) y `cara` en cada personaje (centro y radio), por si quien habla junto a su bocadillo acaba siendo un recorte de la cara, como en las maquetas.

**Para enseñársela a los alumnos:** `arte/revision.html?lote=0&alumno=1&orden=231`. Salen solo las comparaciones, una por pantalla y con sus imágenes en una fila que cabe entera a lo alto; sin nombres, sin el nombre del juego, sin estados ni avisos. `orden` es el orden de los tres estilos para ese alumno (123, 231, 312…): se ven como A, B y C, y al pie de la página se dice qué estilo es cada letra. Las demás comparaciones salen numeradas, en su orden. Se enseña en el ordenador del aula o en una tableta tumbada; en un móvil las imágenes quedan demasiado pequeñas.

La página necesita un servidor: en local, `node .claude/serve.js` y `http://localhost:4321/arte/revision.html?lote=0`. Publicada (lo que haya en `main`): `https://pablojm89.github.io/Matem-polis/arte/revision.html?lote=0`. Mientras una entrega esté integrada solo en una rama, Claude le enseña a Pablo la misma página en capturas.

---

## 8. Si una imagen no vale

Pablo dice una de estas cuatro cosas de cada imagen, y Claude la apunta:

| Veredicto | Qué significa | Orden |
|---|---|---|
| **Aprobada** | Vale | `python3 herramientas/integrar_arte.py --veredicto <id> aprobada` (con `--referencia` si además fija el estilo: guarda en `arte/referencias/aprobadas/` un PNG sacado del `.webp`, ya ajustado. Sobre una imagen ya aprobada, repetirlo no suma ronda ni borra su nota) |
| **Editar** | Vale casi todo: se le devuelve a ChatGPT la misma imagen con «cambia solo esto; conserva lo demás» | `… --veredicto <id> editar "Qué cambiar y qué conservar"` |
| **Repetir** | No vale: se hace de nuevo, desde cero, con la nota | `… --veredicto <id> repetir "Qué falla y qué conservar"` |
| **Descartada** | No se va a usar | `… --veredicto <id> descartada` |

Reglas:

1. «Editar» y «repetir» **piden siempre una nota** con qué cambiar y qué conservar. Sin nota, el programa no lo acepta.
2. La imagen vuelve a salir en el encargo de su lote, en una tabla de «Correcciones pedidas por Pablo», con su nota y su ronda, y con **su propio recuadro, listo para pegar** como los demás:
   - para **editar**, un texto de edición («cambia solo esto: …; conserva exactamente todo lo demás») que pide adjuntar la imagen entregada. El programa la deja en PNG en `arte/referencias/para-editar/<id>.png` y la borra cuando llega la corrección. Esa copia sale del `.webp` del juego, así que va **ya ajustada** (en su sitio y a su tamaño) y en los personajes es más pequeña que el original (683 × 1024); el recuadro ya pide entregar al tamaño de siempre. Lo que ChatGPT devuelva se vuelve a ajustar al integrarlo: si no la ha movido, el ajuste apenas la toca. Si se quiere editar sobre el original, está en la rama de ChatGPT: se copia a mano sobre ese archivo antes de subirlo;
   - para **repetir**, el texto de siempre con la corrección añadida al final, porque se dibuja desde cero.
3. **Dos rondas de corrección como mucho.** A la tercera, el programa se niega: toca cambiar el texto del encargo en el catálogo o simplificar la imagen. Una ronda es una entrega que se devuelve: volver a apuntar «editar» o «repetir» sobre una imagen que sigue pendiente (para corregir la nota, o para cambiar de uno a otro) sustituye el veredicto y la nota y no gasta ronda.
4. Lo que es de recorte, margen o fondo lo arregla Claude sin molestar a ChatGPT. **Nunca se le pide al modelo «quita el tablero» o «arregla el borde»:** es otra generación y cambia detalles.
5. Una imagen que se manda repetir se guarda en `arte/referencias/rechazadas/`, para poder enseñarla como ejemplo de «así no».
6. Si lo que falla es el texto del encargo (todas las imágenes de un tipo salen mal), se corrige el catálogo, se ejecuta `encargo_arte.py --recomponer` y se regenera el encargo.

---

## 9. Los estados

**De una imagen** (campo `estado` del catálogo):

| Estado | Qué significa |
|---|---|
| `pendiente-del-estilo` | Descrita, pero sin texto de encargo: esperaba a que el lote 0 decidiera el estilo. Ya no queda ninguna |
| `lista-para-encargar` | Con el texto completo; su lote todavía no se ha lanzado |
| `encargada` | Su lote está lanzado |
| `entregada` | Integrada; espera la revisión de Pablo |
| `editar` / `repetir` | Pablo ha pedido una corrección |
| `aprobada` | Vale |
| `descartada` | No se va a usar |

**De cada lote, hoy.** La fuente es `_lotes` en el catálogo; esta tabla se actualiza a mano cuando cambie.

| Lote | Qué es | Imágenes | Estado |
|---|---|---|---|
| **0** | Prueba de estilo y de tono: 10 en el estilo 1 y 3 en cada uno de los otros dos | 16 | **Cerrado.** Lanzado en el issue n.º 1, entregado en `gpt/matemopolis-lote-0` (commit `a3a5d38`) e integrado: 9 aprobadas y 7 descartadas (las seis de los estilos 2 y 3 y la lámina de la calle, que salió con los solares girados). Estilo 1 y tono B |
| **1** | La calle del Colegio: lo que se ve la primera jornada | 31 | **Lanzado** en el issue n.º 2. Las 24 primeras, entregadas y aprobadas (tres rondas de retoques). Las otras 7 esperaban al piloto; Pablo decidió no esperar (01-12-2026) y se piden con un comentario en el issue, después de volver a subir el encargo (`--subido 1`). La revisión y lo cambiado en sus textos, en `lote-1/REVISION.md` |
| 2 | La calle del Colegio: lo que llega después | 17 | **Listo para lanzar** (01-12-2026): saludo, presentación, orden y cuatro grupos escritos (A, las tres hojas de figuritas; B, los seis niveles 2; C, las dos hojas de piezas; D, la seño de apoyo y Tachón, con cuatro gestos en una segunda tanda). Falta subirlo (`--subido 2`) y crear el issue |

Los lotes 1 y 2 suman 48 imágenes: las 47 del apartado 12.3 del concepto y la hoja de obras del patio y de la fachada (el albero, los naranjos del patio, la pista pintada, el reloj de la fachada y las persianas). Esos cinco arreglos están en `datos/economia.json`, se compran, se inauguran y viajan en el código del barrio, y la tabla del concepto no les daba imagen; el propio concepto deja aquí la elección entre una hoja más o pintarlos por programa. Se ha elegido la hoja; el reloj y las persianas van sobre la fachada del colegio, en el sitio que Claude mida en sus dos aspectos (supuesto: que casen sin retocar; si no, se pintan por programa).

**El lote 1, por grupos.** Cada grupo está pensado para una conversación (supuesto: el lote 0 llegó a grupos de 4 y aquí hay de 6 y de 7; el encargo dice cómo partirlos si hace falta) y no necesita imágenes de otro: todo lo que adjunta está en el repositorio (plantillas e imágenes aprobadas) o se dibuja antes en el mismo grupo.

| Grupo | Qué lleva | Imágenes |
|---|---|---|
| A | Los edificios de la calle sobre la base de siempre: la Panadería y la Papelería (primero, porque ya tienen su imagen aprobada), la Conserjería, el Aula, el Huerto, los Talleres de tarde (con su plantilla de dos plantas) y la Frutería dormida | 7 |
| B | El tablón, el puesto provisional, el andamio (sin base), el colegio (con su plantilla de base doble) y la hoja de obras pequeñas | 5 |
| C | La lámina de la calle (con su plantilla) y la del barrio dormido | 2 |
| D | Reme y el dire, en tres gestos cada uno; el primero de cada uno es la referencia de los otros dos | 6 |
| E | Rafa y Yoli, igual | 6 |
| F | Los dos mostradores, las figuritas de delegado, el cartel de la portada y el icono | 5 |

**Lo que ya existía en el lote 0 se vuelve a entregar.** La Panadería, la Papelería, Reme (en sus tres gestos) y Rafa se piden como imágenes nuevas, con la imagen aprobada adjunta, y no como ediciones: en los personajes cambia el tamaño (tres cuartos del alto y margen) y en los edificios, la puerta (cerrada) y el toldo (amarillo albero y con las palomillas escondidas). El texto de la referencia pide **el mismo edificio, pieza por pieza,** y el mismo personaje; ya no dice «desde cero», que tiraba en contra de «vale para todo». Los personajes aprobados se adjuntan colocados a su tamaño (`arte/referencias/a-tamano/`). Un lector propuso pedir la Panadería y la Papelería como ediciones de la aprobada, que es lo que mejor conservó un edificio en el lote 0: no se ha hecho (cambia el modo de dos imágenes y la copia que hay de las aprobadas mide 768 píxeles), y queda como primera opción si alguna vuelve distinta de lo que Pablo aprobó: el veredicto «editar» hace justo eso.

**El lote 2.** Sus textos ya recogen lo aprendido en el lote 1 (lista imagen por imagen al final de `arte/lote-1/REVISION.md`): cada texto lleva el párrafo «SOLO LO PEDIDO»; los seis niveles 2 se editan sobre su nivel 1 aprobado y colocado, y piden solo lo que cabe en él; `hoja-centimo` adjunta el icono (el gato es el mismo, con su cara seria); la seño de apoyo y Tachón adjuntan personajes ya colocados a su tamaño; y sus otros dos gestos van en una segunda tanda. Tienen escritos el saludo, lo que hay que cuidar, el orden y, desde el 01-12-2026, la presentación y los grupos. Los retoques que eran imágenes de entrada suyas ya están aprobados y copiados en `arte/referencias/aprobadas/`: la hoja de delegados, con la sexta figurita arreglada, y el Huerto de la primera entrega, con tres bancales (el texto de `huerto-n2` cuenta con tres). Los grupos son cuatro, uno por conversación y sin depender unos de otros: **A**, las tres hojas de figuritas (`hoja-poblacion` y `hoja-centimo` primero, porque el guion de los primeros cinco minutos enseña vecinos, clientes y a Céntimo, y `hoja-vecinos-con-mania`); **B**, los seis niveles 2; **C**, la hoja de adornos (que ahora adjunta la Panadería aprobada, por el estilo: no adjuntaba nada) y la de obras del patio; y **D**, la seño de apoyo y Tachón.

---

## 10. Las órdenes, juntas

Desde la raíz del repositorio. Las herramientas son de Python 3; el integrador y su ajuste necesitan Pillow, igual que en La Lupa, y nada más.

| Orden | Para qué |
|---|---|
| `python3 herramientas/encargo_arte.py 0` | Escribe el encargo y el issue del lote 0 |
| `python3 herramientas/encargo_arte.py --comprobar` | Dice si el catálogo y los encargos están al día, sin escribir nada |
| `python3 herramientas/encargo_arte.py --recomponer` | Vuelve a montar los textos de encargo después de cambiar una pieza común |
| `python3 herramientas/encargo_arte.py --subido 0` | Después de subir el encargo: apunta el repositorio, la rama y el commit y deja el issue completo. Se niega si el commit no está en GitHub, no lleva el encargo de hoy o le falta alguna imagen de `arte/referencias/` que el encargo nombra. Con el issue ya creado (una ronda de corrección), deja completo el comentario de correcciones de `ISSUE.md` |
| `python3 herramientas/encargo_arte.py --lanzado 0 <n.º>` | Apunta que el lote 0 se ha lanzado en ese issue |
| `python3 herramientas/encargo_arte.py --elegir-estilo <clave>` | Fija el estilo y prepara la primera calle |
| `python3 herramientas/encargo_arte.py --elegir-tono <a\|b>` | Fija el tono de los personajes y las figuritas de la calle |
| `python3 herramientas/encargo_arte.py --plantilla` | Vuelve a dibujar las cuatro plantillas (la base de los edificios, la del edificio de dos plantas, la base doble del colegio y la lámina de la calle) y a colocar a su tamaño los personajes aprobados de `arte/referencias/a-tamano/` |
| `python3 herramientas/integrar_arte.py --borrar` | Integra lo que haya en `arte/entrega/` |
| `python3 herramientas/integrar_arte.py --veredicto <id> <veredicto> ["nota"]` | Apunta lo que ha decidido Pablo |
| `python3 herramientas/integrar_arte.py --reajustar <carpeta de PNG originales>` | Vuelve a ajustar imágenes ya integradas (y a recortar las hojas y el icono de la pestaña), sin cambiar su estado, su ronda ni su nota (apartado 6) |
| `python3 herramientas/encargo_arte.py --help` (o `integrar_arte.py --help`) | La ayuda. Una opción mal escrita no hace nada: el programa avisa y termina |
| `node --test pruebas/arte.test.js` | Las pruebas automáticas del catálogo y de las dos herramientas |

El texto de cada encargo **no se escribe a mano**: lo monta el programa con el estilo, el mundo común (el largo, con el decorado, o el corto de los personajes), el tono (el elegido, en lo que tiene cara), la vista, la descripción, las imágenes de entrada, el formato y las prohibiciones. Para cambiar lo que pide una imagen se cambia su `descripcion` en el catálogo y se ejecuta `--recomponer`. `--recomponer` no toca el texto de las imágenes aprobadas o descartadas: ese es el texto con el que se dibujaron.

---

## 11. Qué está comprobado y qué es supuesto

**Comprobado en la sesión en que se escribió esta página:**

- El encargo del lote 0 se genera desde el catálogo y trae las 16 imágenes, cada una con su texto completo.
- El catálogo tiene 64 imágenes: las 16 del lote 0 y las 48 de la primera calle. La prueba automática compara las 47 fila a fila con la tabla del apartado 12.3 del concepto, admite fuera de ella solo la hoja de obras del patio y comprueba que cada lugar, mejora, arreglo, adorno, nivel del cole y pieza del solar de `datos/economia.json` tiene su imagen.
- El integrador, sobre una copia del juego y con una entrega de mentira de 18 archivos (cajas y muñecos dibujados por programa): integró 14, rechazó 3 (un tablero de cuadros dibujado, una firma que no coincidía y una imagen todavía no encargada) y dejó sin tocar 1 con un nombre que no existe. Dio los avisos esperados: base movida y más pequeña, motivo pegado al borde, fondo magenta quitado y archivo fuera del manifiesto.
- Los veredictos: aprobar con referencia, pedir edición y repetición con nota, negarse sin nota y negarse con una imagen sin entregar. Una segunda entrega cerró las correcciones y dejó el encargo en «quedan 0».
- La elección de estilo sobre esa copia montó el texto de las imágenes de la calle y generó los encargos de los lotes 1 y 2.
- El recorte de hojas: tres y cuatro elementos recortados bien; cinco donde el catálogo decía seis, aviso y sin recortar.
- La página de revisión, abierta con un navegador manejado por programa a 1366 × 768 y en un móvil simulado: sin errores, sin desbordar a lo ancho, con el gris, la ola, el fundido y el giro de los toldos funcionando (esto es del lote 0: el giro de color ya no se usa; desde el lote 1 los toldos se tiñen, apartado 7).

**Comprobado al repasar la zona (segunda sesión, el mismo día),** de nuevo sobre copias del juego y con entregas de mentira:

- La entrega de las 16 imágenes del lote 0: integradas las 16, sin avisos, con la base de los edificios medida en su sitio (punta delantera en 0,5 y 0,94; ancho, el 88 %) y las bases de la Papelería y del nivel 2 iguales a la de la Panadería.
- Los veredictos: aprobar con referencia, editar (deja la imagen en `para-editar/` y la borra al llegar la corrección), repetir (guarda la anterior en `rechazadas/`), negarse sin nota y negarse a una tercera ronda.
- El encargo con dos correcciones: cada una sale con su recuadro propio, listo para pegar, y el issue cuenta «2 imágenes».
- Elegir tono y estilo: el tono entra en los 21 textos con caras de la calle (18 personajes y tres hojas) y en ninguno más; las 16 muestras del lote 0 no cambian; los lotes 1 y 2 salen con su encargo y con el aviso de que todavía no se pueden lanzar.
- Las pruebas automáticas (`node --test pruebas/arte.test.js`): las de entonces, 33 de 33.
- `revision.html?lote=0`, abierta con un navegador manejado por programa sobre la copia con esa entrega: carga las 55 miniaturas sin ninguna rota, no desborda a lo ancho a 1366 × 768 ni a 390 de ancho, y enseña el estado de cada imagen. No se ha vuelto a medir la ola: esa medida es de la primera sesión.

**Comprobado al corregir la zona (tercera sesión, el mismo día):**

- Las pruebas automáticas: 37 de 37. Las cuatro últimas trabajan sobre copias temporales del juego y repiten en cada ejecución: elegir tono y estilo; pedir correcciones; integrar una entrega de mentira (un personaje transparente, otro sobre magenta y otro con la firma cambiada: entran los dos primeros, con el aviso del magenta, y el tercero se queda en la entrega) y apuntar veredictos; y apuntar la subida en un repositorio git de mentira con el juego en la raíz (el issue sale con la rama, el commit y rutas sin `apps/matemopolis/`, y vuelve a «Todavía no se puede crear» si el encargo cambia después).
- Una opción mal escrita (`--ayuda`, `--lanzado` sin issue, un lote que no existe) no toca nada en ninguna de las dos herramientas, y `--help` solo enseña la ayuda.
- `revision.html?lote=0` con una entrega de mentira de las 16, medida dentro de un marco de 360, 412 y 1024 píxeles de ancho y en ventanas de 1024 × 600 y 1366 × 768: nada se sale a lo ancho, los botones pasan a dos líneas en el móvil, las comparaciones van una debajo de otra en el móvil y las tres juntas desde 1024, y el montaje de 1366 × 768 cabe entero, encogido, en el ancho disponible.

**Comprobado al corregir la zona con el lote ya lanzado (cuarta sesión, el mismo día),** después de que tres lectores en frío probaran el encargo. Todo sobre copias del juego y con entregas de mentira; el encargo y el issue del lote 0 no se han tocado (misma firma que la apuntada al subirlos):

- Las pruebas automáticas: 37 de 37, también sobre una copia que ya tiene las 16 imágenes integradas y veredictos apuntados (antes fallaban dos en cuanto había algo integrado).
- Volver a sacar la rama de ChatGPT con los PNG de antes no cambia nada: los 16, saltados; las correcciones pedidas siguen pendientes, con su nota, y la aprobada no se rechaza. Con dos PNG nuevos entre los viejos, entran solo esos dos.
- La base, con siluetas dibujadas por programa: una movida 20 píxeles y al 95 % da «es posición o tamaño, no cámara» (alineadas, 98 %; tal como llega, 83 %); un rombo de 900 × 600, «puede ser otra cámara» (proporción 1,5); un canto de 12 píxeles, ningún aviso; una maceta que sobresale 30, aviso de ancho.
- Dos manifiestos por tandas se leen juntos; se avisa del archivo prometido que no llega y del tamaño declarado que no coincide.
- Una ronda de corrección con el issue ya creado: `ISSUE.md` trae el comentario para el mismo issue, y tras `--subido` (con un GitHub de mentira) lleva la rama y el commit.
- `revision.html?lote=0` con un navegador manejado por programa, a 1366 × 768 y a 390 de ancho: sin errores y sin desbordar; avisa de toldos, puertas y solares sin medir; con los solares apuntados, coloca cada edificio en su solar; enseña la nota de quien dibuja. En el modo para alumnos, a 1366 × 768 y a 1024 × 600, cada comparación cabe con sus imágenes en una fila y no se lee ningún nombre.
- **La primera entrega real,** descargada de la rama de ChatGPT y pasada por el integrador en una copia (en `main` no se ha integrado nada): entran las 16, ninguna rechazada, todas con transparencia de verdad y con un halo de menos del 1 %. Los cinco edificios llegan a 1254 × 1254, con la punta delantera entre 0,936 y 0,96 (aviso solo en la Papelería, en 0,96), el ancho entre el 87,3 y el 90 % y el rombo entre 1,87 y 2,08 de proporción. El nivel 2 coincide con su nivel 1 en un 99 %; la Papelería con la Panadería, en un 93 % (alineadas y sin alinear). Los diez personajes dan el aviso de margen: llenan el alto de la imagen, como pedía el texto, y quedan a menos del 3 % del borde. Son las primeras medidas de verdad para revisar los umbrales.

**Hecho al preparar el lote 1 (29-11-2026).** Los once puntos que quedaron pendientes al revisar la entrega del lote 0 están llevados a las piezas comunes del catálogo, a las descripciones del lote 1 y a la guía de estilo, con lo que enseñó la entrega real. Punto por punto:

| N.º | Qué pedía | Hecho |
|---|---|---|
| 1 | **Vista de los edificios:** «centrado» solo a lo ancho y apoyado abajo; qué es el rombo de la plantilla; fuera las medidas en píxeles; «a pleno color» | Hecho. La vista dice «centrado solo a lo ancho», «apoyada abajo» y «a pleno color», y no lleva ni un píxel. El colegio y el andamio tienen vista propia |
| 2 | **La plantilla como imagen de entrada** | Hecho, con un cambio respecto de lo previsto. El texto explica el rombo grande (cara de arriba; el canto, por debajo), el de dentro (el hueco de lo construido) y que el fondo no se copia. Pero **la caja no son dos plantas:** puesta la plantilla encima de los dos edificios aprobados, sus paredes de una planta la llenan entera, y la línea de en medio cae al alto de las puertas. Así se explica ahora. La plantilla no se ha redibujado (es, byte a byte, la del lote 0, que funcionó), ni con fondo transparente ni con canto |
| 3 | **Vista de los personajes:** fijar el tamaño del cuerpo | Hecho: tres cuartos del alto, los pies a una octava parte del borde de abajo, margen de más de un 3 % también con un brazo levantado. El integrador lo mide |
| 4 | **El mundo, en los personajes:** corto y sin la frase de tono | Hecho: hay un mundo corto para personajes y figuritas, sin decorado. La frase «Tono cálido…» ya no está en ninguno de los dos mundos. Detrás del TONO va una frase que dice quién manda si el gesto pide otra expresión |
| 5 | **Las prohibiciones:** fuera las «rayitas» | Hecho: lo que llevaría algo escrito es «liso y de un solo color, sin rayas, garabatos ni dibujos encima» |
| 6 | **La primera línea y las palabras que empujan a lo infantil** | Hecho: la primera línea no dice ni la edad ni «educativo», y el estilo ya no dice «escolar», «trabajo de clase» ni «de juguete». El resto del texto del estilo es el mismo, y cada encargo adjunta una imagen aprobada |
| 7 | **Descripciones** | Hecho en las 31 del lote 1: sin nombres propios ni «rótulo en blanco» (ahora, «una tablilla lisa y vacía»); la ropa de Rafa bajo el delantal, como salió en la aprobada; el mismo atrezo en sus tres gestos, con el trapo colocado por el gesto; la puerta de la Panadería y de todos los edificios, cerrada; la cumbrera del tejado, paralela a la fachada derecha. La pluma de Tachón no se pide ya en gris: salió roja y se queda roja, y es lo único con color además de la piel (lote 2) |
| 8 | **La lámina de la calle** | Hecho: adjunta una plantilla propia, dibujada por programa (`plantilla-calle.png`), con los nueve solares de rombo y el doble del colegio en su sitio, y un edificio aprobado. El texto dice que ningún lado de un solar es paralelo a la calle. Los solares van en dos filas horizontales, como en la maqueta del mapa, no en una calle en diagonal |
| 9 | **El manifiesto** | Hecho: dos campos fijos, `modo` y `adjuntas`. El integrador los lee sin exigirlos |
| 10 | **Los umbrales de la base** | Revisados con las medidas de la entrega. Solo cambia uno: la punta delantera puede caer hasta un 3 % por debajo, por el canto (apartado 6) |
| 11 | **El encargo** | Hecho: la tabla «en orden» lleva el grupo de cada imagen y hay un apartado «Los grupos»; las «Reglas de siempre» solo hablan de lo que el lote tiene (en el lote 1 no sale la del nivel 2); la «Entrega» ya no nombra ninguna «rama de Claude» y dice que se puede entregar por tandas y que se avisa con un comentario en el issue |

Además, sin que estuviera en la lista:

- **La base doble del colegio** tiene medidas y plantilla (`plantilla-colegio.png`): dos rombos de 640 píxeles unidos por un lado, con el lado largo en la fachada derecha.
- **El andamio no lleva base,** porque va encima de un edificio que ya trae la suya.
- **Los toldos de tienda, todos de color amarillo albero:** girar el tono no da los seis colores, y sobre un toldo claro el teñido queda limpio (`GUIA-DE-ESTILO.md`, apartado 9).
- **Los 31 textos se han leído uno a uno** en el `ENCARGO.md` generado, buscando contradicciones dentro de un mismo texto, frases que sobren y cualquier cosa que pida letras o números. Una prueba automática vigila lo que se puede vigilar por programa.
- Las pruebas automáticas: 49 de 49.

Ya estaba corregido en el catálogo antes de esta sesión: el lápiz y el farol de Reme cambian de sitio con el gesto (un solo lápiz, un solo farol, sin resplandor); el nivel 2 de la Panadería sustituye la chimenea en vez de añadir otra; y lo nuevo de cada nivel 2 cabe en la base, sin personas y sin tapar ni la puerta ni el toldo.

**Corregido tras la lectura en frío del lote 1 (29-11-2026).** Tres lectores probaron el encargo antes de lanzarlo: uno como ChatGPT con el repositorio delante, otro mirando cómo responde un generador a cada texto y otro desde lo que el juego necesita. Cada problema se comprobó antes de tocar nada (sobre las imágenes aprobadas, las plantillas, las capturas de las maquetas o con las medidas del catálogo). Ninguno generó imágenes, y esta corrección tampoco: lo que sigue está comprobado como texto y como cuentas, no como dibujo. Después, `encargo_arte.py --comprobar` da el catálogo por bueno y las pruebas automáticas pasan 50 de 50.

| Qué fallaba | Qué se ha hecho |
|---|---|
| **Los Talleres de tarde no cabían:** dos plantas a la escala de una tienda se salen de la imagen por arriba | Van sobre la misma base, pero todo el edificio a siete décimas, con plantilla propia (`plantilla-talleres.png`): la caja queda a un 10 % del borde de arriba |
| **La línea de en medio de la plantilla no es el alto de las puertas:** cae a la altura del pomo, y las puertas aprobadas llegan a dos tercios de la caja | El texto de la plantilla lo dice así en los ocho edificios que la usan; `_base` guarda `media` (180) y `puerta` (240). La plantilla es la misma, byte a byte |
| «Nada se sale del rombo pequeño» dejaba el toldo y las macetas sin sitio | Las paredes no se salen; el toldo, las macetas y lo que va junto a la pared caben en la acera |
| **El tamaño de los personajes volvía a ir solo en el texto,** con una referencia adjunta que llena la imagen | Se adjunta la aprobada colocada a su tamaño por programa (`arte/referencias/a-tamano/`), y el texto dice que vale también para el tamaño |
| Los brazos abiertos de Rafa, el lápiz de Reme con el brazo estirado y el llavero del dire «hacia delante» no cabían a lo ancho o salían en escorzo | Gestos hacia arriba: brazos en uve, codo doblado, brazo visto de lado |
| «Entre cuatro y cinco cabezas» no es lo aprobado | «Entre tres y cuatro», que es como salieron |
| La caja de Yoli y el llavero del dire podían seguir en la mano en los otros gestos; dos gestos de Rafa pedían casi la misma cara | Cada gesto dice lo que ya no lleva y trae una expresión distinta; la cara se ve entera |
| **La lámina del barrio dormido** ponía el colegio y la ventana de la Conserjería justo debajo del cartel | El colegio y la conserjería van en el tercio de arriba; el rectángulo del centro, sin nada que importe; las seis zonas, en el reparto de la maqueta |
| **Los mostradores** repartían lo reconocible por los lados de una imagen 3:2 que se enseña en una zona casi cuadrada | Lo que distingue a la tienda cabe en el cuadrado central |
| **El andamio** rodeaba el edificio por los cuatro lados (los de atrás taparían el tejado) y pisaba donde van las paredes | Solo las dos caras de delante, con pocos tubos gruesos y los pies en la acera |
| **El cartel de la portada:** el centro liso se medía respecto del panel, y el gato no tenía los rasgos de Céntimo | El centro liso, al menos dos tercios del ancho y la mitad del alto de la imagen; el gato, con una oreja doblada (y la cola en gancho en el icono) |
| El icono: «encima, un farol» no decía de qué; cuatro motivos finos para 48 píxeles | El farol cuelga del centro del arco de la cancela; barras pocas y gruesas; pared lisa detrás |
| Las hojas: «misma escala» para piezas de tamaños muy distintos, una «pizarra de marcador» y nada que dijera que no es un recortable | Cada pieza llena su hueco; sin recuadros ni etiquetas; un rastrillo y tres bolas; la cancela y el porche dicen hacia dónde miran |
| El «reloj sin cifras» de la Conserjería | Un disco liso con aro de madera: no se nombra el reloj |
| La lámina de la calle no decía que la calle va horizontal con una cámara isométrica | Lo dice, y pide no girar ni la calle ni los solares |
| «Vale para todo» y «desde cero» en la Panadería y la Papelería; «cambian dos cosas» cuando eran tres | «El mismo, pieza por pieza»; tres cosas, con las palomillas |
| El manifiesto de ejemplo llevaba `adjuntas` vacío | Lleva las de la imagen de ejemplo |
| Sin plantilla se podía dibujar «con el texto» | Sin su plantilla, la imagen no se dibuja y se avisa en el issue |
| **Las plantillas nuevas no estaban en git,** y `--subido` no lo vigilaba | `--subido` se niega si falta en el commit alguna imagen de `arte/referencias/` que el encargo nombra. Añadirlas al commit sigue siendo cosa de quien sube |
| Grupos de 6 y 7 imágenes «caben en una conversación» | Es un supuesto: el encargo dice cómo partir cada grupo sin romper dependencias |

**Comprobado al incorporar el ajuste al integrador (29-11-2026),** con los 24 PNG originales del lote 1:

- **Medido:** los doce personajes quedan con el cuerpo al 75 % del alto y los pies entre el 87,5 y el 87,7 %. Repetida la cuenta sobre lo que salió, los gestos de cada personaje se diferencian en menos de un 1 %. Las ocho bases de rombo quedan con la punta delantera a menos de 1 píxel de la de la plantilla y un ancho de 899 o 900 píxeles (la plantilla, 900). Seis coinciden con la plantilla entre un 97 y un 99 %; la Papelería, en un 91 % (sus puntas laterales quedan 11 píxeles altas: resto pequeño), y el Huerto, en un 83 % (otra forma). El halo no cambia (del 0,3 al 0,7 %, como antes).
- **Comparado con el guion de prueba de la revisión,** que usaba numpy: los factores de los doce personajes salen iguales con menos de un 0,5 % de diferencia. En los edificios, aquel guion repartía el error entre las cuatro puntas y daba coincidencias algo más altas (99 % donde aquí sale 97); este pone exactos la punta delantera y el ancho, que es con lo que el juego coloca.
- **Mirado:** las hojas de antes y después de los cuatro personajes y de los nueve edificios, y recortes ampliados del filo sobre fondo oscuro y sobre blanco. Nada cortado, los tres gestos de cada personaje del mismo tamaño, las bases sobre la plantilla y ningún halo nuevo.
- **El colegio:** medidos su punta delantera (594, 982) y su ancho (1169); montado sobre la lámina, con 0,31 de escala no asoma la losa de su solar y con 0,27 asoma por la derecha.
- **En una copia del juego:** guardar como referencia una imagen ya aprobada no cambia ni su ronda ni su nota; y una entrega nueva de tres imágenes con corrección pedida (el mismo dibujo con otra firma), integrada por el camino normal, sale ajustada igual que al reajustar: los dos edificios, píxel a píxel; el gesto suelto de Yoli, igualado al `.webp` de su primer gesto, con un 0,1 % de diferencia de tamaño y 2 píxeles de sitio.
- Las pruebas automáticas: 53 de 53. Tres son nuevas (personajes, también por tandas; edificios y «nunca agranda»; y el reajuste). En dos de las de antes cambian las comprobaciones que hablaban de la medida «tal como llega» y de la comparación con el edificio de muestra.
- **Supuesto:** que el juego coloque cada edificio por la punta delantera y el ancho de su base, como hacen la página de revisión y el montaje. Y que el corte de las tres medidas (un 6 % de desacuerdo) y el de la forma de la base (un 1 y un 2 % del ancho) valgan para los lotes siguientes: salen de estas 21 imágenes.

**Comprobado al rematar la revisión del lote 1 (29-11-2026):**

- **El corte por silueta,** sobre la hoja de delegados original: seis manchas, sin motas. Cada recorte nuevo tiene una sola mancha y ningún píxel opaco en su borde; cinco de los seis de antes llevaban trozos del vecino. Mirados sobre fondo claro y oscuro, y el filo ampliado.
- **Las medidas del catálogo,** dibujadas encima de cada imagen y miradas: las nueve puertas y los diez solares (los solares, medidos por otro agente y comprobados aquí).
- **El teñido,** con el bloque de la página y sin zona: en los tres edificios coge el toldo y nada más. Con una zona holgada sale lo mismo en la Panadería y la Papelería; en la Frutería, que lleva el toldo enrollado, tiñe la zona entera. Por eso no se ha apuntado ninguna zona.
- **`revision.html`** con Chromium manejado por programa, a 1366 y a 390 de ancho: sin errores y sin desbordar con `?lote=1`, `?lote=0`, `?lote=2` y el modo para alumnos. En el lote 1 monta dos calles con nueve edificios cada una (siete en gris en la dormida), enseña los seis recortes, sale con los toldos sin teñir y los tiñe con cada uno de los otros cinco colores.
- **El icono de la pestaña,** mirado ampliado: a 32 píxeles se reconoce el gato bajo el farol; a 16 queda una mancha naranja bajo un punto amarillo.
- Las pruebas automáticas: 59 de 59. Seis son nuevas: el corte por silueta, el icono de la pestaña con el aviso de medidas, y cuatro sobre lo apuntado en el catálogo y las imágenes de verdad.

**No se ha hecho, y por qué:** pedir la Panadería y la Papelería como ediciones (arriba, apartado 9); pasar los Talleres a una imagen vertical (otra plantilla, otro tamaño para un edificio y una excepción en el integrador: se prefiere la escala menor, que es lo que ya hace el colegio); cambiar el nombre del lote («lo que se ve la primera jornada» no es exacto: faltan vecinos, clientes y Céntimo, que son del lote 2, y sobran el tablón, cinco piezas de la hoja de obras y un gesto del dire); y todo lo que es decisión de diseño del juego: si el puesto provisional y el andamio se ven a la vez, si quien habla es un cuerpo entero o un recorte de la cara, qué pasa a la novena tanda de los Talleres y si conviene esperar al piloto para ocho de las 31 imágenes.

**Supuesto, sin probar:**

- Que ChatGPT respete las tres plantillas nuevas (la lámina de la calle, la base doble del colegio y el edificio de dos plantas) y que saque el cuerpo de los personajes a tres cuartos del alto. Desde que se eligió el estilo no se ha generado ninguna imagen: los textos del lote 1 no se han probado.
- Que el estilo no se mueva con la presentación nueva. Para eso está la imagen aprobada que adjunta cada encargo.
- Que los Talleres de tarde, a siete décimas, no desentonen junto a las tiendas: sus puertas y ventanas se verán algo más pequeñas, como las del colegio.
- Que los mostradores aguanten el recorte al cuadrado central y que el cartel de la portada sirva con fichas y sin ellas: las dos pantallas son de maqueta. Desde el 01-12-2026 el cartel y la lámina llevan medidas en números, las mismas en los dos textos (`lote-1/REVISION.md`, «Lo corregido tras la verificación»): el panel tapa del 18 % al 82 % del ancho de la pantalla y su centro liso, de unos 760 × 380 a 1366 × 768, es donde el juego tiene que meter todo lo del cartel.
- Que la lámina case con el mapa del juego: los solares salen del reparto de la maqueta (`diseno/maquetas/02-mapa.html`), que es provisional.
- El teñido de los toldos en Firefox y en un ordenador del centro: está probado en Chromium, dentro de `revision.html`.
- Que la ola de color vaya fluida en el ordenador más flojo del centro. La medida que hay (unas 59 imágenes por segundo) es de un navegador sin pantalla y no vale para eso.
- Que el catálogo, con el texto completo de cada encargo dentro, no pese demasiado para que el juego lo lea: pesa unos 430 KB. Si molesta, el juego leerá un resumen sin los textos.
