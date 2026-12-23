'use strict';
// Each order has at most one discrepancy. Customer dialogue is independent of guilt.
const products = [
 'Наушники',
 'Кеды',
 'Фотоаппарат',
 'Рюкзак',
 'Геймпад',
 'Чайник',
 'Часы',
 'Мишка',
 'Машинка',
 'Кружка',
 'Лампа',
 'Колонка'
];
const customers = [
 ['Алиса','Хочу вернуть. Даже не распаковывала!','Передумала. Можно оформить возврат?','Мне такое же подарили. Представляете?'],
 ['Борис','Брал в подарок. Не угадал…','Чек дома, но код на месте!','Только быстро, у меня такси!'],
 ['Вера Павловна','Внук сказал, что уже есть такое.','Милок, проверьте, всё ли на месте.','В прошлый раз всё было попроще…'],
 ['Макс','Да всё как на фото, честно!','Брал для обзора. Обзор не зашёл.','Слушайте, я просто тестировал.'],
 ['Лера','Это не совсем то, что я хотела.','Случайно нажала «Купить». Дважды.','Кажется, я перепутала пакеты…'],
 ['Виктор','А без коробки такое принимают?','У меня всё по инструкции! Вроде бы.','Мне бы успеть до обеда…']
];
// Local coordinates on the 362 x 362 illustrated product tile.
// Each independent part has two factory variants, both valid on either side.
const parts=[
 [[286,296,40,-23,'logo','Знак на чашке'],[299,157,31,9,'bars','Полоски на правом креплении'],[145,57,38,-15,'dots','Отверстия на ободке']],
 [[247,222,39,-23,'bars','Полоски сбоку'],[292,149,40,11,'logo','Эмблема у пятки'],[100,300,42,6,'stitch','Строчка на подошве']],
 [[255,141,31,3,'dial','Знак в окошке справа'],[58,205,44,2,'bars','Метки слева от объектива'],[266,291,26,0,'screw','Винт под вспышкой']],
 [[144,112,54,4,'patch','Нашивка на клапане'],[122,253,47,3,'stitch','Строчка на кармане'],[277,231,38,-13,'dots','Заклёпки сбоку']],
 [[146,185,31,0,'dial','Значок на крестовине'],[271,104,24,0,'dial','Символ верхней кнопки'],[68,219,38,19,'bars','Насечки на левой ручке']],
 [[123,190,57,-4,'logo','Рисунок на корпусе'],[172,311,42,0,'dots','Лампочки внизу'],[205,183,33,0,'gauge','Риски на шкале']],
 [[142,194,36,5,'dial','Знак на циферблате'],[188,42,48,3,'stitch','Шов ремешка сверху'],[139,298,41,-5,'dots','Отверстия ремешка снизу']],
 [[154,198,39,0,'button','Пуговица на банте'],[70,298,47,-21,'paw','Вышивка на левой лапе'],[261,62,38,26,'stitch','Шов на правом ухе']],
 [[134,192,42,-43,'number','Гоночный номер'],[277,78,33,9,'bars','Полоски на спойлере'],[249,258,34,8,'screw','Крепёж переднего колеса']],
 [[154,210,77,0,'logo','Рисунок на кружке'],[156,282,57,0,'dots','Точки под рисунком'],[152,106,52,1,'swirl','Рисунок на пенке']],
 [[86,77,48,-17,'bars','Прорези на плафоне'],[181,282,38,-2,'dots','Индикаторы на подставке'],[223,250,27,0,'screw','Винт нижнего шарнира']],
 [[205,202,55,-11,'patch','Значок на сетке'],[52,222,41,0,'dial','Символ на торце'],[211,255,42,-12,'dots','Лампочки под значком']]
];
const reasons={detail:'На товаре',code:'Код',count:'Кол-во',seal:'Пломба'};
const seals=['Звезда','Луна','Ромб','Молния'];
const rand=n=>Math.floor(Math.random()*n);
function mixed(list){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){const j=rand(i+1);[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
function makeShift(day,first){
 const ids=mixed(products.map((_,i)=>i));
 const people=mixed(customers.map((_,i)=>i));
 const second=mixed(people);
 if(second[0]===people.at(-1))second.reverse();
 const guests=people.concat(second);
 let types=['ok','ok','ok','detail','detail','detail','code',rand(2)?'count':'detail'];
 if(day>1)types.push('seal',rand(2)?'ok':'detail');
 if(day>2)types.push('ok','detail');
 types=mixed(types);
 if(first){
  const lead=(a,v)=>{const j=a.indexOf(v);[a[0],a[j]]=[a[j],a[0]]};
  lead(ids,0);lead(people,0);lead(types,'detail');
  guests.splice(0,6,...people);
  if(guests[5]===guests[6])[guests[6],guests[7]]=[guests[7],guests[6]];
 }
 // A seal must never imply a particular answer.
 const marked=day>1?[types.indexOf('ok'),types.lastIndexOf('detail')]:[];
 let slots=[];
 return types.map((type,i)=>{
  const item=ids[i],amount=type==='count'?2+rand(2):rand(3)?1:2;
  const code=String(1000+rand(9000));
  const seal=type==='seal'||marked.includes(i)?rand(4):null;
  const order={item,count:amount,code,seal,detail:rand(8)},actual={...order};
  if(type==='detail'){
   if(!slots.length)slots=mixed([0,1,2]);
   const slot=first&&i===0?0:slots[0];
   slots.splice(slots.indexOf(slot),1);
   actual.detail^=1<<slot;
  }
  if(type==='count')actual.count--;
  if(type==='code'){
   const k=rand(4),d=Number(code[k]);
   const nearby=[8,7,3,8,7,6,8,1,9,8];
   actual.code=code.slice(0,k)+nearby[d]+code.slice(k+1);
  }
  if(type==='seal')actual.seal=(seal+1+rand(3))%4;
  return {order,actual,who:guests[i],line:first&&i===0?1:1+((i<6?day:day+1)+guests[i])%3};
 });
}
const diff=c=>Object.keys(reasons).find(key=>c.order[key]!==c.actual[key])||'ok';
const changedPart=c=>Math.log2(c.order.detail^c.actual.detail);
const locationOfChange=c=>parts[c.order.item][changedPart(c)];
function describe(c){
 const o=c.order,r=c.actual;
 switch(diff(c)){
  case 'detail':return locationOfChange(c)[5]+'. Сравни детали в кружках!';
  case 'code':return 'Код на товаре '+r.code+', а в заказе '+o.code+'.';
  case 'count':return 'Заказано '+o.count+' шт., вернули только '+r.count+'. Нужен весь комплект.';
  case 'seal':return 'На пломбе «'+seals[r.seal]+'» вместо знака «'+seals[o.seal]+'».';
  default:return 'Все детали, код и количество совпадают.'+(o.seal!==null?' Пломба тоже верная.':'');
 }
}
