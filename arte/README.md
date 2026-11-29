# Matemópolis · La zona de arte

**Resumen.** Esta carpeta es el sitio donde se le pasa trabajo al creador de imágenes de ChatGPT y donde vuelve hecho. Funciona como la de La Lupa, con un encargo por lote: el catálogo (`datos/arte.json`) dice qué imágenes hacen falta, un programa escribe el encargo con un texto completo por imagen, ChatGPT las dibuja, otro programa las comprueba y las integra, y Pablo decide viéndolas desde el móvil. El **lote 0** (16 imágenes para elegir estilo y tono) está **lanzado en el issue n.º 1** de `pablojm89/Matem-polis`, y ChatGPT **ya ha entregado las 16** en su rama `gpt/matemopolis-lote-0` (commit `a3a5d38`, 29-11-2026): falta integrarlas en `main`, medir puertas, toldos y solares, y que Pablo las revise. Las 48 imágenes de la primera calle (las 47 de la tabla del concepto y una hoja más con los otros cinco arreglos del cole) están descritas y esperan a que el lote 0 decida el estilo. Los programas se han probado de principio a fin con entregas de mentira y, en una copia, con esa primera entrega real; **en `main` todavía no hay ninguna imagen integrada**.

«Comprobado» significa ejecutado en la sesión en que se escribió esta página (29-11-2026). «(supuesto)» significa sin probar con imágenes de verdad.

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
| 5. Entrega | ChatGPT (o Pablo, a mano) | Deja los PNG sueltos (sin subcarpetas), con su nombre exacto, y un `MANIFIESTO.json`. Puede entregar por tandas (en el lote 0, una por conversación). No abre pull request: avisa con un comentario en el issue | `arte/entrega/`, en la rama `gpt/matemopolis-lote-<n>`, creada desde la rama que nombra el issue |
| 6. Integración | Claude | Saca los PNG de esa rama sin fusionarla (`git fetch origin gpt/matemopolis-lote-<n> && git archive FETCH_HEAD arte/entrega \| tar -x`) y ejecuta `python3 herramientas/integrar_arte.py --borrar`. El programa comprueba, convierte a `.webp` y apunta los avisos. Después Claude mide sobre las imágenes lo que la página de revisión necesita y lo apunta en el catálogo: la puerta y los toldos de cada edificio y los solares de cada lámina (apartado 7) | `arte/<id>.webp` (las muestras del lote 0, en `arte/lote-0/`) |
| 7. Revisión | Pablo, desde el móvil | Mira las imágenes en `arte/revision.html` o en las capturas que le enseña Claude, y decide una a una. En el lote 0, además, con tres o cuatro alumnos y la hoja `arte/lote-0/REVISION.md` | Sus veredictos, en el issue o dictados a Claude |
| 8. Correcciones | Claude y ChatGPT | Claude apunta cada veredicto con `integrar_arte.py --veredicto …`. Lo que hay que editar o repetir vuelve a salir solo en el encargo, con un recuadro propio que ya lleva la nota de Pablo. Claude sube el encargo nuevo y `arte/referencias/para-editar/`, ejecuta `encargo_arte.py --subido <lote>`, sube ese cambio y publica **en el mismo issue** el comentario de correcciones que trae `ISSUE.md` al final (no se crea otro issue). ChatGPT lo rehace en la misma rama, dejando en `arte/entrega/` solo los PNG de esa ronda, y se vuelve al paso 6 | `datos/arte.json`, `ENCARGO.md`, `ISSUE.md` y, para editar, `arte/referencias/para-editar/` |
| 9. Cierre | Claude | Cuando todo está aprobado o descartado, el lote queda «cerrado». Las imágenes que fijan el estilo se guardan en PNG como referencia. Al cerrar el lote 0, además, se fijan el estilo y el tono de todo el juego (`--elegir-estilo` y `--elegir-tono`) | `arte/referencias/aprobadas/` |

Hay dos maneras de hacer los pasos 4 y 5, y el encargo vale para las dos:

- **ChatGPT con acceso al repositorio** (como en La Lupa): lee el encargo, genera y sube a su rama.
- **Pablo, a mano, desde la aplicación de ChatGPT:** abre `ENCARGO.md`, copia el recuadro de una imagen, lo pega, adjunta las imágenes de entrada que nombre el texto, descarga el resultado y le pone el nombre exacto. Después sube los PNG a `arte/entrega/` o se los pasa a Claude en un zip. Sin manifiesto, el integrador avisa («entrega a mano») y sigue.

---

## 3. Quién hace qué

| | Hace | No hace |
|---|---|---|
| **Pablo** | Revisa el issue antes de que salga, mira las imágenes y decide. En el lote 0, se las enseña a tres o cuatro alumnos | No renombra, no convierte y no edita `arte.json` |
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
│   ├── revision.html            Página para mirar un lote: gris, ola de color, toldos y montaje (arte/revision.html?lote=0)
│   ├── lote-0/
│   │   ├── ENCARGO.md           El encargo del lote, generado: un texto completo por imagen
│   │   ├── ISSUE.md             El texto del issue de GitHub, generado
│   │   ├── REVISION.md          La hoja con la que Pablo y los alumnos eligen
│   │   └── l0-….webp            Las muestras del lote 0, cuando se integren (no se usan en el juego)
│   ├── lote-1/, lote-2/…        Los encargos de los lotes siguientes, cuando se generen
│   ├── entrega/                 Aquí llegan los PNG y el MANIFIESTO.json. Normalmente está vacía
│   ├── referencias/             Lo que se adjunta a los encargos, siempre en PNG
│   │   ├── plantilla-base.png   La base de los edificios, dibujada por programa
│   │   ├── aprobadas/           Imágenes aprobadas que fijan el estilo (aparece con la primera)
│   │   ├── para-editar/         Las entregas que Pablo manda editar, en PNG, para adjuntarlas (se vacía sola)
│   │   └── rechazadas/          Ejemplos de «así no» (aparece con la primera)
│   └── <id>.webp                Las imágenes del juego, integradas
├── herramientas/
│   ├── encargo_arte.py          Catálogo → encargo e issue de un lote
│   └── integrar_arte.py         Entrega → comprobaciones → .webp; y los veredictos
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
- **Hojas:** hasta seis elementos sueltos, bien separados y de una sola pieza cada uno. El integrador los recorta uno a uno (`<hoja>-1.webp`, `<hoja>-2.webp`…) si encuentra tantos como dice el catálogo. Un trocito suelto y muy pequeño (un llavero que flota, por ejemplo) no se recorta con su figura.

La tabla completa por tipo de imagen está en el apartado 10 de `GUIA-DE-ESTILO.md`.

### El manifiesto

`arte/entrega/MANIFIESTO.json` acompaña a la entrega y lleva la firma SHA-256 de cada archivo, para saber que lo que llega es lo que se generó:

```json
{ "lote": 0, "archivos": [ { "nombre": "l0-panaderia-n1.png", "sha256": "…", "ancho": 1024, "alto": 1024, "notas": "" } ] }
```

En `notas` ChatGPT cuenta lo que le haya costado («va sobre magenta», «el toldo me sale con flecos») y, en los edificios, si pudo adjuntar la plantilla como imagen. El integrador guarda esa nota junto a la imagen y la página de revisión la enseña.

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
| Edificios: la punta delantera de la base cae en su sitio y la base tiene su ancho (con un 2 % y un 3 % de margen) | Aviso |
| Edificios: el rombo de la base es el doble de ancho que de alto (con un 10 % de margen) | Aviso: puede ser otra cámara |
| Edificios con pareja (el nivel 2 con su nivel 1; la Papelería con la Panadería): las bases coinciden al menos en un 90 %. Se mide dos veces: tal como llegan y después de alinearlas (misma punta delantera y mismo ancho) | Aviso. Si alineadas coinciden, dice cuánto está movida y a qué escala: es posición o tamaño, y se puede corregir por programa. Si ni alineadas coinciden, puede ser otra cámara |
| Manifiesto: lo que promete ha llegado y mide lo que dice | Aviso |
| Hojas: se distinguen tantos elementos como dice el catálogo | Aviso, y no se recorta |
| Opacas: no tienen zonas transparentes | Aviso, y se ponen sobre blanco |

Los umbrales vienen de lo medido en el arte de La Lupa (investigación de arte, apartado 5.3), que no tenía bases, y son (supuesto) hasta ver imágenes de Matemópolis: se revisan con la primera entrega. Tres cosas que hay que saber al leer los avisos de la base:

- La punta delantera se mide en la fila opaca más baja y el ancho, en toda la silueta: el programa no distingue la base de lo demás. Un **canto** de la base de 12 píxeles no da aviso (la punta cae en 0,95); uno de 24, sí, aunque el rombo esté en su sitio. Una maceta que sobresale 30 píxeles da aviso de ancho sin que la base haya cambiado.
- La coincidencia «tal como llegan» es muy estricta: baja del 90 % con unos 11 píxeles de desplazamiento o un 5 % de escala (simulado con siluetas dibujadas por programa). Por eso se mide también alineada, que es la que dice si la **cámara** es la misma.
- Todo esto son avisos, no rechazos: ninguna imagen se queda fuera por la base.

**Lo que ningún programa ve** y hay que mirar siempre: letras o números colados, que el estilo se parezca al de las demás, que la escala de puertas y ventanas sea la misma y que el personaje sea el mismo en sus tres gestos.

---

## 7. La revisión de Pablo, desde el móvil

`arte/revision.html?lote=<n>` enseña el lote entero en una página que cabe en el móvil:

- las comparaciones del lote, una al lado de otra en el ordenador y una debajo de otra en el móvil (en el lote 0: los tres estilos, los dos tonos, los tres gestos, nivel 1 y nivel 2, y los dos edificios, también uno encima del otro);
- un botón para **ver todo en gris**, otro para reproducir la **ola de color** y otro para el **fundido simple**, que además dicen cuántas imágenes por segundo ha dado el navegador;
- un mando para **girar el color de los toldos** (cuando Claude ha medido su contorno);
- un **montaje a tamaño de ordenador**, con la calle, los dos edificios y un personaje con su bocadillo;
- cada imagen con su estado, los avisos del programa, la nota de quien dibuja y, si la hay, la corrección pedida.

**Lo que Claude mide a mano después de integrar** y apunta en el catálogo, en tantos por ciento de la imagen. Mientras falte, la página lo dice arriba («Toldos sin medir», «Puerta sin medir», «Solares sin medir»), para que nadie mueva un mando, no vea nada y piense que falla el dibujo:

| Campo | En qué imágenes | Forma | Para qué |
|---|---|---|---|
| `puerta` | Edificios | `[x, y]`: el centro de la puerta | La ola de color sale de ahí |
| `toldos` | Edificios | Una lista de polígonos; cada uno, la lista de sus esquinas `[x, y]` | El mando de color gira solo esa zona |
| `solares` | Láminas | Una lista de `{ "punta": [x, y], "ancho": a }`: la punta delantera de cada solar y su ancho | El montaje coloca cada edificio con la punta delantera de su base en la del solar, y a su ancho |

**Para enseñársela a los alumnos:** `arte/revision.html?lote=0&alumno=1&orden=231`. Salen solo las comparaciones, una por pantalla y con sus imágenes en una fila que cabe entera a lo alto; sin nombres, sin el nombre del juego, sin estados ni avisos. `orden` es el orden de los tres estilos para ese alumno (123, 231, 312…): se ven como A, B y C, y al pie de la página se dice qué estilo es cada letra. Las demás comparaciones salen numeradas, en su orden. Se enseña en el ordenador del aula o en una tableta tumbada; en un móvil las imágenes quedan demasiado pequeñas.

La página necesita un servidor: en local, `node .claude/serve.js` y `http://localhost:4321/arte/revision.html?lote=0`. Publicada (lo que haya en `main`): `https://pablojm89.github.io/Matem-polis/arte/revision.html?lote=0`. Mientras una entrega esté integrada solo en una rama, Claude le enseña a Pablo la misma página en capturas.

---

## 8. Si una imagen no vale

Pablo dice una de estas cuatro cosas de cada imagen, y Claude la apunta:

| Veredicto | Qué significa | Orden |
|---|---|---|
| **Aprobada** | Vale | `python3 herramientas/integrar_arte.py --veredicto <id> aprobada` (con `--referencia` si además fija el estilo) |
| **Editar** | Vale casi todo: se le devuelve a ChatGPT la misma imagen con «cambia solo esto; conserva lo demás» | `… --veredicto <id> editar "Qué cambiar y qué conservar"` |
| **Repetir** | No vale: se hace de nuevo, desde cero, con la nota | `… --veredicto <id> repetir "Qué falla y qué conservar"` |
| **Descartada** | No se va a usar | `… --veredicto <id> descartada` |

Reglas:

1. «Editar» y «repetir» **piden siempre una nota** con qué cambiar y qué conservar. Sin nota, el programa no lo acepta.
2. La imagen vuelve a salir en el encargo de su lote, en una tabla de «Correcciones pedidas por Pablo», con su nota y su ronda, y con **su propio recuadro, listo para pegar** como los demás:
   - para **editar**, un texto de edición («cambia solo esto: …; conserva exactamente todo lo demás») que pide adjuntar la imagen entregada. El programa la deja en PNG en `arte/referencias/para-editar/<id>.png` y la borra cuando llega la corrección. Esa copia sale del `.webp` del juego, así que en los personajes es más pequeña que el original (683 × 1024); el recuadro ya pide entregar al tamaño de siempre. Si se quiere editar sobre el original, está en la rama de ChatGPT: se copia a mano sobre ese archivo antes de subirlo;
   - para **repetir**, el texto de siempre con la corrección añadida al final, porque se dibuja desde cero.
3. **Dos rondas de corrección como mucho.** A la tercera, el programa se niega: toca cambiar el texto del encargo en el catálogo o simplificar la imagen.
4. Lo que es de recorte, margen o fondo lo arregla Claude sin molestar a ChatGPT. **Nunca se le pide al modelo «quita el tablero» o «arregla el borde»:** es otra generación y cambia detalles.
5. Una imagen que se manda repetir se guarda en `arte/referencias/rechazadas/`, para poder enseñarla como ejemplo de «así no».
6. Si lo que falla es el texto del encargo (todas las imágenes de un tipo salen mal), se corrige el catálogo, se ejecuta `encargo_arte.py --recomponer` y se regenera el encargo.

---

## 9. Los estados

**De una imagen** (campo `estado` del catálogo):

| Estado | Qué significa |
|---|---|
| `pendiente-del-estilo` | Descrita, pero sin texto de encargo: espera a que el lote 0 decida el estilo |
| `lista-para-encargar` | Con el texto completo; su lote todavía no se ha lanzado |
| `encargada` | Su lote está lanzado |
| `entregada` | Integrada; espera la revisión de Pablo |
| `editar` / `repetir` | Pablo ha pedido una corrección |
| `aprobada` | Vale |
| `descartada` | No se va a usar |

**De cada lote, hoy.** La fuente es `_lotes` en el catálogo; esta tabla se actualiza a mano cuando cambie.

| Lote | Qué es | Imágenes | Estado |
|---|---|---|---|
| **0** | Prueba de estilo y de tono: 10 en el estilo 1 y 3 en cada uno de los otros dos | 16 | **Lanzado en el issue n.º 1 y entregado en la rama de ChatGPT** (`gpt/matemopolis-lote-0`, commit `a3a5d38`); falta integrarlo. El encargo que leyó ChatGPT es el del commit `5ba91b9` de `main` |
| 1 | La calle del Colegio: lo que se ve la primera jornada | 31 | Pendiente del estilo |
| 2 | La calle del Colegio: lo que llega después | 17 | Pendiente del estilo |

Los lotes 1 y 2 suman 48 imágenes: las 47 del apartado 12.3 del concepto y la hoja de obras del patio y de la fachada (el albero, los naranjos del patio, la pista pintada, el reloj de la fachada y las persianas). Esos cinco arreglos están en `datos/economia.json`, se compran, se inauguran y viajan en el código del barrio, y la tabla del concepto no les daba imagen; el propio concepto deja aquí la elección entre una hoja más o pintarlos por programa. Se ha elegido la hoja; el reloj y las persianas van sobre la fachada del colegio, en el sitio que Claude mida en sus dos aspectos (supuesto: que casen sin retocar; si no, se pintan por programa). Su reparto en dos lotes es provisional, y se lanzan después del piloto, como dice el concepto. Cuando Pablo elija tono y estilo:

1. `python3 herramientas/encargo_arte.py --elegir-tono a` (o `b`) fija el tono. Entra en el texto de los 18 personajes y de las tres hojas de figuritas de personas; no en los edificios, las láminas ni Céntimo.
2. `python3 herramientas/encargo_arte.py --elegir-estilo cartulina` (o `juguete`, o `plana`) monta el texto de las 48 y las deja listas para encargar. Si todavía no hay tono, avisa.
3. Antes de lanzar los lotes 1 y 2 hay que escribir en el catálogo (`_lotes`) su saludo, su presentación, sus grupos y su orden, como los del lote 0. Mientras falten, el `ISSUE.md` de esos lotes dice «Todavía no se puede lanzar».

El orden de los dos primeros pasos da igual. Si gana el estilo 2 o el 3, antes va el lote 0 bis que pide la hoja de revisión, y el tono no se fija hasta ver los dos Rafa de ese lote, dibujados en el estilo ganador.

---

## 10. Las órdenes, juntas

Desde la raíz del repositorio. Las dos herramientas son de Python 3; la segunda necesita Pillow, igual que en La Lupa.

| Orden | Para qué |
|---|---|
| `python3 herramientas/encargo_arte.py 0` | Escribe el encargo y el issue del lote 0 |
| `python3 herramientas/encargo_arte.py --comprobar` | Dice si el catálogo y los encargos están al día, sin escribir nada |
| `python3 herramientas/encargo_arte.py --recomponer` | Vuelve a montar los textos de encargo después de cambiar una pieza común |
| `python3 herramientas/encargo_arte.py --subido 0` | Después de subir el encargo: apunta el repositorio, la rama y el commit y deja el issue completo. Se niega si el commit no está en GitHub o no lleva el encargo de hoy. Con el issue ya creado (una ronda de corrección), deja completo el comentario de correcciones de `ISSUE.md` |
| `python3 herramientas/encargo_arte.py --lanzado 0 <n.º>` | Apunta que el lote 0 se ha lanzado en ese issue |
| `python3 herramientas/encargo_arte.py --elegir-estilo <clave>` | Fija el estilo y prepara la primera calle |
| `python3 herramientas/encargo_arte.py --elegir-tono <a\|b>` | Fija el tono de los personajes y las figuritas de la calle |
| `python3 herramientas/encargo_arte.py --plantilla` | Vuelve a dibujar la plantilla de la base |
| `python3 herramientas/integrar_arte.py --borrar` | Integra lo que haya en `arte/entrega/` |
| `python3 herramientas/integrar_arte.py --veredicto <id> <veredicto> ["nota"]` | Apunta lo que ha decidido Pablo |
| `python3 herramientas/encargo_arte.py --help` (o `integrar_arte.py --help`) | La ayuda. Una opción mal escrita no hace nada: el programa avisa y termina |
| `node --test pruebas/arte.test.js` | Las pruebas automáticas del catálogo y de las dos herramientas |

El texto de cada encargo **no se escribe a mano**: lo monta el programa con el estilo, el mundo común, el tono (el de la muestra en el lote 0; el elegido, en los personajes de la calle), la vista, la descripción, las imágenes de entrada, el formato y las prohibiciones. Para cambiar lo que pide una imagen se cambia su `descripcion` en el catálogo y se ejecuta `--recomponer`.

---

## 11. Qué está comprobado y qué es supuesto

**Comprobado en la sesión en que se escribió esta página:**

- El encargo del lote 0 se genera desde el catálogo y trae las 16 imágenes, cada una con su texto completo.
- El catálogo tiene 64 imágenes: las 16 del lote 0 y las 48 de la primera calle. La prueba automática compara las 47 fila a fila con la tabla del apartado 12.3 del concepto, admite fuera de ella solo la hoja de obras del patio y comprueba que cada lugar, mejora, arreglo, adorno, nivel del cole y pieza del solar de `datos/economia.json` tiene su imagen.
- El integrador, sobre una copia del juego y con una entrega de mentira de 18 archivos (cajas y muñecos dibujados por programa): integró 14, rechazó 3 (un tablero de cuadros dibujado, una firma que no coincidía y una imagen todavía no encargada) y dejó sin tocar 1 con un nombre que no existe. Dio los avisos esperados: base movida y más pequeña, motivo pegado al borde, fondo magenta quitado y archivo fuera del manifiesto.
- Los veredictos: aprobar con referencia, pedir edición y repetición con nota, negarse sin nota y negarse con una imagen sin entregar. Una segunda entrega cerró las correcciones y dejó el encargo en «quedan 0».
- La elección de estilo sobre esa copia montó el texto de las imágenes de la calle y generó los encargos de los lotes 1 y 2.
- El recorte de hojas: tres y cuatro elementos recortados bien; cinco donde el catálogo decía seis, aviso y sin recortar.
- La página de revisión, abierta con un navegador manejado por programa a 1366 × 768 y en un móvil simulado: sin errores, sin desbordar a lo ancho, con el gris, la ola, el fundido y el giro de los toldos funcionando.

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

**Pendiente al revisar la entrega del lote 0.** Los tres lectores encontraron en los textos de imagen cosas que conviene cambiar y que **no se han cambiado**: el lote ya estaba lanzado y, de hecho, la entrega llegó mientras se corregía la zona. Sirven para escribir las notas de corrección de esta entrega y, antes de lanzar los lotes 1 y 2, hay que llevarlas a las piezas comunes del catálogo (y a la guía de estilo), con lo que enseñe la entrega:

1. **Vista de los edificios:** «centrado» solo a lo ancho y apoyado abajo; el rombo de la plantilla es la cara de arriba y el canto queda por debajo; quitar las medidas en píxeles que el generador no puede cumplir; decir «a pleno color».
2. **Texto de la plantilla como imagen de entrada:** la caja es de dos plantas y la línea de en medio marca una; las paredes van en el rombo de dentro; el fondo blanco no se copia. Valorar dibujar la plantilla con fondo transparente y con el canto.
3. **Vista de los personajes:** fijar el tamaño del cuerpo (unos tres cuartos del alto) y no «casi todo el alto», para que quepa un brazo levantado sin encoger la figura.
4. **El mundo, en los personajes:** un texto corto (paleta y luz), sin el decorado de la calle, que choca con «sin suelo y sin fondo»; y sin «Tono cálido…» donde ya hay un TONO.
5. **Las prohibiciones:** quitar «o con rayitas que no se pueden leer» (salen garabatos con forma de letra); rótulos y papeles, «lisos, de un solo color».
6. **La primera línea de cada texto** («juego educativo de matemáticas para niñas y niños de 8 a 10 años») y las palabras «escolar», «trabajo de clase» y «de juguete» de los estilos 1 y 2: pueden empujar a lo infantil. Es justo lo que mide el lote 0; se decide viéndolo.
7. **Descripciones:** no nombrar lo que no se debe escribir («La Panadería de Rafa», «Megagrís», «rótulo»); la «pluma de tachar» de Tachón, como estilográfica gorda en gris oscuro; la ropa de Rafa bajo el delantal; el mismo atrezo en los dos Rafa; la puerta de la Panadería, cerrada; hacia dónde cae el tejado.
8. **La lámina de la calle:** adjuntar la plantilla y un edificio aprobado, y decir que los solares van a la misma altura, rodeados de albero y sin tocar la acera. Valorar una plantilla propia con los solares dibujados.
9. **El manifiesto:** un campo fijo para decir si la plantilla entró como imagen adjunta y si el nivel 2 fue edición o generación nueva.
10. **Los umbrales de la base** (punta, ancho, proporción y coincidencia), con las medidas de la primera entrega.
11. **El encargo:** la tabla «en orden» no dice a qué grupo (A-E) pertenece cada imagen; las «Reglas de siempre» hablan de hojas aunque el lote no las tenga; y la «Entrega» dice «ni en la rama de Claude», que en este repositorio no existe, y no dice que se puede entregar por tandas ni cómo avisar.

Ya corregido en el catálogo, porque no entra en el lote 0: en la calle, el lápiz y el farol de Reme cambian de sitio con el gesto (un solo lápiz, un solo farol, sin resplandor); el nivel 2 de la Panadería sustituye la chimenea en vez de añadir otra; y lo nuevo de cada nivel 2 cabe en la base, sin personas y sin tapar ni la puerta ni el toldo.

**Supuesto, sin probar:**

- Todo lo que dependa de cómo responde ChatGPT: que respete la plantilla, los tamaños, la transparencia y el «cambia solo esto». En esta sesión no se ha generado ninguna imagen.
- Que el orden de las piezas del texto de encargo sea el que mejor funciona.
- Los umbrales de los avisos.
- Que la ola de color vaya fluida en el ordenador más flojo del centro. La medida de esta sesión (unas 59 imágenes por segundo) es de un navegador sin pantalla y no vale para eso.
- Que el catálogo, con el texto completo de cada encargo dentro, no pese demasiado para que el juego lo lea: hoy pesa unos 160 KB con 16 textos y pesará más del doble con los 64. Si molesta, el juego leerá un resumen sin los textos.
