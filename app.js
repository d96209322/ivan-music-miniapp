const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor('#111019'); tg.setBackgroundColor('#111019'); } catch(e){} }
const $ = s => document.querySelector(s);
const toastEl=$('#toast');
let toastTimer;
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2800);if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred('warning');}
function switchView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.go+'View')));
document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.chip').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');if(tg?.HapticFeedback)tg.HapticFeedback.selectionChanged();}));
$('#idea').addEventListener('input',e=>$('#count').textContent=`${e.target.value.length} / 700`);
$('#createBtn').addEventListener('click',()=>{const idea=$('#idea').value.trim();if(!idea){toast('Сначала напиши идею песни 🎵');$('#idea').focus();return;}toast('Интерфейс готов! Подключим генерацию и списание токенов к серверу следующим этапом.');});
$('#balanceBtn').addEventListener('click',()=>toast('Баланс подключим к общей базе бота.'));
$('#promoBtn').addEventListener('click',()=>toast('Активацию промокодов подключим к серверу.'));
if(tg?.initDataUnsafe?.user){const u=tg.initDataUnsafe.user;$('#userName').textContent=[u.first_name,u.last_name].filter(Boolean).join(' ')||'Пользователь Telegram';$('#userTag').textContent=u.username?'@'+u.username:'Аккаунт Telegram';if(u.photo_url){const img=document.createElement('img');img.src=u.photo_url;img.alt='';img.style.cssText='width:48px;height:48px;border-radius:16px;object-fit:cover';$('#avatar').replaceWith(img);}}else{$('#userName').textContent='Предпросмотр';$('#userTag').textContent='Открой Mini App внутри Telegram';}
