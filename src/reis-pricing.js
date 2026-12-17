// Справочник городов, расстояний и ставок для предварительного расчёта.
export const cities = ["Москва", "Казань", "Санкт-Петербург", "Нижний Новгород", "Самара", "Екатеринбург", "Уфа", "Пермь"];
const routes = [
  [], [820], [710, 1510], [425, 395, 1120], [1060, 360, 1780, 690],
  [1800, 990, 2250, 1370, 950], [1340, 530, 2020, 930, 460, 530], [1440, 610, 1900, 1020, 890, 360, 480],
];
export const tariffs = [
  { id: "shared", title: "Сборный груз", kg: 2000, volume: 10, rate: 0.029, dimensions: [300, 180, 180] },
  { id: "van", title: "Фургон", kg: 1500, volume: 10, rate: 33, dimensions: [320, 190, 185],
    caption: "Для небольших отгрузок в магазины и срочной доставки запчастей.", loading: "Задняя", pallets: 4 },
  { id: "medium", title: "Пятитонник", kg: 5000, volume: 30, rate: 48, dimensions: [600, 240, 230],
    caption: "Для мебели, техники и партий товара на распределительные склады.", loading: "Задняя", pallets: 14 },
  { id: "heavy", title: "Еврофура", kg: 20000, volume: 82, rate: 75, dimensions: [1360, 245, 255],
    caption: "Для крупных партий на паллетах, стройматериалов и оборудования.", loading: "Задняя и боковая", pallets: 33 },
];
export const extras = [
  { key: "pickup", label: "Забрать у отправителя", price: 1400 },
  { key: "delivery", label: "Доставить до двери", price: 1600 },
  { key: "papers", label: "Вернуть документы", price: 450 },
];
const number = new Intl.NumberFormat("ru-RU", { useGrouping: "always", maximumFractionDigits: 3 });
export const fmt = n => number.format(n);
export const rub = value => fmt(value) + " ₽";
export const initial = {
  from: 0, to: 1, weight: "350", volume: "1.5", length: "100", width: "75", height: "100", count: "2",
  dimensions: false, vehicle: "auto", pickup: false, delivery: false, papers: false,
};

export function cargo(v) {
  const size = [v.length, v.width, v.height].map(Number);
  const volume = v.dimensions ? Math.ceil(size.reduce((a,b) => a*b, +v.count) / 1000) / 1000 : +v.volume;
  const valid = v.weight >= 1 && v.weight <= 20000 && volume >= 0.001 && volume <= 82 &&
    (!v.dimensions || (size.every(n => Number.isInteger(n) && n > 0) && v.count >= 1 && v.count <= 1000 && Number.isInteger(+v.count)));
  return { valid, size, weight: +v.weight, volume };
}

export function fits(item, v) {
  const { valid, size, weight, volume } = cargo(v);
  if (!valid || weight > item.kg || volume > item.volume) return false;
  if (!v.dimensions) return true;
  const [length, width, height] = item.dimensions;
  const [x,y,z] = size;
  return z <= height && ((x <= length && y <= width) || (x <= width && y <= length));
}

export function calculate(v) {
  const { from, to } = v;
  const { valid, weight, volume } = cargo(v);
  if (!valid || from === to) return null;
  const km = routes[Math.max(from, to)][Math.min(from, to)];
  const equivalent = Math.max(Math.ceil(weight), Math.ceil(Math.round(volume * 1e6) / 5000));
  const selected = extras.filter(item => v[item.key]);
  const additional = selected.reduce((sum, item) => sum + item.price, 0);
  const options = tariffs.filter(item => fits(item, v)).map(item => {
    const shared = item.id === "shared";
    const price = shared ? Math.max(950, Math.ceil(equivalent * km * 29 / 1000)) : item.rate * km;
    const days = Math.ceil(km / 700) + Number(shared);
    return { ...item, price, shared, days, total: price + additional };
  }).sort((a, b) => a.total - b.total);
  if (!options.length) return null;
  const best = options.find(item => item.id === v.vehicle) || options[0];
  return { km, equivalent, selected, options, best, weight, volume };
}

export function dateAfter(days, base) {
  const date = base ? new Date(base + "T12:00:00") : new Date();
  date.setDate(date.getDate() + days);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
}

export const printDate = date => date.split("-").reverse().join(".");
export const duration = item => item.days + "–" + (item.days + 1) + " дн.";
export const calculation = q => (q.best.shared ? fmt(q.equivalent) + " кг × " : "") +
  fmt(q.km) + " км × " + fmt(q.best.rate) + " ₽" + (q.best.shared && q.best.price === 950 ? " (минимум 950 ₽)" : "");

export function offer(v, q, order) {
  const { date, slot, payer, product, origin, destination, note } = order;
  return [
    ["Отправление", cities[v.from] + (v.pickup ? ", " + origin.trim() : ", терминал")],
    ["Получение", cities[v.to] + (v.delivery ? ", " + destination.trim() : ", терминал")],
    ["Дата и время", printDate(date) + ", " + slot],
    ["Ожидаемая доставка", printDate(dateAfter(q.best.days, date)) + " — " + printDate(dateAfter(q.best.days + 1, date))],
    ["Груз", product + " · " + fmt(q.weight) + " кг · " + fmt(q.volume) + " м³"],
    ...(v.dimensions ? [["Места", v.count + " шт. по " + [v.length,v.width,v.height].join(" × ") + " см"]] : []),
    ["Плательщик", payer],
    ...(note.trim() ? [["Примечания", note.trim()]] : []),
    [q.best.title, calculation(q) + " = " + rub(q.best.price)],
    ...q.selected.map(item => [item.label, rub(item.price)]),
    ["Итого", rub(q.best.total)],
  ];
}

