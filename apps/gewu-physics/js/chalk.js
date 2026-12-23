(function(){
'use strict';
const tex='http://www.w3.org/1998/Math/MathML';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function math(s) {
  let p=0;
  const text=t=>'<mtext>'+escape(t)+'</mtext>';
  function atom(script=false) {
    let ch=s[p++], rest=s.slice(p-1);
    if(ch==='{') {
      const top=row();
      if(s[p]==='/'){p++;const bottom=row();if(s[p++]!=='}')throw Error(s);return '<mfrac>'+top+bottom+'</mfrac>'}
      if(s[p++]!=='}')throw Error(s);
      return top;
    }
    if(ch==='~')return '<mspace width=".22em"></mspace>';
    if(ch==='#'){let end=s.indexOf('#',p);if(end<0)throw Error(s);let unit=s.slice(p,end);p=end+1;return (!['Cr','He'].includes(unit)?'<mspace width=".2em"></mspace>':'')+'<mtext class="ckUnit">'+escape(unit)+'</mtext>'}
    if(ch==='@')return '<mover accent="true">'+atom(true)+'<mo stretchy="true">→</mo></mover>';
    if(ch==='√')return '<msqrt>'+atom(true)+'</msqrt>';
    if(ch==='∛')return '<mroot>'+atom(true)+'<mn>3</mn></mroot>';
    if(/[0-9]/.test(ch)) {
      let n=script?ch:rest.match(/^\d+(?:\.\d+)?/)[0];p+=n.length-1;return '<mn>'+n+'</mn>'
    }
    if(/[\u4e00-\u9fff]/.test(ch)){
      let t=script?ch:rest.match(/^[\u4e00-\u9fff]+/)[0];p+=t.length-1;return text(t)
    }
    if(/^(sin|cos|tan|min)/.test(rest)){p+=2;return '<mi mathvariant="normal">'+rest.slice(0,3)+'</mi><mspace width=".14em"></mspace>'}
    if(/[a-zA-Zα-ωΑ-Ωℓ]/.test(ch))return '<mi>'+ch+'</mi>';
    if(ch==='°')return '<mo lspace="0" rspace="0">°</mo>';
    if(ch==='‖')return '<mo stretchy="true" lspace=".035em" rspace=".035em">|</mo>';
    if(ch===',')return '<mo>,</mo>';
    if(ch==='-')ch='−';
    if(ch==='∶')ch=':';
    if(!'=−+<>≤≥×∥·()[]→≈≫:'.includes(ch))throw Error('Unknown token '+ch+' in '+s);
    return '<mo>'+escape(ch)+'</mo>'
  }
  function row(){
    let result='';
    while(p<s.length&&!'/}'.includes(s[p])){
      if(s[p]===' '){p++;continue}
      let body=atom(),sub='',sup='';
      while(p<s.length&&'_^′'.includes(s[p])) {
        let mode=s[p++];if(mode==='_')sub=atom(true);
        else if(mode==='′')sup+='<mo>′</mo>';
        else sup+=atom(true)
      }
      if(sup)sup='<mrow>'+sup+'</mrow>';
      if(sub||sup){
        let tag=sub&&sup?'msubsup':sub?'msub':'msup';
        result+='<'+tag+'>'+body+sub+sup+'</'+tag+'>'
      }else result+=body
    }
    return '<mrow>'+result+'</mrow>'
  }
  let out=row();
  if(p!==s.length)throw Error('Invalid formula '+s);
  return '<math xmlns="'+tex+'" displaystyle="true">'+out+'</math>';
}
const formulaBook={"2022": [["ΣF=0", "θ={60°/2}=30°", "F=2F_1 cos 30°=√{3}F_1"], ["{T_火/T_地}=1.88", "{r_火/r_地}=∛{1.88^2}≈1.52", "v=√{{GM/r}}，ω={2π/T}", "{a_火/a_地}=({r_地/r_火})^2≈0.43"], ["a_1=g sin θ", "a_2=0", "a_3=g，v=√{v_P^2+g^2 t^2}"], ["f_1=f_2={ω/2π}", "Δφ={π/2}", "{E_1/E_2}={n_1/n_2}，P={E^2/R}"], ["E_{20}=-{13.6/20^2}=-0.034 #eV#", "hν=0-E_{20}=0.034 #eV#", "10^{-2} #eV# < hν < 10^{-1} #eV#"], ["x_弹=vt，x_{积木}=L", "Δy_弹=Δy_P={1/2}gt^2", "t={L/v}，命中 P 点"], ["z=常量", "@F=q@v×@B，轨迹先向上弯", "r={mv/qB}，俯视可呈 S 形"], ["φ_N>φ_P=φ_M", "W_电=-e[φ_N-φ_P]<0", "W_磁=0", "F_M=F_P=eE"], ["F_1={200/5}=40 #N#，W_1=800 #J#", "ΔE_重=50×10×10=5000 #J#", "W_2=570×10-5000=700 #J#"], ["@B_N=@B_M", "Φ_合=0，E=0", "E=‖{#d#Φ/#d#t}‖", "v_横=v cos θ"], ["d≈7.884 #mm#", "选 B，v_1≈{d/t_1}，v_2≈{d/t_2}", "ΔE={1/2}md^2({1/t_1^2}-{1/t_2^2})", "测量误差增大"], ["电压表的示数变小", "I_x=I_2-I_1", "R_x={U/I_2-I_1}", "L=51.80 #cm#"], ["N_1=(m+M)g=8 #N#，N_2=Mg-f=5 #N#", "v_1^2=v_0^2-2(g+{f/m})ℓ=64 #m²/s²#", "u={mv_1/m+M}=2 #m/s#", "h={u^2/2g}=0.20 #m#"], ["k={∛{m_0^2}gt/h_1}", "F_电=m_0g+k∛{m_0}·{h_2/t}；=m_0g(1+{h_2/h_1})", "q_B=-{m_0gd(h_1+h_2)/Uh_1}", "ΔE_电=-{m_0gh_2(h_1+h_2)/h_1}", "v={h_2-h_1/∛{2}·t}，正值向上，负值向下"], ["Q_{室外}=Q_{室内}+W_电>Q_{室内}", "V_1=300 #mL#，V_2=150 #mL#", "p={p_0V_1/V_2}=2.0×10^5 #Pa#", "h={p-p_0/ρg}=10 #m#"], ["M→P", "v_波=fλ，波速不变", "n sin 45°=1，n=√{2}", "v_光={c/n}={√{2}c/2}"]], "2023": [["A=16-12=4", "Z=8-6=2，Y={}_2^4#He#", "电离能力 α>γ，穿透能力 α<γ"], ["沿壁分量~G cos θ，离壁分量~G sin θ", "f=G cos θ", "F=N+G sin θ"], ["a=-g", "v=v_0-gt", "t={v_0/g} 时，v=0，a=-g"], ["λ={v/f}=0.001 #m#", "1 #m#≫1 #mm#", "{λ_{空气}/λ_水}={v_{空气}/v_水}", "回波频率与相对径向速度有关"], ["qvB={mv^2/R}，故~mv=qBR", "2E_k=(mv)v=qBRv", "v={2×1.5×10^7/1.12×0.5}≈5.4×10^7 #m/s#"], ["U_1=220 #V#，f=50 #Hz#", "U_2=2U_1=440 #V#", "I_2={8800/440}=20 #A#，f_2=50 #Hz#"], ["T=t_1-t_0", "{GMm/r^2}=m({2π/T})^2 r", "r=∛{{GM(t_1-t_0)^2/4π^2}}"], ["mgh=800 #J#，{1/2}mv^2=360 #J#", "W_阻=800-360=440 #J#", "a_n={v^2/h}=9 #m/s²#", "N=m(g+a_n)=380 #N#"], ["φ_黑>φ_白", "白态仍有~φ_黑>φ_白", "W=F_电·s>0"], ["Δp=2×0.22-0.40=0.04 #N·s#", "I_1=-0.18 #N·s#，I_2=0.22 #N·s#", "F_{平均}={0.22/0.04}=5.5 #N#"], ["d_1=PM=2.25 #cm#", "sin i={x/d_1}，sin r={x/d_2}", "n={sin i/sin r}={d_2/d_1}≈1.51", "同一绝对误差下，相对误差减小"], ["R_3∥R_4=150 #Ω#", "I_总=4I_表", "断开~40.0 #mA#，闭合~60.0 #mA#", "0.04(R_x+650)=0.06(R_x+400)；R_x=100 #Ω#"], ["p_0V_0=p_B·5V_0，故~p_B={p_0/5}", "{T_C/T_0}=1.9，T_C=1.9T_0", "ΔU=W+Q=W"], ["E=(2B_0+B_0)hv=3B_0hv", "F={3B_0hE/R}={9B_0^2 h^2 v/R}，向左", "Φ={(1.6B_0-B_0)h^2/2}=0.3B_0h^2", "E′={B_0 h^2/2τ}", "Q={E′^2 τ/R}={B_0^2 h^4/4τR}"], ["a=μg，t={v_0/μg}", "W=6mgL-3mv_0^2", "v_A+2v_B=4v_0，v_A^2+2v_B^2=6v_0^2", "v_A=2v_0，v_B=v_0", "s={3v_0/2}√{{2L/g}}"]], "2024": [["T=0.020 #s#，f=50 #Hz#", "I_m=0.2√{2} #A#，P={10^2/50}=2 #W#", "u=10√{2} sin(100πt) #V#"], ["Z_Y=119-95=24", "Y={}_{24}^{54}#Cr#", "A=243+54-2=295"], ["λ=2 #m#，A=0.1 #m#", "x_0=x-vt=0.5 #m#", "y=+0.1 #m#"], ["Φ={BL^2/2}-{BL^2/2}=0", "E=2BLv", "右手定则给出顺时针电流"], ["Δℓ={ℓ/2}", "{kℓ/2}=mω^2 ℓ", "v=r√{{k/2m}}"], ["sin r={sin θ/n}", "i=90°-r", "sin C={1/n}，红光先透出"], ["F=mg，y={gt^2/2}", "F=mg-k(y-H)", "零点在~y=H+{mg/k}"], ["φ_N>φ_M=φ_P", "E_P>E_N", "W=q(φ_M-φ_N)>0"], ["g′={10×0.1/0.5^2}=4 #m/s²#", "T=1050×4=4200 #N#", "a={4200-200/50}=80 #m/s²#", "v_1=√{g′R′}，P=240 #kW#"], ["a=g sin θ", "v_乙^2=2gH_乙-2μgx", "v_甲′=v_乙，v_乙′=v_甲", "x_{甲终}=x+{v_乙^2/2μg}={H_乙/μ}"], ["计数点间隔~T={5/50}=0.10 #s#", "a={0.4031-0.1461/9T^2}≈2.86 #m/s²#", "41+4×0.02=41.08 #mm#", "目镜中出现清晰干涉条纹"], ["滑片置 b 端，输出从零开始", "U_1=1.60 #V#>U_2=1.17 #V#", "{R_1/R_2}={U_1/U_2}", "两侧受光相同，U_1=U_2 时停转"], ["p_{B2}=p_0×{270/300}=9.0×10^4 #Pa#", "V_{A2}=0.040×{270/300}=0.036 #m³#", "m={0.11p_0 S/g}=110 #kg#"], ["tan θ={ma/mg+F_n}", "I={6600×0.1/2}=330 #N·s#", "30v′=-240+330-30=60", "h={v′^2/2g}=0.20 #m#"], ["{πm/qB}=t_0", "v={πD/3t_0}，R={mv/qB}={D/3}", "{qU_0t_0^2/4mD}={2D/3}", "第三次入板还差~{D/3}~到顶", "W={m/2}[v^2+({qU_0t_0/2mD})^2]"]], "2025": [["f_振=f_驱", "共振条件为~f_驱≈f_0", "接近时~f′>f，远离时~f′<f"], ["n_1∶n_2=400∶10000=1∶25", "I_1=2500 #A#，I_2=100 #A#", "ΔU=I_2R=100×5=500 #V#"], ["W_甲≤hν<W_乙", "E_k=hν-W_甲", "甲的最大初动能不变"], ["第一面入射角为~0°", "i=α，r=α+β", "n={sin(α+β)/sin α}"], ["T=√{6^3}~年=6√{6}~年", "F={GMm/r^2}", "{a_近/a_地}=({1/5})^2={1/25}"], ["磁场垂直纸面向外", "{mv^2/2}={mv_0^2/2}+kqU", "B={√{m^2 v_0^2+2kmqU}/qR}"], ["斜率~a={F/m}", "m_Mv_M+m_Nv_N=0", "碰后减速时间为~{t_1/2}，符合图 A"], ["N cos 45°=mg，N=√{2} #N#", "a=g tan 45°=10 #m/s²#", "ω=√{{a/R}}=5 #rad/s#，v=2 #m/s#"], ["BIL=(M+m)g", "E=BLv", "m={EI/vg}-M"], ["F_{气,x}={√{3} F/2}，F_{气,y}=mg+{F/2}", "I=(F_0-{kT/2})T", "F_气=√{{3F^2/4}+(mg+{F/2})^2}"], ["d=8+26.0×0.01=8.260 #mm#", "v={遮光条宽度/遮光时间}", "t_2=t_1", "{E′/E}=({2/3})^2+({1/3})^2≈0.56"], ["I_m={15/10+16}≈0.58 #A#", "滑片初置 b 端，电流最小", "I=24×0.02=0.48 #A#", "斜率≈{15.2-5.6/0.50-0.18}=30 #mT/A#"], ["h_2={S_1h_1/S_2}=0.050 #m#", "p_1=p_0+ρg×0.40=1.20×10^5 #Pa#", "p′={p_0/0.8}=1.25×10^5 #Pa#", "p_2=p′+ρg×0.20=1.35×10^5 #Pa#"], ["v^2=2ah，ω={√{2ah}/r}", "克服阻力做功为~(mg+ΔpS+{f_0/2})h", "W=[ma+mg+ΔpS+{f_0/2}]h", "P=at[ma+mg+ΔpS+f_0(1-{at^2/2h})]"], ["{ℓ/h}={qU/mgd}，q={mgdℓ/Uh}", "{QU/mgd}={kh/ℓ}，Q={kmgdh/Uℓ}", "t=2k√{{2h/g}}，s=4kℓ+{4k^3 h^2/ℓ}", "x=min(s,d-ℓ)", "W={qUℓ/d}+{QUx/d}"]], "2026": [["ΔE=hν", "ν={ΔE/h}≈2.0×10^{15} #Hz#", "λ={hc/ΔE}≈1.5×10^{-7} #m#"], ["合力指向卡盘", "W_电>0", "ΔE_p=-W_电<0"], ["U_m=200 #V#，U_{有效}<200 #V#", "T=0.03 #s#-0.01 #s#=0.02 #s#", "f={1/T}=50 #Hz#"], ["v_m={2x/t}=8 #m/s#", "‖a‖>{8/5} #m/s²#", "v=6 #m/s#，a=2 #m/s²#"], ["t_1=√{{2H/g}}=40 #s#，v_0≥30 #m/s#", "t_2=√{{2(H+h)/g}}=60 #s#，v_0≤70 #m/s#", "x=50×60 #m#=3000 #m#"], ["{GM/r^2}={4π^2 r/T^2}", "{r_P^3/r_Q^3}=({8/1})^2=64", "{F_P/F_Q}={2/64}={1/32}"], ["Q=C_大 U", "Q 不变，U={Q/C} 增大", "Q=C_小 U，C_小<C_大"], ["ω=√{{a_1/r_1}}=2 #rad/s#", "r_2={a_2/ω^2}=0.25 #m#，L_2=0.50 #m#", "v_P=ωr_1=2 #m/s#，F_1∶F_2=4∶1"], ["C=45°，sin C={1/n}", "n=√{2}，v={c/√{2}}", "浸入液体时变暗，接触气泡时变亮"], ["p=eBr，E_k={e^2 B^2 r^2/2m}", "t_1={πm/eB}", "x_2^2+(b-r_2)^2=r_2^2，r_2={x_2^2+b^2/2b}", "p_3={eB(a^2+x_3^2)/2x_3}"], ["s_1=26.26 #cm#-20.00 #cm#=6.26 #cm#", "v_1={s_1+s_2/2T}=3.23 #m/s#", "v_2=v_1+{s_2-s_1/T}；={3s_2-s_1/2T}=3.43 #m/s#", "t={2mv_2/F}≈2.06×10^{-3} #s#"], ["F=kx，图线斜率为 k", "R_1=2×10000 #Ω#+9×1000 #Ω#；=29000.0 #Ω#", "I 减小，调小 R 直到指针复位", "R_1=R_2+R_c，R_c=R_1-R_2"], ["p_1={p_0V_0/10πr^2 h}", "ℓ=πr-{πd/2}，S=ℓd+{πd^2/4}={πd(4r-d)/4}", "p_2={p_0V_0/10Sh}；={2p_0V_0/5πdh(4r-d)}", "T_c={T_0p_c/p_2}；={5πdh(4r-d)p_cT_0/2p_0V_0}"], ["v=√{v_0^2-2gR}=2√{2} #m/s#", "V={2mv/M}=√{2} #m/s#，E_k={MV^2/2}=4 #J#", "h={V^2/2g}=0.10 #m#", "ΔE=16 #J#-(2 #J#+8 #J#)=6 #J#"], ["{qU/d}=mg tan 30°，U={mgd/√{3} q}", "√{2} T={mv^2/d}+mg cos 30°+{qU/d} sin 30°；T={2√{6} mg/3}", "mg cos 30°>({kqU/d}) sin 30°，0<k<3", "0<k≤1，E_m=mgd[√{1+{k^2/3}}+{k/2√{3}}-{√{3}/2}]", "1<k<3，E_m=kqU={kmgd/√{3}}"]]};
const checks={"2022": [["两根斜绳的拉力大小不变，把它们的夹角调大，合力会怎样？", "变小", "保持不变", "变大", 0, "两根绳的横向分力相消。夹角越大，各自沿角平分线方向的分力越小。"], ["让行星在更远的圆轨道上绕同一颗恒星运行，公转周期会怎样？", "变长", "缩短", "保持不变", 0, "轨道半径越大，公转周期越长。开普勒第三定律给出了两者的定量关系。"], ["滑雪者水平飞出后，忽略空气阻力，速度的哪个分量不变？", "两个分量都不变", "竖直分量", "水平分量", 2, "离开跳台后只有重力，水平方向的加速度为零。"], ["保持磁铁转速不变，只把线圈匝数加倍，感应电动势的频率会怎样？", "变为一半", "保持不变", "变成两倍", 1, "磁铁每转一圈，磁通量完成一次周期变化。匝数影响幅度，周期仍由转速决定。"], ["氢原子的初始能级从第十级升到第二十级，恰好电离所需的能量变为原来的多少？", "四分之一", "一半", "四倍", 0, "束缚能与量子数的平方成反比，量子数加倍，所需能量减为四分之一。"], ["子弹水平射出的同时释放积木。忽略空气阻力，两者在相同时间内下落的距离如何？", "一样大", "子弹更大", "积木更大", 0, "两者的竖直初速度都为零，重力加速度也相同，水平运动不影响竖直下落。"], ["质子垂直进入大小相等、方向相反的第二个磁场，轨迹会怎样？", "沿直线继续", "弯向不变，半径变大", "弯向反转，半径相同", 2, "磁场反向时受力方向反转，磁力不做功，速率不变，圆弧半径也不变。"], ["电子在电磁场中运动，磁场力单独对电子做多少功？", "正功", "负功", "零", 2, "磁场力始终与瞬时速度垂直。若电子的动能改变，应考察电场力做的功。"], ["小车沿同一斜坡匀速上升，假设阻力不变。若车速加倍，牵引功率会怎样？", "保持不变", "变为两倍", "变为四倍", 1, "匀速要求牵引力抵消下滑分力和阻力。牵引力不变时，功率与速率成正比。"], ["圆线圈保持水平，中心沿直导线正上方竖直上移，线圈中的总磁通量怎样变化？", "始终为零", "始终增加", "先增后减", 0, "关于导线左右对称的磁场穿过线圈时方向相反，正负磁通恰好抵消。"], ["同一颗小球先后两次经过光电门，第二次遮光更久，说明第二次速率如何？", "相等", "更大", "更小", 2, "球直径不变，遮光时间越长，球穿过光束时的平均速率越小。"], ["将导电绳并入电路，再把并联部分电压调回原值。总电流增加量等于什么？", "通过电压表的电流", "原来的总电流", "通过导电绳的电流", 2, "原有支路电压恢复原值，各自的电流也恢复原值。新增加的电流全部流经导电绳。"], ["固定滑块的碰前速度和质量，换一根更重的杆。两者碰后粘在一起，能升多高？", "一样高", "更低", "更高", 1, "碰后共速随总质量增加而减小，共同上升的高度又与这个速度的平方成正比。"], ["上下两油滴等质量、带电量合并后不变。若两滴合并前的匀速上升和下降速率大小相等，合并后的终速是多少？", "零", "仍然向下", "仍然向上", 0, "原先上升油滴的电场力恰好是单滴重力的两倍。合并后电场力与总重力平衡。"], ["倒置气瓶等温下潜，瓶外绝对压强增为两倍，平衡后瓶内气体体积怎样变化？", "加倍", "减半", "不变", 1, "忽略瓶内液面高度差时，瓶内气体压强也加倍。一定质量气体等温时，压强和体积的乘积不变。"], ["激光从液体射向空气，入射角超过临界角后，折射光会怎样？", "变得更强", "沿法线射出", "不再射入空气", 2, "从光密介质射向光疏介质且入射角超过临界角时，发生全反射。"]], "2023": [["碳核俘获一个含两个质子、两个中子的粒子后，质量数增加多少？", "三", "二", "四", 2, "质子和中子都要计入质量数，四个核子一起进入碳核。"], ["磁吸机器人在竖直船壁上保持静止。若只增强垂直船壁的磁吸力，实际静摩擦力会怎样？", "变小", "变大", "不变", 2, "沿壁方向只有重力和摩擦力。增强吸力可以提高最大静摩擦力，实际摩擦力仍平衡重力。"], ["铯原子上升到最高点的一瞬间，加速度指向哪里？", "加速度为零", "竖直向上", "竖直向下", 2, "最高点速度为零，重力依然存在，原子仍然具有向下的重力加速度。"], ["在水中传播时，声波频率提高到原来的两倍，波长会怎样？", "不变", "减半", "加倍", 1, "同一介质条件不变，声速不变，波长与频率成反比。"], ["质子在匀强磁场中垂直于磁场运动，速率加倍时轨道半径怎样变化？", "加倍", "减半", "保持不变", 0, "非相对论条件下，轨道半径与动量成正比。磁场和粒子不变，速率加倍，半径也加倍。"], ["理想升压变压器把电压升到原来的两倍，交流电的频率怎样变化？", "加倍", "保持不变", "减半", 1, "原副线圈由同一个交变磁通耦合，副线圈电压变化的周期与输入相同。"], ["同一行星每次从恒星前方经过，亮度曲线会出现什么特征？", "亮度持续升高", "亮度保持不变", "周期性的亮度下降", 2, "凌日时行星遮住部分星光，相邻两次遮挡之间约隔一个公转周期。"], ["货物沿圆弧经过最低点时仍有速度，滑道对货物的支持力和重力相比如何？", "相等", "更小", "更大", 2, "最低点的向心加速度向上，支持力必须大于重力，差值提供向心力。"], ["白色微粒带正电。将胶囊内电场方向改为竖直向上后，白色微粒受电场力往哪边？", "不再受电场力", "向上", "向下", 1, "正电荷受到的电场力与电场方向相同，负电荷受到的力与电场方向相反。"], ["两滑块碰撞期间电机继续向右施力，忽略其他水平外力，系统总动量如何变化？", "获得向右的增量", "获得向左的增量", "总动量不变", 0, "电机给两滑块组成的系统提供了向右的外力冲量。"], ["激光从空气斜射进入玻璃，入射角和折射角都从法线量起。哪个角更小？", "折射角", "入射角", "两个角相同", 0, "光由空气进入折射率更大的玻璃时向法线偏折。"], ["六百欧和两百欧的电阻并联。两百欧支路的电流是六百欧支路的几倍？", "一样大", "三分之一", "三倍", 2, "并联支路两端电压相等，电流与电阻成反比。"], ["将气泡中的气体绝热压缩，外界对气体做正功，气体内能会怎样？", "减少", "不变", "增加", 2, "绝热时气体与外界没有热交换，外界对气体做的功转化为内能。"], ["线框匀速跨过反向磁场分界线，两条竖边分别位于相反磁场，感应电动势在回路中如何组合？", "只看磁场较强的一侧", "始终抵消", "两边贡献相加", 2, "沿同一回路绕行，两条竖边方向相反，而它们所在的磁场方向也相反，所以贡献同向。"], ["两个药盒从同一高度同时水平飞出，忽略空气阻力。水平速度大的药盒何时落地？", "更早", "更晚", "同时", 2, "两盒竖直初速度均为零，下落时间只由高度和重力加速度决定。"]], "2024": [["正弦电压连续两次过零，但穿过时间轴的方向相反。两次过零间隔是多少？", "一个周期", "两个周期", "半个周期", 2, "从零向上出发，再从零向下穿过，经历了正弦波的半次完整变化。"], ["核反应放出两个中子，它们一共带走多少个单位的正电荷？", "零个", "两个", "一个", 0, "中子计入质量数，但不带电。核反应前后的电荷数仍需守恒。"], ["横波沿绳子向右传播，绳上标记的一个质点会怎样运动？", "在原横坐标处上下振动", "随波向右移动", "保持静止", 0, "沿绳子向右传播的是振动形式，绳上各点只沿垂直于传播方向振动。"], ["反向等强磁场的分界线以非零速度经过线圈正中时，磁通量为零，感应电动势一定为零吗？", "此刻一定为零", "此刻仍有感应电动势", "只取决于电阻", 1, "感应电动势取决于磁通量的变化率。此刻总磁通量虽为零，变化率却不为零。"], ["其他条件不变，换成劲度系数四倍的弹簧，插销恰好触及端盖的临界绳速如何变化？", "变为两倍", "不变", "变为四倍", 0, "同样伸长量下弹力变为四倍，临界角速度变为两倍，卷轴边缘的线速度也变为两倍。"], ["光从透明介质射向空气。已知介质对红光的折射率较小，哪束光的临界角更大？", "红光", "两者相同", "绿光", 0, "临界角的正弦等于相对折射率的倒数，折射率越小，临界角越大。"], ["木块落到竖直弹簧上后，第一次向下运动时，速度最大的位置在哪里？", "刚碰到弹簧处", "弹力刚好等于重力处", "弹簧压到最短处", 1, "合力由向下变为向上时，木块由加速转为减速，分界位置的速度最大。"], ["带负电的絮体移向电势更高的位置，电势能会怎样变化？", "增加", "不变", "减少", 2, "电势能等于电荷量与电势的乘积，负电荷的电势能随电势升高而减少。"], ["探测器刚刚脱离背罩时，连接背罩的弹性绳拉力会怎样？", "瞬间保持原值", "立即减小一半", "立即变为零", 0, "分离瞬间绳的长度还来不及变化，弹性形变量未变，拉力保持原值。"], ["两个等质量滑块发生一维弹性正碰，碰后两块的速度如何变化？", "粘在一起", "交换速度", "都变为零", 1, "对碰撞前后同时列动量守恒和动能守恒，可以得到等质量两滑块交换速度。"], ["打点计时器频率五十赫兹，相邻计数点间隔五个打点周期，两个计数点相差多久？", "零点零二秒", "零点一秒", "零点五秒", 1, "每个周期是零点零二秒，五个周期一共零点一秒。"], ["两只相同的光敏电阻串联，较暗一侧的阻值更大，哪一侧分得的电压更大？", "较暗一侧", "较亮一侧", "两侧一样大", 0, "串联电流相同，根据欧姆定律，电阻越大，两端的电压越高。"], ["定容气缸内的气体从三百开尔文降到二百七十开尔文，气体质量不变。压强会怎样？", "降低百分之十", "保持不变", "降低百分之三十", 0, "体积不变时，压强比等于热力学温度比，冷却后压强为原来的九成。"], ["气囊对头锤的力随时间呈三角形。保持接触时长不变，将峰值加倍，气囊给出的冲量如何变化？", "不变", "变为四倍", "加倍", 2, "冲量等于力和时间图线与横轴围出的面积，三角形底不变、高加倍，面积就加倍。"], ["粒子沿垂直磁场方向进入匀强磁场，若入射速率加倍，完成半圆所需时间如何变化？", "不变", "加倍", "减半", 0, "忽略相对论效应时，速率加倍，轨道半径也加倍，半圆弧长与速率之比不变。"]], "2025": [["同一辆车的鸣笛频率不变，车沿直线驶近静止观察者。观察者听见的频率有何变化？", "高于鸣笛频率", "低于鸣笛频率", "与鸣笛频率相同", 0, "车驶近时，相邻波峰到达观察者的时间间隔缩短，接收频率升高。"], ["输送功率及线路电阻不变。理想条件下，输电电压加倍，导线上的发热功率变为原来的多少？", "四分之一", "一半", "两倍", 0, "输电电流减半，导线发热功率与电流平方成正比，因此减为四分之一。"], ["入射光频率不变且高于截止频率。把光强减半，光电子最大初动能怎样变化？", "加倍", "减半", "不变", 2, "一个光子的能量由频率决定，金属逸出功不变，最大初动能就不变。"], ["一束光沿第一块棱镜表面的法线入射，刚进入玻璃时传播方向如何变化？", "偏向棱镜底面", "方向不变", "偏向棱镜顶角", 1, "垂直入射时入射角与折射角都为零。偏转发生在下一处斜射界面。"], ["同一颗小行星在椭圆轨道上绕太阳公转，在哪个位置速率最大？", "远日点", "近日点", "各处一样大", 1, "靠近太阳时，引力做正功，动能增加，到近日点时速率最大。"], ["带电粒子经电场加速后，若要求在磁场中的偏转半径不变，磁感应强度应如何调节？", "保持不变", "增大", "减小", 1, "动量增大，要维持相同的偏转半径，磁感应强度必须相应增大。"], ["两个质量不同的小球受到大小相同的恒力。比较加速阶段速度图线斜率的绝对值，哪个更大？", "质量大的小球", "质量小的小球", "两个相同", 1, "速度图像的斜率是加速度，力相同时质量越小，加速度大小越大。"], ["冰坑切面倾角保持不变，把水平圆周运动半径增为四倍，维持匀速圆周运动的线速度应怎样调整？", "变为两倍", "保持不变", "变为四倍", 0, "切面倾角固定，向心加速度不变。线速度与圆周半径的平方根成正比。"], ["线圈位置、磁场大小和方向不变，相对切割速率加倍时，感应电动势大小如何变化？", "加倍", "减半", "不变", 0, "切割磁感线的有效长度和磁场强度固定，动生电动势与相对切割速率成正比。"], ["拉力沿固定方向线性减小，求它在一段时间内的冲量大小，应该用哪个力值乘以时间？", "末时刻的力", "初始力", "首末力的平均值", 2, "力与时间图像下的梯形面积给出冲量，梯形中位线就是首末力的平均值。"], ["相同宽度的遮光条通过光电门，遮光时间从十毫秒变为三十毫秒，测得的速度变为原来的多少？", "三倍", "三分之一", "九分之一", 1, "用遮光条宽度除以遮光时间得到速度，宽度不变，时间变为三倍，速度变为三分之一。"], ["保持铝盘转动方向不变，将制动电磁铁的磁场方向反过来。涡流制动力矩的方向如何变化？", "变为零", "变为促进转动", "仍然阻碍转动", 2, "磁场反向后感应电流也反向，安培力仍然阻碍原有的相对运动。"], ["加压铸造时，关闭排气孔后，若要把金属液推到同一高度，气室需要的压强会怎样？", "更大", "相同", "更小", 0, "被困在铸型室内的气体受压后压强升高，要达到同样的液面差，气室需提供更大压强。"], ["软木塞从静止开始匀加速上升，拔出距离达到总长度的一半时，速率约为末速率的多少？", "约百分之七十一", "一半", "四分之一", 0, "初速为零且加速度恒定时，速率平方与位移成正比。位移减半，速率为末速率的根号二分之一。"], ["颗粒碰到底板后，竖直速率变为碰前的一半。若未提前撞上侧壁，反弹高度为原下落高度的多少？", "相同", "四分之一", "一半", 1, "电场水平，竖直运动只受重力影响，反弹高度与反弹瞬间竖直速率的平方成正比。"]], "2026": [["激光频率不变，只把光束调亮，单个光子的能量会怎样？", "减半", "加倍", "不变", 2, "一个光子的能量由频率决定。提高光强只会使相同时间内到达的光子数增多。"], ["通电后，晶片靠近卡盘负极的那一侧感应出哪种电荷？", "没有感应电荷", "正电荷", "负电荷", 1, "静电感应使异号电荷在靠近电极的区域聚集，因此这一侧靠近负极的区域带正电。"], ["相邻两个正峰的时间间隔从零点零二秒变为零点零四秒，电压频率会怎样？", "降至二十五赫兹", "升至一百赫兹", "保持五十赫兹", 0, "相邻同相峰值之间的时间是周期。周期增加一倍，频率便减半。"], ["速度图线仍然是从静止开始、最后回到静止的三角形。总时间和总路程不变，把峰值时刻提前，峰值速度会怎样？", "增大", "不变", "减小", 1, "路程等于三角形面积，底和面积都没变，高也不会变。"], ["月面上，飞行器水平飞出，初速度加倍。若不撞坑壁，下降到同一着陆高度的时间如何变化？", "减半", "不变", "加倍", 1, "水平初速度只改变水平位移。下落高度和月面重力加速度相同，落到指定高度所需的时间就相同。"], ["绕同一行星做圆周运动的卫星，轨道半径变为原来的四倍，周期变为原来的几倍？", "八倍", "四倍", "十六倍", 0, "轨道半径的三次方变为六十四倍，周期的平方也变为六十四倍，周期变为八倍。"], ["电容器断开电源后保持绝缘，梳齿重叠面积减小，电容器两端的电压会怎样？", "降低", "升高", "不变", 1, "电荷量无处转移，电容变小，电荷量与电容的比值增大。"], ["四球的角速度都加倍，绳子长度保持不变。每个球的向心加速度变为原来的多少？", "两倍", "四倍", "一半", 1, "半径固定时，向心加速度与角速度的平方成正比，角速度加倍，加速度变为四倍。"], ["探头已经浸入液体。气泡包住锥面的反射区域时，探测器接收到的光会怎样？", "不变", "变弱", "变强", 2, "气泡使光纤外侧介质变回空气，锥面恢复全反射，沿光纤返回的光增强。"], ["磁场保持不变，把入射电子的速率提高到两倍，轨迹的半径会怎样变化？", "变为一半", "变为四倍", "变为两倍", 2, "在非相对论条件下，动量随速率成正比增加。磁场和电荷量不变，轨道半径也加倍。"], ["小球自由下落时，两段相邻且等长的时间间隔内，后段位移比前段怎样？", "更小", "更大", "相等", 1, "小球的向下速度随时间增大，在同样长的时间里，后段的平均速度更大。"], ["棉花原先被短接。取消短接后，要恢复微安表原有读数，该如何调整串联电阻箱？", "调大", "保持原值", "调小", 2, "棉花接入后增加了电路的总电阻，必须减小电阻箱的阻值来抵消这部分增量。"], ["固定质量的气体被封在气室里，温度不变，压扁气室使体积减小。内部压强会怎样？", "增大", "不变", "减小", 0, "等温条件下，一定质量理想气体的压强与体积成反比。"], ["摆锤碰挡板后，若机器人整体起跳速度变为原来的两倍，忽略空气阻力，最大上升高度会怎样？", "变为四倍", "变为两倍", "保持不变", 0, "起跳动能转化为重力势能，上升高度与起跳速度的平方成正比。"], ["带电摆球碰到金属板后电荷反号，板间电场保持原方向。电场力的方向怎样变化？", "始终竖直向下", "不变", "立即反向", 2, "电场力的方向由电场和电荷的正负共同决定，电场不变而电荷反号，电场力方向随之反转。"]]};
const widths={"F=2F_1 cos 30°=√{3}F_1": 10.8, "{r_火/r_地}=∛{1.88^2}≈1.52": 9.7, "{a_火/a_地}=({r_地/r_火})^2≈0.43": 10.1, "E_{20}=-{13.6/20^2}=-0.034 #eV#": 12.7, "hν=0-E_{20}=0.034 #eV#": 11.2, "10^{-2} #eV# < hν < 10^{-1} #eV#": 11.0, "W_电=-e[φ_N-φ_P]<0": 11.8, "ΔE_重=50×10×10=5000 #J#": 13.5, "W_2=570×10-5000=700 #J#": 14.0, "ΔE={1/2}md^2({1/t_1^2}-{1/t_2^2})": 10.2, "N_1=(m+M)g=8 #N#，": 11.7, "v_1^2=v_0^2-2(g+{f/m})ℓ=64 #m²/s²#": 15.5, "F_电=m_0g+k∛{m_0}·{h_2/t}": 10.9, "q_B=-{m_0gd(h_1+h_2)/Uh_1}": 11.4, "ΔE_电=-{m_0gh_2(h_1+h_2)/h_1}": 13.0, "Q_{室外}=Q_{室内}+W_电>Q_{室内}": 12.4, "p={p_0V_1/V_2}=2.0×10^5 #Pa#": 11.1, "回波频率与相对径向速度有关": 12.4, "2E_k=(mv)v=qBRv": 10.6, "v={2×1.5×10^7/1.12×0.5}≈5.4×10^7 #m/s#": 15.2, "r=∛{{GM(t_1-t_0)^2/4π^2}}": 9.6, "W_阻=800-360=440 #J#": 11.7, "N=m(g+a_n)=380 #N#": 11.6, "Δp=2×0.22-0.40=0.04 #N·s#": 14.3, "n={sin i/sin r}={d_2/d_1}≈1.51": 10.0, "0.04(R_x+650)=0.06(R_x+400)": 16.5, "E=(2B_0+B_0)hv=3B_0hv": 13.1, "F={3B_0hE/R}={9B_0^2 h^2 v/R}，": 10.9, "Φ={(1.6B_0-B_0)h^2/2}=0.3B_0h^2": 14.7, "u=10√{2} sin(100πt) #V#": 11.2, "A=243+54-2=295": 11.2, "右手定则给出顺时针电流": 10.6, "F=mg-k(y-H)": 9.7, "W=q(φ_M-φ_N)>0": 10.5, "g′={10×0.1/0.5^2}=4 #m/s²#": 10.5, "T=1050×4=4200 #N#": 10.7, "a={4200-200/50}=80 #m/s²#": 12.3, "v_乙^2=2gH_乙-2μgx": 9.6, "x_{甲终}=x+{v_乙^2/2μg}={H_乙/μ}": 10.3, "计数点间隔~T={5/50}=0.10 #s#": 12.2, "a={0.4031-0.1461/9T^2}≈2.86 #m/s²#": 15.1, "41+4×0.02=41.08 #mm#": 11.9, "目镜中出现清晰干涉条纹": 10.6, "U_1=1.60 #V#>U_2=1.17 #V#": 12.1, "p_{B2}=p_0×{270/300}=9.0×10^4 #Pa#": 13.6, "V_{A2}=0.040×{270/300}=0.036 #m³#": 13.8, "m={0.11p_0 S/g}=110 #kg#": 10.4, "I={6600×0.1/2}=330 #N·s#": 11.4, "30v′=-240+330-30=60": 14.2, "第三次入板还差~{D/3}~到顶": 10.0, "W={m/2}[v^2+({qU_0t_0/2mD})^2]": 11.4, "n_1∶n_2=400∶10000=1∶25": 12.6, "ΔU=I_2R=100×5=500 #V#": 13.0, "T=√{6^3}~年=6√{6}~年": 9.7, "B={√{m^2 v_0^2+2kmqU}/qR}": 10.0, "a=g tan 45°=10 #m/s²#": 10.8, "F_气=√{{3F^2/4}+(mg+{F/2})^2}": 12.4, "d=8+26.0×0.01=8.260 #mm#": 14.5, "{E′/E}=({2/3})^2+({1/3})^2≈0.56": 12.4, "I_m={15/10+16}≈0.58 #A#": 10.4, "I=24×0.02=0.48 #A#": 10.2, "斜率≈{15.2-5.6/0.50-0.18}=30 #mT/A#": 13.8, "h_2={S_1h_1/S_2}=0.050 #m#": 9.7, "p_1=p_0+ρg×0.40=1.20×10^5 #Pa#": 16.2, "p′={p_0/0.8}=1.25×10^5 #Pa#": 11.1, "p_2=p′+ρg×0.20=1.35×10^5 #Pa#": 16.0, "克服阻力做功为~(mg+ΔpS+{f_0/2})h": 15.8, "W=[ma+mg+ΔpS+{f_0/2}]h": 13.4, "P=at[ma+mg+ΔpS+f_0(1-{at^2/2h})]": 18.1, "ν={ΔE/h}≈2.0×10^{15} #Hz#": 10.7, "λ={hc/ΔE}≈1.5×10^{-7} #m#": 10.5, "T=0.03 #s#-0.01 #s#=0.02 #s#": 12.4, "t_2=√{{2(H+h)/g}}=60 #s#，": 12.0, "x=50×60 #m#=3000 #m#": 11.2, "x_2^2+(b-r_2)^2=r_2^2，": 10.5, "s_1=26.26 #cm#-20.00 #cm#=6.26 #cm#": 16.4, "v_1={s_1+s_2/2T}=3.23 #m/s#": 11.1, "={3s_2-s_1/2T}=3.43 #m/s#": 10.6, "t={2mv_2/F}≈2.06×10^{-3} #s#": 11.7, "R_1=2×10000 #Ω#+9×1000 #Ω#": 14.1, "S=ℓd+{πd^2/4}={πd(4r-d)/4}": 13.3, "={5πdh(4r-d)p_cT_0/2p_0V_0}": 10.5, "v=√{v_0^2-2gR}=2√{2} #m/s#": 12.3, "V={2mv/M}=√{2} #m/s#，": 10.0, "ΔE=16 #J#-(2 #J#+8 #J#)=6 #J#": 13.1, "√{2} T={mv^2/d}+mg cos 30°+{qU/d} sin 30°": 16.8, "mg cos 30°>({kqU/d}) sin 30°，": 13.5, "E_m=mgd[√{1+{k^2/3}}+{k/2√{3}}-{√{3}/2}]": 15.4};
const cached=new Map();
window.chalkFormula=function(y,n,k){
  const s=arguments[3]||formulaBook[y]?.[n-1]?.[k];
  if(!s)return '';
  if(!cached.has(s)){
    let rows=s.split('；').map(row=>{
      let pieces=row.split('，');
      return '<span class="ckRow">'+pieces.map((chunk,i)=>{
        const last=i+1===pieces.length;
        const width=widths[chunk+(last?'':'，')];
        const fit=width?' style="--ck-width:'+width+'"':'';
        return '<span class="ckCell"'+fit+'>'+math(chunk)+(last?'':'<span class="ckComma">，</span>')+'</span>'
      }).join('')+'</span>';
    }).join('');
    cached.set(s,'<span class="ckMath">'+rows+'</span>');
  }
  return cached.get(s)
};
window.predictFor=function(y,n){
  const a=checks[y]?.[n-1];
  if(!a)return null;
  return {question:a[0],options:a.slice(1,4),correct:a[4],why:a[5]}
};
})();

(function(){
'use strict';
let root,bar,canvas,ctx,drag=null,pending=null,saved=[],redo=[],laser=[],frame=0;
let color='#ffd166',kind='pen',toolPointer=null;
const colors=[['#ffd166','金黄'],['#ff806e','珊瑚红'],['#67e8f9','冰蓝'],['#346bff','克莱因蓝'],['#ffffff','白色']];
const tools=[
 ['move','移动工具栏','M8 5h.01m8 0h.01M8 12h.01m8 0h.01M8 19h.01m8 0h.01'],
 ['pen','画笔','M4 16L16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4'],
 ['marker','荧光笔','M8 12l9-10 5 5-10 9zM12 16l-3 4-6-6 5-2M4 17l-2 4 5-1M12 21h10'],
 ['laser','激光笔','M2 21l10-10 2 2L4 23zM16 3V1M21 8h2M20 4l2-2M20 12l2 2M12 4l-2-2M16 8h.01'],
 ['line','直线','M4 20L20 4'],
 ['arrow','箭头','M3 21L20 4M9 4h11v11'],
 ['ellipse','椭圆','M2 12a10 8 0 1 0 20 0a10 8 0 1 0-20 0'],
 ['rect','矩形','M3 5h18v14H3z'],
 ['eraser','橡皮擦','M9 20l-6-6L15 2l7 7-11 11zM8 9l7 7M8 20h13'],
 ['undo','撤销','M4 5v7h7M4 12Q12 3 18 9Q22 12 20 20'],
 ['redo','重做','M20 5v7h-7M20 12Q12 3 6 9Q2 12 4 20'],
 ['clear','清空批注','M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'],
 ['close','收起批注工具（Esc）','M5 5l14 14M5 19L19 5']
];
function mounted(){return !!root&&!root.hidden}
function paint(s){
 if(s.kind==='clear'){ctx.clearRect(0,0,innerWidth,innerHeight);return}
 if(!s.points.length)return;
 const pts=s.points.map(([x,y])=>[x*innerWidth,y*innerHeight]);
 let [a,b]=pts[0],[x,y]=pts.at(-1);
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 ctx.strokeStyle=s.color;ctx.fillStyle=s.color;
 ctx.lineWidth=3;
 if(s.kind==='marker'){ctx.lineWidth=15;ctx.globalAlpha=.34}
 else if(s.kind==='eraser'){ctx.lineWidth=28;ctx.globalCompositeOperation='destination-out'}
 else{ctx.shadowColor='#0b102a55';ctx.shadowBlur=2}
 ctx.beginPath();ctx.moveTo(a,b);
 if(s.kind==='ellipse'){
   ctx.beginPath();ctx.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,Math.PI*2);
 }else if(s.kind==='rect')ctx.rect(a,b,x-a,y-b);
 else if(s.kind==='line'||s.kind==='arrow'){
   ctx.lineTo(x,y);
   if(s.kind==='arrow'){
     let ang=Math.atan2(y-b,x-a),r=Math.min(15,Math.hypot(x-a,y-b)*.4);
     for(let f of [-.48,.48]){ctx.moveTo(x,y);ctx.lineTo(x-r*Math.cos(ang+f),y-r*Math.sin(ang+f))}
   }
 }else{
   if(pts.length<2)ctx.lineTo(a+.1,b);
   for(let i=1;i<pts.length;i++){
     let p=pts[i],next=pts[i+1]||p;
     ctx.quadraticCurveTo(...p,(p[0]+next[0])/2,(p[1]+next[1])/2)
   }
 }
 ctx.stroke();ctx.restore()
}
function redraw(){
 frame=0;if(!mounted())return;
 ctx.clearRect(0,0,innerWidth,innerHeight);
 let start=Math.max(0,saved.findLastIndex(s=>s.kind==='clear'));
 for(let i=start;i<saved.length;i++)paint(saved[i]);
 if(pending)paint(pending);
 if(laser.length){
  let now=performance.now();
  laser=laser.filter(p=>now-p[2]<340);
  ctx.save();ctx.strokeStyle='#ff424a';ctx.shadowColor='#f63728';ctx.shadowBlur=11;ctx.lineCap='round';
  for(let i=1;i<laser.length;i++){
    let p=laser[i],f=1-(now-p[2])/340;
    ctx.beginPath();ctx.moveTo(...laser[i-1].slice(0,2));ctx.lineTo(p[0],p[1]);ctx.lineWidth=5*f;ctx.globalAlpha=f;ctx.stroke();
  }
  if(laser.length){
    let [x,y]=laser.at(-1);
    ctx.beginPath();ctx.arc(x,y,4,0,2*Math.PI);ctx.fillStyle='white';ctx.lineWidth=3;ctx.globalAlpha=1;ctx.fill();ctx.stroke();
    frame=requestAnimationFrame(redraw);
  }
  ctx.restore()
 }
}
function request(){if(!frame)frame=requestAnimationFrame(redraw)}
function setPosition(x,y){
 bar.style.transform='none';
 bar.style.left=Math.max(6,Math.min(innerWidth-bar.offsetWidth-6,x))+'px';
 bar.style.top=Math.max(6,Math.min(innerHeight-bar.offsetHeight-6,y))+'px'
}
function resize(){
 if(!mounted())return;
 let r=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.ceil(innerWidth*r);canvas.height=Math.ceil(innerHeight*r);ctx.setTransform(r,0,0,r,0,0);
 let b=bar.getBoundingClientRect();setPosition(b.x,b.y);request()
}
function state(){
 bar.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 bar.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===color));
 bar.querySelector('[data-action="undo"]').disabled=!saved.length;
 bar.querySelector('[data-action="redo"]').disabled=!redo.length;
 bar.querySelector('[data-action="clear"]').disabled=!saved.length||saved.at(-1)?.kind==='clear';
 canvas.dataset.tool=kind;
}
function action(a){
 if(a==='close'){inkToggle();return}
 if(a==='undo'&&saved.length)redo.push(saved.pop());
 if(a==='redo'&&redo.length)saved.push(redo.pop());
 if(a==='clear'&&saved.length){saved.push({kind:'clear'});redo=[]}
 state();request()
}
function drawEvent(e){
 e.preventDefault();
 let [x,y]=[e.clientX,e.clientY];
 if(kind==='laser'){laser.push([x,y,performance.now()]);request();return}
 if(!pending||e.pointerId!==toolPointer)return;
 let xy=[x/innerWidth,y/innerHeight];
 if(['line','arrow','ellipse','rect'].includes(kind))pending.points[1]=xy;
 else pending.points.push(xy);
 request()
}
function finishEvent(e){
 if(e.pointerId!==toolPointer)return;
 if(pending){
   drawEvent(e);saved.push(pending);redo=[];pending=null;
   if(saved.length>300)saved.shift()
 }
 toolPointer=null;state();request()
}
function key(e){
 if(!mounted())return;
 if(e.key==='Escape')action('close');
 else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z')action(e.shiftKey?'redo':'undo');
 else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y')action('redo');
 else if(!['ArrowLeft','ArrowRight',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation()
}
function init(){
 root=document.createElement('div');root.id='ckInk';root.hidden=true;
 root.innerHTML='<canvas aria-label="手写批注画布"></canvas><div class="ckTools" role="toolbar" aria-label="批注工具"></div>';
 document.body.append(root);bar=root.lastElementChild;canvas=root.firstElementChild;ctx=canvas.getContext('2d');
 for(const [name,hint,shape] of tools){
  if(name==='undo'){
    bar.insertAdjacentHTML('beforeend','<span class="ckNewline"></span><span class="ckSep"></span>');
    for(const [value,label] of colors)bar.insertAdjacentHTML('beforeend','<button class="ckSwatch" style="--swatch:'+value+'" data-color="'+value+'" title="'+label+'" aria-label="'+label+'"></button>');
    bar.insertAdjacentHTML('beforeend','<span class="ckSep"></span>')
  }
  const type=['move','undo','redo','clear','close'].includes(name)?'action':'kind';
  bar.insertAdjacentHTML('beforeend','<button data-'+type+'="'+name+'" title="'+hint+'" aria-label="'+hint+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='move'?4:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+shape+'"/></svg></button>')
 }
 bar.addEventListener('click',e=>{
  let b=e.target.closest('button');if(!b)return;
  if(b.dataset.kind){kind=b.dataset.kind;laser=[]}
  if(b.dataset.color){color=b.dataset.color;if(['laser','eraser'].includes(kind))kind='pen'}
  action(b.dataset.action)
 });
 let handle=bar.querySelector('[data-action="move"]');
 handle.onpointerdown=e=>{let r=bar.getBoundingClientRect();drag=[e.clientX-r.x,e.clientY-r.y];handle.setPointerCapture(e.pointerId)};
 handle.onpointermove=e=>{if(drag)setPosition(e.clientX-drag[0],e.clientY-drag[1])};
 handle.onlostpointercapture=()=>{drag=null};
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  toolPointer=e.pointerId;canvas.setPointerCapture(toolPointer);
  if(kind!=='laser')pending={kind,color,points:[[e.clientX/innerWidth,e.clientY/innerHeight]]};
  request()
 };
 canvas.onpointermove=drawEvent;
 canvas.onpointerup=finishEvent;
 canvas.onpointercancel=()=>{pending=null;toolPointer=null;request()};
 canvas.oncontextmenu=e=>e.preventDefault();
 addEventListener('resize',resize);
 addEventListener('keydown',key,true);
}
window.inkToggle=function(){
 if(!root)init();
 pending=null;drag=null;toolPointer=null;laser=[];
 root.hidden=!root.hidden;
 if(!root.hidden){state();resize()}
 else if(frame){cancelAnimationFrame(frame);frame=0}
 document.dispatchEvent(new CustomEvent('inkchange',{detail:!root.hidden}));
 return !root.hidden
};
window.inkClear=function(){
 if(mounted())inkToggle();
 pending=null;saved=[];redo=[];laser=[];drag=null;toolPointer=null;
 if(ctx)ctx.clearRect(0,0,innerWidth,innerHeight)
};
})();
