{
const {sin,cos,sqrt,PI:p,abs,min,max,tan,asin}=Math,rad=p/180,tau=2*p;
const series=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n)), clip=x=>max(0,min(1,x)), fix=(x,n=2)=>Number(x.toFixed(n)), ice='rgba(73,202,250,.13)',metal='rgba(255,196,94,.17)',faint='rgba(228,235,255,.43)';
const xy=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
model(2024,1,'频率',30,70,5,50,'Hz',(d,t,f)=>{
 const {line,arrow,txt,tag,path,glow,ball,A,B,W,guide}=d, u=s=>sin(tau*f*.04*s), at=s=>[80+440*s,243-117*u(s)];
 arrow(58,243,560,243,W,1.6);arrow(80,382,80,75,W,1.6);
 txt('u / V',78,54);txt('t / ms',526,276);txt('10√2',43,126,B,18);txt('−10√2',43,360,B,18);
 if(guide){for(const y of [126,360])line(80,y,520,y,faint,1.5,true);line(at(t)[0],243,...at(t),A,2,true)}
 for(let k=1;k<=4;k++){line(80+110*k,238,80+110*k,248,W);txt(k*10+'',80+110*k,221,W,18)}
 path(series(150,at),B,2.5);glow(series(90,s=>at(s*t)),A,3);ball(...at(t),8,A);
 tag('周期  '+fix(1000/f,1)+' ms',189,427,B);tag('电阻  50 Ω',421,427,A);
 return 'u = '+fix(10*sqrt(2)*u(t))+' V  ·  I = '+fix(.2*sqrt(2)*u(t),3)+' A';
});
model(2024,2,'入射质量数',50,54,1,54,'',(d,t,a)=>{
 const {circle,arrow,tag,txt,ball,A,B,C,W,guide}=d;
 const nuc=(x,y,r,n,col)=>{circle(x,y,r+7,col,1.6,ice);for(let j=0;j<n;j++)ball(...xy(x,y,(r-6)*sqrt(j/n),j*2.4),r*1.45/sqrt(n),j%3===0?col:W)};
 const u=clip(t/.52),z=clip((t-.52)/.4);
 if(guide)arrow(72,240,517,240,faint,2);
 if(t<.52){nuc(90+173*u,240,29,20,A);nuc(340,240,63,84,B);tag('铬 '+a,114,117,A);tag('镅 243',352,117,B)}
 else{nuc(320+38*z,240,69,96,A);for(const h of [-1,1])ball(350+146*z,240+112*h*z,10,B);tag('119 号元素',294,110,A);txt('2n',522,241,B)}
 if(t>.47&&t<.65)circle(316,240,40+(t-.47)*450,C,2.2);
 txt('电荷数   24 + 95 = 119',300,382,W,22);txt('质量数   '+a+' + 243 = '+(a+241)+' + 2',300,424,A,22);
 return '生成核质量数  A = '+(a+241);
});
model(2024,3,'波速',.5,2,.1,1,'m/s',(d,t,v)=>{
 const {line,txt,tag,arrow,path,glow,ball,A,B,W,M,guide}=d,at=(s,h)=>[80+440*s,239-108*sin(p*(4*s-v*h))],target=at(.375,t);
 arrow(60,239,560,239,W,1.5);arrow(80,384,80,74,W,1.5);txt('y / m',81,53);txt('x / m',534,272);
 if(guide){path(series(128,s=>at(s,0)),faint,2,true);line(245,113,245,365,A,1.6,true);for(let k=1;k<5;k++)txt(k+'',80+110*k,219,W,18)}
 glow(series(128,s=>at(s,t)),B,3.5);for(let j=0;j<=24;j++)ball(...at(j/24,t),4.5,B);ball(...target,11,A);
 arrow(304,75,304+v*85,75,B);txt('波速',263,74,B);txt('0.1',48,131);txt('−0.1',47,347);
 tag('x = 1.5 m',197,421,A);tag('λ = 2 m',399,421,M);
 return 't = '+t.toFixed(2)+' s  ·  y = '+fix(.1*sin(p*(1.5-v*t)),3)+' m';
});
model(2024,4,'振动频率',1,3,.5,1,'Hz',(d,t,f)=>{
 const {line,circle,arrow,txt,tag,path,rect,ball,guide,A,B,C,W}=d,a=tau*f*t, y=236+80*sin(a),speed=f*cos(a);
 rect(119,67,360,y-67,ice,B,1);rect(119,y,360,405-y,'rgba(255,112,142,.09)',C,1);
 for(let x=144;x<474;x+=44)for(let k=85;k<400;k+=40){if(k<y)circle(x,k,3,B,2,B);else{line(x-4,k-4,x+4,k+4,C);line(x+4,k-4,x-4,k+4,C)}}
 line(100,y,500,y,W,2.4,true);rect(183,119,234,234,'transparent',A,5);
 txt('向外',75,92,B);txt('向内',75,381,C);
 if(guide){arrow(522,236,522,236+44*speed,W,3);txt('v',547,232)}
 const route=[[183,119],[417,119],[417,353],[183,353]];for(let j=0;j<16;j++){let b=(j/4+1.5*sin(a)+4)%4,k=Math.floor(b),u=b-k,q=route[k],r=route[(k+1)%4];ball(q[0]+(r[0]-q[0])*u,q[1]+(r[1]-q[1])*u,5,W)}
 tag(abs(speed)<.015?'瞬时电流为零':speed>0?'电流顺时针':'电流逆时针',300,441,A);
 return '感应电动势  ∝  '+abs(speed).toFixed(2)+'  ·  相对值';
});
model(2024,5,'角速度',1,9,.1,6,'rad/s',(d,t,w)=>{
 const {circle,line,txt,tag,path,arrow,ball,A,B,W,C,guide}=d;
 const lock=w>=sqrt(50),a=(lock?1.5*clip(3*t):w*t)-.3,pt=(r,dy=0)=>[300+r*cos(a)-dy*sin(a),233+r*sin(a)+dy*cos(a)],r=min(122,61/(1-w*w/100));
 circle(300,233,160,W,3,ice);circle(300,233,132,B,2);
 for(let j=0;j<16;j++){let q=j*p/8;line(...xy(300,233,133,q),...xy(300,233,149,q),B,10)}
 if(guide)circle(300,233,61,faint,1.6,'transparent',true);
 for(let k of [-16,16])line(...pt(0,k),...pt(131,k),B,2.5);
 path(series(28,u=>pt(u*r,8*sin(14*p*u))),A,3);ball(300,233,7,W);ball(...pt(r),12,lock?C:A);
 if(guide)arrow(...pt(r-10),...pt(23),A,2);
 line(300,73,549,73,A,3);arrow(470,73,534,73,A);txt('v',503,44,A);
 tag(lock?'触及端盖':'转动中',300,432,lock?C:B);
 return '临界角速度  7.07 rad/s  ·  插销半径 '+fix(r/122)+' ℓ';
});
model(2024,6,'入射角',37,83,1,54,'°',(d,t,v)=>{
 const {rect,txt,tag,line,ball,glow,guide,C,W,B}=d,a=rad*v,x=161,y=280,h=132;
 rect(x,h,360,260,ice,B,2.4);txt('M',145,394);txt('N',142,119);txt('P',532,116);txt('Q',536,398);
 if(guide)line(48,y,266,y,faint,1.8,true);
 let results=[];for(const [j,n,col] of [[0,1.32,C],[1,1.39,'#77f8b1']]){
 const r=asin(sin(a)/n),px=x+(y-h)/tan(r),s=n*cos(r),tot=s>=1;
 if(guide)line(px,72,px,h+75,faint,1.3,true);
 const pts=[[x-106*cos(a),y+106*sin(a)],[x,y],[px,h],tot?[521,h+(521-px)*tan(r)]:[px+105*s,h-105*sqrt(1-s*s)]];
 glow(pts,col,2.8);let k=min(2,Math.floor(t*3)),u=3*t-k;ball(...pts[k].map((z,j)=>z+(pts[k+1][j]-z)*u),6,col);
 results.push(tot);tag((j?'绿光':'红光')+(tot?'全反射':'透出顶面'),185+j*238,439,col)}
 return '顶面透光  ·  '+(results[0]?'无':results[1]?'仅红光':'红光与绿光');
});
model(2024,7,'释放高度',.3,1.3,.1,.8,'m',(d,t,H)=>{
 const {rect,line,txt,tag,path,arrow,ball,guide,A,B,W,C}=d;
 const g=10,w=6,T=sqrt(2*H/g),V=g*T, m=g/w**2, stop=T+(p-Math.atan(V/(m*w)))/w;
 const calc=u=>{const z=2*stop*min(u,1-u),s=z-T;return s<0?g*z*z/2:H+m*(1-cos(w*s))+V/w*sin(w*s)};
 const yy=calc(t),y=208+108*(yy-H),F=g-36*max(0,yy-H);
 line(54,404,246,404,W,4);
 path(series(50,u=>[150+22*sin(22*p*u),404-(404-max(208,y))*u]),B,3);rect(110,y-38,80,38,metal,A,3);
 if(guide){line(46,208,252,208,faint,1.6,true);arrow(93,y-19,93,y-19+F*3.2,C);txt('F',68,y-16,C)}
 arrow(292,374,561,374,W,1.5);arrow(322,402,322,68,W,1.5);txt('y',301,74);txt('t',550,395);
 const pt=u=>[322+213*u,374-calc(u)*117];if(guide)line(322,374-H*117,542,374-H*117,B,1.6,true);
 path(series(100,pt),A,3);ball(...pt(t),8,C);tag(y<=208?'自由飞行':'弹簧受压',295,445,B);
 return '位移 '+fix(yy)+' m  ·  加速度 '+fix(F,1)+' m/s²';
});
model(2024,8,'电荷量',-3,3,1,-1,'μC',(d,t,q)=>{
 const {line,txt,circle,ball,arc,arrow,glow,rect,tag,guide,A,B,C,W}=d,pt=(r,a)=>xy(300,342,r,a);
 rect(42,70,516,304,ice,B,2);line(49,342,551,342,A,7);line(300,315,300,342,C,16);txt('−',300,294,C,28);txt('+',69,318,A,25);
 for(let j=1;j<10;j++){let a=p+j*p/10;line(...pt(235,a),...pt(36,a),B,1.5);arrow(...pt(163,a),...pt(132,a),B,2)}
 if(guide)for(const r of [90,146,207])arc(300,342,r,p,2*p,faint,2,true);
 const a=p*1.26;for(let [l,r,b] of [['M',146,a],['N',207,a],['P',146,p*1.6]]){let [x,y]=pt(r,b);circle(x,y,5,W,2,W);txt(l,x-13,y+15,W)}
 let r=146-61*t*Math.sign(q);ball(...pt(r,a),11,q<0?C:q>0?A:W);
 if(q)arrow(...pt(r,a),...pt(r-q*14,a),W,3);
 tag(q<0?'负电荷趋向圆盘':q?'正电荷趋向电极棒':'不受电场力',300,424,A);
 return 'M → N  ·  电场力'+(q<0?'做正功':q?'做负功':'不做功');
});
model(2024,9,'背罩质量',40,100,5,50,'kg',(d,t,m)=>{
 const {path,line,poly,rect,arrow,txt,tag,arc,ball,guide,A,B,C,W}=d,s=t*1.28-.43,z=max(0,s),a=4000/m,y=222+125*s,base=y-0.5*a*z*z*2.08,probe=y+4.16*z*z;
 const rim=series(42,u=>[300+126*cos(p*u),base-70-67*sin(p*u)]);
 poly([...rim,[426,base-70]],ice,B,3);
 for(let k=0;k<=5;k++){let x=174+k*50.4;line(x,base-70,300,base-14,W,1.6);if(k>0&&k<5)line(x,base-70,300,base-137,B,1.5)}
 poly([[241,base+12],[267,base-16],[333,base-16],[359,base+12]],metal,A,3);
 rect(259,probe+16,82,44,ice,B,3);line(250,probe+70,272,probe+51,W,3);line(350,probe+70,328,probe+51,W,3);ball(300,probe+38,9,A);
 txt('背罩',197,base,A);txt('探测器',416,probe+45,B);
 if(guide){arrow(462,base+25,462,base-45,A,3.5);txt('T',485,base-25,A);arrow(216,probe+32,216,probe+98,B,3);txt('mg',180,probe+64,B)}
 tag(s<0?'匀速下降':'背罩分离后 · 短时近似',300,432,W);
 return s<0?'绳张力 '+4*(1000+m)+' N':'背罩初始加速度 '+fix(a,1)+' m/s² ↑';
});
model(2024,10,'摩擦因数',.35,.65,.05,.5,'',(d,t,mu)=>{
 const {line,arrow,rect,txt,tag,ball,poly,guide,W,A,B}=d, h=.8,H=1,k=94,x0=228,y0=326;
 const ta=sqrt(.8*h),tb=sqrt(.8*H),va=5*ta,vb=5*tb,dt=tb-ta,a=10*mu,tc=tb+(va*dt-a*dt*dt/2)/(vb-va+a*dt),s=t*(tb+vb/a+.08);
 poly([[42,y0-186/sqrt(3)],[x0,y0],[42,y0]],ice,W,2);line(x0,y0,548,y0,W,3);
 for(let j=x0;j<=540;j+=13)line(j,y0,j-6,y0+10,W,1.5);
 const point=(h,b,v)=>{if(s<b){let H=h-1.25*s*s;return [x0-k*H*sqrt(3)-5,y0-k*H-11]}let u=min(s-b,v/a);return [x0+k*(v*u-.5*a*u*u),y0-11]};
 const pa=point(h,ta,va),pb=point(H,tb,vb),left=s<tc?pa:pb,right=s<tc?pb:pa;
 if(guide){line(x0,y0,x0,385,faint,1,true);line(x0+k/mu,y0,x0+k/mu,385,faint,1,true);arrow(x0,372,x0+k/mu,372,A,2)}
 ball(left[0]+10,left[1],10,A);ball(right[0]-10,right[1],10,B);txt('甲',left[0]+14,left[1]-31,A);txt('乙',right[0]-14,right[1]-55,B);txt('O',x0-17,y0+21);
 tag(s<ta?'同加速度下滑':s<tc?'乙追赶甲':'交换速度后减速',300,95,B);
 txt('甲的停止位置   '+fix(1/mu)+' m',300,424,A);
 return 't = '+fix(s)+' s  ·  H甲 = 0.8 m，H乙 = 1 m';
});
model(2024,11,'加速度',1,3.3,.01,2.86,'m/s²',(d,t,a)=>{
 const {line,arrow,txt,tag,rect,circle,ball,guide,A,B,C,W}=d, pos=u=>73+740*(.057*u+.5*a*u*u),s=t*.6;
 rect(49,304,505,52,ice,B,2);
 line(42,223,556,223,W,3);
 let x=pos(s);rect(x-36,154,72,46,metal,A,2.6);
 for(let j of [-21,21]){circle(x+j,211,11,B,3,ice);ball(x+j,211,4,W)}
 arrow(x-12,130,min(553,x+25+s*121),130,A,3);txt('v',x,101,A);
 if(guide)line(x,223,x,353,A,1.7,true);
 for(let j=0;j<=30;j++){let b=j/50;if(b<=s+.000001){ball(pos(b),330,j%5?3.1:6,j%5?W:A);if(j%5===0&&j>0)txt((j/50).toFixed(1),pos(b),387,B,18)}}
 txt('时间 / s',504,424);tag('打点频率 50 Hz',182,66,B);txt('相邻计数点间隔 0.10 s',300,270,W);
 return '等时间隔位移差  Δx = '+fix(a)+' cm';
});
model(2024,12,'光源方位',-30,30,1,-20,'°',(d,t,v)=>{
 const {line,arrow,txt,circle,glow,rect,ball,poly,tag,guide,A,B,C,W}=d;
 const a=v*rad*min(1,t/.86),o=v*rad,e=o-a,pt=(x,y)=>[300+x*cos(a)+y*sin(a),302+x*sin(a)-y*cos(a)],sun=xy(300,302,221,o-p/2);
 circle(...sun,31,A,1.6,metal);ball(...sun,20,A);line(300,302,300,384,W,9);line(202,385,398,385,W,5);
 for(let j=-2;j<=2;j++){let q=pt(j*52,17);arrow(q[0]+147*sin(o),q[1]-147*cos(o),...q,A,2)}
 poly([pt(-174,0),pt(174,0),pt(174,-19),pt(-174,-19)],ice,B,3);
 line(...pt(0,0),...pt(0,74),W,6);ball(...pt(-31,8),9,B);ball(...pt(31,8),9,C);
 if(guide)line(...pt(0,222),300,302,faint,1.5,true);
 const u=1.5+sin(e);tag('U₁  '+u.toFixed(2)+' V',142,425,B);tag('U₂  '+(3-u).toFixed(2)+' V',454,425,C);
 return abs(e)<.001?'正对光源  ·  停止转动':(e<0?'逆时针追光':'顺时针追光')+'  ·  偏差 '+fix(abs(e/rad),1)+'°';
});
model(2024,13,'温度',270,300,1,270,'K',(d,t,v)=>{
 const {line,path,arrow,txt,rect,circle,tag,ball,guide,A,B,C,W}=d;
 const T=300-(300-v)*clip(t/.55),load=110*clip((t-.55)/.45),pa=1+load/1000,pb=max(T/300,pa-.11),V=T/300/pa-(pb-T/300)*.5/pa,y=356-V*213;
 rect(74,y,200,356-y,ice,B,1);rect(380,208,150,148,metal,A,2.5);
 path([[74,77],[74,356],[274,356],[274,77]],W,3.2);
 rect(74,y-12,200,12,'rgba(180,209,233,.72)',W,2.4);
 for(let j=1;j<=Math.round(load/3);j++)ball(91+14*(j%13),y-20-12*Math.floor(j/13),5,A);
 if(guide)line(59,143,285,143,faint,1.6,true);
 line(274,314,380,314,W,7);circle(327,314,17,C,2,metal);
 if(load>0&&pa-pb>=.1099)arrow(291,314,362,314,A,3);else line(319,304,335,324,C,4);
 txt('气缸 A',174,248,B,22);txt('气缸 B',455,248,A,22);txt(fix(pa*100,1)+' kPa',174,289);txt(fix(pb*100,1)+' kPa',455,289);
 tag('T = '+fix(T)+' K',169,419,B);tag('铁砂 '+fix(load,1)+' kg',440,419,A);
 return '压差 '+fix((pa-pb)*100,2)+' kPa  ·  阀值 11 kPa';
});
model(2024,14,'力的峰值',5800,7100,100,6600,'N',(d,t,F)=>{
 const {line,path,poly,arrow,txt,tag,ball,rect,guide,A,B,W,C}=d,u=clip((t-.36)/.36),x=251+266*u,y=352-F*.036;
 const v=F*.05/30-9,z=max(0,t-.72)/.28,h=t<.36?3.2*(1-(t/.36)**2):t<=.72?-.26*sin(p*u):v*v/20*(2*z-z*z);
 const cy=300-h*68;rect(48,360,140,14,ice,W,2);
 const q=317+max(0,-h)*68;poly([[49,359],[62,q+15],[86,q+3],[118,q],[150,q+3],[174,q+15],[187,359]],ice,B,3);
 ball(118,cy,17,A);
 if(guide&&u>0&&u<1)arrow(118,cy,118,cy-105*(1-abs(2*u-1)),C,4);
 arrow(230,352,552,352,W,2);arrow(251,380,251,53,W,2);txt('F / N',288,56);txt('t / s',547,381);txt('0.1',507,380);
 let val=352-(352-y)*(1-abs(2*u-1));
 poly([[251,352],...(u>.5?[[384,y]]:[]),[x,val],[x,352]],metal,A,1.5);path([[251,352],[384,y],[517,352]],B,3);ball(x,val,7,A);txt(''+F,385,y-26,B);
 tag('I = '+fix(F*.05,1)+' N·s',176,430,A);tag('反弹 '+fix(v*v/20)+' m',418,430,B);
 return '碰撞结束后  v = '+fix(v)+' m/s ↑';
});
model(2024,15,'板间距',6,12,1,9,'cm',(d,t,D)=>{
 const {line,arrow,txt,circle,glow,path,tag,ball,guide,A,B,C,W}=d;
 const h=23*D,l=p*h/3,x=179,y=381,r=h/3;
 for(const yy of [y,y-h])line(x,yy,x+l,yy,W,6);
 for(let i=0;i<4;i++)arrow(39,y-(i+.3)*h/4,132,y-(i+.3)*h/4,B);
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)circle(x+l+19+31*k,y-(j+.2)*h/5,3,C,1,C);
 const yy=u=>2*h/3*(u<=.5?2*u*u:1-2*(1-u)**2);
 const point=s=>s<1?[x-l/2+l*s*s/2,y]:s<=2?[x+l*(s-1),y-yy(s-1)]:s<=3?[x+l+r*sin((s-2)*p),y-r-r*cos((s-2)*p)]:s<=4?[x+l*(4-s),y-yy(s-3)]:s<=6?[x-l/2+l*(s-5)**2/2,y-2*r]:[x+l*(s-6),y-2*r-yy(s-6)];
 const time=6.5*t;if(guide)path(series(190,u=>point(6.5*u)),faint,2,true);
 glow(series(150,u=>point(time*u)),A,3.3);ball(...point(time),9,A);
 const up=time%1<.5, mid=time>=1&&time<2||time>=3&&time<4||time>=6;
 if(guide&&mid)arrow(...point(time),point(time)[0],point(time)[1]+(up?-46:46),B,3);
 txt('E',91,432,B);txt('B ⊙',x+l+64,431,C);tag('D = '+D+' cm',300,63,W);
 return 't = '+time.toFixed(2)+' t₀  ·  '+(mid?'竖直电场'+(up?'向上':'向下'):time>2&&time<3?'磁场偏转':'水平电场');
});
}
