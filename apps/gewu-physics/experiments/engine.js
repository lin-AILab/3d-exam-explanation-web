/* Physics canvas. Cartesian image plane 600 x 480, z towards the observer. */
const PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),flags={guide:true,labels:true,magnify:false,force:true};
let yaw=-.2,pitch=.075,autoView=true,hover=null;
function scene(md,t,v,k){return physicalStage.paint(md,t,v,k)}
function sceneReset(){return physicalStage.reset()}
function sceneTools(){return physicalStage.toolbox()}
const contrastEngine5={};
const physicalStage=(()=>{
const A='#FFD166', B='#6DE7FF', C='#FF827D', W='#F2F6FF', M='#A8C1EA';
const support8='#75F2BE',electric8='#FF985F',magnet8='#CBABFF',accel8='#FFB45D';
const {PI,sin,cos,abs,atan2,hypot,sqrt,tan,acos,asin,exp,min,max,pow}=Math,deg=PI/180,turn=2*PI;
const series=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n)),mix=(a,b,t)=>a+t*(b-a),fix=(v,k=2)=>+v.toFixed(k);
const el=id=>document.getElementById(id),cvs=el('stage'),ctx=cvs.getContext('2d'),world=el('world');
const key=()=>year+'_'+n, config={}, chartData={}, eye='#A6CEFF', faint='rgba(184,214,255,.45)';
let panX=0,panY=0,zoom=1,graph=null,drawer=null,drag=null,handles=[],invert,grid=true,extras={},captures=[],active='',lastModel=null,chapter=0,chosenPlot=0,angleY=0,angleX=0;
const current=()=>config[active]||{},colors=['#61E7EF','#FF967C','#BDD2FF'];
const param=(label,lo,hi,step,def,unit='')=>({label,lo,hi,step,def,unit});
const mdAt=id=>models[id];
function refresh(){if(typeof render==='function')render()}
function reset(){
 active=key();lastModel=mdAt(active);chapter=0;
 captures=[];extras={};chosenPlot=0;
 for(const [k,p] of Object.entries(current().params||{}))extras[k]=p.def;
 grid=true;panX=panY=0;zoom=1;hover=drag=null;autoView=true;yaw=-.2;pitch=.075;
 drawer?.remove();graph?.remove();drawer=graph=null;
 handles=[];cvs.style.cursor='grab';
 cvs.title='拖动空白区域旋转视角 · 滚轮缩放 · 双击切换专注 · Shift + 双击复位';
}
Object.assign(contrastEngine5,{
 marks:()=>markers().filter(([x])=>Number.isFinite(x)&&x>=lastModel.min&&x<=lastModel.max),
 draw(canvas,t,v,k,cue){
  const previous={manual,chapter,cueNow,angleX,angleY,invert,handles,panX,panY,zoom};
  try{
   manual=true;panX=panY=0;zoom=1;
   return paint(lastModel,t,v,k,{canvas,cue})
  }finally{
   ({manual,chapter,cueNow,angleX,angleY,invert,handles,panX,panY,zoom}=previous)
  }
 }
});
function paint(md,t,v,i,preview=null){
 if(key()!==active)reset();
 lastModel=md;chapter=i;cueNow=getCue(t,preview?.cue);
 const surface=preview?.canvas||cvs,w=surface.clientWidth,h=surface.clientHeight,rho=min(window.devicePixelRatio||1,2);
 if(w<1||h<1)return;
 const dw=!preview&&drawer&&w>=620?drawer.offsetWidth+16:0;
 const paramView=!preview&&(typeof slider==='undefined'||!slider.disabled);
 if(!preview&&graph&&graph.hidden===paramView)graph.hidden=!paramView;
 const gh=graph&&paramView?graph.offsetHeight+7:0;
 const ch=drawer||!paramView?0:captures.filter(cap=>cap.visible).length;
 const bh=ch?(w>640?25:22*ch+2):0;
 const vw=w-dw,vh=max(1,h-gh-bh);
 if(surface.width!==Math.round(w*rho)||surface.height!==Math.round(h*rho)){surface.width=Math.round(w*rho);surface.height=Math.round(h*rho)}
 const g=preview?surface.getContext('2d'):ctx;
 g.setTransform(rho,0,0,rho,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';g.lineCap='round';

 const frame=window.sceneFrame8?.(active,vw,vh,zoom,!!preview,cueNow,!!drawer);
 const sc=frame?.scale??min((vw-12)/600,(vh-8)/480)*zoom;
 const cx=(frame?.x??vw*.5)+panX,cy=(frame?.y??vh*.5)+panY;
 if(!preview){focusX8=frame?.originX??vw*.5;focusY8=frame?.originY??vh*.5}
 const emphasis=frame?.match;

 const framed=depth4View();
 let Y=yaw,X=pitch;
 if(autoView){
  Y=framed?-.23:0;X=active==='2025_8'?-.37:framed?.24:0;
  if(!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches&&framed){Y+=.045*sin(t*PI);X+=.028*cos(t*turn)}
 }
 angleY=Y;angleX=X;
 let sy=sin(Y),co=cos(Y),sx=sin(X),cp=cos(X),eyeZ=1400;
 function proj(x,y,z=0){
  x-=300;y-=240;
  let u=co*x+sy*z,dep=co*z-sy*x,dy=cp*y-sx*dep,zz=cp*dep+sx*y,s=sc*eyeZ/(eyeZ-zz);
  return [cx+u*s,cy+dy*s,s]
 }
 invert=(x,y)=>{
  const u=(x-cx)/sc,f=(y-cy)/sc;
  const q=cp*co/(cp*co-(sy*u-sx*co*f)/eyeZ);
  return [300+q*u/co,240+q*(f-sx*sy*u/co)/cp]
 };
 function route(pts){
  g.beginPath();for(let j=0;j<pts.length;j++){let [x,y]=proj(...pts[j]);if(!j)g.moveTo(x,y);else g.lineTo(x,y)}
 }
 function stroke(color,width,dash){
  if(!width||!color)return;
  g.lineWidth=max(.65,sc*width);g.strokeStyle=color;if(dash)g.setLineDash([6*sc,6*sc]);g.stroke();if(dash)g.setLineDash([])
 }
 function path(points,color=W,width=2,dash=false){route(points);stroke(color,width,dash)}
 function line(x1,y1,x2,y2,...a){path([[x1,y1],[x2,y2]],...a)}
 function poly(points,fill='rgba(49,111,247,.15)',color=B,width=2){route(points);g.closePath();g.fillStyle=fill||'transparent';g.fill();stroke(color,width)}
 function rect(x,y,w,h,...a){poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],...a)}
 function arcPts(x,y,r,a,b){return series(clamp(Math.ceil(abs(b-a)*abs(r)*.24),16,170),u=>[x+r*cos(mix(a,b,u)),y+r*sin(mix(a,b,u))])}
 function arc(x,y,r,a,b,col=W,l=2,dash=false){path(arcPts(x,y,r,a,b),col,l,dash)}
 function circle(x,y,r,col=W,l=2,fill='transparent',dash=false){route(arcPts(x,y,r,0,2*PI));g.closePath();g.fillStyle=fill;g.fill();stroke(col,l,dash)}
 let link;
 function ball(x,y,r,col=A,z=0){
  if(z===12)link=proj(x,y,z);
  let [u,f,s]=proj(x,y,z);r=max(.1,s*r);
  g.save();g.translate(u,f);
  g.beginPath();g.arc(0,0,r,0,2*PI);
  if(r>3.1){
   let grd=g.createRadialGradient(-r*.34,-r*.38,0,0,0,r);

   grd.addColorStop(0,'white');grd.addColorStop(.18,col);grd.addColorStop(.56,col);grd.addColorStop(.99,'#172249');
   if(r>=6){
    g.shadowColor='#0c0528b8';g.shadowOffsetY=r*.28;g.shadowOffsetX=r*.14;
    g.shadowBlur=r*.65;g.fillStyle=grd;g.fill();g.shadowOffsetX=g.shadowOffsetY=0
   }

   g.shadowBlur=min(14,12*sc);g.shadowColor=col;g.fillStyle=grd;g.fill();g.shadowBlur=0;stroke(col,1)
  }else{g.fillStyle=col;g.fill()}
  g.restore()
 }
 function arrow(x,y,x1,y1,col=B,l=2.5){
  let a=atan2(y1-y,x1-x),sz=min(10+l,hypot(y1-y,x1-x)*.4);
  line(x,y,x1-.4*sz*cos(a),y1-.4*sz*sin(a),col,l);
  poly([[x1,y1],[x1-sz*cos(a-.42),y1-sz*sin(a-.42)],[x1-sz*cos(a+.42),y1-sz*sin(a+.42)]],col,col,1)
 }
 function vec3(a,b,col,l=2.3){
  const [x,y]=proj(...a),[u,f]=proj(...b),ang=atan2(f-y,u-x),s=min(12*sc,hypot(f-y,u-x)*.44);
  g.beginPath();g.moveTo(x,y);g.lineTo(u-5*sc*cos(ang),f-5*sc*sin(ang));stroke(col,l);
  g.beginPath();g.moveTo(u,f);for(let offset of [.41,-.41])g.lineTo(u-s*cos(ang+offset),f-s*sin(ang+offset));g.closePath();g.fillStyle=col;g.fill()
 }
 function lettering(str,x,y,col,size,align,tag,z=0){
  if(!flags.labels)return;
  let [u,f,s]=proj(x,y,z);
  const fs=clamp(size*s,min(10.5,max(8,min(vw/40,vh/24))),34*max(1,zoom/2));
  g.save();g.font=(tag?'600 ':'500 ')+fs+'px "Cambria Math","Microsoft YaHei","PingFang SC",sans-serif';
  g.textBaseline='middle';g.textAlign=align;

  const xl=frame?.left??0,yt=frame?.top??0,xr=frame?.right??vw,yb=frame?.bottom??vh;
  const maxText=max(1,xr-xl-8-fs*1.12);
  let len=min(g.measureText(str).width,maxText),wd=len+fs*1.12,ht=fs*1.71;
  const focus=emphasis?.(str);

  let d=align==='center'?wd/2:align==='left'?0:wd;
  if(zoom<=1.05){u=clamp(u,xl+d+2,xr-(wd-d)-2);f=clamp(f,yt+ht/2+2,yb-ht/2-2)}
  if(tag){
   g.fillStyle=focus?'#49334df5':'#211c3af5';g.beginPath();g.roundRect(u-wd/2,f-ht/2,wd,ht,7*s);g.fill();g.globalAlpha=focus?.94:.55;stroke(focus?A:col,focus?1.55:1);g.globalAlpha=1
  }else{
   g.lineWidth=3.5*s;g.strokeStyle='#081428dd';g.strokeText(str,u,f+.035*fs,maxText)
  }

  if(focus){g.shadowColor=tag?A:col;g.shadowBlur=min(10,fs*.43)}
  g.fillStyle=col;g.fillText(str,u,f+.035*fs,maxText);g.restore()

 }
 function txt(str,x,y,col=W,size=20,align='center',z=0){lettering(str,x,y,col,size,align,false,z)}
 function tag(str,x,y,col=A,size=19){lettering(str,x,y,col,size,'center',true)}
 function glow(points,col=A,l=3){
  g.save();g.shadowColor=col;g.shadowBlur=13*sc;path(points,col,l+1);g.shadowBlur=3*sc;path(points,col,l);g.globalAlpha=.85;path(points,'#fffbe5',l*.33);g.restore()
 }
 function handle(x,y,text,handler,r=15,show=true){
  if(preview)return;
  const [u,f]=proj(x,y);
  handles.push({x:u,y:f,r:max(15,r*sc),text,handler});
  if(!show||!flags.labels)return;
  const hot=(hover&&hypot(hover[0]-u,hover[1]-f)<max(15,r*sc))||drag?.text===text;
  g.save();g.translate(u,f);g.beginPath();g.arc(0,0,max(7,r*sc*.63),0,turn);g.fillStyle=hot?'#3682ff':'#224479';g.strokeStyle=hot?W:'#96c1ff';g.lineWidth=1.3;g.fill();g.stroke();
  g.beginPath();g.arc(0,0,max(2.5,r*sc*.2),0,turn);g.fillStyle=W;g.fill();g.restore();
  if(hot)tag(text,x,y-36,W,17)
 }
 handles=[];
 g.save();g.beginPath();g.rect(0,0,vw,vh);g.clip();
 const dx=clamp(28*sc,16,44);
 if(grid){
  for(const f of [1,5]){
   const k=dx*f;g.beginPath();
   for(let x=cx%k;x<vw;x+=k){g.moveTo(x,0);g.lineTo(x,vh)}
   for(let y=cy%k;y<vh;y+=k){g.moveTo(0,y);g.lineTo(vw,y)}

   g.lineWidth=f===1?.7:.95;
   const fade=g.createRadialGradient(vw*.5,vh*.45,0,vw*.5,vh*.45,hypot(vw,vh)*.59);
   fade.addColorStop(0,f===1?'#9fbcff21':'#afc2ff30');
   fade.addColorStop(1,f===1?'#a5b6ff07':'#a5b6ff0f');
   g.strokeStyle=fade;g.stroke()

  }
 }
 const d={line,path,poly,circle,rect,ball,arrow,txt,tag,glow,arc,guide:flags.guide,labels:flags.labels,A,B,C,W,M,handle,vec3};
 const drawing=current().draw||md.draw;
 if(paramView&&captures.length){
  for(let cap of captures){
   if(!cap.visible)continue;
   g.save();g.globalAlpha=.75;
   if(current().trace){path(current().trace(cap.v,cap.extra),cap.color,2.4,true)}
   else{
    const silent=()=>{},ghost={...d,guide:false,labels:false,txt:silent,tag:silent,handle:silent,vec3:silent,
     line:(x,y,a,b)=>line(x,y,a,b,cap.color,1.25,true),path:p=>path(p,cap.color,1.4,true),glow:p=>path(p,cap.color,2,true),
     circle:(x,y,r)=>circle(x,y,r,cap.color,1.5,'transparent',true),arc:(x,y,r,a,b)=>arc(x,y,r,a,b,cap.color,1.4,true),
     rect:(x,y,w,h)=>rect(x,y,w,h,'transparent',cap.color,1),poly:p=>poly(p,'transparent',cap.color,1.2),
     arrow:(x,y,u,v)=>arrow(x,y,u,v,cap.color,1.8),ball:(x,y,r,c,z=0)=>{const [a,b,s]=proj(x,y,z);g.beginPath();g.arc(a,b,max(.45,r*s),0,turn);stroke(cap.color,1.55)}};
    g.globalAlpha=.52;drawing(ghost,t,cap.v,i,cap.extra);
   }
   g.restore()
  }
 }
 const desc=drawing(d,t,v,i,extras);
 if(!preview)current().anchors?.(d,t,v,i,extras);
 if(!preview&&flags.magnify){
  let [mx,my]=hover||[cx,cy],rr=min(vw*.29,vh*.32,clamp(sc*86,45,120));
  mx=clamp(mx,rr,vw-rr);my=clamp(my,rr,vh-rr);
  g.save();g.beginPath();g.arc(mx,my,rr,0,turn);g.clip();g.drawImage(cvs,(mx-rr/2)*rho,(my-rr/2)*rho,rr*rho,rr*rho,mx-rr,my-rr,2*rr,2*rr);
  g.restore();g.beginPath();g.arc(mx,my,rr,0,turn);stroke(A,2.5)
 }
 g.restore();
 if(preview)return desc||'';
 if(ch)badge(g,vw,vh+bh);
 if(typeof linkPoint==='function')linkPoint(link);
 const hud=el('readout');if(hud&&hud.textContent!==desc)hud.textContent=desc||'';
 if(drawer)syncDrawer(v);
 if(graph&&paramView)plot(md,t,v,i);
}


function setV(v){
 if(slider.disabled&&typeof startControl4==='function')startControl4();
 slider.value=clamp(v,lastModel.min,lastModel.max);
 if(!manual)note('已暂停讲解，点「跟随讲解」恢复原题参数');
 manual=true;refresh()
}
function setExtra(name,v){
 const p=current().params[name];extras[name]=fix(clamp(p.lo+p.step*Math.round((v-p.lo)/p.step),p.lo,p.hi),6);
 if(!manual)note('已暂停讲解，点「跟随讲解」恢复原题参数');
 manual=true;refresh()
}
let focusX8=0,focusY8=0;
function updateZoom(z,x=0,y=0){
 const next=clamp(z,.64,2.5);
 panX=(panX-x)*next/zoom+x;panY=(panY-y)*next/zoom+y;zoom=next;refresh()
}
function resetView(){
 panX=panY=0;zoom=1;yaw=-.2;pitch=.075;autoView=true;
 if(typeof viewButton==='function')viewButton();refresh()
}
function pointer(e){
 const b=cvs.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]
}
const hot=(x,y)=>handles.findLast(q=>hypot(x-q.x,y-q.y)<q.r);
cvs.addEventListener('pointerdown',e=>{
 if(!invert)return;
 const [x,y]=pointer(e),hit=hot(x,y);
 drag={x,y,yaw:angleY,pitch:angleX,offx:panX,offy:panY,shift:e.shiftKey||e.button===1||zoom>1.04&&!e.altKey,handler:hit?.handler,text:hit?.text};
 cvs.setPointerCapture(e.pointerId);cvs.style.cursor='grabbing'
});
cvs.addEventListener('pointermove',e=>{
 const [x,y]=hover=pointer(e);
 if(drag){
  const dx=x-drag.x,dy=y-drag.y;
  if(drag.handler){drag.handler(...invert(x,y));return}
  if(drag.shift){panX=clamp(drag.offx+dx,-cvs.clientWidth*.52*zoom,cvs.clientWidth*.52*zoom);
   panY=clamp(drag.offy+dy,-cvs.clientHeight*.52*zoom,cvs.clientHeight*.52*zoom)
  }else{autoView=false;yaw=clamp(drag.yaw+dx*.005,-1.07,1.07);pitch=clamp(drag.pitch-dy*.005,-.9,.95);viewButton()}
  refresh();return
 }
 const target=hot(x,y);
 cvs.style.cursor=target?'pointer':zoom>1.04?'move':'grab';
 if(flags.magnify||handles.length&&!running)refresh()
});
cvs.addEventListener('lostpointercapture',()=>{drag=null;cvs.style.cursor='grab';if(!running)refresh()});
cvs.addEventListener('pointerleave',()=>{hover=null;if(!running)refresh()});
cvs.addEventListener('wheel',e=>{
 if(e.ctrlKey)return;
 e.preventDefault();let [x,y]=pointer(e);updateZoom(zoom*exp(clamp(-e.deltaY*.0013,-.28,.28)),x-focusX8,y-focusY8)
},{passive:false});
cvs.addEventListener('dblclick',e=>{if(e.shiftKey){e.stopPropagation();resetView()}});
function markers(){return typeof current().marks==='function'?current().marks(extras):current().marks||[]}
function syncDrawer(v){
 syncTool4();
 for(let input of drawer.querySelectorAll('[data-val]')){
  const k=input.dataset.val,val=k==='main'?v:extras[k];
  if(k==='main')input.disabled=slider.disabled;
  if(+input.value!==val&&(input.type!=='number'||document.activeElement!==input))input.value=val
 }
 const cueBtn=drawer.querySelector('.s2jump');if(cueBtn){cueBtn.hidden=!slider.disabled;if(slider.disabled&&cueBtn.textContent!==goControl.textContent)cueBtn.textContent=goControl.textContent}
 const z=drawer.querySelector('[data-act="center"]');
 if(z)z.textContent=Math.round(zoom*100)+'% 复位';
 const mark=drawer.querySelector('.s2mark');
 if(mark){
  const list=markers().filter(([x])=>x>=lastModel.min&&x<=lastModel.max);
  let ident=JSON.stringify(list);
  if(ident!==mark.dataset.values){mark.dataset.values=ident;mark.innerHTML=list.map(([x,label])=>`<button class="gold" data-snap="${x}" title="切换到此参数">${label} ${fix(x,3)}${lastModel.unit}</button>`).join('')}
 }
 const button=drawer.querySelector('[data-act="plot"]');
 if(button)button.classList.toggle('on',!!graph);
 const force=drawer.querySelector('[data-act="force"]');
 if(force){force.classList.toggle('on',flags.force);force.setAttribute('aria-pressed',String(flags.force))}
}
function makeSetting(k,p){
 return `<div class="s2entry"><label for="s2num-${k}">${p.label}${p.unit?' / '+p.unit:''}</label><input type="number" data-val="${k}" id="s2num-${k}" min="${p.lo}" max="${p.hi}" step="${p.step}" value="${p.def}"><input data-val="${k}" aria-label="${p.label}" type="range" min="${p.lo}" max="${p.hi}" step="${p.step}" value="${p.def}"></div>`
}
function compareRows(){
 drawer.querySelector('#s2snaps').innerHTML=captures.map((cap,j)=>`<div class="s2row s2snap"><span style="color:${cap.color}">${cap.label}</span><button data-visible="${j}">${cap.visible?'隐藏':'显示'}</button><button data-remove="${j}" title="移除">×</button></div>`).join('');
}
function hold(){
 const data={v:+slider.value,extra:{...extras}};
 const id=JSON.stringify(data);
 if(captures.some(c=>c.id===id)){note('已记录这组参数，可以调整参数继续比较');return}
 if(captures.length>=3){note('已保存三组对照，请先移除一组');return}
 const label=[lastModel.name+' '+data.v+lastModel.unit,...Object.entries(data.extra).map(([k,v])=>current().params[k].label+' '+v+current().params[k].unit)].join(' · ');
 captures.push({...data,id,label,color:colors.find(c=>!captures.some(q=>q.color===c)),visible:true});
 compareRows();refresh()
}
function toggleChart(){
 if(graph){graph.remove();graph=null;refresh();return}
 if(!chartData[active])return;
 graph=document.createElement('div');graph.className='s2chart';
 graph.innerHTML=`<div class="s2row"><b></b><span></span>${chartData[active].length>1?'<button data-switch>换图</button>':''}<button data-close aria-label="关闭图像">×</button></div><canvas></canvas>`;
 world.append(graph);
 graph.querySelector('[data-close]').onclick=toggleChart;
 const cycle=graph.querySelector('[data-switch]');if(cycle)cycle.onclick=()=>{chosenPlot=(chosenPlot+1)%chartData[active].length;refresh()};
 const c=graph.querySelector('canvas');
 function move(e){
  const box=c.getBoundingClientRect(),k=clamp((e.clientX-box.left-43)/(box.width-55),0,1);
  if(chartData[active][chosenPlot].timed){
   if(running)togglePlay();
   progress(mix(begins[chapter],begins[chapter+1],min(k,.9999)))
  }else setV(mix(lastModel.min,lastModel.max,k))
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);move(e)};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))move(e)};
 if(cvs.clientWidth<620&&drawer){drawer.remove();drawer=null}
 refresh()
}
function badge(g,w,h){
 const shown=captures.filter(c=>c.visible);
 if(!shown.length)return;
 g.save();g.font='12px "Microsoft YaHei",sans-serif';g.textBaseline='middle';
 let y=h-14,dx=0;
 for(const cap of shown){
  let text=cap.label;if(g.measureText(text).width>w/(w>640?shown.length:1)-36)text=lastModel.name+' '+cap.v+lastModel.unit;
  let len=g.measureText(text).width;
  g.fillStyle='#071324e8';g.beginPath();g.roundRect(7+dx,y-10,len+25,20,6);g.fill();
  g.fillStyle=cap.color;g.fillRect(12+dx,y-1,10,2);g.fillText(text,27+dx,y);
  if(w>640)dx+=len+31;else y-=22
 }
 g.restore()
}
function toolbox(){
 if(drawer){drawer.remove();drawer=null;refresh();return}
 if(!lastModel||active!==key())reset();
 const m=lastModel,meta=current();
 drawer=document.createElement('div');drawer.className='s2panel';drawer.setAttribute('aria-label','实验工具');
 drawer.innerHTML=`<div class="s2row s2title">实验工具<button class="small" data-act="close" aria-label="关闭工具">×</button></div>
 <div class="s2row"><button data-act="grid" class="${grid?'on':''}">网格</button>${chartData[active]?'<button data-act="plot">联动图像</button>':''}<button data-act="base">原参数</button></div>
 ${makeSetting('main',param(m.name,m.min,m.max,m.step,+slider.value,m.unit))}
 <button type="button" data-act="compare" class="s2compare5"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 4v16M5 15l4-4M15 14l4-6"/></svg>同屏对比</button>
 <button class="s2jump" data-act="step" hidden>进入参数实验</button>
 <div class="s2row">${meta.force?'<button data-act="force">受力</button>':''}<div class="s2mark"></div></div>
 ${Object.entries(meta.params||{}).map(([k,p])=>makeSetting(k,p)).join('')}
 ${meta.help?'<p class="s2note">'+meta.help+'</p>':''}
 <div class="s2group"><div class="s2row"><button class="on" data-act="save">保存对照</button><button data-act="clear">清空对照</button></div><div id="s2snaps"></div>
 <p class="s2note">保存后调整参数，观察${meta.trace?'虚线轨迹':'同一进度下的对照图'}。最多保留三组。</p></div>
 <div class="s2group"><div class="s2row"><button class="small" data-act="out" aria-label="缩小">−</button><button data-act="center">复位</button><button class="small" data-act="in" aria-label="放大">+</button></div>
 <p class="s2note">拖动空白处旋转视角，放大后可平移，双击复位。${handles.length?'拖动蓝色圆点可直接调节参数。':''}</p></div>`;
 world.append(drawer);compareRows();
 drawer.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset;
  if(a.snap!==undefined)setV(+a.snap);
  if(a.visible!==undefined){const cap=captures[+a.visible];cap.visible=!cap.visible;compareRows();refresh()}
  if(a.remove!==undefined){captures.splice(+a.remove,1);compareRows();refresh()}
  switch(a.act){
   case 'compare':toolbox();openContrast();break;
   case 'step':if(cvs.clientWidth<620)toolbox();startControl4();break;
   case 'grid':grid=!grid;b.classList.toggle('on',grid);refresh();break;
   case 'force':flags.force=!flags.force;refresh();break;
   case 'plot':toggleChart();break;
   case 'base':
    for(const [k,p] of Object.entries(meta.params||{}))extras[k]=p.def;
    slider.value=active==='2026_10'?[1,.35,1,2.15][chapter]||1:active==='2026_9'&&chapter===2?1.5:m.def;manual=false;if(typeof applyPreset==='function')applyPreset();refresh();break;
   case 'save':hold();break;
   case 'clear':captures=[];compareRows();refresh();break;
   case 'center':resetView();break;
   case 'out':updateZoom(zoom/1.2);break;
   case 'in':updateZoom(zoom*1.2);break;
   case 'close':toolbox();break
  }
 });
 function change(e){
  const b=e.target,k=b.dataset.val;if(!k||b.value==='')return;
  if(k==='main')setV(+b.value);else setExtra(k,+b.value);
  if(b.type==='number')b.value=k==='main'?slider.value:extras[k]
 }
 drawer.oninput=e=>{if(e.target.type==='range')change(e)};
 drawer.onchange=change;
 refresh()
}


/* 2026 · magnetic spectrometer. x across long side, y up, z towards observer. */
mdAt('2026_10').name='初速 v/v₀';
mdAt('2026_10').step=.00005;
function spectrum(v,{bfield=1,aspect=1.6}={}){
 const b=246,a=b*aspect,R=v*b/bfield;
 const x=300-a/2,y=371,limit=(a*a+b*b)/(2*b);
 const theta=R*2<=b+1e-8?PI:R<limit-1e-8?acos(1-b/R):asin(a/R);
 const id=R*2<=b+1e-8?1:R<limit-1e-8?2:3;
 const pt=h=>[x+R*sin(h),y-R*(1-cos(h))];
 return {a,b,R,x,y,limit,id,theta,pt,trace:angle=>series(90,u=>pt(angle*u))}
}
config['2026_10']={
 depth:true,params:{bfield:param('磁场 B/B₀',.5,2,.01,1),aspect:param('边长比 a/b',1.1,1.9,.1,1.6)},
 help:'取 v₀ = eB₀b/m，电子初速与磁场强度可分别调整。拖动右侧边界改变 a，拖动轨迹终点改变速度。',
 marks:o=>[[.5*o.bfield,'相切'],[o.bfield*(1+o.aspect**2)/2,'过顶角']],
 trace:(v,o)=>{let a=spectrum(v,o);return a.trace(a.theta)},
 draw(d,t,v,i,o){
  const {A,B,C,W,M,tag,line,path,arrow,poly,glow,txt,ball,circle,handle,guide,vec3}=d;
  const {a,b,x,y,R,id,pt,theta,trace}=spectrum(v,o),snap=abs(2*R-b)<.001,vert=abs(R-(a*a+b*b)/(2*b))<.001;
  const cx=x+a,ty=y-b,cy=y-R,u=theta*min(1,t*1.18),[px,py]=pt(u),[ex,ey]=pt(theta),dep=58;
  const edges=[[x,y],[x,ty],[cx,ty],[cx,y]];
  poly(edges,'#2563eb2c','#83b2ff',1.7);
  for(let j=0;j<3;j++){
   const s=edges[j],e=edges[j+1];
   poly([s,e,[...e,dep],[...s,dep]],j===1?'#3f85f927':'#386ee128','#80adfb94',1.1);
   path([[...s,dep],[...e,dep]],'#b3d3ff83',1.45)
  }
  const cols=Math.round(a/40);
  for(let j=0;j<cols;j++)for(let k=0;k<6;k++){
   let ux=x+a*(j+.5)/cols,uy=y-(k+.5)*b/6;
   circle(ux,uy,4.55,'#87c9f378',1.2);circle(ux,uy,1.05,'#cdeeff8e',1.2,'#cdeeff8e')
  }
  if(guide){
   if(abs(angleX)>.25||abs(angleY)>.31)for(let xx of [x+a*.28,x+a*.74]){
    let yy=y-.6*b;
    vec3([xx,yy,-28],[xx,yy,85],'#95caffaf',1.6)
   }
   if(!captures.length)for(let val of [.33,1,(o.aspect**2+1)/2+.66]){
    const s=spectrum(val,{...o,bfield:1});
    if(s.id===id)continue;
    const [ux,uy]=s.pt(s.theta);
    path(s.trace(s.theta),'#99c6fb96',1.65,true);
    ball(ux,uy,3.5,'#b3d4ff');
    txt(['','x₁','x₂','x₃'][s.id],ux+(s.id===1?-27:s.id===2?0:29),uy+(s.id===2?-25:0),W,19)
   }
   path(trace(theta),'#ffdb7bd9',1.7,true);
   if(cy>ty-16){
    line(x,y,x,cy,'#b9d2ffba',1.55,true);
    line(x,cy,px,py,'#b9d2ffba',1.65,true);
    ball(x,cy,4.5,W);txt('O′',x-23,cy,W,19);
    if(hypot(x-px,cy-py)>113&&px-x>43)txt('r',(x+px)/2-12,(cy+py)/2-13,W,21)
   }else if(py>ty){
    const p=clamp((py-ty+2)/(py-cy),0,1);
    line(px,py,mix(px,x,p),mix(py,cy,p),'#bedaffae',1.8,true)
   }
   line(x,y+22,cx,y+22,'#b0c7e0a5',1.2);
   for(let u of [x,cx])line(u,y+16,u,y+28,W,1.5);
   txt('a',300,y+42,W,22);txt('O',x-15,y+24,W);
   line(x-50,y,x-50,ty,'#b0c7e0a5',1.2);for(let y1 of [ty,y])line(x-57,y1,x-44,y1,W,1.5);
   txt('b',x-66,y-b/2,W,22)
  }
  arrow(x-64,y,x-3,y,B,2.85);txt('e⁻',x-35,y-23,A,22);
  glow(trace(u),A,3.75);
  if(flags.force){
   let scale=min(73,R*.86),fx=px-scale*sin(u),fy=py-scale*cos(u);
   arrow(px,py,fx,fy,C,3.25);
   txt('F',fx+(px-fx>42?-9:18),fy+(fy<py?-14:16),C,22)
  }
  if(guide){
   const len=min(58,35+v*17),vx=px+len*cos(u),vy=py-len*sin(u);
   arrow(px,py,vx,vy,B,3.25);
   txt('v',vx+13*sin(u),vy+17*cos(u),B,23)
  }
  circle(px,py,13,'#ffd36e6f',1.1,'#ffc35729');
  ball(px,py,8.2,A);ball(ex,ey,3.1,W);
  if(guide){
   txt(vert?'x₂、x₃':['','x₁','x₂','x₃'][id],ex+(vert?24:id===1?29:id===2?abs(ex-x)<40?24:-21:27),ey+(vert?32:id===1?-19:id===2?-21:19),A,21);
  }
  handle(cx,ty+b*.5,'拖动边界调节 a',xx=>setExtra('aspect',(xx-300)*2/b),14);
  handle(ex,ey,'拖动落点调速',(xx,yy)=>{
   let ux=clamp(xx-x,0,a),uy=clamp(y-yy,1,b);
   const dist=min(ux,abs(b-uy),abs(a-ux));
   if(ux===dist)ux=0;else if(abs(a-ux)===dist)ux=a;else uy=b;
   setV((ux**2+uy**2)/(2*b*uy)*o.bfield)
  },14,false);
  tag('B ⊙  垂直底面向上',157,44,B,18);
  tag(vert?'临界 · 过顶角':snap?'临界 · 与后面相切':['','电子 1 · 左面','电子 2 · 后面','电子 3 · 右面'][id],447,44,A,19);
  if(guide){
   txt('速度 v',149,452,B,18);
   txt('洛伦兹力 F',300,452,flags.force?C:'#8291a8',18);
   txt('轨迹半径 r',458,452,A,18)
  }
  return 'r = '+fix(R/b,3)+' b  ·  θ = '+(u/deg).toFixed(1)+'°  ·  t = '+fix(u/o.bfield,2)+' m/(eB₀)'
 }
};


{
{
const {sin,cos,atan2,PI:p,pow,sqrt,abs,min,max,hypot,log10}=Math,turn=2*p,rad=p/180;
const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j)),mix=(a,b,k)=>a+(b-a)*k;
const cyan='rgba(50,210,247,.12)',pink='rgba(255,105,128,.13)',gold='rgba(255,189,66,.13)',mist='rgba(202,234,255,.28)';
const wave=(a)=>.5-.5*cos(turn*a);
function bar(d,x,y,w,label,value,color){
 d.rect(x,y,195,11,mist,mist,1);d.rect(x,y,max(.5,w),11,color,color,1);
 d.txt(label,x,y-19,d.W,18,'left');d.txt(value,x+195,y-19,color,19,'right');
}

config['2022_16']={params:{index:param('折射率 n',1.20,1.75,.0001,1.4142)},draw(d,t,v,i,o2){
 const {poly,txt,guide,path,circle,line,glow,arrow,ball,arc,tag,A,B,C,W}=d;
 const a=v*rad,nr=o2.index===1.4142?sqrt(2):o2.index,limit=Math.asin(1/nr)/rad,b=Math.asin(min(1,nr*sin(a))),X=300,Y=237,R=177;
 poly(seq(72,u=>[X+R*cos(p*u),Y+R*sin(p*u)]),cyan,B,2);
 circle(X,Y,R,W,3);txt('空气',111,136,W);txt('液体',110,348,B);
 if(guide){line(X,48,X,426,W,1,true);arc(X,Y,53,p/2,p/2+a,A,3)}
 const pt=r=>r<0?[X+r*R*sin(a),Y-r*R*cos(a)]:v>=limit-1e-6?[X+r*R*sin(a),Y+r*R*cos(a)]:[X+r*R*sin(b),Y-r*R*cos(b)];
 glow([pt(-1),[X,Y],pt(1)],A);
 if(abs(v-limit)<1e-6)line(X,Y,X+R,Y,C,4);
 for(let j=0;j<5;j++)ball(...pt(((j/5+t)%1)*2-1),5,A);
 ball(...pt(-1),11,C);
 tag(v>=limit-1e-6?(abs(v-limit)<1e-6?'临界状态':'全反射'):'折射角 '+(b/rad).toFixed(1)+'°',300,447,A);
 return 'n = '+(o2.index===1.4142?'√2':nr)+'  ·  临界角 '+limit.toFixed(2)+'°';
}};
}
}
{
{
const {sin,cos,PI:p,sqrt,abs,min,max,asin,hypot}=Math,turn=2*p,rad=p/180;
const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j)),mix=(a,b,k)=>a+(b-a)*k;
const cyan='rgba(50,210,247,.12)',pink='rgba(255,105,128,.13)',gold='rgba(255,189,66,.13)',mist='rgba(202,234,255,.29)';
const wave=(a)=>.5-.5*cos(turn*a),sat=u=>min(1,max(0,u));
function bar(d,x,y,w,label,value,color){
 d.rect(x,y,195,11,mist,mist,1);d.rect(x,y,max(.5,w),11,color,color,1);
 d.txt(label,x,y-19,d.W,18,'left');d.txt(value,x+195,y-19,color,19,'right');
}

config['2023_5']={params:{field:param('磁感应强度',.4,1.2,.01,1.12,'T')},draw(d,t,v,i,o2){
 const {arc,line,txt,guide,ball,arrow,path,tag,poly,circle,glow,A,B,C,W}=d;
 const R=250*v,ox=278,oy=231;let k=10;
 for(const s of [-1,1]){
   const pts=seq(48,u=>[ox+8*s+s*R*sin(p*u),oy+R*cos(p*u)]);
   for(const z of [-13,13])poly(pts.map(([x,y])=>[x,y,z]),s<0?cyan:pink,s<0?B:C,1.7);
   for(const j of [0,12,24,36,48])path([[...pts[j],-13],[...pts[j],13]],s<0?B:C,1.4);
 }
 const vMax=1.602e-19*o2.field*v/1.673e-27;
 let offset=.2154148830362157*R,points=[],part=t*k;
 for(let j=0;j<k;j++){
  let r=R*sqrt((j+1)/k),s=j%2===0?1:-1,lim=sat(part-j);
  const pts=seq(26,u=>[ox+s*(8+r*sin(p*u*lim)),oy+offset+s*r*(cos(p*u*lim)-1)]);
  if(lim>0||j===0)points.push(...pts);
  offset-=2*s*r;
 }
 glow(points,A,2);let [x,y]=points.at(-1);ball(x,y,9,A);
 if(guide){line(ox,42,ox,422,W,1,true);arrow(ox+8,oy,ox+8+R,oy,W);txt('R',ox+8+R*.55,oy-17,W)}
 txt('B = '+o2.field+' T',480,66,B);
 tag('qvB = mv²/R',300,441,A);
 return '最大速率 '+(vMax/1e7).toFixed(2)+' × 10⁷ m/s';
}};
}
}
{
{
const {sin,cos,sqrt,PI:p,abs,min,max,tan,asin}=Math,rad=p/180,tau=2*p;
const series=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n)), clip=x=>max(0,min(1,x)), fix=(x,n=2)=>Number(x.toFixed(n)), ice='rgba(73,202,250,.13)',metal='rgba(255,196,94,.17)',faint='rgba(228,235,255,.43)';
const xy=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];

config['2024_1']={params:{res:param('电阻',20,100,5,50,'Ω')},draw(d,t,f,i,o2){
 const {line,arrow,txt,tag,path,glow,ball,A,B,W,guide}=d, u=s=>sin(tau*f*.04*s), at=s=>[80+440*s,243-117*u(s)];
 arrow(58,243,560,243,W,1.6);arrow(80,382,80,75,W,1.6);
 txt('u / V',78,54);txt('t / ms',526,276);txt('10√2',43,126,B,18);txt('−10√2',43,360,B,18);
 if(guide){for(const y of [126,360])line(80,y,520,y,faint,1.5,true);line(at(t)[0],243,...at(t),A,2,true)}
 for(let k=1;k<=4;k++){line(80+110*k,238,80+110*k,248,W);txt(k*10+'',80+110*k,221,W,18)}
 path(series(150,at),B,2.5);glow(series(90,s=>at(s*t)),A,3);ball(...at(t),8,A);
 tag('周期  '+fix(1000/f,1)+' ms',189,427,B);tag('电阻  '+o2.res+' Ω',421,427,A);
 return 'u = '+fix(10*sqrt(2)*u(t))+' V  ·  I = '+fix(10/o2.res*sqrt(2)*u(t),3)+' A';
}};
config['2024_3']={params:{amp:param('振幅',.03,.12,.01,.1,'m')},draw(d,t,v,i,o2){
 const {line,txt,tag,arrow,path,glow,ball,A,B,W,M,guide}=d,at=(s,h)=>[80+440*s,239-1080*o2.amp*sin(p*(4*s-v*h))],target=at(.375,t);
 arrow(60,239,560,239,W,1.5);arrow(80,384,80,74,W,1.5);txt('y / m',81,53);txt('x / m',534,272);
 if(guide){path(series(128,s=>at(s,0)),faint,2,true);line(245,113,245,365,A,1.6,true);for(let k=1;k<5;k++)txt(k+'',80+110*k,219,W,18)}
 glow(series(128,s=>at(s,t)),B,3.5);for(let j=0;j<=24;j++)ball(...at(j/24,t),4.5,B);ball(...target,11,A);
 arrow(304,75,304+v*85,75,B);txt('波速',263,74,B);txt(''+o2.amp,48,239-1080*o2.amp);txt('−'+o2.amp,47,239+1080*o2.amp);
 tag('x = 1.5 m',197,421,A);tag('λ = 2 m',399,421,M);
 return 't = '+t.toFixed(2)+' s  ·  y = '+fix(o2.amp*sin(p*(1.5-v*t)),3)+' m';
}};
}
}
{
{
const {sin,cos,sqrt,PI:p,abs,min,max,tan,asin}=Math,rad=p/180,tau=2*p;
const series=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n)), clip=x=>max(0,min(1,x)), fix=(x,n=2)=>Number(x.toFixed(n)), ice='rgba(73,202,250,.13)',metal='rgba(255,196,94,.17)',faint='rgba(228,235,255,.43)';
const xy=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];

config['2025_1']={params:{tone:param('声源频率',320,700,10,440,'Hz')},draw(d,t,v,i,o2){
 const {line,arrow,circle,arc,txt,tag,poly,rect,ball,A,B,C,W,guide}=d;
 const pos=u=>232+v*2.9*(u-.5),x=pos(t),y=234;
 for(let j=-16;j<22;j++){
  let u=j*440/(13*o2.tone),r=(t-u)*986;if(r<1||r>510)continue;
  for(let a of [0,p]){
   let w=min(1.1,155/r),points=[];
   const commit=()=>{if(points.length>1)d.path(points,a?B:A,2.2);points=[]};
   for(let pt of series(32,z=>xy(pos(u),y,r,a+w*(2*z-1)))){if(pt[0]>41&&pt[0]<563)points.push(pt);else commit()}
   commit()
  }
 }
 line(46,299,548,299,W,2.2);poly([[x-47,277],[x-47,252],[x-25,245],[x-12,222],[x+16,222],[x+31,245],[x+49,251],[x+49,277]],ice,B,3);
 for(let h of [-29,29]){circle(x+h,283,13,W,3,ice);ball(x+h,283,6,B)}
 line(x-24,245,x+29,245,B,2);ball(x,225,8,A);
 if(guide&&v)arrow(x,179,x+v*1.65,179,W,3);
 line(507,213,507,299,B,5);circle(507,214,13,W,2,B);txt('接收器',507,337,B);txt('声源  '+o2.tone+' Hz',195,337,A);
 tag('接收频率  '+fix(o2.tone*340/(340-v),1)+' Hz',300,417,A);
 return v===0?'相对静止  ·  无频移':v>0?'靠近接收器  ·  频率升高':'远离接收器  ·  频率降低';
}};
config['2025_2']={params:{res:param('输电线电阻',1,10,.5,5,'Ω')},draw(d,t,k,i,o2){
 const {line,rect,glow,path,txt,ball,circle,tag,guide,A,B,W,C}=d,I=1000/k;
 rect(49,178,96,129,ice,B,3);for(let j=1;j<=3;j++)line(49,178+32*j,145,178+32*j,B,1.5);for(let j=1;j<=2;j++)line(49+32*j,178,49+32*j,307,B,1.5);
 rect(208,122,121,225,metal,A,3);rect(243,156,52,155,'rgba(32,46,58,.6)',A,2);
 for(let j=0;j<2;j++){let n=j?Math.round(k):4;let x=j?314:225;
 path(series(n*16,z=>[x+33*sin(z*tau*n),158+144*z+4*cos(z*tau*n)]),j?B:A,2.8)}
 for(let y of [153,309]){path([[97,y===153?178:307],[97,y],[226,y]],W,2);line(313,y,512,y,W,2);if(guide)for(let j=0;j<4;j++)ball(341+j*43+sin(tau*3*t)*92/k,y,4.6,B)}
 rect(479,179,66,105,ice,B,3);line(512,153,512,179,W);line(512,284,512,309,W);
 for(let j=0;j<4;j++)line(495,198+j*21,529,198+j*21,B);
 rect(367,141,67,24,metal,C,2.4);txt(o2.res+' Ω',402,111,C);
 txt('400 V',95,114,A);txt('变压器',272,386,A);txt('变电站',512,349,B);tag('损耗 '+fix(o2.res*I*I/1000,1)+' kW',430,424,C);
 return 'I = '+fix(I,1)+' A  ·  压降 '+fix(I*o2.res,1)+' V';
}};
config['2025_3']={params:{work:param('甲逸出功',1.5,4,.1,2.2,'eV')},draw(d,t,v,i,o2){
 const {rect,line,txt,tag,ball,glow,arrow,guide,A,B,W,C}=d;
 for(let [j,work] of [[0,o2.work],[1,4.3]]){
  const x=157+286*j,E=v-work;
  rect(x-106,302,212,44,metal,A,2.8);
  for(let k=0;k<7;k++)ball(x-84+k*28,324,7,A);
  txt((j?'乙':'甲')+'  ·  W = '+work+' eV',x,380,A);
  if(guide){arrow(x-91,100,x-3,293,W,1.7);if(E>0)arrow(x,293,x+79,145,B,1.7)}
  for(let k=0;k<4;k++){
   let u=(t*1.55+k/4)%1;
   if(u<.5){const pt=s=>[x-89+178*s+6*sin(16*v*s),102+382*s];glow(series(18,z=>pt(max(0,u-.13*z))),C,2.4);ball(...pt(u),5,C)}
   else if(E>=0){let dist=(u-.5)*sqrt(E);ball(x+86*dist,293-174*dist,7,B)}
  }
  tag(E<0?'未逸出':'Eₖ = '+fix(E,1)+' eV',x,430,E<0?C:B)
 }
 return '光电效应  ·  '+(v<o2.work?'均未发射':v<4.3?'仅甲发射':'甲、乙均发射');
}};
config['2025_4']={params:{index:param('折射率 n',1.15,1.58,.01,1.51)},draw(d,t,v,i,o2){
 const {line,arrow,txt,tag,poly,glow,path,ball,arc,guide,A,B,W}=d;
 const a=rad*v,n=o2.index,b=asin(n*sin(a))-a,x=219,y=209,h=153,z=x+h*tan(a);
 poly([[x,y-h],[x,y+h+28],[x+(2*h+28)*tan(a),y+h+28]],ice,B,3);
 if(guide){line(z-59*cos(a),y+59*sin(a),z+149*cos(a),y-149*sin(a),faint,1.8,true);line(z,y,560,y,faint,1.8,true);
 arc(z,y,70,0,b,A,2.5);arc(x,y-h,62,p/2-a,p/2,B,2.5);txt('α',x+13,y-h+84,B);txt('β',z+93,y+17,A)}
 const end=xy(z,y,207,b);glow([[47,y],[z,y],end],A,3);arrow(83,y,152,y,A,3);arrow(...xy(z,y,150,b),...end,A,3);
 let u=t*(z-47+207);ball(...(u<z-47?[47+u,y]:xy(z,y,u-z+47,b)),7,W);
 txt('入射光',104,172,A);txt('出射光',503,349,A);tag('n = '+n,283,436,B);
 return '折射角 '+fix((a+b)/rad,1)+'°  ·  偏转 '+fix(b/rad,1)+'°';
}};
config['2025_14']={params:{friction:param('初始摩擦力',20,55,1,45,'N')},draw(d,t,v,i,o2){
 const {line,arrow,rect,path,txt,tag,ball,poly,circle,guide,A,B,C,W}=d;
 const h=.05,x=h*t*t,T=t*sqrt(2*h/v),y=236-123*t*t,F=o2.friction*(1-t*t),speed=v*T;
 path([[71,386],[71,366],[130,329],[130,236]],B,4);path([[201,236],[201,329],[260,366],[260,386]],B,4);
 rect(132,y,66,120,metal,A,3);
 line(165,y,165,y-78,W,6);path(series(52,s=>[165+13*sin(7*tau*s),y+99*s]),W,2.5);
 for(let side of [-1,1]){let X=165+side*46;circle(X,169,29,W,2.5,ice);
 for(let j=0;j<10;j++){let a=j*p/5+side*t*t*123/37;line(...xy(X,169,25,a),...xy(X,169,37,a),B,6)}
 ball(X,169,6,B)}
 if(flags.force){arrow(235,y+22,235,y+22+F*1.5,C,3.4);txt('f',253,y+24,C);line(112,236,219,236,faint,1.5,true)}
 arrow(323,332,546,332,W,1.8);arrow(341,351,341,104,W,1.8);txt('f',322,102);txt('x',548,360);
 let xx=341+178*t*t,yy=332-F*4;
 poly([[341,332],[341,332-o2.friction*4],[xx,yy],[xx,332]],metal,A,1.4);line(341,332-o2.friction*4,519,332,B,3.2);ball(xx,yy,8,A);txt('h',519,358);
 txt('f₀',374,313-o2.friction*4,B);tag('木塞速度  '+fix(speed,3)+' m/s',300,428,W);
 return 'x = '+fix(x*100)+' cm  ·  摩擦力 '+fix(F,1)+' N';
}};
}
}
{
{
  const wave26 = (n,fn) => Array.from({length:n+1},(_,k)=>fn(k/n));
  const clip26 = u => Math.max(0,Math.min(1,u));
  const ice26 = 'rgba(95,218,245,.11)', amber26 = 'rgba(255,190,85,.14)', faint26 = 'rgba(210,235,255,.4)';

config['2026_6']={params:{radius:param('卫星半径比',1,3,.25,2)},draw(d,t,v,i,o2){
    const {line,path,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const x=245,y=235,r=46,rp=r*v**(2/3);
    circle(x,y,rp,B,1.8,'transparent',true);
    circle(x,y,r,M,1.8,'transparent',true);
    const orbit=(R,phase,size,color,label,rate)=>{
      const pos=a=>[x+R*Math.cos(a),y+R*Math.sin(a)];
      const [cx,cy]=pos(phase);
      if(guide)line(x,y,cx,cy,faint26,1.4,true);
      glow(wave26(44,s=>pos(phase+.47*rate*(1-s))),color,2.8);
      ball(cx,cy,size,color);
      txt(label,cx+Math.cos(phase)*(size+17),Math.max(30,cy+Math.sin(phase)*(size+17)),color,18);
    };
    orbit(rp,-.8-2*Math.PI*t*2/v,6*o2.radius,B,'P',2/v);
    orbit(r,2-4*Math.PI*t,6,M,'Q',2);
    ball(x,y,23,A);
    txt('半径比',501,126,W,18);txt(o2.radius+' ∶ 1',501,156,B,21);
    txt('轨道比',501,216,W,18);txt(rp/r===4?'4 ∶ 1':(rp/r).toFixed(2)+' ∶ 1',501,246,B,21);
    txt('引力差比',501,307,W,18);txt(o2.radius+' ∶ '+(v*v),501,338,A,21);
    return 'r³ ∝ T²  ·  F(P)/F(Q) = '+o2.radius+'/'+(v*v);
}};
config['2026_11']={params:{mass:param('小球质量',20,32,1,30,'g')},draw(d,t,v,i,o2){
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const force=(v-158)*.5+100,ms=2*o2.mass*3.43/force;
    const u=clip26(t/.53),s=clip26((t-.53)/.43);
    const dx=s<=.5?2*s-4*s**3/3:1-4*(1-s)**3/3;
    const y=99+233*u*u+dx*23;
    path([[51,395],[51,63],[173,63],[173,70]],M,4);
    rect(141,66,64,16,ice26,B,2);
    line(36,395,267,395,W,4);
    line(78,348,78,395,B,3);line(268,348,268,395,B,3);
    glow([[78,348],[138,348],[165,348+23*dx],[181,348+23*dx],[208,348],[268,348]],s===0?B:A,3);
    if(guide){
      for(const [j,dy] of [50.1,25.8,0].entries()){
        circle(173,332-dy,15,faint26,1.3,'transparent',true);
        txt('ABC'[j],118,332-dy,M,18);
      }
      line(237,106,237,343,M,2);
      for(let k=0;k<=23;k++)line(237,106+k*10,k%5===0?255:245,106+k*10,M,1.6);
    }
    ball(173,y,15,A);
    if(flags.force&&s>0&&s<1)arrow(173,y-17,173,y-17-75*(1-Math.abs(2*s-1)),C,3);
    txt('薄膜',172,421,W,18);
    const X=a=>331+219*a/2.5,Y=f=>351-1.83*f;
    const curve=a=>[X(a*ms),Y(force*(1-Math.abs(2*a-1)))];
    arrow(331,351,331,87,W,2);arrow(331,351,565,351,W,2);
    txt('F / N',330,63,W,18);txt('t / ms',538,380,W,18);
    if(guide){
      path([curve(0),curve(.5),curve(1)],B,2,true);
      line(331,Y(force),X(ms/2),Y(force),faint26,1.5,true);
    }
    if(s>0){
      const vertices=[curve(0),...(s>.5?[curve(.5)]:[]),curve(s),[X(s*ms),351]];
      poly(vertices,amber26,A,2.4);
      ball(...curve(s),6.5,C);
    }
    txt(force.toFixed(1)+' N',X(ms/2),Y(force)-25,A,19);
    txt('冲量 ≈ ½ Ft',470,78,W,18);
    tag('压缩 '+ms.toFixed(2)+' ms',436,425,A,19);
    return 'F ≈ '+force.toFixed(1)+' N  ·  t ≈ '+ms.toFixed(2)+' ms';
}};
config['2026_12']={params:{rc:param('棉花电阻',5,15,.5,8,'kΩ')},draw(d,t,v,i,o2){
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,arc,guide,A,B,C,W,M}=d;
    const inserted=t>.32,Rc=o2.rc,box=inserted?v:29,ratio=39/(10+box+(inserted?Rc:0));
    const theta=-Math.PI/2+(ratio-1)*3.7;
    const active=inserted&&Math.abs(ratio-1)<.001;
    path([[112,197],[112,124],[246,124]],W,3);
    path([[356,124],[489,124],[489,290],[459,290]],W,3);
    line(354,290,322,290,W,3);line(257,290,211,290,W,3);
    path([[112,237],[112,290],[139,290]],W,3);
    line(85,197,139,197,B,4);line(95,237,129,237,B,4);
    txt('+',71,195,B,20);txt('−',71,235,B,20);txt('E',154,218,W,20);
    circle(301,124,55,B,2.5,ice26);
    arc(301,141,47,-Math.PI+.36,-.36,W,1.6);
    for(let k=-5;k<=5;k++){
      const a=-Math.PI/2+k*.22;
      line(301+41*Math.cos(a),141+41*Math.sin(a),301+47*Math.cos(a),141+47*Math.sin(a),k===0?A:W,k===0?3:1.3);
    }
    if(guide)line(301,141,301,85,A,1.7,true);
    arrow(301,141,301+44*Math.cos(theta),141+44*Math.sin(theta),C,2.9);
    ball(301,141,4,C);txt('μA',301,160,W,18);
    rect(139,274,72,32,ice26,B,2);txt('R₀',175,290,W,18);
    rect(257,274,65,32,inserted?amber26:ice26,inserted?A:B,2);txt('Rc',289,290,W,18);
    path([[236,290],[236,221],[272,221]],B,2.4);
    path([[340,290],[340,221],[304,221]],B,2.4);
    line(272,221,304,inserted?195:221,A,3);
    for(const x of [272,304])ball(x,221,4.5,A);
    txt('S₂',365,216,A,19);
    rect(354,274,105,32,amber26,A,2);
    arrow(370,314,440,259,W,2.5);
    txt(box+' kΩ',406,337,A,19);
    txt('10 kΩ',175,337,B,18);
    txt(Rc+' kΩ',289,337,inserted?A:M,18);
    txt('示例电路',114,76,M,18);
    tag(!inserted?'短接棉花 · 记下指针位置':active?'指针复位 · 29 − '+v+' = '+Rc+' kΩ':ratio<1?'电流偏小 · 调小电阻箱':'电流偏大 · 调大电阻箱',300,408,active?B:A,18);
    return 'R总 = '+(10+box+(inserted?Rc:0))+' kΩ  ·  I/I₁ = '+ratio.toFixed(2);
}};
}
}
{

config['2026_8']={params:{L:param('绳长 L₁',1.2,2.2,.1,2,'m'),ratio:param('半径比 r₁/r₂',1.5,4,.5,4)},draw(d,t,v,i,o2){
 let {A,B,C,W,M,line,ball,glow,circle,txt,arrow,tag,guide}=d;
 let angle=t*PI*v;
 tag('P、Q　r₁ = '+fix(o2.L/2)+' m',145,45,A);tag('M、N　r₂ = '+fix(o2.L/2/o2.ratio,3)+' m',435,45,B);
 const at=(phi,r)=>[300+r*Math.cos(phi),245+r*Math.sin(phi)];
 for(let k=0;k<2;k++){
 let r=80*o2.L/(k?o2.ratio:1),col=k?B:A;
 if(guide)circle(300,245,r,col,1.3,'transparent',true);
 let theta=angle-k*PI/2;
 line(...at(theta,r),...at(theta+PI,r),W,3);
 for(let j=0;j<2;j++){
  let a=theta+j*PI,[x,y]=at(a,r);
  glow(Array.from({length:32},(_,f)=>at(a-.58+.58*f/31,r)),col,2.5);
  if(flags.force)arrow(x,y,...at(a,r*.54),C,k?2:3.5);
  if(guide)arrow(x,y,x-v*r*.224*Math.sin(a),y+v*r*.224*Math.cos(a),B,2.2);
  ball(x,y,k?9:13,col,6);txt((k?['M','N']:['Q','P'])[j],...at(a,r+27),col,19)
 }
 }
 ball(300,245,5,W);tag('a₁ : a₂ = '+o2.ratio+' : 1',100,442,W,18);
 return 'a₁ = '+(v*v*o2.L/2).toFixed(2)+' m/s²　·　a₂ = '+(v*v*o2.L/2/o2.ratio).toFixed(2)+' m/s²'
}};
config['2026_9']={params:{},draw(d,t,v,i,o2){
 const {A,B,C,W,M,line,path,poly,circle,rect,arrow,txt,tag,glow,ball,guide}=d;
 let r=v<=1.00001,phi=Math.asin(Math.min(1,1/v))-PI/4;
 rect(16,254,568,204,r?'#d9e6ef11':'#1097b35c','transparent',0);
 poly([[160,93],[440,93],[440,269],[300,409],[160,269]],'#74bada38','#c7f1ff',2.2);
 rect(323,69,98,24,r?'#efc262':'#395476',W,1.4);
 tag('入射光',230,37,A);txt('探测器',375,44,W);
 if(guide){
 line(300,73,300,420,W,1.2,true);line(162,407,296,273,B,1.4,true);
 txt('45°',253,281,B);txt('n = √2',486,194,W,21)
 }
 let points=[[230,84],[230,339],[370,339],[370,94]];
 glow(points.slice(0,2),A);glow(points.slice(1),r?A:'#a99367',r?3:1.25);
 let q=160*Math.sin(phi),q2=160*Math.cos(phi);
 if(!r){let e=Math.min(1,103/q2);let end=[230+q*e,339+q2*e];glow([[230,339],end],A,3);txt('透射光',end[0]-48,428,A,18)}
 let a=t*640;
 if(a<255)ball(230,84+a,7,A);
 else if(a<395)ball(230+a-255,339,r?7:3,A);
 else ball(370,339-(a-395),r?7:3,A);
 if(r){circle(188,376,53,'#bcf3ffb8',2,'#5dccf117');circle(150,313,12,B,1.4);txt('空气',128,419,W)}
 tag(r?'全反射':'有光透射',499,359,r?A:B);txt(r?'回光强':'回光弱',513,128,r?A:B);
 return '入射角 45°　·　'+(r?'临界状态，发生全反射':'折射角 '+((phi+PI/4)*180/PI).toFixed(1)+'°')
}};
}

/* Lunar ballistic motion. Stop at first contact with the terrain. */
function parabola(v,o){
 const g=o.gravity,H=o.H,near=sqrt(2*H/g),far=sqrt(2*(H+1600)/g),front=v*near<1200-1e-8,over=v*near>4200+1e-8,wall=!front&&!over&&v*far>4200+1e-8;
 const stop=front||over?near:wall?4200/v:far,span=far*1.12;
 const kx=min(.106,477/(v*stop));
 const pt=s=>[74+v*s*kx,210-H*.106+.053*g*s*s];
 return {pt,g,stop,span,front,wall,over,kx}
}
mdAt('2026_5').step=.01;
config['2026_5']={
 params:{gravity:param('重力加速度',1,10,.1,1.6,'m/s²'),H:param('发射高度',700,1500,20,1280,'m')},
 help:'拖动飞行器起点改变高度，拖动初速箭头改变水平速度。以最先接触的地形判定着陆情况。',
 marks:o=>[[Math.ceil(120000/sqrt(2*o.H/o.gravity)-1e-8)/100,'跨过近缘'],[Math.floor(420000/sqrt(2*(o.H+1600)/o.gravity)+1e-8)/100,'着陆上限'],[Math.floor(420000/sqrt(2*o.H/o.gravity)+1e-8)/100,'远缘相交']],
 trace:(v,o)=>{let m=parabola(v,o);return series(76,u=>m.pt(u*m.stop))},
 draw(d,t,v,i,o){
  let {pt,g,stop,span,front,wall,over,kx}=parabola(v,o);
  const {path,poly,txt,tag,line,glow,arrow,ball,circle,guide}=d,s=min(t*span,stop),[x,y]=pt(s),[sx,sy]=pt(0),l=74+1200*kx,r=74+4200*kx,k=379.6;
  const edge=over?max(578,pt(stop)[0]+24):578;
  const rim=[[23,210],[l,210],[l,k],[r,k],[r,210],[edge,210]];
  poly([...rim,[edge,427],[23,427]],'#64789b3d','#cbd9ef55',1.6);
  path(rim,W,2.5);line(l,k,r,k,B,4);
  if(guide){
   path(series(100,u=>pt(stop*u)),faint,1.45,true);
   line(sx,sy,sx,210,faint,1.6,true);line(l,210,r,210,faint,1.4,true);
   line(x,sy,x,y,faint,1.35,true);
   txt(o.H+' m',120,(sy+210)/2,W,18);
   txt('1600 m',144,298,W,18);txt('3000 m',(l+r)/2,407,W,19)
  }
  arrow(sx,sy,sx+v*1.62,sy,B,3);
  txt('v₀',sx+v*.81,sy-23,B,19);
  glow(series(76,u=>pt(u*s)),A,3);
  if(s<stop){
   if(guide){
    arrow(x,y,x+5*kx*v,y+.53*g*s,B,2.5);
   }
   if(flags.force)arrow(x,y,x,y+40,C,2.5);
   poly([[x-10,y-7],[x+10,y-7],[x+18,y+5],[x-18,y+5]],'#385388',W,1.4);ball(x,y-2,7,A)
  }else{circle(x,y,18,front||wall||over?C:B,2);ball(x,y,8,A)}
  if(x>562)arrow(516,170,569,170,A,2.5);
  tag(s<stop?'飞行中':front?'未越过近缘':wall?'撞到远侧坑壁':over?'飞越远缘，落在坑外':'到达着陆线',439,60,s<stop?W:front||wall||over?C:A);
  txt('月面',99,238,M,18);if(kx<.10599)txt('横向缩放',460,187,M,16);
  return 't = '+s.toFixed(1)+' s  ·  水平位移 '+(v*s).toFixed(0)+' m'
 },
 anchors:(d,t,v,i,o)=>{
  const [x,y]=parabola(v,o).pt(0);
  d.handle(x,y,'拖动调节高度',(_,yy)=>setExtra('H',(210-yy)/.106));
  d.handle(x+v*1.62,y,'拖动调节速度',xx=>setV((xx-x)/1.62))
 }
};
function attach(id,opts){config[id]=Object.assign(config[id]||{},opts)}
function anchor(id,fn){attach(id,{anchors:fn})}
attach('2022_1',{trace:v=>{const a=v*deg/2;return [[300-205*sin(a),192+205*cos(a)],[300,192],[300+205*sin(a),192+205*cos(a)]]}});
anchor('2022_1',(d,t,v)=>{let a=v*deg/2;d.handle(300+205*sin(a),192+205*cos(a),'拖动绳端改变夹角',(x,y)=>setV(2*atan2(max(x-300,0),max(y-192,1))/deg))});
attach('2022_2',{depth:true,trace:v=>series(128,t=>[300+104*v**(2/3)*cos(t*turn),228+104*v**(2/3)*sin(t*turn)])});
anchor('2022_2',(d,t,v)=>d.handle(300+104*v**(2/3),228,'拖动火星轨道',(x,y)=>setV((hypot(x-300,y-228)/104)**1.5)));
anchor('2022_3',(d,t,v)=>d.handle(194,62+134*tan(v*deg),'拖动调节坡角',(x,y)=>setV(atan2(y-62,134)/deg)));
attach('2022_6',{trace:v=>series(80,u=>[86+416*u,100+4.9*(8*u/v)**2*52])});
anchor('2022_6',(d,t,v)=>d.handle(502,100+4.9*(8/v)**2*52,'拖动改变命中高度',(x,y)=>setV(8*sqrt(4.9*52/max(1,y-100)))));
attach('2022_8',{trace:v=>series(160,t=>[366-20*v*(1-cos(4*PI*t)),240+40*PI*v-20*v*(4*PI*t-sin(4*PI*t))])});
anchor('2022_9',(d,t,v)=>d.handle(303-226*cos(v*deg),359-226*sin(v*deg),'拖动坡顶',(x,y)=>setV(atan2(359-y,303-x)/deg)));
anchor('2022_10',(d,t,v)=>d.handle(382-145*cos(v*deg),232-145*sin(v*deg),'拖动终点改变方向',(x,y)=>setV(atan2(max(232-y,0),max(382-x,0))/deg)));
anchor('2022_12',(d,t,v)=>d.handle(228+284*(v-51),100,'拖动夹子改变绳长',x=>setV(51+(x-228)/284)));
attach('2022_14',{marks:[[.6,'下降'],[1,'等距对照'],[1.4,'上升']]});
attach('2022_16',{marks:o=>[[asin(1/o.index)/deg,'临界角约']],trace:(v,o)=>{
 const a=v*deg,b=asin(min(1,o.index*sin(a)));
 return [[300-177*sin(a),237+177*cos(a)],[300,237],o.index*sin(a)>=.99999?[300+177*sin(a),237+177*cos(a)]:[300+177*sin(b),237-177*cos(b)]]
}});
anchor('2022_16',(d,t,v)=>d.handle(300-177*sin(v*deg),237+177*cos(v*deg),'拖动改变入射角',(x,y)=>setV(atan2(max(300-x,0),max(y-237,1))/deg)));
anchor('2023_2',(d,t,v)=>d.handle(280+191*sin(v*deg)-43*cos(v*deg),238-191*cos(v*deg)-43*sin(v*deg),'调整船壁方向',(x,y)=>setV((atan2(x-280,238-y)+atan2(43,191))/deg)));
anchor('2023_3',(d,t,v)=>d.handle(149,400-51*v*v/19.6,'拖动最高点',(x,y)=>setV(sqrt(max(0,(400-y)*19.6/51)))));
anchor('2023_5',(d,t,v)=>d.handle(286+250*v,231,'调节半径',x=>setV((x-286)/250)));
anchor('2023_7',(d,t,v)=>d.handle(300+85*v**(2/3),174,'调节轨道半径',x=>setV((max(1,x-300)/85)**1.5)));
anchor('2023_11',(d,t,v)=>d.handle(295+139*sin(v*deg),308+139*cos(v*deg),'拖动光源',(x,y)=>setV(atan2(max(x-295,0),max(y-308,1))/deg)));
anchor('2023_13',(d,t,v)=>d.handle(75+52*v,399-150/v,'拖动改变膨胀倍数',x=>setV((x-75)/52)));
attach('2024_1',{trace:v=>series(160,t=>[80+440*t,243-117*sin(turn*v*.04*t)])});
anchor('2024_1',(d,t,v)=>d.handle(80+11000/v,243,'调节交流电周期',x=>setV(11000/max(x-80,1))));
anchor('2024_3',(d,t,v,i,o)=>d.handle(80,239-1080*o.amp,'调节振幅',(_,y)=>setExtra('amp',(239-y)/1080)));
attach('2024_5',{marks:[[7.1,'锁止起点约']]});
anchor('2024_6',(d,t,v)=>d.handle(161-106*cos(v*deg),280+106*sin(v*deg),'拖动光源',(x,y)=>setV(atan2(max(y-280,0),max(161-x,1))/deg)));
anchor('2024_7',(d,t,v)=>d.handle(150,208-108*v,'调整释放高度',(_,y)=>setV((208-y)/108)));
anchor('2024_12',(d,t,v)=>d.handle(300+221*sin(v*deg),302-221*cos(v*deg),'拖动光源',(x,y)=>setV(atan2(x-300,max(302-y,1))/deg),25,false));
anchor('2024_14',(d,t,v)=>d.handle(384,352-v*.036,'调整峰值',(_,y)=>setV((352-y)/.036)));
anchor('2024_15',(d,t,v)=>d.handle(179,381-23*v,'调节板间距',(_,y)=>setV((381-y)/23)));
attach('2025_1',{marks:[[0,'零频移']]});
attach('2025_3',{marks:o=>[[o.work,'甲阈值'],[4.3,'乙阈值']]});
anchor('2025_4',(d,t,v)=>d.handle(219+334*tan(v*deg),390,'拖动棱镜顶点',x=>setV(atan2(x-219,334)/deg)));
attach('2025_4',{trace:(v,o)=>{const x=219+153*tan(v*deg),b=asin(o.index*sin(v*deg))-v*deg;return [[47,209],[x,209],[x+207*cos(b),209+207*sin(b)]]}});
anchor('2025_5',(d,t,v)=>d.handle(300+168*(7-v)/(7+v),233,'拖动太阳调节偏心率',x=>setV(7*(468-x)/max(1,x-132)),21,false));
anchor('2025_8',(d,t,v,i,o)=>d.handle(300+390*o.R,244,'调节圆周半径',x=>setExtra('R',(x-300)/390)));
anchor('2025_12',(d,t,v)=>d.handle(359+320*v,365-(30*v+.2)*13.8,'调节线圈电流',x=>setV((x-359)/320)));
anchor('2025_13',(d,t,v)=>d.handle(376,243-6*v,'拖动设定液高',(_,y)=>setV((243-y)/6)));
anchor('2025_14',(d,t,v,i,o)=>d.handle(341,332-o.friction*4,'调节摩擦力',(_,y)=>setExtra('friction',(332-y)/4)));
attach('2026_1',{marks:[[150,'能级匹配']]});
anchor('2026_3',(d,t,v)=>d.handle(82+7.7*v/2,112,'调节正峰位置',x=>setV((x-82)/3.85)));
anchor('2026_4',(d,t,v)=>d.handle(79+91*v,89,'拖动峰值时刻',x=>setV((x-79)/91)));
attach('2026_4',{trace:v=>[[79,281],[79+v*91,89],[534,281]]});
anchor('2026_6',(d,t,v)=>d.handle(245+46*v**(2/3),235,'拖动调节轨道半径',x=>setV((max(x-245,1)/46)**1.5)));
attach('2026_6',{depth:true,trace:v=>series(95,t=>[245+46*v**(2/3)*cos(turn*t),235+46*v**(2/3)*sin(turn*t)])});
anchor('2026_8',(d,t,v,i,o)=>d.handle(300+80*o.L,245,'调节长绳长度',x=>setExtra('L',(x-300)/80)));
attach('2026_8',{depth:true,trace:(v,o)=>series(100,t=>[300+80*o.L*cos(turn*t),245+80*o.L*sin(turn*t)])});
attach('2026_9',{marks:[[1,'接触气泡']]});
attach('2026_12',{marks:o=>[[29-o.rc,'电流复位']]});
attach('2026_15',{marks:[[1,'动能峰值分界']]});
anchor('2026_13',(d,t,v)=>d.handle(300,238-1.24*v,'设定压后厚度',(_,y)=>setV((238-y)/1.24)));


/* 2025 · uniform motion on an adjustable surface of revolution. */
config['2025_8']={
 params:{R:param('圆周半径',.25,.55,.01,.4,'m'),mass:param('小球质量',.05,.25,.01,.1,'kg')},
 help:'球的轨道保持水平。支持力 N 的竖直分量平衡重力，水平分量指向圆心。拖动蓝点可调整轨道半径。',
 trace:(v,o)=>series(100,u=>[300+390*o.R*cos(turn*u),228,390*o.R*sin(turn*u)]),
 anchors:(d,t,v,i,o)=>d.handle(300+390*o.R,228,'调节圆周半径',x=>setExtra('R',(x-300)/390)),
 draw(d,t,v,i,o){
  const {path,ball,tag,vec3,glow,guide,txt}=d;
  const a=v*deg,r=390*o.R,slope=tan(a),w=sqrt(10*slope/o.R),b=w*t*1.25;
  const at=(s,l=r)=>[300+l*cos(s),228+(r*r-l*l)*slope/(2*r),l*sin(s)];
  const outer=min(251,r+59),P=at(b),[x,y,z]=P;
  for(let j=0;j<5;j++)path(series(76,u=>at(turn*u,outer*(j+1)/5)),j===4?'#a4cdebca':'#b6cfff3b',j===4?1.75:1);
  for(let j=0;j<8;j++)path(series(36,u=>at(j*PI/8,outer*(2*u-1))),j===0?'#d7e8ffaf':'#a4c3e83b',j===0?2:1);
  path(series(108,u=>at(turn*u)),'#609cff',2.4);
  glow(series(40,u=>at(b-.68*(1-u))),A,3);
  ball(300,228,4,W);
  if(guide){
   path([[300,228,0],P],faint,1.7,true);
   const l=33*o.R*w,n=[x-l*sin(b),y,z+l*cos(b)];vec3(P,n,B,2.8);txt('v',n[0],n[1]-16,B,21,'center',n[2]);
  }
  if(flags.force){
   const len=63*(o.mass/.1)**.42/max(1,slope*.91);
   const F=[x-len*slope*cos(b),y-len,z-len*slope*sin(b)];
   const G=[x,y+len,z];
   vec3(P,G,C,3);vec3(P,F,support8,3);txt('mg',x+16,G[1]+13,C,18,'center',z);txt('N',F[0]+10,F[1]-15,support8,20,'center',F[2]);
   if(guide){
    const H=[F[0],y,F[2]];
    path([F,H],faint,1.5,true);path([P,H],'#ffb59c9e',1.6,true);
   }
  }
  ball(x,y,12,A,z);
  tag('R = '+o.R+' m',154,51,B);tag('v = '+fix(o.R*w)+' m/s',435,51,A);
  if(flags.force)txt('N = '+fix(o.mass*10/cos(a))+' N',455,437,'#FFB29F',20);
  txt('ω = '+fix(w)+' rad/s',145,437,B,20);
  return 'a = '+fix(10*slope)+' m/s²  ·  合力 '+fix(10*o.mass*slope)+' N'
 }
};
/* Force polygon for a drone in horizontal motion. */
config['2025_10']={
 params:{initial:param('初始拉力 F₀',17,23,.5,18,'N'),m:param('质量 m',.5,1.5,.05,1,'kg')},
 help:'示例取 g = 9.8 m/s²，观察前 4 秒。拖动蓝点改变初始拉力。三力首尾相连构成闭合三角形。',
 draw(d,t,k,i,o){
  let {path,poly,arrow,line,ball,tag,txt,guide,handle,arc}=d;
  const T=4*t,F=o.initial-k*T,x=263+54*t,y=244,s=7.4,dx=F*sqrt(3)/2*s,dy=F*s/2,G=9.8*o.m*s;
  for(let j of [-1,1]){
   const X=x+94*j;
   line(x+22*j,y-7,X,y-35,W,6);line(X,y-35,X,y-51,B,5);
   path(series(40,u=>[X+45*cos(u*turn),y-51+7*sin(u*turn)]),'#68d4f76b',1.7,true);
   let a=t*turn*14*j;line(X+45*cos(a),y-51+7*sin(a),X-45*cos(a),y-51-7*sin(a),B,4)
  }
  poly([[x-47,y-21],[x+47,y-21],[x+30,y+12],[x-30,y+12]],'#2c567d96',W,2.2);
  if(guide){
   arrow(98,62,187,62,B,2.4);txt('v',209,62,B);
   if(flags.force){
    line(x-max(dx,80),y,x,y,faint,1.6,true);arc(x,y,53,PI-PI/6,PI,A,2);
    txt('30°',x-77,y+19,W,16);
    line(x-dx,y+dy,x-dx,y+dy+G,faint,1.75,true);line(x-dx,y+dy+G,x,y,faint,1.75,true)
   }
  }
  if(flags.force){
   arrow(x,y,x-dx,y+dy,A,3.6);arrow(x,y,x,y+G,C,3.6);arrow(x,y,x+dx,y-dy-G,'#9de5ff',3.6);
   txt('F',x-dx-20,y+dy+10,A,23);txt('mg',x+22,y+G+14,C,21);
   txt('空气作用力',x+dx+8,max(34,y-dy-G-18),B,18);
   handle(x-dx,y+dy,'拉动箭头调节 F₀',(u,f)=>setExtra('initial',((x-u)*sqrt(3)+(f-y))/(2*s)+k*T),14)
  }
  ball(x,y,7,W);
  tag('拉力冲量  '+fix((o.initial-k*T/2)*T)+' N·s',300,441,A);
  return 't = '+T.toFixed(1)+' s  ·  F = '+fix(F,1)+' N  ·  空气作用力 '+fix(hypot(dx,dy+G)/s,1)+' N'
 }
};
/* First flight and rebound. Use t₁ as the time unit; stop at the first occupied plane. */
function rebound(k,o){
 const h=258,L=o.l,x=83,w=434,y=102,a=k*h*h/L;
 const z=min(2*k,(w-L)/(sqrt(L*L+a*(w-L))+L));
 const pt=u=>u<=1?[x+L*u*u,y+h*u*u]:[x+L+2*L*(u-1)+a*(u-1)**2,y+h*(1-2*k*(u-1)+(u-1)**2)];
 return {h,L,x,w,y,a,z,pt,end:z+1}
}
config['2025_15']={
 params:{l:param('碰撞点 ℓ（示意长度）',78,185,1,118)},
 marks:o=>{let l=0,r=.99;for(let i=0;i<32;i++){let m=(l+r)/2;if(rebound(m,o).z<2*m)r=m;else l=m}return [[l,'恰到右下角，约']]},
 help:'拖动 B 调节碰撞点。固定板高 258、板宽 434 个长度单位。碰后电荷由速度与合力垂直的条件确定。',
 trace:(k,o)=>{let s=rebound(k,o);return series(120,u=>s.pt(u*s.end))},
 draw(d,t,k,i,o){
  const {line,arrow,txt,tag,path,glow,ball,guide,handle}=d;
  const {h,L,x,w,y,a,z,pt,end}=rebound(k,o),s=end*t,[u,b]=pt(s);
  line(x,y,x+w,y,B,5);line(x,y+h,x+w,y+h,B,5);line(x,y,x,y+h,A,5);line(x+w,y,x+w,y+h,C,5);
  txt('+',54,228,A,28);txt('−',547,228,C,28);
  if(guide){
   for(let j=0;j<3;j++)arrow(318,148+65*j,466,148+65*j,faint,2);
   path(series(105,r=>pt(r*end)),faint,2,true);
   let vx=s<1?L*s:L+a*(s-1),vy=s<1?h*s:h*(s-1-k);
   if(s>.01){let m=63/hypot(vx,vy);arrow(u,b,u+vx*m,b+vy*m,B,2.9);txt('v',u+vx*m+8,b+vy*m-14,B,20)}
  }
  if(flags.force){
   const dx=s<1?L:a,len=59/hypot(dx,h);
   arrow(u,b,u+dx*len,b+h*len,C,2.8);txt('F',u+dx*len+12,b+h*len+10,C,19)
  }
  glow(series(110,r=>pt(r*s)),A,3);ball(u,b,8,W);
  txt('A',x+13,70,A);txt('B',x+L,392,A);line(x,380,x+L-12,380,B,1.6,true);txt('ℓ',x+L/2,404,B);
  handle(x+L,y+h,'拖动 B 点',xx=>setExtra('l',xx-x),14);
  tag(z>=2*k-.0001?'再次落到底板':'先到达右壁',364,54,B);
  return 'Q / q = '+fix(k*h*h/(L*L))+'  ·  '+(s<1?'首次下落':'反弹运动')
 }
};
for(const id of ['2025_8','2025_10','2025_14','2025_15','2026_5','2026_8','2026_11'])attach(id,{force:true});


function plot(md,t,v,i){
 const c=graph.querySelector('canvas'),g=c.getContext('2d'),pad=43;
 const aw=cvs.clientWidth-(drawer&&cvs.clientWidth>=620?drawer.offsetWidth+16:0)-18;
 if(graph.style.width!==aw+'px')graph.style.width=aw+'px';
 const w=c.clientWidth,h=c.clientHeight,rho=min(2,window.devicePixelRatio||1);
 if(w<100||h<40)return;
 if(c.width!==Math.round(w*rho)||c.height!==Math.round(h*rho)){c.width=Math.round(w*rho);c.height=Math.round(h*rho)}
 g.setTransform(rho,0,0,rho,0,0);g.clearRect(0,0,w,h);
 const spec=chartData[active][chosenPlot],x=spec.timed?t:(v-md.min)/(md.max-md.min);
 const get=u=>spec.fn(spec.timed?u:mix(md.min,md.max,u),v,extras);
 const pts=series(132,get),low=min(0,...pts),top=max(.001,...pts),pw=w-pad-12,ph=h-29;
 const X=u=>pad+u*pw,Y=a=>9+ph*(top-a)/(top-low);
 const fmt=y=>abs(y)>=1e3||abs(y)>0&&abs(y)<.01?y.toExponential(1):String(fix(y,2));
 const title=graph.querySelector('b'),msg=spec.name+'  '+fmt(get(x));
 if(title.textContent!==msg)title.textContent=msg;
 const subtitle=graph.querySelector('span'),hint=spec.timed?'拖动定位':'拖动调参';
 if(subtitle.textContent!==hint)subtitle.textContent=hint;
 g.lineWidth=.8;g.strokeStyle='#8eaeda5e';g.beginPath();
 for(let j=0;j<=4;j++){let u=j/4;g.moveTo(X(u),9);g.lineTo(X(u),9+ph);g.moveTo(pad,9+ph*u);g.lineTo(w-12,9+ph*u)}
 g.stroke();g.font='11px "Segoe UI","Microsoft YaHei",sans-serif';g.fillStyle='#b3cdef';g.textAlign='right';g.textBaseline='middle';
 g.fillText(fmt(top),pad-5,9);g.fillText(fmt(low),pad-5,9+ph);
 g.fillText(spec.timed?'100%':fmt(md.max),w-10,h-7);
 g.textAlign='left';g.fillText(spec.timed?'0%':fmt(md.min),pad-2,h-7);
 g.textAlign='center';g.fillText(spec.timed?'本步进度':md.name+(md.unit?' / '+md.unit:''),pad+pw/2,h-7);
 g.strokeStyle='#61d9ff';g.lineWidth=1.9;g.beginPath();
 pts.forEach((a,k)=>g.lineTo(X(k/(pts.length-1)),Y(a)));g.stroke();
 g.strokeStyle=A;g.lineWidth=1.35;g.beginPath();g.moveTo(X(x),9);g.lineTo(X(x),ph+9);g.stroke();
 g.beginPath();g.arc(X(x),Y(get(x)),4,0,turn);g.fillStyle=A;g.fill()
}
const plotAt=(id,name,fn,timed=false)=>(chartData[id]??=[]).push({name,fn,timed});
const timeAt=(id,name,fn)=>plotAt(id,name,fn,true);
timeAt('2026_10','x / b',(t,v,o)=>{let a=spectrum(v,o);return a.R/246*sin(a.theta*min(1,t*1.18))});
timeAt('2026_10','y / b',(t,v,o)=>{let a=spectrum(v,o);return a.R/246*(1-cos(a.theta*min(1,t*1.18)))});
plotAt('2026_10','r / b',(u,v,o)=>u/o.bfield);
timeAt('2026_3','电压 / V',(t,v)=>-200*cos(turn*60*t/v)**7);
timeAt('2026_4','速度 / (m/s)',(t,v)=>8*min(t*5/v,(5-5*t)/(5-v)));
timeAt('2026_4','位移 / m',(t,v)=>t*5<v?4*(5*t)**2/v:20-4*(5-5*t)**2/(5-v));
timeAt('2026_5','下落高度 / m',(t,v,o)=>{const p=parabola(v,o);return p.g*.5*min(t*p.span,p.stop)**2});
timeAt('2026_5','速率 / (m/s)',(t,v,o)=>{const p=parabola(v,o);return hypot(v,p.g*min(t*p.span,p.stop))});
timeAt('2026_8','P 的横坐标 / m',(t,v,o)=>-cos(PI*v*t)*o.L/2);
timeAt('2026_11','冲击力 / N',(t,v)=>(100+(v-158)*.5)*max(0,1-abs((t-.53)*2/.43-1)));
timeAt('2026_13','压强 p/p₁',(t,v)=>1/(1-((1-v/100)*(1-cos(turn*t))*.5)**2));
timeAt('2026_14','上升高度 / m',(t,v)=>{let u=clamp((t-.44)/.48,0,1);return (v*v-8)*u*(1-u)/20});
timeAt('2025_10','拉力 / N',(t,k,o)=>o.initial-4*k*t);
timeAt('2025_10','空气作用力 / N',(t,k,o)=>{let F=o.initial-4*k*t;return hypot(F*sqrt(3)/2,9.8*o.m+F/2)});
timeAt('2025_12','相对转速 / %',(t,I)=>100*exp(-5*((30*I+.2)/15)**2*t));
timeAt('2025_14','摩擦力 / N',(t,v,o)=>o.friction*(1-t*t));
timeAt('2025_15','竖直位移 / h',(t,k,o)=>{let m=rebound(k,o);return (m.pt(m.end*t)[1]-m.y)/m.h});
timeAt('2024_1','电压 / V',(t,v)=>10*sqrt(2)*sin(turn*v*.04*t));
timeAt('2024_3','质点位移 / m',(t,v,o)=>o.amp*sin(PI*(1.5-v*t)));
timeAt('2024_4','相对电动势',(t,v)=>v*cos(turn*v*t));
timeAt('2024_11','小车位移 / m',(t,a)=>.057*t*.6+.5*a*(t*.6)**2);
timeAt('2024_13','气缸温度 / K',(t,v)=>300-(300-v)*min(t/.55,1));
timeAt('2024_14','冲击力 / N',(t,v)=>v*max(0,1-abs(2*(t-.36)/.36-1)));
timeAt('2023_3','高度 / m',(t,v)=>2*v*v/9.8*t*(1-t));
timeAt('2023_3','速度 / (m/s)',(t,v)=>v*(1-2*t));
timeAt('2023_12','总电流 / mA',(t,v)=>30000/(v+150+(t>=.5?250:500)));
timeAt('2023_14','磁通量 Φ/h² / T',(t,v)=>v*(t<1/3?2-1.5*(1-(1-3*t)**3):t<2/3?1.5-3*t:1.5*(t-1)));
timeAt('2022_11','高度 h/h₀',(t,v)=>{const s=t*(1+v);return s<1?1-s*s:2*v*(s-1)-(s-1)**2});
timeAt('2022_15','气压 p/p₀',(t,v)=>1+(1-cos(PI*t))*v/20);
const readouts={
2022:[
 ['拉力 F/F₁',x=>2*cos(x*deg/2)],['轨道半径 / AU',x=>x**(2/3)],['斜坡加速度 / (m/s²)',x=>10*sin(x*deg)],
 ['幅值比 E₁/E₂',x=>x],['电离能 / eV',x=>13.6/Math.round(x)**2],['命中时间 / s',x=>8/x],
 ['轨道半径 / 半宽',x=>1/sin(x*deg)],['电场力相对值',x=>x],['克服摩擦 / J',x=>5700-1e4*sin(x*deg)],
 ['垂直导线的位移分量比',x=>cos(x*deg)],['损耗 / %',x=>100*(1-x*x)],['电阻 / kΩ',x=>1.132+.2475*(x-51)],
 ['最大升高 / m',x=>(x*x-36)/320],['合并后向上速度 / v₁',x=>(x-1)/Math.cbrt(2)],['气体体积 / mL',x=>300/(1+x/10)],['n sin i',(x,v,o)=>o.index*sin(x*deg)]],
2023:[
 ['产物电荷数',x=>6+Math.round(x)],['静摩擦力 f/G',x=>cos(x*deg)],['最高点 / m',x=>x*x/19.6],['波长 / mm',x=>1.5/x],
 ['最大速率 / (10⁷ m/s)',(x,v,o)=>1.602e-19*o.field*x/1.673e-27/1e7],['输出电流 / A',x=>40/x],['轨道半径 / AU',x=>x**(2/3)],
 ['底端支持力 / N',x=>200+5*x*x],['电场力相对值',x=>x],['平均力 / N',x=>.22/x],['折射角 / °',x=>asin(sin(x*deg)/(3.4/2.25))/deg],
 ['闭合后总电流 / mA',x=>30000/(x+400)],['末态温度比',x=>x**(Math.log(1.9)/Math.log(5))],['初始磁通量 Φ/h² / T',x=>2*x],['圆心距离 / m',x=>1.5*x*sqrt(.2)]],
2024:[
 ['周期 / ms',x=>1000/x],['产物质量数',x=>241+Math.round(x)],['频率 / Hz',x=>x/2],['周期 / s',x=>1/x],
 ['半径 / ℓ',x=>min(1,.5/(1-x*x/100))],['红光折射角 / °',x=>asin(sin(x*deg)/1.32)/deg],['接触速率 / (m/s)',x=>sqrt(20*x)],
 ['电场力相对大小',x=>abs(x)],['背罩加速度 / (m/s²)',x=>4000/x],['甲停止位置 / m',x=>1/x],['位移差 / cm',x=>x],
 ['初始电压差 / V',x=>2*sin(x*deg)],['等压过程体积比',x=>x/300],['反弹高度 / m',x=>(x*.05/30-9)**2/20],['磁场半径 / cm',x=>x/3]],
2025:[
 ['接收频率 / Hz',(x,v,o)=>o.tone*340/(340-x)],['线损 / kW',(x,v,o)=>o.res*(1000/x)**2/1e3],['甲最大初动能 / eV',(x,v,o)=>max(0,x-o.work)],
 ['偏转角 / °',(x,v,o)=>asin(min(1,o.index*sin(x*deg)))/deg-x],['周期 / 年',x=>((x+7)/2)**1.5],['每圈增能 / keV',x=>x],
 ['动能保留 / %',x=>x*x*100],['角速度 / (rad/s)',(x,v,o)=>sqrt(10*tan(x*deg)/o.R)],['物块质量 / kg',x=>.2*x-.1],
 ['四秒冲量 / (N·s)',(x,v,o)=>4*o.initial-8*x],['动能保留 / %',x=>50*(1+x*x)],['磁场 / mT',x=>30*x+.2],['气室压强 / kPa',x=>2e3/(20-x)+.5*(15+x*1.25)],
 ['末速 / (m/s)',x=>sqrt(.1*x)],['Q/q',(x,v,o)=>x*(258/o.l)**2]],
2026:[
 ['光子能量 / (10⁻¹⁸ J)',x=>198/x],['初始相对间隙 / %',x=>x],['频率 / Hz',x=>1000/x],['加速度 / (m/s²)',x=>8/x],
 ['到达月面时的水平位移 / m',(x,v,o)=>x*sqrt(2*o.H/o.gravity)],['引力差之比',(x,v,o)=>o.radius/x**2],['最低处电压 U/E',x=>x],
 ['向心加速度 / (m/s²)',(x,v,o)=>x*x*o.L/2],['折射角 / °',x=>asin(1/x)/deg],null,
 ['压缩时间 / ms',(x,v,o)=>2*o.mass*3.43/((x-158)*.5+100)],['相对电流 I/I₁',(x,v,o)=>39/(10+x+o.rc)],['压强比 p/p₁',x=>1/(x/100*(2-x/100))],
 ['起跳动能 / J',x=>(x*x-8)/2],['最大动能 / mgd',x=>x>1?x/sqrt(3):sqrt(1+x*x/3)+x/(2*sqrt(3))-sqrt(3)/2]]
};
for(let y in readouts)readouts[y].forEach((row,j)=>{if(row)plotAt(y+'_'+(j+1),...row)});



/* Narrated experiments. Row timing controls labels and physical stages. */
let cueNow;
const sat3=x=>clamp(x,0,1),ease3=x=>{x=sat3(x);return x*x*(3-2*x)};
function getCue(t,local){
 const row=local??(typeof lessonCue==='function'?lessonCue():null);
 let n=max(1,row?.count||1),f=sat3(row?.f??t),s=clamp(row?.sub||0,0,n-1);
 return {s,n,f,row:row?.row??0,p:(s+f)/n,last:s===n-1,title:row?.title||''};
}
function ringAt(d,x,y,r,col,z=0){
 d.path(series(52,s=>[x+r*cos(s*turn),y+r*sin(s*turn),z]),col,1.7);
}
function dimAt(d,x0,y0,x1,y1,text,color=eye,ox=0,oy=-17){
 if(!d.guide)return;
 const a=atan2(y1-y0,x1-x0),dx=5*sin(a),dy=-5*cos(a);
 d.line(x0,y0,x1,y1,color,1.4);
 for(let [x,y] of [[x0,y0],[x1,y1]])d.line(x-dx,y-dy,x+dx,y+dy,color,1.4);
 d.txt(text,(x0+x1)/2+ox,(y0+y1)/2+oy,color,17.5)
}
const kineticAt=(k,a)=>cos(a)-sqrt(3)/2+(sin(a)+.5)*k/sqrt(3);
/* Integrate dα / √(2 E/(mgd)). Using u² for the angular path removes
   the integrable singularity at release. Keep one table per slider value. */
const angleTables=new Map();
function pendulumAt(k,t){
 let table=angleTables.get(k);
 if(!table){
  table=[0];let sum=0;
  for(let j=1;j<=180;j++){
   const u=(j-.5)/180,a=(2*u*u-1)*PI/6;
   sum+=u/sqrt(max(1e-15,kineticAt(k,a)));
   table.push(sum)
  }
  table=table.map(v=>v/sum);angleTables.set(k,table)
 }
 const u=sat3(t),i=max(1,table.findIndex(x=>x>=u)),s=(i-1+(u-table[i-1])/(table[i]-table[i-1]))/180;
 return (2*s*s-1)*PI/6
}

/* Four masses: keep the two angular displacements identical. */
attach('2026_8',{
 help:'两条绳绕同一轴转动。拖动长绳右侧的蓝点，改变两组小球的半径。力和速度箭头各自按同一比例绘制。',
 draw(d,t,v,i,o){
  const {line,ball,glow,txt,arrow,circle,tag,guide}=d;
  const {s,f}=cueNow,a=PI*v*t,r1=o.L/2,r2=r1/o.ratio,short=i===1,vel=i===2&&s===0;
  const at=(a,r)=>[300+r*cos(a),245+r*sin(a)];
  const ac=v*v*r1,vc=v*r1;
  let status=i===0?(s===0?'P、Q  ·  寻找转轴':'长绳  ·  向心加速度'):short?(s===0?'同角速度  ·  同角位移':'M、N  ·  直径等于绳长'):vel?'比较切向速度':'比较向心拉力';
  tag(status,300,30,W,18);
  for(let k=0;k<2;k++){
   let r=160*(k?r2:r1),color=k?B:A,theta=a-k*PI/2;
   const focus=(i===0&&!k)||(short&&s===1&&k)||i===2;
   if(guide){
    circle(300,245,r,color,1.2,'transparent',true);
    if(short&&s===0){
     line(300,245,...at(-k*PI/2,r),faint,1.7,true);
     d.arc(300,245,r*.78,-k*PI/2,theta,color,2.4)
    }
   }
   line(...at(theta,r),...at(theta+PI,r),focus?color:W,focus?3.1:2);
   for(let j=0;j<2;j++){
    const b=theta+j*PI,[x,y]=at(b,r),[lx,ly]=at(b,r+(r>141?21:23));
    const name=(k?['M','N']:['Q','P'])[j];
    let attenuation=vel?1.15:1;
    glow(series(26,u=>at(b-.42*(1-u),r)),color,k?2.2:2.7);
    if(guide&&vel){
     const len=.30*v*r;
     arrow(x,y,x-len*sin(b),y+len*cos(b),B,k?2.5:3.2)
    }
    if(flags.force&&(i===0&&s>0&&!k||i===2&&!vel)){
     const q=.49*min(v*v/4,1.22);
     arrow(x,y,...at(b,r*(1-q)),i===2?support8:accel8,k?2.5:3.5)
    }
    ball(x,y,(k?7.4:10.5)*attenuation,color,3);txt(name,lx,ly,color,19);
    if(i===0&&s===0&&j===1&&!k&&guide){
     const [rx,ry]=at(b,r*.57);txt('r₁',rx+17*sin(b),ry-17*cos(b),W,20)
    }
   }
  }
  if(i===0&&s===0)ringAt(d,300,245,13+2.4*sin(f*turn),A);
  ball(300,245,4.7,W);
  if(guide&&i===0&&s===0)txt('O',277,225,W,18);
  let left=i===0?(s===0?'L₁ = '+fix(o.L)+' m':'a₁ = '+fix(ac)+' m/s²'):short?(s===0?'r₁ / r₂ = '+o.ratio:'r₂ = '+fix(r2,3)+' m'):vel?'v₁ = '+fix(vc)+' m/s':'T₁ / T₂ = '+o.ratio;
  let right=i===0?(s===0?'r₁ = '+fix(r1)+' m':'ω = '+v+' rad/s'):short?(s===0?'a₁ / a₂ = '+o.ratio:'L₂ = '+fix(2*r2,3)+' m'):vel?'v₂ = '+fix(v*r2)+' m/s':'T = mω²r';
  tag(left,114,452,i===2?(vel?B:support8):left[0]==='a'?accel8:A,18);tag(right,476,452,i===2&&!vel?support8:right[0]==='a'?accel8:B,18);
  return 'a₁ = '+fix(ac)+' m/s²  ·  a₂ = '+fix(ac/o.ratio)+' m/s²'
 }
});
/* Charged pendulum: front view resolves the two individual tensions.
   Side view uses the contact convention in the question. */
function twinRopes(d,f,ratio){
 const {line,tag,ball,arrow,txt,arc,path,guide}=d;
 const x=300,y=294,L=172,top=y-L;
 tag('在两根绳所在平面内分解',300,42,W,19);
 d.rect(61,top-11,478,11,'#3375c644','#8daff5',1.6);
 for(let sign of [-1,1]){
  let e=x+sign*L;
  line(e,top,x,y,W,3);ball(e,top,6,B);
  if(flags.force){
   let sz=88;
   arrow(x,y,x+sign*sz,y-sz,support8,3.1);txt('T',x+sign*(sz+17),y-sz,support8,22);
   if(guide)path([[x+sign*sz,y-sz],[x,y-sz],[x,y]],faint,1.6,true)
  }
 }
 if(guide){
  arc(x,y,56,-PI*.75,-PI*.25,A,2.2);
  txt('45°',259,215,A,17);txt('45°',341,215,A,17);
  dimAt(d,537,top,537,y,'d',M,20,0)
 }
 if(flags.force){
  arrow(x,y,x,y-176,A,3.5);txt('√2 T',300,86,A,20)
 }
 ball(x,y,13,B);txt('−q',335,y+12,B);
 txt('沿横杆的两个分力相互抵消',300,361,W,19);
 tag('合拉力 = 2T cos 45° = √2 T',300,428,A,19);
 return '双绳夹角 90°  ·  单绳 T ≈ '+fix(ratio,3)+' mg'
}
attach('2026_15',{
 force:true,
 help:'第一步缓慢升压，第二步保持电压 U。后续改用 kU，拖动滑块检查张力和动能峰值。亮点标出本次运动能达到的峰值位置。',
 marks:[[1,'动能峰值分界'],[.6,'弧内示例'],[1.8,'端点示例'],[3,'零张力临界']],
 draw(d,t,v,i){
  const {line,rect,ball,tag,txt,arrow,arc,glow,path,guide}=d;
  const {s,f,p,last}=cueNow;
  if(i===1&&s===1)return twinRopes(d,f,2*sqrt(6)/3);
  const a0=PI/6,R=238,x0=300,y0=85,left=x0-R/2,right=x0+R/2;
  const at=a=>[x0+R*sin(a),y0+R*cos(a)];
  const k=i<=1?1:v,dir=i===1?-1:1,F=k/sqrt(3),peak=min(a0,Math.atan(F)),Emax=kineticAt(k,peak);
  let alpha,phase;
  if(i===0){
   alpha=0;
   if(s===0)alpha=a0*.26*ease3(f);
   if(s===1)alpha=mix(.26*a0,a0,ease3(f*1.36));
   if(s>1)alpha=a0;
   phase=s===0?'缓慢加压':s===1?'水平偏移 d/2':'静态平衡';
  }else if(i===1){
   alpha=s===0?pendulumAt(1,sat3(f*1.4)):a0;
   phase=s===0?'N → M  ·  电性反转':'碰 M 板前一瞬';
  }else if(i===2){
   alpha=-a0;phase=k===3?'临界 k = 3  ·  初始张力为零':'离开 M 板  ·  初速为零';
  }else{
   alpha=teachingArc26(k,i,s,f);
   phase=k<=1?(k===1?'峰值恰在板边':'峰值在弧内'):'碰板前动能最大'
  }
  let a=dir*alpha,[x,y]=at(a),E=i===0?0:max(0,kineticAt(k,alpha));
  let Fe=i===0?tan(alpha):F,Tmax=max(0,2*E+cos(alpha)+Fe*sin(alpha));
  tag(phase,300,30,W,18);
  rect(left-17,100,17,256,'#ff896629',C,2);
  rect(right,100,17,256,'#65d3f928',B,2);
  for(let sign of [-1,1]){
   let xx=x0+sign*(R/2+9);
   txt(sign===1?'N':'M',xx,75,sign===1?B:C,22);
   for(let j=0;j<5;j++)txt(sign===1?'−':'+',xx,122+j*48,sign===1?B:C,16)
  }
  if(guide){
   for(let j=0;j<3;j++)arrow(left+24,136+47*j,right-24,136+47*j,faint,1.4);
   line(x0,y0,x0,y0+R+10,faint,1.6,true);
   if(i===0&&s>0)dimAt(d,x0,375,right,375,'d/2',M,0,17);
   if(abs(a)>.055){
    arc(x0,y0,66,PI/2-a,PI/2,A,2);
    txt(fix(abs(a)/deg,1)+'°',x0+Math.sign(a)*82,y0+75,A,18)
   }
  }
  path(series(72,u=>at(mix(-a0,a0,u))),M,1.6,true);
  const from=i===0?0:-a0;
  if(alpha-from>1e-6)glow(series(60,u=>at(dir*mix(from,alpha,u))),A,3.2);
  line(x0,y0,x,y,W,2.6);ball(x0,y0,5.5,W);
  if(i>=3&&guide){
   let [u,b]=at(peak);
   ringAt(d,u,b,16,A);line(x0,y0,u,b,'#ffd36c93',1.4,true);
   line(u+14,b+10,456,b+29,A,1.2,true);txt('峰值',493,b+31,A,16)
  }
  const scale=min(46,115/max(Tmax,1));
  if(flags.force){
   arrow(x,y,x,y+scale,C,2.85);txt('mg',x+dir*23,y+scale+(i===0?-10:10),C,17);
   if(Fe>.025){
    arrow(x,y,x+dir*Fe*scale,y,electric8,3);
    txt('F电',x+dir*(Fe*scale+25),y-16,electric8,17)
   }
   if(Tmax>1e-5){
    const z=min(116,Tmax*scale);
    arrow(x,y,x-z*sin(a),y-z*cos(a),support8,2.8);
    if(z>12&&i!==2)txt('F合拉',x-z*sin(a)-dir*32,y-z*cos(a)-11,support8,17)
   }
  }
  ball(x,y,11,dir<0?B:A);
  txt(dir===1?'+q':'−q',x-dir*43,y+21,W,17);
  if(i===0){
   txt('E = U/d',84,157,M,18);
   tag(s<2?'摆动半径 = d':'qU/d = mg tan 30°',300,433,A);
  }else if(i===1){
   tag(s===0?'ΔEₖ = qU':'√2 T = mv²/d + mg cos 30° + F电 sin 30°',300,427,A,17)
  }else if(i===2){
   const zero=k===3;
   if(guide){
    txt('v₀ = 0',307,335,W,18);
    if(!zero&&flags.force){
     line(x+Tmax*scale*.5,y-Tmax*scale*cos(a),306,219,support8,1.45,true);
     txt('合拉力',344,213,support8,17)
    }
   }
   tag('单绳 T₀ '+(zero?'= 0':'≈ '+fix(Tmax/sqrt(2),3)+' mg')+'    ·    两绳合拉力 √2T₀ '+(zero?'= 0':'≈ '+fix(Tmax,3)+' mg'),300,398,B,17);
   tag(zero?'k = 3  ·  只在起点张力为零，仍可沿圆弧运动':'k < 3  ·  起点张力为正，绳始终拉紧',300,447,A,18)
  }else{
   let X=a=>124+(a/a0+1)*176,Y=w=>445-46*w/Emax;
   path(series(70,u=>{let angle=mix(-a0,a0,u);return [X(angle),Y(kineticAt(k,angle))]}),B,2.2);
   line(115,445,490,445,faint,1.5);txt('Eₖ',87,418,M);
   for(let a of [-a0,0,a0])txt(fix(a/deg)+'°',X(a),462,M,16);
   line(X(peak),Y(Emax),X(peak),445,A,1.6,true);ball(X(alpha),Y(E),5.5,A)
  }
  return i===0?'摆角 '+fix(alpha/deg,1)+'°  ·  F电 / mg = '+fix(Fe,3):i===1?'动能 '+fix(E,3)+' mgd  ·  单绳 T ≈ '+fix(Tmax/sqrt(2),3)+' mg':i===2?'k = '+v+'  ·  单绳 T₀ '+(k===3?'= 0':'≈ '+fix(Tmax/sqrt(2),3)+' mg'):'动能 '+fix(E,3)+' mgd  ·  最大值 '+fix(Emax,3)+' mgd'
 }
});

/* Equal initial drops. Vertical displacements are in units of h1.
   After motion reverses or drops merge, use the exponential approach
   of linear drag (the initial and terminal speeds generally differ). */
function oilState(v,i,t){
 const tau=.06,H=50,Y=239,settle=.42,preA=Y-H*(1+settle),uniformB=Y+H*v;
 const step=u=>H*(tau*(1+v)*(1-exp(-u/tau))-v*u);
 const preB=uniformB-step(settle),newTau=tau*Math.cbrt(4),terminal=(v-1)/Math.cbrt(2);
 let a=preA,b=preB,du=0,now=0,initial=0;
 if(!i){
  const pos=sat3((t-.09)/.78);
  a-=H*(1-pos);b-=H*(1-pos);
 }else if(i===1){
  du=min(settle,t*1.3);
  const f=sat3((t-.33)*.55);
  a+=H*(du+f);b+=step(du)-v*H*f
 }else if(i===2||i===3){
  const f=i===2?.37+t*.15:.52+.48*sat3(t*1.14);
  a=Y-H*(1-f);b=Y+H*v*(1-f)
 }else{
  initial=(v-1)/2;
  let u=1.61*t;
  now=terminal+(initial-terminal)*exp(-u/newTau);
  a=b=Y-H*(terminal*u+newTau*(initial-terminal)*(1-exp(-u/newTau)))
 }
 return {a,b,H,preA,preB,uniformB,du,terminal,now}
}
attach('2022_14',{
 force:true,
 help:'以 v₁ 为速率单位，拖动距离比比较合并后的升降。原题排除 h₁ = h₂，等距时的静止状态用于对照。右侧受力图单独放大。',
 draw(d,t,v,i){
  const {line,tag,txt,rect,arrow,ball,circle,path,guide,glow}=d,{s,f}=cueNow;
  const {a,b,H,preA,preB,uniformB,du,terminal,now}=oilState(v,i,t),field=i!==0,merged=i>=4;
  const X=176,Y=239,y1=77,y2=397;
  const phase=['未加电  ·  等速下落','上板为正  ·  B 带负电','由场强反求电量','上升时电势能减少','合并后的运动'][i]||'合并后的运动';
  tag(phase,300,28,W,18);
  rect(44,y1,295,10,field?'#e4655439':'#c1d1ed27',field?C:M,2.5);
  rect(44,y2,295,10,'#76d4ff35',B,2.5);
  line(365,74,365,409,faint,1.3);
  if(field){
   for(let j=0;j<5;j++){
    let x=62+62*j;
    txt('+',x,65,C,18);txt('−',x,417,B,18);
    if(guide&&j!==2)arrow(x,103,x,382,'#97c6f854',1.5)
   }
   if(guide)txt('E',322,249,M,19)
  }
  if(!merged){
   if(guide){
    const y=field?uniformB:preB-H,h=field?-v*H:H;
    if(!field||i>1||s>0){
     dimAt(d,94,y,94,y+h,field?'h₂':'h₁',A,-20,0);
     line(98,y,X,y,faint,1.5,true);line(98,y+h,X,y+h,faint,1.5,true)
    }
    if(!field)dimAt(d,254,preA-H,254,preA,'h₁',A,20,0);
    let bdir=!field?1:i===1?((1+v)*exp(-du/.06)-v):-v;
    arrow(236,a,236,a+32,B,2.4);
    if(abs(bdir)>.025)arrow(218,b,218,b+bdir*32,B,2.4);
    if(i===3)glow([[X,uniformB],[X,b]],A,2.4)
   }
   ball(X,a,12,A);ball(X,b,12,B);
   txt('A',X-28,a-5,A,20);txt(field?'B⁻':'B',X+30,b+5,B,20);
   if(i===2||i===3)ringAt(d,X,b,18+1.5*cos(turn*f),A)
  }else{
   if(guide){
    line(73,Y,326,Y,faint,1.5,true);
    if(abs(now)>.001)arrow(230,a,230,a-75*now,B,3)
   }
   ball(X,a,12*Math.cbrt(2),B);txt('2m₀',X-48,a,A,19);
   txt('−',X,a,W,22);txt('q′ = qᵦ',X,344,W,18)
  }
  if(flags.force){
   const x=478,y=243,l=37;
   const force=field?1+v:0,weight=merged?2:1;
   const resistance=!field?-1:merged?now*Math.cbrt(2):i===1?v-(1+v)*exp(-du/.06):v;
   txt(merged?'合并油滴':field?'油滴 B':'任一油滴',x,108,W,18);
   const vec=(u,z,c,title)=>{
    if(abs(z)<.005)return;
    arrow(u,y,u,y+z*l,c,2.8);
    txt(title,u,y+z*l+Math.sign(z)*15,c,17)
   };
   vec(x-35,weight,C,merged?'2m₀g':'m₀g');vec(x+37,resistance,A,'f');
   vec(x,-force,electric8,'F电');
   ball(x,y,merged?12:9,B);
   if(guide){line(x-35,y,x-10,y,faint,1,true);line(x+10,y,x+37,y,faint,1,true)}
   txt(i===0?'f = m₀g':merged?'终态合力为零':i===1&&du<.42?'速度换向':'F电 = m₀g + f',475,374,M,16)
  }else txt('h₂ / h₁ = '+fix(v),469,233,A,19);
  const hint=i===0?(s<2?'v₁ = h₁ / t':'k = ∛(m₀²)gt / h₁'):i===1?(s===0?'A 不带电  ·  B 带负电':s===1?'F电 = m₀g + f₂':'f₂ / f₁ = '+fix(v)):i===2?'qᵦ = −F电 d / U':i===3?'ΔEₚ = −F电 h₂':(v>1?'上升':v<1?'下降':'等高对照 · 静止')+'  ·  终速率 '+fix(abs(terminal),3)+' v₁';
  tag(merged&&s===2&&f>.61?'h₂ > h₁ 上升   ·   h₂ < h₁ 下降   ·   速率取绝对值':hint,300,453,A,18);
  return !field?'无电场  ·  两油滴等速下落':merged?'v终 / v₁ = '+fix(terminal,3)+'（向上为正）':'h₂ / h₁ = '+fix(v)+'  ·  F电 = '+fix(v+1)+' m₀g'
 }
});

/* The descent is schematic. At launch both point masses share N,
   then follow the same free-fall clock and different horizontal speeds. */
attach('2023_15',{
 force:true,
 help:'示例取 L = 1 m，g = 10 m/s²。螺旋段只示意下降路线，碰后两盒的水平射程分别按各自速度与共同飞行时间计算。',
 trace:v=>{const R=74*v*sqrt(.2);return [...series(50,u=>[319+R*u,307+74*u*u]),...series(50,u=>[319+R*(1-u),307+74*(1-u)**2]).slice(1),...series(50,u=>[319+2*R*u,307+74*u*u])]},
 draw(d,t,v,i){
  const {line,path,glow,txt,tag,ball,circle,rect,poly,guide,arrow}=d;
  const {s,f,p}=cueNow,X=319,Y=307,L=74,H=Y-3*L,R=L*v*sqrt(.2);
  const at=u=>[214+57*sin(2*turn*u),H+3*L*u,49*(cos(2*turn*u)-1)];
  const parabola=(u,q)=>[X+R*q*u,Y+L*u*u];
  function box(x,y,z,c,name){
   const panel=[[x-13,y-26],[x+13,y-26],[x+13,y],[x-13,y]];
   poly(panel.map(([a,b])=>[a,b,z-7]),'#182c45',c,1.5);
   for(let [a,b] of panel)path([[a,b,z-7],[a,b,z+7]],c,1.6);
   poly(panel.map(([a,b])=>[a,b,z+7]),'#112743',c,2);
   txt(name,x,y-13,c,17,'center',z+7)
  }
  const pitch=13,spin=p*v*18;
  rect(40,H,174,18,'#1d4166',B,2);
  for(let j=0;j<12;j++)line(43+pitch*j+pitch*(spin%1),H+3,43+pitch*j+pitch*(spin%1),H+15,'#80d9f8ab',1.8);
  path(series(126,at),'#5380c0b5',9);path(series(126,at),W,2.4);
  line(198,Y,X,Y,W,4.2);line(X,Y,X,Y+L,W,2);
  line(46,Y+L,565,Y+L,M,2.4);
  const mid=X+1.5*R;
  const rim=series(67,u=>[mid+.5*R*cos(turn*u),Y+L,.5*R*sin(turn*u)]);
  poly(rim,'#4386ff3b',B,1.5);
  txt('M',250,60,W,19);txt('N',X-16,Y+23,W,18);
  if(guide){
   dimAt(d,86,H+23,86,Y,'3L',M,-24,0);
   dimAt(d,267,Y,267,Y+L,'L',M,-21,0)
  }
  let head,detail;
  if(!i){
   const onChute=s===2&&f>=.48;
   const u=s===0?0:s===1?f:1+55/194*sat3(f/.48),ratio=sat3(u);
   const x=62+97*(u<=1?u*u:2*u-1);
   if(!onChute)box(x,H,0,A,'A');
   else{
    const u=pct4(.48,.95,f);
    const pos=u=>u<=.8?at(u/.8):[mix(214,X-13,1-((1-u)/.2)**2),Y,0];
    glow(series(88,z=>pos(u*z)),A,2.3);
    box(...pos(u),A,'A')
   }
   if(!onChute&&guide&&ratio>0)arrow(x,H-44,x+ratio*56,H-44,B,3);
   if(flags.force&&ratio<1){arrow(x+14,H-12,x+58,H-12,C,2.7);txt('f',x+68,H-13,C,17)}
   head=s===0?'传送带 → 滑槽 → 平台':onChute?(f>=.95?'A 恰在 N 点停下':'A 进入滑槽'):ratio<1?'A 受滑动摩擦力':'A 与带共速';
   detail=ratio<1?'a = μg':'t = v₀ / (μg)';
  }else if(i===1){
   box(X-13,Y,0,A,'A');
   // Reach the platform on “滑到平台右端”, then hold the pre-impact positions.
   const u=pct4(.14,1.4,s+f);
   const pt=u=>u<.83?at(u/.83):[mix(214,X-40,(u-.83)/.17),Y,0];
   glow(series(100,z=>pt(u*z)),A,2.3);
   box(...pt(u),B,'B');
   head=['B 下降 3L','B 从 v₀ 加速到 2v₀','重力功 − 动能增量'][s]||'滑槽损耗';
   detail=['W重 = 6mgL','ΔEₖ = 3mv₀²','W阻 = 6mgL − 3mv₀²'][s]||'';
  }else if(i===2||i===3){
   const before=i===2&&s===0;
   box(X-40,Y,0,B,'B');box(X-13,Y,0,A,'A');
   ringAt(d,X-26,Y-13,21+1.6*sin(turn*f),A);
   const rejected=i===3&&s===1&&f>=.19&&f<.71;
   const speeds=before?[0,2]:rejected?[2/3,5/3]:[2,1];
   const labels=before?['0','2v₀']:rejected?['2v₀/3','5v₀/3']:['2v₀','v₀'];
   if(before||i===3&&s===1){
    for(let j of [0,1]){
     const val=speeds[j],c=j?B:A,y=162+65*j;
     txt(j?'B':'A',354,y,c);
     line(376,y,486,y,faint,1.3,true);
     if(val)arrow(376,y,376+50*val,y,c,3);
     txt(labels[j],524,y,c,18)
    }
    head=before?'碰前 · A 静止':rejected?'舍去 · 后方 B 追上 A':f<.19?'比较两组速度':'分离 · 前方 A 更快';
    detail=before?'p = 4mv₀':rejected?'vᵦ > vₐ，不能分离':f<.19?'vᵦ = v₀ 或 5v₀ / 3':'vₐ = 2v₀，vᵦ = v₀'
   }else if(i===2){
    head='碰撞损失四分之一动能';detail='Eₖ = 3mv₀²';
    for(let j=0;j<2;j++){
     const y=163+64*j;
     txt(j?'碰后':'碰前',346,y,W,17);
     for(let k=0;k<4;k++)rect(375+37*k,y-12,32,24,j&&k===3?'transparent':j?A:B,j&&k===3?M:W,1.2)
    }
   }else{
    head='联立动量、动能方程';detail='vₐ = 4v₀ − 2vᵦ';
    txt('vₐ² + 2vᵦ² = 6v₀²',433,162,B,18);
    if(f>.56)txt('(vᵦ − v₀)(3vᵦ − 5v₀) = 0',433,219,A,17)
   }
  }else{
   const u=s===0?pct4(.145,.635,f):1;
   for(let j of [1,2]){
    const q=j===1?B:A;
    if(guide)path(series(64,b=>parabola(b,j)),faint,1.7,true);
    glow(series(38,b=>parabola(b*u,j)),q,2.35);ball(...parabola(u,j),7,q);
    let [x,y]=parabola(u,j);txt(j===1?'B':'A',x+(j===1?-16:16),y-16,q,18)
   }
   if(s>0){
    ball(mid,Y+L,4.8,W);
    line(mid,Y+L,mid,422,faint,1.6,true);line(X,Y+L,X,422,faint,1.6,true);
    dimAt(d,X,421,mid,421,'s',A,0,18)
   }
   head=s===0?'平抛时间相同':'圆心在两落点中间';
   detail=s===0?'t = √(2L/g)':'s = 1.5v₀t';
  }
  tag(head,430,56,A,18);txt(detail,430,101,W,19);
  if(i<4)txt('A 质量 m    ·    B 质量 2m',300,439,W,18);
  if(i===1)return '示例 L = 1 m  ·  损耗 / m = '+fix(60-3*v*v)+' J/kg';
  if(i===2)return '系统动量 / m = '+fix(4*v)+' m/s';
  if(i===3&&s===1&&f>=.71)return '分离后  A '+fix(2*v)+' m/s   ·   B '+fix(v)+' m/s';
  return i<4?'带速 '+v+' m/s  ·  示例 L = 1 m':'圆心水平距离 '+fix(1.5*R/L)+' m'
 }
});

/* Trajectory of the 2024 particle in units of the voltage period. */
function fieldPath(D){
 const h=23*D,L=PI*h/3,x=177,y=371,r=h/3;
 const dy=u=>2*r*(u<=.5?2*u*u:1-2*(1-u)**2);
 const pt=s=>s<1?[x-L/2+L*s*s/2,y]:s<=2?[x+L*(s-1),y-dy(s-1)]:
  s<=3?[x+L+r*sin((s-2)*PI),y-r-r*cos((s-2)*PI)]:
  s<=4?[x+L*(4-s),y-dy(s-3)]:s<=6?[x-L/2+L*(s-5)**2/2,y-2*r]:[x+L*(s-6),y-2*r-dy(s-6)];
 const vel=s=>s<1?[s,0]:s<=2?[1,8/PI*min(s-1,2-s)]:s<=3?[cos((s-2)*PI),-sin((s-2)*PI)]:s<=4?[-1,8/PI*min(s-3,4-s)]:s<=6?[s-5,0]:[1,8/PI*(s-6)];
 return {h,L,x,y,r,pt,vel}
}
attach('2024_15',{
 force:true,
 help:'时间以交变电压的周期为单位。上方示意图显示当前区域，下方指针标记实际时刻。改变板间距时同步缩放板长和回转半径。',
 trace:D=>{let {pt}=fieldPath(D);return series(132,u=>pt(6.5*u))},
 anchors:(d,t,v)=>d.handle(177,371-23*v,'调节板间距',(_,y)=>setV((371-y)/23)),
 draw(d,t,D,i){
  const {line,tag,txt,arrow,circle,glow,path,guide,ball,poly}=d,{s,f}=cueNow;
  const {x,y,h,L,r,pt,vel}=fieldPath(D);
  // Each interval is within its own spoken line. Keep path, force vectors and
  // both plots at the same physical time, including the turn and plate impact.
  const span=(a,b)=>pct4(a,b,f);
  const q=[
   3*span(.22,.75),span(.08,.49)+1.15*span(.49,.67),2+span(.02,.34),
   1+span(.05,.77),2+span(.07,.72),1+span(.17,.64),2,2,
   3+span(.12,.652),4+2*span(.06,.52),6+.5*span(.22,.51),6.5
  ][row4()]??6.5*t;
  const [px,py]=pt(q),[vx,vy]=vel(q),right=x+L,magnetic=q>=2&&q<3;
  const tri=i===2||i===4,up=q%1<.5||q>=6.5;
  const phase=['先定电性与回转周期','板长与半径','用速度图计算位移','第二次穿板与折返','第三次入板'][i]||'';
  tag(phase,300,32,W,18);
  d.rect(right,y-h,120,h,'#276feb21','#8dbdff33',1);
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   let xj=right+20+37*k,yj=y-(j+.5)*h/5;
   circle(xj,yj,4.65,'#9bcbffaa',1.4);circle(xj,yj,1.2,M,1,M)
  }
  for(let j=0;j<4;j++)arrow(43,y-(j+.5)*h/4,148,y-(j+.5)*h/4,'#93d2ff83',1.6);
  for(let z of [y,y-h])line(x,z,right,z,W,5.6);
  txt('E →',83,y-h-17,electric8,17);txt('B ⊙',right+69,y-h-17,magnet8,17);
  if(guide){
   for(let j of [.22,.51,.8])arrow(x+L*j,y-h*(up?.26:.74),x+L*j,y-h*(up?.74:.26),'#75beff60',1.55);
   if(i===1){
    dimAt(d,x,y-h-16,right,y-h-16,'L',M,0,-15);
    dimAt(d,min(564,right+127),y-h,min(564,right+127),y,'D',M,15,0);
   }
   if(i<=1){
    line(right,y-2*r,right,y,A,1.6,true);ball(right,y-r,4,B);
    line(right,y-r,right+r,y-r,M,1.6,true);txt('R',right+r*.48,y-r-15,B,17)
   }
   if(i===3||i===4)dimAt(d,x-24,y-2*r,x-24,y-3*r,'D/3',A,-28,0);
   path(series(136,z=>pt(z*(i<=2?3:6.5))),faint,1.6,true)
  }
  let start=i===1?1:i===2?1:i===3?3:i===4?6:0;
  if(start>0)path(series(140,z=>pt(start*z)),'#a9c5e99a',1.7,true);
  glow(series(110,z=>pt(mix(start,q,z))),A,3.1);
  if(guide)arrow(px,py,px+33*vx,py-33*vy,B,2.7);
  if(flags.force){
   const F=magnetic?[-sin((q-2)*PI),cos((q-2)*PI)]:q<1||q>=4&&q<6?[1,0]:[0,(q===6.5||up)?-1:1];
   arrow(px,py,px+42*F[0],py+42*F[1],C,2.45)
  }
  ball(px,py,8.6,A);
  if(tri){
   const X=u=>130+340*u,Y=u=>449-36*(1-abs(1-2*u)),progress=sat3(q-(i===4?6:1));
   const polyline=[[X(0),449],[X(.5),413],[X(1),449]];
   if(guide){
    poly([[X(0),449],...(progress>.5?[[X(.5),413]]:[]),[X(progress),Y(progress)],[X(progress),449]],'#ffce5f33','#ffd76582',1.2);
    line(X(.5),409,X(.5),453,faint,1.3,true)
   }
   path(polyline,B,2.1);line(116,449,490,449,M,1.1);ball(X(progress),Y(progress),5.6,A);
   txt('vᵧ',96,421,B,19);txt('0',130,463,M,15);txt('t₀ / 2',300,463,M,15);txt('t₀',470,463,M,15);
   txt(i===4?'左半面积 = D/3':'面积 = 2D/3',470,407,A,16)
  }else{
   const X=z=>67+69*z;
   for(let j=0;j<7;j++){
    line(X(j),436,X(j+1>6?6.5:j+1)-3,436,[B,A,C,A,B,B,A][j],4);
    txt(j+'',X(j),459,W,16)
   }
   line(X(q),425,X(q),444,A,2);ball(X(q),436,5.5,A);
   txt('t / t₀',550,460,M,16)
  }
  return 't = '+fix(q)+' t₀  ·  '+(q>=6.49999?'碰上板':magnetic?'磁场回转':q<1?'水平加速':q>=4&&q<6?'左侧折返':'板间偏转')
 }
});
function stage25(t,k,o,i){return drift25(row4(),cueNow.f,k,o)}
chartData['2025_15'][0].fn=(t,k,o)=>{let m=rebound(k,o);return (m.pt(stage25(t,k,o,chapter))[1]-m.y)/m.h};
attach('2025_15',{
 draw(d,t,k,i,o){
  const {line,tag,txt,arrow,path,ball,guide,glow,handle,poly}=d,{s,f}=cueNow;
  const {x,y,w,h,a,z,L,pt,end}=rebound(k,o),q=stage25(t,k,o,i);
  const bx=x+L,by=y+h,right=x+w,stop=pt(end),free=pt(1+2*k),smax=free[0]-bx;
  const airy=i===2,spread=airy?min(1,460/(free[0]-x)):1;
  const P=u=>{let [a,b]=pt(u);return [x+(a-x)*spread,b]};
  const [px,py]=P(q),xB=x+L*spread,xR=x+w*spread;
  const second=i>0&&q>=1,hit=abs(z-2*k)<.00001,corner=abs(smax-(w-L))<.15;
  const head=i===0?'首次下落 · 电荷量 q':i===1?'B 点反弹 · 速度垂直合力':airy?(spread<.999?'暂移右板 · 横向缩放':'假设暂时移开右板'):i===3?(corner?'到达右下角':hit?'先到下板':'先碰右壁'):corner?'恰到右下角  ·  两种算法相同':'分两段计算电场功';
  tag(head,300,40,W,18);
  if(i>=2)txt('示例 k = '+fix(k,5),480,73,M,16);
  const xmax=airy?max(xR,P(1+2*k)[0]):xR;
  line(x,y,xmax,y,B,4);line(x,by,xmax,by,B,4);line(x,y,x,by,A,5);line(xR,y,xR,by,airy?'#f28f7466':C,airy?2:5,airy);
  txt('+',54,228,A,25);if(!airy)txt('−',547,228,C,25);
  txt('A',x+14,78,A,18);txt('B',xB-21,by-12,A,18);
  if(guide){
   if(!airy)for(let j=0;j<3;j++)arrow(x+200,145+56*j,x+310,145+56*j,faint,1.8);
   dimAt(d,x,392,xB,392,'ℓ',A,0,18);
   if(!i)dimAt(d,563,y,563,by,'h',M,16,0);
   if(i===0||i===1)path([[x,y],[xB,y],[xB,by]],faint,1.4,true);
   if(i===2){
    const [xp,yp]=P(1+k);
    dimAt(d,xp,yp,xp,by,'k²h',A,29,0);
    dimAt(d,xB,396,P(1+2*k)[0],396,'s',A,0,18)
   }
   if(i>=3)dimAt(d,xB,396,xR,396,'d − ℓ',M,0,18);
   path(series(90,b=>P(b*(i===0?1:airy?1+2*k:end))),faint,1.8,true)
  }
  glow(series(35,u=>P(u*min(1,q))),i>0?'#a8c8f6':A,2.6);
  if(q>1)glow(series(56,u=>P(1+u*(q-1))),A,3);
  if(i===1){
   const ux=L/h,uy=k,scl=1/hypot(ux,uy);
   const V=[ux*scl,-uy*scl],F=[uy*scl,ux*scl];
   if(guide){
    arrow(xB,by,xB+V[0]*104,by+V[1]*104,B,3);
    txt('v′',xB+V[0]*108+12,by+V[1]*108-16,B);
    path([[xB,by],[xB+V[0]*104,by],[xB+V[0]*104,by+V[1]*104]],faint,1.75,true)
   }
   if(flags.force&&s>0){
    arrow(xB,by,xB+F[0]*79,by+F[1]*79,C,3);
    txt('F',xB+F[0]*80+17,by+F[1]*80,C);
    if(guide)path([[xB+V[0]*21,by+V[1]*21],[xB+(V[0]+F[0])*21,by+(V[1]+F[1])*21],[xB+F[0]*21,by+F[1]*21]],A,2)
   }
  }else if(!i&&flags.force&&q<.9999){
   const j=38/h;
   arrow(px,py,px+L*j,py,C,2.7);arrow(px,py,px,py+38,C,2.7);
   txt('qE',px+L*j+20,py-12,C,18);txt('mg',px-22,py+34,C,17);
  }
  if(i===4&&guide){
   line(x,by+15,xB,by+15,M,3);line(xB,by+15,stop[0],by+15,A,3)
  }
  handle(xB,by,'拖动 B 调整 ℓ',u=>setExtra('l',(u-x)/spread),14);
  if(q>=end-.0001&&!airy)ringAt(d,...stop,16,A);
  ball(px,py,8.1,A);
  const hint=i===0?(s===0?'E = U/d':'ℓ/h = qE/(mg)'):i===1?(s===0?'vₓ′ = vₓ':'F · v′ = 0'):airy?(s===0?'H = k²h < h':s===1?'t = 2kt₁':'s = 4kℓ + 4k³h²/ℓ'):i===3?'x = min(s, d − ℓ)':'W = qEℓ + QEx';
  tag(hint,i===1?429:300,450,A,18);
  return i===0?'ℓ / h = '+fix(L/h):i===1?'Q / q = '+fix(k*h*h/(L*L)):i===2?'假想射程 s / h = '+fix(smax/h):'实际位移 x / h = '+fix((stop[0]-bx)/h)
 }
});

// One keyframe sequence per explanation. Normalized drawing coordinates use +y down.
// The audio owns the clock. The same mappings are used by draggable charts.
const darkFill='#201833dd', blueFill='#70d9ff19',goldFill='#ffcd6440',warmFill='#ff765827',mint='#8bf2cd';
const pct4=(a=0,b=1,f=cueNow.f)=>sat3((f-a)/(b-a));
const row4=()=>cueNow.row, blend4=(a,b,x=.07,y=.79)=>mix(a,b,pct4(x,y));
const tag4=(d,name,formula)=>{d.tag(name,300,32,W,18);d.tag(formula,300,445,A,18)};
const changed4=(v,value)=>abs(v-value)>.00001;
function axis4(d,x,y,w,h,xlabel,ylabel,xOffset=20){
 d.arrow(x-6,y,x+w,y,W,1.8);d.arrow(x,y+6,x,y-h,W,1.8);
 d.txt(xlabel,x+w,y+xOffset,M,16);d.txt(ylabel,x,y-h-17,M,16)
}
function look4(x,y,h,j,cells,cc,c='#9dc8ff'){
 const {txt,line}=x;
 for(let k=0;k<cells.length;k++){
   const [a,b]=cells[k];txt(a,y,h+j*k,c,16,'left');txt(b,cc,h+j*k,W,18,'right');
   if(k+1<cells.length)line(y,h+j*(k+.5),cc,h+j*(k+.5),'#a889d73d',1.2)
 }
}
function rowProgress4(id,fn){
 // For a chart sampled between arbitrary audio boundaries compute the exact row.
 return (t,v,o)=>{
  let q=cueNow;
  if(typeof timeline!=='undefined'&&typeof begins!=='undefined'&&timeline?.length){
   const pos=mix(begins[chapter],begins[chapter+1],min(t,.999999));
   const row=max(0,timeline.findLastIndex(r=>r[0]<=pos)),start=timeline[row];
   q={...q,row,f:sat3((pos-start[0])/(start[2]-start[0]))}
  }
  return fn(q.row,q.f,t,v,o)
 }
}
function charts4(id,arr){
 chartData[id]=arr.map(([name,fn,timed])=>({name,fn,timed:!!timed}))
}
function range4(id,name,lo,hi,step,def,unit=''){Object.assign(mdAt(id),{name,min:lo,max:hi,step,def,unit})}
function swept4(f,angle,rate){
 const N=100,table=[0];
 for(let j=1;j<=N;j++)table.push(table[j-1]+1/Math.max(1e-7,rate((j-.5)*angle/N)));
 const target=sat3(f)*table[N],j=max(1,table.findIndex(x=>x>=target));
 return angle*(j-1+(target-table[j-1])/(table[j]-table[j-1]))/N
}
function vessel4(d,x,y,w,h,depth,fluid=goldFill,stroke=A){
 d.rect(x,y,w,h,blueFill,B,2.3);
 if(depth>0)d.rect(x,y+h-depth,w,depth,fluid,stroke,2)
}
function heat4(d,x,y,w,count=4){
 if(!d.guide)return;
 for(let i=0;i<count;i++){
  const a=x+w*(i+.5)/count;
  d.path(series(20,s=>[a+3*sin(s*turn*1.5),y-28*s]),C,2);d.arrow(a,y-27,a,y-35,C,1.8)
 }
}
function breakMark4(d,x,y,col=A){for(let j=0;j<8;j++){const a=PI*j/4;d.line(x+13*cos(a),y+13*sin(a),x+22*cos(a),y+22*sin(a),col,2)}}

// Instrument details are constructed from the scale spacing, not from screenshots.
function micrometer4(d,mm,detail){
 const {txt,tag,rect,line,ball,arrow,guide,path}=d;
 const base=Math.floor(mm*2)/2,div=(mm-base)*100,zero=64,Y=215,px=39,x=zero+px*mm;
 const basic=base.toFixed(1),extra=(mm-base).toFixed(3);
 tag('螺旋测微器  ·  '+(detail?'按基准线估读':'先检查半毫米刻线'),300,34,W,18);
 rect(40,130,x-39,166,'#282744',B,2);
 rect(x,79,558-x,272,'#292238',A,2);
 line(40,Y,x,Y,W,2);line(x,Y,x+66,Y,B,2,true);
 for(let n=0;n<=base*2;n++){
  const X=zero+px*n/2,dy=n%2?-23:34,col=n===base*2?A:W;
  line(X,Y,X,Y+dy,col,n===base*2?3.7:1.9);
  if(!(n%2)&&(!(n%10)||base*2-n<=2))txt(n/2+'',X,Y+57,col,17)
 }
 if(!detail){arrow(x-52,106,x-5,106,A,2);txt('套筒边缘',x-91,103,M,16)}
 for(let n=Math.floor(div)-7;n<=Math.ceil(div)+7;n++){
  const yy=Y+(div-n)*16,major=n%5===0,col=detail&&n===Math.floor(div+.0001)?B:W;
  line(x,yy,x+(major?62:38),yy,col,col===B?3.8:1.6);
  if(major)txt(''+n,x+86,yy,col,18)
 }
 if(guide&&detail){arrow(x+151,Y,x+66,Y,B,2.6);txt('基准线',x+129,Y-28,B,16)}
 if(guide&&!detail){const X=zero+px*base;arrow(X-52,Y-67,X,Y-28,A,2.6)}
 txt('固定刻度   '+basic+' mm',195,383,detail?M:A,19);
 txt('可动刻度   '+(detail?div.toFixed(1)+' 格':'每格 0.01 mm'),431,383,detail?B:M,18);
 tag(detail?basic+' + '+extra+' = '+mm.toFixed(3)+' mm':'最后露出的刻度  '+basic+' mm',300,443,A,20);
 return detail?'直径 d = '+mm.toFixed(3)+' mm':'主尺 '+basic+' mm  ·  注意半毫米'
}
function dial4(d,reading,full,unit,f=1,upper=true){
 const {line,txt,tag,ball,path,guide,arrow}=d,x=300,y=354,at=(j,r)=>[x+r*sin((j-15)*.065),y-r*cos((j-15)*.065)];
 const dec=full===.6?1:0,tr=30*reading/full;
 for(let j=0;j<=30;j++){
  line(...at(j,211),...at(j,j%5===0?248:236),j<=tr&&guide?B:W,j%5===0?2.6:1.45);
  if(j%10===0){
   txt((j*full/30).toFixed(dec),...at(j,180),B,18);
   if(upper)txt((j*full/6).toFixed(0),...at(j,274),M,17)
  }
 }
 path(series(100,t=>at(t*30,211)),M,1.7);
 arrow(x,y,...at(tr*f,245),A,3.3);ball(x,y,10,A);
 txt(unit,x-47,y-48,W,25);
 txt('0 ～ '+full+' '+unit+' 量程',142,334,B,17);
 txt('每格 '+fix(full/30)+' '+unit,461,334,M,17);
 tag('第 '+fix(tr,1)+' 格   ×   '+fix(full/30)+' '+unit+'   =   '+reading.toFixed(2)+' '+unit,300,411,A,20);
 return '示数 '+reading.toFixed(2)+' '+unit+'  ·  量程 '+full+' '+unit
}
function switch4(d,x,y,on,label,c=B,wide=55,up=26){
 d.ball(x,y,4.7,W);d.ball(x+wide,y,4.7,W);
 d.line(x,y,x+wide,on?y:y-up,on?c:C,3.4);d.txt(label,x+wide*.5,y+25,on?c:C,17)
}
function resistor4(d,x,y,name,c=B,vertical=false,off=0,w=70){
 d.rect(x-(vertical?12:w/2),y-(vertical?w/2:12),vertical?24:w,vertical?w:24,darkFill,c,2.1);
 d.txt(name,x+(vertical?(off||48):0),y+(vertical?0:off||-28),c,17)
}
function meter4(d,x,y,label='A',c=B,r=23){
 d.circle(x,y,r,c,2.6,darkFill);d.txt(label,x,y,c,18)
}
function power4(d,x,y,label,plusLeft=true){
 const a=plusLeft?1:-1;
 d.line(x-6*a,y-19,x-6*a,y+19,W,3.2);d.line(x+6*a,y-10,x+6*a,y+10,W,3.2);
 d.txt('+',x-21*a,y-18,A,16);d.txt(label,x,y+34,W,17)
}
function scale4(d,x,y,len,div,major=5,up=1){
 d.line(x,y,x+len,y,W,2);
 for(let i=0;i<=div;i++){
  const X=x+len*i/div;d.line(X,y,X,y+up*(i%major?14:25),W,i%major?1.35:2.3)
 }
}
function mark4(d,x,y,c=A){d.circle(x,y,10,c,1.7);d.ball(x,y,4,c)}

function original4(id){return config[id]?.draw||mdAt(id).draw}
function interval4(j,f,pairs){
 const pair=pairs[j]??[0,1];
 return Array.isArray(pair)?mix(pair[0],pair[1],pct4(.03,.82,f)):pair
}
function follow4(id,pairs,overlay,attrs={}){
 const orig=original4(id);
 attach(id,{...attrs,draw(d,t,v,i,o){
   const {row:j,f}=cueNow,u=typeof pairs==='function'?pairs(j,f,v,i,o):interval4(j,f,pairs);
   const text=orig(d,u,v,i,o);
   return overlay?.(d,j,u,v,i,o,text)??text
 }});
 for(const entry of chartData[id]||[])if(entry.timed){
  const fn=entry.fn;
  entry.fn=rowProgress4(id,(j,f,t,v,o)=>fn(typeof pairs==='function'?pairs(j,f,v,chapter,o):interval4(j,f,pairs),v,o))
 }
}
function plain4(d){return {...d,txt(){},tag(){}}}

// Equilibrium is static; construct components instead of changing the applied forces.
follow4('2022_1',[0,0,[0,.25],.25],(d,j,u,v)=>{
 if(j<2)return j?'静止  ·  三力矢量和为零':'以结点 O 为研究对象';
 if(j===2)return '半角为 '+fix(v/2,1)+'°  ·  斜绳拉力等大'
},{marks:[[60,'原题夹角']]});
follow4('2022_2',[[0,.25],[.25,.46],[.46,.74],[.74,1]],(d,j,t,v)=>{
 const r=v**(2/3);
 return ['冬季时长比 '+fix(v),'r火 / r地 = '+fix(r),'v火 / v地 = '+fix(1/sqrt(r))+'   ·   ω火 / ω地 = '+fix(1/v),'a火 / a地 = '+fix(1/r**2)][j]
});
function ski22(j,f,v){
 const a=v*deg,h=134*tan(a),vel=sqrt(20*h),T=vel/(10*sin(a)),P=T+75/vel,D=P+4;
 return interval4(j,f,[0,[0,(T-.001)/D],[(T+.001)/D,(P-.001)/D],[P/D,1],[0,1]])
}
follow4('2022_3',ski22,null,{help:'依次展示斜坡加速、水平匀速和离台后的平抛。坡角仅作示例。忽略转折点极短时间内的冲击，图中是各段加速度的大小。'});
follow4('2022_4',[[0,.18],[.18,.5],[.5,.625],[.625,1]],(d,j,u,v)=>{
 if(j<2)return '相同转速  ·  两个线圈的频率相同';
 if(j===2)return '转过四分之一圈  ·  相位相差 90°'
},{help:'两个线圈绕向约定一致，磁通按正弦变化示意，绕组图形不按实际匝数绘制。改变匝数比可比较电动势峰值。'});
follow4('2022_5',[[0,.14],[.14,.33],[.33,.86],[.86,1]],(d,j,u,v)=>{
 const E=13.6/v**2;
 if(j<2)return 'n = '+v+'   ·   束缚态能量 −'+E.toPrecision(3)+' eV';
 if(j===2)return '吸收 '+E.toPrecision(3)+' eV   ·   恰好电离'
},{help:'能级与电离所需的能量按 −13.6 / n² eV 计算。小球轨道和脱离过程仅表示状态变化，并非电子的经典运动轨迹。'});
follow4('2022_6',[0,[0,.39],[.39,.79],[.79,.91]],(d,j,t,v)=>{
 if(j===0)return '等高  ·  同时释放';
 if(j===3&&t>=.90999)return '命中 P 点   ·   t = L/v = '+fix(8/v,3)+' s'
},{help:'L 取示例值 8 m，g = 9.8 m/s²。拖动命中点，比较不同发射速度下的下落距离。'});
follow4('2022_7',[0,[0,.14],[.14,.499],[.5,1]],(d,j,u,v)=>{
 if(j<=1)return 'vᶻ = 0  ·  轨迹一直在同一个水平面内';
 if(j===2)return '第一段向 +y 弯曲  ·  速率不变';
 return '磁场反向  ·  两段半径相同，曲率反号'
});
const cycloid22=original4('2022_8');
attach('2022_8',{
 force:true,help:'沿摆线跟踪电子。白色箭头表示磁场力，红色箭头是电场力。经过尖点时速率为零，磁场力同时为零。N 在第一段上行弧上，P 与 M 在同一等势面。',
 draw(d,t,v,i,o){
  const j=row4(),N=.336,u=interval4(j,cueNow.f,[0,[0,N],[N,1],[0,N],[0,1],cueNow.f<.48?0:1]);
  const a=4*PI*u,k=20*v,loc=a=>[366-k*(1-cos(a)),240+2*PI*k-k*(a-sin(a))],xy=loc(a),[x,y]=xy,[xn,yn]=loc(4*PI*N);
  const old=loc(PI);
  cycloid22({...d,ball:(x,y,r,c)=>{if(r===5&&hypot(x-old[0],y-old[1])<.01)return;d.ball(x,y,r,c)},txt:(s,...args)=>{if(s!=='N'&&(flags.force||s!=='F电'))d.txt(s,...args)},arrow:(x,y,x1,y1,c,w)=>{if(flags.force||c!==C)d.arrow(x,y,x1,y1,c,w)}},u,v,i,o);
  d.ball(xn,yn,5,W);d.txt('N',xn+24,yn+2,W,19);
  if(flags.force&&d.guide&&abs(sin(a/2))>.025){
   d.arrow(x,y,x+55*v*(1-cos(a)),y+55*v*sin(a),W,2.8);
   d.txt('F磁',min(543,x+55*v*(1-cos(a))+22),y+55*v*sin(a)-13,W,17)
  }
  d.tag(['电子从 M 静止释放','φₙ > φₚ = φₘ','N → P  ·  电场力做负功','磁场力始终不做功','到达 P 时速度又为零','M、P 两点合力相同'][j],285,28,A,17);
  return '电场力向左  ·  速率 / (E/B) = '+fix(2*abs(sin(a/2)))
 }
});
follow4('2022_9',[[0,.055],[.055,.18],[.18,3.999/14],[4/14,.71],[.71,1]],(d,j,u,v)=>{
 if(j===2)return '平路做功 40 N × 20 m = 800 J';
 if(j===3)return '竖直上升 '+fix(20*sin(v*deg))+' m';
 if(j===4)return '克服摩擦做功 '+fix(5700-10000*sin(v*deg),1)+' J'
},{help:'保持平路和上坡的功率及速率不变。改变坡角时，反推与匀速运动相容的摩擦力。忽略平路与斜坡之间的变速过渡。'});
const lay22=original4('2022_10');
attach('2022_10',{
 anchors(d,t,v,i){if(i===2)d.handle(382-145*cos(v*deg),232-145*sin(v*deg),'拖动改变行进方向',(x,y)=>setV(atan2(max(232-y,0),max(382-x,0))/deg))},
 help:'俯视图的叉、点表示磁场垂直地面的分量。侧视图中线圈沿正上方升高，两半磁通始终抵消。对照图以 PN = MN 为示例，两条路径采用相同速率、相同时间标尺。',
 draw(d,t,v,i,o){
  const {txt,tag,line,arrow,rect,circle,path,ball,guide}=d,j=row4(),f=pct4(.03,.85);
  if(!i||i===2){
   const value=lay22(d,i===0?0:f,v,i,o);
   if(!i){line(237,87,237,232,B,3);for(const y of [87,232]){d.circle(237,y,9,B,2);if(j===1)arrow(237,y,192,y+28,B,2.8)}
    return j===0?'导线周围为同心圆磁场':'M、N 的垂直距离相同，磁场矢量相同'}
   return value
  }
  if(i===1){
   const y=219-108*(j===2?.35*f:.35+.65*f);
   tag4(d,'从截面看  ·  线圈竖直上移','Φ左 + Φ右 = 0  ·  无感应电流');
   line(62,247,538,247,M,3);txt('地面',505,272,M,17);
   circle(300,326,15,A,2,goldFill);ball(300,326,5,A);txt('I',333,328,A,18);
   for(const r of [49,96,148,195,231]){
    const th=asin(min(1,60/r));
    d.arc(300,326,r,PI-th,turn+th,faint,1.7);
    arrow(300,326-r,276,326-r,B,2.4)
   }
   if(guide)line(300,66,300,398,W,1.8,true);
   line(153,y,447,y,A,6);ball(300,y,5,W);
   for(const dir of [-1,1]){
    const x=300+dir*78;
    arrow(x,y,x-47,y-dir*47*78/(326-y),dir>0?B:C,3.2)
   }
   arrow(469,212,469,103,A,3);txt('上移',506,141,A,17);
   return '对称位置的竖直分量等大反向'
  }
  tag4(d,'从 P 同速出发  ·  两次运动叠加比较','|ΔΦ| 相同  ·  Δt斜 > Δt横');
  const x=391,y=301,L=170,p=min(1,Math.SQRT2*f);
  line(x,74,x,357,M,3);arrow(x,355,x,379,A,3);
  path([[x,y],[x-L,y],[x-L,y-L],[x,y]],W,1.5,true);
  for(const [a,b,name] of [[x,y,'P'],[x-L,y,'N'],[x-L,y-L,'M']]){ball(a,b,5,W);txt(name,a-18,b-27,W,18)}
  for(const [X,Y,c] of [[x-L*p,y,B],[x-L*f,y-L*f,A]]){
   line(x,y,X,Y,c,3);circle(X,Y,32,c,3,blueFill);ball(X,Y,6,c)
  }
  txt('PN',142,299,B,20);txt('PM',142,136,A,20);txt('俯视',483,211,M,17);
  return '相同末态磁通  ·  斜行时平均电动势较小'
 }
});

function umbrella4(j,f,v){
 const V=sqrt(v*v-36),u=V/4,t1=(v-V)/15,t2=u/10;
 const p=j===8?pct4(.15,.55,f):pct4(.1,.77,f);
 const tau=[.64*p,0,.6*p,.6+.24*p,.84+.16*p,1,1,1,1+p,2][j];
 const joined=j>7||j===7&&f>=.14,dt=max(0,tau-1)*t2,t=min(tau,1)*t1;
 const h=u*dt-5*dt*dt;
 return {V,u,h,s:v*t-7.5*t*t,vel:j===1?0:joined?u-10*dt:v-15*t,joined}
}
attach('2022_13',{
 force:true,
 help:'上滑阶段摩擦力对滑块向下、对杆向上。碰撞后速度按总动量计算，最高点的高度指杆底离桌的高度。',
 draw(d,t,v,i){
 const j=row4(),{V,u,h,s,vel,joined}=umbrella4(j,cueNow.f,v),{txt,tag,line,arrow,rect,guide}=d,k=153;
 const Y=385-h*k,y=Y-15-k*s,X=210;
 line(45,400,348,400,W,3.5);
 rect(X-6,Y-220,12,220,blueFill,B,2);
 rect(X-35,Y-226,70,12,blueFill,B,2);
 rect(X-47,Y,94,14,blueFill,B,2);
 rect(X-29,y-15,58,30,goldFill,A,2.6);txt('m',X,y,A);
 if(guide){
  dimAt(d,95,370,95,370-1.2*k,'1.2 m',W,-34,0);
  txt('A',126,370,M,18);txt('B',126,370-1.2*k,M,18);
  line(115,370,179,370,M,1.25,true);line(115,370-1.2*k,179,370-1.2*k,M,1.25,true);
  if(abs(vel)>.02&&j!==2&&j!==3){arrow(275,y,275,y-vel*9,A,3.3);txt(joined?'V':'v',295,y-vel*9-8,A,17)}
  if(i===3)dimAt(d,300,400,300,400-k*u*u/20,'h',C,18,0)
 }
 if(flags.force&&j>=1&&j<=3){
  arrow(144,399,144,399-(j===1?96:60),mint,3.5);
  txt('N',129,j===1?294:326,mint,17);
  arrow(291,242,291,242+(j===1?96:72),C,3.2);txt(j===1?'(M+m)g':'Mg',324,277,C,16);
  if(j>1){arrow(253,y,253,y-12,B,3);txt('f',267,y-21,B,17)}
 }
 tag(['先上滑，再粘合上升','静止 · 杆与块整体','隔离滑杆 · 摩擦力向上','N₂ > 0 · 杆仍接触桌面','上滑 1.2 m','碰撞前一瞬','只研究碰撞瞬间','两者速度相同','整体向上减速','从杆底离桌处量高度'][j],300,36,W,18);
 if(i===0){
  look4(d,358,149,70,[['杆的重力','6 N'],['滑块重力','2 N'],['滑动摩擦力','1 N']],549);
 }else{
  look4(d,348,140,78,[['碰前速率',fix(V)+' m/s'],['碰后速率',fix(u)+' m/s'],['最大升高',fix(u*u/20,3)+' m']],563)
 }
 tag(i===0?(j<=1?'N₁ = (M + m)g = 8 N':'N₂ = Mg − f = 5 N'):i===1?'v₁² = v₀² − 36':i===2?'mv₁ = (m + M)V':'hₘ = V² / 2g',300,446,A,18);
 return i===0?(j===1?'静止  ·  N₁ = 8 N':'滑动  ·  N₂ = 5 N'):joined?'上升高度 '+fix(h,3)+' m  ·  速度 '+fix(vel)+' m/s':'滑块速度 '+fix(vel)+' m/s'
 }
});
function depth4(j,f,h){
 const a=j<5?0:j===5?pct4(.17,.42,f):1;
 const height=h*(j<5?0:1),vol=mix(300,300/(1+h/10),a);
 return {height,vol,p:300/vol,water:380-vol}
}
attach('2022_15',{
 help:'制冷机从室内吸热，还需要外界输入电功。第二问跟踪密封玻璃瓶中的空气，倒置后开盖进水，等温末态气压近似水底总压强。',
 draw(d,t,v,i){
 const {line,tag,txt,ball,rect,path,arrow,guide}=d,j=row4();
 if(i===0){
  tag('第一问  ·  制冷机的能量收支',300,41,W,19);
  rect(31,142,139,157,blueFill,B,2.3);rect(430,142,139,157,warmFill,C,2.3);
  txt('室内',100,192,B,22);txt('温度较低',100,235,W,16);
  txt('室外',499,192,C,22);txt('温度较高',499,235,W,16);
  d.circle(300,220,53,A,2,goldFill);txt('空调',300,220,A,21);
  arrow(172,220,242,220,B,3.5);arrow(357,220,429,220,C,5);
  txt('Q吸',204,186,B,18);txt('Q放',394,186,C,18);
  arrow(300,352,300,277,A,3.5);txt('电功 W',300,380,A,19);
  for(let l=0;l<4;l++){const u=(cueNow.f*3+l/4)%1;ball(178+u*54,220,3.2,B);ball(363+u*52,220,4,C);ball(300,347-u*63,3,A)}
  tag(j<2?'由低温向高温传热需要外界做功':'Q放 = Q吸 + W',300,443,W,18);
  return j===2?'向外放热量大于室内吸热量':'低温 → 高温  ·  非自发'
 }
 const {height,vol,water,p:ratio}=depth4(j,cueNow.f,v),top=117,y=top+vol*.62;
 tag(j<5?'第二问  ·  水面密封，倒置示意':j===5?'水底倒置开盖  ·  空气被压缩':'水底稳定  ·  瓶内空气等温',300,37,W,18);
 rect(41,86,306,313,blueFill,B,1.6);
 path([[165,374],[165,351],[114,334],[114,top],[274,top],[274,334],[224,351],[224,374]],W,3);
 rect(115,top,158,vol*.62,goldFill,A,1.4);
 for(let k=0;k<21;k++)ball(125+135*(.5+.49*sin(k*1.72+t*12)),top+9+(vol*.62-18)*(.5+.46*cos(k*4+t*9)),2.8,A);
 if(j<5)line(157,375,231,375,C,6);
 else if(guide&&j===5&&cueNow.f>=.17&&cueNow.f<.42)arrow(194,386,194,336,B,3);
 txt('空气',426,135,M,18);tag(fix(vol,1)+' mL',453,186,A,20);
 txt('瓶内水量',446,255,M,18);tag(fix(water,1)+' mL',453,304,B,20);
 tag(j<6?'气体体积 = 380 mL − 水量':i===2?'p₀V₁ = pV₂':'h = (p − p₀) / (ρg)',300,442,A,19);
 return '水深 '+height+' m  ·  瓶内 p = '+fix(ratio,2)+' p₀'
 }
});
charts4('2022_15',[['水底气体体积 / mL',v=>300/(1+v/10)],['水底压强 / kPa',v=>100+v*10]]);
const laser4=config['2022_16'].draw,laserGrip4=config['2022_16'].anchors;
const medium22=o=>o.index===1.4142?Math.SQRT2:o.index;
range4('2022_16','入射角',0,78,.1,45,'°');
charts4('2022_16',[['n sin i',(x,v,o)=>medium22(o)*sin(x*deg)]]);
attach('2022_16',{
 marks:o=>[[0,'垂直入射'],[asin(1/medium22(o))/deg,'临界角约']],
 trace:(v,o)=>{
  const a=v*deg,n=medium22(o),b=asin(min(1,n*sin(a)));
  return [[300-177*sin(a),237+177*cos(a)],[300,237],v>=asin(1/n)/deg-1e-6?[300+177*sin(a),237+177*cos(a)]:[300+177*sin(b),237-177*cos(b)]]
 },
 help:'绳波沿水平方向传播，M 处质点只上下运动。频率加倍只作比较，介质与张力相同。第二问用滑块调液体内的入射角，45° 为题设临界角。',
 anchors(d,t,v,i,o){if(i>=2)laserGrip4(d,t,v,i,o)},
 draw(d,t,v,i,o){
  if(i>=2){
   const desc=laser4(d,t,v,i,o);
   if(!manual&&row4()===5)return '竖直虚线为法线  ·  入射角 '+fix(v,1)+'°';
   if(!manual&&row4()===6)return v<45?'逐渐增大入射角  ·  观察折射光':'临界角 45°  ·  折射角 90°';
   return desc
  }
  const {line,txt,arrow,path,ball,tag,guide}=d,j=row4(),f=pct4(.06,.8);
  const x0=221,X=60,wl=(x0-X)*4/3;
  if(i===0){
   const p=j===0?0:j===1?.25*f:.25+.25*f;
   tag('跟踪同一个质点  ·  横坐标保持不变',300,42,W,19);
   const at=(u,p)=>[X+u*2.32*wl,235-101*cos(turn*((X+u*2.32*wl-x0)/wl-p))];
   if(guide){
    line(40,235,561,235,M,1.5,true);line(x0,123,x0,346,M,1.5,true);
    line(x0+wl/2,134,x0+wl/2,336,faint,1.2,true);
    path(series(110,u=>at(u,0)),faint,1.5,true)
   }
   path(series(160,u=>at(u,p)),B,3);
   for(let [x,y,l] of [[x0,134,'M'],[x0,235,'N'],[x0,336,'P'],[x0+wl/2,134,'Q']]){
    ball(x,y,3,M);txt(l,x-15,y+(y<235?-21:23),M,19)
   }
   ball(x0,235-101*cos(turn*p),10,C);
   if(guide&&p>0&&p<.5)arrow(x0+19,235-101*cos(turn*p),x0+19,235-101*cos(turn*p)+45*sin(turn*p),C,2.6);
   arrow(396,88,507,88,B,2.7);txt('波向右传',453,66,B,16);
   tag('M → N → P',300,429,A,19);return 't = '+fix(p,2)+' T  ·  位移 '+fix(cos(turn*p),2)+' A'
  }
  tag('改变频率  ·  比较相同时间内波形前进的距离',300,39,W,18);
  const front=90+396*f;
  for(let k=0;k<2;k++){
   let y=145+k*159;
   txt(k?'2f':'f',44,y,W,19);line(75,y,535,y,faint,1.4,true);
   path(series(154,u=>[75+460*u,y-47*sin(turn*(75+460*u-front)*(1+k)/wl)]),k?A:B,2.8);
   ball(front,y,7,W)
  }
  line(front,85,front,370,M,1.5,true);
  tag('波速不变  ·  波长变为一半',300,432,A,18);return '同一根绳  ·  v = fλ'
 }
});

function bounce4(j,f,v){
 const gate=.2+(j===6?.105*pct4(.06,.59,f):0),p=pct4(j===3?.24:.03,.87,f);
 const s=(j===1||j===2)?0:p*(1+v),h=s<=1?1-s*s:2*v*(s-1)-(s-1)**2;
 return {gate,h,s,p,first:1-gate,second:v*v-gate,up:s>=1}
}
attach('2022_11',{
 help:'读数时按原图展示固定刻度和可动刻度。运动段的速率比指接触橡胶前、后瞬间的速率比。柱条以释放时的势能为基准，先忽略空气阻力。最后一步只标出阻力做功区间的变化。',
 draw(d,t,v,i){
  const {txt,line,ball,tag,arrow,rect,guide,glow}=d,j=row4();
  if(j===1||j===2)return micrometer4(d,7.883,j===2);
  const {s,h,first,second,gate,up}=bounce4(j,cueNow.f,v),y=378-287*h,Y=378-287*gate;
  tag(j===3?(cueNow.f<.24?'先接通数字计时器':'计时器已接通  ·  释放小球'):j===6?'抬高光电门  ·  比较往返路程':'下落与反弹  ·  同一光电门',300,35,W,18);
  rect(38,392,228,15,warmFill,C,2.5);txt('橡胶',153,431,C,17);
  if(guide){line(154,85,154,391,faint,1.5,true);if(j===6)line(40,320.6,268,320.6,M,1.5,true)}
  rect(61,Y-23,24,46,blueFill,B,2);rect(222,Y-23,24,46,blueFill,B,2);
  if(abs(y-Y)>14)glow([[85,Y],[222,Y]],B,3);
  else{line(85,Y,142,Y,B,3);txt(up?'第二次遮光':'第一次遮光',154,Y-43,A,17)}
  ball(154,y,14,A);
  if(guide&&j===6)dimAt(d,45,Y,45,378,'h',B,-16,0);
  if(guide&&abs(y-Y)>39&&abs(up?1+v-s:s)>.08)arrow(189,y,189,y+62*(up?s-1-v:s),up?B:A,3);
  if(j===3||j===0){
   const light=s>=sqrt(first),again=s>=1+v-sqrt(second);
   rect(298,119,255,173,blueFill,B,2);txt('数字计时器',425,152,W,19);
   txt(light?'第一次   t₁ = d / v₁':'第一次   等待遮光',425,206,light?A:M,18);
   txt(again?'第二次   t₂ = d / v₂':'第二次   等待遮光',425,251,again?B:M,18);
   d.path([[246,Y],[279,Y],[279,188],[298,188]],M,1.8);
   txt('同一高度，两次计时',424,361,A,18);
   return light?(again?'两次计时完成':up?'反弹上升':'向下穿过光电门'):'先接通计时器'
  }
  for(const [idx,[lab,ratio,c]] of [['首次动能',first,A],['二次动能',second,B],['碰撞损耗',1-v*v,C]].entries()){
   const yy=124+83*idx;txt(lab,304,yy,c,17,'left');txt(fix(100*ratio,1)+'%',539,yy,c,18,'right');
   rect(304,yy+19,235,10,'#423759');rect(304,yy+19,235*ratio,10,c)
  }
  txt('以释放时势能为基准',420,363,M,16);
  tag(j===6?'路程越长，阻力误差越大':'ΔE = ½m (v₁² − v₂²)',424,416,A,16);
  return j===6?'往返路程 2h = '+fix(2*gate,3)+' h₀':'遮光时间比 t₂/t₁ = '+fix(sqrt(first/second))
 }
});
charts4('2022_11',[['高度 h/h₀',rowProgress4('2022_11',(j,f,t,v)=>bounce4(j,f,v).h),true],['损耗 / %',x=>100*(1-x*x)]]);
const elastic4=mdAt('2022_12').draw;
function ropeOhm4(j,f,L){
 const R=1.132+.2475*(L-51),on=j>=2,old=1+1/10,G=old+(on?1/R:0),s=j<3?0:j===3?pct4(.05,.73,f):1;
 const r=mix(1/old,1/G,s),U=3/(1+G*r),I=U*G;
 return {on,U,I,R,r,old}
}
attach('2022_12',{
 marks:[[51.8,'题图读数']],
 anchors(d,t,v,i){if(i===3)d.handle(228+284*(v-51),100,'移动夹子改变绳长',x=>setV(51+(x-228)/284))},
 help:'电路演示取 E = 3 V，定值电阻 1 kΩ，电压表内阻 10 kΩ。先闭合 S₂，随后调小变阻器，使分压回到 1.50 V。末段按原卷图线近似读数。',
 draw(d,t,v,i,o){
  const {line,txt,tag,arrow,ball,path,guide}=d,j=row4(),{on,U,I,R,old,r}=ropeOhm4(j,cueNow.f,v);
  if(i===3){
   const text=elastic4(d,t,v,i,o);
   txt('读图  ·  先找电阻，再读长度',300,29,W,17);
   txt(v.toFixed(2),111+396*(v-51),398,A,17);return text
  }
  tag(['电流表读干路电流','断开 S₂  ·  记录基准值','闭合 S₂  ·  暂不调节','减小 R  ·  恢复原电压','干路电流相减','电压表分流相同'][j],300,32,W,18);
  path([[105,219],[105,89],[384,89],[384,219]],W,2.3);
  path([[105,159],[65,159],[65,323],[117,323]],W,2.3);
  path([[129,323],[188,323]],W,2.3);power4(d,123,323,'3 V');
  switch4(d,188,323,true,'S₁');path([[243,323],[311,323],[311,305]],W,2.3);
  line(105,159,511,159,W,2.3);line(511,159,511,342,W,2.3);line(511,342,396,342,W,2.3);
  resistor4(d,242,159,'定值电阻',B,false,-28,89);meter4(d,243,89,'V',B,20);
  line(105,219,295,219,W,2.3);line(350,219,384,219,W,2.3);switch4(d,295,219,on,'S₂');
  resistor4(d,188,219,'导电绳 Rₓ',on?A:M,false,29,97);
  for(const X of [105,384])ball(X,159,4.5,A);
  meter4(d,511,249,'A',A);txt(I.toFixed(2)+' mA',502,202,A,16);
  txt(U.toFixed(2)+' V',458,89,B,18);
  d.rect(272,330,124,24,darkFill,A,2);const x=396-r*113;
  path([[311,305],[x,305]],W,2);arrow(x,305,x,330,A,2.5);txt('R',335,375,A,17);
  if(guide&&on)arrow(242,219,283,219,A,2.5);
  if(guide)arrow(431,159,471,159,B,2.7);
  tag(j<2?'I₁ = I定 + Iᵥ':j<4?'原电压 U = 1.50 V':j===4?'I₂ − I₁ = '+fix(I-1.5*old,3)+' mA':'两次 Iᵥ = U / Rᵥ',300,433,A,20);
  return j>=4?'Rₓ = U / (I₂ − I₁) ≈ '+fix(R)+' kΩ':'示例   U = '+U.toFixed(2)+' V  ·  I = '+I.toFixed(2)+' mA'
 }
});
charts4('2022_12',[['电阻 / kΩ',x=>1.132+.2475*(x-51)],['端电压 / V',rowProgress4('2022_12',(j,f,t,v)=>ropeOhm4(j,f,v).U),true]]);

follow4('2023_1',[0,[.1,.35],[.35,.83],1],(d,j,t,v)=>{
 if(j===3&&v===2){
  d.tag('α  ·  电离能力强，穿透能力弱',300,39,W,17);
  return '与 γ 射线比较  ·  由 2 个质子和 2 个中子组成'
 }
 if(v!==2)return '试配核子数  ·  电荷数不符合氧核'
},{help:'改变入射质子数只做守恒条件的试配，示意核子计数，不表示试配的核反应能够发生。'});
follow4('2023_2',[0,[0,.25],.25,.25],(d,j,t,v)=>{
 if(j===3)return 'F − N = G sin θ ≈ '+fix(sin(v*deg),3)+' G'
},{help:'磁力指向壁面，支持力垂直壁面向外。改变墙面角度时，以能保持静止为前提，比较平行和垂直壁面的分量。'});
follow4('2023_3',[0,[0,.2],[.2,1],[.32,.68]],(d,j,t,v)=>{
 if(!j)return '关闭激光时  ·  v₀ = '+v+' m/s';
 if(j===3&&abs(t-.5)<.025)return '最高点   v = 0，a = −g'
});
const fish23=original4('2023_4');
function echo23(X,f,L){
 const c=1250,U=165,d0=404,step=max(0,f-.45);
 const edge=d0-c*step,returnL=L*(c-U)/(c+U);
 return (2*d0-X-c*f)/L-max(0,X-edge)*(1/returnL-1/L)
}
attach('2023_4',{
 help:'水中声速 1 500 m/s，空气中声速取 340 m/s。波形图放大了波长。末段先比较同频波，再观察靠近的目标。目标移动与频移均作放大示意，入射和反射波在反射处相位衔接。',
 draw(d,t,v,i,o){
  const {tag,line,glow,path,txt,arrow,poly,ball,rect}=d,j=row4();
  if(j===2){
   tag4(d,'穿过界面时频率不变','λ = v / f  ·  空气中波长变短');
   const f=pct4(0,.91);
   rect(51,88,504,150,blueFill,B,1.5);
   for(const [y,L,c,label,w] of [[185,110*1.5/v,B,'水',1.5],[341,110*.34/v,A,'空气',.34]]){
    const pt=u=>[65+462*u,y-32*sin(turn*(462*u/L-f*v*3))];
    glow(series(580,pt),c,2);
    txt(label+'  ·  λ ≈ '+fix(w/v,3)+' mm',300,y-68,c,18);
    line(65,y,527,y,faint,1,true)
   }
   return '水中 1 500 m/s   ·   空气中约 340 m/s'
  }
  if(j===3){
   const f=pct4(.01,.96),step=max(0,f-.45),U=165,c=1250,x=503-U*step,L=76/v;
   const edge=404-c*step;
   tag4(d,step?'目标向探测器靠近  ·  回波频率升高':'目标静止 · 对比发射波和反射波',step?'多普勒效应  ·  频移放大示意':'稳定干涉要求同频、相位差恒定');
   rect(70,95,469,263,blueFill,B,1.5);
   line(99,140,99,310,W,6);
   d.glow(series(310,u=>[99+u*(x-99),176-24*sin(turn*((x-99)*u-c*f)/L)]),B,2);
   d.glow(series(310,u=>{
    const X=u*(x-99),phase=echo23(X,f,L);
    return [99+X,277-24*sin(turn*phase)]
   }),A,2);
   txt('发射',174,122,B,17);arrow(212,122,302,122,B,2.7);
   txt('回波',170,329,A,17);arrow(299,329,210,329,A,2.7);
   line(x,139,x,307,C,6);if(step)arrow(x,123,x-63,123,C,2.7);
   return !step?'静止目标  ·  回波频率不变':edge>0?'较短波长的回波正在返回':'回波波长变短  ·  可用于测速'
  }
  const desc=fish23(d,t,v,i,o);
  if(j===1){tag('米级物体远大于波长',379,124,A,17);return '波长 '+fix(1.5/v,2)+' mm  ·  绕射不明显'}
  return desc
 }
});
follow4('2023_5',[[0,.24],[.24,.69],[.69,.9],[.9,1],1],(d,j,t,v,i,o)=>{
 if(j===4&&!changed4(v,.5)&&!changed4(o.field,1.12))return '按题设估算   v ≈ 5.4 × 10⁷ m/s'
},{help:'演示 10 次等能量加速。题设数据可直接代入 2Eₖ/(qBR)。探索时保持质子的荷质比不变，最大动能会随场强和半径一同改变。'});
follow4('2023_6',[[0,.25],[.25,.5],[.5,.75],[.75,1]],(d,j,t,v)=>{
 if(!j)return '输入有效值为 220 V';
 if(j===1)return 'ω = 100π rad/s   ·   f = 50 Hz';
 if(j===2)return '输出有效值为 '+fix(220*v)+' V'
});
function transit23(t,v){
 const R=77*v**(2/3),a=(3*t-.5)*turn,x=R*sin(a),z=R*cos(a);
 // Disc overlap seen by a distant detector; planets behind the star do not eclipse it.
 const D=abs(x),r=11,H=47;
 let k=0;
 if(z>0&&D<H+r)k=D<=H-r?1:(H*H*acos(clamp((D*D+H*H-r*r)/(2*D*H),-1,1))+r*r*acos(clamp((D*D+r*r-H*H)/(2*D*r),-1,1))-.5*sqrt(max(0,(-D+H+r)*(D+H-r)*(D-H+r)*(D+H+r))))/(PI*r*r);
 return {R,x,z,k}
}
attach('2023_7',{
 anchors(d,t,v){d.handle(300+77*v**(2/3),147,'拖动轨道半径',x=>setV((max(1,x-300)/77)**1.5))},
 help:'示例取恒星质量等于太阳质量。上方是轨道示意，亮度曲线按正好从恒星前方通过时的遮挡面积变化绘制，忽略临边昏暗。横轴展示连续三个周期，调节周期时尺度一并变化。',
 draw(d,t,v,i){
  const {txt,ball,circle,line,path,tag,arrow,glow,guide}=d,j=row4(),u=interval4(j,cueNow.f,[[0,.5],[.5,5/6],[0,1/3],[1/3,2/3],[2/3,1]]),{R,x,z,k}=transit23(u,v);
  const planet=()=>{ball(300+x,147+z*.18,11,B);if(abs(x)>45||z>0)txt('P',300+x+18,147+z*.18+15,B,17)};
  path(series(90,l=>[300+R*sin(turn*l),147+.18*R*cos(turn*l)]),M,1.7,true);
  if(z<0)planet();ball(300,147,47,A);if(z>=0)planet();
  txt('恒星 Q',300,77,A,17);txt('观察方向 ↑',300,221,M,17);
  if(i===1&&guide&&abs(x)>32)arrow(300+x,147+z*.18,300+x*.44,147+z*.0792,C,2.8);
  const pt=s=>[76+452*s,305+73*transit23(s,v).k];
  axis4(d,76,401,475,131,'时间','亮度');path(series(360,pt),B,2.1);ball(...pt(u),6,A);
  if(guide){
   for(let k=0;k<3;k++){const x=76+452*(2*k+1)/6;line(x,285,x,400,faint,1.5,true);txt(['t₀','t₁','t₂'][k],x,422,M,17)}
   dimAt(d,151,278,302,278,'T',A,0,-19);if(j>0)dimAt(d,302,278,453,278,'T',A,0,-19)
  }
  return 'T = '+fix(v)+' 年   ·   r ≈ '+fix(v**(2/3))+' AU（太阳质量）'
 }
});
function chute23(j,f,v){
 const p=interval4(j,f,[0,[0,.65],[.65,1],[0,1],1,1]);
 // For illustration the cumulative loss is proportional to the vertical drop.
 const b=swept4(p,PI/2,u=>sqrt(max(0,sin(u)))),a=PI/2-b;
 const h=4*cos(a),speed=v*sqrt(h/4),N=200*cos(a)+5*speed*speed;
 return {p,a,h,speed,N}
}
attach('2023_8',{
 force:true,help:'题目只给出底端速率。为演示中途运动，假设累计能量损失与下落高度成正比。底端速度、克服阻力的功、压力由原题确定，无须假设阻力恒定。',
 draw(d,t,v,i){
  const {line,txt,path,poly,arc,arrow,tag,guide}=d,j=row4(),{a,h,speed,N}=chute23(j,cueNow.f,v),x=338-242*sin(a),y=104+242*cos(a);
  const pt=(u,b)=>[x+u*cos(a)+b*sin(a),y+u*sin(a)-b*cos(a)];
  tag(['从 P 点静止释放','重力做功看下降高度','动能随速率变化','损失等于重力功减动能','Q 点的向心加速度竖直向上','支持力和压力分属不同物体'][j],300,35,W,18);
  arc(338,104,242,PI/2,PI,W,4);line(338,346,533,346,W,4);arc(338,104,242,PI/2+a,PI,B,4);
  if(guide){path([[96,104],[338,104],[338,346]],M,1.6,true);line(338,104,x,y,M,1.5,true);dimAt(d,60,104,60,346,'4 m',B,-20,0)}
  txt('P',80,80,W,18);txt('Q',358,372,W,18);
  poly([pt(-17,0),pt(17,0),pt(17,30),pt(-17,30)],goldFill,A,2.7);
  if(flags.force){
   if(j<4&&speed>.01)arrow(...pt(0,15),...pt(9*speed,15),B,3.3);
   if(j>=4){
    arrow(...pt(0,15),...pt(0,15+.23*N),A,3.4);txt('N',315,y-29-.23*N,A,18);
    arrow(...pt(-10,15),...pt(-10,-31),C,3);txt('mg',304,y+24,C,17);
    if(j===5){arrow(395,y,395,y+N*.19,C,3);txt('压力',449,y+35,C,17)}
   }
  }
  look4(d,367,103,57,[['重力功',fix(200*h,1)+' J'],['动能',fix(10*speed**2,1)+' J'],['损失',fix(200*h-10*speed**2,1)+' J']],548);
  tag(j>=4?'N − mg = mv² / R':'已下降 '+fix(h,2)+' m',232,444,A,18);
  return j===5?'底端压力 '+fix(N,2)+' N':j===4?'aₙ = '+fix(v*v/4)+' m/s²':'速率 '+fix(speed,2)+' m/s   ·   克服阻力 '+fix(200*h-10*speed**2,1)+' J'
 }
});
follow4('2023_9',(j,f,v)=>[.999999,.999999,.499999,.499999,.499999*pct4(.06,.8,f),.5+.499999*pct4(.05,.81,f)][j],(d,j,u,v)=>{
 if(j<2)return '黑色状态  ·  下电极带负电，电场向下';
 if(j<4)return '白色状态  ·  下电极带正电，电场向上';
 return j===4?'黑 → 白  ·  电场对白粒做正功':'白 → 黑  ·  电场对黑粒做正功'
});
follow4('2023_10',[[0,.37],[.37,.61],[.37,.61],[.37,.61],[.37,.61],[.37,.77]],(d,j,u,v)=>{
 if(j===0)return '碰撞持续 '+fix(1e3*v)+' ms';
 if(j===1)return '总动量 0.40 → 0.44 kg·m/s';
 if(j===2)return '外力冲量 +0.04 N·s';
 if(j===3)return '滑块 1 动量变化 −0.18 kg·m/s';
 if(j===4)return '滑块 2 动量变化 +0.22 kg·m/s'
},{help:'短暂接触过程放慢，用平均力等效演示两块的速度变化。改变接触时间但保持碰前、碰后速度不变，以比较平均力。'});

function loop4(j,f,v){
 const s=j===6?pct4(.18,.58,f):j===8?pct4(.32,.58,f):pct4(.05,.76,f);
 const u=j===0?s:j<=5?0:j<=7?(j===6?1+.2*s:1.2):j===8?2+s:j===9?2.5:j===10?2+s:3;
 const shift=u>=1?.5:(1-exp(-6*u))/(2*(1-exp(-6)));
 const I=2*sat3(2-u),II=sat3(3-u),flux=v*((1-shift)*I-shift*II);
 return {u,shift,I,II,flux}
}
attach('2023_14',{
 force:true,marks:[[1,'场强示例']],
 help:'取向纸内为正。初始两边均切割，向左的磁阻力与速率成正比。0 至 τ 采用归一化指数减速示意，τ 时固定，后两段严格按原图线性改变磁场。B₀ 的数值为示例。',
 draw(d,t,v,i){
  const {line,rect,path,txt,arrow,ball,tag,circle,guide}=d,j=row4(),p=loop4(j,cueNow.f,v);
  const {I,II,shift,u,flux}=p,L=164,x=136+shift*L,y=119;
  tag(j===0?'向右减速  ·  τ 时固定':j<6?'取 t = 0⁺  ·  两边同时切割':i===2?'固定线框  ·  向里为正':i===3?'末段  ·  只有右半框有磁通量':'恒定感应电流  ·  焦耳热',300,31,W,18);
  for(const [x0,b,c] of [[136,I,B],[300,II,C]]){
   rect(x0,90,L,222,x0===136?blueFill:warmFill,c,1.5);
   const rr=6.5*sqrt(b*v/2);
   if(b>0)for(let a=0;a<4;a++)for(let m=0;m<5;m++){
    let X=x0+20+41*a,Y=106+47*m;
    if(x0===136){line(X-rr,Y-rr,X+rr,Y+rr,c,1.9);line(X-rr,Y+rr,X+rr,Y-rr,c,1.9)}
    else {circle(X,Y,rr,c,1.45);ball(X,Y,1.7,c)}
   }
   txt((x0===136?'Ⅰ  ':'Ⅱ  ')+fix(b,2)+' B₀',x0+82,68,c,18)
  }
  rect(x,y,L,L,'#ffd9700d',A,4);
  for(let [l,dx,dy] of [['a',-13,-9],['b',-13,L+12],['c',L+13,L+12],['d',L+13,-9]])txt(l,x+dx,y+dy,A,18);
  if(guide&&u<1){arrow(x+43,148,x+43+74*exp(-6*u),148,A,2.7);txt('v',x+45,130,A,17)}
  if(u<3&&guide){
   const r=u<2?1:-1;
   for(const [X,k] of [[x,1],[x+L,-1]])arrow(X,201+31*r*k,X,201-31*r*k,W,3.5)
  }
  if(u<1&&flags.force&&i<=1){
   const z=exp(-6*u);
   arrow(x,201,x-88*z,201,C,3.5);arrow(x+L,201,x+L-44*z,201,C,3);
   txt('F₁',x-59,182,C,17);txt('F₂',x+L-36,182,C,17)
  }
  const X=z=>95+133*z,Y=b=>378-22*b;
  line(75,378,521,378,M,1.5);line(95,327,95,407,M,1.5);
  path([[95,Y(2)],[X(1),Y(2)],[X(2),378],[X(3),378]],B,2.5);
  path([[95,Y(-1)],[X(2),Y(-1)],[X(3),378]],C,2.5);
  line(X(u),327,X(u),406,A,1.8,true);
  ball(X(u),Y(I),5,A);ball(X(u),Y(-II),5,A);
  for(let m=0;m<4;m++)txt(m?m+'τ':'0',X(m),419,M,15);
  txt('2B₀',65,334,B,16);txt('−B₀',65,400,C,16);
  txt(i===0?'E = 3B₀hv':i===1?'F = 9B₀²h²v / R，方向向左':i===2?'Φ = (1.6 − 1)B₀h² / 2':i===3?'|E| = B₀h² / (2τ)':'Q = B₀²h⁴ / (4τR)',300,454,A,19);
  return j===11?'QτR / h⁴ = '+fix(v*v/4,4)+' T²':'t = '+fix(u,2)+' τ  ·  Φ = '+fix(flux/v,3)+' B₀h²'
 }
});
charts4('2023_14',[['有向磁通量 Φ/h² / T',rowProgress4('2023_14',(j,f,t,v)=>loop4(j,f,v).flux),true],['初始磁阻力 F·R/(h²v)',v=>9*v*v],['末段热量 Q·τR/h⁴',v=>v*v/4]]);
const bubble4=mdAt('2023_13').draw;
attach('2023_13',{
 help:'题设为 5 倍等温膨胀，终态体积回到 V₀。绝热段的曲线按通过给定端点的 pVᵞ = 常量示意，其他膨胀倍数仅作模型比较。答案不依赖 γ。',
 draw(d,t,v,i,o){
  const j=row4(),f=pct4(.06,.76);
  const u=[0,0,.42*f,.42+.08*f,.5+.5*f,1,1,.5+.15*f,.65+.35*f,1][j];
  const text=bubble4({...d,tag:(s,x,y,c)=>d.tag(i===0?'等温膨胀':u===1?'压缩到 C':'绝热压缩',x,y,i===0?B:C)},u,v,i,o);
  d.txt(i===0?'A → B  ·  T₀ 不变':i===1?'V(A) = V(C)':'B → C  ·  Q = 0',475,86,W,17);
  if(j>=7)d.txt('ΔU = W',483,401,A,19);
  return text
 }
});

const beamGlass4=mdAt('2023_11').draw;
attach('2023_11',{
 help:'PM 是入射线延长段，OM 是玻璃内的实际光路。原题只给出两段长度，入射角的默认值供演示使用。保持公共水平距离不变，可拖动光源比较长度。',
 anchors(d,t,v){if(row4()!==1)d.handle(295+139*sin(v*deg),308+139*cos(v*deg),'拖动光源',(x,y)=>setV(atan2(max(x-295,0),max(y-308,1))/deg))},
 draw(d,t,v,i,o){
  const {txt,tag,arrow,path,rect,line,ball,guide}=d,j=row4();
  if(j===1){
   const x=66,Y=210;
   tag4(d,'刻度尺  ·  最小分度 1 mm','22.5 mm = 2.25 cm');
   rect(x-17,Y,503,96,blueFill,B,2);scale4(d,x,Y,468,26);
   for(let j=0;j<3;j++)txt(''+j,x+j*180,272,W,18);
   txt('cm',488,272,M,17);
   const e=x+22.5*18;
   line(x,142,e,142,A,3);for(const [X,name] of [[x,'P'],[e,'M']]){
    txt(name,X,112,A,21);ball(X,142,5,A);line(X,148,X,Y+27,A,1.9,true)
   }
   if(guide){arrow(e-41,342,e,255,B,2.6);txt('22 与 23 之间，估读一位',306,363,B,19)}
   return 'PM = 2.25 cm   ·   OM = 3.40 cm'
  }
  const a=v*deg,b=asin(sin(a)*2.25/3.4),H=308-93/tan(b),y=308-93/tan(a),x0=2.25*sin(58*deg);
  const text=beamGlass4(d,t,v,i,o);
  tag(['虚线 PM  ·  实线 OM','','角度都从法线量起','两个直角三角形共用水平边','sin i / sin r = d₂ / d₁','n = 3.40 / 2.25','减小入射角，斜边会变长'][j],300,33,W,18);
  if(guide){
   if(j>=3){line(202,308,295,308,A,3.1);txt('x',248,330,A,18)}
   txt('d₁',230,(y+308)*.5+14,A,17);
   txt('d₂',266,(H+308)*.5-12,B,17);
   if(j===6||changed4(v,58)){txt('PM ≈ '+(x0/sin(a)).toFixed(2)+' cm',365,169,M,16,'left');txt('OM ≈ '+(x0/sin(b)).toFixed(2)+' cm',365,206,M,16,'left')}
  }
  return text
 }
});
function brine4(j,f,v){
 // The readings, switch state and external resistance are compared three
 // times, each with its own transition from the first to the second reading.
 const on=j>=6||j===3&&f>=.594||j===4&&f>=.375||j===5&&f>=.47,start=j>=2;
 const R=on?250:500,I=start?30000/(v+150+R):0;
 return {on,start,I,R}
}
attach('2023_12',{
 help:'定值电阻按原卷连接。原题两次读数反推得到电源为 30 V。拖动盐水电阻可比较两次读数，毫安表测量的是 600 Ω 所在支路。',
 marks:[[100,'原题结果']],
 draw(d,t,v,i){
  const {txt,tag,line,rect,ball,path,arrow,guide}=d,j=row4(),{on,start,I,R}=brine4(j,cueNow.f,v);
  const col=start?B:M,connect=j!==0||cueNow.f>.44;
  tag(j===1?'R₄ 接 R₃ 的右端':!start?'顺着导线寻找并联节点':j<4?'并联分流  ·  I₄ = 3 I表':j===4?'S₂ 断开 → 闭合':'两种接法共用同一电源',300,34,W,18);
  path([[112,332],[59,332],[59,117],[122,117]],W,2.3);
  rect(104,104,119,65,blueFill,B,2);rect(107,136,113,30,'#6de7ff38');
  for(let x of [122,204])line(x,117,x,152,A,6);
  txt('盐水',162,86,B,17);txt(v+' Ω',162,195,A,18);
  path([[204,117],[268,117],[268,87],[509,87]],W,2);
  path([[268,117],[268,194],[509,194],[509,332],[404,332]],W,2);
  if(connect)line(509,87,509,194,A,3.1);else line(509,87,533,137,A,2.5);
  meter4(d,318,194,'mA',B,21);resistor4(d,420,194,'R₃  600 Ω',B);
  resistor4(d,420,87,'R₄  200 Ω',C,false,29);ball(268,117,5,W);
  if(j===1){mark4(d,509,194,A);txt('右端',535,166,A,16)}
  if(start&&guide){
   arrow(274,194,295,194,B,2.4);arrow(298,87,354,87,C,2.4);
   txt((I/4).toFixed(1)+' mA',318,236,B,17);
   txt((.75*I).toFixed(1)+' mA',326,62,C,16);
   arrow(509,218,509,296,A,3.1);txt(I.toFixed(1)+' mA',461,252,A,18)
  }
  power4(d,118,332,'E');line(124,332,153,332,W,2);switch4(d,153,332,start,'S₁');
  line(208,332,227,332,W,2);
  path([[227,332],[227,295],[404,295],[404,379],[281,379]],W,2);
  line(227,332,227,379,W,2);
  switch4(d,227,379,on,'S₂',B,54);resistor4(d,339,295,'R₂  500 Ω',A);
  resistor4(d,339,379,'R₁  500 Ω',on?A:M);
  tag(!start?'接线时先断开 S₁':j<=3?'I总 = I表 + 3 I表':j===4?'左侧等效电阻   '+R+' Ω':j===5?'右侧等效电阻   150 Ω':'I₁ (Rₓ + 650) = I₂ (Rₓ + 400)',300,444,A,18);
  return start?'S₂ '+(on?'闭合':'断开')+'   ·   毫安表 '+(I/4).toFixed(1)+' mA':'R₃ 与毫安表串联后再与 R₄ 并联'
 }
});
charts4('2023_12',[['总电流 / mA',rowProgress4('2023_12',(j,f,t,v)=>brine4(j,f,v).I),true],['断开时的表示数 / mA',x=>7500/(x+650)],['闭合时的表示数 / mA',x=>7500/(x+400)]]);

follow4('2024_1',(j,f,v)=>interval4(j,f,[[0,6.25/v],[6.25/v,25/v],[25/v,1],[0,25/v]]),(d,j,u,v,i,o)=>{
 if(j===1)return 'T = '+fix(1000/v)+' ms   ·   f = '+v+' Hz';
 if(j===2)return '有效值 10 V   ·   有效电流 '+fix(10/o.res,3)+' A'
});
follow4('2024_2',[[0,.22],.22,[.22,.51],[.51,1]],(d,j,u,a)=>{
 if(j===1)return '电荷数守恒   119 − 95 = 24';
 if(j===2)return '质子数为 24   ·   入射核为铬'
},{help:'原题取入射核质量数 54。小球表示核子团，不按真实尺寸或数目绘制。调节质量数只检验两个守恒关系。'});
follow4('2024_3',[0,0,[0,1],1],(d,j,t,v,i,o)=>{
 if(!j)return '波沿 +x 传播  ·  质点仅上下振动';
 if(j===1)return '初始位移 −'+o.amp+' m   ·   λ = 2 m';
 if(j>=2&&d.guide){
  const x=1.5-v,y=239-1080*o.amp*sin(x*PI);
  if(x>=0){d.circle(80+x*110,y,9,C,2);d.line(80+x*110,y,245,y,C,1.8,true)}
  d.txt('回溯到 x = '+fix(x)+' m',397,348,C,16)
 }
});
follow4('2024_4',(j,f,v)=>interval4(j,f,[0,0,[0,.15],[.15,.75],[.75,1.18]])/v,(d,j,u,v)=>{
 const z=turn*v*u;
 if(j<2)return '两半面积相同  ·  净磁通量为 0';
 if(j===2)return '磁通变化量的大小为 2BL |Δx|';
 if(j===4){if(d.guide&&cos(z)>.05){d.arrow(235,119,326,119,A,4);d.arrow(363,353,274,353,A,4)}
 return cos(z)>.005?'磁场下移  ·  感应电流顺时针':'瞬时电流为零'}
});
range4('2024_5','角速度',1,9,.001,6,'rad/s');
attach('2024_5',{
 marks:[[sqrt(50)+.0001,'锁止临界'],[6,'转动示例']],
 help:'用 k/m = 100 s⁻² 举例。临界条件是插销半径达到管长 ℓ。锁止段停在刚触及的一刻。绳速取决于卷轴半径 r，v = ωr。',
 draw(d,t,v,i,o){
  const {circle,line,txt,tag,path,arrow,ball,guide}=d,j=row4(),u=pct4(.02,.83);
  const locked=v>=sqrt(50),limit=(sqrt(50)-6)/1.072;
  const a1=min(j===1?u:1,limit);
  const angle=manual?(locked?0:v*t):j===0?4.2*u:4.2+.42*a1*(6+.536*a1);
  const a=angle-.3,pt=(r,y=0)=>[300+r*cos(a)-y*sin(a),233+r*sin(a)+y*cos(a)];
  const r=min(122,61/(1-v*v/100));
  circle(300,233,160,W,3,blueFill);circle(300,233,132,B,2);
  for(let k=0;k<16;k++){
   const b=k*PI/8;line(300+133*cos(b),233+133*sin(b),300+149*cos(b),233+149*sin(b),B,10)
  }
  if(guide)circle(300,233,61,faint,1.6,'transparent',true);
  for(const k of [-16,16])line(...pt(0,k),...pt(126,k),B,2.5);
  path(series(28,u=>pt(u*r,8*sin(14*PI*u))),A,3);
  ball(300,233,7,W);ball(...pt(r),11,locked?C:A);
  if(guide){
   arrow(...pt(r-10,-23),...pt(12,-23),A,2.4);
   txt('O',...pt(-21),W,18);
   if(j===0){line(300,233,300,73,M,1.6,true);txt('r',284,151,W,17);txt('ℓ',...pt(66,34),B,20)}
  }
  line(300,73,549,73,A,3);
  if(!locked){arrow(470,73,535,73,A);txt('v',503,44,A,19)}
  else txt('临界位置',500,48,C,17);
  tag(locked?'触及端盖 · 停转':'转动中',300,432,locked?C:B);
  txt(j<2?'k/m = 100 s⁻²':'vₘ = r √(k/2m)',116,50,M,17);
  return (locked?'临界角速度 7.07':'示例 ω = '+fix(v,2))+' rad/s  ·  插销半径 '+fix(r/122,3)+' ℓ'
 }
});
function rainbow24(j,f,v){return v}
const dual24=original4('2024_6');
attach('2024_6',{
 marks:[[54,'全反射示例'],[65,'仅红光透出'],[80,'两色透出']],
 help:'以红光折射率 1.32、绿光 1.39 为例，默认从均全反射开始，末步增大入射角。拖动光源单独比较两种颜色的临界条件。',
 draw(d,t,v,i,o){
  const a=rainbow24(row4(),cueNow.f,v),u=interval4(row4(),cueNow.f,[[0,.29],[.29,.55],[.55,1],1]);
  const text=dual24(d,u,a,i,o);d.tag('侧面入射角 '+fix(a,1)+'°',295,38,W,18);
  return text
 },
 anchors(d,t,v){const a=rainbow24(row4(),cueNow.f,v)*deg;d.handle(161-106*cos(a),280+106*sin(a),'拖动光源',(x,y)=>setV(atan2(max(y-280,0),max(161-x,1))/deg))}
});
function spring24(j,f,H){
 const T=sqrt(.2*H),V=10*T,S=T+(PI-Math.atan(.6*V))/6,hit=T/(2*S),peak=(T+Math.atan(10/(6*V))/6)/(2*S);
 return interval4(j,f,[0,[0,hit],[hit,.5],[hit,peak]])
}
const compress24=original4('2024_7');
attach('2024_7',{
 help:'原点在释放位置，向下为正。取 k/m = 36 s⁻² 演示。前两行看位移随时间变化，后面切到合力与位移关系。合力为零处速率最大。',
 draw(d,t,v,i,o){
  const j=row4(),s=spring24(j,cueNow.f,v);
  if(i===0)return compress24(d,s,v,i,o);
  const g=10,V=sqrt(20*v),w=6,H=g/36,T=V/g,S=T+(PI-Math.atan(.6*V))/6,z=2*S*s-T;
  const X=H*(1-cos(w*z))+V/w*sin(w*z),y=208+108*X,limit=H+hypot(H,V/w),F=g-36*X;
  const {txt,line,arrow,path,rect,guide,tag,ball}=d;
  tag(i===1?'接触后弹力与压缩量成正比':'合力为零时速度最大',300,32,W,18);
  line(54,404,246,404,W,4);path(series(111,u=>[150+22*sin(22*PI*u),404-(404-y)*u]),B,3);
  rect(110,y-38,80,38,goldFill,A,3);
  if(guide){line(46,208,252,208,faint,1.6,true);line(46,208+108*H,252,208+108*H,B,1.5,true)}
  if(abs(F)>.001)arrow(93,y-19,93,y-19+F*3.2,C,3);
  const px=x=>294+247*x/(v+limit),py=a=>181-6.3*a;
  axis4(d,294,181,267,106,'y','F');line(294,181,294,397,W,1.8);
  path([[294,py(10)],[px(v),py(10)],[px(v+limit),py(10-36*limit)]],B,3);
  txt('mg',268,py(10),A,17);txt('H',px(v),205,M,17);
  if(guide){line(px(v),py(10),px(v),181,M,1.5,true);d.circle(px(v+H),181,11,A,1.8)}
  ball(px(v+X),py(F),7,A);
  tag(j===2?'F = mg − k(y − H)':'y = H + mg/k',300,444,A,18);
  return '压缩量 '+fix(X,3)+' m   ·   加速度 '+fix(F,2)+' m/s²'
 }
});
// The rod tip and an image charge below the plane form a 2-D electrostatic model.
// The field-line arcs and the equipotentials intersect at right angles.
attach('2024_8',{
 help:'用接地平面上方的二维负线电荷近似棒端。实线与虚线正交。选择不同电荷量，始终比较给定路径 M 到 N 的电场力做功，正电荷需外力移送。',
 draw(d,t,v,i){
  const {line,rect,txt,path,arrow,circle,tag,ball,guide}=d,j=row4(),x0=300,y0=374,h=96;
  const lineAt=(D,s)=>{const a=(h*h-D*D)/(2*D),R=hypot(a,h);return [x0+a+R*cos(s),y0-R*sin(s)]};
  const p=lineAt(181,1.82),b=lineAt(181,2.79),pc=[x0+21,y0-136.20745+sqrt(96.62541**2-21**2)];
  rect(45,106,510,272,blueFill,B,1.8);
  for(const dir of [-1,1])for(const D of [23,51,87,129,181,232]){
   const a=(h*h-D*D)/(2*D),th=atan2(h,-a),at=u=>{const [x,y]=lineAt(D,mix(PI,th,u));return [x0+dir*(x-x0),y]};
   const col=dir===1&&D===181?A:B;
   path(series(65,at),col,col===A?2.7:1.5);
   if(guide)arrow(...at(.29),...at(.4),col,2.1)
  }
  for(const R of [32,62,96.62541,147,213,505]){
   const K=hypot(R,h);
   let pts=[];for(let z=0;z<=240;z++){
    const x=x0+R*cos(turn*z/240),y=y0-K+R*sin(turn*z/240);
    if(y>104&&x>45&&x<555)pts.push([x,y]);
    else{if(pts.length>1)path(pts,abs(R-96.62541)<.001?A:M,1.5,true);pts=[]}
   }
   if(pts.length>1)path(pts,abs(R-96.62541)<.001?A:M,1.5,true)
  }
  line(54,y0,546,y0,A,6);line(300,77,300,278,C,10);
  txt('金属棒  −',365,81,C,19);txt('圆盘  +',481,402,A,17);
  for(const [pos,s,x,y] of [[p,'M',-16,-18],[b,'N',-22,-8],[pc,'P',19,-16]]){ball(...pos,5,W);txt(s,pos[0]+x,pos[1]+y,W,18)}
  if(j===1&&guide)arrow(...lineAt(181,2.49),...lineAt(181,2.29),A,3.3);
  if(j===2){circle(...pc,15,A,2);circle(...b,15,M,2)}
  if(j>=3){
   const a=j===3?mix(1.82,2.79,pct4(.03,.79)):2.79,[x,y]=lineAt(181,a);
   ball(x,y,10,v<0?C:v>0?A:W);
   if(guide&&v)arrow(x,y,x+19*v*sin(a),y+19*v*cos(a),W,3.1)
  }
  tag(['实线为电场线  ·  虚线为等势线','沿 N 到 M，电势降低','P 附近实线更密  ·  Eₚ > Eₙ','W = q (φₘ − φₙ)','ΔEₚ = −W'][j],300,32,W,18);
  tag('φₘ = φₚ < φₙ',300,445,A,19);
  return j<3?'电场从正极圆盘指向负极金属棒':'M → N  ·  电场力'+(v<0?'做正功':v?'做负功':'不做功')
 }
});
follow4('2024_9',[[.17,.45],[.05,.24],[.24,.3359],[.336,.47],[.336,.59]],(d,j,u,v)=>{
 if(j===1)return '重力加速度 g′ = 4 m/s²';
 if(j===4)return '分离瞬间 v = 60 m/s   ·   P重 = 240 kW'
});
function chase24(j,f,mu){
 const h=j===3?.12:.8,H=1,ta=sqrt(.8*h),tb=sqrt(.8*H),va=5*ta,vb=5*tb,a=10*mu;
 const endA=ta+va/a,endB=tb+vb/a;
 const x=(s,T,V,A)=>s<T?(1.25*s*s-A)*sqrt(3):V*min(s-T,V/a)-.5*a*min(s-T,V/a)**2;
 const xa=t=>x(t,ta,va,h),xb=t=>x(t,tb,vb,H);
 let lo=tb,hi=endB;
 for(let m=0;m<38;m++){const r=(hi+lo)/2;if(xb(r)>=xa(r))hi=r;else lo=r}
 const hit=hi,stopped=hit>=endA;
 const time=interval4(j,f,[[0,ta],[ta,hit],[hit-.18,hit+.23],[0,hit+.065],[hit,endB]]);
 const X=xa(time),Y=xb(time),x1=max(X,Y),x2=min(X,Y);
 return {h,H,ta,tb,hit,stopped,time,x1,x2,endA,endB,dist:xa(hit)}
}
attach('2024_10',{
 help:'取斜角 30°、g = 10 m/s²、H乙 = 1 m。默认 H甲 = 0.8 m。讨论 C 时换到 H甲 = 0.12 m，展示甲先停下的反例。两个小球视为质点，等质量弹性正碰交换速度。',
 draw(d,t,v,i){
  const {line,txt,tag,arrow,ball,path,guide}=d,j=row4(),q=chase24(j,cueNow.f,v);
  const {h,H,hit,stopped,time,x1,x2,ta,tb,endA,dist}=q,k=100,ox=221,y=311,pt=x=>[ox+x*k,y+min(0,k*x/sqrt(3))];
  tag(j===3?'反例  ·  甲先停止再被追上':time<ta?'同加速度下滑':time<hit?'乙追赶甲':'交换速度后减速',300,33,W,18);
  txt('示例  H甲 = '+h+' m   ·   H乙 = 1 m',300,77,M,17);
  path([[35,204],[ox,y],[556,y]],W,3.5);
  for(let x=ox+5;x<=548;x+=13)line(x,y,x-8,y+9,M,1.4);
  const positions=[pt(x1),pt(x2)];
  if(guide){
   line(ox,y,ox,398,M,1.5,true);line(ox+k/v,y,ox+k/v,398,M,1.5,true);
   dimAt(d,ox,373,ox+k/v,373,'H乙 / μ',A,0,19);
   if(j>=1){line(ox+dist*k,194,ox+dist*k,353,faint,1.6,true);txt('碰撞位置',ox+dist*k,170,M,16)}
  }
  for(const [k,[x,z]] of positions.entries()){
   const c=k?B:A;ball(x,z-8,8,c);txt(k?'乙':'甲',x+(k?-14:11),z-(k?50:32),c,19)
  }
  if(abs(time-hit)<.017)breakMark4(d,ox+k*dist,y-8);
  txt('O',ox-15,y+24,W,18);
  tag(j===3?'甲停下 '+fix(endA)+' s  ·  碰撞 '+fix(hit)+' s':'甲最终停止处距 O 点 '+fix(1/v)+' m',300,445,A,18);
  return j===3?(time<hit?(time<endA?'甲先滑下':'甲停止，等待乙'):'碰后乙立即停止'):'t = '+fix(time)+' s   ·   '+(time<hit?'碰撞前':'碰撞后')
 }
});
charts4('2024_10',[['甲停止位置 / m',x=>1/x],['甲的横坐标 / m',rowProgress4('2024_10',(j,f,t,v)=>chase24(j,f,v).x1),true]]);

// With a slowly increasing load, flow is drawn only while B gains gas.
// B's capacity is unspecified. Its illustrative size affects only piston travel.
function valve4(j,f,v){
 const T=300+(v-300)*(j===0?pct4(.1,.73,f):j===4?pct4(.68,.96,f):1),b=T/300;
 // At 270 K, 10 kg only reaches the threshold. Cross it while the teacher
 // describes the flow, and keep adding sand until B reaches atmospheric pressure.
 const threshold=110-1000*(1-b),remaining=110-threshold;
 const m=v===300||j<=5?0:j===6?threshold*pct4(.06,.58,f)+remaining*.5*pct4(.58,1,f):
  j===7?110-remaining*.5*(1-pct4(0,.65,f)):110;
 const pa=1+m/1000,pb=max(b,pa-.11);
 return {T,m,pa,pb,height:(b-.5*(pb-b))/pa,flow:m<110&&pa-.11>b+1e-6}
}
attach('2024_13',{
 help:'等压冷却 A，等容冷却 B，压差大于 11 kPa 时才向 B 输气。缓慢加砂按准静态过程展示，气缸 B 容积仅为画图取 0.020 m³。初温 300 K 已为大气压时，无须加砂。',
 draw(d,t,v,i){
  const {line,path,arrow,txt,rect,circle,tag,ball,guide}=d,j=row4(),q=valve4(j,cueNow.f,v);
  const {T,m,pa,pb,height,flow}=q,top=360-202*height;
  tag(i===0?'先检验阀门  ·  B 体积不变':i===1?'A 与大气平衡  ·  等压降温':flow?'缓慢加砂  ·  A 向 B 补气':m===110?'停止加砂  ·  阀门关闭':'压差未超过阈值  ·  阀门关闭',300,34,W,18);
  rect(63,top,196,360-top,blueFill,B,1);rect(364,211,163,149,goldFill,A,2.6);
  path([[63,88],[63,360],[259,360],[259,88]],W,3);
  rect(63,top-12,196,12,'#9db5d1',W,2);
  for(let n=0;n<Math.round(m/2.7);n++)ball(76+13*(n%14),top-19-11*Math.floor(n/14),4.6,A);
  if(guide){
   line(45,158,276,158,M,1.6,true);
   arrow(160,63,160,108,M,2.4);txt('p₀',199,83,M,18);
   if(!i||i===1)txt('轻活塞',223,122,W,16)
  }
  line(259,312,364,312,M,6);circle(311,312,17,flow?A:C,2,darkFill);
  if(flow){
   arrow(279,312,346,312,A,3);
   ball(268+87*((cueNow.f*5)%1),312,4,B)
  }else line(301,302,321,322,C,4);
  txt('A',160,237,B,22);txt('B',445,247,A,22);
  txt(fix(pa*100,1)+' kPa',160,282,W,20);txt(fix(pb*100,1)+' kPa',445,282,W,20);
  txt('T = '+fix(T,1)+' K',440,110,B,18);
  txt('Δp = '+fix((pa-pb)*100,1)+' kPa',440,151,A,18);
  if(i===1)txt('V = '+fix(.04*height,4)+' m³',160,324,M,17);
  tag(i<2?'开阀条件  pₐ − pᵦ > 11 kPa':'已加铁砂 '+fix(m,1)+' kg',300,428,A,19);
  return i<2?'温度 '+fix(T,1)+' K  ·  压差 '+fix((pa-pb)*100,1)+' kPa':'B 内压强 '+fix(100*pb,1)+' kPa  ·  加砂 '+fix(m,1)+' kg'
 }
});
charts4('2024_13',[['B 压强 / kPa',rowProgress4('2024_13',(j,f,t,v)=>valve4(j,f,v).pb*100),true],['冷却后 A 的体积 / m³',v=>.04*v/300]]);
// Area and first moment of an asymmetric triangular force pulse.
// The peak time (not specified in the question) affects compression only.
function pulse4(z,F){
 const rise=.058,end=.1,t=clamp(z,0,end);
 const m=F/rise,n=F/(end-rise),a=max(t-rise,0);
 const force=m*t-(m+n)*a,impulse=(m*t*t-(m+n)*a*a)/2;
 const velocity=-8-10*t+impulse/30;
 const height=-8*t-5*t*t+(m*t**3-(m+n)*a**3)/180;
 return {force:max(0,force),impulse,velocity,height}
}
function hit4(j,f,F){
 const end=pulse4(.1,F),V=end.velocity;
 const pre=j===5?-.8*(1-pct4(.22,.64,f)):0;
 let tm=j<3?0:j===3?.1*pct4(.3,.75,f):j===4?.1:j===5?pre:j===6?.1*pct4(.39,.694,f):j===7?.1:.1+V/10*pct4(.03,.54,f);
 let u=tm-.1,p=pulse4(tm,F);
 return {...p,tm,V,H:V**2/20,height:tm<0?3.2-5*(.8+tm)**2:tm>.1?end.height+V*u-5*u*u:p.height,velocity:tm<0?-10*(.8+tm):tm>.1?V-u*10:p.velocity}
}
attach('2024_14',{
 force:true,marks:[[6600,'题设峰值']],params:{brake:param('刹车加速度大小 a',2,8,.5,6,'m/s²'),arm:param('压力与重力比 Fₙ / mg',.2,1.2,.1,.5)},
 help:'第一问示例取 g = 10 m/s²，调节刹车加速度和压力比可检查斜面角。第二问依图示意峰值时刻为 0.058 s，三角形面积与峰值的具体时刻无关。上升高度相对脱离气囊的位置计算。',
 draw(d,t,F,i,o){
  const {line,path,poly,arrow,txt,tag,ball,rect,guide,circle}=d,j=row4();
  if(j<3){
   const theta=atan2(o.brake,10*(1+o.arm)),x=265,y=243,rr=33;
   const foot=[x+rr*sin(theta),y+rr*cos(theta)],ramp=u=>[foot[0]+u*cos(theta),foot[1]-u*sin(theta)];
   tag('安全带锁止  ·  以地面为参考系',300,31,W,18);
   poly([ramp(-116),ramp(156),[ramp(156)[0],380],[ramp(-116)[0],380]],blueFill,B,2);
   line(74,396,513,396,W,2);
   line(90,y-rr,373,y-rr,M,5);ball(90,y-rr,7,M);txt('敏感臂',131,188,M,17);
   circle(373,155,52,W,3,blueFill);circle(373,155,25,M,2);
   for(let n=0;n<12;n++){const a=turn*n/12;line(373+51*cos(a),155+51*sin(a),373+58*cos(a),155+58*sin(a),W,4)}
   ball(x,y,rr,A);
   if(guide){
    line(...ramp(-116),ramp(-116)[0]+100,ramp(-116)[1],M,1.4,true);
    d.arc(...ramp(-116),46,-theta,0,A,1.8);
    txt('θ',ramp(-116)[0]+70,ramp(-116)[1]-9,A,19)
   }
   if(flags.force){
    const G=57,L=G*(1+o.arm),P=L*tan(theta);
    arrow(x,y,x-P,y-L,support8,3.2);txt('N',x-P-18,y-L-12,support8,18);
    arrow(x-13,y,x-13,y+G,C,3);txt('mg',x-9,y+G+20,C,18);
    arrow(x+13,y,x+13,y+G*o.arm,A,3);txt('Fₙ',x+44,y+G*o.arm+10,A,18);
    if(j>=1&&guide)path([[x,y],[x,y-L],[x-P,y-L]],faint,1.8,true)
   }
   arrow(234,87,114,87,A,2.8);txt('加速度 a',172,64,A,17);
   txt('示例',482,259,M,17);txt('θ = '+fix(theta/deg,1)+'°',475,296,B,18);
   tag(['斜面支持力垂直于斜面','N cos θ = mg + Fₙ','tan θ = ma / (mg + Fₙ)'][j],300,444,A,18);
   return '示例  a = '+o.brake+' m/s²  ·  Fₙ / mg = '+o.arm
  }
  const a=hit4(j,cueNow.f,F),u=clamp(a.tm/.1,0,1),X=t=>255+261*t,Y=x=>336-x*.033;
  const y=283-61*a.height,end=283-61*pulse4(.1,F).height,x=128;
  tag(j<5?'F–t 图线面积  ·  向上为正':j===5?'先求刚接触时的落速':j===6?'接触期间计入重力冲量':j===7?'分离瞬间  ·  速度反向':'从分离位置量上升高度',300,34,W,18);
  rect(49,366,158,16,blueFill,W,2);
  const air=a.tm>.1?end+12:Math.max(296,y+12);
  poly([[55,366],[61,air+23],[88,air+4],[x,air],[170,air+4],[196,air+23],[201,366]],blueFill,B,2.4);
  if(j===5&&guide)dimAt(d,67,283-61*3.2,67,283,'H',M,-20,0);
  if(j===8&&guide){
   line(69,end,204,end,A,1.4,true);line(69,end-61*a.H,204,end-61*a.H,A,1.4,true);
   txt('Δh = '+fix(a.H,3)+' m',127,197,A,17)
  }
  if(guide&&abs(a.velocity)>.01){arrow(x,y,x,y-9*a.velocity,B,3);txt('v',x+17,y-9*a.velocity-7,B,16)}
  if(flags.force&&a.tm>0&&a.tm<=.1&&a.force>5)arrow(x-19,y,x-19,y-.015*a.force,C,2.5);
  ball(x,y,12,A);
  axis4(d,255,336,289,238,'t / s','F / N');
  poly([[255,336],...(u>.58?[[X(.58),Y(F)]]:[]),[X(u),Y(a.force)],[X(u),336]],goldFill,A,1.2);
  path([[255,336],[X(.58),Y(F)],[516,336]],B,2.7);
  txt(F+'',X(.58),Y(F)-21,B,18);txt('0.1',506,360,W,16);
  ball(X(u),Y(a.force),6,A);txt('0',247,356,M,16);
  tag(j<5?'气囊冲量 '+fix(a.impulse,1)+' N·s ↑':j===5?'v₀ = −√(2gH)':j===6?'重力冲量 −30 N·s':j===7?'离开速度 '+fix(a.V)+' m/s ↑':'h = v² / (2g) = '+fix(a.H,3)+' m',300,436,A,18);
  return 't = '+fix(a.tm,3)+' s  ·  v = '+fix(a.velocity,2)+' m/s'
 }
});
charts4('2024_14',[['气囊冲量 / (N·s)',v=>.05*v],['反弹高度 / m',v=>(v*.05/30-9)**2/20]]);

function paperDots4(a){
 // Recorded tape spacings in cm, drawn right to left like the paper.
 const ds=abs(a-2.86)<1e-5?[2.01,4.88,7.72,10.59,13.43,16.29]:series(5,u=>.57+a*(5*u+.5));
 const x=[0];for(const r of ds)x.push(x.at(-1)+r);return {ds,x}
}
function tapeClock4(j,f){return j===0?0:j===1||j===2?pct4(.06,.79,f):1}
function tapePosition4(j,f,a){
 const {ds,x}=paperDots4(a),u=6*tapeClock4(j,f),s=min(5,Math.floor(u)),z=u-s;
 return x[s]+ds[s]*z-.5*a*z*(1-z)
}
charts4('2024_11',[['纸带位移 / cm',rowProgress4('2024_11',(j,f,t,v)=>tapePosition4(j,f,v)),true],
 ['两段位移差 / cm',v=>{const {x}=paperDots4(v);return x[6]-2*x[3]}]]);
function vernier4(d,go){
 const {line,txt,tag,arrow,rect,guide}=d,Y=218,X=72,P=38;
 tag4(d,'50 分度游标卡尺  ·  局部放大',go?'41 mm + 4 × 0.02 mm = 4.108 cm':'零线在 41 mm 和 42 mm 之间');
 rect(40,106,520,112,blueFill,B,2);rect(40,Y,520,109,'#7865c422',M,2);
 const zero=X+P*2.08,aligned=X+P*6;
 for(let j=0;j<=12;j++){
  let x=X+P*j,heavy=!(j===0||(j+4)%5);
  line(x,Y,x,Y-(heavy?54:29),j===6&&go?A:W,2.1);
  if(heavy)txt(''+(j+39),x,143,W,17)
 }
 for(let k=0;k<=10;k++){
  const x=zero+P*k*.98;
  line(x,Y,x,Y+(k%5===0?51:29),k===(go?4:0)?A:W,2.1);
  if(k%5===0)txt(''+k,x,288,W,18)
 }
 if(guide){const x=go?aligned:zero;line(x,Y-44,x,Y+42,A,3.5);arrow(x+23,355,x,275,A,2.3);txt(go?'第 4 格对齐':'游标零线',x+37,380,A,19)}
 txt('mm',529,126,M,16);
 return go?'读数 41.08 mm   ·   4.108 cm':'主尺 41 mm  ·  精度 0.02 mm'
}
function doubleSlit4(d){
 const {line,txt,tag,arrow,rect,ball,path,guide,glow}=d,f=pct4(.08,.79),ready=f>.45;
 tag4(d,ready?'转动单缝  ·  与双缝平行':'调节光源  ·  沿遮光筒轴线入射',ready?'亮暗相间的干涉条纹':'光屏被照亮后再换测量头');
 const X=62,Y=238+63*(1-sat3(f/.4));ball(X,Y,18,A);txt('光源',X,338,A,17);
 line(97,125,518,125,M,4);line(97,351,518,351,M,4);
 if(guide)line(49,238,557,238,M,1.4,true);
 if(!ready){
  const yy=238+(Y-238)*2;
  path([[X,Y],[515,yy]],A,4);line(515,115,515,369,W,6);ball(515,min(348,yy),12,A);
  txt('光屏',515,392,W,18);
  if(Y>241)arrow(60,215,60,154,B,2.3)
 }else{
  glow([[X,Y],[192,238],[285,213]],A,2);glow([[192,238],[285,263]],A,2);
  for(const [x,a,b] of [[192,125,233],[192,243,351],[285,125,208],[285,218,258],[285,268,351]])line(x,a,x,b,B,5);
  for(const y of [213,263])for(let j=1;j<=8;j++){
   const r=j*21;
   const start=max(-1,(125-y)/r),end=min(1,(351-y)/r);
   path(series(34,u=>{const a=mix(asin(start),asin(end),u);return [285+r*cos(a),y+r*sin(a)]}),faint,1.4)
  }
  for(let k=-53;k<=53;k++){const lum=.49+.46*sat3((f-.45)/.55)*cos(k*.4);rect(471,236+2*k,68,2.3,'rgba(255,209,95,'+lum+')',null,0)}
  txt('单缝',192,384,B,17);txt('双缝',285,384,B,17);txt('测量头',505,384,W,17)
 }
 return ready?'两缝平行后条纹清晰':'调整光源位置'
}
attach('2024_11',{
 marks:[[2.86,'原题加速度']],
 help:'纸带按原卷从右向左打点，标出的是计数点，数字来自图乙。修改加速度后改用理想等加速度模型。卡尺局部按主尺 1 mm、游标 0.98 mm 的实际比例绘制。双缝部分示意调节顺序。',
 draw(d,t,a,i){
  const {line,rect,arrow,txt,ball,tag,path,circle,guide}=d,j=row4(),f=pct4(.06,.79);
  if(i===2)return vernier4(d,j===5);if(i===3)return doubleSlit4(d);
  if(!j){
   const ang=-.13,s=sin(ang),c=cos(ang),x=452-f*286,y=308+tan(ang)*(x-68),pt=(u,w)=>[x+u*c-w*s,y+u*s+w*c];
   tag4(d,'右端垫高  ·  沿板方向看受力','平衡阻力时  mg sin θ = f');
   line(66,308,540,308+474*tan(ang),W,5);line(66,325,540,325,M,3);
   d.poly([[472,325],[536,325],[536,248]],blueFill,B,2);
   d.poly([pt(-49,-58),pt(49,-58),pt(49,-22),pt(-49,-22)],goldFill,A,2.4);
   for(let z of [-29,29])circle(...pt(z,-11),11,B,2,darkFill);
   const [u,v]=pt(0,-40);
   if(guide){arrow(u,v,...pt(-94,-40),A,2.6);arrow(u,v,...pt(94,-40),B,2.6);txt('mg sin θ',u-94,v-22,A,17);txt('f',u+97,v-32,B,17)}
   txt('不挂砝码，轻推小车检验是否匀速',300,106,W,18);return '沿斜面匀速运动  ·  合力为零'
  }
  const {x,ds}=paperDots4(a),X=u=>535-465*u/x[6],lim=j===1?f*30:30;
  tag(j===1?'50 Hz  ·  每隔 5 个周期取一点':changed4(a,2.86)?'改变加速度  ·  理想纸带':'图乙  ·  从右向左读纸带',300,34,W,18);
  rect(43,185,515,53,blueFill,B,2);
  if(j===2){
   const z=X(tapePosition4(j,cueNow.f,a)),sep=X(x[3]);
   rect(max(z,sep),186,535-max(z,sep),51,goldFill,null,0);
   if(z<sep)rect(z,186,sep-z,51,'#60dfff38',null,0);
   line(z,177,z,248,f<.5?A:B,2)
  }
  for(let k=0;k<=30;k++){
   let s=min(5,Math.floor(k/5)),u=k/5-s,z=x[s]+ds[s]*u-.5*a*u*(1-u);
   if(k<=lim&&((j===1)||!(k%5)))ball(X(z),212,k%5?2.1:4.8,k%5?W:A)
  }
  for(let k=0;k<=6;k++)line(X(x[k]),177,X(x[k]),249,faint,1.5,true);
  if(j===1){
   arrow(532,126,75,126,B,2.7);txt('运动方向',300,96,B,17);
   scale4(d,156,302,286,5);for(let k=0;k<=5;k++)ball(156+286*k/5,302,k%5?3.2:6,k%5?W:A);
   txt('一个间隔中有 4 个未画出的点',300,364,M,18);tag('Δt = 5 / 50 s = 0.10 s',300,445,A,18)
  }else{
   for(const [k,z]of ds.entries()){
    const xx=(X(x[k])+X(x[k+1]))/2,yy=149-34*(k%2),shift=k===0?17:k===1?-13:0;
    txt(z.toFixed(2),xx+shift,yy,W,16);line(xx+shift,yy+14,xx,185,M,1.3)
   }
   txt('单位  cm',104,80,M,16);
   dimAt(d,70,273,X(x[3]),273,'后 0.3 s',B,0,27);
   dimAt(d,X(x[3]),273,535,273,'前 0.3 s',A,0,27);
   txt('x₂ = '+(x[6]-x[3]).toFixed(2)+' cm',214,352,B,18);txt('x₁ = '+x[3].toFixed(2)+' cm',452,352,A,18);
   tag(j===2?'每段 3 个间隔  ·  均为 0.30 s':'a = (x₂ − x₁) / (0.3 s)² = '+fix((x[6]-2*x[3])/9)+' m/s²',300,439,A,19)
  }
  return j===1?'每个打点周期为 0.02 s':'两段位移差 '+(x[6]-2*x[3]).toFixed(2)+' cm'
 }
});
const panel4=mdAt('2024_12').draw;
attach('2024_12',{
 anchors(d,t,v,i){if(i===3)d.handle(300+221*sin(v*deg),302-221*cos(v*deg),'拖动光源改变方向',(x,y)=>setV(atan2(x-300,max(302-y,1))/deg),25,false)},
 help:'前两项按原实验接线与读表。追光测试为另一工况，两侧电压变化用对称函数示意，光源在左，逆时针转；光源在右，顺时针转；正对时两表相等。',
 draw(d,t,v,i,o){
  const {txt,tag,path,line,arrow,ball,rect}=d,j=row4(),f=pct4(.08,.73);
  if(i===3){
   tag(j===5?'追光测试  ·  比较两侧电压':'两侧光照相同后停止',300,29,W,18);
   return panel4(d,.86*(j===5?.32*f:.32+.68*f),v,i,o)
  }
  if(j===3){tag('V₁  ·  读取 3 V 量程',300,31,W,19);return dial4(d,1.6,3,'V')}
  const on=j===4,u=j<2?172:j===2?172+144*f:121;
  tag(j===0?'光敏电阻串联  ·  电表分别并联':j===1?'跨接电源  ·  从滑片取电':j===2?'先把滑片移到 b 端':'光照测试  ·  两电阻中电流相同',300,29,W,18);
  path([[70,196],[70,93],[204,93],[204,362],[167,362]],W,2);
  line(70,208,70,362,W,2);line(70,362,112,362,W,2);
  switch4(d,112,362,on,'S');line(49,196,91,196,W,3);line(60,208,80,208,W,3);
  txt('3 V',65,163,M,17);txt('+',103,190,A,17);
  rect(191,109,26,207,darkFill,B,2.3);
  txt('a',169,109,M,17);txt('b',169,316,M,17);txt('R',163,212,M,17);
  path([[217,u],[279,u],[279,95],[490,95],[490,362],[204,362]],W,2.4);
  arrow(247,u,217,u,A,2.4);txt('P',242,u+24,A,16);
  line(332,95,332,362,W,2.4);line(332,228,490,228,W,2.4);
  for(let k=0;k<2;k++){
   const y=161+k*137,c=k===0?B:A;meter4(d,332,y,k===0?'V₁':'V₂',c);
   txt('+',303,y-34,c,17);resistor4(d,490,y,k===0?'Rɢ₁':'Rɢ₂',c,true,52);
   for(let n=0;n<2;n++)arrow(439+17*n,y-45,473,y-11+16*n,c,1.8);
   if(on)txt(k===0?'1.60 V':'1.17 V',398,y+26,c,16);
   for(const z of [332,490])ball(z,228,4,A)
  }
  if(j===2)line(204,316,204,361,A,4);
  tag(on?'U₁ > U₂   ⇒   Rɢ₁ > Rɢ₂':j===2?'滑片在 b 端时，初始分压为零':'两表正端都接高电势一侧',300,441,A,18);
  return on?'第 1 侧光照较弱，阻值较大':'开关断开  ·  检查分压接线'
 }
});

const sonar25=original4('2025_1');
function response25(r,z=.13){return 1/sqrt((1-r*r)**2+4*z*z*r*r)}
attach('2025_1',{
 help:'前两段只改变驱动力频率。共振曲线以轻阻尼系统为例，逐点展示稳态响应。最后一段切换到移动声源和静止接收器；以声速 340 m/s 演示直接接收的频率，测速仪反射回波还会有第二次频移。',
 params:{...config['2025_1'].params,drive:param('驱动频率与固有频率之比',.45,1.65,.05,1)},
 draw(d,t,v,i,o){
  const {line,rect,txt,arrow,tag,ball,path,guide}=d,j=row4(),f=pct4(.05,.79);
  if(i===2)return sonar25(d,t,v,i,o);
  const r=manual?o.drive:j===0?.55:j===1?.55+f*.84:1.39-.39*f,y=249+25*response25(r)*cos(turn*cueNow.f*4);
  tag(['固有频率取决于系统本身','驱动力频率改变  ·  观察不同稳态','接近固有频率时振幅增大'][j],300,31,W,18);
  line(68,99,229,99,W,4);
  path(series(130,u=>[145+14*sin(9*turn*u),mix(99,y-30,u)]),B,2.7);
  rect(107,y-30,76,60,goldFill,A,3);txt('m',145,y,A,20);
  if(guide){line(46,249,246,249,M,1.7,true);arrow(202,y,202,y+42*cos(turn*cueNow.f*4+atan2(.26*r,1-r*r)),C,2.7)}
  axis4(d,293,369,254,242,'f / f₀','稳态振幅');
  const pt=r=>[293+139*r,369-52*response25(r)];
  path(series(172,u=>pt(1.76*u)),B,2.5);ball(...pt(r),7,A);
  if(guide){line(432,369,432,125,M,1.6,true);txt('1',432,395,M,18)}
  tag('f / f₀ = '+fix(r,2)+'  ·  固有频率 f₀ 不变',300,442,A,18);
  return j===2?'比较振幅峰值与固有频率的位置':'稳态振动频率与驱动力频率相同'
 }
});
const grid25=original4('2025_2');
attach('2025_2',{
 help:'光伏电站的输出端已是 400 V 交流电。绕组标记仅表示升压关系，实际匝数比见数字。两根输电线流过大小相等、方向相反的交变电流。',
 draw(d,t,v,i,o){
  const {line,ball,tag,txt,guide}=d,j=row4(),I=1000/v;
  const desc=grid25({...d,guide:false},t,v,i,o);
  if(guide)for(const [y,k] of [[153,1],[309,-1]])for(let a=0;a<4;a++)ball(348+a*46+k*sin(turn*3*t)*83/v,y,4,B);
  tag('升压  400 V → '+v+' kV',300,44,W,18);
  txt('N₂ / N₁ = '+fix(2.5*v),153,404,M,18);
  return ['输出功率 1 000 kW   ·   理想升压','匝数比等于两侧电压比 '+fix(2.5*v),'原边 2 500 A  ·  副边 '+fix(I,1)+' A',desc][j]
 }
});
attach('2025_3',{
 help:'逸出功及光子能量取示例值。降低频率时单个光子能量降低。只减弱光强时单位时间到达的光子减少，能量不变。阈值处电子初动能恰为零。',
 draw(d,t,v,i,o){
  const {txt,tag,rect,arrow,ball,glow,guide}=d,j=row4(),weak=j===3&&cueNow.f>.16;
  for(let k=0;k<=1;k++){
   const x=157+k*286,work=k?4.3:o.work,E=fix(v-work,5);
   rect(x-106,302,212,44,blueFill,A,2.8);
   for(let q=0;q<7;q++)ball(x-84+q*28,324,7,A);
   txt((k?'乙':'甲')+' · W = '+work+' eV',x,380,A,19);
   if(guide){
    arrow(x-91,100,x-3,293,W,1.7);
    if(E>0)arrow(x,293,x+43*sqrt(E),293-87*sqrt(E),B,1.7)
   }
   // Both metals receive the very same pulses. Each event includes absorption and possible emission.
   for(let q=0;q<4;q+=weak?2:1){
    const u=(t*2+q/4)%1;
    if(u<.5){
     const pt=r=>[x-89+178*r+6*sin(16*v*r)*sin(2*PI*r),102+382*r];
     glow(series(18,z=>pt(max(0,u-.13*z))),C,2.4);ball(...pt(u),5,C)
    }else if(E>=0){
     const dist=(u-.5)*sqrt(E);
     ball(x+86*dist,293-174*dist,7,B)
    }
   }
   tag(E<0?'未逸出':E===0?'恰好逸出 · Eₖ = 0':'Eₖ = '+fix(E,2)+' eV',x,430,E<0?C:B,18)
  }
  tag(j===2&&!manual?'降低频率  ·  hν = '+fix(v,2)+' eV':weak?'光强减半  ·  单个光子能量不变':'同频光子   hν = '+fix(v,2)+' eV',300,38,W,18);
  return (weak?'光强减半':'光电效应')+'  ·  '+(v<o.work?'均未发射':v<4.3?'仅甲发射':'甲、乙均发射')
 }
});
follow4('2025_4',(j,f,v)=>{
 const length=219+153*tan(v*deg)-47,hit=length/(length+207);
 return interval4(j,f,[[0,hit],hit,[hit,1],1])
},(d,j,t,v,i,o)=>{if(j===1)return '界面入射角等于棱镜顶角 α = '+fix(v)+'°'});
follow4('2025_5',[[0,.5],[.5,1],[.5,1],1],(d,j,u,v)=>{
 if(j===0)return '半长轴  a = ('+v+' + 7) / 2 = '+fix((v+7)/2)+' AU'
});
function cyclotron25(j,f,U){
 // Speeds in units of sqrt(2 keV / m). 4 keV at injection is an illustrative value.
 const Q=212,R=64,L=3*Q+R*turn,times=[0],segments=[];
 for(let k=0;k<5;k++){
  const u=sqrt(4+k*U),v=sqrt(4+(k+1)*U),a=U/(2*Q),t1=2*Q/(u+v),dt=t1+(L-Q)/v;
  segments.push({u,v,a,t1,dt});times.push(times[k]+dt)
 }
 const time=interval4(j,f,[[0,segments[0].t1+35/segments[0].v],[0,times[1]],[times[1],times[3]],[times[3],times[5]]]);
 const k=min(4,max(0,times.findLastIndex(x=>x<=time))),z=time-times[k],{u,v,a,t1}=segments[k];
 const distance=z<=t1?u*z+a*z*z*.5:Q+(z-t1)*v,energy=U*(k+min(1,distance/Q));
 const pt=(x,y,a)=>[x+R*cos(a),y+R*sin(a)],p=[[194,318],[300,318-Q*sqrt(3)/2],[406,318]];
 const at=s=>{
  if(s<Q)return [406-s,382];
  const segment=Q+R*turn/3,b=min(2,Math.floor((s-Q)/segment)),r=s-Q-b*segment,d=min(turn/3,r/R),a=PI/2+b*turn/3+d;
  const [x,y]=pt(...p[b],a),e=max(0,r-R*turn/3);
  return [x-e*sin(a),y+e*cos(a)]
 };
 return {at,p,L,k,distance,energy,field:sqrt((4+(k+1)*U)/4)}
}
attach('2025_6',{
 help:'演示取单价正离子，初动能 4 keV。直道 PQ 内匀加速，离开 Q 后本圈速率不变。每次通过加速区更新弯道磁场。B₀ 按入射速度与同一半径定义。',
 draw(d,t,U,i){
  const {txt,tag,line,circle,path,ball,arrow,guide}=d,j=row4(),{at,p,L,k,distance,energy,field}=cyclotron25(j,cueNow.f,U);
  tag(['正离子顺时针  ·  弯道磁场向外','仅在 P → Q 段加速','每圈增加 qU','动量变大，磁场同步增强'][j],300,32,W,18);
  for(const [x,y] of p){
   circle(x,y,51,B,1.4,blueFill,true);
   for(let k=0;k<6;k++)ball(x+34*cos(k*PI/3),y+34*sin(k*PI/3),2+field*.99,B)
  }
  const full=series(200,s=>at(s*L));
  path(full,W,13);path(full,'#302641',9);line(406,382,194,382,A,8);arrow(337,382,280,382,W,3);
  if(guide)path(series(75,s=>at(distance*s)),A,2.7);
  const [x,y]=at(distance);ball(x,y,10,A);
  txt('P',406,413,A,17);txt('Q',194,413,A,17);txt('B ⊙',300,135,B,19);txt('加速区',300,419,A,17);
  if(j===0&&distance>212&&guide)arrow(x,y,194,318,C,3.4);
  tag('第 '+(k+1)+' 圈',300,260,W,17);txt('B / B₀ ≈ '+fix(field),300,303,B,17);
  return '示例  ·  累计增能 '+fix(energy)+' keV   ·   本圈 '+(distance<212?'加速中':'速率不变')
 }
});
charts4('2025_6',[['累计增能 / keV',rowProgress4('2025_6',(j,f,t,v)=>cyclotron25(j,f,v).energy),true],['每圈增能 / keV',x=>x]]);
follow4('2025_7',(j,f,e)=>interval4(j,f,[[0,1/(1+e)],[.68/(1+e),1],[0,1],[0,1]]),(d,j,u,e)=>{
 if(j===2&&u>.9999)return '总动量为零  ·  两球同时停下'
},{help:'图中水平箭头为恒力方向。质量比取 3∶2 作图，恢复系数默认 0.50。速度图在碰撞时刻跳变，斜率在碰前碰后保持不变。'});
follow4('2025_8',[[0,.13],[.13,.26],[.26,.47],[.47,.74],[.74,1]],(d,j,u,v,i,o)=>{
 if(j===1)return '支持力竖直分量 '+fix(o.mass*10)+' N  ·  与重力平衡';
 if(j===4)return 'ω = '+fix(sqrt(10*tan(v*deg)/o.R))+' rad/s  ·  v = '+fix(sqrt(10*tan(v*deg)*o.R))+' m/s'
});
follow4('2025_9',[[0,.94],[0,.499],[.5,1],[.5,1],.98],(d,j,u,v)=>{
 if(u<.5){if(d.guide){d.arrow(364,246,364,246+40*v,A,3);d.txt('总重',396,253+40*v,A,16)}return '通电平衡   ·   (M + m)g = BIL'}
 if(j<4)return '开路测量   ·   v = 0.20 m/s，E = 0.40 V'
},{help:'第一步有电流，第二步开路、去除物块，磁场下移而框架不动。演示取 BL = 2 T·m、M = 0.1 kg、g = 10 m/s²、v = 0.2 m/s。'});
const cable25=original4('2025_10');
function drone25(j,f){return interval4(j,f,[[0,.32],[.32,1],[0,1],1,1])}
attach('2025_10',{
 help:'演示取 T = 4 s、g = 9.8 m/s²，所有调节值均满足拉力始终为正。箭头按力的矢量关系绘制。末段单独显示重力、拉力和合冲量。',
 draw(d,t,k,i,o){
  const {txt,tag,line,arrow,ball,poly,guide}=d,j=row4(),u=drone25(j,cueNow.f),T=4*u,F=o.initial-k*T,J=.5*(o.initial+F)*T;
  if(i===0)return cable25(d,u,k,i,o);
  if(i===1){
   tag4(d,'拉力方向固定  ·  图线下方的面积等于冲量','I = (F₀ − ½ kT) T = '+fix(J)+' N·s');
   axis4(d,104,370,407,253,'t / s','F / N');
   const X=104+90*T,Y=370-9*F;
   poly([[104,370],[104,370-9*o.initial],[X,Y],[X,370]],goldFill,A,2.2);
   line(104,370-9*o.initial,464,370-9*(o.initial-4*k),B,3.2);ball(X,Y,7,A);
   txt(fix(o.initial)+'',75,370-9*o.initial,M,17);txt('T = '+fix(T)+' s',X,394,M,18);
   txt(fix(F)+' N',max(X,156),Y-25,W,18);
   return '示例   t = '+fix(T)+' s   ·   I = '+fix(J)+' N·s'
  }
  const X=439,Y=102,g=39.2*o.m,s=min(3.45,273/(g+J*.5)),x=X-J*s*sqrt(3)/2,y=Y+J*s/2;
  tag4(d,'矢量合成  ·  两个冲量方向不同','|I合| = '+fix(hypot(J*sqrt(3)/2,g+J/2))+' N·s');
  arrow(X,Y,x,y,A,3.3);arrow(x,y,x,y+g*s,C,3.3);arrow(X,Y,x,y+g*s,B,3.3);
  if(guide){line(X,Y,x,Y,M,1.6,true);d.arc(X,Y,57,5*PI/6,PI,M,2);txt('30°',360,120,M,17)}
  txt('拉力冲量',min(280,(X+x)/2-47),(Y+y)/2-24,A,17);txt('重力冲量',x-50,y+.5*g*s,C,17);
  txt('合冲量',(X+x)/2+47,(Y+y+g*s)/2+19,B,18);
  return '拉力冲量 '+fix(J)+' N·s   ·   重力冲量 '+fix(g)+' N·s'
 }
});
charts4('2025_10',[['拉力 / N',rowProgress4('2025_10',(j,f,t,v,o)=>o.initial-4*v*drone25(j,f)),true],['空气作用力 / N',rowProgress4('2025_10',(j,f,t,v,o)=>{const F=o.initial-4*v*drone25(j,f);return hypot(F*sqrt(3)/2,9.8*o.m+F/2)}),true],['四秒冲量 / (N·s)',(x,v,o)=>4*o.initial-8*x]]);

function cast4(j,f,d,o){
 const shut=j>=5;
 const fill=shut?(j===5?0:j===6?pct4(0,.38,f):1):j===0?0:j===1?pct4(.05,.78,f):1;
 const h=fill*(shut?d:20),drop=h*o.area/0.8;
 const gap=15+h+drop,pTop=shut?2000/(20-h):100;
 const rise=j===0?pct4(.18,.9,f):j===5?pct4(.44,.87,f):1;
 return {shut,h,drop,gap,pTop,rise,p:pTop+.5*(gap-15*(1-rise))}
}
attach('2025_13',{
 anchors(d,t,v,i,o){if(row4()>=6)d.handle(337,243-5.6*v,'拖动液面改变高度',(_,y)=>setV((243-y)/5.6))},
 params:{area:param('铸型室底面积 S₁',.1,.3,.01,.2,'m²')},
 help:'第一问排气孔开启，金属液升至 20 cm。第二问关闭排气孔再加压，默认升高 4 cm。可调整 S₁ 检查体积守恒。示意图的纵向比例相同。',
 draw(d,t,v,i,o){
  const {txt,line,tag,arrow,path,guide,rect}=d,j=row4(),{h,shut,drop,gap,pTop,p,rise}=cast4(j,cueNow.f,v,o);
  const z=327+5.6*drop,y=243-5.6*h,top=131,l=337-186*o.area,r=337+186*o.area;
  tag(shut?'第二问 · 密封后等温压缩':'第一问 · 排气孔连通大气',300,36,W,18);
  vessel4(d,91,267,404,137,404-z);
  rect(l,top,r-l,112,blueFill,B,2.5);if(h>0)rect(l,y,r-l,243-y,goldFill,A,2);
  path([[325,243],[325,389],[349,389],[349,243]],B,2);
  rect(326,243+84*(1-rise),22,146-84*(1-rise),'#ad743d',A,1);
  line(328,top,328,86,B,2.8);line(346,top,346,86,B,2.8);
  if(shut)line(317,88,357,88,C,7);else arrow(337,109,337,69,B,2.3);
  txt(shut?'密封':'排气',390,87,shut?C:B,18);
  path([[145,267],[145,217],[112,217]],B,2.6);
  arrow(145,222,145,285,B,2.8);txt('注气',113,198,B,17);
  txt('铸型室',208,128,W,18);txt(fix(pTop,1)+' kPa',208,158,M,19);
  line(253,157,l,157,M,1.5,true);
  txt('气室',202,295,W,18);txt('金属液',190,389,A,18);
  if(guide){
   line(66,327,546,327,faint,1.5,true);
   line(r+2,243,546,243,faint,1.4,true);line(r,y,546,y,M,1.3,true);
   if(h>0)dimAt(d,421,y,421,243,fix(h,1)+' cm',A,36,0);
   dimAt(d,422,243,422,327,'15 cm',M,35,0);
   if(drop>0)dimAt(d,421,327,421,z,fix(drop,2)+' cm',A,39,12);
   if(j===3||j===8||j===7)dimAt(d,532,y,532,z,'Δh',W,22,0)
  }
  tag(j===0?'上升管中金属液体积忽略':j<3?'S₂ Δh₂ = S₁ h₁':j===3||j===7?'液面高度差 '+fix(gap,2)+' cm':shut&&j<7?'p′ = p₀ × 20 / (20 − h₃)':'气室压强 '+fix(p,2)+' kPa',300,447,A,18);
  return (shut?'密封':'排气')+'  ·  上升 '+fix(h,1)+' cm  ·  下降 '+fix(drop,2)+' cm'
 }
});
mdAt('2025_13').name='密封时液高';
charts4('2025_13',[['气室压强 / kPa',rowProgress4('2025_13',(j,f,t,v,o)=>cast4(j,f,v,o).p),true],['密封时气室压强 / kPa',(x,v,o)=>2000/(20-x)+.5*(15+x*(1+o.area/.8))]]);
// For questions with only symbolic parameters, make the illustrative values explicit.
function cork4(j,f,a,o){
 const u=j===0?pct4(.08,.82,f):j===1?pct4(.07,.33,f):j===2?1:j===3?.32:j===4?sqrt(pct4(.08,.64,f)):j<8?1:j===8?.7*pct4(.06,.8,f):f<.4?.7:pct4(.56,.8,f);
 const h=.05,r=.015,m=.05,Fp=8,x=h*u*u,T=u*sqrt(2*h/a),v=a*T,fr=o.friction*(1-u*u);
 const G=.5,pull=m*a+G+Fp+fr;
 return {h,r,m,x,u,v,T,fr,pull,w:v/r,W:(m*a+G+Fp+o.friction/2)*h,P:pull*v}
}
attach('2025_14',{
 anchors:null,
 force:true,help:'题目给的是字母量。数值演示取 h = 5 cm、r = 1.5 cm、m = 50 g、g = 10 m/s²、ΔpS = 8 N。摩擦力随位移线性减小。图中向下的合阻力包含重力、气压差和摩擦力。',
 draw(d,t,v,i,o){
 const {line,rect,txt,tag,ball,arrow,guide,path,circle,poly}=d,j=row4(),a=cork4(j,cueNow.f,v,o);
 const x=151,y=246-110*a.u*a.u,dx=110*a.u*a.u;
 tag(['判断脱离位置','从静止匀加速','啮合点线速度相同','重力和压差阻力','面积表示克服摩擦力的功','合计三个阻力','末动能不为零','拉力做功','拉力随时间变化','瞬时功率 P = Fv'][j],300,32,W,18);
 path([[49,390],[49,363],[117,321],[117,246]],B,3.6);
 path([[185,246],[185,321],[252,363],[252,390]],B,3.6);
 rect(119,y,64,110,goldFill,A,2.5);line(x,y,x,59,W,5);
 path(series(61,s=>[x+10*sin(6*PI*s),y+95*s]),W,2.3);
 for(const dir of [-1,1]){
  let X=x+dir*36;circle(X,96,29,W,2,blueFill);
  for(let k=0;k<12;k++){
   const b=turn*k/12+dir*dx/33;
   line(X+25*cos(b),96+25*sin(b),X+34*cos(b),96+34*sin(b),B,4.3)
  }
  ball(X,96,4,A)
 }
 if(guide){line(76,246,221,246,M,1.5,true);dimAt(d,86,y,86,y+110,'h',A,-18,0)}
 if(i===0){
  axis4(d,315,330,224,208,'t','v');
  line(315,330,512,155,B,2.4);
  ball(315+197*a.u,330-175*a.u,7,A);
  txt('v = at',423,120,W,18);
  txt(j===2?'ω = v / r':'x = ½at²',420,379,A,19)
 }else{
  if(flags.force){
   arrow(217,y+49,217,y+49-a.pull*1.67,B,3);txt('F',238,y+41-a.pull*1.67,B,18);
   arrow(217,y+49,217,y+49+(a.fr+8.5)*1.67,C,3);txt('阻力',250,y+64+(a.fr+8.5)*1.67,C,16)
  }
  if(i<=2){
   axis4(d,330,333,213,212,'x','f');
   let X=330+178*a.u*a.u,Y=333-168*(1-a.u*a.u);
   poly([[330,333],[330,165],[X,Y],[X,333]],goldFill,A,1.35);
   line(330,165,508,333,B,2.6);ball(X,Y,6,A);
   txt('f₀',307,164,M,16);txt('h',508,359,M,16);
   txt('面积 = ½ f₀ h',420,388,A,18)
  }else{
   const P=u=>u*(.05*v+8.5+o.friction*(1-u*u)),F=u=>.05*v+8.5+o.friction*(1-u*u);
   const fn=j===8?F:P,top=max(...series(80,fn));
   axis4(d,330,333,215,222,'t',j===8?'F':'P');
   const at=u=>[330+187*u,333-183*fn(u)/top];
   path(series(100,at),B,2.8);ball(...at(a.u),7,A);
   txt('t ≤ √(2h/a)',435,380,M,18)
  }
 }
 const label=i===0?'v = '+fix(a.v,3)+' m/s  ·  ω = '+fix(a.w,2)+' rad/s':i===1?'f = '+fix(a.fr,2)+' N':i===2?'全过程 W = '+fix(a.W,3)+' J':'P = '+fix(a.P,2)+' W';
 tag('示例  ·  '+label,300,446,A,17);
 return '示例  x = '+fix(a.x*100,2)+' cm  ·  t = '+fix(a.T,3)+' s'
 }
});
charts4('2025_14',[['摩擦力 / N',rowProgress4('2025_14',(j,f,t,v,o)=>cork4(j,f,v,o).fr),true],['瞬时功率 / W',rowProgress4('2025_14',(j,f,t,v,o)=>cork4(j,f,v,o).P),true],['末速 / (m/s)',x=>sqrt(.1*x)]]);
mdAt('2025_15').step=.00001;

function crash25m(j,f,e){
 const has=j>2,eff=j===3||j===4?1:abs(e-.333)<.00005?1/3:e;
 const v1=(1+eff)*.5,v2=1-v1,p=pct4(.05,.84,f);
 const run=!has?p*378:j===3?135*p:j===4?135+197*p:135*(min(p/.254,1))+max(0,p-.254)/.746*min(423,184/max(.1,v2));
 const before=run<135,lead=245-v1*max(0,run-135),trail=has&&run>135?300-v2*(run-135):435-run;
 return {has,eff,v1,v2,before,lead,trail}
}
attach('2025_11',{
 help:'读尺按原卷测微器。轨道甲用平直坐标表示抵消了阻力的运动。小车从右向左先过 A 再过 B。弹性测试固定 e = 1。吸能测试的默认值按实测速度计算，e = 1/3。向左出画表示已离开观察区。',
 marks:[[.333,'原题吸能测试'],[1,'弹性碰撞']],
 draw(d,t,e,i){
  const {line,rect,tag,arrow,txt,circle,ball,path,guide}=d,j=row4();
  if(i===0)return micrometer4(d,8.260,j===1);
  const {has,eff,v1,v2,before,lead,trail}=crash25m(j,cueNow.f,e);
  tag(!has?'单车先后通过两门  ·  检验轨道':i===2?'等质量弹性碰撞  ·  交换速度':'装上吸能材料  ·  比较剩余动能',300,32,W,18);
  line(21,286,451,286,W,4);
  path(series(36,u=>[451+116*u,286-55*u*u]),W,4);
  txt('乙',540,292,B,18);txt('甲',262,310,B,18);txt('M',545,217,A,18);
  for(const [x,name] of [[120,'B'],[378,'A']]){
   const on=abs(x-trail)<7||(has&&abs(x-lead)<7);
   line(x,128,x,286,on?A:B,on?3:1.4,true);rect(x-15,107,30,21,blueFill,B,2);
   txt('光电门 '+name,x,85,B,18)
  }
  if(guide){arrow(291,115,210,115,M,2.8);txt('运动方向',251,88,M,17)}
  for(const [z,col,num,v] of [[lead,B,1,before?0:v1],[trail,A,2,before||!has?1:v2]]){
   if((num===1&&!has)||z<25)continue;
   rect(z-27,222,54,44,darkFill,col,2.4);line(z,222,z,167,col,6);txt(''+num,z,244,col,19);
   if(i===3&&num===2)line(z-27,224,z-27,264,C,5);
   for(const u of [-15,15]){circle(z+u,276,9,col,2,darkFill);ball(z+u,276,3.5,W)}
   if(guide&&v>.001)arrow(z,184,max(12,z-78*v),184,col,2.6)
  }
  if(!has){
   txt('同一遮光条   d = 1.00 cm',300,367,W,19);
   tag('tₐ = tᵦ  ⇒  vₐ = vᵦ',300,433,A,20);return '遮光时间相等  ·  甲轨道上匀速'
  }
  if(i===2){
   txt('碰前  v₂ = v₀     v₁ = 0',300,350,A,19);txt('碰后  v₂ = 0      v₁ = v₀',300,388,B,19);
   tag('t₂ = t₁',300,441,W,20);return before?'小车 2 过 A  ·  小车 1 静止':'小车 1 以原速经过 B'
  }
  txt('A 门  车 2   10.00 ms',300,346,A,17);
  txt('B 门  车 1   '+(10/v1).toFixed(2)+' ms',162,386,B,17);
  txt('车 2   '+(v2<1e-5?'未过门':(10/v2).toFixed(2)+' ms'),440,386,A,17);
  tag('动能比   (v₁² + v₂²) / v₀² = '+fix(v1*v1+v2*v2),300,439,A,18);
  return before?'入射速率 1 m/s':'碰后 v₁ = '+fix(v1,3)+'  ·  v₂ = '+fix(v2,3)+' m/s'
 }
});
function fieldCal4(d,t,v,j){
 const {line,rect,tag,txt,path,arrow,guide,ball}=d;
 const X=I=>70+(I-.1)*916,Y=b=>389-20*(b-4),Bof=x=>30*x+.65;
 tag4(d,'固定磁传感器  ·  在拟合直线上取点',j===5?'两点尽量远，减小读图误差':'ΔB / ΔI = 9.6 / 0.32 = 30 mT/A');
 for(let n=1;n<11;n++)line(X(.1+.05*n),Y(4),X(.1+.05*n),Y(18),faint,1);
 for(let n=4;n<=18;n+=2){line(70,Y(n),528,Y(n),faint,1);txt(''+n,49,Y(n),M,15)}
 axis4(d,70,389,478,305,'I / A','B / mT',-22);
 for(let k=1;k<=6;k++)txt((k/10).toFixed(1),X(k/10),409,M,15);
 path([[X(.112),Y(Bof(.112))],[X(.573),Y(Bof(.573))]],B,2.5);
 if(guide){
  const lo=.17,hi=.49;
  path([[X(lo),Y(Bof(lo))],[X(hi),Y(Bof(lo))],[X(hi),Y(Bof(hi))]],A,2,true);
  for(const h of [lo,hi])ball(X(h),Y(Bof(h)),5,A);
  txt('0.32 A',X(.33),Y(Bof(lo))+19,A,17);txt('9.6 mT',X(hi)+47,Y(Bof(.33)),A,17)
 }
 mark4(d,X(v),Y(Bof(v)),C);
 return 'I = '+v.toFixed(2)+' A   ·   B ≈ '+fix(Bof(v),1)+' mT'
}
range4('2025_12','线圈电流',.12,.57,.01,.48,'A');
attach('2025_12',{
 help:'实验中电流范围约为 0.119～0.577 A。用内圈 0.6 A 档读数。末段按原图近似拟合，截距只用于示意，斜率约为 30 mT/A。',
 marks:[[.48,'原题表示数']],
 anchors(d,t,v,i){if(i===3)d.handle(70+(v-.1)*916,389-20*(30*v+.65-4),'拖动改变电流',x=>setV(.1+(x-70)/916),19,false)},
 draw(d,t,v,i){
  const {line,rect,tag,txt,path,arrow,guide,ball,circle}=d,j=row4();
  if(i===2){tag('读取 0.6 A 档刻度',300,31,W,18);return dial4(d,v,.6,'A')}
  if(i===3)return fieldCal4(d,t,v,j);
  const on=i===0,R=on?0:j===2?50:50+50*pct4(.54,.65),X=169+142*R/100;
  tag(['最大电流  ·  Rₚ 取零','选择最小安全量程','断开开关  ·  串联接线','滑片移到 b 端后再闭合开关'][j],300,30,W,18);
  path([[140,326],[74,326],[74,189],[169,189]],W,2.4);
  resistor4(d,74,254,'10 Ω',B,true,50,59);
  rect(169,177,142,24,darkFill,B,2);
  txt('a',169,225,B,17);txt('b',311,225,B,17);txt('Rₚ',240,230,M,18);
  path([[X,152],[X,96],[508,96],[508,187]],W,2.3);
  arrow(X,139,X,177,A,2.5);txt('P',X-21,139,A,17);
  meter4(d,399,96,'A',A,24);
  txt('+',358,80,A,16);txt('0.6 A',400,143,A,17);
  path(series(145,u=>[508+16*sin(6*turn*u),187+88*u]),B,3);txt('线圈 16 Ω',433,243,B,17);
  path([[508,275],[508,326],[331,326]],W,2);line(152,326,276,326,W,2);power4(d,146,326,'15 V');
  switch4(d,276,326,on,'S');
  if(guide&&on)arrow(X+17,96,min(X+91,355),96,A,2.4);
  tag(i===0?'Iₘ = 15 / (10 + 16) A ≈ 0.58 A':j===2?'固定端 a 接 R₀，滑片 P 接电流表正端':R<100?'接入左端至滑片之间的电阻丝':'Rₚ = 100 Ω  ·  闭合后电流最小',300,431,A,18);
  return on?'最大电流约 0.58 A  ·  选 0.6 A 档':'开关断开  ·  先调到最大电阻'
 }
});
charts4('2025_12',[['拟合磁感应强度 / mT',x=>30*x+.65],['接入变阻器 / Ω',x=>15/x-26]]);

follow4('2026_1',[[0,.74],[0,.34],[.34,.62],.92],(d,j,u,v)=>{
 if(j===1){d.txt('光强改变，hν 不变',139,288,A,17);return '同一频率下，单个光子的能量不变'}
 if(j===3)return '按题给近似值计算  ·  λ ≈ 1.5 × 10⁻⁷ m'
},{help:'题目只给出两位有效数字。能量匹配指与题设近似值相符，匹配范围不代表实际原子核吸收谱线的宽度。'});
follow4('2026_2',[0,[0,.49],[.49,.61],[.61,.84]],(d,j,t,v)=>{
 if(j===0)return '两侧感应电荷的符号分别与相邻电极相反';
 if(j===2)return '两侧场强方向相反  ·  对晶片的作用力均向上'
},{help:'位移与间隙是吸附的过程示意，箭头分别表示电场和电场力方向。未指定质量、电压和极板形状，故不据此读出运动时间或吸力大小。'});
follow4('2026_3',(j,f,v)=>interval4(j,f,[[0,v/120],[v/120,v/60],[v/120,v/40],v/40]),(d,j,u,v)=>{
 if(j===0)return '峰值 200 V  ·  峰峰值 400 V';
 if(j===1)return '非正弦电压  ·  有效值小于 200 V';
 if(j===3)return 'T = '+v+' ms  ·  f = '+fix(1000/v)+' Hz'
},{help:'依据原图的周期和峰值重建非正弦波形。曲线只用于读图比较，不能据此精确计算原波形的有效值。'});
follow4('2026_4',(j,f,v)=>interval4(j,f,[[0,1],[0,1],[0,v/5-.00001],[0,.6]]),(d,j,t,v)=>{
 if(j===1&&t>.999)return '面积 20 m  ·  最高速度为 8 m/s';
 if(j===2)return '加速 '+fix(8/v)+' m/s²   ·   减速大小 '+fix(8/(5-v))+' m/s²';
 if(j===3&&t>=.6&&v===4){d.circle(352,137,15,A,2.5);return '3 s 时   v = 6 m/s，a = 2 m/s²'}
});
follow4('2026_5',(j,f,v,i,o)=>{
 const {stop,span}=parabola(v,o),near=min(stop,sqrt(2*o.H/o.gravity))/span;
 return interval4(j,f,[[0,near*.34],[near*.34,near],[0,stop/span+.00001],[0,1]])
},(d,j,u,v,i,o)=>{
 const q=parabola(v,o);
 if(!manual&&j===1&&cueNow.f>.82)return '下限 30 m/s · 40 s 到达近缘';
 if(!manual&&j===2&&cueNow.f>.82)return '上限 70 m/s · 60 s 到达远端';
 if(j===1&&cueNow.f>.82&&!q.over&&!q.front)return '到月面高度  ·  t₁ = '+fix(sqrt(2*o.H/o.gravity))+' s';
 if(j===3&&q.span*u>=q.stop&&!(q.front||q.wall||q.over))return '安全着陆  ·  距近缘 '+fix(q.stop*v-1200,1)+' m'
});
follow4('2026_6',[[0,.25],[.25,.5],[.5,.75],[.75,1]],(d,j,t,v,i,o)=>{
 if(j===0)return '卫星自身半径比 '+o.radius+'∶1  ·  与轨道半径不同';
 if(j===2)return '轨道半径之比 '+fix(v**(2/3),2)+' ∶ 1';
 if(j===3&&v===8&&o.radius===2)return '引力差之比   2 / 8² = 1 / 32'
});
function comb26(j,f){
 const s=pct4(.04,.8,f);
 const u=j===0?0:j===1?(1-exp(-5*s))/(1-exp(-5)):j===2?1+s:2+(1-exp(-5*s))/(1-exp(-5));
 return j===1?min(1-1e-7,u)/3:j===2?min(2-1e-7,u)/3:u/3
}
follow4('2026_7',comb26,(d,j,u,v)=>{
 const p=u*3,k=min(2,Math.floor(p)),w=p-k,Crel=k===0?1:k===1?1-w*(1-1/v):1/v,Q=k===0?w:k===1?1:1-w;
 d.tag(['横轴 U  ·  纵轴 Q','充电  ·  电容保持不变','下移  ·  电荷量不变','放电  ·  电容保持不变'][j],300,32,W,18);
 if(j===0)return 'Q–U 图像  ·  原点到状态点的斜率为电容';
 return 'Q/Q₀ = '+fix(Q,2)+'  ·  U/E = '+fix(Q/Crel,2)+'  ·  C/Cₘ = '+fix(Crel,2)
},{help:'电容比指最高处电容与最低处电容之比。忽略边缘效应，电容与梳齿正对面积成正比。充放电用快慢变化示意，只据此比较 Q–U 关系。'});
charts4('2026_7',[['最低处电压 U/E',x=>x],['电压 U/E',rowProgress4('2026_7',(j,f,t,v)=>{
 const u=comb26(j,f)*3;
 return u<1?u:u<2?1/(1-(u-1)*(1-1/v)):v*(3-u)
}),true]]);
// Keep the angle continuous at every change of chalkboard line.
follow4('2026_8',(j,f,v)=>.48*(j+f));
mdAt('2026_9').name='界面外侧折射率';
function tip26(d,t,v,i){
 const {tag,line,rect,circle,glow,path,arrow,ball,guide,txt,poly}=d,j=row4(),f=pct4(.03,.32);
 const wet=j>=4,contact=j===5&&!manual&&f>=1,n=contact?1:v,r=n<=1.00001,matched=abs(n-Math.SQRT2)<1e-6;
 const y=339,a=asin(min(1,1/n)),angle=a-PI/4;
 if(wet||n>1)rect(18,237,564,224,'#107cab54',null,0);
 if(j===5&&!manual){
  // The optical contacts are (230,339) and (370,339); the bubble must reach both.
  const R=140,z=339+sqrt(R*R-70*70)+122*(1-f)-14*pct4(.32,.53),a0=asin((z-461)/R);
  const arc=series(60,u=>[300+R*cos(PI+a0+(PI-2*a0)*u),z+R*sin(PI+a0+(PI-2*a0)*u)]);
  d.path(arc,'#a9eefa',2);d.poly(arc,'#9deeff26',null,0);
  if(f>.28)txt('气泡',300,448,W,16)
 }
 poly([[160,93],[440,93],[440,269],[300,409],[160,269]],'#453f61','#bbdeff',2);
 rect(323,69,98,24,r?A:darkFill,W,1.5);
 tag('入射光',230,37,A,18);txt('探测器',375,44,W,18);
 if(guide){
  line(300,73,300,420,W,1.2,true);line(157,412,299,270,B,1.6,true);
  d.arc(230,339,44,-PI/2,-PI/4,B,2);txt('45°',254,281,B,18);
  txt('n = √2',496,178,W,19)
 }
 const points=[[230,84],[230,y],[370,y],[370,94]];
 glow(points.slice(0,2),A);
 if(!matched)glow(points.slice(1),r?A:'#918672',r?3:1.25);
 if(!r){
  const dx=103*tan(angle);
  glow([[230,y],[230+dx,442]],A,2.9);
  txt('透射',165+dx,429,A,17);
  if(!matched){glow([[370,y],[473,y-dx]],'#817869',1.4)}
 }
 let s=interval4(j,cueNow.f,[[0,1],.398,.398,[0,1],[0,1],[0,1]])*640;
 if(s<255)ball(230,84+s,6,A);
 else if(!matched){if(s<395)ball(230+s-255,y,r?7:3,A);else ball(370,y-(s-395),r?7:3,A)}
 tag(r?'全反射':matched?'无偏折':'有光透射',490,393,r?A:B,16);
 txt(r?'回光强':matched?'无反射':'回光弱',510,127,r?A:B,18);
 txt(contact?'局部为空气':n===1?'空气':n>Math.SQRT2?'液体示例':'外界介质',101,302,M,17);
 return j===3?'传播速度 c / √2 ≈ 0.707 c':contact?'气泡接触锥面  ·  回光增强':r?'临界状态  ·  入射角 45°':'折射角 '+fix(a/deg,1)+'°  ·  回光减弱'
}
attach('2026_9',{
 marks:[[1,'空气'],[1.5,'液体示例']],draw:tip26,
 help:'默认先看空气中临界全反射，再浸入折射率为 1.5 的液体，最后让空气泡接触锥面。气泡覆盖部分局部按空气计算。回光亮度只表示强弱关系。调整外界折射率可独立查看界面光路。'
});
follow4('2026_10',[[0,.4],[.4,.864],[0,1],[0,.85],1,[0,1]],(d,j,t,v,i,o)=>{
 if(j===2&&t>=.85&&spectrum(v,o).id===1)return '半个圆周  ·  t = πm / (eB)';
 if(j===4&&spectrum(v,o).id===2)return '后面落点   ·   r = (b² + x₂²) / (2b)'
});

function airBag4(row,f,v,pc){
 const z=v/100,a=row<3?1:row===3?mix(1,z,pct4(.05,.41,f)):z;
 const ratio=a*(2-a),p=1/ratio,limit=pc*ratio;
 const temp=row<8?1:row===8?mix(1,limit,pct4(.06,.85,f)):limit;
 return {a,ratio,p,temp,limit,pressure:p*temp}
}
attach('2026_13',{
 params:{risk:param('示例临界压强 p꜀ / p₁',2.5,5,.1,3)},
 help:'压后厚度为 d 与初始直径 2r 的比值。先等温改变截面，再固定压后形状升温。临界压强取示例数值，可在工具里修改。',
 draw(d,t,v,i,o){
  const {path,txt,arrow,poly,ball,tag,circle,line,guide}=d,j=row4(),f=cueNow.f;
  const {a,ratio,p,temp,limit,pressure}=airBag4(j,f,v,o.risk);
  if(j<=2){
   const fill=j<2?(.2+.8*sat3((j+f)/2)):1;
   tag('等温充气  ·  追踪同一份气体',300,38,W,18);
   d.rect(44,155,115,144,blueFill,M,2);d.rect(44,155+144*fill,115,144*(1-fill),goldFill,A,1);
   d.line(44,155+144*fill,159,155+144*fill,A,4);
   txt('p₀，V₀',101,125,A);
   path([[100,300],[100,340],[208,340],[208,120],[545,120]],M,2.4);
   if(fill<1)arrow(133,340,174,340,A,3);
   for(let n=0;n<10;n++){
    let x=224+34*n;
    line(x,121,x,158,M,1.6);
    const r=13*sqrt(fill);
    d.rect(x-r,157,2*r,166,blueFill,B,1.65);
    circle(x,157,r,B,1.65,'#163758');circle(x,323,r,B,1.6,'#163758');
    if(j===2)txt(String(n+1),x,362,A,16)
   }
   if(guide)dimAt(d,563,157,563,323,'h',M,14,0);
   txt('10 个气室 · 温度 T₀',372,88,W,19);
   tag(j===0?'充气 → 挤压 → 定容升温':j===1?'p₀V₀ = p₁V₁':'V₁ = 10πr²h',300,433,A);
   return '10 个气室  ·  p₁ = p₀V₀ / (10πr²h)'
  }
  const R=111,r=R*a,half=PI*(R-r)*.5,cx=288,cy=231;
  const side=sign=>series(55,u=>[cx+sign*(half+r*cos(PI*(u-.5))),cy+sign*r*sin(PI*(u-.5))]);
  const hot=j>=8;
  tag(hot?'等容升温  ·  固定压后形状':j===5?'拆解截面  ·  矩形与两个半圆':'等温挤压  ·  周长保持 2πr',300,33,W,18);
  if(guide&&!hot)circle(cx,cy,R,faint,1.5,'transparent',true);
  poly([...side(1),...side(-1)],hot?warmFill:blueFill,hot?C:B,2.6);
  if(j===5){d.rect(cx-half,cy-r,2*half,2*r,goldFill,A,1.4);for(let side of [-1,1])txt('½',cx+side*(half+r*.38),cy,B,18)}
  else {
   for(let n=0;n<28;n++){
    let alpha=n*2.39+turn*t,dy=(r-10)*sin(alpha+(n%3)*t);
    const bound=half+sqrt(max(0,(r-7)**2-dy**2));
    ball(cx+bound*sin(n*1.54+t*turn*(n%3+1)),cy+dy,3.3,hot?(n%2?C:A):(n%3?B:A))
   }
  }
  for(const sign of [-1,1]){
   const y=cy+sign*(r+8);line(90,y,483,y,W,4);
   if(guide){line(cx+half*sign,cy-r,cx+half*sign,cy+r,M,1.5,true);
    if(!hot&&j!==4&&j!==5)arrow(cx,y+sign*35,cx,y+sign*5,A,2.8)}
  }
  if(guide){
   dimAt(d,504,cy-r,504,cy+r,'d',M,18,0);
   if((j===4||j===5)&&half>.5)dimAt(d,cx-half,cy-r-27,cx+half,cy-r-27,'ℓ',A,0,-16);
   if(hot)heat4(d,148,cy+r+47,280,6)
  }
  const info=['2ℓ + πd = 2πr','ℓ = πr − πd/2','S = ℓd + πd²/4','V₂ = 10Sh','p₂ / p₁ = '+fix(p,3),'T / T₀ = '+fix(temp,3),'T꜀ / T₀ = '+fix(limit,3)];
  tag(info[j-3],300,441,hot?C:A);
  return hot?'示例  p / p₁ = '+fix(pressure,3)+'  ·  p꜀ / p₁ = '+o.risk:'V / V₁ = '+fix(ratio,3)+'  ·  p / p₁ = '+fix(p,3)
 }
});
charts4('2026_13',[['压强 p/p₁',rowProgress4('2026_13',(j,f,t,v,o)=>airBag4(j,f,v,o.risk).pressure),true],['等温 p₂/p₁',v=>1/(v/100*(2-v/100))],['温度上限 T꜀/T₀',(v,_,o)=>o.risk*(v/100)*(2-v/100)]]);
function robot4(j,f,v){
 const speed=sqrt(v*v-8),V=speed/2,H=V*V/20;
 const swing=j===0?sat3(f*3.3):j===1?pct4(.12,.42,f):j===7?0:1;
 const u=j===0?sat3((f-.31)/.57):j===5?pct4(.13,.53,f)/2:j===6?.5:j===8?.5+pct4(.02,.295,f)/2:j===9?1:0;
 const landing=u>=1,hit=(j===0&&f>.31)||(j===3&&f>=.52)||j>=4&&j!==7;
 const angle=swept4(swing,PI/2,a=>sqrt(v*v-8*(1-cos(a))));
 return {speed,V,H,angle,u,landing,hit,h:4*H*u*(1-u)}
}
attach('2026_14',{
 help:'上摆按机械能守恒求角速度。碰挡板后按总质量 4 kg 计算。外壳落地时，两个摆锤仍有向下的速度。分段慢放，时间尺度随阶段变化。',
 draw(d,t,v,i){
  const {arrow,txt,line,circle,tag,guide,ball,path}=d,j=row4(),{f}=cueNow;
  const {V,speed,H,h,hit,u,landing,angle:a}=robot4(j,f,v);
  const X=243,Y=269-277*h,R=110.8,edge=140;
  const status=j===7?'回看初态 · 最低点':landing?'落地瞬间 · 外壳停下，双锤继续向下':!hit?(a>1.569?'撞板前 · 两个速度均向上':'摆锤上摆 · 外壳静止'):u===.5?'最高点 · 共同速度为零':u>.5?'整体回落':'撞板后 · 以共同速度上升';
  tag(status,300,32,W,18);
  line(42,410,556,410,W,2.5);
  for(let k=0;k<22;k++)line(55+k*23,412,45+k*23,422,faint,1.4);
  if(guide){
   if(h>0)circle(X,269,edge,faint,1.3,'transparent',true);
   d.arc(X,Y,R,0,PI,faint,1.6,true);
   line(X-110,Y,X+110,Y,faint,1.4,true);
   line(X,Y,X,Y+R,M,1.3,true)
  }
  circle(X,Y,edge,B,2.5,blueFill);
  for(const side of [-1,1]){
   let x=X+side*R*sin(a),y=Y+R*cos(a);
   line(X+side*80,Y-8,X+side*137,Y-8,W,5);
   line(X,Y,x,y,W,2.4);
   const scale=15;
   if(guide&&!hit){
    const vs=scale*sqrt(v*v-8*(1-cos(a)));
    arrow(x,y,x+side*vs*cos(a),y-vs*sin(a),A,3.2)
   }else if(guide&&(landing||abs(u-.5)>.01)){
    arrow(x,y,x,y+V*(2*u-1)*29,landing?C:B,3.5)
   }
   if(hit&&j===3&&f<.64)breakMark4(d,x,y);
   ball(x,y,9,side>0?A:C)
  }
  ball(X,Y,5,W);txt('O',X-13,Y-19,W,18);
  if(guide&&hit&&!landing&&abs(u-.5)>.015)arrow(X,Y,X,Y+V*(2*u-1)*29,B,3.5);
  if(j===5||j===6){
   if(guide){line(387,269,475,269,M,1.3,true);line(387,269-277*H,475,269-277*H,M,1.3,true);line(457,269,457,269-277*H,A,2.3)}
   txt('hₘ = '+fix(H,3)+' m',477,316,A,18);
   txt('总质量 4 kg',472,128,M,17)
  }else if(j===9){
   const loss1=(v*v-8)*.5,loss2=V*V;
   look4(d,406,133,58,[['初态',fix(v*v)+' J'],['碰板损失',fix(loss1)+' J'],['落地损失',fix(loss2)+' J'],['保留',fix(8+V*V)+' J']],570)
  }else{
   txt('M = 4 kg',479,132,W,19);txt('m = 1 kg',479,170,M,19);txt('R = 0.4 m',479,208,M,19);
   if(guide&&j<3)txt('Δh = R',480,338,A,19)
  }
  const F=['双锤 → 整体 → 仅外壳停止','ΔEₖ = −mgR','v = '+fix(speed,3)+' m/s','2mv = MV','Eₖ = '+fix(2*V*V)+' J','Mgh = Eₖ','hₘ = V² / (2g)','E初 = '+fix(v*v)+' J','E末 = '+fix(V*V+8)+' J','ΔE = '+fix(v*v-8-V*V)+' J'];
  tag(F[j],300,449,A,18);
  return !hit?'摆锤速率 '+fix(sqrt(v*v-8*(1-cos(a))),2)+' m/s':landing?'外壳 0 m/s  ·  双锤向下 '+fix(V,2)+' m/s':'上升 '+fix(h,3)+' m  ·  竖直速度 '+fix(V*(1-2*u),2)+' m/s'
 }
});
charts4('2026_14',[['外壳上升高度 / m',rowProgress4('2026_14',(j,f,t,v)=>robot4(j,f,v).h),true],['起跳动能 / J',v=>(v*v-8)/2],['机械能损失 / J',v=>.75*(v*v-8)]]);

const force26m=x=>100+(x-158)*.5;
function impact26m(j,f,v,m){
 const F=force26m(v),ms=2*m*3.43/F,s=j===0?pct4(.53,.9,f):j===7?pct4(.06,.82,f):0;
 return {F,ms,s,force:F*2*min(s,1-s),dx:s<=.5?2*s-4*s**3/3:1-4*(1-s)**3/3}
}
attach('2026_11',{
 marks:[[158,'图上读数']],
 help:'A、B、C 三帧以小球下边缘作标记，相隔 20 ms。标定图按原卷读数近似。末段按题给的平均力 F/2，用等面积的三角脉冲演示，压缩形变与接触时间已放大，忽略接触期间的重力冲量。',
 draw(d,t,v,i,o){
  const {tag,txt,rect,guide,path,ball,line,circle,glow,poly,arrow}=d,j=row4(),f=pct4(.06,.79);
  const {F,ms,s,dx,force}=impact26m(j,cueNow.f,v,o.mass);
  if(j===6){
   const X=u=>83+11.2*(u-140),Y=w=>370-9*(w-90);
   tag4(d,'从光强峰值向上读到直线','Iₚ = '+v+'  ⇒  F ≈ '+fix(F,1)+' N');
   axis4(d,83,370,466,295,'Iₚ','F / N',-21);
   for(let k=0;k<=20;k++){
    let x=X(140+2*k);line(x,370,x,100,faint,1);
    if(k%5===0)txt(''+(140+2*k),x,392,M,16)
   }
   for(let k=0;k<=15;k++){
    const y=Y(90+2*k);line(83,y,531,y,faint,1);
    if(k%5===0)txt(''+(90+2*k),55,y,M,16)
   }
   line(X(140),Y(91),X(180),Y(111),B,3.2);
   for(const h of [149,157,165,174])ball(X(h),Y(force26m(h)),4.5,W);
   const x=X(v),y=Y(F);
   if(guide){
    const a=sat3(f*2),b=sat3(f*2-1);
    path([[x,370],[x,mix(370,y,a)],[mix(x,83,b),mix(370,y,a)]],A,2.6,true)
   }
   mark4(d,x,y,A);txt(v+'',x,345,A,18);txt(fix(F,1)+' N',clamp(x-50,134,484),y-37,A,18);
   return '由标定图读数   F ≈ '+fix(F,1)+' N'
  }
  if(j>0&&j<6){
   const Y=133,K=18.4,pts=[Y,Y+6.26*K,Y+12.92*K],u=j===1?f:j===2?2*f:j===3?1:j===4?f*2:1+f;
   tag(['','同侧读尺  ·  对齐球的下缘','两段时间相等  ·  每段为 T','中点速度等于 AC 段的平均速度','等时段位移差  s₂ − s₁','从 B 外推到 C'][j],300,31,W,18);
   line(53,pts[2],288,pts[2],B,4);
   for(const [k,y] of pts.entries()){
    circle(166,y-16,16,M,1.6,blueFill,true);line(102,y,242,y,M,1.4,true);txt('ABC'[k],120,y-20,W,17)
   }
   line(231,84,231,378,B,2);for(let k=0;k<=31;k++)line(231,85+9.2*k,k%2?242:251,85+9.2*k,M,1.7);
   const pos=6.06*u+.2*u*u;
   ball(166,Y+pos*K-16,16,A);
   if(guide){
    dimAt(d,87,pts[0],87,pts[1],'s₁',A,-23,0);dimAt(d,87,pts[1],87,pts[2],'s₂',B,-23,0)
   }
   if(j===1){
    // In both frames read the lower edge of the ball, as in the recorded lesson.
    for(const [k,h]of [26.26,20.00].entries()){
     const yy=143+159*k,col=k?B:A;
     d.rect(330,yy-61,214,122,blueFill,M,1.6);
     for(let a=-5;a<=5;a++){
      const mm=Math.round(10*h)+a,p=yy+(10*h-mm)*9.8;
      line(354,p,354+(mm%5?15:26),p,W,1.4);
      if(!(mm%5)&&abs(p-yy)>9)txt((mm/10).toFixed(1),408,p,M,15)
     }
     line(339,yy,500,yy,col,2);txt(h.toFixed(2),499,yy-20,col,17);
     line(252,pts[k],330,yy,M,1.5,true)
    }
   }else{
    look4(d,308,133,72,[['A → B','6.26 cm'],['B → C','6.66 cm'],['Δt','0.02 s'],[j===5?'v₂':'v₁',j===5?'3.43 m/s':'3.23 m/s']],551)
   }
   tag(['','s₁ ≈ 6.26 cm','AC 历时 2T = 0.04 s','v₁ = (s₁ + s₂) / (2T)','aT = (s₂ − s₁) / T','v₂ = (3s₂ − s₁) / (2T)'][j],300,444,A,19);
   return j===1?'上下读数之差   6.26 cm':j<4?'B 点速度 3.23 m/s':j===4?'每过 T 速度增加 0.20 m/s':'接触前速度 3.43 m/s'
  }
  tag(j===0?'落球冲击薄膜  ·  接触阶段放慢':'三角形面积近似压缩阶段的冲量',300,32,W,18);
  const h=j===0?pct4(.06,.53):1,y=105+216*h*h+dx*27;
  path([[49,390],[49,79],[144,79]],M,3.6);rect(115,70,58,20,darkFill,B,2);
  line(38,390,254,390,W,4);
  for(const x of [63,231])line(x,336,x,390,B,3.5);
  glow([[63,336],[110,336],[137,336+27*dx],[151,336+27*dx],[179,336],[231,336]],s?A:B,3);
  ball(144,y,15,A);txt('薄膜',144,417,M,18);
  if(flags.force&&force>0)arrow(144,y-15,144,y-16-112*force/112,C,3);
  const X=u=>307+224*u,Y=a=>338-1.73*a;
  axis4(d,307,338,252,223,'t','F / N');
  path([[307,338],[X(.5),Y(F)],[531,338]],B,2.1,true);
  if(s>0)poly([[307,338],...(s>.5?[[X(.5),Y(F)]]:[]),[X(s),Y(force)],[X(s),338]],goldFill,A,2.2);
  ball(X(s),Y(force),5,A);
  txt(fix(F,1)+' N',419,Y(F)-29,A,19);txt('I ≈ ½ Ft',419,383,B,19);
  tag('压缩时间约 '+ms.toFixed(2)+' ms',421,433,A,18);
  return 'm = '+o.mass+' g   ·   F ≈ '+fix(F,1)+' N   ·   t ≈ '+ms.toFixed(2)+' ms'
 }
});
charts4('2026_11',[['压缩时间 / ms',(x,v,o)=>2*o.mass*3.43/force26m(x)],['标定冲击力 / N',force26m],['冲击力示意 / N',rowProgress4('2026_11',(j,f,t,v,o)=>impact26m(j,f,v,o.mass).force),true]]);
function cotton26m(j,f,v,o){
 const applied=j>=5,box=applied?(j===5?mix(29,v,pct4(.73,.95,f)):v):29;
 const R=10+box+(applied?o.rc:0);return {box,R,ratio:39/R,applied}
}
attach('2026_12',{
 marks:o=>[[29-o.rc,'恢复原偏转']],
 help:'先用砝码标定劲度系数，再短接棉花读取 R₁。原卷未给出 R₂ 的数值。示例取棉花电阻 8 kΩ、固定部分 10 kΩ。改变棉花电阻后，调节 R₂ 让指针回到参考线。',
 draw(d,t,v,i,o){
  const {line,rect,arrow,txt,tag,path,ball,circle,poly,guide}=d,j=row4(),f=pct4(.08,.78);
  if(i===0){
   const settle=pct4(.15,.53);
   const p=j===0?f*.48:j===1?.53*(1-exp(-6*settle)*cos(16*settle)):f,y=125+111*p;
   const start=j===0?y:373-(206-111*p);
   tag(j===0?'旋入螺杆  ·  保持规定压力':j===1?'砝码静止后再读数':'逐次加砝码  ·  记录压缩量',300,34,W,18);
   if(!j){
    rect(59,124,210,253,blueFill,B,2.7);
    rect(144,67,34,y-67,darkFill,W,2);
    line(110,68,211,68,W,5.4);
    const bottom=276+45*p;rect(63,bottom,203,16,darkFill,W,2.4);
    path(series(144,u=>[161+21*sin(7*turn*u),mix(y,bottom,u)]),A,3);
    for(let h=0;h<3;h++)for(let k=0;k<6;k++)circle(79+k*33,bottom+28+h*(357-bottom)/3,11,M,1.5,blueFill);
    txt('弹簧',227,219,A,17);txt('棉花',161,342,W,17);
    look4(d,318,144,83,[['先控制','压力'],['再测量','电阻'],['最后查表','回潮率']],543);
    tag('压力相同才可对照定标曲线',300,437,A,18);return '先标定弹簧  ·  再测棉花电阻'
   }
   line(41,373,273,373,W,4);path(series(144,z=>[148+24*sin(8*turn*z),mix(start,373,z)]),A,3.2);
   if(j===2||settle>0)rect(119,start-48,58,48,goldFill,A,2.1);
   line(213,100,213,372,M,3);
   for(let k=0;k<27;k++)line(213,108+k*10,k%5?225:235,108+k*10,M,1.5);
   if(guide){line(62,167,266,167,M,1.6,true);line(62,start,266,start,B,1.6,true);dimAt(d,70,167,70,start,'x',B,-22,0)}
   axis4(d,327,354,216,222,'x','F');
   if(j===2){
    line(327,354,517,162,B,2.5);
    for(let n=1;n<=5;n++)if(n/5<=p+.0001)ball(327+n*38,354-n*38.4,5,A);
    txt('F = kx',434,112,A,18)
   }else txt('x = L₀ − L',442,227,A,19);
   tag(j===1?'读数时弹簧长度不再变化':'斜率  k = ΔF / Δx',300,437,A,18);return j===1?'静止后读数':'压缩量越大，弹力越大'
  }
  if(j===4){
   tag4(d,'读取六个旋钮  ·  从高位到低位','2 × 10 000 + 9 × 1 000 = 29 000.0 Ω');
   for(let k=0;k<6;k++){
    const x=133+167*(k%3),y=140+171*Math.floor(k/3),digit=[2,9,0,0,0,0][k],col=k<=Math.floor(f*6)?A:M;
    circle(x,y,58,B,2,blueFill);circle(x,y,25,col,1.8,darkFill);
    for(let a=0;a<10;a++){
     const angle=PI/2+(a-digit)*turn/10;
     txt(''+a,x+43*cos(angle),y+43*sin(angle),digit===a?col:M,15)
    }
    txt(''+digit,x,y,col,19);poly([[x-7,y+68],[x+7,y+68],[x,y+56]],col,col,1);
    txt('× '+['10000','1000','100','10','1','0.1'][k],x,y+88,col,16)
   }
   return '短接棉花   ·   R₁ = 29 000.0 Ω'
  }
  const {box,R,ratio,applied}=cotton26m(j,cueNow.f,v,o);
  tag(j===3?'S₁、S₂ 均闭合  ·  调节并记下指针位置':j===5?'断开 S₂ 再测量  ·  先观察再调 R':'比较两次电流和总电阻',300,31,W,18);
  path([[141,365],[65,365],[65,165],[490,165],[490,213]],W,2.4);
  path([[490,328],[490,365],[308,365]],W,2);line(153,365,253,365,W,2);
  power4(d,147,365,'E');switch4(d,253,365,true,'S₁');
  resistor4(d,141,165,'电阻箱 R',A,false,-35,103);
  arrow(108,187,180,144,A,2.1);resistor4(d,257,165,'R₀',M);resistor4(d,385,165,'R꜀',applied?A:M,false,33);
  path([[322,165],[322,88],[357,88]],W,2.3);
  path([[412,88],[450,88],[450,165]],W,2.3);switch4(d,357,88,!applied,'S₂');
  for(const x of [322,450])ball(x,165,4,B);
  circle(490,270,58,B,2,blueFill);
  const pt=u=>[490+46*sin(u),285-46*cos(u)],a=(ratio-1)*2.7;
  path(series(40,u=>pt(mix(-1.3,1.3,u))),M,2);
  for(let k=-4;k<=4;k++)line(...pt(.3*k),490+40*sin(.3*k),285-40*cos(.3*k),k?M:A,1.9);
  if(guide)line(490,285,490,226,A,1.8,true);
  arrow(490,285,...pt(a),C,3.1);txt('μA',489,303,W,16);
  txt((applied?'R₂ = ':'R₁ = ')+fix(box,2)+' kΩ',172,245,A,20);
  txt('示例  R₀ = 10 kΩ   R꜀ = '+o.rc+' kΩ',234,296,M,18);
  tag(!applied?'导线短接棉花，电阻箱 29 kΩ':abs(ratio-1)<.0001?'指针复位  ·  R꜀ = R₁ − R₂ = '+o.rc+' kΩ':ratio<1?'电流偏小  ·  调小电阻箱':'电流偏大  ·  调大电阻箱',300,440,A,17);
  return '示例  R总 = '+fix(R,2)+' kΩ   ·   I / I₁ = '+ratio.toFixed(2)
 }
});
charts4('2026_12',[['相对电流 I/I₁',(x,v,o)=>39/(10+x+o.rc)],['电阻箱 / kΩ',rowProgress4('2026_12',(j,f,t,v,o)=>cotton26m(j,f,v,o).box),true]]);

function depth4View(){
 return !!current().depth||['2022_7','2022_10','2023_5','2023_15','2025_8'].includes(active)
}
function syncTool4(){
 const here=!slider.disabled;
 const show=(node,on)=>{if(node&&node.hidden===on)node.hidden=!on};
 show(drawer.querySelector('[data-act="plot"]'),here);
 show(drawer.querySelector('.s2mark'),here);
 show(drawer.querySelector('[data-act="save"]')?.closest('.s2group'),here);
 for(const input of drawer.querySelectorAll('.s2entry input[type=number]')){
  const key=input.dataset.val;
  let on=here;
  if(key==='main')on=here;
  else if(active==='2024_14')on=chapter===0;
  else if(active==='2025_1')on=key==='drive'?chapter!==2:chapter===2;
  else if(active==='2025_13'||active==='2025_15')on=true;
  else if(active==='2026_13'&&key==='risk')on=row4()>=8;
  else if(active==='2026_11'&&key==='mass')on=row4()===0||row4()===7;
  show(input.parentNode,on)
 }
}
function cornerK(o=extras){
 let lo=0,hi=.95;
 for(let i=0;i<34;i++){
  let m=(lo+hi)*.5;
  if(rebound(m,o).z<2*m)hi=m;else lo=m
 }
 return fix((lo+hi)*.5,5)
}
function drift25(j,f,k,o){
 const m=rebound(k,o);
 if(j===9){
  const start=manual?0:f<.575?.225:.575,range=manual?1:f<.575?.32:.15;
  return 1+m.z*pct4(0,.86,(f-start)/range)
 }
 if(j===10)return f<.32?pct4(.02,.32,f):1+m.z*pct4(.32,.67,f);
 if(j===11)return 1+m.z*pct4(.1,.39,f);
 return interval4(j,f,[[0,1],[0,1],1,1,1,1,[1,1+k],[1+k,1+2*k],[1,1+2*k],m.end,[0,m.end],[1,m.end]])
}
function teachingArc26(k,i,s,f){
 const edge=PI/6;
 if(i===4)return pendulumAt(k,pct4(.02,.28,f));
 if(k>1)return pendulumAt(k,sat3((s+f)/1.67));
 const peak=Math.atan(k/sqrt(3));
 if(s>=2)return peak;
 pendulumAt(k,0);
 const values=angleTables.get(k);
 function time(a){
  const p=sqrt((a/edge+1)/2)*180;
  return mix(values[Math.floor(p)],values[Math.ceil(p)],p%1)
 }
 // Reach the bottom before discussing the residual tangential acceleration.
 const at0=time(0);
 if(!s)return f>=.97?0:pendulumAt(k,at0*pct4(.03,.97,f));
 if(f<=.39)return 0;
 if(f>=.85)return peak;
 return pendulumAt(k,mix(at0,time(peak),pct4(.39,.85,f)))
}
mdAt('2026_15').step=.01;
attach('2026_15',{marks:[[.6,'弧内峰值'],[1,'峰值在端点'],[1.8,'全程加速'],[3,'初始零张力']]});
attach('2025_15',{
 marks:o=>{const c=cornerK(o);return [[min(.35,fix(c*.92,3)),'先到下板'],[.62,'先碰右壁'],[c,'到右下角']]},
 help:'前几步按同一组示例尺寸计算。比较落点时依次演示先落下板、先碰右壁、恰到右下角三种情况。反弹系数 k 跟随比较对象更新，真实运动在第一次碰到边界时停止。虚线右板表示暂时忽略的边界。'
});
charts4('2025_15',[['竖直位移 / h',rowProgress4('2025_15',(j,f,t,k,o)=>{
 const kk=!manual&&j>=9?(j===9&&f<.575?.35:j===11?cornerK(o):.62):k,m=rebound(kk,o);
 return (m.pt(drift25(j,f,kk,o))[1]-m.y)/m.h
}),true],['Q / q',(x,v,o)=>x*(258/o.l)**2]]);
attach('2024_14',{anchors(d,t,v,i){if(i!==0)d.handle(406.38,336-v*.033,'调整峰值',(_,y)=>setV((336-y)/.033),16,false)}});
attach('2024_15',{help:'时间以交变电压周期计。按原题的约束，调节板间距时，板长、回旋半径、入射速度和所需电压会联动。能量与速度图取同一时刻。'});
attach('2024_5',{marks:[[7.072,'刚触及端盖'],[6,'转动示例']]});
mdAt('2024_6').step=.1;
mdAt('2025_3').step=.01;
mdAt('2025_1').def=-35;
attach('2025_1',{marks:[[-35,'远离'],[0,'零频移'],[35,'靠近']]});
attach('2026_5',{marks:o=>[[20,'A'],[50,'B'],[110,'C'],[120,'D'],[Math.ceil(120000/sqrt(2*o.H/o.gravity)-1e-8)/100,'跨越近缘'],[Math.floor(420000/sqrt(2*(o.H+1600)/o.gravity)+1e-8)/100,'到达远缘']]});
attach('2026_10',{marks:o=>[[.35,'小半径'],[1,'中半径'],[2.15,'大半径'],[.5*o.bfield,'相切'],[o.bfield*(1+o.aspect**2)/2,'过顶角']]});
// Moving labels use an independent line of text, away from the trajectory.
function labelPosition4(id,position){
 const draw=original4(id);
 attach(id,{draw(d,t,v,i,o){
  const layer={...d,txt:(name,x,y,...style)=>d.txt(name,...position(name,x,y,t,v),...style)};
  return draw(layer,t,v,i,o)
 }})
}
labelPosition4('2022_2',(name,x,y,t,v)=>{
 if(name!=='地球'&&name!=='火星')return [x,y];
 const dx=x-300-31*Math.sign(x-300),dy=y-228-18*Math.sign(y-228);
 const r=hypot(dx,dy),d=name==='地球'?72:r+34,tangent=name==='地球'?28:0;
 return [300+(d*dx-tangent*dy)/r,228+(d*dy+tangent*dx)/r]
});
labelPosition4('2022_12',(name,x,y)=>name==='局部伸长示意'?[165,154]:[x,y]);
labelPosition4('2026_2',(name,x,y)=>name==='晶片'?[40,y-42]:[x,y]);

return {paint,reset,toolbox,depth:depth4View,cornerK};})();
