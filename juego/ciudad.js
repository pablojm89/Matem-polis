import { abonar, capacidadDelAlmacen, topeDeLaHucha } from '../sim/economia.js';

// Cada parada tiene su propia historia y tres encargos sucesivos.
export const zonas = [
  ['cole','Calle del Colegio','Reme','El comedor abre mañana. Prepara la merienda y las cajas para llevarla.'],
  ['mercado','Mercado de abastos','Lola','La frutería estrena puesto. Ayuda con la báscula y atiende la primera venta.'],
  ['deporte','Polideportivo','Dani','El suelo de la pista está levantado. Dirige las obras antes del torneo.'],
  ['centro','Centro histórico','Inés','Vamos a recuperar la fuente de la plaza. Hay que medir el agua y organizar a las cuadrillas.'],
  ['estacion','Estación','Samir','El barrio entero quiere ir a la feria. Organiza el viaje sin dejar a nadie en tierra.'],
  ['feria','Feria de las luces','Vega','Es la última noche. Reparte las luces y prepara una gran cena bajo los farolillos.'],
];
const pedido = (nombre, n, frase, pregunta, campos, pista, prueba, material) =>
  ({nombre,n,frase,pregunta,campos,pista,prueba,material, nivel:1});
const bandejas = (a,b) => ['bandejas',a,b];
const monedas = ['monedas',100,50,20,10,5,2,1];
const balanza = ['pesas',500,200,100,50,20,10];
export const misiones = [
  pedido('El horno de Rafa',24,'Hay 6 bandejas. En cada bandeja caben 8 magdalenas.','¿Cuántas magdalenas puedes hornear?', [['Magdalenas',48]],'Cuenta de ocho en ocho.','6 × 8 = 48.',bandejas(6,8)),
  pedido('Cajas para el recreo',33,'Reparte las 48 magdalenas en cajas de 5.','¿Cuántas cajas llenas y cuántas sobran?', [['Cajas',9],['Sueltas',3]],'Prueba grupos de cinco.','9 × 5 + 3 = 48.'),
  pedido('Mesa para todos',39,'Hoy vienen 48 personas. Un cuarto ha pedido fruta.','¿Cuántas raciones de fruta harán falta?', [['Raciones',12]],'Forma cuatro grupos iguales.','48 ÷ 4 = 12.'),
  pedido('La báscula',62,'El pedido pesa 1 kg. Ya hay 350 g de naranjas.','¿Qué masa falta para completar el pedido?', [['Gramos',650]],'Un kilo son mil gramos.','1000 − 350 = 650 g.',balanza),
  pedido('Precio por kilo',63,'Las naranjas cuestan 2 € el kilo. Lola vende 1 kilo y medio.','¿Cuánto debe cobrar?', [['Céntimos',300]],'Medio kilo cuesta la mitad.','200 + 100 = 300 céntimos.',monedas),
  pedido('El cambio',41,'Un vecino compra una sandía de 3,65 € y te da 5 €.','Devuélvele el cambio exacto.', [['Céntimos',135]],'Llega primero a 4 € y luego a 5 €.','500 − 365 = 135 céntimos.',monedas),
  pedido('Baldosas del patio',61,'El patio mide 7 m por 5 m. Cada baldosa cubre un metro cuadrado.','¿Cuántas baldosas necesitamos?', [['Baldosas',35]],'Cubre cada fila una vez.','7 × 5 = 35 m².',['suelo',5,7]),
  pedido('El presupuesto',30,'Cada una de las 35 baldosas cuesta 4 €.','¿Cuánto cuesta todo el suelo?', [['Euros',140]],'Dobla 35 dos veces.','35 × 4 = 140 €.'),
  pedido('La valla',75,'Rodea la pista de 7 m por 5 m. Deja una entrada de 2 m.','¿Cuántos metros de valla compras?', [['Metros',22]],'Suma los cuatro lados y quita la entrada.','7 + 5 + 7 + 5 − 2 = 22 m.'),
  pedido('La fuente',67,'Para cebar la bomba hay que echar 3 litros. Tenemos 2250 ml.','¿Cuánto falta?', [['Mililitros',750]],'Cada litro equivale a mil mililitros.','3000 − 2250 = 750 ml.'),
  pedido('El mosaico',85,'El primer arco lleva 6 azulejos, el segundo 12, el tercero 18. Siempre añadimos la misma cantidad.','¿Cuántos lleva el quinto?', [['Azulejos',30]],'Completa el cuarto primero.','6, 12, 18, 24, 30.'),
  pedido('Las cuadrillas',34,'Hay 96 macetas para repartir por igual entre 8 cuadrillas.','¿Cuántas recibe cada una?', [['Macetas',12]],'Reparte primero 80 y después 16.','96 ÷ 8 = 12.'),
  pedido('Hora de llegada',73,'El autobús sale a las 16:45 y tarda 50 minutos.','¿A qué hora llega en formato de 24 horas?', [['Hora',17],['Minutos',35]],'Faltan 15 minutos para las cinco.','16:45 + 15 min + 35 min = 17:35.',['reloj',16,45]),
  pedido('Todos a bordo',47,'Viajan 98 personas. Cada autobús tiene 24 plazas.','¿Cuántos autobuses hacen falta como mínimo?', [['Autobuses',5]],'Si queda alguien sin sitio, pide otro autobús.','4 × 24 = 96. Faltan 2 plazas, así que necesitamos 5 autobuses.'),
  pedido('Billete de grupo',50,'Cada autobús cuesta 65 €. El ayuntamiento paga 100 € del total de los 5 autobuses.','¿Cuánto debe pagar el barrio?', [['Euros',225]],'Calcula el coste total y descuenta la ayuda.','5 × 65 − 100 = 225 €.'),
  pedido('Farolillos',37,'De 60 farolillos, 25 son amarillos. Agrúpalos de 5 en 5.','¿Cuántos doceavos son amarillos?', [['Doceavos',5]],'¿Cuántos grupos amarillos de cinco hay?','25 de 60 son 5 grupos de los 12.'),
  pedido('La cena',53,'Hay 4 platos, 3 bebidas y 2 postres. Se elige uno de cada tipo.','¿Cuántos menús distintos se pueden formar?', [['Menús',24]],'Para cada plato hay seis parejas de bebida y postre.','4 × 3 × 2 = 24.'),
  pedido('La caja de la feria',43,'Las casetas ingresaron 780 €. Gastaron 225 € en la cena y 185 € en luces.','¿Cuánto queda para el colegio?', [['Euros',370]],'Suma los gastos antes de restar.','780 − (225 + 185) = 370 €.'),
];
export const eventos = [
  pedido('Tormenta de verano',19,'El viento ha roto 137 de las 325 tejas de la escuela.','¿Cuántas siguen intactas?', [['Tejas',188]],'Quita primero 100.','325 − 137 = 188.'),
  pedido('Feria de ciencias',64,'En una jarra hay 750 ml de agua. Llenamos 3 tubos de 125 ml.','¿Cuánto queda en la jarra?', [['Mililitros',375]],'Calcula lo que has usado.','750 − 3 × 125 = 375 ml.'),
  pedido('Pedido urgente',33,'Llegan 83 cuadernos. Caben 9 en cada caja.','Llena todas las cajas que puedas.', [['Cajas',9],['Sueltos',2]],'¿Qué múltiplo de nueve está justo por debajo de 83?','83 = 9 × 9 + 2.'),
  pedido('La trampa de Tachón',56,'Tachón dice que 8 bolsas de 7 canicas suman 54.','Corrige la cifra. ¿Cuántas canicas hay?', [['Canicas',56]],'Dobla 4 × 7.','8 × 7 = 56.'),
  pedido('Festival de música',71,'El concierto empieza a las 19:25 y acaba a las 20:10.','¿Cuántos minutos dura?', [['Minutos',45]],'Cuenta hasta las ocho.','35 + 10 = 45 minutos.',['reloj',19,25]),
  pedido('Visita de otro cole',24,'Hay que poner 7 filas de 9 sillas para nuestros visitantes.','¿Cuántas sillas son?', [['Sillas',63]],'Multiplica filas por columnas.','7 × 9 = 63.',bandejas(7,9)),
];
export const productos = ['Agua','Trigo','Verdura','Harina','Pan','Magdalenas','Menús','Papel','Cuadernos','Lotes escolares'];
export const precios = [1,3,4,8,7,5,20,2,6,25];
// Lugar, acción, ingredientes y rendimiento por tanda.
export const recetas = [
  ['Fuente','Llenar cántaros',{},6],['Huerto','Sembrar trigo',{0:2},4],
  ['Huerto','Recoger verduras',{0:2},3],['Molino','Moler trigo',{1:2},2],
  ['Horno','Hornear pan',{3:1,0:1},2],['Horno','Batir magdalenas',{3:1,0:1},3],
  ['Comedor','Preparar menús',{2:2,4:2},2],['Reciclaje','Prensar papel',{},6],
  ['Papelería','Encuadernar',{7:2},1],['Aula','Montar lotes',{8:3},1],
];
export function preparar(s) {
  s.barrio ??= {paso:0, libros:0, stock:[4,0,0,0,0,0,0,0,0,0], sucesos:{},
    avatar:1, camino:0, parque:0, frente:0, puestos:['aula','conserjeria','huerto','panaderia','papeleria'], nombre:0};
  return s.barrio;
}
export function disponible(s,i,lotes) {
  return [1,2,3].includes(lotes) && !!recetas[i] &&
    Object.entries(recetas[i][2]).every(([k,c])=>s.barrio.stock[k]>=c*lotes);
}
export function fabricar(s,i,lotes) {
  if (!disponible(s,i,lotes)) return;
  const [sitio,accion,ins,rinde] = recetas[i];
  const k = Number(Object.keys(ins)[0]);
  const stock = s.barrio.stock[i];
  const e = pedido(sitio+' · '+accion,0,`Tienes ${stock} de ${productos[i].toLowerCase()}. Añade ${lotes} ${lotes===1?'tanda':'tandas'} de ${rinde}.`,
    '¿Cuántas unidades habrá en la despensa?', [['Unidades',stock+lotes*rinde]],
    'Calcula la producción y suma lo que ya hay.',`${stock} + ${lotes} × ${rinde} = ${stock+lotes*rinde}.`);
  if ([3,8,9].includes(i)) {
    e.n=34;
    e.frase=`Cada tanda consume ${ins[k]} de ${productos[k].toLowerCase()}. Usa ${ins[k]*lotes} unidades.`;
    e.pregunta='¿Cuántas tandas puedes hacer con esa cantidad?';
    e.campos=[['Tandas',lotes]];
    e.prueba=`${ins[k]*lotes} ÷ ${ins[k]} = ${lotes}.`;
    e.pista='Divide la cantidad entre lo que gasta cada tanda.';
  } else e.n=stock+lotes*rinde>20?46:0;
  return {e,i,lotes};
}
export function precio(s,i) {
  const local=[null,'huerto','huerto',null,'panaderia','panaderia','aula',null,'papeleria','papeleria'][i];
  const abierto=s.partida.hechas.includes(local)&&!s.partida.por_inaugurar.includes(local);
  return precios[i]+(abierto?Math.ceil(precios[i]/4):0);
}
export function vender(s,i,cantidad) {
  if (!Number.isInteger(cantidad) || cantidad<=0 || !(s.barrio.stock[i]>=cantidad)) return;
  const valor=cantidad*precio(s,i);
  const e=pedido('Puesto de venta',precio(s,i)>9&&cantidad>9?31:30,`Vendes ${cantidad} de ${productos[i].toLowerCase()} a ${precio(s,i)} ladrillos por unidad.`,
    '¿Cuánto debes cobrar?', [['Ladrillos',valor]],'Multiplica el precio por la cantidad.',`${cantidad} × ${precio(s,i)} = ${valor}.`);
  return {e,i,cantidad,valor};
}
export function encargar(s,orden) {
  if (!orden || s.tarea || s.partida.jornada.timbre) return false;
  s.serie++;
  s.tarea={tipo:'ciudad',lugar:'ciudad',orden,lista:[orden.e],resultados:[],fallos:0,ayuda:false};
  return true;
}
export function cobrarCiudad(s,datos) {
  const b=s.barrio, t=s.tarea, o=t.orden;
  let pago=0;
  if (o.lotes) {
    if (!disponible(s,o.i,o.lotes)) return 'Faltan ingredientes.';
    const [,,ins,rinde]=recetas[o.i];
    for (const [k,c] of Object.entries(ins)) b.stock[k]-=c*o.lotes;
    b.stock[o.i]+=rinde*o.lotes;
    return '+'+rinde*o.lotes+' · '+productos[o.i];
  }
  if (o.cantidad) {
    const hueco=capacidadDelAlmacen(s.partida,datos)-s.partida.ladrillos+topeDeLaHucha(datos)-s.partida.hucha;
    if (o.valor>hueco || b.stock[o.i]<o.cantidad) return 'Venta cancelada. Conservas los productos. Haz sitio en el almacén.';
    b.stock[o.i]-=o.cantidad;
    pago=o.valor;
  } else if (o.paso===b.paso) {
    b.paso++;
    pago=25;
  } else if (o.dia && !b.sucesos[o.dia]) {
    b.sucesos[o.dia]=true;
    pago=15;
  } else if (o.repetir!=null) return '¡Buen repaso!';
  else if (o.practica) {
    s.medallas++;
    return '¡Una medalla para tu libreta!';
  }
  const antes=s.partida.ladrillos+s.partida.hucha;
  s.partida=abonar(s.partida,datos,pago);
  const recibido=s.partida.ladrillos+s.partida.hucha-antes;
  return '+'+recibido+' ladrillos'+(recibido<pago?' · Ya no cabe más en el almacén ni en la hucha.':'');
}
