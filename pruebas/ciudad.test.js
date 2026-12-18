import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nueva, comprobar, siguiente } from '../juego/partida.js';
import { preparar, fabricar, vender, encargar, misiones, eventos, zonas } from '../juego/ciudad.js';
import { cargar, ficha, perfil, practica, escalon, notas, recomendar } from '../juego/libreta.js';
import { capacidadDelAlmacen, topeDeLaHucha } from '../sim/economia.js';
const json=k=>JSON.parse(readFileSync(new URL('../datos/'+k+'.json',import.meta.url)));
const d=json('economia');
cargar(json('mapa-destrezas'));
function partida() {
  const s=nueva(d,10);
  preparar(s);
  perfil(s,3,false);
  return s;
}
function resolver(s,orden,fallar=false) {
  assert.ok(encargar(s,orden));
  const valores=orden.e.campos.map(c=>c[1]);
  if (fallar) comprobar(s,d,[valores[0]+1]);
  comprobar(s,d,valores);
  const antes=JSON.stringify(s);
  comprobar(s,d,valores);
  assert.equal(JSON.stringify(s),antes);
  siguiente(s);
}
test('El guardado anterior conserva el barrio y la migración es idempotente',()=>{
  const s=nueva(d,20);
  s.medallas=7;
  preparar(s).stock[2]=9;
  assert.equal(preparar(s).stock[2],9);
  assert.equal(s.medallas,7);
});
test('Las seis zonas avanzan en orden y al repetir se conserva la recompensa inicial',()=>{
  const s=partida();
  assert.equal(zonas.length,6);
  assert.equal(misiones.length,18);
  misiones.forEach((e,paso)=>{
    resolver(s,{e,paso},true);
    assert.equal(s.barrio.paso,paso+1);
    const total=s.partida.ladrillos+s.partida.hucha;
    resolver(s,{e,repetir:paso});
    assert.equal(s.partida.ladrillos+s.partida.hucha,total);
  });
  eventos.forEach((e,i)=>resolver(s,{e,dia:'1-'+i}));
  assert.equal(Object.keys(s.barrio.sucesos).length,6);
});
test('Los recursos cambian solo al resolver y las ventas nunca destruyen excedentes',()=>{
  const s=partida();
  assert.equal(fabricar(s,4,1),undefined);
  assert.equal(vender(s,0,-1),undefined);
  for(const k of [0,1,2,3,4,5,6,7,8,8,8,9]) resolver(s,fabricar(s,k,1));
  assert.deepEqual(s.barrio.stock,[4,2,1,0,0,3,2,0,0,1]);
  resolver(s,vender(s,9,1));
  assert.equal(s.barrio.stock[9],0);
  s.partida.ladrillos=capacidadDelAlmacen(s.partida,d);
  s.partida.hucha=topeDeLaHucha(d);
  resolver(s,vender(s,6,2));
  assert.equal(s.barrio.stock[6],2);
});
test('Las 95 familias generan respuestas enteras en los tres niveles y se pueden completar',()=>{
  const s=partida();
  s.manual=true;
  assert.equal(ficha.filter(x=>x.tipo!=='maestro').length,95);
  for(const nivel of [1,2,3]) {
    s.nivel=nivel;
    for(let i=0;i<95;i++) {
      const e=practica(s,i);
      assert.equal(e.nombre,ficha[i].nombre);
      assert.ok(e.campos.every(([,v])=>Number.isSafeInteger(v)&&v>=0&&v<1000000),e.nombre);
      resolver(s,{practica:true,e});
    }
  }
  assert.equal(s.medallas,285);
  assert.equal(notas(s,3,1).length,16);
  assert.equal(notas(s,4,2).length,17);
});
test('La práctica sube el escalón, registra errores repetidos y recomienda el repaso al volver',()=>{
  const s=partida();
  for(let i=0;i<9;i++) resolver(s,{practica:true,e:practica(s,33)});
  assert.ok(escalon(s,33)>1);
  for(let i=0;i<2;i++) resolver(s,{practica:true,e:practica(s,33)},true);
  assert.equal(s.perfil.destrezas[ficha[33].id].errores['Sobra una unidad'],2);
  assert.equal(recomendar(JSON.parse(JSON.stringify(s))),33);
});
