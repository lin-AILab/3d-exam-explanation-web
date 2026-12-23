"""Plan verified exam years or compile a course to a self-contained HTML file. Python 3.9+."""
import argparse
import base64
import datetime
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import urlsplit, parse_qsl

ASSETS = Path(__file__).resolve().parent.parent / 'assets'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def obj(value, where):
    require(isinstance(value, dict), where + ' 应为对象')
    return value


def string(value, where):
    require(isinstance(value, str) and value.strip(), where + ' 缺少文字')
    return value.strip()


def number(v):
    return type(v) in (int, float) and math.isfinite(v)


def sequence(value, where, size=1):
    require(isinstance(value, list) and len(value) >= size, where + ' 至少需要 %d 项' % size)
    return value


def strings(items, where, size=1):
    return [string(x, where) for x in sequence(items, where, size)]


def pair(values, where, increasing=False):
    require(isinstance(values, list) and len(values) == 2 and all(map(number, values)), where+' 应为两个有限数')
    require(not increasing or values[0] < values[1], where + ' 左端必须小于右端')
    return values


def indexes(values, size, where):
    sequence(values, where)
    require(all(type(x) is int and 0 <= x < size for x in values) and len(set(values)) == len(values), where + ' 下标越界或重复，从 0 开始')


def path_in(root, name):
    raw = Path(string(name, '文件路径'))
    require(not raw.is_absolute() and not raw.drive, '素材须使用相对路径')
    path = (root / raw).resolve()
    require(root in path.parents, '文件不能指向课程目录外部')
    return path


def media(root, name, audio=False):
    path = path_in(root, name)
    formats = {'.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.m4a':'audio/mp4'} if audio else {'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}
    ext = path.suffix.lower()
    require(ext in formats, '不支持的素材格式 '+str(name))
    data = path.read_bytes()
    head = data[:16]
    good = {'.mp3':head.startswith(b'ID3') or (len(head)>1 and head[0]==255 and head[1]&224==224),
            '.wav':head.startswith(b'RIFF') and head[8:12]==b'WAVE',
            '.ogg':head.startswith(b'OggS'),'.m4a':head[4:8]==b'ftyp',
            '.png':head.startswith(b'\x89PNG\r\n\x1a\n'),'.webp':head[8:12]==b'WEBP',
            '.jpg':head.startswith(b'\xff\xd8\xff'),'.jpeg':head.startswith(b'\xff\xd8\xff')}
    require(len(data)>16 and good[ext], '素材内容和扩展名不符 '+str(name))
    return 'data:'+formats[ext]+';base64,'+base64.b64encode(data).decode('ascii')


def check_activity(q, at):
    a = obj(q.get('activity'), at+'.activity')
    kind = a.get('type')
    require(kind in ('quiz','order','evidence','graph','model'), at+' 互动类型错误')
    count = 0
    if kind in ('quiz','order','evidence'):
        choices = strings(a.get('items',q.get('options') if kind=='quiz' else None), at+'.activity.items', 2)
        count = len(choices)
        answers = a.get('correct',q.get('correct') if kind=='quiz' else None)
        indexes(answers, count, at+'.activity.correct')
        require(kind!='order' or len(answers)==count,at+' 排序必须包含全部项')
        if kind=='quiz':
            a.update(items=choices,correct=answers)
            require(choices!=q.get('options') or 'correct' not in q or sorted(answers)==sorted(q['correct']),at+' 互动答案与原题答案不一致')
        if kind!='quiz' or choices!=q.get('options'):
            string(a.get('prompt'),at+'.activity.prompt')
    if kind=='graph':
        lo,hi=pair(a.get('x'),at+'.x',True)
        for k in ['xLabel','yLabel']:
            string(a.get(k),at+'.'+k)
        require(('coeff' in a)!=('points' in a),at+' 图表选择系数或坐标点其中一种')
        if 'coeff' in a:
            coeff=sequence(a['coeff'],at+'.coeff')
            require(all(map(number,coeff)),at+' 非数字系数')
            for x in [lo,hi]:
                value=0
                for coef in reversed(coeff):
                    value=value*x+coef
                    require(number(value),at+' 函数溢出')
        else:
            pts=[pair(p,at+'.points') for p in sequence(a['points'],at+'.points',2)]
            require(pts[0][0]<=lo and hi<=pts[-1][0] and all(b[0]>c[0] for c,b in zip(pts,pts[1:])),at+' 横坐标须递增且覆盖 x')
        if 'parameter' in a:
            p=obj(a['parameter'],at+'.parameter')
            string(p.get('label'),at+'.parameter.label')
            indexes([p.get('index')],len(a.get('coeff',[])),at+'.parameter.index')
            mn,mx=pair([p.get('min'),p.get('max')],at+'.parameter',True)
            require(number(p.get('value')) and mn<=p['value']<=mx and p['value']==a['coeff'][p['index']],at+' 参数范围或初始值错误')
    if kind=='model':
        ranges={'line':'x1 y1 x2 y2','arrow':'x1 y1 x2 y2','circle':'cx cy r','rect':'x y width height','text':'x y','polyline':''}
        shapes=sequence(a.get('shapes'),at+'.shapes')
        count=len(shapes)
        if 'phaseRange' in a:
            pair(a['phaseRange'],at+'.phaseRange',True)
        for s in shapes:
            shape=obj(s,at+'.shape').get('kind')
            require(shape in ranges,at+' 未知形状')
            require(s.get('tone','white') in ('gold','cyan','red','green','purple','white'),at+' 未知配色')
            if shape=='text':
                string(s.get('text'),at+'.text')
            for k in ('dash','filled'):
                require(k not in s or type(s[k]) is bool,at+' '+k+' 应为布尔值')
            def scalar(value,key):
                array=sequence(value,at+'.'+key,2) if isinstance(value,list) else [value]
                cap=360 if key in ('y','y1','y2','cy','height','r') else 600
                require(all(number(x) and 0<=x<=cap for x in array),at+' 坐标或尺寸不合法 '+key)
            for k in ranges[shape].split():
                scalar(s.get(k),k)
            if shape=='polyline':
                for point in sequence(s.get('points'),at+'.points',2):
                    require(isinstance(point,list) and len(point)==2,at+' 折线点无效')
                    scalar(point[0],'x')
                    scalar(point[1],'y')
    for j,step in enumerate(q['steps']):
        if 'focus' in step and step['focus']!=[]:
            indexes(step['focus'],count,at+' 第%d步.focus'%(j+1))
        if 'span' in step:
            require(kind in ('graph','model') and all(0<=x<=1 for x in pair(step['span'],at+'.span')),at+' span 必须在 0 到 1 之间且用于 graph/model')


def question(root,q,at):
    obj(q,at)
    for field in ('id','title','kind','stem','summary','answer'):
        string(q.get(field),at+'.'+field)
    if 'score' in q:
        require(number(q['score']) and q['score']>=0,at+' 分值错误')
    if 'options' in q:
        strings(q['options'],at+'.options',2)
    if 'correct' in q:
        indexes(q['correct'],len(q.get('options',[])),at+'.correct')
    if 'image' in q:
        q['image']=media(root,q['image'])
    for j,s in enumerate(sequence(q.get('steps'),at+'.steps')):
        s_at=at+' 第%d步'%(j+1)
        obj(s,s_at)
        for key in ('title','say','board'):
            string(s.get(key),s_at+'.'+key)
        if 'audio' in s:
            s['audio']=media(root,s['audio'],True)
        if 'seconds' in s:
            require(number(s['seconds']) and s['seconds']>0,s_at+' 时长应为正数')
    check_activity(q,at)


def source(s,where):
    obj(s,where)
    string(s.get('title'),where+'.title')
    if s.get('url'):
        u=string(s['url'],where+'.url')
        link=urlsplit(u)
        require(link.scheme in ('http','https') and link.hostname and not link.username and not link.password and not any(c.isspace() for c in u),where+' 来源须为公开网页')
        require(not any(re.search('token|signature|api.key|credential',k,re.I) for k,v in parse_qsl(link.query)),where+' 请移除私有下载凭据')
        s['url']=u
    else:
        s['url']=''


def identity(data):
    basis='|'.join([data['region'],data['exam'],data['title']])
    return hashlib.sha256(basis.encode()).hexdigest()[:16]


def load(path):
    def unique(items):
        obj={}
        for k,v in items:
            require(k not in obj,'JSON 存在重复字段 '+k)
            obj[k]=v
        return obj
    try:
        return json.loads(path.read_text('utf-8-sig'),object_pairs_hook=unique)
    except ValueError as e:
        raise ValueError(f'{path.name} {e}') from e


def assemble(path,partial=False,demo=False):
    data=obj(load(path),'course')
    root=path.parent
    for key in ('title','exam','region'):
        string(data.get(key),'course.'+key)
    data.setdefault('id',identity(data))
    years=sequence(data.get('years'),'years')
    require(all(type(y) is int and 1900<=y<=datetime.date.today().year+1 for y in years),'年份错误')
    require(len(years)==len(set(years)) and (demo or len(years)==5 and sorted(years)==list(range(max(years)-4,max(years)+1))),'正式课件需指定连续五个考试年份，不可用早年卷替补缺年')
    data['years']=sorted(years,reverse=True)
    included={}
    missing=[]
    for p in sequence(data.get('papers'),'papers'):
        if isinstance(p,str):
            file=path_in(root,p)
            if partial and not file.is_file():
                continue
            p=load(file)
        y=obj(p,'paper').get('year')
        require(type(y) is int and y in years and y not in included,'试卷年份未列入范围或重复 '+str(y))
        where=str(y)
        if partial and not p.get('questions'):
            continue
        string(p.get('title'),where+'.title')
        for k in ('minutes','score'):
            if k in p:
                require(number(p[k]) and p[k]>0,where+' '+k+' 必须为正数')
        for s in sequence(p.get('sources'),where+'.sources'):
            source(s,where+'.sources')
        if not demo:
            require(p.get('reviewed') is True,where+' 请先核对来源、题文、答案和互动，再设置 reviewed 为 true')
        expected=strings(p.get('expectedIds'),where+'.expectedIds')
        require(len(expected)==len(set(expected)),where+' 预期题号重复')
        questions=sequence(p.get('questions'),where+'.questions')
        ids=[]
        for q in questions:
            if isinstance(q,str):
                q=load(path_in(root,q))
                questions[len(ids)]=q
            qid=string(obj(q,where).get('id'),where+'.id')
            require(qid==q['id'] and qid in expected and qid not in ids,where+' 题号意外或重复 '+qid)
            ids.append(qid)
            question(root,q,where+' 第'+qid+'题')
        require(ids==[i for i in expected if i in ids],where+' 请按试卷顺序排列题目')
        gap=[i for i in expected if i not in ids]
        if gap:
            require(partial,where+' 缺题 '+','.join(gap))
            missing.append(where+' 年缺第 '+'、'.join(gap)+' 题')
            p.pop('score',None)
        if 'score' in p and all('score' in q for q in questions) and not gap:
            require(abs(sum(q['score'] for q in questions)-p['score'])<1e-6 or p.get('notice'),where+' 总分与各题之和不符，若有选做题请注明规则')
        included[y]=p
    require(included,'暂无已核对的试题，不生成空课件')
    for year in data['years']:
        if year not in included:
            require(partial,'缺少试卷 '+str(year))
            missing.append(str(year)+' 年缺卷')
    notices=[]
    if demo:
        notices.append('功能演示 · 自编样题，非历年真题')
        data['title']='样题 · '+data['title']
    if missing or partial:
        notices.append(('样题节选 · ' if demo else '真题节选 · ')+'，'.join(missing))
        if not missing:
            notices[-1]=notices[-1].rstrip(' ·')
        if not demo:
            data['title']='节选 · '+data['title']
    if data.get('notice'):
        notices.append(string(data['notice'],'notice'))
    data['notice']='\n'.join(notices)
    data['papers']=[included[y] for y in sorted(included,reverse=True)]
    require(re.fullmatch(r'[a-zA-Z0-9_-]{1,80}',string(data['id'],'id')),'id 只支持字母、数字、下划线和连字符')
    if demo:
        data['id']='demo-'+data['id']
    return data


def build(args):
    src=args.manifest.resolve()
    data=assemble(src,args.partial,args.demo)
    questions=[q for p in data['papers'] for q in p['questions']]
    steps=[s for q in questions for s in q['steps']]
    summary={'years':[p['year'] for p in data['papers']],'questions':len(questions),'steps':len(steps),'recordings':sum('audio' in s for s in steps),'notice':data['notice']}
    print(json.dumps(summary,ensure_ascii=False))
    if args.check:
        return
    out=(args.output or src.with_suffix('.html')).resolve()
    require(out.suffix.lower()=='.html' and out!=src and out!=ASSETS/'shell.html','输出应为独立 .html 文件')
    require(not out.exists() or args.replace,'目标文件已存在，请指定其他文件名或使用 --replace')
    def asset(name):
        return (ASSETS/name).read_text('utf8')
    css='\n'.join(asset(x+'.css') for x in ('lesson','home','widgets'))
    js='\n;\n'.join(asset(x+'.js') for x in ('app','widgets','player','home'))+'\n;window.Desk.init();'
    require('</script' not in js.lower() and '</style' not in css.lower(),'模板中出现非预期的结束标签')
    raw=json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
    html=asset('shell.html').replace('/*BUNDLE_CSS*/',css).replace('/*BUNDLE_JS*/',js).replace('/*COURSE_JSON*/',raw)
    out.parent.mkdir(parents=True,exist_ok=True)
    tmp=None
    try:
        with tempfile.NamedTemporaryFile('w',encoding='utf8',dir=out.parent,delete=False) as f:
            tmp=Path(f.name)
            f.write(html)
        os.replace(tmp,out)
    finally:
        if tmp and tmp.exists():
            tmp.unlink()
    print(out)


def plan(args):
    title=string(args.title,'课程名称')
    years=list(range(args.latest,args.latest-5,-1))
    require(1904<=args.latest<=datetime.date.today().year+1,'末年超范围')
    root=args.directory.resolve()
    require(not (root/'course.json').exists(),'course.json 已存在，保留原文件')
    (root/'papers').mkdir(parents=True,exist_ok=True)
    (root/'media').mkdir(exist_ok=True)
    data={'title':title,'exam':args.exam,'region':args.region,'years':years,'papers':['papers/%d.json'%y for y in years]}
    data['id']=identity(data)
    with (root/'course.json').open('x',encoding='utf8') as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
    print(root/'course.json')


def main():
    for stream in (sys.stdout,sys.stderr):
        if hasattr(stream,'reconfigure'):
            stream.reconfigure(encoding='utf-8')
    cli=argparse.ArgumentParser(description=__doc__)
    sub=cli.add_subparsers(required=True)
    new=sub.add_parser('plan')
    new.add_argument('title')
    new.add_argument('--latest',type=int,required=True,help='已核实最近一次已举行的年度考试年份')
    new.add_argument('--exam',default='高考')
    new.add_argument('--region',default='广东')
    new.add_argument('--directory',type=Path,required=True)
    new.set_defaults(fn=plan)
    make=sub.add_parser('build')
    make.add_argument('manifest',type=Path)
    make.add_argument('-o','--output',type=Path)
    make.add_argument('--replace',action='store_true')
    make.add_argument('--partial',action='store_true',help='允许已核对的节选并注明缺失')
    make.add_argument('--demo',action='store_true',help='为自编测试样题添加醒目声明')
    make.add_argument('--check',action='store_true',help='只检查数据')
    make.set_defaults(fn=build)
    args=cli.parse_args()
    try:
        args.fn(args)
    except (ValueError,TypeError,OSError,OverflowError) as e:
        cli.error(str(e))


if __name__=='__main__':
    main()
