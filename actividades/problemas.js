// Generación compartida entre el tablón y su comprobador.
const INTENTOS_POR_CASO = 2000;
// ───────────────────────── Fórmulas ─────────────────────────
// Un evaluador pequeño para las fórmulas del archivo de datos: números, nombres de hueco,
// + - * / %, comparaciones, && y ||, paréntesis y las funciones techo, suelo, min y max.

function trocear(texto) {
  const trozos = [];
  const patron = /\s*(\d+|[A-Za-z_áéíóúñ][A-Za-z_áéíóúñ0-9]*|==|!=|<=|>=|&&|\|\||[-+*/%()<>,])/gy;
  let pos = 0;
  while (pos < texto.length) {
    patron.lastIndex = pos;
    const m = patron.exec(texto);
    if (!m) {
      if (texto.slice(pos).trim() === '') break;
      throw new Error(`No entiendo la fórmula «${texto}» a partir de «${texto.slice(pos)}»`);
    }
    trozos.push(m[1]);
    pos = patron.lastIndex;
  }
  return trozos;
}

const FUNCIONES = {
  techo: (x) => Math.ceil(x),
  suelo: (x) => Math.floor(x),
  min: (...xs) => Math.min(...xs),
  max: (...xs) => Math.max(...xs),
};

/** Calcula una fórmula con los valores dados. Devuelve un número o un booleano. */
export function calcular(formula, valores) {
  const t = trocear(String(formula));
  let i = 0;
  const mira = () => t[i];
  const toma = (esperado) => {
    if (esperado !== undefined && t[i] !== esperado) throw new Error(`En «${formula}» esperaba «${esperado}» y hay «${t[i]}»`);
    return t[i++];
  };
  const primario = () => {
    const x = toma();
    if (x === undefined) throw new Error(`La fórmula «${formula}» está incompleta`);
    if (/^\d+$/.test(x)) return Number(x);
    if (x === '(') { const valor = disyuncion(); toma(')'); return valor; }
    if (x === '-') return -primario();
    if (mira() === '(') {
      if (!FUNCIONES[x]) throw new Error(`En «${formula}» no conozco la función «${x}»`);
      toma('(');
      const argumentos = [disyuncion()];
      while (mira() === ',') { toma(','); argumentos.push(disyuncion()); }
      toma(')');
      return FUNCIONES[x](...argumentos);
    }
    if (!(x in valores)) throw new Error(`En «${formula}» no conozco «${x}»`);
    return valores[x];
  };
  const producto = () => {
    let valor = primario();
    while (['*', '/', '%'].includes(mira())) {
      const op = toma();
      const otro = primario();
      valor = op === '*' ? valor * otro : op === '/' ? valor / otro : valor % otro;
    }
    return valor;
  };
  const suma = () => {
    let valor = producto();
    while (['+', '-'].includes(mira())) {
      const op = toma();
      const otro = producto();
      valor = op === '+' ? valor + otro : valor - otro;
    }
    return valor;
  };
  const comparacion = () => {
    const a = suma();
    if (['==', '!=', '<=', '>=', '<', '>'].includes(mira())) {
      const op = toma();
      const c = suma();
      return op === '==' ? a === c : op === '!=' ? a !== c : op === '<=' ? a <= c : op === '>=' ? a >= c : op === '<' ? a < c : a > c;
    }
    return a;
  };
  const conjuncion = () => {
    let valor = comparacion();
    while (mira() === '&&') { toma(); const otro = comparacion(); valor = Boolean(valor) && Boolean(otro); }
    return valor;
  };
  function disyuncion() {
    let valor = conjuncion();
    while (mira() === '||') { toma(); const otro = conjuncion(); valor = Boolean(valor) || Boolean(otro); }
    return valor;
  }
  const resultado = disyuncion();
  if (i < t.length) throw new Error(`Sobra «${t.slice(i).join(' ')}» en la fórmula «${formula}»`);
  return resultado;
}

// ───────────────────────── Textos ─────────────────────────

/** Escribe un número como en el juego: «2 340», con un espacio que no se parte. */
export const escribirNumero = (n) => (n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, '0')}` : String(n));

/** Rellena los {huecos} de un texto. */
export function rellenar(texto, valores) {
  return texto.replace(/\{(\w+)\}/g, (todo, nombre) => (nombre in valores ? escribirNumero(valores[nombre]) : todo));
}

export const huecosDe = (texto) => [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

export const esEnteroPositivo = (x) => Number.isInteger(x) && x >= 1;
// ───────────────────────── Fabricar un caso ─────────────────────────

export const esDerivado = (hueco) => typeof hueco.formula === 'string';

export function sacarValor(rango, azar) {
  if (Array.isArray(rango.valores)) return azar.elegir(rango.valores);
  const paso = rango.paso || 1;
  const pasos = Math.floor((rango.max - rango.min) / paso);
  return rango.min + paso * azar.entero(0, pasos);
}

/** Los huecos que se ven en el texto (enunciado, frase del dato que sobra y pregunta), en orden de lectura. */
export function huecosVisibles(plantilla, conSobrante) {
  const textos = [...plantilla.enunciado];
  if (conSobrante && plantilla.sobrante?.donde === 'texto') textos.push(plantilla.sobrante.frase);
  textos.push(plantilla.pregunta);
  return textos.flatMap(huecosDe);
}

function operacionesConDosDatos(x, y) {
  const mayor = Math.max(x, y);
  const menor = Math.min(x, y);
  const lista = [x + y, mayor - menor, x * y];
  if (mayor % menor === 0) lista.push(mayor / menor);
  return lista;
}

/**
 * Motivo por el que un caso se descarta y se vuelve a sacar, o null si vale.
 * Son las reglas que también tiene que cumplir el generador del juego.
 */
export function motivoDeDescarte(plantilla, valores, respuesta, conSobrante) {
  for (const restriccion of plantilla.restricciones || []) {
    if (calcular(restriccion, valores) !== true) return `no cumple «${restriccion}»`;
  }
  const { principal, segunda } = respuesta;
  if (!esEnteroPositivo(principal)) return 'la respuesta no es un entero positivo';
  if (segunda !== null && !esEnteroPositivo(segunda)) return 'lo que sobra no es un entero positivo';
  const visibles = huecosVisibles(plantilla, conSobrante).map((nombre) => valores[nombre]);
  if (new Set(visibles).size !== visibles.length) return 'hay dos datos iguales';
  if (visibles.includes(principal)) return 'la respuesta es uno de los datos';
  const datosDelProblema = huecosVisibles(plantilla, false).map((nombre) => valores[nombre]);
  if (plantilla.pasos === 1 && datosDelProblema.length === 2) {
    const [x, y] = datosDelProblema;
    const coincidencias = operacionesConDosDatos(x, y).filter((valor) => valor === principal).length;
    const esperadas = plantilla.interpretacion === 'llenas-y-sobran' || (plantilla.interpretacion === 'hacen-falta' && Math.max(x, y) % Math.min(x, y) !== 0) ? 0 : 1;
    if (coincidencias !== esperadas) return 'otra operación da la misma respuesta';
  }
  if (conSobrante && plantilla.sobrante?.donde === 'texto') {
    const s = valores.s;
    for (const dato of datosDelProblema) {
      if (operacionesConDosDatos(dato, s).includes(principal)) return 'el dato que sobra, con otro dato, da la respuesta';
    }
  }
  if (plantilla.sobrante?.donde === 'dibujo') {
    const numerosDelCartel = (plantilla.sobrante.cartel.match(/\d+/g) || []).map(Number);
    if (numerosDelCartel.includes(principal)) return 'la respuesta coincide con un número del cartel';
  }
  return null;
}

/** Calcula la respuesta de una plantilla con unos valores: { principal, segunda, intermedia }. */
export function responder(plantilla, valores) {
  const conocidos = { ...valores };
  let intermedia = null;
  if (plantilla.respuesta.intermedia) {
    intermedia = calcular(plantilla.respuesta.intermedia, conocidos);
    conocidos.m = intermedia;
  }
  const principal = calcular(plantilla.respuesta.formula, conocidos);
  const segunda = plantilla.respuesta.segunda ? calcular(plantilla.respuesta.segunda.formula, conocidos) : null;
  return { principal, segunda, intermedia };
}

/**
 * Fabrica un caso de una plantilla en un escalón de tamaño. Devuelve
 * { valores, respuesta, texto: { enunciado, pregunta }, intentos } o lanza un error si no lo consigue.
 */
export function fabricarCaso(plantilla, escalon, azar, { conSobrante = false } = {}) {
  for (let intento = 1; intento <= INTENTOS_POR_CASO; intento++) {
    const valores = {};
    for (const [nombre, hueco] of Object.entries(plantilla.huecos)) {
      valores[nombre] = esDerivado(hueco) ? calcular(hueco.formula, valores) : sacarValor(hueco[escalon], azar);
    }
    if (conSobrante && plantilla.sobrante?.donde === 'texto') valores.s = sacarValor(plantilla.sobrante.hueco[escalon], azar);
    const respuesta = responder(plantilla, valores);
    if (motivoDeDescarte(plantilla, valores, respuesta, conSobrante)) continue;
    const frases = [...plantilla.enunciado];
    if (conSobrante && plantilla.sobrante?.donde === 'texto') frases.push(plantilla.sobrante.frase);
    return {
      valores,
      respuesta,
      intentos: intento,
      texto: { enunciado: frases.map((f) => rellenar(f, valores)), pregunta: rellenar(plantilla.pregunta, valores) },
    };
  }
  throw new Error(`No sale ningún caso válido en ${INTENTOS_POR_CASO} intentos`);
}
