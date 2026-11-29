/* Efootball Elite motion layer (original code) */
(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s)}
/* ---- particles: embers on a canvas ---- */
function embers(cv,n,opt){
 var x=cv.getContext('2d'),W,H,P=[];
 function size(){W=cv.width=innerWidth;H=cv.height=innerHeight}size();addEventListener('resize',size);
 for(var i=0;i<n;i++)P.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2,v:.02+Math.random()*.06,p:Math.random()*6.28,d:(Math.random()-.5)*.03});
 var stop=false;
 (function loop(t){
  if(stop||!document.body.contains(cv))return;
  x.clearRect(0,0,W,H);
  P.forEach(function(q){
   q.y-=q.v/60*(opt.up?1:.5);q.x+=q.d/60;if(q.y<-.05){q.y=1.05;q.x=Math.random()}
   var a=.25+.5*Math.abs(Math.sin(t/900+q.p));
   x.beginPath();x.fillStyle='rgba(255,'+(140+Math.floor(q.r*30))+',40,'+a*opt.a+')';
   x.shadowColor='#ff8a00';x.shadowBlur=8;x.arc(q.x*W,q.y*H,q.r,0,6.28);x.fill();
  });
  requestAnimationFrame(loop)
 })(0);
 return function(){stop=true}
}
/* ---- background embers ---- */
if(!reduce){var bg=document.createElement('canvas');bg.id='bgfx';document.body.prepend(bg);embers(bg,38,{up:1,a:.55})}
/* ---- sound (synth, off by default) ---- */
var ac=null,sndOn=false;
function tone(f,t,d,g,type){if(!ac)return;var o=ac.createOscillator(),v=ac.createGain();o.type=type||'sine';o.frequency.value=f;v.gain.setValueAtTime(0,ac.currentTime+t);v.gain.linearRampToValueAtTime(g,ac.currentTime+t+.15);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t+d);o.connect(v);v.connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d+.1)}
function score(){[[0,196],[0,293.7],[0,392],[1.2,220],[1.2,329.6],[1.2,440],[2.4,261.6],[2.4,392],[2.4,523.3]].forEach(function(n){tone(n[1],n[0],1.8,.05,'triangle')});[1.9,2.1,2.3].forEach(function(t,i){tone(880*(1+i*.25),t,1.2,.03)});tone(65.4,2.3,2.2,.18,'sine')}
/* ---- intro ---- */
function intro(){
 if(reduce||sessionStorage.getItem('eeIntro'))return;
 sessionStorage.setItem('eeIntro','1');
 var el=document.createElement('div');el.id='intro';
 el.innerHTML='<canvas></canvas><div class="rays"></div><div class="ld"><div class="ring"></div><div class="bar"><i></i></div></div><div class="stage"><div class="crest"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="590"/></svg><img src="logo.jpg" alt=""><div class="flash"></div></div><div class="ttl"></div><div class="tag">TOURNAMENT · عالم البطولات</div></div><button class="ibtn" id="skip">تخطّي ⏭</button><button class="ibtn" id="snd">🔇 الصوت</button>';
 $('.ttl',el).textContent=($('#tName')&&$('#tName').textContent)||'Efootball Elite';
 document.body.appendChild(el);document.documentElement.style.overflow='hidden';
 var stopE=embers($('canvas',el),70,{up:1,a:1});
 var done=false;
 function end(){if(done)return;done=true;el.classList.add('out');document.documentElement.style.overflow='';stopE();setTimeout(function(){el.remove();document.body.classList.add('fxin');enter($('.pane.on'))},750)}
 $('#skip',el).onclick=end;
 $('#snd',el).onclick=function(){sndOn=!sndOn;this.textContent=sndOn?'🔊 الصوت':'🔇 الصوت';if(sndOn){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();var s=(performance.now()-t0)/1000;if(s<3)score()}catch(e){}}};
 var t0=performance.now();
 setTimeout(function(){$('.ld',el).classList.add('gone');$('.stage',el).classList.add('on')},1300);
 setTimeout(end,6200);
}
/* ---- tab enter animation ---- */
function enter(p){if(!p)return;p.classList.remove('enter');void p.offsetWidth;p.classList.add('enter');setTimeout(function(){p.classList.remove('enter')},1200)}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('.tabs button');
 if(b){setTimeout(function(){enter($('.pane.on'));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})},10)}
 var n=e.target.closest&&e.target.closest('.btn');
 if(n&&!reduce){var r=n.getBoundingClientRect(),s=document.createElement('span'),d=Math.max(r.width,r.height);s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';n.appendChild(s);setTimeout(function(){s.remove()},650)}
});
/* ---- confetti for the champion ---- */
function confetti(){
 if(reduce)return;var cv=document.createElement('canvas');cv.id='confetti';document.body.appendChild(cv);
 var x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,C=['#ff8a00','#ffb347','#fff','#ffd24a','#ff5a00'],P=[];
 for(var i=0;i<140;i++)P.push({x:W/2,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,s:4+Math.random()*6,c:C[i%5],r:Math.random()*6,vr:(Math.random()-.5)*.4});
 var t=0;(function f(){t++;x.clearRect(0,0,W,H);P.forEach(function(q){q.vy+=.3;q.x+=q.vx;q.y+=q.vy;q.vx*=.99;q.r+=q.vr;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillStyle=q.c;x.globalAlpha=Math.max(0,1-t/150);x.fillRect(-q.s/2,-q.s/4,q.s,q.s/2);x.restore()});
 if(t<160)requestAnimationFrame(f);else cv.remove()})()
}
var shown=false;
new MutationObserver(function(){var c=$('#champ .champ');if(c&&!shown){shown=true;setTimeout(confetti,500)}if(!c)shown=false}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',function(){});
if(document.readyState!=='loading')intro();else document.addEventListener('DOMContentLoaded',intro);
if(!sessionStorage.getItem('eeIntro')===false||reduce)document.body&&document.body.classList.add('fxin');
})();
