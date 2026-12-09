import {useState} from 'react'
import {useHealthData} from '../context/HealthDataContext'
import {emptyJournal} from '../utils/journal'

export default function FileManager() {
  const {journal,save}=useHealthData()
  const [raw,setRaw]=useState('')
  const [message,setMessage]=useState('')
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(journal,null,2)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url;link.download='health-journal.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  async function restore() {
    try {
      const data=JSON.parse(raw)
      const legacy=Array.isArray(data.moodEntries) && !('logs' in data) && !('goals' in data)
      if (!confirm(legacy?'Replace mood history with this backup?':'Replace this journal with the imported backup?')) return
      if(await save(legacy?{...journal,moodEntries:data.moodEntries}:data)){setMessage('Import complete.');setRaw('')}
    } catch {setMessage('Enter valid journal JSON.')}
  }
  return <section className="panel"><h2>Journal Backups</h2><p>Entries and goals are saved to the local SQLite database.</p>
    <button className="primary" onClick={download}>Download JSON Backup</button>
    <label>Choose a JSON backup<input type="file" accept=".json" onChange={async e=>{if(e.target.files[0])setRaw(await e.target.files[0].text())}}/></label>
    <label>Backup JSON<textarea rows={5} value={raw} onChange={e=>setRaw(e.target.value)}/></label>
    <button disabled={!raw} onClick={restore}>Import Backup</button>
    <button onClick={async()=>{if(confirm('Clear all journal entries and goals?') && await save(emptyJournal()))setMessage('Journal cleared.')}}>Clear Journal</button>
    <p role="status">{message}</p></section>
}
