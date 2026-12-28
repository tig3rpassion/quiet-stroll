(()=>{'use strict';
// 예약 한 칸. 저장과 이용 기록은 walk/와 같은 함수(join_waitlist, log_event)를 쓰고, 방문 번호와 들어온 경로도 이어서 쓴다.
const $=i=>document.getElementById(i),st=(s,k,v)=>{try{return v===undefined?s.getItem(k):s.setItem(k,v)}catch(e){return null}};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
let sid=st(sessionStorage,'sg_sid');const fresh=!sid;if(!sid){sid=uuid();st(sessionStorage,'sg_sid',sid)}
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),platform=ios?'ios':/Android/.test(ua)?'android':/Windows|Macintosh|Linux|CrOS/.test(ua)?'desktop':'other';
let src=(new URLSearchParams(location.search).get('s')||'').toLowerCase().match(/^[a-z0-9_-]{1,20}$/)?.[0]||st(sessionStorage,'sg_src')||(/instagram/i.test(document.referrer+ua)?'ig':document.referrer?'other':'direct');
st(sessionStorage,'sg_src',src);
const off=()=>st(localStorage,'sg_off')==='1'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
const rpc=(fn,body,signal)=>fetch(SG.url+'/rest/v1/rpc/'+fn,{signal,method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:SG.key},body:JSON.stringify(body)});
const log=(name,val=null)=>{if(!off()&&SG.key)rpc('log_event',{p_sid:sid,p_name:name,p_src:src,p_platform:platform,p_sec:null,p_val:val}).catch(()=>{})};
if(fresh)log('visit','reserve');

const f=$('form'),m=$('email'),msg=$('msg'),lead=$('lead'),t0=Date.now(),lead0=lead.textContent;
const cap=s=>{$('cap').firstElementChild.textContent=s},tell=(s,bad)=>{msg.textContent=s;msg.className=bad?'bad':''};
if(SG.store){cap('[열림]');lead.textContent='아이폰에서 무료로 걸을 수 있어요.';f.hidden=true;$('after').hidden=false;$('again').hidden=true;$('next').textContent='App Store에서 받기';$('next').href=SG.store;$('next').onclick=()=>log('store_click')}

if(ios||platform==='android')f.device.value=ios?'iphone':'android';else $('phones').hidden=false;
const droid=()=>{$('droid').hidden=f.device.value!=='android'};droid();f.addEventListener('change',droid);
let opened=false;f.addEventListener('focusin',()=>{if(!opened){opened=true;log('signup_open')}});
m.addEventListener('input',()=>{if(msg.textContent){tell('');m.removeAttribute('aria-invalid')}});
document.querySelectorAll('.ends button').forEach(b=>{b.addEventListener('pointerdown',e=>e.preventDefault());b.onclick=()=>{const id=m.value.trim().split('@')[0];if(!id){m.focus();return tell('앞부분을 먼저 적어 주세요.')}m.value=id+b.textContent;m.removeAttribute('aria-invalid');tell('')}});

f.addEventListener('submit',async e=>{e.preventDefault();const v=m.value.trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(v)){m.setAttribute('aria-invalid','true');m.focus();return tell('이메일 주소를 다시 확인해 주세요.',1)}
 if(!f.device.value)return tell('쓰는 폰을 골라 주세요.',1);
 if(!$('ok').checked)return tell('위의 동의에 체크해 주세요.',1);
 if(f.website.value||Date.now()-t0<1500)return tell('잠시 뒤에 다시 눌러 주세요.',1);
 const s=$('send'),ac=new AbortController,to=setTimeout(()=>ac.abort(),12000);s.disabled=true;s.textContent='예약하는 중';tell('');
 try{const r=await rpc('join_waitlist',{p_email:v,p_device:f.device.value,p_src:src,p_consent:'2026-12-27',p_sid:off()?null:sid},ac.signal);
  if(r.ok){log('signup_done');st(sessionStorage,'sg_joined','1');f.hidden=true;$('after').hidden=false;cap('[예약됨]');lead.textContent='앱이 열리면 이 주소로 알려 드릴게요.\n'+v;scrollTo(0,0);$('cap').focus({preventScroll:true})}
  else tell(r.status===400&&/bad_email/.test(await r.text())?'이메일 주소를 다시 확인해 주세요.':'지금은 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.',1)}
 catch(e){tell('인터넷 연결을 확인하고 다시 눌러 주세요.',1)}finally{clearTimeout(to);s.disabled=false;s.textContent='예약하기'}});
$('again').onclick=()=>{$('after').hidden=true;f.hidden=false;cap('[곧 열림]');lead.textContent=lead0;m.focus();m.select()};
})();
