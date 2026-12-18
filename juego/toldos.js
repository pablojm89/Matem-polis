// ===== TEÑIDO DE TOLDOS: principio del bloque (se puede copiar al juego tal cual) =====================
// Qué hace: encuentra el toldo de un edificio (llega siempre de color amarillo albero) y lo pinta del
// color que se le pida, conservando sus sombras, sus caras y el grano del papel. No toca nada más.
//
// Cómo se usa (tres funciones; no dependen de nada de fuera de este bloque):
//   const toldo = medirToldo(imagen);                 // una vez por imagen: busca el toldo (lo lento)
//   const capa  = capaDeToldo(toldo, '#2F4B8F');      // un <canvas> del tamaño de la imagen, transparente,
//                                                     // con SOLO el toldo ya teñido: se pone encima del <img>
//   capaDeToldo(toldo, '#D05F45', capa);              // cambiar de color: repinta el mismo <canvas> (rápido)
//   const entera = tenirToldo(imagen, '#2F4B8F');     // o todo de una vez: un <canvas> con el edificio
//                                                     // entero y el toldo teñido
// «imagen» es un <img> ya cargado (await imagen.decode()), un <canvas> o un ImageBitmap.
//
// Condiciones:
//   - La imagen tiene que venir del mismo sitio que la página y por http(s). Abierta con file://, o desde
//     otro servidor sin permiso (CORS), el navegador no deja leer sus píxeles: medirToldo devuelve null.
//   - Firefox con «resistFingerprinting» activado devuelve píxeles falseados: tampoco sirve ahí.
//
// Cómo encuentra el toldo:
//   1. Marca los píxeles de color amarillo albero (por tono, saturación y claridad).
//   2. Los junta en manchas de píxeles que se tocan. El color solo no basta: los alféizares y la repisa
//      del escaparate son del mismo amarillo. Lo que los separa del toldo es que no lo tocan.
//   3. Sin más datos, el toldo es la mancha grande que queda más arriba (va siempre sobre el escaparate).
//      Si se le da una zona (opciones.zonas: polígonos en tantos por ciento de la imagen, como el campo
//      «toldos» del catálogo; basta un recuadro holgado), el toldo es la mancha mayor de cada zona.
//   4. Añade un borde de dos píxeles con peso parcial, para que no quede un filo amarillo en el contorno.
//   Si dentro de una zona casi nada es amarillo albero (un toldo dibujado de otro color), se tiñe todo lo
//   que cae dentro del polígono: entonces el polígono tiene que ser el contorno exacto.
//
// Cómo tiñe: cada píxel del toldo se pinta con el color pedido multiplicado por lo claro que era ese
// píxel respecto de la claridad normal del toldo (la mediana). La cara más grande sale del color exacto
// y las caras en sombra y los pliegues, más oscuros en la misma proporción.

const TOLDO_AJUSTES = Object.freeze({
  tono: [30, 50],          // grados de tono que cuentan como amarillo albero (el del toldo ronda los 38)
  saturacion: 0.55,        // saturación mínima (de 0 a 1): deja fuera la pared, que es del mismo tono
  valor: 0.55,             // claridad mínima (de 0 a 1): deja fuera la madera oscura
  alfa: 32,                // opacidad mínima (de 0 a 255) para mirar un píxel
  borde: 2,                // píxeles de borde suavizado alrededor de la mancha
  bordeTono: [27, 105],    // en el borde entran también las mezclas con sombra (más rojizas) y con verde
  grande: 0.25,            // una mancha es «grande» si mide al menos esta parte de la mayor
  minimo: 0.001,           // y un toldo ocupa al menos esta parte de la imagen
  porContorno: 0.30,       // si en una zona hay menos amarillo que esta parte, se tiñe la zona entera
});

/** '#RRGGBB' o [r, g, b]  →  [r, g, b] */
function colorDeToldo(color) {
  if (Array.isArray(color)) return color.slice(0, 3).map(Number);
  const n = parseInt(String(color).replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** ¿Está el punto dentro del polígono? (polígono en píxeles: [[x, y], ...]) */
function dentroDePoligono(x, y, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i, i += 1) {
    const [xi, yi] = poligono[i];
    const [xj, yj] = poligono[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/**
 * Busca el toldo en los píxeles de una imagen. No necesita navegador: sirve también en pruebas con Node.
 * @param {Uint8ClampedArray} px  píxeles RGBA, fila a fila (como ImageData.data)
 * @param {number} ancho
 * @param {number} alto
 * @param {{zonas?: number[][][], ajustes?: object}} [opciones]
 * @returns {null | {ancho, alto, caja: number[], base: Uint8ClampedArray, pesos: Uint8Array, claridad: number,
 *                   medio: number[], pixeles: number, manchas: number, porContorno: boolean}}
 *   caja = [x, y, ancho, alto] del toldo con su borde; base = los píxeles originales de la caja;
 *   pesos = por cada píxel de la caja, 0 si no es toldo, 255 si lo es y de 1 a 254 si es del borde;
 *   claridad = la claridad normal del toldo (de 0 a 255) y medio = su color a esa claridad.
 */
function medirToldoEnPixeles(px, ancho, alto, opciones = {}) {
  const a = { ...TOLDO_AJUSTES, ...(opciones.ajustes ?? {}) };
  const total = ancho * alto;
  // Tono, saturación y valor de un píxel amarillento (rojo ≥ verde > azul); cualquier otro no es albero.
  const esAlbero = (i) => {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (px[i + 3] < a.alfa || r < g || g <= b) return false;
    const tono = (60 * (g - b)) / (r - b);
    return tono >= a.tono[0] && tono <= a.tono[1] && (r - b) / r >= a.saturacion && r / 255 >= a.valor;
  };
  const zonas = (opciones.zonas ?? []).map((z) => z.map(([x, y]) => [(x / 100) * ancho, (y / 100) * alto]));
  const elegido = new Uint8Array(total);   // 1 = es toldo (la mancha elegida, o la zona entera)
  let porContorno = false;
  let manchas = 0;

  // Las manchas de una región: marca[] vale 1 en los píxeles albero sin visitar y 2 en los visitados.
  const marca = new Uint8Array(total);
  const pila = new Int32Array(total);
  const recorrer = (semilla, alElegir) => {   // rellena una mancha desde un píxel; devuelve su tamaño y su altura media
    let n = 0, sumaY = 0, tope = 0;
    pila[tope++] = semilla;
    marca[semilla] = alElegir ? 3 : 2;
    while (tope) {
      const p = pila[--tope];
      const x = p % ancho, y = (p - x) / ancho;
      n += 1; sumaY += y;
      if (alElegir) elegido[p] = 1;
      const desde = alElegir ? 2 : 1, a2 = alElegir ? 3 : 2;
      if (x > 0 && marca[p - 1] === desde) { marca[p - 1] = a2; pila[tope++] = p - 1; }
      if (x < ancho - 1 && marca[p + 1] === desde) { marca[p + 1] = a2; pila[tope++] = p + 1; }
      if (y > 0 && marca[p - ancho] === desde) { marca[p - ancho] = a2; pila[tope++] = p - ancho; }
      if (y < alto - 1 && marca[p + ancho] === desde) { marca[p + ancho] = a2; pila[tope++] = p + ancho; }
    }
    return { semilla, n, y: sumaY / n };
  };
  const manchasDe = (x0, y0, x1, y1, vale) => {   // todas las manchas albero de un recuadro
    const lista = [];
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
      const p = y * ancho + x;
      if (marca[p] === 0 && esAlbero(p * 4) && (!vale || vale(x, y))) marca[p] = 1;
    }
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
      const p = y * ancho + x;
      if (marca[p] === 1) lista.push(recorrer(p, false));
    }
    return lista;
  };

  if (!zonas.length) {
    // Sin zona: de las manchas grandes, la que queda más arriba.
    const lista = manchasDe(0, 0, ancho, alto, null);
    const mayor = Math.max(0, ...lista.map((m) => m.n));
    const grandes = lista.filter((m) => m.n >= a.grande * mayor && m.n >= a.minimo * total);
    if (!grandes.length) return null;
    grandes.sort((m1, m2) => m1.y - m2.y);
    recorrer(grandes[0].semilla, true);
    manchas = 1;
  } else {
    for (const zona of zonas) {
      const xs = zona.map((p) => p[0]), ys = zona.map((p) => p[1]);
      const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(ancho, Math.ceil(Math.max(...xs)) + 1);
      const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(alto, Math.ceil(Math.max(...ys)) + 1);
      const enZona = (x, y) => dentroDePoligono(x + 0.5, y + 0.5, zona);
      const lista = manchasDe(x0, y0, x1, y1, enZona);
      let dentro = 0, albero = 0;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
        if (px[(y * ancho + x) * 4 + 3] >= a.alfa && enZona(x, y)) dentro += 1;
      }
      lista.forEach((m) => { albero += m.n; });
      if (!dentro) continue;
      if (albero < a.porContorno * dentro) {
        // Un toldo que no es amarillo albero: vale todo lo que cae dentro del contorno.
        porContorno = true;
        for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
          const p = y * ancho + x;
          if (px[p * 4 + 3] > 0 && enZona(x, y)) elegido[p] = 1;
        }
      } else {
        lista.sort((m1, m2) => m2.n - m1.n);
        recorrer(lista[0].semilla, true);
      }
      manchas += 1;
    }
    if (!manchas) return null;
  }

  // La caja del toldo, con sitio para el borde.
  let cx0 = ancho, cy0 = alto, cx1 = -1, cy1 = -1, cuantos = 0;
  for (let p = 0; p < total; p += 1) {
    if (!elegido[p]) continue;
    const x = p % ancho, y = (p - x) / ancho;
    if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y;
    cuantos += 1;
  }
  if (!cuantos) return null;
  const margen = a.borde + 2;   // el borde y, por fuera, dos píxeles más para medir el color de lo de al lado
  cx0 = Math.max(0, cx0 - margen); cy0 = Math.max(0, cy0 - margen);
  cx1 = Math.min(ancho - 1, cx1 + margen); cy1 = Math.min(alto - 1, cy1 + margen);
  const cw = cx1 - cx0 + 1, ch = cy1 - cy0 + 1;
  const base = new Uint8ClampedArray(cw * ch * 4);   // los píxeles originales de la caja
  const pesos = new Uint8Array(cw * ch);             // 255 = toldo; de 1 a 254 = borde (parte de toldo que lleva)
  const cuenta = new Uint32Array(256);
  const luzDe = (i) => (77 * px[i] + 150 * px[i + 1] + 29 * px[i + 2]) >> 8;
  for (let y = 0; y < ch; y += 1) {
    const desde = ((y + cy0) * ancho + cx0) * 4;
    base.set(px.subarray(desde, desde + cw * 4), y * cw * 4);
    for (let x = 0; x < cw; x += 1) {
      const p = (y + cy0) * ancho + x + cx0;
      if (elegido[p]) { pesos[y * cw + x] = 255; cuenta[luzDe(p * 4)] += 1; }
    }
  }
  // La claridad normal del toldo (la mediana de sus píxeles) y el color que tiene a esa claridad.
  let claridad = 0;
  for (let l = 0, suma = 0; l < 256; l += 1) { suma += cuenta[l]; if (suma * 2 >= cuantos) { claridad = l; break; } }
  const medio = [0, 0, 0];
  let deMedio = 0;
  for (let q = 0; q < cw * ch; q += 1) {
    if (pesos[q] !== 255) continue;
    const l = (77 * base[q * 4] + 150 * base[q * 4 + 1] + 29 * base[q * 4 + 2]) >> 8;
    if (Math.abs(l - claridad) > 4) continue;
    medio[0] += base[q * 4]; medio[1] += base[q * 4 + 1]; medio[2] += base[q * 4 + 2]; deMedio += 1;
  }
  for (let k = 0; k < 3; k += 1) medio[k] = Math.round(medio[k] / Math.max(1, deMedio));

  if (!porContorno) {
    const vecinos = (x, y, vale) => {   // cuántos de los ocho píxeles de alrededor cumplen
      let n = 0;
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        const xx = x + dx, yy = y + dy;
        if ((dx || dy) && xx >= 0 && yy >= 0 && xx < cw && yy < ch && vale(yy * cw + xx)) n += 1;
      }
      return n;
    };
    const libre = (x, y) => {   // un píxel de la caja que no es toldo ni de otra mancha amarilla, y se ve
      const p = (y + cy0) * ancho + x + cx0;
      return !pesos[y * cw + x] && !marca[p] && px[p * 4 + 3] > 0;
    };
    // Los pliegues: rayas finas de sombra dentro del toldo, demasiado oscuras o rojizas para haber entrado
    // por su color. Un píxel rodeado de toldo por casi todos lados es toldo.
    for (let vuelta = 0; vuelta < 2; vuelta += 1) {
      const nuevos = [];
      for (let y = 0; y < ch; y += 1) for (let x = 0; x < cw; x += 1) {
        if (libre(x, y) && vecinos(x, y, (q) => pesos[q] === 255) >= 5) nuevos.push(y * cw + x);
      }
      nuevos.forEach((q) => { pesos[q] = 255; });
    }
    // El borde: los píxeles pegados al toldo son mezcla de toldo y de lo de al lado (pared, sombra, marco).
    // Primero se anota a qué distancia del toldo queda cada uno (1, 2…), sin mirar su color.
    const lejos = new Uint8Array(cw * ch);
    for (let d = 1; d <= margen; d += 1) {
      const nuevos = [];
      for (let y = 0; y < ch; y += 1) for (let x = 0; x < cw; x += 1) {
        const q = y * cw + x;
        if (!pesos[q] && !lejos[q] && vecinos(x, y, (v) => pesos[v] === 255 || (lejos[v] && lejos[v] < d))) nuevos.push(q);
      }
      nuevos.forEach((q) => { lejos[q] = d; });
    }
    // La viveza de color (el canal mayor menos el menor) de lo que rodea al toldo, medida justo por fuera
    // del borde: casi todo es pared, que es del tono del albero pero mucho más pálida. Se toma un valor bajo
    // (el del primer cuarto), para que los marcos y las sombras no cuenten.
    const vivezaDe = (i) => Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]);
    const fuera = [];
    for (let y = 0; y < ch; y += 1) for (let x = 0; x < cw; x += 1) {
      if (lejos[y * cw + x] > a.borde && libre(x, y)) fuera.push(vivezaDe(((y + cy0) * ancho + x + cx0) * 4));
    }
    fuera.sort((v1, v2) => v1 - v2);
    const pared = (fuera.length ? fuera[fuera.length >> 2] : 0) + 6;
    const toldoVivo = Math.max(pared + 1, Math.max(...medio) - Math.min(...medio));
    // De cada píxel del borde, la parte que lleva de toldo: la viveza que le sobra respecto de la pared.
    for (let y = 0; y < ch; y += 1) for (let x = 0; x < cw; x += 1) {
      const q = y * cw + x;
      if (!lejos[q] || lejos[q] > a.borde || !libre(x, y)) continue;
      const i = ((y + cy0) * ancho + x + cx0) * 4;
      const r = px[i], g = px[i + 1], b = px[i + 2];
      if (b > r || b > g || (r === b && g === b)) continue;          // ni azulado ni gris
      const tono = r >= g ? (60 * (g - b)) / (r - b) : 120 - (60 * (r - b)) / (g - b);
      if (tono < a.bordeTono[0] || tono > a.bordeTono[1]) continue;  // ni rojo ni verde puro
      const parte = (vivezaDe(i) - pared) / (toldoVivo - pared);
      if (parte > 0) pesos[q] = Math.max(1, Math.min(254, Math.round(parte * 254)));
    }
  }
  return { ancho, alto, caja: [cx0, cy0, cw, ch], base, pesos, claridad, medio, pixeles: cuantos, manchas, porContorno };
}

/**
 * Pinta el toldo de un color sobre un trozo de píxeles RGBA del tamaño de su caja (transparente fuera
 * del toldo). No necesita navegador.
 * @param {object} toldo  lo que devuelve medirToldo
 * @param {string|number[]} color  '#RRGGBB' o [r, g, b]
 * @param {Uint8ClampedArray} [salida]  donde escribir (ancho × alto de la caja × 4)
 */
function pixelesDeToldo(toldo, color, salida) {
  const [, , cw, ch] = toldo.caja;
  const { base, pesos, medio } = toldo;
  const out = salida ?? new Uint8ClampedArray(cw * ch * 4);
  const [r, g, b] = colorDeToldo(color);
  // Una tabla por canal: el color pedido, multiplicado por la claridad relativa de cada nivel de gris.
  const tr = new Uint8ClampedArray(256), tg = new Uint8ClampedArray(256), tb = new Uint8ClampedArray(256);
  for (let l = 0; l < 256; l += 1) {
    const k = l / Math.max(1, toldo.claridad);
    tr[l] = r * k; tg[l] = g * k; tb[l] = b * k;
  }
  // En el borde, a cada píxel se le cambia solo su parte de toldo: se le suma esa parte de la diferencia
  // entre el color pedido y el color que tenía el toldo. Lo que lleva de pared o de sombra se queda igual.
  const dr = (r - medio[0]) / 254, dg = (g - medio[1]) / 254, db = (b - medio[2]) / 254;
  for (let q = 0, i = 0; q < cw * ch; q += 1, i += 4) {
    const peso = pesos[q];
    if (!peso) { out[i + 3] = 0; continue; }
    if (peso === 255) {
      const l = (77 * base[i] + 150 * base[i + 1] + 29 * base[i + 2]) >> 8;
      out[i] = tr[l]; out[i + 1] = tg[l]; out[i + 2] = tb[l];
    } else {
      out[i] = base[i] + peso * dr; out[i + 1] = base[i + 1] + peso * dg; out[i + 2] = base[i + 2] + peso * db;
    }
    out[i + 3] = base[i + 3];
  }
  return out;
}

/**
 * Busca el toldo de una imagen. Es lo lento (decenas de milisegundos): se hace una vez por imagen.
 * @param {HTMLImageElement|HTMLCanvasElement|ImageBitmap} imagen  ya cargada
 * @param {{zonas?: number[][][], ajustes?: object}} [opciones]
 * @returns {object|null}  null si no hay toldo o si el navegador no deja leer la imagen
 */
function medirToldo(imagen, opciones = {}) {
  const ancho = imagen.naturalWidth || imagen.width;
  const alto = imagen.naturalHeight || imagen.height;
  if (!ancho || !alto) return null;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho; lienzo.height = alto;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imagen, 0, 0, ancho, alto);
  let datos;
  try { datos = ctx.getImageData(0, 0, ancho, alto); } catch { return null; }   // file:// u otro origen
  return medirToldoEnPixeles(datos.data, ancho, alto, opciones);
}

/**
 * La capa del toldo: un <canvas> del tamaño de la imagen, transparente, con solo el toldo teñido.
 * Se pone encima del <img> del edificio, con su misma caja. Con color vacío queda transparente entera.
 * @param {object} toldo  lo que devuelve medirToldo
 * @param {string|number[]|null} color
 * @param {HTMLCanvasElement} [lienzo]  para repintar uno que ya existe
 */
function capaDeToldo(toldo, color, lienzo) {
  const capa = lienzo ?? document.createElement('canvas');
  if (capa.width !== toldo.ancho || capa.height !== toldo.alto) { capa.width = toldo.ancho; capa.height = toldo.alto; }
  const ctx = capa.getContext('2d');
  ctx.clearRect(0, 0, capa.width, capa.height);
  if (!color) return capa;
  const [x, y, cw, ch] = toldo.caja;
  const trozo = ctx.createImageData(cw, ch);
  pixelesDeToldo(toldo, color, trozo.data);
  ctx.putImageData(trozo, x, y);
  return capa;
}

/**
 * Todo de una vez: devuelve un <canvas> con el edificio entero y solo el toldo teñido.
 * @param {HTMLImageElement|HTMLCanvasElement|ImageBitmap} imagen  ya cargada
 * @param {string|number[]} color  '#RRGGBB' o [r, g, b]
 * @param {{zonas?: number[][][], ajustes?: object, toldo?: object}} [opciones]  «toldo»: uno ya medido
 * @returns {HTMLCanvasElement|null}  null si no se ha encontrado toldo
 */
function tenirToldo(imagen, color, opciones = {}) {
  const toldo = opciones.toldo ?? medirToldo(imagen, opciones);
  if (!toldo) return null;
  const lienzo = document.createElement('canvas');
  lienzo.width = toldo.ancho; lienzo.height = toldo.alto;
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(imagen, 0, 0, toldo.ancho, toldo.alto);
  ctx.drawImage(capaDeToldo(toldo, color), 0, 0);
  return lienzo;
}
export { medirToldo, capaDeToldo };
