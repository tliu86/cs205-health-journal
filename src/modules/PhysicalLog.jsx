import {useState} from 'react'
import {useHealthData} from '../context/HealthDataContext'
import {metrics,dayKey,dailyValues} from '../utils/journal'

export default function PhysicalLog() {
  const {journal,save} = useHealthData()
  const [day,setDay] = useState(dayKey())
  const [type,setType] = useState('sleep')
  const [editing,setEditing] = useState(null)
  const [message,setMessage] = useState('')
  const metric = metrics[type]
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const entry = {id: editing?.id || crypto.randomUUID(),day,type,amount:Number(data.get('amount')),note:String(data.get('note') || '').trim()}
    if (type === 'meal' && data.get('protein')) entry.protein = Number(data.get('protein'))
    const logs = editing ? journal.logs.map(e=>e.id===editing.id ? entry : e) : [...journal.logs,entry]
    if (await save({...journal,logs})) {setEditing(null); form.reset();setMessage(metric.label+' saved.')}
  }
  function select(type) {setType(type);setEditing(null);setMessage('')}
  return <section className="panel"><h2>Physical Health Log</h2>
    <label>Log date <input type="date" required value={day} onChange={e=>{setDay(e.target.value);setEditing(null);setMessage('')}}/></label>
    <div className="choices">{Object.entries(metrics).map(([key,m])=><button key={key} aria-pressed={type===key} onClick={()=>select(key)}>{m.label}</button>)}</div>
    <form key={[type,editing?.id,day].join('/')} onSubmit={submit}>
      {type==='sleep' && <small>Use the date you woke up.</small>}
      <label>{metric.field}<input name="amount" type="number" step="any" min="0.01" max={metric.max} required defaultValue={editing?.amount}/></label>
      <label>{type==='exercise'?'Activity':type==='meal'?'Meal or food':'Notes (optional)'}<input name="note" maxLength={160} required={['exercise','meal'].includes(type)} defaultValue={editing?.note}/></label>
      {type==='meal' && <label>Protein (g, optional)<input name="protein" type="number" min="0" max="1000" step="any" defaultValue={editing?.protein}/></label>}
      <button className="primary" disabled={!day}>{editing?'Update Entry':'Save Entry'}</button>
      {editing && <button type="button" onClick={()=>setEditing(null)}>Cancel Edit</button>}
    </form><small role="status">{message}</small>
    <h3>Entries for This Day</h3>
    <p>Recorded protein: {dailyValues(journal,'protein').get(day) ?? '—'} g</p>
    {!journal.logs.some(e=>e.day===day) && <p>No physical health entries for this date.</p>}
    {journal.logs.filter(e=>e.day===day).map(e=><div className="entry" key={e.id}><span>{metrics[e.type].label} · {e.amount} {metrics[e.type].unit} {e.note} {e.protein!=null && '· '+e.protein+' g protein'}</span>
    <button onClick={()=>{setEditing(e);setType(e.type);setMessage('')}}>Edit</button>
    <button onClick={async()=>{if(confirm('Delete this entry?') && await save({...journal,logs:journal.logs.filter(x=>x.id!==e.id)})) {setEditing(null);setMessage('Entry deleted.')}}}>Delete</button></div>)}
  </section>
}
