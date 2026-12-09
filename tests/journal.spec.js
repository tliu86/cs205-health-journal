import {test,expect} from '@playwright/test'
import {emptyJournal,dailyValues,streak,validJournal} from '../src/utils/journal.js'

test('daily totals keep explicit zero and exclude meals without protein',()=>{
  const journal=emptyJournal()
  journal.logs=[['01',undefined],['02',0],['03',25],['03',35]].map(([day,protein],i)=>({
    id:String(i),day:'2026-01-'+day,type:'meal',amount:400,note:'Lunch',protein
  }))
  expect([...dailyValues(journal,'protein')]).toEqual([['2026-01-02',0],['2026-01-03',60]])
  expect(dailyValues(journal,'meal').get('2026-01-03')).toBe(800)
  journal.logs[3].protein=34
  expect(dailyValues(journal,'protein').get('2026-01-03')).toBe(59)
})

test('streaks cross years, include yesterday while today is open, and stop at a gap',()=>{
  const days=new Map([['2025-12-29',60],['2025-12-31',60],['2026-01-01',65]])
  const today=new Date(2026,0,2,12)
  expect(streak(days,60,today)).toBe(2)
  days.set('2026-01-02',60)
  expect(streak(days,60,today)).toBe(3)
  expect(streak(days,65,today)).toBe(1)
  expect(streak(days,undefined,today)).toBe(0)
})

test('journal validation checks dates, quantities, unique identifiers and goal limits',()=>{
  const entry={id:'meal',type:'meal',amount:500,day:'2024-02-29',note:'Lunch',protein:0}
  const journal={...emptyJournal(),logs:[entry],goals:{protein:100}}
  expect(validJournal(journal)).toBeTruthy()
  for (const change of [{day:'2025-02-29'},{amount:0},{amount:20001},{protein:-1},{protein:1001},{type:'invalid'}]) {
    expect(validJournal({...journal,logs:[{...entry,...change}]})).toBeFalsy()
  }
  expect(validJournal({...journal,logs:[entry,entry]})).toBeFalsy()
  expect(validJournal({...journal,goals:{protein:0}})).toBeFalsy()
})
