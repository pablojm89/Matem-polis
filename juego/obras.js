import * as eco from '../sim/economia.js';

export const tituloObra = (d, id) => eco.obraDelCatalogo(d, id).nombre.replace(' (nombre provisional)', '');

export function obras(p, d, btn, tiempo) {
  const fiesta = eco.estadoDeLaFiesta(p, d, 12);
  const nivel = d.cole.niveles.find(n => n.nivel === p.nivel_cole + 1);
  const meta = nivel ? `Para llegar al nivel ${nivel.nivel} necesitas ${nivel.pide_estrellas} estrellas, ${nivel.pide_arreglos} arreglos y ${nivel.precio} ladrillos. Premio: ${nivel.da.toLowerCase()}.` :
    '¡Cole al máximo nivel! Llena la hucha con lo que sobra del farol o del almacén para celebrar la chocolatada.';
  const activas = p.obras.map(o => {
    const elegida = eco.obraDeLaFranja(p) === o.id;
    return btn('elegir-' + o.id, tituloObra(d, o.id) + ' · ' + tiempo(o.restante_seg) + (elegida ? ' ⚡' : ''), elegida ? 'principal' : 'secundario');
  }).join('');
  const opciones = eco.obrasDisponibles(p, d, 12).map(o => {
    const permiso = eco.puedeComprar(p, d, o.id, 12);
    const texto = tituloObra(d, o.id) + ' · ' + o.precio + ' ladrillos · ' + o.obra_min + ' min';
    if (!permiso.ok) return '<p>' + texto + (permiso.faltan ? ' (faltan ' + permiso.faltan + ')' : '') + '</p>';
    return btn('proyecto-' + o.id, texto);
  }).join('');
  return `<b>Nivel ${p.nivel_cole} · ${p.ladrillos} ladrillos · ${p.estrellas} estrellas · ${eco.arreglosHechos(p,d)} arreglos</b>
    <p>${meta}</p><small>Gana estrellas cada día con un pedido y atendiendo bien dos lugares distintos. Los arreglos aumentan el almacén y las mejoras dan más ladrillos cada noche.</small>
    <b>Hucha · ${p.hucha} de ${d.hucha_de_la_fiesta.meta} · Fiestas · ${p.fiestas}</b>
    ${fiesta.se_puede_celebrar ? btn('fiesta', 'Celebrar la chocolatada', 'principal') : ''}
    ${activas ? '<h3>En marcha</h3><p>Elige la obra que recibe las chispas.</p>' + activas : ''}
    ${p.pieza_del_solar ? '<p>En la plaza · ' + p.pieza_del_solar + '</p>' : ''}
    ${btn('cerrar', 'Volver al barrio')}
    <h3>Obras disponibles</h3>${opciones || '<p>¡Has encargado todas las obras!</p>'}`;
}
