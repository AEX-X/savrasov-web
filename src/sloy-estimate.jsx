import React, { useRef, useState } from 'react'
import { ArrowRight, DownloadSimple, Printer, X } from '@phosphor-icons/react'
import { homes, plans, rub, total } from './sloy-data'

function saveFile(name, text) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], {type:'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.download = name
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function DocumentActions({ text, brief = false }) {
  return (
    <div className="sl-document-actions">
      <button onClick={() => saveFile(brief ? 'Слой — бриф и смета.txt' : 'Слой — смета.txt', text)}>
        <DownloadSimple size={19} />{brief ? 'Скачать бриф' : 'Скачать смету'}
      </button>
      <button onClick={() => window.print()}><Printer size={19} />Печать / PDF</button>
    </div>
  )
}

const questions = {
  status: ['Состояние квартиры', 'Новостройка без отделки', 'Предчистовая отделка', 'Вторичное жильё', 'Ещё выбираю'],
  rooms: ['Количество комнат', 'Студия', 'Одна', 'Две', 'Три', 'Четыре и больше'],
  start: ['Когда планируете начать?', 'Как можно скорее', 'В течение трёх месяцев', 'Через полгода или позже', 'Пока без даты'],
}

export default function Estimate({ area, setArea, example, setExample }) {
  const [choice, setChoice] = useState(1)
  const [demo, setDemo] = useState(false)
  const [brief, setBrief] = useState({})
  const [ready, setReady] = useState(false)
  const dialog = useRef(null)
  const plan = plans[choice]
  const strip = choice === 2 && demo
  const lines = strip ? [...plan.items, ['Снятие старой отделки', 1800]] : plan.items
  const rate = total(lines)
  const sum = rub(area * rate)
  const limits = plan.exclude + (choice === 2 && !strip ? ' Демонтаж не включён.' : '') + ' Перепланировка с согласованием и инженерные проекты в расчёт не входят.'
  const estimate = [
    'Слой  /  Предварительная смета', '',
    plan.title + ' · ' + area + ' м² · ' + plan.duration,
    ...(example ? ['Ориентир по стилю — «' + example + '»'] : []),
    '', ...lines.map(([name, amount]) => name + ' — ' + rub(amount) + '/м² × ' + area + ' м² = ' + rub(amount * area)),
    '', 'Всего — ' + sum + '  (' + rub(rate) + '/м²)', '', plan.details, limits,
    '', 'Расчёт ориентировочный. Для уточнения нужен обмер квартиры.',
  ].join('\n')
  const documentText = [
    estimate, '', 'Задание для студии', ...Object.entries(questions).map(([field, [label]]) => label + ' — ' + (brief[field] || 'Уточнить')),
    'Пожелания — ' + (brief.notes?.trim() || 'Обсудить при встрече'),
    '', 'К встрече подготовьте план квартиры и фотографии помещений.',
  ].join('\n')
  function showResult(value) {
    setReady(value)
    dialog.current.scrollTop = 0
  }
  return (
    <section id="estimate" className="sl-wrap sl-estimate">
      <p className="sl-label">03 / Стоимость</p>
      <h2>Рассчитайте <em>свой проект</em></h2>
      <div className="sl-columns">
        <fieldset>
          <legend>Что вам понадобится?</legend>
          {plans.map((item, index) => (
            <label className="sl-package" key={item.title}>
              <input type="radio" name="package" value={item.title} checked={choice === index} onChange={() => setChoice(index)} />
              <span>{item.title}</span><span>{rub(total(item.items))}/м²</span>
              <small>{item.details}</small>
              <small>{item.duration}</small>
            </label>
          ))}
          {choice === 2 && <label className="sl-strip"><input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)} />Снять старую отделку · +1 800 ₽/м²</label>}
          <p className="sl-note">{limits}</p>
        </fieldset>
        <div className="sl-total">
          <label htmlFor="sl-area">Площадь квартиры <span>{area} м²</span></label>
          <input id="sl-area" type="range" min="20" max="200" value={area} onChange={e => setArea(Number(e.target.value))} aria-valuetext={area + ' м²'} />
          <div className="sl-bounds"><span>20 м²</span><span>200 м²</span></div>
          {example && <button className="sl-selected" onClick={() => setExample('')} aria-label="Убрать ориентир по стилю">В стиле «{example}» <X size={16} /></button>}
          <dl>
            {lines.map(([name, amount]) => <div key={name}><dt>{name}</dt><dd>{rub(amount * area)}</dd></div>)}
          </dl>
          <p>Примерная стоимость</p>
          <output aria-live="polite">{sum}</output>
          <DocumentActions text={estimate} />
          <button className="sl-button" onClick={() => { showResult(false); dialog.current.showModal() }}>Составить бриф <ArrowRight size={20} /></button>
          <p className="sl-note">После заполнения можно скачать бриф вместе со сметой.</p>
        </div>
      </div>
      <div className="sl-print">
        <div className="sl-letterhead">Слой <span>Студия интерьера / Москва</span></div>
        <h2>Предварительная смета</h2>
        <p>{plan.title} · {area} м² · {plan.duration}</p>
        {example && <p>Ориентир по стилю — «{example}»</p>}
        <table>
          <thead><tr><th>Работы</th><th>За м²</th><th>За {area} м²</th></tr></thead>
          <tbody>{lines.map(([name, amount]) => <tr key={name}>
            <td>{name}</td><td>{rub(amount)}</td><td>{rub(amount * area)}</td>
          </tr>)}</tbody>
          <tfoot><tr><th>Итого</th><th>{rub(rate)}</th><th>{sum}</th></tr></tfoot>
        </table>
        <p>{plan.details}</p><p>{limits}</p>
        {ready && <>
          <h3>Задание для студии</h3>
          {Object.entries(questions).map(([field,[label]]) => <p key={field}>{label} — {brief[field]}</p>)}
          <p>Пожелания — {brief.notes?.trim() || 'Обсудить при встрече'}</p>
          <p>К встрече подготовьте план квартиры и фотографии помещений.</p>
        </>}
        <small>Для точной оценки нужен обмер квартиры.</small>
      </div>
      <dialog className="sl-brief" ref={dialog} aria-labelledby="sl-title" onClose={() => setReady(false)}>
        <div className="sl-modal-head">
          <h3 id="sl-title" aria-live="polite">{ready ? 'Бриф готов' : 'Задание для студии'}</h3>
          <button className="sl-close" onClick={() => dialog.current.close()} aria-label="Закрыть"><X size={25} /></button>
        </div>
        {ready ? <div className="sl-result">
          <p>Сохраните бриф вместе со сметой и возьмите на встречу с дизайнером.</p>
          <DocumentActions text={documentText} brief />
          <pre>{documentText}</pre>
          <button className="sl-link" onClick={() => showResult(false)}>Изменить ответы <ArrowRight size={18}/></button>
        </div> : (
          <form onSubmit={e => { e.preventDefault(); showResult(true) }}>
            <p>{plan.title} · {area} м² · {sum}</p>
            {Object.entries(questions).map(([field,[label,...options]]) => (
              <label key={field}>{label}
                <select required value={brief[field] || ''} onChange={e => setBrief({...brief,[field]:e.target.value})}>
                  <option value="" disabled>Выберите вариант</option>
                  {options.map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
            ))}
            <label>Какой интерьер вам ближе?
              <select value={example} onChange={e => setExample(e.target.value)}>
                <option value="">Пока без предпочтений</option>
                {homes.map(home => <option key={home.name}>{home.name}</option>)}
              </select>
            </label>
            <label>Пожелания, если уже есть
              <textarea rows={3} maxLength={400} placeholder="Например, нужен тихий кабинет у окна" value={brief.notes || ''} onChange={e => setBrief({...brief,notes:e.target.value})} />
            </label>
            <p className="sl-note">Ответы останутся в браузере. На следующем шаге можно скачать бриф со сметой или открыть печать.</p>
            <button type="submit" className="sl-button">Собрать бриф <ArrowRight size={20} /></button>
          </form>
        )}
      </dialog>
    </section>
  )
}
