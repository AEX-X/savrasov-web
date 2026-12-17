import React, { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowLeft, ArrowRight, ArrowUpRight, ArrowsOutLineHorizontal, StackSimple, X, List, Plus } from '@phosphor-icons/react'
import { homes, steps, questions, picture } from './sloy-data'
import Estimate from './sloy-estimate'
import './sloy.css'

const links = [['#interior','Проекты'], ['#process','Как работаем'], ['#estimate','Стоимость'], ['#answers','Вопросы']]

function Brand() {
  return <a className="sl-brand" href="#sloy"><StackSimple size={34} weight="light" />Слой</a>
}

function Cover() {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  return (
    <header className="sl-hero" id="sloy">
      <img src={picture()} fetchPriority="high" alt="Травертиновый стол и ореховый стул в лучах солнца" />
      <nav className="sl-wrap" aria-label="Студия Слой"
        onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); trigger.current.focus() } }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
        <Brand />
        <a className="sl-back" href="/"><ArrowLeft size={16} /> К портфолио</a>
        <button className="sl-menu" ref={trigger} aria-expanded={open} aria-label="Меню" aria-controls="sl-links" onClick={() => setOpen(!open)}>
          {open ? <X size={25} /> : <List size={25} />}
        </button>
        <div id="sl-links" data-open={open} onClick={() => setOpen(false)}>
          {links.map(([href, name]) => <a key={href} href={href}>{name}</a>)}
        </div>
      </nav>
      <div className="sl-wrap sl-intro">
        <p className="sl-label">Студия интерьера / Москва</p>
        <h1>Дизайн и ремонт<br />квартир <em>под ключ</em></h1>
        <a className="sl-button" href="#estimate">Рассчитать стоимость <ArrowUpRight size={20} /></a>
        <a className="sl-scroll" href="#interior">Смотреть проекты <ArrowDown size={20} /></a>
      </div>
    </header>
  )
}

function Comparison() {
  const [cut, setCut] = useState(35)
  return (
    <div className="sl-comparison" style={{ '--cut': cut + '%' }}>
      <img src={picture('after')} alt="Готовая гостиная с тёплым дубовым полом и встроенным стеллажом" loading="lazy" />
      <div className="sl-before"><img src={picture('before')} alt="Пустая гостиная перед ремонтом" loading="lazy" /></div>
      <div className="sl-divider"><ArrowsOutLineHorizontal aria-hidden size={24} /></div>
      <input type="range" min="0" max="100" value={cut} onChange={e => setCut(Number(e.target.value))}
        aria-label="Сравнить до и после ремонта" aria-valuetext={'До ремонта — ' + cut + '% кадра'} />
      <button aria-pressed={cut === 100} onClick={() => setCut(cut === 100 ? 50 : 100)}>До</button>
      <button aria-pressed={cut === 0} onClick={() => setCut(cut === 0 ? 50 : 0)}>После</button>
    </div>
  )
}

function Gallery({ selectExample }) {
  const modal = useRef(null)
  const touch = useRef(null)
  const [active, setActive] = useState(0)
  const [frame, setFrame] = useState(0)
  const home = homes[active]
  const [key, title, caption] = home.photos[frame]

  function show(index) {
    setActive(index)
    setFrame(0)
    if (!modal.current.open) modal.current.showModal()
    modal.current.scrollTop = 0
  }
  function move(step) {
    setFrame(current => (current + step + home.photos.length) % home.photos.length)
  }
  return (
    <section className="sl-wrap sl-project" id="interior">
      <div className="sl-description">
        <div>
          <p className="sl-label">01 / Избранные проекты</p>
          <h2>{homes[0].name}</h2>
        </div>
        <p>Оставили окна открытыми для солнца, встроили стеллаж в нишу и подобрали тёплый дуб для пола. Двигайте разделитель, чтобы увидеть, как изменилась гостиная.</p>
      </div>
      <Comparison />
      <div className="sl-under">
        <span>Москва · 82 м² · 3 комнаты</span>
        <button className="sl-link" onClick={() => show(0)}>О проекте <ArrowUpRight size={19} /></button>
      </div>
      <div className="sl-pair">
        {homes.slice(1).map((item, index) => (
          <button key={item.name} className="sl-card" onClick={() => show(index + 1)}>
            <span className="sl-frame">
              <img src={picture(item.photos[0][0])} alt={item.photos[0][1]} loading="lazy" />
              <span><ArrowUpRight size={28} weight="light" /></span>
            </span>
            <span className="sl-under">{item.district} · {item.area} м² · {item.rooms}</span>
            <span className="sl-name">{item.name}</span>
            <span className="sl-summary">{item.task}</span>
          </button>
        ))}
      </div>
      <dialog className="sl-gallery" ref={modal} aria-labelledby="sl-story-title" onKeyDown={e => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}>
        <div className="sl-modal-head">
          <h3 id="sl-story-title">{home.name}</h3>
          <button className="sl-close" onClick={() => modal.current.close()} aria-label="Закрыть проект"><X size={26} /></button>
        </div>
        <div className="sl-viewer" onTouchStart={e => { touch.current = e.touches[0] }}
          onTouchEnd={e => {
            if (!touch.current) return
            const dx = e.changedTouches[0].clientX - touch.current.clientX
            const dy = e.changedTouches[0].clientY - touch.current.clientY
            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx < 0 ? 1 : -1)
            touch.current = null
          }}>
          <img key={key} src={picture(key)} alt={title + ', ' + home.name} />
          <button onClick={() => move(-1)} aria-label="Предыдущий кадр"><ArrowLeft size={22} /></button>
          <button onClick={() => move(1)} aria-label="Следующий кадр"><ArrowRight size={22} /></button>
        </div>
        <div className="sl-story" aria-live="polite">
          <div className="sl-story-label">
            <h4>{title}</h4>
            <span>0{frame + 1} / 0{home.photos.length}</span>
          </div>
          <p>{caption}</p>
          <dl>
            <div><dt>Москва · {home.district}</dt><dd>{home.area} м² · {home.rooms}</dd></div>
            <div><dt>Проектирование</dt><dd>{home.weeks} недель</dd></div>
            <div><dt>Материалы</dt><dd>{home.materials}</dd></div>
          </dl>
          <p>{home.task}</p>
          <div className="sl-actions">
            <a className="sl-button" href="#estimate" onClick={() => { modal.current.close(); selectExample(active) }}>Рассчитать для {home.area} м² <ArrowUpRight size={20} /></a>
            <button className="sl-link" onClick={() => show((active + 1) % homes.length)}>Следующий проект <ArrowRight size={20} /></button>
          </div>
        </div>
      </dialog>
    </section>
  )
}

function Accordion({ items, process = false }) {
  return items.map(([name, text, outcome], index) => (
    <details key={name} open={process && index === 0}>
      <summary>{process && <span>0{index + 1}</span>}{name}<Plus size={23} weight="light" /></summary>
      <p>{text}</p>
      {outcome && <p className="sl-outcome">{outcome}</p>}
    </details>
  ))
}

export default function Sloy() {
  const [area, setArea] = useState(82)
  const [example, setExample] = useState('')
  useEffect(() => { document.title = 'Слой — дизайн и ремонт квартир в Москве' }, [])
  return (
    <div className="sloy">
      <Cover />
      <main>
        <Gallery selectExample={index => { setArea(homes[index].area); setExample(homes[index].name) }} />
        <section className="sl-process" id="process">
          <div className="sl-wrap">
            <img src={picture('desk')} alt="План квартиры, образцы шпона, ткани и камня на рабочем столе" loading="lazy" />
            <div>
              <p className="sl-label">02 / Как работаем</p>
              <h2>От плана <em>до ключей</em></h2>
              <p>Начинаем с привычек. Где вы пьёте первый кофе, в какой комнате работаете, часто ли остаются гости? Из этих ответов собираем план квартиры.</p>
              <Accordion items={steps} process />
            </div>
          </div>
        </section>
        <Estimate area={area} setArea={setArea} example={example} setExample={setExample} />
        <section className="sl-wrap sl-answers" id="answers">
          <div><p className="sl-label">04 / Детали</p><h2>Частые <em>вопросы</em></h2></div>
          <div><Accordion items={questions} /></div>
        </section>
      </main>
      <footer>
        <div className="sl-wrap">
          <div className="sl-foot-top">
            <div><Brand /><p>Дизайн интерьеров и ремонт<br />квартир в Москве</p></div>
            <div>{links.map(([href, name]) => <a href={href} key={href}>{name}</a>)}</div>
            <div>
              <p>Хотите оценить свой проект?</p>
              <a className="sl-link" href="#estimate">Составить смету <ArrowUpRight size={21} /></a>
            </div>
          </div>
          <div className="sl-foot-base">
            <p>Слой · Дизайн интерьеров и ремонт в Москве</p>
            <a href="/?project=sloy#price">Обсудить похожий сайт <ArrowUpRight size={17} /></a>
            <a href="#sloy">Наверх <ArrowUp size={17} /></a>
          </div>
        </div>
      </footer>
    </div>
  )
}
