import { getTaskStats } from "./task-service.js";
export function createTaskElement(task) {
  const li = document.createElement("li"); li.className = task.completed ? "task-card is-completed" : "task-card"; li.dataset.taskId = String(task.id);
  const title = document.createElement("h3"); title.className = "task-title"; title.textContent = task.title;
  const status = document.createElement("p"); status.className = "task-status"; status.textContent = task.completed ? "Выполнена" : "В работе";
  const priority = document.createElement("p"); priority.className = "task-priority"; priority.textContent = ({low:"Низкий",medium:"Средний",high:"Высокий"})[task.priority] ?? task.priority;
  const toggle = document.createElement("button"); toggle.type = "button"; toggle.dataset.action = "toggle"; toggle.setAttribute("aria-pressed", String(task.completed));
  const toggleLabel = document.createElement("span"); toggleLabel.className = "action-label"; toggleLabel.textContent = task.completed ? "В работе" : "Выполнена"; toggle.append(toggleLabel);
  const del = document.createElement("button"); del.type = "button"; del.dataset.action = "delete";
  const delLabel = document.createElement("span"); delLabel.className = "action-label"; delLabel.textContent = "Удалить"; del.append(delLabel);
  const edit = document.createElement("button"); edit.type = "button"; edit.dataset.action = "edit"; const editLabel = document.createElement("span"); editLabel.className = "action-label"; editLabel.textContent = "Изменить"; edit.append(editLabel);
  li.append(title, status, priority, toggle, edit, del); return li;
}
export function renderTaskList(listElement, tasks) { listElement.replaceChildren(...tasks.map(createTaskElement)); }
export function renderSummary(summaryElement, tasks, visibleCount) {
  const stats = getTaskStats(tasks); const values = {...stats, progress: `${stats.progress.toFixed(1)}%`, visible: visibleCount};
  for (const [key, value] of Object.entries(values)) { const node = summaryElement.querySelector(`[data-stat="${key}"]`); if (node) node.textContent = String(value); }
}
export function renderEmptyState(messageElement, total, visibleCount) {
  messageElement.hidden = visibleCount > 0;
  messageElement.textContent = visibleCount > 0 ? "" : total === 0 ? "Список задач пуст." : "Нет задач по выбранному фильтру.";
}
