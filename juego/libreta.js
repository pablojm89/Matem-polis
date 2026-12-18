import { prepararMapa, adaptarMapaDelJuego, registrarRespuesta, crearPerfil, proponerNotas } from '../dominio/motor.js';
import { crearAzar, semillaDe } from '../nucleo/azar.js';

export let ficha, motor;
export function cargar(json) {
  ficha=json.destrezas;
  motor=prepararMapa(adaptarMapaDelJuego(json));
}
export function perfil(s, curso=3, casa=true) {
  s.perfil ??= crearPerfil({plan:{curso,trimestre:1},partidaDeCasa:casa});
}
export function notas(s,curso,trimestre) {
  return proponerNotas(s.perfil,motor,{curso,trimestre,hoy:s.partida.jornadas_jugadas}).criterios;
}
export function escalon(s,n) {
  return s.manual ? s.nivel : s.perfil?.destrezas[ficha?.[n]?.id]?.esc ?? s.nivel;
}
export function recomendar(s) {
  const d=s.perfil.destrezas;
  const pendientes=ficha.slice(0,95).map((f,n)=>({n,p:d[f.id]})).filter(({p})=>p?.n);
  return pendientes.find(({p})=>p.prox>0 && p.prox<=s.partida.jornadas_jugadas)?.n ??
    pendientes.sort((a,b)=>a.p.limpios/a.p.n-b.p.limpios/b.p.n)[0]?.n ?? 15;
}
export function apuntar(s,t,e,primera) {
  if (!s.perfil || e.n==null) return;
  const destreza=ficha[e.n].id;
  const p=s.perfil.destrezas[destreza], hoy=s.partida.jornadas_jugadas;
  const papel=p?.prox>0 && p.prox<=hoy?'repaso':'aprendizaje';
  registrarRespuesta(s.perfil,motor,{destreza,hoy,papel,escalon:e.nivel,modo:t.tipo==='taller'?'taller':'turno',
    resultado:primera?'primera':'corregida',conAyuda:t.ayuda,ayudaTrasIntentar:t.fallos>=2,
    error:t.error,conApoyo:!!e.material || !!e.matriz});
  const progreso=s.perfil.destrezas[destreza];
  if (progreso.fase==='situando') progreso.fase='aprendiendo';
}
export const errores=['Falta una unidad','Sobra una unidad','Segundo dato','Resultado menor','Resultado mayor'];
export function analizar(e,valores) {
  const i=e.campos.findIndex(([,v],j)=>v!==valores[j]);
  const dif=valores[i]-e.campos[i][1];
  return errores[i>0?2:dif===-1?0:dif===1?1:dif<0?3:4];
}

// Una familia de práctica por destreza, en el orden del mapa curricular.
// En las producciones abiertas solo se comprueba la parte numérica.
export function practica(s,n) {
  const nivel=escalon(s,n), azar=crearAzar(semillaDe(s.semilla,s.serie,n));
  const elegir=lista=>azar.elegir(lista);
  const a=elegir([2,3,4,5])+nivel, b=elegir([2,3,4,5,6,7,8,9]), c=nivel+1;
  const u=a*10+b, v=u*10+c, w=v*10+b, m=a*b, k=elegir([2,5,10]);
  const r=elegir([3,4,6]), h=elegir([7,8,9]);
  const dinero=['monedas',100,50,20,10,5,2,1];
  const pregunta=(frase,valor,pista,unidad='Resultado',material)=>({n,nivel,nombre:ficha[n].nombre,
    frase,pregunta:'¿Cuál es tu respuesta?',campos:[[unidad,valor]],pista,prueba:pista+' Resultado · '+valor+'.',material});
  const cuenta=(texto,v,pista)=>pregunta(texto+' = ?',v,pista);
  const opcion=(texto,opciones,correcta,pista)=>{
    const lista=opciones.slice(), inicio=elegir([0,1,2])%lista.length;
    lista.push(...lista.splice(0,inicio));
    return pregunta(texto+' '+lista.map((x,i)=>(i+1)+') '+x).join(' · '),lista.indexOf(correcta)+1,pista,'N.º de opción');
  };
  switch(n) {
    case 0:return nivel===3?cuenta(`${a+b} − ${a}`,b,'Quita las unidades una a una.'):cuenta(`${a} + ${b}`,a+b,'Cuenta hacia delante.');
    case 1:return cuenta(`${a*10+1} + ${10+b-1}`,u+10,'Suma decenas y unidades por separado.');
    case 2:return pregunta(`${a} centenas, ${b} decenas y ${c} unidades.`,v,'Coloca cada cifra en su posición.');
    case 3:return pregunta(`Escribe el mayor de ${v}, ${v-10} y ${v+1}.`,v+1,'Compara de izquierda a derecha.');
    case 4:case 11:case 85:return pregunta(`Sigue el patrón · ${u}, ${u+a}, ${u+2*a}, …`,u+3*a,'Resta dos términos seguidos y repite el salto.');
    case 5:return pregunta(`La mitad de ${2*u}.`,u,'Reparte en dos partes iguales.');
    case 6:return pregunta(`Llevas ${a} billetes de 5 € y ${b} monedas de 1 €. ¿Cuánto tienes?`,5*a+b,'Suma el valor de los billetes y el de las monedas.','Euros');
    case 7:return pregunta('Mira el reloj. ¿Qué hora marca por la mañana? Escribe solo la hora, sin los minutos.',a,'Mira la aguja corta.','Hora',['reloj',a,30]);
    case 8:return pregunta(`Hay ${a+b} globos y estallan ${a}. ¿Cuántos quedan?`,b,'Resta los que estallan.');
    case 9:return pregunta(`${a} millares, ${b} centenas, ${c} decenas y ${b} unidades.`,w,'Empieza por los millares.');
    case 10:return pregunta(`Ordena ${w+10}, ${w-100} y ${w}. Escribe el del medio.`,w,'Compara primero los millares.');
    case 12:return pregunta(`Vas en el puesto ${u} y adelantas a ${a} personas. ¿Qué puesto ocupas?`,u-a,'Acercarse a la meta reduce el número de puesto.');
    case 13:return pregunta('Pasa a cifras el número romano '+'X'.repeat(c)+['','','II','III','IV','V','VI','VII','VIII','IX'][b]+'.',10*c+b,'X vale 10. Una I antes de V o X resta uno.');
    case 14:return pregunta(`Redondea ${v} a la centena más próxima.`,Math.round(v/100)*100,'Si las decenas son cinco o más, sube una centena.');
    case 15:return cuenta(`${u} + ${b}`,u+b,'Completa primero una decena.');
    case 16:return pregunta(`¿Cuánto falta de ${v} a 1000?`,1000-v,'Completa centenas y después llega a mil.');
    case 17:return cuenta(`${a*100} + ${b*10}`,100*a+10*b,'Cuenta decenas.');
    case 18:return cuenta(`${v} + 89`,v+89,'Suma 90 y quita 1.');
    case 19:return cuenta(`${v} − 87`,v-87,'Resta 90 y devuelve 3.');
    case 20:return cuenta(`${w} − ${v}`,w-v,'Alinea las unidades.');
    case 21:return cuenta(`${v} + 99`,v+99,'Suma cien y compensa.');
    case 22:return pregunta(`Redondea ${u} y ${m} a decenas antes de sumarlos.`,10*(Math.round(u/10)+Math.round(m/10)),'Redondea cada sumando por separado.');
    case 23:return pregunta(`Llevas ${u} € y la compra vale ${u+a} €. ¿Cuánto dinero falta?`,a,'Compara las dos cantidades.','Euros');
    case 24:return pregunta('¿Cuántos panes hay en las bandejas llenas?',m,'Multiplica filas por columnas.','Panes',['bandejas',a,b]);
    case 25:case 26:case 27:case 29:case 30:case 31:case 32:{
      const x=({25:k,26:r,27:h,29:10**nivel,30:v,31:u,32:25})[n], y=n===31?10+b:b;
      return cuenta(`${x} × ${y}`,x*y,'Descompón un factor y suma los productos parciales.');
    }
    case 28:case 52:return pregunta(`Rafa vende ${u} panes y Lola el triple. ¿Cuántos vende Lola?`,3*u,'Suma la misma cantidad tres veces.');
    case 33:return {...pregunta(`Reparte ${m+1} lápices en grupos de ${a}.`,b,'Busca el múltiplo anterior.'),campos:[['Grupos completos',b],['Sobran',1]],prueba:`${b} × ${a} + 1 = ${m+1}.`};
    case 34:return cuenta(`${u*b} ÷ ${b}`,u,'Busca un número que al multiplicar por el divisor dé el dividendo.');
    case 35:return pregunta(`Divisor ${a}, cociente ${b}, resto 1. ¿Cuál era el dividendo?`,m+1,'Multiplica divisor por cociente y suma el resto.');
    case 36:return pregunta(`Un cuarto de ${4*u} litros.`,u,'Divide entre cuatro.');
    case 37:return pregunta(`Hay ${a} piezas pintadas de ${a+c} iguales. ¿Qué denominador tiene la fracción pintada?`,a+c,'Cuenta todas las partes.');
    case 38:return pregunta(`¿Cuál es el denominador de la fracción mayor entre 1/${a} y 1/${a+1}?`,a,'Con menos partes, cada una es mayor.');
    case 39:return pregunta(`Calcula ${c}/${c+1} de ${b*(c+1)}.`,b*c,'Divide entre el denominador y multiplica por el numerador.');
    case 40:return pregunta(`Forma ${a} € y ${u} céntimos.`,a*100+u,'Un euro son cien céntimos.','Céntimos',dinero);
    case 41:return pregunta(`Pagas 1 € por algo que cuesta ${u} céntimos. ¿Cuánto te devuelven?`,100-u,'Completa hasta cien.','Céntimos',dinero);
    case 42:return pregunta(`Tique · ${b} gomas a ${a} céntimos y una libreta de 90 céntimos. ¿Total?`,m+90,'Calcula las gomas primero.','Céntimos');
    case 43:return pregunta(`Ingresas ${v} € y gastas ${u} €. ¿Cuánto ahorras?`,v-u,'Resta los gastos.','Euros');
    case 44:return pregunta(`${a} zumos sueltos a ${b} € cada uno o un lote de ${a} por ${m-2} €. ¿Cuánto ahorras con el lote?`,2,'Compara los precios totales.');
    case 45:return opcion(`¿Qué operación reparte ${m} panes por igual entre ${b} mesas?`,['Sumar','Multiplicar','Dividir'],'Dividir','Busca grupos iguales.');
    case 46:return pregunta(`Había ${u} vecinos y llegan ${b}. ¿Cuántos hay ahora?`,u+b,'Junta los dos grupos.');
    case 47:return pregunta(`Coloca ${m+1} libros en cajas de ${b}. ¿Cuántas cajas necesitas como mínimo?`,a+1,'Reserva una caja para los que sobran.');
    case 48:return pregunta(`${a} mesas, ${b} sillas por mesa y ${v} libros. Copia el dato que sobra para contar sillas.`,v,'Solo importan mesas y sillas.');
    case 49:case 50:return pregunta(`Llegan ${a} cajas de ${b} huevos y se rompen ${c}. ¿Cuántos quedan?`,m-c,'Multiplica y después resta.');
    case 51:return pregunta(`Tras regalar ${a} cromos quedan ${u}. ¿Cuántos había?`,u+a,'Deshaz el regalo.');
    case 53:return pregunta(`Hay ${a} sabores y ${b} coberturas. ¿Cuántas parejas distintas puedes elegir?`,m,'Cada sabor se combina con todas las coberturas.');
    case 54:return pregunta(`Crea un pedido con panes de 2 € y zumos de 1 € para gastar ${u} €. Si eliges ${a} panes, ¿cuántos zumos faltan?`,u-2*a,'Calcula lo que queda tras pagar el pan.');
    case 55:return pregunta(`Inventa en voz alta un pedido de ${a} cajas con ${b} objetos por caja. Comprueba el total aquí.`,m,'Explica qué estás multiplicando.');
    case 56:return pregunta(`Tachón escribió ${a} × ${b} = ${m+1}. Corrige el resultado.`,m,'Comprueba mediante suma repetida.');
    case 57:return pregunta(`Usa la calculadora y comprueba ${v} × ${u}.`,v*u,'Estima primero para detectar errores al teclear.');
    case 58:return opcion('¿Con qué medirías la masa de una sandía?',['Regla','Balanza','Jarra'],'Balanza','Busca un instrumento que mida gramos.');
    case 59:return opcion('Elige la medida razonable para un lápiz.',['15 cm','15 km','15 m'],'15 cm','Compáralo con una regla escolar.');
    case 60:return pregunta(`Una cinta va desde la marca ${a} hasta la ${u} de una regla. ¿Cuánto mide?`,u-a,'La regla no empieza en cero.','Centímetros');
    case 61:return pregunta(`¿Cuántas casillas cubren el suelo?`,m,'Cuenta por filas.','Casillas',['suelo',a,b]);
    case 62:return pregunta(`Completa 1 kg. En la balanza hay ${u*10} g.`,1000-u*10,'Completa hasta mil.','Gramos',['pesas',500,200,100,50,20,10]);
    case 63:return pregunta(`${a} kg a ${b} € por kilo. ¿Cuánto pagas?`,m,'Multiplica masa por precio.','Euros');
    case 64:return pregunta(`Una jarra marca ${a} divisiones de 50 ml cada una. ¿Cuánto contiene?`,a*50,'Suma grupos de 50.','Mililitros');
    case 65:return opcion('¿Cuánto puede contener una taza?',['200 ml','200 l','2 ml'],'200 ml','Piensa en una botella de un litro.');
    case 66:return pregunta(`Pasa ${u} m a centímetros.`,u*100,'Cada metro tiene cien centímetros.');
    case 67:return pregunta(`Pasa ${a} kg y ${u} g a gramos.`,1000*a+u,'Un kilo son mil gramos.');
    case 68:return pregunta(`Entre ${a} m y ${a*100+b} cm, escribe la menor en centímetros.`,a*100,'Usa una misma unidad.');
    case 69:return pregunta(`¿Cuántos trozos enteros de ${b} cm salen de una cinta de ${m+1} cm?`,a,'Divide sin contar el sobrante.');
    case 70:return pregunta(`¿Cuántos ángulos rectos tienen en total ${a} cuadrados separados?`,4*a,'Cuenta las esquinas de cada cuadrado.');
    case 71:case 73:return pregunta(`Sales a las 0${a}:50 y llegas a las 0${a+1}:0${b}. ¿Cuánto dura el viaje?`,10+b,'Cuenta hasta la hora en punto y añade los minutos.','Minutos',['reloj',a,50]);
    case 72:return pregunta(`Hoy es ${a} de mayo. ¿Qué día será dentro de ${b} días?`,a+b,'Mañana cuenta como un día.');
    case 74:case 75:return pregunta(`Un rectángulo mide ${a} cm por ${b} cm. ¿Qué perímetro tiene?`,2*(a+b),'Recorre los cuatro lados.','Centímetros',n===74?['suelo',a,b]:null);
    case 76:return pregunta(`¿Cuántos lados tienen ${a} triángulos separados?`,a*3,'Cada triángulo tiene tres lados.');
    case 77:return opcion('¿Cómo son dos rectas que se cruzan formando cuatro ángulos rectos?',['Paralelas','Perpendiculares','Coincidentes'],'Perpendiculares','Piensa en una cruz.');
    case 78:return pregunta(`¿Cuántas caras hay en ${a} cubos separados?`,a*6,'Cuenta también la base y la cara superior.');
    case 79:return pregunta(`Parte cada uno de ${b} cuadrados por una diagonal. ¿Cuántos triángulos salen?`,2*b,'Cada diagonal divide un cuadrado en dos.');
    case 80:return pregunta(`Un punto está a ${a} cuadros del espejo. ¿Qué distancia lo separa de su reflejo?`,2*a,'La distancia al eje se repite al otro lado.');
    case 81:case 82:case 83:return pregunta(`Empiezas en la columna ${u}. Haz ${a} pasos → y ${b} pasos ←. ¿En qué columna acabas?`,u+a-b,'Suma a la derecha y resta a la izquierda.');
    case 84:return pregunta(`El robot tenía que avanzar ${u} pasos y ha dado ${u+b}. ¿Cuántos debe retroceder?`,b,'Compara destino y posición.');
    case 86:return pregunta(`${a} × □ = ${m}. Completa el hueco.`,b,'Prueba la operación inversa.');
    case 87:return opcion(`¿Qué expresión vale lo mismo que ${a} × ${b}?`,[`${m-1} + 1`,`${m} + 1`,`${m} − 1`],`${m-1} + 1`,'Resuelve ambos lados.');
    case 88:case 92:return pregunta('¿Cuántos votos más tiene Sol que Luna?',b,'Compara la longitud de las barras.','Votos',['barras',a+b,a]);
    case 89:return pregunta(`Cada ★ representa ${c} puntos. ¿Cuántos puntos hay? `+'★'.repeat(a),a*c,'Aplica el valor de cada símbolo.');
    case 90:return pregunta('Haz un gráfico en papel. ¿Cuántas veces hay sol? '+'☀ ☁ '.repeat(a)+'☀',a+1,'Haz una marca por cada sol.');
    case 91:return pregunta(`Busca la moda · ${u}, ${a}, ${u}, ${b}, ${u}.`,u,'Busca el valor que más se repite.');
    case 93:return opcion(`Una bolsa tiene solo ${a} bolas azules. Sacar una roja es…`,['Seguro','Posible','Imposible'],'Imposible','Mira qué colores hay.');
    case 94:return opcion(`Hay ${a+b} bolas rojas y ${a} verdes. ¿Qué color es más probable?`,['Rojo','Verde','Igual'],'Rojo','Compara cuántas hay de cada color.');
    default:throw Error('Esta actividad necesita observación docente.');
  }
}
