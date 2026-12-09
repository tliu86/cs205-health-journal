import {useState} from 'react'
import {HealthDataProvider} from './context/HealthDataContext'
import MoodTracker from './modules/MoodTracker'
import PhysicalLog from './modules/PhysicalLog'
import Insights from './modules/Insights'
import DailyGraph from './components/DailyGraph'
import WeeklyGraph from './components/WeeklyGraph'
import HistoryView from './components/HistoryView'
import FileManager from './components/FileManager'
import './journal.css'

export default function App() {
  const [tab,setTab] = useState('Daily Log')
  return <main className="journal"><header><h1>Health Journal</h1></header>
    <nav className="choices">{['Daily Log','Insights','Mood History','Data'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
    <HealthDataProvider>{tab==='Daily Log' && <div className="panels"><div className="columns"><PhysicalLog/><MoodTracker/></div><div className="columns"><DailyGraph/><WeeklyGraph/></div></div>}
    {tab==='Insights' && <Insights/>}{tab==='Mood History' && <HistoryView/>}{tab==='Data' && <FileManager/>}</HealthDataProvider></main>
}
