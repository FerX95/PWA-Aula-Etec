const courses = [
  {
    id: "informatica",
    name: "Tecnico em Informatica",
    schedule: [
      ["Segunda", "07:30 - 09:10", "Programacao Web", "Prof. Ana Lima", "Lab 01", "Manha"],
      ["Segunda", "09:30 - 11:10", "Banco de Dados", "Prof. Marcos Reis", "Lab 02", "Manha"],
      ["Terca", "07:30 - 09:10", "Redes de Computadores", "Prof. Clara Nunes", "Lab Redes", "Manha"],
      ["Quarta", "13:30 - 15:10", "Manutencao de Computadores", "Prof. Bruno Alves", "Lab Hardware", "Tarde"],
      ["Quinta", "19:00 - 20:40", "Projeto Integrador", "Prof. Ana Lima", "Sala 12", "Noite"],
      ["Sexta", "09:30 - 11:10", "Seguranca da Informacao", "Prof. Igor Matos", "Lab 01", "Manha"]
    ]
  },
  {
    id: "administracao",
    name: "Tecnico em Administracao",
    schedule: [
      ["Segunda", "19:00 - 20:40", "Gestao de Pessoas", "Prof. Helena Costa", "Sala 04", "Noite"],
      ["Terca", "19:00 - 20:40", "Contabilidade Basica", "Prof. Paulo Siqueira", "Sala 05", "Noite"],
      ["Quarta", "07:30 - 09:10", "Empreendedorismo", "Prof. Helena Costa", "Sala 08", "Manha"],
      ["Quinta", "13:30 - 15:10", "Marketing", "Prof. Davi Rocha", "Sala 06", "Tarde"],
      ["Sexta", "19:00 - 20:40", "Projeto de Empresa", "Prof. Paulo Siqueira", "Sala 04", "Noite"]
    ]
  },
  {
    id: "enfermagem",
    name: "Tecnico em Enfermagem",
    schedule: [
      ["Segunda", "13:30 - 15:10", "Anatomia e Fisiologia", "Prof. Livia Ramos", "Lab Saude", "Tarde"],
      ["Terca", "13:30 - 15:10", "Primeiros Socorros", "Prof. Renato Melo", "Lab Saude", "Tarde"],
      ["Quarta", "15:30 - 17:10", "Saude Coletiva", "Prof. Livia Ramos", "Sala 10", "Tarde"],
      ["Quinta", "07:30 - 09:10", "Fundamentos de Enfermagem", "Prof. Camila Prado", "Lab Saude", "Manha"],
      ["Sexta", "13:30 - 15:10", "Etica Profissional", "Prof. Renato Melo", "Sala 11", "Tarde"]
    ]
  },
  {
    id: "logistica",
    name: "Tecnico em Logistica",
    schedule: [
      ["Segunda", "07:30 - 09:10", "Cadeia de Suprimentos", "Prof. Sara Duarte", "Sala 02", "Manha"],
      ["Terca", "09:30 - 11:10", "Gestao de Estoques", "Prof. Felipe Moura", "Sala 02", "Manha"],
      ["Quarta", "19:00 - 20:40", "Transporte e Distribuicao", "Prof. Sara Duarte", "Sala 03", "Noite"],
      ["Quinta", "19:00 - 20:40", "Comercio Exterior", "Prof. Felipe Moura", "Sala 03", "Noite"],
      ["Sexta", "07:30 - 09:10", "Projeto Logistico", "Prof. Sara Duarte", "Sala 02", "Manha"]
    ]
  }
];

const days = ["Todos", "Segunda", "Terca", "Quarta", "Quinta", "Sexta"];
let activeDay = "Todos";
let deferredInstallPrompt;

const courseSelect = document.querySelector("#courseSelect");
const periodSelect = document.querySelector("#periodSelect");
const searchInput = document.querySelector("#searchInput");
const selectedCourseName = document.querySelector("#selectedCourseName");
const visibleCount = document.querySelector("#visibleCount");
const connectionStatus = document.querySelector("#connectionStatus");
const scheduleBody = document.querySelector("#scheduleBody");
const dayTabs = document.querySelector("#dayTabs");
const installButton = document.querySelector("#installButton");
const themeButton = document.querySelector("#themeButton");
const themeText = document.querySelector("#themeText");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function getInitialTheme() {
  const savedTheme = localStorage.getItem("grade-theme");
  if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("grade-theme", theme);
  themeButton.setAttribute("aria-pressed", String(isDark));
  themeButton.setAttribute("aria-label", isDark ? "Trocar para tema claro" : "Trocar para tema escuro");
  themeText.textContent = isDark ? "Claro" : "Escuro";
  themeColorMeta.setAttribute("content", isDark ? "#0a211c" : "#175c4c");
}

function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function buildCourseOptions() {
  courses.forEach((course) => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = course.name;
    courseSelect.append(option);
  });
}

function buildDayTabs() {
  days.forEach((day) => {
    const button = document.createElement("button");
    button.className = "tab";
    button.type = "button";
    button.textContent = day;
    button.setAttribute("aria-selected", String(day === activeDay));
    button.addEventListener("click", () => {
      activeDay = day;
      renderDaySelection();
      renderSchedule();
    });
    dayTabs.append(button);
  });
}

function renderDaySelection() {
  [...dayTabs.children].forEach((button) => {
    button.setAttribute("aria-selected", String(button.textContent === activeDay));
  });
}

function getSelectedCourse() {
  return courses.find((course) => course.id === courseSelect.value) || courses[0];
}

function getFilteredSchedule(course) {
  const query = normalize(searchInput.value.trim());
  const period = periodSelect.value;

  return course.schedule.filter(([day, time, subject, teacher, room, itemPeriod]) => {
    const matchesDay = activeDay === "Todos" || day === activeDay;
    const matchesPeriod = period === "Todos" || itemPeriod === period;
    const searchable = normalize(`${day} ${time} ${subject} ${teacher} ${room} ${itemPeriod}`);
    const matchesQuery = !query || searchable.includes(query);
    return matchesDay && matchesPeriod && matchesQuery;
  });
}

function renderSchedule() {
  const course = getSelectedCourse();
  const schedule = getFilteredSchedule(course);

  selectedCourseName.textContent = course.name;
  visibleCount.textContent = String(schedule.length);
  scheduleBody.innerHTML = "";

  if (!schedule.length) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "Nenhuma aula encontrada para os filtros selecionados.";
    scheduleBody.append(message);
    return;
  }

  schedule.forEach(([day, time, subject, teacher, room, period]) => {
    const card = document.createElement("article");
    card.className = "lesson-card";
    card.innerHTML = `
      <div class="lesson-top">
        <div>
          <span class="lesson-time">${day} - ${time}</span>
          <h2 class="lesson-title">${subject}</h2>
        </div>
        <span class="period-pill">${period}</span>
      </div>
      <div class="lesson-meta">
        <span>${teacher}</span>
        <span>${room}</span>
      </div>
    `;
    scheduleBody.append(card);
  });
}

function updateConnectionStatus() {
  connectionStatus.textContent = navigator.onLine ? "Online" : "Offline";
}

courseSelect.addEventListener("change", renderSchedule);
periodSelect.addEventListener("change", renderSchedule);
searchInput.addEventListener("input", renderSchedule);
themeButton.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = undefined;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js");
  });
}

buildCourseOptions();
buildDayTabs();
applyTheme(getInitialTheme());
updateConnectionStatus();
renderSchedule();
