// The player supplies all lesson time. No timers, script strings, remote data or external assets.
(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const clamp = x => Math.max(0, Math.min(1, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const val = x => Number.isFinite(x) ? String(+x.toPrecision(6)) : '超出范围';
  const label = i => i < 26 ? String.fromCharCode(65 + i) : String(i + 1);
  const set = (e, attrs) => {
    for (const [key, value] of Object.entries(attrs)) e.setAttribute(key, String(value));
    return e;
  };
  function node(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  // fmt is the course shell's escaped, plain-text mathematics formatter.
  function prose(parent, tag, cls, text) {
    const el = node(parent, tag, cls);
    if (window.App?.fmt) el.innerHTML = window.App.fmt(text);
    else el.textContent = text;
    return el;
  }
  function svg(parent, tag, attrs, text) {
    const el = set(document.createElementNS(ns, tag), attrs);
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, cls, text, action) {
    const el = node(parent, 'button', cls, text);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function prompt(parent, text) {
    if (text) prose(parent, 'div', 'wg-prompt', text);
  }
  function practice(root, q, hooks) {
    const a = q.activity, order = a.type === 'order', evidence = a.type === 'evidence';
    const items = a.items || q.options, key = a.correct || q.correct;
    const multiple = key.length > 1;
    const initial = items.map((_, i) => i);
    // If the author wrote the items in solution order, do not expose it on first open.
    if (order && key.every((item, i) => item === i)) initial.push(initial.shift());
    let sequence = initial.slice(), selected = new Set(), checked = false, active = [];
    const name = i => evidence ? '材料 ' + (i + 1) : label(i);
    prompt(root, a.prompt || (order ? '把各项调整到正确顺序。' : evidence ? '找出能够支持判断的材料。' : q.stem));
    const top = node(root, 'div', 'wg-guide');
    node(top, 'span', '', order ? '用 ↑ ↓ 调整顺序' : multiple ? '可选多项' : '选择一项');
    const status = node(top, 'span', 'wg-count');
    const list = node(root, 'div', 'wg-list');
    const result = set(node(root, 'div', 'wg-result'), {role:'status'});
    const footer = node(root, 'div', 'wg-action');
    const retry = button(footer, 'wg-reset', '重新作答', () => {
      hooks.onExplore?.();
      checked = false; selected.clear(); sequence = initial.slice();
      refresh(); root.scrollTop = 0;
    });
    const check = button(footer, 'wg-check', order ? '核对顺序' : evidence ? '核对证据' : '核对选择', () => {
      hooks.onExplore?.();
      checked = true;
      const pass = order ? key.every((id, i) => sequence[i] === id)
                         : selected.size === key.length && key.every(id => selected.has(id));
      refresh();
      result.classList.toggle('wg-pass', pass);
      node(result, 'strong', '', pass ? '回答正确' : '再想一想');
      const solution = order ? '正确顺序' : evidence ? '参考依据' : '正确选项';
      node(result, 'span', '', solution + '　' + key.map(name).join(order ? ' → ' : '、'));
      if (a.feedback) prose(result, 'div', 'wg-why', a.feedback);
      const dy = result.getBoundingClientRect().bottom - footer.getBoundingClientRect().top + 8;
      if (dy > 0) root.scrollTop += Math.min(dy, result.offsetTop - root.scrollTop);
      hooks.onGrade?.(pass);
    });
    const rows = items.map((text, id) => {
      const el = node(list, order ? 'div' : 'button', 'wg-item');
      const serial = node(el, 'span', 'wg-index', name(id));
      prose(el, 'span', 'wg-copy', text);
      const feedback = node(el, 'span', 'wg-mark');
      if (!order) {
        el.type = 'button';
        el.onclick = () => {
          hooks.onExplore?.(); checked = false;
          if (selected.has(id)) selected.delete(id);
          else { if (!multiple) selected.clear(); selected.add(id); }
          refresh();
        };
        return {el, feedback};
      }
      const controls = node(el, 'div', 'wg-shift');
      const arrows = [-1, 1].map(dir => {
        const b = button(controls, '', dir < 0 ? '↑' : '↓', () => {
          hooks.onExplore?.(); checked = false;
          const i = sequence.indexOf(id), next = i + dir;
          if (next < 0 || next >= items.length) return;
          [sequence[i], sequence[next]] = [sequence[next], sequence[i]];
          refresh();
          (b.disabled ? arrows[dir < 0 ? 1 : 0] : b).focus();
        });
        return set(b, {'aria-label':(dir < 0 ? '上移 ' : '下移 ') + name(id)});
      });
      return {el, feedback, arrows, serial};
    });
    function highlight() {
      // A hint placed on the correct option too early can give away the solution.
      rows.forEach(({el}, id) => el.classList.toggle('wg-focus', Boolean(checked && active?.includes(id))));
    }
    function refresh() {
      status.textContent = order ? '共 ' + sequence.length + ' 项' : '已选 ' + selected.size + ' 项';
      check.disabled = checked || (!order && !selected.size);
      retry.disabled = !order && !selected.size;
      result.hidden = !checked;
      result.replaceChildren();
      for (const [i, id] of sequence.entries()) {
        const {el, feedback, arrows, serial} = rows[id];
        const picked = selected.has(id), expected = order ? key[i] === id : key.includes(id);
        if (order) {
          if (list.children[i] !== el) list.insertBefore(el, list.children[i] || null);
          arrows[0].disabled = i === 0;
          arrows[1].disabled = i === items.length - 1;
          serial.title = '第 ' + (i + 1) + ' 位';
        } else el.setAttribute('aria-pressed', String(picked));
        el.classList.toggle('wg-selected', picked);
        el.classList.toggle('wg-right', checked && expected && (order || picked));
        el.classList.toggle('wg-wrong', checked && (!expected && (order || picked) || !order && expected && !picked));
        feedback.textContent = !checked ? '' : order ? expected ? '✓' : '移位'
          : picked ? expected ? '✓' : '错选' : expected ? '漏选' : '';
      }
      highlight();
    }
    refresh();
    return (index) => {
      const focus = q.steps[index]?.focus;
      if (active !== focus) { active = focus; if (checked) highlight(); }
    };
  }

  // Nice tick increments keep adjacent rounded labels distinct for normal exam data.
  function ticks(lo, hi, n) {
    const raw = (hi - lo) / n, unit = 10 ** Math.floor(Math.log10(raw));
    const step = [1,2,2.5,5,10].find(m => m * unit >= raw * .999999) * unit;
    const out = [];
    for (let i = 0; i <= n + 1; i++) {
      const x = (Math.ceil(lo / step - 1e-8) + i) * step;
      if (x > hi + step * 1e-8) break;
      if (Number.isFinite(x)) out.push(x);
    }
    return out;
  }
  function graph(canvas, a) {
    const [lo, hi] = a.x, p = a.parameter;
    const coeff = a.coeff?.slice();
    const fit = x => {
      if (coeff) {
        let y = 0;
        for (let i = coeff.length - 1; i >= 0; --i) y = y * x + coeff[i];
        return y;
      }
      let l = 0, r = a.points.length - 1;
      while (r - l > 1) {
        const mid = (l + r) >>> 1;
        if (a.points[mid][0] < x) l = mid; else r = mid;
      }
      const [x0,y0] = a.points[l], [x1,y1] = a.points[r];
      return lerp(y0, y1, (x - x0) / (x1 - x0));
    };
    const samples = coeff ? Array.from({length:301}, (_,i) => lerp(lo,hi,i / 300))
      : [lo, ...a.points.filter(([x]) => x > lo && x < hi).map(([x]) => x), hi];
    // Fix the scale for the entire parameter sweep. The polynomial is affine in
    // the one tunable coefficient, so its extrema over that coefficient are at the ends.
    let min = Infinity, max = -Infinity;
    for (const bound of p ? [p.min,p.max] : [0]) {
      if (p) coeff[p.index] = bound;
      for (const x of samples) {
        const y = fit(x); min = Math.min(min, y); max = Math.max(max, y);
      }
    }
    if (p) coeff[p.index] = p.value;
    const gap = (max - min) * .09 || Math.max(1, Math.abs(min) * .25);
    min -= gap; max += gap;
    const left = 85, right = 557, top = 44, bottom = 285;
    const X = x => lerp(left, right, (x - lo) / (hi - lo));
    const Y = y => lerp(bottom, top, (y - min) / (max - min));
    const axis = (value, axisLabel, x, y) => {
      const txt = svg(canvas, 'text', {x, y, 'text-anchor':axisLabel, class:'wg-axis-text'}, value);
      if (value.length > 7) set(txt, {textLength:axisLabel === 'end' ? 69 : 78, lengthAdjust:'spacingAndGlyphs'});
    };
    for (const x of ticks(lo, hi, 5)) {
      svg(canvas, 'line', {class: x === 0 ? 'wg-zero' : 'wg-rule', x1:X(x),x2:X(x),y1:top,y2:bottom});
      axis(val(x), 'middle', X(x), bottom + 25);
    }
    for (const y of ticks(min, max, 5)) {
      svg(canvas, 'line', {class:y === 0 ? 'wg-zero' : 'wg-rule', x1:left,x2:right,y1:Y(y),y2:Y(y)});
      axis(val(y), 'end', left - 12, Y(y) + 6);
    }
    svg(canvas,'text',{x:left,y:26,class:'wg-variable'},a.yLabel);
    svg(canvas,'text',{x:right,y:345,'text-anchor':'end',class:'wg-variable'},a.xLabel);
    svg(canvas,'path',{d:'M' + left + ' ' + top + 'V' + bottom + 'H' + right,class:'wg-frame'});
    const curve = svg(canvas,'polyline',{class:'wg-curve'});
    if (!coeff) for (const [x,y] of a.points) {
      if (x >= lo && x <= hi) svg(canvas,'circle',{cx:X(x),cy:Y(y),r:4,fill:'#cffaff'});
    }
    const guides = svg(canvas,'path',{class:'wg-project'});
    const glow = svg(canvas,'circle',{r:16,fill:'#ffce6634'});
    const point = svg(canvas,'circle',{r:7,fill:'#ffcf67',stroke:'#ffffe4','stroke-width':2});
    let parameter = null;
    return (progress, value) => {
      if (parameter !== value) {
        if (p) coeff[p.index] = value;
        parameter = value;
        curve.setAttribute('points',samples.map(x => X(x).toFixed(2) + ',' + Y(fit(x)).toFixed(2)).join(' '));
      }
      const x = lerp(lo, hi, progress), y = fit(x), cx = X(x), cy = Y(y);
      set(glow,{cx,cy}); set(point,{cx,cy});
      guides.setAttribute('d','M' + left + ' ' + cy + 'H' + cx + 'V' + bottom);
      return a.yLabel + ' = ' + val(y);
    };
  }

  const colors = {white:'#f0ecff',cyan:'#75e7fb',gold:'#ffd379',red:'#ff8d84',green:'#86e6b5',purple:'#bba5ff'};
  const dims = {
    line:['x1','y1','x2','y2'],arrow:['x1','y1','x2','y2'],text:['x','y'],
    rect:['x','y','width','height'], circle:['cx','cy','r'], polyline:[]
  };
  function sample(seq, t) {
    if (!Array.isArray(seq)) return seq;
    const at = t * (seq.length - 1), i = Math.min(seq.length - 2, Math.floor(at));
    return lerp(seq[i],seq[i+1],at-i);
  }
  function model(canvas, a) {
    const shapes = a.shapes.map(s => {
      const color = colors[s.tone] || colors.cyan;
      const g = svg(canvas,'g',{class:'wg-shape'});
      const isText = s.kind === 'text', arrow = s.kind === 'arrow';
      const element = svg(g,arrow ? 'line' : s.kind,isText ? {
        fill:color, 'text-anchor':'middle','dominant-baseline':'central', class:'wg-label'
      } : {fill:s.filled ? color : 'none','fill-opacity':.34,stroke:color,'stroke-width':3,
        'stroke-linejoin':'round','stroke-linecap':'round','stroke-dasharray':s.dash ? '8 8' : 'none'},isText ? s.text : null);
      const head = arrow ? svg(g,'polygon',{fill:color}) : null;
      const geometry = dims[s.kind];
      const dynamic = geometry.some(k => Array.isArray(s[k])) ||
        (s.kind === 'polyline' && s.points.some(([x,y]) => Array.isArray(x) || Array.isArray(y)));
      function update(t) {
        const v = {};
        for (const k of geometry) v[k] = sample(s[k],t);
        if (s.kind === 'polyline') {
          v.points = s.points.map(([x,y]) => sample(x,t) + ',' + sample(y,t)).join(' ');
        } else if (arrow) {
          const dx = v.x2 - v.x1, dy = v.y2 - v.y1, len = Math.hypot(dx,dy);
          const trim = Math.min(15,len*.52) / (len || 1);
          head.setAttribute('points',[
            [v.x2,v.y2],[v.x2-trim*(dx+dy*.46),v.y2-trim*(dy-dx*.46)],
            [v.x2-trim*(dx-dy*.46),v.y2-trim*(dy+dx*.46)]
          ].map(pt => pt.join(',')).join(' '));
          v.x2 -= trim * dx * .7; v.y2 -= trim * dy * .7;
          element.setAttribute('opacity', len > .01 ? '1' : '0');
        }
        set(element,v);
      }
      update(0);
      return {g, update:dynamic ? update : null};
    });
    let previous;
    return (progress, _, focus) => {
      shapes.forEach(({g, update},i) => {
        if (focus !== previous) g.classList.toggle('wg-lit', Boolean(focus?.includes(i)));
        if (update) update(progress);
      });
      previous = focus;
    };
  }

  function simulation(root, q, hooks) {
    const a = q.activity, chart = a.type === 'graph', param = chart ? a.parameter : undefined;
    const range = chart ? a.x : a.phaseRange || [0,100];
    const title = chart ? a.xLabel : a.phaseLabel || '演示进度';
    const suffix = !chart && !a.phaseRange ? '%' : '';
    prompt(root, a.prompt);
    const stage = node(root,'div','wg-stage');
    const canvas = svg(stage,'svg',{viewBox:'0 0 600 360',role:'img','aria-label':a.title || q.title});
    const draw = chart ? graph(canvas,a) : model(canvas,a);
    const controls = node(root,'div','wg-controls');
    const head = node(controls,'div','wg-readings');
    const live = node(head,'span','wg-value');
    const reading = node(head,'span','wg-dependent');
    let index = 0, auto = 0, hand = null, parameter = param?.value;
    const reset = button(head,'wg-reset','恢复题设',() => {
      hand = null; parameter = param?.value; render();
    });
    reset.title = '回到当前讲解位置及原题参数';
    const slider = (parent, text, low, high, oninput) => {
      const input = set(node(parent,'input','wg-range'), {type:'range', min:low,max:high,step:'any','aria-label':text});
      input.oninput = () => oninput(input.valueAsNumber);
      return input;
    };
    function move(t) {
      hand = clamp(t);
      hooks.onExplore?.(); render();
    }
    const cursor = slider(controls,title,range[0],range[1],x => move((x-range[0])/(range[1]-range[0])));
    if (chart) {
      canvas.classList.add('wg-clickable');
      const scrub = e => {
        const transform = canvas.getScreenCTM();
        if (!transform) return;
        const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(transform.inverse()).x;
        move((x - 85) / (557 - 85));
      };
      canvas.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        canvas.setPointerCapture(e.pointerId); scrub(e);
      };
      canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) scrub(e); };
    }
    let setting, settingValue;
    if (param) {
      const rail = node(controls,'label','wg-param');
      node(rail,'span','',param.label);
      setting = slider(rail,param.label,param.min,param.max,x => {
        hand = hand ?? auto;
        parameter = x; hooks.onExplore?.(); render();
      });
      settingValue = node(rail,'span','');
    }
    const show = (field, value) => {
      if (field.textContent !== value) field.textContent = value;
    };
    function render() {
      const t = hand ?? auto, x = lerp(range[0],range[1],t);
      cursor.value = String(x); cursor.setAttribute('aria-valuetext',val(x) + suffix);
      show(live,title + ' = ' + val(x) + suffix);
      if (param) {setting.value = String(parameter); show(settingValue,val(parameter));}
      const y = draw(t,parameter,q.steps[index].focus);
      if (chart) show(reading,y);
      reset.disabled = hand === null;
    }
    let initial = true;
    return (i, progress, force) => {
      const span = q.steps[i].span || [i / q.steps.length, (i + 1) / q.steps.length];
      const t = clamp(lerp(span[0],span[1],clamp(progress)));
      const changed = initial || index !== i || t !== auto;
      index = i; auto = t; initial = false;
      if (force) { hand = null; parameter = param?.value; }
      if ((changed || force) && hand === null) render();
    };
  }

  window.Widgets = {
    create(container, q, hooks = {}) {
      const type = q.activity.type;
      const visual = type === 'graph' || type === 'model';
      const root = node(container,'section','wg wg-' + type + (visual ? ' wg-visual' : ' wg-practice'));
      root.setAttribute('aria-label',q.activity.title || '互动探究');
      const paint = (visual ? simulation : practice)(root,q,hooks);
      let disposed = false;
      paint(0,0,true);
      return {
        sync(index, progress, force = false) {
          if (!disposed && q.steps[index]) paint(index,progress,force);
        },
        destroy() {disposed = true;root.remove();}
      };
    }
  };
})();
