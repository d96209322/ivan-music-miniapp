ИИВАН МУЗЫКА — EMAIL + TELEGRAM LOGIN + CHAT

Что сделано в этой версии:
- Email-регистрация/вход/сброс пароля через Supabase (уже реализовано в предыдущем ZIP).
- Telegram Mini App login: сервер проверяет подпись Telegram initData, сохраняет профиль и выставляет HttpOnly session cookie на 7 дней. Работает только при открытии Mini App внутри Telegram.
- Отдельная вкладка «Чат» с мессенджерным layout, локально сохраняемой историей и очисткой.
- Groq prompt обновлён: ИИван более живой, эмоциональный, музыкальный, неформальный; API принимает недавнюю историю чата.

ПЕРЕД ДЕПЛОЕМ — НАСТРОЙКА TELEGRAM AUTH:
1) Supabase Dashboard -> SQL Editor -> New query. Открой TELEGRAM_PROFILES.sql из ZIP, вставь SQL, Run.
2) Vercel Environment Variables добавить: TELEGRAM_BOT_TOKEN (токен твоего бота), SESSION_SECRET (случайная строка не менее 32 символов), SUPABASE_SERVICE_ROLE_KEY (Supabase Settings/API Keys -> Secret key; только серверная env, не публикуй). Production.
3) Уже должны быть SUPABASE_URL, SUPABASE_ANON_KEY, GROQ_API_KEY.
4) После изменения env — Redeploy Production.
5) Telegram-вход сработает в Mini App, не в обычном браузере. В Telegram bot menu web app URL должен быть https://ai-ivan-music.vercel.app/ .

ВАЖНО: Telegram-аккаунт пока отдельный от email-аккаунта. Автоматическое объединение, токены/история бота и генерация аудио ещё не реализованы. Не храните Telegram Bot Token или Supabase secret в браузерном коде.

Замена без нового Vercel-проекта: распаковать ZIP, загрузить файлы в тот же существующий проект через текущий способ деплоя; Settings/Environment Variables сохраняются на уровне проекта. Не удалять проект и не очищать env. Если это ZIP upload workflow, загрузить новый ZIP как новый deployment в том же проекте.
