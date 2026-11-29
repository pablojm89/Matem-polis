Imágenes que se adjuntan a los encargos, siempre en PNG:

- `plantilla-base.png`: la base de los edificios, con la caja de un edificio de una planta. Dibujada por programa.
- `plantilla-talleres.png`: la misma base, con el hueco y la caja del edificio de dos plantas (los Talleres de tarde), que va algo más pequeño. Dibujada por programa.
- `plantilla-colegio.png`: la base doble del colegio, con la caja de sus dos plantas. Dibujada por programa.
- `plantilla-calle.png`: la lámina de la calle, con cada solar en su sitio. Dibujada por programa.
- `aprobadas/`: las imágenes que Pablo ha dado por buenas y fijan el estilo. Cada encargo dice cuál adjuntar, para qué vale y para qué no. Hay cinco del lote 0 (`l0-…`) y diez del lote 1: el primer gesto de Reme, del dire, de Rafa y de Yoli, la Panadería, la Conserjería, los Talleres de tarde, el tablón, el colegio y la lámina de la calle. Las del lote 1 salen del `.webp` del juego, **ya ajustado por el integrador**: los personajes, con el cuerpo a tres cuartos del alto y los pies a su altura; los edificios, con la base sobre la plantilla. Valen también para el tamaño y el sitio.
- `a-tamano/`: Reme y Rafa del lote 0, pegados tal cual en una imagen más grande, con el cuerpo a tres cuartos del alto. Se hicieron para el lote 1, porque en `aprobadas/` los del lote 0 llenan la imagen. Se quedan porque el encargo del lote 1, ya subido, los nombra. **No se añade nada más aquí:** para los lotes siguientes se adjuntan las aprobadas del lote 1, que ya van a su tamaño.
- `para-editar/`: las entregas que Pablo manda editar; se vacía sola. Salen del `.webp` del juego, ya ajustado.
- `rechazadas/`: ejemplos de «así no».

Las cuatro plantillas y las dos copias de `a-tamano/` se vuelven a hacer con `python3 herramientas/encargo_arte.py --plantilla`; sus medidas están en el catálogo (`_base`, `_base_doble`, `_lamina_calle` y `_personaje`).

**Antes de subir un encargo, todo lo que nombre de esta carpeta tiene que estar en el commit** (`git add arte/referencias`): `encargo_arte.py --subido` se niega si falta algo.
