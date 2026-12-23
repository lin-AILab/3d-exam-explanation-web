// The hub uses the same records, bookmarks and lesson steps as the reader and lab.
const hubNarrow8=matchMedia('(max-width:780px), (max-height:490px)');
const idHub8=x=>x.y+'.'+x.j;
const noteHub8=x=>String(notes5[idHub8(x)]||'').trim();
const markedHub8=(x,i)=>!!flags5[idHub8(x)+'.'+i];
function isInHub8(x,tab){
 const s=studyData(x.y,x.j);
 switch(tab){
  case 'recent':return !!s.visited;
  case 'mine':return !!noteHub8(x);
  case 'hard':return x.q.lines.some((a,i)=>markedHub8(x,i));
  case 'review':return !!s.needs;
  case 'fav':return !!s.fav;
  default:return true
 }
}
function findReview8(x,tab,term){
 const match=t=>String(t).toLowerCase().replaceAll(' ','').includes(term);
 return (tab==='mine'&&match(noteHub8(x)))||(tab==='hard'&&x.q.lines.some((a,i)=>markedHub8(x,i)&&match(a[1])))
}
function recentAt8(x){
 const s=studyData(x.y,x.j);
 return Math.max(s.last||0,s.seenAt||0)
}
function emptyHub8(tab){
 return {recent:'打开原题或互动实验后，可以在这里继续学习。',review:'答错的题目和主动加入复习的题目会显示在这里。',fav:'点亮题目右侧的星标，就能收藏这道题。',mine:'在课堂笔记中记下解题思路，随时回到这里查阅。',hard:'在讲解中标记疑难，就能在这里回听相应的步骤。'}[tab]||'当前条件下没有题目'
}
function reviewRows8(x,tab){
 const jump=(i,label)=>'<button data-hear8="'+idHub8(x)+'.'+i+'">'+ic('play')+studyEsc(label)+'</button>';
 if(tab==='hard'){
  const marked=x.q.lines.map((a,i)=>markedHub8(x,i)?jump(i,'第 '+(i+1)+' 步 · '+a[1]):'').join('');
  return '<div class="hReview8">'+marked+'</div>'
 }
 if(tab==='mine'){
  const t=noteHub8(x);
  const copy=t.length>100||t.split('\n').length>3?'<details><summary>'+studyEsc(t.slice(0,42).replaceAll('\n',' '))+'…</summary><p>'+studyEsc(t)+'</p></details>':'<p>'+studyEsc(t)+'</p>';
  return '<div class="hReview8">'+copy+jump(0,'重听本题')+'</div>'
 }
 if(tab==='recent'){
  const saved=bookmarkTime(idHub8(x),getPref('where.'+idHub8(x),0));
  if(!saved)return '';
  let i=0;
  x.q.sync.t.forEach((r,k)=>{if(r[0]<=saved)i=k});
  const a=x.q.lines[i];
  if(a)return '<div class="hReview8">'+jump(i,'继续第 '+(i+1)+' 步 · '+a[1])+'</div>'
 }
 return ''
}
function listenFromHub8(id){
 const [y,j,r]=id.split('.').map(Number);
 const queue=captureStudyQueue();
 queue.title=studyTabNames[studyView.tab];
 loadAt5(y,j,r);activeStudyQueue=queue;syncQueueNav()
}
function hubTabs8(tab){
 const icon={list:'grid',recent:'homeClock',review:'reset',fav:'homeStar',hard:'bulb',mine:'pen',stats:'homeChart',exam:'homeCard',build:'homeList'};
 const buttons=Object.entries(studyTabNames).map(([k,t])=>'<button data-hub="'+k+'" aria-pressed="'+(tab===k)+'">'+ic(icon[k])+t+'<small hidden></small></button>').join('');
 return '<nav class="hTabs" aria-label="学习中心">'+buttons+
 '<div class="hHubTools"><button id="hOpenGuide">'+ic('homeCard')+'复习指南</button></div></nav>'
}
function updateHubTotals8(){
 for(const b of popup.querySelectorAll('.hTabs button[data-hub]')){
  const key=b.dataset.hub;
  if(!['recent','review','fav','mine','hard'].includes(key))continue;
  const badge=b.querySelector('small');
  const count=studyIndex.filter(x=>isInHub8(x,key)).length;
  badge.textContent=count;badge.hidden=!count
 }
}
function alignHub8(nav){
 const tools=popup.querySelector('.hHubTools');
 if(!nav||!tools)return;
 if(hubNarrow8.matches)$('close').before(tools);else nav.append(tools);
 updateHubTotals8();
 const current=nav.querySelector('[aria-pressed=true]');
 if(!current)return;
 if(hubNarrow8.matches)nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
 else if(current.offsetTop+current.offsetHeight>nav.clientHeight)nav.scrollTop=current.offsetTop+current.offsetHeight-nav.clientHeight
}
hubNarrow8.addEventListener('change',()=>alignHub8(popup.querySelector(':scope>.hTabs')));

// Keep hover information in the margin. On a narrow screen the paper gets priority.
(()=>{
 const onDesk=matchMedia('(hover:hover)');
 let item=null,delay;
 function hide(){
  clearTimeout(delay);item=null;hover5.hidden=true
 }
 function show(target){
  if(!target.isConnected||phone.matches||popup.open||$('desk').hidden)return hide();
  const j=+target.dataset.q,q=entries()[j-1];
  if(!q)return hide();
  const r=target.getBoundingClientRect(),b=book.getBoundingClientRect();
  const left=(r.left+r.right)<innerWidth;
  const space=left?b.left:innerWidth-b.right;
  const meta=studyTopics[studyGroups[year][j-1]]+' · '+level5(j,year)+' · '+score(j)+' 分';
  const time=ic('homeClock')+' 约 '+estimateBook5(year,j);
  hover5.classList.toggle('compact8',space<184);
  hover5.innerHTML=space<184?'<span>'+meta+'　'+time+'</span>':
   '<strong>第 '+j+' 题　'+studyEsc(q.title)+'</strong><span>'+meta+'</span><span>'+q.lines.length+' 步讲解　'+time+'</span>';
  hover5.hidden=false;
  const w=hover5.offsetWidth,h=hover5.offsetHeight;
  const dots=$('dots').getBoundingClientRect();
  const margin=left?dots.left:innerWidth-dots.right;
  const compact=margin>w+24?(left?dots.left-w-14:dots.right+14):(innerWidth-w)/2;
  const x=space<184?compact:left?b.left-w-11:b.right+11;
  const y=space<184?innerHeight-h-5:clamp((r.top+r.bottom-h)/2,b.top,innerHeight-h-14);
  hover5.style.left=x+'px';
  hover5.style.top=(space>=184&&y<innerHeight/2+36&&y+h>innerHeight/2-36?innerHeight/2-44-h:y)+'px'
 }
 function watch(e){
  const next=e.target.closest('.qblock');
  if(next===item)return;
  hide();
  if(!next||phone.matches||e.type==='pointerover'&&!onDesk.matches)return;
  item=next;
  delay=setTimeout(()=>show(next),e.type==='focusin'?0:240)
 }
 book.removeEventListener('pointermove',hoverBook5);
 book.addEventListener('pointerover',watch);
 book.addEventListener('focusin',watch);
 for(const type of ['pointerdown','pointerleave','focusout'])book.addEventListener(type,hide);
 window.addEventListener('resize',hide);
 $('stand').addEventListener('scroll',hide,{passive:true});
 $('bookGuide5').title='复习指南';$('bookGuide5').setAttribute('aria-label','复习指南');
 const original=window.enhanceBook;
 window.enhanceBook=()=>{
  hide();original();
  $('dots').querySelector('.on')?.setAttribute('aria-current','page');
  if(openingSpread8&&!phone.matches&&getPref('singlePage5',false)){
   const btn=$('bookPage5');
   btn.title='恢复单页精读';btn.setAttribute('aria-label',btn.title)
  }
 };
 window.enhanceBook()
})();
