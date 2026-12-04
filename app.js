"use strict";

/*
  Практическая работа 6 — безопасная доска комментариев
  Жуйкова Дарья Михайловна, группа БПИ-23-РП-1

  Имя и текст попадают на страницу только через textContent.
  innerHTML не используется: строка вроде <b>Тест</b> остаётся текстом,
  а не разметкой. Так страница не выполняет чужой HTML.
*/

const form = document.querySelector("#comment-form");
const authorInput = document.querySelector("#author");
const textInput = document.querySelector("#text");
const messagesBox = document.querySelector("#messages");
const listEl = document.querySelector("#comment-list");
const counterEl = document.querySelector("#counter");

// Список живёт только в памяти: после обновления страницы он пустой.
let comments = [];
let nextNumber = 1;

function showMessages(lines, kind) {
  messagesBox.replaceChildren();
  messagesBox.className = "messages " + kind;
  if (lines.length === 0) {
    messagesBox.hidden = true;
    return;
  }
  messagesBox.hidden = false;
  lines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    messagesBox.append(p);
  });
}

function collectErrors(name, text) {
  const errors = [];
  if (name.length < 2 || name.length > 30) {
    errors.push("Имя должно быть от 2 до 30 символов. Пробелы по краям не считаются.");
  }
  if (text.length < 1 || text.length > 200) {
    errors.push("Комментарий должен быть от 1 до 200 символов. Пробелы по краям не считаются.");
  }
  return errors;
}

function formatTime(date) {
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function createCommentItem(comment) {
  const item = document.createElement("li");

  const numberEl = document.createElement("span");
  numberEl.className = "number";
  numberEl.textContent = "№ " + comment.number;

  const body = document.createElement("div");

  const nameEl = document.createElement("div");
  nameEl.className = "name";
  nameEl.textContent = comment.name;

  const timeEl = document.createElement("span");
  timeEl.className = "time";
  timeEl.textContent = comment.time;
  nameEl.append(timeEl);

  const textEl = document.createElement("p");
  textEl.className = "text";
  // textContent, не innerHTML: теги из комментария не становятся разметкой
  textEl.textContent = comment.text;

  body.append(nameEl, textEl);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete";
  deleteBtn.dataset.id = comment.id;
  deleteBtn.textContent = "Удалить";

  item.append(numberEl, body, deleteBtn);
  return item;
}

function render() {
  counterEl.textContent = "Комментариев: " + comments.length;
  listEl.replaceChildren();
  if (comments.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Комментариев пока нет.";
    listEl.append(empty);
    return;
  }
  comments.forEach((comment) => {
    listEl.append(createCommentItem(comment));
  });
}

// Точка останова в DevTools: Sources → app.js → первая строка addComment
function addComment(name, text) {
  comments.push({
    id: createId(),
    number: nextNumber,
    name: name,
    text: text,
    time: formatTime(new Date()),
  });
  nextNumber += 1;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = authorInput.value.trim();
  const text = textInput.value.trim();
  const errors = collectErrors(name, text);
  if (errors.length > 0) {
    showMessages(errors, "error");
    return;
  }

  addComment(name, text);
  authorInput.value = "";
  textInput.value = "";
  render();
  authorInput.focus();
  showMessages(["Комментарий добавлен."], "ok");
});

listEl.addEventListener("click", (event) => {
  const button = event.target.closest("button.delete");
  if (!button || !listEl.contains(button)) {
    return;
  }
  const id = button.dataset.id;
  const before = comments.length;
  comments = comments.filter((comment) => comment.id !== id);
  if (comments.length === before) {
    return;
  }
  render();
  showMessages(["Комментарий удалён."], "ok");
});

render();
