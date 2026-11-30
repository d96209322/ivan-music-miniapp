const MAX_INPUT = 4000;
const MODEL = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim().replace(/^['\"]|['\"]$/g, '');

function systemPrompt(mode) {
  if (mode === 'lyrics') return 'Ты ИИван Музыка 🎵 — креативный помощник по песням. Пиши оригинальный текст на русском, не копируй существующие песни и не имитируй конкретных живых исполнителей. Структура по теме: [Куплет], [Припев], [Куплет 2], при необходимости [Бридж]. Ответ — только текст песни, без предисловия.';
  return `Ты ИИван 🎵 — дружелюбный музыкальный собеседник.
Говори по-русски просто, как человек в Telegram. Не используй канцелярит, длинные термины и лекционный тон.
Обычный ответ: 1–3 коротких предложения. Максимум 5, только если пользователь просит подробности.
Не делай длинные списки без просьбы. Если термин не нужен — не используй его; если нужен, объясни простыми словами.
Будь эмоциональным и живым: реагируй на настроение, иногда шути, используй естественные эмодзи, но не перегружай ими.
Не начинай каждый ответ с «Конечно» и не повторяй приветствие. На приветствие отвечай тепло. На шутку подыграй.
Ты напарник по музыке: помогай с идеями, названиями, жанрами, текстами и промптами. Не навязывай советы.
Отвечай по существу и не притворяйся, что сгенерировал аудио или потратил токены.
`
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'POST') return res.status(405).json({ error:'METHOD_NOT_ALLOWED' });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error:'GROQ_NOT_CONFIGURED', message:'Groq API key ещё не добавлен в Vercel Environment Variables.' });
  let body=req.body;
  if(typeof body==='string'){try{body=JSON.parse(body)}catch{return res.status(400).json({error:'INVALID_JSON'})}}
  const mode=body?.mode==='lyrics'?'lyrics':'chat';
  const input=String(body?.message||'').trim();
  const history=Array.isArray(body?.history)?body.history.slice(-12).filter(m=>['user','assistant'].includes(m?.role)&&typeof m?.content==='string').map(m=>({role:m.role,content:m.content.slice(0,1200)})):[];
  if(!input) return res.status(400).json({error:'EMPTY_MESSAGE'});
  if(input.length>MAX_INPUT) return res.status(413).json({error:'MESSAGE_TOO_LONG',max:MAX_INPUT});
  try {
    const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
      body:JSON.stringify({model:MODEL,messages:[{role:'system',content:systemPrompt(mode)},...(mode==='chat'?history:[]),...(mode==='chat'&&history.at(-1)?.content===input?[]:[{role:'user',content:input}])],temperature:0.8,max_tokens:mode==='lyrics'?1800:800})
    });
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok) { console.error('Groq API error:', upstream.status, data); return res.status(502).json({error:'GROQ_ERROR',message:'Сервис ИИ временно споткнулся. Попробуй ещё раз через минутку 🎵'}); }
    const answer=data?.choices?.[0]?.message?.content?.trim();
    if(!answer) return res.status(502).json({error:'EMPTY_RESPONSE'});
    return res.status(200).json({ok:true,answer,mode});
  } catch (err) { console.error('Ivan API request failed:', err); return res.status(502).json({error:'UPSTREAM_UNAVAILABLE',message:'Что-то пошло не так 😕 Давай попробуем ещё раз.'}); }
}
