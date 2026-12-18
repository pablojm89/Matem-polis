import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const leer = ruta => readFileSync(new URL('../' + ruta, import.meta.url));
const catalogo = JSON.parse(leer('datos/arte.json'));
const produccion = Object.entries(catalogo).filter(([, f]) => [1, 2].includes(f.lote));

test('Las 48 ilustraciones y todos los recortes de sus hojas están en la partida libre', () => {
  assert.equal(produccion.length, 48);
  const firmas = new Set();
  for (const [id, ficha] of produccion) {
    const carpeta = ficha.estado === 'aprobada' ? 'arte' : 'juego/arte';
    const piezas = (ficha.celdas || []).map((_,i) => id + '-' + (i+1));
    for (const pieza of [id, ...piezas]) {
      const archivo = leer(carpeta + '/' + pieza + '.webp');
      assert.equal(archivo.toString('ascii', 8, 12), 'WEBP', pieza);
      const firma = createHash('sha256').update(archivo).digest('hex');
      assert.ok(!firmas.has(firma), 'Ilustración duplicada en ' + pieza);
      firmas.add(firma);
    }
  }
});
