# Estación 2 · Conjunto de prendas afines, con reglas que se pueden discutir
from comun import hsl_a_hex

# nombre: (categoría, formalidad 0-1, abrigo 0-1)
ARMARIO = {
    'Pantalón recto': ('abajo', .7, .5), 'Vaquero': ('abajo', .3, .5), 'Falda midi': ('abajo', .6, .3), 'Pantalón corto': ('abajo', .1, .0),
    'Camisa': ('arriba', .8, .3), 'Top de tirantes': ('arriba', .3, .0), 'Jersey fino': ('arriba', .5, .7),
    'Americana': ('capa', .9, .5), 'Cazadora': ('capa', .2, .6), 'Gabardina': ('capa', .7, .8), 'Rebeca': ('capa', .4, .4),
    'Zapatillas': ('calzado', .1, .4), 'Botines': ('calzado', .6, .8), 'Zapato de salón': ('calzado', .9, .3), 'Sandalias': ('calzado', .3, .0),
    'Bolso': ('complemento', .6, .4), 'Pañuelo': ('complemento', .7, .5), 'Gorra': ('complemento', .0, .1),
}
# Grados que se giran en el círculo cromático según el esquema elegido
ESQUEMAS = {'complementario': [180], 'analogo': [30, -30], 'triada': [120, -120], 'neutro': []}
NEUTROS = ['#f4f1ea', '#22262b', '#8d9299', '#b08d62', '#33506e']
OCUPA = {'camiseta': 'arriba', 'falda': 'abajo', 'vestido': 'arriba abajo'}

def armonia(tono, tono_base):
    # 1 = giro perfecto a 0, 30, 120 o 180 grados; baja al alejarse
    d = abs((tono - tono_base + 180) % 360 - 180)
    return max(0, 1 - min(abs(d-a) for a in (0, 30, 120, 180))/30)

def calcula(p, h):
    d = h['diseno']
    colores = [(hsl_a_hex((d['tono']+g) % 360, min(d['sat'], .6), .42), (d['tono']+g) % 360) for g in ESQUEMAS[p['esquema']]]
    if not colores or d['sat'] < .1:
        colores = [(c, None) for c in NEUTROS]
    pesos = p['peso_color'], p['peso_formal'], p['peso_clima']
    ranking = []
    for i, (nombre, (cat, formal, abrigo)) in enumerate(ARMARIO.items()):
        if cat in OCUPA[d['prenda']]:
            continue
        color, tono = colores[i % len(colores)]
        # Calzado y capa piden calma: si no es el acento, van en neutro
        if cat in ('calzado', 'capa') and p['esquema'] != 'analogo':
            color, tono = NEUTROS[i % len(NEUTROS)], None
        notas = (.85 if tono is None else armonia(tono, d['tono']), 1-abs(formal-p['formalidad']), 1-abs(abrigo-p['abrigo']))
        total = sum(n*w for n, w in zip(notas, pesos))/(sum(pesos) or 1)
        ranking.append(dict(nombre=nombre, cat=cat, color=color, notas=[round(n, 2) for n in notas], total=round(total, 3)))
    ranking.sort(key=lambda r: -r['total'])
    # Se elige la mejor de cada categoría, sin repetir
    elegidas = []
    for r in ranking:
        if len(elegidas) < p['piezas'] and r['cat'] not in [e['cat'] for e in elegidas]:
            elegidas.append(r)
    media = sum(e['total'] for e in elegidas)/len(elegidas)
    # Supuesto: cada pieza afín suma artículos al pedido
    articulos = 1 + p['venta_cruzada']/100*len(elegidas)
    return dict(ranking=ranking, elegidas=elegidas,
                sale=dict(piezas=[e['nombre'] for e in elegidas], afinidad=round(100*media, 1), articulos_pedido=round(articulos, 2)))
