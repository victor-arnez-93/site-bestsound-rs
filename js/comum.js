(function(){
var d=document;
/* entradas */
var S=[].slice.call(d.querySelectorAll('.sobe'));
if('IntersectionObserver' in window){
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('on');o.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
  S.forEach(function(e){o.observe(e)});
}else S.forEach(function(e){e.classList.add('on')});
/* topo */
var t=d.querySelector('.r-topo'),b=d.querySelector('.topo');
function rol(){var y=window.scrollY;if(t)t.classList.toggle('on',y>420);if(b)b.classList.toggle('cheio',y>30)}
window.addEventListener('scroll',rol,{passive:true});rol();
if(t)t.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
/* horário de Santa Cruz do Sul */
var fechado=['2026-12-24','2026-12-25','2026-12-31','2027-01-01'];
function agora(){var p={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return{dia:p.year+'-'+p.month+'-'+p.day,sem:p.weekday,m:+p.hour*60+ +p.minute}}
function status(){var a=agora(),util=!/Sat|Sun/.test(a.sem)&&fechado.indexOf(a.dia)<0,m=a.m,on=util&&((m>=450&&m<705)||(m>=810&&m<1080)),x;
 if(on)x='Aberto agora, até as '+(m<705?'11h45':'18h');
 else if(util&&m<450)x='Fechado agora, abre hoje às 7h30';
 else if(util&&m>=705&&m<810)x='Intervalo de almoço, volta às 13h30';
 else x='Fechado agora. Mande sua mensagem';
 [].forEach.call(d.querySelectorAll('.status'),function(e){e.classList.toggle('aberto',on);e.querySelector('span').textContent=x});
 [].forEach.call(d.querySelectorAll('.recesso'),function(e){e.hidden=a.dia>'2027-01-01'})}
status();setInterval(status,30000);
/* vídeos: tocam só quando aparecem e tentam de novo se o navegador segurar */
var V=[].slice.call(d.querySelectorAll('video'));
function toca(v){if(v.dataset.ver==='1'&&!d.hidden&&(!v.dataset.canal||v.classList.contains('on'))){v.muted=true;var p=v.play();if(p)p.catch(function(){})}else v.pause()}
window.tocaVideos=function(){V.forEach(toca)};
if('IntersectionObserver' in window){var ov=new IntersectionObserver(function(es){es.forEach(function(e){e.target.dataset.ver=e.isIntersecting?'1':'0';toca(e.target)})},{threshold:.05});V.forEach(function(v){ov.observe(v)})}else{V.forEach(function(v){v.dataset.ver='1'});tocaVideos()}
['pointerdown','touchend','keydown'].forEach(function(e){d.addEventListener(e,tocaVideos,{passive:true})});
d.addEventListener('visibilitychange',tocaVideos);
V.forEach(function(v){v.addEventListener('canplay',function(){toca(v)})});
})();
