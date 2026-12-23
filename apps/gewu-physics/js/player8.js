// The controls are views of the existing media timeline. No independent playback timers.
let chapters8=[];
function buildChapters8(){
 const parts=parts5.length>1;
 chapters8=parts?parts5.map(([a,t],i)=>({r:a-1,t:'第'+(i+1)+'问',label:t})):steps.map(([t],i)=>({r:groupStart(i),t,label:t}));
 const current=$('chapters8');
 current.replaceChildren();
 for(const [idx,item] of chapters8.entries()){
  const {r,t,label}=item,start=timeline[r][0],end=timeline[chapters8[idx+1]?.r]?.[0]??length;
  const b=document.createElement('button');
  b.dataset.chapter8=r;
  b.title=clockText(start)+'　'+label;b.setAttribute('aria-label','转到 '+b.title);
  const name=document.createElement('span');name.textContent=t;
  const time=document.createElement('time');time.textContent=clockText(start);
  b.append(name,time);
  b.style.width=100*(end-start)/length+'%';
  b.onclick=()=>{if(running)haltPlay();until5=-1;startAt5(r)};
  current.append(b)
 }
 for(const [i,mark] of Array.from($('marks').children).entries())mark.classList.toggle('chapter',chapters8.some(c=>c.r===i+1));
}
function syncChapters8(){
 const at=chapters8.findLastIndex(c=>c.r<=line);
 for(const [i,b] of Array.from($('chapters8').children).entries()){
  b.classList.toggle('before8',i<at);
  b.classList.toggle('now8',i===at);
  b.setAttribute('aria-current',i===at?'step':'false')
 }
}
function playerState8(){
 lab.classList.toggle('noCaption8',!showCaption);
 lab.classList.toggle('manual8',held);
 $('cc').setAttribute('aria-label',showCaption?'隐藏讲解字幕':'显示讲解字幕');
 $('audio').setAttribute('aria-label',$('audio').title);
 $('cue').title='回听本段 · '+(rows[line]?.[1]||'');
}
function playerPrefs8(){
 const wasPlaying=running;
 if(wasPlaying)haltPlay();
 const select=(id,ref)=>'<select id="'+id+'" aria-label="'+ref.getAttribute('aria-label')+'">'+ref.innerHTML+'</select>';
 const bar=(name,id,min,max,step,val)=>'<label class="meter8"><span>'+name+'</span><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'Out"></output></label>';
 openDialog('播放与板书设置','<div id="settings8">'+
  '<div class="choices8"><label>书写模式'+select('boardStyle8',boardMode)+'</label><label>讲解倍速'+select('rate8',$('speed'))+'</label></div>'+
  bar('书写速度','inkRate8',.25,3,.05,writeRate.value)+
  '<div class="rangeHead8"><strong>板书停留</strong><div><button id="global8">通用设置</button><button id="local8">仅本步</button></div></div>'+
  bar('阅读时间','seconds8',0,30,.5,stepSeconds())+'<div id="info8"><span></span><button id="clearLocal8">恢复通用值</button></div>'+
  bar('阅读字号','scale8',.85,1.45,.05,scale)+
  '<div class="toggles8"><label><input id="mark8" type="checkbox">重点标注</label><label><input id="auto8" type="checkbox">板书跟随</label><label><input id="stop8" type="checkbox">手动继续</label><label><input id="caption8" type="checkbox">讲解字幕</label></div>'+
  '<div class="frames8"><button id="leftFrame8">后退一帧</button><button id="rehear8">重听本句</button><button id="repeat8">循环本步</button><button id="rightFrame8">前进一帧</button></div></div>',
  '<small>调整会即时生效，笔速和讲解倍速分别保存</small><button class="primary" id="ok8">完成</button>','learn5 preferences8');
 localVoice?.mount();
 const change=(id,fn)=>{$(id).onchange=()=>fn($(id).value,$(id).checked)};
 const mode=$('boardStyle8'),rate=$('rate8'),ink=$('inkRate8'),delay=$('seconds8'),font=$('scale8');
 mode.value=boardMode.value;rate.value=$('speed').value;
 let local=customDwell!==null;
 function sync(){
  press($('global8'),!local);press($('local8'),local);
  delay.value=local?stepSeconds():defaultDwell;
  $('inkRate8Out').textContent=ink.value+'×';$('seconds8Out').textContent=delay.value+' 秒';
  $('scale8Out').textContent=Math.round(+font.value*100)+'%';ink.disabled=mode.value!=='quick';
  $('clearLocal8').hidden=customDwell===null;
  $('info8').querySelector('span').textContent=hold?'已启用手动继续，定时停留暂不生效。':customDwell!==null?'本步单独停留 '+stepSeconds()+' 秒，通用 '+defaultDwell+' 秒。':'停留期间，语音、板书和实验同时暂停。';
  $('mark8').checked=lit8;$('auto8').checked=getPref('follow8',true);$('stop8').checked=hold;$('caption8').checked=showCaption;
  press($('repeat8'),loopStep)
 }
 change('boardStyle8',v=>{boardMode.value=v;boardMode.onchange();sync()});
 change('rate8',v=>{$('speed').value=v;$('speed').onchange();sync()});
 ink.oninput=()=>{writeRate.value=ink.value;saveWriteRate();sync()};
 font.oninput=()=>{scale=+font.value;if(!teacherState5)setPref('font',scale);classZoom5();sync()};
 $('global8').onclick=()=>{local=false;sync()};
 $('local8').onclick=()=>{local=true;sync()};
 $('clearLocal8').onclick=()=>{localDwell=true;saveDwell(null);localDwell=local=false;sync()};
 delay.oninput=()=>{localDwell=local;saveDwell(+delay.value);sync()};
 change('mark8',(_,on)=>{lit8=on;setPref('emphasis8',on);window.chalkEmphasis8?.(on);emphasize8();render()});
 change('auto8',(_,on)=>{setPref('follow8',on);window.chalkFollow8?.(on)});
 change('stop8',(_,on)=>{if(hold!==on)$('hold').click();sync()});
 change('caption8',(_,on)=>{if(showCaption!==on)$('cc').click();sync()});
 $('repeat8').onclick=()=>{$('repeat').click();sync()};
 $('leftFrame8').onclick=()=>{popup.close();singleFrame(-1)};
 $('rightFrame8').onclick=()=>{popup.close();singleFrame(1)};
 $('rehear8').onclick=()=>{popup.close();replay()};
 $('ok8').onclick=()=>{popup.close();if(wasPlaying&&!held&&secs<length)startPlay()};
 sync()
}
$('playerPref8').onclick=$('gear8').onclick=playerPrefs8;
$('minus').title='后退一帧 · Shift + ←';$('plus').title='前进一帧 · Shift + →';
$('boardBar').addEventListener('dblclick',e=>{if(!e.target.closest('button,select,label'))expandBoard()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!lab.hidden&&running){haltPlay();note('已暂停，点击播放继续')}
});
