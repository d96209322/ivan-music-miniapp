AIvan Music — этап 2 (серверные функции Vercel)

Добавлено:
- GET /api/health — проверка API и наличия GROQ_API_KEY (не раскрывает ключ).
- POST /api/ivan — чат и генерация текстов через Groq. API-ключ используется только сервером.
- app.js подключает чат и генератор текстов к API.

Настройка после публикации:
Vercel Project → Settings → Environment Variables:
GROQ_API_KEY = (ваш Groq API key)
GROQ_MODEL = openai/gpt-oss-120b (необязательно; если модель недоступна, указать модель доступную аккаунту)
Значения не вставлять в код, ZIP или GitHub.
После добавления переменных выполнить Redeploy.

Проверка:
Открыть https://ваш-сайт/api/health — JSON должен содержать ok:true.
Если groqConfigured:false, ключ ещё не добавлен/не применён к deployment.

Пока НЕ подключены: Telegram auth, база пользователей/баланса, библиотека, промокоды,
назначение создателя, support forwarding и музыкальные провайдеры.
Это подготовительная сборка; она не заменяет текущую работающую базу FadeHost.
