const STORAGE_KEY = "task1-todos";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const count = document.querySelector("#task-count");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = [...document.querySelectorAll(".filter-button")];

let todos = loadTodos();
let activeFilter = "all";

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function visibleTodos() {
  if (activeFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (activeFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

function render() {
  list.replaceChildren();
  const visible = visibleTodos();

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent =
      activeFilter === "completed"
        ? "No completed tasks yet"
        : activeFilter === "active"
          ? "Nothing left to do"
          : "Add your first task";
    list.append(empty);
  } else {
    visible.forEach((todo) => {
      const item = document.createElement("li");
      item.className = `todo-item${todo.completed ? " completed" : ""}`;
      item.dataset.id = todo.id;

      const check = document.createElement("button");
      check.type = "button";
      check.className = "check-button";
      check.setAttribute(
        "aria-label",
        todo.completed ? `Mark "${todo.text}" active` : `Complete "${todo.text}"`,
      );

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete-button";
      remove.setAttribute("aria-label", `Delete "${todo.text}"`);
      remove.textContent = "\u00d7";

      item.append(check, text, remove);
      list.append(item);
    });
  }

  const remaining = todos.filter((todo) => !todo.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  clearCompletedButton.disabled = !todos.some((todo) => todo.completed);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    completed: false,
  });

  input.value = "";
  saveTodos();
  render();
  input.focus();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;

  if (event.target.matches(".check-button")) {
    todos = todos.map((todo) =>
      todo.id === item.dataset.id ? { ...todo, completed: !todo.completed } : todo,
    );
  } else if (event.target.matches(".delete-button")) {
    todos = todos.filter((todo) => todo.id !== item.dataset.id);
  } else {
    return;
  }

  saveTodos();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) =>
      filterButton.classList.toggle("active", filterButton === button),
    );
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

render();
