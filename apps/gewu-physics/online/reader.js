// Only warm a neighbouring spread after the visible pages have settled.
;(() => {
 const recent = new Map();
 let turnTimer, hoverTimer, hovered, spread = 0;
 const pageImages = () => [...book.querySelectorAll('img.scan')];
 const decoded = image => image.decode ? image.decode().catch(() => {}) : Promise.resolve();
 async function scheduleSpread(){
   const ticket = ++spread;
   clearTimeout(turnTimer);
   const current = pageImages();
   await Promise.all(current.map(decoded));
   if(ticket !== spread || current.some(image => !image.naturalWidth))return;
   turnTimer = setTimeout(() => {
     const connection = navigator.connection;
     if(!lab.hidden || document.hidden || navigator.onLine === false ||
        connection?.saveData || /2g|3g/.test(connection?.effectiveType))return;
     const step = bookSingle() ? 1 : 2;
     const next = (Math.floor(pg / step) + 1) * step;
     for(const j of pages().slice(next, next + step).flat()){
       const url = question(j)?.img;
       if(!url || recent.has(url))continue;
       const image = new Image();
       image.fetchPriority = 'low';
       image.onerror = () => recent.delete(url);
       image.src = url;
       recent.set(url, image);
       if(recent.size > 6)recent.delete(recent.keys().next().value);
     }
   }, 2000);
 }
 new MutationObserver(scheduleSpread).observe(book, {childList:true});
 function cancelHover(){
   clearTimeout(hoverTimer);
   hovered = null;
 }
 function intent(event){
   const block = event.target.closest('.qblock[data-q]');
   if(!block || block === hovered)return;
   cancelHover();
   hovered = block;
   hoverTimer = setTimeout(() => {
     if(lab.hidden && book.contains(block))window.prefetchLessonAudio(year, +block.dataset.q);
   }, 300);
 }
 book.addEventListener('pointermove', intent);
 book.addEventListener('focusin', intent);
 book.addEventListener('pointerleave', cancelHover);
 book.addEventListener('focusout', cancelHover);

 // Retry the exact image in place, without reloading the question or its clock.
 document.addEventListener('error', event => {
   const image = event.target;
   if(!(image instanceof HTMLImageElement) || !image.isConnected ||
      !image.getAttribute('src')?.startsWith('media/') || image.nextElementSibling?.matches('.onlineRetry'))return;
   const retry = document.createElement('button');
   retry.className = 'onlineRetry';
   retry.textContent = '题图加载失败 · 点击重试';
   retry.onclick = e => {
     e.stopPropagation();
     retry.remove();
     const url = new URL(image.src);
     url.searchParams.set('retry', Date.now());
     image.src = 'media/' + url.pathname.split('/').pop() + url.search;
   };
   image.after(retry);
 }, true);
 function route(target){
   if(!target){
     if(!lab.hidden)back();
     return;
   }
   const [y, j] = target;
   year = y;
   launch(j, true);
   haltPlay();
   endFlight();
 }
 if(window.openingQuestion)route(window.openingQuestion);
 else scheduleSpread();
 window.addEventListener('hashchange', () => route(window.readQuestionLink()));
 const ready = pageImages().map(decoded);
 Promise.race([Promise.all(ready), new Promise(resolve => setTimeout(resolve, 1100))])
   .then(() => document.documentElement.classList.remove('openingLesson'));
})();
