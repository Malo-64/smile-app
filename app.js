const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dayOfYear=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/86400000)};
const key=today();
let state={count:0,points:0,streak:0,lastDone:"",goal:10,gels:0};
try{state={...state,...JSON.parse(localStorage.getItem('smile-v3')||'{}')}}catch(e){}
function stage(points){if(points>=5000)return {emoji:'🦁',name:'Smile légendaire',text:'Ta mascotte a atteint son évolution ultime.',floor:5000,next:5000};if(points>=2500)return {emoji:'🐯',name:'Smile champion',text:'Ta mascotte est devenue une vraie championne.',floor:2500,next:5000};if(points>=1000)return {emoji:'🦊',name:'Smile aventurier',text:'Ta mascotte prend confiance et évolue.',floor:1000,next:2500};if(points>=250)return {emoji:'🐰',name:'Smile explorateur',text:'Ta mascotte grandit grâce à ta régularité.',floor:250,next:1000};return {emoji:'🐣',name:'Petit Smile',text:'Chaque objectif validé le fait évoluer.',floor:0,next:250}}
function save(){localStorage.setItem('smile-v3',JSON.stringify(state))}
function render(){
 const s=stage(state.points),span=s.next-s.floor,progress=s.next===s.floor?100:Math.max(0,Math.min(100,(state.points-s.floor)/span*100));
 $('mascot').textContent=s.emoji;$('stageName').textContent=s.name;$('stageText').textContent=s.text;$('xp').textContent=state.points;$('nextLevel').textContent=state.points>=5000?'Niveau maximum atteint':`Prochain niveau : ${s.next}`;$('xpbar').style.width=progress+'%';
 $('count').textContent=state.count;$('goal').textContent=state.goal;$('dayNumber').textContent=dayOfYear();$('doneLabel').textContent=state.count+' faite'+(state.count>1?'s':'');$('leftLabel').textContent=Math.max(0,state.goal-state.count)+' restante(s)';$('progressBar').style.width=Math.min(100,state.count/state.goal*100)+'%';
 $('streakTop').textContent=state.streak;$('streak').textContent=state.streak+' jour(s)';$('gels').textContent=state.gels;$('points').textContent=state.points;$('myPoints').textContent=state.points+' pts';
}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2300)}
$('plus').onclick=()=>{state.count++;save();render()};
$('minus').onclick=()=>{state.count=Math.max(0,state.count-1);save();render()};
$('validate').onclick=()=>{
 if(state.count<state.goal){toast('Il reste encore des répétitions. Prends ton temps 🌱');return}
 if(state.lastDone===key){toast('Ta journée est déjà validée !');return}
 const yesterday=new Date(Date.now()-86400000);const y=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
 state.streak=state.lastDone===y?state.streak+1:1;
 state.points+=100;if(state.streak%7===0)state.points+=20;
 state.lastDone=key;save();render();toast('Journée validée : +100 points ! 🎉');
};
$('manual').onclick=()=>{$('manual').classList.add('selected');$('camera').classList.remove('selected');$('cameraNote').hidden=true};
$('camera').onclick=()=>{$('camera').classList.add('selected');$('manual').classList.remove('selected');$('cameraNote').hidden=false};
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText('SMILE-2027');toast('Code copié !')}catch(e){toast('Code démo : SMILE-2027')}};
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();