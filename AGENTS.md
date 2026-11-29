# Instrucciones para agentes (ChatGPT, Codex, Gemini…)

Repo del juego **Matemópolis: el cole y su barrio**, de Pablo (maestro de Primaria en Andalucía). Idioma de trabajo: español.
El desarrollo lo lleva Claude: **no modifiques código ni datos del juego** salvo que Pablo lo pida expresamente.

## Si vienes a hacer las ilustraciones

Manda lo que diga el **issue del lote**: nombra la rama y el commit del encargo.

1. Lee **`arte/README.md`** (cómo funciona la zona) y **`arte/GUIA-DE-ESTILO.md`** (cámara, base de los edificios con medidas, paleta y lo que nunca debe aparecer).
2. El trabajo de cada lote está en **`arte/lote-<n>/ENCARGO.md`**: una imagen, un texto completo. Cópialo tal cual, genera las imágenes en el orden indicado y adjunta las imágenes de entrada que nombre cada texto (la plantilla está en `arte/referencias/`).
3. Entrégalas como PNG en `arte/entrega/` con el nombre exacto, en una rama tuya `gpt/matemopolis-lote-<n>` (nunca en `main`), con un `MANIFIESTO.json` de SHA-256. Toca solo esa carpeta. Si no puedes escribir en el repo, dáselas a Pablo en un zip con esos nombres.
4. **Sin texto ni números** dentro de las imágenes, y nada exacto (monedas, relojes con cifras, balanzas, cuadrículas, gráficos): eso lo dibuja el juego. Fondos **totalmente transparentes** donde se piden; si no puedes, fondo liso magenta (#FF00FF) y dilo en el manifiesto.
5. Las dudas, en el campo `notas` del manifiesto o en el issue del lote.

No toques `datos/arte.json`, los `.webp` de `arte/` ni los `ENCARGO.md`: los genera Claude con sus herramientas.

**Nunca** subas al repo ni a GitHub fotos, nombres ni datos de alumnado.
