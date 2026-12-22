/* ══ datos.js — la asignatura como datos: guía docente, empresas por semilla, mandos y teoría de cada estación.
   Para adaptar la app a otra universidad se cambia este fichero, no el código. _('…') solo marca los textos que hay que traducir. ══ */
const _ = s => s;
const VERSION = '1.0.1';
const GUIA = {codigo: '8529', objetivos: [   // texto literal de la guía docente 2026-2027, abreviado al núcleo
  ['O1', 'U2', _('Fundamentos del proceso productivo en la moda')], ['O2', 'U1', _('Impacto de la IA en diseño, fabricación y distribución')],
  ['O3', 'U2', _('Tecnologías de fabricación y niveles de automatización')], ['O4', 'U3', _('Sistemas robotizados en producción y distribución')],
  ['O5', 'U3', _('Elegir un sistema robotizado para una tarea')], ['O6', 'U4', _('Logística de la moda: suministro y distribución')],
  ['O7', 'U2, U4', _('Impacto de las tecnologías sostenibles')], ['O8', 'U1', _('Investigación, innovación y desarrollo tecnológico')]]};

/* ── empresas: misma semilla, misma empresa ── */
function azarDe(txt) { let h = 1779033703; for (const c of String(txt)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const NOMBRES = ['Palmeral', 'Salinas', 'Vinalopó', 'Levante', 'Almadraba', 'Tabarca', 'Azahar', 'Garbí', 'Marjal', 'Alborada', 'Esparto', 'Albufera'];
const TEJIDOS = [   // nombre, g/m², €/m, segundos de prensa, °C, prendas
  [_('Punto de algodón'), 180, 4.5, 12, 130, ['camiseta', 'vestido']], [_('Punto de viscosa'), 210, 5.6, 10, 120, ['camiseta', 'vestido']], [_('Algodón orgánico'), 160, 6.4, 12, 130, ['camiseta', 'vestido']],
  [_('Popelín'), 120, 4.1, 11, 135, ['falda', 'vestido']], [_('Lino'), 190, 7.8, 14, 145, ['falda', 'vestido']], [_('Sarga de algodón'), 250, 6.2, 15, 145, ['falda']]];
const COLORES = [['#2f6f8f', '#f0c27a'], ['#b5483a', '#f2dfc4'], ['#4d6b46', '#e6d3a3'], ['#6a4c93', '#f3c4d3'], ['#c98a1b', '#2e4057'], ['#24706b', '#f5b971']];
const PRENDAS = {camiseta: _('Camiseta'), falda: _('Falda'), vestido: _('Vestido')};
function empresaDe(semilla) {
  const r = azarDe('CosturIA|' + semilla), de = a => a[Math.floor(r() * a.length)], ent = (a, b, s = 1) => Math.round((a + r() * (b - a)) / s) * s;
  const prenda = de(['camiseta', 'falda', 'vestido']), tj = de(TEJIDOS.filter(x => x[5].includes(prenda))), col = de(COLORES);
  return {semilla: String(semilla), nombre: 'Taller ' + de(NOMBRES), prenda, tejido: tj[0], gramaje: tj[1], precio_tela: tj[2], t_prensa: tj[3], consigna: tj[4], colores: col,
    demanda_anual: ent(45000, 110000, 5000), tendencia: ent(-5, 15), estacional: ent(15, 40, 5), mes_pico: prenda === 'camiseta' ? 6 : prenda === 'falda' ? 4 : 5,
    tallas: de([{36: 1, 38: 2, 40: 1, 42: 0, 44: 0}, {36: 0, 38: 1, 40: 2, 42: 1, 44: 0}, {36: 1, 38: 1, 40: 1, 42: 1, 44: 0}, {36: 0, 38: 1, 40: 1, 42: 1, 44: 1}]), precio: {camiseta: 19, falda: 32, vestido: 39}[prenda] + ent(0, 6), num: Math.floor(r() * 1e6)};
}

/* ── Grafcet y programa de partida ── */
const G_CALOR = (n, a, ini) => ({n, inicial: !!ini, acciones: a});
const grafcetSerie = s => ({etapas: [G_CALOR(0, [], 1), G_CALOR(1, ['CARGAR', 'CALOR']), G_CALOR(2, ['CINTA', 'CALOR']), G_CALOR(3, ['BAJAR', 'CALOR']), G_CALOR(4, ['CALOR']), G_CALOR(5, ['SUBIR', 'CALOR']), G_CALOR(6, ['CINTA', 'CALOR'])],
  transiciones: [[[0], [1], 'marcha and arriba'], [[1], [2], 'cargada and caliente'], [[2], [3], 'pieza'], [[3], [4], 'abajo'], [[4], [5], `t(4) >= ${s}`], [[5], [6], 'arriba'], [[6], [1], 'not pieza']].map(([de, a, si]) => ({de, a, si}))});
const grafcetParalelo = s => ({etapas: [...grafcetSerie(s).etapas.slice(0, 6), G_CALOR(6, []), G_CALOR(7, ['CARGAR']), G_CALOR(8, []), G_CALOR(9, ['CINTA', 'CALOR'])],
  transiciones: [[[0], [1], 'marcha and arriba'], [[1], [2], 'cargada and caliente'], [[2], [3, 7], 'pieza'], [[3], [4], 'abajo'], [[4], [5], `t(4) >= ${s}`], [[5], [6], 'arriba'], [[7], [8], 'cargada'], [[6, 8], [9], 'True'], [[9], [2], 'not pieza']].map(([de, a, si]) => ({de, a, si}))});
function grafcetConFallos(s) { const g = grafcetSerie(s); g.transiciones[1].si = 'cargada'; g.transiciones[4].si = `t(4) >= ${Math.round(s / 2.4)}`; g.transiciones[5].si = 't(5) >= 0.2'; return g; }
const programaDe = (a, b) => `MOVJ ${a[0]} ${a[1]} 15
MOVL ${a[0]} ${a[1]} 0.5
VACIO ON
ESPERA 0.2
MOVL ${a[0]} ${a[1]} 15
MOVJ ${b[0]} ${b[1]} 15
MOVL ${b[0]} ${b[1]} 6
VACIO OFF
ESPERA 0.2
MOVL ${b[0]} ${b[1]} 15
MOVJ 40 0 20`;

/* ── valores de partida de cada estación, según la empresa ── */
const CIUDADES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Zaragoza', 'Málaga', 'Murcia', 'A Coruña', 'Valladolid', 'Lisboa', 'Oporto'];
function parametrosDe(e) {
  const r = azarDe('tiendas|' + e.semilla), pr = e.prenda, ciudades = CIUDADES.map(c => [r(), c]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]);
  return {
    diseno: {prenda: pr, largo: {camiseta: 66, falda: 62, vestido: 98}[pr], holgura: pr === 'falda' ? 4 : 10, vuelo: {camiseta: 0, falda: 30, vestido: 40}[pr], escote: 9, manga: pr === 'falda' ? 0 : 20, color: e.colores[0], color2: e.colores[1], motivo: 'liso', escala: 5, talla: 38},
    conjunto: {esquema: 'complementario', piezas: 3, formalidad: .5, abrigo: .4, peso_color: 3, peso_formal: 3, peso_clima: 2, venta_cruzada: 15},
    patron: {talla: 38, margen: 1},
    marcada: {ancho: 150, tallas: {...e.tallas}, intentos: 4, capas: 30, vel_corte: 8, gramaje: e.gramaje, precio_tela: e.precio_tela},
    linea: {demanda_dia: Math.round(e.demanda_anual / 250), minutos_turno: 450, eficiencia: 85, coste_hora: 16, niveles: {}},
    grafcet: {grafcet: grafcetSerie(e.t_prensa), t_prensa: e.t_prensa, t_carga: 3, consigna: e.consigna, duracion: 120},
    robot: {l1: 35, l2: 30, reposo: [40, 0, 20], recoge: [45, -20], deja: [25, 45], vel_eje: 3.5, vel_lin: 60, pinza: .8, programa: programaDe([45, -20], [25, 45]), personas_cerca: false, inclinar: false, w_precio: 3, w_rapidez: 3, w_precision: 2, w_flexible: 2, turnos: 1, libera: 50},
    logistica: {semilla: e.num, demanda_anual: e.demanda_anual, tendencia: e.tendencia, estacional: e.estacional, mes_pico: e.mes_pico, servicio: 95, origen: 'Norte de Portugal', coste_pedido: 120, almacen: 22, tiendas: ciudades, camion_propio: false, precio: e.precio}
  };
}

/* ── estaciones. Mandos: [clave, etiqueta, tipo, …] · r: [mín, máx, paso, unidad] · s: [[valor, texto]…] ── */
const conTorso = p => p.diseno.prenda !== 'falda';
const EST = [
  {id: 'diseno', u: 'U1', c: '#6B4FD8', ico: 'prenda', obj: ['O2', 'O8'], prac: 1, nom: _('Diseño'), tit: _('Diseña la prenda con medidas'),
    lede: _('El figurín sale de números: cambia una medida y se redibuja. Las mismas medidas trazarán después el patrón.'),
    m: [['prenda', _('Prenda'), 's', [['camiseta', _('Camiseta')], ['falda', _('Falda')], ['vestido', _('Vestido')]]], ['largo', _('Largo'), 'r', [40, 130, 1, 'cm']], ['holgura', _('Holgura'), 'r', [0, 30, 1, 'cm']], ['vuelo', _('Vuelo del bajo'), 'r', [0, 90, 5, 'cm']], ['escote', _('Hondo del escote'), 'r', [5, 20, 1, 'cm'], conTorso], ['manga', _('Largo de manga (0 = sin manga)'), 'r', [0, 60, 1, 'cm'], conTorso],
      ['color', _('Color principal'), 'c'], ['color2', _('Color secundario'), 'c'], ['motivo', _('Estampado'), 's', [['liso', _('Liso')], ['rayas', _('Rayas')], ['topos', _('Topos')], ['cuadros', _('Cuadros')]]], ['escala', _('Tamaño del estampado'), 'r', [2, 14, 1, 'cm'], p => p.diseno.motivo !== 'liso']],
    teo: [[_('Diseño paramétrico'), _('Una prenda paramétrica se define con medidas y reglas, no con un dibujo fijo. Cambiar una medida actualiza el figurín, el patrón y el consumo de tela a la vez.')], [_('k-means, IA que agrupa'), _('Es aprendizaje no supervisado: nadie le dice qué colores hay. Coloca k centros, asigna cada píxel al más cercano y mueve los centros hasta que dejan de cambiar.')], [_('Dos formas de usar la IA'), _('Una IA generativa inventa una imagen verosímil. Un modelo paramétrico da medidas que se pueden fabricar y repetir. En la industria conviven: la primera explora, el segundo concreta.')]],
    dec: _('¿Qué medidas has elegido y para qué clienta? ¿Qué has descartado?'), gen: ['GenImOda', 'https://rafaumh2110.github.io/apps/moda/genimoda/', _('Genera imágenes de moda con IA generativa. Compara: ¿qué te da una imagen y qué te da un figurín con medidas?')]},
  {id: 'conjunto', u: 'U1', c: '#6B4FD8', ico: 'grid', obj: ['O2'], prac: 2, nom: _('Conjunto'), tit: _('Combínala con reglas explicables'),
    lede: _('Un recomendador puntúa cada prenda del armario por color, formalidad y clima. Ves cada nota y decides cuánto pesa.'),
    m: [['esquema', _('Esquema de color'), 's', [['complementario', _('Complementario')], ['analogo', _('Análogo')], ['triada', _('Tríada')], ['neutro', _('Neutros')]]], ['piezas', _('Prendas afines'), 'r', [1, 3, 1, '']], ['formalidad', _('Formalidad buscada'), 'r', [0, 1, .1, '']], ['abrigo', _('Abrigo buscado'), 'r', [0, 1, .1, '']], ['peso_color', _('Peso del color'), 'r', [0, 5, 1, '']], ['peso_formal', _('Peso de la formalidad'), 'r', [0, 5, 1, '']], ['peso_clima', _('Peso del clima'), 'r', [0, 5, 1, '']], ['venta_cruzada', _('Venta extra por prenda afín (supuesto)'), 'r', [0, 40, 5, '%']]],
    teo: [[_('Sistema de recomendación'), _('Este usa contenido: compara características de las prendas con lo que buscas. Otros usan colaboración: miran qué compraron personas parecidas.')], [_('Círculo cromático'), _('El tono es un ángulo de 0 a 360 grados. Complementario: 180. Análogo: 30 a cada lado. Tríada: 120.')], [_('Explicabilidad'), _('Si el sistema enseña cada nota y su peso, puedes discutirla. Si solo da el resultado, tienes que creértelo.')]],
    dec: _('¿Qué pesos has puesto y por qué? ¿Estás de acuerdo con la prenda que ha ganado?'), gen: ['GenOutFitS', 'https://rafaumh2110.github.io/apps/moda/genoutfits/', _('Propone conjuntos a partir de una foto con IA generativa. Compara: ¿puedes saber por qué eligió esas prendas?')]},
  {id: 'patron', u: 'U2', c: '#0E8C7A', ico: 'regla', obj: ['O1'], prac: 2, nom: _('Patrón'), tit: _('Traza el patrón y escálalo'),
    lede: _('Cada curva sale de una fórmula. La copa de la manga se calcula para que encaje con la sisa, y puedes imprimirlo a tamaño real.'),
    m: [['talla', _('Talla'), 's', [[36, '36'], [38, '38'], [40, '40'], [42, '42'], [44, '44']]], ['margen', _('Margen de costura'), 'r', [.5, 2, .1, 'cm']]],
    teo: [[_('Escalado'), _('De una talla base se obtienen las demás sumando saltos fijos a cada medida. Las líneas de colores muestran el mismo delantero en las cinco tallas.')], [_('Costuras que casan'), _('Dos bordes que se cosen juntos deben medir casi lo mismo. A la copa de la manga se le añade 1 cm de embebido para que la tela se adapte al hombro.')], [_('CAD y ciclo de vida del producto'), _('El patrón digital es el documento que comparten diseño, corte y confección. El formato DXF lo abren los programas de CAD y las cortadoras automáticas.')]],
    dec: _('¿Qué costura es la más larga y qué supondrá en la línea de confección?'), gen: ['GenPatModa', 'https://rafaumh2110.github.io/apps/moda/genpatmoda/', _('Genera patrones a partir de una descripción con IA generativa. Compara: ¿casan la manga y la sisa? Mídelas.')]},
  {id: 'marcada', u: 'U2', c: '#0E8C7A', ico: 'tijeras', obj: ['O7', 'O3'], prac: 2, nom: _('Marcada'), tit: _('Encaja las piezas y ahorra tela'),
    lede: _('El programa coloca las piezas en la tela y mide lo que se tira. Prueba otras tallas, otro ancho o más intentos.'),
    m: [['tallas', _('Prendas de cada talla en la marcada'), 'tallas'], ['ancho', _('Ancho de la tela'), 'r', [90, 180, 5, 'cm']], ['intentos', _('Intentos de colocación'), 'r', [1, 8, 1, '']], ['capas', _('Capas del colchón'), 'r', [1, 100, 1, '']], ['vel_corte', _('Velocidad de corte'), 'r', [2, 40, 1, 'm/min']], ['precio_tela', _('Precio de la tela'), 'r', [1, 20, .1, '€/m']], ['gramaje', _('Gramaje'), 'r', [80, 400, 10, 'g/m²']]],
    teo: [[_('Aprovechamiento'), _('Es la superficie de las piezas dividida entre la superficie de tela gastada. Lo que falta hasta 100 es retal.')], [_('Una heurística'), _('Probar todas las colocaciones es imposible en la práctica. El programa coloca de grande a pequeña en el primer hueco: rápido y bueno, pero no asegura el óptimo.')], [_('Sentido de la tela'), _('El hilo va a lo largo. Con rayas o cuadros las piezas no se pueden girar, y suele gastarse más.')]],
    dec: _('¿Qué cambio ha ahorrado más tela? ¿Compensa lo que cuesta en otra estación?')},
  {id: 'linea', u: 'U2', c: '#0E8C7A', ico: 'sliders', obj: ['O1', 'O3'], prac: 2, nom: _('Línea'), tit: _('Equilibra la línea de confección'),
    lede: _('El tiempo de cada costura sale de los centímetros de tu patrón. Reparte las tareas en puestos y decide qué automatizas.'),
    m: [['demanda_dia', _('Prendas al día'), 'r', [50, 900, 10, '']], ['minutos_turno', _('Minutos de turno'), 'r', [240, 960, 30, 'min']], ['eficiencia', _('Eficiencia de la línea'), 'r', [50, 100, 5, '%']], ['coste_hora', _('Coste por hora de trabajo'), 'r', [5, 40, 1, '€']], ['niveles', _('Nivel de automatización de cada tarea'), 'niveles']],
    teo: [[_('Takt'), _('Es el ritmo que pide la demanda: tiempo disponible dividido entre prendas pedidas. Si un puesto tarda más que el takt, no se llega.')], [_('Cuello de botella'), _('El puesto más lento marca la producción de toda la línea. Mejorar cualquier otro no aumenta las prendas al día.')], [_('Niveles de automatización'), _('Manual, semiautomático (la persona carga y la máquina cose) y automático. La tela es blanda y se deforma: por eso coser cuesta más de automatizar que cortar.')]],
    dec: _('¿Qué tarea has automatizado y por qué esa? ¿Ha cambiado el cuello de botella?')},
  {id: 'grafcet', u: 'U2', c: '#0E8C7A', ico: 'cpu', obj: ['O3'], prac: 3, nom: _('Grafcet'), tit: _('Gobierna una prensa con Grafcet'),
    lede: _('Una prensa de termofijado carga, avanza, baja, calienta y sube. Tú escribes las etapas y las transiciones; el simulador mueve la máquina.'),
    m: [['grafcet', '', 'grafcet'], ['t_prensa', _('Tiempo de prensado que pide la tela'), 'r', [4, 20, 1, 's']], ['t_carga', _('Tiempo de carga'), 'r', [1, 8, 1, 's']], ['consigna', _('Temperatura de consigna'), 'r', [100, 180, 5, '°C']]],
    teo: [[_('Etapa y transición'), _('Una etapa activa ejecuta sus acciones. Una transición se franquea si están activas todas las etapas anteriores y se cumple su condición. Después de una etapa siempre va una transición, y al revés.')], [_('Ramas en paralelo'), _('Una doble raya abre varias ramas a la vez, y otra las reúne cuando todas han terminado. Sirve para cargar la pieza siguiente mientras se plancha la actual.')], [_('Sensor, PLC y comunicaciones'), _('El sensor informa, el PLC decide y el actuador mueve. Los PLC y sus módulos se comunican por redes como PROFINET o IO-Link; hacia los programas de gestión se usan OPC UA o MQTT.')]],
    dec: _('¿Qué fallo has encontrado y qué transición o acción lo ha arreglado?')},
  {id: 'robot', u: 'U3', c: '#C9441F', ico: 'robot', obj: ['O4', 'O5'], prac: 4, nom: _('Robot'), tit: _('Elige un robot y prográmalo'),
    lede: _('Primero, los requisitos; después, la comparación con pesos; al final, un programa que recoge una pieza y la apila.'),
    m: [['programa', '', 'programa'], ['l1', _('Brazo 1'), 'r', [15, 60, 1, 'cm']], ['l2', _('Brazo 2'), 'r', [15, 60, 1, 'cm']], ['vel_eje', _('Velocidad de los ejes'), 'r', [.5, 8, .5, 'rad/s']], ['vel_lin', _('Velocidad en línea recta'), 'r', [10, 150, 10, 'cm/s']], ['pinza', _('Masa de la pinza'), 'r', [.2, 5, .1, 'kg']],
      ['personas_cerca', _('Trabaja junto a personas, sin vallado'), 'b'], ['inclinar', _('Hay que inclinar la pieza'), 'b'], ['w_precio', _('Peso del precio'), 'r', [0, 5, 1, '']], ['w_rapidez', _('Peso de la rapidez'), 'r', [0, 5, 1, '']], ['w_precision', _('Peso de la precisión'), 'r', [0, 5, 1, '']], ['w_flexible', _('Peso de la flexibilidad'), 'r', [0, 5, 1, '']], ['turnos', _('Turnos al día'), 'r', [1, 3, 1, '']], ['libera', _('Tiempo de una persona que libera (supuesto)'), 'r', [10, 100, 10, '%']]],
    teo: [[_('Morfología'), _('Cartesiano: ejes rectos y mucho recorrido. SCARA: rápido en un plano. Delta: muy rápido con poco peso. Articulado: seis ejes, inclina la pieza. Cobot: más lento, preparado para trabajar cerca de personas.')], [_('Selección'), _('Los requisitos (carga, alcance, ciclo, seguridad) eliminan. Los criterios (precio, rapidez, precisión, flexibilidad) ordenan a los que quedan.')], [_('MOVJ y MOVL'), _('MOVJ mueve cada eje por su camino: rápido y en curva. MOVL lleva la pinza en línea recta: se usa al bajar a por la pieza. La cinemática inversa calcula los ángulos.')]],
    dec: _('¿Qué robot has elegido y qué requisito lo ha decidido?')},
  {id: 'logistica', u: 'U4', c: '#B87400', ico: 'camion', obj: ['O6', 'O7', 'O2'], prac: 5, nom: _('Logística'), tit: _('Prevé, almacena y reparte'),
    lede: _('Un modelo aprende de tres años de ventas. Con su previsión decides de dónde viene la tela, cuánto pides y por dónde pasa el camión.'),
    m: [['origen', _('Origen de la tela'), 's', [['Alcoi', 'Alcoi'], ['Norte de Portugal', _('Norte de Portugal')], ['Turquía', _('Turquía')], ['Asia en barco', _('Asia en barco')], ['Asia en avión', _('Asia en avión')]]], ['servicio', _('Nivel de servicio'), 's', [[90, '90 %'], [95, '95 %'], [98, '98 %']]], ['coste_pedido', _('Coste de hacer un pedido'), 'r', [20, 400, 10, '€']], ['almacen', _('Coste anual de almacenar'), 'r', [5, 50, 1, '%']], ['precio', _('Precio de venta sin IVA'), 'r', [8, 90, 1, '€']], ['camion_propio', _('Camión propio cada semana (si no, paquetería)'), 'b'], ['tiendas', _('Tiendas'), 'tiendas']],
    teo: [[_('Previsión'), _('Es aprendizaje supervisado: aprende de 30 meses y se examina con 6 que no ha visto. Si no mejora a repetir lo del año anterior, no merece la pena.')], [_('Punto de pedido y stock de seguridad'), _('Se pide cuando el stock baja a lo que se venderá durante el plazo más un colchón. Un plazo largo obliga a guardar más.')], [_('Ruta de reparto'), _('Empieza por la tienda más cercana y después deshace los cruces (2-opt). Da una buena ruta, no siempre la mejor.')]],
    dec: _('¿De dónde traes la tela? Pesa plazo, coste y CO₂ y justifica tu elección.')}
];
const IDX = Object.fromEntries(EST.map((e, i) => [e.id, i]));
const PRACTICAS = [_('Práctica 1: Introducción al uso de cuadernos Google Colab e IA'), _('Práctica 2: Aplicación de Google Colab e IA a tareas relacionadas con la moda'), _('Práctica 3: Diseño de sistemas automatizados con Grafcet'), _('Práctica 4: Simulación de una aplicación robótica en la industria de la moda'), _('Práctica 5: Estudio y análisis de un caso práctico de logística aplicada a la moda')];

/* indicadores del hilo digital: [estación, clave, etiqueta, unidad, decimales, mejor si (−1 baja, 1 sube, 0 neutro)] */
const KPI = [
  ['patron', 'area_neta', _('Superficie del patrón'), 'm²', 3, 0], ['marcada', 'consumo', _('Tela por prenda'), 'm', 3, -1], ['marcada', 'desperdicio', _('Tela desperdiciada'), '%', 1, -1],
  ['linea', 'trabajo', _('Trabajo de confección'), 's', 1, -1], ['linea', 'personas', _('Personas en la línea'), '', 0, -1], ['linea', 'uds_dia', _('Prendas al día que caben'), '', 0, 1],
  ['grafcet', 'ciclo_prensa', _('Ciclo de la prensa'), 's', 1, -1], ['robot', 'ciclo_prenda', _('Tiempo del robot por prenda'), 's', 1, -1],
  ['logistica', 'co2_g', _('CO₂ del transporte por prenda'), 'g', 1, -1], ['logistica', 'coste', _('Coste por prenda'), '€', 2, -1], ['logistica', 'margen', _('Margen por prenda'), '€', 2, 1]];

/* ── retos: una función corta, corregida con casos al azar. ref = solución de referencia; casos = expresión Python que los genera ── */
const RETOS = {
  diseno: {f: 'porcentajes', e: _('k-means cuenta cuántos píxeles hay de cada color. Escribe porcentajes(cuentas): recibe una lista de cuentas y devuelve la lista de porcentajes, redondeados a 1 decimal.'), p: 'def porcentajes(cuentas):\n    total = sum(cuentas)\n    return []', ref: 'def porcentajes(cuentas):\n    total = sum(cuentas)\n    return [round(100*c/total, 1) for c in cuentas]', casos: '[([50, 30, 20],), ([1, 1, 1],)] + [([r.randint(1, 900) for _ in range(r.randint(2, 6))],) for _ in range(6)]', pi: [_('El porcentaje de una cuenta c es 100*c/total.'), _('Recorre la lista: [round(..., 1) for c in cuentas].')]},
  conjunto: {f: 'complementario', e: _('El tono es un ángulo de 0 a 359. Escribe complementario(tono): devuelve el tono opuesto del círculo, siempre entre 0 y 359.'), p: 'def complementario(tono):\n    return tono', ref: 'def complementario(tono):\n    return (tono + 180) % 360', casos: '[(0,), (200,), (180,), (359,)] + [(r.randint(0, 359),) for _ in range(6)]', pi: [_('El opuesto está a 180 grados.'), _('Si te pasas de 359, da la vuelta: el operador % da el resto de dividir.')]},
  patron: {f: 'escala', e: _('Escribe escala(base, salto, n): devuelve la lista con la medida de n tallas seguidas. La primera es base y cada una suma salto a la anterior.'), p: 'def escala(base, salto, n):\n    return [base]', ref: 'def escala(base, salto, n):\n    return [base + salto*i for i in range(n)]', casos: '[(84, 4, 5), (37, 1, 3), (60, 2, 1)] + [(r.randint(30, 110), r.randint(1, 6), r.randint(1, 8)) for _ in range(6)]', pi: [_('La talla número i mide base + salto*i, empezando en i = 0.'), _('range(n) cuenta 0, 1, 2… hasta n-1.')]},
  marcada: {f: 'desperdicio', e: _('Escribe desperdicio(area_piezas, ancho, largo): recibe la superficie de las piezas en m² y las medidas de la tela en metros; devuelve el porcentaje de tela que se tira, con 1 decimal.'), p: 'def desperdicio(area_piezas, ancho, largo):\n    tela = ancho*largo\n    return 0', ref: 'def desperdicio(area_piezas, ancho, largo):\n    return round(100*(1 - area_piezas/(ancho*largo)), 1)', casos: '[(3.0, 1.5, 2.5), (1.5, 1.5, 1.0)] + [(round(r.uniform(1, 3), 2), round(r.uniform(1.2, 1.8), 2), round(r.uniform(2.6, 5), 2)) for _ in range(6)]', pi: [_('Primero calcula qué parte se aprovecha: area_piezas/tela.'), _('Lo que se tira es 1 menos esa parte, por 100.')]},
  linea: {f: 'takt', e: _('Escribe takt(minutos, eficiencia, demanda): devuelve cada cuántos segundos debe salir una prenda, con 1 decimal. La eficiencia llega en tanto por ciento.'), p: 'def takt(minutos, eficiencia, demanda):\n    return minutos/demanda', ref: 'def takt(minutos, eficiencia, demanda):\n    return round(minutos*60*eficiencia/100/demanda, 1)', casos: '[(450, 85, 300), (480, 100, 480)] + [(r.randrange(240, 960, 30), r.randrange(50, 100, 5), r.randint(60, 900)) for _ in range(6)]', pi: [_('Pasa los minutos a segundos: por 60.'), _('Solo se aprovecha una parte del turno: multiplica por eficiencia/100.')]},
  grafcet: {f: 'puede_bajar', e: _('Escribe puede_bajar(pieza, caliente, mano): devuelve True solo si hay pieza, la prensa está caliente y no se detecta ninguna mano. Se prueban las ocho combinaciones.'), p: 'def puede_bajar(pieza, caliente, mano):\n    return pieza', ref: 'def puede_bajar(pieza, caliente, mano):\n    return pieza and caliente and not mano', casos: '[(a, b, c) for a in (False, True) for b in (False, True) for c in (False, True)]', pi: [_('Las tres condiciones deben cumplirse a la vez: usa and.'), _('Para «no hay mano» escribe not mano.')]},
  robot: {f: 'alcanza', e: _('Un robot tiene dos brazos de longitudes l1 y l2. Escribe alcanza(x, y, l1, l2): devuelve True si la pinza puede llegar al punto (x, y). Cuidado: también hay una zona demasiado cercana.'), p: 'def alcanza(x, y, l1, l2):\n    distancia = (x**2 + y**2)**0.5\n    return True', ref: 'def alcanza(x, y, l1, l2):\n    distancia = (x**2 + y**2)**0.5\n    return abs(l1 - l2) <= distancia <= l1 + l2', casos: '[(3, 0, 35, 20), (40, 0, 35, 20), (60, 0, 35, 20)] + [(r.randint(-60, 60), r.randint(-60, 60), r.randint(20, 45), r.randint(15, 40)) for _ in range(9)]', pi: [_('Lo más lejos que llega es l1 + l2, con el brazo estirado.'), _('Con el brazo plegado queda a abs(l1 - l2) del centro: más cerca no puede.')]},
  logistica: {f: 'punto_pedido', e: _('Escribe punto_pedido(venta_dia, plazo, seguridad): devuelve con cuántas unidades en el almacén hay que volver a pedir.'), p: 'def punto_pedido(venta_dia, plazo, seguridad):\n    return seguridad', ref: 'def punto_pedido(venta_dia, plazo, seguridad):\n    return venta_dia*plazo + seguridad', casos: '[(200, 8, 400), (150, 45, 0)] + [(r.randint(50, 400), r.randint(2, 50), r.randint(0, 900)) for _ in range(6)]', pi: [_('Mientras llega el pedido se siguen vendiendo prendas: venta_dia por plazo.'), _('Suma el stock de seguridad.')]}
};
