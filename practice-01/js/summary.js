"use strict";
const totalTasks = 20;
const completedTasks = 11;
console.log("ПР1. Задание 3 — индивидуальный вариант 4");
if (!Number.isSafeInteger(totalTasks) || !Number.isSafeInteger(completedTasks) || totalTasks < 0 || completedTasks < 0 || totalTasks > 1000 || completedTasks > totalTasks) {
  console.log("Ошибка: некорректное количество задач.");
} else if (totalTasks === 0) {
  console.log("Задач пока нет");
} else {
  const remaining = totalTasks - completedTasks;
  const progress = completedTasks / totalTasks * 100;
  let status = "В работе";
  if (completedTasks === 0) status = "Не начато";
  if (completedTasks === totalTasks) status = "Завершено";
  console.log(`Всего задач: ${totalTasks}`);
  console.log(`Выполнено: ${completedTasks}`);
  console.log(`Осталось: ${remaining}`);
  console.log(`Прогресс: ${progress.toFixed(1)}%`);
  console.log(`Статус: ${status}`);
}
