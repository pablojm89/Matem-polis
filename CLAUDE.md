# Matemópolis: el cole y su barrio

Juego web de gestión para las matemáticas de 2.º ciclo de Primaria (3.º y 4.º; después 3.er y 1.er ciclo), de Pablo, maestro en Andalucía. El niño recibe las llaves de un colegio y de su barrio, dormidos y en gris: compra obras que tardan y las acelera echando una mano con las cuentas de cada tienda.
Idioma de trabajo: **español** (código, comentarios, commits e interfaz).

## Regla de oro: contexto mínimo

Este archivo se carga en todas las sesiones. **No leas el repo entero**: `diseno/` pesa más de un megabyte.

1. Empieza por `PLAN.md` (qué está decidido, qué falta, preguntas abiertas) y, si hace falta contexto, `BITACORA.md`.
2. Para una tarea, abre **solo** el documento de `diseno/` de esa parte (tabla de abajo) y busca dentro con `grep`.
3. Los datos (`datos/*.json`) se leen con `node` o `python3`, no a ojo.
4. `docs/investigacion/` solo para tareas de investigación; empieza por `juego-gestion-sintesis-y-critica.md`.

## Mapa

| Carpeta | Qué hay |
|---|---|
| `PLAN.md` / `BITACORA.md` | Decisiones, entregas, preguntas abiertas y contexto de lo hablado con Pablo |
| `diseno/00-concepto.md` | El concepto: **fuente de verdad**. `01`-`09`: economía, destrezas, actividades, motor, guion, maestro, pantallas, técnica y prototipo |
| `diseno/maquetas/` | Maquetas HTML de las pantallas, con capturas |
| `datos/` | `economia.json`, `mapa-destrezas.json`, `problemas-tablon.json`, `textos-calle-1.json`, `arte.json`, `prototipo.json` |
| `sim/`, `dominio/`, `nucleo/` | Economía simulada, motor de dominio, reloj, azar, registro y código del barrio |
| `actividades/` | Generadores de cuentas, dibujos por código y formas de responder |
| `prototipo/` | Entrega 0: prototipo de cajas grises |
| `herramientas/` | Simuladores y comprobadores (`comprobar-mapa.js`, `comprobar-problemas.js`, `comprobar_textos.py`, `encargo_arte.py`, `integrar_arte.py`) |
| `pruebas/` | `node --test pruebas/*.test.js` |
| `arte/` | Zona de encargos para GPT (ver `AGENTS.md` y `arte/README.md`) |
| `imprimibles/` | Hojas A4 para el maestro |
| `prueba-ordenadores/` | Página publicada para comprobar los ordenadores del centro. **No cambiar claves ni formato de lo que guarda** |

## Convenciones

- Web estática sin build ni dependencias: HTML + JS vanilla (módulos ES) + CSS. Nada de npm ni `package.json`. Node solo para herramientas y pruebas.
- Rutas relativas. Prefijo de `localStorage`: `matemopolis-`.
- Alumnado menor de edad: ningún dato personal real en el repo. Ningún secreto, dirección de hoja ni identificador de despliegue.
- Lo exacto (monedas, relojes, balanzas, cuadrículas, gráficos, textos) se dibuja por código; el arte lo hace GPT por issues.
- Antes de dar algo por hecho: `node --test pruebas/*.test.js`, `node herramientas/comprobar-mapa.js`, `node herramientas/comprobar-problemas.js` y `python3 herramientas/encargo_arte.py --comprobar`. `comprobar-mapa.js` necesita el repo `normativa-primaria-andalucia` al lado (o `--curriculo <ruta>`).
- Probar en local: `node .claude/serve.js` y abrir `http://localhost:4321/`.
- **Todo lo hablado queda en GitHub:** decisiones en `PLAN.md`, contexto en `BITACORA.md`. Pablo revisa desde el móvil: enséñale resultados como página o capturas.

## Avisos

- El juego nació en `pablojm89/multiplicopolis` (`apps/matemopolis/`). Algunos documentos aún nombran rutas con ese prefijo: aquí son las mismas sin `apps/matemopolis/`.
- El sistema común de usuarios y notas («cuaderno común») se diseña en `pablojm89/multiplicopolis` (`docs/cuaderno-comun/`, `backend/cuaderno/`).
