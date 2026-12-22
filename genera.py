#!/usr/bin/env python3
"""Genera src/generado.js: los módulos de py/ y el ejemplo resuelto (semilla «demo»), que se ve sin red y sin esperar a Python.
Uso:  python3 genera.py && python3 build.py     (necesita node, numpy, shapely y scikit-learn)"""
import json, pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(R/'py'))
ORDEN = ['diseno', 'conjunto', 'patron', 'marcada', 'linea', 'grafcet', 'robot', 'logistica']
def params(semilla):
    js = (R/'src'/'datos.js').read_text(encoding='utf-8') + f"\nconsole.log(JSON.stringify(parametrosDe(empresaDe({json.dumps(semilla)}))))"
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
def cadena(P, hasta=None):
    import importlib
    h, r = {}, {}
    for n in ORDEN:
        r[n] = importlib.import_module(n).calcula(P[n], h); h[n] = r[n]['sale']
    return h, r
if __name__ == '__main__':
    py = {f.stem: f.read_text(encoding='utf-8') for f in sorted((R/'py').glob('*.py'))}
    _, r = cadena(params('demo'))
    r['robot']['marcos'] = r['robot']['marcos'][::2]; r['grafcet']['marcos'] = r['grafcet']['marcos'][:600]
    (R/'src'/'generado.js').write_text('/* generado por genera.py: no lo edites */\nconst PY = ' + json.dumps(py, ensure_ascii=False).replace('</script', '<\\/script') + ';\nconst EJ_R = ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print('generado.js', (R/'src'/'generado.js').stat().st_size)
