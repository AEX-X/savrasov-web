export const products = [
  ['blue','Линия','Прямые','Синий',6900,'Средняя','Прямая штанина от бедра и мягкие потёртости вдоль швов. Классическая длина закрывает щиколотку.',79, '100% хлопок', [24,25,26,27,28,29,30,31,32]],
  ['chalk','Дуга','Бананы','Экрю',8200,'Высокая','Закруглённый крой со свободой в бёдрах и защипами у пояса. Суженный край открывает обувь.',70,'100% хлопок',[24,25,26,27,28,29,31]],
  ['black','Объём','Широкие','Чёрный',7900,'Высокая','Чёткая линия талии и широкая штанина в пол. Плотный деним держит форму даже после долгой прогулки.',82,'100% хлопок',[25,26,27,28,29,30,31,32]],
  ['wave','Волна','Клёш','Индиго',8900,'Высокая','Плотно облегают бёдра и плавно расширяются от колена. Контрастная рыжая строчка подчёркивает силуэт.',83,'98% хлопок, 2% эластан',[24,25,26,27,28,29,30,32]],
  ['ash','Срез','Прямые','Графит',7400,'Средняя','Дымчатый оттенок и широкий отворот с видимой изнанкой. Расправьте край, чтобы добавить 6 см к длине.',73,'100% хлопок',[24,26,27,28,29,30,31,32]],
  ['ice','Воздух','Широкие','Голубой',7500,'Средняя','Лёгкая вываренная ткань собирается в мягкие складки над обувью. Свободный крой и крупные задние карманы.',81,'100% хлопок',[24,25,26,27,28,30,31,32]]
].map(([id,name,fit,color,price,rise,desc,length,fabric,sizes])=>({id,name,fit,color,price,rise,desc,length,fabric,sizes}))

export const product=id=>products.find(p=>p.id===id)
export const measurements=Array.from({length:9},(_,i)=>[24+i,61+3*i,86+3*i])
export function suggest(waist,hips){
  if(waist<59 || hips<84) return null
  return measurements.find(([,w,h])=>waist<=w+1 && hips<=h+1)?.[0] ?? null
}
export function normalizeCart(data){
  return Array.isArray(data)?data.filter(item=>item&&product(item.id)?.sizes.includes(item.size)&&Number.isSafeInteger(item.qty)&&item.qty>0&&item.qty<=9):[]
}
export function totals(cart,courier=false){
  const amount=cart.reduce((sum,item)=>sum+product(item.id).price*item.qty,0)
  const delivery=!amount?0:courier?590:amount>=12000?0:350
  return {amount,delivery,total:amount+delivery}
}
