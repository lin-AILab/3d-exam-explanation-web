// Review is derived from the same question, data and formulas as the classroom.
const concept5=[
 ['牛顿运动定律','ΣF = ma','先选研究对象，再沿加速度方向分解合力。',[1,2,3,5]],
 ['功与能、动量','W合 = ΔEₖ　 I合 = Δp','先划分过程。力和位移已知可看功，力和时间已知可看冲量。',[0,3,4,7]],
 ['天体与轨道','GMm/r² = mv²/r','圆轨道的半径从天体中心量起，引力提供向心力。',[0,1]],
 ['电场和电路','W电 = qU　 P = UI','带电粒子先判断电性。处理电路先画清连线和电表位置。',[0,1,4]],
 ['磁场和感应','q 取绝对值时，r = mv/(qB)','速度垂直匀强磁场时用圆周运动。感应问题先看磁通量变化。',[0,1,3]],
 ['振动和波','v = λf　 T = 1/f','把质点的振动方向与波的传播方向分开。',[0,6]],
 ['光的传播','n₁ sin i = n₂ sin r','角度相对法线测量。全反射要先满足从光密介质射向光疏介质。',[5,8]],
 ['热学过程','ΔU = Q + W','W 表示外界对系统做的功。气体状态方程中的温度用开尔文。',[1]],
 ['量子与原子核','E = hν　 ΔE = Δmc²','识别能级差与单个光子的能量，核反应核对电荷数和质量数。',[6]]
];
const tags5='圆周运动 向心力 洛伦兹力 磁通量 感应电流 动量守恒 动能定理 机械能 平抛 平衡 摩擦力 弹簧 加速度 气体 压强 内能 透镜 折射 全反射 光电效应 波长 周期 电阻 电压 电流 电容 场强 电场力 核反应 引力'.split(' ');
function related5(y,j){
 const ref=studyIndex.find(x=>x.y===y&&x.j===j);
 const tags=tags5.filter(t=>ref.search.includes(t));
 return studyIndex.filter(x=>x.y!==y).map(x=>{
  const shared=tags.filter(t=>x.search.includes(t));
  const pts=shared.length*3+(ref.subject===x.subject?4:0)+(kind(x.j,x.y)===kind(j,y)?1:0);
  return {...x,pts,common:shared[0]||x.label}
 }).filter(x=>x.pts>=3).sort((a,b)=>b.pts-a.pts||a.j-b.j).slice(0,4)
}
function loadAt5(y,j,r){
 if(!papers[y]?.questions[j-1]?.lines[r])return;
 if(popup.open)popup.close();
 clearStudyQueue();
 if(!lab.hidden&&year===y&&n===j){syncQueueNav();until5=-1;jumpTo(r,true);return}
 requested5=r;
 if(year!==y){year=y;pg=pages().findIndex(a=>a.includes(j));desk()}
 launch(j)
}
function rowFormula5(y,j,a){return chalkFormula(y,j,a[0],a[3]==='*'?null:a[3])}
function summaryFormula5(y,j,k){
 const lines=entries(y)[j-1].lines;
 if(y===2026&&j===15&&k===11)return rowFormula5(y,j,lines[10])+rowFormula5(y,j,lines[11]);
 return rowFormula5(y,j,lines[k])
}
function saveText5(value){
 if(value)notes5[activeKey]=value;else delete notes5[activeKey];
 if(!setPref('notes5',notes5))note('浏览器没有保存笔记，请及时复制或打印')
}
function card5(x,sub){
 return '<button class="link5" data-join5="'+x.y+'.'+x.j+'"><span><small>'+x.y+' · '+pad(x.j)+'</small>'+studyEsc(x.q.title)+'</span><em>'+studyEsc(sub||x.label)+'</em>'+ic('right')+'</button>'
}
function bindLinks5(items,title){
 popup.querySelectorAll('[data-join5]').forEach(b=>b.onclick=()=>{
  const k=items.findIndex(x=>x.y+'.'+x.j===b.dataset.join5);
  openStudySet([...items.slice(k),...items.slice(0,k)],title)
 })
}
function openNotes5(){
 studyPause();
 const items=related5(year,n);
 const rec=parts5.map(([start,name],i)=>{
  const k=lastOfPart(i),a=rows[k];
  return '<button class="summary5" data-back5="'+(start-1)+'"><strong>'+partName(i)+' · '+studyEsc(name)+'</strong><span>'+studyEsc(a[2])+'</span>'+summaryFormula5(year,n,k)+'</button>'
 }).join('');
 openDialog('课堂笔记 · '+question().title,
  '<div class="care5"><b>易错点</b>'+studyEsc(lesson5.pitfall)+'</div><div class="rec5">'+rec+'</div><label class="label5" for="myMemo5">我的笔记</label><textarea id="myMemo5" rows="3" placeholder="记录这道题的思路、疑问或易错点">'+studyEsc(notes5[activeKey])+'</textarea>'+
  (items.length?'<h3>其他年份的关联题</h3>'+items.map(x=>card5(x,x.common)).join(''):''),
  '<button id="guide5">复习指南</button><button id="script5">完整板书</button><button id="print5" class="primary">打印 / 存为 PDF</button>','learn5 review5');
 $('myMemo5').oninput=()=>saveText5($('myMemo5').value);
 $('guide5').onclick=()=>openGuide(studyGroups[year][n-1]);
 $('print5').onclick=printNotes5;$('script5').onclick=()=>showScript(true);
 popup.querySelectorAll('[data-back5]').forEach(b=>b.onclick=()=>{popup.close();until5=-1;jumpTo(+b.dataset.back5,true)});
 fitEquations(popup);bindLinks5(items,'同类练习')
}
function printNotes5(){
 const e=document.createElement('article');
 e.id='printNotes5';
 e.innerHTML='<header>格物课堂　/　'+year+' 广东卷 · 第 '+n+' 题　　'+kind(n)+' · '+score(n)+' 分</header><h1>'+studyEsc(question().title)+'</h1><img alt="原题" src="'+question().img+'"><section><h2>易错点</h2>'+studyEsc(lesson5.pitfall)+'</section>'+
  rows.map((a,i)=>'<section><h3>'+pad(i+1)+'　'+studyEsc(a[1])+(flags5[activeKey+'.'+i]?'　〔疑难〕':'')+'</h3><div>'+studyEsc(a[2])+'</div>'+rowFormula5(year,n,a)+'</section>').join('')+
  '<h2>参考答案</h2>'+studyEsc(question().answer)+(notes5[activeKey]?'<h2>我的笔记</h2><div class="memo5">'+studyEsc(notes5[activeKey])+'</div>':'');
 $('printNotes5')?.remove();document.body.append(e);
 const button=$('print5');button.disabled=true;
 const cleanup=()=>{e.remove();button.disabled=false};
 const img=e.querySelector('img');
 img.decode().then(()=>{
  window.addEventListener('afterprint',cleanup,{once:true});
  try{window.print()}catch{cleanup();note('请使用支持打印的浏览器打开课件')}
 }).catch(()=>{cleanup();note('原题加载失败，请重试')})
}
function openGuide(topic=0,tab='map'){
 studyPause();topic=Number.isInteger(topic)&&topic>=0&&topic<9?topic:0;
 const [name,formula,tip,links]=concept5[topic];
 const items=studyIndex.filter(x=>x.subject===topic);
 const done=items.filter(x=>studyData(x.y,x.j).ok).length;
 const tabs=[['map','考点关系'],['fast','考前速览'],['hard','我的疑难'],['mine','笔记本']];
 const head='<div class="tabs5">'+tabs.map(([k,s])=>'<button data-tab5="'+k+'" aria-pressed="'+(tab===k)+'">'+s+'</button>').join('')+'</div>';
 const topics='<div class="topic5">'+studyTopics.map((t,k)=>'<button data-topic5="'+k+'" aria-pressed="'+(k===topic)+'">'+t+'</button>').join('')+'</div>';
 let body='';
 if(tab==='map'||tab==='fast'){
  body=topics+'<div class="concept5"><small>'+name+'　·　五年 '+items.length+' 题　·　已掌握 '+done+' 题</small><b>'+formula+'</b><span>'+tip+'</span></div>';
  if(tab==='map')body+='<div class="branches5"><b>'+studyTopics[topic]+'</b><div>'+links.map(k=>'<button data-topic5="'+k+'">'+studyTopics[k]+'</button>').join('')+'</div></div>'+items.map(x=>card5(x,kind(x.j,x.y))).join('');
  else body+=items.map(x=>{
   const info=courseOf(x.y,x.j);
   return '<details class="quick5"><summary><strong>'+x.y+' · '+pad(x.j)+'　'+studyEsc(x.q.title)+'</strong><span>'+studyEsc(info.pitfall)+'</span></summary>'+
    info.parts.map(([a,l],k)=>{const last=(info.parts[k+1]?.[0]??x.q.lines.length+1)-2;
     return '<button data-lesson5="'+x.y+'.'+x.j+'.'+(a-1)+'"><b>'+studyEsc(l)+'</b>'+summaryFormula5(x.y,x.j,last)+'<small>回听推导 ›</small></button>'
    }).join('')+'</details>'
  }).join('')
 }else{
  const mine=tab==='mine';
  for(const {y,j,q} of studyIndex){
   const text=notes5[y+'.'+j];
   const hits=q.lines.map((a,i)=>[a,i]).filter(([,i])=>flags5[y+'.'+j+'.'+i]);
   if(mine?!text:!hits.length)continue;
   body+='<h3>'+y+' 年 · 第 '+j+' 题　'+studyEsc(q.title)+'</h3>';
   body+=mine?'<button class="memo5" data-lesson5="'+y+'.'+j+'.0">'+studyEsc(text)+'</button>':hits.map(([a,i])=>'<button class="link5" data-lesson5="'+y+'.'+j+'.'+i+'"><span><small>'+pad(i+1)+'</small>'+studyEsc(a[1])+'</span><em>回听</em>'+ic('play')+'</button>').join('')
  }
  if(!body)body='<div class="empty5">'+ic(mine?'homeCard':'bulb')+'<p>'+(mine?'在课堂笔记中写下解题心得，随时回来看。':'在分问目录中标记有疑问的步骤，就能在这里单独回听。')+'</p></div>'
 }
 openDialog('复习指南',head+body,'<button id="hub5">返回选题</button>'+(tab==='map'||tab==='fast'?'<button id="build5">专题组卷</button><button id="set5" class="primary">练习本专题</button>':'<button class="primary" id="done5">完成</button>'),'learn5 guide5');
 popup.querySelectorAll('[data-tab5]').forEach(b=>b.onclick=()=>openGuide(topic,b.dataset.tab5));
 popup.querySelectorAll('[data-topic5]').forEach(b=>b.onclick=()=>openGuide(+b.dataset.topic5,tab));
 popup.querySelectorAll('[data-lesson5]').forEach(b=>b.onclick=()=>loadAt5(...b.dataset.lesson5.split('.').map(Number)));
 popup.querySelectorAll('.quick5').forEach(el=>el.ontoggle=()=>{if(el.open)fitEquations(el)});
 $('hub5').onclick=()=>menu();
 if($('set5')){
  $('set5').onclick=()=>openStudySet(items,studyTopics[topic]);
  $('build5').onclick=()=>studyBuilder(items)
 }else $('done5').onclick=()=>popup.close();
 bindLinks5(items,studyTopics[topic])
}
$('recap5').onclick=$('review5').onclick=$('miniNote5').onclick=openNotes5;
