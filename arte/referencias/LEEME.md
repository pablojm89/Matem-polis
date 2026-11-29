Imágenes que se adjuntan a los encargos, siempre en PNG:

- `plantilla-base.png`: la base de los edificios, con la caja de un edificio de una planta. Dibujada por programa.
- `plantilla-talleres.png`: la misma base, con el hueco y la caja del edificio de dos plantas (los Talleres de tarde), que va algo más pequeño. Dibujada por programa.
- `plantilla-colegio.png`: la base doble del colegio, con la caja de sus dos plantas. Dibujada por programa.
- `plantilla-calle.png`: la lámina de la calle, con cada solar en su sitio. Dibujada por programa.
- `aprobadas/`: las imágenes que Pablo ha dado por buenas y fijan el estilo (hoy, cinco del lote 0). Cada encargo dice cuál adjuntar, para qué vale y para qué no.
- `a-tamano/`: los dos personajes aprobados que se adjuntan en el lote 1 (Reme y Rafa), pegados tal cual en una imagen más grande, con el cuerpo a tres cuartos del alto y los pies a su altura. En `aprobadas/` llenan la imagen, y una referencia así pide lo contrario que el texto. Las hace el programa.
- `para-editar/`: las entregas que Pablo manda editar; se vacía sola.
- `rechazadas/`: ejemplos de «así no».

Las cuatro plantillas y las dos copias de `a-tamano/` se vuelven a hacer con `python3 herramientas/encargo_arte.py --plantilla`; sus medidas están en el catálogo (`_base`, `_base_doble`, `_lamina_calle` y `_personaje`).

**Antes de subir un encargo, todo lo que nombre de esta carpeta tiene que estar en el commit** (`git add arte/referencias`): `encargo_arte.py --subido` se niega si falta algo.
