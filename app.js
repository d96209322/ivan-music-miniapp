const tg=window.Telegram?.WebApp;if(tg){tg.ready();tg.expand();try{tg.setHeaderColor('#070513');tg.setBackgroundColor('#070513')}catch{}}
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);let genre='Авто';
function showToast(m){let t=$('#toast');t.textContent=m;t.classList.add('visible');setTimeout(()=>t.classList.remove('visible'),3000);tg?.HapticFeedback?.notificationOccurred('warning')}
// Mode switcher
$$('.mode-tab').forEach(b=>b.onclick=()=>{const mode=b.dataset.mode;$$('.mode-tab').forEach(x=>x.classList.toggle('active',x===b));$$('.mode-panel').forEach(x=>x.classList.toggle('active',x.id==='panel-'+mode));tg?.HapticFeedback?.selectionChanged()});
// Chat UI: messages are collected locally until a secure server endpoint is connected.
function appendChat(text,who){const wrap=document.createElement('div');wrap.className='chat-message '+who; if(who==='assistant'){const img=document.createElement('img');img.src='ivan-scene-4.webp';img.alt='ИИван';wrap.append(img)}const body=document.createElement('div');const name=document.createElement('b');name.textContent=who==='assistant'?'ИИван':'Ты';const p=document.createElement('p');p.textContent=text;body.append(name,p);wrap.append(body);$('#chat-log').append(wrap)}
function sendChat(text){const clean=(text||'').trim();if(!clean)return;appendChat(clean,'user');$('#chat-input').value='';appendChat('Сообщение принято в интерфейсе. Чтобы ИИван отвечал по-настоящему, нужно подключить защищённый сервер к текстовой модели бота.','assistant');$('#chat-log').scrollIntoView({behavior:'smooth',block:'nearest'});}
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();sendChat($('#chat-input').value)});$$('[data-chat]').forEach(b=>b.onclick=()=>sendChat(b.dataset.chat));
// Lyrics workflow
$('#write-lyrics').onclick=()=>{const topic=$('#lyrics-topic').value.trim();if(!topic){showToast('Сначала напиши тему песни ✍️');return}showToast('Поле готово. Для настоящей генерации текста подключим модель бота.');$('#lyrics-output').focus()};
$('#send-lyrics-to-music').onclick=()=>{const lyrics=$('#lyrics-output').value.trim();if(!lyrics){showToast('Сначала добавь текст песни');return}$('#music-lyrics').value=lyrics;$('.mode-tab[data-mode="music"]').click();showToast('Текст перенесён в музыкальную студию 🎵')};
$('#copy-lyrics').onclick=async()=>{const text=$('#lyrics-output').value;if(!text){showToast('Пока нечего копировать');return}try{await navigator.clipboard.writeText(text);showToast('Текст скопирован')}catch{showToast('Выдели текст и скопируй вручную')}};
const idea=$('#idea');idea.addEventListener('input',()=>$('#counter').textContent=`${idea.value.length} / 700`);
$$('.genres button').forEach(b=>b.onclick=()=>{$$('.genres button').forEach(x=>x.classList.remove('active'));b.classList.add('active');genre=b.dataset.genre;$('#custom').classList.toggle('hidden',genre!=='Custom');tg?.HapticFeedback?.selectionChanged()});
$$('.song').forEach(card=>card.onclick=()=>{idea.value=card.dataset.prompt;idea.dispatchEvent(new Event('input'));$('.mode-tab[data-mode="music"]').click();$('#studio').scrollIntoView({behavior:'smooth'});tg?.HapticFeedback?.selectionChanged()});
$('#create').onclick=()=>{if(!idea.value.trim()&&!$('#music-lyrics').value.trim()){showToast('Добавь описание или текст песни 🎵');idea.focus();return}showToast('Музыкальный запрос подготовлен. Для генерации аудио подключим API бота.')};
function bot(){if(tg?.openTelegramLink)tg.openTelegramLink('https://t.me/AIvanTuneBot');else location.href='https://t.me/AIvanTuneBot'}$('#buy').onclick=bot;
