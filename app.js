const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();try{tg.setHeaderColor('#09070f');tg.setBackgroundColor('#09070f')}catch(e){}}
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);let genre='Авто';const idea=$('#idea');
idea.addEventListener('input',()=>$('#count').textContent=`${idea.value.length} / 700`);
$$('.genre').forEach(b=>b.addEventListener('click',()=>{$$('.genre').forEach(x=>x.classList.remove('active'));b.classList.add('active');genre=b.dataset.genre;$('#custom').classList.toggle('hidden',genre!=='Свой стиль')}));
$$('.tile').forEach(t=>t.addEventListener('click',()=>{idea.value=t.dataset.prompt;idea.dispatchEvent(new Event('input'));document.querySelector('#studio').scrollIntoView({behavior:'smooth'});tg?.HapticFeedback?.selectionChanged()}));
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),3000);tg?.HapticFeedback?.notificationOccurred('warning')}
$('#create').addEventListener('click',()=>{if(!idea.value.trim()){toast('Сначала опиши идею песни 🎵');idea.focus();return}toast('Студия пока в режиме предпросмотра — генерация подключается к боту следующим этапом.');});
$('#buyTokens').addEventListener('click',()=>openBot());$('#mobileBalance').addEventListener('click',()=>openBot());function openBot(){if(tg?.openTelegramLink)tg.openTelegramLink('https://t.me/AIvanTuneBot');else location.href='https://t.me/AIvanTuneBot'}
if(tg?.initDataUnsafe?.user){const u=tg.initDataUnsafe.user;const name=u.first_name||'Профиль';$('#mobileBalance').textContent='✦ Баланс';}
$$('.bottom-nav a').forEach(a=>a.addEventListener('click',()=>{$$('.bottom-nav a').forEach(x=>x.classList.remove('active'));a.classList.add('active')}));
