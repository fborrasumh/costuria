/* ══ motor.js — Python real en el navegador (Pyodide en un Web Worker). PY (los .py de cada estación) lo genera genera.py ══ */
const PYO_VERSION = '0.27.7', PYO_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYO_VERSION}/full/`;
const PY_ARNES = String.raw`
import sys, json, types, io, random, traceback

_fuente = {}
def _carga(nombre, src):
    # se reutiliza el mismo módulo para que las demás estaciones vean el código nuevo
    if _fuente.get(nombre) == src: return
    m = sys.modules.get(nombre) or types.ModuleType(nombre)
    limpio = {'__name__': nombre}
    try:
        sys.modules[nombre] = m
        exec(compile(src, nombre + '.py', 'exec'), limpio)
    except BaseException:
        _fuente.pop(nombre, None)
        raise
    m.__dict__.clear(); m.__dict__.update(limpio)
    _fuente[nombre] = src

def _fallo(e, fichero):
    linea = None
    for f in traceback.extract_tb(e.__traceback__):
        if f.filename == fichero: linea = f.lineno
    if isinstance(e, SyntaxError) and e.filename == fichero: linea = e.lineno
    return dict(tipo=type(e).__name__, msg=str(e)[:300], linea=linea)

def corre(txt):
    # ejecuta en orden las estaciones pedidas; cada una recibe la salida («sale») de las anteriores
    q = json.loads(txt); h, r = q['h'], {}
    for n in ['comun', 'patron', 'diseno'] + q['ids']:
        try: _carga(n, q['src'][n])
        except BaseException as e: return json.dumps(dict(r=r, error=dict(id=n, **_fallo(e, n + '.py'))))
    for n in q['ids']:
        try:
            o = sys.modules[n].calcula(q['p'][n], h)
            json.dumps(o)
        except BaseException as e: return json.dumps(dict(r=r, error=dict(id=n, **_fallo(e, n + '.py'))))
        h[n] = o['sale']; r[n] = o
    return json.dumps(dict(r=r))

def paleta(txt):
    q = json.loads(txt)
    for n in ('comun', 'patron', 'diseno'): _carga(n, q['src'][n])
    return json.dumps(sys.modules['diseno'].paleta(q['pix'], q['k']))

def exporta(txt):
    q = json.loads(txt); _carga('exportar', q['src']['exportar']); m = sys.modules['exportar']
    if q['tipo'] == 'dxf': return m.dxf(q['piezas'], q['nombres'])
    import base64
    return base64.b64encode(m.pdf(q['piezas'], q['titulo'], q['nombres'], q['textos'])).decode()

def _igual(a, b):
    if isinstance(b, (list, tuple)): return isinstance(a, (list, tuple)) and len(a) == len(b) and all(_igual(x, y) for x, y in zip(a, b))
    if isinstance(b, bool): return a is b or (type(a).__name__ == 'bool' and bool(a) == b)
    try: return not isinstance(a, bool) and abs(a - b) <= 1e-6*max(1, abs(b))
    except TypeError: return a == b

def reto(txt):
    q = json.loads(txt); buf, so = io.StringIO(), sys.stdout; sys.stdout = buf
    try:
        ns, ref = {}, {}
        exec(q['ref'], ref)
        casos = eval(q['casos'], {'r': random.Random(q['semilla'])})
        try:
            exec(compile(q['src'], 'reto.py', 'exec'), ns)
            f = ns.get(q['f'])
            if not callable(f): return json.dumps(dict(ok=False, falta=True, sal=buf.getvalue()[:2000]))
        except BaseException as e: return json.dumps(dict(ok=False, error=_fallo(e, 'reto.py'), sal=buf.getvalue()[:2000]))
        bien, malo = 0, None
        for c in casos:
            esp = ref[q['f']](*c)
            try: ob = f(*c)
            except BaseException as e: return json.dumps(dict(ok=False, error=_fallo(e, 'reto.py'), caso=repr(c), bien=bien, total=len(casos), sal=buf.getvalue()[:2000]))
            if _igual(ob, esp): bien += 1
            elif malo is None: malo = dict(caso=', '.join(repr(x) for x in c), obtiene=repr(ob)[:200], espera=repr(esp)[:200])
        return json.dumps(dict(ok=bien == len(casos), bien=bien, total=len(casos), malo=malo, sal=buf.getvalue()[:2000]))
    finally: sys.stdout = so
`;
const PY_TRABAJADOR = String.raw`
let py = null; const tengo = new Set();
self.onmessage = async ({data: m}) => {
  try {
    if (m.t === 'init') { importScripts(m.base + 'pyodide.js'); py = await loadPyodide({indexURL: m.base}); await py.loadPackage(['numpy', 'shapely']); await py.runPythonAsync(m.arnes); self.postMessage({t: 'listo'}); return; }
    const f = (m.pk || []).filter(p => !tengo.has(p));
    if (f.length) { self.postMessage({t: 'baja', pk: f}); await py.loadPackage(f); f.forEach(p => tengo.add(p)); }
    py.globals.set('_txt', JSON.stringify(m.q));
    self.postMessage({t: 'hecho', id: m.id, r: m.f ? String(await py.runPythonAsync(m.f + '(_txt)')) : ''});
  } catch (e) { self.postMessage({t: 'error', id: m.id, msg: String(e && e.message || e)}); }
};
`;
let PYW = null, PYLISTO = null, PYN = 0, PYCOLA = Promise.resolve(); const PYESP = new Map(), PYPK = new Set();
let PYESTADO = 'no';   // no · cargando · listo · error  (lo pinta la interfaz)
const pyAvisa = (e, d) => { PYESTADO = e; window.dispatchEvent(new CustomEvent('pyestado', {detail: d})); };
function pyMata() { if (PYW) PYW.terminate(); PYW = null; PYLISTO = null; PYPK.clear(); PYESP.forEach(p => p.ko(new Error('reinicio'))); PYESP.clear(); }
function pyArranca() {
  if (PYLISTO) return PYLISTO;
  pyAvisa('cargando');
  PYLISTO = new Promise((ok, ko) => {
    const w = PYW = new Worker(URL.createObjectURL(new Blob([PY_TRABAJADOR], {type: 'text/javascript'}))), tm = setTimeout(() => ko(new Error('timeout')), 180000);
    w.onmessage = ({data: m}) => {
      if (m.t === 'listo') { clearTimeout(tm); pyAvisa('listo'); ok(); return; }
      if (m.t === 'baja') { pyAvisa('cargando', m.pk); return; }
      const p = PYESP.get(m.id); if (!p) { if (m.t === 'error') { clearTimeout(tm); ko(new Error(m.msg)); } return; }
      PYESP.delete(m.id); if (m.t === 'hecho') p.ok(m.r); else p.ko(new Error(m.msg));
    };
    w.onerror = e => { clearTimeout(tm); ko(new Error(e.message || 'worker')); };
    w.postMessage({t: 'init', base: PYO_BASE, arnes: PY_ARNES});
  });
  PYLISTO.catch(e => { pyMata(); pyAvisa('error', e.message); });
  return PYLISTO;
}
/* llama a una función del arnés. Un bucle infinito del código editado se corta a los 45 s y Python se reinicia */
function pyLlama(f, q, pk = []) {
  const tarea = PYCOLA.then(async () => {
    await pyArranca();
    const manda = (msg, ms) => new Promise((ok, ko) => { const id = ++PYN, tm = setTimeout(() => { PYESP.delete(id); pyMata(); pyAvisa('no'); ko(new Error('timeout')); }, ms); PYESP.set(id, {ok: r => { clearTimeout(tm); ok(r); }, ko: e => { clearTimeout(tm); ko(e); }}); PYW.postMessage({...msg, id}); });
    const nuevos = pk.filter(p => !PYPK.has(p));
    if (nuevos.length) { try { await manda({f: '', q: 0, pk: nuevos}, 240000); } catch (e) { pyAvisa('error', e.message); throw e; } nuevos.forEach(p => PYPK.add(p)); pyAvisa('listo'); }
    const r = await manda({f, q}, 45000);
    return f === 'exporta' ? r : JSON.parse(r);
  });
  PYCOLA = tarea.catch(() => {}); return tarea;
}
const fuentes = codigo => ({...PY, ...(codigo || {})});
async function pyCorre(ids, p, h, codigo) { return pyLlama('corre', {ids, p, h, src: fuentes(codigo)}, ids.includes('logistica') ? ['scikit-learn'] : []); }
