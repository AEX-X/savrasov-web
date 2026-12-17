import { useState } from "react";
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, ArrowsLeftRight, CaretDown,
  FastForward, List, Plus, X, ArrowUp, CheckCircle, Truck, Package,
} from "@phosphor-icons/react";
import { calculate, calculation, cities, cargo, extras, fits, fmt, initial, rub, tariffs, duration } from "./reis-pricing";
import Order from "./reis-order";
import "./reis.css";

const sections = { price: "Калькулятор", fleet: "Автопарк", routes: "Маршруты", terms: "Условия", faq: "Вопросы" };

function Logo() {
  return <a className="r-logo" href="#reis-top" aria-label="Рейс, наверх"><FastForward weight="fill" />РЕЙС</a>;
}

function Links() {
  return Object.entries(sections).map(([id, title]) => <a key={id} href={"#reis-" + id}>{title}</a>);
}

function Header() {
  const [expanded, toggle] = useState(false);
  return <header onKeyDown={event => { if (event.key === "Escape") toggle(false); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) toggle(false); }}>
    <div className="r-shell" onClick={e => { if (e.target.closest("a")) toggle(false); }}>
      <Logo />
      <a className="r-back" href="/"><ArrowLeft /> К портфолио</a>
      <button className="r-menu" aria-label={expanded ? "Закрыть меню" : "Открыть меню"} aria-expanded={expanded}
        aria-controls="reis-menu" onClick={() => toggle(!expanded)}>{expanded ? <X /> : <List />}</button>
      <nav id="reis-menu" className={expanded ? "r-expanded" : ""} aria-label="Разделы сайта"><Links /></nav>
    </div>
  </header>;
}

function Selector({ label, value, onChange }) {
  return <label className="r-field">{label}
    <select value={value} onChange={event => onChange(+event.target.value)}>
      {cities.map((city, i) => <option value={i} key={city}>{city}</option>)}
    </select>
    <CaretDown weight="bold" aria-hidden="true" />
  </label>;
}

function Estimate({ values, update, quote }) {
  const { from, to, dimensions } = values;
  const { volume } = cargo(values);
  const quantity = (name, label, min, max) => {
    const integer = !["weight","volume"].includes(name);
    const invalid = !(values[name] >= min && values[name] <= max) || (integer && !Number.isInteger(+values[name]));
    return <label className="r-field">{label}
      <input type="number" step={integer ? "1" : "any"} min={min} max={max} required inputMode={integer ? "numeric" : "decimal"}
        value={values[name]} aria-invalid={invalid}
        onChange={e => update({ [name]: e.target.value })} />
      {invalid && <span className="r-error">{integer ? "Целое от " : "От "}{fmt(min)} до {fmt(max)}</span>}
    </label>;
  };
  return <section className="r-shell r-estimate" id="reis-price">
    <div className="r-heading"><h2>Расчёт стоимости</h2>
      <button className="r-link" onClick={() => update(initial)}>Сбросить расчёт</button></div>
    <div className="r-calc">
      <div className="r-inputs">
        <div className="r-route">
          <Selector label="Откуда" value={from} onChange={value => update({ from: value })} />
          <button type="button" className="r-swap" aria-label="Поменять города местами"
            onClick={() => update({ from: to, to: from })}><ArrowsLeftRight size={22} /></button>
          <Selector label="Куда" value={to} onChange={value => update({ to: value })} />
        </div>
        {from === to && <span className="r-error" role="alert">Выберите разные города отправления и получения.</span>}
        <div className="r-pair">
          {quantity("weight", "Общий вес, кг", 1, 20000)}
          {dimensions ? quantity("count", "Кол-во мест", 1, 1000) : quantity("volume", "Объём, м³", 0.001, 82)}
        </div>
        <div className="r-dimensions">
          <button className="r-link" onClick={() => update({ dimensions: !dimensions, ...(dimensions && volume > 0 ? { volume: String(volume) } : {}) })}>
            {dimensions ? "Указать общий объём" : "Рассчитать объём по габаритам"} {dimensions ? <X /> : <Plus />}
          </button>
          {dimensions && <>
            <p>Размеры одного места в упаковке. Все места одинаковые.</p>
            <div className="r-sizes">
              {quantity("length", "Длина, см", 1, 1360)}
              {quantity("width", "Ширина, см", 1, 1360)}
              {quantity("height", "Высота, см", 1, 255)}
            </div>
            <strong>Объём партии {fmt(volume)} м³</strong>
            {volume > 82 && <p className="r-error">Максимальный объём партии 82 м³.</p>}
          </>}
        </div>
        <fieldset><legend>Дополнительные услуги</legend>
          {extras.map(item => <label className="r-extra" key={item.key}>
            <input type="checkbox" checked={values[item.key]} onChange={e => update({ [item.key]: e.target.checked })} />
            {item.label} <span>+{rub(item.price)}</span>
          </label>)}
        </fieldset>
        {quote && <fieldset><legend>Сравните варианты</legend>
          <p>Подходящие тарифы с учётом выбранных услуг</p>
          <div className="r-options">
            {quote.options.map(item => <label className="r-choice" key={item.id}>
              <input type="radio" name="vehicle" checked={item.id === quote.best.id} onChange={() => update({ vehicle: item.id })} />
              {item.shared ? <Package /> : <Truck />}
              <span>{item.title}</span><small>{duration(item)}</small><b>{rub(item.total)}</b>
            </label>)}
          </div>
        </fieldset>}
      </div>
      <aside className="r-receipt" aria-label="Предварительная стоимость">
        <div aria-live="polite" aria-atomic="true">
          {quote ? <>
            <div className="r-mini">{fmt(quote.km)} км <span>·</span> {duration(quote.best)} в пути</div>
            <h3>{cities[from]} <ArrowRight aria-label="до" /> {cities[to]}</h3>
            <img className="r-current" src={"/images/reis-" + (quote.best.shared ? "warehouse" : quote.best.id) + ".webp"} alt="" loading="lazy" />
            <div className="r-cost"><span>{quote.best.title}</span><b>{rub(quote.best.price)}</b></div>
            <small>{calculation(quote)}</small>
            {quote.selected.map(item => <div className="r-cost" key={item.key}><span>{item.label}</span><b>{rub(item.price)}</b></div>)}
            <div className="r-total">Итого <strong>{rub(quote.best.total)}</strong></div>
            {quote.best !== quote.options[0] && <button className="r-savings" onClick={() => update({ vehicle: "auto" })}>
              Сэкономить {rub(quote.best.total - quote.options[0].total)} · {quote.options[0].title} <ArrowRight />
            </button>}
          </> : <h3>{from !== to && cargo(values).valid ? "Размеры места больше кузова. Измените габариты или разделите груз." : "Проверьте параметры груза и маршрут"}</h3>}
        </div>
        <Order key={from + "-" + to} values={values} quote={quote} />
      </aside>
    </div>
  </section>;
}

function Fleet({ values, update }) {
  return <section className="r-fleet" id="reis-fleet"><div className="r-shell">
    <div className="r-heading">
      <h2>Отдельные машины</h2>
      <p>Весь кузов под ваш груз. Одна погрузка и прямой рейс без сортировки на складе.</p>
    </div>
    <div className="r-trucks">
      {tariffs.slice(1).map(item => {
        const available = fits(item, values);
        return <article key={item.id}>
          <img src={"/images/reis-" + item.id + ".webp"} loading="lazy" width="1000" height="667" alt={item.title} />
          <h3>{item.title} <small>{fmt(item.kg / 1000)} т</small></h3>
          <p>{item.caption}</p>
          <dl>
            <div><dt>Кузов, м</dt><dd>{item.dimensions.map(d => fmt(d / 100)).join(" × ")}</dd></div>
            <div><dt>Вместимость</dt><dd>{item.volume} м³ · {item.pallets} паллет</dd></div>
            <div><dt>Погрузка</dt><dd>{item.loading}</dd></div>
          </dl>
          <a href="#reis-price" onClick={() => { if (available) update({ vehicle: item.id }); }}>
            {available ? "Выбрать" : "Проверить груз"} · {rub(item.rate)}/км <ArrowUpRight />
          </a>
        </article>;
      })}
    </div>
  </div></section>;
}

function Routes({ values, update }) {
  const { from } = values;
  return <section id="reis-routes" className="r-shell r-info">
    <div><h2>Маршруты</h2>
      <p>Сравните минимальную цену и срок перевозки вашего груза между городами.</p>
      <Selector label="Город отправления" value={from} onChange={city => update({ from: city, to: city === values.to ? from : values.to })} />
    </div>
    <div className="r-lines">
      {cities.map((city, to) => {
        if (to === from) return null;
        const result = calculate({ ...values, to, vehicle: "auto" });
        return result && <a key={city} href="#reis-price" onClick={() => update({ to, vehicle: "auto" })}>
          <strong>{city}</strong><span>{fmt(result.km)} км</span>
          <span>{duration(result.best)}</span><b>{rub(result.best.total)}</b><ArrowUpRight />
        </a>;
      })}
      {!calculate({ ...values, to: (from+1) % cities.length }) &&
        <a href="#reis-price">Исправьте параметры груза в калькуляторе <ArrowUpRight /></a>}
    </div>
  </section>;
}

const faq = [
  ["Как сравнить тарифы?", "По умолчанию выбран самый дешёвый подходящий вариант. Вы можете самостоятельно закрепить машину в расчёте. Если груз перестанет помещаться, мы подберём новый вариант."],
  ["Как считается вес сборного груза?", "Сравниваем фактический вес и объёмный вес из расчёта 200 кг на кубометр. Берём большее значение и округляем вверх до килограмма. Ставка 0,029 ₽ за килограмм на километр, минимум 950 ₽. Ограничение на партию — 2 тонны и 10 м³."],
  ["Как учитываются размеры упаковки?", "При расчёте по габаритам проверяем, входит ли одно место в кузов по длине, ширине и высоте, а вся партия — по объёму и весу. Фактическая расстановка и возможность штабелирования требуют отдельной проверки."],
  ["Когда приедет груз?", "За день закладываем до 700 км пути. Для сборного груза добавляем день на комплектацию. Калькулятор показывает примерный срок с запасом в один день."],
  ["Что входит в стоимость?", "Базовая цена включает путь от терминала до терминала. Забор у отправителя и доставку до двери можно добавить для адресов в черте города. При выборе возврата документов получатель подписывает второй комплект бумаг, который возвращается на терминал отправителя."],
  ["Как согласовать расчёт с коллегами?", "Нажмите «Подготовить предложение», уточните детали отправки и сформируйте предложение. Сохраните его как текстовый файл или выберите «Сохранить как PDF» в окне печати. После обновления страницы расчёт сбросится."],
];

function Conditions() {
  return <>
    <section className="r-terms" id="reis-terms"><div className="r-shell">
      <img src="/images/reis-warehouse.webp" alt="Погрузка паллеты с коробками на складе" loading="lazy" width="1000" height="1250" />
      <div><h2>Перед отправкой</h2>
        {[
          ["Проверьте груз", "Принимаем сухие грузы без особого температурного режима. Тарифы не рассчитаны на опасные, наливные и негабаритные грузы."],
          ["Подготовьте упаковку", "Зафиксируйте содержимое коробок, промаркируйте места и измерьте их вместе с упаковкой. Для паллет включите в расчёт вес и высоту поддона."],
          ["Согласуйте погрузку", "Уточните время доступа на склад, высоту ворот и наличие погрузчика. Если нужно вернуть подписанные документы, добавьте услугу в расчёт."],
        ].map(([title, copy]) => <article key={title}><CheckCircle /><div><h3>{title}</h3><p>{copy}</p></div></article>)}
        <a href="#reis-price" className="r-button">Рассчитать перевозку <ArrowUpRight /></a>
      </div>
    </div></section>
    <section className="r-shell r-info" id="reis-faq">
      <h2>Вопросы</h2>
      <div>{faq.map(([question, answer]) => <details key={question}>
        <summary>{question} <Plus size={23} /></summary><p>{answer}</p>
      </details>)}</div>
    </section>
  </>;
}

export default function Reis() {
  const [values, set] = useState(initial);
  function update(changes) {
    set(prev => {
      const next = { ...prev, ...changes };
      const vehicle = tariffs.find(item => item.id === next.vehicle);
      if (vehicle && !fits(vehicle, next)) next.vehicle = "auto";
      return next;
    });
  }
  const quote = calculate(values);
  return <div className="reis" id="reis-top">
    <Header />
    <main>
      <section className="r-hero">
        <img src="/images/reis.webp" alt="" fetchPriority="high" />
        <div className="r-shell">
          <div className="r-mini">Грузоперевозки по России</div>
          <h1>Ваш груз<span>.</span><br />Наш рейс<span>.</span></h1>
          <p>От одной коробки до полной фуры.<br />Сравните цену и сроки без звонка.</p>
          <a className="r-button" href="#reis-price">Рассчитать стоимость <ArrowDownRight size={24} /></a>
          <a className="r-hero-link" href="#reis-fleet">Выбрать машину <ArrowRight /></a>
        </div>
      </section>
      <Estimate values={values} update={update} quote={quote} />
      <Fleet values={values} update={update} />
      <Routes values={values} update={update} />
      <Conditions />
    </main>
    <footer><div className="r-shell">
      <div className="r-foot-main"><Logo /><div><Links /></div><a href="#reis-top">Наверх <ArrowUp /></a></div>
      <div className="r-foot-note">
        <p>Рейс · Междугородние грузоперевозки</p>
        <a href="/?project=reis#price">Обсудить похожий сайт <ArrowUpRight /></a>
      </div>
    </div></footer>
  </div>;
}
