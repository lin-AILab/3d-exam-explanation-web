{
const {sin,cos,PI:p,sqrt,abs,min,max,asin,hypot}=Math,turn=2*p,rad=p/180;
const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j)),mix=(a,b,k)=>a+(b-a)*k;
const cyan='rgba(50,210,247,.12)',pink='rgba(255,105,128,.13)',gold='rgba(255,189,66,.13)',mist='rgba(202,234,255,.29)';
const wave=(a)=>.5-.5*cos(turn*a),sat=u=>min(1,max(0,u));
function bar(d,x,y,w,label,value,color){
 d.rect(x,y,195,11,mist,mist,1);d.rect(x,y,max(.5,w),11,color,color,1);
 d.txt(label,x,y-19,d.W,18,'left');d.txt(value,x+195,y-19,color,19,'right');
}
model(2023,1,'入射质子数',1,4,1,2,'',(d,t,v,i)=>{
 const {ball,circle,txt,tag,line,arrow,guide,A,B,C,W,M}=d;
 const u=sat((t-.1)/.5),f=sat((t-.59)/.17),k=wave(f/2);
 const nucleus=(n,j,z)=>{let r=17*sqrt(j),a=2.4*j;return [n+cos(a)*r,224+sin(a)*r,z]};
 const x=179+u*93,y=471-u*111;
 if(guide&&u<.9)arrow(y-50,224,x+100,224,A);
 for(let j=0;j<16;j++){
  const [x0,y0]=j<12?nucleus(x,j,0):nucleus(y,j-12,0);
  const [x1,y1]=nucleus(300,j,0);
  ball(mix(x0,x1,k),mix(y0,y1,k),17,j<12?(j%2?B:C):j-12<v?C:B,17*(j%3-1));
 }
 if(f>0&&f<1)circle(300,224,97+52*f,A,2);
 if(f<.2){txt('¹²₆C',x,108,W,27);txt('Y',y,128,A,25)}
 else tag(v===2?'¹⁶₈O · 氧核':'质量数 16，电荷数 '+(6+v),300,97,A,21);
 ball(145,365,8,C);txt('质子 '+(6+v),203,365,W);ball(360,365,8,B);txt('中子 '+(10-v),418,365,W);
 tag(v===2?'Y = α 粒子':'电荷数与氧核不符',300,426,v===2?B:C);
 return '核子数 12 + 4   ·   电荷数 6 + '+v;
});
model(2023,2,'偏离竖直',10,65,1,25,'°',(d,t,v,i)=>{
 const {txt,path,arrow,guide,arc,poly,ball,line,tag,A,B,C,W,M}=d;
 const a=v*rad,s=sin(a),c=cos(a),pt=(u,b)=>[280+s*u+c*b,238-c*u+s*b];
 poly([pt(-191,-56),pt(191,-56),pt(191,-30),pt(-191,-30)],cyan,B,2);
 for(let j=-158;j<=166;j+=50)ball(...pt(j,-41),4,B);
 poly([pt(-36,-25),pt(36,-25),pt(36,24),pt(-36,24)],gold,A,2);
 const force=(x,y,label,c)=>{arrow(280,238,x,y,c,4);txt(label,x+(x<269?-20:20),y+(y>238?14:-14),c,21)};
 if(guide){
   line(280,238,280,48,W,1,true);arc(280,238,120,-p/2,-p/2+a,W,2);
   txt(v+'°',280+142*sin(a/2),238-142*cos(a/2),W,18);
   const G=pt(-145*c,0);path([[280,238],G,[280,383]],M,1.7,true);
   ball(...pt(-145*c*wave(t),0),5,M);
 }
 force(280,383,'G',C);
 force(...pt(145*c,0),'f',A);
 force(...pt(0,65),'N',B);
 force(...pt(0,-65-145*s),'F',M);
 ball(280,238,7,W);
 tag('f = G cos θ',300,439,A);
 return '静摩擦力 f = '+c.toFixed(3)+' G';
});
model(2023,3,'上抛初速',3,11,.5,8,'m/s',(d,t,v,i)=>{
 const {line,arrow,ball,txt,tag,glow,path,rect,guide,A,B,C,W}=d;
 const g=9.8,T=2*v/g,s=t*T,h=v*s-.5*g*s*s,vy=v-g*s,y=400-h*51;
 rect(93,50,112,366,cyan,B,1.6);rect(81,413,136,13,gold,A,2);
 if(guide){line(149,55,149,400,W,1.5,true);line(90,400-51*v*v/(2*g),213,400-51*v*v/(2*g),A,1.5,true)}
 arrow(281,165,548,165,W);arrow(294,280,294,48,W);
 txt('v',271,55,B);txt('t',556,184,W);
 let pt=u=>[294+238*u,165-9*v*(1-2*u)];
 if(guide)path([pt(0),pt(1)],B,2,true);
 glow([pt(0),pt(t)],B);ball(...pt(t),6,B);
 arrow(281,327,548,327,W);arrow(294,430,294,296,W);txt('a',269,294,C);txt('t',557,347,W);
 line(294,398,532,398,C,2,true);glow([[294,398],[294+238*t,398]],C);ball(294+t*238,398,6,C);txt('−g',269,398,C);
 for(let j=0;j<11;j++)ball(149+16*cos(2.4*j),y+14*sin(2.4*j),5,B);
 ball(149,y,8,A);if(guide&&abs(vy)>.5)arrow(181,y,181,y-5*vy,B,3);
 return 'v = '+vy.toFixed(2)+' m/s   ·   a = −9.8 m/s²';
});
model(2023,4,'声波频率',.5,3,.1,1.5,'MHz',(d,t,v,i)=>{
 const {glow,arc,poly,rect,line,txt,guide,ball,path,tag,arrow,A,B,C,W}=d;
 const L=1.5/v,dist=36*L;
 rect(52,76,495,201,cyan,B,1.6);
 poly([[115,58],[228,58],[205,84],[138,84]],gold,A,2);
 rect(157,31,37,26,cyan,B,2);circleFish(424,195);
 function circleFish(x,y){poly([[x-40,y],[x-18,y-13],[x+6,y-11],[x+26,y],[x+41,y-14],[x+41,y+15],[x+26,y],[x+1,y+14],[x-21,y+11]],gold,A,2);ball(x-20,y-3,3,A)}
 for(let r=32+(t*240)%dist;r<228;r+=dist)arc(173,86,r,.27,.86,B,2);
 if(guide)line(173,86,386,195,W,1,true);
 const pt=u=>[60+470*u,360-35*sin(turn*(470*u/dist-4*t))];
 glow(seq(260,pt),B,2.3);
 const x=115+dist*(t*4%1);
 if(guide){line(x,319,x,409,A,2,true);line(x+dist,319,x+dist,409,A,2,true);line(x,409,x+dist,409,A,2)}
 txt('波长示意 · 放大',426,420,W,18);
 return '水中 λ = '+L.toFixed(2)+' mm   ·   v = 1500 m/s';
});
model(2023,5,'最大半径',.2,.7,.01,.5,'m',(d,t,v,i)=>{
 const {arc,line,txt,guide,ball,arrow,path,tag,poly,circle,glow,A,B,C,W}=d;
 const R=250*v,ox=278,oy=231;let k=10;
 for(const s of [-1,1]){
   const pts=seq(48,u=>[ox+8*s+s*R*sin(p*u),oy+R*cos(p*u)]);
   for(const z of [-13,13])poly(pts.map(([x,y])=>[x,y,z]),s<0?cyan:pink,s<0?B:C,1.7);
   for(const j of [0,12,24,36,48])path([[...pts[j],-13],[...pts[j],13]],s<0?B:C,1.4);
 }
 const vMax=1.602e-19*1.12*v/1.673e-27;
 let offset=.2154148830362157*R,points=[],part=t*k;
 for(let j=0;j<k;j++){
  let r=R*sqrt((j+1)/k),s=j%2===0?1:-1,lim=sat(part-j);
  const pts=seq(26,u=>[ox+s*(8+r*sin(p*u*lim)),oy+offset+s*r*(cos(p*u*lim)-1)]);
  if(lim>0||j===0)points.push(...pts);
  offset-=2*s*r;
 }
 glow(points,A,2);let [x,y]=points.at(-1);ball(x,y,9,A);
 if(guide){line(ox,42,ox,422,W,1,true);arrow(ox+8,oy,ox+8+R,oy,W);txt('R',ox+8+R*.55,oy-17,W)}
 txt('B = 1.12 T',480,66,B);
 tag('qvB = mv²/R',300,441,A);
 return '最大速率 '+(vMax/1e7).toFixed(2)+' × 10⁷ m/s';
});
model(2023,6,'副原匝比',1,3,.1,2,'',(d,t,v,i)=>{
 const {rect,line,txt,path,poly,glow,ball,arrow,guide,tag,A,B,C,W}=d;
 rect(182,94,236,195,cyan,B,2);rect(230,138,140,107,'rgba(15,27,40,.63)',B,2);
 const core=[[206,116],[394,116],[394,267],[206,267],[206,116]];
 if(guide)path(core,W,1.5,true);
 for(let j=0;j<12;j++){
   let u=(j/12+.116*sin(2*turn*t)+1)%1*4,h=Math.floor(u),a=core[h],b=core[h+1];
   ball(mix(a[0],b[0],u-h),mix(a[1],b[1],u-h),4,B);
 }
 for(const [s,n,c] of [[-1,6,A],[1,Math.round(6*v),C]]){
  const x=300+s*94;
  path([[x,128],[x+s*99,128],[x+s*99,254],[x,254]],c,2);
  for(let j=0;j<n;j++)line(x-35,130+j*119/(n-1),x+35,134+j*119/(n-1),c,3);
  txt(s===1?'副线圈':'原线圈',x,62,c,20);
 }
 d.circle(107,191,19,A,2,'#193039');txt('∿',107,191,A,22);rect(481,167,24,48,pink,C,3);
 txt('50 Hz',300,191,W);txt('220 V',119,300,A);txt(Math.round(220*v)+' V',477,300,C);
 const waveAt=u=>sin(turn*(2*u-2*t));
 for(const [n,c] of [[v,C],[1,A]])glow(seq(115,u=>[79+444*u,384+20*n*waveAt(u)]),c,2.7);
 if(guide)line(79,384,523,384,W,1,true);
 return '输出 '+(40/v).toFixed(1)+' A   ·   频率 50 Hz';
});
model(2023,7,'公转周期',1,4,.1,2,'年',(d,t,v,i)=>{
 const {circle,txt,ball,line,path,tag,guide,arrow,glow,A,B,C,W}=d;
 const R=85*Math.pow(v,2/3),a=(t*4/v-.5)*turn;
 if(guide)line(300,190,300,334,W,1,true);
 const orbit=u=>[300+R*sin(turn*u),174+.22*R*cos(turn*u),.975*R*cos(turn*u)];
 path(seq(100,orbit),B,2,true);
 const planet=()=>ball(...orbit(a/turn).slice(0,2),12,B,orbit(a/turn)[2]);
 if(cos(a)<0)planet();circle(300,174,68,A,1,gold);ball(300,174,54,A);if(cos(a)>=0)planet();
 txt('恒星 Q',300,76,A);txt('视线方向',367,279,W,18);
 const curve=u=>{
  let b=(u*4/v-.5)*turn,k=sat((65-abs(R*sin(b)))/24);
  return [71+466*u,343+58*(cos(b)>0?k:0)];
 };
 arrow(70,417,558,417,W);arrow(71,417,71,299,W);txt('亮度',72,278,W,18);txt('时间',536,442,W,18);
 path(seq(260,curve),B,2);glow(seq(200,u=>curve(t*u)),B,3);ball(...curve(t),6,A);
 return 'T = '+v.toFixed(1)+' 年   ·   r ≈ '+Math.pow(v,2/3).toFixed(2)+' AU（太阳质量）';
});
model(2023,8,'底端速率',3,8.9,.1,6,'m/s',(d,t,v,i)=>{
 const {arc,line,txt,ball,guide,arrow,rect,poly,glow,tag,A,B,C,W}=d;
 const R=255,a=(1-t*t)*p/2,X=340,Y=111,x=X-R*sin(a),y=Y+R*cos(a);
 arc(X,Y,R,p/2,p,W,5);line(X,Y+R,521,Y+R,W,5);
 if(guide){
  d.path([[85,111],[340,111],[340,366]],W,1.5,true);
  line(X,Y,x,y,mist,2,true);arrow(x,y,x+67*cos(a),y+67*sin(a),B,3);
  arrow(x,y,x+66*sin(a),y-66*cos(a),C,3);
 }
 txt('P',65,85,W);txt('Q',341,398,W);
 arc(X,Y,R,p/2+a,p,B,5);
 const pt=(u,b)=>[x+u*cos(a)+b*sin(a),y+u*sin(a)-b*cos(a)];
 poly([pt(-17,0),pt(17,0),pt(17,30),pt(-17,30)],gold,A,3);
 bar(d,353,97,195*v*v/80,'底端动能',(10*v*v).toFixed(1)+' J',A);
 bar(d,353,169,195*(1-v*v/80),'克服阻力',(800-10*v*v).toFixed(1)+' J',C);
 tag('N = '+(200+5*v*v).toFixed(1)+' N',455,261,A);
 return '底端 aₙ = '+(v*v/4).toFixed(2)+' m/s²';
});
model(2023,9,'电场强度',.5,2,.05,1,'倍',(d,t,v,i)=>{
 const {rect,circle,ball,guide,txt,arrow,line,tag,A,B,C,W}=d;
 let u=t<.5?2*t:2*t-1,progress=sat(u*v*2),k=t<.5?progress:1-progress,field=t<.5?1:-1;
 rect(112,57,376,16,cyan,B,2);rect(112,384,376,15,field>0?pink:cyan,field>0?C:B,2);
 circle(300,228,148,B,3,cyan);
 for(let j=0;j<7;j++)txt(field>0?'+':'−',147+51*j,416,field>0?C:B,23);
 for(let j=0;j<21;j++){
  let x=300+29*(j%7-3),z=101-26*Math.floor(j/7)-.0031*(x-300)**2,
  y=mix(228-z,228+z,k);
  ball(x-5,y,11,'#384250');circle(x-5,y,11,'#94a5b9',1.3);
  ball(x+7,456-y,10,'#f7fbff');
 }
 if(guide)for(const x of [100,500])arrow(x,228+65*field,x,228-65*field,A,3);
 txt('透明面板',300,34,W,18);
 tag('黑色 −',107,324,B,18);tag('白色 +',499,324,C,18);
 return '下电极'+(field>0?'带正电':'带负电')+'   ·   '+(k>.5?'白粒在上':'黑粒在上');
});
model(2023,10,'碰撞时间',.02,.08,.005,.04,'s',(d,t,v,i)=>{
 const {line,rect,txt,circle,arc,guide,ball,arrow,tag,A,B,C,W}=d;
 let phase=sat((t-.37)/.24),post=sat((t-.61)/.39),dx=20*v/.04,
 x=246-162*sat((.37-t)/.37)+130*post+dx*(.4*phase-.09*phase*phase),
 y=299+130*post+dx*.11*phase*phase,v1=.40-.18*phase,v2=.22*phase;
 rect(40,131,520,14,cyan,B,2);line(40,126,560,126,W,2);
 for(const [x0,color,name,speed] of [[x,A,'1',v1],[y,B,'2',v2]]){
  rect(x0-26,146,52,53,name==='1'?gold:cyan,color,3);txt(name,x0,172,color,25);
  line(x0,199,x0,221,color,3);arc(x0,235,14,-p/2,p*1.29,color,3);
  if(guide&&speed>0)arrow(x0,name==='1'?72:104,x0+200*speed,name==='1'?72:104,color,3);
 }
 bar(d,67,331,195*v1/.4,'v₁',v1.toFixed(2)+' m/s',A);
 bar(d,337,331,195*v2/.4,'v₂',v2.toFixed(2)+' m/s',B);
 tag(phase===0?'碰前':phase<1?'接触阶段 · 慢放':'共同运动',300,409,W);
 return '对滑块 2 的平均力 '+(.22/v).toFixed(2)+' N';
});
model(2023,11,'入射角',37,75,1,58,'°',(d,t,v,i)=>{
 const {rect,path,txt,line,guide,ball,arrow,arc,glow,tag,A,B,C,W}=d;
 const n=3.4/2.25,a=v*rad,b=asin(sin(a)/n),x=295,y=308,L=93,
 O=[x-L,y-L/Math.tan(b)],P=[x-L,y-L/Math.tan(a)],N=[x-L+(O[1]-77)*Math.tan(b),77],
 Q=[x+139*sin(a),y+139*cos(a)],S=[N[0]+55*sin(a),77-55*cos(a)],M=[x,y];
 rect(202,77,253,231,cyan,B,3);
 if(guide){
  line(x,156,x,438,W,1,true);line(...P,x,y,A,2,true);
  arc(x,y,66,p/2-a,p/2,A,2);arc(x,y,51,-p/2-b,-p/2,B,2);
  txt(v+'°',x+42,y+81,A,18);
 }
 const pts=[Q,M,O,N,S];
 glow(pts,C,3);
 for(let k=0;k<3;k++){
  let s=(3*t+k/3)%1*4,j=Math.floor(s);
  ball(mix(pts[j][0],pts[j+1][0],s-j),mix(pts[j][1],pts[j+1][1],s-j),5,A);
 }
 for(const [pt,name,dx,dy] of [[M,'M',-8,24],[P,'P',-21,0],[O,'O',-21,0],[N,'N',-4,-21],[Q,'Q',18,0]]){
  ball(...pt,4,W);txt(name,pt[0]+dx,pt[1]+dy,W);
 }
 tag('n = d₂ / d₁',116,402,B);
 return '折射角 '+(b/rad).toFixed(1)+'°   ·   n ≈ '+n.toFixed(2);
});
model(2023,12,'盐水电阻',100,400,5,100,'Ω',(d,t,v,i)=>{
 const {rect,txt,line,path,circle,ball,guide,arrow,tag,poly,A,B,C,W}=d;
 const on=t>=.5,I=30000/(v+150+(on?250:500));
 path([[109,227],[109,99],[172,99]],W,2);
 rect(147,90,108,66,cyan,B,2);rect(149,121,104,33,cyan,B,1);
 line(172,99,172,143,W,6);line(231,99,231,143,W,6);
 txt('样品池',201,61,B);
 path([[231,99],[486,99],[486,280],[371,280],[371,315]],W,2);
 line(377,99,377,280,W,2);
 const resistor=(x,y,label,vertical)=>{
  rect(x-(vertical?12:35),y-(vertical?31:12),vertical?24:70,vertical?62:24,'#1c303f',A,2);
  txt(label,x+(vertical?46:0),y+(vertical?0:-24),A,18);
 };
 resistor(377,228,'600 Ω',true);resistor(486,185,'200 Ω',true);
 circle(377,147,25,B,2,'#193642');txt('mA',377,147,B,18);
 line(109,238,109,365,W);line(85,227,133,227,W,3);line(98,238,120,238,W,3);
 txt('30 V',63,232,W,18);
 path([[109,316],[371,316],[371,365],[220,365]],W,2);line(109,365,167,365,W);
 resistor(284,316,'500 Ω');resistor(284,365,'500 Ω');
 line(167,365,220,on?365:337,on?B:C,3);ball(167,365,5,B);ball(220,365,5,B);txt('S₂',156,392,W,18);
 if(guide)for(let j=0;j<5;j++)ball(245+122*((t*I/10+j/5)%1),99,4,A);
 tag('总电流 '+I.toFixed(1)+' mA',271,432,A);
 return 'S₂ '+(on?'闭合':'断开')+'   ·   毫安表 '+(I/4).toFixed(1)+' mA';
});
model(2023,13,'膨胀倍数',2,6,.1,5,'倍',(d,t,v,i)=>{
 const {txt,path,arrow,line,circle,ball,tag,glow,guide,A,B,C,W}=d;
 const gamma=1+Math.log(1.9)/Math.log(5),vC=v**(gamma-1),f=sat(2*t),s=sat(2*t-1),V=mix(1,v,f-s),P=t<.5?1/V:vC/V**gamma;
 const xy=(u,r)=>[75+52*u,399-r*150];
 arrow(75,399,414,399,W);arrow(75,399,75,53,W);txt('p/p₀',71,31,W,18);txt('V/V₀',400,427,W,18);
 const piece=(u,a)=>[mix(1,v,u),a===1?1/mix(1,v,u):vC/(mix(1,v,u)**gamma)];
 for(const [idx,c] of [[1,B],[2,C]])path(seq(75,u=>xy(...piece(u,idx))),c,3);
 let [x,y]=xy(V,P);
 if(guide)path([[75,y],[x,y],[x,399]],A,1.5,true);
 ball(x,y,7,A);
 for(const [l,q,r] of [['A',1,1],['B',v,1/v],['C',1,vC]]){
  const [x,y]=xy(q,r);txt(l,x+15,y-17,W);ball(x,y,4,W);
 }
 const R=39*Math.cbrt(V);
 circle(487,210,R,B,2,cyan);
 for(let n=0;n<21;n++){
  let a=n*2.41+t*turn*((n%3)+1),r=.86*R*sqrt(n/20);ball(487+cos(a)*r,210+sin(a)*r,3,A);
 }
 tag(t<.5?'等温膨胀':'绝热压缩',488,344,t<.5?B:C);
 return 'p = '+P.toFixed(2)+' p₀   ·   T = '+(P*V).toFixed(2)+' T₀';
});
model(2023,14,'磁场基准',.5,2,.1,1,'T',(d,t,v,i)=>{
 const {rect,line,txt,guide,circle,arrow,path,ball,tag,A,B,C,W}=d;
 const s=3*t,h=194,q=s<1?(1-(1-s)**3)*.5:.5,L=106+h*q,b1=2*v*(1-sat(s-1)),b2=v*(1-sat(s-2));
 for(const [x0,b,c] of [[106,b1,B],[300,b2,C]]){
  rect(x0,113,h,h,x0===106?cyan:pink,c,1.5);
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    let x=x0+24+48*j,y=137+48*k,r=9*sqrt(b/2);
    if(r<.2)continue;
    if(x0===106){line(x-r,y-r,x+r,y+r,c,2);line(x-r,y+r,x+r,y-r,c,2)}
    else{circle(x,y,r,c,1.6);ball(x,y,2,c)}
  }
  txt((x0===106?'Ⅰ  ':'Ⅱ  ')+b.toFixed(2)+' T',x0+97,77,c);
 }
 rect(L,113,h,h,gold,A,4);txt('a',L-12,94,A,18);txt('b',L-12,326,A,18);
 if(guide&&s<1)arrow(L,210,L-61*(1-s)**2,210,A,3);
 const flux=b1*(1-q)-b2*q;
 line(81,395,544,395,W,1);
 let pt=u=>[81+460*u,395-27*(u<1/3?(2-1.5*(1-(1-3*u)**3)):u<2/3?1.5-3*u:1.5*(u-1))];
 path(seq(150,pt),B,2.5);ball(...pt(t),6,A);txt('Φ',55,362,B);txt('3τ',543,425,W);
 return 't = '+s.toFixed(2)+'τ   ·   Φ/h² = '+flux.toFixed(2)+' T';
});
model(2023,15,'带速',1,3,.1,2,'m/s',(d,t,v,i)=>{
 const {line,txt,path,glow,guide,rect,circle,poly,ball,arrow,tag,A,B,C,W}=d;
 const y=285,x=318,L=1,scale=88,g=10,flight=sqrt(2/g),r=v*flight*scale;
 rect(58,74,170,20,cyan,B,2);
 for(let n=0;n<8;n++)line(61+20*n+18*(t*14%1),76,61+20*n+18*(t*14%1),93,B,2);
 const pt=u=>[228+67*sin(turn*2.75*u),74+211*u,59*cos(turn*2.75*u)*sat(u*15)];
 path(seq(150,pt),W,5);
 line(161,y,x,y,W,5);line(x,y,x,380,W,2);
 line(50,381,568,381,W,3);line(x+r,376,x+2*r,376,B,6);ball(x+1.5*r,376,5,A);
 if(guide)for(const j of [1,2])path(seq(64,u=>[x+j*u*r,y+88*u*u]),j===1?B:A,1.7,true);
 const q=sat((t-.62)/.36);
 function box(delay,c,name,multiple){
  let u=(t-delay)/.44,z=0,ax=0,ay=0;
  if(u<0){ax=158+u*165;ay=74}
  else if(u<.21){ax=158+70*u/.21;ay=74}
  else if(u<.81){[ax,ay,z]=pt((u-.21)/.6)}
  else {ax=mix(161,delay?289:x,sat((u-.81)/.19));ay=y}
  if(t>=.62){ax=x+r*multiple*q+(delay?-13:13)*(1-q);ay=y+88*q*q}
  const panel=[[ax-13,ay-26],[ax+13,ay-26],[ax+13,ay],[ax-13,ay]];
  poly(panel.map(([m,n])=>[m,n,z-10]),'#172d3c',c,2);
  for(const [m,n] of panel)path([[m,n,z-10],[m,n,z+10]],c,1.6);
  poly(panel.map(([m,n])=>[m,n,z+10]),'#172d3c',c,2);
  if(abs(z)<12)txt(name,ax,ay-13,c,18);
  else ball(ax,ay-13,5,c,z+10);
 }
 box(.18,B,'B',1);box(0,A,'A',2);
 txt('M',234,41,W);txt('N',331,300,W);
 txt('碰撞后',438,92,W);tag('A   '+(2*v).toFixed(1)+' m/s',441,135,A);tag('B   '+v.toFixed(1)+' m/s',441,191,B);
 txt('平台高 1 m',254,336,W,18);txt('圆盘中心',x+1.5*r,417,B,18);
 return '圆心水平距离 '+(1.5*r/scale).toFixed(2)+' m';
});
}
