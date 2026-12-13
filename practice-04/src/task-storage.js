export const STORAGE_VERSION = 1;
export function isValidTaskList(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  return value.every(task => task && Number.isSafeInteger(task.id) && task.id > 0 && typeof task.title === "string" && task.title.trim().length > 0 && task.title.length <= 100 && typeof task.completed === "boolean" && ["low", "medium", "high"].includes(task.priority) && !ids.has(task.id) && (ids.add(task.id), true));
}
const clone = tasks => tasks.map(task => ({ ...task }));
export function loadTasks(storage, key, fallbackTasks) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { ok: true, source: "initial", tasks: clone(fallbackTasks) };
    const parsed = JSON.parse(raw);
    if (parsed?.version !== STORAGE_VERSION || !isValidTaskList(parsed.tasks)) throw new Error("Сохранённые данные имеют неверный формат.");
    return { ok: true, source: "storage", tasks: clone(parsed.tasks) };
  } catch (error) { return { ok: false, source: "fallback", tasks: clone(fallbackTasks), error: `Не удалось загрузить данные: ${error.message}` }; }
}
export function saveTasks(storage, key, tasks) {
  try { if (!isValidTaskList(tasks)) throw new Error("Некорректный список задач."); storage.setItem(key, JSON.stringify({ version: STORAGE_VERSION, tasks })); return { ok: true }; }
  catch (error) { return { ok: false, error: `Не удалось сохранить данные: ${error.message}` }; }
}
export function removeSavedTasks(storage, key) {
  try { storage.removeItem(key); return { ok: true }; } catch (error) { return { ok: false, error: `Не удалось удалить сохранённые данные: ${error.message}` }; }
}
