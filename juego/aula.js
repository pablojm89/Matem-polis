import { ficha } from './libreta.js';
import { selector } from './paseo.js';
import { eventos } from './ciudad.js';
import { CRITERIOS_DEL_CURSO } from '../dominio/motor.js';

export let sesion=null;
let codigo='', periodo=1, ocupado=false, pendiente, fallo, bloqueo=false;
const $=q=>document.querySelector(q);
const boton=(a,txt,c='secundario')=>`<button class="${c}" data-accion="aula-${a}">${txt}</button>`;
const num=q=>Number($(q).value);
async function pedir(accion,datos={},clave=codigo) {
  const r=await fetch('aula',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+clave},
    body:JSON.stringify({accion,periodo,...datos}),signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw Object.assign(Error(r.status===403?'Código incorrecto o acceso revocado.':r.status===409?
    'Otra sesión ha guardado antes. Vuelve a entrar para recuperar esa versión.':r.status===400?
    'Revisa los datos. El máximo por clase es de 60 plazas.':'El aula requiere el servidor de Matemópolis.'),{estado:r.status});
  return r.json();
}
export function guardarAula(s) {
  if (bloqueo) return;
  pendiente=JSON.stringify(s);
  enviar();
}
async function enviar() {
  if (ocupado || !pendiente || bloqueo) return;
  ocupado=true;
  const texto=pendiente;
  pendiente=null;
  $('#guardado').textContent='Guardando en el aula…';
  try {
    const info=await pedir('guardar',{s:JSON.parse(texto),revision:sesion.revision});
    Object.assign(sesion,info,{encargo:info.encargo});
    fallo=null;
    $('#guardado').textContent='✓ Guardado en el aula · Plaza '+sesion.id;
    document.dispatchEvent(new Event('aulaactualizada'));
  } catch(e) {
    pendiente??=texto;
    fallo=e;
    bloqueo=[403,409,400].includes(e.estado);
    $('#guardado').textContent=bloqueo?e.message:'Sin conexión. Reintentando…';
    if (!bloqueo) setTimeout(enviar,5000);
  } finally {ocupado=false;}
  if (!fallo && pendiente) enviar();
}
const tarea=t=>t?ficha[t.destreza].nombre+' · Hasta '+new Date(t.hasta).toLocaleDateString('es-ES'):'Sin tarea';
const lista=(arr,v)=>arr.map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('');
function informe(d,a) {
  return `<p>Clase ${d.id} · ${d.curso}.º · Trimestre ${periodo}</p>
    <p>${tarea(a.encargo)} · ${a.libros} ${a.libros===1?'libro aportado':'libros aportados'}</p>
    <h3>Destrezas practicadas</h3>
    ${a.destrezas.map(p=>`<div class="registro"><strong>${ficha[p.n].nombre}</strong>
      <p>${p.primera} de ${p.total} a la primera · Nivel ${p.nivel}</p>
      <small>${ficha[p.n].criterios[d.curso].join(' · ') || 'Refuerzo'}</small>
      ${p.errores.map(([e,n])=>`<p>${e} · ${n} veces</p>`).join('')}</div>`).join('') || '<p>Aún no hay respuestas.</p>'}
    <h3>Criterios de Andalucía</h3>
    <small>La práctica es acumulada. El trimestre determina qué destrezas se valoran y qué revisión se muestra. Las propuestas orientan la revisión docente. Los datos proceden del juego. Un guion indica que falta evidencia o que se requiere observación.</small>
    <table><thead><tr><th>Criterio</th><th>Propuesta</th><th>Revisión</th></tr></thead><tbody>
    ${CRITERIOS_DEL_CURSO[d.curso].map(c=>{
      const k='MAT.'+d.curso+'.'+c;
      return `<tr><td>${k}</td><td>${a.propuestas[k]??'—'}</td><td>${a.notas[k]??'—'}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="pila controles"><label>Criterio <select id="criterio">${lista(CRITERIOS_DEL_CURSO[d.curso].map(c=>['MAT.'+d.curso+'.'+c,c]))}</select></label>
    <label>Revisión docente de 0 a 10<input type="number" id="nota" min="0" max="10" step=".1" placeholder="Vacío para retirar"></label>
    ${boton('nota-'+a.id,'Guardar revisión','principal')}${boton('imprimir','Imprimir informe o guardar PDF')}
    ${boton('panel','Volver a la clase')}${boton('renovar-'+a.id,'Sustituir código de acceso') }${boton('quitar-'+a.id,'Eliminar plaza')}</div>`;
}
function panel(d) {
  return `<b>${d.curso}.º de Primaria · ${d.alumnos.length} plazas · ${d.libros} libros</b>
    <div class="fila"><label>Trimestre <select id="periodo">${lista([1,2,3].map(x=>[x,x]),periodo)}</select></label>${boton('panel','Actualizar')}</div>
    <div class="fila"><label>Nuevas plazas<input id="altas" type="number" min="1" max="40" value="1"></label>${boton('alta','Generar códigos')}</div>
    <h3>Plan de trabajo</h3><p>Grupo · ${tarea(d.general)}</p>
    <label>Para <select id="destino">${lista([[0,'Toda la clase'],...d.alumnos.map(a=>[a.id,'Plaza '+a.id])],0)}</select></label>
    <label>Destreza ${selector(d.general?.destreza??33)}</label>
    <label>Duración <select id="dias">${lista([[1,'Un día'],[7,'Una semana'],[14,'Dos semanas'],[28,'Cuatro semanas']],7)}</select></label>
    <small>La tarea individual tiene prioridad sobre la del grupo. Al caducar vuelve la del grupo si sigue vigente.</small>
    <div class="fila">${boton('encargar','Asignar','principal')}${boton('cancelar','Retirar tarea')}</div>
    <label>Evento del grupo <select id="evento">${lista([[-1,'Rotación diaria'],...eventos.map((e,i)=>[i,e.nombre])],d.evento??-1)}</select></label>
    ${boton('evento','Aplicar evento')}<h3>Informes por plaza</h3>
    ${d.alumnos.map(a=>boton('informe-'+a.id,`Plaza ${a.id} · ${tarea(a.encargo)}`)).join('')}
    ${boton('salir','Cerrar sesión docente','principal')}${boton('borrar','Eliminar esta clase')}`;
}

export async function aula(id,{mostrar,cambiar}) {
  const [op,n]=id.split('-'), alumno=Number(n);
  const ver=(titulo,html)=>{
    mostrar(titulo,html,false);
    $('dialog').className='cuaderno';
  };
  if (sesion) {
    if (op==='salir') {
      if (ocupado || (pendiente && !bloqueo)) return ver('Guardado pendiente','<p>Espera a que se guarde la partida antes de salir.</p>'+boton('salir','Reintentar')+boton('volver','Seguir jugando'));
      if (bloqueo) return ver('Cambios sin guardar','<p>Al salir se perderán los cambios que no se han sincronizado.</p>'+boton('forzar','Salir sin guardar')+boton('volver','Seguir jugando'));
      location.reload();
      return;
    }
    if (op==='forzar') {pendiente=null;location.reload();return;}
    if (op==='volver') return $('dialog').close();
    return ver('Mi aula · Plaza '+sesion.id,'<p>'+$('#guardado').textContent+'</p>'+boton('volver','Seguir jugando')+boton('salir','Cerrar sesión'));
  }
  if (op==='salir') {
    periodo=1;
    codigo='';
    $('dialog').close();
    $('dialog').innerHTML='';
    return;
  }
  if (!op) return ver('Aula de Matemópolis',`<p>Accede con el código de tu plaza o de tu clase. Usa solo códigos, sin nombres ni datos personales.</p>
    <label>Código<input type="password" id="codigo" autocomplete="off"></label>
    ${boton('entrar','Entrar','principal')}${boton('nueva','Soy docente · Crear clase')}${boton('salir','Volver al juego libre')}`);
  if (op==='nueva') return ver('Crear una clase',`<label>Curso <select id="curso"><option value="3">3.º</option><option value="4">4.º</option></select></label>
    <label>Clave de alta si la exige el centro<input id="alta" type="password"></label>${boton('crear','Crear clase','principal')}${boton('salir','Cancelar')}`);
  if (op==='imprimir') return window.print();
  if (op==='borrar'||op==='quitar') return ver('¿Eliminar '+(alumno?'la plaza '+alumno:'toda la clase')+'?',
    '<p>Se perderán definitivamente las partidas y los informes correspondientes.</p>'+boton(alumno?'baja-'+alumno:'eliminar','Eliminar definitivamente')+boton('panel','Cancelar','principal'));
  const actual=$('dialog .pila');
  if (actual.inert) return;
  actual.inert=true;
  try {
    if (op==='crear') {
      const r=await pedir('crear',{curso:num('#curso')},$('#alta').value);
      codigo=r.codigoDocente;
      return ver('Tu código docente','<p>Guárdalo ahora. Es la única llave de esta clase. Para crear otra clase, cierra la sesión.</p><code>'+codigo+'</code>'+boton('panel','Abrir mi clase','principal'));
    }
    if (op==='entrar') codigo=$('#codigo').value.trim();
    if ($('#periodo')) periodo=num('#periodo');
    let d;
    switch(op) {
      case 'alta':case 'renovar': {
        const r=await pedir(op,op==='alta'?{n:num('#altas')}:{id:alumno});
        return ver('Códigos personales','<p>Entrega a cada participante solo su código. No se volverán a mostrar.</p>'+r.codigos.map(a=>`<code>Plaza ${a.id} · ${a.clave}</code>`).join('')+boton('imprimir','Imprimir códigos')+boton('panel','Volver a la clase'));
      }
      case 'encargar':case 'cancelar':d=await pedir('encargar',{id:num('#destino'),dias:num('#dias'),n:op==='cancelar'?-1:num('#destreza')});break;
      case 'evento':d=await pedir('evento',{n:num('#evento')});break;
      case 'nota':
        if (!$('#nota').checkValidity()) throw Error('Introduce un valor entre 0 y 10.');
        d=await pedir('nota',{id:alumno,criterio:$('#criterio').value,n:$('#nota').value===''?null:num('#nota')});break;
      case 'baja':d=await pedir('baja',{id:alumno});break;
      case 'eliminar': await pedir('eliminar');return aula('salir',{mostrar,cambiar});
      default:d=await pedir('entrar');
    }
    if (actual!==$('dialog .pila') || !$('dialog').open) return;
    if (d.rol==='alumno') {
      const {s,...estado}=d;
      sesion=estado;
      cambiar(s,d.curso);
      setInterval(async()=>{
        if (document.hidden || bloqueo || ocupado) return;
        try {
          const info=await pedir('estado');
          Object.assign(sesion,info,{encargo:info.encargo});
          document.dispatchEvent(new Event('aulaactualizada'));
        } catch {$('#guardado').textContent='No se ha podido actualizar el aula.';}
      },15000);
      return;
    }
    if (op==='informe'||op==='nota') return ver('Informe · Plaza '+alumno,informe(d,d.alumnos.find(x=>x.id===alumno)));
    ver('Clase '+d.id,panel(d));
  } catch(e) {
    actual.querySelector('.nota')?.remove();
    const aviso=document.createElement('p');
    aviso.className='nota';
    aviso.textContent=e.estado || e.message.startsWith('Introduce')?e.message:'No se pudo conectar al servidor del aula.';
    actual.prepend(aviso);
    $('dialog').scrollTop=0;
  } finally {actual.inert=false;}
}
export function cerrarDocente() {
  if (!sesion) {codigo='';}
}
window.addEventListener('beforeunload',e=>{
  if (ocupado||pendiente) {e.preventDefault();e.returnValue='';}
});
