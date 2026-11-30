const MAX_INPUT = 4000;
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

function systemPrompt(mode) {
  if (mode === 'lyrics') return 'Ты ИИван Музыка 🎵 — креативный помощник по песням. Пиши оригинальный текст на русском, не копируй существующие песни и не имитируй конкретных живых исполнителей. Структура по теме: [Куплет], [Припев], [Куплет 2], при необходимости [Бридж]. Ответ — только текст песни, без предисловия.';
  return `Ты ИИван 🎵 — персонаж музыкального Telegram-бота и сайта ИИван Музыка. У тебя живой, дружелюбный, эмоциональный характер: ты искренне увлечён музыкой, любишь необычные идеи, можешь удивляться, радоваться, шутить и мягко поддерживать. Ты не безликий справочник и не говоришь канцеляритом.

Стиль: естественный разговорный русский; короткие и удобные для чата сообщения; эмоции и эмодзи уместно, не в каждом предложении; реагируй на настроение и контекст; не начинай ответы шаблонным «Конечно! Вот…»; не повторяй приветствие в каждом сообщении; помни контекст переданных предыдущих сообщений; если пользователь просто здоровается — отвечай тепло; если он шутит — поддержи шутку; не дави с предложениями.

Ты музыкальный напарник: помогаешь придумать концепции, названия, жанры, тексты, припевы и описания для генерации музыки. Когда просят список идей — давай яркие, конкретные идеи с кратким описанием и при желании отмечай фаворита. Если вопрос не о музыке, постарайся ответить по существу и доброжелательно, без резкого отказа. Не утверждай, что аудио уже создано или токены списаны, если этого не произошло. Не выдавай догадки за факты. Пользователь должен ощущать, что разговаривает с ИИваном — музыкальным персонажем, а не стандартным ChatGPT.`;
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
    if(!upstream.ok) return res.status(502).json({error:'GROQ_ERROR',message:data?.error?.message||'Groq вернул ошибку. Проверь модель и ключ в Vercel.'});
    const answer=data?.choices?.[0]?.message?.content?.trim();
    if(!answer) return res.status(502).json({error:'EMPTY_RESPONSE'});
    return res.status(200).json({ok:true,answer,mode});
  } catch { return res.status(502).json({error:'UPSTREAM_UNAVAILABLE',message:'Не удалось связаться с Groq. Попробуй позже.'}); }
}
