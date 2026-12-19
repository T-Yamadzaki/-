"use strict";

const storageKey = "todo-list.tasks.v1";
const form = document.querySelector("form");
const input = document.querySelector("#task");
const list = document.querySelector("ul");
const template = document.querySelector("#row");
const filters = document.querySelectorAll("[data-filter]");
const empty = document.querySelector("#empty");
const warning = document.querySelector("#warning");

const emptyMessages = {
  all: ["Пока нет задач", "Добавьте первую задачу в поле выше."],
  active: ["Нет активных задач", "Здесь появятся задачи, которые ещё нужно выполнить."],
  done: ["Нет выполненных задач", "Отметьте задачу галочкой, и она появится здесь."]
};

let filter = "all";
const tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(saved) && saved.every(task =>
      typeof task?.text === "string" && typeof task.done === "boolean"
    )) {
      return saved;
    }
  } catch {
    // Хранилище может быть отключено в настройках браузера.
  }
  warning.hidden = false;
  return [];
}

function saveAndRender() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
  render();
}

function createRow(task, index) {
  const row = template.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector("input");
  row.querySelector("span").textContent = task.text;
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    saveAndRender();
  });
  row.querySelector("button").addEventListener("click", () => {
    tasks.splice(index, 1);
    saveAndRender();
  });
  return row;
}

function render() {
  document.querySelector("#total").textContent = tasks.length;
  document.querySelector("#remaining").textContent = tasks.filter(task => !task.done).length;
  filters.forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.filter === filter);
  });

  list.replaceChildren();
  tasks.forEach((task, index) => {
    if (filter === "all" || task.done === (filter === "done")) {
      list.append(createRow(task, index));
    }
  });

  empty.hidden = list.childElementCount > 0;
  const [title, hint] = emptyMessages[filter];
  empty.querySelector("h2").textContent = title;
  empty.querySelector("p").textContent = hint;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  input.value = "";
  input.focus();
  if (!text) return;

  tasks.push({ text, done: false });
  if (filter === "done") filter = "all";
  saveAndRender();
});

filters.forEach(button => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    render();
  });
});

render();
