// A local pack is data only. Never navigate to it or import script or markup from it.
localVoice = (() => {
 const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', {fatal:true});
 const originals = new Map();
 for(const [y,p] of Object.entries(papers)){
   for(const q of p.questions) originals.set(y+'_'+q.n,{q,sync:q.sync,voice:q.voice});
 }
 let current = null, saved = false, busy = false, message = '', epoch = 0;
 const key='gd-physics-2022-2026', dbName='gewu-local-voice-v1';
 const storeKey=key+':'+location.pathname;
 const hasOriginal=Boolean(originals.get('2026_1').voice);
 const valid=(ok,reason)=>{ if(!ok)throw new Error(reason) };
 const asHex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 const digest=async bytes=>asHex(await crypto.subtle.digest('SHA-256',bytes));
 const formatError='配音包不完整或格式不匹配，请重新选择 .gewuvoice 文件。';
 function timing(q,samples) {
   const b=[],t=[],s=[];
   let sum=0,stage=-1;
   for(const [i,row] of q.lines.entries()){
     const count=samples[i];
     valid(Number.isInteger(count)&&count>24000&&count<150*24000+6240,formatError);
     const from=sum/24000;
     sum+=count;
     const to=sum/24000;
     if(stage!==row[0]){stage=row[0];b.push(from)}
     t.push([from,from+(to-from)*.55,to]);
     // Captions use the existing local script, never text supplied by the pack.
     const chars=Array.from(row[4]);
     let j=0;
     while(j<chars.length){
       let k=Math.min(chars.length,j+17);
       if(k<chars.length){
         for(let end=k;end>=j+9;end--){
           if(/[，、。！？；：]/u.test(chars[end-1])){k=end;break}
         }
       }
       s.push([from+j/chars.length*(to-from),chars.slice(j,k).join('')]);j=k;
     }
   }
   b.push(sum/24000);
   return {b,t,s,seconds:sum/24000};
 }
 async function parse(file) {
   valid(file instanceof Blob && file.size>12 && file.size<=160*1024*1024,formatError);
   valid(window.crypto?.subtle,'请在本地文件或 HTTPS 页面中导入。');
   const pre=await file.slice(0,12).arrayBuffer();
   valid(decoder.decode(pre.slice(0,8))==='GEWUV01\n',formatError);
   const last=12+new DataView(pre).getUint32(8,true);
   valid(last<=65548&&last<file.size,formatError);
   const spec=JSON.parse(decoder.decode(await file.slice(12,last).arrayBuffer()));
   valid(spec.course===key && Array.isArray(spec.tracks) && spec.tracks.length===originals.size,formatError);
   let offset=last;
   const validTracks=new Map();
   for(const trackInfo of spec.tracks){
     const {id,size,samples,sha256,script}=trackInfo;
     valid(typeof id==='string' && originals.has(id) && !validTracks.has(id),formatError);
     const {q}=originals.get(id);
     valid(Number.isInteger(size)&&size>=512&&size<=12*1024*1024&&offset+size<=file.size,formatError);
     valid(Array.isArray(samples)&&samples.length===q.lines.length,formatError);
     valid(await digest(encoder.encode(q.lines.map(r=>r[4]).join('\n')))===script,
       '配音包与当前讲稿不一致，请选择匹配版本。');
     const sync=timing(q,samples);
     valid(Math.abs(size-6000*sync.seconds)<1500,formatError);
     const mp3=file.slice(offset,offset+size,'audio/mpeg');
     const bytes=new Uint8Array(await mp3.arrayBuffer());
     valid(bytes[0]===255 && bytes[1]===243 && await digest(bytes)===sha256,
           '音轨校验未通过，请检查文件是否完整。');
     // Reimporting a bundled recording preserves its calibrated captions.
     const clock=q.teacherSha256===sha256 ? (q.teacherSync||originals.get(id).sync) :
       q.originalSha256===sha256 ? originals.get(id).sync : sync;
     validTracks.set(id,{mp3,sync:clock});offset+=size;
   }
   valid(offset===file.size && validTracks.size===76,formatError);
   return validTracks;
 }
 function cache(op,file) {
   return new Promise((resolve,reject)=>{
     const req=indexedDB.open(dbName,1);
     req.onupgradeneeded=()=>req.result.createObjectStore('local');
     req.onerror=req.onblocked=()=>reject(new Error('存储不可用'));
     req.onsuccess=()=>{
       const db=req.result;
       try{
         const tx=db.transaction('local',op==='read'?'readonly':'readwrite');
         const store=tx.objectStore('local');
         const job=op==='read'?store.get(storeKey):op==='remove'?store.delete(storeKey):store.put(file.slice(),storeKey);
         tx.oncomplete=()=>resolve(job.result);
         tx.onabort=tx.onerror=()=>reject(new Error('无法更新本机存储'));
       }catch(e){reject(e)}
       finally{db.close()}
     };
   });
 }
 // Translate existing bookmarks by step rather than copying seconds across recordings.
 function mapTime(id,seconds,toDefault=false){
   const item=originals.get(id.replace('.','_'));
   if(!item||!seconds)return seconds;
   const {q,sync}=item;
   if(!q.bookmarkStarts && sync===q.sync)return seconds;
   const base=q.bookmarkStarts||sync.t.map(t=>t[0]);
   if(toDefault)return base[Math.max(0,q.sync.t.findLastIndex(t=>t[0]<=seconds))];
   return q.sync.t[Math.max(0,base.findLastIndex(t=>t<=seconds))][0];
 }
 function switchTo(pack){
   const inLesson=!lab.hidden&&line>=0&&!!rows.length;
   const step=line;
   if(inLesson){haltPlay();clearDwell();clearAudio()}
   for(const [id,v] of originals){
     const item=pack?.get(id),q=v.q;
     q.sync=item?.sync||v.sync;
     if(item)q.voice='本机配音包';
     else if(v.voice)q.voice=v.voice;
     else delete q.voice;
   }
   current=pack;
   if(inLesson){
     const q=question();
     timeline=q.sync.t; subtitles=q.sync.s; begins=q.sync.b; length=q.sync.seconds;
     [...$('marks').children].forEach((el,i)=>el.style.left=100*timeline[i+1][0]/length+'%');
     [...$('parts').children].forEach((el,i)=>el.title=clockText(begins[i])+'　'+steps[i][1]);
     blocks.forEach(({el},i)=>el.title=clockText(timeline[i][0])+'　'+rows[i][1]+'，点击回听');
     buildChapters8();syncChapters8();prevCap=-1;setAudio();
     progress(timeline[step][0]);remember();player();showEstimate();
   }
 }
 function status(){
   return current ? '本机配音包 · 76 题'+(saved?' · 已记住':' · 本次使用'):
     'AI 教师男声 · 已内置 · 76 题';
 }
 function refresh(){
   const node=$('packStatus');
   if(!node)return;
   node.textContent=audioFailed&&!busy?'录音不可用 · 正在使用字幕讲解':message||status();
   const sound=$('packSound');
   sound.hidden=false;
   sound.disabled=busy;
   sound.textContent=audioFailed?'重试录音':voice?'静音':'开启声音';
   $('packFile').disabled=busy;
   $('packRemove').disabled=busy;
   $('packRemove').hidden=!current&&!saved;
   $('packKeep').disabled=busy;
   $('packChoose').setAttribute('aria-disabled',String(busy));
 }
 async function change(file,keep) {
   if(busy)return;
   ++epoch;busy=true;message=file?'正在核对讲稿和 76 条音轨…':'正在恢复默认声音…';refresh();
   try{
     const pack=file?await parse(file):null;
     const hadSaved=saved;
     let warning='';
     if(saved||keep){
       try {await cache(keep?'save':'remove',file);saved=!!keep}
       catch{
         if(hadSaved)throw new Error('无法更新本机存储，请重试或清除此站点数据。');
         warning=' · 未能保存到本机';
       }
     }
     switchTo(pack);
     message=status()+warning;
     if($('packKeep'))$('packKeep').checked=saved;
   }catch(e){
     message=e instanceof SyntaxError||e instanceof TypeError||e instanceof DOMException?formatError:e.message;
   }finally{
     busy=false;refresh();
   }
 }
 function mount(){
   if(hasOriginal)return;
   const settings=$('settings8');
   if(!settings)return;
   const panel=document.createElement('section');
   panel.className='packPanel';
   panel.setAttribute('aria-labelledby','packHeading');
   panel.innerHTML='<div class="packRow"><strong id="packHeading">讲解配音</strong>'+
    '<button type="button" id="packSound" hidden></button>'+
    '<button type="button" id="packChoose" aria-describedby="packHelp">导入本机配音包</button>'+
    '<button type="button" id="packRemove" aria-label="移除本机配音包" hidden>移除</button></div>'+
    '<div id="packStatus" role="status" aria-atomic="true"></div>'+
    '<div id="packReason">内置讲解由获授权的样音合成，仅供非商业教学使用。</div>'+
    '<div id="packHelp">可导入有权使用的 <bdi>.gewuvoice</bdi> 配音包，移除后恢复默认声音。</div>'+
    '<label><input type="checkbox" id="packKeep">导入时记住配音，仅在个人设备上勾选</label>'+
    '<input type="file" accept=".gewuvoice" id="packFile" hidden>'+
    '<small>文件仅在本机读取。换包后从本步开头继续。</small>';
   settings.append(panel);
   $('packKeep').checked=saved;
   // The compact player can hide its speaker button. Use the same setting here.
   $('packSound').onclick=()=>{$('audio').click();refresh()};
   $('packChoose').onclick=()=>{if(!busy)$('packFile').click()};
   $('packFile').onchange=e=>{
     const file=e.target.files[0]; e.target.value='';
     if(file)change(file,$('packKeep').checked);
   };
   $('packRemove').onclick=()=>{
     $('packChoose').focus({preventScroll:true});
     change(null,false);
   };
   refresh();
 }
 async function restorePack(){
   const id=epoch;
   try{
     const file=await cache('read');
     if(!file||id!==epoch)return;
     saved=true;
     const checked=await parse(file);
     if(id!==epoch)return;
     switchTo(checked);
     if(!lab.hidden)note('已恢复本机配音，从当前步骤继续');
     if($('packKeep'))$('packKeep').checked=true;
   }catch{
     if(saved&&id===epoch)message='已保存的配音不可用，请移除或重新导入。';
   }
   refresh();
 }
 if(!hasOriginal)queueMicrotask(restorePack);
 return {loaded:()=>Boolean(current),mount,recording:id=>current?.get(id)?.mp3,mapTime,refresh};
})();
