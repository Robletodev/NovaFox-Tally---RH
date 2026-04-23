document.documentElement.classList.add("js");

const DB_NAME = "nova-rh-db";
const DB_VERSION = 1;
const EMPLOYEE_STORE = "employees";
const META_STORE = "meta";

const defaultSchema = {
  EMPLEADOS: {
    title: "Datos del empleado",
    description: "Informacion principal para identificar y clasificar al colaborador.",
    fields: [
      { key: "ID_Empleado", label: "ID empleado", type: "text", required: true },
      { key: "Nombre", label: "Nombre", type: "text", required: true },
      { key: "Apellido", label: "Apellido", type: "text", required: true },
      { key: "Fecha_Ingreso", label: "Fecha de ingreso", type: "date" },
      { key: "Cedula / Dimex", label: "Cedula / Dimex", type: "text", required: true },
      {
        key: "Genero",
        label: "Genero",
        type: "select",
        options: ["Femenino", "Masculino", "No binario", "Prefiero no indicarlo"]
      },
      { key: "Telefono", label: "Telefono", type: "tel" },
      { key: "Correo", label: "Correo", type: "email" },
      { key: "Nacionalidad", label: "Nacionalidad", type: "text" },
      { key: "Tienda", label: "Tienda", type: "text" },
      { key: "Puesto", label: "Puesto", type: "text" },
      {
        key: "Jornada",
        label: "Jornada",
        type: "select",
        options: ["Tiempo completo", "Medio tiempo", "Temporal", "Por horas"]
      },
      { key: "Horario", label: "Horario", type: "text" },
      { key: "Salario", label: "Salario", type: "number" },
      { key: "Jefe_Directo", label: "Jefe directo", type: "text" },
      { key: "Incapacidades repotadas", label: "Incapacidades reportadas", type: "textarea" },
      { key: "sociedad", label: "Sociedad", type: "text" },
      {
        key: "Estado_actual",
        label: "Estado actual",
        type: "select",
        options: ["Activo", "Baja", "Renuncia", "Suspendido"]
      }
    ]
  },
  SALARIOS: {
    title: "Salarios",
    description: "Condiciones salariales y actualizaciones economicas.",
    fields: [
      { key: "ID_Salario", label: "ID salario", type: "text" },
      { key: "ID_Empleado", label: "ID empleado relacionado", type: "text" },
      { key: "Salario_Base", label: "Salario base", type: "number" },
      { key: "Moneda", label: "Moneda", type: "select", options: ["CRC", "USD", "EUR"] },
      { key: "Tipo_Pago", label: "Tipo de pago", type: "text" },
      { key: "Bonificaciones", label: "Bonificaciones", type: "number" },
      { key: "Comisiones", label: "Comisiones", type: "number" },
      { key: "Deducciones", label: "Deducciones", type: "number" },
      { key: "Salario_Neto", label: "Salario neto", type: "number" },
      { key: "Fecha_Actualizacion", label: "Fecha de actualizacion", type: "date" }
    ]
  },
  ASISTENCIA: {
    title: "Asistencia",
    description: "Registro de asistencia y jornada laboral.",
    fields: [
      { key: "ID_Asistencia", label: "ID asistencia", type: "text" },
      { key: "ID_Empleado", label: "ID empleado relacionado", type: "text" },
      { key: "Fecha", label: "Fecha", type: "date" },
      { key: "Hora_Entrada", label: "Hora de entrada", type: "text" },
      { key: "Hora_Salida", label: "Hora de salida", type: "text" },
      { key: "Horas_Trabajadas", label: "Horas trabajadas", type: "number" },
      {
        key: "Estado",
        label: "Estado",
        type: "select",
        options: ["Presente", "Ausente", "Tarde", "Permiso"]
      }
    ]
  },
  DESEMPENO: {
    title: "Desempeno",
    description: "KPI, evaluaciones y observaciones del colaborador.",
    fields: [
      { key: "ID_Evaluacion", label: "ID evaluacion", type: "text" },
      { key: "ID_Empleado", label: "ID empleado relacionado", type: "text" },
      { key: "Fecha_Evaluacion", label: "Fecha de evaluacion", type: "date" },
      { key: "KPI_1", label: "KPI 1", type: "text" },
      { key: "KPI_2", label: "KPI 2", type: "text" },
      { key: "KPI_3", label: "KPI 3", type: "text" },
      { key: "Calificacion_Final", label: "Calificacion final", type: "number" },
      { key: "Comentarios", label: "Comentarios", type: "textarea" },
      { key: "Evaluador", label: "Evaluador", type: "text" }
    ]
  },
  DOCUMENTOS: {
    title: "Documentos",
    description: "Archivos y observaciones asociadas al expediente.",
    fields: [
      { key: "ID_Documento", label: "ID documento", type: "text" },
      { key: "ID_Empleado", label: "ID empleado relacionado", type: "text" },
      { key: "Tipo_Documento", label: "Tipo de documento", type: "text" },
      { key: "Nombre_Archivo", label: "Nombre del archivo", type: "text" },
      { key: "Fecha_Carga", label: "Fecha de carga", type: "date" },
      { key: "Observaciones", label: "Observaciones", type: "textarea" }
    ]
  },
  DATOS_LEGALES: {
    title: "Datos legales",
    description: "Informacion legal y de afiliacion del colaborador.",
    fields: [
      { key: "ID_Legal", label: "ID legal", type: "text" },
      { key: "ID_Empleado", label: "ID empleado relacionado", type: "text" },
      { key: "Numero_CCSS", label: "Numero CCSS", type: "text" },
      { key: "Poliza_INS", label: "Poliza INS", type: "text" },
      { key: "Beneficiarios", label: "Beneficiarios", type: "textarea" },
      { key: "Fecha_Afiliacion", label: "Fecha de afiliacion", type: "date" }
    ]
  }
};

const state = {
  db: null,
  schema: structuredClone(defaultSchema),
  employees: [],
  selectedEmployeeId: null,
  activeCategory: "EMPLEADOS",
  editingId: null
};

const elements = {
  totalEmployees: document.querySelector("#total-employees"),
  totalEmployeesCaption: document.querySelector("#total-employees-caption"),
  totalResignations: document.querySelector("#total-resignations"),
  totalResignationsCaption: document.querySelector("#total-resignations-caption"),
  totalGroups: document.querySelector("#total-groups"),
  totalGroupsCaption: document.querySelector("#total-groups-caption"),
  registeredChart: document.querySelector("#registered-chart"),
  resignationsChart: document.querySelector("#resignations-chart"),
  searchInput: document.querySelector("#employee-search"),
  searchButton: document.querySelector("#search-button"),
  clearSearch: document.querySelector("#clear-search"),
  resultsCount: document.querySelector("#results-count"),
  searchResults: document.querySelector("#search-results"),
  detailPlaceholder: document.querySelector("#detail-placeholder"),
  employeeDetail: document.querySelector("#employee-detail"),
  detailGroupLabel: document.querySelector("#detail-group-label"),
  detailName: document.querySelector("#detail-name"),
  detailRole: document.querySelector("#detail-role"),
  detailSections: document.querySelector("#detail-sections"),
  groupBoard: document.querySelector("#group-board"),
  openRegisterButtons: document.querySelectorAll("#open-register-modal, #hero-register, #action-register"),
  focusSearchButtons: document.querySelectorAll("#focus-search-button, #action-search"),
  openFieldButtons: document.querySelectorAll("#open-field-modal, #inline-add-field"),
  openCategoryButtons: document.querySelectorAll("#open-category-modal, #inline-add-category"),
  categoryTabs: document.querySelector("#category-tabs"),
  formSections: document.querySelector("#form-sections"),
  employeeForm: document.querySelector("#employee-form"),
  employeeModal: document.querySelector("#employee-modal"),
  fieldModal: document.querySelector("#field-modal"),
  categoryModal: document.querySelector("#category-modal"),
  fieldForm: document.querySelector("#field-form"),
  categoryForm: document.querySelector("#category-form"),
  fieldCategory: document.querySelector("#field-category"),
  fieldType: document.querySelector("#field-type"),
  fieldOptionsControl: document.querySelector("#field-options-control"),
  fieldOptions: document.querySelector("#field-options"),
  fieldLabel: document.querySelector("#field-label"),
  categoryName: document.querySelector("#category-name"),
  categoryDescription: document.querySelector("#category-description"),
  formStatus: document.querySelector("#form-status"),
  databaseStatus: document.querySelector("#database-status"),
  exportPdf: document.querySelector("#export-pdf"),
  shareRecord: document.querySelector("#share-record"),
  editRecord: document.querySelector("#edit-record"),
  deleteRecord: document.querySelector("#delete-record")
};

async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(EMPLOYEE_STORE)) {
        const employeeStore = db.createObjectStore(EMPLOYEE_STORE, { keyPath: "id" });
        employeeStore.createIndex("searchIndex", "searchIndex", { unique: false });
      }

      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getMeta(key) {
  const transaction = state.db.transaction(META_STORE, "readonly");
  const store = transaction.objectStore(META_STORE);
  const result = await transactionPromise(store.get(key));
  return result ? result.value : null;
}

async function setMeta(key, value) {
  const transaction = state.db.transaction(META_STORE, "readwrite");
  const store = transaction.objectStore(META_STORE);
  await transactionPromise(store.put({ key, value }));
}

async function getAllEmployees() {
  const transaction = state.db.transaction(EMPLOYEE_STORE, "readonly");
  const store = transaction.objectStore(EMPLOYEE_STORE);
  const result = await transactionPromise(store.getAll());
  return result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

async function saveEmployeeRecord(employee) {
  const transaction = state.db.transaction(EMPLOYEE_STORE, "readwrite");
  const store = transaction.objectStore(EMPLOYEE_STORE);
  await transactionPromise(store.put(employee));
}

async function deleteEmployeeRecord(employeeId) {
  const transaction = state.db.transaction(EMPLOYEE_STORE, "readwrite");
  const store = transaction.objectStore(EMPLOYEE_STORE);
  await transactionPromise(store.delete(employeeId));
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function sanitizeText(value) {
  if (value == null) {
    return "";
  }

  return String(value).trim();
}

function escapeHtml(value) {
  return sanitizeText(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function buildSearchIndex(record) {
  const employee = record.data.EMPLEADOS || {};
  return [
    employee.Nombre,
    employee.Apellido,
    employee["Cedula / Dimex"],
    employee.ID_Empleado,
    employee.Tienda,
    employee.sociedad,
    employee.Correo
  ].map(sanitizeText).join(" ").toLowerCase();
}

function createEmptyRecordFromSchema() {
  return Object.fromEntries(
    Object.entries(state.schema).map(([categoryKey, category]) => [
      categoryKey,
      Object.fromEntries(category.fields.map((field) => [field.key, ""]))
    ])
  );
}

function getStatus(record) {
  return sanitizeText(record.data.EMPLEADOS?.Estado_actual || "Activo");
}

function isResignation(record) {
  return /baja|renuncia|retiro|inactivo/i.test(getStatus(record));
}

function isSuspended(record) {
  return /suspendido/i.test(getStatus(record));
}

function getGroupKey(record) {
  const employee = record.data.EMPLEADOS || {};
  const tienda = sanitizeText(employee.Tienda) || "Sin tienda";
  const sociedad = sanitizeText(employee.sociedad) || "Sin sociedad";
  return `${tienda} | ${sociedad}`;
}

function getEmployeeDisplayName(record) {
  const employee = record.data.EMPLEADOS || {};
  return `${sanitizeText(employee.Nombre)} ${sanitizeText(employee.Apellido)}`.trim() || "Empleado sin nombre";
}

function getEmployeeRole(record) {
  return sanitizeText(record.data.EMPLEADOS?.Puesto) || "Puesto pendiente";
}

function getEmployeeIdentifier(record) {
  const employee = record.data.EMPLEADOS || {};
  return sanitizeText(employee["Cedula / Dimex"] || employee.ID_Empleado || "Sin identificacion");
}

function getFieldValue(record, categoryKey, fieldKey) {
  return sanitizeText(record.data?.[categoryKey]?.[fieldKey]);
}

function countUniqueGroups(employees) {
  return new Set(employees.map(getGroupKey)).size;
}

function drawEmptyChart(canvas, message) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas;

  context.clearRect(0, 0, width, height);
  context.fillStyle = "rgba(255, 255, 255, 0.03)";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(173, 195, 231, 0.08)";
  context.setLineDash([8, 8]);
  context.strokeRect(18, 18, width - 36, height - 36);
  context.setLineDash([]);
  context.fillStyle = "#9bb1d5";
  context.font = "16px Segoe UI";
  context.textAlign = "center";
  context.fillText(message, width / 2, height / 2);
}

function drawRegisteredChart() {
  const canvas = elements.registeredChart;
  const context = canvas.getContext("2d");
  const total = state.employees.length;
  const active = state.employees.filter((employee) => !isResignation(employee) && !isSuspended(employee)).length;
  const resignations = state.employees.filter((employee) => isResignation(employee)).length;
  const suspended = state.employees.filter((employee) => isSuspended(employee)).length;

  context.clearRect(0, 0, canvas.width, canvas.height);

  if (!total) {
    drawEmptyChart(canvas, "Registra empleados para activar este grafico");
    return;
  }

  const data = [
    { label: "Activos", value: active, color: "#34d6c2" },
    { label: "Bajas", value: resignations, color: "#ff6d78" },
    { label: "Suspendidos", value: suspended, color: "#f4b35f" }
  ].filter((item) => item.value > 0);

  const centerX = 126;
  const centerY = 142;
  const radius = 84;
  const lineWidth = 22;
  let startAngle = -Math.PI / 2;

  context.lineCap = "round";

  data.forEach((item) => {
    const slice = (item.value / total) * Math.PI * 2;
    context.beginPath();
    context.strokeStyle = item.color;
    context.lineWidth = lineWidth;
    context.arc(centerX, centerY, radius, startAngle, startAngle + slice);
    context.stroke();
    startAngle += slice;
  });

  context.fillStyle = "#eef4ff";
  context.font = "700 36px Segoe UI";
  context.textAlign = "center";
  context.fillText(String(total), centerX, centerY + 8);
  context.font = "14px Segoe UI";
  context.fillStyle = "#9bb1d5";
  context.fillText("Total registrados", centerX, centerY + 32);

  data.forEach((item, index) => {
    const top = 68 + index * 62;
    context.fillStyle = "rgba(255, 255, 255, 0.04)";
    roundRect(context, 248, top - 20, 226, 46, 16, true, false);
    context.fillStyle = item.color;
    context.beginPath();
    context.arc(272, top + 2, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#eef4ff";
    context.font = "600 16px Segoe UI";
    context.textAlign = "left";
    context.fillText(item.label, 290, top + 6);
    context.textAlign = "right";
    context.fillText(String(item.value), 456, top + 6);
  });
}

function drawResignationsChart() {
  const canvas = elements.resignationsChart;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);

  const resignations = state.employees.filter((employee) => isResignation(employee));

  if (!resignations.length) {
    drawEmptyChart(canvas, "Aun no hay bajas registradas por agrupacion");
    return;
  }

  const grouped = Object.entries(
    resignations.reduce((accumulator, employee) => {
      const key = getGroupKey(employee);
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxValue = Math.max(...grouped.map((entry) => entry[1]));
  const baseX = 72;
  const baseY = 232;
  const chartWidth = 390;
  const barGap = 18;
  const barWidth = (chartWidth - barGap * (grouped.length - 1)) / grouped.length;
  const colors = ["#ff6d78", "#f4b35f", "#54a9ff", "#34d6c2", "#f5789f"];

  context.strokeStyle = "rgba(173, 195, 231, 0.12)";
  context.lineWidth = 1;

  for (let step = 0; step <= maxValue; step += 1) {
    const y = baseY - (step / Math.max(maxValue, 1)) * 150;
    context.beginPath();
    context.moveTo(baseX, y);
    context.lineTo(baseX + chartWidth, y);
    context.stroke();
  }

  grouped.forEach(([label, value], index) => {
    const x = baseX + index * (barWidth + barGap);
    const height = (value / Math.max(maxValue, 1)) * 150;
    const y = baseY - height;
    const color = colors[index % colors.length];

    context.fillStyle = color;
    roundRect(context, x, y, barWidth, height, 14, true, false);
    context.fillStyle = "#eef4ff";
    context.font = "700 15px Segoe UI";
    context.textAlign = "center";
    context.fillText(String(value), x + barWidth / 2, y - 10);
    context.fillStyle = "#9bb1d5";
    context.font = "12px Segoe UI";
    wrapCanvasText(context, shortenLabel(label, 22), x + barWidth / 2, baseY + 18, barWidth + 14, 14);
  });
}

function shortenLabel(value, maxLength) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
}

function wrapCanvasText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let lineIndex = 0;

  words.forEach((word) => {
    const testLine = `${line}${word} `;
    const measured = context.measureText(testLine);
    if (measured.width > maxWidth && line) {
      context.fillText(line.trim(), x, y + lineIndex * lineHeight);
      line = `${word} `;
      lineIndex += 1;
    } else {
      line = testLine;
    }
  });

  if (line) {
    context.fillText(line.trim(), x, y + lineIndex * lineHeight);
  }
}

function roundRect(context, x, y, width, height, radius, fill, stroke) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();

  if (fill) {
    context.fill();
  }

  if (stroke) {
    context.stroke();
  }
}

function renderMetrics() {
  const total = state.employees.length;
  const resignations = state.employees.filter((employee) => isResignation(employee)).length;
  const groups = countUniqueGroups(state.employees);
  const active = state.employees.filter((employee) => !isResignation(employee) && !isSuspended(employee)).length;

  elements.totalEmployees.textContent = String(total);
  elements.totalEmployeesCaption.textContent = total ? `${active} activos en la base local` : "Base inicial vacia";
  elements.totalResignations.textContent = String(resignations);
  elements.totalResignationsCaption.textContent = resignations ? "Movimientos de salida registrados" : "Sin movimientos de salida";
  elements.totalGroups.textContent = String(groups);
  elements.totalGroupsCaption.textContent = groups ? "Tiendas o sociedades detectadas" : "Sin agrupaciones aun";
}

function renderSearchResults(query = "") {
  const normalized = sanitizeText(query).toLowerCase();
  const employees = normalized
    ? state.employees.filter((employee) => employee.searchIndex.includes(normalized))
    : state.employees;

  elements.resultsCount.textContent = `${employees.length} resultado${employees.length === 1 ? "" : "s"}`;

  if (!employees.length) {
    elements.searchResults.innerHTML = `
      <div class="empty-state">
        No se encontraron empleados con ese criterio. Prueba con cedula, nombre o apellido.
      </div>
    `;
    return;
  }

  elements.searchResults.innerHTML = employees.map((employee) => {
    const selectedClass = employee.id === state.selectedEmployeeId ? "is-selected" : "";
    const status = getStatus(employee);
    const statusBadge = isResignation(employee) ? `<span class="badge badge--danger">${escapeHtml(status)}</span>` : `<span class="badge">${escapeHtml(status)}</span>`;

    return `
      <button class="result-card ${selectedClass}" type="button" data-employee-id="${employee.id}">
        <span class="results-list__meta">${escapeHtml(getGroupKey(employee))}</span>
        <strong>${escapeHtml(getEmployeeDisplayName(employee))}</strong>
        <p>${escapeHtml(getEmployeeRole(employee))}</p>
        <div class="group-card__meta">
          <span class="badge">Cedula: ${escapeHtml(getEmployeeIdentifier(employee))}</span>
          ${statusBadge}
        </div>
      </button>
    `;
  }).join("");
}

function renderEmployeeDetail() {
  const employee = state.employees.find((item) => item.id === state.selectedEmployeeId);

  if (!employee) {
    elements.detailPlaceholder.hidden = false;
    elements.employeeDetail.hidden = true;
    return;
  }

  elements.detailPlaceholder.hidden = true;
  elements.employeeDetail.hidden = false;
  elements.detailGroupLabel.textContent = getGroupKey(employee);
  elements.detailName.textContent = getEmployeeDisplayName(employee);
  elements.detailRole.textContent = `${getEmployeeRole(employee)} · ${getStatus(employee)}`;

  elements.detailSections.innerHTML = Object.entries(state.schema).map(([categoryKey, category]) => {
    const filledFields = category.fields.filter((field) => getFieldValue(employee, categoryKey, field.key));

    if (!filledFields.length) {
      return "";
    }

    return `
      <section class="detail-block">
        <span class="detail-tag">${escapeHtml(category.title)}</span>
        <h4>${escapeHtml(category.description || "Datos registrados")}</h4>
        <div class="detail-grid">
          ${filledFields.map((field) => `
            <div class="detail-item">
              <span>${escapeHtml(field.label)}</span>
              <strong>${escapeHtml(getFieldValue(employee, categoryKey, field.key))}</strong>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }).join("");
}

function renderGroups() {
  if (!state.employees.length) {
    elements.groupBoard.innerHTML = `
      <div class="empty-state">
        Cuando empieces a registrar empleados, aqui veras las agrupaciones por tienda y sociedad.
      </div>
    `;
    return;
  }

  const groupsMap = state.employees.reduce((accumulator, employee) => {
    const key = getGroupKey(employee);
    const current = accumulator[key] || { total: 0, resignations: 0, roles: new Set() };
    current.total += 1;
    current.roles.add(getEmployeeRole(employee));
    if (isResignation(employee)) {
      current.resignations += 1;
    }
    accumulator[key] = current;
    return accumulator;
  }, {});

  const sortedGroups = Object.entries(groupsMap).sort((a, b) => b[1].total - a[1].total);

  elements.groupBoard.innerHTML = sortedGroups.map(([groupKey, info]) => `
    <article class="group-card">
      <span class="section-tag">Agrupacion</span>
      <h4>${escapeHtml(groupKey)}</h4>
      <p>${info.total} empleado${info.total === 1 ? "" : "s"} registrados</p>
      <div class="group-card__meta">
        <span class="badge">Bajas: ${info.resignations}</span>
        <span class="badge">Roles: ${info.roles.size}</span>
      </div>
    </article>
  `).join("");
}

function renderCategoryTabs() {
  elements.categoryTabs.innerHTML = Object.entries(state.schema).map(([categoryKey, category]) => `
    <button
      class="tab-button ${state.activeCategory === categoryKey ? "is-active" : ""}"
      type="button"
      data-category-tab="${categoryKey}"
    >
      ${escapeHtml(category.title)}
    </button>
  `).join("");

  elements.fieldCategory.innerHTML = Object.entries(state.schema).map(([categoryKey, category]) => `
    <option value="${escapeHtml(categoryKey)}">${escapeHtml(category.title)}</option>
  `).join("");

  if (state.schema[state.activeCategory]) {
    elements.fieldCategory.value = state.activeCategory;
  }
}

function renderFormSections(recordData = createEmptyRecordFromSchema()) {
  elements.formSections.innerHTML = Object.entries(state.schema).map(([categoryKey, category]) => `
    <section class="form-section ${state.activeCategory === categoryKey ? "is-active" : ""}" data-category-section="${categoryKey}">
      <div class="form-section__header">
        <span class="section-tag">${escapeHtml(category.title)}</span>
        <h4>${escapeHtml(category.description || "Completa la informacion de esta categoria.")}</h4>
      </div>
      <div class="form-grid">
        ${category.fields.length ? category.fields.map((field) => renderFieldControl(categoryKey, field, recordData?.[categoryKey]?.[field.key] ?? "")).join("") : `
          <div class="empty-state">Esta categoria aun no tiene campos. Agrega uno para empezar.</div>
        `}
      </div>
    </section>
  `).join("");
}

function renderFieldControl(categoryKey, field, currentValue) {
  const id = `${slugify(categoryKey)}-${slugify(field.key)}`;
  const fullWidth = field.type === "textarea" ? "form-control--full" : "";
  const value = sanitizeText(currentValue);
  const safeValue = escapeHtml(value);
  const required = field.required ? "required" : "";
  const name = `${categoryKey}__${field.key}`;

  if (field.type === "textarea") {
    return `
      <label class="form-control ${fullWidth}">
        <span>${escapeHtml(field.label)}</span>
        <textarea id="${id}" name="${escapeHtml(name)}" rows="4" ${required}>${safeValue}</textarea>
      </label>
    `;
  }

  if (field.type === "select") {
    const options = (field.options || []).map((option) => `
      <option value="${escapeHtml(option)}" ${option === value ? "selected" : ""}>${escapeHtml(option)}</option>
    `).join("");

    return `
      <label class="form-control">
        <span>${escapeHtml(field.label)}</span>
        <select id="${id}" name="${escapeHtml(name)}" ${required}>
          <option value="">Selecciona una opcion</option>
          ${options}
        </select>
      </label>
    `;
  }

  return `
    <label class="form-control">
      <span>${escapeHtml(field.label)}</span>
      <input
        id="${id}"
        name="${escapeHtml(name)}"
        type="${escapeHtml(field.type || "text")}"
        value="${safeValue}"
        ${required}
      >
    </label>
  `;
}

function setActiveCategory(categoryKey) {
  state.activeCategory = categoryKey;
  renderCategoryTabs();
  document.querySelectorAll("[data-category-section]").forEach((section) => {
    section.classList.toggle("is-active", section.getAttribute("data-category-section") === categoryKey);
  });
}

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.hidden = true;
  if (![elements.employeeModal, elements.fieldModal, elements.categoryModal].some((item) => !item.hidden)) {
    document.body.style.overflow = "";
  }
}

function openEmployeeModal(record = null) {
  state.editingId = record?.id || null;
  state.activeCategory = "EMPLEADOS";
  elements.formStatus.textContent = state.editingId
    ? "Estas actualizando un expediente existente en la base local."
    : "Los datos se guardan en la base local del navegador.";
  document.querySelector("#employee-modal-title").textContent = state.editingId ? "Editar empleado" : "Registrar empleado";
  renderCategoryTabs();
  renderFormSections(record?.data || createEmptyRecordFromSchema());
  openModal(elements.employeeModal);
}

function getCurrentFormDraft() {
  if (elements.employeeModal.hidden) {
    return null;
  }

  const formData = new FormData(elements.employeeForm);
  const draft = createEmptyRecordFromSchema();

  for (const [name, value] of formData.entries()) {
    const [categoryKey, fieldKey] = name.split("__");
    if (!draft[categoryKey]) {
      draft[categoryKey] = {};
    }
    draft[categoryKey][fieldKey] = sanitizeText(value);
  }

  return draft;
}

function createEmployeeFromForm(formData) {
  const data = createEmptyRecordFromSchema();

  for (const [name, value] of formData.entries()) {
    const [categoryKey, fieldKey] = name.split("__");
    if (!data[categoryKey]) {
      data[categoryKey] = {};
    }
    data[categoryKey][fieldKey] = sanitizeText(value);
  }

  const existing = state.employees.find((employee) => employee.id === state.editingId);
  const employee = {
    id: existing?.id || (crypto.randomUUID ? crypto.randomUUID() : `emp-${Date.now()}`),
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    data
  };

  employee.searchIndex = buildSearchIndex(employee);
  return employee;
}

async function refreshData({ preserveSelection = true, query = null } = {}) {
  const previousSelection = preserveSelection ? state.selectedEmployeeId : null;
  state.employees = await getAllEmployees();

  if (previousSelection && state.employees.some((employee) => employee.id === previousSelection)) {
    state.selectedEmployeeId = previousSelection;
  } else {
    state.selectedEmployeeId = state.employees[0]?.id || null;
  }

  renderMetrics();
  drawRegisteredChart();
  drawResignationsChart();
  renderSearchResults(query ?? elements.searchInput.value);
  renderEmployeeDetail();
  renderGroups();
}

async function handleEmployeeSubmit(event) {
  event.preventDefault();
  const formData = new FormData(elements.employeeForm);
  const employee = createEmployeeFromForm(formData);
  await saveEmployeeRecord(employee);
  closeModal(elements.employeeModal);
  elements.employeeForm.reset();
  state.selectedEmployeeId = employee.id;
  await refreshData({ preserveSelection: true });
}

async function handleDeleteSelectedRecord() {
  const record = state.employees.find((employee) => employee.id === state.selectedEmployeeId);

  if (!record) {
    return;
  }

  const employeeName = getEmployeeDisplayName(record);
  const employeeId = getEmployeeIdentifier(record);
  const confirmed = window.confirm(
    `¿Estas seguro de querer borrar el registro de ${employeeName} (${employeeId})?\n\nEsta accion eliminara el expediente de la base de datos local y no se puede deshacer.`
  );

  if (!confirmed) {
    return;
  }

  await deleteEmployeeRecord(record.id);
  state.selectedEmployeeId = null;
  await refreshData({ preserveSelection: false });
}

async function handleAddField(event) {
  event.preventDefault();
  const currentDraft = getCurrentFormDraft();
  const categoryKey = elements.fieldCategory.value;
  const label = sanitizeText(elements.fieldLabel.value);
  const type = elements.fieldType.value;
  const options = sanitizeText(elements.fieldOptions.value)
    .split(",")
    .map((option) => option.trim())
    .filter(Boolean);

  if (!label) {
    return;
  }

  const fieldKey = label;
  const category = state.schema[categoryKey];

  if (!category) {
    return;
  }

  if (category.fields.some((field) => slugify(field.key) === slugify(fieldKey))) {
    alert("Ese campo ya existe dentro de la categoria seleccionada.");
    return;
  }

  category.fields.push({
    key: fieldKey,
    label,
    type,
    options: type === "select" ? options : undefined
  });

  await setMeta("schema", state.schema);
  renderCategoryTabs();
  renderFormSections(currentDraft || createEmptyRecordFromSchema());
  elements.fieldForm.reset();
  elements.fieldOptionsControl.hidden = true;
  closeModal(elements.fieldModal);
}

async function handleAddCategory(event) {
  event.preventDefault();
  const currentDraft = getCurrentFormDraft();
  const title = sanitizeText(elements.categoryName.value);
  const description = sanitizeText(elements.categoryDescription.value);

  if (!title) {
    return;
  }

  const key = slugify(title).toUpperCase();
  if (state.schema[key]) {
    alert("Esa categoria ya existe.");
    return;
  }

  state.schema[key] = {
    title,
    description: description || "Nueva categoria personalizada del expediente.",
    fields: []
  };

  await setMeta("schema", state.schema);
  state.activeCategory = key;
  renderCategoryTabs();
  renderFormSections(currentDraft || createEmptyRecordFromSchema());
  elements.categoryForm.reset();
  closeModal(elements.categoryModal);
  openModal(elements.employeeModal);
}

function handleSearch() {
  renderSearchResults(elements.searchInput.value);
}

function buildShareText(record) {
  const sections = Object.entries(state.schema).map(([categoryKey, category]) => {
    const filledFields = category.fields
      .map((field) => [field.label, getFieldValue(record, categoryKey, field.key)])
      .filter(([, value]) => value);

    if (!filledFields.length) {
      return "";
    }

    const lines = filledFields.map(([label, value]) => `${label}: ${value}`).join("\n");
    return `${category.title}\n${lines}`;
  }).filter(Boolean);

  return `${getEmployeeDisplayName(record)}\n${getEmployeeRole(record)}\n${getGroupKey(record)}\n\n${sections.join("\n\n")}`;
}

function exportRecordToPdf(record) {
  const printable = window.open("", "_blank", "width=980,height=720");
  if (!printable) {
    alert("Tu navegador bloqueo la ventana de impresion. Permite pop-ups para exportar en PDF.");
    return;
  }

  const content = buildShareText(record)
    .split("\n")
    .map((line) => `<p>${escapeHtml(line) || "&nbsp;"}</p>`)
    .join("");

  printable.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Ficha de ${escapeHtml(getEmployeeDisplayName(record))}</title>
      <style>
        body { font-family: Segoe UI, sans-serif; margin: 40px; color: #102034; }
        h1 { font-family: Georgia, serif; margin-bottom: 6px; }
        .tag { color: #1e6fa8; text-transform: uppercase; letter-spacing: .12em; font-size: 12px; }
        .sheet { border: 1px solid #d8e3ef; border-radius: 20px; padding: 28px; }
        p { margin: 0 0 10px; line-height: 1.65; }
      </style>
    </head>
    <body>
      <div class="sheet">
        <span class="tag">Ficha de empleado</span>
        <h1>${escapeHtml(getEmployeeDisplayName(record))}</h1>
        <p>${escapeHtml(getEmployeeRole(record))}</p>
        ${content}
      </div>
      <script>window.onload = () => window.print();</script>
    </body>
    </html>
  `);
  printable.document.close();
}

async function shareEmployeeRecord(record) {
  const text = buildShareText(record);

  if (navigator.share) {
    try {
      await navigator.share({
        title: `Ficha de ${getEmployeeDisplayName(record)}`,
        text
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
    }
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    alert("La ficha se copio al portapapeles para compartirla.");
    return;
  }

  alert(text);
}

function bindEvents() {
  elements.openRegisterButtons.forEach((button) => {
    button.addEventListener("click", () => openEmployeeModal());
  });

  elements.focusSearchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector("#consulta-panel").scrollIntoView({ behavior: "smooth", block: "start" });
      elements.searchInput.focus();
    });
  });

  elements.openFieldButtons.forEach((button) => {
    button.addEventListener("click", () => {
      renderCategoryTabs();
      openModal(elements.fieldModal);
    });
  });

  elements.openCategoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openModal(elements.categoryModal);
    });
  });

  document.addEventListener("click", (event) => {
    const closeTrigger = event.target.closest("[data-close-modal]");
    const tabTrigger = event.target.closest("[data-category-tab]");
    const employeeTrigger = event.target.closest("[data-employee-id]");

    if (closeTrigger) {
      closeModal(document.querySelector(`#${closeTrigger.getAttribute("data-close-modal")}`));
    }

    if (tabTrigger) {
      setActiveCategory(tabTrigger.getAttribute("data-category-tab"));
    }

    if (employeeTrigger) {
      state.selectedEmployeeId = employeeTrigger.getAttribute("data-employee-id");
      renderSearchResults(elements.searchInput.value);
      renderEmployeeDetail();
    }
  });

  elements.employeeForm.addEventListener("submit", handleEmployeeSubmit);
  elements.fieldForm.addEventListener("submit", handleAddField);
  elements.categoryForm.addEventListener("submit", handleAddCategory);
  elements.searchButton.addEventListener("click", handleSearch);
  elements.searchInput.addEventListener("input", handleSearch);
  elements.clearSearch.addEventListener("click", () => {
    elements.searchInput.value = "";
    handleSearch();
  });

  elements.fieldType.addEventListener("change", () => {
    elements.fieldOptionsControl.hidden = elements.fieldType.value !== "select";
  });

  elements.exportPdf.addEventListener("click", () => {
    const record = state.employees.find((employee) => employee.id === state.selectedEmployeeId);
    if (record) {
      exportRecordToPdf(record);
    }
  });

  elements.shareRecord.addEventListener("click", async () => {
    const record = state.employees.find((employee) => employee.id === state.selectedEmployeeId);
    if (record) {
      await shareEmployeeRecord(record);
    }
  });

  elements.editRecord.addEventListener("click", () => {
    const record = state.employees.find((employee) => employee.id === state.selectedEmployeeId);
    if (record) {
      openEmployeeModal(record);
    }
  });

  elements.deleteRecord.addEventListener("click", async () => {
    await handleDeleteSelectedRecord();
  });

  window.addEventListener("resize", debounce(() => {
    drawRegisteredChart();
    drawResignationsChart();
  }, 120));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      [elements.categoryModal, elements.fieldModal, elements.employeeModal].forEach((modal) => {
        if (!modal.hidden) {
          closeModal(modal);
        }
      });
    }
  });
}

function debounce(callback, delay) {
  let timeout = null;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => callback(...args), delay);
  };
}

function revealSections() {
  const elementsToReveal = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elementsToReveal.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elementsToReveal.forEach((element) => observer.observe(element));
}

async function initializeSchema() {
  const savedSchema = await getMeta("schema");
  if (savedSchema) {
    if (savedSchema["DESEMPEÑO"] && !savedSchema.DESEMPENO) {
      savedSchema.DESEMPENO = savedSchema["DESEMPEÑO"];
      delete savedSchema["DESEMPEÑO"];
      await setMeta("schema", savedSchema);
    }
    state.schema = savedSchema;
  } else {
    await setMeta("schema", state.schema);
  }

  renderCategoryTabs();
  renderFormSections();
}

async function initializeApp() {
  try {
    state.db = await openDatabase();
    await initializeSchema();
    await refreshData({ preserveSelection: false, query: "" });
    bindEvents();
    revealSections();
    elements.databaseStatus.textContent = "Base de datos local lista";
  } catch (error) {
    console.error(error);
    elements.databaseStatus.textContent = "No fue posible iniciar la base local";
  }
}

initializeApp();
