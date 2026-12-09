import {createContext,useContext,useState,useEffect,useRef} from 'react'
import {emptyJournal,validJournal} from '../utils/journal'
import {loadData} from '../utils/storage'

const Context = createContext(null)
async function request(options) {
  const response = await fetch('/api/journal',options)
  const body = await response.json()
  if (!response.ok) throw Error(body.error)
  return body
}
function put(revision,data) {
  return request({method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,data})})
}
export function HealthDataProvider({children}) {
  const [state,setState] = useState(null)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const lock = useRef(false)
  useEffect(() => {
    let live = true
    async function init() {
      let snapshot = await request()
      if (!live) return
      if (snapshot.revision === 0) {
        const old = loadData()
        if (old.moodEntries.length) snapshot = await put(0,{...emptyJournal(),...old})
      }
      if (live) setState(snapshot)
    }
    init().catch(e => live && setError(e.message))
    return () => {live=false}
  },[])
  async function save(data) {
    if (lock.current) return false
    lock.current = true
    setBusy(true)
    try {
      if (!validJournal(data)) throw Error('Check the journal fields and try again.')
      setState(await put(state.revision,data))
      setError('')
      return true
    } catch(e) {setError(e.message); return false}
    finally { lock.current=false;setBusy(false) }
  }
  const data = state?.data
  return <Context.Provider value={data && {...data,save,
    addMoodEntry:e=>save({...data,moodEntries:[...data.moodEntries,e]}),
    deleteMoodEntry:id=>save({...data,moodEntries:data.moodEntries.filter(e=>e.id!==id)}),
    journal:data}}>
    {error && <div role="alert" className="notice">{error} <button onClick={()=>location.reload()}>Reload journal</button></div>}
    {data ? <fieldset disabled={busy}>{children}</fieldset> : <p>{error ? 'Journal unavailable.' : 'Opening journal…'}</p>}
  </Context.Provider>
}
export const useHealthData = () => useContext(Context)
