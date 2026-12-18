import { medirToldo, capaDeToldo } from './toldos.js';
import { crearAzar, semillaDe } from '../nucleo/azar.js';

const local = JSON.parse(document.querySelector('#sin-red')?.textContent || 'null');
export const datosLocales = local?.datos;
const nuevas = /^(puesto-provisional|andamio|hoja-(?!delegados)|lamina-barrio|mostrador-|portada|apoyo-|tachon-)|-n2$/;
export const dibujo = id => local ? local.imagenes[id] :
  (/^(mercado|deporte|centro|estacion|feria|finca)$/.test(id) ? 'juego/zonas/' : nuevas.test(id) ? 'juego/arte/' : 'arte/') + id + '.webp';

const img = (id, clase = '') => `<img alt="" class="${clase}" src="${dibujo(id)}">`;
const recortes = {
  cancela: 'pequenas-1', fuente: 'pequenas-2', porche: 'pequenas-3',
  quiosco: 'pequenas-4', petanca: 'pequenas-5', templete: 'pequenas-6',
  albero: 'del-patio-1', naranjos: 'del-patio-2', 'pista-pintada': 'del-patio-3',
  'reloj-de-la-fachada': 'del-patio-4', persianas: 'del-patio-5',
};
const adornos = { naranjo: 1, banco: 2, farola: 3, buzon: 4 };
const puestos = ['panaderia','papeleria'];
const colores = {
  Albero: '', Teja: '#D05F45', Naranja: '#F08A24', Verde: '#356B3B', Añil: '#2F4B8F', Morado: '#6A3FA0',
};
const medidos = new Map();

export function portada(continuar, btn) {
  return img('lamina-barrio-dormido', 'barrio') + `<div class="letrero">
    ${img('portada','azulejo')}
    <div class="bienvenida">
      <h2 id="titulo">Matemópolis</h2>
      <p>El cole y su barrio</p>
      ${btn('entrar', continuar ? 'Continuar partida' : 'Empezar', 'principal')}
    </div>
    ${img('hoja-centimo-1','gato')}
  </div>${datosLocales ? '' : btn('aula','Entrar al aula','acceso')}`;
}

export function nivelDe(p, datos, id) {
  const mejoras = datos.mejoras.lista;
  const mejora = id === 'cole' ? 'cole-2' : mejoras.find(m => m.lugar === id)?.id;
  const hecho = p.hechas.includes(mejora) && !p.por_inaugurar.includes(mejora);
  return (id === 'cole' ? 'colegio' : id) + (hecho ? '-n2' : '-n1');
}

export function pieza(id, datos) {
  if (recortes[id]) return 'hoja-obras-' + recortes[id];
  if (adornos[id]) return 'hoja-adornos-' + adornos[id];
  if (id === 'solar') return pieza('quiosco', datos);
  const mejora = datos.mejoras.lista.find(m => m.id === id);
  return mejora ? mejora.lugar + '-n2' : 'colegio-n2';
}

export function decorado(p, datos, cantidad, avatar) {
  const tiene = id => p.hechas.includes(id) && !p.por_inaugurar.includes(id);
  const parte = (id, x, y, ancho, alto, clase = '') =>
    `<img alt="" class="detalle ${clase}" style="left:${x}%;top:${y}%;width:${ancho}%;height:${alto}%" src="${dibujo(id)}">`;
  const piezas = [
    ['albero', 22, 18, 10, 9], ['naranjos', 13, 16, 8, 11], ['pista-pintada', 72, 17.7, 12, 10],
    ['cancela', 45, 33, 7, 9], ['porche', 53, 27, 9, 10], ['fuente', 3, 54, 6, 12],
    ['reloj-de-la-fachada', 45.4, 24.4, 3.2, 5], ['persianas', 52.3, 21.3, 3, 5],
  ];
  const cosas = piezas.filter(([id]) => tiene(id)).map(([id,...zona]) => parte(pieza(id, datos), ...zona));
  if (tiene('solar')) cosas.push(parte(pieza(p.pieza_del_solar, datos), 58, 72, 14, 23));
  if (p.obras.some(o => o.id === 'solar')) cosas.push(parte('andamio', 57.5, 73, 15, 22));
  cosas.push(parte('fruteria-dormida', 72.6, 74, 15, 22.5, 'gris'));
  cosas.push(parte('hoja-centimo-' + (p.obras.length ? 2 : cantidad === 1 ? 1 : 3), 88, 79, 7, 12, 'centimo'));
  cosas.push(parte(pieza('buzon', datos), 6, 76, 5, 13));
  if (p.adornos.naranjo) cosas.push(parte(pieza('naranjo',datos), 89, 46, 9, 20));
  if (p.adornos.banco) cosas.push(parte(pieza('banco',datos), 48, 65, 8, 9));
  if (p.adornos.farola) cosas.push(parte(pieza('farola',datos), 11, 61, 5, 17));
  for (let i = 0; i < cantidad; i++) {
    const n = (i + p.jornadas_jugadas - 1) % 6 + 1;
    cosas.push(parte('hoja-poblacion-' + n, 12 + i * 14, 49, 7, 15, 'vecino v'+i));
  }
  cosas.push(parte('hoja-delegados-' + (avatar || (p.jornadas_jugadas - 1) % 6 + 1), 82, 49, 7, 16));
  return cosas.join('');
}

export function fachada(p, datos, id, fijo) {
  const actual = id === 'cole' || !fijo ? nivelDe(p, datos, id) : fijo;
  const trabajando = p.obras.some(o => o.id === id || (id === 'cole' && o.id.startsWith('cole-')) ||
    datos.mejoras.lista.some(m => m.id === o.id && m.lugar === id));
  return `<div class="edificio" data-edificio="${id}" data-imagen="${actual}">
    ${img(actual, 'base')}
    ${trabajando ? img('andamio', 'andamio') : ''}
  </div>`;
}

export function alPintar(s, datos, inauguracion) {
  const p = s.partida;
  const mejora = datos.mejoras.lista.find(m => m.id === inauguracion);
  const origen = mejora?.lugar || (inauguracion?.startsWith('cole-') ? 'cole' : inauguracion);
  for (const edificio of document.querySelectorAll('[data-edificio]')) {
    const { edificio: id, imagen } = edificio.dataset;
    const base = edificio.querySelector('.base');
    if (id === origen) {
      const gris = base.cloneNode();
      gris.className = 'anterior';
      edificio.prepend(gris);
      edificio.classList.add('estreno');
      const [x,y] = {panaderia:[50,70],papeleria:[51,70],aula:[69,65],huerto:[70,73],cole:[53,63]}[id] || [60,69];
      edificio.style.setProperty('--puerta', x + '% ' + y + '%');
      setTimeout(() => gris.remove(), 1100);
    }
    const tono = colores[s.toldo];
    if (!puestos.includes(id) || !tono) continue;
    if (!medidos.has(imagen)) medidos.set(imagen, base.decode().then(() => medirToldo(base)).catch(() => null));
    medidos.get(imagen).then(medida => {
      if (medida && edificio.isConnected) base.after(capaDeToldo(medida, tono));
    });
  }
  if (inauguracion) confeti(document.querySelector('#mapa'));
}

export function confeti(contenedor) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tonos = ['#d75b45','#e9ae22','#289568','#33579b'];
  for (let i = 0; i < 32; i++) {
    const papel = document.createElement('i');
    papel.className = 'confeti';
    papel.style.left = (i * 37 % 98) + '%';
    papel.style.background = tonos[i % tonos.length];
    papel.style.animationDelay = (i % 7) * 47 + 'ms';
    contenedor.append(papel);
    setTimeout(() => papel.remove(), 2100);
  }
}

export function personalizar(s, datos, btn) {
  const p = s.partida;
  const muestras = Object.entries(colores).map(([k, color]) =>
    `<button data-accion="color-${k}" aria-pressed="${(s.toldo || 'Albero') === k}">
      <i style="background:${color || '#e3a93c'}"></i>${k}</button>`).join('');
  return `<h3>Color de los toldos</h3><div class="muestras">${muestras}</div>
    <h3>Adornos · ${p.ladrillos} ladrillos</h3>
    ${datos.adornos.lista.map(({id, precio, nombre}) => {
      const puesto = p.adornos[id] > 0;
      const falta = Math.max(0,precio - p.ladrillos);
      const texto = img(pieza(id,datos)) + nombre + (puesto ? ' · Ya colocado' : falta ? ' · Faltan ' + falta : ' · ' + precio + ' ladrillos');
      return puesto || falta ? `<div class="articulo">${texto}</div>` : btn('adorno-' + id, texto, 'articulo secundario');
    }).join('')}`;
}

const clientes = ['Doña Angustias','Las mellizas Vega','Don Evaristo','El entrenador Quique','Nora','Don Fermín'];
export function mostrador(s, indice) {
  const t = s.tarea;
  const ayuda = !t.resuelta && (t.ayuda || t.fallos);
  const cliente = (s.serie + indice - 1) % clientes.length;
  const gestos = {
    panaderia: ['rafa-bandeja','rafa-duda','rafa-brazos'],
    papeleria: ['yoli-etiqueta','yoli-caja','yoli-satisfecha'],
    conserjeria: ['reme-jarras','reme-lapiz','reme-farol'],
    huerto: ['reme-lapiz','reme-jarras','reme-farol'],
    aula: ['dire-llavero','apoyo-barra','dire-aplauso'],
    tablon: ['hoja-vecinos-con-mania-' + (cliente+1),'apoyo-recta','dire-aplauso'],
  };
  const personaje = (gestos[t.lugar] || ['apoyo-barra','apoyo-recta','apoyo-carrito'])[t.resuelta ? 2 : ayuda ? 1 : 0];
  const tienda = puestos.includes(t.lugar);
  const pedido = t.lugar === 'tablon';
  const provisional = tienda && (!s.partida.hechas.includes(t.lugar) || s.partida.por_inaugurar.includes(t.lugar));
  const fondo = tienda && !provisional ? img('mostrador-' + t.lugar, 'fondo') : '';
  return `<div class="escena">${fondo}${provisional ? img('puesto-provisional','puesto') : ''}
    ${img(personaje,'persona')}
    ${pedido ? '<small>' + clientes[cliente] + '</small>' : ''}
  </div>`;
}

// Desafío opcional, sin modificar la economía ni la dificultad de las actividades.
export function reto(s) {
  const azar = crearAzar(semillaDe(s.semilla, 'tachon', s.retos || 0));
  const a = azar.entero(2, 5 + s.nivel);
  const b = azar.entero(2, 6 + s.nivel);
  const real = a * b;
  const propuesta = real + azar.elegir([0, 0, -a, b]);
  return { cuenta: a + ' × ' + b, real, propuesta };
}

export function tachon(s, respuesta, btn) {
  const { cuenta, real, propuesta } = reto(s);
  const bien = (respuesta === 'si') === (real === propuesta);
  if (!respuesta) return img('tachon-papel','retrato') +
    `<p>Tachón dice que ha hecho bien la cuenta. ¿Tiene razón?</p><h3>${cuenta} = ${propuesta}</h3>
     <div class="fila">${btn('reto-si','Sí, es correcta','principal')}${btn('reto-no','No, hay un error')}</div>`;
  return img(bien ? 'tachon-corbata' : 'tachon-reloj','retrato') +
    `<h3>${bien ? '¡Buen ojo!' : 'Vamos a comprobarlo'}</h3><p>${cuenta} = ${real}</p>
    <p>Tachón escribió ${propuesta}. ${real === propuesta ? 'Esta vez acertó.' : '¡Se equivocó!'}</p>` + btn('reto','Otra cuenta','principal');
}
