import {useState,useRef} from 'react'
import {ArrowUpRight,ArrowUp,ArrowRight,ArrowBendRightDown,Check,List,X,Copy} from '@phosphor-icons/react'
import '@fontsource/marck-script/cyrillic.css'
import {estimate,plans,extras,rub} from './price'
import './portfolio.css'

const demos = [
  ['sloy','Слой','Ремонт квартир','Галерея интерьеров, расчёт сметы и бриф на ремонт.',1,[1],
    'Из галереи к смете','Владельцу квартиры важно понять, во сколько обойдётся похожий интерьер. Из каждого проекта можно перенести площадь и стиль в расчёт, выбрать состав работ и скачать смету вместе с пожеланиями для студии.',
    'Базовый расчёт включает одну формулу. Галерею со сравнением и выгрузку сметы оценю отдельно.'],
  ['forma','Форма','Студия волос','Подбор образа, мастера и времени визита.',1,[2],
    'Запись по фотографии','Часто проще показать желаемую стрижку, чем назвать услугу. По фотографии можно перейти к мастеру, увидеть его работы и выбрать время с учётом длительности процедуры. Визит можно перенести или добавить в календарь.',
    'В расчёте учтено подключение вашего виджета записи. Разработку собственного расписания оценю отдельно.'],
  ['kromka','Кромка','Магазин джинсов','Каталог с подбором размера и оформлением заказа.',3,[],
    'Джинсы по меркам','Когда примерить вещь нельзя, помогают детали. В карточке можно приблизить пояс и край, сверить длину и подобрать размер по талии и бёдрам. В корзине видно, сколько осталось до бесплатной доставки.',
    'В базовую цену каталога входит заявка по товару. Корзину и оформление заказа оценю отдельно.'],
  ['reis','Рейс','Грузоперевозки','Сравнение машин, тарифов и сроков доставки.',2,[1],
    'Какой машиной везти','Отправителю достаточно знать маршрут и размеры груза. Сайт сравнивает подходящие варианты по цене и сроку. Выбранный тариф и дополнительные услуги попадают в предложение, которое можно передать коллеге.',
    'Базовый расчёт включает одну формулу. Подбор машины и сравнение нескольких тарифов оценю отдельно.'],
]
function Work(){
  const modal=useRef(null)
  const [project,setProject]=useState(demos[0])
  const [slug,name,industry,,,,title,story]=project
  return <section id="work" aria-label="Работы">
    <div className="showcase">{demos.map(project=>{
      const [id,brand,type,text]=project
      return <article key={id}>
        <a href={'/'+id+'/'}>
          <div className="tile"><img src={'/images/'+(id==='kromka'?'indigo':id)+'.webp'} alt=""/><span>{brand}</span></div>
          <div className="caption"><h3>{type}<ArrowUpRight aria-hidden="true"/></h3><p>{text}</p></div>
        </a>
        <button className="overview" aria-label={'О проекте «'+brand+'»'} onClick={()=>{setProject(project);modal.current.showModal()}}>О проекте <span>+</span></button>
      </article>
    })}</div>
    <p className="note">Нажмите на обложку, чтобы открыть сайт, или выберите «О проекте», чтобы узнать, как он устроен.</p>
    <dialog ref={modal} className="case" aria-labelledby="case-name" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <div>
        <button className="case-close" aria-label="Закрыть" onClick={()=>modal.current.close()}><X/></button>
        <img key={slug} alt={'Главная страница «'+name+'»'} src={'/images/site-'+slug+'.webp'} width="1100" height="619" loading="lazy"/>
        <div className="case-body">
          <small>{industry} / {name}</small>
          <h2 id="case-name">{title}</h2><p>{story}</p>
          <div className="actions"><a href={'/'+slug+'/'} className="primary">Открыть сайт <ArrowUpRight/></a><a href={'/?project='+slug+'#price'} className="line">Оценить похожий</a></div>
        </div>
      </div>
    </dialog>
  </section>
}
const contact = 'https://t.me/Antipov302'
const choice = demos.find(d=>d[0]===new URLSearchParams(location.search).get('project'))
function Brand(){
  return <a className="brand" href="#top">Саврасов <span aria-hidden="true">Святослав</span></a>
}
function Header(){
  const [open,setOpen]=useState(false)
  return <header onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <Brand/>
    <nav id="nav" data-open={open} onClick={()=>setOpen(false)}>
      <a href="#work">Работы</a><a href="#about">Обо мне</a><a href="#price">Стоимость</a>
    </nav>
    <a className="talk" href="#contact" onClick={()=>setOpen(false)}>Связаться <ArrowUpRight/></a>
    <button className="menu" aria-label="Меню" aria-controls="nav" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<List/>}</button>
  </header>
}
function Price(){
  const [plan,setPlan]=useState(choice?.[4]??0)
  const [selected,setSelected]=useState(choice?.[5]??[])
  const [copy,setCopy]=useState('')
  const toggle=i=>setSelected(selected.includes(i)?selected.filter(v=>v!==i):[...selected,i])
  const {lines,total}=estimate(plan,selected)
  const samePlan=choice&&plan===choice[4]&&choice[5].every(n=>selected.includes(n))
  const message=['Здравствуйте, Святослав! Хочу обсудить сайт.',choice?'Мне понравился проект «'+choice[1]+'».':'',...lines.map(([name,price])=>name+' — '+rub(price)), 'Ориентировочная стоимость — '+rub(total)+'.',choice?'Подскажите, сколько будут стоить дополнительные функции, как в этом проекте?':''].filter(Boolean).join('\n')
  async function copyPrice(){
    try{await navigator.clipboard.writeText(message);setCopy('ok')}catch{setCopy('manual')}
  }
  return <section id="price" className="pad">
    <h2>Сколько стоит <em>сайт</em></h2>
    <div className="pricing">
      <div onChange={()=>setCopy('')}>
        <fieldset><legend>01 / Формат сайта</legend>
          {plans.map(([name,price,details],i)=><label key={name}>
            <input type="radio" name="plan" checked={plan===i} onChange={()=>setPlan(i)}/>
            <span>{name}<small>{details}</small></span><b>{rub(price)}</b>
          </label>)}
        </fieldset>
        <fieldset><legend>02 / Дополнительно</legend>
          {extras.map(([name,price,details],i)=><label key={name}>
            <input type="checkbox" checked={selected.includes(i)} onChange={()=>toggle(i)}/>
            <span>{name}<small>{details}</small></span><b>+ {rub(price)}</b>
          </label>)}
        </fieldset>
      </div>
      <aside>
        <div className="mini" aria-hidden="true">
          <img loading="lazy" src="/images/mini.webp" width="361" height="600" alt=""/>
          {copy==='ok'&&<span>Готово!</span>}
        </div>
        <p>{samePlan?'Базовая версия проекта «'+choice[1]+'»':'Предварительная стоимость'}</p>
        <output aria-live="polite">{rub(total)}</output>
        <ul>{lines.map(([name])=><li key={name}><Check/>{name}</li>)}</ul>
        <p>Включены дизайн, мобильная версия, одна форма заявки и один раунд правок. Тексты и фото предоставляете вы.</p>
        {samePlan?<p>{choice[8]}</p>:plan===3&&<p>{demos[2][8]}</p>}
        <p>Домен, хостинг и платные сервисы оплачиваются отдельно. Для CRM, приёма платежей и нестандартных функций подготовлю отдельную оценку.</p>
        <a className="primary" href={contact+'?text='+encodeURIComponent(message)} target="_blank" rel="noreferrer">Обсудить в Telegram <ArrowUpRight/></a>
        <button className="copy" onClick={copyPrice} aria-live="polite"><Copy/>{copy==='ok'?'Расчёт скопирован':'Скопировать расчёт'}</button>
        {copy==='manual'&&<textarea readOnly aria-label="Расчёт для копирования" value={message} onFocus={e=>e.target.select()}/>}
      </aside>
    </div>
  </section>
}

export default function App(){
  return <main className="sv" id="top">
    <section className="hero">
      <img className="backdrop" alt="" fetchPriority="high" src="/images/hero.webp"/>
      <Header/>
      <div className="intro">
        <h1>Сайты для<br/>малого бизнеса<br/><em>и предпринимателей</em></h1>
        <p>Я Святослав. Продумываю структуру,<br/>делаю дизайн и пишу код.</p>
        <div className="actions"><a className="primary" href={contact} target="_blank" rel="noreferrer">Обсудить проект <ArrowUpRight/></a><a className="line" href="#price">Рассчитать цену</a></div>
      </div>
    </section>
    <Work/>
    <section id="about" className="pad">
      <figure className="portrait">
        <img className="paint" loading="lazy" src="/images/paint.webp" width="760" height="760" alt=""/>
        <img className="cutout" loading="lazy" src="/images/portrait.webp" width="1040" height="1300" alt="ИИ-портрет Святослава Саврасова"/>
        <figcaption aria-hidden="true">Это я <ArrowBendRightDown weight="light"/></figcaption>
      </figure>
      <div className="bio"><h2>Святослав<br/><em>Саврасов</em></h2>
        <p>Я веб-разработчик, учусь на бизнес-информатике. Работаю с вами напрямую, от первого разговора до запуска сайта.</p>
        <p>Сначала разбираюсь, как у вас покупают. Например, для студии важно показать доступное время, а для перевозчика — сразу назвать цену маршрута.</p>
        <p>Разрабатываю на React и TypeScript. Могу связать сайт с Telegram, настроить передачу заявок в amoCRM или Битрикс24.</p>
        <a className="line" href="#contact">Обсудить вашу задачу <ArrowRight/></a>
      </div>
    </section>
    <Price/>
    <footer id="contact" className="pad">
      <div className="contact-body">
        <div className="reach">
          <h2>Обсудим <em>проект?</em></h2>
          <p>Расскажите, чем занимаетесь и что посетитель должен сделать на сайте.</p>
          <div className="actions"><a className="primary" href={contact} target="_blank" rel="noreferrer">Написать в Telegram <ArrowUpRight/></a>
          <a className="line" href="mailto:innadark46@gmail.com">innadark46@gmail.com</a>
          <a className="line" href="tel:+79093801739">+7 909 380-17-39</a></div>
        </div>
        <img className="call" loading="lazy" src="/images/call.webp" width="783" height="950" alt=""/>
      </div>
      <div className="end"><Brand/><a href="#top">Наверх <ArrowUp/></a></div>
    </footer>
  </main>
}
