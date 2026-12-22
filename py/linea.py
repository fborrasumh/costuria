# Estación 5 · Equilibrado de la línea de confección
import math

# operación: (minutos fijos, minutos por metro cosido, costura, van antes)
CUERPO = {
    'Unir hombros': (.25, .45, 'hombro', []),
    'Montar cuello': (.35, .90, 'cuello', ['Unir hombros']),
    'Montar mangas': (.40, .80, 'sisa', ['Unir hombros']),
    'Cerrar costados': (.30, .45, 'costado', ['Montar mangas']),
    'Hacer dobladillos': (.30, .40, 'bajo', ['Cerrar costados']),
    'Planchar': (.55, 0, None, ['Montar cuello', 'Hacer dobladillos']),
    'Revisar': (.40, 0, None, ['Planchar']),
    'Doblar y embolsar': (.45, 0, None, ['Revisar']),
}
FALDA = {
    'Coser pinzas': (.70, 0, None, []),
    'Poner cremallera': (1.10, 0, None, ['Coser pinzas']),
    'Cerrar costados': (.30, .45, 'costado', ['Poner cremallera']),
    'Montar cinturilla': (.60, .90, 'cintura', ['Cerrar costados']),
    'Hacer dobladillos': (.30, .40, 'bajo', ['Cerrar costados']),
    'Planchar': (.55, 0, None, ['Montar cinturilla', 'Hacer dobladillos']),
    'Revisar': (.40, 0, None, ['Planchar']),
    'Doblar y embolsar': (.45, 0, None, ['Revisar']),
}
# Nivel de automatización: (cuánto tiempo queda, euros al día de máquina)
NIVELES = {'manual': (1, 0), 'semi': (.65, 18), 'auto': (.35, 70)}

def calcula(p, h):
    cost = h['patron']['costuras']
    ops, maquinas = {}, 0
    for nombre, (fijo, por_m, cual, antes) in (FALDA if h['diseno']['prenda'] == 'falda' else CUERPO).items():
        metros = cost.get(cual, 0)/100*(2 if cual in ('hombro', 'costado') else 1)
        if cual == 'costado':
            metros += 2*cost.get('costado_manga', 0)/100
        if cual == 'bajo':
            metros += 2*cost.get('bajo_manga', 0)/100
        factor, euros = NIVELES[p['niveles'].get(nombre, 'manual')]
        maquinas += euros
        ops[nombre] = dict(t=60*(fijo + por_m*metros)*factor, antes=antes)
    # Takt: cada cuántos segundos tiene que salir una prenda
    segundos = p['minutos_turno']*60*p['eficiencia']/100
    takt = segundos/p['demanda_dia']
    # Peso posicional (Helgeson-Birnie): lo que tarda una tarea y todas las que dependen de ella
    def despues(n):
        hijos = {k for k, o in ops.items() if n in o['antes']}
        return hijos.union(*[despues(x) for x in hijos]) if hijos else set()
    for n, o in ops.items():
        o['peso'] = o['t'] + sum(ops[k]['t'] for k in despues(n))
    puestos, hechas = [], set()
    while len(hechas) < len(ops):
        carga, tareas, personas = 0, [], 1
        while True:
            listas = [n for n, o in ops.items() if n not in hechas and all(a in hechas for a in o['antes'])]
            caben = [n for n in listas if carga + ops[n]['t'] <= takt*personas + 1e-9]
            if not caben and not tareas:
                # No cabe en el takt: hacen falta varias personas a la vez
                n = max(listas, key=lambda k: ops[k]['peso'])
                personas = math.ceil(ops[n]['t']/takt)
                caben = [n]
            if not caben:
                break
            n = max(caben, key=lambda k: ops[k]['peso'])
            carga += ops[n]['t']
            tareas.append(n)
            hechas.add(n)
        puestos.append(dict(tareas=tareas, t=[round(ops[k]['t'], 1) for k in tareas], personas=personas, carga=round(carga/personas, 1)))
    personas = sum(q['personas'] for q in puestos)
    ciclo = max(q['carga'] for q in puestos)
    trabajo = sum(o['t'] for o in ops.values())
    uds = int(segundos/ciclo)
    coste = (personas*p['minutos_turno']/60*p['coste_hora'] + maquinas)/p['demanda_dia']
    return dict(puestos=puestos, takt=round(takt, 1), cuello=max(range(len(puestos)), key=lambda i: puestos[i]['carga']),
                ops={n: round(o['t'], 1) for n, o in ops.items()},
                sale=dict(takt=round(takt, 1), ciclo=round(ciclo, 1), personas=personas, trabajo=round(trabajo, 1), uds_dia=uds, demanda_dia=p['demanda_dia'],
                          equilibrado=round(100*trabajo/(personas*ciclo), 1), coste_confeccion=round(coste, 2), coste_hora=p['coste_hora'], minutos_turno=p['minutos_turno'], eficiencia=p['eficiencia']))
