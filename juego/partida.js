// Partida libre. La sesión experimental del piloto tiene su propio hilo y guardado.
import { cobrarCiudad } from './ciudad.js';
import { apuntar, analizar, escalon } from './libreta.js';
import * as eco from '../sim/economia.js';
import { crearAzar, semillaDe } from '../nucleo/azar.js';
import { fabricarCaso } from '../actividades/problemas.js';
import * as calculo from '../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js';
import * as tablas from '../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js';
import * as tablasAltas from '../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js';
import * as reparto from '../actividades/generadores/division/repartir-en-cajas-con-resto.js';
import * as filas from '../actividades/generadores/multiplicacion/filas-por-columnas.js';

export const talleres = {
  calculo: ['Sumas y restas', calculo, 'obra'],
  tablas: ['Tablas del 2, 5 y 10', tablas, 'panaderia'],
  tablasAltas: ['Tablas del 3, 4 y 6', tablasAltas, 'papeleria'],
  reparto: ['Repartos', reparto, 'papeleria'],
  filas: ['Filas y columnas', filas, 'huerto'],
  problemas: ['Problemas del tablón'],
};
const turnos = {
  conserjeria: ['calculo'], panaderia: ['tablas', 'reparto', 'tablas'],
  papeleria: ['tablasAltas', 'reparto', 'tablasAltas'], aula: ['calculo', 'tablas', 'tablasAltas'],
  huerto: ['filas'], tablon: ['problemas'],
};

// El calendario escolar se sustituye por un hito de la propia partida.
export const semana = p => p.hechas.length > 1 ? 3 : 1;
export const completada = (p, datos) => !p.por_inaugurar.length && datos.lugares.lista.every(l => p.hechas.includes(l.id));

export function nueva(datos, semilla) {
  const { partida } = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 1 });
  return { version: 1, semilla, serie: 0, nivel: 1, medallas: 0, partida, tarea: null };
}

export function amanecer(s, datos) {
  const fin = eco.tocarElTimbre(s.partida).partida;
  const inicio = eco.abrirJornada(fin, datos, { semana: semana(fin) }).partida;
  s.partida = eco.recogerCajaDeLaNoche(inicio, datos).partida;
  return inicio.jornada.caja_de_la_noche;
}

function problema(plantilla, nivel, azar) {
  const { valores, respuesta, texto } = fabricarCaso(plantilla, 'e' + nivel, azar);
  const r = plantilla.respuesta;
  const n = {'problema-con-el-dato-escondido':51,'problema-de-repartir-y-agrupar':47,
    'problema-de-dos-pasos-guiado':49}[plantilla.destrezas?.despues] ?? 46;
  const campos = [[r.unidad, respuesta.principal]];
  if (r.segunda) campos.push([r.segunda.unidad + ' que sobran', respuesta.segunda]);
  const numeros = { ...valores, m: respuesta.intermedia };
  const cuenta = f => f.replace(/[a-z]+/g, k => numeros[k] ?? k)
    .replace('*', '×').replace('/', '÷').replace('techo', 'redondea hacia arriba ').replace('suelo', 'parte entera de ');
  const pista = 'Prueba con ' + cuenta(r.intermedia || r.formula) + '.';
  const paso = r.intermedia ? cuenta(r.intermedia) + ' = ' + respuesta.intermedia + '. Después, ' : '';
  return { n, frase: texto.enunciado.join(' '), pregunta: texto.pregunta, campos, pista,
    prueba: paso + cuenta(r.formula) + ' = ' + respuesta.principal +
      (r.segunda ? '. Sobran ' + respuesta.segunda + '.' : '') };
}

function ejercicio(clave, nivel, semilla, plantillas, lugar) {
  if (clave === 'problemas') {
    const azar = crearAzar(semilla);
    return problema(azar.elegir(plantillas), nivel, azar);
  }
  const [, generador, sitio] = talleres[clave];
  const c = generador.generar({ semilla, escalon: nivel, lugar: clave === 'reparto' && lugar === 'panaderia' ? lugar : sitio });
  const campos = c.responder.casillas.map(({ id, unidad }) => [
    id === 'filas' ? 'Filas' : id === 'sobran' ? unidad + ' que sobran' : unidad || 'Resultado', c.solucion[id],
  ]);
  const matriz = clave === 'filas' && c.dibujo ?
    { filas: c.datos.filas, columnas: c.datos.porFila, tapadas: nivel === 3 } : null;
  return { matriz, frase: c.texto.situacion.join(' '), pregunta: c.texto.pregunta, campos, pista: c.pista, prueba: c.comprobacion };
}

export function empezar(s, lugar, plantillas) {
  if (s.tarea) return;
  const tipo = talleres[lugar] ? 'taller' : lugar === 'tablon' ? 'pedido' : 'turno';
  const claves = turnos[lugar] || [lugar];
  const lista = [];
  s.serie++;
  for (let i = 0; i < (tipo === 'pedido' ? 1 : 3); i++) {
    for (let intento = 0; intento < 20; intento++) {
      const semilla = semillaDe(s.semilla, s.serie, i, intento);
      const clave = claves[i % claves.length];
      const n = {calculo:15, tablas:25, tablasAltas:26, reparto:33, filas:24, problemas:46}[clave];
      const nivel = escalon(s,n);
      const e = {n, nivel, ...ejercicio(clave, nivel, semilla, plantillas, lugar)};
      if (intento < 19 && lista.some(x => x.frase === e.frase && x.pregunta === e.pregunta)) continue;
      lista.push(e);
      break;
    }
  }
  s.tarea = { tipo, lugar, lista, resultados: [], fallos: 0, ayuda: false };
}

export function comprobar(s, datos, valores) {
  const t = s.tarea;
  if (!t || t.resuelta) return;
  const ejercicio = t.lista[t.resultados.length];
  if (!ejercicio.campos.every(([, n], i) => valores[i] === n)) {
    t.error ??= analizar(ejercicio,valores);
    t.fallos++;
    return;
  }
  const primera = !t.fallos && !t.ayuda;
  if (t.orden?.repetir==null) {
    apuntar(s,t,ejercicio,primera);
    if (s.barrio) s.barrio.libros++;
  }
  t.resultados.push(primera ? 'primera' : 'corregido');
  t.resuelta = true;
  t.chispas = 0;
  if (t.tipo === 'ciudad') {
    t.premio = cobrarCiudad(s,datos);
    return;
  }
  if (primera && t.tipo !== 'taller') {
    t.chispas = eco.chispasPorAcierto(datos, t.tipo, t.lista.length);
    s.partida = eco.darChispas(s.partida, datos, t.chispas).partida;
  }
  if (t.resultados.length !== t.lista.length) return;
  if (t.tipo === 'taller') {
    s.medallas++;
  } else {
    const cobrar = t.tipo === 'pedido' ? eco.cobrarPedido : eco.cobrarTurno;
    const caja = cobrar(s.partida, datos, t);
    t.paga = caja.partida.ladrillos - s.partida.ladrillos;
    t.hucha = caja.partida.hucha - s.partida.hucha;
    s.partida = caja.partida;
  }
}

export function siguiente(s) {
  const t = s.tarea;
  if (!t?.resuelta) return;
  if (t.resultados.length === t.lista.length) s.tarea = null;
  else Object.assign(t, { resuelta: false, ayuda: false, fallos: 0, error:null });
}

// Tras el título se puede seguir jugando con el catálogo de la primera calle.
export function construir(s, datos, id, pieza) {
  const p = s.partida;
  if (p.jornada.timbre || p.por_inaugurar.length) return false;
  const catalogo = eco.obraDelCatalogo(datos, id);
  const lugar = catalogo.tipo === 'lugar';
  if (!lugar && !completada(p, datos)) return false;
  const compra = eco.comprar(p, datos, id, lugar ? semana(p) : 12, { usar_farol: true, pieza });
  if (compra.ok) s.partida = compra.partida;
  return compra.ok;
}
