Imágenes que se adjuntan a los encargos, siempre en PNG:

- `plantilla-base.png`: la base de los edificios, con la caja de un edificio de una planta. Dibujada por programa.
- `plantilla-talleres.png`: la misma base, con el hueco y la caja del edificio de dos plantas (los Talleres de tarde), que va algo más pequeño. Dibujada por programa.
- `plantilla-colegio.png`: la base doble del colegio, con la caja de sus dos plantas. Dibujada por programa.
- `plantilla-calle.png`: la lámina de la calle, con cada solar en su sitio. Dibujada por programa.
- `aprobadas/`: las imágenes que Pablo ha dado por buenas y fijan el estilo. Cada encargo dice cuál adjuntar, para qué vale y para qué no. Hay cinco del lote 0 (`l0-…`) y quince del lote 1: el primer gesto de Reme, del dire, de Rafa y de Yoli, la Panadería, la Papelería, la Conserjería, el Aula, el Huerto (el de la primera entrega, con tres bancales), los Talleres de tarde, el tablón, el colegio, la lámina de la calle, la hoja de delegados (con la sexta figurita retocada) y el icono. Los niveles 2 del lote 2 se editan sobre estas, y desde el 01-12-2026 también las siete últimas del lote 1 adjuntan las del lote 1 (la Panadería para el estilo, cada tienda para su mostrador, el icono para el farol de la portada) en lugar de las del lote 0. Las del lote 1 salen del `.webp` del juego, **ya ajustado por el integrador**: los personajes, con el cuerpo a tres cuartos del alto y los pies a su altura; los edificios, con la base sobre la plantilla. Valen también para el tamaño y el sitio.
- `a-tamano/`: Reme y Rafa del lote 0, pegados tal cual en una imagen más grande, con el cuerpo a tres cuartos del alto. Se hicieron para el lote 1, porque en `aprobadas/` los del lote 0 llenan la imagen. Se quedan porque el encargo del lote 1, ya subido, los nombra. Desde el lote 2 está también Tachón (`l0-tachon.png`), que no tiene ningún gesto aprobado en el lote 1: con su copia a tamaño salieron mejor Reme y Rafa. **Para lo demás no se añade nada aquí:** se adjuntan las aprobadas del lote 1, que ya van a su tamaño.
- `para-editar/`: las entregas que Pablo manda editar; se vacía sola. Salen del `.webp` del juego, ya ajustado.
- `rechazadas/`: ejemplos de «así no».

Las cuatro plantillas y las tres copias de `a-tamano/` se vuelven a hacer con `python3 herramientas/encargo_arte.py --plantilla`; sus medidas están en el catálogo (`_base`, `_base_doble`, `_lamina_calle` y `_personaje`).

**Antes de subir un encargo, todo lo que nombre de esta carpeta tiene que estar en el commit** (`git add arte/referencias`): `encargo_arte.py --subido` se niega si falta algo.
