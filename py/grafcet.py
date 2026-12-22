# Estación 6 · Grafcet: gobernar una prensa de termofijado
import ast

SENSORES = ['marcha', 'cargada', 'pieza', 'arriba', 'abajo', 'caliente']
ACCIONES = ['CARGAR', 'CINTA', 'BAJAR', 'SUBIR', 'CALOR']
DT = .1   # segundos entre dos lecturas de los sensores

def compila(texto):
    # Solo se admiten sensores, and, or, not y t(etapa) >= segundos
    arbol = ast.parse(texto.strip(), mode='eval')
    for n in ast.walk(arbol):
        if isinstance(n, ast.Name) and n.id not in SENSORES + ['t']:
            raise ValueError(n.id)
        if not isinstance(n, (ast.Expression, ast.BoolOp, ast.And, ast.Or, ast.UnaryOp, ast.Not, ast.Name, ast.Load, ast.Compare, ast.Call, ast.Constant, ast.GtE, ast.Gt)):
            raise ValueError(type(n).__name__)
    return compile(arbol, '<condición>', 'eval')

def revisa(g):
    # Fallos que se ven sin arrancar la máquina
    avisos, nums = [], [e['n'] for e in g['etapas']]
    if not any(e.get('inicial') for e in g['etapas']):
        avisos.append(('sin_inicial', ''))
    if len(set(nums)) < len(nums):
        avisos.append(('repetida', ''))
    for e in g['etapas']:
        avisos += [('accion', f'{e["n"]}: {a}') for a in e['acciones'] if a not in ACCIONES]
        if {'BAJAR', 'SUBIR'} <= set(e['acciones']):
            avisos.append(('contradice', str(e['n'])))
    for i, tr in enumerate(g['transiciones']):
        avisos += [('no_existe', f'{i+1}: {n}') for n in tr['de'] + tr['a'] if n not in nums]
        try:
            compila(tr['si'])
        except Exception as x:
            avisos.append(('condicion', f'{i+1}: {x}'))
    alcanza, cambia = {e['n'] for e in g['etapas'] if e.get('inicial')}, True
    while cambia:
        nuevas = {n for tr in g['transiciones'] if set(tr['de']) <= alcanza for n in tr['a']} - alcanza
        alcanza, cambia = alcanza | nuevas, bool(nuevas)
    avisos += [('inalcanzable', str(n)) for n in nums if n not in alcanza]
    avisos += [('sin_salida', str(n)) for n in nums if not any(n in tr['de'] for tr in g['transiciones'])]
    return avisos

def simula(g, p):
    activas = {e['n']: 0.0 for e in g['etapas'] if e.get('inicial')}
    accion = {e['n']: e['acciones'] for e in g['etapas']}
    trans = [(tr['de'], tr['a'], compila(tr['si'])) for tr in g['transiciones']]
    piezas, prensa, temp, carga = [], 0.0, 20.0, 0.0
    marcos, sucesos, salidas, planchado = [], [], [], 0.0
    for k in range(int(p['duracion']/DT)):
        ahora = k*DT
        s = dict(marcha=ahora >= 1, cargada=any(abs(x) < .02 for x, _ in piezas), pieza=any(abs(x-1) < .02 for x, _ in piezas),
                 arriba=prensa <= .001, abajo=prensa >= .999, caliente=temp >= p['consigna']-3)
        # Regla de evolución: se franquean a la vez todas las transiciones posibles
        franquea = [(de, a) for de, a, si in trans if all(n in activas for n in de)
                    and eval(si, {'__builtins__': {}}, dict(s, t=lambda n: activas.get(n, 0) + 1e-6))]
        for n in {n for de, _ in franquea for n in de}:
            activas.pop(n, None)
        for n in {n for _, a in franquea for n in a}:
            activas[n] = 0.0
        hace = {a for n in activas for a in accion[n]}
        # A partir de aquí, el comportamiento físico de la máquina
        if 'CINTA' in hace:
            if prensa > .05 and s['pieza']:
                sucesos.append((ahora, 'atrapamiento'))
            piezas = [(round(x+.05, 3), q) for x, q in piezas]
        if 'CARGAR' in hace and not s['cargada']:
            carga += DT
            if carga >= p['t_carga']:
                piezas.append((0.0, 0.0))
                carga = 0.0
        prensa = min(1, max(0, prensa + (DT if 'BAJAR' in hace else 0) - (DT if 'SUBIR' in hace else 0)))
        temp += (6 if 'CALOR' in hace and temp < p['consigna'] else -1 if temp > 20 else 0)*DT
        if prensa >= .999:
            piezas = [(x, q + (DT if temp >= p['consigna']-8 else 0)) if abs(x-1) < .02 else (x, q) for x, q in piezas]
        for x, q in piezas:
            if x >= 2:
                estado = 'cruda' if q < p['t_prensa']-.15 else 'quemada' if q > 1.5*p['t_prensa'] else 'buena'
                salidas.append((ahora, estado))
        piezas = [z for z in piezas if z[0] < 2]
        activas = {n: v+DT for n, v in activas.items()}
        marcos.append([sorted(activas), sorted(hace), round(prensa, 2), round(temp), [round(x, 2) for x, _ in piezas], len(salidas)])
    return marcos, sucesos, salidas

def dibuja(g):
    # Cada etapa baja un nivel; las ramas en paralelo se abren en columnas
    nivel = {e['n']: 0 for e in g['etapas'] if e.get('inicial')}
    col, cambia = {n: i for i, n in enumerate(nivel)}, True
    while cambia:
        cambia = False
        for tr in g['transiciones']:
            if tr['de'] and all(n in nivel for n in tr['de']):
                for j, m in enumerate(tr['a']):
                    if m not in nivel:
                        nivel[m], col[m] = max(nivel[n] for n in tr['de'])+1, min(col[n] for n in tr['de'])+j
                        while any(nivel[o] == nivel[m] and col[o] == col[m] for o in nivel if o != m):
                            col[m] += 1
                        cambia = True
    for e in g['etapas']:
        nivel.setdefault(e['n'], max(nivel.values(), default=0)+1)
        col.setdefault(e['n'], 0)
    s, X, Y = '', lambda n: 40+col[n]*210, lambda n: 20+nivel[n]*84
    for e in g['etapas']:
        x, y = X(e['n']), Y(e['n'])
        s += f'<g class="etapa" data-n="{e["n"]}"><rect x="{x}" y="{y}" width="34" height="34" fill="#fff" stroke="#0F2237" stroke-width="2"/>'
        if e.get('inicial'):
            s += f'<rect x="{x+3.5}" y="{y+3.5}" width="27" height="27" fill="none" stroke="#0F2237"/>'
        s += f'<text x="{x+17}" y="{y+22}" text-anchor="middle" font-size="14" font-weight="700" fill="#0F2237">{e["n"]}</text></g>'
        if e['acciones']:
            tx = ' · '.join(e['acciones'])
            s += f'<path d="M{x+34},{y+17}h10" stroke="#0F2237"/><rect x="{x+44}" y="{y+4}" width="{len(tx)*7+12}" height="26" fill="#FDEBE4" stroke="#C9441F"/><text x="{x+50}" y="{y+21}" font-size="11" fill="#7A2C10">{tx}</text>'
    for tr in g['transiciones']:
        de, a = [n for n in tr['de'] if n in nivel], [n for n in tr['a'] if n in nivel]
        if not de or not a:
            continue
        yt, xt = max(Y(n) for n in de)+56, min(X(n) for n in de)+17
        for n in de:
            s += f'<path d="M{X(n)+17},{Y(n)+34}V{yt-8}H{xt}" fill="none" stroke="#0F2237"/>'
        dobles = [(de, yt-8), (a, yt+9)]
        for grupo, y in dobles:
            if len(grupo) > 1:
                xs = [X(n)+17 for n in grupo]
                s += f'<path d="M{min(xs)-8},{y-2}H{max(xs)+8}M{min(xs)-8},{y+1}H{max(xs)+8}" stroke="#0F2237"/>'
        cond = tr['si'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        s += f'<path d="M{xt},{yt-8}V{yt+9}M{xt-9},{yt}H{xt+9}" stroke="#0F2237" stroke-width="1.6"/><text x="{xt+14}" y="{yt+4}" font-size="11.5" fill="#0B5A4E">{cond}</text>'
        for n in a:
            if Y(n) > yt:
                s += f'<path d="M{xt},{yt+9}H{X(n)+17}V{Y(n)}" fill="none" stroke="#0F2237"/>'
            else:
                s += f'<path d="M{xt},{yt+9}H14V{Y(n)-8}H{X(n)+17}V{Y(n)}" fill="none" stroke="#7C93AC"/>'
    W = max(X(n) for n in col)+200
    return f'<svg viewBox="0 0 {W} {max(Y(n) for n in nivel)+90}" xmlns="http://www.w3.org/2000/svg">{s}</svg>'

def calcula(p, h):
    g = p['grafcet']
    avisos = revisa(g)
    grave = [a for a in avisos if a[0] in ('sin_inicial', 'repetida', 'accion', 'no_existe', 'condicion')]
    if grave:
        return dict(avisos=avisos, svg=None if any(a[0] in ('repetida', 'sin_inicial') for a in grave) else dibuja(g), sale=dict(ciclo_prensa=None, buenas=0, seguro=False))
    marcos, sucesos, salidas = simula(g, p)
    buenas = [t for t, e in salidas if e == 'buena']
    # Ciclo en régimen: se descarta la primera pieza, que espera al calor
    ciclo = (buenas[-1]-buenas[1])/(len(buenas)-2) if len(buenas) > 2 else None
    if sucesos:
        avisos.append(('atrapamiento', f'{sucesos[0][0]:.1f} s'))
    for malo in ('cruda', 'quemada'):
        c = sum(1 for _, e in salidas if e == malo)
        if c:
            avisos.append((malo, str(c)))
    if not salidas:
        avisos.append(('nada', ''))
    takt = h['linea']['takt']
    return dict(avisos=avisos, svg=dibuja(g), marcos=marcos, salidas=salidas,
                sale=dict(ciclo_prensa=round(ciclo, 1) if ciclo else None, buenas=len(buenas), malas=len(salidas)-len(buenas), seguro=not sucesos,
                          a_tiempo=bool(ciclo and ciclo <= takt), etapas=len(g['etapas'])))
