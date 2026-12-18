# Matemópolis en el aula

## Primer arranque

Usa Node.js 24 con SQLite integrado. No hace falta instalar paquetes. Desde la raíz del proyecto, en un ordenador de prueba, ejecuta el siguiente comando.

```sh
node aula/servidor.mjs
```

Abre <http://localhost:3000/> en un navegador moderno. El servidor escucha en todas las interfaces por defecto. Para limitarlo al equipo local en Linux o macOS usa `HOST=127.0.0.1 node aula/servidor.mjs`. Detén el proceso con Ctrl+C.

## Probar una clase sin datos personales

1. En la portada pulsa **Entrar al aula**. Si ya hay partida libre, pulsa **Aula** al pie del mapa.
2. En **Soy docente → Crear clase**, elige 3.º o 4.º. Guarda el código docente en un gestor de contraseñas. Solo se muestra una vez. Cada clase tiene su propia llave.
3. En **Abrir mi clase**, indica el número de plazas. Se pueden crear hasta 40 de una vez y 60 en total por clase. Imprime los códigos y entrega únicamente el correspondiente a cada participante. La correspondencia entre plaza y persona se gestiona fuera del juego.
4. En **Plan de trabajo**, asigna una destreza a todo el grupo o a una plaza. Puedes elegir 1, 7, 14 o 28 días. Cada destinatario tiene una tarea activa. La individual prevalece mientras esté vigente. El evento de grupo sustituye a la rotación diaria.
5. En otra ventana, entra con un código de plaza. Pulsa **Tarea de clase** para practicar. Se juega en una partida propia. Cada respuesta completada suma un libro al total del grupo. Repetir un encargo fijo ya superado sirve de repaso sin sumar otra vez. La pantalla consulta cambios del aula cada 15 segundos mientras está visible.
6. Comprueba el mensaje **Guardado en el aula**. Cierra la sesión desde **Mi aula** y vuelve a entrar con el mismo código en otro navegador conectado al mismo servidor. La partida libre permanece en cada dispositivo. Si dos sesiones intentan guardar sobre la misma revisión, se rechaza la antigua. Evita jugar con una plaza en dos equipos a la vez.
7. En el cuaderno docente pulsa **Actualizar**, abre una plaza y revisa sus destrezas. El informe muestra el total de respuestas, los aciertos a la primera y las desviaciones que se repiten en dos o más ejercicios. No diagnostica la causa del error. Imprime el informe o guárdalo en PDF desde el navegador.
8. Para recuperar una plaza que ha perdido su código usa **Sustituir código de acceso**. La clave anterior deja de funcionar. También es posible eliminar una plaza o la clase completa tras confirmarlo. No hay recuperación por correo del código docente.

## Lectura del cuaderno

El perfil del juego se acumula a lo largo de las jornadas jugadas. El trimestre determina qué destrezas considera el motor y qué revisiones recupera. No filtra las respuestas por fecha natural. Las tareas semanales sí caducan según el reloj del servidor.

Se utilizan el mapa de destrezas del proyecto y los criterios andaluces de Matemáticas de segundo ciclo. Se muestran 16 criterios en 3.º y 17 en 4.º. El motor propone una nota solo donde dispone de evidencia suficiente. El docente puede fijar una revisión entre 0 y 10 por criterio y trimestre, o retirar una revisión dejando el campo vacío. Un guion indica que no hay nota. Las nueve actividades de observación se plantean en clase. Las producciones abiertas requieren revisión humana aunque tengan una comprobación numérica.

Las propuestas son orientativas. Los datos de juego proceden del navegador y pueden manipularse desde el equipo. No utilices estas propuestas como evaluación oficial automática. No hay conexión a Séneca ni a otro cuaderno externo.

## Instalación compartida

| Variable de entorno | Uso |
| --- | --- |
| `HOST` | Interfaz de escucha, por defecto `0.0.0.0` |
| `PORT` | Puerto, por defecto `3000` |
| `MATEMOPOLIS_DATOS` | Directorio persistente de la base SQLite, por defecto `.matemopolis` en la carpeta personal del servidor |
| `MATEMOPOLIS_ALTA` | Clave para autorizar nuevas clases. Si se omite, cualquier visitante del servidor puede crear una clase |

Para acceso real desde varias aulas, configura en el centro un servidor autorizado con HTTPS, control de acceso, una clave de alta, límites de peticiones y copias de seguridad. Mantén el directorio de datos privado, fuera del repositorio y de cualquier carpeta pública. Haz las copias con el proceso detenido o con una copia coherente de SQLite. Los códigos se conservan como huellas SHA-256. La base guarda partidas e informes seudónimos sin cifrado propio. Protégela como información educativa y acuerda los plazos de conservación con el centro.

El HTML descargable y un servidor estático solo ofrecen la partida libre. La vista privada de desarrollo sirve para pruebas del titular del entorno. Para compartir una clase todos los equipos deben acceder al mismo servidor de aula.

## Comprobar la instalación

```sh
node --test pruebas/aula.test.js pruebas/ciudad.test.js pruebas/libre.test.js pruebas/ilustraciones-libres.test.js
```

La prueba de aula crea un servidor temporal en el equipo, usa códigos de prueba y elimina su propia base al terminar.
