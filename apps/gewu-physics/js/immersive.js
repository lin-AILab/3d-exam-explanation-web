// The lesson clock remains the single source of truth for chapter location and emphasis.
let mode8=getPref('mode8',getPref('ratio',null)!==null?'manual':'type');
let smartLayout8=getPref('smart8',false),mobileSplit8=getPref('mobileSplit8',.50);
let tab8=getPref('readTab8','orig'),lit8=getPref('emphasis8',true);
let readingStage8='',phaseCount8=0,focusTimer8,previousY8=0;
const stacked8=()=>mobileLayout.matches&&(innerWidth<=innerHeight||innerWidth<670&&innerHeight>520);
const byType8=()=>n<=7?.52:n<=10?.50:n<=12?.55:n>=15?.44:.46;
const visiblePart8=()=>line<0?0:partOf(line);
const fmt8=s=>String(s).replace(/_([a-zA-Z])/g,'<sub>$1</sub>');
function frameSizes8(){
 const height=$('lesson').clientHeight;
 const fixed=$('heightBar').offsetHeight+lab.querySelector('.topicRow').offsetHeight+$('boardBar').offsetHeight;
 return {height,space:height-fixed}
}
function phase8(r){
 if(r<=0)return 0;
 if(r===rows.length-1)return 3;
 if(r<Math.min(3,Math.ceil(rows.length*.32)))return 1;
 return 2
}
window.applyLayout8=()=>{
 const narrow=stacked8(),notes=lab.classList.contains('boardFocus');
 lab.classList.toggle('stack8',narrow);
 lab.classList.toggle('land8',!narrow&&mobileLayout.matches);
 const value=teacherState5?ratio:mode8==='type'?byType8():ratio;
 const low=Math.max(.31,Math.min(.46,360/innerWidth)),high=Math.min(.75,Math.max(.51,1-408/innerWidth));
 const col=notes?(innerWidth<950?.36:.32):clamp(value,low,high);
 lab.style.setProperty('--ratio',(col*100).toFixed(3)+'%');
 lab.style.setProperty('--fraction8',notes?'.27':String(mobileSplit8));
 lab.style.setProperty('--mobileBench8',notes?'27%':(mobileSplit8*100)+'%');
 $('divider').setAttribute('aria-valuenow',Math.round(col*100));
 $('mobileBar8').setAttribute('aria-valuenow',Math.round(mobileSplit8*100));
 $('divider').tabIndex=notes?-1:0;
 const hint=mobileLayout.matches?'切换实验与板书同屏':'布局偏好';
 $('layout').title=hint;$('layout').setAttribute('aria-label',hint);
 press($('layout'),narrow&&lab.classList.contains('duet'));
};
window.height8=()=>{
 if(!md||!blocks.length||lab.hidden||!$('lesson').clientHeight)return;
 const reserve=boardSize();
 if(lab.classList.contains('boardFocus'))return;
 const {height,space}=frameSizes8();if(space<=0)return;
 const auto=smartLayout8&&!pinned&&!teacherState5;
 const desired=auto?[.55,.42,.30,.20][phase8(line)]:teacherState5?.42:.43;
 const available=space-8;
 const min=Math.min(Math.max(126,available*.25),Math.max(65,available-108));
 const max=Math.max(min,available-(pinned?102:Math.min(available*.54,Math.max(126,reserve+3))));
 let amount=clamp(pinned?split*height:desired*available,min,max);
 if(!pinned&&!auto&&tab8==='brief'&&$('abstract').offsetHeight){
  const pad=getComputedStyle($('questionScroll'));
  const needed=$('paperPane').querySelector('.panehead').offsetHeight+$('partRail8').offsetHeight+$('abstract').offsetHeight+parseFloat(pad.paddingTop)+parseFloat(pad.paddingBottom)+9;
  amount=clamp(needed,Math.max(min,available*.31),Math.max(amount,Math.min(max,available*.48)))
 }
 if($('paperPane').classList.contains('folded'))amount=$('paperPane').querySelector('.panehead').offsetHeight+2;
 lab.style.setProperty('--split',Math.round(amount)+'px');
 lab.classList.toggle('customHeight',pinned);
 lab.classList.toggle('smart8',auto);
 $('heightBar').setAttribute('aria-valuenow',Math.round(amount*100/height))
};
window.fixManual8=hor=>{
 if(teacherState5)return;
 if(hor){
  if(mode8==='type')ratio=byType8();
  mode8='manual';setPref('mode8',mode8)
 }else{
  $('paperPane').classList.remove('folded');foldLabel8();
  smartLayout8=false;setPref('smart8',false);lab.classList.remove('smart8')
 }
};
window.resetSplit8=hor=>{
 if(teacherState5){ratio=.5;pinned=false;sizeLab();return}
 if(hor){mode8='type';setPref('mode8','type')}
 else{pinned=false;split=.47;setPref('pinned',false);setPref('split',split)}
 sizeLab()
};
function paperCopy8(text){
 // Tokenize the source before escaping so that symbols never change the original wording.
 const re=/(\d+(?:\.\d+)?(?:\s*×\s*10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?\s?(?:m\/s²|m\/s|cm|kg|mm|mT|Hz|rad\/s|m|s|N|V|A|K|J|Ω|°|W|T|g|F|C)(?![A-Za-z])|不能|忽略|不可伸长|不计|恰好|至少|最大|最小|不超过|求出|下列说法正确的是|下列说法正确的有|光滑|静止|平衡|缓慢|垂直|平行|等长|匀速|相同|保持不变|(?<![A-Za-z])[A-Za-zα-ωΑ-Ωℓ](?![A-Za-z]))/gu;
 return String(text||'').split(re).map((part,i)=>{
  if(!(i%2))return fmt8(studyEsc(part));
  const role=/^\d/.test(part)?'given':part.length===1?'symbol':/^(不能|忽略|不可|不计|恰好|至少|不超过)/.test(part)?'warn':/^(最大|最小|求出|下列)/.test(part)?'ask':'key';
  return '<span data-term8="'+role+'">'+studyEsc(part)+'</span>'
 }).join('')
}
function renderText8(el,q){
 const text=q.text||q.summary;
 const sections=text.split(/(?=（[1-9]）)/);
 const indexed=parts5.length>1&&sections.length===parts5.length+1&&sections.slice(1).every((s,i)=>s.startsWith('（'+(i+1)+'）'));
 el.innerHTML='<div class="stem8">'+(indexed?sections.map((s,i)=>i?'<div class="promptPart8" data-prompt8="'+(i-1)+'">'+paperCopy8(s.trim())+'</div>':paperCopy8(s.trimEnd())).join(''):paperCopy8(text))+'</div>';
 for(const key of ['fig','fig2','fig3','figOpts']){
  const box=q[key];if(!box||box.length!==4)continue;
  const [x,y,w,h]=box,aspect=w/(q.ratio*h);
  const btn=document.createElement('button');btn.className='picture8';btn.title='放大原题与图示';
  btn.setAttribute('aria-label',btn.title);btn.style.aspectRatio=String(aspect);
  btn.style.width='min(96%, '+Math.round(clamp(aspect*174,145,550))+'px)';
  const img=new Image();img.alt='原题图示';img.draggable=false;img.src=q.img;
  Object.assign(img.style,{position:'absolute',maxWidth:'none',width:(10000/w)+'%',left:(-x*100/w)+'%',top:(-y*100/h)+'%'});
  btn.append(img);btn.onclick=()=>read(n);el.append(btn)
 }
 if(q.opts?.length&&!q.opts.every(t=>t==='见原图'))el.insertAdjacentHTML('beforeend','<ol class="answers8">'+q.opts.map((opt,i)=>'<li><span>'+('ABCD'[i])+'.</span><div>'+paperCopy8(opt||'见原图')+'</div></li>').join('')+'</ol>');
}
function buildPaper8(q){
 const el=$('questionText');
 if(q.fullPaper&&q.localPaper){
  const figure=document.createElement('figure');
  figure.className='ps-picture';
  const label=document.createElement('figcaption');
  label.textContent='真题 · '+year+' 年第 '+n+' 题';
  const image=new Image();
  image.alt=label.textContent;
  image.draggable=false;
  image.src=q.img;
  figure.append(label,image);
  el.replaceChildren(figure)
 }else renderText8(el,q);
 const summary=$('abstract');
 summary.innerHTML=paperCopy8(q.summary);
 for(const term of summary.querySelectorAll('[data-term8=symbol]'))term.dataset.symbol5=term.textContent;
 $('qnum').textContent=pad(n);
 $('qid').textContent=year+' 广东卷';
 $('subject8').textContent=studyTopics[studyGroups[year][n-1]]+' · '+level5(n,year);
 $('breadcrumb8').innerHTML='<span>'+year+' 广东卷</span>'+ic('right')+'第 '+n+' 题';
 $('pick').setAttribute('aria-label','选题 · '+year+' 广东卷第 '+n+' 题');
 $('topic').title=q.title;
 $('questions5').classList.toggle('one8',parts5.length===1);
 if(parts5.length===1)$('questions5').innerHTML='<span id="whole8"></span>';
 selectText8(tab8,false)
}
function selectText8(t,persist=true){
 tab8=t;
 const orig=t==='orig';
 $('abstract').hidden=orig;$('questionText').hidden=!orig;
 press($('originalTab'),orig);press($('summaryTab'),!orig);
 $('questionScroll').scrollTop=0;
 if(persist){
  setPref('readTab8',t);
  if($('paperPane').classList.contains('folded'))$('fold').click()
  window.height8();if(!detached)scrollChalk();
  if(orig&&visiblePart8()>0)locatePrompt8(true)
 }
 softenPaperEdges()
}
function foldLabel8(){
 const folded=$('paperPane').classList.contains('folded');
 $('fold').setAttribute('aria-expanded',!folded);
 $('fold').title=folded?'展开题目':'收起题目';$('fold').setAttribute('aria-label',$('fold').title);
 $('heightBar').classList.toggle('fold8',folded)
}
$('fold').onclick=()=>{$('paperPane').classList.toggle('folded');foldLabel8();window.height8();if(!detached)scrollChalk()};
$('originalTab').onclick=()=>selectText8('orig');
$('summaryTab').onclick=()=>selectText8('brief');
function emphasize8(){
 if(line<0||!blocks[line])return;
 const words=rows[line].slice(1).join(' ');
 const symbols=new Set(Array.from(blocks[line].el.querySelectorAll('.eqn mi'),m=>m.textContent.normalize('NFKC')));
 lab.classList.toggle('unmarked8',!lit8);
 for(const el of $('questionScroll').querySelectorAll('[data-term8]')){
  const part=el.textContent;
  const hit=el.dataset.term8==='symbol'?symbols.has(part)||words.includes(part):words.includes(part)||line===0&&el.dataset.term8==='given';
  el.classList.toggle('relevant8',lit8&&hit)
 }
}
function prepareRoom8(){
 $('paperPane').classList.remove('folded');foldLabel8();
 $('questionScroll').scrollTop=0;
 buildPaper8(question());buildChapters8();
 readingStage8='';phaseCount8=0;
 lastPrompt8=-1;
 window.applyLayout8();lab.classList.remove('ready8');
}
let lastPrompt8=-1;
function locatePrompt8(force=false){
 const i=visiblePart8();
 if(!force&&lastPrompt8===i)return;
 const panel=$('questionScroll'),el=panel.querySelector('[data-prompt8="'+i+'"]');
 for(const p of panel.querySelectorAll('.promptPart8'))p.classList.toggle('active8',p===el);
 if(!detached&&tab8==='orig'&&el&&panel.clientHeight>0&&(force||lastPrompt8>=0||i>0)){
  const y=el.getBoundingClientRect().top-panel.getBoundingClientRect().top;
  if(i===0)panel.scrollTop=0;
  else if(y<4||y+el.offsetHeight>panel.clientHeight-4)panel.scrollTop+=y-9
 }
 lastPrompt8=i
}
function roomLine8(){
 if(line<0)return;
 emphasize8();syncChapters8();locatePrompt8();
 if($('whole8'))$('whole8').textContent=rows[line][1];
 const currentPart=visiblePart8();
 if(parts5.length>1)for(const b of $('questions5').children){
  const index=+b.dataset.qpart;
  b.classList.toggle('past8',index<currentPart);
  b.setAttribute('aria-label',partName(index)+' '+parts5[index][1]);
  if(index===currentPart&&b.offsetParent){
   const rail=$('questions5');
   if(b.offsetLeft+b.offsetWidth>rail.scrollLeft+rail.clientWidth||b.offsetLeft<rail.scrollLeft)rail.scrollLeft=Math.max(0,b.offsetLeft-15)
  }
 }
 const stage=phase8(line);
 if(stage!==readingStage8){
  readingStage8=stage;
  if(phaseCount8++)lab.classList.add('ready8');
  window.height8()
 }
}
function leaveRoom8(){
 if(lab.classList.contains('zen8'))toggleZen8(false);
 if(lab.classList.contains('labOnly8'))experiment8(false);
 if(lab.classList.contains('boardFocus'))expandBoard();
 labPop.hidden=true
}
function escapeRoom8(){
 if(lab.classList.contains('labOnly8')){experiment8(false);return true}
 if(lab.classList.contains('zen8')){toggleZen8(false);return true}
 return false
}
function experiment8(enable=!lab.classList.contains('labOnly8')){
 if(enable&&lab.classList.contains('boardFocus'))expandBoard();
 if(enable)previousY8=lab.scrollTop;
 lab.classList.toggle('labOnly8',enable);
 $('bigExperiment8').title=enable?'恢复课堂':'放大实验';
 $('bigExperiment8').setAttribute('aria-label',$('bigExperiment8').title);
 $('bigExperiment8').innerHTML=ic(enable?'shrink':'full');press($('bigExperiment8'),enable);
 lab.scrollTop=enable?0:previousY8;
 sizeLab()
}
$('bigExperiment8').onclick=()=>experiment8();
$('stage').addEventListener('dblclick',e=>{if(!e.shiftKey&&!e.altKey&&!e.ctrlKey){e.preventDefault();experiment8()}});
function zenReveal8(pin=false){
 clearTimeout(focusTimer8);
 lab.classList.add('edge8');
 if(!pin)focusTimer8=setTimeout(()=>lab.classList.remove('edge8'),2400)
}
function toggleZen8(enable=!lab.classList.contains('zen8')){
 lab.classList.toggle('zen8',enable);press($('zen8'),enable);
 $('exitZen8').hidden=!enable;
 $('zen8').title=enable?'退出专注':'课堂专注';$('zen8').setAttribute('aria-label',$('zen8').title);
 clearTimeout(focusTimer8);lab.classList.remove('edge8');
 if(enable)$('zen8').blur();
 lab.scrollTop=0;sizeLab()
}
$('zen8').onclick=()=>toggleZen8();
$('exitZen8').onclick=()=>toggleZen8(false);
lab.addEventListener('pointermove',e=>{
 if(lab.classList.contains('zen8')&&!e.target.closest('#exitZen8')&&(e.clientY<6||e.clientX<5||e.clientX>innerWidth-5))zenReveal8()
},{passive:true});
$('labHead').addEventListener('pointerenter',()=>{if(lab.classList.contains('zen8'))zenReveal8(true)});
$('labHead').addEventListener('pointerleave',()=>{if(lab.classList.contains('zen8'))zenReveal8()});
const mobileBar8=$('mobileBar8');
function mobileHeight8(v){
 mobileSplit8=clamp(v,.32,.65);
 setPref('mobileSplit8',mobileSplit8);window.applyLayout8()
}
mobileBar8.onpointerdown=e=>{e.preventDefault();mobileBar8.setPointerCapture(e.pointerId)};
mobileBar8.onpointermove=e=>{
 if(!mobileBar8.hasPointerCapture(e.pointerId))return;
 const grid=$('labGrid').getBoundingClientRect();
 mobileHeight8((e.clientY-grid.top-$('console').offsetHeight-6)/grid.height)
};
mobileBar8.ondblclick=()=>mobileHeight8(.5);
mobileBar8.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();mobileHeight8(mobileSplit8+(e.key==='ArrowDown'?.025:-.025))
};
window.layoutMenu8=()=>{
 const selected=teacherState5?'teacher':mode8==='type'?'type':'manual';
 const items=[['type','按题型分栏','选择题均衡显示，压轴题为板书留出更多空间'],['manual','自由分栏','拖动两栏之间的分隔条，双击恢复按题型分栏'],['teacher','教师模式','大字投屏，每步手动继续']];
 const html='<div class="pathList5">'+items.map(([v,s,h],i)=>'<button data-layout8="'+v+'" aria-pressed="'+(selected===v)+'">'+ic(['grid','layout','board'][i])+'<span><b>'+s+'</b><small>'+h+'</small></span>'+ic('check')+'</button>').join('')+'</div>'+
  '<div class="preset8">'+[[.53,'标准'],[.75,'实验优先'],[.40,'精读题目']].map(([f,s])=>'<button data-ratio8="'+f+'">'+s+'</button>').join('')+'</div>'+
  '<label class="check8"><input id="phase8" type="checkbox" '+(smartLayout8?'checked':'')+'> 智能布局 <small>随审题、分析、推导、总结调整题目高度</small></label>';
 openDialog('课堂布局',html,'<button id="size8">调整字号</button><button class="primary" id="done8">完成</button>','learn5 layout8');
 $('done8').onclick=()=>popup.close();
 $('size8').onclick=()=>{popup.close();showOptions(true)};
 $('phase8').onchange=e=>{smartLayout8=e.target.checked;setPref('smart8',smartLayout8);pinned=false;setPref('pinned',false);sizeLab()};
 popup.querySelectorAll('[data-layout8],[data-ratio8]').forEach(b=>b.onclick=()=>{
  popup.close();
  if(b.dataset.layout8==='teacher'){toggleTeacher();return}
  if(teacherState5)toggleTeacher();
  if(mode8==='type')ratio=byType8();
  mode8=b.dataset.layout8||'manual';
  if(b.dataset.ratio8)ratio=+b.dataset.ratio8;
  setPref('mode8',mode8);setPref('ratio',ratio);sizeLab()
 })
};
$('smart8').onclick=window.layoutMenu8;
$('how8').onclick=()=>openDialog('课堂操作与快捷键','<div class="help8">'+[
 ['空格','暂停或继续播放'],['← / →','上一题或下一题，教师模式下切换板书'],['Alt + ← / →','上一段或下一段板书'],['Shift + ← / →','逐帧观察实验'],['双击实验 / 板书','放大实验或展开完整笔记'],['拖动分隔条','自由调整布局，双击恢复'],['Esc','收起工具或退出专注模式']
].map(([k,s])=>'<div><b>'+k+'</b><span>'+s+'</span></div>').join('')+'</div>','<button class="primary" onclick="this.closest(\'dialog\').close()">知道了</button>','learn5');
