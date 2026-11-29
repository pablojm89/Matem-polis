#!/usr/bin/env python3
"""Integra en el juego las imágenes entregadas en arte/entrega/ y apunta los veredictos de Pablo.

Uso (desde la raíz del repositorio; necesita Pillow):

  python3 herramientas/integrar_arte.py [--borrar]
      Comprueba cada imagen de arte/entrega/, la ajusta de sitio y de tamaño (personajes y edificios), la convierte
      a .webp y la marca como «entregada». Con --borrar elimina de arte/entrega/ los originales ya integrados.

  python3 herramientas/integrar_arte.py --reajustar <carpeta con los PNG originales>
      Vuelve a ajustar imágenes YA integradas a partir de sus PNG originales (los que se entregaron), sin cambiar
      su estado, su ronda, su nota ni sus firmas: valen aprobadas o con corrección pedida. Solo toca personajes,
      edificios con base, hojas (que vuelve a recortar) y el icono (del que vuelve a sacar el recorte de la
      pestaña), y solo si el PNG es, byte a byte, el que está integrado.
      Sirve cuando cambia el ajuste o el corte, o cuando llega el primer gesto de un personaje después que los otros.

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
- EL AJUSTE (herramientas/ajuste_arte.py): mueve la imagen entera y la cambia de tamaño, con la misma escala a lo
  ancho y a lo alto. Nunca la agranda y nunca la deforma. Lo que hace a cada imagen queda apuntado junto a ella
  («medida.ajuste»; los campos, en arte/README.md).
  · Personajes: el primer gesto de cada personaje (los que solo cambian en la última palabra del nombre: reme-jarras,
    reme-lapiz…; el de menor «orden») queda con el cuerpo a tres cuartos del alto y los pies al 87,5 %. Los demás
    gestos se igualan a él en tamaño de cuerpo. Si el primer gesto se integró en otra tanda, se igualan al .webp que
    ya hay, sin tocarlo.
  · Edificios: la base, al ancho de su plantilla, y su punta delantera, en la de la plantilla (_base, o _base_doble
    si la imagen es apaisada). Un edificio con «base_propia» en el catálogo (el colegio) se coloca con la suya. Lo
    que quede sin casar después es de forma (otra cámara, otra base): se avisa y se apunta.
  · Dos edificios con «comparar_con» (el nivel 2 con su nivel 1) se comparan ya ajustados. Con un edificio integrado
    antes de que existiera el ajuste (las muestras del lote 0) ya no se compara: manda la plantilla.
- «medida» describe la imagen tal como queda en arte/ (ya ajustada); cómo llegó está en «medida.ajuste.llego».
- Hojas: se recortan sus elementos uno a uno (<id>-1.webp, <id>-2.webp…) si salen tantos como dice el catálogo.
  El corte va POR LA SILUETA de cada elemento (una mancha de píxeles que se tocan), no por un rectángulo: en el
  recorte de uno no entra nada del vecino, aunque estén tan juntos que sus cajas se pisen.
  No se ajustan; tampoco el andamio (no lleva base), el cartel de la portada ni las imágenes opacas.
- El icono lleva en el catálogo el campo «pestana»: de él se saca, junto al .webp, el recorte pequeño en PNG que
  usa la pestaña del navegador.
- Salida: arte/<id>.webp (o arte/lote-N/<id>.webp si el lote es de muestras), al tamaño de «final».
- Un RECHAZO deja la imagen sin integrar; un AVISO la integra y lo apunta para la revisión de Pablo.
Lo que ningún programa ve (letras coladas, parecido de estilo, que haga gracia) se revisa mirando: arte/revision.html.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import ajuste_arte as aj
import encargo_arte as ea

EXTENSIONES = (".png", ".jpg", ".jpeg", ".webp")
ALFA_OPACO, ALFA_VACIO = aj.ALFA_OPACO, aj.ALFA_VACIO   # como en La Lupa: algunas IA entregan el motivo al 99 % de opacidad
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
MANCHA_GRANDE = 0.002                # hojas: un elemento ocupa al menos esta parte de la hoja; lo menor es una mota
MOTA_QUE_SE_AVISA = 100              # hojas: una mota tirada de al menos estos píxeles (10 × 10) se avisa; menos es polvo
MARGEN_DE_RECORTE = 8                # hojas: píxeles vacíos que se dejan alrededor de cada recorte
FILO_DE_RECORTE = 3                  # hojas: píxeles de filo que se devuelven a una mancha contada solo por lo opaco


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


limpiar_alfa = aj.limpiar_alfa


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


def manchas(silueta):
    """Las manchas de una silueta (imagen «L»: 255 lo que cuenta y 0 lo demás): grupos de píxeles que se tocan, también
    en diagonal. De cada una, sus píxeles, su caja y sus tramos (fila, desde, hasta). Va fila a fila y por tramos, no
    píxel a píxel: una hoja de 1536 × 1024 sale en centésimas de segundo, sin más que Pillow."""
    w, h = silueta.size
    datos = silueta.tobytes()
    padre, tramos, fila_de_antes = [], [], []

    def raiz(n):
        while padre[n] != n:
            padre[n] = padre[padre[n]]
            n = padre[n]
        return n

    lleno = re.compile(rb"\xff+")
    for y in range(h):
        fila, k = [], 0
        for tramo in lleno.finditer(datos, y * w, (y + 1) * w):
            x1, x2, n = tramo.start() - y * w, tramo.end() - y * w, len(padre)
            padre.append(n)
            while k < len(fila_de_antes) and fila_de_antes[k][1] < x1:
                k += 1
            j = k
            while j < len(fila_de_antes) and fila_de_antes[j][0] <= x2:   # se tocan, aunque sea por una esquina
                a, b = raiz(fila_de_antes[j][2]), raiz(n)
                if a != b:
                    padre[b] = a
                j += 1
            fila.append((x1, x2, n))
            tramos.append((y, x1, x2, n))
        fila_de_antes = fila
    juntas = {}
    for y, x1, x2, n in tramos:
        m = juntas.setdefault(raiz(n), {"pixeles": 0, "caja": [w, h, 0, 0], "tramos": []})
        m["pixeles"] += x2 - x1
        c = m["caja"]
        m["caja"] = [min(c[0], x1), min(c[1], y), max(c[2], x2), max(c[3], y + 1)]
        m["tramos"].append((y, x1, x2))
    return list(juntas.values())


def islas(img, cuantas=None, tiradas=None):
    """Los elementos sueltos de una hoja, de izquierda a derecha y de arriba abajo, cortados POR SU SILUETA: cada
    elemento es una mancha grande de píxeles que se tocan, y en su recorte no entra nada de la mancha vecina aunque
    las cajas de las dos se pisen. Devuelve una lista de (caja en la hoja, recorte), con un margen vacío alrededor.

    Una mota suelta se va con la mancha grande que tenga más cerca; si no tiene ninguna cerca, se tira (y, si se da
    la lista «tiradas», se apunta en ella su caja en la hoja y sus píxeles, para poder avisar). Si dos
    elementos se tocan por un filo a medio transparentar y por eso salen menos manchas que «cuantas», se prueba otra
    vez contando solo lo bien opaco, y a cada una se le devuelve después su filo."""
    w, h = img.size
    alfa = img.getchannel("A")
    grandes, motas, filo = [], [], 0
    for umbral, filo in ((ALFA_VACIO, 0), (127, FILO_DE_RECORTE)):
        todas = manchas(alfa.point(lambda a: 255 if a > umbral else 0))
        grandes = [m for m in todas if m["pixeles"] >= w * h * MANCHA_GRANDE]
        motas = [m for m in todas if m["pixeles"] < w * h * MANCHA_GRANDE]
        if cuantas is None or len(grandes) >= cuantas:
            break

    def mascara_de(m):
        capa = Image.new("L", (w, h), 0)
        dibujo = ImageDraw.Draw(capa)
        for y, x1, x2 in m["tramos"]:
            dibujo.line([(x1, y), (x2 - 1, y)], fill=255)
        return capa

    mascaras = [mascara_de(m) for m in grandes]
    for mota in motas:
        x1, y1, x2, y2 = mota["caja"]
        for cerca in (4, 8, 16, 32):                              # se busca alrededor, cada vez un poco más lejos
            zona = (max(0, x1 - cerca), max(0, y1 - cerca), min(w, x2 + cerca), min(h, y2 + cerca))
            toca = [mascara.crop(zona).histogram()[255] for mascara in mascaras]
            if any(toca):
                k = toca.index(max(toca))
                mascaras[k] = ImageChops.lighter(mascaras[k], mascara_de(mota))
                c = grandes[k]["caja"]
                grandes[k]["caja"] = [min(c[0], x1), min(c[1], y1), max(c[2], x2), max(c[3], y2)]
                break
        else:
            if tiradas is not None:
                tiradas.append({"caja": list(mota["caja"]), "pixeles": mota["pixeles"]})

    filas = []
    for k in sorted(range(len(grandes)), key=lambda k: grandes[k]["caja"][1] + grandes[k]["caja"][3]):
        c = grandes[k]["caja"]
        if filas and (c[1] + c[3]) / 2 < max(grandes[o]["caja"][3] for o in filas[-1]):
            filas[-1].append(k)
        else:
            filas.append([k])
    recortes = []
    for k in (k for fila in filas for k in sorted(fila, key=lambda k: grandes[k]["caja"][0])):
        mascara = mascaras[k].filter(ImageFilter.MaxFilter(2 * filo + 1)) if filo else mascaras[k]
        suelto = img.copy()
        suelto.putalpha(ImageChops.darker(alfa, mascara))         # lo que no es de esta mancha, transparente
        x1, y1, x2, y2 = suelto.getchannel("A").getbbox()
        recorte = Image.new("RGBA", (x2 - x1 + 2 * MARGEN_DE_RECORTE, y2 - y1 + 2 * MARGEN_DE_RECORTE), (0, 0, 0, 0))
        recorte.paste(suelto.crop((x1, y1, x2, y2)), (MARGEN_DE_RECORTE, MARGEN_DE_RECORTE))
        recortes.append(((x1, y1, x2, y2), recorte))
    return recortes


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


def revisar(arte, id_, e, ruta, firmas, tamanos=None, ya_integrada=False):
    """Comprueba una entrega tal como llega. Devuelve (imagen preparada o None, rechazos, avisos, medida).
    La imagen preparada de una transparente es el original con el fondo limpio, a su tamaño: el ajuste viene después.
    Con ya_integrada (al reajustar) no se mira el estado: la imagen ya pasó por aquí."""
    rechazos, avisos, medida = [], [], {}
    if e["estado"] == "pendiente-del-estilo" and not ya_integrada:
        return None, ["esta imagen todavía no se ha encargado (está pendiente del estilo)"], avisos, medida
    if e["estado"] == "aprobada" and not ya_integrada:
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
    return rgba, rechazos, avisos, medida


def ajustable(e):
    """Lo que el programa recoloca: los personajes y los edificios con base."""
    return bool(e["transparente"]) and (e["tipo"] == "personaje" or (e["tipo"] == "edificio" and not e.get("sin_base")))


def gestos_de(arte, id_):
    """Los gestos de un mismo personaje, por su «orden»: las imágenes de tipo personaje del mismo lote cuyo nombre
    solo cambia en la última palabra (reme-jarras, reme-lapiz, reme-farol) y con el mismo «tono». El primero es la
    referencia de los demás. Dos tonos del mismo personaje (l0-rafa-tono-a y l0-rafa-tono-b) no son dos gestos: son
    dos maneras de dibujarlo, y no se igualan."""
    tronco, tono = id_.rsplit("-", 1)[0], arte[id_].get("tono")
    return [i for i, x in ea.imagenes(arte, arte[id_]["lote"])
            if x["tipo"] == "personaje" and i.rsplit("-", 1)[0] == tronco and x.get("tono") == tono]


def plantilla_de(arte, e):
    """Los vértices de la base que le toca a un edificio, en píxeles de su imagen final, y su base propia si la tiene
    (la suya o la del edificio de «comparar_con»: el nivel 2 del colegio hereda la del nivel 1)."""
    base = arte.get("_base_doble" if e["tamano"][0] != e["tamano"][1] else "_base")
    if not base or "vertices" not in base:
        return None, None
    k = e["final"][0] / base["lienzo"][0]
    vertices = {n: [v[0] * k, v[1] * k] for n, v in base["vertices"].items()}
    propia = e.get("base_propia") or (arte.get(e.get("comparar_con") or "") or {}).get("base_propia")
    return vertices, propia


def encajada(img, final):
    copia = img.copy()
    copia.thumbnail(tuple(final), Image.LANCZOS)
    return copia


def ajustar_tanda(arte, raiz, preparadas):
    """Ajusta de sitio y de tamaño las imágenes preparadas de una tanda. Devuelve {id: (imagen final, lo que ha hecho
    el ajuste o None, avisos)}. Lo que no se ajusta (hojas, andamio, portada) solo se reduce a su tamaño final."""
    finales = {}
    for id_, img in preparadas.items():
        if id_ in finales:
            continue
        e = arte[id_]
        final = tuple(e["final"])
        if not e["transparente"]:
            finales[id_] = (img, None, [])
        elif e["tipo"] == "personaje":
            gestos = gestos_de(arte, id_)
            tanda = {i: preparadas[i] for i in gestos if i in preparadas}
            primero, fija, extra = gestos[0], None, []
            if primero not in tanda:
                ruta = destino_de(arte, raiz, primero, arte[primero])
                if ruta.exists() and (arte[primero].get("medida") or {}).get("ajuste"):
                    # El primer gesto, tal como quedó: no se toca.
                    fija = (primero, limpiar_alfa(Image.open(ruta)), arte[primero]["medida"]["ajuste"])
                else:
                    extra = [f"su primer gesto ({primero}) todavía no está integrado y ajustado: se ha colocado sin él. "
                             "Cuando esté, vuelve a ajustar el personaje entero con --reajustar"]
            for i, (ajustada, datos, avisos) in aj.ajustar_personajes(tanda, final, arte.get("_personaje"), fija).items():
                finales[i] = (ajustada, datos, avisos + extra)
            if primero in tanda and finales[primero][1]:
                # Llega (o se reajusta) el primer gesto y hay otros ya integrados que no vienen en esta tanda.
                med = aj.medir_personaje(finales[primero][0])
                for i in gestos[1:]:
                    ruta = destino_de(arte, raiz, i, arte[i])
                    if i in tanda or not ruta.exists():
                        continue
                    otro = limpiar_alfa(Image.open(ruta))
                    med_otro = aj.medir_personaje(otro)
                    if otro.size != finales[primero][0].size or not med_otro:
                        continue
                    cuanto = aj.tamano_relativo(finales[primero][0], med, otro, med_otro)["usada"]
                    if abs(cuanto - 1) > 0.02:
                        finales[primero][2].append(f"{i}, que ya estaba integrado, sale un {abs(cuanto - 1):.0%} "
                                                   f"{'mayor' if cuanto > 1 else 'menor'} que este primer gesto: vuelve a "
                                                   "ajustar el personaje entero con --reajustar")
        elif ajustable(e):
            vertices, propia = plantilla_de(arte, e)
            ajustada, datos, avisos = aj.ajustar_edificio(img, vertices, final, propia) if vertices else (None, None, [])
            finales[id_] = (ajustada if ajustada is not None else encajada(img, final), datos, avisos)
        else:
            finales[id_] = (encajada(img, final), None, [])
    return finales


def avisos_de_como_llego(arte, e, img, ajustada):
    """Lo que se le dice a Pablo de cómo llegó un personaje: si no dejaba sitio arriba o pisaba fuera de su altura.
    Si el programa ya lo ha recolocado, se dice así; si no ha podido, se avisa como antes."""
    if e["tipo"] != "personaje":
        return []
    caja = img.getchannel("A").point(lambda a: 255 if a > ALFA_VACIO else 0).getbbox()
    if not caja:
        return []
    h = img.height
    guia = arte.get("_personaje") or {}
    pies, cuerpo = guia.get("pies", PIES), guia.get("cuerpo", CUERPO)
    abajo, alto_figura = round(caja[3] / h, 3), round((caja[3] - caja[1]) / h, 3)
    tope = 1 - 2 * MIN_MARGEN
    if alto_figura > (cuerpo + tope) / 2 and caja[1] / h < 1 - pies - TOLERANCIA_PIES:
        return [f"la figura ocupa el {alto_figura:.0%} del alto y el cuerpo debería ocupar el {cuerpo:.0%}: "
                + ("llegó sin sitio arriba. El programa la ha encogido y recolocado; mira que no llegara cortada" if ajustada
                   else "no deja sitio arriba. Si no está cortada, se puede encoger y recolocar por programa")]
    if abs(abajo - pies) > TOLERANCIA_PIES:
        return [f"llegó con los pies al {abajo:.0%} del alto y deberían caer al {pies:.1%}: el programa la ha recolocado" if ajustada
                else f"los pies caen al {abajo:.0%} del alto y deberían caer al {pies:.1%}: se puede recolocar por "
                     "programa, pero compara su tamaño con el de los otros gestos"]
    return []


def medir_final(e, final, ajuste):
    """Mide la imagen transparente tal como queda en arte/ (ya ajustada). Devuelve (medida, avisos)."""
    medida, avisos = {}, []
    w, h = final.size
    fondo, halo, caja = medir_alfa(final)
    if caja is None:
        return medida, avisos
    margen = min(caja[0] / w, caja[1] / h, (w - caja[2]) / w, (h - caja[3]) / h)
    medida.update(fondo=round(fondo, 3), halo=round(halo, 3), margen=round(margen, 3))
    if e["tipo"] == "personaje":
        # Solo se ve la silueta: los pies son la fila opaca más baja, y lo más alto puede ser la cabeza o un brazo.
        medida.update(pies=round(caja[3] / h, 3), alto_de_la_figura=round((caja[3] - caja[1]) / h, 3))
    pw, ph = e["tamano"]
    if e["tipo"] == "edificio" and pw == ph and not e.get("sin_base"):
        base = medir_base(final)
        medida.update(base)
        if (ajuste or {}).get("plantilla") == "propia":
            return medida, avisos                             # no sigue la plantilla: no se le piden sus medidas
        baja = base["ancla"][1] - ANCLA[1]
        if abs(base["ancla"][0] - ANCLA[0]) > TOLERANCIA_ANCLA or baja < -TOLERANCIA_ANCLA or baja > TOLERANCIA_ANCLA + TOLERANCIA_CANTO:
            if (ajuste or {}).get("forma") == "otra forma":
                # El ajuste ha puesto en su sitio la punta y el ancho que ha medido en la cara de arriba de la base; si
                # lo más bajo de la silueta no cae allí, esa medida no era la de la base: algo sobresale de ella o la
                # base es de otra forma. No se dice que la punta esté en su sitio.
                avisos.append(f"lo más bajo de la silueta cae en {base['ancla']} y la punta de la plantilla está en {list(ANCLA)}: "
                              "la punta y el ancho con que se ha colocado pueden no ser los de la base (algo que sobresale por "
                              "un lado, u otra base). Mírala superpuesta a la plantilla antes de colocarla en la calle")
            else:
                avisos.append(f"la punta delantera de la base cae en {base['ancla']} y debería caer en {list(ANCLA)}")
        if abs(base["ancho"] - ANCHO_BASE) > TOLERANCIA_ANCHO:
            avisos.append(f"la silueta ocupa el {base['ancho']:.1%} del ancho y la base debería ocupar el {ANCHO_BASE:.1%}: "
                          "o la base no tiene su tamaño, o algo sobresale de ella por los lados")
        proporcion = base.get("proporcion")
        if proporcion and abs(proporcion / PROPORCION_BASE - 1) > TOLERANCIA_PROPORCION and (ajuste or {}).get("forma") != "otra forma":
            avisos.append(f"el rombo de la base sale {proporcion}:1 de ancho por alto y el de la plantilla es 2:1: "
                          "puede ser otra cámara (mírala superpuesta a la plantilla)")
    return medida, avisos


def guardar(arte, raiz, id_, e, img, final, ajuste, avisos_del_ajuste, avisos, medida):
    """Escribe el .webp (y los recortes de una hoja) y completa la medida y los avisos. Devuelve la ruta."""
    destino = destino_de(arte, raiz, id_, e)
    destino.parent.mkdir(parents=True, exist_ok=True)
    if e["transparente"]:
        avisos += avisos_de_como_llego(arte, e, img, bool(ajuste)) + avisos_del_ajuste
        medida_final, avisos_finales = medir_final(e, final, ajuste)
        medida.update(medida_final)
        avisos += avisos_finales
        if ajuste:
            medida["ajuste"] = ajuste
    final.save(destino, "WEBP", quality=80 if e["tipo"] == "lamina" else 85, method=6)
    if e["tipo"] == "hoja":
        # Los recortes de una entrega anterior se borran antes: si esta no se puede recortar, o trae menos elementos,
        # no puede quedar en arte/ un recorte con el dibujo viejo junto a la hoja nueva.
        viejos = [f for f in destino.parent.glob(f"{id_}-*.webp") if re.fullmatch(rf"{re.escape(id_)}-\d+\.webp", f.name)]
        for f in viejos:
            f.unlink()
        tiradas = []
        recortes = islas(img, len(e["celdas"]), tiradas)
        for t in tiradas:
            if t["pixeles"] >= MOTA_QUE_SE_AVISA:
                x1, y1, x2, y2 = t["caja"]
                avisos.append(f"en la hoja hay una mancha suelta de {x2 - x1} × {y2 - y1} píxeles (de {x1}, {y1} a {x2}, {y2}) "
                              "lejos de todos los elementos: no ha entrado en ningún recorte. Si es parte de uno (una "
                              "moneda, una hoja de árbol), hay que pedir que la dibuje pegada a él")
        if len(recortes) == len(e["celdas"]):
            for n, (_, recorte) in enumerate(recortes, 1):
                recorte.save(destino.with_name(f"{id_}-{n}.webp"), "WEBP", quality=85, method=6)
            medida["recortes"] = len(recortes)
            # Dónde estaba cada elemento en la hoja entregada (píxeles: izquierda, arriba, derecha, abajo).
            medida["cajas_de_los_recortes"] = [list(caja) for caja, _ in recortes]
        else:
            avisos.append(f"en la hoja se distinguen {len(recortes)} elementos y el catálogo dice {len(e['celdas'])}: no se ha recortado"
                          + (" (se han borrado los recortes de la entrega anterior, que eran del dibujo viejo)" if viejos else ""))
    guardar_pestana(destino, e, final)
    medida["peso_kb"] = round(destino.stat().st_size / 1024)
    return destino


def guardar_pestana(destino, e, final):
    """El icono de la pestaña del navegador: un recorte cuadrado de la imagen, en PNG y pequeño, junto a ella. Solo
    para la imagen que lo pide en el catálogo (campo «pestana»: el recorte en tantos por ciento, el lado y el archivo)."""
    pestana = e.get("pestana")
    if not pestana:
        return None
    w, h = final.size
    x1, y1, x2, y2 = pestana["recorte"]
    recorte = final.convert("RGB").crop((round(x1 / 100 * w), round(y1 / 100 * h), round(x2 / 100 * w), round(y2 / 100 * h)))
    ruta = destino.with_name(pestana["archivo"])
    recorte.resize((pestana["lado"], pestana["lado"]), Image.LANCZOS).save(ruta, "PNG", optimize=True)
    return ruta


def comparar_parejas(arte, raiz, finales):
    """Compara la base de cada edificio recién ajustado con la del edificio de «comparar_con» (el nivel 2 con su
    nivel 1), las dos ya ajustadas. Si el otro se integró antes de que existiera el ajuste, no se compara: lo que
    saliera sería de colocación, no de dibujo, y para eso ya está la plantilla."""
    for id_, e in ea.imagenes(arte):
        otro = e.get("comparar_con")
        if id_ not in finales or not otro or e["tipo"] != "edificio" or e.get("sin_base"):
            continue
        ruta_otro = destino_de(arte, raiz, otro, arte[otro])
        if otro in finales:
            img_otro = finales[otro][0]
        elif not ruta_otro.exists():
            e["avisos"].append(f"no se ha podido comparar con {otro}: todavía no está integrada")
            continue
        elif not (arte[otro].get("medida") or {}).get("ajuste"):
            continue
        else:
            img_otro = Image.open(ruta_otro).convert("RGBA")
        mia = finales[id_][0]
        parecido = parecido_de_base(mia, img_otro)
        e["medida"]["parecido_de_base_con"] = {otro: parecido}
        alineado = parecido_alineado(mia, img_otro)
        if alineado is None:
            if parecido < MIN_PARECIDO:
                e["avisos"].append(f"su base coincide con la de {otro} solo en un {parecido:.0%} (se pide al menos un {MIN_PARECIDO:.0%})")
            continue
        junto, (dx, dy), escala = alineado
        e["medida"]["base_alineada_con"] = {otro: {"parecido": junto, "desplazamiento": [dx, dy], "escala": escala}}
        ancho_px, alto_px = e["final"]
        donde = (f"movida {round(dx * ancho_px):+d} píxeles a lo ancho y {round(dy * alto_px):+d} a lo alto, y a escala "
                 f"{escala:.2f}, respecto de la de {otro}")
        if junto < MIN_PARECIDO:
            e["avisos"].append(f"su base no tiene la forma de la de {otro}: puestas en el mismo sitio y al mismo ancho coinciden "
                               f"solo en un {junto:.0%} (se pide al menos un {MIN_PARECIDO:.0%}); puede ser otra cámara, o algo que "
                               f"sobresale de la base. Ya ajustadas, coinciden en un {parecido:.0%}")
        elif parecido < MIN_PARECIDO:
            e["avisos"].append(f"su base tiene la forma de la de {otro} (alineadas coinciden en un {junto:.0%}), pero ya ajustada "
                               f"queda {donde}: coinciden solo en un {parecido:.0%}. Es posición o tamaño, no cámara")


def integrar(raiz, borrar=False):
    arte = ea.leer(raiz)
    entrega = raiz / "arte" / "entrega"
    firmas, notas, tamanos, declarado = leer_manifiesto(entrega)
    hechas, rechazadas, raras, repetidas, lotes = [], [], [], [], set()
    preparadas, apuntes = {}, {}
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
        preparadas[id_] = img
        apuntes[id_] = (f, sha, avisos, medida)

    # El ajuste se hace con toda la tanda delante: los gestos de un personaje se igualan entre sí.
    finales = ajustar_tanda(arte, raiz, preparadas)
    for id_, (f, sha, avisos, medida) in apuntes.items():
        e = arte[id_]
        final, ajuste, avisos_del_ajuste = finales[id_]
        destino = guardar(arte, raiz, id_, e, preparadas[id_], final, ajuste, avisos_del_ajuste, avisos, medida)
        if notas.get(f.name):
            medida["notas_del_ilustrador"] = notas[f.name]
        if declarado.get(f.name):
            medida["declarado"] = declarado[f.name]
            avisos += avisos_de_lo_declarado(e, declarado[f.name])
        medida["sha256"] = sha
        e["firmas_integradas"] = e.get("firmas_integradas", []) + [sha]
        if e["estado"] in ("editar", "repetir"):
            e.pop("nota_revision", None)
            para_editar = raiz / ea.ruta_para_editar(id_)
            if para_editar.exists():
                para_editar.unlink()                              # la corrección ya ha llegado: no hace falta

        a_mano = [campo for campo in ("puerta", "toldos", "solares") if e.get(campo)]
        if a_mano and len(e["firmas_integradas"]) > 1:
            # Lo que Claude midió mirando la imagen anterior puede no valer para esta: una edición mueve cosas.
            avisos.append("en el catálogo hay medidas tomadas sobre la entrega anterior (" + ", ".join(f"«{c}»" for c in a_mano)
                          + "): compruébalas sobre esta imagen (arte/README.md, apartado 7)")
        e.update(estado="entregada", ronda=e.get("ronda", 1), medida=medida, avisos=avisos)
        lotes.add(e["lote"])
        hechas.append((f, destino, avisos))

    comparar_parejas(arte, raiz, finales)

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


def reajustar(raiz, carpeta):
    """Vuelve a ajustar imágenes ya integradas (y a recortar las hojas) a partir de sus PNG originales. No cambia el
    estado, la ronda, la nota de Pablo ni las firmas de ninguna: solo el .webp, la medida y los avisos del programa."""
    arte = ea.leer(raiz)
    if not carpeta.is_dir():
        print(f"«{carpeta}» no es una carpeta. No se ha tocado nada.")
        return 2
    firmas, notas, tamanos, declarado = leer_manifiesto(carpeta)
    preparadas, apuntes, saltadas = {}, {}, []
    for f in sorted(carpeta.iterdir()):
        if f.suffix.lower() not in EXTENSIONES:
            continue
        id_ = f.stem
        if id_.startswith("_") or id_ not in arte:
            saltadas.append((f.name, "no está en arte.json"))
            continue
        e = arte[id_]
        if not ajustable(e) and not (e["tipo"] == "hoja" and e["transparente"]) and not e.get("pestana"):
            saltadas.append((f.name, "no se recoloca ni se recorta: no es un personaje, un edificio con base ni una hoja"))
            continue
        sha = firma(f)
        if sha != (e.get("medida") or {}).get("sha256"):
            saltadas.append((f.name, "no es el PNG que está integrado (su firma no es la apuntada): se deja como está"))
            continue
        img, rechazos, avisos, medida = revisar(arte, id_, e, f, firmas, tamanos, ya_integrada=True)
        if rechazos:
            saltadas.append((f.name, "; ".join(rechazos)))
            continue
        preparadas[id_] = img
        apuntes[id_] = (f, sha, avisos, medida)

    finales = ajustar_tanda(arte, raiz, preparadas)
    hechas = []
    for id_, (f, sha, avisos, medida) in apuntes.items():
        e = arte[id_]
        final, ajuste, avisos_del_ajuste = finales[id_]
        destino = guardar(arte, raiz, id_, e, preparadas[id_], final, ajuste, avisos_del_ajuste, avisos, medida)
        antes = e.get("medida") or {}
        # Lo que dijo el manifiesto se conserva: el de la carpeta si lo trae y, si no, lo que ya estaba apuntado.
        if notas.get(f.name) or antes.get("notas_del_ilustrador"):
            medida["notas_del_ilustrador"] = notas.get(f.name) or antes["notas_del_ilustrador"]
        dicho = declarado.get(f.name) or antes.get("declarado")
        if dicho:
            medida["declarado"] = dicho
            avisos += avisos_de_lo_declarado(e, dicho)
        medida["sha256"] = sha
        e.update(medida=medida, avisos=avisos)                    # el estado, la ronda, la nota y las firmas no se tocan
        hechas.append((f, destino, ajuste, avisos))
    comparar_parejas(arte, raiz, finales)
    # Se escribe sobre el catálogo tal como esté ahora, y solo la medida y los avisos de lo reajustado: si alguien ha
    # apuntado un veredicto mientras esto trabajaba (convertir a .webp tarda), no se pisa.
    al_dia = ea.leer(raiz)
    for f, _, _, _ in hechas:
        al_dia[f.stem].update(medida=arte[f.stem]["medida"], avisos=arte[f.stem]["avisos"])
    arte = al_dia
    ea.escribir(arte, raiz)
    regenerar(raiz)

    print(f"Reajustadas: {len(hechas)} (no cambia su estado, su ronda ni su nota)")
    for f, destino, ajuste, avisos in hechas:
        hecho = (f"factor {ajuste['factor']}, movida {ajuste['desplazamiento']}" if ajuste
                 else f"vuelta a recortar: {arte[f.stem]['medida'].get('recortes', 0)} recortes" if arte[f.stem]["tipo"] == "hoja"
                 else f"recorte para la pestaña: arte/{arte[f.stem]['pestana']['archivo']}" if arte[f.stem].get("pestana")
                 else "sin ajustar")
        print(f"   {f.name} → {destino.relative_to(raiz)} · {arte[f.stem]['estado']} · {hecho}")
        for a in avisos:
            print(f"      AVISO: {a}")
    if saltadas:
        print(f"Sin tocar: {len(saltadas)}")
        for nombre, motivo in saltadas:
            print(f"   {nombre}: {motivo}")
    return 0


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
            # Sale del .webp, así que va ya ajustada: ChatGPT edita la imagen colocada en su sitio y a su tamaño, y
            # lo que devuelva se vuelve a ajustar al integrarlo (si no la ha movido, el ajuste apenas la toca).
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
        if nota:
            e["nota_revision"] = nota
        elif e["estado"] != estado:
            e.pop("nota_revision", None)                          # repetir el mismo veredicto sin nota (para guardar la referencia) conserva la que había
        e["estado"] = estado
        if referencia and estado == "aprobada":
            webp = destino_de(arte, raiz, id_, e)
            carpeta = raiz / "arte" / "referencias" / "aprobadas"
            carpeta.mkdir(parents=True, exist_ok=True)
            copia = Image.open(webp)
            copia.thumbnail((768, 768), Image.LANCZOS)
            copia.save(carpeta / f"{id_}.png", "PNG")       # en PNG: ChatGPT no admite .webp como imagen de entrada
            print(f"Referencia guardada: arte/referencias/aprobadas/{id_}.png (sale del .webp de arte/, tal como queda en el juego)")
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
    if "--reajustar" in args:
        k = args.index("--reajustar")
        if len(args) != 2 or k != 0 or args[1].startswith("-"):
            print("Orden no válida. Se escribe así: --reajustar <carpeta con los PNG originales>. No se ha tocado nada.")
            return 2
        return reajustar(raiz, Path(args[1]).resolve())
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
