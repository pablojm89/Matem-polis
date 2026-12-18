// Node 24. Base privada fuera de la raíz de documentos. Sin cuentas de terceros.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync, mkdirSync, statSync, createReadStream } from 'node:fs';
import { homedir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CRITERIOS_DEL_CURSO } from '../dominio/motor.js';
import { cargar, ficha, notas, errores } from '../juego/libreta.js';

const raiz=fileURLToPath(new URL('../',import.meta.url));
cargar(JSON.parse(readFileSync(join(raiz,'datos/mapa-destrezas.json'))));
const dir=process.env.MATEMOPOLIS_DATOS || join(homedir(),'.matemopolis');
mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(join(dir,'aula.sqlite'));
db.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS clase(id INTEGER PRIMARY KEY, clave TEXT UNIQUE, curso INTEGER, evento INTEGER);
CREATE TABLE IF NOT EXISTS alumno(id INTEGER PRIMARY KEY, clase INTEGER REFERENCES clase ON DELETE CASCADE,
  clave TEXT UNIQUE, revision INTEGER DEFAULT 0, libros INTEGER DEFAULT 0, partida TEXT);
CREATE TABLE IF NOT EXISTS tarea(clase INTEGER REFERENCES clase ON DELETE CASCADE, destino INTEGER,
  destreza INTEGER, hasta INTEGER, PRIMARY KEY(clase,destino));
CREATE TABLE IF NOT EXISTS nota(alumno INTEGER REFERENCES alumno ON DELETE CASCADE,
  periodo INTEGER, criterio TEXT, valor REAL, PRIMARY KEY(alumno,periodo,criterio));`);
const sql=q=>db.prepare(q);
const codigo=()=>randomBytes(16).toString('base64url');
const hash=k=>createHash('sha256').update(k).digest('hex');
const limite=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function exigir(ok,estado=400) { if (!ok) throw Object.assign(Error(),{estado}); }
const vigente=(clase,id)=>sql('SELECT destreza,hasta FROM tarea WHERE clase=? AND destino IN (0,?) AND hasta>? ORDER BY destino DESC LIMIT 1').get(clase,id,Date.now());
const libros=id=>sql('SELECT coalesce(sum(libros),0) as n FROM alumno WHERE clase=?').get(id).n;
function panel(clase,trimestre) {
  const {id,curso,evento}=clase;
  return {rol:'docente',id,curso,evento,trimestre,libros:libros(id),general:vigente(id,0),
    alumnos:sql('SELECT id,partida,libros FROM alumno WHERE clase=? ORDER BY id').all(id).map(a=>{
      const fila={id:a.id,libros:a.libros,encargo:vigente(id,a.id),destrezas:[],propuestas:{},
        notas:Object.fromEntries(sql('SELECT criterio,valor FROM nota WHERE alumno=? AND periodo=?').all(a.id,trimestre).map(x=>[x.criterio,x.valor]))};
      if (a.partida) {
        const s=JSON.parse(a.partida);
        ficha.slice(0,95).forEach(({id},n)=>{
          const p=s.perfil.destrezas[id];
          if (p?.n>0) fila.destrezas.push({n,total:p.n,primera:p.limpios,nivel:p.esc,
            errores:errores.filter(k=>p.errores[k]>=2).map(k=>[k,p.errores[k]])});
        });
        for (const f of notas(s,curso,trimestre)) if (Number.isFinite(f.nota)) fila.propuestas[f.codigo]=f.nota;
      }
      return fila;
    })};
}
function validar(s,curso) {
  exigir(s?.version===1 && s.partida?.jornada && s.perfil?.destrezas && limite(s.barrio?.libros,0,10000000));
  exigir(s.perfil.ajustes.plan.curso===curso && !s.perfil.ajustes.partidaDeCasa);
  for (const p of Object.values(s.perfil.destrezas)) {
    exigir(limite(p.n,0,10000000)&&limite(p.esc,1,3)&&limite(p.limpios,0,p.n)&&p.errores);
    for(const k of errores) exigir(p.errores[k]==null || limite(p.errores[k],0,p.n));
  }
  for(const t of [1,2,3]) notas(s,curso,t);
  // Solo textos del juego. Nunca se inserta marcado recibido en el panel docente.
  return JSON.stringify(s,(k,v)=>{
    exigir(!['__proto__','constructor','prototype'].includes(k));
    if (typeof v==='string') exigir(!/[<>"]/.test(v));
    return v;
  });
}
function api(q,clave) {
  const {accion,id,n,periodo=1}=q;
  exigir(limite(periodo,1,3));
  if (accion==='crear') {
    exigir([3,4].includes(q.curso));
    if (process.env.MATEMOPOLIS_ALTA) exigir(clave===process.env.MATEMOPOLIS_ALTA,403);
    const codigoDocente=codigo();
    sql('INSERT INTO clase(clave,curso) VALUES(?,?)').run(hash(codigoDocente),q.curso);
    return {codigoDocente};
  }
  const huella=hash(clave);
  const clase=sql('SELECT id,curso,evento FROM clase WHERE clave=?').get(huella);
  if (clase) {
    const cid=clase.id;
    if (id!=null && id!==0) exigir(limite(id,1,1e9) && sql('SELECT 1 FROM alumno WHERE clase=? AND id=?').get(cid,id),403);
    switch(accion) {
      case 'entrar':return panel(clase,periodo);
      case 'alta': {
        exigir(limite(n,1,40) && n+sql('SELECT count(*) n FROM alumno WHERE clase=?').get(cid).n<=60);
        return {codigos:Array.from({length:n},()=>{
          const clave=codigo();
          return {id:sql('INSERT INTO alumno(clase,clave) VALUES(?,?)').run(cid,hash(clave)).lastInsertRowid,clave};
        })};
      }
      case 'renovar': {
        exigir(id);
        const clave=codigo();
        sql('UPDATE alumno SET clave=? WHERE id=?').run(hash(clave),id);
        return {codigos:[{id,clave}]};
      }
      case 'encargar':
        exigir(id!=null && limite(n,-1,103) && limite(q.dias,1,35));
        if (n===-1) sql('DELETE FROM tarea WHERE clase=? AND destino=?').run(cid,id);
        else sql('INSERT OR REPLACE INTO tarea VALUES(?,?,?,?)').run(cid,id,n,Date.now()+q.dias*86400000);
        break;
      case 'evento':
        exigir(limite(n,-1,5));
        sql('UPDATE clase SET evento=? WHERE id=?').run(n===-1?null:n,cid);
        break;
      case 'nota':
        exigir(id && CRITERIOS_DEL_CURSO[clase.curso].map(c=>'MAT.'+clase.curso+'.'+c).includes(q.criterio));
        exigir(n===null || (Number.isFinite(n)&&n>=0&&n<=10));
        sql('INSERT OR REPLACE INTO nota VALUES(?,?,?,?)').run(id,periodo,q.criterio,n);
        break;
      case 'baja':
        exigir(id);
        sql('DELETE FROM alumno WHERE id=?').run(id);
        break;
      case 'eliminar':
        sql('DELETE FROM clase WHERE id=?').run(cid);
        return {fin:true};
      default: exigir(false,403);
    }
    return api({accion:'entrar',periodo},clave);
  }
  const a=sql('SELECT alumno.*,curso,evento FROM alumno JOIN clase ON clase.id=alumno.clase WHERE alumno.clave=?').get(huella);
  exigir(a,403);
  const info=()=>({rol:'alumno',id:a.id,curso:a.curso,evento:a.evento,libros:libros(a.clase),encargo:vigente(a.clase,a.id)?.destreza});
  if (accion==='entrar') return {...info(),revision:a.revision,s:JSON.parse(a.partida)};
  if (accion==='estado') return info();
  exigir(accion==='guardar',403);
  exigir(q.revision===a.revision,409);
  const partida=validar(q.s,a.curso);
  exigir(q.s.barrio.libros>=a.libros && q.s.barrio.libros-a.libros<=500);
  sql('UPDATE alumno SET revision=revision+1,partida=?,libros=? WHERE id=?').run(partida,q.s.barrio.libros,a.id);
  return {...info(),revision:a.revision+1};
}
const tipos={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const estatico=/^\/(index\.html|(?:juego|arte|datos|actividades|dominio|sim|nucleo|prototipo|prueba-ordenadores|ui)\/[\w./-]+)$/;
const servidor=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'");
  try {
    let path=req.url.split('?')[0];
    if (path==='/favicon.ico') path='/arte/icono-pestana.png';
    if (path==='/aula') {
      res.setHeader('Cache-Control','no-store');
      res.setHeader('Content-Type','application/json');
      exigir(req.method==='POST' && req.headers['content-type']==='application/json',405);
      let texto='';
      req.setEncoding('utf8');
      for await (const parte of req) {
        texto+=parte;
        exigir(texto.length<=1000000,413);
      }
      res.end(JSON.stringify(api(JSON.parse(texto),req.headers.authorization?.replace(/^Bearer /,'')||'')));
      return;
    }
    if (path.startsWith('/prueba-ordenadores/')) res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'");
    if (path.endsWith('/')) path+='index.html';
    const tipo=tipos[extname(path)];
    exigir(['GET','HEAD'].includes(req.method) && estatico.test(path) && !path.includes('..') && tipo && statSync(join(raiz,path),{throwIfNoEntry:false})?.isFile(),404);
    res.setHeader('Content-Type',tipo+(tipo.startsWith('image')?'':'; charset=utf-8'));
    createReadStream(join(raiz,path)).on('error',()=>res.destroy()).pipe(res);
  } catch(e) {res.writeHead(e.estado||400);res.end('{}');}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('Matemópolis preparada en el puerto '+servidor.address().port));
