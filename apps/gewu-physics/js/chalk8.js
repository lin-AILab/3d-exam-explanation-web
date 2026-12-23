// An expanded notebook is temporary. The stored board mode, line number, pen
// animations and playback clock all remain owned by the classroom.
let firstChalk8=true,followChalk8=true;
const fullChalk8=()=>boardMode.value==='all'||lab.classList.contains('boardFocus');
function initChalk8(){
 firstChalk8=true;
 resetGesture8();
 window.chalkEmphasis8(getPref('emphasis8',true));
 followChalk8=getPref('follow8',true)!==false;
 attach(false);
 for(const [i,[start,label]] of parts5.entries()){
  const block=blocks[start-1];
  if(block)block.el.dataset.note8=parts5.length>1?'第'+(i+1)+'问　'+label:question().title
 }
}
window.chalkEmphasis8=on=>chalkView.classList.toggle('plain8',!on);
window.chalkFollow8=on=>{
 followChalk8=!!on;
 if(on)attach();
 else{
  chalkView.classList.remove('beyond','trim5');
  attach(false)
 }
};

// A split must preserve the complete MathML tree for each fraction, root,
// subscript, vector and bracketed group. Use measured lengths rather than a
// fixed number of characters. Normal widths always restore the original math.
const wholeFormula8=new WeakMap();
function safeBreak8(math,width){
 const root=math.firstElementChild;
 if(!root||root.localName!=='mrow'||width<=0)return null;
 const left=math.getBoundingClientRect().left,nodes=[...root.children];
 let level=0,best=.87,cut=0;
 for(let i=0;i<nodes.length-1;i++){
  const op=nodes[i];
  if(op.localName!=='mo')continue;
  const s=op.textContent;
  if('(['.includes(s)){level++;continue}
  if(')]'.includes(s)){level=Math.max(0,level-1);continue}
  if(level||i<1||!['=','≈','≤','≥','→','+','−','×'].includes(s))continue;
  const prev=nodes[i-1];
  if(prev.localName==='mo'&&!'°)]'.includes(prev.textContent))continue;
  const fraction=(op.getBoundingClientRect().left-left)/width;
  const cost=Math.max(fraction,1-fraction+.036)+('=≈≤≥→'.includes(s)?0:.14);
  if(cost<best){cut=i;best=cost}
 }
 if(cut===0)return null;
 return [nodes.slice(0,cut),nodes.slice(cut)].map((group,k)=>{
  const row=root.cloneNode(false),part=math.cloneNode(false),wrapper=document.createElement('span');
  row.append(...group.map(node=>node.cloneNode(true)));part.append(row);
  wrapper.className=k?'mathPart8 continuation8':'mathPart8';wrapper.append(part);
  return wrapper
 })
}
function fitBoardMath8(panel){
 const cells=[...panel.querySelectorAll('.ckCell')];
 const split=[];
 for(const cell of cells){
  const original=wholeFormula8.get(cell);
  if(original){
   cell.replaceChildren(...original);
   cell.classList.remove('wrapped8');wholeFormula8.delete(cell)
  }
 }
 const measurements=cells.map(cell=>{
  const math=cell.querySelector('math');
  const container=cell.closest('.ckMath');
  if(!math||!container||!container.clientWidth)return null;
  const font=parseFloat(getComputedStyle(cell).fontSize);
  const ideal=parseFloat(getComputedStyle(container).fontSize);
  if(font<=0||ideal<=0)return null;
  const width=math.getBoundingClientRect().width,comma=cell.querySelector('.ckComma');
  const size=(width+(comma?.getBoundingClientRect().width||0))/font+.45;
  // Slight reduction is fine; split only when a full equation would be tiny.
  const pieces=size*ideal>1.19*container.clientWidth?safeBreak8(math,width):null;
  return {size,pieces,comma}
 });
 cells.forEach((cell,j)=>{
  const item=measurements[j];if(!item)return;
  if(item.pieces){
   wholeFormula8.set(cell,[...cell.childNodes]);
   if(item.comma)item.pieces[1].append(item.comma.cloneNode(true));
   cell.replaceChildren(...item.pieces);
   cell.classList.add('wrapped8');split.push(cell)
  }else cell.style.setProperty('--ck-width',item.size.toFixed(3))
 });
 const sizes=split.map(cell=>{
  const f=parseFloat(getComputedStyle(cell).fontSize);
  const pieces=cell.querySelectorAll('math');
  const a=pieces[0].getBoundingClientRect().width/f;
  const b=(pieces[1].getBoundingClientRect().width+(cell.querySelector('.ckComma')?.getBoundingClientRect().width||0))/f+.88;
  return Math.max(a,b)+.49
 });
 split.forEach((cell,i)=>cell.style.setProperty('--ck-width',sizes[i].toFixed(3)))
}

// Keep the entire current derivation visible. On small screens allow the
// formula to slide into view only once its cue is reached. A partial previous
// step may show its complete final equation, never the tail of a sentence.
function placeChalk8(){
 const row=blocks[line],el=row.el,h=chalkView.clientHeight,top=el.offsetTop;
 const end=top+el.offsetHeight,oversize=el.offsetHeight>h-8;
 const answer=line===blocks.length-1&&(shownAnswer||secs>=length)&&!$('reveal').hidden;
 const ahead=fullChalk8()&&line<blocks.length-1;
 let y=top-5;
 if(answer)y=$('reveal').offsetTop-5;
 else if(oversize){
  if(lit||readAhead||!running)y=end-h+5
 }else if(!ahead)y=Math.min(top-5,end+Math.min(10,(h-el.offsetHeight)*.5)-h);
 const goal=Math.max(0,Math.round(y));
 if(Math.abs(chalkView.scrollTop-goal)>1)chalkView.scrollTop=goal;
 const edge=chalkView.scrollTop;
 let mask=0;
 if(!answer&&edge>3&&top-edge>8){
  const base=chalkView.getBoundingClientRect().top;
  for(let i=line-1;i>=0;i--){
   const prev=blocks[i].el;
   if(prev.offsetTop>=edge)continue;
   const remaining=prev.offsetTop+prev.offsetHeight-edge;
   if(remaining>0){
    const keep=[...prev.querySelectorAll('.ckRow')].find(x=>x.getBoundingClientRect().top>=base+3);
    mask=keep?keep.getBoundingClientRect().top-base-3:remaining
   }
   break
  }
 }
 mask=Math.max(0,Math.min(mask,top-edge-5));
 chalkView.classList.toggle('beyond',mask>0);
 if(mask>0){
  chalkView.style.setProperty('--crop',Math.floor(mask)+'px');
  chalkView.style.setProperty('--fade','3px')
 }
}
let tap8=null,pointer8=null,ignore8=0;
function resetGesture8(){
 clearTimeout(tap8?.timer);tap8=null;pointer8=null;ignore8=0
}
// Only a genuine pointer click is delayed to disambiguate double-click.
// Keyboard and assistive-technology activation retain the normal path.
chalkView.addEventListener('click',e=>{
 if(!e.detail||e.target.closest('#recap5,#reveal')||e.button!==0)return;
 const b=e.target.closest('[data-line]');
 if(b)e.stopPropagation();
 if(performance.now()<ignore8)return;
 if(tap8&&Math.hypot(tap8.x-e.clientX,tap8.y-e.clientY)<28){
  resetGesture8();e.preventDefault();e.stopPropagation();expandBoard();return
 }
 clearTimeout(tap8?.timer);
 const timer=setTimeout(()=>{
  tap8=null;
  if(b?.isConnected&&!b.hidden&&!lab.hidden&&!popup.open&&!$('ink').classList.contains('active'))jumpTo(+b.dataset.line,true)
 },265);
 tap8={x:e.clientX,y:e.clientY,timer}
});
chalkView.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||!mobileLayout.matches||e.target.closest('#recap5,#reveal')){
  pointer8=null;return
 }
 const formula=e.target.closest('.ckCell');
 if(formula&&formula.scrollWidth>formula.clientWidth+3)return;
 pointer8={id:e.pointerId,x:e.clientX,y:e.clientY}
});
chalkView.addEventListener('pointercancel',()=>{pointer8=null});
chalkView.addEventListener('pointerup',e=>{
 if(!pointer8||pointer8.id!==e.pointerId)return;
 const dx=e.clientX-pointer8.x,dy=e.clientY-pointer8.y;
 pointer8=null;
 if(Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.6)return;
 resetGesture8();ignore8=performance.now()+350;
 const target=line+(dx<0?1:-1);
 if(target>=0&&target<rows.length){
  jumpTo(target);if(!followChalk8)scrollChalk(true)
 }
});
