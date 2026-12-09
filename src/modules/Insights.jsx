import {useState} from 'react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {useHealthData} from '../context/HealthDataContext'
import {goalMetrics,dayKey,dailyValues,streak} from '../utils/journal'

const choices = {...goalMetrics,mood:{label:'Mood',unit:'/ 5'}}
const colors = ['#eff1ee','#f6c6b5','#edcc95','#d8dba8','#9bc4a2','#62ad92']
const round = n=>Number(n.toFixed(2))
export default function Insights() {
  const {journal,save} = useHealthData()
  const [type,setType] = useState('water')
  const [month,setMonth] = useState(dayKey().slice(0,7))
  const [period,setPeriod] = useState('month')
  const [year,monthNum] = month.split('-').map(Number)
  const days = Array.from({length:new Date(year,monthNum,0).getDate()},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))
  const values = dailyValues(journal,type)
  const moods = dailyValues(journal,'mood')
  const rows = period==='month' ? days.map((key,i)=>({label:String(i+1),value:values.get(key)})) :
    Array.from({length:12},(_,i)=>{
      const prefix = year+'-'+String(i+1).padStart(2,'0')
      const group = [...values].filter(([k])=>k.startsWith(prefix))
      return {label:new Date(year,i,1).toLocaleString('en',{month:'short'}),value:group.length ? round(group.reduce((n,[,v])=>n+v,0)/group.length) : undefined}
    })
  const prefix = period==='month'?month:String(year)
  return <div className="panels"><section className="panel"><h2>Statistics Dashboard</h2><div className="choices">
    <label>Calendar month<input type="month" value={month} onChange={e=>e.target.value && setMonth(e.target.value)}/></label>
    <label>Trend period<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="month">Month</option><option value="year">Year</option></select></label></div>
    <div className="stats">{Object.entries(choices).map(([key,m])=>{
      const group=[...dailyValues(journal,key)].filter(([k])=>k.startsWith(prefix))
      return <button key={key} aria-pressed={type===key} onClick={()=>setType(key)}>{m.label}<strong>{group.length ? round(group.reduce((n,[,v])=>n+v,0)/group.length) : '—'} {m.unit}</strong><small>{group.length} Logged Days</small></button>
    })}</div><small>Cards show daily averages across logged days in the selected period.</small>
    <h3>{choices[type].label} · {period==='year'?year:month}</h3>
    <p>{type === 'protein' && 'Recorded protein · '}{period==='year'?'Monthly averages across logged days':'Daily values'} ({choices[type].unit})</p>
    {rows.some(r=>r.value!=null)?<ResponsiveContainer width="100%" height={215}><BarChart data={rows}><XAxis dataKey="label"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#267761"/></BarChart></ResponsiveContainer>:<p>No entries for this period.</p>}
    </section><div className="columns"><section className="panel"><h2>Daily Goals & Streaks</h2>
    <small>Each streak counts consecutive days meeting your current target, through today or yesterday.</small>
    {Object.entries(goalMetrics).map(([key,m])=><form className="goal" key={key} onSubmit={async e=>{e.preventDefault();const raw=new FormData(e.currentTarget).get('target');const goals={...journal.goals};if(raw) goals[key]=Number(raw);else delete goals[key];await save({...journal,goals})}}>
      <label>{m.label} target ({m.unit})<input type="number" step="any" min="0.01" max={m.max} name="target" placeholder="No target" defaultValue={journal.goals[key]}/></label><button>Save</button>
      <small>{dailyValues(journal,key).get(dayKey()) ?? (key === 'protein' ? '—' : 0)} {m.unit} today · {journal.goals[key] ? streak(dailyValues(journal,key),journal.goals[key])+' day streak':'No goal set'}</small>
    </form>)}</section><section className="panel"><h2>Mood Calendar</h2><p>{month} · Average check-in score</p>
    <div className="calendar">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=><b key={d}>{d}</b>)}
    {days.map((d,i)=>{const v=moods.get(d);return <div key={d} style={{gridColumnStart:i===0?new Date(d+'T12:00:00').getDay()+1:undefined,background:colors[Math.round(v||0)]}} title={d+' · '+(v?round(v):'No mood')}><b>{i+1}</b><small>{v?round(v):'—'}</small></div>})}</div><small>1 = very low · 5 = excellent · — = no check-in</small></section></div></div>
}
