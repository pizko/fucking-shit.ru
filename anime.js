// Уровень «аниме»: клик по главной кнопке — два удара катаной, под разрезом синий экран ошибки.
(()=>{
 const $=s=>document.querySelector(s),scene=$('#anime'),sub=$('#subtitle')
 const lines=['— Ты сказал, что эта правка будет последней.','— Я три года тренировался двигать логотип влево.','— Учитель говорил: не бери проект без ТЗ. Я не послушал.','— Этот отступ… Невозможно! Он больше девяти тысяч пикселей!','— Мой меч режет всё. Даже бюджет.','— Одним ударом. Нажми, и всё закончится.']
 let n=0
 $('#nextLine').onclick=()=>{n=(n+1)%lines.length;sub.textContent=lines[n]}
 if(!off)for(let i=0;i<16;i++){
  const p=document.createElement('i')
  p.className='petal';p.style.cssText=`top:${Math.random()*85}%;animation-duration:${6+Math.random()*7}s;animation-delay:${-Math.random()*13}s;--s:${.5+Math.random()}`
  scene.append(p)
 }
 let ac
 function sound(){
  try{
   ac=ac||new(window.AudioContext||window.webkitAudioContext)()
   if(ac.state==='suspended')ac.resume()
   const t=ac.currentTime+.01,out=ac.createGain();out.gain.value=.3;out.connect(ac.destination)
   const buf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate),d=buf.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   for(const at of[t,t+.2]){
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
    s.buffer=buf;f.type='bandpass';f.Q.value=1.6
    f.frequency.setValueAtTime(900,at);f.frequency.exponentialRampToValueAtTime(7500,at+.12)
    g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.9,at+.05);g.gain.exponentialRampToValueAtTime(.001,at+.22)
    s.connect(f).connect(g).connect(out);s.start(at)
   }
   ;[2093,3170,4730,6240].forEach((hz,i)=>{
    const o=ac.createOscillator(),g=ac.createGain(),at=t+.24
    o.frequency.value=hz;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.16/(i+1),at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+1.3-i*.2)
    o.connect(g).connect(out);o.start(at);o.stop(at+1.4)
   })
   const o=ac.createOscillator(),g=ac.createGain(),at=t+.76
   o.frequency.setValueAtTime(120,at);o.frequency.exponentialRampToValueAtTime(35,at+.3)
   g.gain.setValueAtTime(.9,at);g.gain.exponentialRampToValueAtTime(.001,at+.4);o.connect(g).connect(out);o.start(at);o.stop(at+.42)
  }catch{}
 }
 const layer=(cls,css='')=>{const d=document.createElement('div');d.className=cls;d.style.cssText=css;d.setAttribute('aria-hidden','true');document.body.append(d);return d}
 function blade(x,y,len,deg,delay){
  const b=layer('blade',`left:${x-len/2}px;top:${y-3}px;width:${len}px;rotate:${deg}deg`)
  const edge=document.createElement('i');b.append(edge)
  edge.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:110,delay,fill:'both',easing:'cubic-bezier(.2,.9,.3,1)'})
  return b
 }
 let cutting=false
 function cut(go){
  if(cutting)return
  cutting=true;sound();scene.classList.add('struck')
  const W=innerWidth,H=innerHeight,r=toggle.getBoundingClientRect(),trash=[]
  // две половинки кнопки
  const look=getComputedStyle(toggle),pieces=[[[0,0],[62,0],[38,100],[0,100]],[[62,0],[100,0],[100,100],[38,100]]].map(poly=>{
   const g=layer('ghost',`left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;clip-path:polygon(${poly.map(p=>p.join('% ')+'%').join()})`)
   for(const k of['background','color','font','border','borderRadius','textShadow','letterSpacing'])g.style[k]=look[k]
   g.textContent=toggle.textContent;return g
  })
  toggle.style.visibility='hidden'
  const tilt=-Math.atan2(r.height,r.width*.24)*180/Math.PI
  trash.push(...pieces,blade(r.x+r.width/2,r.y+r.height/2,190,tilt,0))
  pieces.forEach((g,i)=>g.animate([{transform:'none'},{transform:`translate(${i?7:-7}px,${i?5:-5}px)`}],{duration:150,delay:110,fill:'forwards',easing:'ease-out'}))
  // разрез экрана: линия через центр от левого нижнего края к правому верхнему
  const dy=Math.min(H*.34,W*.62),yl=H/2+dy,yr=H/2-dy
  trash.push(blade(W/2,H/2,Math.hypot(W,2*dy)*1.15,-Math.atan2(2*dy,W)*180/Math.PI,200))
  setTimeout(()=>{
   const halves=[`polygon(0 0,${W}px 0,${W}px ${yr}px,0 ${yl}px)`,`polygon(0 ${yl}px,${W}px ${yr}px,${W}px ${H}px,0 ${H}px)`].map(shape=>{
    const h=layer('half',`clip-path:${shape}`),c=scene.cloneNode(true)
    c.removeAttribute('id');c.classList.remove('scene');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.inert=true
    h.append(c);return h
   })
   trash.push(...halves)
   go();toggle.style.visibility=''
   const L=Math.hypot(W,2*dy),ux=W/L,uy=-2*dy/L,far=Math.max(W,H)*1.05
   halves.forEach((h,i)=>{
    const s=i?1:-1
    // сначала половины сползают вдоль разреза, потом расходятся
    h.animate([{transform:'none',easing:'ease-out'},{transform:`translate(${-s*ux*22}px,${-s*uy*22}px)`,offset:.3,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translate(${-s*uy*far}px,${s*ux*far}px) rotate(${s*7}deg)`}],{duration:900,fill:'forwards'})
   })
   pieces.forEach((g,i)=>{const s=i?1:-1;g.animate([{transform:`translate(${s*7}px,${s*5}px)`},{transform:`translate(${s*90}px,-40px) rotate(${s*20}deg)`,offset:.35},{transform:`translate(${s*190}px,260px) rotate(${s*95}deg)`}],{duration:850,fill:'forwards',easing:'ease-in'})})
   document.querySelectorAll('.blade').forEach(b=>b.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}))
   setTimeout(()=>{trash.forEach(x=>x.remove());scene.classList.remove('struck');cutting=false},920)
  },760)
 }
 const go=toggle.onclick
 toggle.onclick=()=>levels[level].theme==='anime'&&!off?cut(go):go()
})()
