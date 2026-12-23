// The home illustration is drawn only once at each viewport size.
(()=>{
 const canvas=document.createElement('canvas');
 canvas.id='firmament';canvas.setAttribute('aria-hidden','true');$('desk').prepend(canvas);
 const g=canvas.getContext('2d');let timer;
 function draw(){
  const w=innerWidth,h=innerHeight,s=Math.min(w/1440,h/800),r=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);g.setTransform(r,0,0,r,0,0);
  let seed=671234;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const dot=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()};
  function star(x,y,rad,col='#ffda8a'){
    let l=g.createRadialGradient(x,y,0,x,y,rad*5);
    l.addColorStop(0,col+'94');l.addColorStop(.3,col+'21');l.addColorStop(1,col+'00');dot(x,y,rad*5,l);
    let sphere=g.createRadialGradient(x-rad*.33,y-rad*.46,.1,x,y,rad*1.11);
    sphere.addColorStop(0,'#fffde5');sphere.addColorStop(.53,col);sphere.addColorStop(1,'#905a53');
    dot(x,y,rad,sphere)
  }
  for(let j=0;j<Math.min(315,Math.round(w*h/4714));j++){
    const x=rand()*w,y=rand()*h,a=.1+rand()**3*.51;
    dot(x,y,(.31+rand()*.77)*Math.max(.8,s),'rgba(244,235,255,'+a+')')
  }
  function orbit(cx,cy,a,b,tilt,alpha,pos){
    g.save();g.translate(cx,cy);g.rotate(tilt);
    g.strokeStyle='rgba(233,205,255,'+alpha+')';g.lineWidth=.82*Math.max(.9,s);
    g.beginPath();g.ellipse(0,0,a,b,0,0,2*Math.PI);g.stroke();
    if(pos!==null){
      const X=a*Math.cos(pos),Y=b*Math.sin(pos);
      g.beginPath();g.ellipse(0,0,a,b,0,pos-.41,pos+.09);g.strokeStyle='#ffd79080';g.stroke();
      star(X,Y,Math.max(2.35,3.3*s))
    }
    g.restore()
  }
  const v=Math.max(s,.58);
  const cx=w*.075,cy=h*.246;
  orbit(cx,cy,195*v,70*v,-.55,.17,1.07);
  orbit(cx,cy,195*v,70*v,.64,.11,4.91);
  orbit(cx,cy,275*v,119*v,-.55,.07,null);
  star(cx,cy,5.1*v);
  const x=w*.91,y=h*.685;
  orbit(x,y,236*v,119*v,-.94,.15,5.07);
  orbit(x,y,256*v,128*v,-.94,.08,null);
  orbit(x,y,178*v,78*v,-.94,.16,2.93);
  star(x,y,4*v,'#ccb7ff');
  let wave=g.createLinearGradient(0,0,w,0);
  wave.addColorStop(0,'#ad94fc55');wave.addColorStop(.27,'#c4aff008');wave.addColorStop(.68,'#9467e900');wave.addColorStop(1,'#baa6f66b');
  for(let j=0;j<16;j++){
   const f=j/15;g.beginPath();
   for(let i=0;i<=220;i++){
    const u=i/220;g.lineTo(w*u,h*(.836+f*.12-.072*Math.sin(u*11.6-f*2.2)+.067*Math.sin(4.1*u-.7)))
   }
   g.strokeStyle=wave;g.lineWidth=(j%6===0?1:.63)*Math.max(.8,s);g.stroke()
  }
 }
 draw();window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(draw,100)})
 const home=$('desk'),still=matchMedia('(prefers-reduced-motion: reduce), (hover: none)');
 function settle(){canvas.style.removeProperty('--parallax-x');canvas.style.removeProperty('--parallax-y')}
 home.addEventListener('pointermove',e=>{
  if(still.matches||e.pointerType!=='mouse'||home.classList.contains('flying'))return;
  canvas.style.setProperty('--parallax-x',((.5-e.clientX/innerWidth)*13).toFixed(2)+'px');
  canvas.style.setProperty('--parallax-y',((.5-e.clientY/innerHeight)*9).toFixed(2)+'px')
 },{passive:true});
 home.addEventListener('pointerleave',settle);still.addEventListener('change',settle)
})();
