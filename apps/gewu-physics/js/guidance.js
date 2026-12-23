// Auto values come from the same line and fractional timestamp as the board and the canvas.
// When an experiment is about another subquestion, the shortcut opens the applicable step.
function introState4(id,k,j){
 switch(id){
  case '2022_10':return k!==2?[4,'偏移方向']:null;
  case '2022_11':return j===1||j===2?[3,'反弹实验']:null;
  case '2022_12':return j<2?[2,'接入导电绳']:null;
  case '2022_13':return j===1?[4,'上滑实验']:null;
  case '2022_15':return j<5?[5,'水下开瓶']:null;
  case '2022_16':return k<2?[5,'折射实验']:null;
  case '2023_8':return j===0?[2,'底端动能']:null;
  case '2023_11':return j===1?[2,'改变入射角']:null;
  case '2024_8':return j<3?[3,'电场力做功']:null;
  case '2024_9':return j===1?[2,'背罩受力']:null;
  case '2024_11':return j===0||k>1?[1,'纸带计时']:null;
  case '2024_12':return k<3?[5,'追光测试']:null;
  case '2024_14':return k===0?[3,'气囊缓冲']:null;
  case '2025_1':return k<2?[3,'多普勒测速']:null;
  case '2025_9':return j===2||j===3?[1,'通电称重']:null;
  case '2025_11':return k<3?[5,'吸能测试']:null;
  case '2025_12':return k<2?[4,'电流表读数']:null;
  case '2025_13':return j<6?[6,'密封铸造']:null;
  case '2025_15':return k===0?[3,'反弹过程']:null;
  case '2026_11':return j>0&&j<6?[6,'光强标定']:null;
  case '2026_12':return j<5?[5,'调节电阻']:null;
  case '2026_13':return j<3?[3,'压缩气垫']:null;
  case '2026_15':return k<2?[6,'变压实验']:null;
  default:return null
 }
}
function lessonValue4(id,k,j,f){
 const p=(a=.04,b=.8)=>clamp((f-a)/(b-a),0,1);
 switch(id){
  case '2022_16':return j===5?30*(1-p(.87,1)):j===6?45*p(.25,.74):45;
  case '2024_5':return j===0?6:j===1?6+1.072*p(.02,.83):7.072;
  case '2024_6':return j<3?54:54+28*p(.06,.72);
  case '2025_1':return -35;
  case '2025_3':return j===2?3.5-.7*p(.02,.75):3.5;
  case '2025_15':return j<9?.35:j===9&&f<.575?.35:j===11?physicalStage.cornerK():.62;
  case '2026_5':return j<=1?30:j===2?70:50;
  case '2026_15':
   // Jumping to a paused board reveals the complete derivation. Preview its
   // boundary case too. During speech the slider approaches it on “检查起点”.
   if(j===7)return !running&&f===0?3:Math.round(100+200*p(.585,.942))/100;
   if(j===11&&f>=.62)return 1;
   return [1,1,1,.6,1.8][k]??1;
  case '2026_10':return [1,.35,1,2.15][k]??1;
  case '2026_9':return j===4||j===5&&f<.32?1.5:1;
  default:return md.def
 }
}
const goControl=document.createElement('button');
goControl.id='goControl';goControl.type='button';goControl.hidden=true;
slider.parentElement.insertBefore(goControl,slider);
function startControl4(){
 const step=introState4(year+'_'+n,current,line);
 if(!step)return;
 if(running)haltPlay();
 const timing=timeline[step[0]];
 jumpTo(step[0]);
 if(timing){progress(timing[0]+.87*(timing[2]-timing[0]));attach()}
 slider.focus({preventScroll:true})
}
goControl.onclick=startControl4;
function updateControl4(was){
 const id=year+'_'+n,step=introState4(id,current,line),fixed=!!step;
 if(fixed!==slider.disabled||was!==line||goControl.hidden===fixed){
  goControl.hidden=!fixed;slider.disabled=fixed;slider.hidden=fixed;
  $('val').hidden=fixed;slider.parentElement.classList.toggle('staticStep',fixed);
  slider.title='拖动改变'+md.name;
  if(fixed){
   goControl.textContent='前往「'+step[1]+'」调节  ›';
   goControl.title='暂停并跳到「'+rows[step[0]][1]+'」';
  }
 }
}
function frontView4(){
 return autoView?!physicalStage.depth():Math.abs(yaw)<.00001&&Math.abs(pitch)<.00001
}
function changeView4(){
 if(frontView4()){
  autoView=physicalStage.depth();yaw=-.28;pitch=.20
 }else{autoView=false;yaw=pitch=0}
 viewButton();render()
}
