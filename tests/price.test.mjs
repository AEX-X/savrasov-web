import {test} from 'node:test'
import assert from 'node:assert/strict'
import {estimate} from '../src/price.js'
test('Все сочетания форматов и дополнительных услуг',()=>{
  for (const [i,base] of [13500,19000,25000,38000].entries()){
    for (let mask=0;mask<8;mask++){
      const selected=[0,1,2].filter(j=>mask&(1<<j))
      const expected=base+selected.reduce((sum,j)=>sum+[2700,4000,3000][j],0)
      const result=estimate(i,selected)
      assert.equal(result.total,expected)
      assert.equal(result.lines.length,1+selected.length)
    }
  }
})
