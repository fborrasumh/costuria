# Estación 7 · Elegir y programar un robot que recoge y apila piezas
import math

# tipo: (carga kg, alcance cm, repetibilidad mm, segundos por ciclo, miles de euros, ejes, colabora)
# Valores didácticos de orden de magnitud: no son de ningún modelo comercial
TIPOS = {
    'Cartesiano': (30, 250, .10, 4.0, 25, 3, False),
    'SCARA': (6, 80, .02, .9, 22, 4, False),
    'Delta': (2, 60, .10, .5, 40, 4, False),
    'Articulado de 6 ejes': (20, 170, .05, 2.2, 45, 6, False),
    'Cobot de 6 ejes': (8, 110, .05, 4.5, 38, 6, True),
}

def elige(p, masa, alcance, takt):
    filas = []
    for n, (carga, alc, rep, ciclo, precio, ejes, cobot) in TIPOS.items():
        # Primero, los requisitos que no se negocian
        fallos = [k for k, mal in dict(carga=masa > carga, alcance=alcance > alc, ciclo=ciclo > takt, personas=p['personas_cerca'] and not cobot, giro=p['inclinar'] and ejes < 6).items() if mal]
        # Después, lo que se pondera (0 a 1)
        notas = (min(1, 25/precio), min(1, 1/ciclo), min(1, .02/rep), ejes/6)
        pesos = p['w_precio'], p['w_rapidez'], p['w_precision'], p['w_flexible']
        filas.append(dict(tipo=n, fallos=fallos, nota=round(10*sum(a*b for a, b in zip(notas, pesos))/(sum(pesos) or 1), 1), precio=precio))
    return sorted(filas, key=lambda f: (len(f['fallos']) > 0, -f['nota']))

def inversa(x, y, l1, l2):
    # Cinemática inversa: qué ángulos llevan la pinza a (x, y)
    c2 = (x*x + y*y - l1*l1 - l2*l2)/(2*l1*l2)
    if abs(c2) > 1:
        return None
    a2 = math.acos(c2)
    a1 = math.atan2(y, x) - math.atan2(l2*math.sin(a2), l1 + l2*math.cos(a2))
    return a1, a2

def directa(a1, a2, l1, l2):
    codo = l1*math.cos(a1), l1*math.sin(a1)
    return codo, (codo[0] + l2*math.cos(a1+a2), codo[1] + l2*math.sin(a1+a2))

def perfil(dist, v, a):
    # Acelera, va a velocidad constante y frena. Devuelve duración y avance
    if dist < 1e-9:
        return 0, lambda t: 1
    ta = min(v/a, math.sqrt(dist/a))
    vp = a*ta
    T = dist/vp + ta
    def avance(t):
        if t < ta: return a*t*t/2/dist
        if t < T-ta: return (vp*t - vp*ta/2)/dist
        return 1 - a*max(T-t, 0)**2/2/dist
    return T, avance

def ejecuta(p):
    l1, l2 = p['l1'], p['l2']
    a1, a2 = inversa(*p['reposo'][:2], l1, l2)
    z, vacio, t, lleva, puesta = p['reposo'][2], False, 0.0, False, False
    marcos, avisos, DT = [], [], .04
    def anota():
        codo, mano = directa(a1, a2, l1, l2)
        marcos.append([round(v, 1) for v in (*codo, *mano, z)] + [int(vacio), int(lleva), int(puesta), round(t, 2)])
    anota()
    for num, linea in enumerate(p['programa'].splitlines(), 1):
        linea = linea.split('#')[0].strip().upper()
        if not linea:
            continue
        orden, *arg = linea.replace(',', '.').split()
        try:
            if orden in ('MOVJ', 'MOVL'):
                x, y, z1 = map(float, arg)
                fin = inversa(x, y, l1, l2)
                if fin is None:
                    return marcos, avisos + [('fuera', num)], t, False
                _, (x0, y0) = directa(a1, a2, l1, l2)
                plano, z0 = math.hypot(x-x0, y-y0), z
                if plano > 2 and min(z0, z1) < 3:
                    avisos.append(('arrastra', num))
                if orden == 'MOVJ':
                    # Por ejes: cada motor va directo; rápido, pero en curva
                    b1, b2 = fin
                    giro = max(abs(b1-a1), abs(b2-a2))
                    T, av = max(perfil(giro, p['vel_eje'], 3*p['vel_eje']), perfil(abs(z1-z), 60, 240), key=lambda q: q[0])
                    s1, s2 = a1, a2
                    pose = lambda u: (s1+(b1-s1)*u, s2+(b2-s2)*u)
                else:
                    # En línea recta: se resuelve la inversa en cada instante
                    T, av = perfil(math.hypot(plano, z1-z0), p['vel_lin'], 4*p['vel_lin'])
                    pose = lambda u: inversa(x0+(x-x0)*u, y0+(y-y0)*u, l1, l2)
                for k in range(1, max(1, math.ceil(T/DT))+1):
                    u = av(min(k*DT, T)) if k*DT < T else 1
                    q = pose(u)
                    if q is None:
                        return marcos, avisos + [('singular', num)], t, False
                    a1, a2 = q
                    z = z0 + (z1-z0)*u
                    t += min(DT, T-(k-1)*DT)
                    anota()
            elif orden == 'VACIO':
                _, (x, y) = directa(a1, a2, l1, l2)
                vacio = arg[0] == 'ON'
                if vacio and not puesta:
                    lleva = z <= 1 and math.hypot(x-p['recoge'][0], y-p['recoge'][1]) < 2
                    if not lleva: avisos.append(('no_coge', num))
                elif lleva:
                    puesta = math.hypot(x-p['deja'][0], y-p['deja'][1]) < 2
                    if not puesta or z > 12: avisos.append(('cae', num))
                    lleva = False
                t += .1
                anota()
            elif orden == 'ESPERA':
                t += float(arg[0])
                anota()
            else:
                return marcos, avisos + [('orden', num)], t, False
        except (ValueError, IndexError):
            return marcos, avisos + [('orden', num)], t, False
    return marcos, avisos, t, puesta

def calcula(p, h):
    takt, tela = h['linea']['takt'], h['marcada']['gramaje']
    # La ventosa pesa más que la tela: por eso cuenta en la carga
    masa = h['patron']['area_bruta']/h['patron']['piezas']*tela/1000 + p['pinza']
    alcance = max(math.hypot(*p['recoge']), math.hypot(*p['deja']))
    ranking = elige(p, masa, alcance, takt)
    marcos, avisos, ciclo, ok = ejecuta(p)
    # Una prenda son varias piezas: el robot repite el ciclo con cada una
    prenda = ciclo*h['patron']['piezas']
    elegido = ranking[0]
    ahorro = h['linea']['coste_hora']*h['linea']['minutos_turno']/60*220*p['turnos']*p['libera']/100
    meses = 12*elegido['precio']*1000*1.6/ahorro if ahorro else None
    return dict(ranking=ranking, marcos=marcos, avisos=avisos, alcance=round(alcance, 1), masa=round(masa, 2),
                sale=dict(tipo=elegido['tipo'] if not elegido['fallos'] else None, ciclo_robot=round(ciclo, 2), ciclo_prenda=round(prenda, 1), completo=ok and not avisos,
                          a_tiempo=ok and prenda <= takt, retorno_meses=round(meses, 1) if meses else None))
