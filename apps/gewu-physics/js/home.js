const $=id=>document.getElementById(id);
const icons={
 homeChart:'M4 20h16M6 16V9m6 7V4m6 12v-5',
 homeClock:'<circle cx="12" cy="13.5" r="8.5"/><path d="M9 2h6M12 5V2m0 7v5l3 2M17 7l3-3"/>',
 homeStar:'M12 2l3.1 6.4 7 1-5 4.9 1.1 7-6.2-3.3-6.2 3.3 1.1-7-5-4.9 7-1Z',
 homeCard:'M4 3h16v18H4zM8 8h.5M12 8h4M8 12h.5M12 12h4M8 16h.5M12 16h4',
 homeList:'M4 7h2m4 0h10M4 12h2m4 0h10M4 17h2m4 0h10',
 homeFind:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>',
 homeCheck:'M5 12l4 4 10-10',
 homeMinus:'M5 12h14',homePlus:'M5 12h14M12 5v14',
 atom:'<ellipse cx="12" cy="12" rx="11" ry="4.4"/><ellipse cx="12" cy="12" rx="11" ry="4.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.4" transform="rotate(-60 12 12)"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
 full:'M4 9V4H9 M15 4H20V9 M20 15V20H15 M9 20H4V15',zoom:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16L21 21M7.5 10.5h6m-3 -3v6"/>',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',pen:'M4 16l-1 5 5-1 13-13-4-4zM14 6l4 4M4 16l4 4',
 cube:'M12 2L2.8 7.2v10L12 22l9.2-4.8v-10zM2.8 7.2l9.2 5 9.2-5M12 12.2V22',
 back:'M10 4l-6 6 6 6M5 10h10c5 0 7 3 5 7-1 2-3 2.5-5 2.5',
 reset:'M3 5v6h6M3.5 11A8.5 8.5 0 1 1 5 17',close:'M5 5l14 14M5 19L19 5',
 rotate:'M6 10C0 12 0 17 12 17s12-5 6-7M9 14l3 3-3 3M12 3v8M9 6l3-3 3 3',
 link:'<circle cx="5" cy="17" r="3"/><path d="M7 15l8-9h6"/>',
 play:'<path d="M6 4v16l13-8z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6'
};
function ic(k){let a=icons[k];return `<svg aria-hidden="true" width="1.16em" height="1.16em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${a.startsWith('<')?a:'<path d="'+a+'"/>'}</svg>`}
document.querySelectorAll('[data-ic]').forEach(el=>el.innerHTML=ic(el.dataset.ic));
const studyBrand='格物课堂',studySubtitle='广东高考物理 · 互动实验室';
const studyDock=$('years').parentNode;
studyDock.querySelector('strong').innerHTML=ic('atom')+'<span class="hIdentity"><span>'+studyBrand+'</span><small>'+studySubtitle+'</small></span>';
studyDock.querySelector('b')?.remove();
studyDock.setAttribute('aria-label',studyBrand+' · '+studySubtitle);
const pad=v=>String(v).padStart(2,'0'), popup=$('popup'), book=$('book'), phone=matchMedia('(max-aspect-ratio:10/9),(max-width:760px) and (orientation:portrait)');
// An opening spread is independent of the remembered exercise and reading mode.
let year=2026,pg=0,n=1,chosen={},flash,openingSpread8=true;
function note(s){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(flash);flash=setTimeout(()=>$('toast').style.opacity=0,2300)}
function entries(y=year){return papers[y].questions}
function question(j=n){return entries()[j-1]}
function pages(){
 if(year===2026)return [[1],[2],[3,4],[5],[6],[7],[8,9],[10],[11],[12],[13],[14],['end'],[15]];
 return [[1,2],[3,4],[5,6],[7],[8,9],[10],[11],[12],[13],[14],year===2022?[15]:['end'],[year===2022?16:15]]
}
const kind=(j,y=year)=>j<=7?'单项选择题':j<=10?'多项选择题':y===2022&&j>14?'选考题':j<=12?'实验题':'计算题';
function score(j,y=year){return j<8?4:j<=10?6:papers[y].points[j-11]}
function front(){return `<div class="spine"><b>密封线内不要答题</b>${['学校','班级','姓名','准考证号'].map(x=>'<small>'+x+'</small>').join('')}</div>
<div class="paperHead"><div><span>广东高考真题</span><span>${year} 年　·　广东卷</span></div>
<h3>广东省 ${year} 年普通高中学业水平选择性考试</h3><h2>物理</h2><small>本试卷共 ${entries().length} 题，满分 100 分，考试用时 75 分钟。</small></div>`}
function titleLine(j,seal){let sec=j<8?'一、':j<=10?'二、':year===2022&&j>=15?'四、':'三、',line=j<8?'单项选择题（每小题 4 分）':j<=10?'多项选择题（每小题 6 分）':kind(j)+'（本题 '+score(j)+' 分）';return `<div class="stitle ${seal?'':'ruled'}"><span>${sec+line}</span><small>${j<8?'只有一项符合题意':j<=10?'有多项符合题意':year===2022&&j>=15?'请从两题中任选一题作答':'请写出必要的文字说明和演算步骤。'}</small></div>`}
const enterBtn=`<button class="enter primary">${ic('cube')}进入互动实验</button>`;
function penBtn(j,name){return `<button class="penBtn">${ic('pen')}<span>${j}</span>　${name}</button>`}
function box(j,cls,html,attr=''){return `<div class="qblock ${cls}" data-q="${j}" ${attr}>${html}<span class="paperMark" title="学习记录">${studyStamp(year,j)}</span></div>`}
function featured(){
 return box(8,'focus8',`/*ART_8*/<div class="qbar"><button data-read="8" class="showbig">${ic('zoom')}放大原题</button>${penBtn(8,'向心加速度')}</div>`)+
 box(9,'focus9',`/*ART_9*/<div class="qbar"><button data-read="9" class="showbig">${ic('zoom')}放大原题</button>${penBtn(9,'光的全反射')}</div>`)
}
function frac(a,b){return `<span class="frac"><span>${a}</span><span>${b}</span></span>`}
function magnetic(){
return box(10,'hi focus10',`/*ART_10*/<div class="qbar"><button class="showbig" data-read="10">${ic('zoom')}放大原题</button>${enterBtn}</div>`)
}



// Progress is private to this browser and file. Exam drafts stay separate from practice.
const studyYears=[2026,2025,2024,2023,2022];
const studyTopics=['受力与运动','能量与动量','万有引力','电场与电路','磁场与电磁感应','振动与波','光学','热学','原子与原子核'];
const studyGroups={
 2022:[0,2,0,4,8,0,4,4,1,4,1,3,1,3,7,6],
 2023:[8,0,0,5,4,4,2,1,3,1,6,3,7,4,1],
 2024:[4,8,5,4,0,6,1,3,1,1,6,3,7,1,4],
 2025:[5,4,8,6,2,4,1,0,4,1,1,4,7,1,3],
 2026:[8,3,4,0,0,2,3,0,6,4,1,3,7,1,3]
};
const studyIndex=studyYears.flatMap(y=>entries(y).map(q=>{
 let j=q.n,subject=studyGroups[y][j-1],label=studyTopics[subject];
 return {q,y,j,subject,label,search:[y,j+'题',pad(j),label,kind(j,y),q.title,q.text||'',...(q.opts||[]),q.summary,...q.steps.flat()].join(' ').toLowerCase().replaceAll(' ','')}
}));
const studyEsc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function studyLoad(key,fallback={}){try{return JSON.parse(localStorage.getItem('qpages2.'+key))??fallback}catch{return fallback}}
let studyStorageWarned=false;
function studySave(key,value){
 try{localStorage.setItem('qpages2.'+key,JSON.stringify(value))}
 catch{if(!studyStorageWarned){studyStorageWarned=true;note('浏览器无法保存进度，请检查本地存储权限和剩余空间')}}
}
const studyStats=studyLoad('study');
chosen=studyLoad('choices');
function studyData(y,j){return studyStats[y+'-'+j]??={}}
function studyState(y,j){
 const s=studyData(y,j);
 return s.needs?'待复习':s.ok?'已掌握':s.solved?'已答对':s.complete?'已学完':s.visited||get(j,y)?'学习中':'未学习'
}
function studyStamp(y,j){
 const s=studyData(y,j),state=studyState(y,j);
 return (s.fav?'<span class="stGold" title="已收藏">★</span>':'')+(state==='未学习'?'':`<span class="s${state}" title="${state}">${({'待复习':'!','已掌握':'✓','已答对':'✓','已学完':'●','学习中':'◐'})[state]}</span>`)
}
function studyProgress(){
 let el=$('hProgress');if(!el)return;
 const done=entries().filter(q=>studyData(year,q.n).complete).length;
 el.textContent=done+' / '+entries().length;el.parentNode.title=year+' 年已听到结尾 '+done+' 题，查看五年考点与学习进度';
 el.parentNode.setAttribute('aria-label',el.parentNode.title)
}
function studyPersist(y,j){
 studySave('study',studyStats);
 if(y===year){const stamp=book.querySelector('.qblock[data-q="'+j+'"] .paperMark');if(stamp)stamp.innerHTML=studyStamp(y,j);studyProgress()}
}
function learnVisit(y,j,complete=false){
 const s=studyData(y,j);s.visited=true;s.seenAt=Date.now();if(complete)s.complete=true;studyPersist(y,j)
}
function learnFav(y,j,value){
 const s=studyData(y,j);if(value!==undefined){s.fav=!!value;studyPersist(y,j)}return !!s.fav
}
// A manual review flag is never a failed attempt. Only submitted answers affect misses.
function setStudyMaster(y,j,yes){
 const s=studyData(y,j);s.visited=true;s.ok=!!yes;s.needs=!yes;s.manual=!yes;s.last=Date.now();
 studyPersist(y,j)
}
function learnRate(y,j,yes,independent=true){
 const s=studyData(y,j);s.visited=true;s.needs=!yes;s.manual=false;s.last=Date.now();
 if(yes){if(independent)s.solved=true}
 else{s.ok=false;s.misses=(s.misses||0)+1}
 studyPersist(y,j)
}
function normalize(s){return [...new Set(String(s).match(/[ABCD]/g)||[])].sort().join('')}
function get(j,y=year){return chosen[y+'-'+j]||''}
function studyMarkValue(j,current,key){return current.includes(key)?current.replace(key,''):j<=7?key:normalize(current+key)}
function studyEvaluate(y,j,selected){
 const answer=normalize(entries(y)[j-1].answer),correct=!!selected&&selected===answer;
 const points=correct?score(j,y):selected&&j>7&&[...selected].every(c=>answer.includes(c))?3:0;
 return {answer,selected,correct,points}
}
function learnCheck(y,j){
 const r=studyEvaluate(y,j,get(j,y)),s=studyData(y,j);
 if(r.selected&&!s.checked){s.checked=r.selected;delete s.drafting;learnRate(y,j,r.correct)}
 return r
}
function choices(j,y=year,blank=false){
 const answer=blank?'':get(j,y);
 return [...'ABCD'].map(k=>`<button data-choice="${k}" data-y="${y}" data-j="${j}" aria-pressed="${answer.includes(k)}" class="${answer.includes(k)?'chosen':''}">${k}</button>`).join('')
}
function studySelect(y,j,value){
 chosen[y+'-'+j]=value;studySave('choices',chosen);
 document.querySelectorAll('[data-choice][data-j="'+j+'"]').forEach(el=>{
 if((+el.dataset.y||year)!==y)return;
 const on=get(j,y).includes(el.dataset.choice);el.classList.toggle('chosen',on);el.setAttribute('aria-pressed',String(on))
 });
 const s=studyData(y,j);s.visited=true;s.drafting=!!value;studyPersist(y,j);
 if($('hFeedback')){$('hFeedback').textContent='';delete $('hFeedback').dataset.correct}
 document.querySelectorAll('[data-card-for="'+j+'"]').forEach(row=>{
 if(+row.closest('.hCardWrap').dataset.cardyear!==y)return;
 row.querySelector('b').textContent=pad(j);row.removeAttribute('data-result');row.closest('.hCardWrap').querySelector('.hCardMsg').textContent='已更改，请重新核对'
 })
}
function studyRestart(y,j){
 delete studyData(y,j).checked;
 studySelect(y,j,'');
 const retry=$('hRetry');if(retry)retry.hidden=true
}
function mark(b){
 const j=+b.dataset.j,k=b.dataset.choice,y=+b.dataset.y||year,s=studyData(y,j);
 const hiddenAttempt=b.closest('.hResponse[data-blank]');
 if(hiddenAttempt){hiddenAttempt.removeAttribute('data-blank');studyRestart(y,j)}
 else if(s.checked){
  // The answer card starts a new attempt explicitly on a fresh selection.
  if(b.closest('.hCardWrap'))studyRestart(y,j);
  else{$('hFeedback').textContent='已核对，点「重新作答」可再练一次';return}
 }
 studySelect(y,j,studyMarkValue(j,get(j,y),k))
}
function studyLaunch(y,j,queue=null){
 if(!entries(y)?.[j-1])return;
 if(popup.open)popup.close();
 activeStudyQueue=queue;
 if(!$('lab').hidden&&year===y&&n===j){syncQueueNav();return}
 if(year!==y){year=y;pg=pages().findIndex(a=>a.includes(j));desk(0)}
 launch(j)
}
function studyPause(){
 if(!$('lab').hidden&&running)togglePlay()
}
function openDialog(title,body,foot,cls=''){
 studyClean();popup.className=cls;
 $('modalTitle').innerHTML=title+'<button id="close" aria-label="关闭">'+ic('close')+'</button>';
 $('modalBody').innerHTML=body;$('modalFoot').innerHTML=foot;
 if(!popup.open)popup.showModal();$('close').onclick=()=>popup.close();$('modalBody').scrollTop=0;
}
popup.addEventListener('click',e=>{
 if(e.target===popup&&!popup.matches('.hExam,.hExamAsk')){let r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}
});
function studyForm(y=year){
 return `<div class="hCardWrap" data-cardyear="${y}">
 <div class="paperHead"><div><span>广东高考真题　·　物理</span>${y} 年</div><h2 style="letter-spacing:9px;text-indent:9px;margin:20px auto">答题卡</h2><small>单选题每题 4 分，多选题每题 6 分，共 46 分。</small></div>
 <div class="hCardGrid">${entries(y).slice(0,10).map(q=>`<div data-card-for="${q.n}"><b>${pad(q.n)}</b><span>${q.n<8?'单选':'多选'}</span>${choices(q.n,y)}<button data-read="${q.n}" data-y="${y}">原题 ${ic('right')}</button></div>`).join('')}</div>
 <div class="qbar"><span class="hCardMsg scribble">核对后自动记录错题</span><button class="penBtn" data-card-check>核对选择题</button></div></div>`
}
function studyGradeCard(y=year){
 let total=0,count=0;for(let j=1;j<=10;j++){
 const r=learnCheck(y,j);total+=r.points;if(r.selected)count++;
 document.querySelectorAll('[data-card-for="'+j+'"]').forEach(row=>{
 if(+row.closest('.hCardWrap').dataset.cardyear!==y)return;
 row.dataset.result=r.correct?'ok':r.selected?'wrong':'none';row.querySelector('b').textContent=pad(j)+(r.correct?' ✓':r.selected?' ×':'')
 })
 }
 document.querySelectorAll('[data-cardyear="'+y+'"] .hCardMsg').forEach(el=>el.textContent='已答 '+count+' 题　估分 '+total+' / 46')
}
function studySheet(y=year){
 studyPause();
 openDialog('练习答题卡',studyForm(y),'<button data-return-list>返回选题</button><small>多选漏选无错选按 3 分估算</small><button class="primary" data-done>完成</button>','hSheet')
}


let studyView={},studyResults=[],studyScale=100;
const studyTabNames={list:'全部真题',recent:'最近学习',review:'错题本',fav:'我的收藏',hard:'疑难标记',mine:'课堂笔记',stats:'考点统计',exam:'模拟考试',build:'自定义组卷'};
const studyOptions=(arr,value)=>arr.map(([id,name])=>`<option value="${id}" ${String(id)===String(value)?'selected':''}>${name}</option>`).join('');
function menu(tab='list',opts={}){
 if(tab==='build')return studyBuilder();
 if(typeof tab!=='string'||!studyTabNames[tab])tab='list';
 studyPause();studyView={tab,y:tab==='list'||tab==='exam'?year:0,topic:-1,type:'',search:'',...opts};
 studyHub()
}
function studyHub(){
 if(!studyTabNames[studyView.tab])return menu();
 const {tab,y,topic,search,type}=studyView;
 const header=`<span class="hLogo">${ic('atom')} ${studyBrand}</span><span class="hCenter8">学习中心</span><span class="hSub">广东物理　2022–2026</span>`;
 const tabs=hubTabs8(tab);
 let tools='',footer='';
 if(['list','recent','review','fav','hard','mine'].includes(tab)){
 tools=`<div class="hFilters"><label>${ic('homeFind')}<input type="search" placeholder="搜题目、考点、公式" aria-label="搜索题目" value="${studyEsc(search)}" id="hSearch"></label>
 <select aria-label="选择年份" id="hYear">${studyOptions([[0,'全部年份'],...studyYears.map(i=>[i,i+' 年'])],y)}</select>
 <select aria-label="筛选考点" id="hTopic">${studyOptions([[-1,'全部考点'],...studyTopics.map((s,k)=>[k,s])],topic)}</select>
 <select aria-label="筛选题型" id="hType8">${studyOptions([['','全部题型'],...studyTypes.map(t=>[t,t])],type||'')}</select>
 </div><div id="hCount"></div>`;
 footer=`<small class="paperCredit" title="题面经裁切、拼页与勘误，试题权利归原权利人。"><a target="_blank" rel="noopener noreferrer" href="https://github.com/deekur/gaokaophysics/tree/5f5a32aeac0ab3fc61fb762e8be8d2b2f8b09219">题面整理 · deekur</a> <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small><div class="hActions"><button id="ansCard" data-opencard>答题卡</button><button class="primary" id="start">${tab==='review'?'开始重练':tab==='fav'?'复习收藏':'顺序练习'} ${ic('right')}</button></div>`
 }else if(tab==='stats')footer=`<small>每题按一个主要考点归类，选考题均计入。</small><button data-hub="list">查看题目</button>`;
 openDialog(header,tabs+tools+'<div id="hHubList"></div>',footer,'hHub');
 $('hOpenGuide').onclick=()=>openGuide();
 const nav=$('modalBody').querySelector('.hTabs');$('modalTitle').after(nav);
 alignHub8(nav);
 if(tools){
 nav.after($('modalBody').querySelector('.hFilters'));
 $('hSearch').oninput=e=>{studyView.search=e.target.value;studyFilter()};
 $('hYear').onchange=e=>{studyView.y=+e.target.value;studyFilter()};
 $('hTopic').onchange=e=>{studyView.topic=+e.target.value;studyFilter()};
 $('hType8').onchange=e=>{studyView.type=e.target.value;studyFilter()};
 $('start').onclick=()=>{if(studyResults.length)studyRead(studyResults[0].y,studyResults[0].j,true)};
 studyFilter()
 }else if(tab==='stats')studyChart();else studyExamIntro()
}
function studyClean(){popup.querySelectorAll(':scope>.hTabs,:scope>.hFilters').forEach(el=>el.remove())}
function studyFilter(){
 const {tab,y,topic,search,type}=studyView;
 const term=search.toLowerCase().trim().replaceAll(' ','');
 const filterKey=['visited','ok','needs','fav','complete','solved'][studyView.status];
 const statusName=['看过原题或实验','已掌握','待复习','已收藏','听到结尾','独立答对'][studyView.status];
 const results=studyResults=studyIndex.filter(x=>{
  const s=studyData(x.y,x.j);
  return (!y||x.y===y)&&(topic<0||x.subject===topic)&&(!type||kind(x.j,x.y)===type)&&
   (!term||x.search.includes(term)||findReview8(x,tab,term))&&isInHub8(x,tab)&&
   (!filterKey||s[filterKey])&&(tab!=='fav'||s.fav)&&(tab!=='review'||(s.needs&&
   (!studyView.reason||(studyView.reason==='manual')===!!s.manual)))
 });
 if(tab==='review')results.sort((a,b)=>(studyData(b.y,b.j).misses||0)-(studyData(a.y,a.j).misses||0));
 if(tab==='recent')results.sort((a,b)=>recentAt8(b)-recentAt8(a));
 $('start').disabled=!results.length;
 $('ansCard').title=(y||year)+' 年练习答题卡';
 const good=results.filter(x=>studyData(x.y,x.j).ok).length;
 $('hCount').innerHTML=`<span>共 ${results.length} 题　${tab==='review'?'按错误次数排序':'已掌握 '+good+' 题'}</span>`+
 (tab==='review'?`<select id="hReason" aria-label="复习原因">${studyOptions([['','全部待复习'],['miss','曾经答错'],['manual','主动复习']],studyView.reason||'')}</select>`:
 tab==='list'&&filterKey?`<button id="hStatus">${statusName} ×</button>`:'<span>点选题目查看原题</span>');
 if($('hReason'))$('hReason').onchange=e=>{studyView.reason=e.target.value;studyFilter()};
 if($('hStatus'))$('hStatus').onclick=()=>{delete studyView.status;studyFilter()};
 const empty=term||y||type||topic>=0||studyView.status!==undefined?'当前条件下没有题目':emptyHub8(tab);
 $('hHubList').innerHTML=results.length?`<div class="hList">${results.map(x=>{
 let st=studyState(x.y,x.j),f=learnFav(x.y,x.j),miss=studyData(x.y,x.j).misses;
 return `<div class="hEntry8"><div class="hListRow ${n===x.j&&year===x.y?'hCurrent':''}"><button data-open="${x.j}" data-y="${x.y}">
 <b>${pad(x.j)}</b><span>${studyEsc(x.q.title)}<small>${!y?x.y+' · ':''}${x.label}<span class="hScore8"> · ${score(x.j,x.y)} 分</span>${tab==='review'&&miss?' · 错 '+miss+' 次':''}</small></span>
 <span class="hMeta8">${kind(x.j,x.y)}</span><span class="hMarks8">${score(x.j,x.y)} 分</span>
 <i class="hState s${st}">${studyData(x.y,x.j).manual?'主动复习':st==='已学完'?'已听完':st==='学习中'?'看过':st==='未学习'?'':st}</i></button>
 <button data-star="${x.j}" data-y="${x.y}" aria-pressed="${f}" title="${f?'取消收藏':'收藏'}" aria-label="${x.y} 年第 ${x.j} 题收藏">${ic('homeStar')}</button></div>${reviewRows8(x,tab)}</div>`
 }).join('')}</div>`:`<div class="hEmpty">${ic('homeList')}<p>${empty}</p><button data-unfilter>查看全部 76 题</button></div>`;
 $('modalBody').scrollTop=0;
}
function studyChart(){
 const data=studyTopics.map((s,k)=>({k,s,rows:studyIndex.filter(x=>x.subject===k)})).sort((a,b)=>b.rows.length-a.rows.length);
 const metrics=[['visited','看过',0],['complete','听到结尾',4],['solved','独立答对',5],['ok','已掌握',1],['needs','待复习',2,'review'],['fav','已收藏',3,'fav']];
 $('hHubList').innerHTML=`<div class="hOverview">${metrics.map(([label,t,idx,k])=>`<button data-stat="${k||'list'}" data-sfilter="${idx}"><strong>${studyIndex.filter(x=>studyData(x.y,x.j)[label]).length}</strong>${t}</button>`).join('')}</div>
 <small class="hFine">独立答对统计核对时答对的选择题，不含自评题。各项可以重叠。</small>
 <div class="hCharthead"><b>五年考点分布</b><small>点击题数查看对应真题</small></div>
 <div class="hMatrix"><div class="hChartRow"><span>主要考点</span>${studyYears.map(i=>`<button data-study-year="${i}">${String(i).slice(-2)} 年</button>`).join('')}<span>合计</span><span>掌握</span></div>
 ${data.map(({k,s,rows})=>`<div class="hChartRow"><button data-topic="${k}">${s}</button>${studyYears.map(i=>{let r=rows.filter(x=>x.y===i),c=r.length,t=r.reduce((sum,x)=>sum+score(x.j,x.y),0);return `<button data-topic="${k}" data-y="${i}" ${!c?'disabled':''} style="--fill:${c?Math.min(.88,.12+.135*c):0}" title="${i} 年 · ${s}，${c} 题共 ${t} 分">${c||'–'}</button>`}).join('')}<button data-topic="${k}">${rows.length}</button><span>${rows.filter(x=>studyData(x.y,x.j).ok).length}</span></div>`).join('')}</div>
 <div class="hCharthead"><b>讲解进度</b><small>讲解到达结尾计入</small></div>
 <div class="hYearBars">${studyYears.map(i=>{let done=entries(i).filter(q=>studyData(i,q.n).complete).length;return `<button data-study-year="${i}">${i} 年 <span><i style="width:${100*done/entries(i).length}%"></i></span>${done} / ${entries(i).length}</button>`}).join('')}</div>`
}
function read(j=n){studyRead(year,j,!$('lab').hidden&&activeStudyQueue||false)}
function studyRead(y,j,fromHub=false,fromSheet=false){
 const q=entries(y)[j-1];if(!q)return;
 studyPause();learnVisit(y,j);
 const queue=fromHub===true?captureStudyQueue():fromHub||null;
 if(fromHub===true&&['recent','hard','mine'].includes(studyView.tab))queue.title=studyTabNames[studyView.tab];
 const pos=queue?queue.items.findIndex(x=>x.j===j&&x.y===y):j-1;
 const total=queue?queue.items.length:entries(y).length;
 const blank=queue?.view?.tab==='review'&&!!get(j,y)&&!studyData(y,j).drafting;
 const same=!$('lab').hidden&&y===year&&j===n;
 const title=`<span class="hReaderName">${y} 广东卷 · 第 ${j} 题</span><span class="hSub">${kind(j,y)} · ${score(j,y)} 分</span>${queue?`<span class="hQueueTag" title="${studyEsc(queue.title)}">${studyEsc(queue.title)} · ${pos+1}/${total}</span>`:''}<button data-star="${j}" data-y="${y}" aria-label="收藏题目" aria-pressed="${learnFav(y,j)}">${ic('homeStar')}</button>`;
 const tools=`<div class="hZoom"><button data-z="-20" aria-label="缩小">${ic('homeMinus')}</button><button data-z="0" aria-label="恢复默认大小" id="hZoomText">100%</button><button data-z="20" aria-label="放大">${ic('homePlus')}</button></div>`;
 const body=`<div class="hOrig"><img draggable="false" src="${q.img}" alt="${studyEsc(q.title)}"></div>`;
 const foot=`<div class="hResponse" ${blank?'data-blank':''}>${j<=10?choices(j,y,blank):''}<button id="check">${j<=10?'核对答案':'显示参考答案'}</button>
 ${j<=10?`<button id="hRetry" ${blank||!studyData(y,j).checked?'hidden':''}>重新作答</button>`:''}<span id="hFeedback" aria-live="polite"></span></div>
 <div class="hReadBar"><button data-return-hub>${ic('homeList')} ${fromSheet?'答题卡':queue?'返回列表':'选题'}</button><button data-move="-1" ${pos<=0?'disabled':''}>上一题</button><button class="primary" id="go">${ic('cube')}${same?'返回实验':'进入实验'}</button><button data-move="1" ${pos>=total-1?'disabled':''}>下一题</button>${tools}</div>`;
 openDialog(title,body,foot,'reader hRead');
 let changeZoom=v=>{studyScale=Math.max(80,Math.min(v,260));$('hZoomText').textContent=studyScale+'%';popup.querySelector('.hOrig').style.width=studyScale+'%'};changeZoom(studyScale);
 popup.querySelectorAll('[data-z]').forEach(btn=>btn.onclick=()=>changeZoom(+btn.dataset.z?studyScale+(+btn.dataset.z):100));
 popup.querySelector('[data-return-hub]').onclick=()=>fromSheet?studySheet(y):returnStudyHub(queue);
 popup.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>{let dx=+btn.dataset.move;if(queue){let x=queue.items[pos+dx];if(x)studyRead(x.y,x.j,queue)}else studyRead(y,j+dx,false,fromSheet)});
 if($('hRetry'))$('hRetry').onclick=()=>{studyRestart(y,j);popup.querySelector('[data-choice]').focus()};
 $('modalBody').scrollLeft=0;
 $('check').onclick=()=>{
 const el=$('hFeedback');
 if(j<=10){
 if(popup.querySelector('.hResponse[data-blank]')){el.textContent='请先重新作答';return}
 let r=learnCheck(y,j);el.textContent=!r.selected?'请先作答':r.correct?'回答正确，得 '+r.points+' 分':(r.points?'漏选':'答错了')+'，参考答案 '+r.answer+(studyData(y,j).needs?' · 已加入错题本':'');el.dataset.correct=r.correct;$('hRetry').hidden=!r.selected
 }else{
 if(el.textContent){el.textContent='';$('check').textContent='显示参考答案';return}
 $('check').textContent='收起答案';
 el.innerHTML=`<span>${studyEsc(q.answer)}</span><div><button data-self="1">我已掌握</button><button data-self="0">加入错题本</button></div>`;
 el.querySelectorAll('[data-self]').forEach(btn=>btn.onclick=()=>{setStudyMaster(y,j,!!+btn.dataset.self);btn.parentNode.textContent=+btn.dataset.self?'✓ 已掌握':'已加入主动复习'})
 }
 };
 $('go').onclick=()=>studyLaunch(y,j,queue)
}


let studyExam=studyLoad('exam',null),studyTimer=null,studyReport=studyLoad('report',null);
function studyExamIntro(){
 let y=studyExam?.y||studyView.y||year;
 let stale=studyExam&&Date.now()>=studyExam.deadline;
 $('hHubList').innerHTML=`<div class="hExamIntro"><div class="hExamBrief">
 <h3>${y} 年广东物理卷</h3> <p>75 分钟　·　100 分　·　${entries(y).length} 题</p>
 <div class="hPick">${studyYears.map(k=>`<button aria-pressed="${k===y}" data-pick="${k}" ${studyExam?'disabled':''}>${k}</button>`).join('')}</div></div>
 <p>在原题下作答，选择题自动估分，实验题与计算题可在纸上完成，交卷后对照参考答案自评。${y===2022?'第 15 与第 16 题任选一题。':''}</p>
 <p>模拟考试单独记录。计时过程中不显示答案、解题提示和实验。关闭页面后倒计时仍继续。</p>
 ${studyExam?`<p>${stale?'本次模拟考试时间已到。':'上次考试尚未交卷，已记录 '+Object.values(studyExam.work).filter(Boolean).length+' 题。'}</p>`:''}
 <div><button class="primary" id="hExamStart">${ic('homeClock')} ${studyExam?stale?'查看到时记录':'继续本次考试':'开始计时'}</button>${studyReport?`<button id="hPrevious">上次成绩 · ${studyReport.y} 年</button>`:''}</div></div>`;
 $('hExamStart').onclick=()=>{
 if(!studyExam)studyExam={y,at:1,work:{},deadline:Date.now()+75*60000};
 if(stale)studyFinish();else studyExamDraw(studyExam.at)
 };
 if($('hPrevious'))$('hPrevious').onclick=studyShowReport
}
function studyExamRemaining(){
 if(!studyExam)return 0;
 return Math.max(0,Math.ceil((studyExam.deadline-Date.now())/1000))
}
function studyTick(){
 if(!studyExam)return;
 let t=studyExamRemaining();
 if(t<=0){studyFinish();return}
 let el=$('hClock');
 if(el){el.textContent=pad(Math.floor(t/60))+':'+pad(t%60);el.classList.toggle('hUrgent',t<=300)}
}
function studyExamDraw(j){
 const {y,work}=studyExam,q=entries(y)[j-1];if(!q)return;
 studyExam.at=j;
 const title=`<strong>${y} 年模拟</strong><span>第 ${j} 题 · ${score(j,y)} 分</span><button id="hExamZoom" aria-label="放大原题" title="放大原题">${ic('zoom')}</button><b id="hClock"></b>`;
 const body=`<div class="hExamItem hOrig"><img alt="第 ${j} 题" src="${q.img}"></div>`;
 const foot=`<div class="hExamResponse">${j<=10?`<span>${kind(j,y)}</span>${[...'ABCD'].map(k=>`<button data-x="${k}">${k}</button>`).join('')}`:`<textarea id="hWrite" rows="2" maxlength="1800" aria-label="解答" placeholder="输入解答要点，也可在纸上作答">${studyEsc(work[j])}</textarea><button id="hPaper">纸上已答</button>`}</div>
 <div class="hStrip">${entries(y).map(r=>`<button data-xjump="${r.n}" class="${r.n===j?'hNow':''}">${r.n}</button>`).join('')}</div>
 <div class="hReadBar"><button data-xjump="${j-1}" ${j<=1?'disabled':''}>上一题</button>
 ${y===2022&&j>=15?`<label><input type="radio" name="hElective" id="hElect" ${studyExam.opt===j?'checked':''}>选考本题</label>`:'<small id="hXCount"></small>'}
 <button data-xjump="${j+1}" ${j>=entries(y).length?'disabled':''}>下一题</button>
 <button class="primary" id="hFinish">交卷</button></div>`;
 openDialog(title,body,foot,'reader hExam');
 $('modalBody').scrollLeft=0;
 const zoomButton=$('hExamZoom'),item=popup.querySelector('.hExamItem');
 zoomButton.onclick=()=>{
 const enlarge=zoomButton.getAttribute('aria-pressed')!=='true';
 zoomButton.setAttribute('aria-pressed',String(enlarge));
 zoomButton.title=enlarge?'恢复大小':'放大原题';zoomButton.setAttribute('aria-label',zoomButton.title);
 zoomButton.innerHTML=ic(enlarge?'homeMinus':'zoom');
 item.style.width=enlarge?(innerWidth<620?'240%':'155%'):'100%';
 $('modalBody').scrollLeft=0
 };
 function sync(){
 for(let k of popup.querySelectorAll('[data-x]'))k.classList.toggle('hDone',(work[j]||'').includes(k.dataset.x));
 for(let k of popup.querySelectorAll('.hStrip button'))k.classList.toggle('hDone',!!work[k.dataset.xjump]?.trim()&&(y!==2022||+k.dataset.xjump<15||+k.dataset.xjump===studyExam.opt));
 if($('hXCount'))$('hXCount').textContent='已答 '+popup.querySelectorAll('.hStrip .hDone').length+' / 15';
 if($('hPaper'))$('hPaper').classList.toggle('hDone',work[j]==='纸上已答');
 if($('hElect'))$('hElect').checked=studyExam.opt===j;
 studySave('exam',studyExam)
 }
 sync();
 popup.querySelectorAll('[data-xjump]').forEach(b=>b.onclick=()=>studyExamDraw(+b.dataset.xjump));
 popup.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!studyExamRemaining())return studyFinish();work[j]=studyMarkValue(j,work[j]||'',b.dataset.x);sync()});
 if($('hWrite')){
 $('hWrite').oninput=e=>{if(!studyExamRemaining())return studyFinish();work[j]=e.target.value;if($('hElect'))studyExam.opt=j;sync()};
 $('hPaper').onclick=()=>{if(!studyExamRemaining())return studyFinish();if(work[j]&&work[j]!=='纸上已答'){$('hWrite').focus();return}work[j]=work[j]?'':'纸上已答';$('hWrite').value=work[j];if($('hElect'))studyExam.opt=j;sync()};
 if($('hElect'))$('hElect').onchange=()=>{studyExam.opt=j;sync()}
 }
 $('hFinish').onclick=()=>studyExamAsk(false);$('close').onclick=()=>studyExamAsk(true);
 clearInterval(studyTimer);studyTimer=setInterval(studyTick,500);studyTick()
}
function studyExamAsk(exit){
 const {y,work,opt,at}=studyExam;
 let count=entries(y).filter(q=>work[q.n]?.trim()&&(q.n<15||y!==2022||q.n===opt)).length;
 let title=exit?'退出本次考试？':'确认交卷？';
 openDialog(`${title}<b id="hClock"></b>`,`<p>已完成 ${count} 题，剩余 ${15-count} 题。${y===2022?'选考题'+(opt?'为第 '+opt+' 题。':'尚未选择。'):''}</p><p>${exit?'退出会结束计时并清除本次模拟草稿。':'提交后可查看答案与讲解，选择题将按卷面分值估分。'}</p>`,'<button id="hCancelExam">继续考试</button><button id="hConfirmExam" class="primary">'+(exit?'清除草稿并退出':'确认交卷')+'</button>','hExamAsk');
 $('close').onclick=$('hCancelExam').onclick=()=>studyExamDraw(at);$('hConfirmExam').onclick=()=>exit?studyEndExam():studyFinish();
 studyTick()
}
function studyEndExam(){
 clearInterval(studyTimer);studyExam=null;studySave('exam',null);popup.close()
}
function studyFinish(){
 if(!studyExam)return;
 const {y,work}=studyExam;let points=0;for(let j=1;j<=10;j++){
 let result=studyEvaluate(y,j,work[j]||'');points+=result.points;
 if(result.selected)learnRate(y,j,result.correct)
 }
 studyReport={...studyExam,points,elapsed:4500-studyExamRemaining(),self:{}};
 studySave('report',studyReport);
 studyEndExam();studyShowReport()
}
function studyShowReport(){
 let {y,work,points,elapsed,opt,self}=studyReport;
 const qlist=entries(y).filter(q=>y!==2022||q.n<15||q.n===(opt||15));
 const table=qlist.map(q=>{
 let j=q.n,r=j<=10?studyEvaluate(y,j,work[j]||''):null,selected=studyEsc(work[j]||'未作答');
 return `<details><summary><b>${pad(j)}</b> ${studyEsc(q.title)}<span class="${r?.correct?'hOK':r?'hErr':''}">${r?selected+'　'+r.points+' 分':j>=15&&!opt&&y===2022?'未选考':'对照自评'}</span></summary>
 <div>${r?'':`<p class="hMine">我的作答　${selected}</p>`}
 <p>参考答案　${studyEsc(q.answer)}</p>
 <div class="hSelf">${r||j>=15&&!opt&&y===2022?'':`<label>自评分　<input type="number" min="0" max="${score(j,y)}" step="1" placeholder="0" value="${self[j]??''}" data-selfscore="${j}"> / ${score(j,y)}</label>`}
 <button data-readpaper="${j}" data-y="${y}">查看真题</button><button data-goexam="${j}" data-y="${y}">实验讲解 ${ic('right')}</button></div></div></details>`;
 }).join('');
 openDialog(y+' 年模拟 · 成绩单',`<div class="hGrades"><b id="hTotal"></b><span>选择题 ${points} / 46 分　·　用时 ${Math.floor(elapsed/60)} 分 ${elapsed%60} 秒</span></div>
 <p class="hFine">多选题漏选且无错选按 3 分估算。展开题目，对照答案填写主观题得分。${y===2022?'选考题仅计一题。':''}</p><div class="hResults">${table}</div>`,'<button data-hub="review">错题本</button><button class="primary" data-done>完成</button>','hReport');
 function show(){let sum=Object.values(self).reduce((s,v)=>s+v,0);$('hTotal').textContent='当前估分 '+(sum+points)+' / 100'}
 show();
 popup.querySelectorAll('[data-selfscore]').forEach(el=>{
 el.onchange=()=>{const j=+el.dataset.selfscore;if(self[j]!==undefined)setStudyMaster(y,j,self[j]===score(j,y))};
 el.oninput=()=>{
 let j=+el.dataset.selfscore;
 if(el.value==='')delete self[j];
 else{let t=Math.max(0,Math.min(Math.round(+el.value),+el.max));self[j]=t;el.value=t}
 studySave('report',studyReport);show()
 }
 })
}
popup.addEventListener('cancel',e=>{
 if(!studyExam)return;
 if(popup.classList.contains('hExamAsk')){e.preventDefault();studyExamDraw(studyExam.at)}
 else if(popup.classList.contains('hExam')){e.preventDefault();studyExamAsk(true)}
});

function ordinary(group,idx){
 return '<div class="qs">'+group.map((j,k)=>{
 const q=question(j),last=k===group.length-1,focus=idx%2&&last,solo=group.length===1,large=q.ratio>1.26;
 let h=solo&&!large?`<div class="hint">思路　${q.steps[0][1]}</div>`:'';
 let link=`<button class="showbig" data-read="${j}">${ic('zoom')}放大原题</button>`;
 let btn=focus?enterBtn:penBtn(j,q.title.slice(0,11));
 return box(j,focus?'hi':'',`<img class="scan" src="${q.img}" alt="${j}．${q.title}">${h}<div class="qbar">${link}${btn}</div>`,'style="flex-grow:'+(solo?1:Math.max(.43,q.ratio+.12))+'"')
 }).join('')+'</div>'
}
function leaf(idx){
 let group=pages()[idx],j=group[0],home=year===2026&&j===8,seal=idx===0||home;
 let content=j==='end'?studyForm():(seal?front():'')+titleLine(j,seal)+(home?featured():year===2026&&j===10?magnetic():ordinary(group,idx));
 return `<section class="page ${seal?'sealed':''}">${content}<div class="foot">第 ${idx+1} 页（共 ${pages().length} 页）</div></section>`
}
function fit(){
 const margin=innerHeight<530?82:Math.max(108,innerHeight*.168);
 const s=bookSingle()?Math.min(innerWidth*.933/600,(innerHeight-202)/850):Math.min(innerWidth*.851/1200,(innerHeight-margin)/840);
 book.style.zoom=Math.max(.15,s);
}
function desk(dir=0){
 pg=clamp(pg,0,pages().length-1);
 if(dir||pg>1||year!==2026)openingSpread8=false;
 let step=bookSingle()?1:2,first=Math.floor(pg/step)*step,total=pages().length;
 $('years').innerHTML=[2026,2025,2024,2023,2022].map(y=>`<button aria-pressed="${y===year}" class="${y===year?'chosen':''}" data-year="${y}">${y}</button>`).join('');
 const prevLeaf=dir&&(dir>0?book.lastElementChild:book.firstElementChild);book.innerHTML=leaf(first)+(step===2?leaf(first+1):'');
 $('prev').disabled=!first;$('next').disabled=first+step>=total;
 $('dots').innerHTML=Array.from({length:total/step},(_,i)=>`<button title="第 ${i*step+1} 页" aria-label="第 ${i*step+1} 页" class="${i*step===first?'on':''}" data-pg="${i*step}"></button>`).join('');
 studyProgress();if(dir&&prevLeaf&&!matchMedia('(prefers-reduced-motion:reduce)').matches)studyFlip(dir,prevLeaf);
 fit();window.enhanceBook?.()
}
function turn(k){
 let step=bookSingle()?1:2,to=Math.floor(pg/step)*step+k*step;
 if(to<0||to>=pages().length)return;
 pg=to;n=pages()[pg][0]==='end'?15:pages()[pg][0];desk(k)
}
$('years').onclick=e=>{let y=+e.target.dataset.year;if(y){year=y;pg=0;n=1;desk(1)}};
$('dots').onclick=e=>{let k=Number(e.target.dataset.pg);if(isFinite(k)){let dir=Math.sign(k-pg);pg=k;n=pages()[pg][0]==='end'?15:pages()[pg][0];desk(dir)}};
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('当前窗口不支持全屏，请在浏览器打开')}};
addEventListener('resize',fit);phone.addEventListener('change',()=>desk());


function studyFlip(dir,old){
 if(bookSingle()){
 book.firstElementChild.animate([{transform:'translateX('+dir*75+'px)',opacity:.3},{transform:'translateX(0)',opacity:1}],{duration:270,easing:'ease-out'});
 return
 }
 if(old.classList.contains('hTurn'))return;
 let flap=document.createElement('div');flap.className='hTurn';flap.style.left=dir>0?'50%':'0';flap.style.transformOrigin=dir>0?'0 50%':'100% 50%';
 old.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));old.setAttribute('inert','');flap.append(old);
 book.append(flap);let anim=flap.animate([{transform:'perspective(2400px) rotateY(0deg)',filter:'brightness(1)',opacity:1},{transform:'perspective(2400px) rotateY('+dir*-68+'deg)',filter:'brightness(.8)',opacity:1,offset:.5},{transform:'perspective(2400px) rotateY('+dir*-119+'deg)',filter:'brightness(.92)',opacity:.4,offset:.72},{transform:'perspective(2400px) rotateY('+dir*-180+'deg)',opacity:0}],{duration:430,easing:'cubic-bezier(.31,.02,.14,1)'});
 anim.onfinish=()=>flap.remove()
}
let studySwipe=null,studySkip=false;
book.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;studySwipe=[e.clientX,e.clientY];studySkip=false});
book.addEventListener('dragstart',e=>e.preventDefault());
book.addEventListener('pointercancel',()=>studySwipe=null);
window.addEventListener('pointerup',e=>{
 if(!studySwipe||!e.isPrimary)return;
 let [x,y]=studySwipe,dx=e.clientX-x;studySwipe=null;
 if(Math.abs(dx)>53&&Math.abs(dx)>Math.abs(e.clientY-y)*1.45){
 studySkip=true;turn(dx<0?1:-1);setTimeout(()=>studySkip=false,300)
 }
});
function bookAction(e){
 if(studySkip)return;
 const b=e.target.closest('[data-read],[data-q],[data-choice],[data-card-check]');
 if(!b)return;
 if(b.hasAttribute('data-card-check'))return studyGradeCard(+b.closest('.hCardWrap').dataset.cardyear);
 if(b.dataset.choice)return mark(b);
 if(b.dataset.read)return studyRead(+b.dataset.y||year,+b.dataset.read,false,popup.open&&popup.classList.contains('hSheet'));
 clearStudyQueue();launch(+b.dataset.q)
}
book.onclick=bookAction;
popup.addEventListener('click',e=>{
 if(!popup.open||!popup.matches('.hHub,.hSheet,.hReport,.hRead'))return;
 const b=e.target.closest('button');if(!b||!popup.contains(b)||b.disabled)return;
 const d=b.dataset;
 if(d.choice||d.read||'cardCheck'in d)return bookAction(e);
 if(d.hub)return menu(d.hub);
 if(d.hear8)return listenFromHub8(d.hear8);
 if('choose8'in d)return menu('list',{y:0});
 if('done'in d)return popup.close();
 if('opencard'in d)return studySheet(studyView.y||year);
 if('returnList'in d)return studyHub();
 if('unfilter'in d)return menu('list',{y:0});
 if(d.open)return studyRead(+d.y,+d.open,true);
 if(d.star){
 const on=learnFav(+d.y,+d.star,!learnFav(+d.y,+d.star));b.setAttribute('aria-pressed',String(on));b.title=on?'取消收藏':'收藏';
 if(popup.classList.contains('hHub')){
  updateHubTotals8();
  if(studyView.tab==='fav'){const top=$('modalBody').scrollTop;studyFilter();$('modalBody').scrollTop=top}
 }
 return
 }
 if(d.topic)return menu('list',{y:+d.y||0,topic:+d.topic});
 if(d.studyYear)return menu('list',{y:+d.studyYear});
 if(d.stat)return menu(d.stat,{y:0,status:+d.sfilter});
 if(d.pick&&b.closest('.hExamIntro')&&studyYears.includes(+d.pick)){studyView.y=+d.pick;studyExamIntro();return}
 if(d.goexam)return studyLaunch(+d.y,+d.goexam);
 if(d.readpaper)return studyRead(+d.y,+d.readpaper);
});
popup.addEventListener('close',()=>{
 if(popup.open)return;
 studyClean();
 if(!$('lab').hidden&&typeof activateIcons==='function')activateIcons()
});
$('menu').onclick=()=>menu();
$('zoom').onclick=()=>read(pages()[pg].includes(n)?n:pages()[pg][0]==='end'?15:pages()[pg][0]);
$('menu').insertAdjacentHTML('afterend',`<i class="hSep"></i><button id="hLearn" title="学习进度">${ic('homeChart')}<span id="hProgress"></span></button>
<button id="hExamButton" aria-label="模拟考试" title="模拟考试">${ic('homeClock')}<span>模考</span></button>`);
$('hLearn').onclick=()=>menu('stats');$('hExamButton').onclick=()=>menu('exam');
popup.addEventListener('keydown',e=>{
 if(!popup.classList.contains('hRead')||e.target.matches('input,select,textarea'))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();popup.querySelector('[data-move="'+(e.key==='ArrowRight'?1:-1)+'"]')?.click()}
});
document.addEventListener('keydown',e=>{
 if(!popup.open&&$('lab').hidden&&!e.defaultPrevented&&!e.target.matches('input,textarea,select')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
 e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)
 }
});
desk();
