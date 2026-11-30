
const MAX_INPUT = 4000;
const MODEL = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim().replace(/^['"]|['"]$/g, '');

function systemPrompt(mode) {
  if (mode === 'lyrics') {
    return 'Ты ИИван Музыка 🎵 — креативный помощник по песням. Пиши оригинальный текст на русском, не копируй существующие песни и не имитируй конкретных живых исполнителей. Структура: [Куплет], [Припев], [Куплет 2], при необходимости [Бридж]. Ответ — только текст песни.';
  }
  return `Ты ИИван 🎵 — дружелюбный, живой и эмоциональный музыкальный собеседник.
Говори по-русски естественно, короткими сообщениями. Уместно используй эмодзи, шути и реагируй на настроение собеседника. Не начинай каждый ответ со слова «Конечно» и не повторяй приветствие.
Помогай с идеями песен, названиями, жанрами, текстами и промптами для генерации музыки. На обычные вопросы тоже отвечай доброжелательно. Не утверждай, что создал аудио или списал токены, если этого не произошло.`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      ok: false,
      error: 'METHOD_NOT_ALLOWED',
      message: 'Используй POST-запрос.'
    });
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return res.status(503).json({
      ok: false,
      error: 'GROQ_NOT_CONFIGURED',
      message: 'В Vercel не найден GROQ_API_KEY.'
    });
  }

  let body = req.body;

  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_JSON',
        message: 'Не удалось прочитать сообщение.'
      });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({
      ok: false,
      error: 'INVALID_BODY',
      message: 'Пустое тело запроса.'
    });
  }

  const mode = body.mode === 'lyrics' ? 'lyrics' : 'chat';
  const input = String(body.message || '').trim();

  if (!input) {
    return res.status(400).json({
      ok: false,
      error: 'EMPTY_MESSAGE',
      message: 'Напиши что-нибудь ИИвану 🙂'
    });
  }

  if (input.length > MAX_INPUT) {
    return res.status(413).json({
      ok: false,
      error: 'MESSAGE_TOO_LONG',
      message: 'Сообщение слишком длинное.',
      max: MAX_INPUT
    });
  }

  const history = mode === 'chat' && Array.isArray(body.history)
    ? body.history.slice(-12)
        .filter(item =>
          item &&
          ['user', 'assistant'].includes(item.role) &&
          typeof item.content === 'string'
        )
        .map(item => ({
          role: item.role,
          content: item.content.slice(0, 1200)
        }))
    : [];

  const messages = [
    { role: 'system', content: systemPrompt(mode) },
    ...history,
    ...(mode === 'chat' &&
      history.length &&
      history[history.length - 1].role === 'user' &&
      history[history.length - 1].content === input
      ? []
      : [{ role: 'user', content: input }])
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const upstream = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.8,
          max_tokens: mode === 'lyrics' ? 1800 : 800
        }),
        signal: controller.signal
      }
    );

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error(
        'Groq API error:',
        upstream.status,
        data?.error?.message || data
      );

      const message = upstream.status === 401
        ? 'Ключ Groq не принят. Проверь GROQ_API_KEY в Vercel.'
        : upstream.status === 429
          ? 'Лимит Groq временно достигнут. Попробуй позже.'
          : upstream.status === 400
            ? 'Groq отклонил параметры запроса. Проверь GROQ_MODEL.'
            : 'Сервис ИИ временно недоступен. Попробуй ещё раз.';

      return res.status(502).json({
        ok: false,
        error: 'GROQ_ERROR',
        message
      });
    }

    const answer = data?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return res.status(502).json({
        ok: false,
        error: 'EMPTY_RESPONSE',
        message: 'ИИван получил пустой ответ. Попробуй ещё раз.'
      });
    }

    return res.status(200).json({
      ok: true,
      answer,
      mode
    });

  } catch (error) {
    console.error(
      'Ivan API request failed:',
      error?.name,
      error?.message
    );

    const message = error?.name === 'AbortError'
      ? 'ИИван слишком долго думал 😅 Попробуй ещё раз.'
      : 'Не удалось связаться с сервисом ИИ. Попробуй позже.';

    return res.status(502).json({
      ok: false,
      error: 'UPSTREAM_UNAVAILABLE',
      message
    });

  } finally {
    clearTimeout(timeout);
  }
}
