import {test,expect} from './fixtures.js'
import {emptyJournal} from '../src/utils/journal.js'

test('SQLite survives a server restart and rejects stale or invalid writes atomically',async({app,request})=>{
  const url=()=>new URL('/api/journal',app.url).href
  const data={...emptyJournal(),goals:{protein:60}}
  const put=(revision,data)=>request.put(url(),{data:{revision,data}})
  expect(await (await request.get(url())).json()).toEqual({revision:0,data:emptyJournal()})
  expect((await put(0,data)).status()).toBe(200)
  expect((await put(0,emptyJournal())).status()).toBe(409)
  expect((await put(1,{...data,logs:[{}]})).status()).toBe(400)
  expect((await request.put(url(),{headers:{'Content-Type':'text/plain'},data:'invalid'})).status()).toBe(415)
  await app.restart()
  expect(await (await request.get(url())).json()).toEqual({revision:1,data})
})
