(() => {
 'use strict';
 const by = id => document.getElementById(id);
 const course = JSON.parse(by('courseData').textContent);
 by('courseData').remove();
 document.title = course.title + ' · ' + course.exam;
 const esc = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;', '"':'&quot;',"'":'&#39;'}[c]));
 const fmt = s => esc(s).replace(/\r?\n/g,'<br>').replace(/([\^_])\{([^{}\n]+)\}/g,(_,op,t)=>op==='^'?'<sup>'+t+'</sup>':'<sub>'+t+'</sub>');
 let timer;
 function notify(s){
   const b=by('toast'); b.textContent=String(s); b.hidden=false;
   clearTimeout(timer);timer=setTimeout(()=>{b.hidden=true},2700);
 }
 const key='courseware:v1:'+course.id, data=new Map();
 let local=true;
 const plain=o=>o!=null&&typeof o==='object'&&!Array.isArray(o);
 const papers=course.papers;
 function qAt(pi,qi){return papers[pi]?.questions[qi]}
 function pointer(pi,qi){return JSON.stringify([papers[pi].year,qAt(pi,qi).id])}
 function resolve(t){
   if(!Array.isArray(t))return null;
   const pi=papers.findIndex(p=>p.year===t[0]);
   const qi=papers[pi]?.questions.findIndex(q=>q.id===t[1]);
   if(pi<0||!(qi>=0))return null;
   return [pi,qi,Math.max(0,Math.min(qAt(pi,qi).steps.length-1,Number.isInteger(t[2])?t[2]:0))];
 }
 function snapshot(){return {type:'exam-courseware',version:1,id:course.id,values:Object.fromEntries(data)}}
 function restore(raw,loading=false){
   if(!plain(raw)||raw.id!==course.id||raw.type!=='exam-courseware'||raw.version!==1||!plain(raw.values))return false;
   const entries=Object.entries(raw.values);
   if(entries.some(([k,v])=>['__proto__','constructor','prototype'].includes(k)||k.startsWith('q:')&&(!plain(v)||v.note!=null&&typeof v.note!=='string'||v.step!=null&&!Number.isInteger(v.step))||k.startsWith('exam:')&&!plain(v)))return false;
   if(!loading){
     try{localStorage.setItem(key,JSON.stringify(raw))}catch(e){notify('浏览器无法保存备份，请先检查本地存储');return false}
   }
   data.clear();for(const [k,v] of entries)data.set(k,v);
   return true
 }
 try{const stored=localStorage.getItem(key); if(stored&&!restore(JSON.parse(stored),true))local=false}catch(e){local=false}
 function store(){
   if(local){try{localStorage.setItem(key,JSON.stringify(snapshot()));return true}catch(e){local=false}}
   notify('当前浏览器未保存学习记录，可先导出备份');return false
 }
 const paperKey=k=>/^exam:\d+$/.test(k)?'exam:'+papers[Number(k.slice(5))]?.year:k;
 function read(k,fallback=null){
   if(k==='last')return resolve(data.get('last'))||fallback;
   return data.get(paperKey(k))??fallback
 }
 function save(k,value){data.set(paperKey(k),value);return store()}
 function record(pi,qi){
   const rec=data.get('q:'+pointer(pi,qi))||{};
   return {...rec,star:!!rec.star,wrong:!!rec.wrong,done:!!rec.done,visited:Number(rec.visited)||0,note:String(rec.note||''),step:Math.max(0,Math.min(qAt(pi,qi).steps.length-1,Number(rec.step)||0))}
 }
 function mark(pi,qi,patch){return save('q:'+pointer(pi,qi),{...record(pi,qi),...patch})}
 function remember(pi,qi,step){
   data.set('last',[papers[pi].year,qAt(pi,qi).id,step]);
   return mark(pi,qi,{step,visited:Date.now()})
 }
 const dlg=by('modal'),body=by('modalBody');
 let closer=null;
 function hideModal(){
   const fn=closer; closer=null;
   if(dlg.open)dlg.close();
   body.replaceChildren();dlg.className='';
   if(typeof fn==='function')fn()
 }
 function modal(title,html,onClose){
   if(dlg.open)hideModal();
   by('modalTitle').textContent=title;
   body.innerHTML=html;closer=onClose||null;
   dlg.showModal();body.scrollTop=0;
   return body
 }
 by('modalClose').onclick=hideModal;
 dlg.addEventListener('cancel',e=>{e.preventDefault();hideModal()});
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideModal()}});
 function zoom(src){
   if(!/^data:image\/(jpeg|png|webp);base64,/.test(src))return;
   const d=modal('题图 · 点击切换原尺寸','<img class="zoomImage" alt="题图" src="'+esc(src)+'">');
   d.firstElementChild.onclick=e=>e.currentTarget.classList.toggle('large');
 }
 window.App={course,esc,fmt,read,save,record,mark,remember,modal,hideModal,zoom,notify,snapshot,restore:obj=>restore(obj)}
})();
