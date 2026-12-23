'use strict';
const $ = id => document.getElementById(id);
if (location.protocol === 'file:') {
  const lesson = $('htmlDownload');
  lesson.removeAttribute('download');
  lesson.querySelector('use').setAttribute('href', '#play');
  lesson.querySelector('span').textContent = '打开 HTML 成品';
  $('accessTip').textContent = '打开 HTML 离线听课，或用 Skill 制作其他科目的课件。';
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stars = document.querySelector('.stars');
let seed = 32;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
for (let i=0; i<145; i++) {
  const dot = document.createElement('i'), size = .6 + random() * 2;
  dot.style.cssText = `left:${100*random()}%;top:${100*random()}%;width:${size}px;height:${size}px;opacity:${.13+.48*random()}`;
  stars.append(dot);
}

// Orthographic projection of circular motion. The directional vectors have
// independent display scales. With a fixed radius their lengths scale as ω and ω².
const c = $('orbit').getContext('2d');
c.scale(2,2);
const origin = [300, 227];
function project(u,v) {
  return [origin[0]+.94*u-.19*v,origin[1]-.342*u-.522*v];
}
function position(a, radius=188) {
  return project(radius*Math.cos(a),radius*Math.sin(a));
}
function line(a,b,color,w=1) {
  c.beginPath(); c.moveTo(...a); c.lineTo(...b);
  c.lineWidth=w; c.strokeStyle=color; c.stroke();
}
function disk(p,r,color) {
  c.fillStyle=color;
  c.beginPath(); c.arc(...p,r,0,Math.PI*2); c.fill();
}
function glow(p,r,color) {
  const g=c.createRadialGradient(...p,0,...p,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  disk(p,r,g);
}
function ring(r,color,w=1,low=0,high=Math.PI*2) {
  c.beginPath();
  for (let i=0; i<=160; i++) c.lineTo(...position(low+i*(high-low)/160,r));
  c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function arrow(start,end,color,label,offset) {
  const a=Math.atan2(end[1]-start[1],end[0]-start[0]);
  c.save();
  line(start,end,color,2.3);
  c.translate(...end); c.rotate(a);
  c.fillStyle=color;c.beginPath();c.moveTo(1,0);c.lineTo(-11,5);c.lineTo(-8,0);c.lineTo(-11,-5);c.closePath();c.fill();
  c.rotate(-a);c.font='italic bold 22px Georgia, serif';c.textAlign='center';
  c.fillText(label,...offset); c.restore();
}
function ball(p,r) {
  glow(p,r*2.4,'#ffb43d9c');
  const g=c.createRadialGradient(p[0]-.36*r,p[1]-.45*r,.04*r,...p,r);
  for(const [at,col] of [[0,'#fffdea'],[.23,'#ffe8a1'],[.56,'#fbb740'],[.8,'#d46a24'],[.94,'#ffad34'],[1,'#fff1ab']])g.addColorStop(at,col);
  disk(p,r,g);
}
const base=document.createElement('canvas');
base.width=1200;base.height=940;
function backdrop(){
  glow(origin,215,'#b071ff66');
  const rim=c.createLinearGradient(0,70,0,389);
  rim.addColorStop(0,'#875cff44');rim.addColorStop(.62,'#895bdd18');rim.addColorStop(1,'#c497ff55');
  ring(243,'#b095ff77',.9);c.fillStyle=rim;c.fill();
  for(let r=38;r<244;r+=30)ring(r,'#c6acff37',.7);
  for(let i=0;i<120;i++){
    const a=i*Math.PI/60;
    line(position(a,244),position(a,i%10?249:257),i%10?'#c8b6fa75':'#f2d8ff',i%10?1:1.8);
    if(i%5===0)line(origin,position(a,242),'#dfcdff30',.8);
  }
  c.setLineDash([3,6]);ring(273,'#ffc96c80',1);
  line(project(-302,0),project(302,0),'#cfbeffa0');
  line(project(0,-334),project(0,334),'#cfbeffa0');
  c.setLineDash([]);
  c.save();c.shadowColor='#b679ff';c.shadowBlur=23;
  ring(188,'#aa7cff80',9);ring(188,'#f4eaff',2.1);
  ring(242,'#c7b3ff',1.7,Math.PI,Math.PI*2);
  c.restore();
  disk(origin,6,'#fff8dc');glow(origin,18,'#ffdf95');
  for(const a of [.6,1.95,3.9,4.85]){
    const p=position(a,273);glow(p,18,'#ffcf68');disk(p,3.4,'#fff5d9');
  }
  c.font='italic 23px Georgia,serif';c.fillStyle='#f0e4ff';c.fillText('O',origin[0]-25,origin[1]+22);
  c.fillStyle='#ffe1a1'; c.font='italic 26px Georgia,serif';c.fillText('v = ωr',72,105);
  c.fillStyle='#d2c4ff';c.font='italic 24px Georgia,serif';c.fillText('aₙ = ω²r',434,363);
  base.getContext('2d').drawImage(c.canvas,0,0);
}
backdrop();
let speed = +$('omega').value, angle=.16, playing=!reduced, last, frame;
function paint() {
  c.clearRect(0,0,600,470);
  c.drawImage(base,0,0,600,470);
  const p=position(angle);
  c.setLineDash([5,6]);line(origin,p,'#f7d8a5cc',1.6);c.setLineDash([]);
  for(let i=0;i<55;i++){
    const q=position(angle-i*.024);
    disk(q,2+(55-i)*.055,`rgba(255,210,105,${(55-i)*.012})`);
  }
  // Callouts placed beyond the ball to keep short vectors visible.
  const r=position(angle+Math.PI/2,1), t=[r[0]-300,r[1]-227];
  const tangent=Math.hypot(...t), radial=Math.hypot(origin[0]-p[0],origin[1]-p[1]);
  const anchor=(dir,d)=>[p[0]+dir[0]*d,p[1]+dir[1]*d];
  const inwards=[(300-p[0])/radial,(227-p[1])/radial];
  const unitT=t.map(v=>v/tangent);
  const vec=(u,d,color,label,side)=>arrow(anchor(u,26),anchor(u,26+d),color,label,[u[0]*16-side*u[1]*15,7+u[1]*16+side*u[0]*15]);
  vec(unitT,86*speed*tangent,'#fff1af','v',1);
  vec(inwards,51*speed*speed*radial/188,'#86f7ff','aₙ',-1);
  ball(p,24);
}
function tick(now){
  if(last!=null) angle=(angle+Math.min(.06,(now-last)/1000)*speed)%(2*Math.PI);
  last=now;paint();frame=requestAnimationFrame(tick);
}
function update(){
  $('toggle').setAttribute('aria-label',playing?'暂停运动':'继续运动');
  $('toggle').querySelector('use').setAttribute('href',playing?'#pause':'#play');
  cancelAnimationFrame(frame);last=null;
  if(playing&&!document.hidden)frame=requestAnimationFrame(tick);
  else paint();
}
$('omega').oninput=()=>{
  speed=+$('omega').value;
  $('omegaValue').textContent=speed.toFixed(1)+' rad/s';
  paint();
};
$('toggle').onclick=()=>{playing=!playing;update()};
document.addEventListener('visibilitychange',update);
update();
const choices=document.querySelectorAll('.choices button');
// Keep the large walkthrough out of the first screen's network queue.
const preview = $('gif');
if ('IntersectionObserver' in window) {
  const tour = new IntersectionObserver(entries => {
    if (!entries.some(item => item.isIntersecting)) return;
    tour.disconnect();
    if (!preview.hasAttribute('src')) preview.src = preview.dataset.src;
  }, {rootMargin: '160px'});
  tour.observe(preview);
} else preview.src = preview.dataset.src;
const instructions={
  flip:'按年份切换广东卷，从翻页浏览进入选题列表。',
  experiment:'拖动实验滑块，调整参数后恢复跟随讲解。',
  board:'观察板书逐步展开，对照同一步的字幕和实验画面。',
  study:'收藏题目并标记疑难，在学习中心查看收藏和疑难步骤。',
  physics:'2026 年第 8 题，两组小球绕同一轴转动，比较它们的运动。'
};
for(const b of choices)b.onclick=()=>{
  choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  $('gif').src='media/'+b.dataset.file+'.gif';
  $('gif').alt=instructions[b.dataset.file];
};
$('gif').alt=instructions.flip;
$('replay').onclick=()=>{ preview.src=preview.getAttribute('src') || preview.dataset.src; };
let copyTimer;
$('copyBtn').onclick=async()=>{
  const label=$('copyBtn').querySelector('span');
  const value=$('prompt').textContent;
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(value);
    label.textContent='已复制';
  } catch {
    const range=document.createRange();range.selectNodeContents($('prompt'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    label.textContent='请手动复制';
  }
  copyTimer=setTimeout(()=>label.textContent='复制',2500);
};
