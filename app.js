(function(){
const $=s=>document.querySelector(s);
const C=window.EE_CONFIG;
const SK='ee-session-v1';
let sess=null;try{sess=JSON.parse(localStorage.getItem(SK))}catch(e){}
let T={settings:{name:'Efootball Elite',date:'—',prize:'—',max:16,rules:''},announcements:[],bracket:[]};
let players=[],priv={},comments=[];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pn=id=>{const p=players.find(x=>x.id===id);return p?p.name:'—'};
const isOrg=()=>!!sess;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3000)}

async function refresh(){
 if(!sess||!sess.refresh_token)return false;
 const r=await fetch(C.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:sess.refresh_token})});
 if(!r.ok){sess=null;localStorage.removeItem(SK);document.body.classList.remove('isorg');return false}
 sess=await r.json();localStorage.setItem(SK,JSON.stringify(sess));return true;
}
async function api(path,opt={},retry=true){
 const h={apikey:C.key,'Content-Type':'application/json',...(opt.headers||{})};
 if(sess)h.Authorization='Bearer '+sess.access_token;
 const r=await fetch(C.url+'/rest/v1/'+path,{...opt,headers:h});
 if(r.status===401&&sess&&retry&&await refresh())return api(path,opt,false);
 if(!r.ok){let e={};try{e=await r.json()}catch(_){}const er=new Error(e.message||('HTTP '+r.status));er.code=e.code;throw er}
 const t=await r.text();return t?JSON.parse(t):null;
}
async function load(){
 try{
  const [t,p,c]=await Promise.all([api('tournament?id=eq.1&select=*'),api('players?select=id,name,gid,photo,created_at&order=created_at.asc'),api('comments?select=*&order=created_at.desc&limit=100')]);
  if(t&&t[0])T=t[0];players=p||[];comments=c||[];
  if(isOrg()){try{const pr=await api('player_private?select=player_id,wa');priv={};(pr||[]).forEach(x=>priv[x.player_id]=x.wa)}catch(e){}}
  render();
 }catch(e){toast('مشكلة في الاتصال، جرّب تحدّث الصفحة')}
}
function render(){
 document.body.classList.toggle('isorg',isOrg());
 const s=T.settings||{};document.title=s.name||'Efootball Elite';$('#tName').textContent=s.name||'Efootball Elite';
 $('#iDate').textContent=s.date||'—';$('#iPrize').textContent=s.prize||'—';$('#iCount').textContent=players.length;$('#iMax').textContent=s.max||'—';$('#iRules').textContent=s.rules||'';
 if(!render.filled||!isOrg()){$('#sName').value=s.name||'';$('#sDate').value=s.date||'';$('#sPrize').value=s.prize||'';$('#sMax').value=s.max||16;$('#sRules').value=s.rules||'';}
 const an=T.announcements||[];
 $('#annList').innerHTML=an.length?an.map((a,i)=>`<div class="row"><div class="g">${esc(a)}</div>${isOrg()?`<button class="x" data-a="${i}">✕</button>`:''}</div>`).join(''):'<div class="empty">مفيش إعلانات</div>';
 $('#players').innerHTML=players.length?players.map((p,i)=>`<div class="row"><div class="av">${p.photo&&p.photo.startsWith('data:image/')?`<img class="av" src="${p.photo}" alt="">`:i+1}</div><div class="g"><b>${esc(p.name)}</b><small>ID: ${esc(p.gid)}${isOrg()&&priv[p.id]?' · '+esc(priv[p.id]):''}</small></div>${isOrg()?`<button class="x" data-p="${p.id}">✕</button>`:''}</div>`).join(''):'<div class="empty">لسه مفيش لاعبين</div>';
 renderRounds();renderResults();
 $('#cList').innerHTML=comments.length?comments.map(c=>`<div class="cm"><b>${esc(c.name)}</b><span class="tg">${c.kind==='complaint'?'شكوى (للمنظّم)':'تعليق'}</span>${isOrg()?`<button class="x" data-c="${c.id}">✕</button>`:''}<div>${esc(c.body)}</div></div>`).join(''):'<div class="empty">مفيش تعليقات</div>';
}
function renderRounds(){
 const R=T.bracket||[];
 if(!R.length){$('#bracket').innerHTML='<div class="empty">القرعة لسه متعملتش</div>';return}
 $('#bracket').innerHTML=R.map((r,ri)=>`<div class="round"><h3>${ri==R.length-1?'النهائي':'الجولة '+(ri+1)}</h3>${r.map((m,mi)=>{
  const a=m.a?pn(m.a):'—',b=m.b?pn(m.b):(m.bye?'(باي)':'—');
  const can=isOrg()&&m.a&&m.b&&!m.w;
  const sc=m.bye?'':(m.w||!isOrg()?`<span class="ro">${m.sa??''} - ${m.sb??''}</span>`:`<input type="number" min="0" data-s="${ri}-${mi}-a"><span>-</span><input type="number" min="0" data-s="${ri}-${mi}-b">`);
  return `<div class="match"><span class="p ${m.w&&m.w===m.a?'w':''}">${esc(a)}</span>${sc}<span class="p ${m.w&&m.w===m.b?'w':''}">${esc(b)}</span>${can?`<button data-ok="${ri}-${mi}">تأكيد</button>`:''}</div>`}).join('')}</div>`).join('');
}
function renderResults(){
 const R=T.bracket||[],last=R[R.length-1];
 $('#champ').innerHTML=last&&last.length==1&&last[0].w?`<div class="champ">🏆 البطل: ${esc(pn(last[0].w))}</div>`:'';
 const done=[];R.forEach((r,ri)=>r.forEach(m=>{if(m.w&&!m.bye)done.push(`<div class="row"><div class="g">${esc(pn(m.a))} <b>${m.sa}</b> - <b>${m.sb}</b> ${esc(pn(m.b))}<small>${ri==R.length-1?'النهائي':'الجولة '+(ri+1)}</small></div></div>`)}));
 $('#resList').innerHTML=done.length?done.join(''):'<div class="empty">لسه مفيش نتايج</div>';
}
function advance(R){for(let ri=0;ri<R.length-1;ri++){R[ri].forEach((m,mi)=>{const n=R[ri+1][mi>>1];if(m.w){n[mi%2?'b':'a']=m.w}})}}
function build(){
 const real=players.map(p=>p.id).sort(()=>Math.random()-.5);
 let n=1;while(n<real.length)n*=2;
 const byes=n-real.length,slots=[];let k=0;
 for(let i=0;i<n/2;i++){const a=real[k++];let b=null;if(i>=byes)b=real[k++];slots.push(b?{a,b}:{a,b:null,bye:true,w:a})}
 const R=[slots];let c=n/4;while(c>=1){R.push(Array.from({length:c},()=>({a:null,b:null})));c/=2}
 advance(R);return R;
}
async function saveT(patch){
 await api('tournament?id=eq.1',{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({...patch,updated_at:new Date().toISOString()})});
 Object.assign(T,patch);render();
}
function guard(fn){return async(...a)=>{try{await fn(...a)}catch(e){toast('حصل خطأ: '+(e.message||''))}}}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
 document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id===b.dataset.t));load()});
document.addEventListener('click',guard(async e=>{
 const t=e.target;if(!isOrg())return;
 if(t.dataset.p){if(!confirm('حذف اللاعب هيلغي القرعة. متأكد؟'))return;await api('players?id=eq.'+t.dataset.p,{method:'DELETE',headers:{Prefer:'return=minimal'}});await saveT({bracket:[]});await load()}
 if(t.dataset.a){const a=[...(T.announcements||[])];a.splice(+t.dataset.a,1);await saveT({announcements:a})}
 if(t.dataset.c){await api('comments?id=eq.'+t.dataset.c,{method:'DELETE',headers:{Prefer:'return=minimal'}});await load()}
 if(t.dataset.ok){const[ri,mi]=t.dataset.ok.split('-').map(Number);const R=JSON.parse(JSON.stringify(T.bracket));const m=R[ri][mi];
  const sa=document.querySelector(`[data-s="${ri}-${mi}-a"]`).value,sb=document.querySelector(`[data-s="${ri}-${mi}-b"]`).value;
  if(sa===''||sb===''||+sa==+sb){toast('اكتب نتيجة صحيحة بدون تعادل');return}
  m.sa=+sa;m.sb=+sb;m.w=+sa>+sb?m.a:m.b;advance(R);await saveT({bracket:R});toast('تم حفظ النتيجة')}
}));
$('#draw').onclick=guard(async()=>{if(players.length<2){toast('محتاج لاعبين اتنين على الأقل');return}
 if((T.bracket||[]).length&&!confirm('هيتمسح الجدول الحالي. متأكد؟'))return;
 await saveT({bracket:build()});toast('تمت القرعة')});
$('#regForm').onsubmit=guard(async e=>{e.preventDefault();
 const btn=e.target.querySelector('button');btn.disabled=true;
 try{
  let photo='';const f=$('#rPhoto').files[0];if(f)photo=await small(f);
  await api('rpc/register_player',{method:'POST',body:JSON.stringify({p_name:$('#rName').value.trim(),p_gid:$('#rId').value.trim(),p_wa:$('#rWa').value.trim(),p_photo:photo})});
  e.target.reset();toast('تم التسجيل ✅');await load();
 }catch(err){
  const m=err.message||'';
  toast(m.includes('full')?'اكتمل العدد':m.includes('closed')?'التسجيل اتقفل بعد القرعة':(err.code==='23505'||m.includes('duplicate'))?'الـ ID ده مسجل قبل كده':'تعذّر التسجيل، راجع البيانات')
 }finally{btn.disabled=false}
});
function small(f){return new Promise(r=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const m=Math.min(i.width,i.height);x.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,96,96);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',.7))};i.onerror=()=>r('');i.src=u})}
$('#saveSet').onclick=guard(async()=>{await saveT({settings:{name:$('#sName').value||'Efootball Elite',date:$('#sDate').value,prize:$('#sPrize').value,max:+$('#sMax').value||16,rules:$('#sRules').value}});toast('تم الحفظ')});
$('#addAnn').onclick=guard(async()=>{const v=$('#sAnn').value.trim();if(!v)return;await saveT({announcements:[v,...(T.announcements||[])]});$('#sAnn').value=''});
$('#cForm').onsubmit=guard(async e=>{e.preventDefault();
 await api('comments',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:$('#cName').value.trim(),kind:$('#cType').value==='تعليق'?'comment':'complaint',body:$('#cText').value.trim()})});
 e.target.reset();toast('تم الإرسال');await load()});
$('#loginForm').onsubmit=guard(async e=>{e.preventDefault();
 const r=await fetch(C.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({email:$('#lEmail').value.trim(),password:$('#lPass').value})});
 if(!r.ok){toast('الإيميل أو الباسورد غلط');return}
 sess=await r.json();localStorage.setItem(SK,JSON.stringify(sess));$('#lPass').value='';render.filled=false;toast('أهلاً أيها المنظّم');await load()});
$('#logout').onclick=()=>{sess=null;localStorage.removeItem(SK);priv={};render();toast('تم الخروج')};
load().then(()=>{render.filled=true});
setInterval(()=>{if(!document.hidden)load()},30000);
})();
