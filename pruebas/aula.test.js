import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nueva } from '../juego/partida.js';
import { perfil } from '../juego/libreta.js';
import { preparar } from '../juego/ciudad.js';

test('Plazas aisladas, tareas, revisión, control de versiones y revocación', {timeout:20000}, async t=>{
  const dir=mkdtempSync(join(tmpdir(),'aula-prueba-'));
  const server=spawn(process.execPath,['aula/servidor.mjs'],{cwd:new URL('../',import.meta.url),
    env:{...process.env,MATEMOPOLIS_DATOS:dir,MATEMOPOLIS_ALTA:'prueba',HOST:'127.0.0.1',PORT:'0'}});
  t.after(async()=>{
    if (server.exitCode===null) {server.kill();await once(server,'exit');}
    rmSync(dir,{recursive:true,force:true});
  });
  const [msg]=await once(server.stdout,'data');
  const origen='http://127.0.0.1:'+String(msg).trim().split(' ').pop();
  async function api(clave,accion,datos={},estado=200) {
    const r=await fetch(origen+'/aula',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+clave},
      body:JSON.stringify({accion,...datos})});
    assert.equal(r.status,estado,accion);
    return r.json();
  }
  assert.equal((await fetch(origen+'/aula/servidor.mjs')).status,404);
  assert.equal((await fetch(origen+'/.git/config')).status,404);
  await api('sin-acceso','crear',{curso:3},403);
  const alta=async()=> (await api('prueba','crear',{curso:3})).codigoDocente;
  const maestro=await alta(), otro=await alta();
  const {codigos:[a,b]}=await api(maestro,'alta',{n:2});
  const id=a.id;
  await api(otro,'renovar',{id},403);
  await api(a.clave,'alta',{n:2},403);
  await api(maestro,'encargar',{id:0,n:33,dias:7});
  await api(maestro,'encargar',{id,n:34,dias:1});
  assert.equal((await api(a.clave,'entrar')).encargo,34);
  assert.equal((await api(b.clave,'entrar')).encargo,33);
  await api(maestro,'evento',{n:5});
  assert.equal((await api(b.clave,'estado')).evento,5);
  const s=nueva(JSON.parse(readFileSync(new URL('../datos/economia.json',import.meta.url))),15);
  perfil(s,3,false);
  preparar(s).libros=2;
  await api(a.clave,'guardar',{s,revision:0});
  await api(a.clave,'guardar',{s,revision:0},409);
  assert.equal((await api(a.clave,'entrar')).s.barrio.libros,2);
  assert.equal((await api(b.clave,'entrar')).s,null);
  assert.equal((await api(b.clave,'estado')).libros,2);
  await api(maestro,'nota',{id,criterio:'MAT.3.1.1',n:8});
  const informe=await api(maestro,'entrar');
  assert.equal(informe.alumnos[0].notas['MAT.3.1.1'],8);
  assert.equal((await api(maestro,'entrar',{periodo:2})).alumnos[0].notas['MAT.3.1.1'],undefined);
  await api(maestro,'renovar',{id});
  await api(a.clave,'entrar',{},403);
  await api(maestro,'eliminar');
  await api(b.clave,'entrar',{},403);
});
