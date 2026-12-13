import { ApiError } from "./api-client.js";

const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const ALLOWED_FILTERS = new Set(["completed", "priority", "categoryId", "q"]);

function invalidResponse(message) {
  return new ApiError(message, { kind: "invalid-response" });
}

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isTask(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.title === "string"
    && value.title.trim().length >= 1
    && value.title.trim().length <= 100
    && typeof value.completed === "boolean"
    && ALLOWED_PRIORITIES.has(value.priority)
    && isPositiveSafeInteger(value.categoryId),
  );
}

function isCategory(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.name === "string"
    && value.name.trim().length >= 1
    && value.name.trim().length <= 100,
  );
}

// client — объект, созданный createApiClient.
// Контракт результата:
// getTasks(filters) -> Promise<{ tasks, meta }>
// getTaskById(id) -> Promise<task>
// getCategories() -> Promise<category[]>
// loadInitialData(filters) -> Promise<{ tasks, categories, meta }>
export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") throw new TypeError("client.requestJson должен быть функцией");
  function normalizeFilters(filters = {}) {
    if (!filters || typeof filters !== "object" || Array.isArray(filters)) throw new TypeError("filters должен быть объектом");
    for (const key of Object.keys(filters)) if (!ALLOWED_FILTERS.has(key)) throw new TypeError(`Неизвестный фильтр: ${key}`);
    const result = {};
    if (filters.completed !== undefined) { if (typeof filters.completed !== "boolean") throw new TypeError("completed должен быть boolean"); result.completed = filters.completed; }
    if (filters.priority !== undefined) { if (!ALLOWED_PRIORITIES.has(filters.priority)) throw new TypeError("Некорректный priority"); result.priority = filters.priority; }
    if (filters.categoryId !== undefined) { if (!isPositiveSafeInteger(filters.categoryId)) throw new TypeError("Некорректный categoryId"); result.categoryId = filters.categoryId; }
    if (filters.q !== undefined) { if (typeof filters.q !== "string" || filters.q.trim().length > 100) throw new TypeError("Некорректный q"); if (filters.q.trim()) result.q = filters.q.trim(); }
    return result;
  }
  function checkedTaskCollection(payload) {
    if (!payload || !Array.isArray(payload.data) || !payload.meta || !Number.isSafeInteger(payload.meta.total) || payload.meta.total !== payload.data.length || !payload.meta.filters || typeof payload.meta.filters !== "object") throw invalidResponse("Некорректный ответ со списком задач");
    const ids = new Set(); for (const task of payload.data) { if (!isTask(task) || ids.has(task.id)) throw invalidResponse("Ответ содержит некорректную или повторяющуюся задачу"); ids.add(task.id); }
    return { tasks: payload.data, meta: payload.meta };
  }
  async function getTasks(filters = {}) { const query = normalizeFilters(filters); return checkedTaskCollection(await client.requestJson("/tasks", Object.keys(query).length ? { query } : undefined)); }
  async function getTaskById(id) { if (!isPositiveSafeInteger(id)) throw new TypeError("id должен быть положительным целым числом"); const payload = await client.requestJson(`/tasks/${id}`); if (!payload || !isTask(payload.data)) throw invalidResponse("Некорректный ответ с задачей"); return payload.data; }
  async function getCategories() { const payload = await client.requestJson("/categories"); if (!payload || !Array.isArray(payload.data) || !payload.meta || payload.meta.total !== payload.data.length || payload.data.some(category => !isCategory(category)) || new Set(payload.data.map(category => category.id)).size !== payload.data.length) throw invalidResponse("Некорректный ответ с категориями"); return payload.data; }
  async function loadInitialData(filters = {}) { const [taskResult, categories] = await Promise.all([getTasks(filters), getCategories()]); return { tasks: taskResult.tasks, categories, meta: taskResult.meta }; }
  return { getTasks, getTaskById, getCategories, loadInitialData };
}
