# Estación 4 · Marcada: encajar las piezas en la tela gastando la menor posible
import numpy as np
import shapely
from shapely.geometry import Polygon
from comun import trazo, area, longitud
import patron

REJILLA = 1.0   # cm por celda. Más fino encaja mejor, pero tarda más

def celdas(poli):
    # La pieza se pinta en una cuadrícula, con algo de holgura para no solapar
    q = poli.buffer(REJILLA*.71)
    x0, y0, x1, y1 = q.bounds
    nx, ny = int(np.ceil((x1-x0)/REJILLA))+1, int(np.ceil((y1-y0)/REJILLA))+1
    X, Y = np.meshgrid(x0+np.arange(nx)*REJILLA, y0+np.arange(ny)*REJILLA)
    return shapely.contains_xy(q, X, Y).astype(float), x0, y0

def coloca(lista, ancho, girar, largo_max):
    # Cada pieza va al hueco libre más a la izquierda y, si empata, más abajo
    filas, cols = int(ancho/REJILLA), int(largo_max/REJILLA)
    tela = np.zeros((filas, cols))
    puestas, fin = [], 0
    for talla, nombre, puntos in lista:
        F, mejor = np.fft.rfft2(tela), None
        for giro in ((0, 180) if girar else (0,)):
            # El hilo de la tela va a lo largo: la pieza se tumba 90 grados
            pts = [(y, -x) if giro == 0 else (-y, x) for x, y in puntos]
            masc, x0, y0 = celdas(Polygon(pts))
            f, c = masc.shape
            if f > filas:
                return None
            # Correlación por Fourier: dónde choca la pieza con lo ya puesto
            choque = np.fft.irfft2(F*np.conj(np.fft.rfft2(masc, tela.shape)), tela.shape)
            libre = (choque[:filas-f+1, :cols-c+1] < .5).T
            col = int(np.argmax(libre.any(axis=1)))
            fila = int(np.argmax(libre[col]))
            if mejor is None or col+c < mejor[0]:
                mejor = (col+c, col, fila, masc, x0, y0, pts)
        _, col, fila, masc, x0, y0, pts = mejor
        f, c = masc.shape
        tela[fila:fila+f, col:col+c] = np.maximum(tela[fila:fila+f, col:col+c], masc)
        q = [(x-x0+col*REJILLA, y-y0+fila*REJILLA) for x, y in pts]
        puestas.append((talla, nombre, q))
        fin = max(fin, max(x for x, _ in q))
    return puestas, fin

def calcula(p, h):
    d, pt = h['diseno'], h['patron']
    lista = []
    for talla, n in p['tallas'].items():
        for nombre, q in patron.piezas(d, talla).items():
            lista += [(int(talla), nombre, patron.con_margen(q['contorno'], pt['margen']))]*(n*q['cantidad'])
    # Rayas y cuadros obligan a poner todas las piezas en el mismo sentido
    girar = d['motivo'] not in ('rayas', 'cuadros')
    total = sum(area(q) for _, _, q in lista)
    largo_max = 2.2*total/p['ancho'] + 150
    lista.sort(key=lambda z: -area(z[2]))
    azar, mejor = np.random.RandomState(1), None
    for intento in range(int(p['intentos'])):
        # Se parte de grande a pequeña y se prueban barajados suaves
        orden = lista if intento == 0 else [lista[i] for i in np.argsort(np.arange(len(lista)) + azar.uniform(0, 4, len(lista)))]
        r = coloca(orden, p['ancho'], girar, largo_max)
        if r is None:
            return dict(error='no_cabe', sale={})
        if mejor is None or r[1] < mejor[1]:
            mejor = r
    puestas, fin = mejor
    # Comprobación: Shapely mide si dos piezas se pisan
    polis = [Polygon(q) for _, _, q in puestas]
    solapes = sum(1 for i in range(len(polis)) for j in range(i) if polis[i].intersection(polis[j]).area > .01)
    n = sum(p['tallas'].values())
    largo_m, aprov = fin/100, 100*total/(p['ancho']*fin)
    consumo = largo_m/n
    peso_tirado = (1-aprov/100)*consumo*p['ancho']/100*p['gramaje']
    metros_corte = sum(longitud(q+q[:1]) for _, _, q in puestas)/100
    # El colchón se corta de una vez: más capas, menos tiempo por prenda
    minutos = (metros_corte/p['vel_corte'] + p['capas']*largo_m*.05 + 5)/(n*p['capas'])
    tonos = {36: '#C9BFF5', 38: '#A9CFEF', 40: '#A6DDD0', 42: '#F3D58F', 44: '#F5B9A6'}
    s = f'<rect width="{fin:.1f}" height="{p["ancho"]}" fill="#fff" stroke="#0F2237" stroke-width=".5"/>'
    for t, nombre, q in puestas:
        s += f'<path d="{trazo(q)}" fill="{tonos[t]}" stroke="#0F2237" stroke-width=".4"/>'
        cx, cy = np.mean([a for a, _ in q]), np.mean([b for _, b in q])
        s += f'<text x="{cx:.1f}" y="{cy+1.5:.1f}" font-size="5" text-anchor="middle" fill="#0F2237">{t}</text>'
    return dict(svg=f'<svg viewBox="-1 -1 {fin+2:.1f} {p["ancho"]+2}" xmlns="http://www.w3.org/2000/svg">{s}</svg>', solapes=solapes, girar=girar, num=len(puestas),
                sale=dict(largo=round(largo_m, 3), aprovechamiento=round(aprov, 1), desperdicio=round(100-aprov, 1), consumo=round(consumo, 3),
                          coste_tela=round(consumo*p['precio_tela'], 2), retal_g=round(peso_tirado, 1), corte_min=round(minutos, 2), gramaje=p['gramaje'],
                          peso_g=round(pt['area_bruta']*p['gramaje'], 1)))
