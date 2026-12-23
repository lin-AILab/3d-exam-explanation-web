model(2026,10,'半径 r/b',.2,2.8,.01,1,'',(d,t,v,i)=>{
 const {line,path,poly,rect,arrow,ball,txt,tag,glow,circle,guide,A,B,C,W,M}=d;
 const a=420,b=255,x=90,y=381,r=v*b;
 const stop=R=>R*2<=b?PI:R<(a*a+b*b)/(2*b)?Math.acos(1-b/R):Math.asin(a/R);
 const kind=R=>2*R<=b?1:R<(a*a+b*b)/(2*b)?2:3;
 let id=kind(r),ang=stop(r),u=ang*Math.min(1,.105+t*1.18);
 let point=(R,h)=>[x+R*Math.sin(h),y-R*(1-Math.cos(h))];
 const curve=(R,theta)=>Array.from({length:96},(_,k)=>point(R,k/95*theta));
 rect(x,y-b,a,b,'#228a9c42','#a1e4e8d9',1.5);
 poly([[x,y],[x,y-b],[x,y-b,30],[x,y,30]],'#87d7fe23','#aee9fb99',1);
 poly([[x,y-b],[x+a,y-b],[x+a,y-b,30],[x,y-b,30]],'#d8fdff21','#bdf4ffad',1);
 poly([[x+a,y],[x+a,y-b],[x+a,y-b,30],[x+a,y,30]],'#8dc8ff30','#bbf1fead',1);
 for(let k=0;k<10;k++)for(let j=0;j<6;j++){
  let xx=x+21+42*k,yy=y-21-42*j;
  circle(xx,yy,5,'#91e7f773',1.2);circle(xx,yy,1.1,'#c2faff9e',1.3,'#afffff80')
 }
 tag('匀强磁场  B  ⊙',149,39,B,20);tag(['','电子 1 · 左侧返回','电子 2 · 上侧出射','电子 3 · 右侧出射'][id],426,39,A,20);
 const [px,py]=point(r,u),[ex,ey]=point(r,ang);
 if(guide){
  for(let R of [.35*b,b,2.15*b]){
   if(kind(R)===id)continue;
   let p=point(R,stop(R));path(curve(R,stop(R)),'#bce4ffb3',1.8,true);ball(...p,4,B);
   if(kind(R)===1)txt('x₁',61,p[1],W);else if(kind(R)===2)txt('x₂',p[0],100,W);else txt('x₃',539,p[1],W)
  }
  path(curve(r,ang),'#fff6b8c2',2,true);
  let cy=y-r,portion=Math.min(1,(py-108)/Math.max(py-cy,1));
  if(cy>105){
   line(x,cy,x,y,B,1.5,true);ball(x,cy,4,B);txt('O′',64,cy,B);line(x,cy,px,py,B,1.6,true);
   if(px-x>65)txt('r',(x+px)/2,(cy+py)/2-14,B,22)
  }else if(cy<py)line(px,py,px+(x-px)*portion,py+(cy-py)*portion,B,1.6,true);
  if(id===1)txt('x₁',54,ey-21,A,23);
  if(id===2)txt('x₂',ex-19,101,A,23);
  if(id===3)txt('x₃',540,ey+20,A,23)
 }
 arrow(24,y,x,y,A,3);txt('e⁻',42,y-24,A,24);
 glow(curve(r,u),A,3.7);ball(ex,ey,4,A);ball(px,py,9,A,12);
 if(flags.force){
 let fx=px-68*Math.sin(u),fy=py-68*Math.cos(u);
 arrow(px,py,fx,fy,B,3);txt('F',clamp(fx-13,23,574),fy-10,B,22)
 }
 if(guide){
  let vx=px+49*Math.cos(u),vy=py-49*Math.sin(u);
  arrow(px,py,vx,vy,A,2.7);txt('v',clamp(vx+(id===3?-10:15),17,576),vy+(id===2?1:17),A,22);
  line(x,y+22,x+a,y+22,W,1.1);line(x,y+14,x,y+29,W,1.2);line(x+a,y+14,x+a,y+29,W,1.2);txt('a',300,423,W,21);txt('O',78,407,W,19);
  txt('b',22,250,W,21)
 }
 return 'r = '+v.toFixed(2)+' b　·　θ = '+(u*180/PI).toFixed(1)+'°　·　p = eBr'
});
model(2026,8,'角速度',.5,3,.1,2,'rad/s',(d,t,v)=>{
 let {A,B,C,W,M,line,ball,glow,circle,txt,arrow,tag,guide}=d;
 let angle=t*PI*v;
 tag('P、Q　r₁ = 1 m',145,45,A);tag('M、N　r₂ = 0.25 m',435,45,B);
 const at=(phi,r)=>[300+r*Math.cos(phi),245+r*Math.sin(phi)];
 for(let k=0;k<2;k++){
 let r=k?40:160,col=k?B:A;
 if(guide)circle(300,245,r,col,1.3,'transparent',true);
 let theta=angle-k*PI/2;
 line(...at(theta,r),...at(theta+PI,r),W,3);
 for(let j=0;j<2;j++){
  let a=theta+j*PI,[x,y]=at(a,r);
  glow(Array.from({length:32},(_,f)=>at(a-.58+.58*f/31,r)),col,2.5);
  arrow(x,y,...at(a,r*.54),C,k?2:3.5);
  if(guide)arrow(x,y,x-v*r*.224*Math.sin(a),y+v*r*.224*Math.cos(a),col,2.2);
  ball(x,y,k?9:13,col,6);txt((k?['M','N']:['Q','P'])[j],...at(a,r+27),col,19)
 }
 }
 ball(300,245,5,W);tag('a₁ : a₂ = 4 : 1',124,434,W,18);
 return 'a₁ = '+(v*v).toFixed(2)+' m/s²　·　a₂ = '+(v*v*.25).toFixed(2)+' m/s²'
});
model(2026,9,'外界折射率',1,1.65,.01,1,'',(d,t,v,i)=>{
 const {A,B,C,W,M,line,path,poly,circle,rect,arrow,txt,tag,glow,ball,guide}=d;
 let r=v<=1.00001,phi=Math.asin(Math.min(1,1/v))-PI/4;
 rect(16,254,568,204,r?'#d9e6ef11':'#1097b35c','transparent',0);
 poly([[160,93],[440,93],[440,269],[300,409],[160,269]],'#74bada38','#c7f1ff',2.2);
 rect(323,69,98,24,r?'#efc262':'#4f5073',W,1.4);
 tag('入射光',230,37,A);txt('探测器',375,44,W);
 if(guide){
 line(300,73,300,420,W,1.2,true);line(162,407,296,273,B,1.4,true);
 txt('45°',253,281,B);txt('n = √2',359,176,W,21)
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
});
