// Вставьте сюда адрес веб-приложения Apps Script (заканчивается на /exec)
const API='https://script.google.com/macros/s/AKfycby3mUe_iIOwi2v5gzKsLlr0hLhHr8jQug9G2PZedGpzNs1tbsSbnGV-3jgPRf1hzxc/exec';
const P={c:['Курица','Chicken'],p:['Свинина','Pork'],b:['Говядина','Beef'],s:['Креветки','Shrimp'],f:['Морепродукты','Seafood']};
const D=[['Пад тай','Thai Fried Noodles','cpbsf'],['Том ям','Tom Tum Kung','scpbf'],['Куриный суп на кокосовом молоке','Thai Chicken Soup In Coconut milk','cpbsf'],['Морепродукты с карри','Stir-Fried Seafood Curry','fcpbs'],['Жаркое с базиликом','Fried Basil Leave','cpbsf'],['Острый карри','Spicy Curry','cpbsf'],['Карри панаенг','Karng Phanaeng Curry','cpbsf'],['Массаман карри','Massaman Curry','cpbsf'],['Прозрачный суп','Clear Soup','cpbsf'],['Кайлан с хрустящей свининой','Stir Fry Kai Land And Crispy Pork','pcbsf'],['Говядина в устричном соусе','Beef With Oyster Sauce','bcpsf'],['Кисло-сладкое жаркое','Sour And Sweet Stir-Fry','cpbsf'],['Острый мясной фарш','Spicy Minced Pork, Beef or chicken','pbc'],['Рыба гриль','Grilled fish',''],['Жареная курица','Fried Chicken',''],['BBQ свинина или говядина','BBQ Pork or Beef','pb'],['BBQ креветки','BBQ Shrimp or Prawn',''],['BBQ кальмар','BBQ Squid',''],['Картофель фри','Fried Potato',''],['Рис','Steamed Rice','']];
const MAIN={1:'s',2:'c',3:'f',9:'p',10:'b'};
const NAMES=['Лиза','Настя','Наташа','Света','Дима','Женя','Тим'];
// пустой код = «Как в меню»: про ингредиент повару ничего не пишем
const changed=(i,v)=>!!v&&i in MAIN&&v!==MAIN[i];
// порция: код ингредиента, «!» на конце - сделать не острым
const base=v=>v.replace('!',''),mild=v=>v.endsWith('!');
const HOT=i=>i<18; // картофелю фри и рису галочка не нужна
const $=id=>document.getElementById(id);
const tg=window.Telegram&&Telegram.WebApp;
if(tg){tg.ready();tg.expand()}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
async function api(action,data){
  if(!tg||!tg.initData)throw new Error('Откройте страницу из Telegram');
  let r;
  try{r=await(await fetch(API,{method:'POST',body:JSON.stringify(Object.assign({action,initData:tg.initData},data))})).json()}
  catch(e){throw new Error('Нет связи с таблицей. Попробуйте еще раз')}
  if(!r.ok)throw new Error(r.error);
  return r;
}
// список для повара: только по-английски
function chefLines(items){
  return Object.keys(items).sort((a,b)=>a-b).flatMap(i=>{
    const en=D[i][1],n={};for(const v of items[i])n[v]=(n[v]||0)+1;
    return Object.entries(n).map(([k,q])=>{
      const v=base(k);
      let x='';
      if(v&&v!==MAIN[i]){
        const ing=P[v][1].toLowerCase(),main=MAIN[i]&&P[MAIN[i]][1];
        x=main&&en.toLowerCase().includes(main.toLowerCase())?' ('+ing+' instead of '+main.toLowerCase()+')':' (with '+ing+')';
      }
      return (+i+1)+'. '+en+x+' x'+q+(mild(k)?' - NOT SPICY':'');
    });
  });
}
// строки одного блюда: items = ['c','p',...] - по элементу на порцию
function dishLines(i,items){
  const [ru,en]=D[i],n={};for(const v of items)n[v]=(n[v]||0)+1;
  return Object.entries(n).map(([k,q])=>{
    const v=base(k),p=v&&!(i in MAIN);
    return (+i+1)+'. '+ru+(p?', '+P[v][0].toLowerCase():'')+' x'+q+' ('+en+(p?', '+P[v][1]:'')+')'+(changed(i,v)?' - main ingredient change: '+P[v][1]:'')+(mild(k)?' - NOT SPICY':'');
  });
}
const orderLines=items=>Object.keys(items).sort((a,b)=>a-b).flatMap(i=>dishLines(i,items[i]));
