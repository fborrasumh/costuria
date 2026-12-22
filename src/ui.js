/* ══ ui.js — pantallas de CosturIA. Python calcula y dibuja; aquí solo se recogen mandos y se enseñan resultados. ══ */
const STEPS = [_('Empresa'), ...EST.map(e => e.nom), _('Hilo digital')];
const HUBS = [_('Práctica'), _('Progreso'), _('Profesorado')];
const H_PRAC = STEPS.length, H_PROG = H_PRAC + 1, H_PROF = H_PRAC + 2, H_HILO = STEPS.length - 1;
const NAV = [[_('Empezar'), _('Crea tu empresa o abre el ejemplo resuelto.')], ...EST.map((e, i) => [i < 7 ? _('Siguiente estación') : _('Ver el hilo digital'), _('Mueve un mando y mira qué cambia.')]), [_('Volver al inicio'), _('Cambia una sola cosa y compara.')]];
const RENDER = {0: pintaInicio, [H_HILO]: pintaHilo, [H_PRAC]: pintaPractica, [H_PROG]: pintaProgreso, [H_PROF]: pintaProf};
EST.forEach((e, i) => { RENDER[i + 1] = () => pintaEst(i); });
const GLOS = [
  [_('¿Qué hace?'), _('Te da una microempresa de moda y te hace llevar su prenda por ocho estaciones. La salida de cada una es la entrada de la siguiente.')],
  [_('Semilla'), _('Es la palabra que genera tu empresa. La misma semilla da siempre la misma empresa: así tu profesor puede repetir tus cálculos.')],
  [_('Python en tu navegador'), _('Los cálculos los hace Python con NumPy, Shapely y scikit-learn. La primera vez se descargan unos 20 MB, y unos 30 MB más al usar k-means o la previsión. Después suelen quedar en la caché.')],
  [_('Sin IA generativa'), _('No hay claves ni modelos de lenguaje. La IA que se usa aquí es aprendizaje automático clásico: k-means para agrupar y regresión lineal para prever.')],
  [_('Límites del modelo'), _('Tiempos de costura, precios, tablas de tallas, robots y distancias son valores didácticos. Sirven para comparar decisiones, no para presupuestar una fábrica ni sustituir una evaluación de riesgos.')],
  [_('Privacidad'), _('Tus datos, tu foto y tu código se quedan en este navegador. No hay servidor. Solo sale lo que tú descargas y entregas.')]
];
const AVISO = {   // códigos que devuelve Python → frase
  sin_inicial: _('Falta la etapa inicial.'), repetida: _('Hay dos etapas con el mismo número.'), accion: _('Acción desconocida en la etapa {0}.'), contradice: _('La etapa {0} ordena BAJAR y SUBIR a la vez.'), no_existe: _('La transición {0} apunta a una etapa que no existe.'), condicion: _('No entiendo la condición de la transición {0}. Usa los sensores de la lista, and, or, not y t(4) >= 12.'),
  inalcanzable: _('A la etapa {0} no se llega nunca.'), sin_salida: _('De la etapa {0} no se sale.'), atrapamiento: _('Peligro: la cinta se mueve con la prensa bajada (segundo {0}).'), cruda: _('{0} piezas salen sin prensar lo suficiente.'), quemada: _('{0} piezas salen quemadas.'), nada: _('En dos minutos no sale ninguna pieza: algo se queda bloqueado.'),
  fuera: _('Línea {0}: el robot no llega a ese punto.'), singular: _('Línea {0}: la recta pasa por una zona a la que el robot no llega.'), arrastra: _('Línea {0}: se mueve en horizontal casi tocando la mesa y arrastra la pieza.'), no_coge: _('Línea {0}: la ventosa se enciende lejos de la pieza.'), cae: _('Línea {0}: suelta la pieza fuera de su sitio o desde muy alto.'), orden: _('Línea {0}: no entiendo la orden.')};
const FALLA_ROBOT = {carga: _('no puede con la masa'), alcance: _('no llega'), ciclo: _('demasiado lento'), personas: _('no es colaborativo'), giro: _('no inclina la pieza')};
const NOMBRE_PIEZA = {delantero: _('Delantero'), espalda: _('Espalda'), manga: _('Manga'), tira: _('Tira del cuello'), cinturilla: _('Cinturilla')};
const COSTURA = {cuello: _('Cuello'), sisa: _('Sisa'), hombro: _('Hombro'), costado: _('Costado'), bajo: _('Bajo'), copa: _('Copa de la manga'), costado_manga: _('Costado de la manga'), bajo_manga: _('Bajo de la manga'), cintura: _('Cintura')};
[_('Pantalón recto'), _('Vaquero'), _('Falda midi'), _('Pantalón corto'), _('Camisa'), _('Top de tirantes'), _('Jersey fino'), _('Americana'), _('Cazadora'), _('Gabardina'), _('Rebeca'), _('Zapatillas'), _('Botines'), _('Zapato de salón'), _('Sandalias'), _('Bolso'), _('Pañuelo'), _('Gorra'), _('abajo'), _('arriba'), _('capa'), _('calzado'), _('complemento'),
  _('Unir hombros'), _('Montar cuello'), _('Montar mangas'), _('Cerrar costados'), _('Hacer dobladillos'), _('Planchar'), _('Revisar'), _('Doblar y embolsar'), _('Coser pinzas'), _('Poner cremallera'), _('Montar cinturilla'), _('Cartesiano'), _('Articulado de 6 ejes'), _('Cobot de 6 ejes')];
const ICONO = {Pantalón: 'M18 6h24l3 48H33l-3-32-3 32H15z', Vaquero: 'M18 6h24l3 48H33l-3-32-3 32H15z', Falda: 'M20 8h20l9 42H11z', corto: 'M17 14h26l3 28H32l-2-12-2 12H14z', Camisa: 'M22 8l8 6 8-6 14 9-5 11-5-2v26H18V26l-5 2-5-11zM30 14v38', Top: 'M22 8c0 8 16 8 16 0h4c0 8 2 12 5 14l-2 28H15l-2-28c3-2 5-6 5-14z', Jersey: 'M22 9c4 5 12 5 16 0l13 8 3 30h-8l-2-20v24H16V27l-2 20H6l3-30z', Americana: 'M21 7l9 18 9-18 11 7 4 34h-8l-2-22v28H16V26l-2 22H6l4-34zM30 25v29', Cazadora: 'M21 9l9 5 9-5 11 7 4 28h-8l-2-16v18H16V28l-2 16H6l4-28zM30 14v32', Gabardina: 'M21 5l9 12 9-12 11 7 3 30h-7l-2-18v32H16V24l-2 18H7l3-30zM30 17v39M16 32h28', Rebeca: 'M21 8l9 20 9-20 12 8 3 32h-8l-2-20v24H16V28l-2 20H6l3-32zM30 28v24', Zapatillas: 'M8 26c6 3 12 1 15-3l12 9 15 4c3 1 3 6 3 9H8z', Botines: 'M16 8h17v22l15 7c3 2 4 6 4 10H16z', Zapato: 'M8 16c8 14 20 20 32 22l12 5v4H34c-10 0-18-8-22-14v16H9z', Sandalias: 'M8 44h44v-4H8zM14 40c2-12 10-14 16-14s12 6 14 14M22 28l14 12', Bolso: 'M12 24h36l4 28H8zM20 24c0-18 20-18 20 0', Pañuelo: 'M10 14h40L30 50z', Gorra: 'M10 36c0-24 34-24 34 0l12 6c-14 3-32 3-46-2z'};
const iconoPrenda = (n, c) => { const k = Object.keys(ICONO).find(x => n.includes('corto') ? x === 'corto' : n.startsWith(x)); return `<svg viewBox="0 0 60 60" role="img" aria-label="${esc(t(n))}"><path d="${ICONO[k] || ICONO.Camisa}" fill="${esc(c)}" stroke="#0F2237" stroke-width="1.6" stroke-linejoin="round"/></svg>`; };

/* ── estado ── */
const nuevo = (semilla, alumno = '') => { const e = empresaDe(semilla); return {v: VERSION, alumno, empresa: e, P: parametrosDe(e), R: {}, viejo: Object.fromEntries(EST.map(x => [x.id, true])), codigo: {}, retos: {}, retoSrc: {}, notas: {}, resp: [], ejemplo: false}; };
let S = {};
const hay = () => !!S.empresa;
const num = (x, d = 1) => x === null || x === undefined ? '—' : (+x).toLocaleString(locale(), {minimumFractionDigits: 0, maximumFractionDigits: d});
const eur = x => x === null || x === undefined ? '—' : (+x).toLocaleString(locale(), {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' €';
/* el SVG viene de Python (quizá de código editado): se traducen las marcas {{…}} y se quita todo lo que no sea dibujo */
function svgSeguro(s, alt = '') {
  if (!s) return '';
  const d = new DOMParser().parseFromString(String(s).replace(/\{\{(\w+)\}\}/g, (m, k) => esc(t(NOMBRE_PIEZA[k] || k))), 'image/svg+xml'), r = d.documentElement;
  if (r.nodeName !== 'svg' || d.querySelector('parsererror')) return '';
  const bien = ['svg', 'g', 'path', 'rect', 'circle', 'line', 'text', 'defs', 'pattern', 'title', 'polyline', 'polygon', 'ellipse'];
  [...r.querySelectorAll('*')].forEach(n => { if (!bien.includes(n.nodeName)) n.remove(); });
  [r, ...r.querySelectorAll('*')].forEach(n => [...n.attributes].forEach(a => { if (/^on|href|style/i.test(a.name) || (/url\(/i.test(a.value) && !/^url\(#\w+\)$/.test(a.value))) n.removeAttribute(a.name); }));
  r.setAttribute('role', 'img'); if (alt) r.setAttribute('aria-label', alt);
  return new XMLSerializer().serializeToString(r);
}

/* ── cálculo encadenado: tocar una estación deja «viejas» a las siguientes; se recalculan al entrar en ellas ── */
const salidas = hasta => Object.fromEntries(EST.slice(0, hasta).filter(e => S.R[e.id]).map(e => [e.id, S.R[e.id].sale]));
function envejece(i) { EST.slice(i).forEach(e => { S.viejo[e.id] = true; }); }
let calculando = null, ERR = null;
async function asegura(hasta) {   // recalcula lo que esté viejo hasta la estación «hasta» (incluida)
  if (calculando) { await calculando.catch(() => {}); }
  const i0 = EST.findIndex((e, i) => i <= hasta && (S.viejo[e.id] || !S.R[e.id])); if (i0 < 0) return true;
  const ids = EST.slice(i0, hasta + 1).map(e => e.id), foto = JSON.stringify(S.P);
  calculando = (async () => {
    const o = await pyCorre(ids, S.P, salidas(i0), S.codigo); ERR = o.error || null;
    ids.forEach(id => { if (o.r[id]) { S.R[id] = o.r[id]; if (foto === JSON.stringify(S.P)) S.viejo[id] = false; } });
    guarda();
  })();
  try { await calculando; } finally { calculando = null; }
  return !ERR;
}
let _rt; const REPITE = {n: 0};
function recalcula(i, ms = 250) {   // tras mover un mando
  envejece(i); S.ejemplo = false; guarda(); clearTimeout(_rt); const yo = ++REPITE.n;
  _rt = setTimeout(async () => { ocupado(i, true); try { await asegura(i); } catch (e) { ERR = {id: 'py', msg: e.message}; } if (yo === REPITE.n && step === i + 1) { ocupado(i, false); pintaRes(i); } }, ms);
}
function ocupado(i, si) { const c = $('res' + i); if (c) c.classList.toggle('ocupado', si); estadoPy(); }
function estadoPy(pk) {
  const m = {no: [_('Python se cargará cuando haga falta'), ''], cargando: [_('Cargando Python…'), 'aviso'], listo: [_('Python listo'), 'ok'], error: [_('No se pudo cargar Python'), 'error']}[PYESTADO];
  $$('.pyest').forEach(x => { x.className = 'pyest fa-chip ' + (calculando && PYESTADO === 'listo' ? 'aviso' : m[1]); x.textContent = calculando && PYESTADO === 'listo' ? t('Calculando…') : t(m[0]) + (pk && PYESTADO === 'cargando' ? ` (${pk.join(', ')})` : ''); });
}
window.addEventListener('pyestado', e => estadoPy(Array.isArray(e.detail) ? e.detail : null));
const errHtml = e => { if (!e) return ''; if (e.id === 'py') return `<div class="aviso">${esc(/timeout/.test(e.msg) ? t('El cálculo ha tardado demasiado y se ha parado. ¿Hay un bucle que no termina?') : t('No se pudo cargar Python. Comprueba la conexión: la primera vez hace falta internet, y algunas redes bloquean cdn.jsdelivr.net.'))} <button class="btn btn-ghost btn-sm" type="button" data-reint>${esc(t('Reintentar'))}</button></div>`;
  return `<div class="aviso"><b>${esc(t('Python se ha parado en {0}.py', e.id))}${e.linea ? ', ' + esc(t('línea {0}', e.linea)) : ''}</b><br><code>${esc(e.tipo)}: ${esc(e.msg)}</code></div>`; };

/* ── inicio ── */
function pintaInicio() {
  const c = $('inicio'), e = S.empresa;
  c.innerHTML = `<div class="cs-2"><div class="card"><h2 class="cs-h">${esc(e ? t('Tu empresa') : t('Crea tu empresa'))}</h2>
    ${e ? fichaEmpresa() + `<div class="actions"><button class="btn btn-primary" id="bSigue" type="button">${ico('play')}${esc(t('Seguir trabajando'))}</button><button class="btn btn-ghost" id="bOtra" type="button">${esc(t('Empezar con otra semilla'))}</button></div>` : formEmpresa()}</div>
    <div class="card"><h2 class="cs-h">${esc(t('Además'))}</h2><div class="cs-hubs">${[[H_PRAC, 'quiz', _('Práctica'), _('Preguntas tipo test que eligen el objetivo que más te conviene.')], [H_PROG, 'chart2', _('Progreso'), _('Lo que dominas, tus decisiones y el informe de prácticas en Word.')], [H_PROF, 'users', _('Profesorado'), _('Semillas para el grupo, comprobación de entregas y banco para Moodle.')]].map(([h, ic, a, b]) => `<button type="button" class="cs-hub" data-ir="${h}"><span class="ic">${ico(ic)}</span><span><b>${esc(t(a))}</b><small>${esc(t(b))}</small></span></button>`).join('')}</div>
    <div class="actions"><label class="btn btn-ghost btn-sm" for="fAbre">${ico('upload')}${esc(t('Abrir un trabajo guardado'))}</label><input type="file" id="fAbre" accept=".json" class="cs-oculto"></div></div></div>
    <h2 class="sec-title">${esc(t('Ocho estaciones, una sola prenda'))}</h2><div class="cs-ruta">${EST.map((x, i) => `<button type="button" class="cs-par" style="--c:${x.c}" data-ir="${i + 1}"><span class="ic">${ico(x.ico)}</span><b>${i + 1}. ${esc(t(x.nom))}</b><small>${x.u}${S.R?.[x.id] && !S.viejo[x.id] ? ' · ✓' : ''}</small></button>`).join('')}</div>`;
  if ($('fCrea')) $('fCrea').onsubmit = ev => { ev.preventDefault(); crea($('iSem').value, $('iNom').value); };
  if ($('bSigue')) $('bSigue').onclick = () => go(Math.max(1, EST.findIndex(x => S.viejo[x.id]) + 1));
  if ($('bOtra')) $('bOtra').onclick = () => { if (S.ejemplo || confirm(t('Se borrará el trabajo de este navegador. ¿Lo has descargado?'))) { S = {}; guarda(); pintaInicio(); } };
  $('fAbre').onchange = async ev => { try { abre(JSON.parse(await ev.target.files[0].text())); } catch (e2) { toast(t('Este fichero no es un trabajo de CosturIA')); } };
  $$('#inicio [data-ir]').forEach(b => b.onclick = () => { const k = +b.dataset.ir; if (k < STEPS.length && !hay()) return toast(t('Primero crea tu empresa o abre el ejemplo.')); go(k); });
}
const formEmpresa = () => `<form id="fCrea"><div class="field"><label for="iSem">${esc(t('Semilla'))}</label><input type="text" id="iSem" maxlength="40" value="${esc(new URLSearchParams(location.search).get('semilla') || '')}" placeholder="${esc(t('La que te dé tu profesor, o una palabra tuya'))}"></div><div class="field"><label for="iNom">${esc(t('Nombre o seudónimo (opcional)'))}</label><input type="text" id="iNom" maxlength="60" autocomplete="off"></div><button class="btn btn-primary" type="submit">${ico('plus')}${esc(t('Crear mi empresa'))}</button></form>`;
const fichaEmpresa = () => { const e = S.empresa; return `<p class="cs-emp"><b>${esc(e.nombre)}</b>${S.alumno ? ' · ' + esc(S.alumno) : ''}</p><dl class="cs-dl"><dt>${esc(t('Prenda de partida'))}</dt><dd>${esc(t(PRENDAS[e.prenda]))}</dd><dt>${esc(t('Tejido'))}</dt><dd>${esc(t(e.tejido))}, ${e.gramaje} g/m²</dd><dt>${esc(t('Ventas al año'))}</dt><dd>${nf(e.demanda_anual)}</dd><dt>${esc(t('Precio sin IVA'))}</dt><dd>${eur(e.precio)}</dd><dt>${esc(t('Semilla'))}</dt><dd><code>${esc(e.semilla)}</code></dd></dl>`; };
function crea(sem, alumno) { sem = String(sem || '').trim(); if (!sem) return toast(t('Escribe una semilla: cualquier palabra sirve.')); S = nuevo(sem, String(alumno || '').trim()); guarda(); pyArranca().catch(() => {}); go(1); }
function ejemplo() { S = nuevo('demo', ''); S.R = JSON.parse(JSON.stringify(EJ_R)); EST.forEach(e => { S.viejo[e.id] = false; }); S.ejemplo = true; guarda(); go(1); toast(t('Ejemplo resuelto. En cuanto muevas un mando se cargará Python.')); }
$('btnStart').onclick = () => { if (hay()) go(Math.max(1, EST.findIndex(x => S.viejo[x.id]) + 1)); else $('iSem').focus(); };
$('btnEjemplo').onclick = () => { if (!hay() || S.ejemplo || confirm(t('Se borrará el trabajo de este navegador. ¿Lo has descargado?'))) ejemplo(); };
const CAN_NEXT = i => i > 0 || hay() ? true : t('Primero crea tu empresa o abre el ejemplo.');

/* ── estación: cabecera, resultado, mandos y cuatro desplegables ── */
const acc = (id, ic, tit, sub, dentro, open) => `<details class="acc" id="${id}"${open ? ' open' : ''}><summary><span class="ai">${ico(ic)}</span><span><b>${esc(tit)}</b><small>${esc(sub)}</small></span><span class="chev">${ico('down')}</span></summary><div class="inner">${dentro}</div></details>`;
const ABIERTOS = {};
function pintaEst(i) {
  if (!hay()) return go(0);
  paraAnim(); const e = EST[i], c = $('s' + (i + 1)), rt = RETOS[e.id];
  EST.forEach((x, j) => { const o = $('s' + (j + 1)); if (o.innerHTML) ABIERTOS[j] = [...o.querySelectorAll('details[open]')].map(d => d.id); if (j !== i) o.innerHTML = ''; });   // una sola estación en la página: los id no se repiten
  const abiertos = ABIERTOS[i] || [];
  c.innerHTML = `<header class="sh" style="--c:${e.c}"><div class="sh-ico">${ico(e.ico)}</div><div><p class="sh-step">${esc(t('Estación {0} de 8', i + 1))} · ${e.u} · ${esc(S.empresa.nombre)}</p><h2>${esc(t(e.tit))}</h2><p class="sh-lede">${esc(t(e.lede))}</p></div></header>
    <div class="cs-est"><div id="res${i}" class="cs-res" aria-live="off"></div><div class="card cs-man"><h3>${esc(t('Mandos'))} <span class="pyest fa-chip"></span></h3><div id="man${i}"></div></div></div>
    ${acc('teo' + i, 'book', t('Lo esencial'), t('Tres ideas para entender lo que ves'), `<div class="cs-teo">${e.teo.map(([a, b]) => `<div><b>${esc(t(a))}</b><p>${esc(t(b))}</p></div>`).join('')}</div>${e.gen ? `<p class="cs-gen">${ico('sparkles')} <span><a href="${e.gen[1]}" target="_blank" rel="noopener">${e.gen[0]}</a>, ${esc(t('de Rafael Puerto'))}. ${esc(t(e.gen[2]))} ${esc(t('Necesita claves de pago propias.'))}</span></p>` : ''}`)}
    ${acc('cod' + i, 'form', t('Código Python'), t('Léelo, cámbialo y ejecútalo: {0}.py', e.id), codigoHtml(i))}
    ${acc('ret' + i, 'target', t('Reto') + (S.retos[e.id] ? ' ✓' : ''), t('Una función corta que se corrige sola'), `<p>${esc(t(rt.e))}</p><label class="cs-solo" for="rsrc${i}">${esc(t('Tu función'))}</label><textarea class="cs-code" id="rsrc${i}" rows="7" spellcheck="false">${esc(S.retoSrc[e.id] || rt.p)}</textarea><div class="actions"><button class="btn btn-primary btn-sm" type="button" id="rgo${i}">${ico('check')}${esc(t('Comprobar'))}</button><button class="btn btn-ghost btn-sm" type="button" id="rpi${i}">${ico('bulb')}${esc(t('Pista'))}</button></div><div id="rout${i}" role="status"></div>`)}
    ${acc('dec' + i, 'pencil', t('Mi decisión'), t('Irá al informe de la práctica {0}', e.prac), `<label for="not${i}">${esc(t(e.dec))}</label><textarea id="not${i}" rows="4">${esc(S.notas[e.id] || '')}</textarea><div class="actions"><button class="btn btn-ghost btn-sm" type="button" data-prac="${e.obj[0]}">${ico('quiz')}${esc(t('Practicar este tema'))}</button></div>`)}`;
  abiertos.forEach(id => { if ($(id)) $(id).open = true; });
  pintaMandos(i); pintaRes(i); estadoPy();
  $('not' + i).oninput = ev => { S.notas[e.id] = ev.target.value; guarda(); };
  c.querySelector('[data-prac]').onclick = ev => { PR.foco = ev.currentTarget.dataset.prac; PR.p = null; go(H_PRAC); };
  enlazaCodigo(i); enlazaReto(i);
  if (S.viejo[e.id] || !S.R[e.id]) recalcula2(i);
}
async function recalcula2(i) { const yo = ++REPITE.n; ocupado(i, true); const pr = asegura(i); estadoPy(); try { await pr; } catch (e) { ERR = {id: 'py', msg: e.message}; } if (yo === REPITE.n && step === i + 1) { ocupado(i, false); pintaRes(i); } }

/* mandos genéricos */
function pintaMandos(i) {
  const e = EST[i], p = S.P[e.id], z = $('man' + i);
  z.innerHTML = e.m.filter(m => !m[4] || m[4](S.P)).map(([k, et, tp, o]) => {
    const id = `m-${e.id}-${k}`, v = p[k];
    if (tp === 'r') return `<div class="cs-m"><label for="${id}">${esc(t(et))}</label><output id="${id}-o">${num(v, 2)}${o[3] ? ' ' + o[3] : ''}</output><input type="range" id="${id}" data-k="${k}" min="${o[0]}" max="${o[1]}" step="${o[2]}" value="${v}"></div>`;
    if (tp === 's') return `<div class="cs-m"><label for="${id}">${esc(t(et))}</label><select id="${id}" data-k="${k}">${o.map(([a, b]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${esc(t(b))}</option>`).join('')}</select></div>`;
    if (tp === 'c') return `<div class="cs-m"><label for="${id}">${esc(t(et))}</label><input type="color" id="${id}" data-k="${k}" value="${esc(v)}"></div>`;
    if (tp === 'b') return `<label class="fa-chk cs-m"><input type="checkbox" id="${id}" data-k="${k}"${v ? ' checked' : ''}> ${esc(t(et))}</label>`;
    if (tp === 'tallas') return `<fieldset class="cs-m"><legend>${esc(t(et))}</legend><div class="cs-tallas">${Object.keys(v).map(x => `<label>${x}<input type="number" min="0" max="4" value="${v[x]}" data-talla="${x}"></label>`).join('')}</div></fieldset>`;
    if (tp === 'tiendas') return `<fieldset class="cs-m"><legend>${esc(t(et))}</legend><div class="cs-ciu">${CIUDADES.map(x => `<label class="fa-chk"><input type="checkbox" data-ciu="${x}"${v.includes(x) ? ' checked' : ''}> ${x}</label>`).join('')}</div></fieldset>`;
    if (tp === 'niveles') return `<fieldset class="cs-m"><legend>${esc(t(et))}</legend><div id="nivs"></div></fieldset>`;
    if (tp === 'grafcet') return `<div id="gedit"></div>`;
    if (tp === 'programa') return `<div class="cs-m"><label for="prog">${esc(t('Programa del robot'))}</label><textarea class="cs-code" id="prog" rows="11" spellcheck="false">${esc(v)}</textarea><p class="help">${esc(t('Órdenes: MOVJ x y z, MOVL x y z, VACIO ON, VACIO OFF, ESPERA s. Medidas en cm. Recoge en (45, -20) y deja en (25, 45).'))}</p><button class="btn btn-ghost btn-sm" type="button" id="progR">${esc(t('Restaurar el programa'))}</button></div>`;
    return '';
  }).join('');
  z.querySelectorAll('[data-k]').forEach(x => { const ev = x.type === 'range' || x.type === 'color' ? 'input' : 'change'; x.addEventListener(ev, () => {
    const k = x.dataset.k, def = e.m.find(m => m[0] === k); p[k] = x.type === 'checkbox' ? x.checked : x.type === 'range' ? +x.value : def[2] === 's' && !isNaN(x.value) ? +x.value : x.value;
    if (x.type === 'range') $(x.id + '-o').textContent = num(p[k], 2) + (def[3][3] ? ' ' + def[3][3] : '');
    if (k === 'prenda') { const n = {camiseta: [66, 10, 0, 20], falda: [62, 4, 30, 0], vestido: [98, 10, 40, 20]}[p.prenda]; [p.largo, p.holgura, p.vuelo, p.manga] = n; }
    if (k === 'prenda' || k === 'motivo') { pintaMandos(i); $(x.id).focus(); }
    recalcula(i); }); });
  z.querySelectorAll('[data-talla]').forEach(x => x.onchange = () => { p.tallas[x.dataset.talla] = Math.max(0, Math.min(4, Math.round(+x.value || 0))); if (!Object.values(p.tallas).some(n => n)) p.tallas[38] = 1; pintaMandos(i); recalcula(i); });
  z.querySelectorAll('[data-ciu]').forEach(x => x.onchange = () => { const s = new Set(p.tiendas); x.checked ? s.add(x.dataset.ciu) : s.delete(x.dataset.ciu); if (!s.size) { x.checked = true; return toast(t('Deja al menos una tienda.')); } p.tiendas = [...s]; recalcula(i); });
  if ($('prog')) { $('prog').oninput = ev => { p.programa = ev.target.value; recalcula(i, 700); }; $('progR').onclick = () => { p.programa = programaDe(p.recoge, p.deja); pintaMandos(i); recalcula(i); }; }
  if (e.id === 'diseno') mandoFoto(z); if (e.id === 'grafcet') editaGrafcet(); if (e.id === 'linea') pintaNiveles();
}
function pintaNiveles() { const z = $('nivs'); if (!z || !S.R.linea) return; const N = S.P.linea.niveles;
  z.innerHTML = Object.entries(S.R.linea.ops).map(([o, s]) => `<div class="cs-niv"><label for="nv-${slug(o)}">${esc(t(o))}</label><span>${num(s)} s</span><select id="nv-${slug(o)}" data-op="${esc(o)}">${[['manual', _('Manual')], ['semi', _('Semiautomático')], ['auto', _('Automático')]].map(([a, b]) => `<option value="${a}"${(N[o] || 'manual') === a ? ' selected' : ''}>${esc(t(b))}</option>`).join('')}</select></div>`).join('');
  z.querySelectorAll('select').forEach(x => x.onchange = () => { N[x.dataset.op] = x.value; recalcula(IDX.linea); }); }

/* foto → k-means */
let FOTO = null, PAL = null;
function mandoFoto(z) {
  z.insertAdjacentHTML('beforeend', `<div class="cs-foto"><h4>${esc(t('Saca la paleta de una foto'))}</h4><p class="help">${esc(t('La foto no sale de tu navegador. Python agrupa sus píxeles con k-means.'))}</p><div class="actions"><label class="btn btn-ghost btn-sm" for="fFoto">${ico('upload')}${esc(t('Elegir foto'))}</label><input type="file" id="fFoto" accept="image/*" class="cs-oculto"><button class="btn btn-ghost btn-sm" type="button" id="bFotoEj">${esc(t('Usar una de muestra'))}</button></div><div class="cs-m"><label for="kpal">${esc(t('Número de colores (k)'))}</label><output id="kpal-o">4</output><input type="range" id="kpal" min="2" max="7" value="4"></div><div id="pal" role="status"></div></div>`);
  $('fFoto').onchange = async ev => { try { const b = await createImageBitmap(ev.target.files[0]); pixeles(b, b.width, b.height); } catch { toast(t('No se pudo leer esa imagen')); } };
  $('bFotoEj').onclick = () => { const c = document.createElement('canvas'); c.width = 96; c.height = 72; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#e9a15b'); gr.addColorStop(1, '#f4d8b0'); g.fillStyle = gr; g.fillRect(0, 0, 96, 44); g.fillStyle = '#2b6777'; g.fillRect(0, 40, 96, 18); g.fillStyle = '#c8b08a'; g.fillRect(0, 56, 96, 16); g.fillStyle = '#c8452f'; g.beginPath(); g.arc(70, 24, 9, 0, 7); g.fill(); g.fillStyle = '#1f3b2d'; g.fillRect(12, 18, 5, 40); g.beginPath(); g.arc(14, 18, 13, 0, 7); g.fill(); pixeles(c, 96, 72); };
  $('kpal').oninput = () => { $('kpal-o').textContent = $('kpal').value; clearTimeout(mandoFoto.t); mandoFoto.t = setTimeout(calculaPaleta, 300); };
  if (PAL) pintaPaleta();
}
function pixeles(img, w, h) { const e = Math.min(1, 64 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * e)); c.height = Math.max(1, Math.round(h * e)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data, px = []; for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]); FOTO = {px, mini: c.toDataURL()}; calculaPaleta(); }
async function calculaPaleta() { if (!FOTO) return; if ($('pal')) $('pal').innerHTML = `<p class="help"><span class="spin"></span> ${esc(t('Agrupando {0} píxeles…', nf(FOTO.px.length)))}</p>`; try { PAL = await pyLlama('paleta', {pix: FOTO.px, k: +($('kpal')?.value || 4), src: fuentes(S.codigo)}, ['scikit-learn']); pintaPaleta(); } catch (e) { if ($('pal')) { $('pal').innerHTML = errHtml({id: 'py', msg: e.message}); } } }
function pintaPaleta() { const z = $('pal'); if (!z) return; z.innerHTML = `<div class="cs-pal"><img src="${FOTO.mini}" alt="${esc(t('Foto reducida que ha visto Python'))}"><div>${PAL.colores.map((c, i) => `<div class="cs-col"><span style="background:${esc(c)}"></span><code>${esc(c)}</code><small>${num(PAL.peso[i])} %</small><button type="button" class="btn btn-ghost btn-sm" data-c="color" data-v="${esc(c)}">${esc(t('Principal'))}</button><button type="button" class="btn btn-ghost btn-sm" data-c="color2" data-v="${esc(c)}">${esc(t('Secundario'))}</button></div>`).join('')}</div></div><p class="help">${esc(t('Distancia media al color de su grupo (inercia): {0}. Sube k y verás cómo baja.', num(PAL.inercia)))}</p>`;
  z.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.P.diseno[b.dataset.c] = b.dataset.v; $('m-diseno-' + b.dataset.c).value = b.dataset.v; recalcula(0, 0); }); }

/* editor de Grafcet: tabla de etapas y tabla de transiciones */
function editaGrafcet() {
  const g = S.P.grafcet.grafcet, z = $('gedit'), ACC = ['CARGAR', 'CINTA', 'BAJAR', 'SUBIR', 'CALOR'], sp = S.P.grafcet.t_prensa;
  z.innerHTML = `<div class="cs-m"><label for="gpre">${esc(t('Partir de un Grafcet'))}</label><select id="gpre"><option value="">${esc(t('Elige…'))}</option><option value="s">${esc(t('En serie, correcto'))}</option><option value="f">${esc(t('Con tres fallos, para reparar'))}</option><option value="p">${esc(t('Con ramas en paralelo'))}</option></select></div>
    <h4>${esc(t('Etapas'))}</h4><div class="cs-get">${g.etapas.map((e, i) => `<div class="cs-ge"><label><input type="radio" name="gini" data-ini="${i}"${e.inicial ? ' checked' : ''} aria-label="${esc(t('Etapa inicial: {0}', e.n))}"> <b>${e.n}</b></label><span>${ACC.map(a => `<button type="button" class="cs-ac" aria-pressed="${e.acciones.includes(a)}" data-et="${i}" data-ac="${a}">${a}</button>`).join('')}</span><button type="button" class="iconbtn" data-qe="${i}" aria-label="${esc(t('Quitar la etapa {0}', e.n))}">${ico('x')}</button></div>`).join('')}</div><button type="button" class="btn btn-ghost btn-sm" id="gmase">${ico('plus')}${esc(t('Etapa'))}</button>
    <h4>${esc(t('Transiciones'))}</h4><div class="cs-gtr"><div class="cs-gt cab"><span>${esc(t('De'))}</span><span>${esc(t('Condición'))}</span><span>${esc(t('A'))}</span><span></span></div>${g.transiciones.map((x, i) => `<div class="cs-gt"><input type="text" value="${x.de.join(', ')}" data-tr="${i}" data-c="de" aria-label="${esc(t('Transición {0}, desde', i + 1))}"><input type="text" value="${esc(x.si)}" data-tr="${i}" data-c="si" aria-label="${esc(t('Transición {0}, condición', i + 1))}" spellcheck="false"><input type="text" value="${x.a.join(', ')}" data-tr="${i}" data-c="a" aria-label="${esc(t('Transición {0}, hasta', i + 1))}"><button type="button" class="iconbtn" data-qt="${i}" aria-label="${esc(t('Quitar la transición {0}', i + 1))}">${ico('x')}</button></div>`).join('')}</div><button type="button" class="btn btn-ghost btn-sm" id="gmast">${ico('plus')}${esc(t('Transición'))}</button>
    <p class="help">${esc(t('Sensores: marcha, cargada, pieza, arriba, abajo, caliente. Tiempo de una etapa: t(4) >= 12. Para abrir o reunir ramas escribe varias etapas separadas por comas.'))}</p>`;
  const ya = (re = true) => { if (re) editaGrafcet(); recalcula(IDX.grafcet, re ? 0 : 600); };
  $('gpre').onchange = ev => { const v = ev.target.value; if (!v) return; S.P.grafcet.grafcet = v === 's' ? grafcetSerie(sp) : v === 'f' ? grafcetConFallos(sp) : grafcetParalelo(sp); ya(); };
  z.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const a = g.etapas[+b.dataset.et].acciones, k = a.indexOf(b.dataset.ac); k < 0 ? a.push(b.dataset.ac) : a.splice(k, 1); b.setAttribute('aria-pressed', k < 0); ya(false); });
  z.querySelectorAll('[data-ini]').forEach(b => b.onchange = () => { g.etapas.forEach((e, i) => { e.inicial = i === +b.dataset.ini; }); ya(false); });
  z.querySelectorAll('[data-qe]').forEach(b => b.onclick = () => { if (g.etapas.length > 1) g.etapas.splice(+b.dataset.qe, 1); ya(); });
  z.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { g.transiciones.splice(+b.dataset.qt, 1); ya(); });
  z.querySelectorAll('[data-tr]').forEach(x => x.oninput = () => { const r = g.transiciones[+x.dataset.tr], c = x.dataset.c; r[c] = c === 'si' ? x.value : (x.value.match(/\d+/g) || []).map(Number); ya(false); });
  $('gmase').onclick = () => { g.etapas.push({n: Math.max(-1, ...g.etapas.map(e => e.n)) + 1, inicial: !g.etapas.length, acciones: []}); ya(); };
  $('gmast').onclick = () => { g.transiciones.push({de: [g.etapas[g.etapas.length - 1].n], a: [g.etapas[0].n], si: 'arriba'}); ya(); };
}

/* código editable */
const codigoHtml = i => { const id = EST[i].id; return `<p class="help">${esc(t('La función calcula recibe los mandos (p) y lo que han decidido las estaciones anteriores (h). Si te equivocas, restaura el original. Con el teclado, pulsa Escape y después Tab para salir del editor.'))}</p><label class="cs-solo" for="csrc${i}">${id}.py</label><textarea class="cs-code" id="csrc${i}" rows="20" spellcheck="false">${esc(S.codigo[id] || comentarios(PY[id]))}</textarea><div class="actions"><button class="btn btn-primary btn-sm" type="button" id="cgo${i}">${ico('play')}${esc(t('Ejecutar mi código'))}</button><button class="btn btn-ghost btn-sm" type="button" id="cre${i}">${ico('refresh')}${esc(t('Restaurar el original'))}</button><button class="btn btn-ghost btn-sm" type="button" id="cnb${i}">${ico('download')}${esc(t('Llevar a Google Colab (.ipynb)'))}</button></div><details class="cs-com"><summary>${esc(t('Ver comun.py, lo que comparten las estaciones'))}</summary><pre class="fa-pre" tabindex="0">${esc(comentarios(PY.comun))}</pre></details>`; };
/* los comentarios del código se traducen; el código no */
const comentarios = src => LANG === 'es' ? src : src.split('\n').map(l => { const m = l.match(/^(.*?)#\s(.+)$/); if (!m || /['"]/.test(m[1].slice(-1))) return l; const v = t(m[2]); return m[1] + '# ' + v; }).join('\n');
function enlazaCodigo(i) {
  const id = EST[i].id, ta = $('csrc' + i); tabula(ta);
  $('cgo' + i).onclick = () => { const v = ta.value; if (v === comentarios(PY[id])) delete S.codigo[id]; else S.codigo[id] = v; ERR = null; envejece(id === 'patron' ? 0 : i); recalcula(i, 0); $('res' + i).scrollIntoView({block: 'start', behavior: 'smooth'}); };
  $('cre' + i).onclick = () => { delete S.codigo[id]; ta.value = comentarios(PY[id]); envejece(id === 'patron' ? 0 : i); recalcula(i, 0); toast(t('Código original restaurado')); };
  $('cnb' + i).onclick = async () => { try { await asegura(i); if (!ERR) dl(`costuria_${id}.ipynb`, JSON.stringify(cuaderno(i), null, 1), 'application/json'); } catch (e) { toast(t('Primero hay que cargar Python')); } };
}
const tabula = ta => ta.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey && !tabula.fuera) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } tabula.fuera = e.key === 'Escape'; });
function cuaderno(i) {
  const e = EST[i], md = s => ({cell_type: 'markdown', metadata: {}, source: s}), cd = s => ({cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: s});
  const lit = x => 'json.loads(r"""' + JSON.stringify(x).replace(/"""/g, '') + '""")', mods = ['comun', ...(['diseno', 'marcada'].includes(e.id) ? ['patron'] : [])];
  return {nbformat: 4, nbformat_minor: 5, metadata: {kernelspec: {name: 'python3', display_name: 'Python 3'}, language_info: {name: 'python'}}, cells: [
    md(`# CosturIA · ${i + 1}. ${t(e.nom)}\n\n${t(e.lede)}\n\n${S.empresa.nombre} · ${t('Semilla')}: ${S.empresa.semilla}`), ...mods.filter(m => m !== e.id).map(m => cd(`%%writefile ${m}.py\n${S.codigo[m] || comentarios(PY[m])}`)),
    cd(S.codigo[e.id] || comentarios(PY[e.id])), cd(`import json\n# ${t('Mandos de la estación y salida de las anteriores')}\np = ${lit(S.P[e.id])}\n${e.id === 'marcada' ? "p['tallas'] = {int(k): v for k, v in p['tallas'].items()}\n" : ''}h = ${lit(salidas(i))}\nr = calcula(p, h)\nr['sale']`), ...(S.R[e.id]?.svg ? [cd(`from IPython.display import SVG, display\ndisplay(SVG(r['svg'].replace('{{', '').replace('}}', '')))`)] : []), md(`## ${t('Mi decisión')}\n\n${t(e.dec)}\n\n${S.notas[e.id] || '…'}`)].map((c, k) => ({id: 'c' + k, ...c}))};
}

/* retos */
function enlazaReto(i) {
  const e = EST[i], rt = RETOS[e.id], ta = $('rsrc' + i), out = $('rout' + i); let k = 0; tabula(ta);
  ta.addEventListener('input', () => { S.retoSrc[e.id] = ta.value; guarda(); });
  $('rpi' + i).onclick = () => { out.innerHTML = `<div class="tip">${ico('bulb')}<span>${esc(t(rt.pi[k % rt.pi.length]))}</span></div>`; k++; };
  $('rgo' + i).onclick = async () => {
    out.innerHTML = `<p class="help"><span class="spin"></span> ${esc(t('Probando tu función…'))}</p>`; let r;
    try { r = await pyLlama('reto', {src: ta.value, ref: rt.ref, f: rt.f, casos: rt.casos, semilla: S.empresa.num}); } catch (x) { out.innerHTML = errHtml({id: 'py', msg: x.message}); return; }
    const sal = r.sal ? `<pre class="fa-pre">${esc(r.sal)}</pre>` : '';
    if (r.ok) { S.retos[e.id] = Date.now(); guarda(); out.innerHTML = `<div class="okbox">${ico('check')}<span>${esc(t('Correcto en los {0} casos.', r.total))}</span></div>`; return; }
    out.innerHTML = `<div class="aviso">${r.falta ? esc(t('No encuentro una función llamada {0}.', rt.f)) : r.error ? `<b>${esc(r.error.linea ? t('Error en la línea {0}', r.error.linea) : t('Error'))}</b><br><code>${esc(r.error.tipo)}: ${esc(r.error.msg)}</code>` : `${esc(t('Acierta {0} de {1} casos. Mira este:', r.bien, r.total))}<br><code>${esc(rt.f)}(${esc(r.malo.caso)})</code> → ${esc(t('tu función da {0} y debería dar {1}', r.malo.obtiene, r.malo.espera))}`}</div>${sal}`;
  };
}

/* ── resultados ── */
const kpi = (l, v, cls = '') => `<div class="cs-kpi ${cls}"><b>${v}</b><span>${esc(l)}</span></div>`;
const avisos = a => a.length ? `<ul class="cs-av">${a.map(([k, v]) => `<li>⚠ ${esc(t(AVISO[k] || k, v))}</li>`).join('')}</ul>` : '';
const tabla = (cab, filas) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(cab[0])}"><table><thead><tr>${cab.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function pintaRes(i) {
  const e = EST[i], c = $('res' + i); if (!c) return; paraAnim(); estadoPy();
  if (ERR && (ERR.id === e.id || ERR.id === 'py' || (S.viejo[e.id] && !calculando))) { c.innerHTML = errHtml(ERR); const b = c.querySelector('[data-reint]'); if (b) b.onclick = () => { ERR = null; c.innerHTML = ''; recalcula2(i); }; return; }
  const r = S.R[e.id]; if (!r) { c.innerHTML = `<div class="card empty">${esc(t('Preparando Python para el primer cálculo. La primera vez puede tardar medio minuto.'))}</div>`; return; }
  try { VISTA[e.id](c, r, r.sale); } catch (x) { c.innerHTML = `<div class="aviso">${esc(t('El código ha devuelto algo que no se puede mostrar. Comprueba lo que devuelve calcula.'))} <code>${esc(x.message)}</code></div>`; }
}
const VISTA = {
  diseno(c, r, s) { c.innerHTML = `<div class="card cs-dib">${svgSeguro(r.svg, t('Figurín de la prenda'))}</div><div class="cs-kpis">${kpi(t('Piezas que habrá que cortar'), s.num_piezas)}${kpi(t('Tono del color principal'), s.tono + '°')}${kpi(t('Largo'), s.largo + ' cm')}</div>`; },
  conjunto(c, r, s) { c.innerHTML = `<div class="card"><div class="cs-conj"><figure>${svgSeguro(S.R.diseno.svg, t('Figurín de la prenda'))}<figcaption>${esc(t('Tu prenda'))}</figcaption></figure>${r.elegidas.map(x => `<figure>${iconoPrenda(x.nombre, x.color)}<figcaption>${esc(t(x.nombre))}<small>${num(100 * x.total, 0)} / 100</small></figcaption></figure>`).join('')}</div></div><div class="cs-kpis">${kpi(t('Afinidad del conjunto'), num(s.afinidad) + ' / 100')}${kpi(t('Artículos por pedido'), num(s.articulos_pedido, 2))}</div>
    <div class="card"><h3>${esc(t('Por qué ha elegido eso'))}</h3>${tabla([t('Prenda'), t('Categoría'), t('Color'), t('Formalidad'), t('Clima'), t('Total')], r.ranking.map(x => [`${r.elegidas.some(y => y.nombre === x.nombre) ? '★ ' : ''}${esc(t(x.nombre))}`, esc(t(x.cat)), ...x.notas.map(n => num(n, 2)), `<b>${num(x.total, 2)}</b>`]))}</div>`; },
  patron(c, r, s) { const cs = Object.entries(s.costuras).filter(([k]) => COSTURA[k]);
    c.innerHTML = `<div class="card cs-dib"><h3>${esc(t('Piezas con margen de costura'))}</h3>${svgSeguro(r.svg, t('Piezas del patrón'))}<p class="help">${esc(t('Línea negra: corte. Línea roja: costura. La flecha marca el hilo de la tela.'))}</p><div class="actions"><button class="btn btn-primary btn-sm" type="button" id="xPdf">${ico('print')}${esc(t('PDF a tamaño real'))}</button><button class="btn btn-ghost btn-sm" type="button" id="xDxf">DXF</button><button class="btn btn-ghost btn-sm" type="button" id="xSvg">SVG</button></div></div>
      <div class="cs-kpis">${kpi(t('Superficie de las piezas'), num(s.area_neta, 3) + ' m²')}${s.costuras.copa ? kpi(t('Copa de la manga frente a sisa'), `${num(s.costuras.copa)} / ${num(s.costuras.sisa)} cm`) : kpi(t('Cintura ya cosida'), num(s.costuras.cintura) + ' cm')}${kpi(t('Piezas'), s.piezas)}</div>
      <div class="cs-2"><div class="card cs-dib"><h3>${esc(t('Escalado de tallas'))}</h3>${svgSeguro(r.svg_escalado, t('Delantero en cinco tallas'))}<p class="cs-ley">${[36, 38, 40, 42, 44].map((x, k) => `<span><i style="background:${['#6B4FD8', '#1F6FB2', '#0E8C7A', '#B87400', '#C9441F'][k]}"></i>${x}</span>`).join('')}</p></div><div class="card"><h3>${esc(t('Longitud de las costuras'))}</h3>${tabla([t('Costura'), 'cm'], cs.map(([k, v]) => [esc(t(COSTURA[k])), num(v)]))}</div></div>`;
    const nom = Object.fromEntries(Object.keys(r.piezas).map(k => [k, t(NOMBRE_PIEZA[k] || k)])), tit = `${t(PRENDAS[S.P.diseno.prenda])} ${S.P.patron.talla}`, fn = `patron_${S.P.diseno.prenda}_${S.P.patron.talla}`;
    const ex = async (tipo) => { try { const x = await pyLlama('exporta', {tipo, piezas: r.piezas, titulo: tit, nombres: nom, textos: {hoja: t('hoja'), regla: t('Esta línea debe medir 10 cm'), doblez: t('Doblez de la tela')}, src: PY}); if (tipo === 'dxf') dl(fn + '.dxf', x, 'application/dxf'); else { dl(fn + '.pdf', new Blob([Uint8Array.from(atob(x), z => z.charCodeAt(0))], {type: 'application/pdf'})); toast(t('Imprime al 100 %, sin «ajustar a página», y mide la regla de 10 cm.'), 7000); } } catch (e) { toast(t('Primero hay que cargar Python')); } };
    $('xPdf').onclick = () => ex('pdf'); $('xDxf').onclick = () => ex('dxf'); $('xSvg').onclick = () => dl(fn + '.svg', svgSeguro(r.svg).replace(/viewBox="(\S+) (\S+) (\S+) (\S+)"/, (m, a, b, w, h) => `${m} width="${w}cm" height="${h}cm"`), 'image/svg+xml'); },
  marcada(c, r, s) { if (r.error) { c.innerHTML = `<div class="aviso">${esc(t('Alguna pieza es más ancha que la tela. Usa una tela más ancha o cambia la prenda.'))}</div>`; return; }
    c.innerHTML = `<div class="card cs-dib"><h3>${esc(t('Marcada: {0} piezas en {1} m de tela', r.num, num(s.largo, 2)))}</h3>${svgSeguro(r.svg, t('Piezas colocadas en la tela'))}<p class="help">${r.solapes ? '⚠ ' + esc(t('Hay {0} solapes.', r.solapes)) : '✓ ' + esc(t('Shapely ha comprobado que ninguna pieza pisa a otra.'))} ${r.girar ? esc(t('Las piezas pueden girar 180 grados.')) : esc(t('El estampado obliga a poner todas las piezas en el mismo sentido.'))}</p></div>
    <div class="cs-kpis">${kpi(t('Aprovechamiento'), num(s.aprovechamiento) + ' %')}${kpi(t('Tela por prenda'), num(s.consumo, 3) + ' m')}${kpi(t('Coste de tela'), eur(s.coste_tela))}${kpi(t('Retal por prenda'), num(s.retal_g, 0) + ' g')}${kpi(t('Corte por prenda'), num(60 * s.corte_min) + ' s')}</div>`; },
  linea(c, r, s) { pintaNiveles(); const mx = Math.max(r.takt, s.ciclo) * 1.08;
    c.innerHTML = `<div class="card"><h3>${esc(t('Carga de cada puesto frente al takt'))}</h3><div class="cs-yam" style="--takt:${100 * r.takt / mx}%">${r.puestos.map((q, k) => `<div class="cs-ybar" tabindex="0"><span class="et">${esc(t('Puesto {0}', k + 1))}${q.personas > 1 ? ` ×${q.personas}` : ''}${k === r.cuello ? ` · <b>${esc(t('cuello'))}</b>` : ''}</span><span class="ba">${q.tareas.map((x, j) => `<i style="width:${100 * q.t[j] / q.personas / mx}%" title="${esc(t(x))}: ${num(q.t[j])} s"></i>`).join('')}</span><span class="va">${num(q.carga)} s</span><small>${q.tareas.map(x => esc(t(x))).join(' · ')}</small></div>`).join('')}<div class="cs-takt"><span>takt ${num(r.takt)} s</span></div></div></div>
    <div class="cs-kpis">${kpi(t('Prendas al día que caben'), nf(s.uds_dia), s.uds_dia < s.demanda_dia ? 'mal' : 'bien')}${kpi(t('Prendas al día que se piden'), nf(s.demanda_dia))}${kpi(t('Personas'), s.personas)}${kpi(t('Equilibrado'), num(s.equilibrado) + ' %')}${kpi(t('Coste de confección'), eur(s.coste_confeccion))}</div>`; },
  grafcet(c, r, s) {
    c.innerHTML = `${r.avisos.length ? `<div class="aviso">${avisos(r.avisos)}</div>` : `<div class="okbox">${ico('check')}<span>${esc(t('La máquina trabaja sin fallos ni peligros en la simulación.'))}</span></div>`}
      ${r.marcos ? `<div class="card"><h3>${esc(t('La prensa, movida por tu Grafcet'))}</h3><div id="maq"></div>${reproductor()}</div><div class="cs-kpis">${kpi(t('Ciclo por pieza'), s.ciclo_prensa ? num(s.ciclo_prensa) + ' s' : '—', s.a_tiempo ? 'bien' : 'mal')}${kpi(t('Takt que pide la línea'), num(S.R.linea.sale.takt) + ' s')}${kpi(t('Piezas buenas en 2 min'), s.buenas)}${kpi(t('Defectuosas'), s.malas, s.malas ? 'mal' : '')}</div>` : ''}
      <div class="cs-2"><div class="card cs-dib cs-graf"><h3>Grafcet</h3><div id="gdib">${svgSeguro(r.svg, t('Diagrama Grafcet'))}</div></div>${r.marcos ? `<div class="card cs-dib"><h3>${esc(t('Cronograma de las acciones'))}</h3>${crono(r.marcos)}<p class="help">${esc(t('Primer minuto. Cada franja es una acción encendida.'))}</p></div>` : ''}</div>`;
    if (r.marcos) anima(r.marcos, .1, m => { $('maq').innerHTML = maquina(m, S.P.grafcet.consigna); $$('#gdib .etapa').forEach(g => g.classList.toggle('act', m[0].includes(+g.dataset.n))); }); },
  robot(c, r, s) { const p = S.P.robot, L = p.l1 + p.l2, m0 = Math.abs(p.l1 - p.l2);
    c.innerHTML = `<div class="card"><h3>${esc(t('1. Qué robot'))}</h3><p>${esc(t('Hay que mover {0} kg (pieza y pinza) a {1} cm, en menos de {2} s.', num(r.masa, 2), num(r.alcance), num(S.R.linea.sale.takt)))}</p>${tabla([t('Tipo'), t('Nota'), t('Precio orientativo'), t('Requisitos')], r.ranking.map((x, k) => [`${k === 0 && !x.fallos.length ? '★ ' : ''}${esc(t(x.tipo))}`, x.fallos.length ? '—' : `<b>${num(x.nota)}</b>`, num(x.precio, 0) + ' 000 €', x.fallos.length ? '✕ ' + x.fallos.map(f => esc(t(FALLA_ROBOT[f]))).join(', ') : '✓ ' + esc(t('los cumple'))]))}</div>
      <div class="card"><h3>${esc(t('2. Un SCARA ejecuta tu programa'))}</h3>${r.avisos.length ? `<div class="aviso">${avisos(r.avisos)}</div>` : s.completo ? `<div class="okbox">${ico('check')}<span>${esc(t('Pieza recogida y apilada en su sitio.'))}</span></div>` : `<div class="aviso">${esc(t('El programa termina sin dejar la pieza en su sitio.'))}</div>`}<div id="scara"></div>${reproductor()}</div>
      <div class="cs-kpis">${kpi(t('Ciclo por pieza'), num(s.ciclo_robot, 2) + ' s')}${kpi(t('Tiempo por prenda'), num(s.ciclo_prenda) + ' s', s.a_tiempo ? 'bien' : 'mal')}${kpi(t('Recuperar la inversión'), s.retorno_meses ? num(s.retorno_meses, 0) + ' ' + t('meses') : '—')}</div>`;
    anima(r.marcos, r.marcos.length > 1 ? s.ciclo_robot / r.marcos.length : .04, f => { $('scara').innerHTML = scara(f, p, L, m0); }); },
  logistica(c, r, s) { const ps = Object.entries(r.partes), tot = ps.reduce((a, x) => a + x[1], 0), PC = ['#1F6FB2', '#C98200', '#0E8C7A', '#6B4FD8', '#E4572E'], PN = {tela: _('Tela'), corte: _('Corte'), confeccion: _('Confección'), transporte: _('Transporte'), stock: _('Almacén y pedidos')};
    c.innerHTML = `<div class="card"><h3>${esc(t('Ventas y previsión'))}</h3>${grafVentas(r)}<p class="cs-ley"><span><i style="background:#1F6FB2"></i>${esc(t('Ventas reales'))}</span><span><i style="background:#C98200"></i>${esc(t('Examen: 6 meses ocultos'))}</span><span><i style="background:#0E8C7A"></i>${esc(t('Previsión del año próximo'))}</span></p><p class="help">${esc(t('Error medio del modelo: {0} %. Repetir lo del año anterior: {1} %.', num(s.error), num(s.error_ingenuo)))} ${s.error < s.error_ingenuo ? esc(t('El modelo mejora la referencia sencilla.')) : esc(t('El modelo no mejora la referencia sencilla: no aporta nada aquí.'))}</p></div>
      <div class="cs-kpis">${kpi(t('Punto de pedido'), nf(s.punto_pedido))}${kpi(t('Stock de seguridad'), nf(s.seguridad))}${kpi(t('Lote económico'), nf(s.lote))}${kpi(t('CO₂ del transporte por prenda'), num(s.co2_g, 0) + ' g')}${kpi(t('Margen por prenda'), eur(s.margen), s.margen < 0 ? 'mal' : 'bien')}</div>
      <div class="cs-2"><div class="card cs-dib"><h3>${esc(t('Ruta: {0} km', nf(s.km)))}</h3>${mapa(r)}<p class="help">${esc(t('Antes de deshacer cruces eran {0} km.', nf(r.km_primera)))}</p></div><div class="card"><h3>${esc(t('De qué está hecho el coste'))}</h3><div class="cs-pila" role="img" aria-label="${esc(ps.map(([k, v]) => t(PN[k]) + ' ' + eur(v)).join(', '))}">${ps.map(([k, v], j) => `<i style="width:${100 * v / tot}%;background:${PC[j]}" title="${esc(t(PN[k]))}: ${eur(v)}"></i>`).join('')}</div><table class="cs-tp"><tbody>${ps.map(([k, v], j) => `<tr><td><i style="background:${PC[j]}"></i> ${esc(t(PN[k]))}</td><td>${eur(v)}</td></tr>`).join('')}<tr><td><b>${esc(t('Coste por prenda'))}</b></td><td><b>${eur(s.coste)}</b></td></tr></tbody></table></div></div>`; hoverVentas(r); }
};

/* ── animación: un único reproductor activo ── */
let AN = null;
const reproductor = () => `<div class="cs-rep"><button type="button" class="btn btn-primary btn-sm" id="anGo">${ico('play')}<span>${esc(t('Reproducir'))}</span></button><input type="range" id="anT" min="0" value="0" aria-label="${esc(t('Momento de la simulación'))}"><output id="anO"></output><select id="anV" aria-label="${esc(t('Velocidad'))}"><option value="1">×1</option><option value="3" selected>×3</option><option value="8">×8</option></select></div>`;
function paraAnim() { if (AN) { cancelAnimationFrame(AN.raf); AN = null; } }
function anima(marcos, dt, pinta) {
  const A = AN = {k: Math.min(marcos.length - 1, Math.round(marcos.length * .12)), on: false, raf: 0}, T = $('anT'), G = $('anGo'); if (marcos.length < 3) A.k = 0;
  if (dt < .1) $('anV').value = '1';
  T.max = marcos.length - 1; const ver = () => { const f = marcos[Math.floor(A.k)]; pinta(f); T.value = Math.floor(A.k); $('anO').textContent = num(Math.floor(A.k) * dt) + ' s'; };
  const boton = () => { G.innerHTML = ico(A.on ? 'pausa' : 'play') + `<span>${esc(t(A.on ? 'Pausa' : 'Reproducir'))}</span>`; };
  let ant = 0; const paso = ahora => { if (AN !== A || !A.on) return; A.k += (ahora - ant) / 1000 / dt * +$('anV').value; ant = ahora; if (A.k >= marcos.length - 1) { A.k = marcos.length - 1; A.on = false; boton(); } ver(); if (A.on) A.raf = requestAnimationFrame(paso); };
  G.onclick = () => { A.on = !A.on; if (A.on) { if (A.k >= marcos.length - 1) A.k = 0; ant = performance.now(); A.raf = requestAnimationFrame(paso); } boton(); };
  T.oninput = () => { A.on = false; boton(); A.k = +T.value; ver(); }; ver();
}
function maquina([et, ac, pr, temp, pz, sal], cons) {
  const X = x => 90 + x * 190, calor = Math.max(0, Math.min(1, (temp - 20) / (cons - 20))), col = `rgb(${Math.round(190 + 38 * calor)},${Math.round(200 - 113 * calor)},${Math.round(212 - 166 * calor)})`, luz = (x, n, s) => `<g transform="translate(${x},208)"><circle r="6" fill="${s ? '#0E8C7A' : '#D8E0E9'}" stroke="#5D7691"/><text x="11" y="4" font-size="11" fill="#0F2237">${n}</text></g>`;
  return `<svg viewBox="0 0 560 224" role="img" aria-label="${esc(t('Prensa: etapa {0}, {1} °C, {2} piezas terminadas', et.join(' + '), temp, sal))}"><rect x="50" y="150" width="460" height="14" rx="7" fill="${ac.includes('CINTA') ? '#2E4B6B' : '#7C93AC'}"/>${[70, 170, 270, 370, 490].map(x => `<circle cx="${x}" cy="157" r="4" fill="#fff"/>`).join('')}
    ${pz.map(x => `<path d="M${X(x) - 24},150v-7l8-5h32l8 5v7z" fill="${esc(S.P.diseno.color)}" stroke="#0F2237"/>`).join('')}
    <path d="M${X(0)},28v${ac.includes('CARGAR') ? 70 : 40}" stroke="#5D7691" stroke-width="5"/><path d="M${X(0) - 18},${ac.includes('CARGAR') ? 98 : 68}h36" stroke="#C98200" stroke-width="6" stroke-linecap="round"/>
    <rect x="${X(1) - 60}" y="14" width="120" height="16" fill="#0F2237"/><rect x="${X(1) - 9}" y="30" width="18" height="${36 + 46 * pr}" fill="#7C93AC"/><rect x="${X(1) - 44}" y="${66 + 46 * pr}" width="88" height="26" rx="3" fill="${col}" stroke="#0F2237"/><text x="${X(1)}" y="${84 + 46 * pr}" text-anchor="middle" font-size="13" font-weight="700" fill="#0F2237">${temp} °C</text>
    <text x="50" y="186" font-size="12" fill="#0F2237">${esc(t('Etapas activas'))}: <tspan font-weight="700">${et.join(' + ')}</tspan></text><text x="510" y="186" text-anchor="end" font-size="12" fill="#0F2237">${esc(t('Terminadas'))}: <tspan font-weight="700">${sal}</tspan></text>${['CARGAR', 'CINTA', 'BAJAR', 'SUBIR', 'CALOR'].map((a, i) => luz(60 + i * 95, a, ac.includes(a))).join('')}</svg>`;
}
function crono(M) {
  const A = ['CARGAR', 'CINTA', 'BAJAR', 'SUBIR', 'CALOR'], n = Math.min(600, M.length), X = k => 66 + k / 600 * 320; let s = '';
  A.forEach((a, j) => { const y = 14 + j * 30; s += `<text x="0" y="${y + 13}" font-size="11" fill="#0F2237">${a}</text><path d="M66,${y + 18}H386" stroke="#D8E0E9"/>`; let ini = -1; for (let k = 0; k <= n; k++) { const on = k < n && M[k][1].includes(a); if (on && ini < 0) ini = k; if (!on && ini >= 0) { s += `<rect x="${X(ini).toFixed(1)}" y="${y}" width="${Math.max(1, X(k) - X(ini)).toFixed(1)}" height="18" fill="#1F6FB2"/>`; ini = -1; } } });
  for (let q = 0; q <= 60; q += 10) s += `<text x="${X(q * 10)}" y="180" text-anchor="middle" font-size="10" fill="#5D7691">${q} s</text>`;
  return `<svg viewBox="0 0 400 186" role="img" aria-label="${esc(t('Cronograma de las acciones'))}">${s}</svg>`;
}
function scara([cx, cy, x, y, z, vac, lleva, puesta, tt], p, L, m0) {
  const e = 2.1, X = a => 60 + a * e, Y = b => 170 - b * e, tela = (a, b) => `<rect x="${X(a) - 15}" y="${Y(b) - 11}" width="30" height="22" rx="2" fill="${esc(S.P.diseno.color)}" stroke="#0F2237"/>`, arco = R => `M${X(0)},${Y(R)}A${R * e},${R * e} 0 0 1 ${X(0)},${Y(-R)}`;
  return `<svg viewBox="0 0 330 340" class="cs-sca" role="img" aria-label="${esc(t('Robot visto desde arriba, segundo {0}', num(tt)))}"><path d="${arco(L)}L${X(0)},${Y(-m0)}A${m0 * e},${m0 * e} 0 0 0 ${X(0)},${Y(m0)}Z" fill="#E8EEF4" stroke="#7C93AC" stroke-dasharray="4 3"/>
    <rect x="${X(p.recoge[0]) - 20}" y="${Y(p.recoge[1]) - 16}" width="40" height="32" fill="#fff" stroke="#5D7691"/><rect x="${X(p.deja[0]) - 20}" y="${Y(p.deja[1]) - 16}" width="40" height="32" fill="#E0F3EE" stroke="#0E7C6B"/><text x="${X(p.recoge[0])}" y="${Y(p.recoge[1]) + 30}" text-anchor="middle" font-size="11" fill="#0F2237">${esc(t('Recoger'))}</text><text x="${X(p.deja[0])}" y="${Y(p.deja[1]) - 21}" text-anchor="middle" font-size="11" fill="#0F2237">${esc(t('Dejar'))}</text>
    ${puesta ? tela(...p.deja) : lleva ? tela(x, y) : tela(...p.recoge)}<path d="M${X(0)},${Y(0)}L${X(cx)},${Y(cy)}L${X(x)},${Y(y)}" fill="none" stroke="#0F2237" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/><circle cx="${X(0)}" cy="${Y(0)}" r="13" fill="#C9441F"/><circle cx="${X(cx)}" cy="${Y(cy)}" r="5" fill="#fff"/><circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${vac ? '#0E8C7A' : '#fff'}" stroke="#0F2237" stroke-width="2"/>
    <g transform="translate(262,20)"><rect width="16" height="120" fill="#fff" stroke="#7C93AC"/><rect y="${120 - Math.min(z, 24) * 5}" width="16" height="${Math.min(z, 24) * 5}" fill="#1F6FB2"/><text x="8" y="-6" text-anchor="middle" font-size="11" fill="#0F2237">${esc(t('altura'))}</text><text x="8" y="134" text-anchor="middle" font-size="11" fill="#0F2237">${num(z)} cm</text></g></svg>`;
}
/* ── gráficos ── */
function grafVentas(r) {
  const tot = [...r.ventas, ...r.futuro], mx = Math.max(...tot, ...r.prueba) * 1.08, X = i => 46 + i * 11.4, Y = v => 190 - v / mx * 170, L = (a, i0) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i + i0).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const ty = [0, .25, .5, .75, 1].map(f => Math.round(mx * f / 500) * 500).filter((v, i, a) => a.indexOf(v) === i && v <= mx);
  return `<svg viewBox="0 0 600 214" id="gven" class="cs-gven" role="img" aria-label="${esc(t('Ventas de tres años y previsión de doce meses'))}">${ty.map(v => `<path d="M46,${Y(v)}H594" stroke="#E8EEF4"/><text x="40" y="${Y(v) + 4}" text-anchor="end" font-size="10.5" fill="#5D7691">${nf(v)}</text>`).join('')}${[0, 12, 24, 36].map((m, k) => `<path d="M${X(m)},20V190" stroke="#D8E0E9" stroke-dasharray="2 3"/><text x="${X(m) + 4}" y="207" font-size="10.5" fill="#5D7691">${esc(k < 3 ? t('Año {0}', k + 1) : t('Próximo año'))}</text>`).join('')}<path d="${L(r.ventas, 0)}" fill="none" stroke="#1F6FB2" stroke-width="2"/><path d="${L(r.prueba, 30)}" fill="none" stroke="#C98200" stroke-width="2.4" stroke-dasharray="5 3"/><path d="${L([r.ventas[35], ...r.futuro], 35)}" fill="none" stroke="#0E8C7A" stroke-width="2"/><g id="gvc" visibility="hidden"><path d="M0,16V190" stroke="#0F2237"/><rect x="6" y="16" width="118" height="34" rx="5" fill="#0F2237"/><text x="14" y="30" font-size="11" fill="#fff"></text><text x="14" y="44" font-size="11" fill="#fff"></text></g></svg>`;
}
function hoverVentas(r) { const g = $('gven'), c = $('gvc'); if (!g) return; const tx = c.querySelectorAll('text'); g.onpointermove = ev => { const q = g.getBoundingClientRect(), i = Math.max(0, Math.min(47, Math.round(((ev.clientX - q.left) / q.width * 600 - 46) / 11.4))); c.setAttribute('visibility', 'visible'); c.setAttribute('transform', `translate(${46 + i * 11.4},0)`); c.querySelector('rect').setAttribute('x', i > 34 ? -124 : 6); tx.forEach(x => x.setAttribute('x', i > 34 ? -116 : 14)); tx[0].textContent = t('Mes {0}', i + 1) + ': ' + nf(i < 36 ? r.ventas[i] : r.futuro[i - 36]); tx[1].textContent = i >= 30 && i < 36 ? t('modelo') + ': ' + nf(r.prueba[i - 30]) : i >= 36 ? t('previsión') : t('real'); }; g.onpointerleave = () => c.setAttribute('visibility', 'hidden'); }
function mapa(r) { const X = l => (l + 9.8) * 30 + 14, Y = f => (43.9 - f) * 38 + 14, C = r.coords; return `<svg viewBox="0 0 400 310" role="img" aria-label="${esc(r.ruta.join(' → '))}"><path d="${r.ruta.map((c, i) => `${i ? 'L' : 'M'}${X(C[c][1]).toFixed(1)},${Y(C[c][0]).toFixed(1)}`).join('')}" fill="none" stroke="#C98200" stroke-width="2.2"/>${r.ruta.slice(0, -1).map((c, i) => `<circle cx="${X(C[c][1])}" cy="${Y(C[c][0])}" r="${i ? 9 : 11}" fill="${i ? '#0F2237' : '#C9441F'}"/><text x="${X(C[c][1])}" y="${Y(C[c][0]) + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${i || '★'}</text><text x="${X(C[c][1]) + 13}" y="${Y(C[c][0]) + (['Murcia', 'Valencia'].includes(c) ? 15 : -6)}" font-size="11" fill="#0F2237">${esc(c)}</text>`).join('')}</svg>`; }

/* ── hilo digital: qué mueve cada decisión ── */
let HX = {m: 'diseno.largo', v: null, r: null};
const kpiVal = (R, [e, k]) => R[e]?.sale?.[k], kpiFmt = (v, u, d) => v === null || v === undefined ? '—' : num(v, d) + (u ? ' ' + u : '');
function pintaHilo() {
  if (!hay()) return go(0); const z = $('hilo');
  z.innerHTML = `<header class="sh" style="--c:#0F2237"><div class="sh-ico">${ico('hilo')}</div><div><p class="sh-step">${esc(S.empresa.nombre)}</p><h2>${esc(t('El hilo digital'))}</h2><p class="sh-lede">${esc(t('Todo lo que has decidido, de punta a punta. Cambia una sola cosa y mira hasta dónde llega el efecto.'))}</p></div></header><div id="hx"></div>`;
  if (EST.some(e => S.viejo[e.id])) { $('hx').innerHTML = `<div class="card empty"><span class="spin"></span> ${esc(t('Recalculando la cadena completa…'))}</div>`; asegura(7).catch(e => { ERR = {id: 'py', msg: e.message}; }).then(() => { if (step === H_HILO) ERR ? ($('hx').innerHTML = errHtml(ERR)) : cuerpoHilo(); }); } else cuerpoHilo();
}
function cuerpoHilo() {
  const ops = EST.flatMap(e => e.m.filter(m => ['r', 's', 'b'].includes(m[2]) && (!m[4] || m[4](S.P)) && !/^w_|^peso_/.test(m[0])).map(m => [e.id + '.' + m[0], e, m])), sel = ops.find(o => o[0] === HX.m) || ops[0], [cl, e, m] = sel, act = S.P[e.id][m[0]];
  if (HX.v === null) HX.v = m[2] === 'r' ? Math.min(m[3][1], act + Math.max(m[3][2], (m[3][1] - m[3][0]) * .08 - ((m[3][1] - m[3][0]) * .08) % m[3][2])) : m[2] === 'b' ? !act : m[3].find(x => String(x[0]) !== String(act))[0];
  const val = x => m[2] === 'r' ? num(x, 2) + (m[3][3] ? ' ' + m[3][3] : '') : m[2] === 'b' ? t(x ? 'sí' : 'no') : t(m[3].find(q => String(q[0]) === String(x))?.[1] || String(x));
  $('hx').innerHTML = `<div class="card"><h3>${esc(t('Y si…'))}</h3><div class="cs-ysi"><div><label for="hxM">${esc(t('Decisión que cambias'))}</label><select id="hxM">${EST.map(x => `<optgroup label="${esc(t(x.nom))}">${ops.filter(o => o[1] === x).map(o => `<option value="${o[0]}"${o[0] === cl ? ' selected' : ''}>${esc(t(o[2][1]))}</option>`).join('')}</optgroup>`).join('')}</select></div><div><label for="hxV">${esc(t('Ahora: {0}. Pruébalo con:', val(act)))}</label>${m[2] === 'r' ? `<input type="number" id="hxV" min="${m[3][0]}" max="${m[3][1]}" step="${m[3][2]}" value="${HX.v}">` : `<select id="hxV">${(m[2] === 'b' ? [[true, 'sí'], [false, 'no']] : m[3]).map(([a, b]) => `<option value="${a}"${String(a) === String(HX.v) ? ' selected' : ''}>${esc(t(b))}</option>`).join('')}</select>`}</div><button class="btn btn-primary" type="button" id="hxGo">${ico('play')}${esc(t('Calcular el efecto'))}</button></div><div id="hxE" role="status"></div></div>
    <div class="card">${tabla([t('Indicador'), t('Estación'), t('Ahora'), ...(HX.r ? [t('Con el cambio'), t('Diferencia')] : [])], KPI.map(k => { const a = kpiVal(S.R, k), b = HX.r && kpiVal(HX.r, k), d = HX.r && a !== null && b !== null ? b - a : null, pc = d !== null && a ? 100 * d / Math.abs(a) : null; const igual = d !== null && Math.abs(d) < .5 * Math.pow(10, -k[4]); return [esc(t(k[2])), esc(t(EST[IDX[k[0]]].nom)), kpiFmt(a, k[3], k[4]), ...(HX.r ? [kpiFmt(b, k[3], k[4]), d === null ? '—' : igual ? '=' : `<span class="${!k[5] ? '' : d * k[5] > 0 ? 'cs-mej' : 'cs-peo'}">${d > 0 ? '▲' : '▼'} ${num(Math.abs(d), k[4])}${pc !== null ? ` (${num(Math.abs(pc))} %)` : ''}${!k[5] ? '' : d * k[5] > 0 ? ' · ' + esc(t('mejora')) : ' · ' + esc(t('empeora'))}</span>`] : [])]; }))}${HX.r ? `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="hxOk">${ico('check')}${esc(t('Quedarme con el cambio'))}</button></div>` : ''}</div>`;
  $('hxM').onchange = ev => { HX = {m: ev.target.value, v: null, r: null}; cuerpoHilo(); };
  const lee = () => { const x = $('hxV').value; return m[2] === 'r' ? Math.max(m[3][0], Math.min(m[3][1], +x)) : m[2] === 'b' ? x === 'true' : isNaN(x) ? x : +x; };
  $('hxGo').onclick = async () => { HX.v = lee(); const i = IDX[e.id], P2 = JSON.parse(JSON.stringify(S.P)); P2[e.id][m[0]] = HX.v; $('hxGo').disabled = true; $('hxE').innerHTML = `<p class="help"><span class="spin"></span> ${esc(t('Recalculando la cadena completa…'))}</p>`; try { const o = await pyCorre(EST.slice(i).map(x => x.id), P2, salidas(i), S.codigo); if (o.error) { $('hxE').innerHTML = errHtml(o.error); $('hxGo').disabled = false; return; } HX.r = {...S.R, ...o.r}; HX.P = P2; cuerpoHilo(); } catch (x) { $('hxE').innerHTML = errHtml({id: 'py', msg: x.message}); $('hxGo').disabled = false; } };
  if ($('hxOk')) $('hxOk').onclick = () => { S.P = HX.P; S.R = HX.r; S.ejemplo = false; guarda(); HX = {m: HX.m, v: null, r: null}; cuerpoHilo(); toast(t('Cambio guardado en tu empresa')); };
}

/* ── práctica ── */
const PR = {p: null, foco: null, ex: null};
const pregHtml = (p, eleg, corr, nom) => `<fieldset class="cs-preg"><legend>${esc(p.q)}</legend>${p.ord.map(k => `<label class="cs-op ${corr ? (k === 0 ? 'ok' : k === eleg ? 'ko' : '') : ''}"><input type="radio" name="${nom}" value="${k}"${k === eleg ? ' checked' : ''}${corr ? ' disabled' : ''}> <span>${corr && k === 0 ? '✓ ' : corr && k === eleg ? '✕ ' : ''}${esc(p.a[k])}</span></label>`).join('')}</fieldset>`;
function pintaPractica() {
  const z = $('practica'); S.resp = S.resp || [];
  z.innerHTML = `<header class="sh" style="--c:#1F6FB2"><div class="sh-ico">${ico('quiz')}</div><div><h2>${esc(t('Práctica'))}</h2><p class="sh-lede">${esc(t('Una pregunta cada vez, del objetivo que más te conviene repasar. Funciona sin conexión.'))}</p></div></header><div class="cs-2"><div class="card" id="prQ"></div><div class="card"><h3>${esc(t('Simulacro'))}</h3><p>${esc(t('La guía docente avisa de que las respuestas incorrectas penalizan, pero no fija cuánto. Elige un valor o pregunta a tu profesor.'))}</p><div class="cs-ysi"><div><label for="exN">${esc(t('Preguntas'))}</label><select id="exN"><option>10</option><option selected>16</option><option>24</option></select></div><div><label for="exP">${esc(t('Cada fallo resta'))}</label><select id="exP"><option value="0">0</option><option value="0.3333" selected>1/3</option><option value="0.5">1/2</option></select></div><button class="btn btn-primary" type="button" id="exGo">${esc(t('Empezar el simulacro'))}</button></div></div></div><div id="exZ"></div>`;
  $('exGo').onclick = () => { const s = uid(), r = azarDe(s), ids = [...BANCO, ...CALC].map(x => [r(), x.id]).sort((a, b) => a[0] - b[0]).slice(0, +$('exN').value).map(x => x[1]); PR.ex = {s, ids, pen: +$('exP').value, el: {}, fin: false}; pintaEx(); $('exZ').scrollIntoView({behavior: 'smooth'}); };
  pintaPreg(); if (PR.ex) pintaEx();
}
function pintaPreg() {
  if (!PR.p) { let q; if (PR.foco) { const u = S.resp.filter(x => x.o === PR.foco).slice(-1)[0]?.id, l = [...BANCO, ...CALC].filter(x => x.o === PR.foco && x.id !== u); q = {id: l[S.resp.length % l.length].id, o: PR.foco, foco: true}; PR.foco = null; } else q = siguiente(S.resp); PR.p = {...q, s: uid(), el: null, corr: false}; }
  const P = PR.p, p = preguntaDe(P.id, P.s), ob = GUIA.objetivos.find(x => x[0] === P.o);
  $('prQ').innerHTML = `<p class="help">${ico('target')} ${esc(P.foco ? t('Has pedido practicar: {0}', t(ob[2])) : P.n ? t('Te toca porque es de lo que menos dominas ({0} %): {1}', Math.round(100 * P.v), t(ob[2])) : t('Te toca porque aún no lo has practicado: {0}', t(ob[2])))}</p>${pregHtml(p, P.el, P.corr, 'prq')}<div role="status">${P.corr ? `<div class="${P.el === 0 ? 'okbox' : 'aviso'}"><span><b>${esc(t(P.el === 0 ? 'Correcto.' : 'No es esa.'))}</b> ${esc(p.f)}</span></div>` : ''}</div><div class="actions"><button class="btn btn-primary" type="button" id="prGo">${esc(t(P.corr ? 'Otra pregunta' : 'Responder'))}</button></div>`;
  $('prGo').onclick = () => { if (P.corr) { PR.p = null; pintaPreg(); return; } const x = $('prQ').querySelector('input:checked'); if (!x) return toast(t('Elige una respuesta')); P.el = +x.value; P.corr = true; S.resp.push({id: P.id, o: P.o, ok: P.el === 0, e: P.el, f: Date.now()}); guarda(); pintaPreg(); $('prGo').focus(); };
}
function pintaEx() {
  const X = PR.ex, ps = X.ids.map(id => preguntaDe(id, X.s)), ac = X.ids.filter(id => X.el[id] === 0).length, fa = X.ids.filter(id => X.el[id] > 0).length, nota = Math.max(0, 10 * (ac - fa * X.pen) / X.ids.length);
  $('exZ').innerHTML = `<div class="card">${X.fin ? `<div class="okbox"><span><b>${esc(t('Nota: {0} sobre 10', num(nota, 2)))}</b> ${esc(t('{0} aciertos, {1} fallos, {2} en blanco.', ac, fa, X.ids.length - ac - fa))}</span></div>` : ''}${ps.map((p, i) => `<div class="cs-exq"><span class="n">${i + 1}</span><div>${pregHtml(p, X.el[p.id] ?? null, X.fin, 'ex' + i)}${X.fin && X.el[p.id] !== 0 ? `<p class="help">${esc(p.f)}</p>` : ''}</div></div>`).join('')}${X.fin ? '' : `<button class="btn btn-primary" type="button" id="exFin">${esc(t('Entregar'))}</button>`}</div>`;
  $('exZ').querySelectorAll('input').forEach(x => x.onchange = () => { X.el[X.ids[+x.name.slice(2)]] = +x.value; });
  if ($('exFin')) $('exFin').onclick = () => { X.fin = true; X.ids.forEach((id, i) => { if (X.el[id] !== undefined) S.resp.push({id, o: ps[i].o, ok: X.el[id] === 0, e: X.el[id], f: Date.now()}); }); guarda(); pintaEx(); $('exZ').scrollIntoView(); };
}

/* ── progreso e informe ── */
function pintaProgreso() {
  const z = $('progreso'), R = S.resp || [];
  z.innerHTML = `<header class="sh" style="--c:#0E8C7A"><div class="sh-ico">${ico('chart2')}</div><div><h2>${esc(t('Progreso'))}</h2><p class="sh-lede">${esc(t('El dominio sube con los aciertos recientes y baja si pasas días sin practicar. Es una guía para ti, no una nota.'))}</p></div></header>
    <div class="cs-2"><div class="card"><h3>${esc(t('Dominio por objetivo de la guía'))}</h3>${GUIA.objetivos.map(([o, u, tx]) => { const d = dominio(R, o); return `<div class="cs-dom"><span><b>${o}</b> · ${u} · ${esc(t(tx))}</span><span class="b" role="img" aria-label="${d.n ? Math.round(100 * d.v) : 0} %"><i style="width:${d.n ? 100 * d.v : 0}%"></i></span><small>${d.n ? Math.round(100 * d.v) + ' % · ' + esc(t('{0} respuestas', d.n)) : esc(t('sin practicar'))}</small></div>`; }).join('')}</div>
    <div class="card"><h3>${esc(t('Tu trabajo'))}</h3>${hay() ? tabla([t('Estación'), t('Calculada'), t('Reto'), t('Decisión')], EST.map(e => [esc(t(e.nom)), S.R[e.id] && !S.viejo[e.id] ? '✓' : '—', S.retos[e.id] ? '✓' : '—', (S.notas[e.id] || '').trim() ? '✓' : '—'])) + `<div class="actions"><button class="btn btn-word" type="button" id="infW">${ico('doc')}${esc(t('Informe de prácticas (Word)'))}</button><button class="btn btn-ghost" type="button" id="infJ">${ico('download')}${esc(t('Trabajo para entregar (.json)'))}</button></div><p class="help">${esc(t('Entrega los dos ficheros: con el segundo, el profesorado repite tus cálculos.'))}</p>` : `<p class="empty">${esc(t('Aún no tienes empresa.'))}</p>`}</div></div>`;
  if ($('infW')) { $('infW').onclick = () => conCadena(async () => dl(`CosturIA_${slug(S.alumno || S.empresa.semilla)}.docx`, await informe())); $('infJ').onclick = () => conCadena(async () => dl(`CosturIA_${slug(S.alumno || S.empresa.semilla)}.json`, JSON.stringify(await entrega(), null, 1), 'application/json')); }
}
async function conCadena(f) { try { if (EST.some(e => S.viejo[e.id])) toast(t('Recalculando la cadena completa…')); if (await asegura(7)) await f(); else toast(t('Python se ha parado en {0}.py', ERR.id)); } catch (e) { toast(t('Primero hay que cargar Python')); } }
const kpis = R => Object.fromEntries(KPI.map(k => [k[0] + '.' + k[1], kpiVal(R, k) ?? null]));
async function entrega() { const d = {formato: 'costuria/1', version: VERSION, alumno: S.alumno, semilla: S.empresa.semilla, P: S.P, codigo: S.codigo, retoSrc: S.retoSrc, retos: S.retos, notas: S.notas, resp: S.resp, kpis: kpis(S.R)}; return {...d, huella: await sha256(canon(d))}; }
function abre(d) { if (d?.formato !== 'costuria/1' || !d.semilla || !d.P) throw new Error('formato'); const n = nuevo(d.semilla, String(d.alumno || '')); EST.forEach(e => { if (d.P[e.id]) n.P[e.id] = {...n.P[e.id], ...d.P[e.id]}; }); Object.assign(n, {codigo: d.codigo || {}, retoSrc: d.retoSrc || {}, retos: d.retos || {}, notas: d.notas || {}, resp: Array.isArray(d.resp) ? d.resp : []}); S = n; guarda(); go(0); toast(t('Trabajo abierto')); }
async function informe() {
  const e = S.empresa, L = [`## ${t('La empresa')}`, `${e.nombre}. ${t('Prenda de partida')}: ${t(PRENDAS[e.prenda])}. ${t('Tejido')}: ${t(e.tejido)}, ${e.gramaje} g/m². ${t('Semilla')}: ${e.semilla}.`, `## ${t('Indicadores')}`, `| ${t('Indicador')} | ${t('Valor')} |`, '|---|---|', ...KPI.map(k => `| ${t(k[2])} | ${kpiFmt(kpiVal(S.R, k), k[3], k[4])} |`)];
  PRACTICAS.forEach((p, j) => { const es = EST.filter(x => x.prac === j + 1); L.push(`## ${t(p)}`); es.forEach(x => { const def = parametrosDe(e)[x.id], camb = x.m.filter(m => ['r', 's', 'b', 'c'].includes(m[2]) && String(def[m[0]]) !== String(S.P[x.id][m[0]])).map(m => `${t(m[1])}: ${m[2] === 's' ? t(m[3].find(q => String(q[0]) === String(S.P[x.id][m[0]]))?.[1] || '') : m[2] === 'b' ? t(S.P[x.id][m[0]] ? 'sí' : 'no') : S.P[x.id][m[0]] + (m[3]?.[3] ? ' ' + m[3][3] : '')}`);
    L.push(`### ${t(x.nom)}`, `**${t(x.dec)}**`, (S.notas[x.id] || '').trim() || `*${t('Sin responder.')}*`, `${t('Cambios respecto a la partida')}: ${camb.join('; ') || t('ninguno')}.`, ...(S.codigo[x.id] ? [t('El código Python de esta estación se ha modificado.')] : []), `${t('Reto')}: ${S.retos[x.id] ? t('resuelto') : t('sin resolver')}.`); if (x.id === 'grafcet') { const g = S.P.grafcet.grafcet; L.push(`| ${t('De')} | ${t('Condición')} | ${t('A')} |`, '|---|---|---|', ...g.transiciones.map(q => `| ${q.de.join(', ')} | ${q.si.replace(/\|/g, '/')} | ${q.a.join(', ')} |`)); } }); });
  const h = (await entrega()).huella; L.push(`## ${t('Huella')}`, '`' + h + '`');
  return wordDeMarkdown(L.join('\n'), {titulo: t('Informe de prácticas'), subtitulo: `${S.alumno ? S.alumno + ' · ' : ''}${t('Automatización y Robotización de la Producción')} (8529) · ${new Date().toLocaleDateString(locale())}`, kicker: APP_NAME, pie: t('Generado con CosturIA. Los valores de tiempos, precios y robots son didácticos.')});
}

/* ── profesorado ── */
let ENT = [];
function pintaProf() {
  const z = $('profesorado');
  z.innerHTML = `<header class="sh" style="--c:#2E4B6B"><div class="sh-ico">${ico('users')}</div><div><h2>${esc(t('Profesorado'))}</h2><p class="sh-lede">${esc(t('Una empresa distinta para cada estudiante y entregas que se comprueban solas. La nota la pones tú.'))}</p></div></header>
    <div class="card"><h3>${esc(t('Semillas para el grupo'))}</h3><div class="cs-ysi"><div><label for="gPre">${esc(t('Prefijo'))}</label><input type="text" id="gPre" value="moda27" maxlength="20"></div><div><label for="gNum">${esc(t('Estudiantes'))}</label><input type="number" id="gNum" min="1" max="200" value="30"></div><button class="btn btn-primary" type="button" id="gGo">${ico('download')}${esc(t('Descargar la lista (CSV)'))}</button></div><p class="help">${esc(t('Cada fila lleva la semilla, su empresa y un enlace que la rellena sola.'))}</p></div>
    <div class="card"><h3>${esc(t('Comprobar entregas'))}</h3><p>${esc(t('Elige los .json de tus estudiantes. Python repite los cálculos con el código original y los compara con lo entregado. Los ficheros no salen de este ordenador.'))}</p><div class="actions"><label class="btn btn-ghost" for="fEnt">${ico('upload')}${esc(t('Elegir entregas'))}</label><input type="file" id="fEnt" accept=".json" multiple class="cs-oculto"></div><div id="entZ" role="status"></div></div>
    <div class="cs-2"><div class="card"><h3>${esc(t('Banco de preguntas para Moodle'))}</h3><p>${esc(t('{0} preguntas de concepto y 5 variantes de cada uno de los {1} problemas calculados, en formato GIFT y en el idioma actual.', BANCO.length, CALC.length))}</p><button class="btn btn-ghost" type="button" id="gGift">${ico('download')}GIFT</button></div>
    <div class="card"><h3>${esc(t('Qué cubre de la guía docente'))}</h3>${tabla([t('Objetivo'), t('Unidad'), t('Estaciones')], GUIA.objetivos.map(([o, u, x]) => [`<b>${o}</b> ${esc(t(x))}`, u, EST.map((e, i) => e.obj.includes(o) ? `${i + 1}. ${esc(t(e.nom))}` : '').filter(Boolean).join('<br>')]))}</div></div>`;
  $('gGo').onclick = () => { const n = Math.max(1, Math.min(200, +$('gNum').value || 1)), pre = slug($('gPre').value), base = location.href.split(/[?#]/)[0]; dl('semillas.csv', csvDe([t('Semilla'), t('Empresa'), t('Prenda'), t('Tejido'), t('Enlace')], Array.from({length: n}, (x, i) => { const s = `${pre}-${String(i + 1).padStart(3, '0')}`, e = empresaDe(s); return [s, e.nombre, t(PRENDAS[e.prenda]), t(e.tejido), `${base}?semilla=${encodeURIComponent(s)}`]; })), 'text/csv;charset=utf-8'); };
  $('fEnt').onchange = ev => compruebaEntregas([...ev.target.files]);
  $('gGift').onclick = () => dl('costuria_gift.txt', gift(), 'text/plain;charset=utf-8'); if (ENT.length) pintaEnt();
}
async function compruebaEntregas(fs) {
  ENT = []; const z = $('entZ');
  for (const [k, f] of fs.entries()) {
    z.innerHTML = `<p class="help"><span class="spin"></span> ${esc(t('Comprobando {0} de {1}…', k + 1, fs.length))}</p>`; const x = {fich: f.name, difs: []};
    try { const d = JSON.parse(await f.text()), {huella, ...sin} = d; if (d.formato !== 'costuria/1') throw new Error('formato');
      Object.assign(x, {alumno: String(d.alumno || ''), semilla: String(d.semilla), d, intacta: await sha256(canon(sin)) === huella, propio: Object.keys(d.codigo || {}), retos: Object.keys(d.retos || {}).length, notas: EST.filter(e => String(d.notas?.[e.id] || '').trim()).length, resp: d.resp || []});
      const o = await pyCorre(EST.map(e => e.id), d.P, {}, {}); if (o.error) x.err = `${o.error.id}: ${o.error.msg}`; else { const mio = kpis(o.r); x.difs = Object.keys(mio).filter(q => { const a = mio[q], b = d.kpis?.[q]; return a === null || b === null || b === undefined ? a !== (b ?? null) : Math.abs(a - b) > Math.max(.011, Math.abs(a) * .002); }); x.k = mio; }
    } catch (e) { x.err = e.message === 'formato' || e instanceof SyntaxError ? t('no es un trabajo de CosturIA') : e.message; }
    ENT.push(x);
  }
  pintaEnt();
}
function pintaEnt() {
  const z = $('entZ'); if (!z) return; const rep = {}; ENT.forEach(x => { if (x.semilla) (rep[x.semilla] = rep[x.semilla] || []).push(x); });
  const est = x => x.err ? '✕ ' + esc(x.err) : !x.intacta ? '⚠ ' + esc(t('fichero modificado a mano')) : x.difs.length ? (x.propio.length ? 'ℹ ' + esc(t('distinto, con código propio en {0}', x.propio.join(', '))) : '⚠ ' + esc(t('no coincide: {0}', x.difs.join(', ')))) : '✓ ' + esc(t('coincide'));
  const items = {}; ENT.forEach(x => (x.resp || []).forEach(r => { const q = items[r.id] = items[r.id] || {n: 0, ok: 0, o: r.o}; q.n++; if (r.ok) q.ok++; })); const dif = Object.entries(items).filter(([id, q]) => q.n >= 3 && (BANCO.some(b => b.id === id) || CALC.some(b => b.id === id))).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 6);
  z.innerHTML = tabla([t('Estudiante'), t('Semilla'), t('Cálculos'), t('Retos'), t('Decisiones'), t('Coste'), t('Margen')], ENT.map(x => [esc(x.alumno || x.fich), `<code>${esc(x.semilla || '')}</code>${rep[x.semilla]?.length > 1 ? ' ⚠ ' + esc(t('repetida')) : ''}`, est(x), x.d ? x.retos + '/8' : '', x.d ? x.notas + '/8' : '', x.k ? eur(x.k['logistica.coste']) : '', x.k ? eur(x.k['logistica.margen']) : ''])) + `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="entC">${ico('download')}CSV</button></div><p class="help">${esc(t('La huella detecta cambios hechos a mano en el fichero, pero no demuestra quién hizo el trabajo.'))}</p>` + (dif.length ? `<h4>${esc(t('Preguntas que más se fallan'))}</h4>${tabla([t('Pregunta'), t('Objetivo'), t('Aciertos')], dif.map(([id, q]) => [esc(preguntaDe(id, '1').q), esc(q.o), `${Math.round(100 * q.ok / q.n)} % (${q.n})`]))}` : '');
  $('entC').onclick = () => dl('entregas.csv', csvDe([t('Estudiante'), t('Fichero'), t('Semilla'), t('Cálculos'), t('Retos'), t('Decisiones'), ...KPI.map(k => t(k[2]) + (k[3] ? ` (${k[3]})` : ''))], ENT.map(x => [x.alumno || '', x.fich, x.semilla || '', est(x).replace(/&\w+;/g, ' '), x.retos ?? '', x.notas ?? '', ...KPI.map(k => x.k ? String(x.k[k[0] + '.' + k[1]] ?? '').replace('.', LANG === 'en' ? '.' : ',') : '')])), 'text/csv;charset=utf-8');
}
function gift() { const e = s => String(s).replace(/([~=#{}:\\])/g, '\\$1'), una = (p, n) => `::${n}::${e(p.q)}{\n${p.ord.map(k => `${k === 0 ? '=' : '~'}${e(p.a[k])}`).join('\n')}\n####${e(p.f)}\n}\n`; let s = ''; GUIA.objetivos.forEach(([o, u, x]) => { s += `$CATEGORY: CosturIA/${o} ${t(x).replace(/[/:]/g, ' ')}\n\n`; BANCO.filter(b => b.o === o).forEach(b => { s += una(preguntaDe(b.id, 'g'), b.id) + '\n'; }); CALC.filter(b => b.o === o).forEach(b => { for (let k = 1; k < 6; k++) s += una(preguntaDe(b.id, 'g' + k), `${b.id}-${k}`) + '\n'; }); }); return s; }

/* ── arranque ── */
(async () => { const p = await cargaEstado(); if (p && p.empresa && p.P) S = p; iniciaUI(); const qs = new URLSearchParams(location.search).get('semilla'); go(0); if (qs && !hay()) $('iSem')?.scrollIntoView({block: 'center'}); })();
