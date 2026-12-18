import { preparar } from './ciudad.js';
import { cargar, perfil } from './libreta.js';
import { paseo, rutas, material, luz, letrero } from './paseo.js';
import { sesion, aula, guardarAula, cerrarDocente } from './aula.js';
import { sonido, ambiente } from './ambiente.js';
import * as eco from '../sim/economia.js';
import { obras, tituloObra } from './obras.js';
import { construir, nueva, empezar, comprobar, siguiente, completada, talleres, amanecer, semana } from './partida.js';

import { dibujo, datosLocales, portada, nivelDe, pieza, decorado, fachada, alPintar, confeti, personalizar, mostrador, tachon } from './escenas.js';

const $ = selector => document.querySelector(selector);
const dialogo = $('dialog');
let inauguracion, altoAlbum = 0;
const clave = 'matemopolis-libre-v1';
let s, datos, arte, plantillas, seleccionado, ultimoTexto, bloqueada = false;
const crear = () => nueva(datos, crypto.getRandomValues(new Uint32Array(1))[0]);

function guardar() {
  if (bloqueada) return;
  if (sesion) return guardarAula(s);
  try {
    if (localStorage.getItem(clave) !== ultimoTexto) {
      bloqueada = true;
      $('#aviso').textContent = 'La partida ha cambiado en otra pestaña. Recarga para seguir con esa partida.';
      document.querySelectorAll('button,input,select').forEach(b => b.disabled = true);
      dialogo.close();
      return;
    }
    const texto = JSON.stringify(s);
    localStorage.setItem(clave, texto);
    ultimoTexto = texto;
    $('#guardado').textContent = '✓ Guardado en este navegador';
  } catch {
    $('#aviso').textContent = 'No se puede guardar. Si cierras la página perderás los últimos cambios.';
  }
}

const dibujos = {
  Ladrillos: '<path fill="#f58956" stroke="#813e2e" d="M2 10 18 4l12 6-16 7z"/><path fill="#d35336" stroke="#813e2e" d="M2 10v11l12 7V17z"/><path fill="#ee7145" stroke="#813e2e" d="M14 17v11l16-7V10z"/><path stroke="#ffd19f" d="m6 11 14-5m-8 8 14-5"/>',
  Farol: '<path fill="#ffda54" stroke="#b37c1e" d="M18 1 4 19h10l-2 12 16-20H18Z"/>',
  Vecinos: '<circle cx="21" cy="12" r="6" fill="#ffbd79"/><path fill="#ee8756" d="M12 27v-3a9 7 0 0 1 18 0v3Z"/><circle cx="11" cy="10" r="7" fill="#ffdda6"/><path fill="#76daba" d="M1 28v-4a10 7 0 0 1 20 0v4Z"/>',
};
const icono = nombre => '<svg aria-hidden="true" viewBox="0 0 32 32">' + dibujos[nombre] + '</svg>';
const btn = (accion, texto, clase = 'secundario') => `<button class="${clase}" data-accion="${accion}">${texto}</button>`;
const imagen = id => `<img class="retrato" src="${dibujo(id)}" alt="">`;
const rotulo = texto => `<div class="etiqueta">${texto}</div>`;
const nombre = id => tituloObra(datos, id);
const esLugar = id => eco.obraDelCatalogo(datos, id).tipo === 'lugar';
const abiertos = p => p.hechas.filter(id => esLugar(id) && !p.por_inaugurar.includes(id));
const tiempo = seg => Math.floor(Math.ceil(seg) / 60) + ':' + String(Math.ceil(seg) % 60).padStart(2, '0');
const ayudaTurno = id => btn('jugar-' + id, 'Atender un turno', 'principal');

// Posiciones de las bases sobre la lámina de cartulina, en porcentaje.
const solares = [
  ['taller', 'Talleres', 12, 21, 'talleres-de-tarde'],
  ['aula', 'Aula', 27.3, 21],
  ['cole', 'Colegio', 50, 12.5, 'colegio-n1'],
  ['conserjeria', 'Conserjería', 72.5, 21],
  ['huerto', 'Huerto', 87.8, 21],
  ['panaderia', 'Panadería', 19.6, 74],
  ['papeleria', 'Papelería', 34.7, 74],
  ['tablon', 'Tablón', 50, 74, 'tablon-de-la-plaza'],
];

function solar([id, titulo, x, y, arte]) {
  const p = s.partida;
  if (!arte) {
    const pos = solares.filter(a=>!a[4])[s.barrio.puestos.indexOf(id)];
    if (pos) [, , x, y] = pos;
  }
  const clase = id === 'cole' ? 'cole' : arte ? '' : p.por_inaugurar.includes(id) ? 'listo' :
    p.hechas.includes(id) ? 'abierto' : p.obras.some(o => o.id === id) ? 'obra' : 'cerrado';
  const detalle = clase === 'listo' ? ' ✦' : clase === 'obra' ? ' ◷' : clase === 'cerrado' ?
    ` <b class="precio">· ${eco.obraDelCatalogo(datos, id).precio}</b>` : '';
  return `<button class="solar ${clase} ${id === seleccionado ? 'elegido' : ''}"
    style="left:${x - (clase === 'cole' ? 15.5 : 7.5)}%;top:${y}%" data-accion="${arte ? id : 'ver-' + id}">
    ${fachada(p, datos, id, arte)}<span>${letrero(s,id,titulo)}${detalle}</span></button>`;
}

function panel() {
  const p = s.partida;
  const id = seleccionado;
  const dia = rotulo('Día ' + p.jornadas_jugadas + (s.manual?' · Nivel '+s.nivel:' · Adaptativo'));
  const lista = p.por_inaugurar[0];
  if (lista) return imagen('dire-cinta') + rotulo('¡Obra terminada!') + '<h3>' + nombre(lista) + '</h3><p>Ya puedes abrir las puertas y recibir a los vecinos.</p>' + btn('abrir', 'Cortar la cinta', 'principal');
  if (p.jornada.timbre) return imagen('reme-jarras') + '<h3>¡Ha sonado el timbre!</h3><p>Reme adelantará las obras durante la noche. Mañana recogerás la caja de tus tiendas.</p>' + btn('noche', 'Empezar otro día', 'principal');
  if (completada(p, datos) && !id && p.obras.length) {
    const obra = p.obras.find(o => o.id === eco.obraDeLaFranja(p));
    return imagen(pieza(obra.id === 'solar' ? p.pieza_del_solar : obra.id, datos)) + rotulo('Obra con chispas') + '<h3>' + nombre(obra.id) + '</h3><b id="reloj">' + tiempo(obra.restante_seg) + '</b>' +
      '<progress max="' + obra.total_seg + '" value="' + (obra.total_seg - obra.restante_seg) + '"></progress>' +
      btn('cole','Obras del colegio','principal') + btn('turno','Echar una mano');
  }
  if (id) {
    const obra = p.obras.find(o => o.id === id);
    let cuerpo = imagen(nivelDe(p, datos, id)) + dia + '<h3>' + nombre(id) + '</h3>';
    if (obra) {
      cuerpo += `<p>Faltan <b id="reloj">${tiempo(obra.restante_seg)}</b> min de obra.</p><progress max="${obra.total_seg}" value="${obra.total_seg - obra.restante_seg}"></progress><p>¡Ayuda con las cuentas! Cada acierto a la primera quita 3 minutos.</p>` + ayudaTurno(id);
    } else if (p.hechas.includes(id)) {
      cuerpo += '<p>Resuelve tres cuentas para ganar ladrillos y chispas.</p>' + ayudaTurno(id);
    } else {
      const permiso = eco.puedeComprar(p, datos, id, semana(p));
      const ficha = eco.obraDelCatalogo(datos, id);
      cuerpo += `<p>${ficha.precio} ladrillos · ${eco.minutosDeObra(p, datos, id)} min</p>`;
      if (permiso.ok) cuerpo += btn('comprar-' + id, 'Empezar la obra', 'principal');
      else cuerpo += '<p>' + (permiso.faltan ? 'Te faltan ' + permiso.faltan + ' ladrillos.' : permiso.motivo === 'sin-cuadrilla' ? 'Termina primero la obra en marcha.' : 'Primero abre una tienda.') + '</p>' + btn('turno', 'Echar una mano', 'principal');
    }
    return cuerpo + btn('mapa', 'Volver al barrio');
  }
  if (completada(p, datos)) return imagen('dire-aplauso') + rotulo('Título conseguido') + '<h3>¡La calle está despierta!</h3><p>Despertador de la calle del Colegio</p>' + btn('cole', 'Mejorar el colegio', 'principal') + btn('taller', 'Ganar medallas');
  if (!p.primera_tienda && p.ladrillos >= datos.lugares.lista.find(l => l.id === 'panaderia').precio) return imagen('reme-jarras') + dia + '<h3>¡Elige tu primera tienda!</h3><p>La primera cuesta 50 ladrillos y tarda 2 minutos. Puedes acelerar la obra haciendo cuentas.</p>' +
    btn('comprar-panaderia', 'Abrir panadería', 'principal') + btn('comprar-papeleria', 'Abrir papelería', 'principal');
  if (p.obras.length) return imagen('reme-farol') + dia + '<h3>Obra en marcha</h3>' + btn('ver-' + p.obras[0].id, nombre(p.obras[0].id), 'principal') + ayudaTurno(p.obras[0].id);
  const pendientes = eco.obrasDisponibles(p, datos, semana(p)).filter(o => o.tipo === 'lugar');
  return dia + '<h3>¿Qué abrimos ahora?</h3><p>Elige una obra o gana más ladrillos en un turno.</p>' +
    pendientes.map(o => btn('ver-' + o.id, o.nombre + ' · ' + o.precio, p.ladrillos >= o.precio ? 'principal' : 'secundario')).join('') + btn('turno', 'Echar una mano');
}

function pintar() {
  const p = s.partida;
  preparar(s);
  perfil(s,sesion?.curso,!sesion);
  const anteriores = [...document.querySelectorAll('.dato b')].map(b => b.textContent);
  $('#recursos').innerHTML = [['Ladrillos', p.ladrillos], ['Farol', p.chispas_farol + '/' + datos.farol.capacidad], ['Vecinos', eco.poblacion(p, datos)]]
    .map(([k,v]) => `<span class="dato" aria-label="${v} ${k}">${icono(k)}<b>${v}</b><small>${k}</small></span>`).join('');
  document.querySelectorAll('.dato b').forEach((b, i) => {
    if (anteriores[i] && b.textContent !== anteriores[i]) b.classList.add('cambio');
  });
  const n = abiertos(p).length;
  $('#progreso').innerHTML = `<span class="puntos">${'<i class="ok"></i>'.repeat(n)}${'<i></i>'.repeat(5 - n)}</span>${n} de 5 abiertos`;
  $('#mapa').innerHTML = solares.map(solar).join('') + decorado(p, datos, n, s.barrio.avatar);
  rutas(s,sesion);
  ambiente(s);
  alPintar(s, datos, inauguracion);
  inauguracion = null;
  const lateral = $('#panel');
  const contenido = panel();
  if (lateral.innerHTML !== contenido) lateral.innerHTML = contenido;
  guardar();
}

function mostrar(titulo, contenido, cerrar = true) {
  dialogo.className = '';
  dialogo.innerHTML = `<div class="pila"><h2 id="titulo">${titulo}</h2>${contenido}${cerrar ? btn('cerrar', 'Volver al barrio') : ''}</div>`;
  if (!dialogo.open) dialogo.showModal();
  (dialogo.querySelector('input[name=dato]') || dialogo.querySelector('input,button'))?.focus({ preventScroll: true });
  dialogo.scrollTop = 0;
}

function nivel() {
  return `<label>Dificultad <select id="nivel"><option value="0" ${!s.manual ? 'selected' : ''}>Adaptativa</option>${['Inicial','Media','Avanzada'].map((n,i) =>
    `<option value="${i+1}" ${s.manual && s.nivel === i+1 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
}

function huerto(matriz) {
  if (!matriz) return '';
  const fila = '<div>' + '<i></i>'.repeat(matriz.columnas) + '</div>';
  const resto = matriz.tapadas ? '<div class="tapada"></div>' : fila;
  return '<div class="filas" aria-hidden="true">' + fila + resto.repeat(matriz.filas - 1) + '</div>';
}

function tarea() {
  const t = s.tarea;
  const i = t.resultados.length - (t.resuelta ? 1 : 0);
  const e = t.lista[i];
  const titulo = t.tipo==='ciudad'?e.nombre:t.tipo === 'taller' ? talleres[t.lugar][0] : t.tipo === 'pedido' ? 'Pedido del tablón' : nombre(t.lugar);
  const ultima = i + 1 === t.lista.length;
  const resumen = (t.tipo==='ciudad'?'':mostrador(s, i)) + rotulo((t.tipo === 'taller' ? 'Taller' : 'Encargo') + ' · ' + (i + 1) + ' de ' + t.lista.length);
  const solucion = e.campos.map(([k,v]) => k + ' · ' + v).join(' / ');
  if (t.resuelta) {
    const premio = t.chispas ? ' +' + t.chispas + ' chispas' : '';
    const pago = t.tipo==='ciudad'?t.premio:t.tipo === 'taller' ? '¡Has ganado una medalla!' : '+' + t.paga + ' ladrillos' + (t.hucha ? ' · +' + t.hucha + ' en la hucha' : '');
    mostrar(titulo, resumen + '<h3>¡Correcto!' + premio + '</h3><p>' + solucion + '</p><p>' + e.prueba + '</p>' +
      (ultima ? '<b class="nota bien">' + pago + '</b>' : '') + btn('siguiente', ultima ? (t.orden?'Continuar':'Volver al barrio') : 'Siguiente', 'principal'), false);
    if (ultima && t.tipo === 'taller') confeti(dialogo);
    return;
  }
  const ayuda = t.ayuda || t.fallos ? '<div role="status" class="nota">' +
    (t.fallos ? 'Vuelve a intentarlo. ' : '') + e.pista +
    (t.fallos >= 2 ? '<br>' + e.prueba + '<br>' + solucion : '') + '</div>' : '';
  mostrar(titulo, resumen + `<form class="pila"><p>${e.frase}</p>${huerto(e.matriz)}${material(e)}<h3>${e.pregunta}</h3>
    <div class="fila">${e.campos.map(([k]) => `<label>${k}<input name="dato" inputmode="numeric" pattern="[0-9]+" required maxlength="6" autocomplete="off"></label>`).join('')}</div>
    ${ayuda}<button class="principal">Comprobar</button></form>` +
    (ayuda ? '' : btn('pista','Dame una pista')) + btn('salir','Dejar el ejercicio', ''), false);
}

dialogo.addEventListener('submit', ev => {
  ev.preventDefault();
  comprobar(s, datos, new FormData(ev.target).getAll('dato').map(Number));
  pintar();
  tarea();
});

dialogo.addEventListener('cancel', ev => {
  if (dialogo.classList.contains('cuaderno')) { cerrarDocente(); dialogo.innerHTML=''; return; }
  if (dialogo.classList.contains('portada')) { ev.preventDefault(); return actuar('entrar'); }
  if (dialogo.querySelector('.ampliacion')) { ev.preventDefault(); return actuar('album-volver'); }
  if (s.tarea) {
    ev.preventDefault();
    if (s.tarea.resuelta) actuar('siguiente');
    else actuar('salir');
  }
});

dialogo.addEventListener('change', ev => {
  if (ev.target.id === 'nivel') {
    s.manual = !!Number(ev.target.value);
    s.nivel = Number(ev.target.value)||1;
    pintar();
  }
});

function actuar(accion) {
  const p = s.partida;
  const [op, ...partes] = accion.split('-');
  const id = partes.join('-');
  if (op==='aula') {
    s.partida=eco.pararElReloj(s.partida);
    if (datosLocales) return mostrar('Aula','<p>Abre la versión del servidor para compartir el progreso de la clase. Tu libreta está disponible sin conexión.</p>'+btn('libreta','Mi libreta'));
    return aula(id,{mostrar,cambiar(partida,curso) {
      s=partida||crear();
      perfil(s,curso,false);
      s.entro=true;
      s.partida=eco.pararElReloj(s.partida);
      seleccionado=null;
      dialogo.close();
      dialogo.innerHTML='';
      $('[data-accion="aula"]').textContent='Mi aula · '+sesion.id;
      pintar();
      if (s.tarea) tarea();
    }});
  }
  if (paseo(op,id,{s,aula:sesion,mostrar,pintar,tarea,guardar})) return;
  const puedeMejorar = completada(p, datos) && !p.jornada.timbre;
  if (p.jornada.timbre && (op === 'tablon' || op === 'turno' || (op === 'jugar' && !talleres[id]))) {
    return mostrar('¡Ha sonado el timbre!', '<p>Empieza otro día para seguir ganando ladrillos.</p>' + btn('noche', 'Empezar otro día', 'principal'));
  }
  switch (op) {
    case 'sonido': return sonido(()=>s);
    case 'sumar': {
      const campo=$('input[name=dato]');
      const anterior=Number(campo.value);
      campo.value=Number(id)?anterior+Number(id):'';
      $('#suma').textContent=Number(id)?anterior+' + '+id+' = '+campo.value:'';
      return;
    }
    case 'portada':
      dialogo.className = 'portada';
      dialogo.innerHTML = portada(Boolean(s.entro || s.serie || p.primera_tienda), btn);
      if (!dialogo.open) dialogo.showModal();
      dialogo.querySelector('button').focus();
      s.partida = eco.pararElReloj(p);
      return;
    case 'entrar':
      dialogo.className = '';
      s.entro = true;
      document.querySelector('main').classList.add('entrada');
      setTimeout(() => document.querySelector('main').classList.remove('entrada'), 850);
      break;
    case 'reto': {
      const texto = tachon(s, id, btn);
      if (id) {
        s.retos = (s.retos || 0) + 1;
        guardar();
      }
      return mostrar('El reto de Tachón', texto);
    }
    case 'decorar':
      return mostrar('Personaliza el barrio', btn('plano','Personaje, nombre y plano','principal')+personalizar(s, datos, btn));
    case 'color':
      s.toldo = id;
      break;
    case 'adorno':
      if (!p.adornos[id]) s.partida = eco.comprarAdorno(p, datos, id).partida;
      break;
    case 'lamina': {
      altoAlbum = dialogo.scrollTop;
      mostrar(arte[id].nombre, `<img class="ampliacion" alt="" src="${dibujo(id)}">` + btn('album-volver', 'Volver al álbum'), false);
      dialogo.className = 'galeria';
      return;
    }
    case 'album': {
      const catalogo = arte;
      const fichas = Object.entries(catalogo).filter(([,f]) => f.lote === 1 || f.lote === 2);
      mostrar('Álbum de la calle', `<div class="album">${fichas.map(([k,f]) =>
        `<figure><button data-accion="lamina-${k}"><img alt="" src="${dibujo(k)}"><span>${f.nombre}</span></button></figure>`).join('')}</div>`);
      dialogo.className = 'galeria';
      if (id === 'volver') dialogo.scrollTop = altoAlbum;
      return;
    }
    case 'cole':
      if (!puedeMejorar) return mostrar('El colegio', '<p>Abre los cinco lugares para poder mejorar el colegio. Si ha sonado el timbre, empieza otro día.</p>' + btn('ayuda','Cómo jugar'));
      return mostrar('Obras del colegio', obras(p, datos, btn, tiempo));
    case 'proyecto':
      if (!puedeMejorar) break;
      if (id === 'solar') return mostrar('¿Qué ponemos en la plaza?', datos.solar_libre.piezas.map(k => btn('pieza-' + k, imagen(pieza(k, datos)) + k, 'articulo secundario')).join(''));
      return mostrar(nombre(id), imagen(pieza(id, datos)) + '<p>Coste · ' + eco.obraDelCatalogo(datos, id).precio + ' ladrillos</p>' + btn('comprar-' + id,'Empezar la obra','principal'));
    case 'pieza': construir(s, datos, 'solar', id); seleccionado = null; break;
    case 'elegir':
      s.partida = eco.usarFarol(eco.elegirObra(p, id), datos, id).partida;
      seleccionado = null;
      break;
    case 'fiesta':
      if (!puedeMejorar) break;
      s.partida = eco.celebrarLaFiesta(p, datos, 12).partida;
      pintar();
      mostrar('¡Chocolatada!', imagen('dire-aplauso') + '<p>El barrio celebra su fiesta número ' + s.partida.fiestas + '. ¡Gracias por cuidar del cole!</p>');
      return confeti(dialogo);
    case 'fin':
      return mostrar('¿Acabar el día?', '<p>Reme adelantará las obras 15 minutos. Mañana recibirás la caja de las tiendas.</p>' + btn('noche', 'Pasar al día siguiente', 'principal'));
    case 'menu':
      return mostrar('Mi partida', nivel() + `<p>Día ${p.jornadas_jugadas} · Quedan ${tiempo(eco.segundosDeJornadaQueQuedan(p))} min</p>
        <p>${s.medallas} medallas · ${p.estrellas} estrellas<br>Almacén · ${p.ladrillos} de ${eco.capacidadDelAlmacen(p, datos)} ladrillos<br>Hucha · ${p.hucha} ladrillos</p>
        <p>${sesion?'Tu partida se guarda en el servidor del aula.':'Tu partida libre se guarda en este navegador.'}</p>` + (p.jornada.turnos_cobrados + p.jornada.pedidos_cobrados >= 3 ? btn('fin','Terminar el día') : '<small>Tras 3 turnos o pedidos puedes terminar el día antes.</small>') + btn('decorar','Personaliza el barrio') + btn('album','Álbum de ilustraciones') + btn('ayuda', 'Cómo jugar') + (sesion?btn('aula','Mi aula · Cerrar sesión'):btn('portada','Ver portada')+btn('reiniciar', 'Nueva partida')) +
        (datosLocales ? '' : '<small><a href="prototipo/">Piloto de clase</a> · <a href="prueba-ordenadores/">Prueba de ordenadores</a></small>'));
    case 'ayuda':
      return mostrar('Despierta los 5 lugares', `<p>Reme ya ha abierto la Conserjería. Elige la Panadería o la Papelería y pulsa en los edificios para ver cuánto cuesta abrirlos.</p>
        <p>Gana ladrillos atendiendo turnos o resolviendo pedidos del tablón. Si corriges, también cobras. Los primeros 4 turnos y 2 pedidos del día pagan el doble que los siguientes.</p>
        <p>Cada chispa quita un minuto de obra. Sin obra, el farol guarda hasta 6 para la siguiente. Lo que sobra va a la hucha.</p>
        <p>Cada día dura 25 minutos de juego. Después, las tiendas dan ladrillos y las obras avanzan 15 minutos. En los talleres ganas medallas.</p><p>En Explorar, resuelve tres encargos por zona. En Producir, transforma trigo en harina y pan o papel en cuadernos. Vende tus productos para financiar obras. Cada respuesta resuelta aporta un libro a la biblioteca.</p>` + nivel());
    case 'reiniciar': return mostrar('¿Empezar de cero?', '<p>Se borrará tu barrio y sus medallas en este navegador.</p>' + btn('borrar','Borrar y empezar','principal'));
    case 'borrar': s = crear(); s.entro = true; seleccionado = null; break;
    case 'taller':
      return mostrar('Talleres de tarde', '<p>Completa 3 cuentas para ganar una medalla. Aquí no se ganan ladrillos ni chispas.</p>' + nivel() +
        Object.entries(talleres).map(([k,[n]]) => btn('jugar-' + k,n)).join(''));
    case 'turno':
      return mostrar('Echar una mano', '<p>Elige un lugar para atender tres encargos.</p>' +
        [...p.obras.map(o => o.id).filter(esLugar), ...abiertos(p)].map(k => btn('jugar-' + k,nombre(k),'principal')).join(''));
    case 'tablon': case 'jugar':
      empezar(s, id || 'tablon', plantillas);
      guardar();
      return tarea();
    case 'pista': s.tarea.ayuda = true; guardar(); return tarea();
    case 'salir': return mostrar('¿Dejar el ejercicio?', '<p>Perderás el progreso del turno sin terminar.</p>' + btn('seguir','Seguir','principal') + btn('dejar','Dejarlo'), false);
    case 'seguir': return tarea();
    case 'dejar': s.tarea = null; break;
    case 'siguiente': {
      const orden=s.tarea.orden;
      siguiente(s);
      if (orden) {
        pintar();
        if (orden.cantidad) return actuar('venta');
        if (orden.lotes) return actuar('finca');
        if (orden.paso!=null || orden.repetir!=null) return actuar(orden.repetir!=null?'viaje-'+Math.floor(orden.repetir/3):'viaje');
        if (orden.practica) return actuar('libreta');
      }
      guardar();
      if (s.tarea) return tarea();
      if (p.por_inaugurar.length) seleccionado = null;
      break;
    }
    case 'comprar': {
      if (construir(s, datos, id)) seleccionado = esLugar(id) ? id : null;
      break;
    }
    case 'abrir': inauguracion = p.por_inaugurar[0]; s.partida = eco.inaugurar(p, p.por_inaugurar[0]); seleccionado = null; break;
    case 'noche': {
      if (!p.jornada.timbre && p.jornada.turnos_cobrados + p.jornada.pedidos_cobrados < 3) break;
      const caja = amanecer(s, datos);
      pintar();
      return mostrar('¡Buenos días!', imagen('reme-farol') + '<p>Las tiendas han dejado ' + caja + ' ladrillos esta noche.</p>');
    }
    case 'ver': seleccionado = id; break;
    case 'mapa': seleccionado = null; break;
  }
  dialogo.close();
  pintar();
  if (['comprar','ver','mapa','abrir'].includes(op)) $('#panel button')?.focus();
}

function tick() {
  if (document.hidden || bloqueada || dialogo.matches('[open].portada,[open].cuaderno')) return;
  luz(s);
  const antes = s.partida;
  s.partida = eco.ponerAlDia(antes, datos, performance.now()).partida;
  const obra = s.partida.obras.find(o => o.id === eco.obraDeLaFranja(s.partida));
  if (obra && $('#reloj')) {
    $('#reloj').textContent = tiempo(obra.restante_seg);
    $('#panel progress').value = obra.total_seg - obra.restante_seg;
  }
  if (antes.obras.length !== s.partida.obras.length || antes.jornada.timbre !== s.partida.jornada.timbre) pintar();
  else if (Math.floor(antes.jornada.segundos / 5) !== Math.floor(s.partida.jornada.segundos / 5)) guardar();
}

async function iniciar() {
  let mapa;
  [datos, { plantillas }, arte, mapa] = await Promise.all(['economia', 'problemas-tablon', 'arte','mapa-destrezas'].map(async nombre => {
    if (datosLocales) return datosLocales[nombre];
    const r = await fetch('datos/' + nombre + '.json');
    if (!r.ok) throw Error(nombre);
    return r.json();
  }));
  cargar(mapa);
  document.addEventListener('aulaactualizada',()=>rutas(s,sesion));
  try { ultimoTexto = localStorage.getItem(clave); } catch { ultimoTexto = null; }
  try {
    s = ultimoTexto ? JSON.parse(ultimoTexto) : crear();
    if (s?.version !== 1 || !s.partida?.jornada || !Array.isArray(s.partida.hechas)) throw Error();
  } catch {
    // Conserva una copia antes de permitir que el guardado automático sustituya un archivo roto.
    localStorage.setItem(clave + '-dañada', ultimoTexto);
    s = crear();
    $('#aviso').textContent = 'No se pudo recuperar el barrio. Se guardó una copia de la partida dañada en este navegador.';
  }
  if (!s.barrio && ultimoTexto && s.nivel>1) s.manual=true;
  s.partida = eco.pararElReloj(s.partida);
  seleccionado = s.partida.obras.find(o => esLugar(o.id))?.id;
  pintar();
  if (s.tarea) tarea();
  else if (!s.entro && !s.serie && !s.partida.primera_tienda) actuar('portada');
  document.addEventListener('click', ev => {
    const accion = ev.target.closest('[data-accion]')?.dataset.accion;
    if (accion==='casilla') {const b=ev.target.closest('button'); return b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));}
    if (accion && !bloqueada) actuar(accion);
  });
  document.addEventListener('visibilitychange', () => {
    s.partida = eco.pararElReloj(s.partida);
    if (document.hidden) guardar();
  });
  window.addEventListener('storage', ev => { if (!sesion && ev.key === clave) guardar(); });
  tick();
  setInterval(tick, 500);
}

iniciar().catch(error => {
  console.error(error);
  $('#panel').textContent = 'No se pudo abrir el barrio. Recarga la página o comprueba que has abierto el juego desde el servidor.';
});
