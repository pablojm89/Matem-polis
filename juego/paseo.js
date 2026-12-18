import { dibujo, confeti } from './escenas.js';
import { zonas, misiones, eventos, productos, precio, recetas, disponible, fabricar, vender, encargar } from './ciudad.js';
import { ficha, recomendar, practica, escalon } from './libreta.js';

const $=q=>document.querySelector(q);
const nombres=['La calle del Colegio','Barrio del Azahar','Villa Estrella','Plaza del Sol','Las Golondrinas','Villa Oliva'];
const rotulos={
  cole:['Colegio','El Olivo','El Faro','Alba'],
  panaderia:['Panadería','La Miga','El Trigal','La Espiga'],
  papeleria:['Papelería','Tinta','El Bloc','Trazo'],
};
export function letrero(s,id,titulo) {
  return rotulos[id]?.[s.barrio?.[id]]||titulo;
}
const puestos={aula:'Aula',conserjeria:'Conserjería',huerto:'Huerto',panaderia:'Panadería',papeleria:'Papelería'};
const mini=(id,clase='mini')=>`<img class="${clase}" src="${dibujo(id)}" alt="">`;
const boton=(a,txt,c='secundario')=>`<button class="${c}" data-accion="${a}">${txt}</button>`;
const opcion=(id,labels,valor)=>`<select id="${id}">${labels.map((v,i)=>`<option value="${i}" ${valor===i?'selected':''}>${v}</option>`).join('')}</select>`;
export function selector(n) {
  return opcion('destreza',ficha.map((d,i)=>(i>94?'En clase · ':'')+d.nombre),n);
}
const suceso=(s,aula)=> {
  const dia=s.partida.jornadas_jugadas;
  const indice=aula?.evento??(dia-1)%eventos.length;
  return {dia:dia+'-'+indice, e:eventos[indice]};
};
export function rutas(s,aula) {
  const b=s.barrio, {dia,e}=suceso(s,aula);
  $('main h2').textContent=nombres[b.nombre];
  const m=Math.min(5,Math.floor(b.paso/3));
  const html=boton('viaje',mini(m?zonas[m][0]:'colegio-n1')+'<span>Explorar<small>'+b.paso+' de 18 encargos</small></span>','ruta')+
    boton('finca',mini('finca')+'<span>Producir<small>Molino y despensa</small></span>','ruta')+
    boton('suceso',mini('hoja-centimo-2')+'<span>'+(b.sucesos[dia]?'¡Cumplido!':'Hoy')+'<small>'+e.nombre+'</small></span>','ruta')+
    boton('libros',mini('hoja-delegados-'+b.avatar)+'<span>Biblioteca<small>'+(aula?'En equipo':'Mi colección')+' · '+(aula?.libros??b.libros)+'</small></span>','ruta')+
    (aula?.encargo!=null?boton('practica-'+aula.encargo,'Tarea de clase','principal'):'');
  if ($('#rutas').innerHTML!==html) $('#rutas').innerHTML=html;
  const mapa=$('#mapa');
  mapa.className='frente'+b.frente+' camino'+b.camino;
  mapa.querySelector('.parque')?.remove();
  if (b.parque) mapa.insertAdjacentHTML('beforeend',`<div class="parque p${b.parque}">${mini(['','hoja-adornos-1','hoja-obras-pequenas-2','hoja-adornos-2'][b.parque])}</div>`);
  mapa.querySelector('.guirnalda')?.remove();
  if (!b.sucesos[dia] && e===eventos[0]) mapa.classList.add('nublado');
  if (b.paso===18 || (!b.sucesos[dia] && e===eventos[4])) {
    mapa.insertAdjacentHTML('beforeend','<div class="guirnalda" aria-hidden="true">'+'<i></i>'.repeat(22)+'</div>');
  }
  luz(s);
}
export function luz(s) {
  $('#mapa').dataset.luz=['alba','dia','tarde','noche'][Math.min(3,Math.floor(s.partida.jornada.segundos/375))];
}
function plano(b) {
  return '<label>Nombre del barrio '+opcion('nombre',nombres,b.nombre)+'</label><strong>Elige tu personaje</strong><div class="avatares">'+
    [1,2,3,4,5,6].map(i=>`<button aria-label="Personaje ${i}" aria-pressed="${b.avatar===i}" data-accion="avatar-${i}">${mini('hoja-delegados-'+i)}</button>`).join('')+'</div>'+
    Object.entries(rotulos).map(([k,arr])=>'<label>'+arr[0]+' '+opcion(k,arr,b[k]||0)+'</label>').join('')+
    '<label>Camino '+opcion('camino',['Adoquines','Azulejo azul','Albero'],b.camino)+'</label>'+
    '<label>Plaza '+opcion('parque',['Despejada','Jardín','Fuente','Banco'],b.parque)+'</label>'+
    '<label>Fachada '+opcion('frente',['Original','Verde','Coral','Azul'],b.frente)+'</label>'+
    '<b>Intercambiar dos edificios</b><div class="fila">'+opcion('desde',b.puestos.map(id=>puestos[id]),0)+opcion('hasta',b.puestos.map(id=>puestos[id]),0)+'</div>'+boton('colocar','Guardar diseño','principal');
}
function destino(s,z) {
  const [id,,quien,historia]=zonas[z], paso=s.barrio.paso;
  const fondo=z?id:'lamina-calle-colegio';
  const itinerario=['Cole','Mercado','Deporte','Centro','Estación','Feria'].map((l,i)=>
    `<button ${i*3>paso?'disabled':''} data-accion="viaje-${i}" aria-current="${z===i?'step':'false'}" title="${zonas[i][1]}">${i*3+3<=paso?'✓ ':''}${l}</button>`).join('');
  const siguiente=z<5 && paso>=(z+1)*3?boton('viaje-'+(z+1),'Siguiente zona ›','principal'):'';
  return `<div class="itinerario">${itinerario}</div><div class="postal">${mini(fondo,'paisaje')}${mini('hoja-poblacion-'+(z+1),'anfitrion')}
    <b>${quien} · Zona ${z+1} de 6</b></div><p>${historia}</p>
    <div class="pasos">${misiones.slice(z*3,z*3+3).map((e,i)=>{
      const k=z*3+i;
      return k>paso?`<span>◇ ${e.nombre}</span>`:boton('mision-'+k,(k<paso?'✓ ':'▶ ')+e.nombre,k===paso?'principal':'secundario');
    }).join('')}</div>
    ${paso===18&&z===5?'<strong class="nota bien">¡Has conectado los seis barrios! Ya puedes volver a cualquier encargo.</strong>':''}
    ${siguiente}`;
}
function finca(s,lotes) {
  const stock=s.barrio.stock;
  return `${mini('finca','campo')}<div class="fila"><b>Despensa</b>${boton('venta','Vender productos','principal')}</div>
    <div class="stock">${stock.map((v,i)=>`<span>${productos[i]} <b>${v}</b></span>`).join('')}</div>
    <small>Los talleres vecinos te prestan sus instalaciones. Elige cuántas tandas quieres hacer y resuelve la cuenta para recogerlas.</small>
    <div class="fila">${[1,2,3].map(n=>boton('finca-'+n,n+(n===1?' tanda':' tandas'),n===lotes?'principal':'secundario')).join('')}</div>
    <div class="recetas">${recetas.map(([lugar,accion,ins,rinde],i)=>{
      const texto=Object.entries(ins).map(([k,c])=>c*lotes+' '+productos[k]).join(' + ') || 'Sin coste';
      return `<button data-accion="hacer-${i}-${lotes}" ${disponible(s,i,lotes)?'':'disabled'}><small>${lugar} · ${texto}</small>${accion} <b>+${rinde*lotes}</b></button>`;
    }).join('')}</div>`;
}
function venta(s) {
  return '<p>Cada edificio abierto mejora el precio de sus productos. El huerto da más por las verduras y el trigo, el aula por los menús y las tiendas por sus artículos.</p>'+s.barrio.stock.map((v,i)=>v?
    `<div class="vender"><b>${productos[i]} × ${v}</b>${boton('vender-'+i+'-1','1 por '+precio(s,i))}${v>1?boton('vender-'+i+'-'+v,'Todo por '+precio(s,i)*v,'principal'):''}</div>`:'').join('')+boton('finca','Volver al molino');
}
function libreta(s) {
  const n=recomendar(s);
  return `<p>${s.manual?'Nivel fijo':'El nivel se ajusta con tus aciertos y correcciones'}. Puedes cambiarlo en Partida.</p>
    ${boton('practica-'+n,'Recomendado · '+ficha[n].nombre,'principal')}
    <label>Elige otra destreza ${selector(n)}</label>${boton('practica','Practicar')}
    <b>Mi progreso · A la primera / Total</b>
    ${ficha.map((d,i)=>{
      const p=s.perfil.destrezas[d.id];
      return !p?.n?'':boton('practica-'+i,`${d.nombre} · ${p.limpios}/${p.n} · Nivel ${escalon(s,i)}`);
    }).join('') || '<p>Resuelve tu primera cuenta para estrenar la libreta.</p>'}`;
}
export function paseo(op,id,{s,aula,mostrar,pintar,tarea,guardar}) {
  const b=s.barrio, [i,c]=id.split('-').map(Number);
  const ir=o=>{
    if (!encargar(s,o)) return mostrar('¡Ha sonado el timbre!',boton('noche','Empezar otro día','principal'));
    guardar();
    tarea();
  };
  switch (op) {
    case 'viaje': {
      const z=id?i:Math.min(5,Math.floor(b.paso/3));
      if (z*3>b.paso) break;
      mostrar(zonas[z][1],destino(s,z));
      $('dialog').className='excursion';
      if (b.paso===18 && z===5) confeti($('dialog'));
      break;
    }
    case 'mision':
      if (i===b.paso) ir({paso:i,e:misiones[i]});
      else if (i<b.paso) ir({repetir:i,e:misiones[i]});
      break;
    case 'suceso': {
      const {dia,e}=suceso(s,aula);
      if (b.sucesos[dia]) mostrar('¡Encargo cumplido!','<p>Mañana habrá una nueva aventura.</p>'+boton('viaje','Explorar la ciudad'));
      else ir({dia,e});
      break;
    }
    case 'libros': {
      const libros=aula?.libros??b.libros;
      const meta=1+Math.floor(libros/20);
      mostrar('La biblioteca del barrio',mini('colegio-n2','retrato')+`<p>${aula?'Cada cuenta resuelta por la clase añade un libro.':'Cada cuenta que resuelves añade un libro. En el aula se juntan los de todo el grupo.'}</p>
        <h3>${libros} ${libros===1?'libro':'libros'} · ${meta-1} ${meta===2?'estantería llena':'estanterías llenas'}</h3>
        <div class="estante">${'<i></i>'.repeat(libros%20)}</div><p>Faltan ${meta*20-libros} para llenar la siguiente.</p>`+boton('libreta','Abrir mi libreta','principal'));
      break;
    }
    case 'libreta': mostrar('Mi libreta',libreta(s)); break;
    case 'practica': {
      const n=id?i:Number($('#destreza').value);
      if (n>=95) {
        const d=ficha[n];
        mostrar(d.nombre,'<b>En clase · Observación del maestro</b><p>'+d.escalones[s.nivel-1].ejemplo.enunciado+'</p>'+boton('libreta','Volver a la libreta'));
      } else ir({practica:true,e:practica(s,n)});
      break;
    }
    case 'finca':mostrar('El molino y los talleres',finca(s,i||1));$('dialog').className='excursion';break;
    case 'hacer':ir(fabricar(s,i,c));break;
    case 'venta':mostrar('Puesto de venta',venta(s));break;
    case 'vender':ir(vender(s,i,c));break;
    case 'plano':mostrar('Mi barrio',plano(b));break;
    case 'avatar':
      $('.avatares [aria-pressed=true]').setAttribute('aria-pressed','false');
      $('button[data-accion="avatar-'+i+'"]').setAttribute('aria-pressed','true');
      break;
    case 'colocar': {
      const a=Number($('#desde').value), z=Number($('#hasta').value);
      [b.puestos[a],b.puestos[z]]=[b.puestos[z],b.puestos[a]];
      for (const k of ['nombre','camino','frente','parque',...Object.keys(rotulos)]) b[k]=Number($('#'+k).value);
      b.avatar=Number($('.avatares [aria-pressed=true]').dataset.accion.split('-')[1]);
      $('dialog').close();
      pintar();
      break;
    }
    default:return false;
  }
  return true;
}

export function material(e) {
  if (!e.material) return '';
  const [tipo,a,b]=e.material;
  if (tipo==='reloj') return `<svg class="esfera" viewBox="-54 -54 108 108" aria-label="Reloj analógico"><circle r="51" fill="#fff3cc" stroke="#154d48" stroke-width="4"/>${Array.from({length:12},(_,i)=>`<text x="${39*Math.sin(i*Math.PI/6)}" y="${-39*Math.cos(i*Math.PI/6)+3}" text-anchor="middle" font-size="9">${i||12}</text>`).join('')}<path transform="rotate(${a*30+b/2})" d="M0 0V-24" stroke="#183d40" stroke-width="5"/><path transform="rotate(${6*b})" d="M0 4V-34" stroke="#c94920" stroke-width="3"/></svg>`;
  if (tipo==='barras') return [a,b].map((v,i)=>`<div>${i?'Luna':'Sol'} <i class="barraDatos" style="width:${v*4}%"></i> ${v}</div>`).join('');
  if (tipo==='suelo'||tipo==='bandejas') return `<div class="muestra ${tipo}" style="--columnas:${b}">${Array.from({length:a*b},(_,i)=>`<button type="button" aria-label="Casilla ${i+1}" aria-pressed="false" data-accion="casilla"></button>`).join('')}</div>`;
  return `<div class="piezas ${tipo}">${e.material.slice(1).map(v=>`<button type="button" data-accion="sumar-${v}">${tipo==='pesas'?v+' g':v>=100?v/100+' €':v+' c'}</button>`).join('')}<button type="button" data-accion="sumar-0">Borrar</button></div><output id="suma" aria-live="polite"></output>`;
}
