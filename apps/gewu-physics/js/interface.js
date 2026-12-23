// This function is hoisted for the initial desk(), before the rest of the classroom loads.
function bookSingle(){return phone.matches||(!openingSpread8&&getPref('singlePage5',false)===true)}
const deskActions5=document.createElement('div');
deskActions5.id='deskActions5';
deskActions5.innerHTML='<button id="resume5" hidden>'+ic('play')+'<span>继续学习</span></button><button id="bookGuide5">'+ic('homeCard')+'<span>复习指南</span></button>';
$('desk').querySelector('.head').append(deskActions5);
$('zoom').insertAdjacentHTML('beforebegin','<button class="round" id="bookPage5"></button>');
$('bookGuide5').onclick=()=>openGuide();
const hover5=document.createElement('div');hover5.id='hover5';hover5.hidden=true;$('desk').append(hover5);
function level5(j,y){return j<=4?'基础':j<=7?'进阶':j<=10?'综合':j<=12?'实验探究':j<=13?'综合':'挑战'}
function estimateBook5(y,j){
 const q=entries(y)[j-1];
 let wait=0;
 for(let i=0;i<q.lines.length;i++){
  const s=getPref('dwellStep.'+y+'.'+j+'.'+i,null);wait+=validDwell(s)?s:defaultDwell
 }
 return stamp(Math.round(q.sync.seconds/(+$('speed').value)+wait))
}
function hoverBook5(e){
 const target=e.target.closest('.qblock');
 if(!target||phone.matches||!matchMedia('(hover:hover)').matches){hover5.hidden=true;return}
 const j=+target.dataset.q;
 if(!Number.isInteger(j)||!entries()[j-1])return;
 if(hover5.dataset.item!==year+'-'+j){
  hover5.dataset.item=year+'-'+j;
  hover5.innerHTML='<b>'+studyTopics[studyGroups[year][j-1]]+'</b> · '+level5(j,year)+'　'+ic('homeClock')+' 约 '+estimateBook5(year,j);
 }
 hover5.hidden=false;
 const r=target.getBoundingClientRect();
 const x=clamp(e.clientX+16,7,innerWidth-hover5.offsetWidth-7);
 hover5.style.left=x+'px';hover5.style.top=(r.top>107?r.top-hover5.offsetHeight-10:Math.min(innerHeight-hover5.offsetHeight-8,r.bottom+8))+'px'
}
book.addEventListener('pointermove',hoverBook5);
book.addEventListener('pointerleave',()=>hover5.hidden=true);
book.addEventListener('pointerdown',()=>hover5.hidden=true);
window.enhanceBook=()=>{
 const one=bookSingle();hover5.hidden=true;hover5.dataset.item='';
 $('desk').classList.toggle('paperOne5',one&&!phone.matches);
 $('stand').scrollTop=0;
 const toggle=$('bookPage5');toggle.hidden=phone.matches;
 toggle.innerHTML=ic(one?'layout':'homeCard');toggle.title=one?'双页浏览':'单页精读';toggle.setAttribute('aria-label',toggle.title);
 const last=getPref('lastLesson5',null);
 const row=Array.isArray(last)&&papers[last[0]]?.questions[last[1]-1]?.lines[last[2]];
 $('resume5').hidden=!row;
 if(row){
  const [y,j,r]=last,b=$('resume5');
  b.title='继续学习 · '+y+' 年第 '+j+' 题 · 第 '+(r+1)+' 步 '+row[1];
  b.setAttribute('aria-label',b.title);
  b.querySelector('span').textContent='继续 '+y+' · '+pad(j);
  b.onclick=()=>loadAt5(y,j,r)
 }
};
$('bookPage5').onclick=()=>{
 const enabled=!bookSingle();openingSpread8=false;setPref('singlePage5',enabled);
 if(enabled&&pages().some(a=>a.includes(n)))pg=pages().findIndex(a=>a.includes(n));
 desk()
};
window.enhanceBook();
let teacherState5=null;
function classZoom5(){
 boardMetrics='';lab.style.setProperty('--textFactor',scale);
 if(!lab.hidden){sizeLab();attach();pointStep()}
}
function toggleTeacher(quiet=false){
 const on=!teacherState5;
 if(on){
  teacherState5={hold,loopStep,ratio,scale,split,pinned,full:!!document.fullscreenElement,mode:lab.classList.contains('duet')};
  if(dwell){clearDwell();held=true;haltPlay()}
  hold=true;loopStep=false;ratio=.50;scale=innerHeight>=850?1.3:1.12;split=.37;pinned=false;
  if(mobileLayout.matches)lab.classList.add('duet');
  if(!document.fullscreenElement&&!quiet&&document.fullscreenEnabled)$('full').click();
 }else{
  const saved=teacherState5;teacherState5=null;
  ({hold,loopStep,ratio,scale,split,pinned}=saved);
  lab.classList.toggle('duet',saved.mode);
  if(!saved.full&&document.fullscreenElement)$('full').click()
 }
 lab.classList.toggle('teacher5',on);
 $('teacher5').innerHTML=ic('board')+(on?'退出投屏':'教师模式');
 $('teacher5').setAttribute('aria-label',on?'退出投屏':'教师模式');
 press($('teacher5'),on);compactWidth();player();classZoom5();
 if(!quiet)note(on?'教师模式 · 每步手动继续，方向键或翻页笔切换板书':'已恢复个人布局和播放设置')
}
function closeClassTools(leaving=false){
 if(leaving&&teacherState5)toggleTeacher(true);
 lab.classList.remove('awaiting5');pending5=null;until5=-1;
 $('recap5').hidden=true;
}
$('teacher5').onclick=()=>toggleTeacher();
$('compareDirect5').onclick=openContrast;
document.addEventListener('keydown',e=>{
 if(!teacherState5||lab.hidden||popup.open||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target.matches('input,select,textarea')||$('ink').classList.contains('active'))return;
 const d={PageDown:1,ArrowRight:1,PageUp:-1,ArrowLeft:-1}[e.key];
 if(!d)return;
 e.stopPropagation();e.preventDefault();
 if(e.repeat)return;
 if(held&&d===1){startPlay();return}
 const r=line+d;
 if(r>=0&&r<rows.length){if(running)haltPlay();startAt5(r)}
},true);
function moreClass5(){
 studyPause();
 const commands=[
 ['smart8','layout','布局偏好'],['gear8','sliders','板书设置'],['zen8','zen8',lab.classList.contains('zen8')?'退出专注':'课堂专注'],
 ['outline5','homeList','分问目录'],['forecast','bulb','先预测'],['script','homeCard','课堂讲稿'],
 ['review5','pen','课堂笔记'],['master','check',studyData(year,n).ok?'取消掌握':'标记掌握'],
 ['bookmark','star',learnFav(year,n)?'取消收藏':'收藏本题'],['hard5','bulb',flags5[activeKey+'.'+line]?'取消疑难':'标记本步疑难'],
 ['ink','pen','批注工具'],['settings','type','阅读字号'],...(lab.classList.contains('stack8')?[['layout','layout',lab.classList.contains('duet')?'上下滚动':'实验板书同屏']]:[['bigExperiment8','full',lab.classList.contains('labOnly8')?'恢复课堂':'放大实验']]),
 ['compare5','sliders','实验对比'],['tools','cube','实验工具'],['face','rotate','切换视角'],['teacher5','board',teacherState5?'退出投屏':'教师模式'],
 ['labFull','full','全屏'],['hold','hold',hold?'取消手动继续':'每步手动继续'],['allNotes','homeList','完整板书'],
 ['guide5','homeCard','复习指南'],['prior','left',$('prior').innerText||'上一题'],['later','right',$('later').innerText||'下一题'],['reset','reset','重置本题'],
 ['how8','bulb','帮助与快捷键'],['expandBoard','board',lab.classList.contains('boardFocus')?'收起板书':'展开笔记'],['back','back','放回试卷']
 ];
 openDialog('课堂工具','<div class="grid5">'+commands.map(([id,k,t])=>'<button data-go5="'+id+'" '+($(id)?.disabled?'disabled':'')+'>'+ic(k)+studyEsc(t)+'</button>').join('')+'</div>','<small>'+studyEsc(question().title)+'</small><button id="return5">返回课堂</button>','learn5');
 $('return5').onclick=()=>popup.close();
 popup.querySelectorAll('[data-go5]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.go5;popup.close();
  if(id==='compare5')openContrast();else if(id==='guide5')openGuide(studyGroups[year][n-1]);else $(id).click()
 })
}
$('more5').onclick=moreClass5;
$('orig5').onclick=()=>read(n);
$('tools5').onclick=()=>sceneTools();
$('miniNext5').onclick=()=>{if($('later').disabled)returnStudyHub();else $('later').click()};
function mobileNext5(){
 const b=$('miniNext5');
 b.disabled=false;
 b.innerHTML=ic($('later').disabled?'grid':'right')+($('later').disabled?'选题':'下题');
 b.title=$('later').disabled?'返回选题':$('later').innerText||'下一题';
}
new MutationObserver(mobileNext5).observe($('later'),{attributes:true,childList:true,subtree:true});
mobileNext5();
