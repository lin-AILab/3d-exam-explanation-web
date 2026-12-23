// Reading time is additional wall-clock time, independent of the MP3 and ink rates.
const dwellButton=$('dwellButton'),dwellPanel=$('dwellPanel'),dwellTime=$('dwellTime');
const validDwell=v=>Number.isFinite(v)&&v>=0&&v<=30&&Number.isInteger(v*2);
const storedDwell=getPref('dwellSeconds',5);
let defaultDwell=validDwell(storedDwell)?storedDwell:5;
let dwellKey='',customDwell=null,localDwell=false,dwell=null,editingDwell=false;
function stepSeconds(){return customDwell??defaultDwell}
function syncDwellStep(){
 const key='dwellStep.'+activeKey+'.'+line;
 if(key===dwellKey)return;
 if(localDwell)closeDwellPanel();
 dwellKey=key;
 const saved=getPref(key,null);
 customDwell=validDwell(saved)?saved:null;
 localDwell=dwellPanel.hidden&&customDwell!==null;
 showDwellSettings()
}
function showDwellSettings(){
 if(line>=0)showEstimate();
 const seconds=stepSeconds(),value=localDwell?seconds:defaultDwell;
 const description=customDwell===null?'每步停留':'本步单独设置';
 $('dwellShort').textContent=seconds?seconds+'秒':'关';
 dwellButton.title='板书停留时间 · '+description+' '+seconds+' 秒';
 dwellButton.setAttribute('aria-label',dwellButton.title);
 dwellButton.classList.toggle('custom',customDwell!==null);
 if(dwellPanel.hidden)return;
 dwellTime.value=value;
 dwellTime.style.setProperty('--filled',100*value/+dwellTime.max+'%');
 dwellTime.setAttribute('aria-valuetext',value?value+' 秒':'关闭停留');
 $('dwellValue').textContent=value+' 秒';
 $('dwellLocal').textContent='仅第 '+(line+1)+' 步';
 press($('dwellLocal'),localDwell);press($('dwellGlobal'),!localDwell);
 for(const el of dwellPanel.querySelectorAll('[data-dwell]'))press(el,+el.dataset.dwell===value);
 $('dwellReset').hidden=customDwell===null;
 $('dwellReset').textContent='第 '+(line+1)+' 步恢复通用时长（'+defaultDwell+' 秒）';
 $('dwellHelp').textContent=hold?'已开启每步手动暂停。关闭手动暂停后，定时停留才会生效。':
  localDwell?'仅调整本题的「'+rows[line][1]+'」。时长按实际秒数计算。':
  '每步讲完后，语音和实验一起暂停，按实际秒数计时。单独设置的步骤保留各自的时长。'
}
function saveDwell(value){
 if(localDwell)customDwell=value;
 else defaultDwell=value;
 const saved=setPref(localDwell?dwellKey:'dwellSeconds',value);
 showDwellSettings();
 if(!saved)$('dwellHelp').textContent='浏览器未允许保存，当前设置仅本次生效。';
 if(dwell)paintDwell()
}
function positionDwell(){positionTimingPanel(dwellButton,dwellPanel,closeDwellPanel)}
function closeDwellPanel(focus=false){
 if(dwellPanel.hidden)return;
 dwellPanel.hidden=true;editingDwell=false;
 dwellButton.setAttribute('aria-expanded','false');
 if(focus)dwellButton.focus({preventScroll:true})
}
dwellButton.onclick=()=>{
 if(!dwellPanel.hidden){closeDwellPanel(true);return}
 closeWriteRate();labPop.hidden=true;localDwell=customDwell!==null;
 dwellPanel.hidden=false;dwellButton.setAttribute('aria-expanded','true');
 showDwellSettings();positionDwell();dwellTime.focus({preventScroll:true})
};
$('dwellClose').onclick=()=>closeDwellPanel(true);
$('dwellGlobal').onclick=()=>{localDwell=false;showDwellSettings()};
$('dwellLocal').onclick=()=>{localDwell=true;showDwellSettings()};
$('dwellReset').onclick=()=>{
 localDwell=true;saveDwell(null);localDwell=false;showDwellSettings();dwellTime.focus({preventScroll:true})
};
dwellTime.oninput=()=>saveDwell(dwellTime.valueAsNumber);
dwellTime.onpointerdown=e=>{editingDwell=true;dwellTime.setPointerCapture(e.pointerId)};
dwellTime.onpointerup=dwellTime.onpointercancel=dwellTime.onlostpointercapture=()=>{editingDwell=false};
dwellPanel.querySelector('.ratePresets').onclick=e=>{
 const option=e.target.closest('[data-dwell]');
 if(option)saveDwell(+option.dataset.dwell)
};
function dismissDwell(e){
 if(!dwellPanel.hidden&&!dwellPanel.contains(e.target)&&!dwellButton.contains(e.target))closeDwellPanel()
}
document.addEventListener('pointerdown',dismissDwell,true);
document.addEventListener('focusin',dismissDwell);
document.addEventListener('keydown',e=>{
 if(dwellPanel.hidden)return;
 if(e.key==='Escape'||(e.key==='Enter'&&e.target===dwellTime)){
  e.preventDefault();e.stopPropagation();closeDwellPanel(true)
 }else if(dwellPanel.contains(e.target))e.stopPropagation()
},true);
window.addEventListener('resize',positionDwell);
lab.addEventListener('scroll',positionDwell,{passive:true});
new ResizeObserver(positionDwell).observe(dwellPanel);

// A running lesson uses the same animation frame for either narration or reading, never both.
function clearDwell(){
 if(!dwell)return;
 dwell=null;$('dwellStatus').hidden=true;
 lab.classList.remove('waiting8');
 $('boardBar').classList.remove('reading');
 positionDwell();positionWriteRate()
}
function beginDwell(end){
 playId++;track.pause();
 // Stay on the finished row, including its last caption and the experiment's end state.
 secs=end===length?length:end-.01;
 if(blobURL)track.currentTime=secs;
 finishWriting();render();
 dwell={elapsed:0,since:performance.now()};
 lab.classList.add('waiting8');
 $('boardBar').classList.add('reading');$('dwellStatus').hidden=false;
 player();remember();positionDwell();positionWriteRate()
}
function dwellElapsed(){
 return dwell.elapsed+(dwell.since===null?0:Math.max(0,performance.now()-dwell.since))
}
function freezeDwell(){
 if(dwell){dwell.elapsed=dwellElapsed();dwell.since=null}
}
function paintDwell(){
 const total=stepSeconds()*1000,left=Math.max(0,total-dwellElapsed());
 const tenths=Math.ceil(left/100),label=(tenths/10).toFixed(1)+' 秒';
 if($('dwellLeft').textContent!==label){$('dwellLeft').textContent=label;if(tenths%10===0)showEstimate()}
 $('dwellRing').style.setProperty('--remaining',total?100*left/total+'%':'0%');
 $('dwellStatus').style.setProperty('--remain8',total?100*left/total+'%':'0%');
 return left>0||editingDwell
}
function dwellControls(){
 $('dwellPause').title=running?'暂停倒计时':'继续倒计时';
 $('dwellPause').setAttribute('aria-label',$('dwellPause').title);
 $('dwellState').textContent=running?'板书阅读中':'阅读已暂停';
 $('dwellRing').innerHTML=ic(running?'pause':'play');
 $('dwellNext').textContent=loopStep?'再听一次':line===rows.length-1?'完成':'下一步';
 paintDwell()
}
function leaveDwell(){
 if(!dwell)return;
 const next=loopStep?line:line+1;
 cancelAnimationFrame(frame);clearDwell();running=false;
 if(next>=rows.length){finishLesson();return}
 if(!loopStep&&interceptStep(next))return;
 jumpTo(next,true)
}
$('dwellPause').onclick=togglePlay;
$('dwellSkip').onclick=leaveDwell;
