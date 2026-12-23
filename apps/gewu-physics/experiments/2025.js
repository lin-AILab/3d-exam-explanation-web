{
const {sin,cos,sqrt,PI:p,abs,min,max,tan,asin}=Math,rad=p/180,tau=2*p;
const series=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n)), clip=x=>max(0,min(1,x)), fix=(x,n=2)=>Number(x.toFixed(n)), ice='rgba(73,202,250,.13)',metal='rgba(255,196,94,.17)',faint='rgba(228,235,255,.43)';
const xy=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
model(2025,1,'声源速度',-60,60,5,35,'m/s',(d,t,v)=>{
 const {line,arrow,circle,arc,txt,tag,poly,rect,ball,A,B,C,W,guide}=d;
 const pos=u=>232+v*2.9*(u-.5),x=pos(t),y=234;
 for(let j=-9;j<14;j++){
  let u=j/13,r=(t-u)*986;if(r<1||r>510)continue;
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
 line(507,213,507,299,B,5);circle(507,214,13,W,2,B);txt('接收器',507,337,B);txt('声源  440 Hz',195,337,A);
 tag('接收频率  '+fix(440*340/(340-v),1)+' Hz',300,417,A);
 return v===0?'相对静止  ·  无频移':v>0?'靠近接收器  ·  频率升高':'远离接收器  ·  频率降低';
});
model(2025,2,'输电电压',5,20,1,10,'kV',(d,t,k)=>{
 const {line,rect,glow,path,txt,ball,circle,tag,guide,A,B,W,C}=d,I=1000/k;
 rect(49,178,96,129,ice,B,3);for(let j=1;j<=3;j++)line(49,178+32*j,145,178+32*j,B,1.5);for(let j=1;j<=2;j++)line(49+32*j,178,49+32*j,307,B,1.5);
 rect(208,122,121,225,metal,A,3);rect(243,156,52,155,'rgba(32,46,58,.6)',A,2);
 for(let j=0;j<2;j++){let n=j?Math.round(k):4;let x=j?314:225;
 path(series(n*16,z=>[x+33*sin(z*tau*n),158+144*z+4*cos(z*tau*n)]),j?B:A,2.8)}
 for(let y of [153,309]){path([[97,y===153?178:307],[97,y],[226,y]],W,2);line(313,y,512,y,W,2);if(guide)for(let j=0;j<4;j++)ball(341+j*43+sin(tau*3*t)*92/k,y,4.6,B)}
 rect(479,179,66,105,ice,B,3);line(512,153,512,179,W);line(512,284,512,309,W);
 for(let j=0;j<4;j++)line(495,198+j*21,529,198+j*21,B);
 rect(367,141,67,24,metal,C,2.4);txt('5 Ω',402,111,C);
 txt('400 V',95,114,A);txt('变压器',272,386,A);txt('变电站',512,349,B);tag('损耗 '+fix(5*I*I/1000,1)+' kW',430,424,C);
 return 'I = '+fix(I,1)+' A  ·  压降 '+fix(I*5,1)+' V';
});
model(2025,3,'光子能量',1,6,.1,3.5,'eV',(d,t,v)=>{
 const {rect,line,txt,tag,ball,glow,arrow,guide,A,B,W,C}=d;
 for(let [j,work] of [[0,2.2],[1,4.3]]){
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
 return '光电效应  ·  '+(v<2.2?'均未发射':v<4.3?'仅甲发射':'甲、乙均发射');
});
model(2025,4,'棱镜顶角',10,39,1,28,'°',(d,t,v)=>{
 const {line,arrow,txt,tag,poly,glow,path,ball,arc,guide,A,B,W}=d;
 const a=rad*v,n=1.51,b=asin(n*sin(a))-a,x=219,y=209,h=153,z=x+h*tan(a);
 poly([[x,y-h],[x,y+h+28],[x+(2*h+28)*tan(a),y+h+28]],ice,B,3);
 if(guide){line(z-59*cos(a),y+59*sin(a),z+149*cos(a),y-149*sin(a),faint,1.8,true);line(z,y,560,y,faint,1.8,true);
 arc(z,y,70,0,b,A,2.5);arc(x,y-h,62,p/2-a,p/2,B,2.5);txt('α',x+13,y-h+84,B);txt('β',z+93,y+17,A)}
 const end=xy(z,y,207,b);glow([[47,y],[z,y],end],A,3);arrow(83,y,152,y,A,3);arrow(...xy(z,y,150,b),...end,A,3);
 let u=t*(z-47+207);ball(...(u<z-47?[47+u,y]:xy(z,y,u-z+47,b)),7,W);
 txt('入射光',104,172,A);txt('出射光',503,349,A);tag('n = '+n,283,436,B);
 return '折射角 '+fix((a+b)/rad,1)+'°  ·  偏转 '+fix(b/rad,1)+'°';
});
model(2025,5,'近日距',2,7,.5,5,'AU',(d,t,f)=>{
 const {line,circle,glow,path,txt,tag,arrow,ball,guide,A,B,W}=d;
 const a=(7+f)/2,e=(7-f)/(7+f),r=168,h=r*sqrt(1-e*e),sun=300+e*r,pt=E=>[300+r*cos(E),233+h*sin(E)];
 let E=t*tau;for(let j=0;j<7;j++)E-=(E-e*sin(E)-t*tau)/(1-e*cos(E));
 let R=a*(1-e*cos(E)),[x,y]=pt(E);
 path(series(144,u=>pt(u*tau)),B,2.5);glow(series(32,u=>pt(E-.43+.43*u)),B,4);
 if(guide){line(130,233,470,233,faint,1.5,true);line(x,y,sun,233,A,1.8,true);
 let dx=sun-x,dy=233-y,len=Math.hypot(dx,dy),F=min(.77,64*f*f/(R*R*len));arrow(x,y,x+F*dx,y+F*dy,A,3.5)}
 for(let k=0;k<12;k++)line(...xy(sun,233,23,k*p/6),...xy(sun,233,29,k*p/6),A,2);
 ball(sun,233,18,A);ball(x,y,9,B);txt('远日点',80,233,W);txt('近日点',519,233,W);
 tag('周期 '+fix(sqrt(a**3),1)+' 年',300,438,B);
 return '距离 '+fix(R)+' AU  ·  a / a地 = '+(1/R**2).toFixed(3);
});
model(2025,6,'加速电压',1,6,.5,2,'kV',(d,t,U)=>{
 const {line,glow,path,txt,tag,ball,circle,arrow,guide,A,B,W,C}=d;
 const q=[194,382],P=[406,382];
 const R=64,cent=[[194,318],[300,135],[406,318]];

 const nodes=cent.map(([x,y],j)=>series(40,s=>xy(x,y,R,p/2+(j+s)*tau/3)));
 let all=[P,q];for(let j=0;j<3;j++){all.push(...nodes[j]);const [x,y]=cent[j];if(guide){circle(x,y,46,B,1.6,ice,true);for(let z=0;z<6;z++)circle(...xy(x,y,29,z*p/3),3,B,1.5,B)}}
 path(all,W,15);path(all,'#26384b',10);line(...q,...P,A,9);arrow(337,382,265,382,W,3);
 txt('P',406,415,A);txt('Q',194,415,A);txt('B ⊙',300,137,B);txt('加速区',300,419,A);
 const z=t*(1.8+.16*U),cycles=z+.8*z*z+1.1*U*z*z/8,k=Math.floor(cycles),phase=cycles%1;
 const route=[P,q,...nodes[0],...nodes[1],...nodes[2]],lens=route.slice(1).map(([x,y],i)=>Math.hypot(x-route[i][0],y-route[i][1])),L=lens.reduce((a,b)=>a+b,0);
 let rem=L*phase,idx=0;while(idx<lens.length-1&&rem>lens[idx])rem-=lens[idx++];
 const pos=route[idx].map((v,j)=>v+(route[idx+1][j]-v)*rem/max(.0001,lens[idx]));
 ball(...pos,10,A);tag('第 '+(k+1)+' 圈',300,265,B);
 return '累计增能 '+fix(U*(k+min(1,L*phase/212)))+' keV  ·  单价离子';
});
model(2025,7,'恢复系数',.2,1,.1,.5,'',(d,t,e)=>{
 const {line,txt,arrow,path,ball,tag,guide,A,B,W}=d,T=t*(1+e),at=u=>u<=1?u:u-1-e;
 const dx=T<=1?T*T:1-2*e*(T-1)+(T-1)**2;
 line(56,159,544,159,W,3);let x=255,y=303;
 arrow(72,y,552,y,W,1.6);arrow(94,419,94,186,W,1.6);txt('v',65,193);txt('t',546,327);txt('t₁',244,326);
 if(guide)line(x,186,x,414,faint,1.6,true);
 for(let [label,a,col,X] of [['M',66,A,273-119*(1-dx)],['N',-99,B,307+178.5*(1-dx)]]){
 ball(X,141,17,col);txt(label,X,89,col);
 if(guide){let Y=a>0?105:121;arrow(X,Y,X+Math.sign(a)*62,Y,col,3)}
 let r=[[94,y],[x,y-a],[x,y+a*e],[x+161*e,y]];
 path(r,col,3.1);ball(94+161*T,y-a*at(T),7,col)
 }
 tag('碰后动能保留 '+fix(e*e*100,1)+'%',317,444,A);
 return '总动量为零  ·  t = '+T.toFixed(2)+' t₁';
});
model(2025,8,'切面倾角',20,60,1,45,'°',(d,t,v)=>{
 const {line,arrow,txt,tag,path,poly,ball,glow,guide,A,B,W,C}=d;
 const a=v*rad,w=sqrt(10*tan(a)/.4),b=w*1.25*t,pt=s=>[300+156*cos(s),244+57*sin(s),115*sin(s)];
 path(series(78,u=>[47+506*u,327-187*(2*u-1)**2]),W,3);
 path(series(110,u=>pt(u*tau)),B,2.5);glow(series(25,u=>pt(b-.58+.58*u)),A,3);
 const [x,y,z]=pt(b);
 if(guide){path([[300,244,0],[x,y,z]],faint,1.6,true);
 const vec=(u,v,color)=>{let angle=Math.atan2(v,u);path([[x,y,z],[x+u,y+v,z]],color,3.5);poly([[x+u,y+v,z],...[-.45,.45].map(k=>[x+u-14*cos(angle+k),y+v-14*sin(angle+k),z])],color,color,1)};
 vec(0,76,C);vec(-76*tan(a)*cos(b),-76-27*tan(a)*sin(b),B);
 txt('mg',x+19,y+94,C);txt('N',x-76*tan(a)*cos(b)+15,y-92-27*tan(a)*sin(b),B)}
 ball(300,244,4,W);ball(x,y,13,A,z);
 tag('R = 0.4 m',300,78,B);txt('线速度 '+fix(.4*w)+' m/s',300,410,A,23);
 return 'ω = '+fix(w)+' rad/s  ·  a = '+fix(10*tan(a))+' m/s²';
});
model(2025,9,'称重电流',1,3,.1,2,'A',(d,t,I)=>{
 const {line,rect,arrow,circle,txt,tag,path,ball,guide,A,B,C,W}=d;
 const weigh=t<.5,y=235+(weigh?0:(t-.5)*123);
 rect(90,y,420,107,ice,B,1);
 for(let x=120;x<500;x+=40)for(let j=0;j<3;j++){let Y=y+19+j*34;line(x-4,Y-4,x+4,Y+4,B,1.6);line(x-4,Y+4,x+4,Y-4,B,1.6)}
 path([[289,184],[178,184],[178,316],[422,316],[422,184],[311,184]],W,4);
 line(300,122,300,184,A,4);line(212,123,388,123,A,6);
 if(weigh){rect(249,94-11*I,102,27+11*I,metal,A,2.4);line(287,184,313,184,W,4);txt('m',300,106-6*I,A);arrow(178,197,178,248,A,3);
 let k=(t*I*2)%1;ball(178+244*k,316,6,A);if(guide){arrow(300,316,300,316-40*I,C,4);txt('F',320,299-40*I,C)}}
 else{if(guide){arrow(536,y,536,y+77,B,3);txt('v',554,y+51,B)}txt('E',300,212,A)}
 txt(weigh?'通电平衡':'开路测量',106,89,B);
 tag(weigh?'总重 '+fix(2*I)+' N':'E = BLv = 0.40 V',300,443,A);
 return '示例  BL = 2 T·m  ·  物块 '+fix(.2*I-.1)+' kg';
});
model(2025,10,'拉力变化率',1,4,.25,2,'N/s',(d,t,k)=>{
 const {line,poly,arrow,txt,tag,path,glow,ball,circle,arc,guide,A,B,C,W}=d;
 const T=4*t,F=18-k*T,x=290+46*t,y=222,dx=F*sqrt(3)/2*9,dy=F*4.5,mg=88.2;
 for(let j of [-1,1]){
 const X=x+101*j;
 line(x+25*j,y-3,X,y-38,W,7);line(X,y-38,X,y-53,B,6);
 path(series(40,u=>[X+49*cos(u*tau),y-51+8*sin(u*tau)]),B,1.5,true);
 let a=t*tau*14*j;line(X+48*cos(a),y-51+8*sin(a),X-48*cos(a),y-51-8*sin(a),B,4);
 }
 poly([[x-47,y-21],[x+47,y-21],[x+30,y+12],[x-30,y+12]],ice,W,2.7);ball(x,y,9,B);
 if(guide){line(x-dx,y,x-dx,y+dy,faint,1.6,true);line(x-dx,y,x,y,faint,1.6,true);arc(x,y,56,p-rad*30,p,A,2)}
 arrow(x,y,x-dx,y+dy,A,4);arrow(x,y,x,y+mg,C,4);arrow(x,y,x+dx,y-dy-mg,B,4);
 txt('F',x-dx-20,y+dy+10,A,23);txt('mg',x+22,y+mg+14,C,22);txt('空气作用力',x+dx+8,max(34,y-dy-mg-20),B,19);
 tag('拉力冲量 '+fix((18-k*T/2)*T)+' N·s',298,409,A);
 return 't = '+T.toFixed(1)+' s  ·  F = '+fix(F,1)+' N  ·  水平匀速';
});
model(2025,11,'恢复系数',0,1,.001,.333,'',(d,t,e)=>{
 const {line,rect,txt,tag,path,circle,arrow,ball,guide,A,B,W}=d,u=2*t;
 const x=309+min(0,u-1)*158+max(0,u-1)*(1-e)*79,y=238-max(0,u-1)*(1+e)*79;
 line(42,305,560,305,W,4);
 for(let [j,g] of [['B',196],['A',418]]){
  line(g,156,g,308,faint,2,true);rect(g-12,142,24,22,ice,B,2.6);txt('光电门 '+j,g,115,B);ball(g,163,4,B)
 }
 for(let [z,col,label,v] of [[x,A,'2',u<1?1:(1-e)/2],[y,B,'1',u<1?0:(1+e)/2]]){
 rect(z-35,241,70,41,ice,col,2.6);txt(label,z,261,col,22);
 line(z,240,z,187,col,7);
 for(let h of [-20,20]){circle(z+h,294,10,col,3,ice);ball(z+h,294,4,W)}
 if(guide&&v>0)arrow(z,212,max(35,z-70*v),212,col,3);
 }
 const r=(1+e*e)/2;txt('动能保留率',123,387,W);rect(204,373,306,28,ice,B,1.5);rect(204,373,306*r,28,metal,A,2);
 tag(fix(r*100,1)+'%',352,430,A);
 return u<1?'碰前  ·  小车 2 速度 1 m/s':'碰后  ·  v₁ = '+fix((1+e)/2,3)+'，v₂ = '+fix((1-e)/2,3)+' m/s';
});
model(2025,12,'线圈电流',.1,.56,.02,.48,'A',(d,t,I)=>{
 const {line,arrow,rect,path,circle,txt,tag,glow,ball,guide,A,B,C,W}=d, field=30*I+.2,k=5*(field/15)**2,angle=31*(1-Math.exp(-k*t))/k;
 circle(173,242,120,B,3,ice);circle(173,242,20,W,3,metal);
 for(let j=0;j<8;j++){let a=angle+j*p/4;line(...xy(173,242,21,a),...xy(173,242,115,a),B,2.1)}
 ball(...xy(173,242,97,angle),9,A);
 rect(228,190,74,104,metal,A,2);for(let i=0;i<3;i++)for(let j=0;j<4;j++)circle(243+20*i,210+22*j,1.5+I*4,A,2,A);
 arrow(359,365,359,95,W,1.7);arrow(342,365,556,365,W,1.7);txt('B / mT',368,71);txt('I / A',531,390);
 let x=359+320*I,y=365-field*13.8;
 if(guide){line(x,365,x,y,faint,1.7,true);line(359,y,x,y,faint,1.7,true)}
 path([[391,321],[538,130]],B,3);ball(x,y,8,A);txt('铝盘',168,89,B);
 tag('相对转速  '+fix(100*Math.exp(-k*t),1)+'%',195,427,A);
 return 'B ≈ '+fix(field,1)+' mT  ·  斜率 30 mT/A';
});
model(2025,13,'铸型液高',0,16,1,4,'cm',(d,t,v)=>{
 const {line,rect,path,txt,tag,arrow,ball,guide,A,B,C,W}=d,h=v*clip(t*1.3),a=h/4,z=333+6*a,y=243-6*h,m=100*20/(20-h),P=m+.5*(15+h+a);
 rect(71,278,434,127,ice,B,2.7);rect(71,z,434,405-z,metal,A,2.3);
 rect(267,123,109,120,ice,B,2.7);rect(267,y,109,243-y,metal,A,1.6);
 rect(309,243,25,140,metal,A,2.4);line(321,123,321,83,B,4);line(302,90,340,90,C,7);
 txt('密封',388,90,C);txt('铸型室',441,146,B);
 if(guide){line(64,333,501,333,faint,1.3,true);arrow(159,232,159,301,B,3);txt('注气',157,210,B);
 arrow(443,241,443,y,A,2.6);txt('h',474,(y+243)/2,A)}
 txt(fix(m,1)+' kPa',180,144,B);line(233,144,267,144,B,1.6,true);
 txt('金属液',177,384,A);tag('气室 '+fix(P,1)+' kPa',300,445,A);
 return '密封后  ·  上升 '+fix(h)+' cm  ·  下降 '+fix(a)+' cm';
});
model(2025,14,'加速度',.5,3,.1,1,'m/s²',(d,t,v)=>{
 const {line,arrow,rect,path,txt,tag,ball,poly,circle,guide,A,B,C,W}=d;
 const h=.05,x=h*t*t,T=t*sqrt(2*h/v),y=236-123*t*t,F=45*(1-t*t),speed=v*T;
 path([[71,386],[71,366],[130,329],[130,236]],B,4);path([[201,236],[201,329],[260,366],[260,386]],B,4);
 rect(132,y,66,120,metal,A,3);
 line(165,y,165,y-78,W,6);path(series(52,s=>[165+13*sin(7*tau*s),y+99*s]),W,2.5);
 for(let side of [-1,1]){let X=165+side*46;circle(X,169,29,W,2.5,ice);
 for(let j=0;j<10;j++){let a=j*p/5+side*t*t*123/37;line(...xy(X,169,25,a),...xy(X,169,37,a),B,6)}
 ball(X,169,6,B)}
 if(guide){arrow(235,y+22,235,y+22+F*1.5,C,3.4);txt('f',253,y+24,C);line(112,236,219,236,faint,1.5,true)}
 arrow(323,332,546,332,W,1.8);arrow(341,351,341,104,W,1.8);txt('f',322,102);txt('x',548,360);
 let xx=341+178*t*t,yy=332-F*4;
 poly([[341,332],[341,152],[xx,yy],[xx,332]],metal,A,1.4);line(341,152,519,332,B,3.2);ball(xx,yy,8,A);txt('h',519,358);
 txt('f₀',374,121,B);tag('木塞速度  '+fix(speed,3)+' m/s',300,428,W);
 return 'x = '+fix(x*100)+' cm  ·  摩擦力 '+fix(F,1)+' N';
});
model(2025,15,'反弹系数',.1,.75,.01,.35,'',(d,t,k)=>{
 const {line,arrow,txt,tag,path,glow,ball,guide,A,B,C,W}=d,h=258,L=118,x=83,w=434,y=102;
 rectChamber();
 function rectChamber(){
 line(x,y,x+w,y,B,6);line(x,y+h,x+w,y+h,B,6);line(x,y,x,y+h,A,6);line(x+w,y,x+w,y+h,C,6);txt('+',54,228,A,28);txt('−',547,228,C,28);
 if(guide)for(let i=0;i<3;i++)arrow(318,148+65*i,466,148+65*i,faint,2)
 }
 const a=k*h*h/L,z=min(2*k,(sqrt(L*L+a*(w-L))-L)/a),s=(1+z)*t;
 const pt=u=>u<=1?[x+L*u*u,y+h*u*u]:[x+L+2*L*(u-1)+a*(u-1)**2,y+h*(1-2*k*(u-1)+(u-1)**2)];
 if(guide)path(series(105,r=>pt(r*(1+z))),faint,2,true);
 glow(series(100,r=>pt(r*s)),A,3.1);ball(...pt(s),9,W);
 txt('A',x+13,70,A);
 txt('B',x+L,388,A);line(x,380,x+L-12,380,B,1.6,true);txt('ℓ',x+L/2,406,B);
 tag(z>=2*k-.0001?'再次落到底板':'先到达右壁',366,429,B);
 return 'Q / q = '+fix(k*h*h/(L*L))+'  ·  '+(s<1?'首次下落':'反弹运动');
});
}
