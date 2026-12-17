import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight, Plus, List, X, CaretLeft, CaretRight, CalendarPlus, Check } from '@phosphor-icons/react'
import {
  team, services, looks, money, duration, time, label, minutes, total, lookSrc, masterSrc,
  today, daysAfter, slots, nearest, isVisit, calendar,
} from './formaSchedule'
import './forma.css'

const nav = { looks: 'Образы', services: 'Услуги и цены', team: 'Мастера', studio: 'Студия', faq: 'Вопросы' }
const questions = [
  ['Что выбрать, если хочу сменить стрижку?', 'Оформите запись на обычную стрижку и принесите пару фотографий. Сначала обсудим, как вы носите волосы, сколько времени тратите на укладку и какую длину хочется оставить. Для выраженных кудрей лучше закладывать полтора часа.'],
  ['Нужно ли мыть голову перед визитом?', 'Мытьё уже включено в стрижку и укладку. На стрижку кудрей приходите с сухими распущенными волосами без плотного стайлинга. Так мастер увидит естественный рисунок завитка.'],
  ['Как понять, какую длину выбрать для окрашивания?', 'Ориентир — нижний край лопаток. Если волосы длиннее или очень густые, выберите второй вариант. Время и цена сразу обновятся. Для перехода из тёмного цвета в светлый понадобится отдельная консультация.'],
  ['Можно провести визит в тишине?', 'Да. Просто скажите об этом перед началом. Мы согласуем форму и длину, а во время работы будем задавать только необходимые вопросы.'],
  ['Как перенести визит?', 'Откройте «Моя запись» в верхнем меню и нажмите «Изменить». Старая запись сохранится до подтверждения новой. Если вы добавили событие в календарь, обновите его там вручную.'],
]
const key = 'forma.visit.v1'
function readVisit() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return isVisit(saved, Date.now()) ? saved : null
  } catch { return null }
}

function Asterisk() {
  return <svg className="fo-star" aria-hidden="true" viewBox="0 0 100 100">
    {[0, 30, 60, 90, 120, 150].map(angle => (
      <path key={angle} d="M50 0V100" stroke="currentColor" strokeWidth="9" transform={'rotate(' + angle + ' 50 50)'} />
    ))}
  </svg>
}

function Header({ saved, showVisit }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = e => {
      if (e.key === 'Escape') { setOpen(false); toggle.current.focus() }
    }
    const outside = e => { if (!e.target.closest('.fo-header')) setOpen(false) }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', outside) }
  }, [open])
  return <header className="fo-header">
    <a className="fo-back" href="/"><ArrowUpLeft /> К портфолио</a>
    <button className="fo-menu" ref={toggle} aria-label="Меню" aria-expanded={open} aria-controls="fo-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <List />}</button>
    <nav id="fo-nav" data-open={open} onClick={() => setOpen(false)} aria-label="Студия Форма">
      {Object.entries(nav).map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}
    </nav>
    <a className="fo-shortcut" href="#booking" onClick={() => { setOpen(false); showVisit() }}>{saved ? 'Моя запись' : 'Запись'} <ArrowDown /></a>
  </header>
}

function Gallery({ explore }) {
  const rail = useRef(null)
  const [progress, setProgress] = useState(0)
  function step(dir) {
    const view = rail.current
    view.scrollBy({ left: dir * (view.children[1].offsetLeft - view.children[0].offsetLeft) })
  }
  return <section className="fo-gallery fo-section" id="looks">
    <div className="fo-row">
      <h2>Наши <i>образы</i></h2>
      <div className="fo-arrows">
        <button aria-label="Предыдущий образ" disabled={progress < .001} onClick={() => step(-1)}><ArrowLeft /></button>
        <button aria-label="Следующий образ" disabled={progress > .999} onClick={() => step(1)}><ArrowRight /></button>
      </div>
    </div>
    <div className="fo-rail" ref={rail} onScroll={e => {
      const rail = e.currentTarget
      setProgress(rail.scrollLeft / (rail.scrollWidth - rail.clientWidth))
    }}>
      {looks.map((look, i) => <button key={look.name} className="fo-look" onClick={() => explore({ look: i })}>
        <span className="fo-frame"><img src={lookSrc(i)} alt="" loading="lazy" /><span>0{i + 1} / 06</span><Plus /></span>
        <span className="fo-title">{look.name}</span>
        <span>{team[look.master].name} · {money(services[look.service].price)}</span>
      </button>)}
    </div>
    <div className="fo-meter"><span style={{ left: progress * 75 + '%' }} /></div>
  </section>
}

function Explore({ item, close, explore, choose, days, now }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    const old = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { el.close(); document.body.style.overflow = old }
  }, [])
  useEffect(() => { dialog.current.scrollTop = 0; dialog.current.focus() }, [item])
  const look = looks[item.look]
  const index = look?.master ?? item.master
  const master = team[index]
  const service = look?.service ?? [0, 1, 4][index]
  const info = services[service]
  const next = nearest(days, index, info.minutes, now)
  return <dialog className="fo-dialog" aria-labelledby="fo-heading" ref={dialog} onCancel={close} onClick={e => e.target === dialog.current && close()}>
    <div className="fo-panel">
      <button className="fo-close" onClick={close} aria-label="Закрыть"><X /></button>
      <img className="fo-large" src={look ? lookSrc(item.look) : masterSrc(index)} alt="" />
      <div className="fo-story">
        <p className="fo-tag">{look ? 'Образ 0' + (item.look + 1) : master.work}</p>
        <h3 id="fo-heading">{look?.name ?? master.name}</h3>
        <p>{look?.text ?? master.bio}</p>
        {look ? <>
          <p className="fo-tip"><i>Совет мастера</i>{look.tip}</p>
          <button className="fo-person" onClick={() => explore({ master: index })}><img src={masterSrc(index)} alt="" />Мастер · {master.name} <ArrowUpRight /></button>
        </> : <>
          <p className="fo-mini-title">Работы мастера</p>
          <div className="fo-examples">{looks.map((example, i) => example.master === index && (
            <button key={example.name} onClick={() => explore({ look: i })}><img src={lookSrc(i)} alt={example.name} /><ArrowUpRight /></button>
          ))}</div>
        </>}
        <p>{info.name} · {duration(info.minutes)} · {money(info.price)}</p>
        <p className="fo-next">Ближайшее время — {label(next.day)} в {time(next.slot)}</p>
        <a className="fo-button" href="#booking" onClick={() => choose(service, index, item.look ?? null)}>Выбрать время <ArrowUpRight /></a>
      </div>
    </div>
  </dialog>
}

function Prices({ choose }) {
  return <section className="fo-section fo-services" id="services">
    <div className="fo-pricetitle">
      <h2>Услуги<br /><i>и цены</i></h2>
      <p>Стоимость одна у всех мастеров. Для окрашивания и тонирования учитываем длину и густоту волос.</p>
    </div>
    <div className="fo-list">
      {services.map(({ name, note, minutes, price, extra }, i) => (
        <a href="#booking" key={name} onClick={() => choose(i)}>
          <div><h3>{name}</h3><p>{note}</p></div>
          <div className="fo-amount"><strong>{extra && 'от '}{money(price)}</strong><span>{duration(minutes)}{extra && '¹'}</span></div>
          <ArrowUpRight weight="light" />
        </a>
      ))}
      <p>¹ Для густых волос или длины ниже лопаток добавим 30 минут. Окрашивание обойдётся в {money(total({ service: 4, long: true }))}, тонирование — в {money(total({ service: 5, long: true }))}.</p>
    </div>
  </section>
}

function Summary({ choice: c }) {
  return <div className="fo-summary">
    <p>{services[c.service].name} · {team[c.master].name}</p>
    {c.long && <p>Длинные или густые волосы</p>}
    {c.look !== null && <p>Образ «{looks[c.look].name}»</p>}
    <p>{label(c.day)}{c.slot != null && ', ' + time(c.slot) + '–' + time(c.slot + minutes(c))}</p>
    <strong>{money(total(c))} · {duration(minutes(c))}</strong>
  </div>
}

function Receipt({ saved, persistent, edit, cancel }) {
  const [ask, setAsk] = useState(false)
  return <div className="fo-receipt">
    <h3><Check /> План визита сохранён</h3>
    <Summary choice={saved} />
    <p>{persistent ? 'Запись доступна только в этом браузере.' : 'Браузер заблокировал хранение. Запись исчезнет при перезагрузке.'} В студии время не забронировано.</p>
    <a className="fo-button" href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar(saved))} download="forma.ics"><CalendarPlus /> Добавить в календарь</a>
    {ask ? <div>
      <p>Удалить запись из браузера? Если вы добавили событие в календарь, удалите его отдельно.</p>
      <div className="fo-inline"><button onClick={cancel}>Удалить</button><button onClick={() => setAsk(false)}>Оставить</button></div>
    </div> : <div className="fo-inline"><button onClick={() => edit(saved)}>Изменить</button><button onClick={() => setAsk(true)}>Отменить запись</button></div>}
  </div>
}

function Booking({ choice, saved, edit, save, days, now, showVisit }) {
  const { service, master, day, slot, long } = choice
  const item = services[service]
  const length = minutes(choice)
  const currentWeek = Math.max(0, Math.floor(days.indexOf(day) / 7))
  const [browse, setBrowse] = useState(null)
  const week = browse ?? currentWeek
  const shown = days.slice(week * 7, week * 7 + 7)
  const available = slots(day, master, length, now)
  const valid = slot !== null && available.includes(slot)
  const first = nearest(days, master, length, now)
  const [problem, setProblem] = useState('')
  function update(patch) {
    const c = { ...choice, slot: null, ...patch }
    if (!services[c.service].staff.includes(c.master)) c.master = services[c.service].staff[0]
    if (patch.service != null || patch.master != null) c.look = null
    if (!slots(c.day, c.master, minutes(c), now).length) c.day = nearest(days, c.master, minutes(c), now).day
    setBrowse(null)
    setProblem('')
    edit(c)
  }
  function submit(e) {
    e.preventDefault()
    if (!slots(day, master, length, Date.now()).includes(slot)) {
      setProblem('Это время уже прошло. Выберите другое окно.')
      return
    }
    save(choice)
  }
  return <form className="fo-form" onSubmit={submit}>
    {saved && <p>Вы меняете сохранённый визит. <button className="fo-link" type="button" onClick={showVisit}>Вернуться без изменений</button></p>}
    <label className="fo-service">Услуга
      <select value={service} onChange={event => update({ service: Number(event.target.value), long: false })}>
        {services.map((entry, i) => <option key={entry.name} value={i}>{entry.name} · {money(entry.price)}</option>)}
      </select>
    </label>
    {item.extra && <label className="fo-length"><input type="checkbox" checked={long} onChange={e => update({ long: e.target.checked })} />
      Волосы ниже лопаток или густые (+{money(item.extra)}, 30 мин)
    </label>}
    <fieldset>
      <legend>Мастер</legend>
      <div className="fo-picker">
        {item.staff.map(i => <label key={i}>
          <input type="radio" name="master" checked={master === i} onChange={() => update({ master: i })} />
          <span><img src={masterSrc(i)} alt="" />{team[i].name}{master === i && <Check />}</span>
        </label>)}
      </div>
    </fieldset>
    <fieldset>
      <legend>Дата и время · Москва</legend>
      <div className="fo-week">
        <button type="button" aria-label="Предыдущая неделя" disabled={week === 0} onClick={() => setBrowse(week - 1)}><CaretLeft /></button>
        <strong aria-live="polite">{label(shown[0], { day:'numeric', month:'short' })} — {label(shown[6], { day:'numeric', month:'short', year:'numeric' })}</strong>
        <button type="button" aria-label="Следующая неделя" disabled={week === 3} onClick={() => setBrowse(week + 1)}><CaretRight /></button>
      </div>
      <div className="fo-days">
        {shown.map(date => {
          const free = slots(date, master, length, now).length
          return <label key={date}>
            <input type="radio" name="date" disabled={!free} aria-label={label(date) + (free ? '' : ', нет мест')} checked={day === date} onChange={() => update({ day: date })} />
            <span>{label(date, { weekday: 'short' })}<b>{new Date(date).getUTCDate()}</b></span>
          </label>
        })}
      </div>
      <button className="fo-soon" type="button" onClick={() => update(first)}>Ближайшее окно · {label(first.day)}, {time(first.slot)} <ArrowUpRight /></button>
    </fieldset>
    {week === currentWeek ? <fieldset>
      <legend>{label(day)} · начало визита</legend>
      <div className="fo-slots">
        {available.map(t => <label key={t}>
          <input type="radio" name="time" checked={slot === t} onChange={() => update({ slot: t })} />
          <span>{time(t)}</span>
        </label>)}
      </div>
      {!available.length && <p>На эту дату мест уже нет. Выберите другой день.</p>}
    </fieldset> : <p>Выберите день на этой неделе или <button type="button" className="fo-link" onClick={() => setBrowse(null)}>вернитесь к {label(day)}</button>.</p>}
    <div className="fo-total">
      <div aria-live="polite"><Summary choice={choice} /></div>
      <button className="fo-button" type="submit" disabled={!valid || week !== currentWeek}>
        {week !== currentWeek ? 'Выберите день' : !valid ? 'Выберите время' : saved ? 'Сохранить изменения' : 'Сохранить запись'} <ArrowUpRight />
      </button>
    </div>
    {problem && <p role="alert">{problem}</p>}
    <p className="fo-disclosure">Сохраните время в браузере или добавьте его в календарь. Для брони нужно подтверждение мастера.</p>
  </form>
}

function Studio() {
  return <section className="fo-section fo-studio" id="studio">
    <img src="/images/forma-studio.webp" alt="Зал с креслами и зеркалами у окна в кирпичный двор" loading="lazy" />
    <div>
      <h2>Студия</h2>
      <p className="fo-lede">Два кресла у окна.<br />Тихий двор в пяти минутах от Чистых прудов.</p>
      <dl>
        <dt>Где</dt><dd>Москва · м. Чистые пруды</dd>
        <dt>Когда</dt><dd>Ежедневно, 10:00–20:00</dd>
      </dl>
      <details>
        <summary>Как подготовиться к визиту <Plus /></summary>
        <p>Сохраните понравившиеся фотографии. Перед стрижкой расскажите мастеру, как обычно укладываете волосы и сколько времени готовы тратить на уход.</p>
        
      </details>
    </div>
  </section>
}

function emptyVisit(days, now) {
  return { service: 0, master: 0, day: nearest(days, 0, services[0].minutes, now).day, slot: null, long: false, look: null }
}

export default function Forma() {
  const [now, setNow] = useState(Date.now)
  const days = daysAfter(today(now))
  const [saved, setSaved] = useState(readVisit)
  const [persistent, setPersistent] = useState(true)
  const [draft, setDraft] = useState(() => saved ? null : emptyVisit(days, now))
  const [item, setItem] = useState(null)
  const [version, setVersion] = useState(0)
  const section = useRef(null)
  const current = draft ?? saved

  useEffect(() => {
    const refresh = () => setNow(Date.now())
    const id = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => { clearInterval(id); window.removeEventListener('focus', refresh) }
  }, [])

  function choose(service, master = services[service].staff[0], look = null) {
    const first = nearest(days, master, services[service].minutes, now)
    setItem(null)
    setVersion(n => n + 1)
    setDraft({ service, master, day: first.day, look, slot: null, long: false })
  }
  function save(c) {
    try {
      if (c) localStorage.setItem(key, JSON.stringify(c))
      else localStorage.removeItem(key)
      setPersistent(true)
    } catch { setPersistent(false) }
    setSaved(c)
    setDraft(c ? null : emptyVisit(days, now))
    requestAnimationFrame(() => { section.current.focus({ preventScroll: true }); section.current.scrollIntoView() })
  }
  function showVisit() {
    if (saved) setDraft(null)
  }
  return <main className="forma" id="top">
    <Header saved={saved} showVisit={showVisit} />
    <section className="fo-hero">
      <img className="fo-cover" src="/images/forma.webp" alt="Короткая стрижка пикси с текстурной чёлкой" fetchPriority="high" />
      <div className="fo-intro">
        <p className="fo-tag"><Asterisk /> Студия волос · Москва</p>
        <h1>Форма</h1>
        <p className="fo-lede">Стрижки и цвет, с которыми легко каждый день.</p>
        <a className="fo-button" href="#booking" onClick={showVisit}>{saved ? 'Моя запись' : 'Выбрать время'} <ArrowUpRight /></a>
      </div>
      <div className="fo-hero-end">
        <a href="#studio">м. Чистые пруды <span>·</span> 10:00–20:00</a>
        <a href="#looks">Смотреть образы <ArrowDown weight="light" /></a>
      </div>
    </section>
    <Gallery explore={setItem} />
    <Prices choose={choose} />
    <section className="fo-section fo-team" id="team">
      <h2>Мастера <Asterisk /></h2>
      <div className="fo-people">
        {team.map(({ name, work }, i) => <article key={name}>
          <button onClick={() => setItem({ master: i })} aria-label={name + ' ' + work + '. Профиль и работы'}>
            <span className="fo-portrait"><img src={masterSrc(i)} alt="" loading="lazy" /></span>
            <span className="fo-title">{name} <ArrowUpRight weight="light" /></span>
            <span>{work}</span>
          </button>
          <a className="fo-link" href="#booking" onClick={() => choose([0, 1, 4][i], i)}>Записаться <ArrowUpRight /></a>
        </article>)}
      </div>
    </section>

    <section ref={section} tabIndex={-1} aria-labelledby="fo-book-title" className="fo-section fo-booking" id="booking">
      <div className="fo-card">
        <h2 id="fo-book-title">{!draft ? 'Мой визит' : saved ? 'Перенос' : 'Запись'}</h2>
        <img key={current.look ?? 'm' + current.master} src={current.look !== null ? lookSrc(current.look) : masterSrc(current.master)} alt="" loading="lazy" />
        <p>{current.look !== null ? looks[current.look].name : team[current.master].work}</p>
      </div>
      {draft
        ? <Booking key={version} choice={draft} saved={saved} edit={setDraft} save={save} days={days} now={now} showVisit={showVisit} />
        : <Receipt saved={saved} persistent={persistent} edit={setDraft} cancel={() => save(null)} />}
    </section>
    <Studio />
    <section className="fo-section fo-faq" id="faq">
      <h2>До <i>визита</i></h2>
      <div>{questions.map(([question, answer]) => <details key={question}>
        <summary>{question}<Plus /></summary><p>{answer}</p>
      </details>)}</div>
    </section>
    <footer>
      <div className="fo-row">
        <a className="fo-wordmark" href="#top">Форма <Asterisk /></a>
        <a className="fo-top" href="#top">Наверх <ArrowUp /></a>
      </div>
      <div className="fo-row fo-end">
        <p>Форма · Студия волос в Москве</p>
        <a href="/"><ArrowUpLeft /> К портфолио</a>
        <a href="/?project=forma#price">Обсудить похожий сайт <ArrowUpRight /></a>
      </div>
    </footer>
    {item && <Explore item={item} explore={setItem} close={() => setItem(null)} choose={choose} days={days} now={now} />}
  </main>
}



