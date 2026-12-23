// Stable snapshots keep order across the reader, the lab and cross-year practice.
let activeStudyQueue=null;
const studyId=({y,j})=>y+'-'+j;
const studyById=new Map(studyIndex.map(x=>[studyId(x),x]));
function selectedStudyItems(items){
 return Array.from(new Set(items.map(studyId))).map(id=>studyById.get(id)).filter(Boolean)
}
function captureStudyQueue(){
 const {tab,topic}=studyView;
 const title=tab==='review'?'错题本':tab==='fav'?'收藏':studyTopics[topic]||'顺序练习';
 return {title,view:{...studyView},items:studyResults.slice(),scroll:$('modalBody').scrollTop}
}
function clearStudyQueue(){activeStudyQueue=null}
function studyPosition(){
 return activeStudyQueue?.items.findIndex(x=>x.y===year&&x.j===n)??-1
}
function syncQueueNav(){
 const pos=studyPosition(),prev=$('prior'),next=$('later');
 if(pos<0)clearStudyQueue();
 const at=pos<0?n-1:pos,count=activeStudyQueue?.items.length||entries().length;
 const tag=activeStudyQueue?activeStudyQueue.title+' · 第 '+(at+1)+' / '+count+' 题':'';
 prev.disabled=at<=0;next.disabled=at>=count-1;
 const name=activeStudyQueue?.view?.tab==='review'?'下道错题':'下一题';
 next.textContent=name;
 if(activeStudyQueue){
  const badge=document.createElement('small');badge.className='hSeq';badge.textContent=(at+1)+'/'+count;next.append(badge)
 }
 for(const btn of [prev,next]){
  const action=btn===prev?'上一题':name;
  btn.title=tag?tag+' · '+action:action;btn.setAttribute('aria-label',btn.title)
 }
 $('pick').title=tag?'返回 '+tag:'选题'
}
function moveQueue(delta){
 const pos=studyPosition();
 if(pos<0){if(question(n+delta))launch(n+delta);return}
 const item=activeStudyQueue.items[pos+delta];
 if(item)studyLaunch(item.y,item.j,activeStudyQueue)
}
function returnStudyHub(queue=activeStudyQueue){
 studyPause();
 if(!queue)return menu();
 if(queue.back)return queue.back();
 if(queue.view){
  studyView={...queue.view};studyHub();$('modalBody').scrollTop=queue.scroll||0;return
 }
 studySetList(queue)
}
function openStudySet(items,title='同类练习'){
 const selected=selectedStudyItems(items);
 if(!selected.length){note('当前没有匹配的题目');return}
 studyRead(selected[0].y,selected[0].j,{items:selected,title:String(title||'同类练习')})
}
function studySetList(queue){
 const content=queue.items.map(({y,j,q,label},i)=>`<button data-at="${i}"><b>${pad(i+1)}</b> ${studyEsc(q.title)}<small>${y} · 第${j}题 · ${label}</small></button>`).join('');
 openDialog(studyEsc(queue.title)+' · '+queue.items.length+' 题','<div class="hSetList">'+content+'</div>',
 '<button id="hChoose">全部题目</button><button class="primary" id="hToBuild">用这些题组卷</button>','hSetBox');
 popup.querySelectorAll('[data-at]').forEach(btn=>btn.onclick=()=>{const {y,j}=queue.items[+btn.dataset.at];studyRead(y,j,queue)});
 $('hChoose').onclick=()=>menu();$('hToBuild').onclick=()=>studyBuilder(queue.items)
}
// Called once on submission. Reopening a graded result uses studyEvaluate, with no side effects.
function recordSolo(y,j,selected,independent=true){
 const answer=normalize(selected);
 if(!answer||j>10||j<1||j<=7&&answer.length!==1)return studyEvaluate(y,j,'');
 studySelect(y,j,answer);
 studyData(y,j).checked=answer;delete studyData(y,j).drafting;
 const result=studyEvaluate(y,j,answer);learnRate(y,j,result.correct,independent);
 return result
}

// Custom papers have their own answer sheet. One saved draft and one submitted paper.
let buildDraft=studyLoad('buildDraft',null),buildReport=studyLoad('buildReport',null);
const studyLevels=['基础','进阶','综合','实验探究','挑战'];
const studyTypes=[...new Set(studyIndex.map(x=>kind(x.j,x.y)))];
function studyBuilder(items=[]){
 studyPause();
 const picks=new Set(selectedStudyItems(items).map(studyId));
 const select=(id,title,options)=>`<select id="${id}" aria-label="${title}"><option value="">${title}</option>${studyOptions(options,'')}</select>`;
 const options=labels=>labels.map((s,k)=>[k,s]);
 const source=`<div class="hBuildFilters">
 ${select('bYear','全部年份',studyYears.map(y=>[y,y+' 年']))}
 ${select('bTopic','全部考点',options(studyTopics))}
 ${select('bType','全部题型',options(studyTypes))}
 ${select('bLevel','参考难度',options(studyLevels))}
 </div>
 <div class="hBuildSummary">${buildDraft?'<button id="bResume">继续上次作答</button>':''}${buildReport?'<button id="bScore">上次成绩</button>':''}<span>按卷面题序估算难度，可跨年份选题</span></div>
 <div class="hBuildActions"><span id="bMatches"></span><label>抽取 <input type="number" min="1" max="76" value="5" id="bCount"> 题</label><button id="bDraw">随机选</button><button id="bAll">全选筛选结果</button></div>
 <div id="bList"></div>`;
 openDialog('自定义组卷',source,'<button id="bBack">选题</button><button id="bClear">清空选择</button><span id="bTotal" aria-live="polite"></span><button id="bCreate" class="primary">开始作答</button>','hBuilder');
 if($('bResume'))$('bResume').onclick=()=>studyQuiz(buildDraft.at);
 if($('bScore'))$('bScore').onclick=()=>studyQuizReport();
 const list=$('bList');
 let matched=[];
 const update=()=>{
  const sum=[...picks].reduce((acc,id)=>{const x=studyById.get(id);return acc+score(x.j,x.y)},0);
  $('bTotal').textContent='已选 '+picks.size+' 题 · '+sum+' 分';
  $('bClear').disabled=$('bCreate').disabled=picks.size===0;
  for(const checkbox of list.querySelectorAll('input'))checkbox.checked=picks.has(checkbox.value)
 };
 const filter=()=>{
  const [y,topic,type,level]=[...popup.querySelectorAll('.hBuildFilters select')].map(el=>el.value);
  matched=studyIndex.filter(x=>(!y||x.y===+y)&&(!topic||x.subject===+topic)&&(!type||kind(x.j,x.y)===studyTypes[type])&&(!level||level5(x.j,x.y)===studyLevels[level]));
  $('bMatches').textContent='符合 '+matched.length+' 题';
  $('bDraw').disabled=$('bAll').disabled=!matched.length;
  list.innerHTML=matched.map(x=>`<label><input type="checkbox" value="${studyId(x)}"><span>${studyEsc(x.q.title)}<small>${x.y} · 第${x.j}题 · ${x.label}</small></span><b>${score(x.j,x.y)} 分</b></label>`).join('')||'<p class="hEmpty">暂无匹配题目，试试调整筛选条件。</p>';
  list.scrollTop=0;update()
 };
 popup.querySelectorAll('.hBuildFilters select').forEach(el=>el.onchange=filter);
 list.onchange=e=>{if(e.target.checked)picks.add(e.target.value);else picks.delete(e.target.value);update()};
 $('bBack').onclick=()=>menu();
 $('bClear').onclick=()=>{picks.clear();update()};
 $('bAll').onclick=()=>{matched.forEach(x=>picks.add(studyId(x)));update()};
 $('bDraw').onclick=()=>{
  const amount=Math.min(matched.length,Math.max(1,Math.floor(+$('bCount').value||1)));
  const random=matched.map(studyId);
  for(let k=random.length-1;k>0;k--){const i=Math.floor(Math.random()*(k+1));[random[k],random[i]]=[random[i],random[k]]}
  random.forEach(id=>picks.delete(id));random.slice(0,amount).forEach(id=>picks.add(id));$('bCount').value=amount;update()
 };
 $('bCreate').onclick=()=>{
  if(!picks.size)return;
  if(buildDraft&&!confirm('开始新试卷将替换未完成的自组卷草稿，是否继续？'))return;
  const ids=studyIndex.filter(x=>picks.has(studyId(x))).sort((a,b)=>a.j-b.j||b.y-a.y).map(studyId);
  buildDraft={ids,at:0,work:{}};studyQuiz(0)
 };
 filter()
}
function studyQuiz(at){
 const paper=buildDraft,{ids,work}=paper,id=ids[at],{y,j,q}=studyById.get(id);
 paper.at=at;
 const header=`<strong>自组卷 · ${at+1} / ${ids.length}</strong><span>${y} 第${j}题　${score(j,y)} 分</span><button id="hExamZoom" aria-label="放大原题">${ic('zoom')}</button>`;
 const body=`<div class="hOrig hExamItem"><img alt="${studyEsc(q.title)}" src="${q.img}"></div>`;
 const foot=`<div class="hExamResponse">${j<=10?`<span>${kind(j,y)}</span>${[...'ABCD'].map(k=>`<button data-alt="${k}">${k}</button>`).join('')}`:`<textarea id="hWrite" rows="2" maxlength="1800" aria-label="解答" placeholder="输入解答要点，或在纸上完成">${studyEsc(work[id])}</textarea><button id="hPaper">纸上已答</button>`}</div>
 <div class="hReadBar"><button id="bPrev" ${at===0?'disabled':''}>上一题</button><select id="bJump" aria-label="跳到试题"></select><button id="bNext" ${at===ids.length-1?'disabled':''}>下一题</button><button class="primary" id="bSubmit">交卷</button></div>`;
 openDialog(header,body,foot,'reader hQuiz');
 const item=popup.querySelector('.hExamItem');
 $('hExamZoom').onclick=()=>{
  const large=item.style.width!=='175%';item.style.width=large?'175%':'100%';$('modalBody').scrollLeft=0;
  $('hExamZoom').setAttribute('aria-label',large?'恢复大小':'放大原题');$('hExamZoom').innerHTML=ic(large?'homeMinus':'zoom')
 };
 const answered=key=>!!work[key]?.trim();
 const sync=()=>{
  for(const b of popup.querySelectorAll('[data-alt]')){
   const yes=(work[id]||'').includes(b.dataset.alt);
   b.classList.toggle('hDone',yes);b.setAttribute('aria-pressed',String(yes))
  }
  $('hPaper')?.classList.toggle('hDone',work[id]==='纸上已答');
  $('bJump').innerHTML=studyOptions(ids.map((key,i)=>[i,'第 '+(i+1)+' 题 · '+(answered(key)?'已答':'未答')]),at);
  studySave('buildDraft',paper)
 };
 popup.querySelectorAll('[data-alt]').forEach(b=>b.onclick=()=>{work[id]=studyMarkValue(j,work[id]||'',b.dataset.alt);sync()});
 if($('hWrite')){
  $('hWrite').oninput=e=>{work[id]=e.target.value;sync()};
  $('hPaper').onclick=()=>{if(work[id]&&work[id]!=='纸上已答')return $('hWrite').focus();$('hWrite').value=work[id]=work[id]?'':'纸上已答';sync()}
 }
 $('bPrev').onclick=()=>studyQuiz(at-1);$('bNext').onclick=()=>studyQuiz(at+1);
 $('bJump').onchange=e=>studyQuiz(+e.target.value);
 $('bSubmit').onclick=()=>{
  const left=ids.filter(key=>!answered(key)).length;
  const submit=()=>{
   if(buildDraft!==paper)return;
   for(const key of ids){
    const x=studyById.get(key);
    if(x.j<=10&&answered(key))learnRate(x.y,x.j,studyEvaluate(x.y,x.j,work[key]).correct)
   }
   buildReport={ids,work,self:{}};studySave('buildReport',buildReport);
   buildDraft=null;studySave('buildDraft',null);studyQuizReport()
  };
  openDialog('提交这份练习？',`<p>共 ${ids.length} 题，${left?'还剩 '+left+' 题未作答':'已全部作答'}。交卷后可核对答案，主观题对照自评。</p>`,
  '<button id="bResume">继续作答</button><button id="bConfirm" class="primary">确认交卷</button>','hExamAsk');
  $('close').onclick=$('bResume').onclick=()=>studyQuiz(at);$('bConfirm').onclick=submit
 };
 sync()
}
function studyQuizReport(){
 const {ids,work,self}=buildReport,items=ids.map(id=>studyById.get(id));
 let actual=0,total=0;
 const table=items.map(({y,j,q},i)=>{
  const id=ids[i],r=j<=10?studyEvaluate(y,j,work[id]||''):null;
  actual+=r?.points||0;total+=score(j,y);
  return `<details><summary><b>${pad(i+1)}</b>${studyEsc(q.title)}<span class="${r?.correct?'hOK':r?'hErr':''}">${r?r.points+' 分':'对照自评'}</span></summary>
  <div><p>${y} 年第 ${j} 题　·　${score(j,y)} 分</p><p class="hMine">我的作答　${studyEsc(work[id]||'未作答')}</p><p>参考答案　${studyEsc(q.answer)}</p>
  <div class="hSelf">${r?'':`<label>自评分　<input type="number" min="0" max="${score(j,y)}" step="1" value="${self[id]??''}" data-grade="${i}"> / ${score(j,y)}</label>`}
  <button data-revisit="${i}">查看真题</button><button data-labgo="${i}">实验讲解 ${ic('right')}</button></div></div></details>`
 }).join('');
 openDialog('自组卷 · 成绩单',`<div class="hGrades"><b id="bPoints"></b><span>${ids.length} 道题 · 选择题 ${actual} 分</span></div><p class="hFine">多选漏选无错选估 3 分。展开主观题，对照答案填写分数。未评分按 0 分估算。</p><div class="hResults">${table}</div>`,
 '<button id="bAgain">调整组卷</button><button id="bWrong">错题本</button><button id="bDone" class="primary">完成</button>','hQuizResult');
 const queue={title:'自组卷',items,back:()=>studyQuizReport()};
 const show=()=>{$('bPoints').textContent='当前估分 '+(actual+Object.values(self).reduce((a,b)=>a+b,0))+' / '+total};
 show();
 for(const el of popup.querySelectorAll('[data-grade]')){
  const i=+el.dataset.grade,id=ids[i],{y,j}=items[i];
  el.oninput=()=>{
   if(el.value==='')delete self[id];
   else{self[id]=Math.max(0,Math.min(Math.round(+el.value),score(j,y)));el.value=self[id]}
   studySave('buildReport',buildReport);show()
  };
  el.onchange=()=>{if(self[id]!==undefined)setStudyMaster(y,j,self[id]===score(j,y))}
 }
 popup.querySelectorAll('[data-revisit]').forEach(b=>b.onclick=()=>{const {y,j}=items[+b.dataset.revisit];studyRead(y,j,queue)});
 popup.querySelectorAll('[data-labgo]').forEach(b=>b.onclick=()=>{const {y,j}=items[+b.dataset.labgo];studyLaunch(y,j,queue)});
 $('bDone').onclick=()=>popup.close();$('bAgain').onclick=()=>studyBuilder(items);$('bWrong').onclick=()=>menu('review')
}
