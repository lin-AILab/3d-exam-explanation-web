// Online only. Retain the classroom's step guard, bookmarks and single media clock.
;(() => {
 const cache = new Map();
 let request, generation = 0, nextTimer, slowTimer, blocked = false, state = 'idle';
 const status = document.createElement('div');
 status.id = 'lessonAudioStatus';
 status.hidden = true;
 status.dataset.state = state;
 status.innerHTML = '<span role="status" aria-live="polite"></span>'+
   '<button type="button" id="retryLessonAudio">重试</button>'+
   '<button type="button" id="useLessonCaptions">用字幕继续</button>';
 $('console').append(status);
 const retry = $('retryLessonAudio'), captions = $('useLessonCaptions');
 const silentObservation = () => +$('speed').value < .25;
 const waiting = () => state === 'loading' || state === 'error';
 function display(){
   status.hidden = !waiting() || silentObservation();
 }
 function changeState(value){
   clearTimeout(slowTimer);
   state = status.dataset.state = value;
   retry.hidden = captions.hidden = value !== 'error';
   status.firstChild.textContent = value === 'error' ? '讲解录音加载失败' :
     value === 'loading' ? '正在加载本题录音…' : '';
   display();
   if(value === 'loading')slowTimer = setTimeout(() => {
     status.firstChild.textContent = '录音仍在加载…';
     retry.hidden = captions.hidden = false;
   }, 8000);
 }

 // Keep at most one transfer in flight. Promote a matching prefetch on entry.
 function cancelRequest(){
   request?.controller.abort();
   request = null;
 }
 async function download(q, job, reload){
   const {signal} = job.controller;
   const timer = setTimeout(() => job.controller.abort(), 120000);
   try{
     const response = await fetch(job.src, {
       signal, mode:'same-origin', cache:reload ? 'reload' : 'force-cache',
       priority:job.background ? 'low' : 'high'
     });
     if(!response.ok)throw new Error('Recording HTTP ' + response.status);
     const data = await response.arrayBuffer();
     const bytes = new Uint8Array(data);
     // Same MP3 format and duration bound as teacher.py. Reject partial bodies
     // and HTML error pages before the player could mistake EOF for lesson end.
     if(bytes[0] !== 0xff || bytes[1] !== 0xf3 ||
        Math.abs(data.byteLength - q.sync.seconds * 6000) > 1500)
       throw new Error('Incomplete recording');
     if(window.crypto?.subtle){
       const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
       const hash = Array.from(digest, b => b.toString(16).padStart(2,'0')).join('');
       if(hash !== q.teacherSha256)throw new Error('Recording mismatch');
     }
     if(signal.aborted)throw new Error('Cancelled recording');
     const blob = new Blob([data], {type:'audio/mpeg'});
     cache.set(job.src, blob);
     if(cache.size > 4)cache.delete(cache.keys().next().value);
     return blob;
   }finally{
     clearTimeout(timer);
     if(request === job)request = null;
   }
 }
 function acquire(q, background = false, reload = false){
   const src = q.audioSrc;
   if(reload)cache.delete(src);
   if(!reload && request && request.src === src){
     if(!background)request.background = false;
     return request.result;
   }
   if(!background)cancelRequest();
   if(cache.has(src)){
     const blob = cache.get(src);
     cache.delete(src);
     cache.set(src, blob);
     return Promise.resolve(blob);
   }
   const job = request = {src, background, controller:new AbortController()};
   job.result = download(q, job, reload);
   return job.result;
 }
 window.prefetchLessonAudio = (y, number) => {
   const connection = navigator.connection;
   const q = papers[y]?.questions[number - 1];
   if(!q?.audioSrc || request || cache.has(q.audioSrc) || localVoice?.loaded() ||
      document.hidden || navigator.onLine === false || connection?.saveData ||
      ['slow-2g','2g','3g'].includes(connection?.effectiveType))return;
   // Speculation never updates the UI or starts playback.
   acquire(q, true).catch(() => {});
 };
 track.addEventListener('playing', () => {
   const ticket = generation;
   clearTimeout(nextTimer);
   const warmNext = () => {
     if(ticket === generation && !lab.hidden && running && !dwell &&
        !track.paused && state === 'ready')window.prefetchLessonAudio(year, n + 1);
   };
   nextTimer = setTimeout(() => {
     if(window.requestIdleCallback)window.requestIdleCallback(warmNext, {timeout:2000});
     else warmNext();
   }, 1600);
 });

 const release = clearAudio, classroomTick = tick, updatePlayer = player;
 clearAudio = function(){
   ++generation;
   clearTimeout(nextTimer);
   if(request && !request.background)cancelRequest();
   changeState('idle');
   release();
 };
 // Do not fall back to a wall clock after a slow transfer, decoding failure,
 // or a stalled media element. Only the learner can choose subtitle playback.
 captionFallback = function(){
   if(lab.hidden || !rows.length || !['loading','ready'].includes(state))return;
   ++playId;
   cache.delete(question().audioSrc);
   clearAudio();
   changeState('error');
   player();
 };
 function attachRecording(blob){
   blobURL = URL.createObjectURL(blob);
   track.src = blobURL;
   track.muted = !voice;
   track.playbackRate = Math.max(.25, +$('speed').value);
   track.load();
   if(secs)track.currentTime = secs;
   changeState('ready');
 }
 setAudio = async function(reload = false){
   const ticket = ++generation;
   const q = question();
   const custom = localVoice?.recording(year + '_' + n);
   if(audioFailed){
     showCaption = getPref('cc', true);
     reload = true;
   }
   audioFailed = false;
   changeState('loading');
   try{
     if(custom)cancelRequest();
     const blob = custom || await acquire(q, false, reload);
     if(ticket !== generation || lab.hidden || q !== question())return;
     attachRecording(blob);
     // launch() and voice pack changes perform their own synchronous setup.
     if(!custom){
       last = performance.now();
       if(running && !dwell && !scrubbing && !silentObservation())playLessonAudio(++playId);
       player();
       localVoice?.refresh();
     }
   }catch{
     if(ticket === generation)captionFallback();
   }
 };
 tick = function(now){
   // Sleep while waiting, even if a retry prompt is left open for minutes.
   blocked = running && !lab.hidden && !dwell && waiting() && !silentObservation();
   if(!blocked)classroomTick(now);
 };
 player = function(){
   updatePlayer();
   display();
   if(blocked && (!waiting() || silentObservation() || !running)){
     blocked = false;
     if(running && !lab.hidden){
       last = performance.now();
       cancelAnimationFrame(frame);
       frame = requestAnimationFrame(tick);
     }
   }
   if(waiting() && !silentObservation()){
     const button = $('audio');
     button.title = state === 'error' ? '重试播放录音' :
       (voice ? '加载后静音' : '加载后开启声音');
     button.setAttribute('aria-label', button.title);
   }
 };
 retry.onclick = () => {
   if(!waiting())return;
   setAudio(true);
   if(localVoice?.loaded() && blobURL && running && !dwell && !silentObservation())
     playLessonAudio(++playId);
   player();
 };
 const toggleSound = $('audio').onclick;
 $('audio').onclick = () => state === 'error' ? retry.click() : toggleSound();
 captions.onclick = () => {
   if(!waiting())return;
   ++playId;
   clearAudio();
   changeState('captions');
   audioFailed = showCaption = true;
   last = performance.now();
   if($('caption8'))$('caption8').checked = true;
   player();
   localVoice?.refresh();
 };
})();
