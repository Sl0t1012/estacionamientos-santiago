# Estacionamientos en Santiago

Explora y compara tarifas de referencia por comuna, horario y tipo de estacionamiento en Santiago de Chile.

![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-green)

## Descripción

Proyecto de análisis de datos que reúne herramientas para explorar precios de estacionamiento y organizar un flujo de datos reproducible. Incluye un dashboard web estático, un conjunto de datos de ejemplo, scripts de ETL y recolección, consultas SQL y una guía de conexión a Power BI.

### Dashboard web

El dashboard permite:

- Filtrar por comuna, tipo de día y tipo de estacionamiento.
- Comparar precio promedio por hora y comuna.
- Consultar el índice de seguridad referencial incluido en los datos.
- Explorar la evolución horaria y el ranking de precios por comuna.

El sitio se prepara para publicarse en GitHub Pages. La disponibilidad pública debe confirmarse después de que finalice y se valide el despliegue. Mientras tanto, puedes probarlo localmente siguiendo la sección [Vista local](#vista-local).

## Datos

El archivo `data/processed/precios_por_hora.csv` contiene un dataset sintético de 1.008 registros: 7 comunas, 16 horarios (07:00–22:00), 3 tipos de día y 3 tipos de estacionamiento.

> **Importante:** los precios y puntajes de seguridad son demostrativos. No son tarifas reales, datos en tiempo real ni recomendaciones para tomar decisiones.

Columnas principales:

| Campo | Descripción |
|---|---|
| `comuna` | Comuna de referencia |
| `hora`, `hora_num` | Hora y valor numérico para ordenar |
| `tipo_dia` | Laboral, sábado o domingo |
| `tipo_estacionamiento` | Superficie, subterráneo o mall |
| `precio_hora` | Tarifa sintética en CLP por hora |
| `score_seguridad` | Puntaje referencial de 0 a 10 |
| `zona` | Zona de referencia de la comuna |

## Tecnologías

- **Dashboard:** HTML, CSS y JavaScript sin frameworks ni servicios backend.
- **Procesamiento:** Python y pandas.
- **Almacenamiento y análisis:** SQLite y SQL.
- **Integraciones opcionales:** Google Maps Places API y Anthropic API.
- **Visualización complementaria:** Power BI.

## Estructura del proyecto

```text
.
├── app.js
├── index.html
├── styles.css
├── data/
│   └── processed/
│       └── precios_por_hora.csv
├── powerbi/
│   └── README_powerbi.md
├── sql/
│   ├── 01_schema.sql
│   └── 02_queries_analisis.sql
├── src/
│   ├── ai/
│   │   └── claude_enrichment.py
│   ├── etl/
│   │   └── generar_datos_ejemplo.py
│   └── scraping/
│       └── scraper.py
├── CONTRIBUTING.md
└── requirements.txt
```

## Comenzar

### Vista local

Solo necesitas Python 3 instalado. Desde la raíz del repositorio, inicia un servidor local:

```powershell
python -m http.server 8000
```

Abre <http://localhost:8000> en el navegador. No abras `index.html` directamente como archivo: el dashboard carga el CSV mediante HTTP.

### Generar los datos de ejemplo

Python 3.11 es la versión documentada para el entorno de análisis.

**Windows (PowerShell):**

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python src/etl/generar_datos_ejemplo.py
```

**macOS / Linux:**

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python src/etl/generar_datos_ejemplo.py
```

El script genera el CSV y la base SQLite en `data/processed/`. Al ejecutarlo, reemplaza esos archivos de salida.

## Integraciones opcionales

Las claves API solo son necesarias para ejecutar el scraping o el enriquecimiento con IA. Crea un archivo `.env` a partir de `.env.example` y agrega tus propias claves:

```powershell
Copy-Item .env.example .env
```

- `GOOGLE_MAPS_API_KEY`: permite al recolector consultar Google Maps Places. El script obtiene información de lugares y valoraciones; no extrae tarifas de estacionamiento.
- `ANTHROPIC_API_KEY`: permite clasificar descripciones y generar resúmenes con Anthropic.

Las llamadas a proveedores externos pueden tener costos. No compartas ni subas `.env` al repositorio.

```bash
python src/scraping/scraper.py
python src/ai/claude_enrichment.py
```

El recolector guarda los resultados en `data/raw/`. La integración de IA incluye ejemplos de clasificación y generación de resúmenes.

## Power BI y SQL

- Para importar el CSV y consultar medidas DAX, sigue la [guía de Power BI](powerbi/README_powerbi.md).
- El esquema relacional está en `sql/01_schema.sql` y las consultas de análisis en `sql/02_queries_analisis.sql`.

## Contribuir

El repositorio utiliza un flujo Git simplificado con ramas y Pull Requests. Revisa [CONTRIBUTING.md](CONTRIBUTING.md) para conocer las convenciones de ramas, revisión y versionado.

## Licencia

Este proyecto se distribuye bajo la licencia [MIT](LICENSE).

## Autor

**Gonzalo Vergara Espinoza** · Analista de Sistemas | Data Analyst

[GitHub](https://github.com/Sl0t1012) · [LinkedIn](https://www.linkedin.com/in/gonzalovergara-c)
