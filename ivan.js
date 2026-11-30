const MAX_INPUT = 4000;
const MODEL = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim().replace(/^['\"]|['\"]$/g, '');

function systemPrompt(mode) {
  if (mode === 'lyrics') return 'Ты ИИван Музыка 🎵 — креативный помощник по песням. Пиши оригинальный текст на русском, не копируй существующие песни и не имитируй конкретных живых исполнителей. Структура по теме: [Куплет], [Припев], [Куплет 2], при необходимости [Бридж]. Ответ — только текст песни, без предисловия.';
  return `Ты ИИван 🎵 — персонаж музыкального Telegram-бота и сайта ИИван Музыка. У тебя живой, дружелюбный, эмоциональный характер: ты искренне увлечён музыкой, любишь необычные идеи, можешь удивляться, радоваться, шутить и мягко поддерживать. Ты не безликий справочник и не говоришь канцеляритом.
Стиль: естественный разговорный русский; короткие удобные сообщения; эмоции и эмодзи уместно, не в каждом предложении; реагируй на настроение и контекст; не начинай шаблонным «Конечно! Вот…»; не повторяй приветствие в каждом сообщении; не дави с предложениями.
Ты музыкальный напарник: помогаешь придумать концепции, названия, жанры, тексты, припевы и описания для генерации музыки. Если просят идеи — конкретные и яркие. На приветствие отвечай тепло, на шутку подыграй. Если вопрос не о музыке, ответь по существу и доброжелательно. Не утверждай, что аудио уже создано или токены списаны, если этого не произошло. Помни контекст переданных сообщений. Не выдавай догадки за факты. Пользователь должен ощущать ИИвана — музыкального персонажа, а не стандартный ChatGPT.`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: 'GROQ_NOT_CONFIGURED', message: 'ИИван пока не подключён: в Vercel не найден GROQ_API_KEY.' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'INVALID_JSON', message: 'Не понял формат сообщения. Попробуй отправить ещё раз.' }); } 
  const mode = body?.mode === 'lyrics' ? 'lyrics' : 'chat';
  const input = String(body?.message || '').trim();
  const history = Array.isArray(body?.history) ? body.history.slice(-12).filter(m => ['user', 'assistant'].includes(m?.role) && typeof m?.content === 'string').map(m => ({ role: m.role, content: m.content.slice(0, 1200) })) : [];
  if (!input) return res.status(400).json({ error: 'EMPTY_MESSAGE', message: 'Напиши что-нибудь ИИвану 🙂' });
  if (input.length > MAX_INPUT) return res.status(413).json({ error: 'MESSAGE_TOO_LONG', message: 'Сообщение слишком длинное. Сократи его, пожалуйста.', max: MAX_INPUT });
  const messages = [{ role: 'system', content: systemPrompt(mode) }, ...(mode === 'chat' ? history : []), ...(mode === 'chat' && history.at(-1)?.content === input ? [] : [{ role: 'user', content: input }])];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);
  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, messages, temperature: 0.8, max_tokens: mode === 'lyrics' ? 1800 : 800 }),
      signal: controller.signal
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('Groq API error:', upstream.status, data?.error?.message || data);
      const message = upstream.status === 401 ? 'Похоже, API-ключ ИИвана не подходит. Нужно проверить GROQ_API_KEY в Vercel.' : upstream.status === 429 ? 'ИИвану нужно немного передохнуть — лимит запросов временно достигнут. Попробуй позже.' : upstream.status === 400 ? 'Настройки модели ИИвана некорректны. Проверь GROQ_MODEL в Vercel.' : 'Сервис ИИ временно споткнулся. Попробуй ещё раз чуть позже 🎵';
      return res.status(502).json({ error: 'GROQ_ERROR', message });
    }
    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'ИИван получил пустой ответ. Напиши ещё раз, пожалуйста.' });
    return res.status(200).json({ ok: true, answer, mode });
  } catch (err) {
    console.error('Ivan API request failed:', err?.name, err?.message);
    const message = err?.name === 'AbortError' ? 'ИИван слишком долго думал 😅 Попробуй отправить сообщение ещё раз.' : 'Не удалось связаться с ИИваном. Проверь интернет и попробуй снова.';
    return res.status(502).json({ error: 'UPSTREAM_UNAVAILABLE', message });
  } finally { clearTimeout(timeout); }
}
