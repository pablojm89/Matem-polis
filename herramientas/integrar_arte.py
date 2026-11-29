#!/usr/bin/env python3
"""Integra en el juego las imágenes entregadas en arte/entrega/ y apunta los veredictos de Pablo.

Uso (desde la raíz del repositorio; necesita Pillow):

  python3 herramientas/integrar_arte.py [--borrar]
      Comprueba cada imagen de arte/entrega/, la convierte a .webp y la marca como «entregada».
      Con --borrar elimina de arte/entrega/ los originales ya integrados.

  python3 herramientas/integrar_arte.py --veredicto <id> <aprobada|editar|repetir|descartada> ["nota"] [--referencia]
      Apunta lo que ha decidido Pablo sobre una imagen. «editar» y «repetir» piden una nota (qué cambiar y qué
      conservar) y la imagen vuelve a salir en el encargo del lote, con su propio texto listo para pegar; con
      «editar», la imagen entregada se deja en PNG en arte/referencias/para-editar/ para adjuntarla. Con --referencia, una imagen aprobada se
      copia en PNG a arte/referencias/aprobadas/ para adjuntarla en los encargos siguientes.
      Cada veredicto «editar» o «repetir» sobre una entrega suma una ronda (dos correcciones como mucho). Repetirlo
      sobre una imagen que sigue pendiente, para corregir la nota o cambiar de uno a otro, no suma ninguna.

Con --raiz <carpeta> trabaja sobre otra copia del juego (para pruebas).

Qué hace con cada imagen (igual que en La Lupa, con más comprobaciones antes de convertir):
- El nombre tiene que ser <id>.png, con <id> en datos/arte.json. Lo que no encaja se deja sin tocar y se avisa.
- Si hay arte/entrega/MANIFIESTO.json, la firma SHA-256 de cada archivo tiene que coincidir. Valen también varios
  manifiestos, uno por tanda (MANIFIESTO-D.json, MANIFIESTO-E.json…): se leen todos juntos.
- El manifiesto puede decir de cada archivo si fue generación nueva o edición («modo») y qué imágenes de entrada
  se adjuntaron de verdad («adjuntas»). Se lee si viene y se apunta junto a la imagen; si falta, no pasa nada.
- Un PNG idéntico a uno que ya se integró (la rama de ChatGPT conserva los de la entrega anterior) no se vuelve a
  integrar: se salta y se dice. Así una entrega vieja no pasa por corrección ni borra la nota de Pablo.
- Transparentes (edificios, personajes, hojas): canal alfa de verdad, esquinas transparentes, fondo suficiente,
  poco halo y margen libre. Si llegan sobre magenta liso (#FF00FF), se les quita el fondo y se avisa.
- Personajes: se mide dónde pisan los pies y cuánto ocupa la figura, y se avisa si no deja el sitio que pide la
  guía (el cuerpo, tres cuartos del alto; los pies, a una octava parte del borde de abajo).
- Edificios: se mide dónde cae la punta delantera de la base, cuánto mide de ancho y qué proporción tiene el rombo,
  y se compara con la plantilla y con el edificio de «comparar_con» (el nivel 1 del mismo lugar, o el edificio de
  referencia). La comparación se hace dos veces: tal cual y después de alinear punta y ancho, para separar «está
  movida o es más pequeña» (se arregla por programa) de «es otra cámara» (no se arregla).
- Hojas: se recortan sus elementos uno a uno (<id>-1.webp, <id>-2.webp…) si salen tantos como dice el catálogo.
- Salida: arte/<id>.webp (o arte/lote-N/<id>.webp si el lote es de muestras), al tamaño de «final».
- Un RECHAZO deja la imagen sin integrar; un AVISO la integra y lo apunta para la revisión de Pablo.
Lo que ningún programa ve (letras coladas, parecido de estilo, que haga gracia) se revisa mirando: arte/revision.html.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops

import encargo_arte as ea

EXTENSIONES = (".png", ".jpg", ".jpeg", ".webp")
ALFA_OPACO, ALFA_VACIO = 235, 8      # como en La Lupa: algunas IA entregan el motivo al 99 % de opacidad
MIN_FONDO = 0.15                     # parte mínima de píxeles transparentes en una imagen con fondo transparente
MAX_HALO = 0.05                      # parte máxima de píxeles a medio transparentar (en La Lupa, del 0,7 al 1,8 %)
MIN_MARGEN = 0.03                    # margen libre mínimo por cada lado
ANCLA = (0.5, 0.94)                  # punta delantera de la base de un edificio (ver arte/GUIA-DE-ESTILO.md)
ANCHO_BASE = 900 / 1024
TOLERANCIA_ANCLA, TOLERANCIA_ANCHO = 0.02, 0.03
# La punta se mide en la fila opaca más baja, y ahí cuenta el canto de la base, que queda por debajo del rombo de la
# plantilla. En la primera entrega real (lote 0) los cinco edificios cayeron entre 0,936 y 0,960: el canto baja la
# punta hasta dos puntos. Hacia abajo se admite un punto más que hacia arriba.
TOLERANCIA_CANTO = 0.01
PIES, CUERPO, TOLERANCIA_PIES = 0.875, 0.75, 0.04   # personajes: por defecto, lo que dice _personaje en el catálogo
PROPORCION_BASE, TOLERANCIA_PROPORCION = 2.0, 0.10   # el rombo es el doble de ancho que de alto; otra cámara lo cambia
MIN_PARECIDO = 0.9                   # coincidencia mínima entre las bases de dos edificios
MAX_RONDAS = 3                       # la entrega y dos rondas de corrección


def firma(ruta):
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def manifiestos(entrega):
    """Los manifiestos de la entrega: MANIFIESTO.json y, si se entrega por tandas, MANIFIESTO-<algo>.json."""
    if not entrega.exists():
        return []
    return sorted(f for f in entrega.iterdir()
                  if f.is_file() and f.suffix.lower() == ".json" and f.name.upper().startswith("MANIFIESTO"))


def leer_manifiesto(entrega):
    """Devuelve ({nombre: sha256}, {nombre: notas}, {nombre: [ancho, alto]}, {nombre: lo declarado}), o
    (None, {}, {}, {}) si no hay manifiesto. Si hay varios (uno por tanda), se leen todos juntos. «Lo declarado» son
    los dos campos optativos: «modo» («nueva» o «edicion») y «adjuntas» (las imágenes de entrada que se adjuntaron)."""
    rutas = manifiestos(entrega)
    if not rutas:
        return None, {}, {}, {}
    firmas, notas, tamanos, declarado = {}, {}, {}, {}
    for ruta in rutas:
        datos = json.loads(ruta.read_text(encoding="utf-8"))
        if isinstance(datos, dict) and isinstance(datos.get("archivos"), list):
            for a in datos["archivos"]:
                firmas[a["nombre"]] = str(a.get("sha256", "")).lower()
                if a.get("notas"):
                    notas[a["nombre"]] = a["notas"]
                if isinstance(a.get("ancho"), int) and isinstance(a.get("alto"), int):
                    tamanos[a["nombre"]] = [a["ancho"], a["alto"]]
                dicho = {}
                if a.get("modo") in ("nueva", "edicion"):
                    dicho["modo"] = a["modo"]
                if isinstance(a.get("adjuntas"), list):
                    dicho["adjuntas"] = [str(x) for x in a["adjuntas"]]
                if dicho:
                    declarado[a["nombre"]] = dicho
        elif isinstance(datos, dict):
            firmas.update({k: str(v).lower() for k, v in datos.items() if isinstance(v, str)})
    return firmas, notas, tamanos, declarado


def avisos_de_lo_declarado(e, dicho):
    """Compara lo que el manifiesto declara de una imagen con lo que pedía el catálogo. Solo avisa de lo que el
    manifiesto dice expresamente: si calla, no se le exige."""
    avisos = []
    pedido = "edicion" if e.get("modo") == "edicion" else "nueva"
    if dicho.get("modo") and dicho["modo"] != pedido:
        avisos.append(f"el manifiesto dice que fue una {'edición' if dicho['modo'] == 'edicion' else 'generación nueva'} y "
                      f"el encargo pedía una {'edición' if pedido == 'edicion' else 'generación nueva'}")
    if "adjuntas" in dicho:
        llegaron = {Path(x).name for x in dicho["adjuntas"]}
        pedidas = [r["archivo"] for r in e.get("referencias") or []]
        if e.get("modo") == "edicion" and e.get("desde"):
            pedidas.append(e["desde"] + ".png")
        faltan = [a for a in pedidas if Path(a).name not in llegaron]
        if faltan:
            avisos.append("según el manifiesto, no entró como imagen adjunta: " + ", ".join(faltan))
    return avisos


def quitar_magenta(img):
    """Si las cuatro esquinas son magenta liso, vuelve transparente todo el magenta. Devuelve la imagen o None."""
    rgb = img.convert("RGB")
    w, h = rgb.size

    def es_magenta(p):
        return p[0] > 200 and p[1] < 90 and p[2] > 200

    if not all(es_magenta(rgb.getpixel(p)) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))):
        return None
    r, g, b = rgb.split()
    mascara = ImageChops.multiply(
        ImageChops.multiply(r.point(lambda v: 255 if v > 200 else 0), g.point(lambda v: 255 if v < 90 else 0)),
        b.point(lambda v: 255 if v > 200 else 0),
    )
    salida = rgb.convert("RGBA")
    salida.putalpha(ImageChops.invert(mascara))
    return salida


def limpiar_alfa(img):
    img = img.convert("RGBA")
    alfa = img.getchannel("A").point(lambda a: 255 if a >= ALFA_OPACO else (0 if a <= ALFA_VACIO else a))
    img.putalpha(alfa)
    return img


def medir_alfa(img):
    """Parte de fondo, parte de halo y caja del motivo (en tantos por uno) de una imagen RGBA ya limpia."""
    alfa = img.getchannel("A")
    w, h = img.size
    hist = alfa.histogram()
    total = w * h
    fondo = hist[0] / total
    halo = sum(hist[1:255]) / total
    caja = alfa.point(lambda a: 255 if a > ALFA_VACIO else 0).getbbox()
    return fondo, halo, caja


def medir_base(img):
    """De un edificio: punta delantera de la base, ancho máximo y proporción del rombo, en tantos por uno del lienzo.

    Se mide sobre la silueta entera, sin saber qué es base y qué no: la punta delantera es la fila opaca más baja
    (si la base lleva canto, el canto cuenta) y el ancho es el de toda la silueta (si algo sobresale de la base,
    cuenta). La proporción compara el ancho con lo que baja la silueta desde sus puntas laterales hasta la punta
    delantera: en el rombo de la plantilla sale 2; una cámara más desde arriba la baja y una más rasante la sube.
    """
    alfa = img.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    w, h = img.size
    caja = alfa.getbbox()
    if not caja:
        return None
    izq, arriba, der, abajo = caja
    fila = alfa.crop((0, abajo - 1, w, abajo)).getbbox()        # la fila opaca más baja: la punta delantera
    punta_x = (fila[0] + fila[2]) / 2 if fila else (izq + der) / 2
    medida = {"ancla": [round(punta_x / w, 3), round(abajo / h, 3)], "ancho": round((der - izq) / w, 3),
              "caja": [round(izq / w, 3), round(arriba / h, 3), round(der / w, 3), round(abajo / h, 3)]}
    banda = max(2, w // 256)                                    # las puntas laterales: los dos extremos de la silueta
    lados = [alfa.crop(c).getbbox() for c in ((izq, 0, izq + banda, h), (der - banda, 0, der, h))]
    if all(lados):
        y_puntas = sum((c[1] + c[3]) / 2 for c in lados) / 2
        if abajo - y_puntas > 0:
            medida["proporcion"] = round((der - izq) / (2 * (abajo - y_puntas)), 2)
    return medida


def mascara(img, lado=512):
    return img.getchannel("A").resize((lado, lado)).point(lambda v: 255 if v >= 128 else 0)


def coincidencia(ma, mb, desde):
    """Intersección entre unión de dos máscaras del mismo tamaño, de la fila «desde» (en tantos por uno) hacia abajo."""
    franja = (0, max(0, round(ma.size[1] * desde)), ma.size[0], ma.size[1])
    ma, mb = ma.crop(franja), mb.crop(franja)
    union = ImageChops.lighter(ma, mb).histogram()[255]
    comun = ImageChops.darker(ma, mb).histogram()[255]
    return round(comun / union, 3) if union else 0.0


def parecido_de_base(a, b):
    """Cuánto coinciden las mitades inferiores de la base de dos edificios (de 0 a 1), tal como vienen."""
    return coincidencia(mascara(a, 256), mascara(b, 256), 1 - 62 / 1024 - 225 / 1024)   # de la mitad del rombo hacia abajo


def parecido_alineado(a, b):
    """Lo mismo, después de escalar y mover «a» para que su punta delantera y su ancho sean los de «b».
    Devuelve (coincidencia, desplazamiento [x, y] y escala de «a» respecto de «b», en tantos por uno), o None."""
    base_a, base_b = medir_base(a), medir_base(b)
    if not base_a or not base_b or not base_a["ancho"] or not base_b["ancho"]:
        return None
    lado = 512
    ma, mb = mascara(a, lado), mascara(b, lado)
    k = base_b["ancho"] / base_a["ancho"]
    nuevo = max(1, round(lado * k))
    movida = Image.new("L", (lado, lado), 0)
    movida.paste(ma.resize((nuevo, nuevo)), (round((base_b["ancla"][0] - base_a["ancla"][0] * k) * lado),
                                             round((base_b["ancla"][1] - base_a["ancla"][1] * k) * lado)))
    desplazamiento = [round(base_a["ancla"][0] - base_b["ancla"][0], 3), round(base_a["ancla"][1] - base_b["ancla"][1], 3)]
    return coincidencia(movida, mb, base_b["ancla"][1] - 225 / 1024), desplazamiento, round(1 / k, 3)


def islas(img):
    """Cajas de los elementos sueltos de una hoja, de izquierda a derecha y de arriba abajo."""
    w, h = img.size
    pw = 192
    ph = max(1, round(h * pw / w))
    mini = img.getchannel("A").resize((pw, ph), Image.BOX).point(lambda a: 255 if a > 24 else 0)
    px = mini.load()
    visto = [[False] * pw for _ in range(ph)]
    cajas = []
    for y0 in range(ph):
        for x0 in range(pw):
            if visto[y0][x0] or not px[x0, y0]:
                continue
            pila, x1, y1, x2, y2, area = [(x0, y0)], x0, y0, x0, y0, 0
            visto[y0][x0] = True
            while pila:
                x, y = pila.pop()
                area += 1
                x1, y1, x2, y2 = min(x1, x), min(y1, y), max(x2, x), max(y2, y)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < pw and 0 <= ny < ph and not visto[ny][nx] and px[nx, ny]:
                            visto[ny][nx] = True
                            pila.append((nx, ny))
            if area >= pw * ph * 0.002:                           # las motas sueltas no cuentan
                cajas.append((x1, y1, x2 + 1, y2 + 1))
    filas = []
    for c in sorted(cajas, key=lambda c: (c[1] + c[3]) / 2):
        centro = (c[1] + c[3]) / 2
        if filas and centro < max(o[3] for o in filas[-1]):
            filas[-1].append(c)
        else:
            filas.append([c])
    escala = w / pw
    ordenadas = [c for fila in filas for c in sorted(fila)]
    return [(max(0, int((c[0] - 1) * escala)), max(0, int((c[1] - 1) * escala)),
             min(w, int((c[2] + 1) * escala)), min(h, int((c[3] + 1) * escala))) for c in ordenadas]


def recortar_al_formato(img, final):
    """Recorte centrado a la proporción de «final» y cambio de tamaño (imágenes opacas)."""
    w, h = img.size
    objetivo = final[0] / final[1]
    if w / h > objetivo:
        nw = round(h * objetivo)
        img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / objetivo)
        img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return img.resize(tuple(final), Image.LANCZOS)


def destino_de(arte, raiz, id_, e):
    carpeta = raiz / "arte"
    if arte["_lotes"][str(e["lote"])].get("muestras"):
        carpeta = carpeta / f"lote-{e['lote']}"
    return carpeta / f"{id_}.webp"


def revisar(arte, id_, e, ruta, firmas, tamanos=None):
    """Comprueba una entrega. Devuelve (imagen preparada o None, rechazos, avisos, medida)."""
    rechazos, avisos, medida = [], [], {}
    if e["estado"] == "pendiente-del-estilo":
        return None, ["esta imagen todavía no se ha encargado (está pendiente del estilo)"], avisos, medida
    if e["estado"] == "aprobada":
        return None, ["ya está aprobada: si hay que sustituirla, apunta antes un veredicto «repetir»"], avisos, medida
    if firmas is not None:
        if ruta.name not in firmas:
            avisos.append("no figura en el manifiesto")
        elif firmas[ruta.name] != firma(ruta):
            return None, ["su firma SHA-256 no coincide con la del manifiesto"], avisos, medida
    try:
        img = Image.open(ruta)
        img.load()
    except Exception as error:  # un archivo roto no debe parar la integración de los demás
        return None, [f"no se puede abrir como imagen ({error})"], avisos, medida
    if img.format == "JPEG" and e["transparente"]:
        return None, ["es un JPEG: no puede llevar fondo transparente"], avisos, medida
    if img.format != "PNG":
        avisos.append(f"el archivo es {img.format}, no PNG")
    w, h = img.size
    pw, ph = e["tamano"]
    if min(w, h) < min(pw, ph) / 2:
        return None, [f"mide {w} × {h}: menos de la mitad de lo pedido ({pw} × {ph})"], avisos, medida
    if min(w, h) < min(pw, ph):
        avisos.append(f"mide {w} × {h}, menos de lo pedido ({pw} × {ph})")
    if abs((w / h) / (pw / ph) - 1) > 0.02:
        avisos.append(f"su proporción ({w} × {h}) no es la pedida ({pw} × {ph})")
    medida["entregada"] = [w, h]
    declarado = (tamanos or {}).get(ruta.name)
    if declarado and declarado != [w, h]:
        avisos.append(f"el manifiesto dice que mide {declarado[0]} × {declarado[1]} y mide {w} × {h}")

    if not e["transparente"]:
        if "A" in img.getbands() and img.getchannel("A").getextrema()[0] < 250:
            avisos.append("tiene zonas transparentes y debería ser opaca: se ha puesto sobre blanco")
            fondo = Image.new("RGBA", img.size, "white")
            fondo.alpha_composite(img.convert("RGBA"))
            img = fondo
        return recortar_al_formato(img.convert("RGB"), e["final"]), rechazos, avisos, medida

    esquinas = ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))
    tiene_alfa = "A" in img.getbands() or "transparency" in img.info
    rgba = img.convert("RGBA")
    if not tiene_alfa or any(rgba.getpixel(p)[3] > ALFA_VACIO for p in esquinas):
        sin_magenta = quitar_magenta(img)
        if sin_magenta is None:
            return None, ["no tiene fondo transparente (las esquinas son opacas): puede ser un tablero dibujado o un fondo de color"], avisos, medida
        avisos.append("llegó sobre fondo magenta: se ha quitado por programa; mira bien los bordes")
        rgba = sin_magenta
    rgba = limpiar_alfa(rgba)
    fondo, halo, caja = medir_alfa(rgba)
    if caja is None:
        return None, ["está vacía: todo es transparente"], avisos, medida
    if fondo < MIN_FONDO:
        return None, [f"solo el {fondo:.0%} es fondo transparente (mínimo, el {MIN_FONDO:.0%})"], avisos, medida
    if halo > MAX_HALO:
        avisos.append(f"el {halo:.1%} de la imagen está a medio transparentar: puede llevar halo, brillo o sombra en el suelo")
    margen = min(caja[0] / w, caja[1] / h, (w - caja[2]) / w, (h - caja[3]) / h)
    if margen < MIN_MARGEN:
        avisos.append(f"el motivo queda a menos del {MIN_MARGEN:.0%} de un borde: puede estar cortado")
    medida.update(fondo=round(fondo, 3), halo=round(halo, 3), margen=round(margen, 3))
    if e["tipo"] == "personaje":
        # Solo se ve la silueta: los pies son la fila opaca más baja, y lo más alto puede ser la cabeza o un brazo.
        guia = arte.get("_personaje") or {}
        pies, cuerpo = guia.get("pies", PIES), guia.get("cuerpo", CUERPO)
        abajo, alto_figura = round(caja[3] / h, 3), round((caja[3] - caja[1]) / h, 3)
        medida.update(pies=abajo, alto_de_la_figura=alto_figura)
        tope = 1 - 2 * MIN_MARGEN
        if alto_figura > (cuerpo + tope) / 2 and caja[1] / h < 1 - pies - TOLERANCIA_PIES:
            avisos.append(f"la figura ocupa el {alto_figura:.0%} del alto y el cuerpo debería ocupar el {cuerpo:.0%}: no deja "
                          "sitio arriba. Si no está cortada, se puede encoger y recolocar por programa")
        elif abs(abajo - pies) > TOLERANCIA_PIES:
            avisos.append(f"los pies caen al {abajo:.0%} del alto y deberían caer al {pies:.1%}: se puede recolocar por "
                          "programa, pero compara su tamaño con el de los otros gestos")
    if e["tipo"] == "edificio" and pw == ph and not e.get("sin_base"):
        base = medir_base(rgba)
        medida.update(base)
        baja = base["ancla"][1] - ANCLA[1]
        if abs(base["ancla"][0] - ANCLA[0]) > TOLERANCIA_ANCLA or baja < -TOLERANCIA_ANCLA or baja > TOLERANCIA_ANCLA + TOLERANCIA_CANTO:
            avisos.append(f"la punta delantera de la base cae en {base['ancla']} y debería caer en {list(ANCLA)}")
        if abs(base["ancho"] - ANCHO_BASE) > TOLERANCIA_ANCHO:
            avisos.append(f"la silueta ocupa el {base['ancho']:.1%} del ancho y la base debería ocupar el {ANCHO_BASE:.1%}: "
                          "o la base no tiene su tamaño, o algo sobresale de ella por los lados")
        proporcion = base.get("proporcion")
        if proporcion and abs(proporcion / PROPORCION_BASE - 1) > TOLERANCIA_PROPORCION:
            avisos.append(f"el rombo de la base sale {proporcion}:1 de ancho por alto y el de la plantilla es 2:1: "
                          "puede ser otra cámara (mírala superpuesta a la plantilla)")
    return rgba, rechazos, avisos, medida


def integrar(raiz, borrar=False):
    arte = ea.leer(raiz)
    entrega = raiz / "arte" / "entrega"
    firmas, notas, tamanos, declarado = leer_manifiesto(entrega)
    hechas, rechazadas, raras, repetidas, lotes = [], [], [], [], set()
    preparadas = {}
    for f in sorted(entrega.iterdir()) if entrega.exists() else []:
        if f.suffix.lower() not in EXTENSIONES:
            continue
        id_ = f.stem
        if id_.startswith("_") or id_ not in arte:
            raras.append(f.name)
            continue
        e = arte[id_]
        sha = firma(f)
        if sha in e.get("firmas_integradas", []):
            # Es, byte a byte, un archivo que ya se integró (la rama de ChatGPT conserva los de antes): no es una
            # entrega nueva ni una corrección. No se toca el catálogo: ni el estado, ni los avisos, ni la nota de Pablo.
            repetidas.append((f, e["estado"] in ("editar", "repetir")))
            continue
        img, rechazos, avisos, medida = revisar(arte, id_, e, f, firmas, tamanos)
        if rechazos:
            rechazadas.append((f.name, rechazos))
            continue
        destino = destino_de(arte, raiz, id_, e)
        destino.parent.mkdir(parents=True, exist_ok=True)
        if e["transparente"]:
            final = img.copy()
            final.thumbnail(tuple(e["final"]), Image.LANCZOS)
        else:
            final = img
        final.save(destino, "WEBP", quality=80 if e["tipo"] == "lamina" else 85, method=6)
        if e["tipo"] == "hoja":
            cajas = islas(img)
            if len(cajas) == len(e["celdas"]):
                for n, caja in enumerate(cajas, 1):
                    img.crop(caja).save(destino.with_name(f"{id_}-{n}.webp"), "WEBP", quality=85, method=6)
                medida["recortes"] = len(cajas)
            else:
                avisos.append(f"en la hoja se distinguen {len(cajas)} elementos y el catálogo dice {len(e['celdas'])}: no se ha recortado")
        if notas.get(f.name):
            medida["notas_del_ilustrador"] = notas[f.name]
        if declarado.get(f.name):
            medida["declarado"] = declarado[f.name]
            avisos += avisos_de_lo_declarado(e, declarado[f.name])
        medida["peso_kb"] = round(destino.stat().st_size / 1024)
        medida["sha256"] = sha
        e["firmas_integradas"] = e.get("firmas_integradas", []) + [sha]
        if e["estado"] in ("editar", "repetir"):
            e.pop("nota_revision", None)
            para_editar = raiz / ea.ruta_para_editar(id_)
            if para_editar.exists():
                para_editar.unlink()                              # la corrección ya ha llegado: no hace falta

        e.update(estado="entregada", ronda=e.get("ronda", 1), medida=medida, avisos=avisos)
        preparadas[id_] = img
        lotes.add(e["lote"])
        hechas.append((f, destino, avisos))

    # Comparaciones entre edificios: el nivel 2 con su nivel 1, y el edificio generado aparte con el de referencia.
    for id_, e in ea.imagenes(arte):
        otro = e.get("comparar_con")
        if id_ not in preparadas or not otro or e["tipo"] != "edificio" or e.get("sin_base"):
            continue
        ruta_otro = destino_de(arte, raiz, otro, arte[otro])
        img_otro = preparadas.get(otro) or (Image.open(ruta_otro).convert("RGBA") if ruta_otro.exists() else None)
        if img_otro is None:
            e["avisos"].append(f"no se ha podido comparar con {otro}: todavía no está integrada")
            continue
        parecido = parecido_de_base(preparadas[id_], img_otro)
        e["medida"]["parecido_de_base_con"] = {otro: parecido}
        alineado = parecido_alineado(preparadas[id_], img_otro)
        if alineado is None:
            if parecido < MIN_PARECIDO:
                e["avisos"].append(f"su base coincide con la de {otro} solo en un {parecido:.0%} (se pide al menos un {MIN_PARECIDO:.0%})")
            continue
        junto, (dx, dy), escala = alineado
        e["medida"]["base_alineada_con"] = {otro: {"parecido": junto, "desplazamiento": [dx, dy], "escala": escala}}
        ancho_px, alto_px = e["tamano"]
        donde = (f"movida {round(dx * ancho_px):+d} píxeles a lo ancho y {round(dy * alto_px):+d} a lo alto, y a escala "
                 f"{escala:.2f}, respecto de la de {otro}")
        if junto < MIN_PARECIDO:
            e["avisos"].append(f"su base no tiene la forma de la de {otro}: puestas en el mismo sitio y al mismo ancho coinciden "
                               f"solo en un {junto:.0%} (se pide al menos un {MIN_PARECIDO:.0%}); puede ser otra cámara, o algo que "
                               f"sobresale de la base. Tal como llega, coinciden en un {parecido:.0%}")
        elif parecido < MIN_PARECIDO:
            e["avisos"].append(f"su base tiene la forma de la de {otro} (alineadas coinciden en un {junto:.0%}), pero llega {donde}: "
                               f"tal como llega coinciden solo en un {parecido:.0%}. Es posición o tamaño, no cámara: se puede "
                               "corregir por programa")

    for n, datos in arte["_lotes"].items():
        de_lote = [e for _, e in ea.imagenes(arte, int(n))]
        if int(n) in lotes and de_lote and all(e["estado"] in ("entregada", "aprobada", "descartada") for e in de_lote):
            datos["estado"] = "entregado, en revisión"
    ea.escribir(arte, raiz)
    if borrar:
        for f, _, _ in hechas:
            f.unlink()
        for f, _ in repetidas:
            f.unlink()                                            # ya estaban integradas: son copias de lo mismo
        if not any(f.suffix.lower() in EXTENSIONES for f in entrega.iterdir()):
            for manifiesto in manifiestos(entrega):
                manifiesto.unlink()                               # sin imágenes pendientes, el manifiesto ya no hace falta
    regenerar(raiz)

    print(f"Manifiesto: {'no hay (entrega a mano)' if firmas is None else f'{len(firmas)} archivos firmados'}")
    print(f"Integradas: {len(hechas)}")
    for f, destino, avisos in hechas:
        print(f"   {f.name} → {destino.relative_to(raiz)}")
        for a in avisos:
            print(f"      AVISO: {a}")
    if repetidas:
        print(f"Ya integradas antes (el mismo archivo, byte a byte; no se han vuelto a integrar): {len(repetidas)}")
        for f, esperaba_correccion in repetidas:
            print(f"   {f.name}" + (": Pablo pidió una corrección y lo que llega es el archivo de antes; la corrección "
                                    "sigue pendiente" if esperaba_correccion else ""))
    if firmas:
        # Lo que el manifiesto promete y no ha llegado (sin contar lo que ya estaba integrado con esa misma firma).
        llegados = {f.name for f, _, _ in hechas} | {f.name for f, _ in repetidas} | {n for n, _ in rechazadas} | set(raras)
        ya = {id_: e.get("firmas_integradas", []) for id_, e in ea.imagenes(arte)}
        faltan = sorted(n for n, sha in firmas.items() if n not in llegados and sha not in ya.get(Path(n).stem, []))
        if faltan:
            print(f"En el manifiesto pero sin archivo en la entrega: {len(faltan)}")
            for n in faltan:
                print("  ", n)
    if rechazadas:
        print(f"Rechazadas (siguen en arte/entrega/, sin tocar): {len(rechazadas)}")
        for nombre, motivos in rechazadas:
            print(f"   {nombre}: {'; '.join(motivos)}")
    if raras:
        print("Nombres que no están en arte.json (no se han tocado):")
        for r in raras:
            print("  ", r)
    return 1 if rechazadas or raras else 0


def veredicto(raiz, id_, estado, nota, referencia):
    arte = ea.leer(raiz)
    if id_ not in arte or id_.startswith("_"):
        print(f"«{id_}» no está en arte.json")
        return 1
    if estado not in ("aprobada", "editar", "repetir", "descartada"):
        print("El veredicto tiene que ser: aprobada, editar, repetir o descartada")
        return 1
    e = arte[id_]
    if e["estado"] not in ("entregada", "aprobada", "editar", "repetir", "descartada"):
        print(f"{id_} está «{e['estado']}»: todavía no se ha entregado y no admite veredicto")
        return 1
    if estado in ("editar", "repetir"):
        if not nota:
            print("«editar» y «repetir» necesitan una nota: qué cambiar y qué conservar")
            return 1
        # Una ronda es una entrega que se devuelve. Si la imagen ya estaba en «editar» o «repetir», no ha llegado
        # ninguna entrega desde el veredicto anterior: esto es Pablo (o Claude) corrigiendo la nota o cambiando de
        # idea, así que se sustituyen el veredicto y la nota y la ronda se queda como estaba.
        ya_pedida = e["estado"] in ("editar", "repetir")
        ronda = e.get("ronda", 1) + (0 if ya_pedida else 1)
        if ronda > MAX_RONDAS:
            print(f"{id_} ya lleva dos rondas de corrección: a la tercera se cambia el texto del encargo o se simplifica la imagen")
            return 1
        webp = destino_de(arte, raiz, id_, e)
        if ya_pedida and e["estado"] != estado:
            # Cambia de «editar» a «repetir» o al revés: se retira lo que dejó preparado el veredicto anterior.
            sobra = (raiz / ea.ruta_para_editar(id_) if estado == "repetir"
                     else raiz / "arte" / "referencias" / "rechazadas" / f"{id_}-ronda-{ronda - 1}.png")
            if sobra.exists():
                sobra.unlink()
        if estado == "editar" and webp.exists():
            # La imagen que hay que editar se adjunta al encargo: en PNG y entera, porque ChatGPT no admite .webp.
            para_editar = raiz / ea.ruta_para_editar(id_)
            para_editar.parent.mkdir(parents=True, exist_ok=True)
            Image.open(webp).save(para_editar, "PNG")
            print(f"Imagen para editar: {ea.ruta_para_editar(id_)}")
        if estado == "repetir" and webp.exists():
            carpeta = raiz / "arte" / "referencias" / "rechazadas"
            carpeta.mkdir(parents=True, exist_ok=True)
            copia = Image.open(webp)
            copia.thumbnail((768, 768), Image.LANCZOS)
            copia.save(carpeta / f"{id_}-ronda-{ronda - 1}.png", "PNG")
        e.update(estado=estado, ronda=ronda, nota_revision=nota)
        if e.get("encargo") != ea.componer(arte, id_, e):
            # Estaba aprobada o descartada y conservaba el texto con el que se dibujó: al pedirla otra vez, vuelve a
            # montarse con las piezas de hoy.
            e["encargo"] = ea.componer(arte, id_, e)
    else:
        e["estado"] = estado
        if nota:
            e["nota_revision"] = nota
        else:
            e.pop("nota_revision", None)
        if referencia and estado == "aprobada":
            webp = destino_de(arte, raiz, id_, e)
            carpeta = raiz / "arte" / "referencias" / "aprobadas"
            carpeta.mkdir(parents=True, exist_ok=True)
            copia = Image.open(webp)
            copia.thumbnail((768, 768), Image.LANCZOS)
            copia.save(carpeta / f"{id_}.png", "PNG")       # en PNG: ChatGPT no admite .webp como imagen de entrada
            print(f"Referencia guardada: arte/referencias/aprobadas/{id_}.png")
    de_lote = [x for _, x in ea.imagenes(arte, e["lote"])]
    datos = arte["_lotes"][str(e["lote"])]
    if all(x["estado"] in ("aprobada", "descartada") for x in de_lote):
        datos["estado"] = "cerrado"
    elif any(x["estado"] in ("editar", "repetir") for x in de_lote):
        datos["estado"] = "en corrección"
    ea.escribir(arte, raiz)
    regenerar(raiz)
    print(f"{id_}: {estado}" + (f" (ronda {e['ronda']}: {nota})" if estado in ("editar", "repetir") else ""))
    return 0


def regenerar(raiz):
    """Vuelve a escribir los encargos, igual que hace el integrador de La Lupa."""
    subprocess.run([sys.executable, str(Path(__file__).parent / "encargo_arte.py"), "--raiz", str(raiz)], check=True)


def principal(args):
    if "--help" in args or "-h" in args:
        print(__doc__)
        return 0
    raiz = ea.RAIZ
    if "--raiz" in args:
        k = args.index("--raiz")
        if k + 1 >= len(args):
            print("Orden no válida: --raiz necesita una carpeta detrás. No se ha tocado nada.")
            return 2
        raiz = Path(args[k + 1]).resolve()
        args = args[:k] + args[k + 2:]
    desconocidas = [a for a in args if a.startswith("-") and a not in ("--borrar", "--veredicto", "--referencia")]
    resto = [a for a in args if not a.startswith("-")]
    if "--veredicto" in args:
        if desconocidas or "--borrar" in args or not 2 <= len(resto) <= 3:
            print("Orden no válida. Se escribe así: --veredicto <id> <aprobada|editar|repetir|descartada> [\"nota\"] "
                  "[--referencia]. No se ha tocado nada.")
            return 2
        return veredicto(raiz, resto[0], resto[1], resto[2] if len(resto) > 2 else "", "--referencia" in args)
    if desconocidas or resto or "--referencia" in args:
        print(f"Orden no válida: no entiendo «{' '.join(desconocidas + resto) or '--referencia'}». No se ha tocado nada. "
              "La ayuda: python3 herramientas/integrar_arte.py --help")
        return 2
    return integrar(raiz, borrar="--borrar" in args)


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
