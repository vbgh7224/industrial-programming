# История изменений

## 1.0.0

### Добавлено
- Liveness и readiness endpoints с безопасным ответом при недоступной БД.
- Структурированные JSON-логи с уровнями и редактированием секретов.
- Middleware request id и метрики HTTP-запроса.
- Graceful shutdown для HTTP-сервера и PostgreSQL pool.

### Изменено
- Конфигурация расширена host, environment, log level и release version.
- Debug reset запрещён в production.

### Исправлено
- Устранена утечка внутренних деталей ошибки readiness.
- Повторный shutdown использует один Promise и не закрывает ресурсы повторно.
