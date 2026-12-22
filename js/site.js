(function(){
var d=document,hero=d.querySelector('.hero'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* central: troca de canal */
var apps=[].slice.call(d.querySelectorAll('.apps button')),vids=[].slice.call(d.querySelectorAll('.visor video')),nome=d.querySelector('.faixa b'),qual=d.querySelector('.faixa span');
var manual=false;
function canal(i){apps.forEach(function(a,k){a.setAttribute('aria-pressed',k===i)});vids.forEach(function(v,k){v.classList.toggle('on',k===i)});nome.textContent=apps[i].dataset.n;qual.textContent=apps[i].dataset.q;tocaVideos()}
apps.forEach(function(a,i){a.addEventListener('click',function(){manual=true;canal(i)})});
vids.forEach(function(v,i){v.addEventListener('ended',function(){if(manual||calmo){v.currentTime=0;v.play()}else canal((i+1)%vids.length)})});

/* botão de volume */
var bt=d.querySelector('.botao'),vol=0,trac=bt.querySelectorAll('line'),dica=d.querySelector('.painel p'),mudo=d.querySelector('.mudo');
function poe(v){vol=Math.max(0,Math.min(1,v));bt.style.setProperty('--v',vol);bt.setAttribute('aria-valuenow',Math.round(vol*100));bt.setAttribute('aria-valuetext','Volume '+Math.round(vol*100));
 for(var i=0;i<trac.length;i++)trac[i].style.stroke=(vol>0&&i/(trac.length-1)<=vol+.001)?'#a9d23f':'#4a4f4d';
 dica.textContent=vol?'Volume '+Math.round(vol*100):'Gire o botão. Ele tem som.';
 mudo.classList.toggle('zero',!vol);mudo.setAttribute('aria-label',vol?'Desligar o som':'Ligar o som');mudo.querySelector('.lig').style.display=vol?'none':'';mudo.querySelector('.des').style.display=vol?'':'none';
 som(vol)}
var ang=null;
function a(e){var r=bt.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
bt.addEventListener('pointerdown',function(e){bt.setPointerCapture(e.pointerId);ang=a(e);bt.classList.remove('dica');bt.dataset.m=0});
bt.addEventListener('pointermove',function(e){if(ang===null)return;var n=a(e),g=n-ang;if(g>180)g-=360;if(g<-180)g+=360;ang=n;bt.dataset.m=+bt.dataset.m+Math.abs(g);poe(vol+g/270)});
bt.addEventListener('pointerup',function(){if(ang!==null&&+bt.dataset.m<4)poe(vol?0:.6);ang=null});
bt.addEventListener('pointercancel',function(){ang=null});
bt.addEventListener('keydown',function(e){var k={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05}[e.key];if(k){e.preventDefault();bt.classList.remove('dica');poe(vol+k)}if(e.key==='Home'){e.preventDefault();poe(0)}if(e.key==='End'){e.preventDefault();poe(1)}});
mudo.addEventListener('click',function(){poe(vol?0:.6)});

/* batida feita na hora, sem arquivo de música */
var C,mix,an,buf,prox=0,passo=0,tim,fora=false;
function monta(){var X=window.AudioContext||window.webkitAudioContext;if(!X)return;C=new X();mix=C.createGain();mix.gain.value=0;an=C.createAnalyser();an.fftSize=512;buf=new Uint8Array(512);var cp=C.createDynamicsCompressor();mix.connect(cp);cp.connect(an);an.connect(C.destination)}
function env(g,t,p,q){g.gain.setValueAtTime(p,t);g.gain.exponentialRampToValueAtTime(.0008,t+q)}
function osc(tp,f,t,p,q,f2,lp){var o=C.createOscillator(),g=C.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+.11);env(g,t,p,q);if(lp){var l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);l.connect(g)}else o.connect(g);g.connect(mix);o.start(t);o.stop(t+q+.02)}
var rui;function chia(t,p,q,hp){if(!rui){rui=C.createBuffer(1,C.sampleRate*.3,C.sampleRate);var x=rui.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=Math.random()*2-1}var s=C.createBufferSource(),g=C.createGain(),h=C.createBiquadFilter();h.type='highpass';h.frequency.value=hp;s.buffer=rui;env(g,t,p,q);s.connect(h);h.connect(g);g.connect(mix);s.start(t);s.stop(t+q)}
var baixo=[55,0,0,55,0,65.4,0,0,49,0,0,49,0,58.3,65.4,0],acorde=[[220,261.6,329.6],[196,246.9,293.7]];
function agenda(){while(prox<C.currentTime+.16){var s=passo%16,t=prox;
 if(s%4===0)osc('sine',150,t,1,.32,44);
 if(s===4||s===12)chia(t,.34,.16,1500);
 if(s%2===0)chia(t,s%4===2?.16:.07,.05,7500);
 if(baixo[s])osc('sawtooth',baixo[s],t,.42,.24,0,420);
 if(s===3||s===10)acorde[passo%32<16?0:1].forEach(function(f){osc('triangle',f*2,t,.09,.3,0,2400)});
 prox+=60/104/4;passo++}}
function som(v){if(v>0&&!C)monta();if(!C)return;var al=(d.hidden||fora)?0:v;if(al>0&&C.state==='suspended')C.resume();mix.gain.setTargetAtTime(al*al*.75,C.currentTime,.05);
 if(al>0&&!tim){prox=C.currentTime+.06;tim=setInterval(agenda,40)}if(al===0&&tim){clearInterval(tim);tim=null}}
d.addEventListener('visibilitychange',function(){som(vol)});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){fora=!e[0].isIntersecting;if(C||!fora)som(vol);if(!fora)liga()},{threshold:0}).observe(d.querySelector('.central'));

/* ondas da logo saindo da central */
var cv=d.getElementById('ondas'),x=cv.getContext('2d'),W,H,cx,cy,mr,barras=d.querySelectorAll('.barras i'),lv=0,fase=0,ult=0,rod=false;
function mede(){var r=hero.getBoundingClientRect(),c=d.querySelector('.central').getBoundingClientRect(),k=Math.min(devicePixelRatio||1,1.5);W=r.width;H=r.height;cv.width=W*k;cv.height=H*k;x.setTransform(k,0,0,k,0,0);cx=c.left-r.left+c.width/2;cy=c.top-r.top+c.height*.44;mr=c.width/2}
function lua(r,lado,g,cor,al){var ab=.62,h=r*Math.sin(ab),R=r+g/.2287,b=Math.asin(h/R),o=r*Math.cos(ab)-R*Math.cos(b);x.beginPath();x.globalAlpha=al;x.fillStyle=cor;
 if(lado>0){x.arc(cx,cy,r,-ab,ab);x.arc(cx+o,cy,R,b,-b,true)}else{x.arc(cx,cy,r,Math.PI-ab,Math.PI+ab);x.arc(cx-o,cy,R,Math.PI+b,Math.PI-b,true)}x.fill()}
function quadro(t){if(!rod)return;var dt=Math.min(50,t-ult);ult=t;var alvo;
 if(vol>0&&C&&!fora){an.getByteTimeDomainData(buf);var m=0;for(var i=0;i<512;i++){var q=Math.abs(buf[i]-128)/128;if(q>m)m=q}alvo=Math.min(1,m*1.7)*(.45+.55*vol)}
 else alvo=.1+.07*Math.sin(t/620);
 lv+=(alvo-lv)*(alvo>lv?.45:.12);hero.style.setProperty('--lv',Math.max(0,lv-(vol?0:.1)).toFixed(3));
 fase=(fase+dt*(.00022+vol*.0005))%1;x.clearRect(0,0,W,H);
 var n=7,gap=Math.max(46,W*.052);for(var i=0;i<n;i++){var u=(i+fase)/n,r=mr*1.04+u*n*gap,g=(9+lv*58)*(1-u*.45),al=Math.sin(Math.PI*Math.min(1,u*1.02+.03))*(.15+lv*.75);lua(r,-1,g,'#a9d23f',al);lua(r,1,g,'#c6c7c2',al)}
 x.globalAlpha=1;for(var b=0;b<barras.length;b++)barras[b].style.transform='scaleY('+(.12+Math.min(.88,lv*(.55+.5*Math.abs(Math.sin(t/170+b*1.7))))).toFixed(3)+')';
 requestAnimationFrame(quadro)}
function liga(){if(!rod&&!calmo){rod=true;ult=performance.now();requestAnimationFrame(quadro)}}
mede();addEventListener('resize',mede);if(window.ResizeObserver)new ResizeObserver(mede).observe(hero);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(e[0].isIntersecting)liga();else rod=false}).observe(hero);else liga();
if(calmo){lv=.2;quadroParado()}function quadroParado(){for(var i=0;i<7;i++){lua(mr*1.1+i*60,-1,9,'#a9d23f',.2);lua(mr*1.1+i*60,1,9,'#c6c7c2',.2)}}

/* barra de LED */
var led=d.querySelector('.led'),tec=[].slice.call(led.querySelectorAll('.teclas button')),pisca;
function luz(m){clearInterval(pisca);tec.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===m)});led.classList.toggle('ambar',m==='ambar');if(m==='alterna')pisca=setInterval(function(){led.classList.toggle('ambar')},calmo?1600:480)}
tec.forEach(function(b){b.addEventListener('click',function(){luz(b.dataset.l)})});

/* projetos */
var tr=d.querySelector('.trilho'),se=d.querySelectorAll('.setas button');
function lim(){se[0].disabled=tr.scrollLeft<8;se[1].disabled=tr.scrollLeft>tr.scrollWidth-tr.clientWidth-8}
function anda(s){tr.scrollBy({left:s*Math.min(tr.clientWidth*.8,620),behavior:calmo?'auto':'smooth'})}
se[0].onclick=function(){anda(-1)};se[1].onclick=function(){anda(1)};tr.addEventListener('scroll',lim,{passive:true});lim();

/* pedido de orçamento */
var f=d.querySelector('.ficha');
f.addEventListener('submit',function(e){e.preventDefault();var s=[].map.call(f.querySelectorAll('.chips input:checked'),function(i){return i.value}),c=f.carro.value.trim(),m='Olá! Vim pelo site e quero um orçamento.';if(s.length)m+='\nServiço: '+s.join(', ');if(c)m+='\nCarro: '+c;var u='https://wa.me/5551999877497?text='+encodeURIComponent(m);if(!window.open(u,'_blank'))location.href=u});
})();
