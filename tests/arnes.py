"""Arnés de navegador: la app servida con su CSP de producción y Pyodide REAL desde una carpeta local.
PYODIDE_DIR=/ruta/pyodide-0.27.7 (descomprimido)"""
import asyncio, os, pathlib, re
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
PYO = pathlib.Path(os.environ.get('PYODIDE_DIR', '/tmp/pyo/x'))
TIPO = {'.js': 'application/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.zip': 'application/zip', '.whl': 'application/zip'}
class App:
    def __init__(s, ancho=1360, alto=900, cdn=True, query=''): s.w, s.h, s.cdn, s.q = ancho, alto, cdn, query; s.err = []; s.pide = []
    async def __aenter__(s):
        s.p = await async_playwright().start(); s.b = await s.p.chromium.launch()
        s.c = await s.b.new_context(viewport=dict(width=s.w, height=s.h), accept_downloads=True); await s.c.route('**/*', s.ruta)
        s.g = await s.c.new_page(); s.g.on('pageerror', lambda e: s.err.append(str(e))); s.g.on('console', lambda m: s.err.append(m.text) if m.type == 'error' and 'fonts' not in m.text and '404' not in m.text and 'ERR_FAILED' not in m.text else None)
        s.g.on('dialog', lambda d: asyncio.ensure_future(d.accept())); await s.g.goto('https://app.test/' + s.q); await s.g.wait_for_timeout(400); return s
    async def __aexit__(s, *a): await s.b.close(); await s.p.stop()
    async def ruta(s, r):
        u = r.request.url
        if u.startswith('https://app.test/'): return await r.fulfill(path=str(R/'index.html'), content_type='text/html')
        if 'pyodide/v0.27.7/full/' in u and s.cdn:
            f = PYO/u.split('/full/')[1]; s.pide.append(f.name)
            if f.exists(): return await r.fulfill(path=str(f), headers={'content-type': TIPO.get(f.suffix, 'application/octet-stream'), 'access-control-allow-origin': '*'})
            s.err.append('falta ' + u)
        if u.startswith(('blob:', 'data:', 'file:')): return await r.continue_()
        await r.abort()
    async def esp(s, js, seg=90):
        for _ in range(seg*5):
            if await s.g.evaluate(js): return
            await s.g.wait_for_timeout(200)
        raise TimeoutError(js + ' · ' + str(s.err) + ' · ' + str(await s.g.evaluate('JSON.stringify(ERR)')))
    async def quieto(s, i): await s.esp(f"!calculando && !S.viejo[EST[{i}].id]")
    async def foto(s, n, full=True): await s.g.screenshot(path=n, full_page=full)
