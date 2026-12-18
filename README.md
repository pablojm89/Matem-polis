# Matemópolis · El cole y su barrio

Juego de gestión para practicar matemáticas de 3.º y 4.º de Primaria. La portada abre la partida libre de la calle del Colegio. Al volver, el juego recupera la partida abierta. No pide nombre, usuario ni correo.

## Para jugar

1. Pulsa **Empezar** y elige la Panadería o la Papelería. Empiezas con 80 ladrillos. Tu primera tienda cuesta 50 y tarda dos minutos.
2. Pulsa **Atender un turno**. Cada acierto a la primera quita tres minutos de obra. Al acabar las tres cuentas cobras ladrillos. Si te equivocas puedes corregir y recibir parte de la paga.
3. Pulsa **Cortar la cinta**. Elige otra obra en el mapa o resuelve un pedido del tablón. El farol guarda hasta seis chispas para la siguiente obra.
4. Abre los cinco lugares para obtener el título. En **Colegio** puedes hacer arreglos, contratar otra cuadrilla al subir de nivel y preparar la chocolatada.
5. En **Talleres** puedes practicar sin afectar a tus ladrillos. En **Partida** puedes elegir la dificultad, consultar las estrellas o empezar de nuevo.

Un día dura 25 minutos de juego. El reloj se detiene al ocultar o cerrar la pestaña. Tras tres turnos o pedidos puedes terminar el día en **Partida**. Al amanecer avanzan las obras y se cobra la caja de la noche.

**Guardado libre**. Una partida por navegador, perfil y dirección. Al volver al mismo sitio se recupera incluso el ejercicio pendiente. No se sincroniza entre equipos ni entre la web y la copia descargada. Evita la navegación privada y comprueba que aparece el aviso de guardado. Para borrar el barrio usa **Partida → Nueva partida** y confirma. Para un equipo compartido usa perfiles distintos.

## Explorar y producir

- **Explorar** abre un itinerario de 18 encargos. Tras el colegio vienen el mercado, el polideportivo, el centro, la estación y la feria. Los destinos se abren de tres en tres encargos. Los terminados se pueden repetir sin duplicar la paga.
- **Producir** abre la despensa. Recoge agua y papel sin gastar recursos. Con agua puedes cultivar trigo y verdura. Transforma trigo en harina, hornea pan o magdalenas y combina pan con verdura para preparar menús. El papel permite fabricar cuadernos y lotes escolares. Cada receta requiere una cuenta. Elige entre vender ahora o transformar los ingredientes. Inaugurar edificios mejora los precios de sus productos.
- **Hoy** propone un evento. **Biblioteca** reúne libros por respuestas completadas. En una clase, todos contribuyen a la misma colección.
- **Mi libreta** muestra las destrezas practicadas, los aciertos sin corrección y una recomendación de repaso. Hay 95 familias de práctica y nueve propuestas para observación docente. La dificultad se adapta por destreza o puede fijarse desde Partida.

## El barrio ilustrado

Desde el mapa, **Álbum de ilustraciones** muestra las 48 imágenes de producción de la primera calle. Pulsa cualquier lámina para ampliarla. **Decorar el barrio** permite cambiar el color de los toldos y comprar adornos. En **Personaje, nombre y plano** puedes intercambiar dos edificios, elegir personaje, cambiar los rótulos entre opciones predefinidas y diseñar el camino, la plaza y la fachada del colegio. El sonido es opcional. **El reto de Tachón** propone detectar errores de multiplicación sin alterar la partida. Para volver a ver el cartel de bienvenida usa **Partida → Ver portada**.

Cada obra se distingue por el andamio. Al cortar la cinta, una ola de color despierta el lugar. Las mejoras cambian los edificios y los arreglos se ven en el patio. Si el dispositivo tiene activada la reducción de movimiento, se omiten las animaciones.

## Arranque

**Juego y aula**. Con Node.js 24 ejecuta `node aula/servidor.mjs` en la raíz y abre <http://localhost:3000/>. Consulta la [guía del aula](aula/README.md) para probar códigos, asignaciones, informes y guardado entre dispositivos.

**Solo partida libre**. Para servir el juego como web estática puedes usar uno de estos comandos.

- `python3 -m http.server 3000 --bind 127.0.0.1` → <http://127.0.0.1:3000/>
- `node .claude/serve.js` → <http://localhost:4321/>

Para llevar el juego sin servidor, genera una copia autónoma con `python3 herramientas/exportar_libre.py ../Matemopolis.html`. Abre ese archivo en un navegador moderno que admita mapas de importaciones. El guardado de archivos locales depende del navegador y puede cambiar si mueves el archivo. La copia contiene únicamente la partida libre. La versión de desarrollo con módulos necesita HTTP.

## Para el aula

El piloto conserva su propio registro y sus condiciones experimentales. Está en [prototipo/](prototipo/) o [con dibujos](prototipo/?dibujos). La [prueba de ordenadores](prueba-ordenadores/) sigue disponible. Ambas están también en el menú **Partida** de la web. El guardado libre es independiente del piloto.

La partida libre no emite calificaciones. El servidor opcional ofrece un cuaderno propio con propuestas de nota revisables. Quedan pendientes la validación con alumnado y la instalación en el centro. Consulta la [revisión y hoja de ruta](REVISION.md), el [plan de diseño](PLAN.md) y el [concepto](diseno/00-concepto.md).

## Comprobaciones de desarrollo

Node 24 y Python 3. Para comprobar el currículo deja el repositorio `normativa-primaria-andalucia` junto a este o define `MATEMOPOLIS_CURRICULO` con la ruta del JSON oficial. El juego no necesita ese repositorio.

```sh
node --test pruebas/*.test.js
node herramientas/comprobar-mapa.js
node herramientas/comprobar-problemas.js
python3 herramientas/comprobar_textos.py datos/textos-calle-1.json diseno/05-mundo-y-guion.md
python3 herramientas/encargo_arte.py --comprobar
node herramientas/lista-de-archivos.js --comprobar
```
