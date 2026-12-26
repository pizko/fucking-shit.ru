(()=>{
 const $=id=>document.getElementById(id)
 function cycle(id,items,paint){
  let index=0
  $(id).onclick=()=>paint(items[index++%items.length])
 }
 document.addEventListener('click',e=>{
  if(off||level<1||level>2||e.target===toggle||e.target.closest('dialog'))return
  const icons=level===1?['💗','✦','🦄','🌸']:['💎','💵','👑','💸']
  for(let i=0;i<12;i++){
   const star=document.createElement('span')
   star.className='burst'
   star.textContent=icons[i%4]
   star.style.left=e.clientX+'px'
   star.style.top=e.clientY+'px'
   document.body.append(star)
   const a=i*Math.PI/6,r=60+Math.random()*65
   star.animate([{transform:'scale(.3)'},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(60deg)',opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>star.remove()
  }
 },true)
 const lines=['23:59 <я> ау','00:00 ЗайКа_666 печатает…','00:01 <ЗайКа_666> скинь исходники','00:01 ЗайКа_666 не в сети.']
 let line=0
 $('icqSend').onclick=()=>{
  if(line===lines.length){line=0;$('chatlog').textContent='23:58 <я> ты тут?..';$('icqSend').textContent='Отправить «ау»';return}
  $('chatlog').textContent+='\n'+lines[line++]
  $('icqSend').textContent=line===lines.length?'Перечитать переписку':'Ждать ответа…'
 }
 cycle('wisdom',[
 ['Слово — не воробей.','Написал «согласовано» — всё, брат.'],
 ['Если дверь закрыта,','проверь, на тот ли домен ты зашёл.'],
 ['У волка две стаи.','Одна в продакшене, вторая на тестовом.'],
 ['Волк не берёт предоплату.','Потому что волк не делает сайты. А мы берём.']
 ],([title,body])=>{$('wolf').querySelector('h2').textContent=title;$('wolf').querySelector('p').textContent=body})
 const days=['прекрасным воскресеньем','добрым понедельником','прекрасным вторником','чудесной средой','золотым четвергом','долгожданной пятницей','счастливой субботой']
 const wishes=['Пусть сегодня отдыхают даже серверы!','Пусть все правки окажутся опечатками!','Пусть Господь хранит тебя и резервные копии твоего сайта!','Желаю крепкого здоровья и надёжного хостинга!','Пусть домен продлевается, а деньги не кончаются!','Не выкладывай сайт в пятницу, солнышко!','Пусть заказчик потеряет твой номер до понедельника!']
 let day=new Date().getDay()
 function card(){
  $('card').querySelector('h2').textContent='С '+days[day]+'!!!'
  $('card').querySelector('p').textContent=wishes[day]
  $('card').querySelector('.kitty').textContent='🌹'+Array.from('😻🐶🐱🐰🐻😽🐥')[day]+'🌹'
 }
 card()
 $('wish').onclick=()=>{day=(day+1)%7;card();$('wish').textContent='Ещё открытку 💌'}
 $('hours').oninput=()=>{$('profit').textContent=$('hours').value+' ч. → '+(Number($('hours').value)*125000).toLocaleString('ru-RU')+' ₽ в мечтах'}
 $('hours').oninput()
 $('fix').onclick=()=>{
  const pile=document.querySelector('.errors')
  const box=pile.lastElementChild.cloneNode(true)
  box.className='copyError'
  box.style.left=Math.random()*25+'%'
  box.style.top=Math.random()*105+'px'
  box.lastChild.textContent='Ошибка закрытия ошибки № '+(pile.children.length+1)
  if(pile.children.length>=10)pile.querySelector('.copyError').remove()
  pile.append(box)
 }
 const info=['Одна страница для одного предложения. Покажем продукт, ответим на вопросы и приведём посетителя к заявке.','Соберём услуги, команду и кейсы на одном сайте. Настроим удобное редактирование для ваших сотрудников.','Спроектируем путь от поиска товара до оплаты. Свяжем каталог с остатками, доставкой и заказами.']
 const buttons=document.querySelectorAll('.selector button')
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)))
  document.querySelector('.pitch p').textContent=info[i]
  $('draft').value=$('draft').value.replace(/^Привет! Мне нужен (сайт|лендинг|корпоративный сайт|интернет-магазин) для …/,'Привет! Мне нужен '+b.textContent.toLowerCase()+' для …')
 })
})()
