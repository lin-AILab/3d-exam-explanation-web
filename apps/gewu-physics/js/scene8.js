// Space for all stages of the experiment, including the extremes of its
// main control. Keeping this envelope fixed avoids chasing a moving object.
(()=>{
 const bounds={
  2022:[
   [70,24,530,460],[48,0,545,458],[28,38,579,462],[54,33,574,460],
   [10,28,566,460],[30,36,568,439],[58,40,548,456],[56,-44,521,504],
   [14,68,566,435],[60,17,551,460],[15,20,564,459],[43,14,570,451],
   [26,21,571,461],[38,13,560,468],[25,22,575,458],[24,24,567,463]
  ],
  2023:[
   [110,24,510,442],[77,29,447,455],[75,39,571,461],[45,17,561,460],
   [89,47,548,457],[73,46,529,450],[52,62,575,437],[16,20,556,466],
   [70,19,536,434],[34,60,566,425],[43,17,558,460],[53,19,559,459],
   [41,16,567,442],[42,16,527,470],[43,41,583,454]
  ],
  2024:[
   [8,38,570,443],[48,94,542,441],[15,37,572,437],[47,61,561,457],
   [36,28,555,448],[42,23,550,455],[40,17,574,461],[39,17,561,461],
   [160,33,499,448],[16,18,562,460],[18,17,571,460],[41,14,566,456],
   [39,19,533,444],[33,16,576,459],[17,17,593,477]
  ],
  2025:[
   [35,16,584,457],[43,29,551,440],[45,23,555,445],[34,50,566,452],
   [42,50,557,454],[124,17,486,434],[49,73,560,460],[53,35,532,453],
   [58,55,568,459],[56,17,543,460],[4,17,573,459],[32,15,580,460],
   [60,21,573,462],[43,17,558,461],[38,25,593,465]
  ],
  2026:[
   [24,61,576,437],[13,42,535,454],[16,22,573,455],[42,27,575,448],
   [17,35,589,433],[66,15,560,427],[47,17,572,428],[30,15,555,467],
   [12,22,588,468],[22,28,567,467],[32,16,572,460],[34,16,556,460],
   [38,18,591,457],[36,17,578,464],[33,15,571,476]
  ]
 };
 // Select a focus using the same subtitle clock as the player. Match common
 // symbols only in their physical context, e.g. B in "B =" but not "A → B".
 const topics=[
  [/张力|拉力|绳力|支持力/,/张力|拉力|支持力|F合拉|^T[₀₁₂ ]/],
  [/重力/,/重力|^mg(?:$| )/],
  [/电场力/,/F电|电场力/],
  [/场强|电场强度/,/场强|^E(?:$| )/],
  [/磁场|磁感应强度/,/磁场|磁感应|^B [=⊙⊗]/],
  [/(?:^|[^角加])速度|速率|初速|末速/,/(?:^|[^角加])速度|速率|^v(?:$|[ ₀₁₂₃])/],
  [/加速|向心/,/加速|向心|^a(?:$|[ ₁₂])/],
  [/角速度/,/角速度|ω/],
  [/动能/,/动能|Eₖ/],
  [/势能/,/势能|Eₚ/],
  [/动量|冲量/,/动量|冲量|^p /],
  [/功率/,/功率|^P =/],
  [/电流/,/电流|^I(?:$|[ =₁₂])/],
  [/电压|电势差/,/电压|电势差|^U(?:$|[ =₁₂])/],
  [/电阻/,/电阻|^R(?:$|[ =₁₂])/],
  [/波长/,/波长|λ/],
  [/频率/,/频率|^ν|^f =/],
  [/能级|光子|能量/,/能级|光子|能量|ΔE/],
  [/半径/,/半径|^r(?:$|[ ₁₂])/],
  [/位移|距离|长度/,/位移|距离|长度|^L[ ₁₂]/]
 ];
 let cueText='',spot=[];
 const match=label=>spot.some(pattern=>pattern.test(label));
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
 let edge='auto',manualOpen=false,fold=false,anchor=0,plan,grip;
 let world,readout,panel,toggle,headCue,values,moveHandle;
 function fit(id,w,h,zoom,preview,cue,drawer){
  const [year,q]=id.split('_');
  const [l,t,r,b]=bounds[year]?.[q-1]||[0,0,600,480];
  const spanX=r-l,spanY=b-t;
  const padX=limit(w*.044,7,30),padY=limit(h*.051,7,32);
  const scaleFor=(dx,dy)=>Math.max(.01,Math.min((w-dx-2*padX)/spanX,(h-dy-2*padY)/spanY));
  const free=scaleFor(0,0),wide=w>=360,side=186,band=wide?87:limit(h*.34,87,116);
  let dx=0,dy=0,ox=0,oy=0;
  if(!preview){
   if(!world)install();
   const active=typeof lit8==='undefined'||lit8;
   const text=active?((typeof subtitles==='undefined'?'':subtitles.findLast(item=>item[0]<=secs)?.[1])||cue.title):'';
   if(cueText!==text){
    cueText=text;
    spot=topics.filter(([words])=>words.test(text)).map(([,pattern])=>pattern);
   }
   const vertical=scaleFor(side,0),horizontal=scaleFor(0,band);
   const best=w>=420&&vertical>horizontal?'left':'top';
   const dock=edge==='auto'||(edge==='left'||edge==='right')&&w<420?best:edge;
   const upright=dock==='left'||dock==='right';
   const available=w>=268&&h>=174&&(!drawer||w>=450);
   const open=!fold&&available&&
    (manualOpen||(upright?vertical:horizontal)>=free*.972);
   if(open){
    if(upright){dx=side;if(dock==='left')ox=dx}
    else{dy=band;if(dock==='top')oy=dy}
   }
   plan={open,available,dock,upright,w,h,cue,wide,
    width:upright?side-18:Math.min(490,w-18),
    height:upright?124:band-18};
  }
  const scale=scaleFor(dx,dy)*zoom,originX=ox+(w-dx)/2,originY=oy+(h-dy)/2;
  return {scale,originX,originY,left:ox,top:oy,right:ox+w-dx,bottom:oy+h-dy,
   x:originX+(300-(l+r)*.5)*scale,y:originY+(240-(t+b)*.5)*scale,
   match:preview?null:match}
 }

 function togglePanel(){
  fold=plan.open;manualOpen=!fold;
  if(typeof setPref==='function')setPref('instrument8',fold?'fold':'open');
  render();toggle.focus({preventScroll:true})
 }
 function dockTo(next,pos=0){
  edge=next;anchor=pos;manualOpen=true;
  render()
 }
 function install(){
  world=document.getElementById('world');readout=document.getElementById('readout');
  const initial=typeof getPref==='function'?getPref('instrument8','auto'):'auto';
  fold=initial==='fold';manualOpen=initial==='open';
  toggle=document.createElement('button');toggle.type='button';toggle.id='meterToggle8';
  toggle.setAttribute('aria-controls','meter8');
  toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 19a10 10 0 1 1 16 0Z"/><path d="M12 14l4-5M5.5 12h1M12 6v1M17.5 12h1"/><circle cx="12" cy="14" r="1"/></svg>';
  headCue=document.createElement('span');headCue.id='headCue8';headCue.hidden=true;
  readout.after(headCue,toggle);
  panel=document.createElement('section');panel.id='meter8';panel.hidden=true;
  panel.setAttribute('aria-label','实验实时读数');
  panel.innerHTML='<div><button type="button" class="moveMeter8" title="拖到画面边缘停靠，也可使用方向键"><svg aria-hidden="true" viewBox="0 0 12 18" width="12" height="18" fill="currentColor"><circle cx="3" cy="4" r="1.4"/><circle cx="9" cy="4" r="1.4"/><circle cx="3" cy="9" r="1.4"/><circle cx="9" cy="9" r="1.4"/><circle cx="3" cy="14" r="1.4"/><circle cx="9" cy="14" r="1.4"/></svg>实时测量</button><button type="button" aria-label="收起测量仪表" title="收起测量仪表">−</button></div><output></output>';
  world.append(panel);
  values=panel.querySelector('output');
  toggle.addEventListener('click',togglePanel);
  panel.querySelector('button:last-child').addEventListener('click',togglePanel);
  panel.addEventListener('dblclick',e=>e.stopPropagation());
  moveHandle=panel.querySelector('.moveMeter8');
  moveHandle.addEventListener('keydown',e=>{
   const next={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'top',ArrowDown:'bottom'}[e.key];
   if(next){e.preventDefault();e.stopPropagation();dockTo(next)}
  });
  moveHandle.addEventListener('pointerdown',e=>{
   if(e.button||grip)return;
   const box=panel.getBoundingClientRect();
   grip={id:e.pointerId,x:e.clientX-box.left,y:e.clientY-box.top};
   moveHandle.setPointerCapture(e.pointerId);
  });
  moveHandle.addEventListener('pointermove',e=>{
   if(!grip||grip.id!==e.pointerId)return;
   const box=world.getBoundingClientRect();
   grip.px=limit(e.clientX-box.left-grip.x,6,plan.w-plan.width-6);
   grip.py=limit(e.clientY-box.top-grip.y,6,plan.h-plan.height-6);
   panel.style.left=grip.px+'px';panel.style.top=grip.py+'px';
   panel.classList.add('moving8')
  });
  moveHandle.addEventListener('lostpointercapture',()=>{
   const moved=grip;grip=null;
   panel.classList.remove('moving8');
   if(!moved||moved.px==null||!plan.open)return;
   // Dock at the nearest side after the drag, so no important part of
   // the simulation remains behind a floating readout.
   const {w,h,width,height}=plan;
   const distances={top:moved.py,bottom:h-height-moved.py};
   if(w>=420){distances.left=moved.px;distances.right=w-width-moved.px}
   const next=Object.keys(distances).sort((a,b)=>distances[a]-distances[b])[0];
   const pos=next==='top'||next==='bottom'?moved.px/(w-width):moved.py/(h-height);
   dockTo(next,limit(pos,0,1))
  })
 }
 let previous='',previousValues='';
 const sync=()=>{
  if(!plan||!panel)return;
  const {open,available,dock,upright,w,h,cue,width,height,wide}=plan;
  const geometry=[open,available,dock,anchor,w,h].join();
  if(previous!==geometry&&!grip){
   previous=geometry;previousValues='';
   toggle.hidden=!available;panel.hidden=!open;headCue.hidden=!open;readout.classList.toggle('inMeter8',open);
   toggle.title=open?'收起测量仪表':'展开测量仪表';
   toggle.setAttribute('aria-label',toggle.title);
   toggle.setAttribute('aria-expanded',String(open));
   if(open){
    panel.classList.toggle('column8',upright);
    panel.classList.toggle('mini8',!wide);
    const x=upright?(dock==='left'?9:w-width-9):9+(w-width-18)*anchor;
    const y=upright?9+(h-height-18)*anchor:(dock==='top'?9:h-height-9);
    Object.assign(panel.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px'})
   }
  }
  if(!open)return;
  if(headCue.textContent!==cue.title)headCue.textContent=cue.title;
  const live=readout.textContent;
  if(live===previousValues&&values.dataset.line===String(cue.row)&&values.dataset.focus===cueText)return;
  previousValues=live;values.dataset.line=String(cue.row);values.dataset.focus=cueText;
  // A centered dot also occurs inside units like kg·m/s. Only split
  // separators with spaces on both sides.
  const parts=live.split(/\s+·\s+/).filter(Boolean);
  const hot=cueText?Math.max(0,parts.findIndex(match)):-1;
  while(values.children.length>parts.length)values.lastChild.remove();
  parts.forEach((text,i)=>{
   const cell=values.children[i]||values.appendChild(document.createElement('span'));
   if(cell.textContent!==text)cell.title=cell.textContent=text;
   cell.classList.toggle('goldValue8',i===hot);
  })
 };
 window.sceneFrame8=fit;window.sceneSync8=sync;
})();
