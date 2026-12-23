Object.assign(icons,{
 dots8:'<g stroke="none" fill="currentColor"><circle cx="4" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="20" cy="12" r="1.8"/></g>',
 gear8:'<circle cx="12" cy="12" r="3.2"/><path d="M9.7 3l.5-1h3.6l.7 2.3 2.1.9 2.2-1.1 2.4 2.7-1.1 2.1.8 2.1 1.6.6v2.6l-2.1.7-.9 2.1.8 2.2-2.4 2.1-2-1-2.2.7-.7 1.5h-3L9.3 20l-2-.8-2.1.9-2.4-2.6 1.1-2.1-.8-2.1-1.6-.7v-3l2.1-.8.8-2-.9-1.9 2.6-2.1 2.1 1.1z" transform="translate(1.2,1.2) scale(.9)"/>',
 zen8:'<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3q2 0 2 2v3m0 8v3q0 2-2 2h-3m-8 0H5q-2 0-2-2v-3"/><circle cx="12" cy="12" r="4"/>',
 shrink:'M9 4v5H4 M15 4v5h5 M15 20v-5h5 M9 20v-5H4',
 loop:'M17 2l4 4-4 4M3 11V9q0-3 3-3h15M7 22l-4-4 4-4m14-1v2q0 3-3 3H3',down:'M5 9l7 7 7-7',
star:'M12 2.8l2.9 6.1 6.7.8-4.9 4.7 1.3 6.8-6-3.3-6 3.3 1.3-6.8-4.9-4.7 6.7-.8z',
type:'M3 19L9 5l6 14M5 14h8m3 4 3-8 3 8m-5-2h4',
layout:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M13 4v16M13 11h8"/>',
sliders:'M4 6h3m4 0h9M4 12h9m4 0h3M4 18h2m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM6 16h4v4H6z',
prevFrame:'M5 5V19M19 5L9 12l10 7z',nextFrame:'M19 5V19M5 5l10 7-10 7z',repeat:'M3 11V9q0-3 3-3h14l-4-4m4 4-4 4M21 13v2q0 3-3 3H4l4 4m-4-4 4-4',hold:'M4 3v18m5-4h11M9 7h10v5H9z',
bulb:'M9 18h6m-5 3h4M9 15C9 13 5 11.8 5 8.5a7 7 0 0 1 14 0C19 12 15 13 15 15z',up:'M5 15l7-7 7 7',board:'M3 4H21V17H3zM8 21l2-4m6 4-2-4M6 12l4-4 3 3 4-4',check:'M4 12l5 5L20 6'
});
document.querySelectorAll('[data-ui]').forEach(el=>{el.innerHTML=ic(el.dataset.ui)+el.innerHTML;el.setAttribute('aria-label',el.title||el.innerText||el.id)});
const lab=$('lab'),slider=$('slider'),seek=$('seek'),board=$('board'),track=$('track'),chalkView=$('chalkView');
let running=false,secs=0,current=-1,length=0,held=false,md,steps=[],begins=[],subtitles=[],frame=0,manual=false,voice=true,showCaption=true,showAll=false,shownAnswer=false,showOriginal=true,hold=false,loopStep=false,playId=0,last=0,linkPoint,selectedLayout=0;
const mag=()=>year===2026&&n===10,isMag=mag;
const stamp=s=>Math.floor(s/60)+':'+pad(Math.floor(s%60));
function getPref(k,d){try{return JSON.parse(localStorage.getItem('gewu3.'+k))??d}catch{return d}}
function setPref(k,v){try{localStorage.setItem('gewu3.'+k,JSON.stringify(v));return true}catch{return false}}
function press(el,on){el.classList.toggle('active',!!on);el.setAttribute('aria-pressed',String(!!on))}
function updateFlag(b){let on=flags[b.dataset.flag];b.classList.toggle('off',!on);b.setAttribute('aria-pressed',String(on))}
function viewButton(){$('face').innerHTML=ic('cube')+(frontView4()?'立体':'正视')}

function activateIcons(){
 press($('bookmark'),learnFav(year,n));
 press($('master'),studyData(year,n).ok);
 $('master').innerHTML=ic('check')+(studyData(year,n).ok?'已掌握':'标记掌握');
}
function forecast(){
 if(running)togglePlay();
 let p=predictFor(year,n),j=p.correct;
 openDialog('先预测，再实验',`<h2>${studyEsc(p.question)}</h2>${p.options.map((v,k)=>`<button data-pick="${k}">${'ABCD'[k]}　${studyEsc(v)}</button>`).join('')}<p id="why"></p>`,'<button id="skipPred">先想一想</button><button id="goPred" class="primary">播放实验</button>','forecast');
 popup.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
  let k=+b.dataset.pick;popup.querySelectorAll('[data-pick]').forEach(a=>{a.classList.toggle('ok',+a.dataset.pick===j);a.classList.toggle('bad',+a.dataset.pick===k&&j!==k)});
  $('why').textContent=(k===j?'预测正确！':'注意观察这个变化。')+p.why
 });
 $('skipPred').onclick=()=>popup.close();$('goPred').onclick=()=>{popup.close();jumpTo(0,true)}
}
const mobileLayout=matchMedia('(max-width:920px),(max-aspect-ratio:10/9)');
let pinned=getPref('pinned',false),split=getPref('split',.47),ratio=getPref('ratio',.53),scale=getPref('font',1);
lab.style.setProperty('--textFactor',scale);
function updateQuestionHeight(){
 if(window.height8)return window.height8();
 let h=$('lesson').clientHeight;
 if(!h)return;
 const reserve=boardSize();
 const fixed=$('lessonFooter').offsetHeight+lab.querySelector('.topicRow').offsetHeight+$('heightBar').offsetHeight+$('boardBar').offsetHeight;
 const minPanel=pinned?.2:Math.min(.24,106/h);
 const cap=Math.max(minPanel,(h-fixed-(pinned?106:reserve+13))/h);
 lab.style.setProperty('--split',100*clamp(split,minPanel,cap)+'%');
 lab.classList.toggle('customHeight',pinned)
}
function sizeLab(){
 if(lab.hidden)return;
 if(window.applyLayout8)window.applyLayout8();
 else lab.style.setProperty('--ratio',100*clamp(ratio,Math.max(.31,370/innerWidth),Math.min(.75,1-395/innerWidth))+'%');
 updateQuestionHeight();render();if(!detached)scrollChalk()
}
function splitDrag(id,hor){
 const el=$(id);
 function update(e){
  if(!el.hasPointerCapture(e.pointerId))return;
  if(hor)ratio=e.clientX/innerWidth;
  else{
   let bounds=$('lesson').getBoundingClientRect();pinned=true;
   split=(e.clientY-$('paperPane').getBoundingClientRect().top)/bounds.height;
   $('paperPane').classList.remove('folded')
  }
  sizeLab()
 }
 el.onpointerdown=e=>{e.preventDefault();window.fixManual8?.(hor);el.setPointerCapture(e.pointerId)};
 el.onpointermove=update;
 el.onlostpointercapture=()=>{if(!teacherState5){setPref('pinned',pinned);setPref('ratio',ratio);setPref('split',split)}};
 el.ondblclick=()=>window.resetSplit8?.(hor);
 el.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))window.fixManual8?.(hor)});
 el.onkeydown=e=>{if(e.key.startsWith('Arrow')){let sign=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;e.preventDefault();e.stopPropagation();if(hor)ratio=clamp(ratio+sign*.03,.31,.75);else{if(!pinned)split=$('paperPane').offsetHeight/$('lesson').offsetHeight;pinned=true;split=clamp(split+sign*.03,.2,.8)}sizeLab();setPref('pinned',pinned);setPref('ratio',ratio);setPref('split',split)}}
}
splitDrag('divider',true);splitDrag('heightBar',false);
const labPop=$('labPopup');
function showOptions(font){
 let items=font?[[.89,'小'],[1,'标准'],[1.15,'大'],[1.33,'超大']]:[[.53,'标准布局','53 / 47'],[.75,'实验优先','75 / 25'],[.4,'精读题目','40 / 60'],[.62,'教师模式','投屏 · 手动继续']];
 if(!labPop.hidden&&labPop.dataset.what===String(font)){labPop.hidden=true;return}
 labPop.dataset.what=String(font);
 labPop.innerHTML=`<strong>${font?'阅读字号':'选择布局'}</strong>`+items.map(([v,l,d])=>`<button data-val="${v}" class="${(font?scale:ratio)===v?'active':''}">${l}<small>${d||Math.round(100*v)+'%'}</small></button>`).join('');
 labPop.hidden=false;labPop.onclick=e=>{let val=+e.target.closest('button')?.dataset.val;if(!val)return;
  if(!font&&val===.62){labPop.hidden=true;toggleTeacher();return}
  if(font)scale=val;else{pinned=false;setPref('pinned',false);ratio=val;split=.47;if(scale===1.22)scale=1}
  lab.style.setProperty('--textFactor',scale);setPref('font',scale);setPref('ratio',ratio);setPref('split',split);
  labPop.hidden=true;sizeLab();pointStep()
 }
}
listen('settings',()=>showOptions(true));listen('layout',()=>{
 if(!mobileLayout.matches)return window.layoutMenu8();
 const enabled=lab.classList.toggle('duet');
 setPref('duet',enabled);press($('layout'),enabled);lab.scrollTop=0;
 sizeLab();attach();pointStep()
});
lab.classList.toggle('duet',getPref('duet',true));
function compactWidth(){
 press($('layout'),mobileLayout.matches&&lab.classList.contains('duet'));
 $('layout').title=mobileLayout.matches?'切换实验与板书同屏':'选择课堂布局';
 $('layout').setAttribute('aria-label',$('layout').title)
}
compactWidth();mobileLayout.addEventListener('change',compactWidth);

document.addEventListener('pointerdown',e=>{if(!e.target.closest('#labPopup,#layout,#settings'))labPop.hidden=true});
voice=getPref('voice',true);
showCaption=getPref('cc',true);
const preferredSpeed=String(getPref('speed','1'));
const savedSpeedOption=[...$('speed').options].find(o=>+o.value===+preferredSpeed);
if(savedSpeedOption)$('speed').value=savedSpeedOption.value;
addEventListener('resize',sizeLab);
new ResizeObserver(()=>{if(!lab.hidden)sizeLab()}).observe($('world'));
