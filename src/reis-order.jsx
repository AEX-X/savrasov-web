import { useRef, useState } from "react";
import { ArrowRight, CheckCircle, DownloadSimple, Printer, X } from "@phosphor-icons/react";
import { cities, dateAfter, offer, rub } from "./reis-pricing";

const note = "Предварительный расчёт. Бронирование машины оформляется отдельно.";

function download(rows, date) {
  const lines = ["РЕЙС    /    Предложение по перевозке", "", ...rows.map(([key, value]) => key + " — " + value), "", note];
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.download = "reis-" + date + ".txt";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export default function Order({ values, quote }) {
  const [order, set] = useState(() => ({
    date: dateAfter(1), slot: "09:00–13:00", payer: "Отправитель", product: "Товары в коробках", origin: "", destination: "", note: "",
  }));
  const [complete, finish] = useState(false);
  const dialog = useRef(null);
  const bind = key => ({ value: order[key], onChange: e => set({ ...order, [key]: e.target.value }) });
  const choice = (key, label, options) => <label className="r-field">{label}
    <select {...bind(key)}>{options.map(item => <option key={item}>{item}</option>)}</select>
  </label>;
  const address = (key, city, place) => <label className="r-field">{place} · {cities[city]}
    <input required pattern=".*\S.*" type="text" autoComplete="off" maxLength={100} placeholder="Улица, дом, склад" {...bind(key)} />
  </label>;
  const rows = complete && quote ? offer(values, quote, order) : [];
  function step(next) {
    finish(next);
    requestAnimationFrame(() => {
      dialog.current?.scrollTo(0,0);
      dialog.current?.querySelector("h3")?.focus({ preventScroll: true });
    });
  }
  return <>
    <small>Сформируйте предложение с тарифом, сроками и деталями груза.</small>
    <button className="r-button" disabled={!quote} onClick={() => {
      finish(false);
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    }}>Подготовить предложение <ArrowRight size={22} /></button>
    <dialog ref={dialog} aria-labelledby="reis-summary" onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}>
      <button className="r-close" onClick={() => dialog.current.close()} aria-label="Закрыть"><X size={25} /></button>
      {quote && <form onSubmit={event => { event.preventDefault(); step(true); }}>
        <div className="r-mini">{complete ? <><CheckCircle size={22} /> Рейс · расчёт готов</> : "Рейс · детали отправки"}</div>
        <h3 id="reis-summary" tabIndex={-1}>{complete ? "Предложение по перевозке" : "Параметры перевозки"}</h3>
        {complete ? <>
          <dl>{rows.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          <p>{note}</p>
          <div className="r-pair">
            <button type="button" className="r-button" onClick={() => window.print()}><Printer /> Печать / PDF</button>
            <button type="button" className="r-button" onClick={() => download(rows, order.date)}><DownloadSimple /> Скачать TXT</button>
          </div>
          <div className="r-dialog-controls">
            <button type="button" onClick={() => step(false)}>Изменить детали</button>
            <button type="button" onClick={() => dialog.current.close()}>К расчёту <ArrowRight /></button>
          </div>
        </> : <>
          <strong>{cities[values.from]} <ArrowRight /> {cities[values.to]} · {rub(quote.best.total)}</strong>
          <p>Укажите детали отправки. Готовое предложение можно скачать или распечатать для согласования.</p>
          <div className="r-order-fields">
            <div className="r-pair">
              <label className="r-field">Дата отправки<input type="date" {...bind("date")} min={dateAfter(1)} max={dateAfter(90)} required /></label>
              {choice("slot", "Время погрузки", ["09:00–13:00","13:00–17:00","17:00–21:00"])}
            </div>
            {choice("product", "Что везём", ["Товары в коробках","Мебель","Оборудование","Текстиль","Стройматериалы","Другое"])}
            {values.pickup && address("origin", values.from, "Забрать")}
            {values.delivery && address("destination", values.to, "Доставить")}
            {choice("payer", "Плательщик", ["Отправитель","Получатель","Третья сторона"])}
            <label className="r-field">Примечания к заказу
              <input {...bind("note")} autoComplete="off" maxLength={160} placeholder="Например, въезд через ворота № 2" />
            </label>
          </div>
          <button type="submit" className="r-button">Сформировать предложение <ArrowRight /></button>
        </>}
      </form>}
    </dialog>
  </>;
}
