/* Book, study index, and timed practice. All course strings are treated as data. */
(() => {
  'use strict';
  let A, course, root, papers, esc, fmt;
  let pi = 0, first = 0, one = false, start = null, swipeUntil = 0;
  const slim = matchMedia('(max-width:760px), (max-aspect-ratio:10/9), (max-height:490px)');
  const spread = () => one || slim.matches ? 1 : 2;
  const iconPaths = {
    book: '<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/><path d="M6 9l2 .6M6 13l2 .6m8-4 2-.6m-2 4.6 2-.6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    arrow: '<path d="m9 5 7 7-7 7"/>',
    clock: '<circle cx="12" cy="13" r="8.5"/><path d="M9 2h6m4 4 1.5-1.5M12 8v5l3 2"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M7 10.5h7m-3.5-3.5v7"/>',
    link: '<path d="M9 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-4m-8-2L21 3m-7 0h7v7"/>',
    star: '<path d="m12 2 3.2 6.45 7.1 1.03-5.14 5.02 1.22 7.05L12 18.2l-6.38 3.35 1.22-7.05-5.14-5.02 7.1-1.03Z"/>',
    page: '<path d="M5 3h14v18H5Zm4 5h6m-6 4h6m-6 4h4"/>',
    save: '<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>',
    play: '<path fill="currentColor" d="m7 4 12 8-12 8Z"/>',
    history: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v6l3 2"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    cross: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
    pen: '<path d="m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4"/>',
    full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>'
  };
  const icon = key => '<svg class="hp-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">'+iconPaths[key]+'</svg>';
  const btn = (attr, text, cls='') => '<button type="button" class="hp-btn '+cls+'" '+attr+'>'+text+'</button>';
  const tip = t => ' title="'+esc(t)+'" aria-label="'+esc(t)+'"';
  const pts = q => Number.isFinite(q.score) && q.score > 0 ? q.score : null;
  const meta = q => esc([q.kind, pts(q) ? q.score+' 分' : ''].filter(Boolean).join(' · '));
  const get = (i,j) => papers[i]?.questions[j];
  const seq = i => String(i+1).padStart(2,'0');
  const clue = q => esc(q.topic || q.kind || '逐题精讲');
  const totalText = p => ['共 '+p.questions.length+' 题',pts(p) ? '满分 '+p.score+' 分':'',p.minutes?'考试时间 '+p.minutes+' 分钟':''].filter(Boolean).join('　');
  const star = (i,j) => {
    const on=!!A.record(i,j).star;
    return btn('data-star="'+i+'.'+j+'" aria-pressed="'+on+'"'+tip(on?'取消收藏':'收藏本题'), icon('star'),'hp-star');
  };
  function open(i,j,s=0) {
    if (!get(i,j)) return;
    A.hideModal();
    window.Lesson.open(i,j,Math.max(0,Math.min(get(i,j).steps.length-1,Number.isInteger(s)?s:0)));
  }
  function stem(q, options=true) {
    const img=q.image ? btn('data-img'+tip('放大题图'),'<img alt="题目配图" src="'+esc(q.image)+'">','hp-image') : '';
    const opts=options && q.options?.length ? '<ol class="hp-options" type="A">'+q.options.map(t=>'<li>'+fmt(t)+'</li>').join('')+'</ol>' : '';
    return '<div class="hp-stem">'+fmt(q.stem)+'</div>'+img+opts;
  }
  function sourceLinks(p) {
    return (p.sources||[]).map(s=>{
      let href='';
      try { const u=new URL(s.url); if (['https:','http:'].includes(u.protocol)) href=u.href } catch {}
      return href?'<a href="'+esc(href)+'" rel="noopener noreferrer" target="_blank">'+esc(s.title)+icon('link')+'</a>':'<span>'+esc(s.title)+'</span>';
    }).join('');
  }
  function sources() {
    const box=A.modal('试卷收录与来源','<div class="hp-sources">'+(course.notice?'<p class="hp-notice">'+esc(course.notice)+'</p>':'')+papers.map((p,i)=>'<section><h3>'+esc(p.title)+'</h3><small>'+p.year+' 年 · '+p.questions.length+' 题</small>'+(p.notice?'<p>'+esc(p.notice)+'</p>':'')+'<div>'+sourceLinks(p)+'</div>'+btn('data-jump="'+i+'"','查看本卷','hp-lite')+'</section>').join('')+'</div>');
    box.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{A.hideModal();pi=+b.dataset.jump;first=0;render()});
  }
  function enlarge(i,j) {
    const q=get(i,j);
    const box=A.modal(papers[i].year+' 年 · 第 '+q.id+' 题','<article class="hp-reader"><h3>'+esc(q.title)+'</h3><p>'+meta(q)+'</p>'+stem(q)+'<footer>'+star(i,j)+btn('data-begin',icon('play')+'进入互动精讲','hp-main')+'</footer></article>');
    box.querySelector('[data-begin]').onclick=()=>open(i,j);
    const b=box.querySelector('[data-star]');
    b.onclick=()=>{toggleStar(b);render();enlarge(i,j)};
    const img=box.querySelector('[data-img]');
    if (img) img.onclick=()=>img.classList.toggle('large');
  }
  function toggleStar(b) {
    const [i,j]=b.dataset.star.split('.').map(Number);
    A.mark(i,j,{star:!A.record(i,j).star});
  }
  const sky='<svg class="hp-sky" viewBox="0 0 1400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="hp-glow"><stop stop-color="#ffdf81" stop-opacity=".95"/><stop offset="1" stop-color="#ffcb76" stop-opacity="0"/></radialGradient></defs>'+
    '<g fill="none" stroke="#dcc3ff" stroke-width=".85" stroke-opacity=".14"><ellipse cx="74" cy="182" rx="255" ry="82" transform="rotate(32 74 182)"/><ellipse cx="74" cy="182" rx="255" ry="82" transform="rotate(-30 74 182)"/><ellipse cx="1324" cy="548" rx="246" ry="98" transform="rotate(-48 1324 548)"/><ellipse cx="1324" cy="548" rx="278" ry="146" transform="rotate(-48 1324 548)"/>'+
    Array.from({length:14},(_,k)=>'<path d="M-60 '+(697+k*11)+' Q170 '+(539+k*9)+' 380 '+(667+k*8)+' T900 '+(693+k*10)+' Q1140 '+(600+k*14)+' 1480 '+(842-k*3)+'"/>').join('')+'</g>'+
    [[74,182,18],[158,139,8],[51,339,6],[1288,402,9],[1324,548,15],[1207,760,10]].map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#hp-glow)"/><circle cx="'+x+'" cy="'+y+'" r="'+r/5+'" fill="#ffe6ab"/>').join('')+'</svg>';
  function cover(p) {
    return '<div class="hp-seal" aria-hidden="true"><span>密封线内不要答题</span><i>学校</i><i>班级</i><i>姓名</i></div>'+
      '<header class="hp-cover"><div><b>'+esc(course.exam)+'</b><time>'+p.year+' 年'+(course.region?'　'+esc(course.region):'')+'</time></div>'+
      '<h2 title="'+esc(p.title)+'">'+esc(p.title)+'</h2><h1 class="'+(course.title.length>7?'hp-long':'')+'">'+esc(course.title)+'</h1><small>'+totalText(p)+'</small></header>';
  }
  function leaf(j,active) {
    const p=papers[pi],q=p.questions[j];
    if(!q) return '<section class="hp-leaf hp-end"><div>'+icon('book')+'<h2>试卷末页</h2><p>'+p.year+' 年 · '+p.questions.length+' 题</p>'+btn('data-exam',icon('clock')+'本卷自测','hp-main')+btn('data-source','查阅试卷来源','hp-lite')+'</div></section>';
    return '<section class="hp-leaf'+(j===0?' hp-front':'')+(active?' hp-picked':'')+'" data-leaf="'+j+'">'+
      (j===0?cover(p):'')+
      '<div class="hp-sub"><strong>第 '+esc(q.id)+' 题</strong><span>'+meta(q)+'</span>'+star(pi,j)+'</div>'+
      '<article class="hp-preview"><section class="hp-copy" tabindex="0" aria-label="第 '+esc(q.id)+' 题题干，可滚动">'+stem(q)+'</section>'+
      '<div class="hp-track"><span>'+clue(q)+'</span> · '+q.steps.length+' 步精讲</div>'+
      '<div class="hp-actions">'+btn('data-zoom="'+j+'"',icon('zoom')+'放大原题','hp-text')+
      btn('data-open="'+j+'"'+tip('进入第 '+q.id+' 题互动精讲'),icon('play')+'进入互动精讲','hp-enter')+'</div></article>'+
      '<footer class="hp-folio"><span>'+esc(q.title)+'</span><small>'+seq(j)+' / '+p.questions.length+'</small></footer></section>';
  }
  function render(dir=0) {
    const p=papers[pi], count=p.questions.length, stride=spread(), total=Math.ceil(count/stride), last=A.read('last',null);
    first=Math.min(total-1,Math.max(0,Math.floor(first/stride)))*stride;
    const showTwo=stride===2&&count>1;
    const done=p.questions.filter((_,j)=>A.record(pi,j).done).length;
    const notice=[course.notice,p.notice].filter(Boolean).join(' · ');
    const resume=Array.isArray(last)&&get(last[0],last[1])?btn('data-resume'+tip('继续 '+papers[last[0]].year+' 年第 '+get(last[0],last[1]).id+' 题'),icon('play')+'<span>继续学习</span>','hp-resume'):'';
    const badge='<div class="hp-brand"><span class="hp-glyph">'+icon('book')+'</span><div><strong>'+esc(course.title)+'</strong><small>'+esc([course.region,course.exam,'互动精讲'].filter(Boolean).join(' · '))+'</small></div></div>';
    const years=papers.map((x,i)=>btn('data-year="'+x.year+'" data-paper="'+i+'" aria-pressed="'+(i===pi)+'"',String(x.year))).join('');
    const bar='<header class="hp-bar">'+badge+'<nav class="hp-years" aria-label="切换年份">'+years+'</nav><div class="hp-utils">'+
      btn('data-hub',icon('grid')+'选题')+btn('data-done'+tip('学习进度'),done+' / '+count,'hp-progress')+resume+
      btn('data-exam',icon('clock')+'模考','hp-gold')+btn('data-source'+tip('试卷收录与来源'),icon('link')+'<span>来源</span>','hp-source')+
      btn('data-mode'+tip(one?'双页浏览':'单页精读'),icon(one?'book':'page'),'hp-mode')+
      (document.fullscreenEnabled?btn('data-full'+tip('切换全屏'),icon('full'),'hp-full'):'')+'</div></header>';
    const page=first/stride, size=Math.min(total,9), from=Math.min(Math.max(0,page-4),total-size);
    const dots=Array.from({length:size},(_,i)=>btn('data-page="'+(from+i)+'" aria-current="'+(page===from+i?'page':'false')+'"'+tip('第 '+(from+i+1)+' 组题目'),'<i></i>','hp-dot')).join('');
    root.innerHTML=sky+bar+
      (notice?btn('data-source'+tip('展开收录说明'),'<b>收录说明</b><span>'+esc(notice)+'</span>'+icon('arrow'),'hp-banner'):'')+
      '<div class="hp-stage"><div class="hp-book '+(showTwo?'hp-two':'hp-one')+(dir>0?' hp-turn':'')+(dir<0?' hp-reverse':'')+'">'+leaf(first,!showTwo||first+1>=count)+(showTwo?leaf(first+1,true):'')+'</div></div>'+
      '<nav class="hp-pages" aria-label="试卷翻页">'+btn('data-prev '+(!page?'disabled':'')+tip('上一页'),icon('arrow'),'hp-move hp-prev')+dots+
      '<small aria-live="polite">'+(page+1)+' / '+total+'</small>'+btn('data-next '+(page+1===total?'disabled':'')+tip('下一页'),icon('arrow'),'hp-move hp-next')+'</nav>';
  }
  function turn(d) {
    if(first+d*spread()<0||first+d*spread()>=papers[pi].questions.length)return;
    first+=d*spread();render(d);
  }
  function back(i,j) {
    window.Lesson.close();
    if(get(i,j)){pi=i;first=j}
    root.hidden=false;render();
  }

  function backup() {
    const panel=A.modal('学习备份','<div class="hp-backup"><h3>保存本机的学习记录</h3><p>导出本课程的进度、笔记和设置。备份包含个人学习内容，请妥善保管。</p>'+
      btn('data-export',icon('save')+'导出 JSON','hp-main')+'<hr><h3>从备份恢复</h3><p>导入会替换本机这门课的学习记录。建议先导出当前备份。</p>'+
      '<input type="file" accept=".json,application/json" aria-label="选择本课程备份">'+btn('data-import disabled','恢复备份','hp-lite')+'<p role="status"></p>'+btn('data-back','返回学习中心','hp-text')+'</div>');
    const find=sel=>panel.querySelector(sel), file=find('input'), restore=find('[data-import]'), text=find('[role=status]');
    find('[data-back]').onclick=()=>hub();
    find('[data-export]').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(A.snapshot())],{type:'application/json'}));
      a.download='学习记录-'+new Date().toISOString().slice(0,10)+'.json';
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    };
    file.onchange=()=>{restore.disabled=!file.files.length;text.textContent=''};
    restore.onclick=async()=>{
      const f=file.files[0]; if(!f)return;
      restore.disabled=true;
      try {
        if(f.size>32*1024*1024)throw Error();
        const data=JSON.parse(await f.text());
        if(!file.isConnected||file.files[0]!==f||!file.closest('dialog')?.open)return;
        if(!confirm('将使用选中的备份替换本课程的本机记录，确认恢复吗？'))return;
        if(!A.restore(data))throw Error();
        render();hub();A.notify('学习记录已恢复');
      } catch { text.textContent='无法导入，请选择这门课程导出的有效 JSON 备份。' }
      finally { restore.disabled=false }
    };
  }
  function hub(tab='all') {
    const tabs=[['all','grid','全部试题'],['recent','history','最近学习'],['wrong','cross','错题本'],['star','star','我的收藏'],['notes','pen','课堂笔记'],['done','check','已掌握']];
    const box=A.modal('学习中心','<div class="hp-hub"><nav>'+tabs.map(([key,k,t])=>btn('data-tab="'+key+'"',icon(k)+t)).join('')+
      btn('data-backup',icon('save')+'学习备份')+'</nav><main><div class="hp-filters"><label>'+icon('search')+'<input type="search" placeholder="搜索题目、考点、笔记" aria-label="搜索题目"></label><select aria-label="筛选年份"><option value="">全部年份</option>'+
      papers.map((p,i)=>'<option value="'+i+'">'+p.year+' 年</option>').join('')+'</select><select aria-label="筛选题型"><option value="">全部题型</option>'+
      [...new Set(papers.flatMap(p=>p.questions.map(q=>q.kind)))].filter(Boolean).map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></div>'+
      '<small class="hp-count" aria-live="polite"></small><section class="hp-results"></section><footer>'+btn('data-source',icon('link')+'试卷来源','hp-text')+btn('data-try',icon('clock')+'整卷练习','hp-gold')+'</footer></main></div>');
    const el=box.querySelector('.hp-hub'),[y,kind]=el.querySelectorAll('select'),search=el.querySelector('input'),results=el.querySelector('.hp-results');
    const norm=s=>String(s).replace(/\s+/g,'').toLowerCase();
    function show(keep=false) {
      const pos=keep?results.scrollTop:0, term=norm(search.value);
      const entries=[];
      papers.forEach((p,i)=>{
        if(y.value!==''&&i!==+y.value)return;
        p.questions.forEach((q,j)=>{
          if(kind.value&&kind.value!==q.kind)return;
          const rec=A.record(i,j);
          if(tab==='recent'&&!rec.visited || tab==='notes'&&!String(rec.note||'').trim() || ['star','wrong','done'].includes(tab)&&!rec[tab])return;
          if(term&&!norm([p.year,q.id,'第'+q.id+'题',q.title,q.topic,q.kind,q.stem,...(q.options||[]),rec.note].join(' ')).includes(term))return;
          entries.push({p,i,q,j,rec});
        })
      });
      if(tab==='recent')entries.sort((a,b)=>b.rec.visited-a.rec.visited);
      el.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
      el.querySelector('.hp-count').textContent='共 '+entries.length+' 题　 已掌握 '+entries.filter(e=>e.rec.done).length+' 题';
      el.querySelector('[data-try]').textContent=(y.value===''?papers[pi]:papers[+y.value]).year+' 年模考';
      results.innerHTML=entries.map(({p,i,j,q,rec})=>{
        const step=tab==='recent'&&rec.step>=0&&rec.step<q.steps.length?rec.step:0;
        const label=tab==='recent'?'继续第 '+(step+1)+' 步':tab==='notes'?rec.note:'';
        return '<article>'+btn('data-go="'+i+'.'+j+'"','<span class="hp-num">'+esc(q.id)+'</span><span class="hp-name"><b>'+esc(q.title)+'</b><small>'+p.year+' 年 · '+clue(q)+'</small>'+(label?'<em>'+esc(String(label).slice(0,130))+'</em>':'')+'</span><small>'+meta(q)+'</small>'+icon('arrow'),'hp-row')+star(i,j)+'</article>';
      }).join('')||'<p class="hp-empty">'+(tab==='wrong'?'暂无匹配的错题，模考与课堂练习中的错题可在这里回顾。':'暂无匹配记录，试试切换年份或调整搜索内容。')+'</p>';
      results.scrollTop=pos;
    }
    y.value=['all','done'].includes(tab)?String(pi):'';
    show();
    search.oninput=y.onchange=kind.onchange=()=>show();
    el.onclick=e=>{
      const b=e.target.closest('button'); if(!b)return;
      const d=b.dataset;
      if('tab' in d){tab=d.tab;y.value='';kind.value='';search.value='';show()}
      if('star' in d){toggleStar(b);show(true);render()}
      if('go' in d){const [i,j]=d.go.split('.').map(Number);open(i,j,tab==='recent'?A.record(i,j).step:0)}
      if('backup' in d)backup();
      if('source' in d)sources();
      if('try' in d)exam(y.value===''?pi:+y.value);
    }
  }

  // Only exact, explicitly keyed choices can be machine graded. All other
  // responses stay ungraded until the learner scores them after submission.
  function exam(i) {
    const p=papers[i], qs=p.questions, key='exam:'+i;
    const ids=JSON.stringify(qs.map(q=>[q.id,q.title,q.options?.length||0]));
    const objective=q=>!!q.correct?.length&&q.correct.every(k=>Number.isInteger(k)&&k>=0&&k<q.options?.length);
    const weight=q=>pts(q)||1;
    const graded=qs.every(pts)&&(!pts(p)||Math.abs(qs.reduce((a,q)=>a+pts(q),0)-p.score)<1e-6);
    const exact=(q,v)=>v.length===q.correct.length&&q.correct.every(k=>v.includes(k));
    const activeAt=j=>Number.isInteger(j)&&j>=0&&j<qs.length;
    const empty=()=>({ids,index:0,state:'idle',until:0,answers:qs.map(q=>objective(q)?[]:''),self:qs.map(()=>null)});
    let s=empty(),timer=0,el;
    function load(){
      const saved=A.read(key,null);
      if(!saved||saved.ids!==ids||!['live','sent'].includes(saved.state)||!activeAt(saved.index)||!Number.isFinite(saved.until)||saved.until<0)return;
      if(!Array.isArray(saved.answers)||saved.answers.length!==qs.length||!Array.isArray(saved.self)||saved.self.length!==qs.length)return;
      if(!qs.every((q,j)=>{
        const a=saved.answers[j],v=saved.self[j];
        return (v===null||Number.isFinite(v)&&v>=0&&v<=weight(q)) && (objective(q)?
          Array.isArray(a)&&new Set(a).size===a.length&&a.every(k=>Number.isInteger(k)&&k>=0&&k<q.options.length):
          typeof a==='string');
      }))return;
      s=saved;
    }
    const save=()=>A.save(key,s);
    const filled=j=>objective(qs[j])?s.answers[j].length>0:!!s.answers[j].trim();
    const points=(q,j)=>objective(q)?(exact(q,s.answers[j])?weight(q):0):s.self[j];
    const answered=()=>qs.filter((_,j)=>filled(j)).length;
    const stop=()=>{clearInterval(timer);timer=0};
    const sentence=x=>Math.round(x*100)/100;
    function scoreSummary(){
      const scores=qs.map(points),pending=scores.filter(v=>v===null).length;
      const good=qs.filter((q,j)=>scores[j]===weight(q)).length;
      const max=qs.reduce((a,q)=>a+weight(q),0);
      const value=graded?'估分 '+sentence(scores.reduce((a,v)=>a+(v||0),0))+' / '+sentence(max):'全对 '+good+' / '+qs.length+' 题';
      return value+(pending?' · 待自评 '+pending+' 题':'');
    }
    function submit(auto=false){
      if(s.state!=='live')return;
      const blank=qs.length-answered();
      if(!auto&&!confirm((blank?'还剩 '+blank+' 题未填，':'')+'交卷后将显示答案并锁定作答，确认交卷吗？'))return;
      stop();s.state='sent';s.index=0;
      qs.forEach((q,j)=>{if(objective(q)) A.mark(i,j,{wrong:points(q,j)<weight(q)})});
      save();draw();render();
      if(auto)A.notify('作答时间已到，已提交当前答卷');
    }
    function tick(){
      if(!el?.isConnected||!el.closest('dialog')?.open||s.state!=='live'){stop();return}
      if(!s.until)return;
      const left=Math.ceil((s.until-Date.now())/1000);
      if(left<=0){submit(true);return}
      const time=el.querySelector('time');if(time)time.textContent='剩余 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    }
    function launch(){
      if(s.state==='sent'){
        if(!confirm('重新模考会替换本卷上次答卷，确认开始吗？'))return;
        s=empty();
      }
      if(s.state==='idle'){
        s.state='live';s.until=p.minutes>0?Date.now()+p.minutes*60000:0;save();
      }
      draw();stop();
      if(s.until&&s.state==='live'){timer=setInterval(tick,500);tick()}
    }
    function card(){
      const sent=s.state==='sent';
      el.querySelector('.hp-digest').textContent=sent?scoreSummary():'已填 '+answered()+' / '+qs.length+' 题';
      el.querySelectorAll('[data-no]').forEach(b=>{
        const j=+b.dataset.no, q=qs[j];
        b.dataset.result=sent?(points(q,j)===null?'pending':points(q,j)===weight(q)?'ok':'miss'):filled(j)?'written':'';
        b.setAttribute('aria-current',j===s.index?'true':'false');
      })
    }
    function draw(){
      const sent=s.state==='sent', j=s.index, q=qs[j], value=s.answers[j], auto=objective(q);
      const choices=auto?q.options.map((t,k)=>{
        const cls=sent?(q.correct.includes(k)?'hp-yes':value.includes(k)?'hp-no':''):'';
        return '<label class="'+cls+'"><input name="hp-choice" type="'+(q.correct.length===1?'radio':'checkbox')+'" value="'+k+'" '+(value.includes(k)?'checked':'')+(sent?' disabled':'')+'><b>'+String.fromCharCode(65+k)+'.</b><span>'+fmt(t)+'</span></label>'
      }).join(''):'<label class="hp-essay">我的作答<textarea rows="5" placeholder="在这里输入答案或记录纸笔演算的要点" '+(sent?'readonly':'')+'>'+esc(value)+'</textarea></label>';
      const score=auto?'':pts(q)?'<label>本题自评 <input data-self aria-label="本题自评分数" type="number" min="0" max="'+q.score+'" step="any" value="'+(s.self[j]??'')+'"> / '+q.score+' 分</label>':
        btn('data-rate="1" aria-pressed="'+(s.self[j]===1)+'"','答对了','hp-lite')+btn('data-rate="0" aria-pressed="'+(s.self[j]===0)+'"','待复习','hp-lite');
      const ref=sent?'<div class="hp-ref"><b>'+(auto?(exact(q,value)?'回答正确':'需要复习'):'请对照答案自评')+'</b><p>'+fmt(q.answer)+'</p>'+score+btn('data-review',icon('play')+'本题精讲','hp-lite')+'</div>':'';
      el.innerHTML='<header><b class="hp-digest"></b><time>'+(sent?'已交卷':s.until?'计时中':'不限时')+'</time></header>'+
        '<div class="hp-work"><nav aria-label="答题卡">'+qs.map((q,k)=>btn('data-no="'+k+'"'+tip('第 '+q.id+' 题'),esc(q.id))).join('')+'</nav>'+
        '<article><h3>第 '+esc(q.id)+' 题　<small>'+meta(q)+'</small></h3>'+stem(q,!auto)+'<div class="hp-answers">'+choices+'</div>'+ref+'</article></div>'+
        '<footer>'+btn('data-prev '+(!j?'disabled':''),'上一题','hp-lite')+btn('data-next '+(j===qs.length-1?'disabled':''),'下一题','hp-lite')+
        (sent?btn('data-start','重新模考','hp-lite'):btn('data-send','交卷','hp-main'))+'</footer>';
      card();
      const nav=el.querySelector('nav'),current=nav.querySelector('[aria-current=true]');
      nav.scrollTop=current.offsetTop-(nav.clientHeight-current.offsetHeight)/2;
      nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
      tick();
    }
    function rate(v){
      const j=s.index;
      if(s.state!=='sent'||objective(qs[j])||!Number.isFinite(v)||v<0||v>weight(qs[j]))return;
      s.self[j]=v;save();A.mark(i,j,{wrong:v<weight(qs[j])});card();
      el.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rate===v));
    }
    load();
    const label=s.state==='sent'?'查看答卷':s.state==='live'?'继续模考':'开始模考';
    const panel=A.modal(p.year+' 年 · 本卷模考','<div class="hp-exam"></div>',stop);
    el=panel.querySelector('.hp-exam');
    el.innerHTML='<div class="hp-brief">'+icon('clock')+'<h2>'+esc(p.title)+'</h2><p>'+totalText(p)+'</p>'+
      ([course.notice,p.notice].filter(Boolean).length?'<p class="hp-notice">'+esc([course.notice,p.notice].filter(Boolean).join(' · '))+'</p>':'')+
      '<p>按本卷收录的题目顺序作答。已标定选项的客观题按完全匹配计分，其余题交卷后自评。成绩仅供练习参考。</p><p>'+
      (p.minutes?'开始后持续计时。关闭窗口后计时继续，下次打开时检查交卷时间。':'本次练习不限时。')+'</p>'+
      (s.state==='live'?'<p>已填 '+answered()+' / '+qs.length+' 题</p>':s.state==='sent'?'<p>'+scoreSummary()+'</p>':'')+
      btn('data-start',label,'hp-main')+'</div>';
    el.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const d=b.dataset;
      if('start' in d)return launch();
      if(s.state==='live'&&s.until&&Date.now()>=s.until)return submit(true);
      if('img' in d)return b.classList.toggle('large');
      if('send' in d)return submit();
      if('review' in d&&s.state==='sent')return open(i,s.index);
      if('rate' in d)return rate(+d.rate);
      const k='no' in d?+d.no:'prev' in d?s.index-1:'next' in d?s.index+1:-1;
      if(activeAt(k)){s.index=k;save();draw()}
    };
    el.oninput=e=>{
      if(s.state!=='live')return;
      if(s.until&&Date.now()>=s.until)return submit(true);
      const j=s.index;
      if(e.target.matches('textarea'))s.answers[j]=e.target.value;
      else if(e.target.name==='hp-choice')s.answers[j]=Array.from(el.querySelectorAll('input:checked'),b=>+b.value);
      else return;
      save();card();
    };
    el.onchange=e=>{
      if(!e.target.matches('[data-self]'))return;
      const f=e.target;
      if(!f.value||!f.checkValidity()){
        f.value=s.self[s.index]??'';
        A.notify('请填入 0 至本题满分之间的分数');
      }else rate(+f.value);
    };
    if(s.state==='live'&&s.until&&Date.now()>=s.until)submit(true);
  }

  function init() {
    A=window.App;course=A.course;papers=course.papers;esc=A.esc;fmt=A.fmt;
    root=document.getElementById('home');
    if(!papers.length){root.innerHTML='<p class="hp-notice">'+esc(course.notice||'尚未收录试题。')+'</p>';return}
    root.onclick=e=>{
      if(performance.now()<swipeUntil)return;
      const b=e.target.closest('button');
      if(!b) {
        const article=e.target.closest('.hp-preview');
        if(article&&!window.getSelection()?.toString())open(pi,+article.closest('[data-leaf]').dataset.leaf);
        return;
      }
      const d=b.dataset;
      if('star' in d){toggleStar(b);render()}
      else if('paper' in d){pi=+d.paper;first=0;render()}
      else if('mode' in d){one=!one;render()}
      else if('page' in d){const n=+d.page*spread();const dir=n-first;first=n;render(dir)}
      else if('next' in d)turn(1);
      else if('prev' in d)turn(-1);
      else if('open' in d)open(pi,+d.open);
      else if('img' in d)A.zoom(get(pi,+b.closest('[data-leaf]').dataset.leaf).image);
      else if('zoom' in d)enlarge(pi,+d.zoom);
      else if('resume' in d){const r=A.read('last',null);if(Array.isArray(r))open(r[0],r[1],r[2])}
      else if('hub' in d)hub();
      else if('done' in d)hub('done');
      else if('source' in d)sources();
      else if('exam' in d)exam(pi);
      else if('full' in d){
        const task=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
        task.catch(()=>A.notify('当前浏览器不支持全屏'));
      }
    };
    root.onpointerdown=e=>{
      start=e.isPrimary&&e.pointerType==='touch'&&e.target.closest('.hp-book')?[e.pointerId,e.clientX,e.clientY]:null;
    };
    root.onpointercancel=()=>start=null;
    root.onpointerup=e=>{
      if(!start||e.pointerId!==start[0])return;
      const dx=e.clientX-start[1],dy=e.clientY-start[2];start=null;
      if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.5){
        swipeUntil=performance.now()+360;turn(dx<0?1:-1);
      }
    };
    document.addEventListener('keydown',e=>{
      if(root.hidden||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)
      }
    });
    slim.addEventListener('change',()=>{if(!root.hidden)render()});
    render();
  }
  window.Desk={back,init,hub};
})();
