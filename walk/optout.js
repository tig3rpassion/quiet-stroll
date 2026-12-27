(()=>{const b=document.getElementById('off'),s=document.getElementById('state'),get=()=>{try{return localStorage.getItem('sg_off')==='1'}catch(e){return false}};
const paint=()=>{b.textContent=get()?'이용 기록 다시 남기기':'이용 기록 남기지 않기';s.textContent=get()?'이 브라우저에서는 이용 기록을 남기지 않아요.':''};
b.onclick=()=>{try{get()?localStorage.removeItem('sg_off'):localStorage.setItem('sg_off','1')}catch(e){}paint()};paint()})();
