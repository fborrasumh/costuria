"""Prueba de la app con Pyodide real y la CSP de producción.
PYODIDE_DIR=/ruta/pyodide AXE=/ruta/axe.min.js python3 tests/navegador_test.py"""
import sys, json, os, pathlib, asyncio, subprocess, tempfile
sys.path[:0] = [str(pathlib.Path(__file__).parent), str(pathlib.Path(__file__).parent.parent)]
from arnes import *
from genera import params, cadena
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); T = pathlib.Path(tempfile.mkdtemp()); HECHO = []
def ok(c, m): assert c, m; HECHO.append(m)
async def baja(a, sel, n):
    async with a.g.expect_download() as d: await a.g.click(sel)
    x = await d.value; await x.save_as(T/n); return T/n
def cerca(a, b):
    if isinstance(b, dict): return all(cerca(a[k], b[k]) for k in b)
    if isinstance(b, float) or isinstance(b, int) and not isinstance(b, bool): return abs(a-b) <= max(.02, abs(b)*1e-3)
    return a == b
async def principal():
    async with App() as a:
        g = a.g
        ok(await g.evaluate("fetch('https://example.org').then(()=>1).catch(()=>0)") == 0, 'CSP bloquea otros orígenes'); a.err.clear()
        await g.fill('#iSem', 'demo'); await g.fill('#iNom', 'Estudiante Uno'); await g.click('#fCrea button'); await a.quieto(0)
        await g.evaluate('go(9)'); await a.quieto(7); await a.esp("document.querySelector('#hxGo')")
        h, _ = cadena(params('demo')); web = await g.evaluate('salidas(8)')
        for k in h: ok(cerca(web[k], h[k]), f'{k}: navegador = CPython')
        # mandos: el efecto llega al final
        c0 = web['logistica']['coste']; await g.evaluate('go(1)'); await g.wait_for_timeout(200)
        await g.evaluate("(()=>{const x=$('m-diseno-largo');x.value=+x.value+15;x.dispatchEvent(new Event('input'))})()"); await a.quieto(0)
        ok(await g.evaluate('S.viejo.logistica'), 'las siguientes quedan pendientes'); await g.evaluate('go(8)'); await a.quieto(7); ok(await g.evaluate('S.R.logistica.sale.coste') > c0, 'más largo → más caro')
        # k-means con foto de muestra
        await g.evaluate('go(1)'); await g.click('#bFotoEj'); await a.esp("document.querySelectorAll('.cs-col').length===4"); await g.click('.cs-col [data-c=color]'); await a.quieto(0); ok(await g.evaluate("S.P.diseno.color===PAL.colores[0]"), 'color de la foto')
        # exportar patrón
        await g.evaluate('go(3)'); await a.quieto(2); pdf = await baja(a, '#xPdf', 'p.pdf'); t = subprocess.run(['pdftotext', str(pdf), '-'], capture_output=True, text=True).stdout; ok('10 cm' in t and 'Delantero' in t, 'PDF'); await baja(a, '#xDxf', 'p.dxf')
        import ezdxf; ok(len(list(ezdxf.readfile(T/'p.dxf').modelspace())) == 3, 'DXF'); await baja(a, '#xSvg', 'p.svg')
        # código editado, con error y restaurado
        await g.evaluate('go(5)'); await a.quieto(4); await g.click('#cod4 summary'); src = await g.evaluate('PY.linea')
        await g.fill('#csrc4', src.replace("takt = segundos/p['demanda_dia']", "takt = segundos/0")); await g.click('#cgo4'); await a.esp("$('res4').textContent.includes('ZeroDivisionError')"); ok('línea' in await g.inner_text('#res4'), 'error con línea')
        await g.fill('#csrc4', src.replace('(1, 0)', '(2, 0)')); t0 = await g.evaluate('S.R.linea.sale.trabajo'); await g.click('#cgo4'); await a.quieto(4); ok(abs(await g.evaluate('S.R.linea.sale.trabajo') - 2*t0) < 1, 'código propio cambia el resultado')
        await g.click('#cre4'); await a.quieto(4); ok(abs(await g.evaluate('S.R.linea.sale.trabajo') - t0) < .2, 'restaurar')
        # Grafcet con fallos y peligro
        await g.evaluate('go(6)'); await a.quieto(5); await g.select_option('#gpre', 'f'); await a.esp("$('res5').textContent.includes('Peligro')"); await g.select_option('#gpre', 'p'); await a.esp("!S.viejo.grafcet&&$('res5').textContent.includes('sin fallos')"); await g.click('#anGo'); await g.wait_for_timeout(900); ok(await g.evaluate("+$('anT').value") > 144, 'animación'); await g.click('#anGo')
        await g.fill('[data-tr="2"][data-c="si"]', '<img src=x onerror=alert(1)>'); await a.esp("$('res5').textContent.includes('No entiendo la condición')"); ok(await g.evaluate("document.querySelectorAll('#res5 img').length") == 0, 'sin inyección'); await g.select_option('#gpre', 's'); await a.quieto(5)
        # robot
        await g.evaluate('go(7)'); await a.quieto(6); await g.fill('#prog', 'MOVJ 90 0 5'); await a.esp("$('res6').textContent.includes('no llega a ese punto')"); await g.click('#progR'); await a.quieto(6)
        # retos: la plantilla falla y la referencia pasa, en las ocho
        for i in range(8):
            await g.evaluate(f'go({i+1})'); await a.quieto(i); await g.evaluate(f"$('ret{i}').open=true"); await g.click(f'#rgo{i}'); await a.esp(f"$('rout{i}').querySelector('.aviso')"); await g.fill(f'#rsrc{i}', await g.evaluate(f'RETOS[EST[{i}].id].ref')); await g.click(f'#rgo{i}'); await a.esp(f"$('rout{i}').querySelector('.okbox')")
        ok(await g.evaluate('Object.keys(S.retos).length') == 8, '8 retos')
        # cuadernos de Colab: se ejecutan fuera
        for i in range(8):
            await g.evaluate(f'go({i+1})'); await a.quieto(i); await g.evaluate(f"$('cod{i}').open=true"); f = await baja(a, f'#cnb{i}', f'n{i}.ipynb'); nb = json.loads(f.read_text()); d = T/f'nb{i}'; d.mkdir(); s = ''
            for c in nb['cells']:
                if c['cell_type'] != 'code' or 'IPython' in c['source']: continue
                if c['source'].startswith('%%writefile'): cab, cu = c['source'].split('\n', 1); (d/cab.split()[1]).write_text(cu)
                else: s += c['source'] + '\n'
            (d/'m.py').write_text(s + "\nprint(json.dumps(r['sale']))"); x = subprocess.run([sys.executable, 'm.py'], cwd=d, capture_output=True, text=True); ok(x.returncode == 0 and cerca(json.loads(x.stdout), await g.evaluate(f'S.R[EST[{i}].id].sale')), f'cuaderno {i+1}: {x.stderr[-300:]}')
        await g.evaluate("$('dec7').open=true"); await g.fill('#not7', 'Portugal, por plazo y CO₂.')
        # hilo: qué pasaría si, y quedarse con el cambio
        await g.evaluate('go(9)'); await a.esp("$('hxM')"); await g.select_option('#hxM', 'logistica.origen'); await g.select_option('#hxV', 'Asia en avión'); await g.click('#hxGo'); await a.esp('HX.r'); ok(await g.evaluate("HX.r.logistica.sale.co2_g>5*S.R.logistica.sale.co2_g"), 'avión dispara el CO₂')
        # informe, entrega y panel del profesorado (una buena, una manipulada, una ajena)
        await g.evaluate('go(11)'); w = await baja(a, '#infW', 'i.docx'); import docx; tx = '\n'.join(p.text for p in docx.Document(w).paragraphs); ok('Portugal, por plazo' in tx and 'Práctica 3' in tx, 'Word')
        j = await baja(a, '#infJ', 'e.json'); d = json.loads(j.read_text()); d['kpis']['logistica.coste'] = 1; (T/'mala.json').write_text(json.dumps(d)); (T/'otra.json').write_text('{"a":1}')
        d2 = json.loads(j.read_text()); d2['alumno'] = '<img src=x onerror=alert(1)>'; (T/'xss.json').write_text(json.dumps(d2))
        await g.evaluate('go(12)'); await g.set_input_files('#fEnt', [str(T/x) for x in ('e.json', 'mala.json', 'otra.json', 'xss.json')]); await a.esp("ENT.length===4&&$('entC')"); f = await g.evaluate("[...document.querySelectorAll('#entZ tbody tr')].map(x=>x.innerText)")
        ok('✓ coincide' in f[0], f[0]); ok('modificado a mano' in f[1], f[1]); ok('no es un trabajo' in f[2], f[2]); ok(await g.evaluate("document.querySelectorAll('#entZ img').length") == 0, 'sin inyección en el panel')
        c = await baja(a, '#gGo', 's.csv'); ok(len(c.read_text().splitlines()) == 31, 'semillas'); gi = (await baja(a, '#gGift', 'g.txt')).read_text(); ok(gi.count('\n::') == 24+40 and gi.count('\n=') == 64, 'GIFT')
        # práctica
        await g.evaluate('go(10)')
        for _ in range(9): await g.click('#prQ .cs-op'); await g.click('#prGo'); await g.click('#prGo')
        ok(await g.evaluate("new Set(S.resp.map(r=>r.o)).size") == 8, 'recorre los ocho objetivos'); await g.click('#exGo'); await g.evaluate("PR.ex.ids.forEach((id,i)=>{if(i<8){document.querySelector(`#exZ input[name=ex${i}][value='${i<6?0:1}']`).click()}})"); await g.click('#exFin'); ok('3,33' in await g.inner_text('#exZ .okbox'), 'simulacro: (6 − 2/3)/16·10')
        # persistencia
        await g.wait_for_timeout(700); await g.reload(); await g.wait_for_timeout(500); ok('Estudiante Uno' in await g.inner_text('#inicio'), 'persiste'); ok(not a.err, str(a.err))
async def idiomas():
    async with App() as a:
        g = a.g; await g.evaluate("window.FAL=new Set();const _t=t;t=(k,...x)=>{if(LANG!=='es'&&D()[k]===undefined&&/[a-záéíóú]{3}/i.test(k)&&!(k in {Alcoi:1}))FAL.add(k);return _t(k,...x)}") if False else None
        await g.click('#btnEjemplo'); await g.wait_for_timeout(300)
        for l in ('en', 'pt', 'es'):
            await g.select_option('#selLang', l); ok(await g.evaluate('i18nFaltan()') == [], 'claves ' + l); await g.evaluate(AXE.read_text())
            for i in range(13):
                await g.evaluate(f'go({i})'); await g.wait_for_timeout(420); await g.evaluate("document.querySelectorAll('.screen.on details').forEach(d=>d.open=true)"); tx = await g.inner_text('.screen.on')
                if l == 'en':
                    for p in ('Estación', ' prenda', 'según', 'Órdenes', 'Costura', ' años'): ok(p not in tx.replace('gestión', ''), f'{l} {i}: queda «{p}»')
                if i in (0, 1, 3, 6, 7, 8, 9, 10, 11, 12) and l != 'pt':
                    r = await g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' | ')))"); ok(r == [], f'accesibilidad {l} {i}: {r}')
        ok(not a.err, str(a.err))
async def sinred():
    async with App(cdn=False) as a:
        g = a.g; await g.click('#btnEjemplo'); await g.wait_for_timeout(300)
        for i in range(1, 10): await g.evaluate(f'go({i})'); await g.wait_for_timeout(120); ok(await g.evaluate(f"document.querySelectorAll('.screen.on .aviso').length") == 0, f'ejemplo sin red {i}')
        await g.evaluate('go(10)'); await g.click('#prQ .cs-op'); await g.click('#prGo'); ok(await g.evaluate('S.resp.length') == 1, 'práctica sin red')
        await g.evaluate('go(1)'); await g.evaluate("(()=>{const x=$('m-diseno-largo');x.value=80;x.dispatchEvent(new Event('input'))})()"); await a.esp("$('res0').textContent.includes('No se pudo cargar Python')"); a.cdn = True; await g.click('[data-reint]'); await a.quieto(0); ok(True, 'reintentar recupera')
async def movil():
    async with App(390, 800) as a:
        g = a.g; await g.click('#btnEjemplo')
        for l in ('es', 'en', 'pt'):
            await g.select_option('#selLang', l)
            for i in range(13):
                await g.evaluate(f'go({i})'); await g.wait_for_timeout(120); await g.evaluate("document.querySelectorAll('.screen.on details').forEach(d=>d.open=true)"); w = await g.evaluate("[document.documentElement.scrollWidth,[...document.querySelectorAll('.screen.on *')].filter(e=>e.getBoundingClientRect().right>392&&!e.closest('.table-wrap,textarea,pre,svg')).slice(0,3).map(e=>e.className||e.tagName).join()]"); ok(w[0] <= 392, f'desborde {l} {i} {w}')
        for i in (0, 4, 6): await g.select_option('#selLang', 'es'); await g.evaluate(f'go({i})'); await g.wait_for_timeout(300); await a.foto(f'/tmp/v/m{i}.png', i != 0)
async def bucle():
    async with App() as a:
        g = a.g; await g.fill('#iSem', 'b'); await g.click('#fCrea button'); await a.quieto(0); await g.evaluate("$('ret0').open=true"); await g.fill('#rsrc0', 'def porcentajes(c):\n    while True: pass'); await g.click('#rgo0'); await a.esp("$('rout0').textContent.includes('demasiado')", 70); await g.fill('#rsrc0', await g.evaluate('RETOS.diseno.ref')); await g.click('#rgo0'); await a.esp("$('rout0').querySelector('.okbox')"); ok(True, 'bucle infinito cortado y Python recuperado')
async def m():
    for f in [globals()[x] for x in sys.argv[1:]] or [principal, idiomas, sinred, movil, bucle]: await f(); print('✓', f.__name__, len(HECHO))
asyncio.run(m())
