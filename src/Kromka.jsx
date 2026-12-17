import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowLeft,ArrowUpRight,Heart,ShoppingBag,Plus,Minus,X,List,MagnifyingGlass,ArrowsOutSimple,Truck,Ruler,Check,SlidersHorizontal} from '@phosphor-icons/react'
import {products,product,measurements,suggest,normalizeCart,totals} from './denim'
import './kromka.css'

const img=id=>'/images/'+id+'.webp'
const link=id=>'/kromka/?model='+id
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
const catalog='/kromka/#catalog'
const current=product(new URLSearchParams(location.search).get('model'))
const cities=['Москва','Санкт-Петербург','Казань','Екатеринбург']
const points=['Павильон 2, первый этаж','Торговый центр, вход Б']
const addresses=['Центральная ул., 5','Парковая ул., 19']
const panels={menu:'Меню',cart:'Корзина',search:'Поиск',saved:'Избранное',size:'Как выбрать размер',delivery:'Доставка и возврат',order:'Оформление',review:'Проверка заказа',done:'Список покупок',quick:'Выберите размер'}

function useStored(key,clean){
  const [value,setValue]=useState(()=>{try{return clean(JSON.parse(localStorage.getItem('kromka2-'+key)))}catch{return []}})
  useEffect(()=>{try{localStorage.setItem('kromka2-'+key,JSON.stringify(value))}catch{}},[key,value])
  return [value,setValue]
}
function Drawer({title,close,children}){
  const ref=useRef()
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog className="k-panel" ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current && e.clientX<ref.current.getBoundingClientRect().left)close()}}>
    <div className="k-between k-heading"><h2>{title}</h2><button aria-label="Закрыть" onClick={close}><X size={25}/></button></div>{children}
  </dialog>
}

function Guide({choose,item}){
  const [waist,W]=useState(''),[hips,H]=useState('')
  const result=suggest(+waist,+hips)
  return <>
    <p>Измерьте талию в самом узком месте и бёдра по самым широким точкам. Держите ленту горизонтально.</p>
    <div className="k-measure">{[['Талия',waist,W],['Бёдра',hips,H]].map(([label,v,set])=><label key={label}>{label}, см<input type="number" step="1" min="1" max="200" value={v} onChange={e=>set(e.target.value)}/></label>)}</div>
    {waist&&hips&&<div className="k-tip" aria-live="polite">{!result?'Мерки выходят за границы сетки. Проверьте значения в сантиметрах.':<>
      Рекомендуем W{result}.{item&&(item.sizes.includes(result)?<button className="k-link" onClick={()=>choose(result)}>Выбрать W{result}</button>:' В этой модели размер закончился.')}
    </>}</div>}
    <table><caption>Мерки тела в сантиметрах</caption><thead><tr><th>Размер</th><th>Талия</th><th>Бёдра</th></tr></thead>
      <tbody>{measurements.map(([s,w,h])=><tr key={s} className={s===result?'match':''}><td>W{s}</td><td>{w-(s===24?2:1)}–{w+1}</td><td>{h-(s===24?2:1)}–{h+1}</td></tr>)}</tbody>
    </table><p>Если мерки попали в разные строки, выбирайте больший размер. Длина по внутреннему шву указана у каждой модели.</p>
  </>
}

function Delivery(){
  return <>
    <h3>В пункт выдачи</h3><p>350 ₽ или бесплатно от 12 000 ₽. Заказ хранится 7 дней. Возьмите с собой номер заказа.</p>
    <h3>Курьером</h3><p>590 ₽ независимо от суммы. Выберите дневной или вечерний интервал при оформлении. Оплата при получении.</p>
    <h3>Когда приедет заказ</h3><p>В Москву и Санкт-Петербург за 2–3 дня. В Казань и Екатеринбург за 4–6 дней.</p>
    <h3>Если размер не подошёл</h3><p>Сохраните фабричные ярлыки. В течение 14 дней принесите неношеную вещь в пункт выдачи с номером заказа. Чтобы поменять размер, оформите новую пару отдельно.</p>
  </>
}

function Campaign(){
  const [slide,show]=useState(0)
  return <section className={'k-campaign slide'+slide}>
    <img key={slide} fetchPriority="high" src={img(slide?'collection':'indigo')} alt=""/>
    <div className="k-copy">
      <span>{slide?'02 / Линия и Воздух':'01 / Коллекция денима'}</span>
      <h1>{slide?<>Светлая<br/>сторона</>:<>Глубина<br/>индиго</>}</h1>
      <a href={slide?link('ice'):'#catalog'}>{slide?'Смотреть модель':'В коллекцию'} <ArrowRight size={20}/></a>
    </div>
    <div className="k-arrows"><button aria-label="Назад" onClick={()=>show(1-slide)}><ArrowLeft/></button><button aria-label="Вперёд" onClick={()=>show(1-slide)}><ArrowRight/></button></div>
  </section>
}

function Catalog({card}){
  const previous=history.state?.filters
  const [fit,F]=useState(previous?.fit||'Все'),[size,S]=useState(previous?.size||''),[sort,O]=useState(previous?.sort||''),[color,C]=useState(previous?.color||'')
  useEffect(()=>{
    history.replaceState({...history.state,filters:{fit,size,sort,color}},'')
  },[fit,size,sort,color])
  const filtered=products.filter(p=>(fit==='Все'||fit===p.fit)&&(!size||p.sizes.includes(+size))&&(!color||color===p.color))
  if(sort)filtered.sort((a,b)=>(a.price-b.price)*Number(sort))
  const reset=()=>{F('Все');S('');O('');C('')}
  return <section className="k-section" id="catalog">
    <h2>Джинсы <sup aria-live="polite">({filtered.length})</sup></h2>
    <div className="k-tools">
      <div>{['Все',...new Set(products.map(p=>p.fit))].map(f=><button key={f} onClick={()=>F(f)} aria-pressed={f===fit}>{f}</button>)}</div>
      <div><SlidersHorizontal size={19}/>
        <select aria-label="Размер" value={size} onChange={e=>S(e.target.value)}><option value="">Размер</option>{measurements.map(([s])=><option key={s} value={s}>W{s}</option>)}</select>
        <select aria-label="Цвет" value={color} onChange={e=>C(e.target.value)}><option value="">Цвет</option>{products.map(p=><option key={p.id}>{p.color}</option>)}</select>
        <select aria-label="Сортировка" value={sort} onChange={e=>O(e.target.value)}><option value="">По порядку</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option></select>
      </div>
    </div>
    {!filtered.length&&<p>Такого сочетания нет в коллекции. Попробуйте другой цвет или крой.</p>}
    {(size||color||sort||fit!=='Все')&&<button className="k-link" onClick={reset}>Сбросить фильтры</button>}
    <div className="k-grid">{filtered.map(card)}</div>
  </section>
}

export default function Kromka(){
  const [panel,open]=useState(''),[quick,Q]=useState(null),[detailSize,chooseDetail]=useState(null),[zoom,Z]=useState(0)
  const [quickSize,chooseQuick]=useState(null)
  const [size,S]=quick?[quickSize,chooseQuick]:[detailSize,chooseDetail]
  const [cart,update]=useStored('bag',normalizeCart)
  const [saved,save]=useStored('saved',v=>Array.isArray(v)?v.filter(id=>product(id)):[])
  const [query,search]=useState(''),[city,setCity]=useState(0),[courier,ship]=useState(false),[address,A]=useState(0),[slot,T]=useState('10–15')
  const [receipt,R]=useState(null)
  const item=quick||current
  const lines=panel==='done'?receipt:cart
  const {amount,delivery,total}=totals(lines,courier)
  const count=cart.reduce((sum,c)=>sum+c.qty,0)
  const added=cart.find(c=>c.id===item?.id&&c.size===size)
  const close=()=>{open('');Q(null)}
  const guide=()=>open('size')
  const favorite=p=><button className="k-heart" aria-label={'В избранное · '+p.name} aria-pressed={saved.includes(p.id)} onClick={()=>save(saved.includes(p.id)?saved.filter(id=>id!==p.id):[...saved,p.id])}><Heart weight={saved.includes(p.id)?'fill':'regular'} size={22}/></button>
  const card=p=><article key={p.id}>
    <a href={link(p.id)}><div className="k-photo"><img loading="lazy" alt={p.fit+' джинсы «'+p.name+'»'} src={img(p.id)}/></div>
      <div className="k-between"><h3>{p.name}</h3><span>{rub(p.price)}</span></div><p>{p.fit} · {p.color}</p>
    </a>
    {favorite(p)}<button className="k-quick" aria-label={'Быстрая покупка · '+p.name} onClick={()=>{Q(p);chooseQuick(null);open('quick')}}><Plus size={19}/></button>
  </article>
  const change=(c,qty)=>update(cart.map(row=>row===c?{...row,qty}:row).filter(row=>row.qty))
  function add(){
    if(added)change(added,added.qty+1)
    else update([...cart,{id:item.id,size,qty:1}])
    open('cart')
  }
  const buying=item&&<>
    <div className="k-between"><span>Размер</span><button className="k-link" onClick={guide}><Ruler size={17}/> Подобрать размер</button></div>
    <div className="k-sizes">{measurements.map(([s])=><button key={s} disabled={!item.sizes.includes(s)} aria-pressed={size===s} onClick={()=>S(s)}>{s}</button>)}</div>
    <button className="k-black" disabled={!size||added?.qty>=9} onClick={add}>{!size?'Укажите размер':added?.qty>=9?'В корзине уже 9 пар':'Добавить в корзину'} <ShoppingBag size={21}/></button>
  </>
  const nav=<><a href={catalog} onClick={close}>Коллекция</a><button onClick={guide}>Подбор размера</button><a href="/kromka/#brand" onClick={close}>О марке</a><button onClick={()=>open('delivery')}>Доставка</button></>
  const results=panel==='saved'?products.filter(p=>saved.includes(p.id)):products.filter(p=>[p.name,p.color,p.fit,p.rise+' посадка','джинсы'].join(' ').toLowerCase().replaceAll('ё','е').includes(query.toLowerCase().replaceAll('ё','е').trim()))
  useEffect(()=>{if(current)document.title=current.name+' · '+current.fit+' джинсы — Кромка'},[])
  return <div className="kr">
    <div className="k-ribbon"><a href="/">← К портфолио</a><button onClick={()=>open('delivery')}>В пункт выдачи бесплатно от 12 000 ₽</button></div>
    <header>
      <button className="k-menu" aria-label="Меню" onClick={()=>open('menu')}><List size={23}/></button>
      <a className="k-logo" href="/kromka/">КРОМКА</a>
      <nav>{nav}</nav>
      <div className="k-icons">
        <button aria-label="Поиск" onClick={()=>open('search')}><MagnifyingGlass size={22}/></button>
        <button aria-label="Избранное" onClick={()=>open('saved')}><Heart size={22} weight={saved.length?'fill':'regular'}/></button>
        <button aria-label={'Корзина · '+count} onClick={()=>open('cart')}><ShoppingBag size={22}/>{count||''}</button>
      </div>
    </header>
    <main>
      {!current?<><Campaign/><Catalog card={card}/>
      <section id="brand"><img src={img('kromka')} alt="Край тёмного денима с контрастной строчкой" loading="lazy"/>
        <div><span>О марке / Кромка</span><h2>Всё начинается<br/>с кроя</h2><p>У нас шесть моделей и четыре силуэта. Чтобы почувствовать разницу, посмотрите, как ткань ложится у щиколотки. «Дуга» сужается, «Линия» идёт прямо, а «Волна» раскрывается от колена.</p>
        <p>За основу берём хлопок. Только к «Волне» добавляем немного эластана, чтобы джинсы плотно сидели на бёдрах и не стесняли шаг.</p>
        <button className="k-link" onClick={guide}>Найти свой размер <ArrowRight/></button></div>
      </section>
      </>:<>
      <section className="k-product">
        <div><button className={'k-large crop'+zoom} aria-label="Изменить масштаб" onClick={()=>Z((zoom+1)%3)}><img src={img(current.id)} alt={current.fit+' джинсы «'+current.name+'»'}/><ArrowsOutSimple size={23}/></button>
          <div className="k-views">{['В полный рост','Пояс','Край'].map((view,i)=><button key={view} aria-pressed={i===zoom} onClick={()=>Z(i)}>{view}</button>)}</div>
        </div>
        <div className="k-info">
          <a href={catalog} className="k-link"><ArrowLeft/> Все джинсы</a>
          <div className="k-between"><h1>{current.name}</h1>{favorite(current)}</div>
          <p>{current.fit} · {current.color} · {current.rise} посадка</p>
          <h3>{rub(current.price)}</h3><p>{current.desc}</p>
          {buying}
          <button className="k-link" onClick={()=>open('delivery')}><Truck size={20}/> В пункт выдачи за 2–6 дней</button>
          <details open><summary>Посадка и длина</summary><p>{current.rise} посадка. Длина по внутреннему шву {current.length} см. На модели W26 при росте 174 см.</p></details>
          <details><summary>Состав и уход</summary><p>{current.fabric}. Выверните наизнанку, застегните молнию и стирайте при 30 °C с похожими цветами. Сушите вдали от батареи.</p></details>
          <details><summary>Доставка и возврат</summary><Delivery/></details>
        </div>
      </section>
      <section className="k-section"><h2>Ещё в коллекции</h2><div className="k-grid">{products.filter(p=>p!==current).slice(0,3).map(card)}</div></section>
      </>}
    </main>
    <footer><div className="k-between"><a className="k-logo" href="/kromka/">КРОМКА</a><nav>{nav}</nav></div>
      <div className="k-between"><a href="/">← К портфолио</a><span>Кромка · Коллекция денима</span><a href="/?project=kromka#price">Обсудить похожий сайт <ArrowUpRight/></a></div>
    </footer>
    {panel&&<Drawer key={panel} title={panels[panel]} close={close}>
      {panel==='menu'&&<nav>{nav}<a href="/">К портфолио</a></nav>}
      {panel==='delivery'&&<Delivery/>}
      {panel==='size'&&<>
        {quick&&<button className="k-link" onClick={()=>open('quick')}>← Назад к модели</button>}
        <Guide item={item} choose={s=>{S(s);open(quick?'quick':'')}}/>
      </>}
      {panel==='quick'&&<>
        <a href={link(item.id)} className="k-line"><img alt="" src={img(item.id)}/><div><h3>{item.name}</h3>{item.fit} · {item.color}<p>{rub(item.price)}</p></div><ArrowUpRight/></a>
        {buying}
      </>}
      {['saved','search'].includes(panel)&&<>
        {panel==='search'&&<input autoFocus type="search" aria-label="Поиск по коллекции" placeholder="Например, индиго" value={query} onChange={e=>search(e.target.value)}/>}
        {!results.length&&<p>{panel==='saved'?'Нажмите на сердце рядом с моделью, чтобы сохранить её здесь.':'Ничего не нашли. Попробуйте название модели, цвет или посадку.'}</p>}
        {results.map(p=><div key={p.id} className="k-line"><a href={link(p.id)}><img alt="" src={img(p.id)}/><div><h3>{p.name}</h3>{p.fit} · {p.color}<p>{rub(p.price)}</p></div></a>{favorite(p)}</div>)}
        <a className="k-link" onClick={close} href={catalog}>К коллекции <ArrowRight/></a>
      </>}
      {['cart','order','review','done'].includes(panel)&&<>
        {panel==='done'&&<div className="k-tip"><Check/> Список покупок готов к печати. Заказ не отправлен.</div>}
        {panel==='cart'&&(!lines.length?<p>Корзина пока пуста.</p>:<div className="k-tip">{amount>=12000?'Доставим в пункт выдачи бесплатно':'До бесплатной доставки в пункт выдачи ещё '+rub(12000-amount)}</div>)}
        {lines.map(row=>{
          const p=product(row.id)
          return <div className="k-line" key={p.id+row.size}>
            <img src={img(p.id)} alt=""/><div><h3>{p.name}</h3>{p.color} · W{row.size}
            {panel==='cart'?<div className="k-counter">
              <button aria-label="Уменьшить количество" disabled={row.qty===1} onClick={()=>change(row,row.qty-1)}><Minus/></button>{row.qty}
              <button aria-label="Увеличить количество" disabled={row.qty===9} onClick={()=>change(row,row.qty+1)}><Plus/></button>
            </div>:<p>{row.qty} шт.</p>}</div>
            <div>{rub(row.qty*p.price)}{panel==='cart'&&<button className="k-link" onClick={()=>change(row,0)}>Удалить</button>}</div>
          </div>
        })}
        {panel==='order'&&<>
          <p>Выберите город и способ получения, чтобы уточнить стоимость доставки.</p>
          <label>Город<select value={city} onChange={e=>setCity(+e.target.value)}>{cities.map((c,i)=><option value={i} key={c}>{c}</option>)}</select></label>
          <div className="k-views">{['Пункт выдачи','Курьер'].map((m,i)=><button aria-pressed={i===+courier} key={m} onClick={()=>{ship(!!i);A(0)}}>{m}</button>)}</div>
          <label>{courier?'Адрес':'Пункт выдачи'}<select value={address} onChange={e=>A(+e.target.value)}>{(courier?addresses:points).map((a,i)=><option key={a} value={i}>{a}</option>)}</select></label>
          {courier&&<label>Время доставки<select value={slot} onChange={e=>T(e.target.value)}><option>10–15</option><option>15–21</option></select></label>}
        </>}
        {panel!=='cart'&&<>
          {panel!=='order'&&<p>{cities[city]} · {courier?'Курьер, '+addresses[address]+', '+slot+' ч':'Пункт выдачи, '+points[address]}</p>}
          <p>Срок доставки {city<2?'2–3':'4–6'} дня. Оплата при получении.</p>
          <div className="k-between">Товары <span>{rub(amount)}</span></div>
          <div className="k-between">Доставка <span>{delivery?rub(delivery):'Бесплатно'}</span></div>
        </>}
        {!!lines.length&&<h3 className="k-between">{panel==='cart'?'Без доставки':'Итого'} <span>{rub(panel==='cart'?amount:total)}</span></h3>}
        {panel==='cart'&&<>
          {!!lines.length&&<button className="k-black" onClick={()=>open('order')}>Оформить заказ <ArrowRight/></button>}
          <a className="k-link" href={catalog} onClick={close}>Продолжить покупки</a>
        </>}
        {panel==='order'&&<><button className="k-black" onClick={()=>open('review')}>Проверить заказ <ArrowRight/></button><button className="k-link" onClick={()=>open('cart')}>Изменить корзину</button></>}
        {panel==='review'&&<><p>Соберите список для печати или сохраните его в PDF. Заказ в магазин не отправляется.</p>
          <button className="k-black" onClick={()=>{R(cart);open('done')}}>Собрать список покупок <Check/></button><button className="k-link" onClick={()=>open('order')}>Изменить доставку</button></>}
        {panel==='done'&&<><button className="k-black" onClick={()=>window.print()}>Распечатать или сохранить PDF</button><button className="k-link" onClick={close}>Вернуться к покупкам</button></>}
      </>}
    </Drawer>}
  </div>
}

