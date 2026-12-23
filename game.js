'use strict';
const $=id=>document.getElementById(id);
const svg=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const btn=(action,text,classes='',icon='')=>'<button class="'+classes+'" data-action="'+action+'">'+(icon?svg(icon):'')+text+'</button>';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='lifehack.pvz.v2';
function read(k,d){try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}}
function write(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}}
let audioOn=read('.audio',true),ctx;
function tone(kind){
 if(!audioOn||!window.AudioContext||document.hidden)return;
 try{
  ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const tune={win:[524,660,784,1047],yes:[587,880],no:[250,155],click:[520],scan:[720,1080,860]}[kind];
  tune.forEach((f,i)=>{
   const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.088;
   a.type=kind==='no'?'triangle':'sine';a.frequency.value=f;
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.07,t+.012);
   v.gain.exponentialRampToValueAtTime(.0001,t+(kind==='click'?.08:.23));
   a.connect(v).connect(ctx.destination);a.start(t);a.stop(t+.25);
  });
 }catch{}
}
function soundIcon(){
 $('audio').innerHTML=svg(audioOn?'sound':'mute');
 $('audio').ariaLabel=audioOn?'Выключить звук':'Включить звук';
 $('audio').setAttribute('aria-pressed',String(audioOn));
}
let run=read('.run',null);
const current=()=>run.cases[run.pos];
const over=()=>run.lives===0||run.pos===run.cases.length-1;
function persist(){write('.run',run)}
function newShift(day,first=false){
 run={day,cases:makeShift(day,first),pos:0,lives:3,score:0,combo:0,maxCombo:0,answers:[],phase:'choose',scanned:false};
 persist();render(true);
}
const canRecover=()=>run.lives===0&&!run.recovered&&run.score>=300&&run.pos+1<run.cases.length;
function rescue(){
 dialog('rescue','Остаться на смене?',
  '<div class="total">'+svg('coin')+run.score+'</div><p>Сердца закончились. Можно один раз за смену потратить 300 монет и вернуть одно сердце.</p>'+
  btn('recover','Продолжить за 300','big green','accept')+btn('finish','Завершить смену','textLink'),false);
}
function playNext(){
 if(canRecover()){rescue();return}
 if(over()){run.phase='result';persist();summary();return}
 run.pos++;run.scanned=false;run.phase='choose';tone('click');persist();render(true);
}
function hud(){
 const {day,score,lives,answers,cases,pos}=run;
 $('shift').textContent='Смена '+day;
 $('money').textContent=score;
 $('position').textContent=(pos+1)+' / '+cases.length;
 $('steps').innerHTML=cases.map((_,i)=>'<i class="'+(answers[i]?(answers[i].ok?'right':'wrong'):i===pos?'here':'')+'"></i>').join('');
 $('lives').innerHTML=[1,2,3].map(i=>'<span class="'+(lives<i?'lost':'')+'">'+svg('heart')+'</span>').join('');
 $('lives').ariaLabel='Осталось жизней '+lives;
 $('money').parentElement.ariaLabel='Заработано монет '+score;
}
function person(animate){
 const {who,line}=current();
 const visitor=customers[who];
 $('face').style.backgroundPosition=(who%3*50)+'% '+(who>2?100:0)+'%';
 $('buyer').textContent=visitor[0];$('phrase').textContent=visitor[line];
 if(animate&&!reduced.matches){
  $('person').animate([{transform:'translateX(-22%)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'});
  $('bubble').animate([{transform:'translateY(12px) scale(.8)',opacity:.3},{transform:'none',opacity:1}],{duration:230,delay:70,fill:'backwards',easing:'ease-out'});
 }
}
// SVG hardware, embroidery and prints sit on top of the original illustrations.
function variant(kind,v){
 const dark='#45243f',light='#fff5ce';
 const disk=(r,fill,stroke=dark)=>'<circle r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="5"/>';
 const path=(p,fill,stroke,w)=>'<path d="'+p+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const line=(p,w=9,col=dark)=>path(p,'none',col,w);
 const row=(n,step,make)=>Array.from({length:n},(_,i)=>'<g transform="translate('+((i-(n-1)/2)*step)+' 0)">'+make(i)+'</g>').join('');
 const glyph=v?'M-3 -47L-39 6H-7L-18 46 41 -12H7L25 -47Z':'M0 -46L13 -15 45 -13 21 9 28 41 0 24 -28 41 -21 9 -45 -13 -14 -15Z';
 switch(kind){
  case 'logo':return path(glyph,'#70406b',light,5);
  case 'patch':return disk(49,'#ffb638')+'<g transform="scale(.78)">'+path(glyph,light,dark,5)+'</g>';
  case 'bars':return row(2+v,30,()=>path('M-16 29L0 -29H17L1 29Z',dark,light,4));
  case 'dots':return row(2+v,32,()=>disk(12,'#ffda67')+line('M-5 -3L-2 -6',3,light));
  case 'dial':return path(v?'M-39 28L0 -37 39 28Z':'M-32 -32H32V32H-32Z','none',light,21)+line(v?'M-39 28L0 -37 39 28Z':'M-32 -32H32V32H-32Z',12);
  case 'screw':return disk(46,'#f3bf85')+disk(36,'#ffe7c0','#b56d60')+line(v?'M-20 0H20 M0 -20V20':'M-20 0H20',14);
  case 'stitch':return row(4,26,()=>line(v?'M-6 10L6 -10':'M-6 -10L6 10',16)+line(v?'M-6 10L6 -10':'M-6 -10L6 10',8,light));
  case 'gauge':return '<g transform="rotate(90)">'+row(2+v,46,()=>line('M0 -34V33',18)+line('M0 -34V33',9,light))+'</g>';
  case 'button':return disk(48,'#ec9036')+disk(38,'#ffda72')+row(2,31,()=>v?line('M0 -15v1M0 15v1',17):disk(9,dark));
  case 'paw':return path('M-28 34Q-50 24 -18 -4Q0 -22 18 -4Q50 22 28 34Q15 40 0 34Q-14 40 -28 34','#9e503d','#85432b',4)+'<g transform="translate(0 -29)">'+row(3+v,26,()=>disk(9,'#984c38','#85432b'))+'</g>';
  case 'number':return disk(48,light)+line(v?'M-18 -26H20L-8 26':'M-10 -12L4 -26V26M-12 26H20',13);
  case 'swirl':return path(v?'M0 39Q-69 -8 -31 -27Q-15 -36 0 -18Q15 -36 31 -27Q69 -8 0 39Z':glyph,'#ffe8b1','#b17642',4);
 }
}
function sprite(obj){
 const i=obj.item;
 const layers=parts[i].map(([x,y,d,angle,kind],k)=>
  '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+d/100+')">'+variant(kind,(obj.detail>>k)&1)+'</g>').join('');
 let ring='';
 if(run.phase==='feedback'&&diff(current())==='detail'){
  const [x,y,d]=locationOfChange(current());
  ring='<circle cx="'+x+'" cy="'+y+'" r="'+(d/2+13)+'" stroke="#fff" stroke-width="11" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="'+(d/2+13)+'" stroke="#ea2149" stroke-width="6" fill="none"/>';
 }
 return '<div class="sprite" style="--column:'+(i%4*100/3)+'%;--row:'+Math.floor(i/4)*50+'%;--hue:0deg"><svg viewBox="0 0 362 362" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+layers+ring+'</svg></div>';
}
const marks=['★','☾','◆','<svg viewBox="0 0 24 24" class="icon"><path d="M13 1L4 14H11L10 23 20 9H13Z"/></svg>'];
function sticker(item,shown){
 if(item.seal==null)return '';
 return '<span class="seal '+(shown?'shown':'')+'">'+(shown?marks[item.seal]:'УФ')+'</span>';
}
function product(o,actual){
 const show=run.scanned||run.phase==='feedback';
 const name=products[o.item],label=actual?'Возврат':'Заказ';
 const reveal=run.phase==='feedback'?diff(current()):'';
 const hit=k=>reveal===k?' hit':'';
 const accessible=label+'. '+name+'. Код '+o.code+'. '+o.count+' шт.'+(o.seal!==null&&show?' Пломба '+seals[o.seal]:'');
 return '<button data-action="scan" class="piece '+(actual?'parcel':'paper')+'" aria-label="'+accessible+'. Рассмотреть">'+
 '<span class="tagline">'+svg(actual?'pack':'list')+label+'</span>'+
 '<div class="inside"><div class="image">'+sprite(o)+sticker(o,show)+'</div>'+
 '<div class="details"><div class="title">'+name+'</div>'+
 '<div class="ticket"><span class="barcode"></span><span class="code'+hit('code')+'">Код <b>'+o.code+'</b></span><b class="qty'+hit('count')+'">'+o.count+' шт.</b></div></div></div></button>';
}
function pair(){const c=current();return product(c.order,false)+product(c.actual,true)}
function render(animate=false){
 if(animate)document.querySelectorAll('.spark').forEach(p=>p.remove());
 const c=current(),phase=run.phase;
 $('shop').dataset.phase=phase;
 hud();person(animate);
 $('pair').innerHTML=pair();
 if(animate&&!reduced.matches)$('pair').animate([{transform:'translateY(13px)',opacity:.35},{transform:'none',opacity:1}],{duration:240,easing:'ease-out'});
 const prompt=$('prompt'),a=$('actions');
 let msg=run.day===1&&run.pos===0?'Ищи мелкие отличия · Нажми на товар для осмотра':'Совпадают детали, код и количество?';
 if(c.order.seal!=null)msg=run.scanned?'Сверь знаки на пломбах и данные заказа':'Пломба УФ · Проверь через лупу';
 if(phase==='choose'){
  prompt.textContent=msg;
  a.innerHTML=btn('deny','Подмена!','big red','reject')+'<button class="lens circle" data-action="scan" aria-label="Рассмотреть оба товара">'+svg('lens')+'</button>'+btn('ok','Принять','big green','accept');
 }else if(phase==='reason'){prompt.textContent='Где отличие?';a.innerHTML='';
 }else if(phase==='feedback'){
  const last=run.answers.at(-1),correct=last.ok;
  const heading=correct?(diff(c)==='ok'?'Возврат принят!':'Подмена поймана!'):(diff(c)==='ok'?'Это честный возврат':last.pick==='ok'?'Подмена пропущена':last.pick==='miss'&&diff(c)==='detail'?'Мимо детали':'Другая причина');
  $('buyer').textContent=correct?'Верно!':'Ошибка';
  $('phrase').textContent=describe(c);
  $('shop').dataset.result=correct?'yes':'no';
  prompt.innerHTML='<b>'+heading+'</b>'+(run.combo>=2?'&nbsp; · Серия '+run.combo:'');
  a.innerHTML='<div class="reward">'+(correct?svg('coin')+'+'+last.delta:svg('heart')+'−1'+(last.delta?'　'+svg('coin')+last.delta:''))+'</div>'+btn('next',over()&&!canRecover()?'Итоги смены':'Дальше','big purple','next');
 }
}
function answer(pick){
 const c=current(),ok=pick===diff(c);
 run.combo=ok?run.combo+1:0;run.maxCombo=Math.max(run.combo,run.maxCombo);
 const delta=ok?100+Math.min(5,run.combo-1)*10:-Math.min(50,run.score);
 if(!ok)run.lives--;
 run.score+=delta;run.answers.push({pick,ok,delta});run.phase='feedback';persist();
 tone(ok?'yes':'no');render();
 if(!reduced.matches){
  if(ok)celebrate($('money'),10);
  else $('pair').animate([0,-7,7,-4,4,0].map(x=>({transform:'translateX('+x+'px)'})),310);
  $('bubble').animate([{transform:'scale(.93)'},{transform:'scale(1.05)'},{transform:'none'}],260);
 }
}
function celebrate(el,n){
 const r=el.getBoundingClientRect();
 for(let i=0;i<n;i++){
  const p=document.createElement('span');p.className='spark';p.textContent='✦';
  p.style.left=r.left+r.width/2+'px';p.style.top=r.top+r.height/2+'px';
  const drift=(Math.random()-.5)*190;
  (el.closest('dialog')?$('content'):document.body).append(p);
  const a=p.animate([{opacity:1,transform:'scale(.5)'},{opacity:1,transform:'translate('+drift*.5+'px,-32px) scale(1.3)',offset:.42},{opacity:0,transform:'translate('+drift+'px,65px) rotate(140deg)'}],{duration:520+Math.random()*480});
  a.onfinish=()=>p.remove();
 }
}
function dialog(type,title,content,closable=true){
 $('modal').className=type;
 $('content').innerHTML=(closable?'<button data-action="close" class="dismiss circle" aria-label="Закрыть">'+svg('reject')+'</button>':'')+
 '<h2 id="modalName">'+title+'</h2>'+content;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
let zoom=1,panX=0,panY=0,drag=null,point=null;
function alignView(){
 const clamp=x=>Math.max(1-zoom,Math.min(zoom-1,x));
 panX=clamp(panX);panY=clamp(panY);
 const box=$('modal');
 box.querySelectorAll('.viewport .sprite').forEach(el=>{
  el.style.transform='translate('+panX*50+'%,'+panY*50+'%) scale('+zoom+')';
 });
 box.querySelector('[data-action="zoom"]').textContent=zoom===1?'Увеличить ×2':'Вернуть ×1';
}
function putPoint(x,y){
 point={x,y};
 $('modal').querySelectorAll('.pin').forEach(p=>{p.style.left=x/3.62+'%';p.style.top=y/3.62+'%';p.hidden=false});
 const confirm=$('confirmPoint');
 confirm.hidden=false;
 $('guide').textContent='Ещё раз по метке — убрать её.';
}
function inspectPane(obj,label){
 const seal=obj.seal===null?'':'<span class="sealText">'+marks[obj.seal]+' '+seals[obj.seal]+'</span>';
 return '<div class="pane"><b>'+label+'</b><div class="viewport" tabindex="0" role="group" aria-label="'+label+'. Стрелки перемещают метку, Enter подтверждает.">'+sprite(obj).replace('</svg></div>','</svg><span class="pin" hidden></span></div>')+'</div><div class="lineInfo"><span class="code'+(run.phase==='feedback'&&diff(current())==='code'?' hit':'')+'">'+obj.code+'</span><span class="qty'+(run.phase==='feedback'&&diff(current())==='count'?' hit':'')+'">'+obj.count+' шт.</span>'+seal+'</div></div>';
}
function inspect(reject=false,keep=false){
 const c=current(),review=run.phase==='feedback',uv=c.order.seal!=null;
 if(!keep){zoom=1;panX=panY=0}
 drag=null;point=null;
 if(!review){run.phase=reject?'reason':'choose';run.scanned=true;persist();render()}
 const fields=['code','count',...(uv?['seal']:[])].map(k=>btn(k,reasons[k],'reason')).join('');
 const instruction=review?describe(c):reject?'Отметь отличие на фото или выбери причину.':'Увеличь фото и двигай их одновременно.';
 dialog('zoom'+(uv?' uv':'')+(reject?' marking':''),review?'Проверка':reject?'Где подмена?':'Осмотр товара',
 '<div class="zoomPair">'+inspectPane(c.order,'Заказ')+inspectPane(c.actual,'Возврат')+'</div>'+
 '<div class="zoomBar">'+btn('zoom','Увеличить ×2','zoomSwitch')+'<span id="guide">'+instruction+'</span></div>'+
 '<div class="controls">'+(review?btn('close','Назад','big purple','back'):reject?
 '<button class="big red" id="confirmPoint" data-action="confirm" hidden>Подтвердить</button>'+fields:
 btn('deny','Подмена!','big red','reject')+btn('ok','Принять','big green','accept'))+'</div>');
 alignView();
}
function scan(){tone('scan');inspect(run.phase==='reason')}
function markCorrect(){
 if(diff(current())!=='detail'||!point)return false;
 const [x,y,size]=locationOfChange(current());
 return Math.hypot(point.x-x,point.y-y)<=Math.max(39,size/2+18);
}
$('modal').addEventListener('pointerdown',e=>{
 const target=e.target.closest('.viewport');
 if(!target||!e.isPrimary||e.button!==0)return;
 target.setPointerCapture(e.pointerId);
 drag={target,x:e.clientX,y:e.clientY,id:e.pointerId,panX,panY,moved:false};
});
$('modal').addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>7)drag.moved=true;
 if(drag.moved&&zoom>1){
  const size=drag.target.clientWidth;
  panX=drag.panX+2*dx/size;panY=drag.panY+2*dy/size;alignView();
 }
});
$('modal').addEventListener('pointercancel',()=>drag=null);
$('modal').addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag;drag=null;
 if(d.moved)return;
 const r=d.target.querySelector('.sprite').getBoundingClientRect();
 const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 if(run.phase==='reason'){if(point&&Math.hypot(point.x-x*362,point.y-y*362)<14){inspect(true,true);return}putPoint(x*362,y*362)}
 else{
  zoom=zoom===1?2:1;
  panX=(.5-x)*2*zoom;panY=(.5-y)*2*zoom;alignView();
 }
});
$('modal').addEventListener('keydown',e=>{
 if(!e.target.matches('.viewport')||run.phase!=='reason')return;
 if(e.key==='Enter'&&point){e.preventDefault();act('confirm');return}
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();
 const {x,y}=point||{x:181,y:181};
 const clamp=n=>Math.max(0,Math.min(362,n));
 putPoint(clamp(x+12*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))),clamp(y+12*((e.key==='ArrowDown')-(e.key==='ArrowUp'))));
 if(zoom>1){panX=(.5-point.x/362)*2*zoom;panY=(.5-point.y/362)*2*zoom;alignView()}
});
function rules(){
 tone('click');
 dialog('rules','Как играть','<ul><li>Сверь мелкие детали двух вещей, код и количество. Со второй смены проверяй и УФ-пломбы.</li><li>Нажми на лупу, чтобы сравнить товары. Увеличь и двигай одно фото — второе повторит движение.</li><li>Если всё совпало, нажми «Принять». Иначе выбери «Подмена!». Отметь отличие на любом фото и подтверди или укажи код, количество либо пломбу.</li><li>За точность получаешь монеты и бонус за серию. Ошибка стоит сердца и до 50 монет. После третьей ошибки можно один раз вернуть сердце за 300 монет, если ещё есть покупатели.</li></ul>'+btn('close','Понятно','big green','accept')+btn('restart','Начать смену заново','textLink'));
}
function summary(){
 const good=run.answers.filter(a=>a.ok).length,success=run.lives>0,day=run.day;
 const total=run.cases.length,firstBest=read('.best'+day,0);
 const best=Math.max(firstBest,run.score);
 write('.best'+day,best);
 const advance=day===1?'Дальше появятся УФ-пломбы. Сравни их через лупу.':day===2?'В третьей смене тебя ждут 12 покупателей.':'Новая смена принесёт другие заказы.';
 const stars=success?'★'.repeat(run.lives)+'☆'.repeat(3-run.lives):'';
 dialog('results',success?'Смена завершена!':'Смена окончена',
 '<div class="stars">'+stars+'</div><div class="total">'+svg('coin')+run.score+'</div>'+
 '<p>Верных решений <b>'+good+' из '+total+'</b><br>Лучшая серия <b>'+run.maxCombo+'</b> · Рекорд смены <b>'+best+'</b></p>'+
 '<p>'+(success?advance:'Сердца закончились. Попробуй ещё раз с новыми заказами.')+'</p>'+
 btn(success?'advance':'retry',success?'Смена '+(day+1):'Ещё попытка','big purple','next')+(success?btn('retry','Переиграть смену','textLink'):''),false);
 if(success){tone('win');if(!reduced.matches)celebrate($('content').querySelector('.stars'),22)}
}
function dismiss(){ $('modal').close() }
function act(action){
 if($('modal').open){
  if($('modal').classList.contains('zoom')){
   if(action==='zoom'){zoom=zoom===1?2:1;alignView();return}
   if(action==='close'){dismiss();if(run.phase==='reason'){run.phase='choose';persist();render()}return}
   if(run.phase==='feedback')return;
   if(action==='deny'){inspect(true,true);return}
   if(action==='ok'&&run.phase==='choose'){dismiss();answer('ok');return}
   if(run.phase==='reason'){
    if(action==='confirm'&&point){const pick=markCorrect()?'detail':'miss';dismiss();answer(pick)}
    if(['code','count','seal'].includes(action)){dismiss();answer(action)}
   }
   return;
  }
  if(action==='recover'&&canRecover()){
   dismiss();run.recovered=true;run.score-=300;run.lives=1;playNext();return
  }
  if(action==='finish'&&canRecover()){run.phase='result';persist();summary();return}
  if(action==='close'){dismiss();tone('click')}
  if(action==='restart')dialog('rules','Начать заново?','<p>Текущий результат смены сбросится. Рекорды останутся.</p>'+btn('retry','Начать заново','big red')+btn('close','Продолжить игру','textLink'));
  if(action==='advance'||action==='retry'){dismiss();newShift(run.day+Number(action==='advance'));tone('click')}
  return;
 }
 if(action==='scan'){scan();return}
 if(run.phase==='choose'){
  if(action==='deny'){inspect(true);tone('scan');return}
  if(action==='ok'){
   if(current().order.seal!==null&&!run.scanned){scan();return}
   answer('ok');
  }
 }else if(run.phase==='feedback'&&action==='next')playNext();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]');
 if(button)act(button.dataset.action);
});
$('modal').oncancel=e=>{if(run.phase==='result')e.preventDefault();else if(run.phase==='reason'){e.preventDefault();act('close')}};
$('audio').onclick=()=>{audioOn=!audioOn;write('.audio',audioOn);soundIcon();tone('click')};
$('help').onclick=rules;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('modal').open)return;
 if(e.key==='ArrowLeft')act('deny');
 if(e.key==='ArrowRight')act('ok');
 if(e.code==='KeyZ')act('scan');
 if(e.key==='Enter'&&run.phase==='feedback'){e.preventDefault();act('next')}
});
document.addEventListener('visibilitychange',()=>{if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})});
soundIcon();
if(!run||!Array.isArray(run.cases)||!run.cases[run.pos])newShift(1,true);
else if(run.phase==='result'){run.phase='feedback';render();run.phase='result';summary()}
else if(run.phase==='reason')inspect(true);
else render();
