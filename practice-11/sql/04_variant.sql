-- Вариант 4 (порядковый номер 12): число задач каждого приоритета.
-- Порядок: high, medium, low.
SELECT priority, count(*) AS task_count
FROM public.tasks
GROUP BY priority
ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END;
