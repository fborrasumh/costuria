# CosturIA

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25538081.svg)](https://doi.org/10.5281/zenodo.25538081)

Una prenda recorre ocho estaciones, del figurín al reparto, con Python real en el navegador. Aplicación web de un solo fichero para **Automatización y Robotización de la Producción** (8529), Grado en Gestión, Tecnología y Moda, Universidad Miguel Hernández de Elche.

**Usar la app:** https://fborrasumh.github.io/costuria/

**Idiomas:** español (por defecto), inglés y portugués; selector en la barra superior (o `?lang=en` / `?lang=pt`).

## Qué hace

Cada estudiante escribe una semilla y recibe una microempresa: prenda, tejido, tallas y demanda. La salida de cada estación es la entrada de la siguiente.

| Estación | Unidad | Qué calcula Python |
|---|---|---|
| 1. Diseño | U1 | Figurín a partir de medidas; paleta de una foto con k-means |
| 2. Conjunto | U1 | Recomendador por color, formalidad y clima, con todas las notas a la vista |
| 3. Patrón | U2 | Trazado, escalado de cinco tallas, PDF a tamaño real con regla de 10 cm, DXF y SVG |
| 4. Marcada | U2 | Encaje de piezas en la tela, retal y consumo; Shapely comprueba que no hay solapes |
| 5. Línea | U2 | Takt, equilibrado por peso posicional, cuello de botella y niveles de automatización |
| 6. Grafcet | U2 | Editor, simulador de una prensa, detección de fallos y peligros, cronograma |
| 7. Robot | U3 | Requisitos y comparación ponderada; un SCARA ejecuta el programa del estudiante |
| 8. Logística | U4 | Previsión de ventas, punto de pedido, lote económico, ruta 2-opt, CO₂ y coste |

- **Hilo digital:** se cambia una sola decisión y se ve el efecto en once indicadores.
- **Código:** el Python de cada estación se puede leer, modificar, restaurar y llevar a Google Colab (`.ipynb`). Hay ocho retos cortos que se corrigen solos.
- **Práctica:** 24 preguntas de concepto y 8 problemas con solución calculada; elige el objetivo menos dominado y explica por qué. Simulacro con penalización configurable.
- **Informe de prácticas** en Word, organizado por las cinco prácticas de la guía docente.
- **Profesorado:** semillas para el grupo, comprobación de entregas repitiendo los cálculos, preguntas más falladas y banco en formato GIFT para Moodle.

## Sin IA generativa

No hay claves ni modelos de lenguaje. La IA que se trabaja es aprendizaje automático clásico (k-means y regresión lineal, con scikit-learn). Las estaciones 1 a 3 enlazan con GenImOda, GenOutFitS y GenPatModa, de Rafael Puerto, para comparar los dos enfoques.

## Tecnología

Pyodide 0.27.7 (Python en WebAssembly), NumPy, Shapely y scikit-learn, todos de código abierto. Se descargan desde jsDelivr: unos 20 MB la primera vez y unos 30 MB más al usar k-means o la previsión. Sin conexión funcionan el ejemplo resuelto y la práctica.

## Privacidad

Los datos, la foto y el código se quedan en el navegador. No hay servidor. Solo sale lo que la persona descarga y entrega.

## Límites

- Tiempos de costura, precios, tablas de tallas, robots, plazos y distancias son **valores didácticos**. Sirven para comparar decisiones, no para presupuestar ni para sustituir una evaluación de riesgos.
- La marcada y la ruta son heurísticas: no garantizan el óptimo.
- El Grafcet no incluye forzados, macroetapas ni paro de emergencia. El robot simulado es un SCARA visto en planta.
- Los factores de CO₂ son medias de la UE-27 en 2018 (Fraunhofer ISI y CE Delft, *Methodology for GHG Efficiency of Transport Modes*, 2021) y solo cubren el transporte.
- La huella de las entregas detecta cambios hechos a mano, pero no demuestra la autoría.
- No se ha medido su efecto en el aprendizaje. Investigarlo exigiría la aprobación del comité de ética, consentimiento informado y RGPD.

## Adaptarla a otra asignatura

La guía, las empresas, los mandos y la teoría están en `src/datos.js`; las preguntas, en `src/banco.js`; los cálculos, en `py/`.

```bash
python3 genera.py && python3 build.py            # monta index.html
python3 tests/motores_test.py                    # motores frente a cálculos independientes
PYODIDE_DIR=/ruta/pyodide python3 tests/navegador_test.py   # navegador con Pyodide real
```

## Autoría

Rafael Puerto Manchón, Francisco José Soler Mora y Fernando Borrás Rocher (Universidad Miguel Hernández de Elche).

A partir de GenImOda, GenOutFitS y GenPatModa, las apps de moda de Rafael Puerto para esta asignatura.

ORCID: Rafael Puerto Manchón [0000-0003-2326-2743](https://orcid.org/0000-0003-2326-2743) · Francisco José Soler Mora [0009-0006-7396-6596](https://orcid.org/0009-0006-7396-6596) · Fernando Borrás Rocher [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)

## Cómo citar

Puerto Manchón, R., Soler Mora, F. J. y Borrás Rocher, F. (2026). *CosturIA* (v1.0.0) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25538081

## Licencia

MIT. Véase [LICENSE](LICENSE).
