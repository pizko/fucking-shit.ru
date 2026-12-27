// Уровень 9: страница замечает посетителя и постепенно сходит с ума.
(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const scene=$('#fear'),wire=$('.wire'),title=document.title
 const canvas=$('#monster'),ctx=canvas.getContext('2d')
 const img=src=>{const i=new Image();i.src=src;return i}
 let base,calm,scream
 let on=false,start=0,timers=[],undo=[],raf=0,broken=false,faking=false,left=0,rage=0
 let px=0,py=0,lx=0,ly=0,scrolled=false,shown=0
 const secs=()=>(performance.now()-start)/1000
 const after=(s,f)=>timers.push(setTimeout(()=>on&&f(),s*1000))
 const clean=new Map(all('#fear h2,#fear nav a,#people,#alone,#lostWho').map(n=>[n,n.innerHTML]))
 const set=(node,text)=>{undo.push(()=>node.innerHTML=clean.get(node));node.textContent=text}
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c
 const seconds=n=>n+' '+plural(n,'секунду','секунды','секунд')
 const clock=()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})

 // ---------- звук: сердце, шёпот, крик. Молчит вместе с основным треком ----------
 let ac,master,noise
 function audio(){
  if(!ac){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC)return
   ac=new AC();master=ac.createGain();master.gain.value=0
   const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=14
   master.connect(lim).connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
   const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  gate()
 }
 function gate(){if(master)master.gain.setTargetAtTime(on&&!track.paused?1:0,ac.currentTime,.015)}
 track.addEventListener('playing',()=>{if(on)audio()})
 track.addEventListener('pause',gate)
 const live=()=>on&&ac&&ac.state==='running'&&!track.paused
 function thump(at,vol){
  const o=ac.createOscillator(),g=ac.createGain()
  o.frequency.setValueAtTime(78,at);o.frequency.exponentialRampToValueAtTime(36,at+.13)
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+.24)
  o.connect(g).connect(master);o.start(at);o.stop(at+.26)
 }
 function heart(){
  const pace=Math.max(.46,1.25-secs()/95)
  if(live()){const t=ac.currentTime+.02,v=Math.min(.75,.22+secs()/110);thump(t,v);thump(t+pace*.27,v*.65)}
  after(pace,heart)
 }
 function whisper(){
  if(live()){
   const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime
   s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=5
   g.gain.setValueAtTime(0,t)
   let at=t
   for(let i=0,n=6+Math.random()*9;i<n;i++){
    f.frequency.setValueAtTime(900+Math.random()*3400,at)
    g.gain.linearRampToValueAtTime(.1+Math.random()*.16,at+.03);g.gain.linearRampToValueAtTime(.004,at+.09+Math.random()*.05)
    at+=.13+Math.random()*.13
   }
   let out=g
   if(ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=Math.random()<.5?-1:1;g.connect(out)}
   s.connect(f).connect(g);out.connect(master);s.start(t);s.stop(at+.2)
  }
  after(Math.max(2.5,9-secs()/12)+Math.random()*4,whisper)
 }
 function shriek(){
  if(!live())return
  const t=ac.currentTime,g=ac.createGain()
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.025);g.gain.setValueAtTime(.5,t+.55);g.gain.exponentialRampToValueAtTime(.001,t+1.5)
  g.connect(master)
  for(const hz of[311,329,466,698,739,1244]){
   const o=ac.createOscillator(),v=ac.createGain();o.type='sawtooth';v.gain.value=.13
   o.frequency.setValueAtTime(hz*.6,t);o.frequency.exponentialRampToValueAtTime(hz*1.5,t+.1);o.frequency.exponentialRampToValueAtTime(hz*.42,t+1.5)
   o.connect(v).connect(g);o.start(t);o.stop(t+1.55)
  }
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=noise;v.gain.value=.4;s.connect(v).connect(g);s.start(t);s.stop(t+1.55)
 }

 // ---------- лицо в мониторе ----------
 function face(im,alpha,t,force){
  if(alpha<=.01||!im.complete||!im.naturalWidth)return
  const X=258,Y=62,W=312,H=256,w=W*(1.02+.05*Math.sin(t*.7)+force*.22),h=w*1.18
  const ox=X+(W-w)/2+lx*20,oy=Y-14-force*24+ly*11,step=3
  ctx.globalAlpha=alpha
  for(let y=0;y<h;y+=step){
   const wave=Math.sin(y*.045+t*1.6)*(1.5+rage*7)+Math.sin(y*.16-t*4)*rage*4+(Math.random()<rage*.05?(Math.random()-.5)*60:0)
   ctx.drawImage(im,0,y/h*1090,920,step/h*1090+1,ox+wave,oy+y,w,step+.6)
  }
  ctx.globalAlpha=1
 }
 function draw(now){
  raf=0
  if(!on)return
  if(!off)raf=requestAnimationFrame(draw)
  if(now-shown<38||document.hidden)return
  shown=now
  if(!base.complete||!base.naturalWidth)return
  const t=now/1000,s=secs()
  lx+=(px-lx)*.07;ly+=(py-ly)*.07
  rage=Math.min(1,Math.max(0,(s-10)/65))
  const pulse=off?0:Math.max(0,Math.sin(t*.55)*Math.sin(t*.83+1))
  const cry=Math.min(1,Math.max(0,pulse*1.5-.75+rage*.7))
  ctx.drawImage(base,0,0,836,470)
  ctx.save();ctx.beginPath()
  if(ctx.roundRect)ctx.roundRect(263,67,301,247,[38,38,46,46]);else ctx.rect(268,72,290,236)
  ctx.clip()
  const there=Math.min(1,s/9)
  ctx.fillStyle='rgba(5,1,0,'+there*.88+')';ctx.fillRect(250,50,340,280)
  face(calm,there*(1-cry*.85),t,0);face(scream,cry*there,t,cry)
  const v=ctx.createRadialGradient(414,185,60,414,190,205)
  v.addColorStop(0,'rgba(10,2,0,0)');v.addColorStop(1,'rgba(4,0,0,.96)')
  ctx.fillStyle=v;ctx.fillRect(250,50,340,280)
  ctx.fillStyle='rgba(0,0,0,.26)';for(let y=62+t*9%4;y<322;y+=4)ctx.fillRect(250,y,340,1.4)
  ctx.restore()
 }

 // ---------- страница портится ----------
 const junk='ртовыгаъьыщжѣ'
 function rot(){
  const nodes=[],w=document.createTreeWalker(scene,NodeFilter.SHOW_TEXT)
  while(w.nextNode()){const p=w.currentNode.parentElement;if(w.currentNode.data.trim().length>3&&!p.closest('.wall,#pause,#soundSwitch,.typed,.wire'))nodes.push(w.currentNode)}
  for(let k=0;k<1+rage*7;k++){
   const n=pick(nodes);if(!n||n.rotting)continue
   const old=n.data,bad=[...old].map(c=>/[а-яё]/i.test(c)&&Math.random()<.22+rage*.4?(Math.random()<.5?pick(junk):c.toUpperCase()):c).join('')
   n.rotting=true;n.data=bad
   setTimeout(()=>{if(n.data===bad)n.data=old;n.rotting=false},off?1600:260+Math.random()*900)
  }
  after(off?9:Math.max(.7,4-secs()/22),rot)
 }
 const queue=[];let typing=false
 function write(text){queue.push(text);if(!typing)next()}
 function next(){
  const text=queue.shift()
  if(!text||!on){typing=false;return}
  typing=true
  const p=document.createElement('p');p.className='typed'
  $('#entry .note').append(p);undo.push(()=>p.remove())
  wire.classList.add('typed-wire')
  let i=0
  const step=()=>{
   i++;p.textContent=wire.textContent=text.slice(0,i)
   if(i<text.length)after(off?.001:.035+Math.random()*.075,step)
   else after(2.4,next)
  }
  step()
 }
 function presence(strength,hold){
  const d=document.createElement('div');d.className='presence';d.setAttribute('aria-hidden','true')
  document.body.append(d)
  d.animate([{opacity:0,transform:'scale(1)'},{opacity:strength,offset:.6},{opacity:0,transform:'scale(1.14)'}],{duration:hold*1000,easing:'ease-in-out'}).onfinish=()=>d.remove()
 }
 function scare(){
  if(off)return
  const d=document.createElement('div');d.className='scare';d.setAttribute('aria-hidden','true')
  const i=document.createElement('i');d.append(i);document.body.append(d)
  shriek();if(navigator.vibrate)try{navigator.vibrate([400,60,300])}catch{}
  const frames=[{transform:'scale(.72)'},{transform:'scale(1.06)',offset:.09}]
  for(let k=2;k<18;k++)frames.push({transform:`translate(${(Math.random()-.5)*5}%,${(Math.random()-.5)*4}%) scale(${1.06+k*.022}) rotate(${(Math.random()-.5)*5}deg)`})
  i.animate(frames,{duration:1150,fill:'forwards'})
  d.animate([{opacity:1},{opacity:1,offset:.78},{opacity:0}],{duration:1350}).onfinish=()=>d.remove()
 }
 function script(){
  const device=matchMedia('(pointer:coarse)').matches?'с телефона':'с компьютера'
  let been=1
  try{been=Number(localStorage.fearVisits||0)+1;localStorage.fearVisits=been}catch{}
  after(5,()=>write(been>1?'Ты вернулся. Уже '+been+'-й раз. Я считал.':'Кто-то открыл страницу '+device+'. Сидит и читает.'))
  after(11,()=>{set($('#people'),'000003');presence(.16,5)})
  after(14,()=>write('Сейчас '+clock()+'. Ты думаешь, что в комнате один.'))
  after(19,()=>scene.classList.add('m1'))
  after(21,()=>{$('#lostFace').classList.add('found');set($('#lostWho'),'Нашёл. Тебе идёт.')})
  after(24,()=>write('Не оборачивайся.'))
  after(27,()=>{const h=$('#fear h2');h.classList.add('typed');undo.push(()=>h.classList.remove('typed'));set(h,'Оно смотрит не в экран. Оно смотрит из него.')})
  after(31,()=>['НЕ','НАДО','БЫЛО','СЮДА','ЗАХОДИТЬ'].forEach((w,i)=>after(i*.7,()=>set(all('#fear nav a')[i],w))))
  after(35,()=>{set($('#people'),'000007');set($('#alone'),'Мы живём один.');presence(.3,4)})
  after(38,()=>write('Ты здесь уже '+seconds(Math.round(secs()))+'. '+(scrolled?'Листал вниз, искал, где это кончается.':'Даже не пошевелился. Правильно.')))
  after(44,()=>scene.classList.add('m2'))
  after(47,()=>write('Они говорят твоим голосом. Прислушайся.'))
  after(56,()=>{set($('#people'),'999999');write('ОНО УЖЕ НЕ В МОНИТОРЕ')})
  after(63,scare)
  after(67,()=>write('Показалось.'))
  const later=['Моргни. Когда ты моргаешь, оно ближе.','Это не музыка. Это дом.','Почему у тебя моё лицо?','РтовыоГОтваывортгримыв','Ты перечитываешь. Строчки уже другие.','Мама положила трубку. Мамы нет дома.','Кнопка не работает. Никогда не работала.']
  let n=0
  const more=()=>{write(later[n++%later.length]);if(n%3===0)presence(.4,3);after(13,more)}
  after(76,more)
  after(3,rot);after(1,heart);after(8,whisper)
  const back=()=>{let s=11820-Math.floor(secs()*(1+rage*6));if(s<0)s=0;const x=[s/3600,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':');$('#dead3').textContent=[x,x,x].join(' · ');after(off?1:.25,back)}
  undo.push(()=>$('#dead3').textContent='03:17:00 · 03:17:00 · 03:17:00');back()
  // трек плывёт, как зажёванная кассета
  track.preservesPitch=track.webkitPreservesPitch=false
  const drift=()=>{track.playbackRate=1-rage*.16+Math.sin(secs()*.9)*.05*rage;after(.2,drift)};drift()
 }

 function enter(){
  leave()
  on=true;start=performance.now();scrolled=false;rage=0
  base=base||img('reflection.webp');calm=calm||img('face-calm.webp');scream=scream||img('face-scream.webp')
  script()
  if(off){const still=()=>{shown=0;draw(performance.now());after(1,still)};still()}
  else raf=requestAnimationFrame(draw)
  if(!track.paused)audio()
 }
 function leave(){
  on=false;faking=false
  timers.forEach(clearTimeout);timers=[];queue.length=0;typing=false
  cancelAnimationFrame(raf)
  while(undo.length)undo.pop()()
  wire.innerHTML=wireHTML;wire.classList.remove('typed-wire')
  scene.classList.remove('m1','m2');$('#lostFace').classList.remove('found')
  all('.scare,.presence').forEach(x=>x.remove())
  $('#retro').inert=false;document.title=title;track.playbackRate=1;gate()
 }
 const wireHTML=wire.innerHTML

 // ---------- первый побег ненастоящий ----------
 const go=toggle.onclick
 toggle.onclick=()=>{
  if(faking)return
  if(level!==8||broken||off){broken=false;go();return}
  broken=faking=true
  const muted=quiet
  quiet=true;track.pause()
  $('#stage').hidden=true;$('#retro').hidden=false;$('#retro').inert=true
  document.documentElement.className='';toggle.textContent=levels[0].label;window.scrollTo(0,0)
  after(3.2,()=>{
   document.documentElement.className='fear'
   $('#retro').hidden=true;$('#retro').inert=false;$('#stage').hidden=false
   quiet=muted;faking=false
   if(!muted)track.play().then(()=>{gate();scare()},scare);else scare()
   scene.classList.add('m1','m2');start-=30000
   toggle.textContent='Разорвать петлю. По-настоящему'
   queue.length=0;write('Ты правда думал, что вышел?')
  })
 }
 addEventListener('pointermove',e=>{px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1},{passive:true})
 addEventListener('scroll',()=>{if(on&&scrollY>150)scrolled=true},{passive:true})
 document.addEventListener('visibilitychange',()=>{
  if(!on)return
  if(document.hidden){left=Date.now();document.title='не уходи'}
  else{document.title=title;const n=Math.round((Date.now()-left)/1000);if(left&&n>1)write('Тебя не было '+seconds(n)+'. Я всё это время смотрел с этой стороны.')}
 })
 let votes=0
 window.echoVote=()=>{$('#echo').textContent=['Ответ принят вчера в 03:17.','Они тоже тебя слышат.','Не так громко.','Ты нажал не сам.'][votes++%4];if(on&&votes%4===0)presence(.6,1.8)}
 window.madness=yes=>{broken=false;yes?enter():leave()}
 if(level===8)enter()
})()
