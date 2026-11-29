const tg=window.Telegram?.WebApp; if(tg){tg.ready();tg.expand();try{tg.setHeaderColor('#090611');tg.setBackgroundColor('#090611')}catch(e){}}
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
let genre='Авто';const idea=$('#idea'), counter=$('#counter');
idea.addEventListener('input',()=>counter.textContent=`${idea.value.length} / 700`);
$$('.genre').forEach(btn=>btn.addEventListener('click',()=>{$$('.genre').forEach(x=>x.classList.remove('active'));btn.classList.add('active');genre=btn.dataset.genre;$('#customWrap').classList.toggle('hidden',genre!=='Свой стиль')}));
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800);if(tg?.HapticFeedback)tg.HapticFeedback.notificationOccurred('warning')}
$('#createBtn').addEventListener('click',()=>{if(!idea.value.trim()){toast('Сначала напиши идею песни 🎵');idea.focus();return}toast('Демо: генерация пока не подключена. Скоро здесь появится твой трек!')});
$('#profileBtn').addEventListener('click',()=>toast('Профиль и баланс подключим к боту на следующем этапе.'));
$('#navProfile').addEventListener('click',()=>toast('Профиль пока в разработке.'));
if(tg?.initDataUnsafe?.user){const u=tg.initDataUnsafe.user;$('#profileBtn').textContent=(u.first_name||'👤').slice(0,1);$('#profileBtn').title=u.first_name||'Профиль'}
$$('.nav-item[href]').forEach(a=>a.addEventListener('click',()=>{$$('.nav-item').forEach(n=>n.classList.remove('active'));a.classList.add('active')}));
