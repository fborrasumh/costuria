# Estación 1 · Figurín paramétrico y paleta de color
import numpy as np
from comun import trazo, hex_a_hsl
import patron

def paleta(pixeles, k):
    # IA clásica: k-means agrupa los píxeles parecidos en k colores
    from sklearn.cluster import KMeans
    X = np.array(pixeles, float)
    modelo = KMeans(n_clusters=k, n_init=5, random_state=0).fit(X)
    cuenta = np.bincount(modelo.labels_, minlength=k)
    orden = np.argsort(-cuenta)
    colores = ['#%02x%02x%02x' % tuple(int(round(v)) for v in modelo.cluster_centers_[i]) for i in orden]
    # Inercia: lo lejos que quedan los píxeles de su color; baja al subir k
    return dict(colores=colores, peso=[round(100*int(cuenta[i])/len(X), 1) for i in orden],
                inercia=round(float(modelo.inertia_)/len(X), 1))

def relleno(p):
    # El estampado es un azulejo que se repite
    a, b, e = p['color'], p['color2'], p['escala']
    dibujo = {'liso': '',
              'rayas': f'<rect width="{e}" height="{e/2}" fill="{b}"/>',
              'topos': f'<circle cx="{e/2}" cy="{e/2}" r="{e/4}" fill="{b}"/>',
              'cuadros': f'<rect width="{e/2}" height="{e}" fill="{b}" opacity=".55"/><rect width="{e}" height="{e/2}" fill="{b}" opacity=".55"/>'}
    return (f'<pattern id="tela" width="{e}" height="{e}" patternUnits="userSpaceOnUse">'
            f'<rect width="{e}" height="{e}" fill="{a}"/>{dibujo[p["motivo"]]}</pattern>')

def girar(puntos, grados, dx, dy):
    a = np.radians(grados)
    return [(x*np.cos(a)-y*np.sin(a)+dx, x*np.sin(a)+y*np.cos(a)+dy) for x, y in puntos]

def calcula(p, h):
    # El figurín no se dibuja aparte: es el patrón de la estación 3, montado
    piezas = patron.piezas(p, p['talla'])
    est = 'stroke="#0F2237" stroke-width=".45" stroke-linejoin="round"'
    s = f'<defs>{relleno(p)}</defs>'
    if 'manga' in piezas:
        hombro = piezas['delantero']['puntos_clave']['hombro']
        m = piezas['manga']['contorno']
        for lado in (1, -1):
            q = girar(m, -48*lado, lado*(hombro[0]-2.2), hombro[1]+.6)
            s += f'<path d="{trazo(q)}" fill="url(#tela)" {est}/>'
    if p['prenda'] != 'falda':
        s += f'<path d="{trazo(piezas["espalda"]["contorno"])}" fill="{p["color2"]}" {est}/>'
    s += f'<path d="{trazo(piezas["delantero"]["contorno"])}" fill="url(#tela)" {est}/>'
    if p['prenda'] == 'falda':
        w = piezas['delantero']['puntos_clave']['cintura'][0]
        s += f'<rect x="{-w:.1f}" y="-4" width="{2*w:.1f}" height="4.6" fill="{p["color"]}" {est}/>'
    alto = p['largo'] + 12
    ancho = max(92 if 'manga' in piezas else 60, 2*max(abs(x) for x, _ in piezas['delantero']['contorno'])+8) + p['manga']*.9
    svg = f'<svg viewBox="{-ancho/2:.1f} -7 {ancho:.1f} {alto:.1f}" xmlns="http://www.w3.org/2000/svg">{s}</svg>'
    tono, sat, luz = hex_a_hsl(p['color'])
    return dict(svg=svg, sale=dict(p, tono=round(tono), sat=round(sat, 2), luz=round(luz, 2), num_piezas=sum(v['cantidad'] for v in piezas.values())))
