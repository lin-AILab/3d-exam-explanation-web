// A local, silent timeline. Neither exploring another step nor dragging a
// parameter seeks the lesson, alters its answers or consumes its dwell time.
function openContrast(){
 if(lab.hidden||!md||line<0||popup.open)return;
 if(running)haltPlay();
 const id=year+'_'+n, fallback=introState4(id,current,line);
 const initial=fallback?fallback[0]:line;
 const valid=rows.map(([k,title],j)=>({k,title,j})).filter(({k,j})=>!introState4(id,k,j));
 if(!valid.length){note('本题没有适合对比的步骤');return}
 const start=valid.some(r=>r.j===initial)?initial:valid[0].j;
 const showUnit=md.unit?' '+studyEsc(md.unit):'';
 const marks=contrastEngine5.marks();
 const currentValue=+slider.value,firstValue=fallback?lessonValue4(id,rows[start][0],start,.88):currentValue;
 function alternate(v){
  if(id==='2026_15')return rows[start][0]===2?(v===3?1:3):(v<=1?1.8:.6);
  if(id==='2025_15')return v<.5?.62:.35;
  const suggested=marks.filter(([x])=>Math.abs(x-v)>=Math.max(md.step*.99,(md.max-md.min)*.10));
  if(suggested.length)return suggested[0][0];
  const span=md.max-md.min;
  return v<(md.max+md.min)/2?v+span*.35:v-span*.35
 }
 const initialValues=[firstValue,alternate(firstValue)];
 const pane=i=>`<section class="c5pane" data-pane="${i}">
  <div class="c5setting">
   <label for="c5num${i}"><b>${'AB'[i]}</b>${studyEsc(md.name)}</label>
   <input type="number" id="c5num${i}" aria-label="${'AB'[i]} 组${studyEsc(md.name)}" min="${md.min}" max="${md.max}" step="${md.step}"><span>${showUnit}</span>
  </div>
  <input type="range" aria-label="调整 ${'AB'[i]} 组${studyEsc(md.name)}" min="${md.min}" max="${md.max}" step="${md.step}">
  <canvas aria-label="${'AB'[i]} 组实验"></canvas>
  <div class="c5result"></div>
 </section>`;
 const options=valid.map(({j,title})=>`<option value="${j}">第 ${j+1} 步 · ${studyEsc(title)}</option>`).join('');
 openDialog(`<span class="c5title">同屏对比 <small>${studyEsc(question().title)}</small></span>`,
  `<div class="c5head"><select id="c5row" aria-label="选择比较步骤">${options}</select>
     <span>${fallback?'当前步骤参数固定，已选可调步骤':'两组共享同一步进度'} · 讲解已暂停</span>
   </div><div class="c5panes">${pane(0)}${pane(1)}</div>`,
  `<button id="c5play" class="primary" type="button"></button>
   <input id="c5clock" type="range" min="0" max="1000" step="1" aria-label="本步对比进度">
   <output id="c5time" for="c5clock"></output>
   <button id="c5reset" type="button">复位</button><button id="c5close" type="button">返回课堂</button>`,
  'contrast5');
 const panels=Array.from(popup.querySelectorAll('.c5pane'),node=>({
  range:node.querySelector('[type="range"]'),field:node.querySelector('[type="number"]'),
  canvas:node.querySelector('canvas'),result:node.querySelector('.c5result')
 }));
 const row=$('c5row'),clock=$('c5clock'),play=$('c5play'),time=$('c5time');
 let raf=0,anchor=0,continueRun=false;
 function fill(panel,value){
  panel.range.value=value;
  panel.field.value=panel.range.value;
  panel.range.setAttribute('aria-valuetext',panel.range.value+(md.unit||''))
 }
 function draw(){
  if(!popup.open||!row.isConnected)return;
  const j=+row.value,k=rows[j][0],f=+clock.value/1000;
  const [a,,b]=timeline[j],t=clamp((a+(b-a)*f-begins[k])/(begins[k+1]-begins[k]),0,.999999);
  const cue={row:j,sub:j-groupStart(k),count:rows.filter(r=>r[0]===k).length,f,title:rows[j][1]};
  for(const p of panels){
   const desc=contrastEngine5.draw(p.canvas,t,+p.range.value,k,cue);
   if(desc!==undefined&&p.result.textContent!==desc)p.result.textContent=desc
  }
  const percent=Math.round(f*100)+'%';
  if(time.textContent!==percent){time.textContent=percent;clock.setAttribute('aria-valuetext',percent)}
 }
 function label(){
  play.innerHTML=ic(raf?'pause':'play')+(raf?'暂停':continueRun?'继续':'同步演示');
  play.setAttribute('aria-label',raf?'暂停对比演示':continueRun?'继续对比演示':'同步演示当前步骤')
 }
 function stop(resumable=false){cancelAnimationFrame(raf);raf=0;continueRun=resumable;label()}
 const span=()=>clamp((timeline[+row.value][2]-timeline[+row.value][0])*500,3500,10000);
 function frame(now){
  if(!row.isConnected||!popup.open){stop();return}
  clock.value=Math.min(1000,Math.floor((now-anchor)*1000/span()));
  draw();
  if(+clock.value>=1000)stop();else raf=requestAnimationFrame(frame)
 }
 function reset(){
  stop();
  row.value=String(start);
  const progress=fallback||(activeCue?.f??0)<.08 ? .88 : activeCue.f;
  clock.value=Math.round(progress*1000);
  panels.forEach((p,i)=>fill(p,initialValues[i]));draw()
 }
 for(const p of panels){
  p.range.oninput=()=>{fill(p,p.range.value);draw()};
  p.field.onchange=()=>{fill(p,Number.isFinite(p.field.valueAsNumber)?p.field.valueAsNumber:p.range.value);draw()};
  p.field.onkeydown=e=>{if(e.key==='Enter')p.field.blur()}
 }
 row.onchange=()=>{stop();clock.value=880;draw()};
 clock.oninput=()=>{stop(+clock.value<1000);draw()};
 play.onclick=()=>{
  if(raf){stop(true);return}
  if(!continueRun)clock.value=0;
  anchor=performance.now()-span()*(+clock.value/1000);
  raf=requestAnimationFrame(frame);label()
 };
 $('c5reset').onclick=reset;
 $('c5close').onclick=()=>popup.close();
 const resize=new ResizeObserver(draw);panels.forEach(p=>resize.observe(p.canvas));
 function dispose(){
  // A close event from the previous menu can arrive after showModal().
  if(popup.open&&row.isConnected)return;
  cancelAnimationFrame(raf);resize.disconnect();popup.removeEventListener('close',dispose)
 }
 popup.addEventListener('close',dispose);
 reset()
}
