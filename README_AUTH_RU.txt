ЭТА ВЕРСИЯ: EMAIL АВТОРИЗАЦИЯ SUPABASE

Что добавлено:
- подключение Supabase через серверный /api/config;
- регистрация email+пароль;
- вход email+пароль;
- подтверждение email (письмо Supabase);
- запрос восстановления пароля;
- отображение email в профиле после входа;
- безопасно: секретный service_role ключ не нужен фронтенду и не используется.

В Vercel → Settings → Environment Variables должны быть:
SUPABASE_URL = https://lwwxqniwjoqzqqavmcpc.supabase.co
SUPABASE_ANON_KEY = sb_publishable_... (твой publishable key)
GROQ_API_KEY = (если уже добавлял, оставить)

После загрузки файлов сделай новый Production Deployment.

В Supabase → Authentication → URL Configuration:
Site URL: https://ai-ivan-music.vercel.app
Redirect URLs: https://ai-ivan-music.vercel.app/**

Проверка:
1. Открыть сайт и нажать Войти.
2. Переключиться на «Нет аккаунта? Зарегистрироваться».
3. Ввести почту и пароль (не менее 8 символов), нажать регистрацию.
4. Проверить почту и открыть подтверждение.
5. Затем войти по почте и паролю.

Важно: Telegram login, привязка аккаунтов, баланс/песни из базы Telegram-бота и генерация аудио на сайте ещё не подключены. Не считать их работающими.
