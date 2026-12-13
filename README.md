# Комплект практических работ TIP-JS — ПР1–ПР14

**Студент:** Люльков Алексей Александрович  
**Группа:** ЭФБО-16-25  
**Номер по журналу:** 12  
**Индивидуальный вариант:** 4 (`((12 - 1) % 8) + 1`)

В каталоге находятся решения ПР1–ПР14, отчёты, исходные проекты, тесты и инструкции запуска. Структура каждой папки соответствует отдельной практической работе из учебного репозитория TIP-JS.

## Проверки, выполненные в среде подготовки

| Работа | Проверка | Результат |
|---|---|---:|
| ПР1 | Запуск summary, plan, debug | Успешно; 20/11/6, 2 дня; контрольный вывод 5/3/10 |
| ПР2 | `node checks.js` | 35/35 |
| ПР3 | `node checks/service.checks.js` | 35/35 |
| ПР4 | service + modules checks | 62/62 |
| ПР5 | API + client + integration checks | 57/57 |
| ПР6 | API + modules + integration checks | 70/70 |
| ПР7 | `node --test checks/*.test.js` | 28/28 |
| ПР8 | React hook tests | Код реализован; тестовый запуск требует `npm ci`, Node.js 24 и jsdom |
| ПР9 | unit checks | 38/38; HTTP integration требует Express dependency install |
| ПР10 | read/write unit checks | 81/81; HTTP integration требует Express dependency install |
| ПР11 | SQL schema, seed, Q1–Q7 и variant query | SQL подготовлен; запуск требует PostgreSQL |
| ПР12 | query builder + store unit checks | 14/14; database/API tests требуют PostgreSQL и npm dependencies |
| ПР13 | unit checks config/validation/query/store | 31/31; HTTP/DB/coverage pipeline требует Express, PostgreSQL и Node.js 24 |
| ПР14 | unit checks config/logger/lifecycle | 16/16; HTTP/DB/Docker release-check не запускался |

Все `.js` и `.mjs` файлы прошли `node --check` в среде подготовки.

## Вариант 4

- ПР1: 20 задач, 11 выполнено, лимит 6 задач в день.
- ПР2–ПР4: предметная область «Подготовка семинара».
- ПР5–ПР6, ПР8–ПР10, ПР12: начальная выборка `priority=medium` там, где предусмотрена фильтрация.
- ПР7: preset среднего приоритета.
- ПР11: количество задач по приоритетам: high 5, medium 4, low 3.
- ПР13–ПР14: контрольный риск — PATCH с `completed:false`.

## Важно перед сдачей

Среда подготовки работала на Node.js 22.16.0 / npm 10.9.2, тогда как ряд методичек требует Node.js 24. Полные проверки, зависящие от Express, React/jsdom, PostgreSQL, Docker, браузерного DevTools и личного GitHub, необходимо повторить на целевом компьютере. В отчётах это ограничение отмечено; непроведённые проверки не выдаются за успешные.

Не добавляйте `.env`, пароли, токены или `node_modules` в сдаваемый репозиторий. Для каждой практики запускайте команды из её каталога; подробности приведены в соответствующем README.
