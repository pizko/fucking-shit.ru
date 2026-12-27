// Уровень «аниме»: по главной кнопке герой оживает (видео), рубит, и из темноты выскакивает синий экран.
(()=>{
 const $=s=>document.querySelector(s),scene=$('#anime'),sub=$('#subtitle'),film=$('#film'),video=$('#filmVideo'),cap=$('#filmSub')
 const lines=['— Ты сказал, что эта правка будет последней.','— Я три года тренировался двигать логотип влево.','— Учитель говорил: не бери проект без ТЗ. Я не послушал.','— Этот отступ… Невозможно! Он больше девяти тысяч пикселей!','— Мой меч режет всё. Даже бюджет.','— Одним ударом. Нажми, и всё закончится.']
 let n=0
 $('#nextLine').onclick=()=>{n=(n+1)%lines.length;sub.textContent=lines[n]}
 if(!off)for(let i=0;i<16;i++){
  const p=document.createElement('i')
  p.className='petal';p.style.cssText=`top:${Math.random()*85}%;animation-duration:${6+Math.random()*7}s;animation-delay:${-Math.random()*13}s;--s:${.5+Math.random()}`
  scene.append(p)
 }
 // видео скачиваем заранее, чтобы удар начинался сразу
 function preload(){
  if(navigator.connection?.saveData)return
  fetch('slash.mp4').then(r=>r.ok?r.blob():null).then(b=>{if(b&&!playing){video.src=URL.createObjectURL(b);video.load()}}).catch(()=>{})
 }
 if(document.readyState==='complete')preload();else addEventListener('load',preload,{once:true})

 const go=toggle.onclick
 let playing=false,watch=0,seen=0,still=0
 function stop(){
  playing=false;clearInterval(watch);video.pause()
  film.hidden=true;cap.classList.remove('on');scene.classList.remove('filming');toggle.style.visibility=''
 }
 function finish(){if(playing){go();stop()}}
 function place(){
  // субтитры держим там же, где они были в кадре
  const k=Math.max(innerWidth/1280,innerHeight/720)
  cap.style.top=Math.min(innerHeight-70,innerHeight/2+288*k)+'px'
  cap.style.fontSize=Math.max(21,Math.min(38*k,innerWidth/15))+'px'
 }
 function start(){
  if(playing)return
  playing=true;seen=-1;still=0;place()
  if(video.readyState)video.currentTime=0
  toggle.style.visibility='hidden';scene.classList.add('filming');film.hidden=false
  video.play().catch(finish)
  watch=setInterval(()=>{
   const t=video.currentTime
   cap.classList.toggle('on',t>2&&t<6.98)
   if(t>=9.6||video.ended||video.error)return finish()
   // видео застряло: не держим человека
   still=t===seen?still+1:0;seen=t
   if(still>120)finish()
  },50)
 }
 video.onended=video.onerror=finish
 $('#filmSkip').onclick=finish
 addEventListener('keydown',e=>{if(e.key==='Escape')finish()})
 addEventListener('resize',()=>playing&&place())
 addEventListener('hashchange',()=>{if(playing&&levels[level].theme!=='anime')stop()})
 toggle.onclick=()=>levels[level].theme==='anime'&&!off?start():go()
})()
