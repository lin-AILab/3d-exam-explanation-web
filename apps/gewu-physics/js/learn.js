// A question has three distinct coordinates: printed part, scene group and spoken line.
// Only the original media clock changes the experiment, subtitles and handwriting.
const modes5={listen:'连续精讲',guide:'启发学习',solo:'自主练习'};
let path5=Object.hasOwn(modes5,getPref('path','listen'))?getPref('path','listen'):'listen';
let lesson5,parts5=[],quiz5=[],until5=-1,pending5=null,asked5=new Set(),requested5=null;
let flags5=getPref('flags5',{}),notes5=getPref('notes5',{}),estimates5=[],explicitPlay5=false;
function courseOf(y,j){
 const q=entries(y)[j-1];
 if(q.course)return q.course;
 const p=predictFor(y,j);
 return {pitfall:q.lines.at(-1)[2],parts:[[1,q.title]],quiz:[[1,p.question,p.options,p.correct,q.summary,p.why]]}
}
function partOf(r){return Math.max(0,parts5.findLastIndex(p=>p[0]<=r+1))}
function lastOfPart(i){return (parts5[i+1]?.[0]??rows.length+1)-2}
function partName(i){return parts5.length>1?'第'+(i+1)+'问':'全题'}
function pathLabel(){
 $('learnPath').querySelector('span').textContent=modes5[path5];
 $('learnPath').setAttribute('aria-label',modes5[path5]+'，选择学习方式');
 lab.dataset.learning=path5
}
function prepareLesson(){
 lesson5=courseOf(year,n);parts5=lesson5.parts;quiz5=lesson5.quiz;
 explicitPlay5=requested5!==null;
 if(requested5!==null){secs=timeline[requested5]?.[0]??0;requested5=null}
 else if(path5==='solo')secs=0;
 until5=-1;pending5=null;asked5.clear();
 estimates5=timeline.map((_,r)=>getPref('dwellStep.'+activeKey+'.'+r,null));
 $('recap5').hidden=true;
 pathLabel()
}
function styleLesson(){
 const context=question().summary;
 $('abstract').innerHTML=studyEsc(context).replace(/(?<![a-zA-Z])([a-zA-Zα-ωΑ-Ωℓ])(?![a-zA-Z])/gu,'<span data-symbol5="$1">$1</span>');
 const symbols=new Set(Array.from($('abstract').querySelectorAll('[data-symbol5]'),el=>el.dataset.symbol5));
 $('questions5').innerHTML=parts5.length<2?'':parts5.map(([t,title],i)=>
  '<button data-qpart="'+i+'" title="'+studyEsc(title)+'" aria-label="'+partName(i)+' '+studyEsc(title)+'">'+partName(i)+'</button>').join('');
 for(const [j,b] of Array.from($('parts').children).entries()){
  b.firstElementChild.textContent=pad(groupStart(j)+1);
  b.querySelector('.explain').textContent='';
  b.setAttribute('aria-label','转到第 '+(groupStart(j)+1)+' 步 '+steps[j][0]);
 }
 for(const [r,{el,words}] of blocks.entries()){
  // Keep one span per original glyph: handwriting duration and timing remain unchanged.
  const t=words.textContent;
  const quantities=new Set(symbols);
  for(const m of t.matchAll(/(?<![a-zA-Z])([a-zA-Zα-ωΑ-Ωℓ])(?![a-zA-Z])/gu)){
   quantities.add(m[0]);words.children[Array.from(t.slice(0,m.index)).length]?.classList.add('variable5')
  }
  for(const token of el.querySelectorAll('.eqn mi')){
   const symbol=token.textContent.normalize('NFKC');
   if(quantities.has(symbol))token.dataset.match5=symbol
  }
  for(const [cls,re] of [
   ['fact5',/光滑|等高|等长|等大|初速为零|速度为零|静止|恒定|缓慢|垂直|平行|匀速|匀强|不变|相同|相等|保持不变|恰好|一半|已知|[0-9.]+\s*(?:m\/s²|m\/s|cm|mm|kg|V|Ω|N|°|m|s)/gu],
   ['idea5',/守恒|平衡|联立|代入|作图|相消|合并|分解|消去|动能定理|牛顿第二定律|正交分解|对称|相似|两式相除|斜率/gu],
   ['warn5',/注意|不能|不可|不要|并非|反向|反号|临界|不做功|不超过|不小于|至少|至多|忽略|舍去/gu]
  ])for(const match of t.matchAll(re)){
    const from=Array.from(t.slice(0,match.index)).length,sz=Array.from(match[0]).length;
    for(let j=0;j<sz;j++){
     const glyph=words.children[from+j];if(!glyph)continue;
     glyph.classList.add(cls);
     if(cls==='fact5'&&sz<=6)glyph.classList.add(j===0?'first5':j===sz-1?'last5':'mid5')
    }
  }
  el.classList.toggle('result5',r===lastOfPart(partOf(r)));
  el.classList.toggle('marked5',!!flags5[activeKey+'.'+r]);
  if(parts5.length>1&&r===lastOfPart(partOf(r)))el.querySelector('b').dataset.part=partName(partOf(r))+'小结';
 }
}
function highlightLesson(){
 if(!lesson5||line<0)return;
 const i=partOf(line),several=parts5.length>1;
 const targets=new Set(Array.from(blocks[line].el.querySelectorAll('[data-match5]'),m=>m.dataset.match5));
 for(const mark of $('abstract').querySelectorAll('[data-symbol5]'))mark.classList.toggle('match5',targets.has(mark.dataset.symbol5));
 $('current5').textContent=(several?partName(i)+' · ':'')+steps[current][0]+' · '+(line+1)+'/'+rows.length;
 $('outline5').setAttribute('aria-label','分问目录，'+$('current5').textContent);
 $('outline5').title='分问目录 · '+parts5[i][1];
 press($('hard5'),!!flags5[activeKey+'.'+line]);
 for(const b of $('questions5').children)press(b,+b.dataset.qpart===i);
 for(const [k,b] of Array.from($('parts').children).entries()){
  const a=groupStart(k),end=k+1<steps.length?groupStart(k+1)-1:rows.length-1;
  const start=Math.max(a,parts5[i][0]-1);
  b.hidden=several&&(end<parts5[i][0]-1||a>lastOfPart(i));
  const first=(b.hidden?a:start)+1,last=Math.min(end,lastOfPart(i))+1;
  b.firstElementChild.textContent=first<last?pad(first)+'–'+pad(last):pad(first);
  b.querySelector('.explain').textContent=k===current?rows[line][1]:k<current||path5==='listen'?rows[b.hidden?a:start][1]:'';
  b.querySelector('span').textContent=path5!=='listen'&&k>current?'待推导':steps[k][0];
  b.title=k>current&&path5!=='listen'?'转到这一步':rows[b.hidden?a:start][1];
  b.setAttribute('aria-label','转到第'+first+'步，'+b.querySelector('span').textContent);
 }
 $('recap5').hidden=true;
 $('compactTitle').dataset.qnum=pad(n)+(several?' · 第'+(i+1)+'问':' · 题目');
 if(!arriving||!scrubbing)pointStep()
}
function lessonRecap(){
 const b=$('recap5');
 b.innerHTML='<b>易错点</b> '+studyEsc(lesson5.pitfall)+'<strong>本题笔记与同类练习 ›</strong>';
 b.hidden=false;
 if(!detached)chalkView.scrollTop=chalkView.scrollHeight;
}
function showEstimate(){
 if(!rows.length||line<0)return;
 const speed=+$('speed').value;
 estimates5[line]=customDwell;
 const approx=(from=0)=>estimates5.slice(from).reduce((sum,x)=>sum+(validDwell(x)?x:defaultDwell),0);
 const left=secs>=length&&!dwell?0:Math.max(0,(length-secs)/speed+approx(line)-(dwell?dwellElapsed()/1000:0));
 const text=held?'点击继续':hold?'手动继续':loopStep?'本步循环':left?'约余 '+stamp(Math.round(left)):'已讲完';
 $('left5').textContent=text;
 $('duration5').title=$('duration5').ariaLabel=hold||loopStep?text+' · 点击查看时间':text+' · 全题约 '+stamp(Math.round(length/speed+approx()))+'（含板书停留，不计答题等待）';
}
$('duration5').onclick=()=>{
 showEstimate();
 const wait=estimates5.reduce((s,x)=>s+(validDwell(x)?x:defaultDwell),0),play=length/(+$('speed').value);
 note(hold||loopStep?'讲解用时 '+stamp(Math.round(play))+'，'+(hold?'每步等你继续':'本步循环中'):'讲解 '+stamp(Math.round(play))+' ＋ 板书停留 '+wait+' 秒，全题约 '+stamp(Math.round(play+wait))+'（不计答题等待）')
};
function markHard(r){
 const key=activeKey+'.'+r;
 if(flags5[key])delete flags5[key];else flags5[key]=true;
 if(!setPref('flags5',flags5))note('本次标记仅在当前页面保留');
 blocks[r].el.classList.toggle('marked5',!!flags5[key]);
 if(r===line)press($('hard5'),!!flags5[key]);
 return !!flags5[key]
}
$('hard5').onclick=()=>note(markHard(line)?'已标为疑难，可在复习指南中回听':'已取消本步疑难');
$('questions5').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const r=parts5[+b.dataset.qpart][0]-1;
 until5=-1;if(running)haltPlay();
 startAt5(r)
};
$('parts').addEventListener('click',e=>{
 const b=e.target.closest('[data-step]');if(!b)return;
 const r=Math.max(groupStart(+b.dataset.step),parts5[partOf(line)][0]-1);
 e.stopPropagation();
 if(path5==='guide'&&!asked5.has(r)&&quizFor5(r)){if(running)haltPlay();startAt5(r)}
 else jumpTo(r)
});
function openOutline(){
 studyPause();const list=parts5.map(([r,title],i)=>{
  const a=r-1,b=lastOfPart(i);
  return '<section><header><strong>'+partName(i)+'　'+studyEsc(title)+'</strong><button data-range="'+i+'">'+ic('play')+' 只听本问</button></header>'+
   rows.slice(a,b+1).map((v,u)=>{
    const k=u+a;
    return '<div class="mapRow5 '+(k===line?'here5':'')+'"><button data-read5="'+k+'"><em>'+pad(k+1)+'</em><span>'+studyEsc(v[1])+'</span><small>'+clockText(timeline[k][0])+'</small></button><button data-mark5="'+k+'" aria-label="标记第'+(k+1)+'步疑难" aria-pressed="'+!!flags5[activeKey+'.'+k]+'">'+ic('bulb')+'疑难</button></div>'
   }).join('')+'</section>'
 }).join('');
 openDialog('分问目录 · '+question().title,list,'<button id="showAll5">完整板书</button><button id="noLimit5" class="primary">从本步连讲</button>','learn5 map5');
 popup.querySelectorAll('[data-mark5]').forEach(b=>b.onclick=()=>press(b,markHard(+b.dataset.mark5)));
 popup.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{const i=+b.dataset.range;popup.close();until5=lastOfPart(i);startAt5(parts5[i][0]-1)});
 popup.querySelectorAll('[data-read5]').forEach(b=>b.onclick=()=>{popup.close();until5=-1;startAt5(+b.dataset.read5)});
 $('showAll5').onclick=()=>showScript(true);
 $('noLimit5').onclick=()=>{popup.close();until5=-1;startAt5(line)};
 popup.querySelector('.here5')?.scrollIntoView({block:'nearest'})
}
$('outline5').onclick=$('miniMap5').onclick=openOutline;
function choosePath(){
 const playing=running;studyPause();
 const desc=['按讲解节奏看实验和板书，保留每步停留与笔速设置。','遇到新问题先预测，提交或跳过后再看老师推导。','从原题独立作答，按需查看提示，再核对答案或听讲。'];
 openDialog('学习方式','<div class="pathList5">'+Object.entries(modes5).map(([id,title],j)=>
  '<button data-path5="'+id+'" aria-pressed="'+(id===path5)+'">'+ic(['play','bulb','pen'][j])+'<span><b>'+title+'</b><small>'+desc[j]+'</small></span>'+ic('check')+'</button>').join('')+'</div>','<small>下次打开会沿用所选方式</small><button id="cancelPath5">返回</button>','learn5');
 $('cancelPath5').onclick=()=>{popup.close();if(playing)startPlay()};
 popup.querySelectorAll('[data-path5]').forEach(b=>b.onclick=()=>{
  path5=b.dataset.path5;pathLabel();setPref('path',path5);
  asked5.clear();until5=-1;popup.close();releaseChallenge(line);highlightLesson();
  if(path5==='listen'){startPlay();return}
  if(path5==='solo'){soloPractice();return}
  challenge5(quiz5.findLast(q=>q[0]<=line+1)||quiz5[0],line)
 })
}
$('learnPath').onclick=choosePath;
function startLearning(){
 if(explicitPlay5){asked5.add(quiz5.findLast(q=>q[0]<=line+1)[0]-1);startPlay();writeQuick();return true}
 if(path5==='solo'){player();soloPractice();return false}
 if(path5==='guide'){
  const q=quiz5.findLast(q=>q[0]<=line+1)||quiz5[0];
  player();challenge5(q,line);return false
 }
 startPlay();writeQuick();return true
}
function quizFor5(r){return quiz5.find(q=>q[0]===r+1)}
function needsStop(next){return next>until5&&until5>=0||path5==='guide'&&!asked5.has(next)&&!!quizFor5(next)}
function interceptStep(next){
 if(!needsStop(next))return false;
 const end=timeline[next]?.[0]??length;
 if(running){track.pause();secs=next<rows.length?end-.01:length;haltPlay()}
 held=false;
 if(until5>=0&&next>until5){
  until5=-1;
  if(next>=rows.length){finishLesson();return true}
  held=true;player();note('本问讲完了，点击播放继续下一问');return true
 }
 challenge5(quizFor5(next),next);return true
}
function releaseChallenge(r){
 lab.classList.remove('awaiting5');pending5=null;
 if(until5>=0&&(r>until5||partOf(r)!==partOf(until5)))until5=-1
}
function startAt5(r){
 const q=quizFor5(r);
 if(path5==='guide'&&q&&!asked5.has(r)){challenge5(q,r);return}
 jumpTo(r,true)
}
function askCurrent(){
 studyPause();
 const q=quiz5.findLast(q=>q[0]<=line+1)||quiz5[0];
 challenge5(q,line)
}
function resumeChallenge(){
 if(!pending5){releaseChallenge(line);return}
 if(pending5.solo)soloPractice();else challenge5(pending5.q,pending5.r)
}
function challenge5(q,r){
 studyPause();const [at,prompt,opts,correct,hint,why]=q;
 pending5={q,r};lab.classList.add('awaiting5');
 openDialog(partName(partOf(at-1))+' · 先预测，再实验',
  '<div class="ask5"><details><summary>查看题目</summary><img alt="试题原文" src="'+question().img+'"></details><h2>'+studyEsc(prompt)+'</h2>'+
  opts.map((s,i)=>'<button class="ans5" data-guess="'+i+'"><b>'+('ABCD'[i])+'</b>'+studyEsc(s)+'</button>').join('')+
  '<p id="why5" role="status" hidden></p></div>',
  '<button id="hint5">查看提示</button><button id="skip5">跳过</button><button id="check5" class="primary" disabled>提交答案</button>','learn5');
 let chosen5=-1,graded=false;
 const buttons=[...popup.querySelectorAll('[data-guess]')];
 const info=(s)=>{$('why5').textContent=s;$('why5').hidden=false;$('why5').scrollIntoView({block:'nearest'})};
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(graded)return;
  chosen5=i;buttons.forEach((a,k)=>press(a,k===i));$('check5').disabled=false
 });
 $('hint5').onclick=()=>info(hint);
 const go=()=>{asked5.add(at-1);popup.close();releaseChallenge(r);jumpTo(r,true)};
 $('skip5').onclick=go;
 $('check5').onclick=()=>{
  if(graded)return go();
  if(chosen5<0)return;
  graded=true;
  buttons.forEach((a,k)=>{a.disabled=true;a.classList.toggle('right5',k===correct);a.classList.toggle('wrong5',k===chosen5&&k!==correct)});
  info((chosen5===correct?'答对了。':'应选 '+('ABCD'[correct])+'。')+why);
  $('check5').textContent='听老师讲';$('skip5').hidden=$('hint5').hidden=true
 }
}
function soloPractice(){
 studyPause();pending5={solo:true};lab.classList.add('awaiting5');
 const choice=n<=10;let selected='',count=0,graded=false;
 openDialog(year+' 年 · 第 '+n+' 题　自主练习','<div class="solo5"><img alt="'+studyEsc(question().title)+'" src="'+question().img+'"></div><div class="soloBar5">'+
  (choice?'<span>'+kind(n)+'</span>'+Array.from('ABCD',s=>'<button data-answer5="'+s+'">'+s+'</button>').join(''):'<label for="scratch5">解题思路</label><textarea id="scratch5" rows="3" placeholder="在这里记录思路，也可以在纸上演算"></textarea>')+
  '</div><div id="why5" hidden aria-live="polite"></div>',
  '<button id="hint5">分步提示</button><button id="check5" '+(choice?'disabled':'')+'>'+(choice?'核对答案':'查看答案')+'</button><button class="primary" id="go5">听讲解</button>','learn5 practice5');
 if(!choice){$('scratch5').value=notes5[activeKey]||'';$('scratch5').oninput=()=>saveText5($('scratch5').value)}
 const opts=[...popup.querySelectorAll('[data-answer5]')];
 opts.forEach(b=>b.onclick=()=>{
  if(graded)return;
  selected=studyMarkValue(n,selected,b.dataset.answer5);
  opts.forEach(a=>press(a,selected.includes(a.dataset.answer5)));$('check5').disabled=!selected
 });
 const info=s=>{const el=$('why5');el.hidden=false;el.textContent=s;el.scrollIntoView({block:'nearest'})};
 const hints=quiz5.map(a=>a[4]).concat(rows.map(a=>a[2]));
 $('hint5').onclick=()=>{info('提示 '+(count+1)+'　'+hints[count++]);$('hint5').disabled=count>=hints.length};
 $('check5').onclick=()=>{
  if(graded){soloPractice();return}
  if(choice){
   const res=recordSolo(year,n,selected,count===0);
   opts.forEach(b=>{b.disabled=true;b.classList.toggle('right5',res.answer.includes(b.dataset.answer5))});
   info((res.correct?'回答正确。':'参考答案 '+res.answer+'。')+'得 '+res.points+' 分。'+lesson5.pitfall)
  }else info(question().answer+'　易错点　'+lesson5.pitfall);
  graded=true;$('hint5').hidden=true;$('check5').textContent='重新作答'
 };
 $('go5').onclick=()=>{popup.close();releaseChallenge(0);jumpTo(0,true)}
}
popup.addEventListener('close',()=>{
 if(!popup.open&&pending5&&!lab.hidden){
  const target=pending5.r;
  if(target>line)held=true;
  if(pending5.q)asked5.add(pending5.q[0]-1);
  releaseChallenge(line)
 }
});
