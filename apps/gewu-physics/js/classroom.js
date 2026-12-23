let activeKey='',line=-1,rows=[],timeline=[],detached=false,painted=-1,activeCue=null,blocks=[],prevCap=-1,prevTick=0,blobURL=null;
const clockText=s=>stamp(Math.max(0,Math.floor(s)));
const lessonCue=()=>activeCue||{row:0,sub:0,count:1,f:0,title:''};
let localVoice=null,audioFailed=false,audioWaiting=0;
const splitAudio=!!document.querySelector('meta[name="gewu-split"]');
function bookmarkTime(id,time,save=false){
 return localVoice?.mapTime(id,time,save)??time
}
const roman=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十'];
function listen(id,fn){$(id).onclick=fn}
function groupStart(k){return rows.findIndex(a=>a[0]===k)}
function rowAt(t){return Math.max(0,timeline.findLastIndex(a=>a[0]<=t))}
function stepAt(){return rows[rowAt(secs)]?.[0]??0}
function applyPreset(){
 if(!md||manual)return;
 const val=lessonValue4(year+'_'+n,current,line,activeCue?.f??0);
 if(+slider.value!==val)slider.value=val
}
function restore(){
 manual=false;sceneReset();viewButton();applyPreset();render()
}
function clearAudio(){
 track.pause();
 if(blobURL?.startsWith('blob:'))URL.revokeObjectURL(blobURL);
 blobURL=null;audioWaiting=0;
 track.removeAttribute('src');track.load()
}
function captionFallback(){
 if(audioFailed||lab.hidden||!rows?.length)return;
 ++playId;clearAudio();audioFailed=true;
 showCaption=true;last=performance.now();
 player();localVoice?.refresh();
 if($('caption8'))$('caption8').checked=true;
 note('录音无法播放，已切换为字幕讲解。点击声音按钮可重试。')
}
track.addEventListener('error',()=>{if(blobURL&&track.error)captionFallback()});
function setAudio(){
 if(audioFailed)showCaption=getPref('cc',true);
 audioFailed=false;
 const id=year+'_'+n;
 try{
  const custom=localVoice?.recording(id);
  if(custom)blobURL=URL.createObjectURL(custom);
  else if(splitAudio)blobURL=(question().voice?'audio/':'audio-rc11/')+id+'.mp3';
  else{
   const node=$((question().voice?'audio_':'teacher_')+id);
   if(!node?.textContent)return captionFallback();
   const binary=atob(node.textContent.trim()),bytes=new Uint8Array(binary.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
   blobURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
  }
  track.src=blobURL;track.muted=!voice;
  track.playbackRate=Math.max(.25,+$('speed').value);track.load()
 }catch{captionFallback()}
}
function launch(j,reset=false){
 if(!question(j))return;
 closeClassTools();
 closeWriteRate();closeDwellPanel();clearDwell();
 scrubbing=null;$('scrubHint').hidden=true;
 if(popup.open)popup.close();
 remember();playId++;cancelAnimationFrame(frame);clearAudio();inkClear();
 if(lab.hidden){lift(j);if(!flight)$('desk').hidden=true;lab.hidden=false}
 n=j;pg=pages().findIndex(g=>g.includes(j));
 activeKey=year+'.'+n;const q=question();md=models[year+'_'+n];steps=q.steps;rows=q.lines;timeline=q.sync.t;
 begins=q.sync.b;subtitles=q.sync.s;length=q.sync.seconds;
 if(reset)setPref('where.'+year+'.'+n,0);
 const saved=reset?0:bookmarkTime(activeKey,getPref('where.'+activeKey,0));
 secs=(saved>0&&saved<length)?timeline[rowAt(saved)][0]:0;
 prepareLesson();
 current=line=painted=prevCap=-1;held=running=manual=detached=shownAnswer=false;activeCue=null;
 lab.scrollTop=0;labPop.hidden=true;
 $('qid').textContent=year+' 广东卷 · 第 '+n+' 题';
 $('topic').textContent=q.title;$('score').textContent=kind(n)+' · '+score(n)+' 分';
 $('abstract').textContent=q.summary;$('compactTitle').innerHTML=ic('zoom')+studyEsc(pad(n)+'  '+q.title);
 $('parts').innerHTML=steps.map((s,k)=>`<button data-step="${k}" title="${clockText(begins[k])}　${studyEsc(s[1])}">
   <b>${pad(k+1)}</b><span>${studyEsc(s[0])}</span><span class="explain">${studyEsc(s[1].split(/[，。；]/)[0])}</span><small>跳转</small></button>`).join('');
 $('marks').innerHTML=timeline.slice(1).map((a,i)=>`<i class="${rows[i][0]!==rows[i+1][0]?'chapter':''}" style="left:${100*a[0]/length}%"></i>`).join('');
 $('prior').disabled=n===1;$('later').disabled=n===entries().length;
 $('flags').innerHTML=(mag()?'<button data-flag="force">受力</button>':'')+'<button data-flag="guide">辅助线</button><button data-flag="labels">标注</button><button data-flag="magnify">放大镜</button>';
 slider.min=md.min;slider.max=md.max;slider.step=md.step;slider.value=md.def;
 $('variable').textContent=md.name;
 flags.labels=flags.guide=flags.force=true;flags.magnify=false;
 lab.querySelectorAll('[data-flag]').forEach(updateFlag);
 sceneReset();viewButton();learnVisit(year,n);activateIcons();
 $('questionScroll').scrollTop=0;$('chalkView').scrollTop=0;$('follow').hidden=true;$('reveal').hidden=true;
 buildBoard();styleLesson();prepareRoom8();setAudio();sizeLab();syncQueueNav();
 if(!startLearning())return;
 if(+$('speed').value<.25)note('当前为 0.1 倍静音观察，切换至 0.25 倍及以上可听讲解');
 else if(secs>0)note('接上次讲到的「'+rows[line][1]+'」继续，点重置可从头听')
}
function stepButtons(){
 Array.from($('parts').children).forEach((b,j)=>{
  b.classList.toggle('current',j===current);b.setAttribute('aria-current',j===current?'step':'false');
  b.lastElementChild.textContent=j===current?(dwell?'看板书':running?'讲解中':'当前'):j<current?'回看':'跳转'
 });
}
function pointStep(){
 const panel=$('questionScroll'),button=$('parts').children[current];if(!button)return;
 let r=button.getBoundingClientRect(),b=panel.getBoundingClientRect();
 if(r.height<1)return;
 if(current===0&&r.bottom-b.top+panel.scrollTop<=panel.clientHeight)panel.scrollTop=0;
 else if(r.top<b.top||r.bottom>b.bottom-2)panel.scrollTop+=r.top-b.top-panel.clientHeight*.5+r.height*.5;
 softenPaperEdges()
}
function softenPaperEdges(){
 const panel=$('questionScroll');
 panel.style.setProperty('--paper-top',Math.min(15,panel.scrollTop)+'px');
 panel.style.setProperty('--paper-bottom',Math.max(0,Math.min(13,panel.scrollHeight-panel.scrollTop-panel.clientHeight))+'px')
}
$('questionScroll').addEventListener('scroll',softenPaperEdges,{passive:true});
new ResizeObserver(()=>{if(!lab.hidden)softenPaperEdges()}).observe($('questionScroll'));
function render(){
 if(lab.hidden||!md||!rows.length)return;
 const r=rowAt(secs),k=rows[r][0],tim=timeline[r],was=line;
 if(k!==current){
  current=k;stepButtons();pointStep()
 }
 line=r;
 const sub=r-groupStart(k);
 activeCue={row:r,sub,count:rows.filter(a=>a[0]===k).length,f:clamp((secs-tim[0])/(tim[2]-tim[0]),0,1),title:rows[r][1]};
 const groupF=clamp((secs-begins[k])/(begins[k+1]-begins[k]),0,.99999);
 if(manual&&running){haltPlay();return}

 if($('followScene').hidden===manual)$('followScene').hidden=!manual;
 applyPreset();updateControl4(was);
 const through=(groupF*100).toFixed(1)+'%';
 if($('parts').style.getPropertyValue('--through')!==through)$('parts').style.setProperty('--through',through);
 const displayValue=String(+Number(slider.value).toFixed(mag()?3:5))+(md.unit?' '+md.unit:'');
 if($('val').textContent!==displayValue||was!==line){
  $('val').textContent=displayValue;
  slider.style.setProperty('--position',100*(+slider.value-md.min)/(md.max-md.min)+'%')
 }
 const resetHint=manual?'恢复原题演示':'重置视角与参数';
 if($('restore').title!==resetHint)$('restore').title=resetHint;
 scene(md,groupF,+slider.value,k);
 window.sceneSync8?.(was);
 paintBoard();
 const idx=Math.max(0,subtitles.findLastIndex(a=>a[0]<=secs));
 if(prevCap!==idx){
  $('caption').textContent=subtitles[idx][1];prevCap=idx;
 }
 const pc=100*secs/length;
 seek.value=Math.floor(100*pc);seek.style.setProperty('--position',pc+'%');
 const time=clockText(secs)+' / '+clockText(length);
 if($('time').textContent!==time||was!==line){
  $('time').textContent=time;
  showEstimate();
  seek.setAttribute('aria-valuetext',time+'，'+rows[line][1])
 }
 if(was!==line)roomLine8();
 if(!scrubbing&&(was!==line||Math.abs(secs-prevTick)>4)){prevTick=secs;remember()}
}
function player(){
 if(dwell)dwellControls();
 $('play').innerHTML=ic(running?'pause':'play');$('play').title=dwell?$('dwellPause').title:running?'暂停讲解':secs>=length?'重播':'继续讲解';$('play').setAttribute('aria-label',$('play').title);
 $('miniPlay').innerHTML=ic(running?'pause':'play');$('miniPlay').title=$('play').title;$('miniPlay').setAttribute('aria-label',$('play').title);
 const audible=voice&&!!blobURL&&+$('speed').value>=.25;
 $('audio').innerHTML=ic(audible?'sound':'muted');$('audio').classList.toggle('off',!audible);$('audio').title=(audible?'静音':'开启声音')+' · '+voiceLabel();$('audio').setAttribute('aria-pressed',String(audible));
 if(audioFailed)$('audio').title='重试播放录音';
 $('audio').setAttribute('aria-label',$('audio').title);
 press($('hold'),hold);press($('repeat'),loopStep);press($('cc'),showCaption);
 $('captionRow').hidden=!showCaption;$('cc').classList.toggle('off',!showCaption);
 stepButtons();showEstimate();playerState8()
}
function progress(s){
 const resumeAudio=dwell&&running;
 clearDwell();
 held=false;secs=clamp(s,0,length);attach(false);
 if(blobURL&&!scrubbing)track.currentTime=secs;
 if(resumeAudio&&blobURL&&!scrubbing&&+$('speed').value>=.25)playLessonAudio(++playId);
 last=performance.now();
 arriving=true;
 try{render()}finally{arriving=false}
 if(!scrubbing)player();
 scrollChalk()
}
function remember(){
 if(lab.hidden||!md||line<0||!length)return;
 setPref('where.'+activeKey,secs>=length-2?0:bookmarkTime(activeKey,secs,true))
 if(secs<length-2)setPref('lastLesson5',[...activeKey.split('.').map(Number),line]);
 else if(getPref('lastLesson5',[])?.slice?.(0,2).join('.')===activeKey)setPref('lastLesson5',null);
}
function haltPlay(){
 freezeDwell();
 playId++;running=false;cancelAnimationFrame(frame);track.pause();
 finishWriting();
 player();render();remember()
}
function stopAfterStep(){return hold||loopStep||stepSeconds()>0||needsStop(line+1)}
// The media element keeps playing during a long main-thread task. Schedule silence
// on the audio thread as a backstop; the lesson clock still owns all transitions.
let audioClock,stepGain,quietAt=Infinity;
function guardStepAudio(){
 if(!stepGain)return;
 const now=audioClock.currentTime;
 const limit=running&&!dwell&&!track.paused&&!track.seeking&&track.readyState>=2&&
  line>=0&&line+1<rows.length&&stopAfterStep();
 const left=limit?(timeline[line+1][0]-track.currentTime)/track.playbackRate:Infinity;
 const at=now+left;
 if(quietAt===at||Math.abs(at-quietAt)<.008)return;
 quietAt=at;
 stepGain.cancelScheduledValues(now);
 stepGain.setValueAtTime(left>0?1:0,now);
 if(left>0&&limit)stepGain.setValueAtTime(0,at)
}
function enableStepGuard(){
 if((splitAudio&&location.protocol==='file:')||!window.AudioContext||!blobURL?.startsWith('blob:'))return;
 // Leave the native audio path intact when Web Audio is unavailable or blocked.
 try{
  audioClock??=new AudioContext();
  if(audioClock.state!=='running'){
   audioClock.resume().then(()=>{if(audioClock.state==='running'&&running)enableStepGuard()}).catch(()=>{});
   return
  }
  if(!stepGain){
   const gate=audioClock.createGain();
   gate.connect(audioClock.destination);
   audioClock.createMediaElementSource(track).connect(gate);
   stepGain=gate.gain
  }
  guardStepAudio()
 }catch{/* The normal media clock also checks the stop at each frame. */}
}
for(const type of ['playing','waiting','pause','seeking','seeked','ratechange'])track.addEventListener(type,guardStepAudio);
function playLessonAudio(id){
 audioWaiting=0;
 if(Math.abs(track.currentTime-secs)>.045)track.currentTime=secs;
 enableStepGuard();
 track.play().catch(error=>{
  if(playId!==id||!running||dwell||!blobURL)return;
  if(error.name==='NotAllowedError'){haltPlay();note('点击播放，继续听讲');return}
  captionFallback()
 })
}
function startPlay(){
 if(running)return;
 if(lab.classList.contains('awaiting5')){resumeChallenge();return}
 if(held&&!loopStep&&interceptStep(line+1))return;
 if(manual)restore();
 if(dwell){
  running=true;dwell.since=performance.now();player();
  cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);return
 }
 const id=++playId;
 const newSegment=held||secs>=length-.03;
 if(held)progress(loopStep?timeline[line][0]:timeline[line+1]?.[0]??length);
 held=false;
 if(secs>=length-.03)progress(0);
 if(newSegment){readAhead=false;presentFormula();updateAnswer()}
 running=true;track.muted=!voice;track.playbackRate=Math.max(.25,+$('speed').value);
 if(blobURL&&+$('speed').value>=.25)playLessonAudio(id);
 last=performance.now();player();render();if(newSegment)writeQuick();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
}
function togglePlay(){if(running)haltPlay();else startPlay()}
function tick(now){
 if(!running||lab.hidden)return;
 if(dwell){
  if(paintDwell())frame=requestAnimationFrame(tick);
  else leaveDwell();
  return
 }
 const dt=(now-last)/1000,end=timeline[line+1]?.[0]??length;
 if(dt>=.026||end-secs<.2){
  last=now;
  const media=blobURL&&+$('speed').value>=.25;
  if(media&&!track.ended&&(track.seeking||track.readyState<2||track.currentTime<=secs)){
   if(!audioWaiting)audioWaiting=now;
   else if(now-audioWaiting>6000)captionFallback()
  }else audioWaiting=0;
  // A seek can round a 24 kHz sample boundary down by a fraction of a microsecond.
  // Only progress() or launch() can move backwards, never a stale playback frame.
  const time=media?(track.seeking?secs:track.ended?length:Math.max(secs,track.currentTime)):secs+dt*(+$('speed').value);
  // Only the bundled teacher tracks have a verified silent tail at each step.
  const margin=media&&question().teacherSha256&&!question().voice&&end<length ? .10 : .004;
  if(stopAfterStep()&&(time>=end-margin||time>=length-.018)){
   if(!hold&&stepSeconds()>0){
    beginDwell(end)
   }else if(loopStep){
    progress(timeline[line][0]);writeQuick();
    if(track.paused&&+$('speed').value>=.25&&blobURL)playLessonAudio(++playId)
   }else if(!hold&&interceptStep(line+1)){return}
   else if(end<length){
    track.pause();progress(end-.015);held=true;haltPlay();return
   }else{finishLesson();return}
  }else if(time>=length-.018){finishLesson();return}
  else if(time!==secs){secs=time;render();if(media)guardStepAudio()}
 }
 if(running)frame=requestAnimationFrame(tick)
}
function finishLesson(){secs=length;haltPlay();learnVisit(year,n,true);updateAnswer();if(!detached)chalkView.scrollTop=chalkView.scrollHeight;lessonRecap()}
function jumpTo(r,play=false){
 if(r<0||r>=rows.length)return;
 releaseChallenge(r);
 if(manual)restore();
 attach(false);shownAnswer=false;painted=-1;
 progress(timeline[r][0]);
 if(play){
  readAhead=false;presentFormula();updateAnswer();
  if(!running)startPlay()
 }
 if(running)writeQuick();
 pointStep()
}
function jump(k){if(k>=0&&k<steps.length)jumpTo(groupStart(k))}
function singleFrame(dir){if(running)haltPlay();progress(secs+dir/30)}
function back(){
 leaveRoom8();
 closeClassTools(true);
 closeWriteRate();closeDwellPanel();clearDwell();
 scrubbing=null;
 haltPlay();endFlight();inkClear();clearAudio();track.load();lab.hidden=true;$('desk').hidden=false;
 desk(0);if(!reduceMotion.matches)book.animate([{scale:1.06,opacity:0},{scale:1,opacity:1}],{duration:350,easing:'ease-out'})
}
function voiceLabel(){return audioFailed?'字幕讲解':question().voice||'AI 教师男声'}
function showScript(showNotes=false){
 if(running)haltPlay();
 const body=rows.map(([k,title,body,formula,speech],j)=>`<button class="transLine ${j===line?'at':''}" data-readline="${j}"><time>${clockText(timeline[j][0])}</time><span class="transText"><b>${studyEsc(title)}</b><span class="spoken">${studyEsc(speech)}</span><span class="boardLine">${studyEsc(body)}${chalkFormula(year,n,k,formula==="*"?null:formula)}</span></span></button>`).join('');
 openDialog(question().title+' · 课堂讲稿',body,'<small>'+voiceLabel()+'</small><button id="outline">看完整板书</button><button id="plainClose" class="primary">返回课堂</button>','transcript');
 popup.querySelectorAll('[data-readline]').forEach(b=>b.onclick=()=>{popup.close();jumpTo(+b.dataset.readline,true)});
 $('outline').onclick=()=>{
  const full=popup.classList.toggle('showNotes');$('outline').textContent=full?'看课堂讲稿':'看完整板书';
  $('modalTitle').firstChild.textContent=question().title+(full?' · 完整板书':' · 课堂讲稿');
  if(full)fitEquations(popup);
  popup.querySelector('.transLine.at')?.scrollIntoView({block:'center'})
 };
 if(showNotes)$('outline').click();
 $('plainClose').onclick=()=>popup.close();const sel=popup.querySelector('.transLine.at');
 if(sel)sel.scrollIntoView({block:'center'})
}
listen('compactTitle',()=>read(n));listen('miniPrev',()=>jumpTo(line-1));listen('miniNext',()=>jumpTo(line+1));
listen('script',()=>showScript(false));listen('play',togglePlay);listen('back',back);listen('brandBack',back);
listen('prior',()=>moveQueue(-1));listen('later',()=>moveQueue(1));
listen('pick',()=>{if(running)haltPlay();returnStudyHub()});
listen('viewOrig',()=>read(n));listen('forecast',()=>askCurrent());listen('tools',()=>sceneTools());
listen('bookmark',()=>{let b=learnFav(year,n,!learnFav(year,n));activateIcons();note(b?'已收藏此题':'已取消收藏')});
listen('master',()=>{let ok=!studyData(year,n).ok;setStudyMaster(year,n,ok);activateIcons();note(ok?'已标记掌握':'已加入复习列表')});
listen('ink',()=>{if(running)haltPlay();inkToggle()});document.addEventListener('inkchange',e=>press($('ink'),e.detail));
listen('reset',()=>launch(n,true));listen('restore',restore);listen('followScene',()=>{restore();startPlay()});
listen('minus',()=>singleFrame(-1));listen('plus',()=>singleFrame(1));
listen('cue',()=>jumpTo(line,true));
function replay(){
 let i=prevCap;
 if(i>0&&secs-subtitles[i][0]<.5)i--;
 attach();if(manual)restore();progress(subtitles[Math.max(0,i)][0]);startPlay()
}
listen('replayLine',replay);
listen('audio',()=>{
 if(audioFailed){
  voice=true;setAudio();
  if(blobURL){
   track.currentTime=secs;
   if(running&&!dwell&&+$('speed').value>=.25)playLessonAudio(++playId)
  }
 }else voice=!voice;
 track.muted=!voice;player();setPref('voice',voice);
 if(+$('speed').value<.25)note('0.1 倍速为静音观察，选择 0.25 倍及以上可听讲解')
});
listen('repeat',()=>{loopStep=!loopStep;hold=false;player();note(loopStep?'循环当前推导':'已关闭循环')});
listen('hold',()=>{
 hold=!hold;loopStep=false;
 if(hold&&dwell){
  clearDwell();
  if(line===rows.length-1)finishLesson();
  else{held=true;haltPlay()}
 }
 player();note(hold?'每步讲完后暂停，点播放继续':stepSeconds()?'已恢复定时停留':'连续播放')
});
listen('cc',()=>{showCaption=!showCaption;setPref('cc',showCaption);player();render()});
listen('face',changeView4);
listen('reveal',()=>{shownAnswer=!shownAnswer;updateAnswer();attach()});
listen('labFull',()=>$('full').click());
$('speed').onchange=()=>{
 const speed=+$('speed').value;
 setPref('speed',$('speed').value);
 // Switch between audio and the silent slow-motion clock without interrupting handwriting.
 if(speed<.25){
  playId++;track.pause();note('0.1 倍速用于静音观察')
 }else{
  track.playbackRate=speed;
  if(running&&!dwell&&track.paused&&blobURL)playLessonAudio(++playId)
 }
 last=performance.now();advanceWriting();player()
};
// Scrub the simulation and typeset board without starting dozens of audio seeks.
let scrubbing=null;
seek.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||scrubbing)return;
 scrubbing={id:e.pointerId,resume:running,initial:secs};
 if(running)haltPlay();
 seek.setPointerCapture(e.pointerId)
};
function finishScrub(e){
 if(!scrubbing||e.pointerId!==scrubbing.id)return;
 const job=scrubbing;scrubbing=null;
 $('scrubHint').hidden=true;
 if(e.type==='pointercancel')progress(job.initial);
 else if(blobURL)track.currentTime=secs;
 if(job.resume&&secs<length-.03){
  readAhead=false;presentFormula();updateAnswer();startPlay()
 }else player();
 remember()
}
seek.onpointercancel=seek.onpointerup=seek.onlostpointercapture=finishScrub;
seek.oninput=()=>{const time=+seek.value*length/10000;releaseChallenge(rowAt(time));if(manual)restore();progress(time)};
seek.onkeydown=e=>{
 const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
 if(!d)return;
 e.preventDefault();e.stopPropagation();
 if(e.altKey)jumpTo(line+d);
 else{if(manual)restore();progress(secs+d*(e.shiftKey?1:5))}
};
const showSeek=e=>{
 const box=seek.getBoundingClientRect(),pct=clamp((e.clientX-box.left)/box.width,0,1),at=pct*length;
 const hint=$('scrubHint'),text=clockText(at)+' · '+rows[rowAt(at)][1];
 if(hint.textContent!==text)hint.textContent=text;
 hint.hidden=false;
 const edge=hint.offsetWidth*.5+3;
 hint.style.left=clamp(pct*box.width,edge,box.width-edge)+'px'
};
seek.onpointermove=showSeek;seek.onpointerleave=()=>{if(!scrubbing)$('scrubHint').hidden=true};
slider.oninput=()=>{if(!manual)note('已暂停讲解，调参后可点「跟随讲解」返回原题');manual=true;render()};
lab.addEventListener('click',e=>{
 let b=e.target.closest('[data-step],[data-line],[data-flag]');if(!b)return;
 if(b.dataset.flag){flags[b.dataset.flag]=!flags[b.dataset.flag];updateFlag(b);render()}
 else if(b.hasAttribute('data-line'))jumpTo(+b.dataset.line,true);
 else jump(+b.dataset.step)
});
popup.addEventListener('close',()=>{if(!lab.hidden)activateIcons()});
window.addEventListener('pagehide',remember);
document.addEventListener('keydown',e=>{
 if(lab.hidden||scrubbing||popup.open||e.defaultPrevented||e.target.matches('input,select,textarea')||$('ink').classList.contains('active'))return;
 if(!labPop.hidden&&e.key==='Escape'){labPop.hidden=true;return}
 if(e.key==='Escape'){
  if(escapeRoom8())return;
  if(document.fullscreenElement)return;
  let drawer=$('world').querySelector('.s2panel [data-act="close"]');
  if(drawer)drawer.click();else if(lab.classList.contains('boardFocus'))expandBoard();else back()
 }
 if(e.key===' '&&!e.target.matches('button')){e.preventDefault();togglePlay()}
 if(e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();let d=e.key==='ArrowLeft'?-1:1;
  if(e.shiftKey)singleFrame(d);
  else if(e.altKey||e.target.closest('#board'))jumpTo(line+d);
  else if(!e.repeat)moveQueue(d)
 }
});
