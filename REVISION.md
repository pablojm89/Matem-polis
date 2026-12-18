# Revisión y plan de entrega de Matemópolis

## Punto de partida

En `3407243` la portada enlazaba únicamente la comprobación de ordenadores. El prototipo p0.29 estaba en otra dirección. Su función era comparar dos variantes de una sesión y recoger observaciones. Una de ellas prescindía de las cuentas. El plan condicionaba la entrega 1a al piloto y la bitácora acababa con una demostración ilustrada. En el repositorio no consta el resultado del piloto con alumnado ni el motivo personal por el que se interrumpió el trabajo.

| Área revisada | Qué había | Decisión para la partida libre |
|---|---|---|
| Entrada y acceso | Portada en construcción, piloto y prueba del centro | Entrada directa en la raíz y accesos anteriores desde Partida |
| Economía | Simulador con costes, chispas, cuadrillas, tiendas, estrellas y fiesta | Usar las reglas de `sim/economia.js` y los datos originales. Desbloquear por progreso en lugar de esperar semanas reales |
| Matemáticas | 95 destrezas descritas para el ciclo, cinco generadores ejecutables y 45 plantillas | Conectar los cinco generadores y todas las plantillas en tres dificultades. El tablón comparte el generador con el comprobador |
| Aprendizaje | Motor de dominio y simulaciones, pendientes de integración con la calle completa | Dificultad elegida a mano. Los turnos dan pistas y permiten corregir. Las medallas indican práctica completada |
| Arte | Ilustraciones aprobadas y entregas de arte separadas | Incluir las 48 ilustraciones de la calle. La partida libre usa 24 aprobadas y 24 entregadas aparte, sin alterar el catálogo de aprobaciones del piloto |
| Datos | Guardado local del piloto, registros y especificación del cuaderno común | Usar una clave separada para el barrio libre. No enviar datos ni pedir nombres. La partida no genera calificaciones |
| Calidad | Pruebas automáticas y comprobadores. La búsqueda del currículo conservaba la ruta del proyecto original | Admitir el repositorio hermano actual y probar el ciclo jugable, la recuperación, los generadores y la fiesta |

## Plan de ejecución

1. **Acceso independiente.** Conservar el piloto, su caché y el diagnóstico de equipos. Abrir la partida libre desde la raíz y ofrecer un HTML autónomo.
2. **Primera partida.** Abrir una tienda, acelerar la obra, cobrar, inaugurar, decidir qué construir y poder retomar un turno al recargar. Tras la primera tienda se ofrecen el Aula y el Huerto junto a la otra tienda.
3. **Progreso.** Añadir tablón, talleres, título de calle y continuación con obras grandes. Tras abrir los cinco lugares se desbloquea el catálogo completo, manteniendo los requisitos de estrellas, precios, arreglos y niveles. El día puede cerrarse tras tres encargos o al sonar el timbre. No hay límites de días por semana en la partida libre.
4. **Comprobación.** Jugar con ambas tiendas iniciales, corregir un error, recargar, practicar sin cobrar, abrir los cinco lugares y pasar de día. Verificar los tamaños de móvil y portátil. Mantener el acceso a las rutas antiguas.

Estos cuatro pasos corresponden a la versión libre. Se pueden reproducir las comprobaciones de reglas con `node --test pruebas/libre.test.js`. Las pruebas de navegador se hicieron en Chromium con partidas ficticias.

## Arte de la partida libre

- El lote 1 reúne 31 ilustraciones. Los siete PNG finales y su manifiesto están en [8b9abe0](https://github.com/pablojm89/Matem-polis/tree/8b9abe0/arte/entrega).
- El lote 2 reúne 17 ilustraciones. Las trece primeras y los cuatro gestos adicionales están en [b356b42](https://github.com/pablojm89/Matem-polis/tree/b356b42/arte/entrega).
- Se procesaron las entregas en una copia de trabajo con el integrador del proyecto. Las versiones optimizadas y los recortes nuevos están en `juego/arte/`. Los recursos aprobados previamente siguen en `arte/`. El catálogo original conserva las decisiones de Pablo y no presupone su aprobación de las nuevas entregas.
- La prueba `pruebas/ilustraciones-libres.test.js` comprueba la presencia de las 48 piezas y sus 36 recortes, el formato y la ausencia de duplicados. La comprobación de navegador abrió el álbum, amplió una ilustración, cambió los toldos, mostró los seis edificios mejorados, los dos mostradores, las obras y la fiesta con y sin red.
- El integrador avisó del margen de varias imágenes, la escala del reloj de Tachón y el encaje del Huerto. Se revisaron las siluetas y la presentación en la calle. El Huerto mejorado conserva una pequeña diferencia de perspectiva frente a la plantilla.

## Ampliación de la ciudad y el aula

| Fase | Entrega | Comprobación |
|---|---|---|
| 1. Barrio | Personajes, obras, luz, sonido opcional, rótulos, avatar, posiciones, camino, fachada y plaza | Cambiar el plano, recargar y comprobar las posiciones y los nombres |
| 2. Gestión | Diez productos, recetas por tandas, venta con límites de almacén y mejores precios al abrir tiendas | Preparar menús y lotes, comprobar el inventario y vender |
| 3. Campaña y aprendizaje | Seis zonas ilustradas, 18 encargos, seis eventos, materiales interactivos y libreta | Completar el recorrido, probar los tres niveles de las 95 familias y abrir las nueve propuestas de observación |
| 4. Aula | Servidor de Node con SQLite, códigos por plaza, tareas con caducidad, biblioteca cooperativa, informes y revisión docente | Acceder desde dos navegadores, aislar clases, rechazar guardados antiguos y revocar accesos |

El centro de gestión sigue siendo la calle del Colegio. Las demás zonas son destinos con encargos propios. El molino forma parte de la pantalla de producción. Las imágenes nuevas se sirven desde `juego/zonas/`. El catálogo del piloto permanece independiente.

## Validación escolar pendiente

1. Ejecutar el piloto de diez puestos según [el protocolo](diseno/09-entrega-0-prototipo.md). Revisar tiempos, precios, accesibilidad y decisiones de los jugadores antes de dar por validado el equilibrio.
2. Contrastar las familias de práctica, la interpretación de errores, las ayudas y las propuestas de nota con el profesorado. La libreta cubre una selección de ejercicios por destreza y conserva el motor original. El trabajo oral y las producciones abiertas se revisan en clase.
3. Elegir un alojamiento autorizado con almacenamiento persistente, HTTPS, restricción de altas y copias. Probar restauración y borrado en los equipos del centro. El cuaderno de Matemópolis es independiente de los servicios externos.

Los casos marcados como pendientes en la suite original documentan límites de equilibrado del simulador y del piloto. Por ejemplo, un turno lento no siempre duplica la velocidad de construcción. No se han rebajado sus umbrales.
