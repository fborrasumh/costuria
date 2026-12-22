# Medidas del cuerpo y utilidades que comparten todas las estaciones
import math
import numpy as np

# Medidas en cm. Tabla didáctica: cámbiala por la de tu empresa
TALLAS = {
    36: dict(pecho=84, cintura=66, cadera=92, espalda=37.0, brazo=27),
    38: dict(pecho=88, cintura=70, cadera=96, espalda=38.0, brazo=28),
    40: dict(pecho=92, cintura=74, cadera=100, espalda=39.0, brazo=29),
    42: dict(pecho=96, cintura=78, cadera=104, espalda=40.0, brazo=30),
    44: dict(pecho=100, cintura=82, cadera=108, espalda=41.0, brazo=31),
}

def curva(p0, p1, p2, p3, n=16):
    # Curva de Bézier: dos extremos y dos puntos que tiran de ella
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = (np.array(p, float) for p in (p0, p1, p2, p3))
    c = (1-t)**3*p0 + 3*(1-t)**2*t*p1 + 3*(1-t)*t**2*p2 + t**3*p3
    return [tuple(p) for p in c]

def longitud(puntos):
    # Lo que mediría una cinta métrica a lo largo de la línea
    p = np.array(puntos, float)
    return float(np.hypot(*np.diff(p, axis=0).T).sum())

def area(puntos):
    # Fórmula del cordón (Gauss) para el área de un polígono
    x, y = np.array(puntos, float).T
    return abs(float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))) / 2

def hex_a_hsl(color):
    r, g, b = (int(color[i:i+2], 16)/255 for i in (1, 3, 5))
    M, m = max(r, g, b), min(r, g, b)
    l, d = (M+m)/2, M-m
    if d == 0:
        return 0.0, 0.0, l
    s = d/(1-abs(2*l-1))
    h = ((g-b)/d) % 6 if M == r else (b-r)/d+2 if M == g else (r-g)/d+4
    return h*60, s, l

def hsl_a_hex(h, s, l):
    c = (1-abs(2*l-1))*s
    x, m = c*(1-abs((h/60) % 2-1)), l-c/2
    r, g, b = [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)][int(h//60) % 6]
    return '#' + ''.join(f'{round((v+m)*255):02x}' for v in (r, g, b))

def trazo(puntos, cierra=True):
    # Convierte una lista de puntos en un trazo SVG
    return 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in puntos) + ('Z' if cierra else '')
