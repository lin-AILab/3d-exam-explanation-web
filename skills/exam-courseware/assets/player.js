/* Muted and audible recordings share the media clock. Only steps without a
   playable recording use elapsed time to advance the board and subtitles. */
(() => {
  'use strict';
  const {course,esc,fmt,read,save,record,mark,remember,modal,hideModal,zoom,notify}=window.App;
  const $=id=>document.getElementById(id), room=$('lesson');
  const limit=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const pref={};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const speeds=[0.5,0.75,1,1.25,1.5,1.75,2];
  const validSeconds=x=>Number.isFinite(x)&&x>=0&&x<=30;
  function loadPreferences(){
    const p=read('player',{});
    Object.assign(pref,{
      speed:speeds.includes(p.speed)?p.speed:1,
      pen:Number.isFinite(p.pen)?limit(p.pen,.25,3):1,
      dwell:validSeconds(p.dwell)?p.dwell:5,
      font:Number.isFinite(p.font)?limit(p.font,.85,1.5):1,
      manual:p.manual===true,caption:p.caption!==false,brief:p.brief===true,
      voice:p.voice==='mute'?'mute':'record',
      mode:['instant','all'].includes(p.mode)?p.mode:'ink'
    })
  }
  const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  const number=i=>String(i+1).padStart(2,'0');
  const setText=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
  const pressed=(id,value)=>{
    $(id).classList.toggle('on',value);
    $(id).setAttribute('aria-pressed',String(value))
  };
  let s=null,frame=0,last=0,lateClick=0,swipe=null,scrubPlay=false;
  const row=()=>s.q.steps[s.si];
  const duration=()=>s.lengths[s.si];
  const total=()=>s.lengths.reduce((a,b)=>a+b,0);
  const before=()=>s.lengths.slice(0,s.si).reduce((a,b)=>a+b,0);
  const localKey=()=>'dwell:'+JSON.stringify([s.paper.year,s.q.id,s.si]);
  const dwell=()=>s.local??pref.dwell;
  const manual=()=>s.teacher||pref.manual;
  const durationOf=step=>step.seconds||Math.max(3,Array.from(step.say).length/4.3);
  const shortTitle=(i)=>[s.q.steps[i].part,s.q.steps[i].title].filter(Boolean).join(' · ');
  function button(id,text,title=text){
    return '<button id="l'+id+'" title="'+esc(title)+'">'+esc(text)+'</button>'
  }
  room.innerHTML=`
    <header class="ltop">
      <div class="lcrumb">${button('Back','‹ 试卷','返回试卷')}<span id="lWhere"></span></div>
      <strong class="ltitle" id="lTitle"></strong>
      <div class="lactions">
        ${button('Star','☆ 收藏')}${button('Mark','掌握')}${button('Note','笔记')}
        ${button('Teach','教师模式')}${button('Focus','专注')}${button('Settings','设置','播放与板书设置')}
      </div>
    </header>
    <div class="lwork">
      <section class="llab">
        <div class="lbar"><b id="lActivity">互动探究</b>${button('Follow','跟随讲解')}${button('BigLab','放大','放大互动区')}</div>
        <div id="lWidget"></div>
      </section>
      <aside class="lright">
        <div class="ltopic"><b class="lnum" id="lNum"></b><div><h2 id="lName"></h2><small id="lInfo"></small></div></div>
        <section class="lquestion">
          <div class="lbar">${button('Orig','原题')}${button('Brief','要点')}${button('Enlarge','放大原题')}${button('Fold','收起')}</div>
          <div id="lText" tabindex="0"></div>
        </section>
        <section class="lboard">
          <div class="lbar"><b>解题板书</b><span id="lCount"></span>${button('Map','步骤')}${button('All','讲稿')}${button('BigBoard','放大','放大板书')}</div>
          <div id="lChalk" tabindex="0"></div>
          ${button('Answer','核对答案')}
        </section>
      </aside>
    </div>
    <footer class="lplayer">
      <div class="lcaption">${button('Cue','','重听本段')}<span id="lSay"></span></div>
      <div id="lChapters" aria-label="讲解步骤"></div>
      <input type="range" id="lSeek" min="0" max="10000" step="1" value="0" aria-label="讲解进度">
      <div class="ltransport">
        ${button('Rewind','重讲')}${button('Prev','上一步')}${button('Play','播放')}${button('Next','下一步')}
        <span id="lTime"></span>${button('Wait','','跳过停留，继续讲解')}
        <select id="lSpeed" title="讲解倍速" aria-label="讲解倍速">
          ${speeds.map(v=>'<option value="'+v+'">'+v+'×</option>').join('')}
        </select>
        ${button('Voice','声音')}${button('Prefs','设置','播放与板书设置')}
        ${button('PrevQ','上一题')}${button('NextQ','下一题')}
      </div>
    </footer>`;

  function questionHTML(brief=false){
    const q=s.q;
    if(brief)return '<div class="lstem">'+fmt(q.summary)+'</div>';
    const choices=q.options?.map(t=>'<li>'+fmt(t)+'</li>').join('');
    return '<div class="lstem">'+fmt(q.stem)+'</div>'+
      (q.image?'<img class="limage" src="'+esc(q.image)+'" alt="原题图示，点击放大">':'')+
      (choices?'<ol class="loptions" type="A">'+choices+'</ol>':'')
  }
  function updateQuestion(){
    $('lText').innerHTML=questionHTML(pref.brief);
    $('lText').scrollTop=0;
    pressed('lBrief',pref.brief);pressed('lOrig',!pref.brief)
  }
  function readQuestion(brief){
    pause();
    const box=modal(brief?'题目要点':s.q.title,questionHTML(brief));
    const image=box.querySelector('.limage');
    if(image)image.onclick=()=>{hideModal();zoom(s.q.image)}
  }
  function updateRecord(){
    const rec=record(s.pi,s.qi);
    pressed('lStar',!!rec.star);pressed('lMark',!!rec.done);
    $('lStar').classList.toggle('lit',!!rec.star);
    setText('lStar',rec.star?'★ 已收藏':'☆ 收藏');
    setText('lMark',rec.done?'已掌握':'掌握')
  }
  function captions(text){
    // Prefer a complete phrase. Keep punctuation and numbers intact.
    const parts=text.match(/[^，。！？；\n!?]+[，。！？；\n!?]*|[，。！？；\n!?]+/gu)||[text];
    const rows=[];
    for(const part of parts){
      const chars=Array.from(part);
      while(chars.length){
        const n=chars.length>34?26:chars.length;
        const words=chars.splice(0,n).join('');
        if(rows.length&&words.length+rows.at(-1).length<=29)rows[rows.length-1]+=words;
        else rows.push(words)
      }
    }
    let end=0;
    return rows.map(words=>({words,end:(end+=words.length)/text.length}))
  }

  // Reserve each line's final height. MathML and marked-up symbols are drawn
  // atomically so fractions and exponents never flash in an invalid state.
  function strokes(el){
    const units=[];
    for(const n of Array.from(el.childNodes)){
      if(n.nodeType===Node.TEXT_NODE){
        const fragment=document.createDocumentFragment();
        for(const char of Array.from(n.data)){
          if(/\s/.test(char)){fragment.append(char);continue}
          const span=document.createElement('span');
          span.textContent=char;units.push(span);fragment.append(span)
        }
        n.replaceWith(fragment)
      }else if(n.nodeType===Node.ELEMENT_NODE)units.push(n)
    }
    return units
  }
  function showInk(fraction){
    const b=s.blocks[s.si],count=Math.floor(fraction*b.units.length);
    for(let i=Math.min(b.shown,count);i<Math.max(b.shown,count);i++){
      b.units[i].style.visibility=i<count?'':'hidden'
    }
    b.shown=count;s.ink=fraction;
    b.formula.style.visibility=fraction>=1?'':'hidden'
  }
  function scrollBoard(){
    if(!s||s.detached)return;
    const box=$('lChalk'),active=s.blocks[s.si].el;
    const a=active.getBoundingClientRect(),b=box.getBoundingClientRect();
    if(!b.height)return;
    if(a.height>b.height-10){
      const offset=s.ink<1?Math.max(0,a.height*s.ink-b.height*.78):a.height-b.height+10;
      box.scrollTop+=a.top-b.top+offset-5
    }else if(a.bottom>b.bottom-5||a.top<b.top+5)box.scrollTop+=a.bottom-b.bottom+7
  }
  function showBoard(){
    s.blocks.forEach((block,i)=>{
      const on=i===s.si;
      block.el.hidden=i>s.si&&pref.mode!=='all'&&!room.classList.contains('wide-board');
      block.el.classList.toggle('on',on);
      block.el.setAttribute('aria-current',on?'step':'false');
      const chapter=$('lChapters').children[i];
      chapter.classList.toggle('on',on);chapter.setAttribute('aria-current',on?'step':'false');
      if(!on&&block.shown!==block.units.length){
        block.units.forEach(el=>el.style.visibility='');
        block.formula.style.visibility='';block.shown=block.units.length
      }
    });
    const rail=$('lChapters'),active=rail.children[s.si];
    const a=active.getBoundingClientRect(),b=rail.getBoundingClientRect();
    if(a.left<b.left||a.right>b.right)rail.scrollLeft+=a.left-b.left-6;
    setText('lCue',number(s.si)+'  '+shortTitle(s.si));
    setText('lCount',number(s.si)+' / '+String(s.blocks.length).padStart(2,'0'));
    showInk(pref.mode!=='ink'||reduced.matches?1:s.ink);
    scrollBoard()
  }
  function controls(){
    if(!s)return;
    room.classList.toggle('teacher',s.teacher);
    room.classList.toggle('reading',s.dwelling);
    room.classList.toggle('exploring',s.exploring);
    room.style.setProperty('--lfont',String(s.teacher?Math.max(pref.font,1.24):pref.font));
    pressed('lTeach',s.teacher);
    setText('lTeach',s.teacher?'退出教师':'教师模式');
    $('lSpeed').value=String(pref.speed);
    $('lFollow').hidden=!s.exploring;
    $('lWait').hidden=!s.dwelling;
    $('lPrev').disabled=s.si===0;
    $('lNext').disabled=s.si===s.blocks.length-1;
    $('lPrevQ').disabled=s.qi===0;
    $('lNextQ').disabled=s.qi===s.paper.questions.length-1;
    setText('lPlay',s.playing?'暂停':s.finished?'重播':s.dwelling?'继续':'播放');
    const muted=pref.voice==='mute';
    setText('lVoice',!s.audio?'字幕':muted?'静音':'录音');
    $('lVoice').disabled=!s.audio;
    $('lVoice').title=!s.audio?'本步使用字幕讲解':muted?'开启录音':'静音';
    room.querySelector('.lcaption').hidden=!!s.audio&&!pref.caption;
    $('lSeek').setAttribute('aria-valuetext',shortTitle(s.si));
    if(s.dwelling)countdown()
  }
  function paint(force=false){
    if(!s.exploring)s.widget.sync(s.si,s.progress,force);
    const t=before()+s.progress*duration(),len=total();
    $('lSeek').value=Math.round(10000*t/len);
    $('lSeek').style.setProperty('--progress',100*t/len+'%');
    setText('lTime',clock(t)+' / '+clock(len));
    const cap=s.blocks[s.si].caps;
    setText('lSay',(cap.find(x=>s.progress<x.end)||cap.at(-1)).words.trim())
  }
  function countdown(){
    const next=s.si+1===s.blocks.length?'完成':'继续';
    setText('lWait',manual()?'手动 · '+next:Math.max(0,dwell()-s.elapsed).toFixed(1)+'秒 · '+next)
  }

  // Media ownership is per step. Stale callbacks cannot resume a different
  // question, an abandoned seek or a paused reading interval.
  function pause(){
    if(!s)return;
    cancelAnimationFrame(frame);s.playing=false;
    s.audio?.pause();controls()
  }
  function releaseMedia(){
    const a=s.audio;
    if(!a)return;
    s.audio=null;a.onloadedmetadata=a.onerror=null;
    a.pause();a.removeAttribute('src');a.load()
  }
  function useCaptions(a){
    if(s?.audio!==a)return;
    releaseMedia();last=performance.now();controls();
    notify('本步录音无法播放，已切换为字幕讲解')
  }
  function loadAudio(){
    const a=s.audio=new Audio();
    a.preload='auto';
    a.onloadedmetadata=()=>{
      if(s?.audio!==a)return;
      if(!Number.isFinite(a.duration)||a.duration<=0){useCaptions(a);return}
      s.lengths[s.si]=a.duration;
      if(s.progress)a.currentTime=a.duration*s.progress;
      paint()
    };
    a.onerror=()=>useCaptions(a);
    a.src=row().audio
  }
  function play(){
    if(!s||s.playing)return;
    if(s.finished){jump(0,true);return}
    if(s.exploring){s.exploring=false;paint(true)}
    if(s.dwelling&&manual()){advance();return}
    s.playing=true;last=performance.now();
    if(!s.dwelling&&s.audio){
      const a=s.audio;
      s.lastAudio=last;
      a.muted=pref.voice==='mute';a.playbackRate=pref.speed;
      if(a.readyState>=1&&Number.isFinite(a.duration))a.currentTime=s.progress*a.duration;
      const request=s.request=a.play();
      request?.catch(()=>{
        if(s?.audio===a&&s.request===request&&s.playing&&!s.dwelling)useCaptions(a)
      })
    }
    controls();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
  }
  function advance(){
    const next=s.si+1;
    if(next<s.blocks.length){jump(next,true);return}
    pause();s.finished=true;s.dwelling=false;controls();notify('本题讲解完成，可以核对答案或复听步骤')
  }
  function tick(now){
    if(!s?.playing)return;
    const dt=Math.max(0,(now-last)/1000);last=now;
    if(s.dwelling){
      s.elapsed+=dt;
      if(s.elapsed>=dwell()){advance();return}
      countdown()
    }else{
      const prev=s.progress;
      let p=prev;
      if(s.audio){
        const a=s.audio;
        if(a.ended)p=1;
        else if(a.readyState>=1&&!a.seeking&&a.duration>0)p=Math.min(0.99999,a.currentTime/a.duration)
        if(p>prev)s.lastAudio=now;
        else if(now-s.lastAudio>6000)useCaptions(a)
      }else p+=dt*pref.speed/duration();
      s.progress=limit(Math.max(prev,p));
      if(s.ink<1){
        const n=Math.max(1,s.blocks[s.si].units.length),change=s.progress-prev;
        const preferred=change*duration()/pref.speed*16*pref.pen/n;
        // Finish ink strictly inside the current narration, even after a speed change.
        const needed=(1-s.ink)*change/Math.max(0.00001,0.84-prev);
        showInk(s.progress>=0.84?1:limit(s.ink+Math.max(preferred,needed)));
        if(change>0)scrollBoard()
      }
      paint();
      if(s.progress>=1){
        s.audio?.pause();s.dwelling=true;s.elapsed=0;
        if(manual())s.playing=false;
        controls();scrollBoard()
      }
    }
    if(s.playing)frame=requestAnimationFrame(tick)
  }
  function jump(index,resume=true,position=0){
    if(!s||index<0||index>=s.blocks.length)return;
    pause();releaseMedia();clearTimeout(lateClick);
    Object.assign(s,{si:index,progress:limit(position),ink:limit(position/0.84),elapsed:0,
      dwelling:false,exploring:false,finished:false,detached:false});
    const override=read(localKey(),null);
    s.local=validSeconds(override)?override:null;
    if(!resume&&!position)s.ink=1;
    if(row().audio&&typeof Audio==='function')loadAudio();
    remember(s.pi,s.qi,index);controls();showBoard();paint(true);
    if(resume)play()
  }
  function toggle(){
    if(s.playing)pause();else play()
  }
  function close(){
    if(!s)return;
    pause();releaseMedia();s.widget.destroy();
    clearTimeout(lateClick);scrubPlay=false;swipe=null;
    $('lWidget').replaceChildren();room.classList.remove('teacher','focus','wide-board','wide-lab','folded','exploring','reading');room.hidden=true;s=null
  }
  function open(pi,qi,stepIndex=0){
    const paper=course.papers[pi],q=paper?.questions[qi];
    if(!q?.steps?.length)return;
    const teacher=s?.teacher||false;
    close();loadPreferences();$('home').hidden=true;room.hidden=false;
    s={pi,qi,paper,q,si:0,teacher,playing:false,blocks:[],lengths:q.steps.map(durationOf)};
    setText('lWhere',paper.year+' · 第 '+q.id+' 题');setText('lTitle',course.title);
    setText('lActivity',q.activity.title||'互动探究');
    $('lActivity').title=$('lActivity').textContent;
    setText('lNum',String(q.id).padStart(2,'0'));setText('lName',q.title);
    setText('lInfo',[q.kind,q.topic,q.score!=null?q.score+' 分':''].filter(Boolean).join(' · '));
    updateQuestion();updateRecord();
    $('lChapters').innerHTML=q.steps.map((r,i)=>'<button data-at="'+i+'" title="'+esc(shortTitle(i))+'">'+number(i)+' '+esc(r.title)+'</button>').join('');
    $('lChalk').innerHTML=q.steps.map((r,i)=>'<button class="lstep" data-at="'+i+'" title="点按回听，双击放大">'+
      '<b>'+number(i)+'　'+esc(shortTitle(i))+'</b><span class="lwords">'+fmt(r.board)+'</span>'+
      '<span class="lformula">'+(r.formula?fmt(r.formula):'')+'</span></button>').join('');
    s.blocks=[...$('lChalk').children].map((el,i)=>{
      const units=strokes(el.querySelector('.lwords'));
      return {el,units,shown:units.length,formula:el.querySelector('.lformula'),caps:captions(q.steps[i].say)}
    });
    setText('lBigBoard','放大');setText('lBigLab','放大');setText('lFocus','专注');setText('lFold','收起');
    $('lChalk').scrollTop=0;
    const session=s;
    s.widget=window.Widgets.create($('lWidget'),q,{
      onGrade:passed=>{if(session===s){mark(pi,qi,{wrong:!passed});updateRecord()}},
      onExplore:()=>{if(session===s){pause();s.exploring=true;controls()}}
    });
    jump(limit(Math.trunc(stepIndex)||0,0,s.blocks.length-1))
  }

  function persist(){
    save('player',pref);
    if(!s)return;
    if(s.dwelling&&manual())s.playing=false;
    controls()
  }
  function notes(){
    pause();
    const {pi,qi}=s;
    const rec=record(pi,qi);
    modal('课堂笔记 · '+s.q.title,
      '<div class="lprefs"><textarea id="lMemo" rows="7" placeholder="写下思路、疑问或易错点，自动保存" aria-label="本题笔记"></textarea>'+
      '<div class="ltoggle">'+button('Review','加入错题本')+button('MemoStar','收藏本题')+button('MemoDone','标记掌握')+'</div></div>');
    $('lMemo').value=rec.note||'';
    $('lMemo').oninput=e=>mark(pi,qi,{note:e.target.value});
    for(const [id,key] of [['lReview','wrong'],['lMemoStar','star'],['lMemoDone','done']]){
      pressed(id,!!rec[key]);
      $(id).onclick=()=>{
        const on=!record(pi,qi)[key];mark(pi,qi,{[key]:on});pressed(id,on);updateRecord()
      }
    }
  }
  function outline(full){
    pause();
    const box=modal(full?'完整讲稿 · 点击回听':'分问与步骤',
      '<div class="loutline">'+s.q.steps.map((r,i)=>'<button class="'+(i===s.si?'on':'')+'" data-at="'+i+'"><b>'+
        number(i)+'　'+esc(shortTitle(i))+'</b><span>'+fmt(full?r.say:r.board)+'</span>'+
        (r.formula?'<span class="lformula">'+fmt(r.formula)+'</span>':'')+'</button>').join('')+'</div>');
    box.querySelector('.loutline').onclick=e=>{
      const b=e.target.closest('[data-at]');if(!b)return;
      hideModal();jump(+b.dataset.at)
    };
    box.querySelector('.on')?.scrollIntoView({block:'nearest'})
  }
  function options(){
    const session=s,resume=s.playing;
    pause();
    let local=s.local!==null;
    function select(id,title,values){
      return '<label><span>'+title+'</span><select id="l'+id+'">'+
        values.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>'
    }
    function range(id,title,min,max,step){
      return '<label><span>'+title+'</span><input id="l'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" type="range">'+
        '<output id="l'+id+'Out"></output></label>'
    }
    modal('播放与板书设置','<div class="lprefs">'+
      select('Mode','板书方式',[['ink','逐字书写'],['instant','整步即显'],['all','展开整题']])+
      select('Rate','讲解倍速',speeds.map(v=>[v,v+'×']))+
      '<div class="ltoggle">'+button('Sound','录音静音')+button('CC','录音字幕')+'</div>'+
      '<small>没有录音或录音无法播放时，本步会自动显示字幕。</small>'+
      range('Pen','书写速度',0.25,3,0.05)+
      '<small>笔速独立保存，时间不足时会在本步内加快。</small>'+
      '<div class="ltoggle">'+button('General','通用停留')+button('Local','仅本步')+button('Clear','恢复通用值')+'</div>'+
      range('Delay','写完后停留',0,30,0.5)+'<small id="lHint"></small>'+
      range('Size','阅读字号',0.85,1.5,0.05)+
      '<div class="ltoggle">'+button('Hold','手动继续')+button('Teacher','教师模式')+'</div>'+
      button('Done','完成')+'</div>',()=>{
        if(session===s&&resume&&!(s.dwelling&&manual())&&!document.hidden)play()
      });
    function update(){
      $('lMode').value=pref.mode;$('lRate').value=String(pref.speed);
      pressed('lSound',pref.voice==='mute');
      $('lPen').value=pref.pen;$('lPen').disabled=pref.mode!=='ink';
      setText('lPenOut',pref.pen+'×');
      $('lSize').value=pref.font;setText('lSizeOut',Math.round(pref.font*100)+'%');
      $('lDelay').value=local?dwell():pref.dwell;
      setText('lDelayOut',$('lDelay').value+' 秒');
      $('lClear').hidden=s.local===null;
      pressed('lGeneral',!local);pressed('lLocal',local);pressed('lCC',pref.caption);
      pressed('lHold',pref.manual);pressed('lTeacher',s.teacher);$('lHold').disabled=s.teacher;
      setText('lHint',manual()?'手动继续已启用，定时停留暂不生效。':
        s.local===null?'停留期间，讲解、板书和探究画面一同暂停。':'本步已单独设置 '+dwell()+' 秒，通用停留 '+pref.dwell+' 秒。')
    }
    $('lMode').onchange=e=>{pref.mode=e.target.value;persist();showBoard();update()};
    $('lRate').onchange=e=>{pref.speed=+e.target.value;persist()};
    $('lSound').onclick=()=>{voice();update()};
    $('lPen').oninput=e=>{pref.pen=+e.target.value;persist();update()};
    $('lSize').oninput=e=>{pref.font=+e.target.value;persist();update();scrollBoard()};
    $('lLocal').onclick=()=>{local=true;update()};
    $('lGeneral').onclick=()=>{local=false;update()};
    $('lClear').onclick=()=>{s.local=null;save(localKey(),null);local=false;persist();update()};
    $('lDelay').oninput=e=>{
      if(local){s.local=+e.target.value;save(localKey(),s.local)}
      else pref.dwell=+e.target.value;
      persist();update()
    };
    $('lHold').onclick=()=>{pref.manual=!pref.manual;persist();update()};
    $('lCC').onclick=()=>{pref.caption=!pref.caption;persist();update()};
    $('lTeacher').onclick=()=>{teacher();update()};
    $('lDone').onclick=hideModal;update()
  }
  function teacher(){
    s.teacher=!s.teacher;
    if(s.teacher&&s.dwelling)pause();
    controls();scrollBoard()
  }
  function expand(board){
    room.classList.remove(board?'wide-lab':'wide-board');
    room.classList.toggle(board?'wide-board':'wide-lab');
    setText('lBigBoard',room.classList.contains('wide-board')?'还原':'放大');
    setText('lBigLab',room.classList.contains('wide-lab')?'还原':'放大');
    s.detached=false;showBoard();
    if(!s.exploring)paint()
  }
  function focus(){
    const on=room.classList.toggle('focus');
    setText('lFocus',on?'退出专注':'专注');scrollBoard()
  }
  function seek(){
    let t=total()*Number($('lSeek').value)/10000,i=0;
    while(i<s.lengths.length-1&&t>=s.lengths[i])t-=s.lengths[i++];
    jump(i,false,Math.min(t/s.lengths[i],0.999))
  }
  function voice(){
    pref.voice=pref.voice==='mute'?'record':'mute';
    if(s.audio)s.audio.muted=pref.voice==='mute';
    persist()
  }
  function flipQuestion(d){
    if(s.paper.questions[s.qi+d])open(s.pi,s.qi+d)
  }
  function move(d){jump(s.si+d,s.playing||s.dwelling)}
  function back(){
    pause();window.Desk.back(s.pi,s.qi)
  }
  function chooseText(brief){
    if(room.classList.contains('folded'))$('lFold').click();
    if(!$('lText').clientHeight){readQuestion(brief);return}
    pref.brief=brief;persist();updateQuestion()
  }
  const actions={
    Back:back,Play:toggle,Rewind:()=>jump(0),Cue:()=>jump(s.si),
    Prev:()=>move(-1),Next:()=>move(1),
    Wait:advance,PrevQ:()=>flipQuestion(-1),NextQ:()=>flipQuestion(1),
    Teach:teacher,Focus:focus,Settings:options,Prefs:options,Voice:voice,
    Note:notes,All:()=>outline(true),Map:()=>outline(false),
    Star:()=>{mark(s.pi,s.qi,{star:!record(s.pi,s.qi).star});updateRecord()},
    Mark:()=>{mark(s.pi,s.qi,{done:!record(s.pi,s.qi).done});updateRecord()},
    Orig:()=>chooseText(false),Brief:()=>chooseText(true),Enlarge:()=>readQuestion(false),
    Fold:()=>{setText('lFold',room.classList.toggle('folded')?'展开':'收起');scrollBoard()},
    BigLab:()=>expand(false),BigBoard:()=>expand(true),Follow:play,
    Answer:()=>{pause();modal('参考答案','<div class="lstem">'+fmt(s.q.answer)+'</div>')}
  };
  for(const [id,handler] of Object.entries(actions))$('l'+id).onclick=handler;
  $('lChapters').onclick=e=>{
    const b=e.target.closest('[data-at]');if(b)jump(+b.dataset.at)
  };
  $('lText').onclick=e=>{if(e.target.matches('.limage')){pause();zoom(s.q.image)}};
  $('lSpeed').onchange=e=>{
    const resume=s.playing,rate=+e.target.value;pause();pref.speed=rate;persist();if(resume)play()
  };
  $('lSeek').onpointerdown=e=>{
    scrubPlay=s.playing;pause();$('lSeek').setPointerCapture(e.pointerId)
  };
  $('lSeek').oninput=()=>{const resume=s.playing;seek();if(resume)play()};
  $('lSeek').onlostpointercapture=()=>{if(s&&scrubPlay)play();scrubPlay=false};
  $('lWidget').addEventListener('dblclick',e=>{
    if(s&&!e.target.closest('input,button,textarea,label,select,a'))expand(false)
  });
  const chalk=$('lChalk');
  chalk.onclick=e=>{
    const b=e.target.closest('[data-at]');if(!b||!s)return;
    clearTimeout(lateClick);
    if(!e.detail){jump(+b.dataset.at);return}
    lateClick=setTimeout(()=>{if(s&&room.contains(b)&&!$('modal').open)jump(+b.dataset.at)},260)
  };
  chalk.ondblclick=()=>{clearTimeout(lateClick);expand(true)};
  chalk.onwheel=()=>{if(s)s.detached=true};
  chalk.addEventListener('touchstart',e=>{
    swipe=e.touches.length===1?e.touches[0]:null
  },{passive:true});
  chalk.addEventListener('touchend',e=>{
    if(!s||!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>52&&Math.abs(dx)>1.6*Math.abs(dy))move(dx<0?1:-1);
    else if(Math.abs(dy)>12)s.detached=true
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  window.addEventListener('resize',scrollBoard);
  if(window.ResizeObserver)new ResizeObserver(scrollBoard).observe(chalk);
  document.addEventListener('keydown',e=>{
    if(!s||room.hidden||$('modal').open||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.target.matches('input,select,textarea,[contenteditable]'))return;
    if(e.key==='Escape'){
      if(room.classList.contains('wide-board'))expand(true);
      else if(room.classList.contains('wide-lab'))expand(false);
      else if(room.classList.contains('focus'))focus();
      else back()
    }else if(e.code==='Space'&&!e.target.closest('button:focus-visible'))toggle();
    else if(e.key==='ArrowLeft'||e.key==='PageUp')move(-1);
    else if(e.key==='ArrowRight'||e.key==='PageDown')move(1);
    else return;
    e.preventDefault()
  });
  window.Lesson={open,close,state:()=>s&&({
    pi:s.pi,qi:s.qi,si:s.si,progress:s.progress,playing:s.playing,dwelling:s.dwelling,ink:s.ink
  })};
})();
