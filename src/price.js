export const plans = [
  ['Короткий лендинг', 13500, 'До 4 блоков на одной странице'],
  ['Лендинг', 19000, 'До 7 блоков на одной странице'],
  ['Сайт компании', 25000, 'До 5 страниц в едином стиле'],
  ['Каталог', 38000, 'До 30 товаров из вашей таблицы, до 3 категорий и фильтры'],
]
export const extras = [
  ['Уведомления в Telegram', 2700, 'Из одной формы в один чат'],
  ['Калькулятор', 4000, 'Одна готовая формула, до 5 полей'],
  ['Запись онлайн', 3000, 'Встрою виджет вашего сервиса записи'],
]
export const rub = amount => amount.toLocaleString('ru-RU')+' ₽'
export function estimate(plan,selected) {
  const lines=[plans[plan],...extras.filter((_,index)=>selected.includes(index))]
  return {lines, total:lines.reduce((sum,[,cost])=>sum+cost,0)}
}
