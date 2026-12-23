{
  const wave26 = (n,fn) => Array.from({length:n+1},(_,k)=>fn(k/n));
  const clip26 = u => Math.max(0,Math.min(1,u));
  const ice26 = 'rgba(95,218,245,.11)', amber26 = 'rgba(255,190,85,.14)', faint26 = 'rgba(210,235,255,.4)';
  model(2026,1,'激光波长',100,250,10,150,'nm',(d,t,v,i)=>{
    const {line,path,circle,ball,arrow,txt,tag,glow,arc,guide,A,B,C,W,M}=d;
    const E=198/v, match=Number(E.toPrecision(2))===1.3, f=3e2/v;
    const u=clip26((t-.42)/.17), rise=match ? u*u*(3-2*u) : 0, level=342-194*rise;
    txt('入射光子',131,77,B);txt('原子核能级',432,77,W);
    if(guide){
      line(43,342,549,342,faint26,1.5,true);
      line(252,148,549,148,faint26,1.5,true);
      arrow(292,333,292,157,A,2.5);
      txt('ΔE',263,247,A,19);
    }
    line(340,148,550,148,rise>.95?A:M,4);
    line(340,342,550,342,rise>.1?M:A,4);
    txt('激发态',543,120,M,18,'right');txt('基态',543,370,M,18,'right');
    const x0=76+364*t/.42;
    if(!match || t<.42){
      const p=wave26(130,s=>{
        const x=x0+176*(s-.5);
        return [x,342+30*Math.sin(Math.PI*s)**2*Math.sin(2*Math.PI*(x-x0)/(v/4))];
      }).filter(p=>p[0]>=30&&p[0]<570);
      if(p.length>1)glow(p,B,3.4);
    }
    if(guide&&match&&t>=.42&&t<=.7)circle(440,level,33+14*rise,A,1.7,'transparent',true);
    for(let j=0;j<6;j++){
      const a=Math.PI*j/3;
      ball(440+19*Math.cos(a),level+18*Math.sin(a),11.5,j%2?C:B);
    }
    ball(440,level,13,A);
    tag('λ = '+v+' nm',139,188,B);
    txt('hν ≈ '+E.toFixed(2)+' × 10⁻¹⁸ J',147,237,W,18);
    tag(match?(rise>.98?'已吸收 · 跃迁完成':'能量匹配'):'能量不匹配',300,421,match?A:C);
    return 'ν ≈ '+f.toFixed(2)+' × 10¹⁵ Hz  ·  ΔE ≈ 1.3 × 10⁻¹⁸ J';
  });

  model(2026,2,'初始间隙',35,100,5,85,'%',(d,t,v,i)=>{
    const {line,path,poly,rect,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const p=clip26(t/.84)**2,gap=1.8*v*(1-p),y=188+gap;
    path([[175,145],[175,81],[287,81]],W,3);
    path([[425,145],[425,81],[313,81]],W,3);
    line(287,69,287,93,B,4);line(313,59,313,103,C,4);
    txt('−',251,60,B,23);txt('+',349,60,C,23);
    txt('高压电源',300,124,W,18);
    rect(71,145,225,38,ice26,B,2.5);rect(304,145,225,38,'rgba(255,105,145,.12)',C,2.5);
    rect(71,y,458,38,amber26,A,2.5);
    for(let j=0;j<10;j++){
      const x=94+j*46;
      txt(j<5?'−':'+',x,164,j<5?B:C,24);
      txt(j<5?'+':'−',x,y+18,j<5?C:B,24);
      if(guide&&gap>35){
        const upper=193,lower=y-7;
        arrow(x,j<5?lower:upper,x,j<5?upper:lower,faint26,1.5);
      }
    }
    txt('晶片',300,y+61,A,19);
    if(gap>1){
      for(const x of [135,465])arrow(x,y+71,x,y+41,A,3.5);
      txt('F',164,y+62,A);txt('F',494,y+62,A);
    }
    tag(gap>1?'电场力做正功 · 电势能降低':'晶片已吸附',300,438,gap>1?A:B);
    return '相对间隙 '+(gap/1.8).toFixed(0)+'%  ·  ΔEₚ = −W电';
  });

  model(2026,3,'电压周期',10,40,1,20,'ms',(d,t,v,i)=>{
    const {line,path,rect,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const x=s=>82+s*7.7,u=s=>-200*Math.cos(2*Math.PI*s/v)**7,y=V=>238-V*.63;
    arrow(82,375,82,58,W,2);arrow(78,238,567,238,W,2);
    txt('U / V',73,37,W,18);txt('t / ms',528,428,W,18);
    for(const V of [200,100,-100,-200]){
      if(guide)line(82,y(V),546,y(V),faint26,1,true);
      txt(String(V),68,y(V),M,18,'right');
    }
    for(let s=0;s<=60;s+=10){
      line(x(s),233,x(s),243,W,1.5);
      if(guide)line(x(s),105,x(s),373,faint26,1,true);
      txt(String(s),x(s),395,M,18);
    }
    const trace=wave26(480,s=>[x(60*s),y(u(60*s))]);
    path(trace,B,2.5);
    if(t>.003)glow(trace.slice(0,1+Math.floor(t*480)),A,3);
    const a=x(v/2),b=x(3*v/2);
    if(guide){
      path([[a,104],[a,82],[b,82],[b,104]],A,1.8);
      line(x(t*60),108,x(t*60),367,C,1.6,true);
    }
    txt('T = '+v+' ms',(a+b)/2,59,A,19);
    ball(x(t*60),y(u(t*60)),7.5,C);
    tag('f = '+(1000/v).toFixed(1)+' Hz',300,439,A);
    return 't = '+(60*t).toFixed(1)+' ms  ·  U ≈ '+u(60*t).toFixed(0)+' V';
  });

  model(2026,4,'加速用时',1,4.5,.1,4,'s',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const s=5*t,front=s<v,a=front?8/v:-8/(5-v),speed=front?8*s/v:8*(5-s)/(5-v);
    const dist=front?speed*s/2:20-speed*(5-s)/2,px=79+v*91,tx=79+s*91,ty=281-speed*24;
    poly([[79,281],[px,89],[534,281]],ice26,B,2.3);
    const area=[[79,281],...(!front?[[px,89]]:[]),[tx,ty],[tx,281]];
    if(t>.002)poly(area,amber26,A,1.5);
    arrow(79,289,79,46,W,2);arrow(72,281,558,281,W,2);
    txt('v / (m/s)',137,42,W,18);txt('t / s',540,330,W,18);
    if(guide){
      line(79,89,px,89,M,1.4,true);line(px,89,px,281,M,1.4,true);
      line(tx,ty,tx,281,A,1.5,true);
    }
    txt('8',56,89,A,19);
    for(let j=0;j<=5;j++)txt(String(j),79+91*j,305,M,18);
    ball(tx,ty,8,C);
    txt('面积 = '+dist.toFixed(1)+' m',411,48,W,19);
    const x=79+dist*22.75;
    line(79,396,534,396,faint26,4);line(79,396,x,396,A,4);
    for(let j=0;j<=4;j++)line(79+113.75*j,387,79+113.75*j,405,W,2);
    if(speed>.5)arrow(x,361,x+9*speed,361,B,3.5);
    ball(x,386,11,A);
    txt('起跑',79,431,W,18);txt('接球',534,431,W,18);
    tag((front?'加速':'减速')+'  '+s.toFixed(1)+' s',300,432,front?A:B);
    return 'v = '+speed.toFixed(1)+' m/s  ·  a = '+a.toFixed(2)+' m/s²';
  });

  model(2026,5,'水平初速',20,120,5,50,'m/s',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const X=x=>66+.109*x, Y=y=>73+.109*y;
    const left=X(1200),right=X(4200),rim=Y(1280),bottom=Y(2880),safe=v>=30&&v<=70;
    const stop=v<30?40:v>70?4200/v:60,s=Math.min(t*70,stop);
    const pos=dt=>[X(v*dt),Y(.8*dt*dt)], [x,y]=pos(s);
    poly([[35,rim],[left,rim],[left,bottom],[right,bottom],[right,rim],[571,rim],[571,431],[35,431]],'rgba(145,155,191,.22)',faint26,1.5);
    path([[35,rim],[left,rim],[left,bottom],[right,bottom],[right,rim],[571,rim]],W,3);
    line(left,bottom,right,bottom,B,4.5);
    if(guide){
      line(66,73,66,rim,faint26,2,true);
      line(left,rim,right,rim,faint26,1.5,true);
      line(x,73,x,y,faint26,1.5,true);
      path(wave26(86,u=>pos(u*stop)),safe?B:C,1.8,true);
      txt('1.28 km',119,143,M,18);txt('1.6 km',144,296,M,18);
      txt('3.0 km',355,412,W,19);
    }
    if(s>.001)glow(wave26(80,u=>pos(s*u)),A,3.2);
    if(s<stop){
      arrow(x,y,x+v*.45,y+.72*s,C,2.5);
      poly([[x-11,y-6],[x+11,y-6],[x+16,y+4],[x-16,y+4]],ice26,W,2);
      ball(x,y-6,7,A);
    }else{
      circle(x,y,17,safe?B:C,2);ball(x,y,7,safe?B:C);
    }
    tag(s<stop?'飞行中':safe?'到达着陆线':v<30?'未越过坑缘':'撞到远壁',442,58,s<stop?A:safe?B:C);
    txt('月面',108,241,W,18);
    return 't = '+s.toFixed(1)+' s  ·  水平位移 '+(v*s/1000).toFixed(2)+' km';
  });

  model(2026,6,'周期比',2,8,1,8,'',(d,t,v,i)=>{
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
    orbit(rp,-.8-2*Math.PI*t*2/v,12,B,'P',2/v);
    orbit(r,2-4*Math.PI*t,6,M,'Q',2);
    ball(x,y,23,A);
    txt('半径比',501,126,W,18);txt('2 ∶ 1',501,156,B,21);
    txt('轨道比',501,216,W,18);txt(rp/r===4?'4 ∶ 1':(rp/r).toFixed(2)+' ∶ 1',501,246,B,21);
    txt('引力差比',501,307,W,18);txt('1 ∶ '+(v*v/2),501,338,A,21);
    return 'r³ ∝ T²  ·  F(P)/F(Q) = 2/'+(v*v);
  });

  model(2026,7,'电容比',1.5,4,.1,2,'',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const p=t*3,k=Math.min(2,Math.floor(p)),u=p-k;
    const Crel=k===0?1:k===1?1-u*(1-1/v):1/v;
    const Q=k===0?u:k===1?1:1-u, U=Q/Crel;
    const top=241-98*Crel;
    rect(53,110,197,14,ice26,B,2);
    rect(53,top+119,197,14,amber26,A,2);
    for(let n=0;n<5;n++){
      rect(57+39*n,124,11,117,ice26,B,2);
      rect(77+39*n,top,11,119,amber26,A,2);
    }
    if(guide){
      path([[259,top],[270,top],[270,241],[259,241]],M,2);
      txt('重叠区',154,69,B,18);
      if(k===1)arrow(150,top+138,150,top+168,A,3);
    }
    txt('C / C大 = '+Crel.toFixed(2),151,405,A,19);
    const xx=U=>344+U*197/v,yy=Q=>350-Q*209;
    arrow(344,350,344,89,W,2);arrow(344,350,566,350,W,2);
    txt('Q',332,69,W);txt('U',553,378,W);
    const tri=[[344,350],[xx(1),141],[xx(v),141],[344,350]];
    if(guide)path(tri,faint26,1.6,true);
    for(let j=0;j<k;j++)line(...tri[j],...tri[j+1],B,3);
    if(u>.001)glow([tri[k],[xx(U),yy(Q)]],A,3);
    ball(xx(U),yy(Q),8,C);
    txt('①',344+73/v-18,258,B);txt('②',(xx(1)+541)/2,118,B);txt('③',462,262,B);
    tag(['接 a · 充电','接 b · 断路','接 c · 放电'][k],452,413,A,18);
    return 'Q = CU  ·  Q/Q₀ = '+Q.toFixed(2)+'  ·  U/E = '+U.toFixed(2);
  });

  model(2026,11,'光强峰值',140,180,1,158,'a.u.',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,guide,A,B,C,W,M}=d;
    const force=(v-158)*.5+100,ms=2*.03*3.43/force*1000;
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
    if(s>0&&s<1)arrow(173,y-17,173,y-17-75*(1-Math.abs(2*s-1)),C,3);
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
  });

  model(2026,12,'电阻箱 R₂',10,29,.5,21,'kΩ',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,arc,guide,A,B,C,W,M}=d;
    const inserted=t>.32,Rc=8,box=inserted?v:29,ratio=39/(10+box+(inserted?Rc:0));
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
    txt('8 kΩ',289,337,inserted?A:M,18);
    txt('示例电路',114,76,M,18);
    tag(!inserted?'短接棉花 · 记下指针位置':active?'指针复位 · 29 − 21 = 8 kΩ':ratio<1?'电流偏小 · 调小电阻箱':'电流偏大 · 调大电阻箱',300,408,active?B:A,18);
    return 'R总 = '+(10+box+(inserted?Rc:0))+' kΩ  ·  I/I₁ = '+ratio.toFixed(2);
  });

  model(2026,13,'压后厚度',25,100,5,55,'%',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,arc,guide,A,B,C,W,M}=d;
    const fraction=1-(1-v/100)*(1-Math.cos(2*Math.PI*t))*.5;
    const press=1/(fraction*(2-fraction));
    const r=124*fraction,half=Math.PI*(124-r)/2,cx=300,cy=238;
    const side=sign=>wave26(64,u=>{
      const a=Math.PI*(u-.5);
      return [cx+sign*(half+r*Math.cos(a)),cy+sign*r*Math.sin(a)];
    });
    if(guide)circle(cx,cy,124,faint26,1.6,'transparent',true);
    poly([...side(1),...side(-1)],ice26,B,3);
    for(let n=0;n<34;n++){
      const a=2*Math.PI*((n*.618)%1),s=2*Math.PI*t;
      const y=(r-11)*Math.sin(a+(n%2===0?1:-1)*s*.93);
      const w=half+Math.sqrt(Math.max(0,(r-8)**2-y*y));
      const x=w*(2*Math.abs(2*((n*.361+s*(1+n%4)/10)%1)-1)-1);
      ball(cx+x,cy+y,3.8,n%3?B:A);
    }
    if(guide){
      for(const sign of [-1,1]){
        line(cx+half*sign,cy-r,cx+half*sign,cy+r,faint26,1.4,true);
        const y=cy+sign*(r+11);
        line(148,y,452,y,W,4);
        arrow(cx,y+sign*32,cx,y+sign*4,A,3.4);
      }
      const x=cx+half+r+23;
      path([[x-10,cy-r],[x,cy-r],[x,cy+r],[x-10,cy+r]],M,1.8);
      txt('d',x+17,cy,M,20);
    }
    txt('等温压缩 · 横截面周长不变',300,45,W,19);
    tag('p / p₁ = '+press.toFixed(2),300,439,A);
    return 'V/V₁ = '+(1/press).toFixed(2)+'  ·  p/p₁ = '+press.toFixed(2);
  });

  // Integrate the time along the arc, then invert it for constant frame intervals.
  const sweep26 = (fraction,angle,speed)=>{
    const N=160, times=[0];
    for(let j=0;j<N;j++){
      const a=angle(j/N),b=angle((j+1)/N);
      times.push(times[j]+(b-a)/Math.max(1e-8,speed(angle((j+.5)/N))));
    }
    const z=clip26(fraction)*times[N];
    let n=1;
    while(n<N&&times[n]<z)n++;
    return angle((n-1+(z-times[n-1])/(times[n]-times[n-1]))/N);
  };

  model(2026,14,'摆锤初速',3,5.2,.1,4,'m/s',(d,t,v,i)=>{
    const {line,path,poly,circle,ball,arrow,txt,tag,glow,arc,rect,guide,A,B,C,W,M}=d;
    const V=Math.sqrt(v*v-8)/2,H=V*V/20;
    const u=clip26((t-.44)/.48),h=4*H*u*(1-u),cy=288-246*h,cx=285,R=98.4;
    const a=sweep26(t/.44,p=>p*Math.PI/2,a=>Math.sqrt(v*v-8*(1-Math.cos(a))));
    const status=t<.44?'双锤上摆':t<.68?'碰撞起跳':t<.92?'整体下落':'外壳落地';
    line(44,412,556,412,W,3);
    for(let k=0;k<23;k++)line(55+k*22,413,44+k*22,424,faint26,1.5);
    if(guide){
      circle(cx,288,124,faint26,1.4,'transparent',true);
      line(422,288,496,288,M,1.6,true);
      line(422,288-246*H,496,288-246*H,M,1.6,true);
      line(458,288,458,288-246*H,A,2.5);
      txt('hₘ',480,263-123*H,A,18);
      txt(H.toFixed(3)+' m',490,321,A,18);
    }
    circle(cx,cy,124,B,3,ice26);
    rect(cx-34,cy-157,68,32,ice26,B,2.5);
    line(cx-20,cy-141,cx+20,cy-141,W,10);
    ball(cx-12,cy-141,4,B);ball(cx+12,cy-141,4,B);
    if(guide)arc(cx,cy,R,0,Math.PI,faint26,1.6,true);
    for(const dir of [-1,1]){
      line(cx+dir*74,cy-10,cx+dir*122,cy-10,W,5);
      const x=cx+dir*R*Math.sin(a),y=cy+R*Math.cos(a);
      line(cx,cy,x,y,W,2.3);
      if(t<.44&&guide)arrow(x,y,x+dir*40*Math.cos(a),y-40*Math.sin(a),C,2.6);
      if(t>=.92&&guide)arrow(x,cy+18,x,cy+54,C,3);
      ball(x,y,11,dir>0?A:C);
    }
    ball(cx,cy,6,W);
    if(t>=.44&&t<.92&&Math.abs(u-.5)>.04)arrow(cx,cy,cx,cy+V*32*(2*u-1),A,3.5);
    tag(status,285,46,A);
    txt('M = 4 kg',97,129,W,18);txt('m = 1 kg',97,164,M,18);
    return '起跳动能 '+(2*V*V).toFixed(2)+' J  ·  上升 '+h.toFixed(3)+' m';
  });

  model(2026,15,'电压倍数',.1,3,.1,1,'',(d,t,v,i)=>{
    const {line,path,poly,rect,circle,ball,arrow,txt,tag,glow,arc,guide,A,B,C,W,M}=d;
    const R=278,cx=300,cy=73,th=Math.PI/6,dir=t<.5?1:-1,u=t<.5?2*t:2*t-1;
    const F=v/Math.sqrt(3),energy=a=>Math.cos(a)-Math.cos(th)+F*(Math.sin(a)+.5);
    const alpha=sweep26(u,s=>th*(2*s*s-1),a=>Math.sqrt(Math.max(0,energy(a))));
    const a=dir*alpha,peak=Math.min(th,Math.atan(F)),Emax=energy(peak);
    const pos=q=>[cx+R*Math.sin(q),cy+R*Math.cos(q)];
    const [x,y]=pos(a);
    const left=cx-R/2,right=cx+R/2;
    rect(left-18,95,18,288,'rgba(255,95,140,.14)',C,2.6);
    rect(right,95,18,288,ice26,B,2.6);
    txt('M',left-10,70,C,21);txt('N',right+10,70,B,21);
    for(let k=0;k<7;k++){
      txt('+',left-34,113+k*42,C,19);txt('−',right+33,113+k*42,B,19);
    }
    if(guide){
      line(cx,cy,cx,cy+R,faint26,1.8,true);
      for(let k=0;k<3;k++)arrow(left+24,135+50*k,right-24,135+50*k,faint26,1.6);
      const [px,py]=pos(dir*peak);
      circle(px,py,15,A,2,'transparent',true);
      line(cx,cy,px,py,A,1.4,true);
    }
    path(wave26(80,s=>pos(th*(2*s-1))),M,2,true);
    if(u>.003)glow(wave26(55,s=>pos(dir*(-th+s*(alpha+th)))),A,3);
    line(cx,cy,x,y,W,2.5);
    ball(cx,cy,6,W);
    if(guide){
      arrow(x,y,x,y+41,A,2.6);
      arrow(x,y,x+dir*F*45,y,C,3);
    }
    ball(x,y,10,dir>0?C:B);
    txt(dir>0?'+q':'−q',x<208?x+41:x>392?x-41:x+33,y-29,W,18);
    txt('侧视图',300,44,M,18);
    tag('最大动能 '+Emax.toFixed(3)+' mgd',300,430,A,18);
    return 'k = '+v.toFixed(1)+'  ·  Eₖ / mgd = '+Math.max(0,energy(alpha)).toFixed(3);
  });
}
