// 板书只随讲解段落切换。文字与公式一次排版，逐字只改变不透明度。
const boardMode=$('boardMode');
const priorMode=getPref('boardMode','quick');
boardMode.value=['quick','all','instant'].includes(priorMode)?priorMode:'quick';
const writeRateButton=$('writeRateButton'),writeRatePanel=$('writeRatePanel'),writeRate=$('writeRate');
const writeSample=$('writeSample'),sampleText=$('writeSampleText');
const savedWriteRate=Number(getPref('writeRate',1));
writeRate.value=Number.isFinite(savedWriteRate)&&savedWriteRate>=+writeRate.min&&savedWriteRate<=+writeRate.max?savedWriteRate:1;
let sampleTimer,writing=null;
function displayWriteRate(){
 const speed=writeRate.valueAsNumber,text=speed+'×';
 writeRateButton.hidden=boardMode.value!=='quick';
 writeRateButton.setAttribute('aria-label','书写速度 '+text+'，点击调整');
 $('writeRateShort').textContent=$('writeRateValue').textContent=text;
 writeRate.setAttribute('aria-valuetext',speed+' 倍');
 writeRate.style.setProperty('--filled',100*(speed-writeRate.min)/(writeRate.max-writeRate.min)+'%');
 for(const b of writeRatePanel.querySelectorAll('[data-write-rate]'))press(b,+b.dataset.writeRate===speed);
}
function chalkAnimations(el){
 const strokes=el.getAnimations({subtree:true}).filter(a=>a.animationName==='inkIn');
 for(const stroke of strokes)stroke.playbackRate=writeRate.valueAsNumber;
 return strokes
}
function previewWriting(){
 clearTimeout(sampleTimer);
 if(writeRatePanel.hidden)return;
 const list=Array.from('加速度与合外力的方向相同。');
 sampleText.innerHTML=makeWords(list,clamp(list.length*76,1200,2550));
 if(!reduceMotion.matches)chalkAnimations(sampleText)
}
function saveWriteRate(){
 displayWriteRate();
 if(!setPref('writeRate',writeRate.valueAsNumber))$('writeRateHelp').textContent='浏览器未允许保存，当前设置仅本次生效。';
 if(writing)for(const {animation} of writing.strokes)animation.playbackRate=writeRate.valueAsNumber;
 clearTimeout(sampleTimer);
 sampleTimer=setTimeout(previewWriting,90)
}
function positionTimingPanel(button,panel,close){
 if(panel.hidden)return;
 const r=button.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
 if(!r.width||r.top>=innerHeight||r.bottom<=0){close();return}
 const top=r.top>=h+16?r.top-h-8:r.bottom+8;
 panel.style.left=Math.round(clamp(r.right-w,8,innerWidth-w-8))+'px';
 panel.style.top=Math.round(clamp(top,8,innerHeight-h-8))+'px'
}
function positionWriteRate(){positionTimingPanel(writeRateButton,writeRatePanel,closeWriteRate)}
function closeWriteRate(focus=false){
 if(writeRatePanel.hidden)return;
 clearTimeout(sampleTimer);
 writeRatePanel.hidden=true;
 writeRateButton.setAttribute('aria-expanded','false');
 if(focus)writeRateButton.focus({preventScroll:true})
}
writeRateButton.onclick=()=>{
 if(!writeRatePanel.hidden){closeWriteRate(true);return}
 closeDwellPanel();
 labPop.hidden=true;
 writeRatePanel.hidden=false;
 writeRateButton.setAttribute('aria-expanded','true');
 previewWriting();positionWriteRate();writeRate.focus({preventScroll:true})
};
writeRate.oninput=saveWriteRate;
writeRate.onchange=()=>{
 if($('writeRateShort').textContent!==writeRate.valueAsNumber+'×')saveWriteRate();
 previewWriting()
};
writeRatePanel.querySelector('.ratePresets').onclick=e=>{
 const preset=e.target.closest('[data-write-rate]');
 if(!preset)return;
 writeRate.value=preset.dataset.writeRate;
 saveWriteRate();previewWriting()
};
$('writeRateClose').onclick=()=>closeWriteRate(true);
writeSample.onclick=previewWriting;
function updateWritingMotion(){
 writeSample.hidden=reduceMotion.matches;
 if(reduceMotion.matches)finishWriting();
 $('writeRateHelp').textContent=reduceMotion.matches?'系统已启用减少动态效果，板书会整段显示。':'笔速独立保存。时间不足时，本段会自动加快书写。'
}
updateWritingMotion();
reduceMotion.addEventListener('change',updateWritingMotion);
function dismissWriteRate(e){
 if(!writeRatePanel.hidden&&!writeRatePanel.contains(e.target)&&!writeRateButton.contains(e.target))closeWriteRate()
}
document.addEventListener('pointerdown',dismissWriteRate,true);
document.addEventListener('focusin',dismissWriteRate);
document.addEventListener('keydown',e=>{
 if(writeRatePanel.hidden)return;
 if(e.key==='Escape'||(e.key==='Enter'&&e.target===writeRate)){
  e.preventDefault();e.stopPropagation();closeWriteRate(true)
 }else if(writeRatePanel.contains(e.target))e.stopPropagation()
},true);
window.addEventListener('resize',positionWriteRate);
lab.addEventListener('scroll',positionWriteRate,{passive:true});
new ResizeObserver(positionWriteRate).observe(writeRatePanel);
displayWriteRate();
let boardMetrics='',boardHeight=0,lit=false,readAhead=false,arriving=false;
function inkDuration(list,j){
 // Reserve the formula fade even for a fast replay of a short explanation.
 const [start,math]=timeline[j];
 return Math.round(Math.min(clamp(list.length*76,1200,2550),(math-start)*500-285))
}
function makeWords(list,duration){
 const out=list.map((ch,i)=>'<span style="--delay:'+Math.round(i*duration/list.length)+'ms">'+studyEsc(ch)+'</span>');
 return out.join('')
}
function buildBoard(){
 finishWriting();
 boardMetrics='';readAhead=lit=false;
 chalkView.classList.remove('beyond','trim5');
 $('chalk').innerHTML=rows.map(([k,title,body,eq],j)=>{
  const math=chalkFormula(year,n,k,eq==='*'?null:eq);
  const list=Array.from(body),duration=inkDuration(list,j);
  return '<button data-line="'+j+'" class="step" style="--ink-end:'+duration+'ms" hidden title="'+clockText(timeline[j][0])+'　'+studyEsc(title)+'，点击回听">'+
   '<b>'+ (roman[j]||j+1)+'　'+studyEsc(title)+'</b><span class="words">'+makeWords(list,duration)+'</span><span class="eqn">'+math+'</span></button>'
 }).join('');
 blocks=[...$('chalk').children].map(el=>({el,words:el.querySelector('.words'),eq:el.querySelector('.eqn')}));
 initChalk8()
}
function fitEquations(panel){
 if(panel===$('chalk'))return fitBoardMath8(panel);
 const cells=[...panel.querySelectorAll('.ckCell')];
 const units=cells.map(cell=>{
  const math=cell.querySelector('math'),font=parseFloat(getComputedStyle(cell).fontSize);
  if(!font||!math)return 0;
  return (math.getBoundingClientRect().width+(cell.querySelector('.ckComma')?.getBoundingClientRect().width||0))/font+.32
 });
 cells.forEach((cell,i)=>{if(units[i])cell.style.setProperty('--ck-width',units[i].toFixed(2))});
}
function boardSize(){
 if(!blocks.length||!chalkView.clientWidth)return 148;
 const compact=mobileLayout.matches&&lab.classList.contains('duet');
 const key=[chalkView.clientWidth,innerWidth,innerHeight,scale,compact,lab.classList.contains('boardFocus')].join(':');
 if(key!==boardMetrics){
  const panel=$('chalk');
  panel.classList.add('sizing');
  // Collect all widths in one layout pass. No hidden answer is ever painted.
  fitEquations(panel);
  const style=getComputedStyle(chalkView);
  boardHeight=Math.ceil(Math.max(...blocks.map(x=>x.el.getBoundingClientRect().height))+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+4);
  panel.classList.remove('sizing');
  boardMetrics=key;
 }
 if(compact){
  const space=$('labGrid').clientHeight;
  const limit=space-boardHeight-$('boardBar').offsetHeight-22;
  lab.style.setProperty('--duet-bench',Math.max(0,Math.floor(limit))+'px')
 }
 return boardHeight
}
function updateAnswer(){
 const button=$('reveal'),atEnd=line===rows.length-1;
 const hide=!atEnd||(!shownAnswer&&secs<timeline.at(-1)[1]&&!readAhead);
 if(button.hidden!==hide)button.hidden=hide;
 const text=shownAnswer?'参考答案　'+question().answer:'点击查看参考答案';
 if(!hide&&button.textContent!==text)button.textContent=text
}
function presentFormula(){
 const el=blocks[line]?.el;if(!el)return;
 const active=secs>=timeline[line][1];
 el.classList.toggle('spokenMath',active);
 lit=active
}
// The sample uses the browser clock. In a lesson only the shared media clock advances
// these same animations, including their delays, so buffering cannot run ahead of the scene.
function finishWriting(){
 if(!writing)return;
 writing.el.classList.remove('quickInk');
 writing=null
}
function writeQuick(){
 if(boardMode.value!=='quick'||reduceMotion.matches||!running||readAhead)return;
 const [start,math]=timeline[line];
 if(secs>=math)return;
 finishWriting();
 const el=blocks[line].el;
 if(!detached&&el.offsetHeight>chalkView.clientHeight-8)scrollChalk();
 el.classList.add('quickInk');
 const strokes=chalkAnimations(el).map(animation=>{
  const {delay,endTime}=animation.effect.getComputedTiming();
  animation.pause();animation.currentTime=0;
  return {animation,delay,endTime}
 });
 if(!strokes.length){el.classList.remove('quickInk');return}
 const total=Math.max(...strokes.map(s=>s.endTime));
 writing={el,strokes,total,ink:0,at:start};
 advanceWriting()
}
function advanceWriting(){
 const w=writing;
 if(!w)return;
 const [,math,end]=timeline[line],speed=+$('speed').value;
 // Leave time to read the whole line even when the formula cue is near its end.
 // Durations on the media timeline are seconds; CSS animations use milliseconds.
 const deadline=Math.min(math-.12*speed,end-1.55*speed);
 if(secs>=deadline){finishWriting();return}
 const delta=secs-w.at;
 if(delta<=0)return;
 const before=w.ink;
 const preferred=delta*1000*writeRate.valueAsNumber/speed;
 const required=(w.total-before)*delta/(deadline-w.at);
 w.ink=before+Math.max(preferred,required);
 w.at=secs;
 if(w.ink>=w.total){finishWriting();return}
 // Only touch strokes crossed in this frame, including any missed on a slow device.
 for(const s of w.strokes)if(s.delay<w.ink&&s.endTime>before)s.animation.currentTime=w.ink
}
function paintBoard(){
 const changed=painted!==line;
 if(changed||arriving)finishWriting();
 else advanceWriting();
 if(changed){
  const animate=painted>=0&&line===painted+1&&!arriving;
  painted=line;readAhead=arriving&&!running;
  syncDwellStep();
  $('miniPrev').disabled=line===0;$('miniNext').disabled=line===rows.length-1;
  for(let j=0;j<blocks.length;j++){
   const el=blocks[j].el;
   const hide=j>line&&!fullChalk8();
   if(el.hidden!==hide)el.hidden=hide;
   el.classList.remove('quickInk','spokenMath');
   el.classList.toggle('active',j===line);
   if(j===line)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
  }
  $('cue').innerHTML='<b>'+pad(line+1)+'</b><span>'+studyEsc(rows[line][1])+'</span>';
  $('cue').setAttribute('aria-label','重听 '+rows[line][1]);
  $('compactStep').textContent=pad(line+1)+' / '+pad(rows.length);
  $('compactStep').setAttribute('aria-label','重听第 '+(line+1)+' 段，共 '+rows.length+' 段');
  highlightLesson();
  if(animate)writeQuick();
  presentFormula();updateAnswer();
  if(firstChalk8){firstChalk8=false;scrollChalk(true)}
  else if(!detached)scrollChalk();
 }else if(lit!==(secs>=timeline[line][1])||arriving){
  if(arriving)readAhead=!running;
  presentFormula();updateAnswer();
  if(lit&&!detached&&blocks[line].el.offsetHeight>chalkView.clientHeight-8)scrollChalk()
 }
}
function scrollChalk(force=false){
 if(line<0||!blocks[line]||(!force&&detached)||!chalkView.clientHeight)return;
 placeChalk8()
}
function attach(move=true){
 detached=!followChalk8;
 $('follow').hidden=!detached;
 if(move)scrollChalk(true)
}
function detach(){
 if(chalkView.scrollHeight<=chalkView.clientHeight+2||line<0)return;
 chalkView.classList.remove('beyond','trim5');
 detached=true;$('follow').hidden=false
}
function canScrollBoard(dir){
 return dir<0?chalkView.scrollTop>0:dir>0&&chalkView.scrollTop+chalkView.clientHeight<chalkView.scrollHeight-1
}
chalkView.addEventListener('wheel',e=>{if(canScrollBoard(e.deltaY))detach()},{passive:true});
let touchY;
chalkView.addEventListener('touchstart',e=>{touchY=e.touches[0]?.clientY},{passive:true});
chalkView.addEventListener('touchmove',e=>{const d=touchY-e.touches[0]?.clientY;if(Math.abs(d)>4&&canScrollBoard(d))detach()},{passive:true});
chalkView.addEventListener('pointerdown',e=>{if(e.clientX>chalkView.getBoundingClientRect().right-11)detach()});
chalkView.addEventListener('scroll',()=>{
 if(detached&&followChalk8&&(line===rows.length-1||!fullChalk8())&&chalkView.scrollTop+chalkView.clientHeight>=chalkView.scrollHeight-4)attach(false)
},{passive:true});
listen('follow',()=>attach());
listen('allNotes',()=>showScript(true));listen('compactStep',()=>jumpTo(line,true));
listen('miniPlay',togglePlay);listen('focusOrig',()=>read(n));
function expandBoard(){
 const big=lab.classList.toggle('boardFocus'),el=$('expandBoard');
 el.innerHTML=ic(big?'shrink':'full');
 el.title=big?'恢复题目与板书':'放大板书，查看全题笔记';
 el.setAttribute('aria-label',el.title);press(el,big);
 for(const [j,block] of blocks.entries())block.el.hidden=j>line&&!fullChalk8();
 window.applyLayout8?.();
 sizeLab();attach();pointStep();
 if(mobileLayout.matches&&!lab.classList.contains('duet')){
  const r=$('lesson').getBoundingClientRect();lab.scrollTop+=r.top-$('labHead').getBoundingClientRect().bottom-3
 }
}
listen('expandBoard',expandBoard);
boardMode.onchange=()=>{
 closeWriteRate();displayWriteRate();
 setPref('boardMode',boardMode.value);
 attach(false);painted=-1;paintBoard();
 if(boardMode.value==='quick'){
  if(secs-timeline[line][0]<.22)writeQuick();
  note('逐字书写 · 暂停可立即看完整段')
 }
 else if(boardMode.value==='all')note('已展开整题板书，滚动可自由阅读，点击任一段可回听');
 else note('每段开始时，文字和公式一起显示')
};
const boardObserver=new ResizeObserver(()=>{
 if(!lab.hidden&&line>=0&&!detached)scrollChalk()
});
boardObserver.observe(chalkView);
