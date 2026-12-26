const $ = id => document.getElementById(id);
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dayOfYear = () => { const d=new Date(); return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/86400000); };
const STORAGE_KEY='smile-v4-local';
const defaults={count:0,points:0,streak:0,lastDone:'',goal:10,gels:0,name:'Toi',history:[]};
let state={...defaults};
try { state={...defaults,...JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')}; } catch(e) {}
if(state.countDate!==today()){state.count=0;state.countDate=today();}
const demoMembers=[{name:'Alex',points:1240,month:320},{name:'Camille',points:1180,month:280},{name:'Jordan',points:920,month:220},{name:'Sam',points:870,month:180},{name:'Noa',points:810,month:150}];
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){toast('Enregistrement local indisponible.');}}
function stage(points){
 if(points>=5000)return {emoji:'🦁',name:'Smile légendaire',floor:5000,next:5000};
 if(points>=2500)return {emoji:'🐯',name:'Smile champion',floor:2500,next:5000};
 if(points>=1000)return {emoji:'🦊',name:'Smile aventurier',floor:1000,next:2500};
 if(points>=250)return {emoji:'🐰',name:'Smile explorateur',floor:250,next:1000};
 return {emoji:'🐣',name:'Petit Smile',floor:0,next:250};
}
let toastTimer;
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);}
function render(){
 const s=stage(state.points),pct=s.next===s.floor?100:Math.max(0,Math.min(100,(state.points-s.floor)/(s.next-s.floor)*100));
 $('mascot').textContent=s.emoji;$('profileAvatar').textContent=s.emoji;$('stageName').textContent=s.name;$('stageText').textContent='Chaque objectif validé fait évoluer ta mascotte.';
 $('xp').textContent=state.points.toLocaleString('fr-FR');$('nextLevel').textContent=state.points>=5000?'NIVEAU MAXIMUM':`Prochain niveau : ${s.next.toLocaleString('fr-FR')}`;$('xpbar').style.width=pct+'%';
 $('count').textContent=state.count;$('goal').textContent=state.goal;$('dayNumber').textContent=dayOfYear();
 $('doneLabel').textContent=`${state.count} faite${state.count>1?'s':''}`;$('leftLabel').textContent=`${Math.max(0,state.goal-state.count)} restante(s)`;$('progressBar').style.width=Math.min(100,state.count/state.goal*100)+'%';
 $('streakTop').textContent=state.streak;$('profileStreak').textContent=state.streak;$('profilePoints').textContent=state.points.toLocaleString('fr-FR');$('profileGels').textContent=state.gels;
 $('profileNameDisplay').textContent=state.name||'Toi';$('playerName').value=state.name||'Toi';$('myPoints').textContent=`${state.points} pts`;
 renderMembers();renderRanking(currentPeriod);
}
function renderMembers(){
 const rows=[{name:state.name||'Toi',points:state.points,me:true},...demoMembers];
 $('memberList').innerHTML=rows.map((m,i)=>`<div class="member-row"><span class="member-avatar">${m.me?'⚡':['🦊','🐯','🐰','🐼','🦁'][i-1]}</span><span class="member-name">${escapeHTML(m.name)}${m.me?'<em>TOI</em>':''}</span><b>${m.points.toLocaleString('fr-FR')} pts</b></div>`).join('');
}
function renderRanking(period){
 const rows=[{name:state.name||'Toi',points:period==='month'?state.history.filter(x=>x.month===monthKey()).reduce((a,x)=>a+x.points,0):state.points,me:true},...demoMembers.map(m=>({name:m.name,points:period==='month'?m.month:m.points}))].sort((a,b)=>b.points-a.points);
 $('rankingTitle').textContent=period==='month'?'Ce mois-ci':'Cette année';
 $('rankingList').innerHTML=rows.map((m,i)=>`<div class="rank-row ${m.me?'rank-me':''}"><span class="rank-number">${['01','02','03','04','05','06'][i]}</span><span class="rank-name">${escapeHTML(m.name)}${m.me?'<em>TOI</em>':''}</span><b>${m.points.toLocaleString('fr-FR')} pts</b></div>`).join('');
}
function monthKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let currentPeriod='month';
function showTab(tab){
 document.querySelectorAll('.screen').forEach(el=>el.classList.toggle('active',el.id===`screen-${tab}`));
 document.querySelectorAll('.nav-btn').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
 window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();showTab(btn.dataset.tab);}));
$('plus').addEventListener('click',()=>{state.count++;state.countDate=today();save();render();});
$('minus').addEventListener('click',()=>{state.count=Math.max(0,state.count-1);save();render();});
$('validate').addEventListener('click',()=>{
 if(state.count<state.goal){toast(`Encore ${state.goal-state.count} répétition(s), si tu te sens en forme. Pas besoin de forcer.`);return;}
 if(state.lastDone===today()){toast('Ta journée est déjà validée.');return;}
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 const y=`${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}-${String(yesterday.getDate()).padStart(2,'0')}`;
 state.streak=state.lastDone===y?state.streak+1:1;
 const earned=100+(state.streak%7===0?20:0);state.points+=earned;state.lastDone=today();
 state.history.push({date:today(),month:monthKey(),points:earned});save();render();toast(`Journée validée : +${earned} points !`);
});
$('manual').addEventListener('click',()=>{$('manual').classList.add('selected');$('camera').classList.remove('selected');$('cameraNote').hidden=true;});
$('camera').addEventListener('click',()=>{$('camera').classList.add('selected');$('manual').classList.remove('selected');$('cameraNote').hidden=false;toast('La détection caméra sera développée plus tard.');});
$('copyCode').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('inviteCode').textContent);toast('Code de démonstration copié !');}catch(e){toast('Code : '+$('inviteCode').textContent);}});
$('saveName').addEventListener('click',()=>{const name=$('playerName').value.trim();if(!name){toast('Choisis un pseudo.');return;}state.name=name;save();render();toast('Pseudo enregistré sur cet appareil.');});
document.querySelectorAll('[data-period]').forEach(btn=>btn.addEventListener('click',()=>{currentPeriod=btn.dataset.period;document.querySelectorAll('[data-period]').forEach(b=>b.classList.toggle('selected',b===btn));renderRanking(currentPeriod);}));
$('resetLocal').addEventListener('click',()=>{if(!confirm('Réinitialiser les points, la série et le compteur enregistrés sur cet appareil ?'))return;state={...defaults,countDate:today()};save();render();showTab('home');toast('Données locales réinitialisées.');});
if('serviceWorker'in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();