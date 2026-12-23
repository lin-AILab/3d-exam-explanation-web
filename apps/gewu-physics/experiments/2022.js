{
const {sin,cos,atan2,PI:p,pow,sqrt,abs,min,max,hypot,log10}=Math,turn=2*p,rad=p/180;
const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j)),mix=(a,b,k)=>a+(b-a)*k;
const cyan='rgba(50,210,247,.12)',pink='rgba(255,105,128,.13)',gold='rgba(255,189,66,.13)',mist='rgba(202,234,255,.28)';
const wave=(a)=>.5-.5*cos(turn*a);
function bar(d,x,y,w,label,value,color){
 d.rect(x,y,195,11,mist,mist,1);d.rect(x,y,max(.5,w),11,color,color,1);
 d.txt(label,x,y-19,d.W,18,'left');d.txt(value,x+195,y-19,color,19,'right');
}
model(2022,1,'两绳夹角',35,125,1,60,'°', (d,t,v,i)=>{
 const {line,txt,guide,ball,arrow,path,tag,arc,rect,A,B,C,W,M}=d;
 const a=v*rad/2,x=205*sin(a),y=192+205*cos(a),f=2*cos(a);
 line(190,39,410,39,W,4);
 for(let j=200;j<410;j+=18)line(j,38,j+10,28,W,2);
 line(300,39,300,192,W,3);
 rect(257-x,y,86+2*x,17,gold,A,2);
 for(const s of [-1,1]){
  line(300,192,300+s*x,y,W,3);ball(300+s*x,y,6,A);
  const dx=s*72*sin(a),dy=72*cos(a);
  if(guide){line(300+dx,192+dy,300,192+dy,M,2,true);line(300+dx,192+dy,300+dx,192,M,2,true)}
  arrow(300,192,300+dx,192+dy,B,4);
  txt(s<0?'F₁':'F₂',300+dx+s*39,192+dy,B,24);
  txt(s<0?'A':'B',300+s*x,y+40,W);
 }
 arrow(300,192,300,192-72*f,A,5);
 txt('F',330,178-72*f,A,25);
 ball(300,192,8,W);txt('O',274,171,W);
 arc(300,192,38,p/2-a,p/2+a,C,3);
 if(guide){
  const u=wave(t);line(300,192,300,192+72*f*u,C,3,true);
  if(u>.2)ball(300,192+72*f*u,4,C);
 }
 txt(v+'°',300,257,C);tag('F = 2F₁ cos(θ/2)',300,445,A);
 return '竖绳拉力  '+f.toFixed(3)+' F₁';
});
model(2022,2,'公转周期',1.3,2.3,.01,1.88,'年',(d,t,v,i)=>{
 const {circle,txt,guide,ball,arrow,tag,A,B,C,W}=d;
 const rr=pow(v,2/3),R=104*rr;
 circle(300,228,104,B,1.5,'transparent',true);
 circle(300,228,R,C,1.5,'transparent',true);
 circle(300,228,43,A,1,gold);ball(300,228,33,A);
 for(const [r,a,c,n] of [[104,turn*t*v,B,'地球'],[R,turn*t+.8,C,'火星']]){
  const x=300+r*cos(a),y=228-r*sin(a);
  if(guide){
   arrow(x,y,x-54*sin(a)*sqrt(104/r),y-54*cos(a)*sqrt(104/r),c,3);
   arrow(x,y,x-62*cos(a)*(104/r)**2,y+62*sin(a)*(104/r)**2,A,3);
  }
  ball(x,y,r===104?12:10,c);
  txt(n,x+(x>300?31:-31),y+(y>228?18:-18),c,19);
 }
 txt('向心加速度',100,428,A,18);txt('切向速度',500,428,B,18);
 return 'r火/r地 = '+rr.toFixed(2)+'   ·   a火/a地 = '+(1/rr**2).toFixed(2);
});
model(2022,3,'起滑坡角',20,49,1,34,'°',(d,t,v,i)=>{
 const {line,txt,path,arrow,tag,ball,guide,glow,poly,A,B,C,W}=d;
 const a=v*rad,h=134*Math.tan(a),y=62+h,L=75,D=80,vel=sqrt(2*10*h),t1=vel/(10*sin(a)),t2=t1+L/vel,t3=t2+sqrt(2*D/10),s=t*t3;
 const q=269+vel*(t3-t2);
 const pos=u=>u<t1?[60+134*(u/t1)**2,62+h*(u/t1)**2]:u<t2?[194+vel*(u-t1),y]:[269+vel*(u-t2),y+5*(u-t2)**2];
 path([[60,62],[194,y],[269,y],[q,y+D],[555,y+D]],W,3);
 if(guide)path(seq(45,u=>pos(u*t3)),A,2,true);
 for(const [n,x0,y0] of [['M',60,62],['N',194,y],['P',269,y],['Q',q,y+D]])txt(n,x0,y0+22,W,18);
 const [x0,y0]=pos(s);
 glow(seq(30,u=>pos(s*u)),B);ball(x0,y0-9,10,B);
 let a0=s<t1?10*sin(a):s<t2?0:10;
 if(a0>0&&guide)arrow(x0,y0-9,x0+(s<t1?50*cos(a)*sin(a):0),y0-9+(s<t1?50*sin(a)**2:50),C);
 const xx=u=>60+475*u/t3,yy=val=>427-7.6*val;
 arrow(60,427,557,427,W);arrow(60,427,60,326,W);
 const y1=yy(10*sin(a));
 path([[60,y1],[xx(t1),y1],[xx(t1),427],[xx(t2),427],[xx(t2),351],[535,351]],C,3);
 ball(xx(s),yy(a0),6,A);txt('a',42,336,C);txt('t',565,446,W);
 return ['斜坡','水平','平抛'][s<t1?0:s<t2?1:2]+'  ·  a = '+a0.toFixed(2)+' m/s²';
});
model(2022,4,'线圈匝数比',1.1,2.2,.1,1.6,'倍',(d,t,v,i)=>{
 const {path,txt,arrow,rect,ball,poly,arc,guide,glow,circle,A,B,C,W}=d;
 const a=turn*t*2,X=323,Y=140,pt=(x,y)=>[X+x*cos(a)-y*sin(a),Y+x*sin(a)+y*cos(a)];
 if(guide){circle(X,Y,102,W,1,'transparent',true);arrow(X+90,Y-53,X+102,Y-25,W)}
 for(const [s,c,name] of [[-1,C,'N'],[1,B,'S']]){
  poly([pt(0,-19),pt(s*90,-19),pt(s*90,19),pt(0,19)],s<0?pink:cyan,c,3);
  txt(name,...pt(s*65,0),c,22);
 }
 ball(X,Y,5,W);
 for(let j=0;j<Math.round(6*v);j++)rect(206-5*j,103,4,74,gold,A,2);
 for(let j=0;j<6;j++)rect(285,250+6*j,76,5,cyan,B,2);
 txt('n₁',100,143,A,24);txt('n₂',394,270,B,24);
 arrow(59,377,548,377,W);txt('t',560,377,W);
 for(const [c,k,b] of [[A,v,0],[B,1,-p/2]]){
  let pt=u=>[65+465*u,377-32*k*sin(turn*u*2+b)];
  if(guide)path(seq(100,u=>pt(u)),c,1,true);
  glow(seq(100,u=>pt(u*t)),c,3);ball(...pt(t),6,c);
 }
 return 'E₁/E₂ = '+v.toFixed(1)+'   ·   Δφ = 90°';
});
model(2022,5,'量子数 n',2,28,1,20,'',(d,t,v,i)=>{
 const {path,ball,txt,line,circle,glow,arrow,tag,guide,A,B,C,W,M}=d;
 const E=13.6/v**2,R=65+2.25*v,a=turn*min(.5,t)*2,r=R+max(0,t-.5)*244;
 if(guide)for(const rr of [41,R])circle(300,187,rr,M,1.5,'transparent',true);
 ball(300,187,25,C);txt('+',300,187,W,25);
 if(t<.5){
   let x=43+2*t*(257+R);
   glow(seq(60,u=>[x-68+68*u,187+9*sin(turn*(u-1)*3)]).filter(o=>o[0]>16),A);
   ball(x,187,6,A);
 }
 ball(300+r*cos(a),187-r*sin(a),10,B);
 txt(t<.5?'束缚态':'电离',300,44,t<.5?B:A);
 const pos=val=>60+120*(2+log10(val)),borders=[.01,1.65,3.26,100];
 for(let k=0;k<3;k++){
  const x=pos(borders[k]),w=pos(borders[k+1])-x;
  d.rect(x,370,w,14,[gold,cyan,pink][k],[A,B,C][k],2);
  txt(['红外','可见','紫外'][k],x+w/2,409,[A,B,C][k],18);
 }
 let x=pos(E);arrow(x,335,x,364,W);tag(E.toPrecision(3)+' eV',x,319,A,18);
 txt('光子能量 · 对数轴',300,445,W,18);
 return '电离能  '+E.toPrecision(3)+' eV  ·  '+(E<1.65?'红外线':E<3.26?'可见光':'紫外线');
});
model(2022,6,'发射速度',8,18,.5,10,'m/s',(d,t,v,i)=>{
 const {line,txt,tag,poly,glow,guide,ball,path,arrow,rect,A,B,C,W}=d;
 const L=8,k=52,s=min(1,t/.91),time=s*L/v,x=86+L*k*s,y=100+4.9*time**2*k;
 rect(36,91,50,18,cyan,B,2);path([[43,110],[40,135],[60,135],[65,111]],B,4);
 line(502,41,502,52,W);line(455,41,548,41,W,4);
 poly([[521,y-55],[502,y],[487,y+44],[555,y+44]],gold,A,3);
 if(guide){
  path(seq(60,u=>[86+416*u,100+4.9*(u*L/v)**2*k]),B,2,true);
  line(86,100,502,100,W,1,true);line(86,y,502,y,C,2,true);
  arrow(302,102,302,max(109,y),C);
 }
 txt('L = 8 m',301,73,W);txt('P',478,y-22,A);
 glow(seq(40,u=>[86+416*u*s,100+4.9*(u*time)**2*k]),B);ball(502,y,6,A);ball(x,y,9,B);
 line(35,432,562,432,W,2);
 tag('共同下落 '+(4.9*time**2).toFixed(2)+' m',225,385,C);
 return (s===1?'命中 P':'飞行中')+'   ·   t = '+time.toFixed(2)+' s';
});
model(2022,7,'偏转角',25,80,1,60,'°',(d,t,v,i)=>{
 const {line,txt,guide,circle,poly,tag,arrow,glow,ball,A,B,C,W}=d;
 const a=v*rad,R=188/sin(a),h=R*(1-cos(a));
 const pt=u=>{let s=u<.5?1:-1,b=abs(u-.5)*2*a;return[300-s*R*(sin(a)-sin(a-b)),240+s*R*(cos(a-b)-cos(a))]};
 poly([[110,73],[110,407],[490,407]],pink,C,1);
 poly([[110,73],[490,73],[490,407]],cyan,B,1);
 for(let x=143;x<=460;x+=64)for(let y=106;y<=380;y+=66){
  if(abs(y-240-.88*(x-300))<23)continue;
  if(y>240+.88*(x-300)){line(x-5,y-5,x+5,y+5,C,2);line(x-5,y+5,x+5,y-5,C,2)}
  else{circle(x,y,7,B,1.5);ball(x,y,2,B)}
 }
 txt('−z',78,345,C);txt('+z',523,133,B);txt('俯视 · xy 平面',300,441,W);
 if(guide){
  d.path(seq(85,pt),W,2,true);
  const bounds=[[110,73],[490,73],[490,407],[110,407],[110,73]];
  for(const z of [-55,55])d.path(bounds.map(([x,y])=>[x,y,z]),mist,1.45,true);
  for(const [x,y] of bounds.slice(0,-1))d.path([[x,y,-55],[x,y,55]],mist,1.45);
 }
 glow(seq(70,u=>pt(t*u)),A);const [x,y]=pt(t),b=(1-abs(1-2*t))*a,s=t<.5?1:-1;
 if(guide){arrow(x,y,x+52*cos(b),y-52*sin(b),A);arrow(x,y,x-55*s*sin(b),y-55*s*cos(b),W)}
 ball(x,y,11,A);
 return '转角 '+v+'°   ·   z 恒定   ·   '+(t<.5?'向左偏转':'向右偏转');
});
model(2022,8,'电场强度',.6,1.5,.05,1,'倍',(d,t,v,i)=>{
 const {line,txt,ball,arrow,path,guide,glow,tag,A,B,C,W}=d;
 const k=20*v,fn=u=>{let a=4*p*u;return [366-k*(1-cos(a)),240+2*p*k-k*(a-sin(a))]};
 for(let y=60;y<450;y+=55)for(let x=70;x<560;x+=55){
  line(x-4,y-4,x+4,y+4,'rgba(110,211,255,0.52)',1.5);line(x-4,y+4,x+4,y-4,'rgba(110,211,255,0.52)',1.5);
 }
 if(guide)txt('B ⊗',493,75,W,18);
 for(let y=100;y<440;y+=90)arrow(62,y,62+125*v,y,B,2);
 txt('E',87,79,B);
 if(guide){line(366,45,366,435,W,2,true);path(seq(130,fn),W,2,true)}
 for(const [u,n] of [[0,'M'],[.25,'N'],[1,'P']]){
  let [x,y]=fn(u);ball(x,y,5,W);txt(n,x+(n==='N'?-22:22),y,W);
 }
 let [x,y]=fn(t);
 glow(seq(110,u=>fn(t*u)),A);
 if(guide){arrow(x,y,x-v*55,y,C,3);txt('F电',x-v*55-20,y+13,C,18)}
 ball(x,y,11,A);
 return '电场力向左   ·   磁场力做功为 0';
});
model(2022,9,'坡角',12,34,1,30,'°',(d,t,v,i)=>{
 const {path,line,txt,rect,poly,ball,arc,guide,arrow,tag,A,B,C,W}=d;
 const a=v*rad,H=226*sin(a),s=t*14,u=min(1,s/4),m=max(0,(s-4)/10),x=529-226*u-226*m*cos(a),y=359-H*m,theta=s<4?0:a;
 const g=(x1,y1)=>[x+x1*cos(theta)-y1*sin(theta),y+x1*sin(theta)+y1*cos(theta)];
 path([[529,359],[303,359],[303-226*cos(a),359-H]],W,5);
 if(guide){line(303-226*cos(a),359,303,359,W,1,true);arc(303,359,90,p,p+a,A,2);txt(v+'°',181,348,A)}
 poly([g(-31,-14),g(-31,-35),g(-12,-53),g(25,-53),g(31,-14)],cyan,B,3);
 for(const s of [-19,19])ball(...g(s,-9),8,A);
 if(guide)arrow(...g(-8,-63),...g(s<4?-22:-76,-63),B,3);
 const grav=5000*2*sin(a),fr=5700-grav;
 bar(d,69,103,194*grav/5700,'上坡增势能',Math.round(grav)+' J',A);
 bar(d,334,103,194*fr/5700,'上坡克服摩擦',Math.round(fr)+' J',C);
 tag(s<4?'平路  5 m/s':'上坡  2 m/s',300,419,B);
 return '牵引力 '+(s<4?'40':'285')+' N   ·   t = '+s.toFixed(1)+' s';
});
model(2022,10,'行进方向',0,90,5,0,'°',(d,t,v,i)=>{
 const {line,arrow,txt,circle,path,guide,poly,ball,tag,A,B,C,W}=d;
 const a=v*rad,D=145,center=u=>[382-D*cos(a)*u,232-D*sin(a)*u],x=382-D*cos(a)*t,y=232-D*sin(a)*t;
 path([[382,57,-71],[382,415,-71]],A,5);
 poly([[374,401,-71],[390,401,-71],[382,421,-71]],A,A,1);
 if(guide){
   for(const y0 of [120,244,345])path(seq(81,u=>[382+98*cos(turn*u),y0,-71+98*sin(turn*u)]),mist,1.3,true);
 }
 poly([[60,74],[535,74],[535,390],[60,390]],cyan,'rgba(115,219,253,.45)',1.5);
 for(let x0 of [145,218,291,473]){
  for(let y0=117;y0<=380;y0+=73){
   if(x0<382){line(x0-5,y0-5,x0+5,y0+5,C,2);line(x0-5,y0+5,x0+5,y0-5,C,2)}
   else{circle(x0,y0,8,B,2);ball(x0,y0,2,B)}
  }
 }
 if(guide)line(382,57,382,411,A,1.5,true);txt('I',408,408,A);
 if(guide){
  path([[237,87],[237,232],[382,232],[237,87]],W,1.5,true);
  for(const [l,x0,y0] of [['P',382,232],['M',237,87],['N',237,232]]){ball(x0,y0,5,W);txt(l,x0+15,y0-16,W)}
  line(382,232,...center(1),A,2,true);
 }
 circle(x,y,47,A,4,gold);ball(x,y,5,A);
 let flux=0;
 for(let j=-46;j<=46;j+=2){let z=382-x+j;flux+=sqrt(47**2-j*j)*z/(71**2+z*z)}
 tag('线圈俯视图',300,439,W);
 return '偏离 PN '+v+'°   ·   |Φ| 相对值 '+(abs(flux)/24.5).toFixed(2);
});
model(2022,11,'反弹速率比',.6,.95,.01,.8,'',(d,t,v,i)=>{
 const {line,txt,ball,guide,rect,arrow,tag,glow,A,B,C,W}=d;
 const s=t*(1+v),h=s<1?1-s*s:2*v*(s-1)-(s-1)**2,y=391-315*h,gate=328;
 rect(65,407,237,18,pink,C,2);rect(75,306,24,43,cyan,B,2);rect(259,306,24,43,cyan,B,2);
 if(guide)line(179,64,179,400,W,1,true);
 if(abs(y-gate)>16)glow([[100,gate],[258,gate]],B,3);
 else{line(100,gate,163,gate,B,4);txt('遮光',179,276,B,18)}
 ball(179,y,16,A);txt('光电门',179,449,B);
 bar(d,341,136,195*.8,'首次动能','80%',A);
 bar(d,341,224,195*(v*v-.2),'二次动能',Math.round(100*(v*v-.2))+'%',B);
 bar(d,341,312,195*(1-v*v),'碰撞损耗',Math.round(100*(1-v*v))+'%',C);
 txt('以释放时势能为基准',438,382,W,18);
 return '遮光时间比 t₂/t₁ = '+sqrt(.8/(v*v-.2)).toFixed(2);
});
model(2022,12,'绳长',51.1,51.98,.01,51.8,'cm',(d,t,v,i)=>{
 const {line,txt,ball,rect,guide,arrow,path,glow,tag,A,B,C,W}=d;
 const s=v-51,X=111+396*s,Y=389-150*s,R=1.132+.2475*s;
 const jx=215+284*s;
 rect(70,68,27,67,cyan,B,2);rect(jx,68,27,67,cyan,B,2);
 line(98,100,jx,100,A,11-4*s);ball(98+(jx-98)*(t*3%1),100,6,W);
 if(guide)arrow(jx+10,54,min(557,jx+60),54,B);
 txt('A',84,155,B);txt('B',jx+13,155,B);txt('局部伸长示意',293,151,W,18);
 arrow(111,408,541,408,W);arrow(111,408,111,201,W);
 txt('R/kΩ',73,201,B,18);txt('L/cm',540,436,W,18);
 line(111,389,507,239,B,3);
 for(const u of [.1,.3,.5,.7,.9])ball(111+396*u,389-150*u,4,B);
 txt('51.00',110,434,W,18);txt('52.00',479,434,W,18);
 if(guide)path([[111,Y],[X,Y],[X,408]],A,2,true);
 ball(X,Y,8,A);txt(R.toFixed(2),75,Y,A);
 return 'Rₓ ≈ '+R.toFixed(2)+' kΩ  ·  L = '+v.toFixed(2)+' cm';
});
model(2022,13,'初速度',8,12,.2,10,'m/s',(d,t,v,i)=>{
 const {rect,line,txt,ball,guide,arrow,tag,path,A,B,C,W}=d;
 const V=sqrt(v*v-36),u=V/4,t1=(v-V)/15,t2=u/10,s=t*(t1+2*t2),k=149,h=s<t1?0:u*(s-t1)-5*(s-t1)**2;
 const y=399-k*h,y1=s<t1?384-k*(v*s-7.5*s*s):y-193.8;
 line(58,414,324,414,W,4);
 rect(182,y-216,12,217,cyan,B,2);
 rect(154,y-221,68,12,cyan,B,2);rect(148,y,80,14,cyan,B,2);
 rect(162,y1-15,52,30,gold,A,3);txt('m',188,y1,A);
 if(guide){
  line(117,399,117,220,W,1,true);txt('1.2 m',76,309,W);
  let yt=399-k*u*u/20;line(145,yt,324,yt,C,1.5,true);
  arrow(256,y1,256,y1-10*(s<t1?v-15*s:u-10*(s-t1)),A);
 }
 txt('碰前速度',425,107,W);tag(V.toFixed(2)+' m/s',425,146,A);
 txt('共同初速度',425,224,W);tag(u.toFixed(2)+' m/s',425,262,B);
 txt('最大升高',425,336,W);tag((u*u/20).toFixed(3)+' m',425,376,C);
 return (s<t1?'滑块上滑':s<t1+t2?'杆与块上升':'杆与块回落')+'  ·  h = '+max(0,h).toFixed(3)+' m';
});
model(2022,14,'速率比',.4,1.8,.05,1.4,'',(d,t,v,i)=>{
 const {rect,line,txt,ball,guide,arrow,tag,circle,A,B,C,W}=d;
 const aY=105,bY=372,meeting=(bY+v*aY)/(1+v),u=min(1,t/.58);
 rect(80,50,440,13,pink,C,3);rect(80,412,440,13,cyan,B,3);
 for(const x of [121,202,283,364,445]){
  txt('+',x,34,C);txt('−',x,443,B);
  if(guide&&x!==283)arrow(x,90,x,382,W,1.6);
 }
 if(t<.58){
  const y1=mix(aY,meeting,u),y2=mix(bY,meeting,u);
  ball(300,y1,13,A);ball(300,y2,13,B);
  txt('A',268,y1,A);txt('B⁻',334,y2,B);
  if(guide){arrow(262,y1+15,262,y1+55,A);arrow(342,y2-15,342,y2-15-40*v,B)}
 }else{
  let y=meeting-145*(v-1)/Math.cbrt(2)*(t-.58)/.42;
  ball(300,y,16.38,B);txt('2m₀',257,y,A);
  if(guide&&abs(v-1)>.001)arrow(341,y,341,y-84*(v-1),B,3);
 }
 tag('h₂ / h₁ = '+v.toFixed(2),460,208,A,18);
 return '合并终速 '+(abs(v-1)/Math.cbrt(2)).toFixed(2)+' v₁   ·   '+(v>1?'上升':v<1?'下沉':'静止');
});
model(2022,15,'潜水深度',1,25,.5,10,'m',(d,t,v,i)=>{
 const {rect,path,line,txt,ball,guide,tag,poly,arrow,A,B,C,W}=d;
 const h=wave(t/2)*v,ratio=1+h/10,V=300/ratio,y=127+200/ratio;
 rect(49,87,501,331,cyan,B,1);path(seq(96,u=>[49+501*u,87+3*sin(turn*(6*u-t))]),B,3);
 path([[205,383],[205,355],[153,333],[153,127],[305,127],[305,333],[253,355],[253,383]],W,4);
 rect(154,128,150,y-128,gold,A,1);line(154,y,305,y,A,3);
 for(let n=0;n<22;n++)ball(166+123*wave(t*3+.393*n),137+(y-147)*wave(t*5+.841*n),3,A);
 if(guide){arrow(179,369,179,y+11,B);arrow(277,369,277,y+11,B)}
 txt('气体体积',429,178,W);tag(V.toFixed(1)+' mL',429,217,A);
 txt('瓶内水量',429,283,W);tag((380-V).toFixed(1)+' mL',429,324,B);
 txt('pV = 常量',300,448,W);
 return '水深 '+h.toFixed(1)+' m   ·   p = '+ratio.toFixed(2)+' p₀';
});
model(2022,16,'入射角',10,78,1,45,'°',(d,t,v,i)=>{
 const {poly,txt,guide,path,circle,line,glow,arrow,ball,arc,tag,A,B,C,W}=d;
 const a=v*rad,b=Math.asin(min(1,sqrt(2)*sin(a))),X=300,Y=237,R=177;
 poly(seq(72,u=>[X+R*cos(p*u),Y+R*sin(p*u)]),cyan,B,2);
 circle(X,Y,R,W,3);txt('空气',111,136,W);txt('液体',110,348,B);
 if(guide){line(X,48,X,426,W,1,true);arc(X,Y,53,p/2,p/2+a,A,3)}
 const pt=r=>r<0?[X+r*R*sin(a),Y-r*R*cos(a)]:v>=45?[X+r*R*sin(a),Y+r*R*cos(a)]:[X+r*R*sin(b),Y-r*R*cos(b)];
 glow([pt(-1),[X,Y],pt(1)],A);
 if(v===45)line(X,Y,X+R,Y,C,4);
 for(let j=0;j<5;j++)ball(...pt(((j/5+t)%1)*2-1),5,A);
 ball(...pt(-1),11,C);
 tag(v>=45?(v===45?'临界状态':'全反射'):'折射角 '+(b/rad).toFixed(1)+'°',300,447,A);
 return 'n = √2   ·   临界角 45°';
});
}
