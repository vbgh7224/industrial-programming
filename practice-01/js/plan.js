"use strict";
const totalTasks = 20;
const completedTasks = 11;
const dailyLimit = 6;
console.log("ПР1. Задание 4 — план выполнения");
if (!Number.isSafeInteger(totalTasks) || !Number.isSafeInteger(completedTasks) || totalTasks < 0 || completedTasks < 0 || totalTasks > 1000 || completedTasks > totalTasks) console.log("Ошибка: некорректное количество задач.");
else if (!Number.isSafeInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 1000) console.log("Ошибка: дневной лимит должен быть целым числом от 1 до 1000.");
else {
  let remaining = totalTasks - completedTasks; let day = 0;
  console.log(`Осталось задач: ${remaining}`);
  if (remaining === 0) console.log("Все задачи уже выполнены.");
  while (remaining > 0) { day += 1; const doneToday = Math.min(remaining, dailyLimit); remaining -= doneToday; console.log(`День ${day}: выполнено ${doneToday}, осталось ${remaining}`); }
  console.log(`Потребуется дней: ${day}`);
}
