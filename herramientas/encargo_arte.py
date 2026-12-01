#!/usr/bin/env python3
"""Genera el encargo de imágenes de un lote (para ChatGPT) a partir de datos/arte.json.

Uso (desde la raíz del repositorio):

  python3 herramientas/encargo_arte.py 0             escribe arte/lote-0/ENCARGO.md y arte/lote-0/ISSUE.md
  python3 herramientas/encargo_arte.py               lo mismo para todos los lotes que tengan algo que pedir
  python3 herramientas/encargo_arte.py --comprobar   no escribe nada: avisa si el catálogo o los encargos están descuadrados
  python3 herramientas/encargo_arte.py --recomponer  vuelve a montar el texto completo («encargo») de cada imagen
  python3 herramientas/encargo_arte.py --elegir-estilo cartulina
                                                     fija el estilo y monta el texto de las imágenes «pendiente-del-estilo»
  python3 herramientas/encargo_arte.py --elegir-tono a
                                                     fija el tono (a o b) de los personajes y figuritas de la calle
  python3 herramientas/encargo_arte.py --subido 0     después de subir el encargo a GitHub: escribe en ISSUE.md el
                                                     repositorio, la rama y el commit, para que el issue salga completo
  python3 herramientas/encargo_arte.py --lanzado 0 23
                                                     apunta que el lote 0 se ha lanzado en el issue n.º 23
  python3 herramientas/encargo_arte.py --plantilla   dibuja las plantillas de arte/referencias/: la base de los edificios,
                                                     la del edificio de dos plantas, la base doble del colegio y la lámina
                                                     de la calle; y recoloca a su tamaño los personajes aprobados que se
                                                     adjuntan (arte/referencias/a-tamano/). Necesita Pillow
  python3 herramientas/encargo_arte.py --help        enseña esta ayuda y no hace nada más

Con --raiz <carpeta> trabaja sobre otra copia del juego (para pruebas). Una opción que no está en esta lista
no se ejecuta: el programa avisa y termina sin tocar nada.

Las rutas que se le dan a ChatGPT (`arte/...`, con el juego en la raíz de su repositorio) se sacan de git: si el
juego vive dentro de una carpeta de otro repositorio, el encargo y el issue salen con las rutas de allí.

Cómo está pensado (igual que en La Lupa, con un encargo por lote):
- datos/arte.json es la única lista válida. Las claves que empiezan por «_» son comunes
  (estilos, vistas, prohibiciones, lotes); las demás son una imagen cada una.
- El texto completo de cada imagen («encargo») se monta siempre con componer(): estilo + mundo +
  tono + vista + qué se ve + solo lo pedido + imágenes de entrada + formato + lo que nunca debe aparecer.
  Nadie lo escribe a mano: si se cambia un trozo, se ejecuta --recomponer.
- El texto de una imagen ya aprobada o descartada no se vuelve a montar: se queda como el texto con el que
  se dibujó, aunque después cambien las piezas comunes (así el lote 0 conserva lo que de verdad se pidió).
  Tampoco el de una imagen entregada (la primera vez o al volver de una corrección) ni el de una en «editar»:
  ya está dibujada con ese texto, y lo que se pide en «editar» es su recuadro de corrección, que no depende de él.
  Solo «repetir» lo vuelve a montar con las piezas de hoy, porque entonces se dibuja otra vez desde cero.
- Una imagen de entrada `arte/referencias/aprobadas/<id>.png` cuyo <id> es de ese mismo lote y todavía no está
  aprobado es de una segunda tanda: el encargo la lista como «todavía no está» y --subido no la exige.
- El encargo solo lista lo que falta: lo entregado, aprobado o descartado no aparece.
- Lo que Pablo manda corregir sale en el encargo con su propio recuadro, también listo para pegar:
  «editar» pide cambiar solo lo de la nota sobre la imagen entregada (arte/referencias/para-editar/<id>.png);
  «repetir» es el texto de siempre con la corrección añadida al final.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Estados de una imagen, en el orden en que los recorre.
ESTADOS = (
    "pendiente-del-estilo",   # descrita; su texto de encargo espera a que el lote 0 decida el estilo
    "lista-para-encargar",    # con texto completo; su lote todavía no se ha lanzado
    "encargada",              # el lote está lanzado (hay issue)
    "entregada",              # integrada como .webp; espera la revisión de Pablo
    "editar",                 # Pablo pide un cambio sobre la imagen entregada (ver nota_revision)
    "repetir",                # Pablo pide repetirla desde cero (ver nota_revision)
    "aprobada",               # vale
    "descartada",             # no se va a usar
)
SE_PIDEN = ("lista-para-encargar", "encargada", "editar", "repetir")
CERRADAS = ("aprobada", "descartada")   # su «encargo» es el texto con el que se dibujaron: ya no se vuelve a montar
FIJAS = CERRADAS + ("entregada", "editar")  # tampoco el de lo ya dibujado que espera veredicto, ni el de lo que se
                                            # edita (su recuadro de corrección sale de la nota, en texto_a_pegar).
                                            # Al volver una corrección pasa de «editar» a «entregada» y sigue fijo.
TIPOS = ("edificio", "personaje", "lamina", "hoja", "fondo", "objeto", "icono")
ID_VALIDO = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def leer(raiz=RAIZ):
    return json.loads((raiz / "datos" / "arte.json").read_text(encoding="utf-8"))


def escribir(arte, raiz=RAIZ):
    (raiz / "datos" / "arte.json").write_text(json.dumps(arte, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


CARPETA_POR_DEFECTO = ""   # el juego está en la raíz de su repositorio (pablojm89/Matem-polis)


def git(raiz, *orden):
    """Ejecuta una orden de git en la carpeta del juego. Devuelve su salida, o None si falla o no hay git."""
    try:
        r = subprocess.run(["git", "-C", str(raiz), *orden], capture_output=True, text=True)
    except OSError:
        return None
    return r.stdout.strip() if r.returncode == 0 else None


def carpeta_del_juego(raiz=RAIZ):
    """La ruta del juego dentro de su repositorio, tal como la ve ChatGPT en GitHub: «» si el juego está en la raíz
    (como en pablojm89/Matem-polis) y «carpeta/» si vive dentro de una carpeta de otro repositorio. Fuera de git
    (un zip descargado, una copia de prueba), la raíz."""
    prefijo = git(raiz, "rev-parse", "--show-prefix")
    return CARPETA_POR_DEFECTO if prefijo is None else prefijo


def huella(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def imagenes(arte, lote=None):
    """Las entradas que son imágenes, en el orden del catálogo (o las de un lote, por su «orden»)."""
    pares = [(i, e) for i, e in arte.items() if not i.startswith("_")]
    if lote is None:
        return pares
    return sorted((p for p in pares if p[1]["lote"] == lote), key=lambda p: p[1].get("orden", 0))


def estilo_de(arte, e):
    """Clave del estilo con el que se dibuja esta imagen: el suyo o, si no dice nada, el elegido."""
    return e.get("estilo") or arte.get("_estilo_elegido")


LLEVAN_TONO = ("personaje", "hoja-figuritas")   # lo que tiene cara: los personajes y las hojas de figuritas
                                                # (salvo lo marcado «sin_tono»: Céntimo, que es un gato)


def tono_de(arte, e):
    """Clave del tono de esta imagen: el suyo (las muestras del lote 0) o, para lo que tiene cara y se dibuja
    con el estilo elegido (la calle), el tono que Pablo eligió en el lote 0. None si no lleva tono."""
    if e.get("tono"):
        return e["tono"]
    if e.get("estilo") or e.get("sin_tono"):  # las muestras del lote 0 no heredan nada; el gato, tampoco
        return None
    if (e.get("vista") or e.get("tipo")) in LLEVAN_TONO:
        return arte.get("_tono_elegido")
    return None


def texto_estilo(arte, e):
    """El ESTILO de una imagen. Si el estilo tiene una frase aparte para las personas, solo se añade donde las
    hay (personajes y figuritas): en un edificio «sin personas» sobraría."""
    estilo = arte["_estilos"][estilo_de(arte, e)]
    texto = estilo["texto"]
    if estilo.get("personas") and (e.get("vista") or e.get("tipo")) in LLEVAN_TONO and not e.get("sin_tono"):
        texto += " " + estilo["personas"]
    return texto


def texto_formato(arte, e):
    ancho, alto = e["tamano"]
    forma = "cuadrada" if ancho == alto else ("apaisada" if ancho > alto else "vertical")
    return (
        f"Imagen {forma} de {ancho} × {alto} píxeles; si no puedes dar ese tamaño exacto, la misma proporción "
        f"y como mínimo ese tamaño. " + arte["_vistas"]["transparente" if e["transparente"] else "opaco"]
    )


def texto_entradas(e):
    refs = e.get("referencias") or []
    if not refs:
        return None
    return "adjúntalas en este orden. " + " ".join(
        f"Imagen {n}, `{r['archivo']}`: {r['funcion']}." for n, r in enumerate(refs, 1))


def mundo_de(arte, e):
    """El MUNDO de una imagen: el barrio entero (decorado, paleta y luz) o, para lo que no lleva suelo ni fondo
    (personajes y figuritas), uno corto, sin decorado."""
    if (e.get("vista") or e.get("tipo")) in LLEVAN_TONO and arte.get("_estilo_personas"):
        return arte["_estilo_personas"]
    return arte["_estilo"]


def texto_tono(arte, e):
    """El TONO de una imagen, o None. A lo que hereda el tono elegido (la calle) se le añade la frase que dice
    quién manda cuando el tono y el gesto piden cosas distintas."""
    tono = tono_de(arte, e)
    if not tono:
        return None
    texto = arte["_tonos"][tono]["texto"]
    if not e.get("tono") and arte.get("_tono_y_gesto"):
        texto += " " + arte["_tono_y_gesto"]
    return texto


def componer(arte, id_, e):
    """Texto completo del encargo de una imagen, listo para pegarlo en ChatGPT.

    Devuelve None si todavía no se puede montar (no hay estilo decidido para esa imagen).
    """
    clave = estilo_de(arte, e)
    if not clave:
        return None
    estilo = texto_estilo(arte, e)
    partes = []
    solo_lo_pedido = arte.get("_solo_lo_pedido")
    if e.get("modo") == "edicion":
        # Si la imagen que se edita está entre las de entrada (la aprobada, ya colocada en su sitio), se dice cuál
        # adjuntar; si no (el nivel 2 del lote 0, que se pidió en la misma conversación), la frase de siempre.
        aprobada = f"arte/referencias/aprobadas/{e['desde']}.png"
        if any(r["archivo"] == aprobada for r in e.get("referencias") or []):
            adjunta = f"adjunta `{aprobada}`, que es esa imagen ya aprobada y colocada en su sitio"
        else:
            adjunta = "adjúntala o usa la que acabas de generar"
        partes.append(
            f"ARCHIVO: `{id_}.png`. Es una EDICIÓN de la imagen `{e['desde']}.png` ({adjunta}): no la dibujes de "
            f"nuevo desde cero. Juego: {arte['_juego']['en_una_linea']}"
        )
        partes.append("CAMBIA SOLO ESTO: " + e["descripcion"])
        partes.append("CONSERVA EXACTAMENTE: " + e["conserva"])
        if solo_lo_pedido:
            partes.append("SOLO LO PEDIDO: " + solo_lo_pedido)
        partes.append("ESTILO (el mismo de la imagen original): " + estilo)
    else:
        partes.append(f"ARCHIVO: `{id_}.png`. Juego: {arte['_juego']['en_una_linea']}")
        partes.append("ESTILO: " + estilo)
        partes.append("MUNDO: " + mundo_de(arte, e))
        tono = texto_tono(arte, e)
        if tono:
            partes.append("TONO: " + tono)
        partes.append("VISTA: " + arte["_vistas"][e.get("vista") or e["tipo"]])
        que = e["descripcion"]
        if e.get("celdas"):
            que += " Elementos, en este orden: " + " ".join(f"({n}) {c}" for n, c in enumerate(e["celdas"], 1))
        partes.append("QUÉ SE VE: " + que)
        if solo_lo_pedido:
            partes.append("SOLO LO PEDIDO: " + solo_lo_pedido)
    entradas = texto_entradas(e)
    if entradas:
        partes.append("IMÁGENES DE ENTRADA: " + entradas)
    partes.append("FORMATO: " + texto_formato(arte, e))
    partes.append("NUNCA: " + arte["_nunca"])
    return "\n\n".join(partes)


def ruta_para_editar(id_):
    """Dónde deja el integrador, en PNG, la imagen entregada que Pablo ha mandado editar."""
    return f"arte/referencias/para-editar/{id_}.png"


def texto_a_pegar(arte, id_, e):
    """El texto del recuadro de una imagen en el encargo. Casi siempre es su «encargo»; si Pablo ha pedido una
    corrección, es un texto completo distinto, también listo para pegar:
    - «editar»: una edición de la imagen entregada que cambia solo lo de la nota y conserva lo demás;
    - «repetir»: el texto de siempre, desde cero, con la corrección añadida al final.
    """
    nota = e.get("nota_revision", "")
    ronda = e.get("ronda", 2)
    if e["estado"] == "repetir":
        return (e["encargo"] + f"\n\nCORRECCIÓN (ronda {ronda}): la versión anterior no valió. Dibújala de nuevo desde "
                f"cero con todo lo anterior y, además, esto: {nota}")
    if e["estado"] == "editar":
        estilo = texto_estilo(arte, e)
        return "\n\n".join([
            f"ARCHIVO: `{id_}.png`. Es una EDICIÓN de la imagen adjunta, `{ruta_para_editar(id_)}`, que es la que "
            f"entregaste antes (corrección, ronda {ronda}): no la dibujes de nuevo desde cero. "
            f"Juego: {arte['_juego']['en_una_linea']}",
            "CAMBIA SOLO ESTO: " + nota,
            "CONSERVA EXACTAMENTE: todo lo demás. La misma composición, la misma cámara, la misma luz, los mismos "
            "colores, el mismo tamaño y la misma posición en la imagen; en los edificios, la base de rombo en su "
            "sitio; en los personajes, la misma cara, el mismo pelo y la misma ropa. Si la imagen adjunta mide menos "
            "que lo que pide FORMATO (puede ser una copia reducida), entrega igualmente al tamaño de FORMATO: la misma "
            "proporción y el motivo ocupando la misma parte de la imagen.",
            "ESTILO (el mismo de la imagen adjunta): " + estilo,
            "FORMATO: " + texto_formato(arte, e),
            "NUNCA: " + arte["_nunca"],
        ])
    return e["encargo"]


def recomponer(arte):
    """Monta de nuevo el «encargo» de todas las imágenes que ya tienen estilo. Devuelve cuántas cambian."""
    cambios = 0
    for id_, e in imagenes(arte):
        if e["estado"] in FIJAS and e.get("encargo"):
            continue                                  # se queda con el texto con el que se dibujó
        nuevo = None if e["estado"] == "pendiente-del-estilo" else componer(arte, id_, e)
        if e.get("encargo") != nuevo:
            e["encargo"] = nuevo
            cambios += 1
    return cambios


def problemas(arte):
    """Lista de descuadres del catálogo (vacía si todo está bien)."""
    fallos = []
    for clave in ("_juego", "_estilo", "_estilos", "_tonos", "_vistas", "_nunca", "_lotes", "_estados"):
        if clave not in arte:
            fallos.append(f"falta la clave común {clave}")
    if fallos:
        return fallos
    elegido = arte.get("_estilo_elegido")
    if elegido is not None and elegido not in arte["_estilos"]:
        fallos.append(f"_estilo_elegido «{elegido}» no es uno de los estilos")
    tono = arte.get("_tono_elegido")
    if tono is not None and tono not in arte["_tonos"]:
        fallos.append(f"_tono_elegido «{tono}» no es uno de los tonos")
    for clave, medidas in medidas_de_plantillas().items():
        if clave in arte and arte[clave] != medidas:
            fallos.append(f"{clave} no coincide con las medidas con las que se dibuja su plantilla (herramientas/encargo_arte.py)")
    ordenes = {}
    for id_, e in imagenes(arte):
        if not ID_VALIDO.match(id_):
            fallos.append(f"{id_}: el nombre solo puede llevar minúsculas sin tilde, cifras y guiones")
        for campo in ("lote", "tipo", "nombre", "tamano", "final", "transparente", "descripcion", "uso", "estado"):
            if campo not in e:
                fallos.append(f"{id_}: falta «{campo}»")
        if e.get("tipo") not in TIPOS:
            fallos.append(f"{id_}: tipo desconocido «{e.get('tipo')}»")
        if e.get("estado") not in ESTADOS:
            fallos.append(f"{id_}: estado desconocido «{e.get('estado')}»")
        if str(e.get("lote")) not in arte["_lotes"]:
            fallos.append(f"{id_}: el lote {e.get('lote')} no está en _lotes")
        if e.get("estilo") and e["estilo"] not in arte["_estilos"]:
            fallos.append(f"{id_}: estilo desconocido «{e['estilo']}»")
        if e.get("tono") and e["tono"] not in arte["_tonos"]:
            fallos.append(f"{id_}: tono desconocido «{e['tono']}»")
        if (e.get("vista") or e.get("tipo")) not in arte["_vistas"]:
            fallos.append(f"{id_}: no hay vista para «{e.get('vista') or e.get('tipo')}»")
        if e.get("modo") == "edicion" and (e.get("desde") not in arte or not e.get("conserva")):
            fallos.append(f"{id_}: una edición necesita «desde» (una imagen del catálogo) y «conserva»")
        if e.get("tipo") == "hoja" and not e.get("celdas"):
            fallos.append(f"{id_}: una hoja necesita la lista «celdas»")
        if e.get("estado") == "pendiente-del-estilo":
            if e.get("encargo") is not None:
                fallos.append(f"{id_}: está pendiente del estilo y ya tiene texto de encargo")
        elif e.get("estado") in FIJAS and e.get("encargo"):
            pass                                      # aprobada, descartada, entregada o en «editar»: su texto es el que se dibujó
        elif e.get("encargo") != componer(arte, id_, e):
            fallos.append(f"{id_}: el texto del encargo no coincide con sus piezas (ejecuta --recomponer)")
        clave_orden = (e.get("lote"), e.get("orden"))
        if clave_orden in ordenes:
            fallos.append(f"{id_}: mismo «orden» que {ordenes[clave_orden]} en el lote {e.get('lote')}")
        ordenes[clave_orden] = id_
    return fallos


def lo_que_se_pide(arte, lote):
    return [(i, e) for i, e in imagenes(arte, lote) if e["estado"] in SE_PIDEN]


def cuantas(n):
    """«1 imagen», «16 imágenes»."""
    return f"{n} {'imagen' if n == 1 else 'imágenes'}"


def titulo_issue(arte, lote, n):
    return f"Matemópolis · Lote {lote}: {arte['_lotes'][str(lote)]['titulo']} ({cuantas(n)})"


def correcciones_de(pedidas):
    """De lo que se pide, lo que Pablo ha mandado editar o repetir."""
    return [(i, e) for i, e in pedidas if e["estado"] in ("editar", "repetir")]


def tabla_de_correcciones(correcciones):
    lin = ["| Archivo | Qué hacer | Qué cambiar y qué conservar |", "|---|---|---|"]
    for i, e in correcciones:
        que = "EDITAR la imagen ya entregada" if e["estado"] == "editar" else "REPETIR desde cero"
        lin.append(f"| `{i}.png` | {que} (ronda {e.get('ronda', 2)}) | {e.get('nota_revision', '')} |")
    return lin


def ficha(e):
    ancho, alto = e["tamano"]
    return f"{ancho} × {alto} · fondo {'transparente' if e['transparente'] else 'opaco'}"


def lo_que_hay(pedidas):
    """Qué clases de imagen se piden: tipos, vistas, «edicion» si alguna se edita, «transparente» si alguna lo es y
    «correccion» si alguna es una corrección en «editar».
    Sirve para no hablar de lo que el lote no tiene (hojas, niveles 2…)."""
    hay = set()
    for _, e in pedidas:
        hay.add(e["tipo"])
        hay.add(e.get("vista") or e["tipo"])
        if e.get("modo") == "edicion":
            hay.add("edicion")
        if e["transparente"]:
            hay.add("transparente")
        if e.get("referencias"):
            hay.add("referencias")
        if e["estado"] == "editar":
            hay.add("correccion")
    return hay


def reglas_de(arte, pedidas):
    """Las «reglas de siempre» que tocan a lo que se pide. Una regla es un texto o {"si": [...], "texto": ...}:
    la segunda forma solo sale si el lote pide algo de esa clase."""
    hay = lo_que_hay(pedidas)
    reglas = []
    for r in arte["_reglas"]:
        if isinstance(r, str):
            reglas.append(r)
        elif not pedidas or hay & set(r["si"]):
            reglas.append(r["texto"])
    return reglas


def titulo_de_cuidar(datos):
    n = len(datos.get("cuidar") or [])
    return {2: "Dos cosas", 3: "Tres cosas", 4: "Cuatro cosas", 5: "Cinco cosas", 6: "Seis cosas"}.get(n, "Lo que hay") + " a cuidar en este lote"


def tanda_de(datos):
    """Qué va en cada tanda de una entrega: un grupo, si el lote tiene grupos; si no, lo que esté listo."""
    return "un grupo cada vez" if datos.get("grupos") else "con lo que tengas listo, en el orden de la lista"


def segunda_tanda(arte, lote, pedidas):
    """Las imágenes que se piden y no se pueden dibujar todavía: su imagen de entrada es la copia aprobada de otra de
    este mismo lote que aún no está aprobada. Lista de (id, la imagen que esperan)."""
    espera = []
    for i, e in pedidas:
        if e["estado"] == "editar":
            continue
        de = next((d for d in (de_la_segunda_tanda(arte, lote, r["archivo"]) for r in e.get("referencias") or []) if d), None)
        if de:
            espera.append((i, de))
    return espera


def texto_de_entrega(lote, datos, carpeta, desde, ejemplo):
    """Cómo se entrega: dónde, con qué manifiesto, por tandas y cómo se avisa. Va igual en el encargo y, resumido, en el issue."""
    nombre, (ancho, alto), entradas = ejemplo
    adjuntas = ", ".join('"%s"' % Path(a).name for a in entradas)
    return [
        f"Los PNG van sueltos (sin subcarpetas) en `{carpeta}arte/entrega/`, con su nombre exacto, en una rama tuya "
        f"`{datos['rama']}` creada desde {desde} (nunca directamente en `main`), junto a un manifiesto con esta forma:",
        "",
        "```json",
        '{ "lote": %s, "archivos": [ { "nombre": "%s.png", "sha256": "…", "ancho": %d, "alto": %d, '
        '"modo": "nueva", "adjuntas": [%s], "notas": "" } ] }' % (lote, nombre, ancho, alto, adjuntas),
        "```",
        "",
        "- `modo`: `\"nueva\"` si la imagen se generó desde cero o `\"edicion\"` si se editó otra.",
        "- `adjuntas`: los nombres de las imágenes de entrada que de verdad entraron como imagen adjunta al generarla "
        "(la plantilla, la referencia aprobada, el primer gesto…), sin la carpeta. El ejemplo lleva las de esa imagen; "
        "cada archivo lleva las suyas. Si no pudiste adjuntar ninguna, `[]`.",
        "- `notas`: lo que te haya costado o lo que no haya salido como pide el texto.",
        "",
        f"**Puedes entregar por tandas,** {tanda_de(datos)}. Cada tanda lleva su manifiesto (`MANIFIESTO-A.json`, "
        "`MANIFIESTO-B.json`…) o añade sus archivos a un único `MANIFIESTO.json`. **No abras pull request:** al terminar "
        "cada tanda, deja un comentario en el issue diciendo qué has subido.",
        "",
        "Toca solo esa carpeta: los `.webp`, `arte.json` y este encargo los genera Claude. "
        "Si no puedes escribir en el repositorio, dale a Pablo un zip por tanda con los PNG sueltos y su manifiesto, y él los sube.",
        "",
    ]


NO_BORRES = ("**No borres nada de `arte/entrega/`:** ni los PNG ni los manifiestos de entregas anteriores, ni los de las "
             "tandas que ya subiste. Lo que ya está integrado se salta solo. Cada tanda nueva va con un manifiesto de "
             "nombre nuevo, para no pisar los que ya hay (si ya existe `MANIFIESTO-B.json`, el de ahora puede ser "
             "`MANIFIESTO-B2.json`).")


def segunda_tanda_md(arte, lote, pedidas):
    """La frase del paso 2 del encargo que dice qué no se dibuja todavía (vacía si no hay nada que esperar)."""
    espera = segunda_tanda(arte, lote, pedidas)
    if not espera:
        return ""
    nombres = [f"`{i}.png`" for i, _ in espera]
    lista = nombres[0] if len(nombres) == 1 else ", ".join(nombres[:-1]) + " y " + nombres[-1]
    primeras = sorted({f"`{d}.png`" for _, d in espera})
    return (f" **No dibujes todavía {'esta' if len(espera) == 1 else f'estas {len(espera)}'}:** {lista}. "
            f"{'Adjunta' if len(espera) == 1 else 'Cada una adjunta'} otra imagen de este lote ({' o '.join(primeras)}) "
            "ya aprobada y colocada a su tamaño, que todavía no está: se pedirán con un comentario en el issue cuando esté.")


def se_adjuntan_entre_si(pedidas):
    """True si alguna de las imágenes que se piden adjunta otra de este mismo lote recién generada (una ruta que no
    está en arte/referencias/), como en el lote 0. Solo entonces el orden de la lista es el de las referencias."""
    return any(not r["archivo"].startswith("arte/referencias/") for _, e in pedidas for r in e.get("referencias") or [])


def preguntas_finales(pedidas):
    """«Antes de entregar, comprueba cada PNG»: solo las preguntas que tocan a lo que se pide."""
    hay = lo_que_hay(pedidas)
    lin = []
    if "transparente" in hay:
        lin += ["- Ábrelo sobre un fondo oscuro: ¿el fondo es transparente de verdad, sin tablero de cuadros, sin halo y sin sombra en el suelo?",
                "- ¿Queda margen libre por los cuatro lados? Nada toca el borde."]
    lin.append("- ¿Hay alguna letra o algún número, aunque sea pequeño? Entonces no vale.")
    edificios = [e for _, e in pedidas if e["tipo"] == "edificio"]
    if any(e.get("modo") != "edicion" for e in edificios):
        lin.append("- En los edificios: ¿la base es la de la plantilla, en su sitio y de su tamaño?")
    if any(e.get("modo") == "edicion" for e in edificios):
        lin.append("- En las ediciones: ¿la base, la cámara y la luz son exactamente las de la imagen aprobada que se "
                   "editó (en el colegio también, sin corregirlas), y lo nuevo está solo donde dice el texto?")
    if "personaje" in hay:
        lin.append("- En los personajes: ¿el cuerpo ocupa unos tres cuartos del alto, con sitio libre por encima de la cabeza y por debajo de los pies?")
    if "personaje" in hay or "hoja-figuritas" in hay:
        lin.append("- En las personas: ¿cada mano es la de su brazo, con el pulgar del lado que le toca y cinco dedos?")
    if any(r["archivo"].endswith("/plantilla-calle.png") for _, e in pedidas for r in e.get("referencias") or []):
        lin.append("- En la lámina de la calle: ¿cada solar es un rombo con una punta hacia abajo, en el sitio que marca su plantilla?")
    return lin


def encargo_md(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    datos = arte["_lotes"][str(lote)]
    pedidas = lo_que_se_pide(arte, lote)
    n = len(pedidas)
    if not n:
        return "\n".join([
            f"# Encargo de imágenes · Matemópolis · Lote {lote}: {datos['titulo']}",
            "",
            "> Archivo generado por `herramientas/encargo_arte.py` a partir de `datos/arte.json`. No lo edites a mano.",
            "",
            "**No queda nada por dibujar en este lote.** Todo lo pedido está entregado, aprobado o descartado. "
            "Si Pablo pide una corrección, este archivo vuelve a traer su recuadro.",
            "",
        ])
    lin = [
        f"# Encargo de imágenes · {titulo_issue(arte, lote, n)}",
        "",
        "> Archivo generado por `herramientas/encargo_arte.py` a partir de `datos/arte.json`. No lo edites a mano: "
        "cambia `arte.json` y vuelve a generarlo. Las dudas del ilustrador van en el campo `notas` del manifiesto "
        "o en un comentario del issue, no aquí.",
        "",
        "## Para quien dibuja (ChatGPT)",
        "",
        arte["_juego"]["presentacion"],
        "",
        datos["presentacion"],
        "",
        "## Cómo se usa este encargo",
        "",
        "1. Cada imagen tiene abajo su **texto completo** en un recuadro. Se copia tal cual, uno por imagen: "
        "lleva dentro el estilo, la vista, lo que se ve, el formato y lo que nunca debe aparecer.",
        "2. Genera las imágenes **en el orden de la lista**"
        + (": las primeras sirven de referencia a las siguientes." if se_adjuntan_entre_si(pedidas) else ".")
        + segunda_tanda_md(arte, lote, pedidas),
        "3. Guarda cada una como PNG con el **nombre exacto** que encabeza su recuadro. Un nombre distinto se rechaza.",
        "4. Si el texto nombra **imágenes de entrada**, adjúntalas en el orden que dice: cada una vale para lo que el "
        "texto explica y para nada más. Si no puedes adjuntar alguna, dibuja con el texto y dilo en el manifiesto. "
        "**La excepción son las plantillas** (los archivos `plantilla-…`): sin su plantilla no dibujes esa imagen; "
        "dilo en el issue y sigue con las demás.",
        "5. Si una imagen no te sale tras tres intentos, entrégala igualmente y cuéntalo en las notas: "
        "es más útil que una imagen inventada.",
        "",
    ]
    grupos_del_lote = datos.get("grupos") or {}
    con_grupos = bool(grupos_del_lote) and all(e.get("grupo") in grupos_del_lote for _, e in pedidas)
    if con_grupos:
        lin += ["## Los grupos", "", "Cada grupo está pensado para una conversación. Dentro de un grupo, respeta el orden.", ""]
        for g in sorted({e["grupo"] for _, e in pedidas}):
            suyas = [i for i, e in pedidas if e["grupo"] == g]
            nota = grupos_del_lote[g].get("nota")
            lin.append(f"- **{g} · {grupos_del_lote[g]['titulo']}** ({cuantas(len(suyas))}).{' ' + nota if nota else ''}")
        lin.append("")
    if datos.get("cuidar"):
        lin += [f"## {titulo_de_cuidar(datos)}", ""] + [f"- {c}" for c in datos["cuidar"]] + [""]
    lin += ["## Reglas de siempre", ""] + [f"{k}. {r}" for k, r in enumerate(reglas_de(arte, pedidas), 1)] + [""]
    refs = []
    for i, e in pedidas:
        archivos = [ruta_para_editar(i)] if e["estado"] == "editar" else [r["archivo"] for r in e.get("referencias") or []]
        for archivo in archivos:
            if archivo not in refs:
                refs.append(archivo)
    if refs:
        lin += [
            "## Imágenes de entrada",
            "",
            "Estas imágenes se adjuntan cuando el texto de una imagen las nombra. Las que empiezan por "
            f"`arte/referencias/` están en el repositorio ({f'carpeta `{carpeta}`' if carpeta else 'en su raíz'}); "
            "las demás son imágenes de este mismo lote, que se generan antes.",
            "",
        ]
        for r in refs:
            espera = de_la_segunda_tanda(arte, lote, r)
            lin.append(f"- `{r}`" + (f" (todavía no está: Claude la añade cuando Pablo apruebe `{espera}.png`)"
                                     if espera else ""))
        lin.append("")
    correcciones = correcciones_de(pedidas)
    if correcciones:
        lin += ["## Correcciones pedidas por Pablo", ""] + tabla_de_correcciones(correcciones) + [""]
    if con_grupos:
        lin += ["## Las imágenes, en orden", "", "| N.º | Grupo | Archivo | Qué es | Tamaño y fondo |", "|---|---|---|---|---|"]
        lin += [f"| {k} | {e['grupo']} | `{i}.png` | {e['nombre']} | {ficha(e)} |" for k, (i, e) in enumerate(pedidas, 1)]
    else:
        lin += ["## Las imágenes, en orden", "", "| N.º | Archivo | Qué es | Tamaño y fondo |", "|---|---|---|---|"]
        lin += [f"| {k} | `{i}.png` | {e['nombre']} | {ficha(e)} |" for k, (i, e) in enumerate(pedidas, 1)]
    lin.append("")
    for k, (i, e) in enumerate(pedidas, 1):
        lin += [f"### {k} · {'Grupo ' + e['grupo'] + ' · ' if con_grupos else ''}`{i}.png` · {e['nombre']}", ""]
        if e.get("prueba"):
            lin += [f"*Para qué sirve en este lote:* {e['prueba']}", ""]
        if e["estado"] in ("editar", "repetir"):
            lin += [f"*Corrección pedida:* {e.get('nota_revision', '')}", ""]
        lin += ["```text", texto_a_pegar(arte, i, e), "```", ""]
    lin += ["## Entrega", ""] + texto_de_entrega(lote, datos, carpeta, "la rama que nombra el issue",
                                                  (pedidas[0][0], pedidas[0][1]["tamano"],
                                                   [r["archivo"] for r in pedidas[0][1].get("referencias") or []]))
    if correcciones:
        # Solo en las rondas de corrección: la rama conserva los PNG de la entrega anterior, que ya están integrados.
        lin += [
            "**Esta es una ronda de corrección.** Deja en esa carpeta de tu rama solo los PNG de la lista de arriba "
            "(quita los de la entrega anterior, que ya están integrados) y un `MANIFIESTO.json` solo con ellos.",
            "",
        ]
    else:
        lin += [NO_BORRES, ""]
    lin += ["## Antes de entregar, comprueba cada PNG", ""] + preguntas_finales(pedidas)
    espera = len(segunda_tanda(arte, lote, pedidas))
    lin += [
        "",
        "---",
        f"{'Queda' if n == 1 else 'Quedan'} **{n}** {'imagen' if n == 1 else 'imágenes'} por entregar en este lote"
        + (f": ahora se {'pide' if n - espera == 1 else 'piden'} {n - espera}; "
           f"{'la otra' if espera == 1 else f'las otras {espera}'}, después." if espera else "."),
        "",
    ]
    return "\n".join(lin)


def sin_escribir(datos):
    """True si los textos del lote para ChatGPT (saludo, presentación, orden) son todavía el hueco «(Se escribe…)»."""
    return any(str(datos.get(c, "")).startswith("(") for c in ("saludo", "presentacion", "orden"))


def estado_de_subida(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    """Dónde está subido el encargo del lote: el apunte de --subido si el ENCARGO.md de hoy es el que se subió;
    None si no se ha subido o si ha cambiado después (y entonces el issue no puede apuntar a ese commit)."""
    subido = arte["_lotes"][str(lote)].get("subido")
    if subido and subido.get("encargo_sha256") == huella(encargo_md(arte, lote, carpeta)):
        return subido
    return None


def issue_md(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    datos = arte["_lotes"][str(lote)]
    pedidas = lo_que_se_pide(arte, lote)
    n = len(pedidas)
    subido = estado_de_subida(arte, lote, carpeta)
    if subido:
        donde = (f"en el repositorio `{subido['repositorio']}`, rama `{subido['rama']}` "
                 f"(commit `{subido['commit'][:7]}`)")
        desde = f"`{subido['rama']}`"
    else:
        donde = "(el repositorio, la rama y el commit los escribe aquí Claude al subir el encargo)"
        desde = "la rama del encargo"
    cuerpo = [
        datos["saludo"],
        "",
        f"**Qué leer:** `{carpeta}arte/lote-{lote}/ENCARGO.md` {donde}, con el texto completo de cada imagen, listo "
        f"para copiar. El estilo y las medidas están explicados en `{carpeta}arte/GUIA-DE-ESTILO.md`, y cómo funciona "
        f"la zona, en `{carpeta}arte/README.md`.",
        "",
    ]
    grupos = {}
    for i, e in pedidas:
        grupos.setdefault(e.get("grupo", ""), []).append((i, e))
    for g in sorted(grupos):
        titulo = datos.get("grupos", {}).get(g, {}).get("titulo", "Imágenes")
        nota = datos.get("grupos", {}).get(g, {}).get("nota")
        cuerpo += [f"### {g + ' · ' if g else ''}{titulo} ({len(grupos[g])})", ""]
        if nota:
            cuerpo += [nota, ""]
        cuerpo += ["| Archivo | Qué es | Tamaño y fondo |", "|---|---|---|"]
        cuerpo += [f"| `{i}.png` | {e['nombre']} | {ficha(e)} |" for i, e in grupos[g]]
        cuerpo.append("")
    if datos.get("cuidar"):
        cuerpo += [f"{titulo_de_cuidar(datos)}:"] + [f"- {c}" for c in datos["cuidar"]] + [""]
    cuerpo += ["### Reglas de siempre", ""] + [f"- {r}" for r in reglas_de(arte, pedidas)] + [""]
    cuerpo += [
        f"**Entrega:** los PNG sueltos en `{carpeta}arte/entrega/`, en una rama tuya `{datos['rama']}` creada desde "
        f"{desde}, con un `MANIFIESTO.json` de SHA-256 (la forma exacta está al final del encargo). Puedes entregar por "
        f"tandas, {tanda_de(datos)}, cada una con su manifiesto. No abras pull request: al terminar cada tanda, deja un "
        "comentario en este issue. Toca solo esa carpeta y no borres nada de ella: lo ya integrado se salta solo. "
        "Si no puedes escribir en el repo, dale un zip a Pablo.",
        "",
        "Orden sugerido: " + datos["orden"],
        "",
        "¡Gracias!",
    ]
    correcciones = correcciones_de(pedidas)
    comentario = []
    if datos.get("issue"):
        estado = f"**Issue creado:** n.º {datos['issue']}."
        if not n:
            estado += " No queda nada por pedir en este lote."
            # Con el lote terminado no hay nada que pegar: el cuerpo no se rehace con las reglas de hoy.
            cuerpo = [f"(No queda nada por pedir: el issue n.º {datos['issue']} ya está creado y este cuerpo no se usa.)"]
        elif correcciones:
            # El issue ya existe: las correcciones no van en un issue nuevo, sino en un comentario del mismo.
            ronda = max(e.get("ronda", 2) for _, e in correcciones)
            if datos.get("comentario_publicado") == ronda:
                # Claude apunta en `_lotes.<n>.comentario_publicado` la ronda cuyo comentario ya está en el issue.
                falta = "" if subido else (
                    " Lo que ha cambiado después son los textos de lo que sigue pendiente de la primera entrega: hay que "
                    f"volver a subir el encargo (`python3 herramientas/encargo_arte.py --subido {lote}`), sin publicar nada.")
                estado += (f" **Hay correcciones (ronda {ronda}), ya pedidas:** el comentario del final de este archivo "
                           f"está publicado en el n.º {datos['issue']} y no se vuelve a publicar.{falta} El cuerpo de abajo "
                           "ya no se usa: el issue está creado.")
            else:
                falta = "" if subido else (
                    " Antes, Claude sube el encargo nuevo y las imágenes de `arte/referencias/para-editar/` y ejecuta "
                    f"`python3 herramientas/encargo_arte.py --subido {lote}`, que escribe en el comentario la rama y el commit.")
                estado += (f" **Hay correcciones (ronda {ronda}).** No se crea otro issue: se publica en el n.º "
                           f"{datos['issue']} el comentario del final de este archivo.{falta} El cuerpo de abajo ya no se usa: "
                           "el issue está creado.")
            otras = n - len(correcciones)
            comentario = [
                f"**Correcciones del lote {lote}, ronda {ronda} ({cuantas(len(correcciones))}).** Pablo ha revisado la "
                "entrega y pide esto:",
                "",
                *tabla_de_correcciones(correcciones),
                "",
                f"**Qué leer:** `{carpeta}arte/lote-{lote}/ENCARGO.md` {donde}. Trae un recuadro por corrección, listo "
                "para copiar. Las imágenes que hay que editar están, en PNG, en "
                f"`{carpeta}arte/referencias/para-editar/`: adjunta la que nombre cada recuadro.",
                "",
                f"**Entrega:** en la misma rama `{datos['rama']}`. Deja en `{carpeta}arte/entrega/` solo los PNG de esta "
                "ronda (quita los de la entrega anterior, que ya están integrados) y un `MANIFIESTO.json` solo con ellos.",
            ]
            if otras:
                comentario += ["", f"Además {'sigue pendiente' if otras == 1 else 'siguen pendientes'} "
                               f"{cuantas(otras)} de la primera entrega: {'está' if otras == 1 else 'están'} en el mismo encargo."]
        elif not subido:
            estado += (f" El encargo ha cambiado desde que se creó el issue (ahora pide {cuantas(n)}): el cuerpo de "
                       "abajo ya no es el del issue y no hay que volver a pegarlo.")
    elif sin_escribir(datos):
        nombres = {"saludo": "el saludo", "presentacion": "la presentación", "orden": "el orden"}
        faltan = [nombres[c] for c in nombres if str(datos.get(c, "")).startswith("(")]
        lista = faltan[0] if len(faltan) == 1 else ", ".join(faltan[:-1]) + " y " + faltan[-1]
        estado = (f"**Todavía no se puede lanzar:** {'falta' if len(faltan) == 1 else 'faltan'} {lista} de este lote "
                  f"(`_lotes.{lote}` en `datos/arte.json`).")
    elif subido:
        estado = ("**Listo para crear.** Lleva ya el repositorio, la rama y el commit del encargo. El issue todavía "
                  "no está creado: lo crea Claude, o Pablo copiando tal cual el título y el cuerpo.")
    else:
        estado = ("**Todavía no se puede crear: solo falta subirlo.** El encargo está escrito y completo. Falta un paso "
                  f"de Claude: subir el encargo a GitHub y ejecutar `python3 herramientas/encargo_arte.py --subido {lote}`, "
                  "que escribe aquí el repositorio, la rama y el commit. Nadie tiene que cambiar este texto a mano.")
        if datos.get("subido"):
            estado += (f" El encargo ha cambiado desde que se subió (commit `{datos['subido']['commit'][:7]}`): hay "
                       "que volver a subirlo.")
    return "\n".join([
        f"# Texto del issue · Lote {lote}",
        "",
        "> Archivo generado por `herramientas/encargo_arte.py`. Es el texto para abrir el issue en GitHub, con el "
        "mismo formato que los de La Lupa.",
        "",
        "> " + estado,
        "",
        "## Título",
        "",
        "```text",
        titulo_issue(arte, lote, n),
        "```",
        "",
        "## Cuerpo",
        "",
        "<!-- cuerpo:inicio -->",
        *cuerpo,
        "<!-- cuerpo:fin -->",
        "",
        *(["## Comentario para el issue (correcciones)", "", "<!-- comentario:inicio -->", *comentario,
           "<!-- comentario:fin -->", ""] if comentario else []),
    ])


def generar(arte, lote, raiz=RAIZ, solo_comprobar=False):
    """Escribe (o solo compara) el encargo y el issue de un lote. Devuelve la lista de archivos descuadrados."""
    carpeta = raiz / "arte" / f"lote-{lote}"
    del_juego = carpeta_del_juego(raiz)
    distintos = []
    for nombre, texto in (("ENCARGO.md", encargo_md(arte, lote, del_juego)), ("ISSUE.md", issue_md(arte, lote, del_juego))):
        ruta = carpeta / nombre
        actual = ruta.read_text(encoding="utf-8") if ruta.exists() else None
        if actual != texto:
            distintos.append(str(ruta.relative_to(raiz)))
            if not solo_comprobar:
                carpeta.mkdir(parents=True, exist_ok=True)
                ruta.write_text(texto, encoding="utf-8")
    return distintos


def de_la_segunda_tanda(arte, lote, archivo):
    """Si `archivo` es la copia aprobada (arte/referencias/aprobadas/<id>.png) de una imagen de este mismo lote que
    todavía no está aprobada, devuelve su <id>: lo que la adjunta se pide en una segunda tanda, cuando Pablo la
    apruebe. Si no, None."""
    trozos = re.fullmatch(r"arte/referencias/aprobadas/([a-z0-9-]+)\.png", archivo)
    if not trozos:
        return None
    otra = arte.get(trozos[1])
    if otra and otra.get("lote") == lote and otra.get("estado") != "aprobada":
        return trozos[1]
    return None


def sin_subir(arte, lote, raiz=RAIZ, del_juego=CARPETA_POR_DEFECTO):
    """Las imágenes de entrada del lote que viven en el repositorio (arte/referencias/…) y no están en el último
    commit. Sin ellas ChatGPT no puede adjuntarlas: la lámina del lote 0 falló justo por pedirse sin plantilla."""
    faltan = []
    for i, e in lo_que_se_pide(arte, lote):
        archivos = [ruta_para_editar(i)] if e["estado"] == "editar" else [r["archivo"] for r in e.get("referencias") or []]
        for archivo in archivos:
            if archivo.startswith("arte/referencias/") and archivo not in faltan \
                    and not de_la_segunda_tanda(arte, lote, archivo) \
                    and git(raiz, "cat-file", "-e", f"HEAD:{del_juego}{archivo}") is None:
                faltan.append(archivo)
    return faltan


def apuntar_subida(arte, lote, raiz=RAIZ):
    """Apunta en _lotes el repositorio, la rama y el commit donde está subido el ENCARGO.md del lote, para que el
    issue salga completo. Solo lo apunta si ese commit está en GitHub y lleva el encargo de hoy. Devuelve el apunte
    o un texto con lo que falta."""
    del_juego = carpeta_del_juego(raiz)
    rama = git(raiz, "rev-parse", "--abbrev-ref", "HEAD")
    commit = git(raiz, "rev-parse", "HEAD")
    if not rama or not commit:
        return "la carpeta del juego no está en un repositorio git"
    if rama == "HEAD":
        return "git no está en ninguna rama: cámbiate a la rama del encargo"
    esperado = encargo_md(arte, lote, del_juego)
    subido = git(raiz, "show", f"HEAD:{del_juego}arte/lote-{lote}/ENCARGO.md")
    if subido is None or subido != esperado.strip():
        return (f"el ENCARGO.md del lote {lote} que hay en el último commit no es el de hoy: genera el encargo, "
                "haz commit y súbelo, y vuelve a ejecutar --subido")
    faltan = sin_subir(arte, lote, raiz, del_juego)
    if faltan:
        return ("en el último commit no " + ("está esta imagen de entrada" if len(faltan) == 1 else "están estas imágenes de entrada")
                + " que nombra el encargo: " + ", ".join(faltan) + ". Añádelas con git add, haz commit y vuelve a ejecutar --subido")
    if not git(raiz, "branch", "-r", "--contains", commit):
        return f"el commit {commit[:7]} no está en GitHub todavía: súbelo (git push) y vuelve a ejecutar --subido"
    url = git(raiz, "remote", "get-url", "origin") or ""
    trozos = re.search(r"([^/:]+)/([^/]+?)(?:\.git)?/?$", url)
    repositorio = f"{trozos[1]}/{trozos[2]}" if trozos else url
    apunte = {"repositorio": repositorio, "rama": rama, "commit": commit, "encargo_sha256": huella(esperado)}
    arte["_lotes"][str(lote)]["subido"] = apunte
    return apunte


def lotes_con_encargo(arte, raiz=RAIZ):
    """Los lotes que tienen algo que pedir y los que ya tienen su encargo escrito (para ponerlo al día)."""
    return [int(n) for n in arte["_lotes"]
            if lo_que_se_pide(arte, int(n)) or (raiz / "arte" / f"lote-{n}" / "ENCARGO.md").exists()]


# Medidas de la base de todo edificio, en una imagen de 1024 × 1024 (ver arte/GUIA-DE-ESTILO.md).
LIENZO = 1024
BASE_ANCHO, BASE_ALTO, MARGEN = 900, 450, 62
PLANTA = 360  # hasta dónde suben las paredes de un edificio de una planta: así salieron los aprobados del lote 0
MEDIA = PLANTA // 2   # la línea de en medio de la caja: media pared, la altura del pomo de una puerta
PUERTA = 240  # el alto de una puerta en los edificios aprobados, más o menos: dos tercios de una planta
HUECO = 0.8   # el hueco de lo construido: el rombo de la base encogido alrededor de su centro

# El edificio de dos plantas (los Talleres de tarde) va sobre la misma base, pero todo él algo más pequeño: con el
# hueco y las plantas de una tienda, dos plantas se salen de la imagen por arriba.
ESCALA_DOS_PLANTAS = 0.7
PLANTA_DOS_PLANTAS = round(PLANTA * ESCALA_DOS_PLANTAS)   # el alto de cada una de sus dos plantas

# El colegio ocupa dos solares: su base son dos rombos unidos por un lado, en una imagen de 1536 × 1024.
LIENZO_DOBLE = (1536, 1024)
UNIDAD_DOBLE = 640           # el ancho de cada uno de los dos rombos (en los demás edificios, 900)
MARGEN_DOBLE = 50            # de la esquina delantera al borde de abajo
PLANTA_DOBLE = 192           # el alto de cada planta del colegio: tres décimas del ancho de un rombo

# La lámina de la calle, en una imagen de 1536 × 1024: dos filas de solares y la calle entre las dos.
LIENZO_CALLE = (1536, 1024)
SOLAR = (212, 106)           # cada solar: el rombo de la base, más pequeño
PASO_CALLE, ORIGEN_CALLE = 232, 72       # de un solar al siguiente, y dónde empieza la fila del fondo
PUNTA_FONDO, PUNTA_DELANTE = 430, 975    # la altura de la punta delantera de cada fila
FILA_FONDO = ("talleres-de-tarde", "aula", "colegio", "colegio", "conserjeria", "huerto")
FILA_DELANTE = ("panaderia", "papeleria", "tablon-de-la-plaza", "solar-libre", "fruteria")
CALZADA = (480, 660)         # de arriba abajo, la franja de la calle
TAPIA = (64, 128)            # de arriba abajo, la tapia del fondo
EN_LA_PLACITA = ("tablon-de-la-plaza", "solar-libre")


def vertices_base():
    """Los cuatro vértices del rombo: izquierdo, trasero, derecho y delantero."""
    cx = LIENZO // 2
    abajo = LIENZO - MARGEN
    medio = abajo - BASE_ALTO // 2
    return [(cx - BASE_ANCHO // 2, medio), (cx, abajo - BASE_ALTO), (cx + BASE_ANCHO // 2, medio), (cx, abajo)]


def paralelogramo_doble(delantero, unidad, a=(0, 2), b=(0, 1)):
    """Las cuatro esquinas (izquierda, trasera, derecha y delantera) de la base doble, o de un trozo de ella.
    «a» corre a lo largo de la fachada derecha, que es la larga (de 0 a 2 rombos), y «b», hacia el fondo (de 0 a 1)."""
    fx, fy = delantero

    def punto(u, v):
        return (round(fx + (u - v) * unidad / 2), round(fy - (u + v) * unidad / 4))

    return [punto(a[0], b[1]), punto(a[1], b[1]), punto(a[1], b[0]), punto(a[0], b[0])]


def vertices_base_doble():
    """La base del colegio: izquierda, trasera, derecha y delantera. Centrada a lo ancho y apoyada abajo."""
    ancho, alto = LIENZO_DOBLE
    delantero = ((ancho - UNIDAD_DOBLE * 3 // 2) // 2 + UNIDAD_DOBLE // 2, alto - MARGEN_DOBLE)
    return paralelogramo_doble(delantero, UNIDAD_DOBLE)


def solares_calle():
    """Los solares de la lámina de la calle, de izquierda a derecha y del fondo hacia delante: de cada uno, a qué
    lugar pertenece, su punta delantera y su ancho. El del colegio es doble y va con sus cuatro esquinas."""
    ancho = SOLAR[0]
    solares = []
    k = 0
    while k < len(FILA_FONDO):
        lugar = FILA_FONDO[k]
        if lugar == "colegio":
            centro = ORIGEN_CALLE + PASO_CALLE * (k + 1)            # el centro de los dos huecos que ocupa
            delantero = (centro - ancho * 3 // 4 + ancho // 2, PUNTA_FONDO)
            izq, tras, der, dela = paralelogramo_doble(delantero, ancho)
            solares.append({"lugar": lugar, "fila": "fondo", "doble": True, "punta": list(dela), "ancho": ancho,
                            "esquinas": [list(izq), list(tras), list(der), list(dela)]})
            k += 2
            continue
        solares.append({"lugar": lugar, "fila": "fondo", "punta": [ORIGEN_CALLE + PASO_CALLE * k + PASO_CALLE // 2, PUNTA_FONDO],
                        "ancho": ancho})
        k += 1
    for k, lugar in enumerate(FILA_DELANTE):
        solares.append({"lugar": lugar, "fila": "delante", "punta": [ORIGEN_CALLE + PASO_CALLE * (k + 1), PUNTA_DELANTE],
                        "ancho": ancho})
    return solares


def rombo_de(solar):
    """Las cuatro esquinas de un solar de rombo: izquierda, trasera, derecha y delantera."""
    (x, y), a = solar["punta"], solar["ancho"]
    return [(x - a // 2, y - a // 4), (x, y - a // 2), (x + a // 2, y - a // 4), (x, y)]


def dibujar_plantilla(raiz=RAIZ):
    """Dibuja la plantilla de la base: el rombo y, encima, la caja de un edificio de una planta, con una línea
    a media altura (media pared: el pomo de una puerta; las puertas aprobadas llegan a dos tercios de la caja)."""
    from PIL import Image, ImageDraw

    img = Image.new("RGB", (LIENZO, LIENZO), "white")
    d = ImageDraw.Draw(img)
    izq, tras, der, delante = vertices_base()
    d.polygon([izq, tras, der, delante], fill=(217, 212, 199), outline=(60, 60, 60))
    d.line([izq, tras, der, delante, izq], fill=(60, 60, 60), width=4)
    # Huella del edificio: el rombo encogido al 80 % alrededor de su centro.
    cx, cy = LIENZO // 2, izq[1]
    huella = [(round(cx + (x - cx) * HUECO), round(cy + (y - cy) * HUECO)) for x, y in (izq, tras, der, delante)]
    for sube, gris in ((0, 150), (MEDIA, 175), (PLANTA, 150)):
        nivel = [(x, y - sube) for x, y in huella]
        d.line(nivel + [nivel[0]], fill=(gris, gris, gris), width=3)
    for x, y in huella:
        d.line([(x, y), (x, y - PLANTA)], fill=(150, 150, 150), width=3)
    destino = raiz / "arte" / "referencias" / "plantilla-base.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "PNG", optimize=True)
    return destino


def hueco_dos_plantas():
    """El hueco del edificio de dos plantas: el de una tienda, encogido alrededor del centro de la base."""
    izq, tras, der, delante = vertices_base()
    cx, cy = LIENZO // 2, izq[1]
    k = HUECO * ESCALA_DOS_PLANTAS
    return [(round(cx + (x - cx) * k), round(cy + (y - cy) * k)) for x, y in (izq, tras, der, delante)]


def dibujar_plantilla_talleres(raiz=RAIZ):
    """Dibuja la plantilla del edificio de dos plantas: la base de siempre, un hueco más pequeño y la caja de sus
    dos plantas, con una línea donde acaba la planta baja."""
    from PIL import Image, ImageDraw

    img = Image.new("RGB", (LIENZO, LIENZO), "white")
    d = ImageDraw.Draw(img)
    base = vertices_base()
    d.polygon(base, fill=(217, 212, 199), outline=(60, 60, 60))
    d.line(base + [base[0]], fill=(60, 60, 60), width=4)
    huella = hueco_dos_plantas()
    for sube, gris in ((0, 150), (PLANTA_DOS_PLANTAS, 175), (2 * PLANTA_DOS_PLANTAS, 150)):
        nivel = [(x, y - sube) for x, y in huella]
        d.line(nivel + [nivel[0]], fill=(gris, gris, gris), width=3)
    for x, y in huella:
        d.line([(x, y), (x, y - 2 * PLANTA_DOS_PLANTAS)], fill=(150, 150, 150), width=3)
    destino = raiz / "arte" / "referencias" / "plantilla-talleres.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "PNG", optimize=True)
    return destino


# Los personajes aprobados del lote 0 que se adjuntan colocados a su tamaño: Reme y Rafa en el lote 1, y Tachón en el
# lote 2 (no tiene ningún gesto aprobado en el lote 1, y en aprobadas/ llena la imagen).
A_TAMANO = ("l0-reme-jarras", "l0-rafa-tono-b", "l0-tachon")


def recolocar_personajes(raiz=RAIZ):
    """Deja en arte/referencias/a-tamano/ una copia de cada personaje aprobado que se adjunta, colocada como pide
    _personaje: en el lote 0 llenaban la imagen, y una referencia que llena la imagen pide lo contrario que el texto.
    No se toca ni un píxel del dibujo: se pega tal cual en una imagen más grande, con el cuerpo a tres cuartos del
    alto, los pies a su altura y centrado a lo ancho. Devuelve los archivos escritos (ninguno si no hay aprobadas)."""
    from PIL import Image

    medidas = leer(raiz)["_personaje"]
    escritos = []
    for id_ in A_TAMANO:
        origen = raiz / "arte" / "referencias" / "aprobadas" / f"{id_}.png"
        if not origen.exists():
            continue
        img = Image.open(origen).convert("RGBA")
        izq, arriba, der, abajo = img.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
        alto = round((abajo - arriba) / medidas["cuerpo"])
        ancho = round(alto * 2 / 3)
        lienzo = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
        lienzo.paste(img, (round(ancho / 2 - (izq + der) / 2), round(alto * medidas["pies"]) - abajo))
        destino = raiz / "arte" / "referencias" / "a-tamano" / f"{id_}.png"
        destino.parent.mkdir(parents=True, exist_ok=True)
        lienzo.save(destino, "PNG", optimize=True)
        escritos.append(destino)
    return escritos


def dibujar_plantilla_colegio(raiz=RAIZ):
    """Dibuja la plantilla de la base doble del colegio: el paralelogramo, el hueco del edificio (con el patio
    delante de la fachada larga) y la caja de sus dos plantas, con una línea donde acaba la planta baja."""
    from PIL import Image, ImageDraw

    img = Image.new("RGB", LIENZO_DOBLE, "white")
    d = ImageDraw.Draw(img)
    base = vertices_base_doble()
    delantero = base[3]
    d.polygon(base, fill=(217, 212, 199), outline=(60, 60, 60))
    d.line(base + [base[0]], fill=(60, 60, 60), width=4)
    huella = paralelogramo_doble(delantero, UNIDAD_DOBLE, a=(0.12, 1.88), b=(0.36, 0.92))
    for sube, gris in ((0, 150), (PLANTA_DOBLE, 175), (2 * PLANTA_DOBLE, 150)):
        nivel = [(x, y - sube) for x, y in huella]
        d.line(nivel + [nivel[0]], fill=(gris, gris, gris), width=3)
    for x, y in huella:
        d.line([(x, y), (x, y - 2 * PLANTA_DOBLE)], fill=(150, 150, 150), width=3)
    destino = raiz / "arte" / "referencias" / "plantilla-colegio.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "PNG", optimize=True)
    return destino


def dibujar_plantilla_calle(raiz=RAIZ):
    """Dibuja la plantilla de la lámina de la calle: la tapia del fondo, las dos filas de solares, la calle entre
    las dos y la placita. Colores planos: solo dice dónde va cada cosa."""
    from PIL import Image, ImageDraw

    ancho, alto = LIENZO_CALLE
    albero, piedra, linea = (233, 190, 96), (207, 202, 192), (60, 60, 60)
    img = Image.new("RGB", LIENZO_CALLE, albero)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, ancho, TAPIA[0]], fill=(86, 128, 82))                       # copas de árboles, detrás de la tapia
    d.rectangle([0, TAPIA[0], ancho, TAPIA[1]], fill=(246, 241, 231))               # la tapia encalada
    d.rectangle([0, TAPIA[1] - 22, ancho, TAPIA[1]], fill=(47, 75, 143))            # su zócalo
    d.rectangle([0, CALZADA[0], ancho, CALZADA[1]], fill=(150, 152, 158))           # la calle
    for y in CALZADA:
        d.line([(0, y), (ancho, y)], fill=(112, 114, 120), width=4)
    solares = solares_calle()
    plaza = [rombo_de(s) for s in solares if s["lugar"] in EN_LA_PLACITA]
    if plaza:
        lado, alto_de_mas = 9, 30                    # la placita rodea sus solares sin tocar a los vecinos
        izq, der = plaza[0], plaza[-1]
        d.polygon([(izq[0][0] - lado, izq[0][1]), (izq[1][0], izq[1][1] - alto_de_mas), (der[1][0], der[1][1] - alto_de_mas),
                   (der[2][0] + lado, der[2][1]), (der[3][0], der[3][1] + alto_de_mas), (izq[3][0], izq[3][1] + alto_de_mas)],
                  fill=(240, 216, 176), outline=(176, 132, 84))
    for s in solares:
        forma = [tuple(p) for p in s["esquinas"]] if s.get("doble") else rombo_de(s)
        d.polygon(forma, fill=piedra)
        d.line(forma + [forma[0]], fill=linea, width=3)
    destino = raiz / "arte" / "referencias" / "plantilla-calle.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "PNG", optimize=True)
    return destino


def medidas_de_plantillas():
    """Lo que el catálogo guarda de las plantillas (_base_doble y _lamina_calle), calculado aquí: una prueba
    automática compara las dos cosas."""
    izq, tras, der, dela = vertices_base_doble()
    return {
        "_base_doble": {
            "comentario": "Medidas de la base doble del colegio en una imagen de 1536 × 1024: dos rombos unidos por un lado, "
                          "con el lado largo en la fachada derecha. La plantilla arte/referencias/plantilla-colegio.png se "
                          "dibuja con ellas (herramientas/encargo_arte.py --plantilla). «unidad» es el ancho de cada uno de "
                          "los dos rombos: el juego escala el colegio para que mida lo que un solar.",
            "lienzo": list(LIENZO_DOBLE), "unidad": UNIDAD_DOBLE,
            "vertices": {"izquierdo": list(izq), "trasero": list(tras), "derecho": list(der), "delantero": list(dela)},
            "ancla": [round(dela[0] / LIENZO_DOBLE[0], 3), round(dela[1] / LIENZO_DOBLE[1], 3)],
            "planta": PLANTA_DOBLE,
        },
        "_lamina_calle": {
            "comentario": "Dónde va cada solar en la plantilla de la lámina de la calle (arte/referencias/plantilla-calle.png, "
                          "de 1536 × 1024), en píxeles: la punta delantera y el ancho. Sale del reparto de la maqueta del mapa "
                          "(diseno/maquetas/02-mapa.html): dos filas, la de delante corrida medio solar. Es lo que se pide; "
                          "dónde caen de verdad se mide sobre la lámina entregada y se apunta en su campo «solares».",
            "lienzo": list(LIENZO_CALLE), "solar": list(SOLAR), "calzada": list(CALZADA), "solares": solares_calle(),
        },
    }


# Las órdenes que entiende el programa y cuántos valores lleva cada una detrás.
ORDENES = {"--comprobar": 0, "--recomponer": 0, "--elegir-estilo": 1, "--elegir-tono": 1, "--lanzado": 2,
           "--subido": 1, "--plantilla": 0}


def leer_argumentos(args):
    """Separa la carpeta (--raiz), la orden y los números de lote. Lanza ValueError si algo no se entiende,
    para que una opción mal escrita no acabe escribiendo los encargos."""
    raiz, orden, valores, lotes = RAIZ, None, [], []
    k = 0
    while k < len(args):
        a = args[k]
        if a == "--raiz":
            if k + 1 >= len(args):
                raise ValueError("--raiz necesita una carpeta detrás")
            raiz, k = Path(args[k + 1]).resolve(), k + 2
            continue
        if a.startswith("-"):
            if a not in ORDENES:
                raise ValueError(f"no conozco la opción «{a}»")
            if orden:
                raise ValueError(f"solo se puede dar una orden cada vez («{orden}» y «{a}»)")
            n = ORDENES[a]
            valores = args[k + 1:k + 1 + n]
            if len(valores) < n or any(v.startswith("--") for v in valores):
                raise ValueError(f"«{a}» necesita {n} {'valor' if n == 1 else 'valores'} detrás")
            orden, k = a, k + 1 + n
            continue
        if not a.isdigit():
            raise ValueError(f"no entiendo «{a}»: un lote se da con su número (0, 1, 2…)")
        lotes.append(int(a))
        k += 1
    if orden and lotes:
        raise ValueError(f"los números de lote no van con «{orden}»")
    return raiz, orden, valores, lotes


def principal(args):
    if "--help" in args or "-h" in args:
        print(__doc__)
        return 0
    try:
        raiz, orden, valores, numeros = leer_argumentos(args)
    except ValueError as error:
        print(f"Orden no válida: {error}. No se ha tocado nada. La ayuda: python3 herramientas/encargo_arte.py --help")
        return 2
    if orden == "--plantilla":
        for dibujar in (dibujar_plantilla, dibujar_plantilla_talleres, dibujar_plantilla_colegio, dibujar_plantilla_calle):
            print("Plantilla dibujada:", dibujar(raiz).relative_to(raiz))
        for destino in recolocar_personajes(raiz):
            print("Personaje aprobado, recolocado a su tamaño:", destino.relative_to(raiz))
        return 0
    arte = leer(raiz)
    for n in numeros:
        if str(n) not in arte["_lotes"]:
            print(f"No hay lote {n}. Los que hay: {', '.join(arte['_lotes'])}")
            return 2

    if orden == "--recomponer":
        print(f"Textos de encargo que cambian: {recomponer(arte)}")
        escribir(arte, raiz)
    elif orden == "--elegir-estilo":
        clave = valores[0]
        if clave not in arte["_estilos"]:
            print(f"«{clave}» no es un estilo. Los que hay: {', '.join(arte['_estilos'])}")
            return 1
        arte["_estilo_elegido"] = clave
        n = 0
        for id_, e in imagenes(arte):
            if e["estado"] == "pendiente-del-estilo":
                e["estado"] = "lista-para-encargar"
                n += 1
        recomponer(arte)
        for datos in arte["_lotes"].values():
            if datos["estado"] == "pendiente del estilo":
                datos["estado"] = "listo para lanzar"
        escribir(arte, raiz)
        print(f"Estilo elegido: {arte['_estilos'][clave]['nombre']}. Imágenes que pasan a «lista-para-encargar»: {n}")
        if not arte.get("_tono_elegido"):
            print("AVISO: todavía no hay tono elegido. Fíjalo con --elegir-tono antes de lanzar la calle, "
                  "o los personajes se encargarán sin tono.")
    elif orden == "--elegir-tono":
        clave = valores[0]
        if clave not in arte["_tonos"]:
            print(f"«{clave}» no es un tono. Los que hay: {', '.join(arte['_tonos'])}")
            return 1
        arte["_tono_elegido"] = clave
        cambian = recomponer(arte)
        escribir(arte, raiz)
        print(f"Tono elegido: {arte['_tonos'][clave]['nombre']}. Textos de encargo que cambian: {cambian}")
    elif orden in ("--lanzado", "--subido"):
        if not all(v.isdigit() for v in valores) or valores[0] not in arte["_lotes"]:
            print(f"«{orden}» necesita el número de un lote que exista{' y el número del issue' if orden == '--lanzado' else ''}")
            return 2
        lote = int(valores[0])
        if orden == "--lanzado":
            issue = int(valores[1])
            n = 0
            for id_, e in imagenes(arte, lote):
                if e["estado"] == "lista-para-encargar":
                    e["estado"] = "encargada"
                    n += 1
            arte["_lotes"][str(lote)].update(estado="lanzado", issue=issue)
            escribir(arte, raiz)
            print(f"Lote {lote} lanzado en el issue n.º {issue}: {n} imágenes pasan a «encargada»")
        else:
            apunte = apuntar_subida(arte, lote, raiz)
            if isinstance(apunte, str):
                print(f"No se ha apuntado nada: {apunte}.")
                return 1
            escribir(arte, raiz)
            ya = arte["_lotes"][str(lote)].get("issue")
            que_hacer = ("sube este cambio y crea el issue con su título y su cuerpo." if not ya else
                         f"sube este cambio. El issue n.º {ya} ya existe: no crees otro; si hay correcciones, publica "
                         "en él el comentario que trae ISSUE.md al final.")
            print(f"Lote {lote}: encargo subido a {apunte['repositorio']}, rama {apunte['rama']}, commit "
                  f"{apunte['commit'][:7]}. ISSUE.md ya lleva esos datos: {que_hacer}")
        numeros = [lote]

    fallos = problemas(arte)
    comprobar = orden == "--comprobar"
    lotes = numeros or lotes_con_encargo(arte, raiz)
    if not fallos:
        for lote in lotes:
            distintos = generar(arte, lote, raiz, solo_comprobar=comprobar)
            n = len(lo_que_se_pide(arte, lote))
            if comprobar:
                fallos += [f"{d} no está al día con arte.json (vuelve a generar el encargo)" for d in distintos]
            else:
                print(f"Lote {lote}: arte/lote-{lote}/ENCARGO.md e ISSUE.md generados · {cuantas(n)} por entregar")
                if n and sin_escribir(arte["_lotes"][str(lote)]):
                    print(f"   AVISO: el lote {lote} no se puede lanzar todavía: le faltan textos en _lotes (su ISSUE.md dice cuáles)")
    if fallos:
        print("El catálogo de arte está descuadrado:")
        for f in fallos:
            print("  -", f)
        return 1
    if comprobar:
        total = len(imagenes(arte))
        print(f"Catálogo de arte correcto: {total} imágenes, encargos al día en los lotes {lotes}")
    return 0


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
