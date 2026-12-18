import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as eco from '../sim/economia.js';
import { construir, nueva, empezar, comprobar, siguiente, completada, talleres, amanecer, semana } from '../juego/partida.js';

const leer = nombre => JSON.parse(readFileSync(new URL('../datos/' + nombre + '.json', import.meta.url)));
const datos = leer('economia');
const { plantillas } = leer('problemas-tablon');

function resolver(s) {
  const t = s.tarea;
  const respuesta = t.lista[t.resultados.length].campos.map(c => c[1]);
  comprobar(s, datos, respuesta);
  const guardada = JSON.stringify(s);
  comprobar(s, datos, respuesta);
  assert.equal(JSON.stringify(s), guardada);
  siguiente(s);
}

test('Los cinco lugares se pueden abrir con cuentas, sin esperar al reloj', () => {
  const s = nueva(datos, 12);
  for (const id of ['papeleria', 'huerto', 'aula', 'panaderia']) {
    while (s.partida.ladrillos < eco.obraDelCatalogo(datos, id).precio) {
      empezar(s, 'tablon', plantillas);
      resolver(s);
      assert.ok(s.serie < 30);
    }
    const compra = eco.comprar(s.partida, datos, id, semana(s.partida), { usar_farol: true });
    assert.ok(compra.ok);
    s.partida = compra.partida;
    while (s.partida.obras.length) {
      empezar(s, id, plantillas);
      while (s.tarea) resolver(s);
      assert.ok(s.serie < 30);
    }
    assert.ok(!completada(s.partida, datos));
    s.partida = eco.inaugurar(s.partida, id);
  }
  assert.ok(completada(s.partida, datos));
});

test('El taller da medallas sin pago. Corregir tras recargar no da chispas', () => {
  const s = nueva(datos, 5);
  const antes = structuredClone(s.partida);
  empezar(s, 'reparto', plantillas);
  while (s.tarea) resolver(s);
  assert.deepEqual(s.partida, antes);
  assert.equal(s.medallas, 1);
  empezar(s, 'tablon', plantillas);
  comprobar(s, datos, [-1]);
  const copia = JSON.parse(JSON.stringify(s));
  resolver(copia);
  assert.equal(copia.partida.chispas_farol, 0);
  assert.ok(copia.partida.ladrillos > antes.ladrillos);
  amanecer(copia, datos);
  assert.equal(copia.partida.jornadas_jugadas, 2);
});

test('Las 45 plantillas y los talleres ofrecen respuestas numéricas en los tres niveles', () => {
  for (const nivel of [1, 2, 3]) {
    const s = nueva(datos, nivel);
    s.nivel = nivel;
    for (const plantilla of plantillas) {
      for (const lugar of Object.keys(talleres)) {
        empezar(s, lugar, [plantilla]);
        for (const e of s.tarea.lista) {
          assert.ok(e.pregunta && e.pista && e.prueba && e.campos.length);
          for (const [, valor] of e.campos) assert.ok(Number.isInteger(valor) && valor >= 0);
          resolver(s);
        }
      }
    }
  }
});

test('Tras la calle se puede subir a nivel 3, elegir obra y celebrar la fiesta', () => {
  const s = nueva(datos, 2345);
  assert.equal(construir(s, datos, 'cancela'), false);
  s.partida.hechas = datos.lugares.lista.map(l => l.id);
  for (let dia = 0; dia < 8; dia++) {
    for (const lugar of ['conserjeria', 'tablon', 'aula']) {
      empezar(s, lugar, plantillas);
      while (s.tarea) resolver(s);
    }
    amanecer(s, datos);
  }
  for (const ids of [['cancela'], ['fuente'], ['cole-2'], ['porche','albero'], ['naranjos'], ['cole-3']]) {
    for (const id of ids) {
      while (s.partida.ladrillos < eco.obraDelCatalogo(datos, id).precio) {
        empezar(s, 'tablon', plantillas);
        resolver(s);
      }
      assert.equal(construir(s, datos, id), true, id);
    }
    if (ids.length === 2) {
      s.partida = eco.elegirObra(s.partida, ids[1]);
      assert.equal(eco.obraDeLaFranja(s.partida), ids[1]);
    }
    while (s.partida.obras.length) {
      empezar(s, 'tablon', plantillas);
      resolver(s);
    }
    for (const id of ids) s.partida = eco.inaugurar(s.partida, id);
  }
  assert.equal(s.partida.nivel_cole, 3);
  assert.equal(eco.celebrarLaFiesta(s.partida, datos, 12).ok, true);
});
