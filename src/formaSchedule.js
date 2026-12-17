export const team = [
  { name: 'Лера', work: 'Короткие стрижки и каре', bio: 'Лера любит графичные линии. Перед первым срезом проверяет, как лежит пробор, и вместе с вами выбирает длину у лица.', off: [1, 4] },
  { name: 'Марк', work: 'Кудри и естественная текстура', bio: 'Марк начинает с сухих волос, чтобы увидеть рисунок завитка. После стрижки показывает, как укладывать кудри руками и сушить диффузором.', off: [0, 3] },
  { name: 'Саша', work: 'Цвет и собранные укладки', bio: 'Саша смотрит на оттенок у окна, подбирает насыщенность у лица и объясняет, как будет меняться цвет после нескольких недель дома.', off: [2, 5] },
]

export const services = [
  { name: 'Стрижка', note: 'От пикси до длинных слоёв. Обсудим форму, вымоем волосы и покажем укладку.', minutes: 60, price: 4500, staff: [0, 1] },
  { name: 'Стрижка кудрей', note: 'Стрижём по завитку, увлажняем и сушим с диффузором.', minutes: 90, price: 5500, staff: [1] },
  { name: 'Укладка', note: 'Мытьё, сушка и укладка на брашинг или мягкие волны.', minutes: 60, price: 3500, staff: [0, 1, 2] },
  { name: 'Собранная укладка', note: 'Гладкий пучок или хвост. Подготовка и фиксация входят в стоимость.', minutes: 90, price: 5000, staff: [2] },
  { name: 'Окрашивание в один тон', note: 'Ровный цвет без осветления. Краситель и укладка включены.', minutes: 120, price: 10500, staff: [2], extra: 2000 },
  { name: 'Тонирование', note: 'Освежаем оттенок по длине. Включает уход и укладку.', minutes: 90, price: 7500, staff: [2], extra: 1500 },
]

export const looks = [
  { name: 'Французский боб', master: 0, service: 0, text: 'Чёткая линия чуть выше подбородка и короткая плотная чёлка. Классно смотрится на прямых волосах даже без брашинга.', tip: 'Сушите чёлку плоской щёткой из стороны в сторону, пока корни ещё влажные.' },
  { name: 'Объёмные кудри', master: 1, service: 1, text: 'Округлый силуэт с объёмом на макушке. Убираем тяжесть на концах, чтобы пружинки держали форму.', tip: 'Нанесите гель на мокрые пряди, сожмите их ладонями и дайте высохнуть.' },
  { name: 'Тёплая медь', master: 2, service: 4, text: 'Насыщенная медь с золотистыми бликами на светлой базе. Для тёмных волос отдельно обсудим, какой оттенок получится без осветления.', tip: 'Возьмите мягкий шампунь для окрашенных волос и сушите на среднем нагреве.' },
  { name: 'Короткая пикси', master: 0, service: 0, text: 'Открытые виски и короткая подвижная чёлка. Акцент на линии скул. В запись входит стрижка, осветление обсуждаем отдельно.', tip: 'Разотрите немного матовой пасты в руках и выделите отдельные пряди пальцами.' },
  { name: 'Воздушный шэг', master: 1, service: 0, text: 'Подвижные слои от скул до плеч. Оставляем длину, а верх делаем легче, чтобы подчеркнуть природную волну.', tip: 'Распределите немного мусса по длине и сушите с наклонённой головой.' },
  { name: 'Гладкий пучок', master: 2, service: 3, text: 'Низкий узел и тонкий пробор. Подходит для волос от плеч. Заранее обсудим высоту пучка и расположение украшений.', tip: 'Возьмите с собой серьги, чтобы сразу примерить их с готовой укладкой.' },
]

export const money = n => n.toLocaleString('ru-RU') + ' ₽'
export const duration = n => [n >= 60 && Math.floor(n / 60) + ' ч', n % 60 !== 0 && n % 60 + ' мин'].filter(Boolean).join(' ')
export const time = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export const label = (day, options = { day: 'numeric', month: 'long' }) => new Date(day).toLocaleDateString('ru-RU', { ...options, timeZone: 'UTC' })
export const minutes = c => services[c.service].minutes + (c.long ? 30 : 0)
export const total = c => services[c.service].price + (c.long ? services[c.service].extra : 0)
export const lookSrc = i => '/images/forma-look-' + i + '.webp'
export const masterSrc = i => '/images/forma-' + i + '.webp'

// Calendar days are ISO dates at 00:00 UTC. Appointment minutes are Moscow wall time.
const dayMs = 86400000
const moscow = 180
export const today = (now = Date.now()) => Math.floor((now + moscow * 60000) / dayMs) * dayMs
export const daysAfter = day => Array.from({ length: 28 }, (_, i) => day + i * dayMs)
export const start = c => c.day + (c.slot - moscow) * 60000

// Illustrative shifts and occupied intervals stay stable across page reloads.
export function slots(day, master, length, now) {
  if (team[master].off.includes(new Date(day).getUTCDay())) return []
  const shift = (day / dayMs + master * 3) % 4
  const pause = 780 + 30 * shift
  return [600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140].filter(slot =>
    slot + length <= 1200 && (slot + length <= pause || slot >= pause + 60)
    && start({ day, slot }) > now + 30 * 60000
  )
}

export function nearest(days, master, length, now) {
  for (const day of days) {
    const [slot] = slots(day, master, length, now)
    if (slot != null) return { day, slot }
  }
  return null
}

export function isVisit(c, now) {
  return Number.isInteger(c?.service) && Number.isInteger(c.master) &&
    services[c.service]?.staff.includes(c.master) && typeof c.long === 'boolean' &&
    (!c.long || !!services[c.service].extra) &&
    (c.look === null || (Number.isInteger(c.look) && looks[c.look]?.master === c.master && looks[c.look].service === c.service)) &&
    daysAfter(today(now)).includes(c.day) && Number.isInteger(c.slot) &&
    slots(c.day, c.master, minutes(c), now - 30 * 60000).includes(c.slot)
}

export function calendar(c, now = Date.now()) {
  const utc = n => new Date(n).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Forma//Appointments//RU', 'BEGIN:VEVENT',
    'UID:' + start(c) + '-forma@studio.invalid', 'DTSTAMP:' + utc(now), 'DTSTART:' + utc(start(c)),
    'DTEND:' + utc(start(c) + minutes(c) * 60000),
    'SUMMARY:Форма · План визита · ' + services[c.service].name,
    'DESCRIPTION:Мастер — ' + team[c.master].name + '. ' + money(total(c)) + '. Время не забронировано.',
    'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR',
  ]
  // Limit folded lines to 36 Cyrillic characters so they fit iCalendar's 75 octets.
  return lines.map(line => line.match(/.{1,36}/gu).join('\r\n ')).join('\r\n') + '\r\n'
}

