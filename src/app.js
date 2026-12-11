// ========================================================
// To-Do App — vanilla JS
// Datos guardados en localStorage. Sin dependencias externas.
// ========================================================

const STORAGE_KEY = "todo-app-v1";
const THEME_KEY = "todo-app-theme";

// ---------- Estado ----------
let state = {
  projects: [],
  tasks: [],
  currentProjectId: null, // null = todas
  currentFilter: "all",
};

// ---------- Utilidades ----------
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const todayISO = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
};

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
};

const getDeadlineClass = (iso) => {
  if (!iso) return "";
  const today = todayISO();
  if (iso < today) return "overdue";
  if (iso === today) return "today";
  return "";
};

// ---------- Persistencia ----------
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed };
    }
  } catch (e) {
    console.warn("No se pudo cargar el estado:", e);
  }

  if (state.projects.length === 0) {
    state.projects = [
      { id: uid(), name: "Personal", color: "#4f8cff" },
      { id: uid(), name: "Trabajo", color: "#10b981" },
    ];
    save();
  }
}

function save() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      projects: state.projects,
      tasks: state.tasks,
      currentProjectId: state.currentProjectId,
      currentFilter: state.currentFilter,
    })
  );
}

// ---------- Tema ----------
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", saved);
  document.getElementById("theme-icon").textContent = saved === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  document.getElementById("theme-icon").textContent = next === "dark" ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, next);
}

// ---------- Proyectos ----------
function renderProjects() {
  const list = document.getElementById("project-list");
  list.innerHTML = "";

  state.projects.forEach((p) => {
    const count = state.tasks.filter((t) => t.projectId === p.id && !t.done).length;
    const li = document.createElement("li");
    li.className = "project-item" + (state.currentProjectId === p.id ? " active" : "");
    li.innerHTML = `
      <span class="project-item__dot" style="background:${p.color}"></span>
      <span class="project-item__name">${escapeHtml(p.name)}</span>
      <span class="project-item__count">${count}</span>
      <button class="project-item__delete" title="Eliminar proyecto" aria-label="Eliminar">✕</button>
    `;
    li.addEventListener("click", (e) => {
      if (e.target.classList.contains("project-item__delete")) return;
      selectProject(p.id);
    });
    li.querySelector(".project-item__delete").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteProject(p.id);
    });
    list.appendChild(li);
  });

  // Actualizar <select> del formulario
  const select = document.getElementById("task-project");
  select.innerHTML = state.projects
    .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
    .join("");
  if (state.currentProjectId) select.value = state.currentProjectId;
}

function selectProject(id) {
  state.currentProjectId = id;
  save();
  renderAll();
}

function selectAll() {
  state.currentProjectId = null;
  save();
  renderAll();
}

function addProject(name, color) {
  state.projects.push({ id: uid(), name, color });
  save();
  renderProjects();
}

function deleteProject(id) {
  const project = state.projects.find((p) => p.id === id);
  if (!project) return;
  const taskCount = state.tasks.filter((t) => t.projectId === id).length;
  const msg = taskCount
    ? `¿Eliminar el proyecto "${project.name}" y sus ${taskCount} tareas?`
    : `¿Eliminar el proyecto "${project.name}"?`;
  if (!confirm(msg)) return;

  state.projects = state.projects.filter((p) => p.id !== id);
  state.tasks = state.tasks.filter((t) => t.projectId !== id);
  if (state.currentProjectId === id) state.currentProjectId = null;
  save();
  renderAll();
}

// ---------- Tareas ----------
function addTask({ title, projectId, deadline, priority }) {
  state.tasks.push({
    id: uid(),
    title: title.trim(),
    projectId,
    deadline: deadline || null,
    priority,
    done: false,
    createdAt: Date.now(),
  });
  save();
  renderAll();
}

function toggleTask(id) {
  const t = state.tasks.find((x) => x.id === id);
  if (!t) return;
  t.done = !t.done;
  save();
  renderAll();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  save();
  renderAll();
}

function getFilteredTasks() {
  const today = todayISO();
  let tasks = state.tasks;

  // Filtrar por proyecto si hay uno activo
  if (state.currentProjectId) {
    tasks = tasks.filter((t) => t.projectId === state.currentProjectId);
  }

  // Filtrar por tipo
  switch (state.currentFilter) {
    case "today":
      tasks = tasks.filter((t) => !t.done && t.deadline === today);
      break;
    case "upcoming":
      tasks = tasks.filter((t) => !t.done && t.deadline && t.deadline > today);
      break;
    case "overdue":
      tasks = tasks.filter((t) => !t.done && t.deadline && t.deadline < today);
      break;
    case "done":
      tasks = tasks.filter((t) => t.done);
      break;
    case "all":
    default:
      tasks = tasks.filter((t) => !t.done);
  }

  // Orden: por deadline (vacío al final), después por prioridad, después por creación
  const prioRank = { high: 0, medium: 1, low: 2 };
  return tasks.sort((a, b) => {
    if (a.deadline && b.deadline) {
      if (a.deadline !== b.deadline) return a.deadline < b.deadline ? -1 : 1;
    } else if (a.deadline) return -1;
    else if (b.deadline) return 1;
    const pa = prioRank[a.priority] ?? 1;
    const pb = prioRank[b.priority] ?? 1;
    if (pa !== pb) return pa - pb;
    return a.createdAt - b.createdAt;
  });
}

function renderTasks() {
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty-state");
  const tasks = getFilteredTasks();

  list.innerHTML = "";

  if (tasks.length === 0) {
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
  }

  tasks.forEach((t) => {
    const project = state.projects.find((p) => p.id === t.projectId);
    const projectColor = project?.color || "#888";
    const deadlineClass = getDeadlineClass(t.deadline);

    const li = document.createElement("li");
    li.className = "task-item" + (t.done ? " done" : "");
    li.style.borderLeftColor = projectColor;
    li.innerHTML = `
      <input type="checkbox" class="task-item__checkbox" ${t.done ? "checked" : ""} aria-label="Marcar como hecha" />
      <div class="task-item__body">
        <div class="task-item__title">${escapeHtml(t.title)}</div>
        <div class="task-item__meta">
          ${
            project
              ? `<span class="task-item__project">
                   <span class="task-item__project-dot" style="background:${projectColor}"></span>
                   ${escapeHtml(project.name)}
                 </span>`
              : ""
          }
          ${
            t.deadline
              ? `<span class="task-item__deadline ${deadlineClass}">📅 ${formatDate(t.deadline)}</span>`
              : ""
          }
          <span class="task-item__priority ${t.priority}">${labelPriority(t.priority)}</span>
        </div>
      </div>
      <button class="task-item__delete" title="Eliminar" aria-label="Eliminar">✕</button>
    `;
    li.querySelector(".task-item__checkbox").addEventListener("change", () => toggleTask(t.id));
    li.querySelector(".task-item__delete").addEventListener("click", () => deleteTask(t.id));
    list.appendChild(li);
  });

  // Cabecera y contador
  const title = state.currentProjectId
    ? state.projects.find((p) => p.id === state.currentProjectId)?.name || "Proyecto"
    : "Todas las tareas";
  document.getElementById("current-title").textContent = title;
  document.getElementById("current-count").textContent =
    tasks.length === 1 ? "1 tarea" : `${tasks.length} tareas`;
}

function labelPriority(p) {
  return { low: "Baja", medium: "Media", high: "Alta" }[p] || p;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ---------- Filtros ----------
function setFilter(filter) {
  state.currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.filter === filter);
  });
  save();
  renderTasks();
}

// ---------- Render global ----------
function renderAll() {
  renderProjects();
  renderTasks();
}

// ---------- Eventos ----------
document.addEventListener("DOMContentLoaded", () => {
  load();
  initTheme();
  renderAll();

  // Restaurar filtro activo visual
  document.querySelectorAll(".filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.filter === state.currentFilter);
    b.addEventListener("click", () => setFilter(b.dataset.filter));
  });

  // Toggle tema
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme);

  // Formulario de tarea
  document.getElementById("task-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("task-title").value;
    if (!title.trim()) return;
    const projectId = document.getElementById("task-project").value;
    const deadline = document.getElementById("task-deadline").value;
    const priority = document.getElementById("task-priority").value;
    addTask({ title, projectId, deadline, priority });
    e.target.reset();
    document.getElementById("task-priority").value = "medium";
    if (state.currentProjectId) {
      document.getElementById("task-project").value = state.currentProjectId;
    }
  });

  // Click en "Todas" = sin proyecto activo
  document.querySelector(".sidebar__header h1").addEventListener("click", selectAll);

  // Diálogo de proyecto
  const dialog = document.getElementById("project-dialog");
  document.getElementById("add-project").addEventListener("click", () => {
    document.getElementById("project-name").value = "";
    document.getElementById("project-color").value = randomColor();
    dialog.showModal();
  });
  document.getElementById("project-cancel").addEventListener("click", () => dialog.close());
  document.getElementById("project-form").addEventListener("submit", (e) => {
    const name = document.getElementById("project-name").value.trim();
    const color = document.getElementById("project-color").value;
    if (!name) return;
    addProject(name, color);
  });
});

function randomColor() {
  const palette = ["#4f8cff", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"];
  return palette[Math.floor(Math.random() * palette.length)];
}
