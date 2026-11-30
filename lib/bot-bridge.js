async function authenticateSupabase(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) throw Object.assign(new Error('Войди в аккаунт по почте.'), { status: 401 });
  const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!supabaseUrl || !anonKey) throw Object.assign(new Error('Supabase не настроен.'), { status: 503 });
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw Object.assign(new Error('Сессия входа истекла. Войди снова.'), { status: 401 });
  const user = await response.json();
  if (!user?.id) throw Object.assign(new Error('Не удалось проверить аккаунт.'), { status: 401 });
  return user;
}

async function callBotBridge(path, payload) {
  const base = (process.env.BOT_API_URL || '').replace(/\/+$/, '');
  const secret = process.env.BOT_API_SECRET || '';
  if (!base || !secret) throw Object.assign(new Error('Связь с базой бота ещё не настроена в Vercel.'), { status: 503 });
  const response = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || `База бота ответила HTTP ${response.status}`), { status: response.status });
  return data;
}

export { authenticateSupabase, callBotBridge };
