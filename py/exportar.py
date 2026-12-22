# Exportar el patrón a tamaño real: PDF en hojas A4 y DXF para programas de CAD
import math
from shapely.geometry import Polygon, box

PT = 72/2.54   # puntos de PDF por centímetro
ANCHO, ALTO, BORDE, SOLAPE = 21.0, 29.7, 1.0, 1.0

def pdf(piezas, titulo, nombres, textos):
    paginas = []
    uw, uh = ANCHO-2*BORDE, ALTO-2*BORDE-1.5
    for clave, q in piezas.items():
        # Las piezas simétricas se imprimen por la mitad: se cortan con la tela al doblez
        doblez = clave in ('delantero', 'espalda', 'manga')
        pts = list(Polygon(q['contorno']).intersection(box(0, -500, 500, 500)).exterior.coords)[:-1] if doblez else q['contorno']
        xs, ys = zip(*pts)
        x0, y0, w, h = min(xs), min(ys), max(xs)-min(xs), max(ys)-min(ys)
        nc, nf = max(1, math.ceil((w-SOLAPE)/(uw-SOLAPE))), max(1, math.ceil((h-SOLAPE)/(uh-SOLAPE)))
        for f in range(nf):
            for c in range(nc):
                # Cada hoja es una ventana sobre la pieza, con 1 cm de solape para pegar
                dx, dy = x0+c*(uw-SOLAPE), y0+f*(uh-SOLAPE)
                X = lambda x: (x-dx+BORDE)*PT
                Y = lambda y: (ALTO-BORDE-1.5-(y-dy))*PT
                s = f'q {BORDE*PT:.2f} {BORDE*PT:.2f} {uw*PT:.2f} {uh*PT:.2f} re W n 1 w '
                s += f'{X(pts[0][0]):.2f} {Y(pts[0][1]):.2f} m ' + ' '.join(f'{X(x):.2f} {Y(y):.2f} l' for x, y in pts[1:]) + ' s Q '
                s += f'.4 w [3 3] 0 d {BORDE*PT:.2f} {BORDE*PT:.2f} {uw*PT:.2f} {uh*PT:.2f} re S [] 0 d '
                s += f'BT /F1 9 Tf {BORDE*PT:.2f} {(ALTO-1.2)*PT:.2f} Td ({esc(titulo)} - {esc(nombres[clave])} x{q["cantidad"]} - {esc(textos["hoja"])} {f+1}.{c+1} / {nf}.{nc}) Tj ET '
                if doblez and c == 0:
                    s += f'BT /F1 9 Tf 0 1 -1 0 {(BORDE+.5)*PT:.2f} {ALTO/2*PT:.2f} Tm ({esc(textos["doblez"])}) Tj ET '
                # Regla de control: si al imprimir no mide 10 cm, la escala está mal
                rx, ry = (ANCHO-BORDE-10)*PT, (ALTO-1.9)*PT
                s += f'1 w {rx:.2f} {ry:.2f} m {rx+10*PT:.2f} {ry:.2f} l S ' + ''.join(f'{rx+i*PT:.2f} {ry-3:.2f} m {rx+i*PT:.2f} {ry+3:.2f} l S ' for i in range(11))
                s += f'BT /F1 7 Tf {rx:.2f} {ry+6:.2f} Td ({esc(textos["regla"])}) Tj ET'
                paginas.append(s)
    objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']
    hijos = []
    for s in paginas:
        hijos.append(f'{len(objs)+1} 0 R')
        objs.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {ANCHO*PT:.2f} {ALTO*PT:.2f}] /Resources << /Font << /F1 3 0 R >> >> /Contents {len(objs)+2} 0 R >>')
        objs.append(f'<< /Length {len(s.encode("latin-1", "replace"))} >>\nstream\n{s}\nendstream')
    objs[1] = f'<< /Type /Pages /Kids [{" ".join(hijos)}] /Count {len(hijos)} >>'
    sal, pos = b'%PDF-1.4\n', []
    for i, o in enumerate(objs, 1):
        pos.append(len(sal))
        sal += f'{i} 0 obj\n{o}\nendobj\n'.encode('latin-1', 'replace')
    ini = len(sal)
    sal += f'xref\n0 {len(objs)+1}\n0000000000 65535 f \n'.encode() + b''.join(b'%010d 00000 n \n' % x for x in pos)
    return sal + f'trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{ini}\n%%EOF'.encode()

def esc(t):
    return t.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')

def dxf(piezas, nombres):
    # DXF R12: una polilínea cerrada por pieza, en milímetros
    s, x = '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n', 0
    for clave, q in piezas.items():
        xs = [a for a, _ in q['contorno']]
        capa = ''.join(c if c.isascii() and c.isalnum() else '_' for c in nombres[clave]).upper()
        s += f'0\nPOLYLINE\n8\n{capa}\n66\n1\n70\n1\n'
        for a, b in q['contorno']:
            s += f'0\nVERTEX\n8\n{capa}\n10\n{(a-min(xs)+x)*10:.2f}\n20\n{-b*10:.2f}\n'
        s += '0\nSEQEND\n'
        x += max(xs)-min(xs)+5
    return s + '0\nENDSEC\n0\nEOF\n'
