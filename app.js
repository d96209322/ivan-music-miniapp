const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();try{tg.setHeaderColor('#070513');tg.setBackgroundColor('#070513')}catch{}}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];let genre='Авто';
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('visible'),3200);tg?.HapticFeedback?.notificationOccurred('warning')}
function openAuth(){$('#auth-modal').classList.add('open');$('#auth-modal').setAttribute('aria-hidden','false')}
function closeAuth(){$('#auth-modal').classList.remove('open');$('#auth-modal').setAttribute('aria-hidden','true')}
$('#login-open').onclick=openAuth;$('#profile-login').onclick=openAuth;$('#auth-close').onclick=closeAuth;$('#auth-modal').addEventListener('click',e=>{if(e.target.id==='auth-modal')closeAuth()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAuth()});
let supabaseClient=null,authMode='login',currentUser=null,currentSession=null;
function authMessage(message,isError=false){const el=$('#auth-status');el.textContent=message;el.style.color=isError?'#ff9b9b':'#e5c4ff'}
function setAuthMode(mode){authMode=mode;const registering=mode==='signup';$('#auth-title').textContent=registering?'Создать аккаунт':'Добро пожаловать!';$('#auth-description').textContent=registering?'Зарегистрируйся — ссылка подтверждения придёт на почту.':'Войди в свой аккаунт ИИвана.';$('#email-submit').textContent=registering?'Зарегистрироваться':'Войти';$('#auth-switch').textContent=registering?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться';$('#password').autocomplete=registering?'new-password':'current-password';authMessage('')}
$('#auth-switch').onclick=()=>setAuthMode(authMode==='login'?'signup':'login');
$('#telegram-login').onclick=async()=>{if(currentUser&&currentSession){if(!tg?.initData){authMessage('Чтобы связать почту с Telegram, открой этот сайт внутри Telegram Mini App.',true);return}$('#telegram-login').disabled=true;authMessage('Связываю аккаунты…');try{const r=await fetch('/api/link-telegram',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${currentSession.access_token}`},body:JSON.stringify({initData:tg.initData})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Не удалось связать аккаунты');await syncBotAccount(currentSession);authMessage('Telegram привязан! Баланс синхронизирован 🎵');closeAuth();showToast('Аккаунты связаны!')}catch(err){authMessage(err.message,true)}finally{$('#telegram-login').disabled=false}return}if(!tg?.initData){authMessage('Открой Mini App через кнопку меню в Telegram, чтобы войти через Telegram.',true);return}$('#telegram-login').disabled=true;authMessage('Проверяю Telegram…');try{const r=await fetch('/api/telegram-auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:tg.initData})});const d=await r.json();if(!r.ok)throw new Error(d.message||'Не удалось проверить Telegram');authMessage('Вход через Telegram выполнен! Привет, '+(d.user.first_name||'друг')+' 🎵');$('#profile-name').textContent=d.user.first_name||'Telegram аккаунт';$('#profile-desc').textContent='Вход через Telegram выполнен. Для общего баланса войди также по почте и свяжи аккаунты.';$('#login-open').textContent='Аккаунт';closeAuth();showToast('Рад видеть тебя, '+(d.user.first_name||'друг')+'! 🎵')}catch(err){authMessage(err.message,true)}finally{$('#telegram-login').disabled=false}};
$('#reset-password').onclick=async()=>{if(!supabaseClient){authMessage('Авторизация не настроена. Проверь переменные Vercel.',true);return}const email=$('#email').value.trim();if(!email){authMessage('Сначала введи свою почту.');$('#email').focus();return}const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin});authMessage(error?error.message:'Если аккаунт с этой почтой существует, письмо для восстановления отправлено.')};
const SIGNUP_COOLDOWN_KEY='ivan-signup-email-cooldown-v1';
const SIGNUP_COOLDOWN_MS=120000;
function signupCooldownLeft(){try{return Math.max(0,Number(localStorage.getItem(SIGNUP_COOLDOWN_KEY)||0)-Date.now())}catch{return 0}}
function setSignupCooldown(){try{localStorage.setItem(SIGNUP_COOLDOWN_KEY,String(Date.now()+SIGNUP_COOLDOWN_MS))}catch{}}
$('#email-form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!supabaseClient){authMessage('Сервис авторизации не настроен. Проверь SUPABASE_URL и SUPABASE_ANON_KEY в Vercel.',true);return}
  const email=$('#email').value.trim(),password=$('#password').value;
  if(authMode==='signup'){
    const left=signupCooldownLeft();
    if(left>0){authMessage(`Не отправляй регистрацию повторно. Подожди ещё ${Math.ceil(left/1000)} сек. Если письмо не пришло, сначала проверь папку «Спам».`,true);return}
  }
  $('#email-submit').disabled=true;
  try{
    if(authMode==='signup'){
      setSignupCooldown();
      const {data,error}=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:location.origin}});
      if(error)throw error;
      if(data.session){authMessage('Аккаунт создан и вход выполнен!');updateAccountUI(data.user,data.session)}
      else authMessage('Заявка на регистрацию принята. Проверь почту и папку «Спам». Не нажимай регистрацию повторно — это расходует лимит отправки писем.');
    }else{
      const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
      if(error)throw error;
      authMessage('Вход выполнен!');closeAuth();showToast('Ты вошёл в аккаунт 🎵');updateAccountUI(data.user,data.session)
    }
  }catch(err){
    const message=String(err?.message||'');
    if(/rate.?limit|email.*limit|too many requests/i.test(message)) authMessage('Supabase временно ограничил отправку писем. Это лимит почтового сервиса, а не блокировка аккаунта. Не повторяй запросы; для постоянного решения подключается собственный SMTP в Supabase.',true);
    else if(/already registered|user already exists/i.test(message)) authMessage('Похоже, аккаунт с этой почтой уже есть. Переключись на «Войти». Если почта не подтверждена, потребуется повторная отправка письма после восстановления лимита.',true);
    else authMessage(message||'Не удалось выполнить запрос.',true);
  }finally{$('#email-submit').disabled=false}
});
async function syncBotAccount(session){if(!session?.access_token){$('#stat-balance').textContent='—';$('#stat-songs').textContent='—';return}try{const r=await fetch('/api/bot-account',{method:'POST',headers:{Authorization:`Bearer ${session.access_token}`}});const d=await r.json();if(!r.ok)throw new Error(d.error||'Не удалось получить баланс');$('#stat-balance').textContent=String(d.balance??0);$('#stat-songs').textContent=String(d.songs??0);if(d.linked){$('#profile-desc').textContent='Почта связана с Telegram. Баланс и песни синхронизированы с ботом.';$('#telegram-login').textContent='✓ Telegram привязан'}else{$('#profile-desc').textContent='Аккаунт зарегистрирован в системе бота. Для переноса твоего Telegram-баланса открой сайт в Telegram и нажми «Продолжить через Telegram».';$('#telegram-login').textContent='Связать Telegram'}return d}catch(err){$('#stat-balance').textContent='—';$('#stat-songs').textContent='—';$('#profile-desc').textContent='Вход выполнен, но база бота пока недоступна: '+err.message;return null}}
async function updateAccountUI(user,session=currentSession){currentUser=user||null;currentSession=session||null;if(user){$('#login-open').textContent='Аккаунт';$('#profile-name').textContent=user.email||'Мой аккаунт';$('#profile-desc').textContent='Загружаю баланс из базы ИИвана…';await syncBotAccount(currentSession)}else{$('#login-open').textContent='Войти';$('#profile-name').textContent='Твой музыкальный профиль';$('#profile-desc').textContent='Войди через почту, чтобы создать профиль и увидеть токены после привязки Telegram.';$('#stat-balance').textContent='—';$('#stat-songs').textContent='—';$('#telegram-login').textContent='✈ Продолжить через Telegram'}}
(async()=>{try{const cfgResponse=await fetch('/api/config');if(cfgResponse.ok){const cfg=await cfgResponse.json();if(cfg.supabaseUrl&&cfg.supabaseKey&&window.supabase?.createClient){supabaseClient=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey);const {data:{session}}=await supabaseClient.auth.getSession();await updateAccountUI(session?.user||null,session||null);supabaseClient.auth.onAuthStateChange((_event,session)=>{currentSession=session||null;updateAccountUI(session?.user||null,session||null)});}}const tgSession=await fetch('/api/telegram-session');if(tgSession.ok){const tgs=await tgSession.json();if(tgs.authenticated&&tgs.user&&!currentUser){$('#login-open').textContent='Аккаунт';$('#profile-name').textContent=tgs.user.first_name||'Telegram аккаунт';$('#profile-desc').textContent='Ты вошёл через Telegram. Для синхронизации токенов войди по почте и свяжи аккаунты.'}}}catch(e){console.warn('Auth initialization failed',e)}})();
$$('.mode-tab').forEach(b=>b.onclick=()=>{const mode=b.dataset.mode;$$('.mode-tab').forEach(x=>x.classList.toggle('active',x===b));$$('.mode-panel').forEach(x=>x.classList.toggle('active',x.id==='panel-'+mode));tg?.HapticFeedback?.selectionChanged()});
async function readApiResponse(response){const raw=await response.text();let data;try{data=raw?JSON.parse(raw):{}}catch{const snippet=raw.replace(/\s+/g,' ').slice(0,160);throw new Error(`API сайта вернул не JSON (HTTP ${response.status}). Возможно, API не попал в деплой. Ответ: ${snippet||'пусто'}`)}if(!response.ok)throw new Error(data.message||data.error||`Ошибка API (HTTP ${response.status})`);return data}
function appendChat(text,who){const wrap=document.createElement('div');wrap.className='chat-message '+who;if(who==='assistant'){const img=document.createElement('img');img.src='ivan-scene-4.webp';img.alt='ИИван';wrap.append(img)}const body=document.createElement('div');const name=document.createElement('b');name.textContent=who==='assistant'?'ИИван':'Ты';const p=document.createElement('p');p.textContent=text;body.append(name,p);wrap.append(body);$('#chat-log').append(wrap);return wrap}
const CHAT_STORE='ivan-chat-history-v1';let chatHistory=[];function saveChat(){try{localStorage.setItem(CHAT_STORE,JSON.stringify(chatHistory.slice(-40)))}catch{}}function restoreChat(){try{const saved=JSON.parse(localStorage.getItem(CHAT_STORE)||'[]');if(!Array.isArray(saved))return;chatHistory=saved.slice(-40);$('#chat-log').innerHTML='';for(const item of chatHistory)appendChat(item.content,item.role==='assistant'?'assistant':'user')}catch{}}restoreChat();$('#chat-clear').onclick=()=>{chatHistory=[];localStorage.removeItem(CHAT_STORE);$('#chat-log').innerHTML='';appendChat('Чистый лист! 🎵 Что будем придумывать?','assistant');showToast('История чата очищена')};
async function sendChat(text){const clean=(text||'').trim();if(!clean)return;appendChat(clean,'user');chatHistory.push({role:'user',content:clean});saveChat();$('#chat-input').value='';const pending=appendChat('ИИван думает… 🎵','assistant');try{const r=await fetch('/api/ivan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'chat',message:clean,history:chatHistory.slice(-12)})});const data=await readApiResponse(r);pending.remove();appendChat(data.answer,'assistant');chatHistory.push({role:'assistant',content:data.answer});saveChat()}catch(err){pending.remove();appendChat('Ой, сейчас не получилось ответить 😕 '+err.message,'assistant')}$('#chat-log').scrollTop=$('#chat-log').scrollHeight}
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();sendChat($('#chat-input').value)});$$('[data-chat]').forEach(b=>b.onclick=()=>sendChat(b.dataset.chat));
$('#write-lyrics').onclick=async()=>{const topic=$('#lyrics-topic').value.trim();if(!topic){showToast('Сначала напиши тему песни ✍️');return}const button=$('#write-lyrics');button.disabled=true;button.textContent='⏳ Генерирую…';try{const r=await fetch('/api/ivan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'lyrics',message:topic+'\nСтиль: '+$('#lyrics-style').value})});const data=await readApiResponse(r);$('#lyrics-output').value=data.answer;showToast('Текст готов ✍️')}catch(err){showToast(err.message)}finally{button.disabled=false;button.textContent='✍️ Сгенерировать текст'}$('#lyrics-output').focus()};
$('#send-lyrics-to-music').onclick=()=>{const lyrics=$('#lyrics-output').value.trim();if(!lyrics){showToast('Сначала добавь текст песни');return}$('#music-lyrics').value=lyrics;$('.mode-tab[data-mode="music"]').click();showToast('Текст перенесён в музыкальную студию 🎵')};
$('#copy-lyrics').onclick=async()=>{const text=$('#lyrics-output').value;if(!text){showToast('Пока нечего копировать');return}try{await navigator.clipboard.writeText(text);showToast('Текст скопирован')}catch{showToast('Выдели текст и скопируй вручную')}};
const idea=$('#idea');idea.addEventListener('input',()=>$('#counter').textContent=`${idea.value.length} / 700`);
$$('.genres button').forEach(b=>b.onclick=()=>{$$('.genres button').forEach(x=>x.classList.remove('active'));b.classList.add('active');genre=b.dataset.genre;$('#custom').classList.toggle('hidden',genre!=='Custom');tg?.HapticFeedback?.selectionChanged()});
$$('.song').forEach(card=>card.onclick=()=>{idea.value=card.dataset.prompt;idea.dispatchEvent(new Event('input'));$('.mode-tab[data-mode="music"]').click();$('#studio').scrollIntoView({behavior:'smooth'});tg?.HapticFeedback?.selectionChanged()});
$('#create').onclick=()=>{if(!idea.value.trim()&&!$('#music-lyrics').value.trim()){showToast('Добавь описание или текст песни 🎵');idea.focus();return}showToast('Форма готова. Настоящую генерацию подключим на следующем этапе.')};
$('#promo-form').addEventListener('submit',e=>{e.preventDefault();if(!$('#promo-code').value.trim()){showToast('Введи промокод');return}showToast('Проверка промокодов подключится к базе на следующем этапе.')});
function openBot(){if(tg?.openTelegramLink)tg.openTelegramLink('https://t.me/AIvanTuneBot');else location.href='https://t.me/AIvanTuneBot'}
const PLAYEROK_URL='https://playerok.com/products/d98ce0a666c1-suno-ai----generaciya-9-pesen-po-2-minuty-telegram-bot-vygodnee';
function openTokenPurchase(){if(tg?.openLink)tg.openLink(PLAYEROK_URL);else window.open(PLAYEROK_URL,'_blank','noopener,noreferrer')}
$('#buy').onclick=openTokenPurchase;
$('#buy-deal').addEventListener('click',event=>{event.preventDefault();openTokenPurchase()});
// Navigation: exactly one active tab across desktop and mobile, following the visible section.
const navLinks=$$('.topnav a,.mobile-nav a');
const navSections=[
  {id:'home', el:$('.hero')},
  {id:'chat', el:$('#chat')},
  {id:'studio', el:$('#studio')},
  {id:'songs', el:$('#songs')},
  {id:'profile', el:$('#profile')}
].filter(item=>item.el);
function setActiveNav(id){
  navLinks.forEach(link=>{
    const active=link.getAttribute('href')==='#'+id;
    link.classList.toggle('selected',active);
    link.classList.toggle('on',active);
    if(active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
}
navLinks.forEach(link=>link.addEventListener('click',event=>{
  const href=link.getAttribute('href');
  if(!href?.startsWith('#')) return;
  const id=href.slice(1);
  const section=navSections.find(item=>item.id===id);
  if(!section) return;
  event.preventDefault();
  setActiveNav(id);
  section.el.scrollIntoView({behavior:'smooth',block:'start'});
  history.replaceState(null,'','#'+id);
  tg?.HapticFeedback?.selectionChanged();
}));
if('IntersectionObserver' in window){
  const navObserver=new IntersectionObserver(entries=>{
    const visible=entries.filter(entry=>entry.isIntersecting)
      .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(visible){
      const item=navSections.find(section=>section.el===visible.target);
      if(item) setActiveNav(item.id);
    }
  },{root:null,rootMargin:'-18% 0px -62% 0px',threshold:[0,.1,.25,.5]});
  navSections.forEach(section=>navObserver.observe(section.el));
}
const initialNavId=location.hash.slice(1);
if(navSections.some(section=>section.id===initialNavId)) setActiveNav(initialNavId);
else setActiveNav('home');

// Support and one-time creator claim UI. Server endpoints are intentionally not enabled until stage 2.
$('#support-form').addEventListener('submit',e=>{e.preventDefault();const message=$('#support-message').value.trim();if(!message){showToast('Сначала опиши проблему');return}showToast('Форма поддержки готова. Подключим отправку обращений на следующем этапе.');});
$('#creator-form').addEventListener('submit',e=>{e.preventDefault();const code=$('#creator-code').value.trim();if(!code){showToast('Введи код создателя');return}showToast('Проверка кода пока не подключена. Не отправляй настоящий код до подключения серверного API.');});
