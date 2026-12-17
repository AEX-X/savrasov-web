import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normalizeCart,products,totals,suggest,measurements} from '../src/denim.js'
import {nearest,isVisit,start,daysAfter,today,calendar,looks,minutes,total} from '../src/formaSchedule.js'
import {plans,total as rate} from '../src/sloy-data.js'

test('Кромка · диапазоны мерок и выбор по большей мерке',()=>{
  for (const [size,w,h] of measurements) {
    assert.equal(suggest(w,h),size)
    assert.equal(suggest(w+1,h+1),size)
  }
  assert.equal(suggest(67,95),27)
  assert.equal(suggest(67,125),null)
  assert.equal(suggest(0,0),null)
})

test('Кромка · корзина игнорирует испорченные строки, учитывает количество и способ получения',()=>{
  const valid={id:'blue',size:26,qty:1}
  const bad=[null,{}, {...valid,id:'out'}, {...valid,qty:-1}, {...valid,size:80}]
  assert.deepEqual(normalizeCart([...bad,valid]),[valid])
  assert.equal(totals([valid]).total,7250)
  assert.equal(totals([{...valid,qty:2}]).total,13800)
  assert.equal(totals([{...valid,qty:2}],true).total,14390)
  for(const p of products) for(const size of p.sizes){
    assert.equal(totals(normalizeCart([{id:p.id,size,qty:1}])).amount,p.price)
  }
})

test('Форма · образы ведут к доступным мастерам, экспорт передаёт время по Москве',()=>{
  const now=Date.parse('2026-12-17T17:00:00Z')
  for(const [look,{master,service}] of looks.entries()){
    const c={look,master,service,long:false}
    const visit={...c,...nearest(daysAfter(today(now)),master,minutes(c),now)}
    assert.ok(isVisit(visit,now))
    assert.ok(!isVisit(visit,start(visit)+1))
    const file=calendar(visit,now)
    assert.ok(file.includes('DTSTART:'+new Date(start(visit)).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'))
    assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
  }
  assert.equal(total({service:4,long:true}),12500)
  assert.equal(minutes({service:4,long:true}),150)
})

test('Слой · стоимость за квадратный метр и сумма по видам работ',()=>{
  assert.equal(rate(plans[1].items)*48,235200)
  assert.equal(rate(plans[2].items)*82,2624000)
  assert.equal((rate(plans[2].items)+1800)*82,2771600)
})
