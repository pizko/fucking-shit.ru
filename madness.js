// Уровень «безумие»: надписи замечают посетителя, печатаются и гниют. Фон и лицо не трогаем.
(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const wire=$('.wire'),wireHTML=wire.innerHTML,title=document.title
 const clean=new Map(all('#fear h2,#fear nav a,#people,#alone,#lostWho').map(n=>[n,n.innerHTML]))
 let on=false,start=0,timers=[],left=0,scrolled=false,typing=false,votes=0
 const queue=[]
 const after=(s,f)=>timers.push(setTimeout(()=>on&&f(),s*1000))
 const set=(node,text)=>{node.textContent=text}
 const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c
 const seconds=n=>n+' '+plural(n,'секунду','секунды','секунд')
 function write(text){queue.push(text);if(!typing)next()}
 function next(){
  const text=queue.shift()
  if(!text||!on){typing=false;return}
  typing=true
  const p=document.createElement('p');p.className='typed'
  $('#entry .note').append(p);wire.classList.add('typed-wire')
  let i=0
  const step=()=>{
   i=off?text.length:i+1
   p.textContent=wire.textContent=text.slice(0,i)
   if(i<text.length)after(.035+Math.random()*.075,step)
   else after(2.4,next)
  }
  step()
 }
 const secs=()=>(performance.now()-start)/1000
 const rage=()=>Math.min(1,Math.max(0,(secs()-10)/65))
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const junk='ртовыгаъьыщжѣ'
 function rot(){
  const nodes=[],w=document.createTreeWalker($('#fear'),NodeFilter.SHOW_TEXT)
  while(w.nextNode()){const n=w.currentNode;if(n.data.trim().length>3&&!n.parentElement.closest('.wall,.typed,.wire,.dead'))nodes.push(n)}
  for(let k=0;k<1+rage()*7;k++){
   const n=pick(nodes);if(n.rotting)continue
   const old=n.data,bad=[...old].map(c=>/[а-яё]/i.test(c)&&Math.random()<.22+rage()*.4?(Math.random()<.5?pick(junk):c.toUpperCase()):c).join('')
   n.rotting=true;n.data=bad
   setTimeout(()=>{if(n.data===bad)n.data=old;n.rotting=false},260+Math.random()*900)
  }
  after(Math.max(.7,4-secs()/22),rot)
 }
 function back(){
  const s=Math.max(0,11820-Math.floor(secs()*(1+rage()*6)))
  const x=[s/3600,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':')
  $('#dead3').textContent=[x,x,x].join(' · ');after(.25,back)
 }
 function enter(){
  leave();on=true;start=performance.now()
  const device=matchMedia('(pointer:coarse)').matches?'с телефона':'с компьютера'
  let been=1
  try{been=Number(localStorage.fearVisits||0)+1;localStorage.fearVisits=been}catch{}
  if(!off){after(3,rot);back()}
  after(5,()=>write(been>1?'Ты вошёл '+been+'-й раз. Но ни разу не вышел.':'Кто-то читает мой дневник '+device+'. Буквы видно с обеих сторон.'))
  after(14,()=>write('Сейчас '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+'. Это время уже было, только громче.'))
  after(21,()=>set($('#lostWho'),'Оно мне жало.'))
  after(24,()=>write('У тишины сегодня острые края.'))
  after(27,()=>set($('#fear h2'),'Я один здесь нормальный.'))
  after(31,()=>['НЕ','НАДО','БЫЛО','СЮДА','ЗАХОДИТЬ'].forEach((w,i)=>after(i*.7,()=>set(all('#fear nav a')[i],w))))
  after(35,()=>{set($('#people'),'000000');set($('#alone'),'Меня не посчитали.')})
  after(38,()=>write('Ты здесь уже '+seconds(Math.round((performance.now()-start)/1000))+'. '+(scrolled?'Дна нет, я проверял.':'Шесть из них были не твои.')))
  after(47,()=>write('Я закрыл глаза, а видно стало лучше.'))
  after(56,()=>write('ПОЛ ПОМНИТ КАЖДЫЙ ШАГ'))
  after(67,()=>write('Я выпрямил улицу. К утру она опять согнулась.'))
  after(18.5,()=>write('Оымгл вотыр. Оымгл. Ну ты понял.'))
  after(30,()=>write('агырт-ма агырт-ма ОТКРОЙ агырт-ма'))
  after(52,()=>write('шесть шесть семь шесть шызть шзть шт'))
  after(61,()=>write('ъЪъ НЕ ТРОГАЙ ъЪъ'))
  const later=['Я пересчитал пальцы. Сошлось. Это и подозрительно.','я я я й а я я йа я','Во рту вкус чужого имени.','тгыворю нармально это ты слышыш криво','РтовыоГОтваывортгримыв','Стены стоят, только пока я на них злюсь.','вныз вныз вныз ВВЕРХ вныз','Снег идёт вверх. Я никому не говорю.','мгла глам лгам алмг. Собери сам.','Зубы встали в очередь.','кто кто кто кто кто кто я','Я спокоен. Я спокоен. Я спокоин. Я спкн.','ыыы. (это было длинное слово)','Углы сегодня смотрят не туда.','хрщ-щ-щ 0317 хрщ-щ-щ 7130 хрщ']
  let n=0
  const more=()=>{write(later[n++%later.length]);const old=all('#fear .note .typed');if(old.length>16)old[0].remove();after(9,more)}
  after(76,more)
 }
 function leave(){
  on=false;typing=false;scrolled=false;left=0;votes=0;queue.length=0
  timers.forEach(clearTimeout);timers=[]
  all('.typed').forEach(x=>x.remove())
  clean.forEach((html,n)=>n.innerHTML=html)
  wire.innerHTML=wireHTML;wire.classList.remove('typed-wire')
  $('#dead3').textContent='03:17:00 · 03:17:00 · 03:17:00';$('#echo').textContent='';document.title=title
 }
 addEventListener('scroll',()=>{if(on&&scrollY>150)scrolled=true},{passive:true})
 document.addEventListener('visibilitychange',()=>{
  if(!on)return
  if(document.hidden){left=Date.now();document.title='куда пошёл'}
  else{document.title=title;const n=Math.round((Date.now()-left)/1000);if(left&&n>1)write('Тебя не было '+seconds(n)+'. Здесь прошло больше.')}
 })
 window.echoVote=()=>{$('#echo').textContent=['Ответ принят вчера в 03:17.','Вопрос был другой.','Вы уже отвечали. Молча.','Оба ответа неверные.'][votes++%4]}
 // Фон и музыка этого уровня подтягиваются заранее, когда страница уже открылась
 const keep=[]
 function preload(){
  if(navigator.connection?.saveData)return
  const pics=['rust.webp','scream.webp'].map(src=>{const i=new Image();i.src=src;keep.push(i);return i.decode().catch(()=>{})})
  Promise.all(pics).then(()=>levels[level].theme==='fear'?null:fetch('loop.mp3')).then(r=>r&&r.ok?r.blob():null).then(b=>{
   if(b&&levels[level].theme!=='fear'){track.src=URL.createObjectURL(b);track.preload='auto';track.load()}
  }).catch(()=>{})
 }
 if(document.readyState==='complete')preload();else addEventListener('load',preload,{once:true})
 window.madness=yes=>yes?enter():leave()
 if(levels[level].theme==='fear')enter()
})()
