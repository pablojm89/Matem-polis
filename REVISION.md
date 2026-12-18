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

## Qué falta para la entrega escolar

| Orden | Trabajo | Cuándo se considera listo |
|---|---|---|
| 1 | Probar el guardado con los perfiles del centro y ejecutar el piloto de diez puestos según [el protocolo](diseno/09-entrega-0-prototipo.md). Usar el piloto sin dibujos para la comparación | Hay resultados para las siete preguntas de PLAN.md, incluidos segundos por cuenta, segundo turno voluntario y decisiones de compra. Se revisan los supuestos de tiempos y precios |
| 2 | Completar las actividades previstas para cada curso, conectar el motor de dominio y revisar accesibilidad con teclado, ayudas y parejas | Cada una de las 24 destrezas previstas por curso tiene actividad, corrección y prueba. Se demuestra que los repasos y la dificultad sobreviven al cambio de sesión |
| 3 | Integrar el cuaderno común, la recuperación y los informes del maestro con datos de prueba | Un cambio de equipo conserva el barrio correcto, cada alumno ve solo lo suyo y el docente puede explicar la evidencia de cada criterio antes de activar notas |
| 4 | Evaluar la primera calle en aula antes de ampliar contenido | Se revisa el uso con alumnado y se decide el alcance de la siguiente calle |

Los casos marcados como pendientes en la suite original documentan límites de equilibrado del simulador y del piloto. Por ejemplo, un turno lento no siempre duplica la velocidad de construcción. No se han rebajado sus umbrales.
