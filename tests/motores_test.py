"""Contraste de los motores de py/ en CPython con cálculos independientes.  python3 tests/motores_test.py"""
import sys, pathlib, math, itertools, json, copy
R = pathlib.Path(__file__).resolve().parent.parent; sys.path[:0] = [str(R), str(R/'py')]
from genera import params, cadena, ORDEN
import numpy as np, patron, marcada, linea, grafcet, robot, logistica, comun, diseno, conjunto
from shapely.geometry import Polygon
n = 0
def ok(c, m):
    global n; n += 1
    assert c, m
# patrón: áreas con Shapely, copa = sisa + 1 cm en todas las tallas y holguras; polígonos sin cruces
for pr, hol, esc, man, vue in itertools.product(['camiseta', 'vestido', 'falda'], [0, 10, 30], [5, 12, 20], [0, 3, 25, 60], [0, 90]):
    d = dict(prenda=pr, largo=70, holgura=hol, vuelo=vue, escote=esc, manga=man)
    for t in comun.TALLAS:
        ps = patron.piezas(d, t)
        for k, q in ps.items():
            P = Polygon(q['contorno']); ok(P.is_valid, (d, t, k)); ok(abs(P.area - comun.area(q['contorno'])) < 1e-6, 'área')
        if 'manga' in ps: ok(abs(ps['manga']['costuras']['copa'] - ps['delantero']['costuras']['sisa'] - ps['espalda']['costuras']['sisa'] - 1) < .01, ('copa', d, t))
        if pr == 'falda': ok(abs(ps['delantero']['costuras']['cintura'] + ps['espalda']['costuras']['cintura'] - comun.TALLAS[t]['cintura'] - 1) < 1, 'cintura')
# color
for h in range(0, 360, 7):
    a, s, l = comun.hex_a_hsl(comun.hsl_a_hex(h, .6, .45)); ok(abs((a-h+180) % 360-180) < 1.5 and abs(s-.6) < .02, 'hsl')
# cadena entera con 60 empresas
from importlib import import_module
res = []
for i in range(60):
    P = params(f'g{i}'); P['marcada']['intentos'] = 1; P['diseno']['motivo'] = ['liso', 'cuadros'][i % 2]
    h, r = cadena(P); json.dumps(r); m = r['marcada']; res.append(h['marcada']['aprovechamiento'])
    ok(m['solapes'] == 0 and 45 < h['marcada']['aprovechamiento'] < 100, ('marcada', i))
    ok(m['num'] == sum(P['marcada']['tallas'].values())*h['patron']['piezas'], 'nº piezas')
    L, takt, vistas = r['linea'], h['linea']['takt'], []
    for q in L['puestos']:
        ok(q['carga'] <= L['takt'] + .11, ('carga', i))
        for x in q['tareas']:
            defs = linea.FALDA if P['diseno']['prenda'] == 'falda' else linea.CUERPO
            ok(all(a in vistas for a in defs[x][3]), 'precedencia'); vistas.append(x)
    ok(len(vistas) == len(set(vistas)) == len(L['ops']), 'tareas'); ok(h['linea']['personas'] >= math.ceil(h['linea']['trabajo']/takt - .01), 'cota'); ok(h['linea']['uds_dia'] >= P['linea']['demanda_dia'] - 1, 'demanda')
    ok(not r['grafcet']['avisos'] and h['robot']['completo'], ('grafcet/robot', i)); ok(abs(sum(r['logistica']['partes'].values()) - h['logistica']['coste']) < .03, 'suma de costes')
# piezas dentro de la tela
P = params('demo'); h, r = cadena(P)
pz, fin = marcada.coloca([(38, k, q['contorno']) for k, q in r['patron']['piezas'].items()], 150, True, 600)
ok(all(-.01 <= x <= fin + .01 and -.01 <= y <= 150.01 for _, _, q in pz for x, y in q), 'fuera de la tela')
# Grafcet: ciclo en serie = carga + 2 cintas(2 s) + bajar + prensar + subir; en paralelo se ahorra la carga
import subprocess
js = (R/'src'/'datos.js').read_text() + '\nconsole.log(JSON.stringify([grafcetSerie(12),grafcetParalelo(12),grafcetConFallos(12)]))'
gs, gp, gf = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
q = dict(P['grafcet'], t_prensa=12, t_carga=3); f = lambda g, **k: grafcet.calcula(dict(q, grafcet=g, **k), h)
s1, s2 = f(gs)['sale'], f(gp)['sale']; teor = 3 + 2 + 1 + 12 + 1
ok(abs(s1['ciclo_prensa'] - teor) < 1, ('serie', s1)); ok(abs(s1['ciclo_prensa'] - s2['ciclo_prensa'] - 3) < .35, ('paralelo', s2)); ok(s2['seguro'] and not s2['malas'], 'paralelo')
av = dict(f(gf)['avisos']); ok('atrapamiento' in av and 'cruda' in av, ('fallos', av))
g = copy.deepcopy(gf); g['transiciones'][5]['si'] = 'arriba'; g['transiciones'][4]['si'] = 't(4) >= 12'; av = dict(f(g)['avisos']); ok(av == {'cruda': '1'}, ('queda un fallo', av))
g['transiciones'][1]['si'] = 'cargada and caliente'; ok(f(g)['avisos'] == [], 'reparado')
g = copy.deepcopy(gs); g['transiciones'][4]['si'] = 't(4) >= 30'; ok('quemada' in dict(f(g)['avisos']), 'quemada')
for mal in ("__import__('os')", 'pieza.x', 'foo', 'pieza and', '(lambda: 1)()', '[1]'):
    g = copy.deepcopy(gs); g['transiciones'][2]['si'] = mal; ok('condicion' in dict(f(g)['avisos']), ('condición insegura', mal))
# robot: directa(inversa) = identidad, y fuera del anillo no hay solución
rnd = np.random.RandomState(0)
for _ in range(2000):
    x, y, a, b = *rnd.uniform(-80, 80, 2), *rnd.uniform(15, 60, 2); D = math.hypot(x, y); s = robot.inversa(x, y, a, b)
    if abs(a-b) < D < a+b: ok(s and math.dist(robot.directa(*s, a, b)[1], (x, y)) < 1e-6, 'ik')
    elif D > a+b or D < abs(a-b): ok(s is None, 'ik fuera')
T, av = robot.perfil(100, 50, 200); ok(abs(T - (100/50 + 50/200)) < 1e-9 and abs(av(T)-1) < 1e-9 and abs(av(T/2)-.5) < 1e-9, 'trapecio')
pr = lambda txt: robot.ejecuta(dict(P['robot'], programa=txt))[1]
ok(pr('MOVJ 90 0 5') == [('fuera', 1)], 'fuera'); ok(pr('SALTA 1') == [('orden', 1)], 'orden'); ok(pr('VACIO ON') == [('no_coge', 1)], 'no coge'); ok(pr('MOVJ 45 -20 0.5\nVACIO ON\nMOVL 25 45 0.5')[-1] == ('arrastra', 3), 'arrastra'); ok(('cae', 4) in pr('MOVJ 45 -20 0.5\nVACIO ON\nMOVL 45 -20 15\nVACIO OFF'), 'cae')
# logística: ruta frente a fuerza bruta (7 tiendas), regresión frente a mínimos cuadrados, distancia conocida
peor = 1
for k in range(8):
    ts = list(np.random.RandomState(k).choice(list(logistica.CIUDADES)[1:], 6, replace=False)); _, a, b = logistica.ruta(ts)
    opt = min(sum(logistica.km(x, y) for x, y in zip(('Elche',)+p, p+('Elche',))) for p in itertools.permutations(ts)); ok(opt - 1e-6 <= b <= a + 1e-6, 'ruta'); peor = max(peor, b/opt)
ok(peor < 1.08, ('2-opt', peor)); ok(abs(logistica.km('Madrid', 'Barcelona')/1.25 - 505) < 8, 'haversine')
v = logistica.historico(P['logistica']); X = np.column_stack([np.ones(36), logistica.variables(np.arange(36))]); b = np.linalg.lstsq(X, v, rcond=None)[0]; F = np.column_stack([np.ones(12), logistica.variables(np.arange(36, 48))]) @ b
ok(np.allclose(F, logistica.preve(v)[3], rtol=1e-6), 'regresión'); L = r['logistica']['sale']; d = L['demanda']; g = P['logistica']['almacen']/100*h['marcada']['coste_tela']; ok(abs(L['lote'] - math.sqrt(2*d*P['logistica']['coste_pedido']/g)) < 2, 'Wilson')
# k-means recupera tres colores conocidos
px = [[200, 30, 30]]*50 + [[30, 200, 30]]*30 + [[30, 30, 200]]*20; c = diseno.paleta(px, 3); ok(c['colores'] == ['#c81e1e', '#1ec81e', '#1e1ec8'] and c['peso'] == [50, 30, 20], 'k-means')
print(f'{n} comprobaciones correctas · aprovechamiento {min(res):.0f}-{max(res):.0f} % · peor ruta/óptima {peor:.3f}')
