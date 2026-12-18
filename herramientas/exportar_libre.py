"""Empaqueta solo la partida libre en un HTML para abrir directamente en el navegador."""
import base64
import json
from pathlib import Path
import re
import sys

RAIZ = Path(__file__).resolve().parents[1]


def uri(tipo, datos):
    return 'data:' + tipo + ';base64,' + base64.b64encode(datos).decode('ascii')


def imagen(nombre):
    ruta = RAIZ / 'arte' / nombre
    return uri('image/' + ruta.suffix[1:], ruta.read_bytes())


def exportar(destino):
    # El mapa de importaciones conserva los módulos compartidos sin instalar un empaquetador.
    modulos = {}

    def modulo(ruta):
        nombre = 'barrio/' + ruta.relative_to(RAIZ).as_posix()
        if nombre not in modulos:
            texto = re.sub(r"(?m)^(import .*? from )'(.+?)'", lambda m:
                           m[1] + "'" + modulo((ruta.parent / m[2]).resolve()) + "'", ruta.read_text())
            modulos[nombre] = uri('text/javascript', texto.encode())
        return nombre

    principal = modulo(RAIZ / 'juego/inicio.js')
    html = (RAIZ / 'index.html').read_text()
    css = (RAIZ / 'juego/estilo.css').read_text()
    css = css.replace('../arte/lamina-calle-colegio.webp', imagen('lamina-calle-colegio.webp'))
    html = html.replace('<link rel="stylesheet" href="juego/estilo.css">', '<style>' + css + '</style>')
    html = re.sub(r'"arte/([\w.-]+)"', lambda m: '"' + imagen(m[1]) + '"', html)
    recursos = {p.stem: uri('image/webp', p.read_bytes())
                for carpeta in ('arte', 'juego/arte', 'juego/zonas') for p in (RAIZ / carpeta).glob('*.webp')}
    datos = {k: json.loads((RAIZ / 'datos' / (k + '.json')).read_text())
             for k in ('economia', 'problemas-tablon', 'mapa-destrezas')}
    catalogo = json.loads((RAIZ / 'datos/arte.json').read_text())
    datos['arte'] = {k: {'nombre': f['nombre'], 'lote': f['lote']} for k, f in catalogo.items()
                     if not k.startswith('_') and f['lote'] in (1, 2)}
    carga = '<script type="importmap">' + json.dumps({'imports': modulos}) + '</script>'
    contenido = json.dumps({'imagenes': recursos, 'datos': datos}).replace('<', r'\u003c')
    carga += '<script id="sin-red" type="application/json">' + contenido + '</script>'
    carga += '<script type="module">import "' + principal + '"</script>'
    html = html.replace('<script type="module" src="juego/inicio.js"></script>', carga)
    destino.write_text(html)


if __name__ == '__main__':
    exportar(Path(sys.argv[1]))
