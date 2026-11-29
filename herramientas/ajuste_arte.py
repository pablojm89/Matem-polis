#!/usr/bin/env python3
"""Ajuste de sitio y tamaño de las imágenes entregadas: lo usa herramientas/integrar_arte.py al integrar.

ChatGPT dibuja bien, pero no coloca con exactitud: los edificios llegan con la base algo grande y baja, y el segundo
y el tercer gesto de un personaje llegan más grandes que el primero. Aquí se arregla por programa, sin volver a
pedir la imagen. Solo se hacen dos cosas, y siempre las dos a la vez sobre la imagen entera: MOVERLA y cambiarla de
TAMAÑO con la misma escala a lo ancho y a lo alto. Nunca se agranda (el PNG original no se estira) y nunca se
deforma. Lo que queda sin casar después ya no es de sitio ni de tamaño: es otra cámara u otra base, y se avisa.

Solo necesita Pillow (se probó también con numpy: da lo mismo y aquí no hace falta).

PERSONAJES. De la silueta se quita lo fino (brazos, lápices, asas, faroles) y queda el cuerpo: cabeza y tronco. El
cuerpo va de la coronilla a las suelas. El primer gesto de cada personaje es la referencia y queda con el cuerpo a
tres cuartos del alto y los pies al 87,5 %. Cuánto más grande está dibujado cada uno de los otros gestos se saca
de tres medidas, y se usa la de en medio, para que no mande una sola que falle:
- «cuerpo»: de la coronilla a las suelas. Falla si cambia el peinado (un moño sube la coronilla).
- «cabeza»: a qué escala casa la cabeza del primer gesto con la de este. Falla si la cara cambia mucho.
- «cara a suelas»: del centro de esa cabeza a las suelas. Falla si se agacha o abre mucho las piernas.

EDIFICIOS. Se mide la cara de arriba de la base (sus tres puntas visibles: izquierda, derecha y delantera)
ajustando rectas al borde de abajo de la silueta y descontando el canto. La imagen se escala para que la base
tenga el ancho de su plantilla y se mueve para que la punta delantera caiga en la de la plantilla.
"""
import math
import operator
import statistics

from PIL import Image, ImageChops, ImageDraw

ALFA_OPACO, ALFA_VACIO = 235, 8          # los mismos umbrales que herramientas/integrar_arte.py
RADIO_NUCLEO = 0.047                     # radio del disco que quita lo fino, en tantos por uno del alto de la imagen…
RADIO_FIGURA = 0.062                     # …y como mucho esta parte del alto de la figura (una figura pequeña tiene la cabeza pequeña)
FILAS_DE_TRABAJO = 384                   # el cuerpo se busca sobre la silueta reducida a unas tantas filas
CUERPO, PIES, MARGEN = 0.75, 0.875, 0.03   # personajes: por defecto, lo que dice _personaje en el catálogo
RESTO_BUENO, RESTO_TOLERABLE = 0.01, 0.02     # resto en las puntas tras colocar, en tantos por uno del ancho de la base
DESACUERDO = 0.06                        # si las tres medidas de un gesto se separan más que esto, se avisa
VALORES, CUADRADOS = list(range(256)), [n * n for n in range(256)]
_suma_de_productos = getattr(math, "sumprod", None) or (lambda a, b: sum(map(operator.mul, a, b)))   # math.sumprod llegó con Python 3.12


# ---------------------------------------------------------------------------------------------- utilidades

def limpiar_alfa(img):
    """El alfa, como lo deja el integrador: opaco del todo o vacío del todo fuera del filo."""
    img = img.convert("RGBA")
    img.putalpha(img.getchannel("A").point(lambda a: 255 if a >= ALFA_OPACO else (0 if a <= ALFA_VACIO else a)))
    return img


def silueta(img, umbral=128):
    """La silueta: una imagen en la que lo opaco vale 255 y lo demás 0."""
    return img.getchannel("A").point(lambda a: 255 if a >= umbral else 0)


def colocar(img, factor, dx, dy, lienzo):
    """La imagen entera, a escala «factor», con su esquina de arriba a la izquierda en (dx, dy) de un lienzo vacío.
    Pillow reduce las RGBA con el color multiplicado por el alfa: el fondo transparente no mancha el filo."""
    nuevo = (max(1, round(img.width * factor)), max(1, round(img.height * factor)))
    peq = img if nuevo == img.size else img.resize(nuevo, Image.LANCZOS)
    sal = Image.new("RGBA", tuple(lienzo), (0, 0, 0, 0))
    sal.paste(peq, (round(dx), round(dy)))                    # sobre un lienzo vacío, pegar es componer
    return limpiar_alfa(sal)


def encaje(img, final):
    """El factor con el que la imagen cabe entera en «final» sin agrandarla: lo que hacía el integrador antes."""
    return min(1.0, final[0] / img.width, final[1] / img.height)


def _recta(xs, ys, vueltas=4, tolerancia=2.5):
    """Recta y = a·x + b por mínimos cuadrados, tirando en cada vuelta los puntos que se apartan (un bordillo, una
    maceta). Devuelve (a, b, error medio)."""
    vale = [True] * len(xs)
    a = b = 0.0
    for _ in range(vueltas):
        px = [x for x, v in zip(xs, vale) if v]
        py = [y for y, v in zip(ys, vale) if v]
        n = len(px)
        if n < 8:
            break
        mx, my = sum(px) / n, sum(py) / n
        sxx = sum((x - mx) ** 2 for x in px)
        if not sxx:
            break
        a = sum((x - mx) * (y - my) for x, y in zip(px, py)) / sxx
        b = my - a * mx
        resto = [abs(a * x + b - y) for x, y in zip(xs, ys)]
        corte = max(tolerancia, 1.5 * statistics.median(r for r, v in zip(resto, vale) if v))
        vale = [r <= corte for r in resto]
    buenos = [abs(a * x + b - y) for x, y, v in zip(xs, ys, vale) if v]
    return a, b, (sum(buenos) / len(buenos) if buenos else 99.0)


# ---------------------------------------------------------------------------------------------- personajes

def _disco(r):
    return [(dx, dy) for dy in range(-r, r + 1) for dx in range(-r, r + 1) if dx * dx + dy * dy <= r * r]


def _erosion(m, r, dilatar=False):
    """Erosión (o dilatación) de una silueta con un disco de radio r. Fuera de la imagen no hay nada."""
    w, h = m.size
    ancha = Image.new("L", (w + 2 * r, h + 2 * r), 0)
    ancha.paste(m, (r, r))
    sal = Image.new("L", (w, h), 0 if dilatar else 255)
    junta = ImageChops.lighter if dilatar else ImageChops.darker
    for dx, dy in _disco(r):
        sal = junta(sal, ancha.crop((r + dx, r + dy, r + dx + w, r + dy + h)))
    return sal


def _trozo_mayor(m):
    """El trozo suelto más grande de una silueta pequeña (vecindad de 4): lista de filas con sus columnas."""
    w, h = m.size
    px = bytearray(m.tobytes())
    mejor = []
    for inicio in range(w * h):
        if px[inicio] != 255:
            continue
        px[inicio] = 1
        pila, trozo = [inicio], []
        while pila:
            p = pila.pop()
            trozo.append(p)
            x = p % w
            for q in (p - w, p + w, p - 1 if x else -1, p + 1 if x < w - 1 else -1):
                if 0 <= q < w * h and px[q] == 255:
                    px[q] = 1
                    pila.append(q)
        if len(trozo) > len(mejor):
            mejor = trozo
    return mejor


def medir_personaje(img):
    """Pies, coronilla, cuerpo, eje del cuerpo y caja de la cabeza, en píxeles de la imagen que se le da.
    Devuelve None si no hay nada dibujado."""
    m = silueta(img)
    caja = m.getbbox()
    if not caja:
        return None
    ancho, alto = img.size
    izq, arriba, der, abajo = caja
    f = max(1, round(alto / FILAS_DE_TRABAJO))
    peq = m.reduce(f).point(lambda v: 255 if v >= 128 else 0)
    r = max(2, round(min(RADIO_NUCLEO * alto, RADIO_FIGURA * (abajo - arriba)) / f))
    nucleo = _trozo_mayor(_erosion(_erosion(peq, r), r, dilatar=True))      # sin lo fino: cabeza y tronco
    w2 = peq.width
    if not nucleo:                                                          # una figura muy fina: vale la silueta entera
        coronilla, eje, columnas = arriba, (izq + der) / 2, (izq, der)
    else:
        coronilla = min(p // w2 for p in nucleo) * f
        eje = (sum(p % w2 for p in nucleo) / len(nucleo) + 0.5) * f
    cuerpo = abajo - coronilla
    holgura = max(2, round(alto * 0.0065))
    y0, y1 = max(0, coronilla - holgura), coronilla + round(0.36 * cuerpo)    # la cabeza: algo más del tercio de arriba
    if nucleo:
        xs = [p % w2 for p in nucleo if y0 // f <= p // w2 < max(y1 // f, y0 // f + 1)]
        columnas = (min(xs) * f, (max(xs) + 1) * f) if xs else (izq, der)
    cabeza = [max(0, columnas[0] - holgura), y0, min(ancho, columnas[1] + holgura), min(alto, y1)]
    return {"ancho": ancho, "alto": alto, "silueta": [izq, arriba, der, abajo], "pies": abajo, "coronilla": coronilla,
            "cuerpo": cuerpo, "eje": eje, "cabeza": cabeza}


def _gris(img):
    """La imagen en grises sobre un fondo gris medio, para comparar caras sin que mande la silueta."""
    fondo = Image.new("RGBA", img.size, (128, 128, 128, 255))
    fondo.alpha_composite(img)
    return fondo.convert("L")


def _sumas(img):
    h = img.histogram()
    return _suma_de_productos(VALORES, h), _suma_de_productos(CUADRADOS, h)


def _parecido(grande, patron, x, y, sp, sp2):
    """Correlación normalizada (de -1 a 1) del patrón con el trozo de «grande» que empieza en (x, y)."""
    w, h = patron.size
    trozo = grande.crop((x, y, x + w, y + h))
    n = w * h
    sg, sg2 = _sumas(trozo)
    dif = _suma_de_productos(CUADRADOS, ImageChops.difference(trozo, patron).histogram())
    producto = (sg2 + sp2 - dif) / 2                          # suma de g·p, sacada de la suma de (g − p)²
    var_g, var_p = sg2 - sg * sg / n, sp2 - sp * sp / n
    if var_g <= 0 or var_p <= 0:
        return -1.0
    return (producto - sg * sp / n) / (var_g * var_p) ** 0.5


def _buscar(grande, cabeza, f, escala, centro, radio, paso):
    """El mejor sitio de la cabeza (a esa escala) alrededor de «centro», en una imagen reducida f veces.
    Devuelve (parecido, centro encontrado), con el centro en píxeles de la imagen sin reducir."""
    w, h = max(4, round(cabeza.width * escala / f)), max(4, round(cabeza.height * escala / f))
    if w > grande.width or h > grande.height:
        return -1.0, centro
    patron = cabeza.resize((w, h), Image.LANCZOS)
    sp, sp2 = _sumas(patron)
    x0, y0 = round(centro[0] / f - w / 2), round(centro[1] / f - h / 2)
    mejor = (-1.0, centro)
    for dy in range(-radio[1], radio[1] + 1, paso):
        for dx in range(-radio[0], radio[0] + 1, paso):
            x, y = x0 + dx, y0 + dy
            if x < 0 or y < 0 or x + w > grande.width or y + h > grande.height:
                continue
            nota = _parecido(grande, patron, x, y, sp, sp2)
            if nota > mejor[0]:
                mejor = (nota, ((x + w / 2) * f, (y + h / 2) * f))
    return mejor


def buscar_cabeza(ref, med_ref, otro, med_otro):
    """Busca la cabeza de «ref» dentro de «otro» a varias escalas. Devuelve (escala, parecido, y del centro de la
    cabeza encontrada en «otro»), o None si no se puede. Escala 1 = las dos cabezas miden lo mismo.
    Primero busca a grandes rasgos (imagen pequeña, escalas de tres en tres centésimas, a la altura a la que debería
    estar la cabeza y en todo el ancho, porque un brazo o una bandeja la descentran) y luego afina cerca de lo
    encontrado."""
    caja = med_ref["cabeza"]
    cabeza = _gris(ref).crop(tuple(caja))
    if cabeza.width < 8 or cabeza.height < 8:
        return None
    gris = _gris(otro)
    fino = max(1, round(otro.height / 341))
    basto = 2 * fino
    holgura = caja[1] - med_ref["coronilla"]                           # negativa: la caja empieza algo por encima
    descentre = (caja[0] + caja[2]) / 2 - med_ref["eje"]
    radio = (otro.width // basto, max(2, round(0.08 * otro.height / basto)))
    peq = gris.resize((otro.width // basto, otro.height // basto), Image.LANCZOS)
    mejor = (-1.0, None, None)
    for n in range(80, 126, 3):
        s = n / 100
        centro = (med_otro["eje"] + descentre * s, med_otro["coronilla"] + holgura * s + cabeza.height * s / 2)
        nota, donde = _buscar(peq, cabeza, basto, s, centro, radio, 1)
        if nota > mejor[0]:
            mejor = (nota, s, donde)
    if mejor[1] is None:
        return None
    _, s0, (x0, y0) = mejor
    arriba = y0 - cabeza.height * s0 / 2                               # la cabeza cuelga de la coronilla: al cambiar de escala, crece hacia abajo
    med = gris.resize((otro.width // fino, otro.height // fino), Image.LANCZOS)
    escalas = [round(s0 + k / 100, 2) for k in range(-4, 5)]
    notas = [_buscar(med, cabeza, fino, s, (x0, arriba + cabeza.height * s / 2), (4, 4), 1) for s in escalas]
    i = max(range(len(notas)), key=lambda k: notas[k][0])
    escala = escalas[i]
    if 0 < i < len(notas) - 1:                                         # el máximo, afinado con una parábola por sus dos vecinos
        curva = notas[i - 1][0] - 2 * notas[i][0] + notas[i + 1][0]
        if curva < 0:
            escala += 0.5 * (notas[i - 1][0] - notas[i + 1][0]) / curva * 0.01
    return round(escala, 3), round(notas[i][0], 2), notas[i][1][1]


def tamano_relativo(ref, med_ref, otro, med_otro):
    """Cuánto más grande está dibujado «otro» que «ref» (1 = igual). Las dos imágenes, del mismo tamaño de lienzo.
    Tres medidas independientes y se usa la de en medio; si la cabeza no se encuentra, manda el cuerpo."""
    tres = {"cuerpo": round(med_otro["cuerpo"] / med_ref["cuerpo"], 3)}
    hallada = buscar_cabeza(ref, med_ref, otro, med_otro)
    if hallada:
        escala, parecido, y = hallada
        y_ref = (med_ref["cabeza"][1] + med_ref["cabeza"][3]) / 2
        tres["cabeza"] = escala
        if med_ref["pies"] - y_ref > 0 and med_otro["pies"] - y > 0:
            tres["cara_a_suelas"] = round((med_otro["pies"] - y) / (med_ref["pies"] - y_ref), 3)
    valores = sorted(tres.values())
    usada = valores[1] if len(valores) == 3 else tres["cuerpo"]
    return {**tres, "usada": usada, "desacuerdo": round(valores[-1] / valores[0] - 1, 3)}


def ajustar_personajes(grupo, final, regla=None, fija=None):
    """Pone los gestos de un personaje a la misma escala de cuerpo, con los pies en su sitio y el eje del cuerpo
    centrado. Devuelve {id: (imagen ajustada, datos, avisos)}.

    grupo: {id: imagen original}, en el orden del catálogo. Si el primer gesto del personaje está en el grupo, es la
    referencia: queda con el cuerpo a tres cuartos del alto (menos, si algún gesto no cabe: se encogen todos por
    igual). Si no está (se integró en otra tanda), «fija» es (id, imagen ya ajustada, lo apuntado de su ajuste) de
    ese primer gesto: los demás se igualan a él tal como quedó, sin tocarlo. Sin lo uno ni lo otro, manda el primero
    que haya en el grupo.
    """
    regla = regla or {}
    wf, hf = final
    cuerpo_obj, pies_obj, margen = regla.get("cuerpo", CUERPO), regla.get("pies", PIES), regla.get("margen", MARGEN)
    mx, my = (-(-margen * wf // 1) + 1) / wf, (-(-margen * hf // 1) + 1) / hf       # un píxel de más, por el redondeo
    # Todo se mide con la imagen encajada en el lienzo final, para que valga lo mismo llegue al tamaño que llegue.
    encajes = {i: encaje(img, final) for i, img in grupo.items()}
    vistas = {i: colocar(img, encajes[i], 0, 0, final) for i, img in grupo.items()}
    medidas = {i: medir_personaje(v) for i, v in vistas.items()}
    salida = {i: (vistas[i], None, ["no se ha podido medir la figura: se ha integrado sin ajustar"])
              for i, m in medidas.items() if m is None}
    ids = [i for i in grupo if medidas[i]]
    if not ids:
        return salida
    escala_ref, cuerpo_ref = 1.0, None
    if fija:
        ref, img_ref, apunte = fija
        med_ref = medir_personaje(img_ref)
        if med_ref is None:
            fija = None
        else:
            # Lo apuntado al ajustar el primer gesto: cuánto se encogió entonces y con qué cuerpo quedó. Con eso, lo
            # que se apunta de los demás (cuánto más grandes llegaron) sale igual que si se hubieran ajustado juntos.
            escala_ref, cuerpo_ref = (apunte or {}).get("escala", 1.0), (apunte or {}).get("cuerpo")
    if not fija:
        ref, img_ref, med_ref = ids[0], vistas[ids[0]], medidas[ids[0]]
    escalas = {i: ({"cuerpo": 1.0, "cabeza": 1.0, "cara_a_suelas": 1.0, "usada": 1.0, "desacuerdo": 0.0} if i == ref and not fija
                   else tamano_relativo(img_ref, med_ref, vistas[i], medidas[i])) for i in ids}
    # El cuerpo «de verdad» de cada gesto: el de la referencia por su escala (un moño no cuenta como cuerpo).
    cuerpo = {i: med_ref["cuerpo"] * escalas[i]["usada"] for i in ids}
    # La parte del alto que puede ocupar el cuerpo sin que nada se corte ni se agrande.
    topes = {}
    for i in ids:
        izq, arriba, der, abajo = medidas[i]["silueta"]
        topes[i] = {"habría que agrandar la imagen": cuerpo[i] / (hf * encajes[i]),
                    "no cabría a lo alto": (pies_obj - my) * cuerpo[i] / (abajo - arriba),
                    "no cabría a lo ancho": (1 - 2 * mx) * wf * cuerpo[i] / ((der - izq) * hf)}
    pedido = med_ref["cuerpo"] / hf if fija else cuerpo_obj
    comun = min([pedido] + ([] if fija else [v for t in topes.values() for v in t.values()]))
    for i in ids:
        m, avisos = medidas[i], []
        izq, arriba, der, abajo = m["silueta"]
        k = min([comun] + list(topes[i].values())) if fija else comun
        g = k * hf / cuerpo[i]                                    # sobre la imagen encajada
        dy = pies_obj * hf - abajo * g
        dx = wf / 2 - m["eje"] * g                                # el eje del cuerpo, al centro
        corrido = 0.0
        if izq * g + dx < mx * wf:                                # si así se sale, lo justo para que quepa
            corrido = mx * wf - (izq * g + dx)
        elif der * g + dx > (1 - mx) * wf:
            corrido = (1 - mx) * wf - (der * g + dx)
        dx += corrido
        ajustada = colocar(grupo[i], g * encajes[i], dx, dy, final)
        despues = medir_personaje(ajustada)
        c = despues["silueta"]
        entera = abs((c[2] - c[0]) - (der - izq) * g) <= 3 and abs((c[3] - c[1]) - (abajo - arriba) * g) <= 3
        # Cuánto más grande llegó que el primer gesto tal como llegó este (no tal como quedó después de ajustarlo).
        e = {n: (round(v * escala_ref, 3) if n != "desacuerdo" else v) for n, v in escalas[i].items()}
        datos = {
            "factor": round(g * encajes[i], 4), "escala": round(g, 4), "desplazamiento": [round(dx), round(dy)],
            "referencia": ref,
            "llego": {"cuerpo": round(cuerpo[i] / hf, 3), "pies": round(abajo / hf, 3)},
            "tamano_respecto_a_la_referencia": e,
            "cuerpo": round(k * (cuerpo_ref / pedido if cuerpo_ref else 1), 3),
            "eje_del_cuerpo": round((m["eje"] * g + dx) / wf, 3), "corrido": round(corrido / wf, 3),
        }
        if abs(e["usada"] - 1) > 0.03:
            avisos.append(f"llegó un {abs(e['usada'] - 1):.0%} más {'grande' if e['usada'] > 1 else 'pequeña'} que su primer "
                          f"gesto ({ref}): el programa la ha igualado")
        if e["desacuerdo"] > DESACUERDO:
            avisos.append("las tres medidas de su tamaño no se ponen de acuerdo ("
                          + ", ".join(f"{n.replace('_', ' ')} ×{v:.2f}" for n, v in e.items() if n not in ("usada", "desacuerdo"))
                          + f"): compárala a ojo con su primer gesto ({ref})")
        if abs(corrido) >= 1:
            avisos.append(f"para que quepa entera, el cuerpo no va centrado: su eje queda al {datos['eje_del_cuerpo']:.0%} del "
                          "ancho (apuntado en el catálogo)")
        if k < pedido - 0.005:
            causa = min(topes[i], key=topes[i].get) if fija else min(((v, n) for t in topes.values() for n, v in t.items()))[1]
            avisos.append(f"el cuerpo ocupa el {datos['cuerpo']:.0%} del alto y no el {cuerpo_ref or pedido:.0%}: más grande, "
                          + (f"{causa}. Queda más pequeña que su primer gesto ({ref})" if fija else causa if len(ids) == 1
                             else f"en alguno de sus gestos {causa}, y se han encogido todos por igual"))
        if not entera:
            avisos.append("al recolocarla no sale entera: puede haber quedado cortada")
        salida[i] = (ajustada, datos, avisos)
    # Comprobación sobre lo que ha salido: la misma cuenta tiene que dar 1.
    if not fija:
        img_ref, med_ref = salida[ref][0], medir_personaje(salida[ref][0])
    for i in ids:
        if i == ref and not fija:
            continue
        despues = tamano_relativo(img_ref, med_ref, salida[i][0], medir_personaje(salida[i][0]))
        salida[i][1]["tamano_despues"] = despues["usada"]
        if abs(despues["usada"] - 1) > 0.02 and not any("más pequeña que su primer gesto" in a for a in salida[i][2]):
            salida[i][2].append(f"después de igualarla sigue saliendo un {abs(despues['usada'] - 1):.0%} "
                                f"{'mayor' if despues['usada'] > 1 else 'menor'} que su primer gesto: compárala a ojo")
    return salida


# ---------------------------------------------------------------------------------------------- edificios

def medir_cara(img):
    """Las tres puntas visibles de la cara de arriba de la base, en píxeles de la imagen: izquierda, derecha, delantera.

    El borde de abajo de la silueta son los dos lados delanteros de la base (con su canto): se ajusta una recta a cada
    uno y donde se cruzan está la punta delantera de abajo. El canto se mide en las puntas laterales, donde la silueta
    es solo base: su grosor allí, llevado hasta la punta, es el alto del canto. La cara de arriba es lo de abajo menos
    el canto. La pendiente de cada lado dice la cámara: 0,5 en la plantilla (rombo 2:1). Devuelve None si no se puede.
    Las medidas van como los vértices de la plantilla: la última fila y la última columna dibujadas, no la siguiente.
    Así, un rombo dibujado con los vértices de la plantilla mide lo que la plantilla.
    """
    m = silueta(img)
    caja = m.getbbox()
    if not caja:
        return None
    izq, arriba, der, abajo = caja
    ancho = der - izq
    w = img.width
    datos = m.tobytes()
    cols = list(range(izq, der))
    alta, bajo = [], []
    for x in cols:
        columna = datos[x::w]
        alta.append(columna.find(b"\xff"))                    # primera fila opaca por arriba
        bajo.append(columna.rfind(b"\xff"))                   # última fila opaca por abajo
    tope = max(bajo)
    x_punta = statistics.median(x for x, b in zip(cols, bajo) if b >= tope - 1)
    hol = 0.06 * ancho
    lado_i = [(x, b) for x, b in zip(cols, bajo) if izq + hol <= x <= x_punta - hol]
    lado_d = [(x, b) for x, b in zip(cols, bajo) if x_punta + hol <= x <= der - hol]
    if len(lado_i) < 8 or len(lado_d) < 8:
        return None
    ai, bi, ei = _recta(*zip(*lado_i))
    ad, bd, ed = _recta(*zip(*lado_d))
    if abs(ai - ad) < 1e-6:
        return None
    xd = (bd - bi) / (ai - ad)                                # cruce de los dos lados delanteros (por abajo del canto)
    yd = ai * xd + bi
    cantos, puntas = [], []
    for lado, borde in (("izq", izq), ("der", der - 1)):
        tramo = [k for k, x in enumerate(cols)
                 if (izq + 3 <= x <= izq + 0.05 * ancho if lado == "izq" else der - 0.05 * ancho <= x <= der - 4)]
        if len(tramo) < 8:
            return None
        xs = [cols[k] for k in tramo]
        g_a, g_b, _ = _recta(xs, [bajo[k] - alta[k] for k in tramo])
        canto = max(0.0, g_a * borde + g_b)                    # grosor de la silueta junto a la punta, llevado hasta ella
        t_a, t_b, _ = _recta(xs, [alta[k] for k in tramo])     # el lado trasero de la cara de arriba, junto a la punta
        b_a, b_b, _ = _recta(xs, [bajo[k] for k in tramo])
        cantos.append(canto)
        puntas.append([float(borde), (t_a * borde + t_b + b_a * borde + b_b - canto) / 2])
    canto = sum(cantos) / 2
    return {"izquierda": puntas[0], "derecha": puntas[1], "delantera": [xd, yd - canto], "canto": canto,
            "pendientes": [round(ai, 3), round(-ad, 3)], "ajuste_de_las_rectas": [round(ei, 2), round(ed, 2)],
            "silueta": [izq, arriba, der, abajo]}


def rombo(cara):
    """Los cuatro vértices de la cara de arriba (la punta trasera, que tapa el edificio, sale de las otras tres)."""
    (xi, yi), (xr, yr), (xp, yp) = cara["izquierda"], cara["derecha"], cara["delantera"]
    return [(xi, yi), (xi + xr - xp, yi + yr - yp), (xr, yr), (xp, yp)]


def coincidencia_de_rombos(a, b, lienzo):
    """Intersección entre unión de dos cuadriláteros, de 0 a 1."""
    k = 2
    mascaras = []
    for vertices in (a, b):
        im = Image.new("L", (lienzo[0] * k, lienzo[1] * k), 0)
        ImageDraw.Draw(im).polygon([(x * k, y * k) for x, y in vertices], fill=255)
        mascaras.append(im)
    union = ImageChops.lighter(*mascaras).histogram()[255]
    return ImageChops.darker(*mascaras).histogram()[255] / union if union else 0.0


def _mover(cara, factor, dx, dy):
    return {**cara, **{k: [cara[k][0] * factor + dx, cara[k][1] * factor + dy] for k in ("izquierda", "derecha", "delantera")}}


def ajustar_edificio(img, vertices, lienzo, propia=None):
    """Traslación y escala uniforme, nada más: la base, al ancho de su plantilla, y su punta delantera, en la de la
    plantilla. Devuelve (imagen ajustada, datos, avisos), o (None, None, avisos) si no se puede medir la base.

    vertices: los de la plantilla ({"izquierdo": [x, y], "trasero": …, "derecho": …, "delantero": …}, en píxeles del
    lienzo final). propia: si el edificio tiene base propia ({"punta": [x, y], "ancho": a}), se coloca con ella y la
    plantilla solo se usa para decir cuánto coincide.
    """
    cara = medir_cara(img)
    if cara is None:
        return None, None, ["no se ha podido medir la base: se ha integrado sin ajustar"]
    w, h = lienzo
    plantilla = [tuple(vertices[k]) for k in ("izquierdo", "trasero", "derecho", "delantero")]
    punta = [float(v) for v in (propia["punta"] if propia else vertices["delantero"])]
    ancho_obj = float(propia["ancho"] if propia else vertices["derecho"][0] - vertices["izquierdo"][0])
    f0 = encaje(img, lienzo)
    antes = _mover(cara, f0, 0, 0)                               # tal como quedaría sin ajustar
    ancho = cara["derecha"][0] - cara["izquierda"][0]
    avisos = []
    factor = ancho_obj / ancho
    if 1 < factor <= 1.005:                                      # medio punto de menos no es llegar pequeña: es el error de medir
        factor = 1.0
    if factor > 1:                                               # nunca se agranda
        avisos.append(f"su base mide {ancho:.0f} píxeles de ancho y la de la plantilla, {ancho_obj:.0f}: llega más pequeña y "
                      "no se agranda. Se ha colocado por la punta delantera")
        factor = 1.0
    dx, dy = punta[0] - cara["delantera"][0] * factor, punta[1] - cara["delantera"][1] * factor
    izq, arriba, der, abajo = cara["silueta"]
    sin_cortar = (min(max(dx, -izq * factor), w - der * factor), min(max(dy, -arriba * factor), h - abajo * factor))
    if (round(sin_cortar[0]), round(sin_cortar[1])) != (round(dx), round(dy)):
        avisos.append("no se ha podido llevar la punta delantera a su sitio sin cortar la imagen: se ha acercado lo que cabe")
        dx, dy = sin_cortar
    ajustada = colocar(img, factor, dx, dy, lienzo)
    despues = medir_cara(ajustada) or _mover(cara, factor, round(dx), round(dy))     # se vuelve a medir sobre lo que ha salido
    objetivo = {"izquierda": plantilla[0], "derecha": plantilla[2], "delantera": plantilla[3]}
    resto = {k: [round(despues[k][0] - objetivo[k][0], 1), round(despues[k][1] - objetivo[k][1], 1)] for k in objetivo}
    peor = max(abs(v) for par in resto.values() for v in par)
    ancho_plantilla = plantilla[2][0] - plantilla[0][0]
    forma = ("propia" if propia else "casa" if peor <= RESTO_BUENO * ancho_plantilla
             else "resto pequeño" if peor <= RESTO_TOLERABLE * ancho_plantilla else "otra forma")
    datos = {
        "factor": round(factor, 4), "escala": round(factor / f0, 4), "desplazamiento": [round(dx), round(dy)],
        "plantilla": "propia" if propia else "comun",
        "llego": {"punta": [round(v, 1) for v in antes["delantera"]], "ancho": round(ancho * f0, 1),
                  "pendientes": cara["pendientes"]},
        "punta": [round(v, 1) for v in despues["delantera"]],
        "ancho": round(despues["derecha"][0] - despues["izquierda"][0], 1), "canto": round(despues["canto"], 1),
        "coincidencia_con_la_plantilla": {"antes": round(coincidencia_de_rombos(rombo(antes), plantilla, lienzo), 3),
                                          "despues": round(coincidencia_de_rombos(rombo(despues), plantilla, lienzo), 3)},
        "resto": resto, "resto_maximo": round(peor, 1), "forma": forma,
    }
    if propia:                                                   # contra una plantilla que no sigue, el resto no dice nada
        del datos["resto"], datos["resto_maximo"]
    coin = datos["coincidencia_con_la_plantilla"]
    if propia:
        avisos.append(f"tiene base propia (apuntada en el catálogo): no sigue la plantilla (coincide en un {coin['despues']:.0%}) "
                      "y no se fuerza contra ella")
    elif coin["antes"] < 0.95 and not any("no se agranda" in a for a in avisos):
        avisos.append(f"llegó con la base {_cuanto(ancho * f0 / ancho_obj)} y la punta delantera "
                      f"{_donde(antes['delantera'], punta)}: el programa la ha colocado sobre la plantilla (coincidía en un "
                      f"{coin['antes']:.0%}; ahora, en un {coin['despues']:.0%})")
    if forma == "otra forma":
        avisos.append("la base no tiene la forma de la plantilla (otra cámara u otra base): con la punta delantera y el ancho "
                      f"en su sitio, otra de sus puntas queda a {peor:.0f} píxeles de la suya. Eso no se arregla por programa")
    return ajustada, datos, avisos


def _cuanto(razon):
    if abs(razon - 1) < 0.005:
        return "a su tamaño"
    return f"un {abs(razon - 1):.1%} más {'grande' if razon > 1 else 'pequeña'}".replace(".", ",")


def _donde(punto, sitio):
    dx, dy = round(punto[0] - sitio[0]), round(punto[1] - sitio[1])
    partes = []
    if dy:
        partes.append(f"{abs(dy)} píxeles más {'abajo' if dy > 0 else 'arriba'}")
    if dx:
        partes.append(f"{abs(dx)} a la {'derecha' if dx > 0 else 'izquierda'}")
    return " y ".join(partes) or "en su sitio"
