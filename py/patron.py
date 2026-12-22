# Estación 3 · Patrón con fórmulas, escalado de tallas y tamaño real
from comun import TALLAS, curva, longitud, area, trazo
from shapely.geometry import Polygon

DOBLADILLO = 2.0

def simetrica(mitad):
    # La mitad se traza al doblez del centro y se despliega
    return mitad + [(-x, y) for x, y in reversed(mitad) if abs(x) > 1e-9]

def cuerpo(p, m, delante):
    # Bloque de camiseta o vestido. Origen: centro, a la altura del cuello
    ancho = (m['pecho'] + p['holgura'])/4
    sisa = m['pecho']/8 + 9.5 + p['holgura']/8
    cuello, hombro = m['pecho']/20 + 3, (m['espalda']/2, 4.0)
    hondo = p['escote'] if delante else 2.0
    largo, vuelo = p['largo'] + DOBLADILLO, p['vuelo']/4
    entra = 1.6 if delante else .8
    l_cuello = curva((0, hondo), (cuello*.6, hondo), (cuello, hondo*.55), (cuello, 0))
    l_sisa = curva(hombro, (hombro[0]-entra, sisa*.62), (hombro[0]-entra+1, sisa), (ancho, sisa))
    bajo = curva((ancho+vuelo, largo-vuelo*.25), (ancho*.7, largo), (ancho*.3, largo), (0, largo), 8)
    mitad = l_cuello + l_sisa + bajo
    return dict(contorno=simetrica(mitad), cantidad=1, puntos_clave=dict(hombro=hombro),
                costuras=dict(cuello=2*longitud(l_cuello), sisa=longitud(l_sisa), hombro=longitud([l_cuello[-1], hombro]),
                              costado=longitud([l_sisa[-1], bajo[0]]), bajo=2*longitud(bajo)))

def manga(p, m, sisa_total):
    ancho = m['brazo'] + 3 + p['holgura']/2
    puno = ancho*(1 - .35*min(p['manga']/60, 1))
    def copa(alto):
        return curva((0, 0), (ancho*.22, 0), (ancho*.30, alto), (ancho/2, alto))
    # Se busca la altura de copa que hace coser manga y sisa (bisección)
    a, b = 0.0, 40.0
    for _ in range(40):
        c = (a+b)/2
        a, b = (c, b) if 2*longitud(copa(c)) < sisa_total + 1 else (a, c)
    largo = max(p['manga'], c + 3) + DOBLADILLO
    mitad = copa(c) + [(puno/2, largo), (0, largo)]
    return dict(contorno=simetrica(mitad), cantidad=2, puntos_clave={},
                costuras=dict(copa=2*longitud(copa(c)), costado_manga=longitud([(ancho/2, c), (puno/2, largo)]), bajo_manga=puno))

def cuarto_falda(p, m, delante):
    pinza = 2.0 if delante else 3.0
    cint, cad = (m['cintura']+1)/4 + pinza, (m['cadera'] + p['holgura'])/4
    largo, vuelo = p['largo'] + DOBLADILLO, p['vuelo']/4
    l_cint = curva((0, 1), (cint*.4, 1), (cint*.8, .5), (cint, 0), 8)
    lado = curva((cint, 0), (cint+(cad-cint)*.6, 7), (cad-vuelo*7/(largo-20), 13), (cad, 20), 10)
    bajo = curva((cad+vuelo, largo-vuelo*.25), (cad*.7, largo), (cad*.3, largo), (0, largo), 8)
    c = cint*.5
    return dict(contorno=simetrica(l_cint + lado + bajo), cantidad=1, puntos_clave=dict(cintura=(cint, 0)),
                pinzas=[[(s*(c-pinza/2), 1), (s*c, 11), (s*(c+pinza/2), 1)] for s in (1, -1)],
                costuras=dict(cintura=2*longitud(l_cint)-2*pinza, costado=longitud(lado)+longitud([lado[-1], bajo[0]]), bajo=2*longitud(bajo)))

def tira(largo, alto):
    return dict(contorno=[(-largo/2, 0), (largo/2, 0), (largo/2, alto), (-largo/2, alto)], cantidad=1, puntos_clave={}, costuras={})

def piezas(p, talla):
    m = TALLAS[int(talla)]
    if p['prenda'] == 'falda':
        return dict(delantero=cuarto_falda(p, m, True), espalda=cuarto_falda(p, m, False), cinturilla=tira(m['cintura']+4, 8))
    d, e = cuerpo(p, m, True), cuerpo(p, m, False)
    r = dict(delantero=d, espalda=e)
    if p['manga'] > 0:
        r['manga'] = manga(p, m, d['costuras']['sisa'] + e['costuras']['sisa'])
    # La tira del cuello se corta un 13 % más corta para que abrace
    r['tira'] = tira(.87*(d['costuras']['cuello'] + e['costuras']['cuello']), 5)
    return r

def con_margen(contorno, margen):
    return list(Polygon(contorno).buffer(margen, join_style='mitre', mitre_limit=2).exterior.coords)[:-1]

def dibuja(ps, margen, x=0):
    s, alto = '', 0
    for nombre, q in ps.items():
        ext = con_margen(q['contorno'], margen)
        x0, y0 = min(a for a, _ in ext), min(b for _, b in ext)
        w, hh = max(a for a, _ in ext)-x0, max(b for _, b in ext)-y0
        s += f'<g transform="translate({x-x0:.2f},{-y0:.2f})"><path d="{trazo(ext)}" fill="#fff" stroke="#0F2237" stroke-width=".35"/>'
        s += f'<path d="{trazo(q["contorno"])}" fill="none" stroke="#C9441F" stroke-width=".25" stroke-dasharray="1.2 .8"/>'
        for z in q.get('pinzas', []):
            s += f'<path d="{trazo(z, False)}" fill="none" stroke="#C9441F" stroke-width=".25"/>'
        s += f'<text x="0" y="{y0+hh/2+1:.1f}" font-size="4.6" text-anchor="middle" fill="#0F2237">{{{{{nombre}}}}} ×{q["cantidad"]}</text>'
        if hh > 15:
            s += f'<path d="M0,{y0+hh*.62:.1f}V{y0+hh*.85:.1f}M-1,{y0+hh*.85-1.6:.1f}L0,{y0+hh*.85:.1f}L1,{y0+hh*.85-1.6:.1f}" stroke="#0F2237" stroke-width=".3" fill="none"/>'
        s += '</g>'
        x, alto = x+w+4, max(alto, hh)
    return f'<svg viewBox="-2 -2 {x:.1f} {alto+4:.1f}" xmlns="http://www.w3.org/2000/svg">{s}</svg>'

def escalado(d):
    s, tonos = '', ['#6B4FD8', '#1F6FB2', '#0E8C7A', '#B87400', '#C9441F']
    W = max(abs(x) for x, _ in piezas(d, 44)['delantero']['contorno'])
    for t, c in zip(TALLAS, tonos):
        s += f'<path d="{trazo(piezas(d, t)["delantero"]["contorno"])}" fill="none" stroke="{c}" stroke-width=".4"/>'
    return f'<svg viewBox="{-W-2:.1f} -2 {2*W+4:.1f} {d["largo"]+8:.1f}" xmlns="http://www.w3.org/2000/svg">{s}</svg>'

def calcula(p, h):
    d = h['diseno']
    ps = piezas(d, p['talla'])
    cost = {k: round(v, 1) for q in ps.values() for k, v in q['costuras'].items()}
    cost['bajo'] = round(ps['delantero']['costuras']['bajo'] + ps['espalda']['costuras']['bajo'], 1)
    if 'sisa' in cost:
        cost['sisa'] = round(ps['delantero']['costuras']['sisa'] + ps['espalda']['costuras']['sisa'], 1)
        cost['cuello'] = round(ps['delantero']['costuras']['cuello'] + ps['espalda']['costuras']['cuello'], 1)
    else:
        cost['cintura'] = round(ps['delantero']['costuras']['cintura'] + ps['espalda']['costuras']['cintura'], 1)
    neta = sum(area(q['contorno'])*q['cantidad'] for q in ps.values())/1e4
    bruta = sum(area(con_margen(q['contorno'], p['margen']))*q['cantidad'] for q in ps.values())/1e4
    return dict(svg=dibuja(ps, p['margen']), svg_escalado=escalado(d),
                piezas={n: dict(contorno=[(round(x, 2), round(y, 2)) for x, y in con_margen(q['contorno'], p['margen'])], cantidad=q['cantidad']) for n, q in ps.items()},
                sale=dict(margen=p['margen'], costuras=cost, area_neta=round(neta, 4), area_bruta=round(bruta, 4),
                          piezas=sum(q['cantidad'] for q in ps.values()), largo_pieza=round(d['largo']+DOBLADILLO+2*p['margen'], 1)))
