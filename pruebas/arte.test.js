// Pruebas del catálogo de arte de Matemópolis (datos/arte.json) y de la zona de encargos (arte/).
//
// Uso (desde la raíz del repositorio):  node --test pruebas/arte.test.js
//
// Seis grupos:
//   1. El inventario del apartado 12.3 del concepto y el catálogo dicen lo mismo, fila a fila, y cada obra que se
//      compra en datos/economia.json tiene su imagen.
//   2. El lote 0 trae lo que el apartado 10 del concepto pide que decida el lote de prueba.
//   3. Los textos de encargo se pueden copiar tal cual y no piden nada de lo que el juego dibuja por programa.
//   4. Lo generado (encargo, issue, plantilla) está al día con el catálogo.
//   5. Las herramientas sobre una copia temporal: elegir estilo y tono, pedir correcciones, integrar una entrega,
//      apuntar la subida del encargo y rechazar las órdenes mal escritas.
//   6. El lote 1, listo para subir: sus grupos, sus referencias, sus plantillas y lo que enseñó el lote 0.
//
// No comprueba lo que solo se ve mirando: que un estilo guste, que un personaje caiga bien o que
// una imagen entregada no lleve letras. Eso es la hoja arte/lote-0/REVISION.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, cpSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (...trozos) => readFileSync(path.join(raiz, ...trozos), 'utf8');

const arte = JSON.parse(leer('datos', 'arte.json'));
const concepto = leer('diseno', '00-concepto.md');
const imagenes = Object.entries(arte).filter(([id]) => !id.startsWith('_'));
const delLote = (n) => imagenes.filter(([, e]) => e.lote === n).sort((a, b) => a[1].orden - b[1].orden);
const calle = imagenes.filter(([, e]) => e.lote !== 0);
const lote0 = delLote(0);
// Una imagen aprobada o descartada conserva el texto con el que se dibujó: no se vuelve a montar con las piezas de hoy.
const cerrada = (e) => ['aprobada', 'descartada'].includes(e.estado);

// La tabla del apartado 12.3: «| Qué se ve | Imágenes |», una fila por grupo y una última con el total.
function inventarioDelConcepto() {
  const inicio = concepto.indexOf('### 12.3');
  const fin = concepto.indexOf('### 12.4');
  assert.ok(inicio > 0 && fin > inicio, 'no se encuentra el apartado 12.3 del concepto');
  const filas = [];
  let total = null;
  let lotePrueba = null;
  for (const linea of concepto.slice(inicio, fin).split('\n')) {
    const celdas = linea.split('|').map((c) => c.trim());
    if (celdas.length < 4 || celdas[1] === 'Qué se ve' || /^-+$/.test(celdas[1])) continue;
    if (celdas[1].includes('Total de la primera calle')) {
      total = Number(celdas[2].match(/\d+/)[0]);
      lotePrueba = Number(celdas[2].match(/las (\d+) del lote de prueba/)[1]);
    } else {
      filas.push({ fila: celdas[1], imagenes: Number(celdas[2]) });
    }
  }
  return { filas, total, lotePrueba };
}

describe('1 · El inventario del apartado 12.3 y el catálogo', () => {
  const inventario = inventarioDelConcepto();

  it('la tabla del concepto se lee entera y suma su propio total', () => {
    assert.equal(inventario.filas.length, 12);
    assert.equal(inventario.filas.reduce((s, f) => s + f.imagenes, 0), inventario.total);
    assert.equal(inventario.total, 47);
  });

  it('cada fila del concepto tiene en el catálogo exactamente las imágenes que dice', () => {
    for (const { fila, imagenes: esperadas } of inventario.filas) {
      const suyas = calle.filter(([, e]) => e.inventario === fila).map(([id]) => id);
      assert.equal(suyas.length, esperadas, `«${fila}»: el concepto dice ${esperadas} y el catálogo tiene ${suyas.length} (${suyas.join(', ')})`);
    }
  });

  it('fuera de la tabla solo está la hoja más de obras pequeñas que el concepto deja decidir al arte', () => {
    const filas = new Set(inventario.filas.map((f) => f.fila));
    const fuera = calle.filter(([, e]) => !filas.has(e.inventario));
    for (const [id, e] of fuera) assert.ok(e.fuera_de_la_tabla, `${id} no está en la tabla del concepto y no dice por qué`);
    assert.deepEqual(fuera.map(([id]) => id), ['hoja-obras-del-patio']);
    assert.match(concepto.slice(concepto.indexOf('### 12.3'), concepto.indexOf('### 12.4')), /una hoja más de obras pequeñas/);
    assert.equal(calle.length, inventario.total + fuera.length);
    assert.equal(calle.length, 48);
  });

  it('cada obra que se compra en datos/economia.json tiene su imagen', () => {
    const economia = JSON.parse(leer('datos', 'economia.json'));
    const obras = [
      ...economia.lugares.lista, ...economia.mejoras.lista, ...economia.arreglos.lista, ...economia.adornos.lista,
      ...economia.cole.niveles,
    ].map((o) => o.id).concat(economia.solar_libre.piezas);
    const dibujadas = new Map();
    for (const [id, e] of calle) {
      if (e.tipo === 'hoja' && e.obras) assert.equal(e.obras.length, e.celdas.length, `${id}: «obras» va celda a celda`);
      for (const o of e.obras ?? []) if (o) dibujadas.set(o, id);
    }
    const sinImagen = obras.filter((o) => !dibujadas.has(o));
    assert.deepEqual(sinImagen, [], `obras de economia.json sin imagen: ${sinImagen.join(', ')}`);
    const deMas = [...dibujadas.keys()].filter((o) => !obras.includes(o));
    assert.deepEqual(deMas, [], `el catálogo de arte nombra obras que economia.json no tiene: ${deMas.join(', ')}`);
    // Lo que abre el calendario es una obra con imagen, o el solar libre, que se ve por la pieza que se elige.
    for (const semana of economia.calendario.semanas) {
      for (const o of semana.abre) assert.ok(dibujadas.has(o) || o === economia.solar_libre.id, `semana ${semana.semana}: «${o}» no tiene imagen`);
    }
  });

  it('el lote de prueba tiene las imágenes que el concepto cuenta aparte', () => {
    assert.equal(lote0.length, inventario.lotePrueba);
    assert.equal(lote0.length, 16);
  });

  it('cada personaje del inventario está en tres gestos y cada lugar en dos aspectos', () => {
    const cuenta = (prefijos) => Object.fromEntries(prefijos.map((p) => [p, calle.filter(([id]) => id.startsWith(p + '-')).length]));
    assert.deepEqual(cuenta(['reme', 'dire', 'apoyo', 'rafa', 'yoli', 'tachon']), { reme: 3, dire: 3, apoyo: 3, rafa: 3, yoli: 3, tachon: 3 });
    for (const lugar of ['conserjeria', 'aula', 'huerto', 'panaderia', 'papeleria', 'colegio']) {
      assert.ok(arte[`${lugar}-n1`] && arte[`${lugar}-n2`], `faltan los dos aspectos de ${lugar}`);
      assert.equal(arte[`${lugar}-n2`].modo, 'edicion', `el nivel 2 de ${lugar} tiene que salir por edición del nivel 1`);
      assert.equal(arte[`${lugar}-n2`].desde, `${lugar}-n1`);
    }
  });

  it('las hojas dicen cuántos elementos llevan: seis, seis, seis, tres posturas de Céntimo y quince piezas de obras y adornos', () => {
    const celdas = (id) => arte[id].celdas.length;
    assert.equal(celdas('hoja-vecinos-con-mania'), 6);
    assert.equal(celdas('hoja-poblacion'), 6);
    assert.equal(celdas('hoja-delegados'), 6);
    assert.equal(celdas('hoja-centimo'), 3);
    assert.equal(celdas('hoja-obras-pequenas') + celdas('hoja-adornos'), 10);
    assert.equal(celdas('hoja-obras-del-patio'), 5);
    for (const id of ['hoja-obras-pequenas', 'hoja-adornos', 'hoja-obras-del-patio']) assert.ok(celdas(id) <= 6, `${id}: más de seis piezas`);
  });

  it('mientras no haya estilo elegido, la calle está descrita pero sin lanzar', () => {
    if (arte._estilo_elegido !== null) return;
    for (const [id, e] of calle) {
      assert.equal(e.estado, 'pendiente-del-estilo', id);
      assert.equal(e.encargo, null, `${id} no puede tener texto de encargo antes de elegir el estilo`);
      assert.ok(e.descripcion.length > 20, `${id} no tiene descripción`);
      assert.ok(e.uso.length > 10, `${id} no dice dónde se usa`);
    }
    for (const n of ['1', '2']) assert.equal(arte._lotes[n].estado, 'pendiente del estilo');
  });
});

describe('2 · El lote 0 decide lo que pide el apartado 10 del concepto', () => {
  const de = (id) => arte[id];
  const estilos = Object.keys(arte._estilos);

  it('hay tres estilos candidatos: los del concepto, numerados 1, 2 y 3', () => {
    assert.deepEqual(estilos, ['cartulina', 'juguete', 'plana']);
    assert.deepEqual(estilos.map((k) => arte._estilos[k].numero), [1, 2, 3]);
    assert.match(concepto, /Maqueta de cartulina/);
    assert.match(concepto, /Juguete o diorama 3D/);
    assert.match(concepto, /Ilustración plana actual, de contorno grueso y personajes grandes/);
  });

  it('son 10 imágenes en el estilo 1 y 3 más por cada estilo alternativo', () => {
    const porEstilo = Object.fromEntries(estilos.map((k) => [k, lote0.filter(([, e]) => e.estilo === k).length]));
    assert.deepEqual(porEstilo, { cartulina: 10, juguete: 3, plana: 3 });
  });

  it('los tres estilos se comparan con los mismos motivos, descritos con las mismas palabras', () => {
    const motivos = {};
    for (const [id, e] of lote0) if (e.motivo) (motivos[e.motivo] ??= []).push([id, e]);
    assert.deepEqual(Object.keys(motivos).sort(), ['panaderia-n1', 'reme-jarras', 'tachon']);
    for (const [motivo, lista] of Object.entries(motivos)) {
      assert.deepEqual(lista.map(([, e]) => e.estilo).sort(), [...estilos].sort(), `el motivo ${motivo} no está en los tres estilos`);
      assert.equal(new Set(lista.map(([, e]) => e.descripcion)).size, 1, `el motivo ${motivo} no se describe igual en los tres estilos`);
      assert.equal(new Set(lista.map(([, e]) => e.tamano.join('×'))).size, 1);
    }
  });

  it('hay dos tonos de personaje, con el mismo personaje y una frase cada uno', () => {
    const a = de('l0-rafa-tono-a');
    const b = de('l0-rafa-tono-b');
    assert.equal(a.tono, 'a');
    assert.equal(b.tono, 'b');
    assert.ok(a.frase && b.frase && a.frase !== b.frase);
    assert.ok(b.referencias.some((r) => r.archivo === 'l0-rafa-tono-a.png'), 'el tono B tiene que partir del mismo Rafa');
    assert.ok(a.encargo.includes(arte._tonos.a.texto) && b.encargo.includes(arte._tonos.b.texto));
  });

  it('hay una pareja de edificios hechos por separado, para comprobar cámara, escala y base', () => {
    const papeleria = de('l0-papeleria-n1');
    assert.equal(papeleria.modo, 'nueva');
    assert.equal(papeleria.comparar_con, 'l0-panaderia-n1');
    assert.ok(papeleria.referencias.some((r) => r.archivo.endsWith('plantilla-base.png')));
    assert.ok(de('l0-calle'), 'falta el tramo de calle sobre el que se montan los dos');
  });

  it('el nivel 2 sale por edición del nivel 1', () => {
    const n2 = de('l0-panaderia-n2');
    assert.equal(n2.modo, 'edicion');
    assert.equal(n2.desde, 'l0-panaderia-n1');
    assert.match(n2.encargo, /EDICIÓN de la imagen `l0-panaderia-n1\.png`/);
    assert.match(n2.encargo, /CONSERVA EXACTAMENTE: la base de rombo/);
  });

  it('el edificio de muestra lleva toldo y puerta, que es lo que usan el cambio de color y la ola', () => {
    for (const id of ['l0-panaderia-n1', 'l0e2-panaderia-n1', 'l0e3-panaderia-n1', 'l0-papeleria-n1']) {
      assert.match(de(id).descripcion, /toldo recto y liso/);
      assert.match(de(id).descripcion, /fachada derecha, (la|una) puerta/);
    }
  });

  it('hay un personaje en tres gestos, y los dos últimos parten del primero', () => {
    const reme = lote0.filter(([id]) => id.startsWith('l0-reme-'));
    assert.equal(reme.length, 3);
    for (const [id, e] of reme.slice(1)) {
      assert.ok(e.referencias.some((r) => r.archivo === 'l0-reme-jarras.png'), `${id} no usa el primer gesto de referencia`);
    }
  });

  it('hay un dibujo de Tachón con tres frases para enseñárselo a los alumnos', () => {
    assert.equal(de('l0-tachon').frases.length, 3);
    const textos = leer('datos', 'textos-calle-1.json');
    for (const frase of de('l0-tachon').frases) assert.ok(textos.includes(frase), `la frase «${frase}» no está en los textos del juego`);
    for (const frase of [de('l0-rafa-tono-a').frase, de('l0-rafa-tono-b').frase]) assert.ok(textos.includes(frase), `«${frase}» no está en los textos del juego`);
  });

  it('el lote 0 está completo y listo para lanzar', () => {
    for (const [id, e] of lote0) {
      assert.ok(['lista-para-encargar', 'encargada', 'entregada', 'editar', 'repetir', 'aprobada', 'descartada'].includes(e.estado), id);
      assert.ok(e.encargo && e.encargo.length > 500, `${id} no tiene texto completo`);
      assert.ok(e.prueba, `${id} no dice qué comprueba`);
    }
    assert.deepEqual(lote0.map(([, e]) => e.orden), Array.from({ length: 16 }, (_, k) => k + 1));
  });
});

describe('3 · Los textos de encargo', () => {
  const conTexto = imagenes.filter(([, e]) => e.encargo);

  it('cada texto lleva dentro su nombre de archivo, su estilo literal, su formato y lo que nunca debe aparecer', () => {
    for (const [id, e] of conTexto) {
      const estilo = arte._estilos[e.estilo ?? arte._estilo_elegido];
      assert.ok(e.encargo.includes(`\`${id}.png\``), `${id}: falta el nombre del archivo`);
      assert.ok(e.encargo.includes(`${e.tamano[0]} × ${e.tamano[1]} píxeles`), `${id}: falta el tamaño`);
      assert.ok(e.encargo.includes(e.transparente ? arte._vistas.transparente : arte._vistas.opaco), `${id}: falta decir cómo es el fondo`);
      assert.match(e.encargo, /\n\nNUNCA: Nada de texto, letras ni números en ninguna parte/, `${id}: faltan las prohibiciones`);
      if (cerrada(e)) continue;   // su texto es el que se dibujó, con las piezas de entonces
      assert.ok(e.encargo.includes(estilo.texto), `${id}: no lleva el texto exacto de su estilo`);
      assert.ok(e.encargo.includes('NUNCA: ' + arte._nunca), `${id}: faltan las prohibiciones de hoy`);
      if (e.modo !== 'edicion') {
        const conCara = ['personaje', 'hoja-figuritas'].includes(e.vista ?? e.tipo);
        assert.ok(e.encargo.includes('MUNDO: ' + (conCara ? arte._estilo_personas : arte._estilo)), `${id}: falta el mundo común`);
      }
    }
  });

  it('el texto de una imagen aprobada o descartada es el que se dibujó: recomponer no lo toca', () => {
    const cerradas = imagenes.filter(([, e]) => cerrada(e));
    assert.ok(cerradas.length >= 16, 'el lote 0 está cerrado');
    // El lote 0 se dibujó con la primera línea de entonces; la de hoy no dice ni la edad ni «educativo».
    for (const [id, e] of lote0) assert.match(e.encargo, /un juego educativo de matemáticas/, `${id}: se ha vuelto a montar`);
    assert.doesNotMatch(arte._juego.en_una_linea + arte._juego.presentacion, /educativo|8 a 10 años|Primaria/);
  });

  it('las prohibiciones nombran lo que pide el encargo de Pablo', () => {
    for (const palabra of ['texto', 'letras', 'números', 'marcas', 'logotipos', 'símbolos religiosos', 'personas reales', 'monedas', 'relojes con cifras', 'balanzas', 'cuadrículas', 'gráficos']) {
      assert.ok(arte._nunca.includes(palabra), `las prohibiciones no nombran «${palabra}»`);
    }
  });

  it('ninguna descripción pide algo exacto, que es cosa del programa', () => {
    const exacto = /\b(monedas?|billetes?|balanzas?|cuadrículas?|gráficos?|euros?|céntimos|calendarios?|bandejas? con \d)\b|€/i;
    for (const [id, e] of imagenes) {
      const texto = [e.descripcion, ...(e.celdas ?? [])].join(' ');
      const limpio = texto.replace(/moneda de céntimo/g, '');   // el color del gato, no una moneda dibujada
      assert.ok(!exacto.test(limpio), `${id}: la descripción pide algo que debe dibujar el juego («${limpio.match(exacto)?.[0]}»)`);
      for (const frase of texto.split(/(?<=[.;:])\s+/)) {
        if (/reloj/i.test(frase)) assert.match(frase, /sin cifras/, `${id}: un reloj dibujado tiene que ir sin cifras`);
      }
    }
  });

  it('los nombres de archivo no llevan mayúsculas, tildes, eñes ni espacios', () => {
    for (const [id] of imagenes) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('las imágenes del lote 0 no se confunden con las del juego', () => {
    for (const [id] of lote0) assert.match(id, /^l0(e[23])?-/);
    for (const [id] of calle) assert.doesNotMatch(id, /^l0/);
    assert.equal(arte._lotes['0'].muestras, true);
  });

  it('solo se piden los tres tamaños que da ChatGPT, y las transparentes son las que deben', () => {
    const tamanos = new Set(['1024×1024', '1536×1024', '1024×1536']);
    for (const [id, e] of imagenes) {
      assert.ok(tamanos.has(e.tamano.join('×')), `${id}: tamaño ${e.tamano.join('×')}`);
      const debeSerTransparente = ['edificio', 'personaje', 'hoja', 'objeto'].includes(e.tipo);
      assert.equal(e.transparente, debeSerTransparente, `${id}: fondo ${e.transparente ? 'transparente' : 'opaco'} en un tipo «${e.tipo}»`);
    }
  });

  it('la base de los edificios tiene las medidas de la guía y la paleta se distingue en gris', () => {
    const b = arte._base;
    assert.deepEqual(b.rombo, [900, 450]);
    assert.deepEqual(b.vertices.delantero, [b.lienzo[0] / 2, b.lienzo[1] - b.margen]);
    assert.deepEqual(b.vertices.izquierdo, [b.margen, b.lienzo[1] - b.margen - b.rombo[1] / 2]);
    assert.deepEqual(b.vertices.derecho, [b.lienzo[0] - b.margen, b.lienzo[1] - b.margen - b.rombo[1] / 2]);
    assert.deepEqual(b.vertices.trasero, [b.lienzo[0] / 2, b.lienzo[1] - b.margen - b.rombo[1]]);
    assert.ok(Math.abs(b.ancla[1] - b.vertices.delantero[1] / b.lienzo[1]) < 0.005);
    // La caja de la plantilla es una planta (dos quintas partes del ancho de la base). Su línea de en medio queda a
    // media pared, a la altura del pomo; las puertas son más altas, unos dos tercios de la caja: así salieron los
    // edificios aprobados del lote 0 (medido sobre la Panadería y la Papelería al leer en frío el lote 1).
    assert.equal(b.planta, (b.rombo[0] * 2) / 5);
    assert.equal(b.media, b.planta / 2);
    assert.equal(b.puerta, (b.planta * 2) / 3);
    // El texto dice la forma y el sitio con palabras, sin medidas en píxeles que el generador no puede cumplir.
    assert.ok(arte._vistas.edificio.includes('el doble de ancho que de alto'));
    assert.doesNotMatch(arte._vistas.edificio, /píxeles/);
    assert.match(arte._vistas.edificio, /Centrado solo a lo ancho/);
    // Claridad con la que el filtro gris del navegador deja cada color (grayscale(1)).
    const gris = (hex) => {
      const [r, g, az] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
      return Math.round(((0.2126 * r + 0.7152 * g + 0.0722 * az) / 255) * 100);
    };
    const grises = arte._paleta.map((c) => {
      assert.equal(c.gris, gris(c.hex), `el gris apuntado de ${c.nombre} no es el calculado`);
      return c.gris;
    }).sort((x, y) => x - y);
    for (let k = 1; k < grises.length; k += 1) {
      assert.ok(grises[k] - grises[k - 1] >= 7, `dos colores de la paleta se confunden en gris (${grises[k - 1]} y ${grises[k]})`);
    }
    const textos = arte._estilo + Object.values(arte._estilos).map((s) => s.texto).join(' ');
    for (const c of arte._paleta) assert.ok(textos.includes(c.hex), `${c.nombre} (${c.hex}) no está en los textos de estilo`);
  });
});

describe('4 · Lo generado está al día', () => {
  it('la herramienta da el catálogo por bueno y los encargos por actualizados', () => {
    const r = spawnSync('python3', [path.join(raiz, 'herramientas', 'encargo_arte.py'), '--comprobar'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });

  it('el encargo del lote 0 trae las 16 imágenes con su texto completo, copiable', () => {
    const encargo = leer('arte', 'lote-0', 'ENCARGO.md');
    for (const [id, e] of lote0) {
      if (['lista-para-encargar', 'encargada'].includes(e.estado)) {
        assert.ok(encargo.includes('```text\n' + e.encargo + '\n```'), `el texto de ${id} no está tal cual en ENCARGO.md`);
      } else if (e.estado === 'repetir') {
        assert.ok(encargo.includes('```text\n' + e.encargo + '\n\nCORRECCIÓN'), `${id}: falta su recuadro de repetición`);
      } else if (e.estado === 'editar') {
        assert.ok(encargo.includes(`EDICIÓN de la imagen adjunta, \`arte/referencias/para-editar/${id}.png\``), `${id}: falta su recuadro de edición`);
      }
    }
  });

  it('el issue lleva el título con el formato de La Lupa y dice si ya se puede crear, sin huecos que rellenar a mano', () => {
    const issue = leer('arte', 'lote-0', 'ISSUE.md');
    const pedidas = lote0.filter(([, e]) => ['lista-para-encargar', 'encargada', 'editar', 'repetir'].includes(e.estado)).length;
    assert.ok(issue.includes(`Matemópolis · Lote 0: prueba de estilo (${pedidas} ${pedidas === 1 ? 'imagen' : 'imágenes'})`));
    assert.match(issue, /Todavía no se puede crear|Listo para crear|Issue creado/);
    assert.doesNotMatch(issue, /`RAMA`|`COMMIT`/);
    if (arte._lotes['0'].issue === null) assert.equal(arte._lotes['0'].estado, 'listo para lanzar');
  });

  it('la hoja de revisión nombra las 16 imágenes del lote 0', () => {
    const revision = leer('arte', 'lote-0', 'REVISION.md');
    for (const [id] of lote0) assert.ok(revision.includes(id), `REVISION.md no nombra ${id}`);
  });

  it('la plantilla de la base existe y mide 1024 × 1024', () => {
    const png = readFileSync(path.join(raiz, 'arte', 'referencias', 'plantilla-base.png'));
    assert.equal(png.toString('latin1', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], arte._base.lienzo);
  });

  it('están las carpetas de entrega y de referencias, y los documentos de la zona', () => {
    for (const archivo of ['README.md', 'GUIA-DE-ESTILO.md', 'revision.html', 'entrega/LEEME.md', 'referencias/LEEME.md', 'lote-0/ENCARGO.md', 'lote-0/ISSUE.md', 'lote-0/REVISION.md']) {
      assert.ok(existsSync(path.join(raiz, 'arte', archivo)), `falta arte/${archivo}`);
    }
  });

  it('la guía de estilo trae el texto exacto de los tres estilos y las medidas de la base', () => {
    const guia = leer('arte', 'GUIA-DE-ESTILO.md');
    for (const estilo of Object.values(arte._estilos)) {
      assert.ok(guia.includes(estilo.texto), `la guía no trae el texto exacto de «${estilo.nombre}»`);
      if (estilo.personas) assert.ok(guia.includes(estilo.personas), `la guía no trae la frase de las personas de «${estilo.nombre}»`);
    }
    for (const pieza of [arte._estilo, arte._estilo_personas, arte._tono_y_gesto, arte._vistas.personaje]) assert.ok(guia.includes(pieza), `la guía no trae tal cual: «${pieza.slice(0, 40)}…»`);
    for (const tono of Object.values(arte._tonos)) assert.ok(guia.includes(tono.texto), `la guía no trae el texto exacto del tono «${tono.nombre}»`);
    assert.ok(guia.includes(arte._nunca), 'la guía no trae las prohibiciones tal cual');
    for (const c of arte._paleta) assert.ok(guia.includes(c.hex), `la guía no trae ${c.hex}`);
    for (const dato of ['900', '450', '(512, 962)', '0,94']) assert.ok(guia.includes(dato), `la guía no trae la medida ${dato}`);
  });
});

// Copia lo que usan las herramientas (catálogo, zona de arte y programas) y las ejecuta allí.
function copia() {
  const dir = mkdtempSync(path.join(tmpdir(), 'matemopolis-arte-'));
  for (const carpeta of ['datos', 'arte', 'herramientas']) cpSync(path.join(raiz, carpeta), path.join(dir, carpeta), { recursive: true });
  // Las pruebas de este grupo parten del lote 0 recién escrito, sin subir, sin lanzar y sin ninguna imagen
  // entregada, esté como esté el catálogo de verdad (que cambia en cuanto el lote se sube, se lanza y se integra).
  const ruta = path.join(dir, 'datos', 'arte.json');
  const arte = JSON.parse(readFileSync(ruta, 'utf8'));
  // Lo mismo con los lotes de la calle: en la copia vuelven a estar sin subir, sin lanzar y sin nada entregado.
  for (const lote of Object.values(arte._lotes)) {
    delete lote.subido;
    lote.estado = 'listo para lanzar';
    lote.issue = null;
  }
  for (const [id, e] of Object.entries(arte)) {
    if (id.startsWith('_')) continue;
    if (e.lote !== 0 && e.estado === 'pendiente-del-estilo') continue;
    e.estado = 'lista-para-encargar';
    for (const campo of ['ronda', 'medida', 'avisos', 'nota_revision', 'firmas_integradas']) delete e[campo];
  }
  writeFileSync(ruta, JSON.stringify(arte, null, 2) + '\n');
  // Tampoco quedan en la copia las imágenes ya integradas ni lo que hubiera en la entrega o en las referencias.
  const vaciar = (carpeta, quitar) => {
    const donde = path.join(dir, 'arte', carpeta);
    if (!existsSync(donde)) return;
    for (const nombre of readdirSync(donde)) if (quitar(nombre)) rmSync(path.join(donde, nombre), { recursive: true, force: true });
  };
  vaciar('entrega', (n) => n !== 'LEEME.md');
  vaciar('lote-0', (n) => n.endsWith('.webp'));
  vaciar('.', (n) => n.endsWith('.webp'));
  vaciar('referencias', (n) => ['aprobadas', 'para-editar', 'rechazadas'].includes(n));
  // Al dejar de estar cerradas, las 16 muestras vuelven a montarse con las piezas de hoy.
  const r = spawnSync('python3', [path.join(dir, 'herramientas', 'encargo_arte.py'), '--raiz', dir, '--recomponer'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return dir;
}
describe('5 · Después del lote 0, sobre una copia temporal del juego', () => {
  const encargoArte = (dir, ...args) => spawnSync('python3', [path.join(dir, 'herramientas', 'encargo_arte.py'), '--raiz', dir, ...args], { encoding: 'utf8' });
  const catalogo = (dir) => JSON.parse(readFileSync(path.join(dir, 'datos', 'arte.json'), 'utf8'));

  it('elegir tono y estilo monta los 48 textos de la calle, con el tono solo donde hay caras', () => {
    const dir = copia();
    try {
      const antes = catalogo(dir);
      let r = encargoArte(dir, '--elegir-tono', 'b');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      r = encargoArte(dir, '--elegir-estilo', 'plana');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const despues = catalogo(dir);
      const tonoB = 'TONO: ' + despues._tonos.b.texto;
      const deLaCalle = Object.entries(despues).filter(([id, e]) => !id.startsWith('_') && e.lote !== 0);
      assert.equal(deLaCalle.length, 48);
      for (const [id, e] of deLaCalle) {
        assert.equal(e.estado, 'lista-para-encargar', id);
        assert.ok(e.encargo.includes(despues._estilos.plana.texto), `${id}: no lleva el estilo elegido`);
        const conCara = (e.tipo === 'personaje' || e.vista === 'hoja-figuritas') && !e.sin_tono;
        assert.equal(e.encargo.includes(tonoB), conCara, `${id}: ${conCara ? 'le falta' : 'no debe llevar'} el tono elegido`);
      }
      // Las muestras del lote 0 no cambian: siguen con su estilo y su tono.
      for (const [id] of lote0) assert.equal(despues[id].encargo, antes[id].encargo, `${id} ha cambiado al elegir`);
      assert.equal(encargoArte(dir, '--comprobar').status, 0);
      for (const n of [1, 2]) assert.ok(existsSync(path.join(dir, 'arte', `lote-${n}`, 'ENCARGO.md')), `falta el encargo del lote ${n}`);
      // El lote 1 ya tiene escritos su saludo y sus grupos: solo le falta subirse. El lote 2, todavía no.
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-1', 'ISSUE.md'), 'utf8'), /Todavía no se puede crear: solo falta subirlo/);
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-2', 'ISSUE.md'), 'utf8'), /Todavía no se puede lanzar/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('lo que Pablo manda editar o repetir sale en el encargo con un recuadro propio, listo para pegar', () => {
    const dir = copia();
    try {
      const antes = catalogo(dir);
      Object.assign(antes['l0-reme-lapiz'], { estado: 'editar', ronda: 2, nota_revision: 'Que el lápiz se vea entero.' });
      Object.assign(antes['l0-tachon'], { estado: 'repetir', ronda: 2, nota_revision: 'La pluma, más gorda.' });
      for (const [id, e] of Object.entries(antes)) if (!id.startsWith('_') && e.lote === 0 && !['l0-reme-lapiz', 'l0-tachon'].includes(id)) e.estado = 'entregada';
      writeFileSync(path.join(dir, 'datos', 'arte.json'), JSON.stringify(antes, null, 2) + '\n');
      const r = encargoArte(dir, '0');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const encargo = readFileSync(path.join(dir, 'arte', 'lote-0', 'ENCARGO.md'), 'utf8');
      const issue = readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8');
      assert.match(issue, /Lote 0: prueba de estilo \(2 imágenes\)/);
      const recuadros = [...encargo.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
      assert.equal(recuadros.length, 2);
      const [editar, repetir] = recuadros;
      assert.match(editar, /^ARCHIVO: `l0-reme-lapiz\.png`\. Es una EDICIÓN de la imagen adjunta, `arte\/referencias\/para-editar\/l0-reme-lapiz\.png`/);
      assert.match(editar, /CAMBIA SOLO ESTO: Que el lápiz se vea entero\./);
      assert.ok(editar.includes('NUNCA: ' + antes._nunca));
      assert.ok(repetir.startsWith(antes['l0-tachon'].encargo + '\n\nCORRECCIÓN (ronda 2)'));
      assert.ok(repetir.endsWith('La pluma, más gorda.'));
      assert.match(encargo, /- `arte\/referencias\/para-editar\/l0-reme-lapiz\.png`/);
      assert.match(editar, /entrega igualmente al tamaño de FORMATO/, 'la imagen para editar puede ser una copia reducida');
      assert.match(encargo, /\*\*Esta es una ronda de corrección\.\*\* Deja en esa carpeta de tu rama solo los PNG de la lista/);
      assert.doesNotMatch(issue, /Comentario para el issue/, 'sin issue creado no hay comentario que publicar');
      // Con el issue ya creado, las correcciones no piden otro issue: salen como un comentario para el mismo.
      antes._lotes['0'].issue = 7;
      antes['l0-tachon'].estado = 'entregada';
      writeFileSync(path.join(dir, 'datos', 'arte.json'), JSON.stringify(antes, null, 2) + '\n');
      assert.equal(encargoArte(dir, '0').status, 0);
      const conIssue = readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8');
      assert.match(conIssue, /Lote 0: prueba de estilo \(1 imagen\)/, 'con una sola imagen, en singular');
      assert.match(conIssue, /\*\*Issue creado:\*\* n\.º 7\. \*\*Hay correcciones \(ronda 2\)\.\*\* No se crea otro issue/);
      const comentario = conIssue.match(/<!-- comentario:inicio -->\n([\s\S]*?)\n<!-- comentario:fin -->/)?.[1] ?? '';
      assert.match(comentario, /\| `l0-reme-lapiz\.png` \| EDITAR la imagen ya entregada \(ronda 2\) \| Que el lápiz se vea entero\. \|/);
      assert.match(comentario, /en la misma rama `gpt\/matemopolis-lote-0`\. Deja en `arte\/entrega\/` solo los PNG de esta ronda/);
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-0', 'ENCARGO.md'), 'utf8'), /Queda \*\*1\*\* imagen por entregar/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  const integrarArte = (dir, ...args) => spawnSync('python3', [path.join(dir, 'herramientas', 'integrar_arte.py'), '--raiz', dir, ...args], { encoding: 'utf8' });
  const hayPillow = spawnSync('python3', ['-c', 'import PIL']).status === 0;

  it('el integrador mete una entrega buena, quita el magenta, rechaza una firma que no coincide y apunta veredictos', { skip: !hayPillow && 'falta Pillow' }, () => {
    const dir = copia();
    try {
      // Tres personajes de mentira: uno con fondo transparente, uno sobre magenta y uno con la firma cambiada.
      const fabricar = `
import hashlib, json, sys
from pathlib import Path
from PIL import Image, ImageDraw
ent = Path(sys.argv[1]) / 'arte' / 'entrega'
def muneco(fondo):
    img = Image.new('RGBA', (1024, 1536), fondo)
    d = ImageDraw.Draw(img)
    d.ellipse([362, 150, 662, 450], fill=(240, 200, 170, 255))
    d.rectangle([332, 450, 692, 1380], fill=(208, 95, 69, 255))
    return img
def edificio(sube, escala):
    # La base de la plantilla (rombo de 900 x 450 con la punta delantera en 512, 962) y una caja encima.
    img = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    a, h, abajo = 900 * escala, 450 * escala, 962 - sube
    rombo = [(512 - a / 2, abajo - h / 2), (512, abajo - h), (512 + a / 2, abajo - h / 2), (512, abajo)]
    d.polygon(rombo, fill=(207, 202, 192, 255))
    d.rectangle([512 - a * 0.2, abajo - h / 2 - 180 * escala, 512 + a * 0.2, abajo - h / 2], fill=(208, 95, 69, 255))
    return img
muneco((0, 0, 0, 0)).save(ent / 'l0-reme-jarras.png')
muneco((255, 0, 255, 255)).convert('RGB').save(ent / 'l0-reme-lapiz.png')
muneco((0, 0, 0, 0)).save(ent / 'l0-tachon.png')
edificio(0, 1).save(ent / 'l0-panaderia-n1.png')
edificio(20, 0.95).save(ent / 'l0-papeleria-n1.png')     # la misma cámara, pero movida y algo más pequeña
firmas = [{'nombre': n, 'sha256': hashlib.sha256((ent / n).read_bytes()).hexdigest(), 'ancho': 1024, 'alto': 1536, 'notas': ''}
          for n in ('l0-reme-jarras.png', 'l0-reme-lapiz.png')]
firmas.append({'nombre': 'l0-tachon.png', 'sha256': '0' * 64, 'ancho': 1024, 'alto': 1536, 'notas': ''})
(ent / 'MANIFIESTO.json').write_text(json.dumps({'lote': 0, 'archivos': firmas}))
# Una segunda tanda, con su propio manifiesto: dice un tamaño que no es y promete un archivo que no llega.
tanda = [{'nombre': 'l0-panaderia-n1.png', 'sha256': hashlib.sha256((ent / 'l0-panaderia-n1.png').read_bytes()).hexdigest(), 'ancho': 1, 'alto': 1, 'notas': 'Me costó el toldo.'},
         {'nombre': 'l0-calle.png', 'sha256': '1' * 64, 'ancho': 1536, 'alto': 1024, 'notas': ''}]
(ent / 'MANIFIESTO-A.json').write_text(json.dumps({'lote': 0, 'archivos': tanda}))
`;
      const r0 = spawnSync('python3', ['-c', fabricar, dir], { encoding: 'utf8' });
      assert.equal(r0.status, 0, r0.stderr);
      const r = integrarArte(dir, '--borrar');
      assert.equal(r.status, 1, 'con un rechazo el integrador termina avisando');
      assert.match(r.stdout, /Integradas: 4/);
      assert.match(r.stdout, /l0-tachon\.png: su firma SHA-256 no coincide/);
      assert.match(r.stdout, /Manifiesto: 5 archivos firmados/, 'los manifiestos de las dos tandas se leen juntos');
      assert.match(r.stdout, /En el manifiesto pero sin archivo en la entrega: 1\n\s+l0-calle\.png/);
      const despues = catalogo(dir);
      // Los dos edificios: la Panadería, en su sitio; la Papelería, movida y más pequeña, pero con la misma cámara.
      assert.deepEqual(despues['l0-panaderia-n1'].medida.ancla, [0.5, 0.94]);
      assert.equal(despues['l0-panaderia-n1'].medida.proporcion, 2);
      assert.equal(despues['l0-panaderia-n1'].medida.notas_del_ilustrador, 'Me costó el toldo.');
      assert.ok(despues['l0-panaderia-n1'].avisos.some((a) => a.includes('el manifiesto dice que mide 1 × 1')), 'falta el aviso del tamaño declarado');
      const alineada = despues['l0-papeleria-n1'].medida.base_alineada_con['l0-panaderia-n1'];
      assert.ok(despues['l0-papeleria-n1'].medida.parecido_de_base_con['l0-panaderia-n1'] < 0.9);
      assert.ok(alineada.parecido >= 0.9 && Math.abs(alineada.escala - 0.95) < 0.02, JSON.stringify(alineada));
      assert.ok(despues['l0-papeleria-n1'].avisos.some((a) => a.includes('Es posición o tamaño, no cámara')), 'falta decir que la base solo está movida');
      assert.equal(despues['l0-reme-jarras'].estado, 'entregada');
      assert.deepEqual(despues['l0-reme-jarras'].avisos, []);
      assert.ok(despues['l0-reme-lapiz'].avisos.some((a) => a.includes('magenta')), 'falta el aviso del magenta');
      assert.equal(despues['l0-tachon'].estado, 'lista-para-encargar');
      assert.ok(existsSync(path.join(dir, 'arte', 'lote-0', 'l0-reme-jarras.webp')));
      assert.ok(existsSync(path.join(dir, 'arte', 'lote-0', 'l0-reme-lapiz.webp')));
      assert.ok(!existsSync(path.join(dir, 'arte', 'entrega', 'l0-reme-jarras.png')), '--borrar quita lo integrado');
      assert.ok(existsSync(path.join(dir, 'arte', 'entrega', 'l0-tachon.png')), 'lo rechazado se queda en la entrega');

      // Veredictos: sin nota no se acepta; «editar» deja la imagen para adjuntar y su recuadro en el encargo.
      assert.equal(integrarArte(dir, '--veredicto', 'l0-reme-jarras', 'editar').status, 1);
      const v = integrarArte(dir, '--veredicto', 'l0-reme-lapiz', 'editar', 'Que el lápiz se vea entero.');
      assert.equal(v.status, 0, v.stdout + v.stderr);
      assert.equal(catalogo(dir)['l0-reme-lapiz'].estado, 'editar');
      assert.ok(existsSync(path.join(dir, 'arte', 'referencias', 'para-editar', 'l0-reme-lapiz.png')));
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-0', 'ENCARGO.md'), 'utf8'), /CAMBIA SOLO ESTO: Que el lápiz se vea entero\./);
      assert.equal(integrarArte(dir, '--veredicto', 'l0-reme-jarras', 'aprobada', '--referencia').status, 0);
      assert.ok(existsSync(path.join(dir, 'arte', 'referencias', 'aprobadas', 'l0-reme-jarras.png')));

      // La rama de ChatGPT conserva los PNG de antes. Si vuelven a llegar, idénticos, no cuentan como entrega nueva:
      // ni la corrección pedida se da por hecha, ni la aprobada se rechaza, ni se pierde la nota de Pablo.
      assert.equal(spawnSync('python3', ['-c', fabricar, dir], { encoding: 'utf8' }).status, 0);
      rmSync(path.join(dir, 'arte', 'entrega', 'l0-tachon.png'));
      const otra = integrarArte(dir, '--borrar');
      assert.equal(otra.status, 0, otra.stdout + otra.stderr);
      assert.match(otra.stdout, /Integradas: 0/);
      assert.match(otra.stdout, /Ya integradas antes[^\n]*: 4/);
      assert.match(otra.stdout, /l0-reme-lapiz\.png: Pablo pidió una corrección y lo que llega es el archivo de antes/);
      const alFinal = catalogo(dir);
      assert.equal(alFinal['l0-reme-lapiz'].estado, 'editar');
      assert.equal(alFinal['l0-reme-lapiz'].nota_revision, 'Que el lápiz se vea entero.');
      assert.equal(alFinal['l0-reme-jarras'].estado, 'aprobada');
      assert.ok(existsSync(path.join(dir, 'arte', 'referencias', 'para-editar', 'l0-reme-lapiz.png')), 'la imagen para editar sigue ahí');
      assert.deepEqual(readdirSync(path.join(dir, 'arte', 'entrega')), ['LEEME.md'], '--borrar quita también las copias repetidas y los manifiestos');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('corregir la nota o el veredicto de una imagen que sigue pendiente no gasta ronda; una entrega nueva, sí', { skip: !hayPillow && 'falta Pillow' }, () => {
    const dir = copia();
    try {
      // Un personaje de mentira, entregado a mano (sin manifiesto). «ancho» cambia el dibujo, para que cada entrega sea otro archivo.
      const entregar = (ancho) => {
        const fabricar = `
import sys
from pathlib import Path
from PIL import Image, ImageDraw
img = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.ellipse([362, 150, 662, 450], fill=(240, 200, 170, 255))
d.rectangle([512 - int(sys.argv[2]), 450, 512 + int(sys.argv[2]), 1380], fill=(47, 75, 143, 255))
img.save(Path(sys.argv[1]) / 'arte' / 'entrega' / 'l0-reme-lapiz.png')
`;
        assert.equal(spawnSync('python3', ['-c', fabricar, dir, String(ancho)], { encoding: 'utf8' }).status, 0);
        const r = integrarArte(dir, '--borrar');
        assert.match(r.stdout, /Integradas: 1/, r.stdout + r.stderr);
      };
      const veredicto = (...args) => integrarArte(dir, '--veredicto', 'l0-reme-lapiz', ...args);
      const imagen = () => catalogo(dir)['l0-reme-lapiz'];
      const paraEditar = path.join(dir, 'arte', 'referencias', 'para-editar', 'l0-reme-lapiz.png');
      const rechazada = path.join(dir, 'arte', 'referencias', 'rechazadas', 'l0-reme-lapiz-ronda-1.png');
      const encargo = () => readFileSync(path.join(dir, 'arte', 'lote-0', 'ENCARGO.md'), 'utf8');

      entregar(180);
      assert.equal(imagen().ronda, 1);
      // Primera corrección: es la ronda 2.
      assert.equal(veredicto('editar', 'Que el lápiz se vea entero.').status, 0);
      assert.equal(imagen().ronda, 2);
      // Pablo corrige la nota sin que haya llegado nada: misma ronda, nota nueva.
      let r = veredicto('editar', 'Que el lápiz se vea entero y amarillo.');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /ronda 2/);
      assert.deepEqual([imagen().estado, imagen().ronda, imagen().nota_revision], ['editar', 2, 'Que el lápiz se vea entero y amarillo.']);
      assert.match(encargo(), /CAMBIA SOLO ESTO: Que el lápiz se vea entero y amarillo\./);
      assert.doesNotMatch(encargo(), /Que el lápiz se vea entero\.(?! y)/, 'la nota anterior ya no sale en el encargo');
      assert.ok(existsSync(paraEditar));
      // Cambia de idea, de «editar» a «repetir»: tampoco gasta ronda, y la imagen para editar ya no hace falta.
      r = veredicto('repetir', 'Mejor de nuevo: el lápiz, en la otra mano.');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.deepEqual([imagen().estado, imagen().ronda, imagen().nota_revision], ['repetir', 2, 'Mejor de nuevo: el lápiz, en la otra mano.']);
      assert.ok(!existsSync(paraEditar), 'ya no es una edición: sobra la imagen para adjuntar');
      assert.ok(existsSync(rechazada));
      // Y una vez más (antes, a la tercera el programa se negaba sin que hubiera llegado ninguna entrega).
      r = veredicto('repetir', 'De nuevo: el lápiz, en la mano izquierda.');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.equal(imagen().ronda, 2);
      assert.equal(catalogo(dir)._lotes['0'].estado, 'en corrección');
      // De vuelta a «editar»: la copia que se guardó como rechazada se retira y vuelve la imagen para adjuntar.
      assert.equal(veredicto('editar', 'Que el lápiz se vea entero.').status, 0);
      assert.equal(imagen().ronda, 2);
      assert.ok(existsSync(paraEditar) && !existsSync(rechazada));

      // Con entregas de por medio, las rondas siguen contando y el límite sigue en dos correcciones.
      entregar(170);
      assert.deepEqual([imagen().estado, imagen().ronda], ['entregada', 2]);
      assert.equal(veredicto('repetir', 'Sigue sin verse el lápiz.').status, 0);
      assert.equal(imagen().ronda, 3);
      assert.equal(veredicto('repetir', 'Sigue sin verse el lápiz: es amarillo.').status, 0, 'corregir la nota de la ronda 3 también vale');
      assert.equal(imagen().ronda, 3);
      entregar(160);
      r = veredicto('editar', 'Otra vez.');
      assert.equal(r.status, 1, 'a la tercera corrección de verdad, el programa se niega');
      assert.match(r.stdout, /ya lleva dos rondas de corrección/);
      assert.deepEqual([imagen().estado, imagen().ronda], ['entregada', 3]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('el integrador lee del manifiesto el modo y las imágenes adjuntas, sin exigirlos, y mide a los personajes', { skip: !hayPillow && 'falta Pillow' }, () => {
    const dir = copia();
    try {
      // Dos personajes de mentira: uno a tres cuartos del alto y otro que llena la imagen, como los del lote 0.
      const fabricar = `
import hashlib, json, sys
from pathlib import Path
from PIL import Image, ImageDraw
ent = Path(sys.argv[1]) / 'arte' / 'entrega'
def muneco(arriba, abajo):
    img = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([362, arriba, 662, arriba + 300], fill=(240, 200, 170, 255))
    d.rectangle([332, arriba + 300, 692, abajo], fill=(47, 75, 143, 255))
    return img
muneco(192, 1344).save(ent / 'l0-reme-jarras.png')    # la coronilla a 1/8 y los pies a 7/8
muneco(192, 1344).save(ent / 'l0-reme-lapiz.png')
muneco(8, 1528).save(ent / 'l0-reme-farol.png')       # llena la imagen
sha = lambda n: hashlib.sha256((ent / n).read_bytes()).hexdigest()
archivos = [
    {'nombre': 'l0-reme-jarras.png', 'sha256': sha('l0-reme-jarras.png'), 'ancho': 1024, 'alto': 1536, 'notas': ''},
    {'nombre': 'l0-reme-lapiz.png', 'sha256': sha('l0-reme-lapiz.png'), 'ancho': 1024, 'alto': 1536, 'modo': 'nueva', 'adjuntas': ['l0-reme-jarras.png'], 'notas': ''},
    {'nombre': 'l0-reme-farol.png', 'sha256': sha('l0-reme-farol.png'), 'ancho': 1024, 'alto': 1536, 'modo': 'edicion', 'adjuntas': [], 'notas': ''},
]
(ent / 'MANIFIESTO.json').write_text(json.dumps({'lote': 0, 'archivos': archivos}))
`;
      assert.equal(spawnSync('python3', ['-c', fabricar, dir], { encoding: 'utf8' }).status, 0);
      const r = integrarArte(dir, '--borrar');
      assert.match(r.stdout, /Integradas: 3/, r.stdout + r.stderr);
      const despues = catalogo(dir);
      // Sin los campos nuevos no se exige nada; con ellos y de acuerdo con el encargo, tampoco hay aviso.
      assert.deepEqual(despues['l0-reme-jarras'].avisos, []);
      assert.equal(despues['l0-reme-jarras'].medida.declarado, undefined);
      assert.deepEqual(despues['l0-reme-lapiz'].avisos, []);
      assert.deepEqual(despues['l0-reme-lapiz'].medida.declarado, { modo: 'nueva', adjuntas: ['l0-reme-jarras.png'] });
      assert.deepEqual([despues['l0-reme-jarras'].medida.pies, despues['l0-reme-jarras'].medida.alto_de_la_figura], [0.876, 0.751]);
      // El tercero dice que fue una edición, que no adjuntó el primer gesto, y además llena la imagen.
      const avisos = despues['l0-reme-farol'].avisos.join(' | ');
      assert.match(avisos, /el manifiesto dice que fue una edición y el encargo pedía una generación nueva/);
      assert.match(avisos, /no entró como imagen adjunta: l0-reme-jarras\.png/);
      assert.match(avisos, /la figura ocupa el 99% del alto y el cuerpo debería ocupar el 75%/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('--subido escribe en el issue el repositorio, la rama y el commit, y las rutas del repo donde está el juego', () => {
    const dir = copia();
    const remoto = mkdtempSync(path.join(tmpdir(), 'matemopolis-remoto-'));
    const g = (cwd, ...args) => spawnSync('git', ['-c', 'user.name=prueba', '-c', 'user.email=prueba@example.invalid', ...args], { cwd, encoding: 'utf8' });
    try {
      // Antes de subir, el issue avisa de que todavía no se puede crear.
      assert.equal(encargoArte(dir, '--subido', '0').status, 1, 'fuera de git no hay nada que apuntar');
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8'), /Todavía no se puede crear/);
      // Un repositorio con el juego en la raíz, como uno propio del juego, y un «GitHub» de mentira.
      assert.equal(g(remoto, 'init', '--bare', '-q').status, 0);
      g(dir, 'init', '-q', '-b', 'claude/lote-0');
      assert.equal(encargoArte(dir, '0').status, 0);
      // Si el commit no lleva una imagen de entrada que el encargo nombra (una plantilla sin añadir), se niega:
      // ChatGPT no podría adjuntarla, y así falló la lámina de la calle del lote 0.
      g(dir, 'add', '-A');
      g(dir, 'rm', '-q', '--cached', 'arte/referencias/plantilla-base.png');
      g(dir, 'commit', '-q', '-m', 'encargo sin la plantilla');
      let r = encargoArte(dir, '--subido', '0');
      assert.equal(r.status, 1, 'sin la plantilla en el commit no se apunta');
      assert.match(r.stdout, /en el último commit no está esta imagen de entrada[^\n]*arte\/referencias\/plantilla-base\.png/);
      g(dir, 'add', '-A');
      g(dir, 'commit', '-q', '-m', 'encargo');
      r = encargoArte(dir, '--subido', '0');
      assert.equal(r.status, 1, 'sin subir a GitHub no se apunta');
      assert.match(r.stdout, /no está en GitHub/);
      g(dir, 'remote', 'add', 'origin', remoto);
      assert.equal(g(dir, 'push', '-q', 'origin', 'claude/lote-0').status, 0);
      r = encargoArte(dir, '--subido', '0');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const commit = g(dir, 'rev-parse', 'HEAD').stdout.trim();
      const issue = readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8');
      assert.match(issue, /Listo para crear/);
      assert.ok(issue.includes(`rama \`claude/lote-0\` (commit \`${commit.slice(0, 7)}\`)`));
      assert.ok(issue.includes('**Qué leer:** `arte/lote-0/ENCARGO.md`'), 'con el juego en la raíz, las rutas van sin apps/matemopolis/');
      assert.ok(issue.includes('creada desde `claude/lote-0`'));
      assert.equal(catalogo(dir)._lotes['0'].subido.commit, commit);
      assert.equal(encargoArte(dir, '--comprobar').status, 0);
      // Si después cambia el encargo, el issue deja de apuntar a ese commit.
      const cambiado = catalogo(dir);
      cambiado['l0-tachon'].estado = 'descartada';
      writeFileSync(path.join(dir, 'datos', 'arte.json'), JSON.stringify(cambiado, null, 2) + '\n');
      assert.equal(encargoArte(dir, '0').status, 0);
      assert.match(readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8'), /Todavía no se puede crear[^\n]*ha cambiado desde que se subió/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(remoto, { recursive: true, force: true });
    }
  });

  it('una orden mal escrita o --help no tocan nada', () => {
    const dir = copia();
    try {
      const ruta = path.join(dir, 'arte', 'lote-0', 'ENCARGO.md');
      writeFileSync(ruta, 'marca');
      const catalogoAntes = readFileSync(path.join(dir, 'datos', 'arte.json'), 'utf8');
      let r = encargoArte(dir, '--help');
      assert.equal(r.status, 0);
      assert.match(r.stdout, /Uso \(desde la raíz del repositorio\)/);
      for (const mal of [['--ayuda'], ['--lanzado', '0'], ['--comprobar', '0'], ['siete'], ['9']]) {
        r = encargoArte(dir, ...mal);
        assert.equal(r.status, 2, `${mal.join(' ')}: ${r.stdout}`);
      }
      for (const mal of [['--help'], ['--ayuda'], ['--borrar', 'algo'], ['--veredicto', 'l0-tachon']]) {
        r = integrarArte(dir, ...mal);
        assert.equal(r.status, mal[0] === '--help' ? 0 : 2, `${mal.join(' ')}: ${r.stdout}`);
      }
      assert.equal(readFileSync(ruta, 'utf8'), 'marca', 'una orden mal escrita ha vuelto a escribir el encargo');
      assert.equal(readFileSync(path.join(dir, 'datos', 'arte.json'), 'utf8'), catalogoAntes);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('6 · El lote 1, listo para subir', () => {
  const lote1 = delLote(1);
  const datos = arte._lotes['1'];
  // El encargo y el issue se leen de una copia sin lanzar: en el repositorio de verdad, en cuanto llegan entregas,
  // esos dos archivos pasan a pedir solo lo que falta.
  const sinLanzar = copia();
  const leerSinLanzar = (...trozos) => readFileSync(path.join(sinLanzar, ...trozos), 'utf8');
  const encargo = leerSinLanzar('arte', 'lote-1', 'ENCARGO.md');
  const issue = leerSinLanzar('arte', 'lote-1', 'ISSUE.md');
  const pngDe = (...trozos) => {
    const png = readFileSync(path.join(raiz, ...trozos));
    assert.equal(png.toString('latin1', 1, 4), 'PNG');
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };

  it('son 31 imágenes, cada una en su grupo y en el orden de los grupos', () => {
    assert.equal(lote1.length, 31);
    assert.deepEqual(lote1.map(([, e]) => e.orden), Array.from({ length: 31 }, (_, k) => k + 1));
    const grupos = lote1.map(([, e]) => e.grupo);
    for (const g of grupos) assert.ok(datos.grupos[g], `el grupo ${g} no tiene título`);
    assert.deepEqual(grupos, [...grupos].sort(), 'la lista no sigue el orden de los grupos');
    assert.deepEqual(Object.keys(datos.grupos).sort(), [...new Set(grupos)]);
    for (const [g, n] of Object.entries(grupos.reduce((c, g) => ({ ...c, [g]: (c[g] ?? 0) + 1 }), {}))) assert.ok(n <= 7, `el grupo ${g} no cabe en una conversación (${n})`);
  });

  it('tiene escritos el saludo, la presentación, lo que hay que cuidar y el orden, y el issue dice que solo falta subirlo', () => {
    for (const campo of ['saludo', 'presentacion', 'orden']) assert.ok(datos[campo].length > 40 && !datos[campo].startsWith('('), `falta ${campo}`);
    assert.ok(datos.cuidar.length >= 3);
    assert.equal(datos.rama, 'gpt/matemopolis-lote-1');
    if (datos.issue === null && !datos.subido) assert.match(issue, /Todavía no se puede crear: solo falta subirlo/);
    assert.match(issue, /Lote 1: la calle del Colegio, lo que se ve la primera jornada \(31 imágenes\)/);
    assert.match(issue, /Puedes entregar por tandas/);
    assert.match(issue, /No abras pull request/);
    assert.match(encargo, /\*\*Puedes entregar por tandas,\*\* un grupo cada vez/);
    // El manifiesto de ejemplo lleva los dos campos fijos, con las adjuntas de la imagen de ejemplo (sin carpeta):
    // con «[]», copiado tal cual, declararía que no se adjuntó nada.
    const primeras = lote1[0][1].referencias.map((r) => `"${path.basename(r.archivo)}"`).join(', ');
    assert.ok(encargo.includes(`"nombre": "${lote1[0][0]}.png"`) && encargo.includes(`"modo": "nueva", "adjuntas": [${primeras}]`), 'el manifiesto de ejemplo no lleva sus adjuntas');
    assert.match(encargo, /sin su plantilla no dibujes esa imagen/, 'sin plantilla no se dibuja: así falló la lámina del lote 0');
    // El lote 2 se queda sin lanzar.
    assert.ok(arte._lotes['2'].saludo.startsWith('('));
  });

  it('el encargo dice el grupo de cada imagen, no habla de lo que el lote no tiene y trae cada texto tal cual', () => {
    for (const [id, e] of lote1) {
      assert.ok(encargo.includes(`| ${e.grupo} | \`${id}.png\` |`), `la tabla no dice el grupo de ${id}`);
      assert.ok(encargo.includes('```text\n' + e.encargo + '\n```'), `el texto de ${id} no está tal cual en ENCARGO.md`);
    }
    assert.doesNotMatch(encargo, /rama de Claude/);
    assert.doesNotMatch(encargo, /El nivel 2 de un edificio se edita/, 'en el lote 1 no hay niveles 2');
    assert.match(encargo, /\*\*Hojas:\*\*/, 'en el lote 1 sí hay hojas');
    assert.match(leerSinLanzar('arte', 'lote-2', 'ENCARGO.md'), /El nivel 2 de un edificio se edita/, 'en el lote 2 sí hay niveles 2');
  });

  it('ningún texto del lote 1 empuja a lo infantil ni nombra lo que no se debe escribir', () => {
    const fuera = /educativo|8 a 10 años|escolar|trabajo de clase|de juguete|preescolar|rayitas|Megagrís|(?<!bordes )en blanco(?! y negro)|rótulo en|Rafa|Yoli|Reme\b|Tachón/;
    for (const [id, e] of lote1) {
      const sinNunca = e.encargo.split('\n\nNUNCA: ')[0].replace(/ARCHIVO: `[^`]+`/, '').replace(/`[^`]+\.png`/g, '');
      assert.doesNotMatch(sinNunca, fuera, `${id}: «${sinNunca.match(fuera)?.[0]}»`);
      assert.doesNotMatch(sinNunca, /\b(letras?|números?|cifras?|escrib\w+)\b(?<!sin cifras)/i, `${id}: nombra letras o números fuera de las prohibiciones`);
    }
  });

  it('las plantillas dibujadas por programa existen, miden lo suyo y el catálogo guarda sus medidas', () => {
    assert.deepEqual(pngDe('arte', 'referencias', 'plantilla-colegio.png'), arte._base_doble.lienzo);
    assert.deepEqual(pngDe('arte', 'referencias', 'plantilla-talleres.png'), arte._base.lienzo);
    // El edificio de dos plantas: sobre la base de siempre, con todo a una escala menor, cabe entero. La esquina
    // trasera de su hueco, subidas las dos plantas, queda a más de un 5 % del borde de arriba (el pretil va encima);
    // con el hueco y las plantas de una tienda se saldría de la imagen.
    const b = arte._base;
    const [medio, medioAlto] = [b.vertices.izquierdo[1], b.rombo[1] / 2];
    const techo = (escala, planta) => medio - medioAlto * b.hueco * escala - 2 * planta;
    assert.equal(b.dos_plantas.planta, Math.round(b.planta * b.dos_plantas.escala));
    assert.ok(techo(b.dos_plantas.escala, b.dos_plantas.planta) > b.lienzo[1] * 0.05, 'el edificio de dos plantas no cabe');
    assert.ok(techo(1, b.planta) < 0, 'a la escala de una tienda, dos plantas se salen: por eso tiene plantilla propia');
    assert.match(arte['talleres-de-tarde'].descripcion, /algo más pequeño que una tienda/);
    assert.doesNotMatch(arte['talleres-de-tarde'].encargo, /del mismo tamaño que las suyas/);
    assert.deepEqual(pngDe('arte', 'referencias', 'plantilla-calle.png'), arte._lamina_calle.lienzo);
    // La base doble: dos rombos unidos por un lado, con el lado largo en la fachada derecha.
    const d = arte._base_doble;
    const [u, v] = [d.unidad, d.vertices];
    assert.deepEqual(v.derecho, [v.delantero[0] + u, v.delantero[1] - u / 2]);
    assert.deepEqual(v.izquierdo, [v.delantero[0] - u / 2, v.delantero[1] - u / 4]);
    assert.deepEqual(v.trasero, [v.izquierdo[0] + u, v.izquierdo[1] - u / 2]);
    assert.equal(v.izquierdo[0], d.lienzo[0] - v.derecho[0], 'la base doble va centrada a lo ancho');
    // La lámina: nueve solares de rombo y uno doble, dos filas, la de delante corrida medio solar; todos caben.
    const l = arte._lamina_calle;
    assert.equal(l.solares.length, 10);
    assert.equal(l.solares.filter((s) => s.doble).length, 1);
    assert.deepEqual(l.solar, [l.solares[0].ancho, l.solares[0].ancho / 2]);
    const fondo = l.solares.filter((s) => s.fila === 'fondo');
    const delante = l.solares.filter((s) => s.fila === 'delante');
    assert.deepEqual([fondo.length, delante.length], [5, 5]);
    assert.equal(delante[0].punta[0] - fondo[0].punta[0], (fondo[1].punta[0] - fondo[0].punta[0]) / 2, 'la fila de delante va corrida medio solar');
    for (const s of l.solares) {
      const [x, y] = s.punta;
      assert.ok(x - s.ancho / 2 > 40 && x + (s.doble ? s.ancho : s.ancho / 2) < l.lienzo[0] - 40 && y < l.lienzo[1] - 20 && y - s.ancho > 0, `el solar de ${s.lugar} no cabe`);
      assert.ok(y < l.calzada[0] || y - s.ancho / 2 > l.calzada[1], `el solar de ${s.lugar} pisa la calle`);
      assert.ok(s.lugar === 'solar-libre' || imagenes.some(([id]) => id === s.lugar || id.startsWith(s.lugar + '-')), `${s.lugar} no es un lugar del catálogo`);
    }
    // La herramienta se niega si el catálogo y sus cuentas no dicen lo mismo (lo comprueba --comprobar, grupo 4).
    for (const [id, plantilla] of [['colegio-n1', 'plantilla-colegio.png'], ['lamina-calle-colegio', 'plantilla-calle.png'], ['panaderia-n1', 'plantilla-base.png'], ['talleres-de-tarde', 'plantilla-talleres.png']]) {
      assert.ok(arte[id].referencias[0].archivo.endsWith(plantilla), `${id} no adjunta primero su plantilla`);
    }
  });

  it('cada imagen de entrada que está en el repositorio existe, y las demás son del mismo grupo y van antes', () => {
    for (const [id, e] of lote1) {
      assert.ok(e.referencias?.length, `${id} no adjunta ninguna imagen de entrada`);
      for (const r of e.referencias) {
        assert.ok(r.funcion.length > 40 && !r.funcion.endsWith('.'), `${id}: la función de ${r.archivo} no dice para qué vale`);
        if (r.archivo.startsWith('arte/referencias/')) {
          assert.ok(existsSync(path.join(raiz, r.archivo)), `${id}: no existe ${r.archivo}`);
        } else {
          const otra = arte[r.archivo.replace(/\.png$/, '')];
          assert.ok(otra && otra.lote === 1 && otra.grupo === e.grupo && otra.orden < e.orden, `${id}: ${r.archivo} no se dibuja antes en su mismo grupo`);
        }
      }
    }
  });

  it('lo que ya existía en el lote 0 se vuelve a entregar con la aprobada adjunta, y los personajes aprobados se adjuntan a su tamaño', () => {
    const aprobada = (id) => arte[id].referencias.find((r) => /^arte\/referencias\/(aprobadas|a-tamano)\//.test(r.archivo));
    for (const [id, de] of [['panaderia-n1', 'l0-panaderia-n1'], ['papeleria-n1', 'l0-papeleria-n1'], ['reme-jarras', 'l0-reme-jarras'], ['rafa-bandeja', 'l0-rafa-tono-b']]) {
      const r = aprobada(id);
      assert.ok(r?.archivo.endsWith(`${de}.png`), `${id} no adjunta ${de}`);
      assert.equal(arte[de].estado, 'aprobada');
      assert.equal(arte[id].modo, 'nueva');
      assert.match(r.funcion, /^este mismo (edificio|personaje), ya aprobado/);
      assert.match(r.funcion, /Se entrega como imagen nueva, al tamaño de FORMATO$/, `${id} no dice que es una imagen nueva`);
      // «Vale para todo» y «desde cero» tiraban en sentidos contrarios: ahora solo se pide el mismo, con sus cambios.
      assert.doesNotMatch(r.funcion, /desde cero/);
    }
    for (const id of ['panaderia-n1', 'papeleria-n1']) assert.match(aprobada(id).funcion, /tiene que salir el mismo, pieza por pieza/);
    // En el lote 0 el tamaño fue solo texto y los diez personajes llenaron la imagen; lo que iba en una imagen adjunta
    // (la base) se cumplió. Los personajes aprobados se adjuntan ya colocados a tres cuartos del alto.
    const alfa = spawnSync('python3', ['-c', `
import json, sys
from PIL import Image
datos = {}
for nombre in sys.argv[1:]:
    img = Image.open(nombre).convert("RGBA")
    caja = img.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    datos[nombre] = [img.size[0], img.size[1], *caja]
print(json.dumps(datos))`, ...['l0-reme-jarras', 'l0-rafa-tono-b'].map((de) => path.join(raiz, 'arte', 'referencias', 'a-tamano', `${de}.png`))], { encoding: 'utf8' });
    for (const id of ['reme-jarras', 'rafa-bandeja', 'dire-llavero', 'yoli-caja']) {
      const r = aprobada(id);
      assert.ok(r.archivo.startsWith('arte/referencias/a-tamano/'), `${id}: adjunta la aprobada que llena la imagen`);
      assert.match(r.funcion, /y para el tamaño: el cuerpo ocupa la misma parte de la imagen que aquí/, `${id}: la referencia vale también para el tamaño`);
      assert.doesNotMatch(r.funcion, /No vale para el tamaño/);
    }
    if (spawnSync('python3', ['-c', 'import PIL']).status === 0) {
      assert.equal(alfa.status, 0, alfa.stderr);
      for (const [ancho, alto, izq, arriba, der, abajo] of Object.values(JSON.parse(alfa.stdout))) {
        assert.ok(Math.abs((abajo - arriba) / alto - arte._personaje.cuerpo) < 0.01, 'el cuerpo no ocupa tres cuartos del alto');
        assert.ok(Math.abs(abajo / alto - arte._personaje.pies) < 0.01, 'los pies no están a su altura');
        assert.ok(Math.abs(ancho / alto - 2 / 3) < 0.01 && Math.abs(izq - (ancho - der)) <= 2, 'la referencia no es vertical de 2:3 o no va centrada');
      }
    }
    // Los otros dos gestos de cada personaje parten del primero, recién dibujado con el tamaño nuevo.
    for (const [primero, otros] of [['reme-jarras', ['reme-lapiz', 'reme-farol']], ['dire-llavero', ['dire-cinta', 'dire-aplauso']], ['rafa-bandeja', ['rafa-duda', 'rafa-brazos']], ['yoli-caja', ['yoli-etiqueta', 'yoli-satisfecha']]]) {
      for (const id of otros) assert.deepEqual(arte[id].referencias.map((r) => r.archivo), [`${primero}.png`]);
    }
  });

  it('los personajes van a tres cuartos del alto, con mundo corto, y los edificios, con la puerta cerrada y el toldo liso', () => {
    assert.match(arte._vistas.personaje, /el cuerpo ocupa unos tres cuartos del alto de la imagen/);
    assert.match(arte._vistas.personaje, /margen libre de más de un 3 %/);
    assert.deepEqual([arte._personaje.cuerpo, arte._personaje.pies], [0.75, 0.875]);
    assert.doesNotMatch(arte._estilo_personas, /casas|tejas|albero y aceras|Tono/);
    assert.doesNotMatch(arte._estilo, /Tono cálido/);
    for (const [id, e] of lote1.filter(([, x]) => x.tipo === 'personaje')) {
      assert.ok(e.encargo.includes('TONO: ' + arte._tonos.b.texto + ' ' + arte._tono_y_gesto), `${id}: falta el tono B`);
      assert.ok(!e.encargo.includes(arte._estilo), `${id}: lleva el decorado de la calle`);
    }
    for (const id of ['panaderia-n1', 'papeleria-n1', 'conserjeria-n1', 'aula-n1', 'talleres-de-tarde']) assert.match(arte[id].descripcion, /cerrada/, `${id}: la puerta, cerrada`);
    for (const id of ['panaderia-n1', 'papeleria-n1']) {
      assert.match(arte[id].descripcion, /El toldo es de un solo color, amarillo albero \(#E3A93C\), claro y liso: sin rayas, sin flecos/);
      assert.equal(arte[id].comparar_con, 'l0-panaderia-n1');
    }
    assert.equal(arte.andamio.sin_base, true, 'el andamio va encima de un edificio: no lleva base');
  });

  it('lo que corrigió la lectura en frío: gestos que caben, cartel que no tapa, tiendas en el cuadrado central y hojas sin etiquetas', () => {
    // Los gestos que pedían un brazo estirado de lado no cabían a lo ancho con el cuerpo a tres cuartos del alto.
    assert.match(arte._vistas.personaje, /entre tres y cuatro cabezas de alto/, 'los aprobados miden unas tres cabezas y media');
    assert.match(arte._vistas.personaje, /La cara se ve entera/);
    assert.match(arte['rafa-brazos'].descripcion, /brazos abiertos en uve, hacia arriba y hacia fuera, con los codos algo doblados/);
    assert.match(arte['reme-lapiz'].descripcion, /con el codo doblado/);
    for (const id of ['reme-lapiz', 'rafa-brazos', 'dire-llavero']) assert.doesNotMatch(arte[id].descripcion, /brazo extendido|de par en par|tiende hacia delante/, `${id}: el gesto se sale a lo ancho o sale en escorzo`);
    // Lo que el primer gesto lleva en la mano no sigue en los otros dos.
    for (const id of ['dire-cinta', 'dire-aplauso']) assert.match(arte[id].descripcion, /No lleva el llavero en la mano/);
    for (const id of ['yoli-etiqueta', 'yoli-satisfecha']) assert.match(arte[id].descripcion, /No lleva la caja/);
    // La portada: el colegio y la ventana que el juego enciende van arriba, no debajo del cartel.
    assert.match(arte['lamina-barrio-dormido'].descripcion, /El colegio y la conserjería quedan en el tercio de arriba de la imagen/);
    assert.doesNotMatch(arte['lamina-barrio-dormido'].descripcion, /en el centro, un colegio de dos plantas y su calle; alrededor/);
    assert.match(arte.portada.descripcion, /al menos dos tercios del ancho y la mitad del alto de la imagen entera/);
    // Los mostradores se enseñan en una zona casi cuadrada: lo que distingue a la tienda cabe en el cuadrado central.
    assert.match(arte._vistas.mostrador, /solo el cuadrado del centro de la imagen/);
    for (const id of ['mostrador-panaderia', 'mostrador-papeleria']) assert.match(arte[id].descripcion, /caben dentro del cuadrado central de la imagen\.$/);
    // Las hojas no son recortables ni llevan etiquetas; las piezas no van «a la misma escala» (cada una llena su hueco).
    for (const vista of ['hoja-piezas', 'hoja-figuritas']) assert.match(arte._vistas[vista], /no hay recuadros, líneas, pestañas ni etiquetas/);
    assert.doesNotMatch(arte._vistas['hoja-piezas'] + arte['hoja-obras-pequenas'].descripcion, /misma escala/);
    assert.doesNotMatch(arte['hoja-obras-pequenas'].celdas.join(' ') + arte['conserjeria-n1'].descripcion, /marcador|reloj/, 'lo que más tira a cifras');
    // El andamio va encima del edificio: solo las dos caras de delante, con los pies en la acera.
    assert.match(arte.andamio.descripcion, /solo las dos caras de delante/);
    assert.doesNotMatch(arte.andamio.descripcion, /por los cuatro lados/);
    // El gato de la portada y del icono es el del juego (hoja-centimo, lote 2).
    for (const id of ['portada', 'icono']) assert.match(arte[id].descripcion, /gato callejero de pelo color cobre, con una oreja doblada/);
    // La plantilla de la base: la línea de en medio no es el alto de las puertas, y el toldo cabe en la acera.
    const base = arte['panaderia-n1'].referencias[0].funcion;
    assert.match(base, /las puertas son más altas y llegan a unos dos tercios de la caja/);
    assert.match(base, /las paredes no se salen de él; el toldo, las macetas y lo que va junto a la pared caben en la acera/);
    assert.ok(leer('arte', 'GUIA-DE-ESTILO.md').includes(base), 'la guía no trae tal cual el texto de la plantilla de la base');
    assert.match(arte['panaderia-n1'].descripcion, /cambian tres cosas/);
    // Un grupo largo se puede partir sin romper dependencias.
    assert.match(datos.cuidar[0], /parte el grupo/);
  });

  it('Tachón: la pluma roja es lo único con color, además de la piel', () => {
    for (const id of ['tachon-papel', 'tachon-reloj', 'tachon-corbata']) {
      assert.match(arte[id].descripcion, /Solo tienen color la piel y una pluma estilográfica roja/);
      assert.doesNotMatch(arte[id].descripcion, /Megagrís/);
    }
    assert.ok(arte['tachon-papel'].referencias[0].archivo.endsWith('aprobadas/l0-tachon.png'));
    assert.match(leer('arte', 'GUIA-DE-ESTILO.md'), /pluma estilográfica roja/);
  });
});
