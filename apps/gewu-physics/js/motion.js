const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
let flight=null;
function endFlight(){
 if(!flight)return;
 flight.onfinish=null;flight.cancel();flight=null;
 $('desk').classList.remove('flying');$('desk').hidden=true;
 $('ripple')?.remove()
}
function lift(j){
 endFlight();
 if(reduceMotion.matches||!$('desk').getClientRects().length)return;
 const target=document.querySelector('#book .qblock[data-q="'+j+'"]');
 if(!target)return;
 const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.49;
 const desk=$('desk');desk.classList.add('flying');
 desk.style.transformOrigin=x+'px '+y+'px';
 const ring=document.createElement('div');ring.id='ripple';desk.append(ring);ring.style.left=x+'px';ring.style.top=y+'px';
 ring.animate([{scale:.25,opacity:0},{scale:2,opacity:.93,offset:.21},{scale:9,opacity:0}],{duration:720,easing:'ease-out',fill:'forwards'});
 flight=desk.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+(.17*(innerWidth*.38-x))+'px,0) scale(1.10)',opacity:.94,offset:.22},{transform:'translate('+(innerWidth*.38-x)+'px,'+(innerHeight*.45-y)+'px) scale(1.62)',opacity:0}],{duration:710,easing:'cubic-bezier(.42,0,.24,1)',fill:'forwards'});
 flight.onfinish=endFlight
}
