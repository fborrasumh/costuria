# Estación 8 · Prever la demanda, decidir el stock y repartir
import math
import numpy as np

CIUDADES = {'Elche': (38.27, -.70), 'Madrid': (40.42, -3.70), 'Barcelona': (41.39, 2.17), 'Valencia': (39.47, -.38), 'Sevilla': (37.39, -5.99), 'Bilbao': (43.26, -2.93),
            'Zaragoza': (41.65, -.89), 'Málaga': (36.72, -4.42), 'Murcia': (37.99, -1.13), 'A Coruña': (43.36, -8.41), 'Valladolid': (41.65, -4.72), 'Lisboa': (38.72, -9.14), 'Oporto': (41.15, -8.61)}
# Gramos de CO2e por tonelada y km (Fraunhofer ISI y CE Delft, 2021; UE-27, 2018)
CO2 = {'camion': 137, 'tren': 24, 'barco': 6.6, 'avion': 834}
# Origen de la tela: plazo en días, tramos (medio, km) y euros por kg. Kilómetros y precios, orientativos
ORIGEN = {'Alcoi': (4, [('camion', 60)], .10), 'Norte de Portugal': (8, [('camion', 950)], .25), 'Turquía': (16, [('barco', 2900), ('camion', 60)], .35),
          'Asia en barco': (45, [('barco', 16500), ('camion', 60)], .45), 'Asia en avión': (9, [('avion', 10800), ('camion', 420)], 4.50)}

def historico(p):
    # Tres años de ventas mensuales: tendencia, estación y azar
    m, azar = np.arange(36), np.random.RandomState(int(p['semilla']))
    base = p['demanda_anual']/12
    v = base*(1 + p['tendencia']/100*(m-30)/12)*(1 + p['estacional']/100*np.cos(2*np.pi*(m-p['mes_pico'])/12)) * azar.normal(1, .06, 36)
    return np.round(np.maximum(v, 1))

def variables(m):
    # Lo que ve el modelo: el tiempo que pasa y el momento del año
    m = np.asarray(m, float)
    return np.column_stack([m, np.cos(2*np.pi*m/12), np.sin(2*np.pi*m/12)])

def preve(v):
    # IA clásica: aprende con 30 meses y se examina con los 6 que no ha visto
    from sklearn.linear_model import LinearRegression
    m = np.arange(36)
    prueba = LinearRegression().fit(variables(m[:30]), v[:30]).predict(variables(m[30:]))
    error = float(np.mean(abs(prueba-v[30:])/v[30:])*100)
    # Referencia sencilla: repetir lo que se vendió hace un año
    ingenuo = float(np.mean(abs(v[18:24]-v[30:])/v[30:])*100)
    futuro = LinearRegression().fit(variables(m), v).predict(variables(np.arange(36, 48)))
    return prueba, error, ingenuo, np.maximum(futuro, 0)

def km(a, b):
    # Distancia en línea recta sobre la esfera, más un 25 % por las curvas
    (f1, l1), (f2, l2) = [(math.radians(x), math.radians(y)) for x, y in (CIUDADES[a], CIUDADES[b])]
    s = math.sin((f2-f1)/2)**2 + math.cos(f1)*math.cos(f2)*math.sin((l2-l1)/2)**2
    return 2*6371*math.asin(math.sqrt(s))*1.25

def ruta(tiendas):
    largo = lambda r: sum(km(a, b) for a, b in zip(r, r[1:]))
    # Vecino más próximo: siempre a la tienda sin visitar más cercana
    r, quedan = ['Elche'], list(tiendas)
    while quedan:
        s = min(quedan, key=lambda c: km(r[-1], c))
        r.append(s)
        quedan.remove(s)
    r.append('Elche')
    primera, mejora = largo(r), True
    # 2-opt: si dos tramos se cruzan, darle la vuelta al trozo acorta la ruta
    while mejora:
        mejora = False
        for i in range(1, len(r)-2):
            for j in range(i+1, len(r)-1):
                n = r[:i] + r[i:j+1][::-1] + r[j+1:]
                if largo(n) < largo(r) - 1e-6:
                    r, mejora = n, True
    return r, primera, largo(r)

def calcula(p, h):
    mr, ln, cj = h['marcada'], h['linea'], h['conjunto']
    v = historico(p)
    prueba, error, ingenuo, futuro = preve(v)
    anual = float(futuro.sum())
    dia, plazo = anual/365, ORIGEN[p['origen']][0]
    # Stock de seguridad: cubre lo que varía la demanda mientras llega la tela
    desv = max(float(np.std(prueba-v[30:])), 1)/math.sqrt(30)
    seguridad = {90: 1.282, 95: 1.645, 98: 2.054}[p['servicio']]*desv*math.sqrt(plazo)
    pedido = dia*plazo + seguridad
    # Lote económico (Wilson): equilibra pedir mucho y almacenar mucho
    guardar = p['almacen']/100*mr['coste_tela']
    lote = math.sqrt(2*anual*p['coste_pedido']/guardar)
    coste_stock = p['coste_pedido']/lote + guardar*(lote/2+seguridad)/anual
    r, km1, km2 = ruta(p['tiendas'])
    kg_tela, kg = mr['peso_g']/1000 + mr['retal_g']/1000, mr['peso_g']/1000*1.1
    por_ruta = max(dia*7*cj['articulos_pedido'], 1)
    _, tramos, eur_kg = ORIGEN[p['origen']]
    co2_tela = sum(CO2[m]*d for m, d in tramos)*kg_tela/1000
    # Media carga a lo largo de la ruta: se va vaciando en cada tienda
    co2_reparto = CO2['camion']*km2*kg/1000/2
    coste_reparto = km2*1.15/por_ruta if p['camion_propio'] else km2/2*.18*kg/1000 + .55
    transporte = eur_kg*kg_tela + coste_reparto
    tela = mr['coste_tela']
    corte = mr['corte_min']/60*ln['coste_hora']
    total = tela + corte + ln['coste_confeccion'] + transporte + coste_stock
    return dict(ventas=[int(x) for x in v], prueba=[round(float(x)) for x in prueba], futuro=[round(float(x)) for x in futuro], ruta=r, coords={c: CIUDADES[c] for c in r},
                km_primera=round(km1), partes=dict(tela=round(tela, 2), corte=round(corte, 2), confeccion=ln['coste_confeccion'], transporte=round(transporte, 2), stock=round(coste_stock, 2)),
                sale=dict(error=round(error, 1), error_ingenuo=round(ingenuo, 1), demanda=round(anual), punto_pedido=round(pedido), seguridad=round(seguridad), lote=round(lote), km=round(km2),
                          co2_g=round(co2_tela+co2_reparto, 1), co2_tela=round(co2_tela, 1), coste=round(total, 2), margen=round(p['precio']-total, 2), margen_pct=round(100*(p['precio']-total)/p['precio'], 1), plazo=plazo))
