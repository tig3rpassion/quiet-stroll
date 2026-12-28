(()=>{'use strict';
const $=i=>document.getElementById(i),B=document.body,au=$('au'),cap=$('cap'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store=(s,k,v)=>{try{return v===undefined?s.getItem(k):s.setItem(k,v)}catch(e){return null}};

// ── 이용 기록: 이름·메일 없이, 이 탭에서만 쓰는 임의 번호로 남긴다
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
let sid=store(sessionStorage,'sg_sid'); const fresh=!sid; if(!sid){sid=uuid();store(sessionStorage,'sg_sid',sid)}
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),platform=ios?'ios':/Android/.test(ua)?'android':/Windows|Macintosh|Linux|CrOS/.test(ua)?'desktop':'other';
let src=(new URLSearchParams(location.search).get('s')||'').toLowerCase().match(/^[a-z0-9_-]{1,20}$/)?.[0]||store(sessionStorage,'sg_src');
if(!src){let h='';try{h=new URL(document.referrer).hostname}catch(e){} src=!h||h===location.hostname?'direct':/instagram/.test(h)?'ig':/threads/.test(h)?'threads':/youtu/.test(h)?'yt':/naver/.test(h)?'naver':/google/.test(h)?'google':/t\.co$|twitter|^x\.com/.test(h)?'x':'other'}
store(sessionStorage,'sg_src',src);
const off=()=>store(localStorage,'sg_off')==='1'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
const rpc=(fn,body,signal)=>fetch(SG.url+'/rest/v1/rpc/'+fn,{signal,method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:SG.key},body:JSON.stringify(body)});
const log=(name,sec=null,val=null)=>{if(!off()&&SG.key)rpc('log_event',{p_sid:sid,p_name:name,p_src:src,p_platform:platform,p_sec:sec,p_val:val}).catch(()=>{})};
if(fresh)log('visit');

// ── 그림 속으로 걸어 들어가기
const SC=[[0,'b1',1],[66,'b2',1],[99,'r_eaves',.35],[133,'b2',1],[168,'b3',1],[238,'sit',0],[328,'sky',0]];
const LV=[[0,1],[25,.95],[70,.6],[150,.32],[240,.25],[330,.18],[400,.05],[420,0]];
const CAP=[[5,'눈을 감아요.\n화면은 보지 않아도 돼요.\n귀만 열어 두면 돼요.'],[35,'젖은 돌길에\n첫 발을 내딛는 모습을\n떠올려 보세요.'],[68,'발바닥 아래로\n빗물 머금은 돌의 결이\n천천히 닿아요.'],[101,'처마 끝에서\n물방울이 떨어지는 소리가\n들려요.'],[135,'종이 등불의 주황빛이\n젖은 바닥에\n길게 번져 있어요.'],[170,'골목 저편에서\n낮은 일본어 말소리가\n지나가요.'],[205,'미닫이문 틈으로\n따뜻한 공기가\n살짝 새어 나와요.'],[240,'작은 벤치가 보여요.\n천천히 앉아\n어깨를 내려놓아요.'],[285,'지붕 너머 전철 소리가\n멀어지는 걸\n가만히 따라가요.'],[330,'이끼 낀 자리에\n천천히 누워\n등을 맡겨요.'],[362,'전깃줄 사이로\n밤하늘이 열려 있다고\n그려 보세요.'],[392,'들이쉬고, 더 길게 내쉬어요.\n빗소리가\n나머지를 맡아 줄 거예요.']];
const at=(K,t)=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const[a,x]=K[i-1],[b,y]=K[i];return x+(y-x)*Math.max(0,(t-a)/(b-a))}return K[K.length-1][1]};
const cv=$('stage'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'}),tex={};let U=null,light=.8,walking=false,last=0,cur='b2',prev='b2',mix=1,cw=1,pw=1;
const FS=`precision highp float;uniform sampler2D a,ad,b,bd;uniform vec2 R;uniform float T,M,wa,wb,L,rn;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
vec3 one(sampler2D im,sampler2D dm,vec2 u,float p,float w){vec2 c=vec2(.5,.56);float d=texture2D(dm,u).r;
 float z=1.03+p*mix(.035+.05*d,.07+.26*d,w);vec2 s=vec2(sin(T*2.8)*.0022,abs(sin(T*2.8))*-.0026)*w*(.35+d);
 vec2 q=c+(u-c)/z+s;vec3 m=texture2D(dm,q).rgb;q.x+=m.g*sin(q.y*190.+T*1.7)*.0016;
 vec3 k=texture2D(im,clamp(q,.002,.998)).rgb;return k*(1.+m.b*(.16+.14*sin(T*1.9+q.x*31.)*sin(T*.73+q.y*17.)));}
vec3 view(sampler2D im,sampler2D dm,vec2 u,float w){float f=mix(26.,15.,w),k=fract(T/f);vec3 x=one(im,dm,u,k+.16,w);
 if(k>.84)x=mix(x,one(im,dm,u,k-.84,w),smoothstep(.84,1.,k));return x;}
float rain(vec2 p){float r=0.;for(int i=0;i<3;i++){float f=float(i),n=(34.+f*24.)*R.x/R.y*1.6;vec2 q=vec2(p.x*n+p.y*(.5+f*.2),p.y);float c=floor(q.x),e=h(c+f*37.);
 float y=fract(q.y*(1.1+.5*f)-T*(1.15+e*.7)+e*13.);r+=smoothstep(.09,.0,abs(fract(q.x)-.5))*smoothstep(0.,.02,y)*smoothstep(.13,.03,y)*step(.45,h(c*1.7+f))*(.5-.12*f);}return r;}
void main(){vec2 p=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);float ia=.6018,sa=R.x/R.y;vec2 u=(p-.5)*vec2(min(sa/ia,1.),min(ia/sa,1.))+.5;
 vec3 k=view(b,bd,u,wb);if(M<1.)k=mix(view(a,ad,u,wa),k,M);k=pow(k,vec3(.86));k+=rain(p)*rn*vec3(.30,.34,.40);
 vec2 v=(p-vec2(.5))/vec2(.78,.74);k*=clamp(1.06-.42*dot(v,v),.45,1.)*L;k+=(h(dot(gl_FragCoord.xy,vec2(.129,.782))+T)-.5)/170.*step(.004,L);gl_FragColor=vec4(k,1.);}`;
function setup(){if(!gl)return false;const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(o));return false}gl.attachShader(pr,o)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 U={};for(const n of['a','ad','b','bd','R','T','M','wa','wb','L','rn'])U[n]=gl.getUniformLocation(pr,n);['a','ad','b','bd'].forEach((n,i)=>gl.uniform1i(U[n],i));return true}
const load=n=>tex[n]||(tex[n]=Promise.all(['','_d'].map(x=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);ok(t)};i.onerror=no;i.src='a/'+n+x+'.webp'}))).then(t=>(tex[n].t=t),()=>{delete tex[n]}));
const size=()=>{const k=Math.min(devicePixelRatio||1,1200/innerWidth,2);cv.width=Math.max(1,innerWidth*k|0);cv.height=Math.max(1,innerHeight*k|0)};
function draw(ms){requestAnimationFrame(draw);if(!U||document.hidden||ms-last<31)return;const dt=Math.min(.1,(ms-last)/1e3);last=ms;
 if(!walking&&scrollY>innerHeight)return;
 const t=au.currentTime,goal=walking?at(LV,t):.8;light+=(goal-light)*Math.min(1,dt*.9);if(walking&&t>420)light=Math.max(0,light-dt*.1);
 const want=walking?SC.filter(s=>s[0]<=t).pop():[0,'b2',1];
 if(mix>=1&&want[1]!==cur){load(want[1]);if(tex[want[1]]?.t){prev=cur;pw=cw;cur=want[1];cw=want[2];mix=0}}
 mix=Math.min(1,mix+dt/2.6);const A=tex[prev]?.t,C=tex[cur]?.t;if(!C)return;
 [A?A[0]:C[0],A?A[1]:C[1],C[0],C[1]].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
 gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,still?3:ms/1e3%3600);gl.uniform1f(U.M,mix*mix*(3-2*mix));gl.uniform1f(U.wa,pw);gl.uniform1f(U.wb,cw);gl.uniform1f(U.L,light);gl.uniform1f(U.rn,still?0:cur==='sky'||cur==='sit'?.45:1);gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('live')}
if(setup()){size();addEventListener('resize',size);load('b2');requestAnimationFrame(draw);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null;cv.classList.remove('live')})}

// ── 산책
let hideT,wake,sent,done,line=-1,hint0;
const show=()=>{B.classList.add('showing');clearTimeout(hideT);if(!au.paused)hideT=setTimeout(()=>B.classList.remove('showing'),4200)};
const say=(s,o)=>{cap.textContent=s;cap.style.opacity=o};
const lock=async()=>{try{wake=await navigator.wakeLock?.request('screen')}catch(e){}};
const unlock=()=>{wake?.release?.().catch(()=>{});wake=null};
async function start(){const g=$('go');g.disabled=true;$('hint').textContent=hint0;try{if(au.error)au.load();au.currentTime=0;await au.play()}catch(e){g.disabled=false;$('hint').textContent='소리를 켜지 못했어요. 인터넷 연결을 보고 한 번 더 눌러 주세요.';log('play_fail',null,String(e.name).slice(0,24));return}
 g.disabled=false;sent=new Set;done=false;line=-1;say('',0);walking=true;B.classList.add('walking');$('hold').textContent='잠깐 멈추기';history.pushState({walk:1},'');SC.slice(0,2).forEach(s=>U&&load(s[1]));lock();log('walk_start');show();$('stop').focus({preventScroll:true});
 if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'비 내리는 도쿄 골목',artist:'시글라스',artwork:[{src:'../icon.png',sizes:'512x512',type:'image/png'}]})}}
function leave(back){if(!walking)return;const s=Math.min(3600,Math.floor(au.currentTime));au.pause();unlock();walking=false;clearTimeout(hideT);B.classList.remove('walking','showing');log('walk_end',s);if(back)history.back();if(s>=10)$('after').hidden=false;const p=$('apply');requestAnimationFrame(()=>{p.scrollIntoView({behavior:'instant'});p.focus({preventScroll:true})})}
au.addEventListener('timeupdate',()=>{if(!walking)return;const t=au.currentTime;for(const m of[10,30,60,120,240,420])if(t>=m&&!sent.has(m)){sent.add(m);log('walk_progress',m);if(m===420){log('walk_done',420);unlock()}}
 const n=SC.find(s=>s[0]>t);if(U&&n&&n[0]-t<20)load(n[1]);
 let i=-1;CAP.forEach((c,k)=>{if(t>=c[0]&&t<c[0]+17)i=k});if(i!==line){line=i;if(i<0)cap.style.opacity=0;else say(CAP[i][1],Math.max(.34,at(LV,t)*.6+.38))}});
au.addEventListener('ended',()=>{done=true;B.classList.remove('showing');say('다 걸었어요.\n그대로 주무셔도 돼요.',.3)});
au.addEventListener('pause',()=>{if(walking&&!done&&!au.ended){$('hold').textContent='이어서 걷기';show()}});
au.addEventListener('play',()=>{$('hold').textContent='잠깐 멈추기';if(walking){show();if(au.currentTime<420)lock()}});
au.addEventListener('error',()=>{if(!walking)return;resume=au.currentTime;$('hold').textContent='이어서 걷기';say('소리가 끊겼어요.\n연결되면 이어서 걸어요.',.9);show()});
let resume=0;const again=async()=>{if(au.error){au.load();au.currentTime=resume}try{await au.play();line=-1}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&walking&&!au.paused&&au.currentTime<420)lock()});
$('go').onclick=start;$('hold').onclick=e=>{e.stopPropagation();au.paused||au.error?again():au.pause()};$('stop').onclick=e=>{e.stopPropagation();leave(true)};
$('path').onclick=()=>done?leave(true):show();addEventListener('popstate',()=>leave(false));addEventListener('keydown',e=>{if(walking){if(e.key==='Escape')leave(true);else show()}});
if(/Instagram|FBAN|FBAV|Barcelona|KAKAOTALK/i.test(ua))$('hint').textContent='소리가 나요. 이 창에서는 화면이 꺼지면 소리가 멈출 수 있어요. 오른쪽 위 메뉴에서 브라우저로 열면 더 좋아요.';
hint0=$('hint').textContent;
document.querySelectorAll('[data-feel]').forEach(b=>b.onclick=()=>{if(document.querySelector('[data-feel][aria-pressed=true]'))return;b.setAttribute('aria-pressed','true');log('feel',null,b.dataset.feel);$('thanks').textContent='고마워요. 다음 길을 만드는 데 쓸게요.'});

// ── 신청
const f=$('form'),msg=$('msg'),t0=Date.now(),tell=(s,bad)=>{msg.textContent=s;msg.className=bad?'bad':''};
if(platform==='ios'||platform==='android')f.device.value=platform==='ios'?'iphone':'android';
const droid=()=>$('droid').hidden=f.device.value!=='android';droid();f.addEventListener('change',droid);
if(SG.store){f.hidden=$('intro').hidden=true;$('open').hidden=false;$('store').href=SG.store;$('store').onclick=()=>log('store_click');document.querySelector('.down').textContent='App Store에서 받기'}
else if(store(sessionStorage,'sg_joined')==='1'){f.hidden=$('intro').hidden=true;$('joined').hidden=false;document.querySelector('.down').hidden=true}
let opened=false;f.addEventListener('focusin',()=>{if(!opened){opened=true;log('signup_open')}});
f.addEventListener('submit',async e=>{e.preventDefault();const m=$('email'),v=m.value.trim();m.removeAttribute('aria-invalid');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(v)){m.setAttribute('aria-invalid','true');m.focus();return tell('이메일 주소를 다시 확인해 주세요.',1)}
 if(!f.device.value)return tell('쓰는 폰을 골라 주세요.',1);if(!$('age').checked)return tell('만 14세 이상인지 확인해 주세요.',1);if(!$('ok').checked)return tell('안내 메일을 받으려면 동의가 필요해요.',1);
 if(f.website.value||Date.now()-t0<1500)return tell('잠시 뒤에 다시 눌러 주세요.',1);
 if(!SG.key)return tell('아직 신청을 받을 준비가 안 됐어요.',1);
 const s=$('send');s.disabled=true;tell('저장하고 있어요.');const ac=new AbortController,to=setTimeout(()=>ac.abort(),12000);try{const r=await rpc('join_waitlist',{p_email:v,p_device:f.device.value,p_src:src,p_consent:'2026-12-27',p_sid:off()?null:sid},ac.signal);
  if(r.ok){log('signup_done');f.hidden=$('intro').hidden=true;$('joined').hidden=false;$('joined').focus()}
  else{s.disabled=false;tell(r.status===400&&/bad_email/.test(await r.text())?'이메일 주소를 다시 확인해 주세요.':'지금은 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.',1)}}catch(e){s.disabled=false;tell('인터넷 연결을 확인하고 다시 눌러 주세요.',1)}finally{clearTimeout(to)}});
})();
