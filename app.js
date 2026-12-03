const DATA_URL = "./data/processed/precios_por_hora.csv";
const SVG_NS = "http://www.w3.org/2000/svg";
const currency = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 });
const labels = {
  laboral: "Día laboral",
  sabado: "Sábado",
  domingo: "Domingo",
  superficie: "Superficie",
  subterraneo: "Subterráneo",
  mall: "Mall",
};

const elements = {
  comuna: document.querySelector("#filter-comuna"),
  day: document.querySelector("#filter-day"),
  type: document.querySelector("#filter-type"),
  status: document.querySelector("#data-status"),
  average: document.querySelector("#metric-average"),
  highest: document.querySelector("#metric-highest"),
  highestCaption: document.querySelector("#metric-highest-caption"),
  safety: document.querySelector("#metric-safety"),
  hourlyChart: document.querySelector("#hourly-chart"),
  ranking: document.querySelector("#commune-ranking"),
  reset: document.querySelector("#reset-filters"),
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) {
    throw new Error("El archivo CSV contiene una fila con comillas incompletas.");
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  const headers = rows.shift()?.map((header, index) =>
    index === 0 ? header.replace(/^\uFEFF/, "") : header
  );
  if (!headers?.length) {
    throw new Error("El archivo CSV no contiene encabezados.");
  }

  return rows
    .filter((values) => values.length === headers.length && values.some(Boolean))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]])));
}

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
  return element;
}

function setStatus(message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", isError);
}

function fillSelect(select, values, placeholder, format = (value) => value) {
  select.replaceChildren(new Option(placeholder, ""));
  values.forEach((value) => {
    select.add(new Option(format(value), value));
  });
}

function average(items, key) {
  return items.reduce((total, item) => total + item[key], 0) / items.length;
}

function groupBy(items, key) {
  const groups = new Map();
  items.forEach((item) => {
    const group = groups.get(item[key]) ?? [];
    group.push(item);
    groups.set(item[key], group);
  });
  return groups;
}

function renderHourlyChart(rows) {
  const svg = elements.hourlyChart;
  const width = 720;
  const height = 300;
  const padding = { top: 18, right: 18, bottom: 40, left: 68 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const hourly = [...groupBy(rows, "hora_num").entries()]
    .map(([hour, values]) => ({ hour: Number(hour), price: average(values, "precio_hora") }))
    .sort((left, right) => left.hour - right.hour);
  const maxPrice = Math.max(...hourly.map((point) => point.price));
  const axisMax = Math.ceil(maxPrice / 500) * 500;
  const x = (index) => padding.left + (index / Math.max(hourly.length - 1, 1)) * chartWidth;
  const y = (price) => padding.top + chartHeight - (price / axisMax) * chartHeight;

  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("aria-label", "Tarifa promedio por hora para la selección actual");

  for (let step = 0; step <= 4; step += 1) {
    const value = (axisMax / 4) * step;
    const position = y(value);
    const gridline = createSvgElement("line", {
      x1: padding.left,
      x2: width - padding.right,
      y1: position,
      y2: position,
      class: "chart-gridline",
    });
    const label = createSvgElement("text", {
      x: padding.left - 10,
      y: position + 4,
      "text-anchor": "end",
      class: "chart-axis-label",
    });
    label.textContent = `$${number.format(value)}`;
    svg.append(gridline, label);
  }

  if (hourly.length === 0) {
    return;
  }

  const points = hourly.map((point, index) => ({ ...point, x: x(index), y: y(point.price) }));
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const baseline = padding.top + chartHeight;
  const area = createSvgElement("path", {
    d: `${linePath} L${points.at(-1).x},${baseline} L${points[0].x},${baseline} Z`,
    class: "chart-area",
  });
  const line = createSvgElement("path", { d: linePath, class: "chart-line" });
  svg.append(area, line);

  points.forEach((point, index) => {
    const marker = createSvgElement("circle", {
      cx: point.x,
      cy: point.y,
      r: 3.5,
      class: "chart-point",
    });
    const title = createSvgElement("title");
    title.textContent = `${String(point.hour).padStart(2, "0")}:00 · ${currency.format(point.price)}`;
    marker.append(title);
    svg.append(marker);

    if (index % 2 === 0 || index === points.length - 1) {
      const label = createSvgElement("text", {
        x: point.x,
        y: height - 12,
        "text-anchor": "middle",
        class: "chart-axis-label",
      });
      label.textContent = `${String(point.hour).padStart(2, "0")}:00`;
      svg.append(label);
    }
  });
}

function renderRanking(rows) {
  const communes = [...groupBy(rows, "comuna").entries()]
    .map(([commune, values]) => ({ commune, price: average(values, "precio_hora") }))
    .sort((left, right) => right.price - left.price);
  const maxPrice = communes[0]?.price ?? 0;
  elements.ranking.replaceChildren();

  communes.forEach(({ commune, price }) => {
    const item = document.createElement("li");
    item.className = "ranking-item";

    const name = document.createElement("span");
    name.className = "ranking-name";
    name.textContent = commune;

    const track = document.createElement("span");
    track.className = "ranking-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.className = "ranking-fill";
    fill.style.width = `${(price / maxPrice) * 100}%`;
    track.append(fill);

    const value = document.createElement("span");
    value.className = "ranking-value";
    value.textContent = currency.format(price);

    item.append(name, track, value);
    elements.ranking.append(item);
  });
}

function renderMetrics(rows) {
  const byCommune = [...groupBy(rows, "comuna").entries()]
    .map(([commune, values]) => ({ commune, price: average(values, "precio_hora") }))
    .sort((left, right) => right.price - left.price);
  const topCommune = byCommune[0];

  elements.average.textContent = currency.format(average(rows, "precio_hora"));
  elements.highest.textContent = topCommune?.commune ?? "—";
  elements.highestCaption.textContent = topCommune
    ? `${currency.format(topCommune.price)} promedio por hora`
    : "por comuna";
  elements.safety.textContent = `${average(rows, "score_seguridad").toLocaleString("es-CL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} / 10`;
}

function updateDashboard(data) {
  const filtered = data.filter((row) =>
    (!elements.comuna.value || row.comuna === elements.comuna.value)
    && (!elements.day.value || row.tipo_dia === elements.day.value)
    && (!elements.type.value || row.tipo_estacionamiento === elements.type.value)
  );

  if (filtered.length === 0) {
    setStatus("No hay tarifas para esta combinación de filtros.", true);
    elements.average.textContent = "—";
    elements.highest.textContent = "—";
    elements.highestCaption.textContent = "sin resultados";
    elements.safety.textContent = "—";
    elements.hourlyChart.replaceChildren();
    elements.ranking.replaceChildren();
    return;
  }

  setStatus(`${number.format(filtered.length)} tarifas disponibles para esta selección.`);
  renderMetrics(filtered);
  renderHourlyChart(filtered);
  renderRanking(filtered);
}

async function loadDashboard() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`No se pudo cargar el archivo de tarifas (HTTP ${response.status}).`);
    }

    const rows = parseCsv(await response.text()).map((row, index) => {
      const parsed = {
        comuna: row.comuna,
        hora_num: Number(row.hora_num),
        tipo_dia: row.tipo_dia,
        tipo_estacionamiento: row.tipo_estacionamiento,
        precio_hora: Number(row.precio_hora),
        score_seguridad: Number(row.score_seguridad),
      };

      if (
        !parsed.comuna
        || !Number.isFinite(parsed.hora_num)
        || !Number.isFinite(parsed.precio_hora)
        || !Number.isFinite(parsed.score_seguridad)
      ) {
        throw new Error(`La fila ${index + 2} del archivo de tarifas no contiene valores válidos.`);
      }
      return parsed;
    });

    if (rows.length === 0) {
      throw new Error("El archivo de tarifas no contiene registros.");
    }

    fillSelect(
      elements.comuna,
      [...new Set(rows.map((row) => row.comuna))].sort((a, b) => a.localeCompare(b, "es")),
      "Todas las comunas"
    );
    fillSelect(
      elements.day,
      [...new Set(rows.map((row) => row.tipo_dia))],
      "Todos los días",
      (value) => labels[value] ?? value
    );
    fillSelect(
      elements.type,
      [...new Set(rows.map((row) => row.tipo_estacionamiento))],
      "Todos los tipos",
      (value) => labels[value] ?? value
    );

    [elements.comuna, elements.day, elements.type].forEach((select) => {
      select.addEventListener("change", () => updateDashboard(rows));
    });
    elements.reset.addEventListener("click", () => {
      elements.comuna.value = "";
      elements.day.value = "";
      elements.type.value = "";
      updateDashboard(rows);
    });

    updateDashboard(rows);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "No se pudieron cargar las tarifas.", true);
  }
}

loadDashboard();
