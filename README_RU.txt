ИИВАН МУЗЫКА — ВЕБ-ПРИЛОЖЕНИЕ

Это статический сайт + Vercel Serverless API. Разворачивать в существующем Vercel-проекте ai-ivan-music, не создавать новый проект.

Перед деплоем прочитай README_STAGE1_RU.txt. В нём перечислены исправления, переменные окружения и ограничения текущей сборки.

Основные файлы:
index.html, style.css, app.js — интерфейс.
api/ — серверные маршруты Vercel.
ivan-scene-*.webp — иллюстрации ИИвана.
TELEGRAM_PROFILES.sql — таблица профилей Telegram.

Не вставляй секретные ключи в файлы сайта. TELEGRAM_BOT_TOKEN, SESSION_SECRET, SUPABASE_SERVICE_ROLE_KEY, GROQ_API_KEY и будущий CyHUB API key должны храниться только в Vercel Environment Variables.
