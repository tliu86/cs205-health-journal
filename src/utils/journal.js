export const metrics = {
  sleep: { label: 'Sleep', unit: 'h', field: 'Hours slept', max: 24 },
  water: { label: 'Water', unit: 'mL', field: 'Water (mL)', max: 20000 },
  exercise: { label: 'Exercise', unit: 'min', field: 'Duration (min)', max: 1440 },
  meal: { label: 'Meals', unit: 'kcal', field: 'Energy (kcal)', max: 20000 }
}

export const goalMetrics = { ...metrics, protein: { label: 'Protein', unit: 'g', max: 1000 } }

export function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}

export const emptyJournal = () => ({ moodEntries: [], logs: [], goals: {} })
const finite = (value, max) => Number.isFinite(value) && value > 0 && value <= max
function validDay(day) {
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    dayKey(new Date(day + 'T12:00:00')) === day
}
function unique(rows, check) {
  return Array.isArray(rows) && rows.every(row => row && check(row)) &&
    new Set(rows.map(row => row.id)).size === rows.length
}
export function validJournal(data) {
  if (!data || !unique(data.moodEntries, m => Number.isSafeInteger(m.id) &&
    Number.isInteger(m.mood) && finite(m.mood,5) && typeof m.timestamp === 'string' &&
    Number.isFinite(Date.parse(m.timestamp)) && typeof m.date === 'string' &&
    typeof m.time === 'string')) return false
  return unique(data.logs, e => typeof e.id === 'string' && e.id.length > 0 &&
    validDay(e.day) && Object.hasOwn(metrics,e.type) && finite(e.amount,metrics[e.type].max) &&
    typeof e.note === 'string' && e.note.length <= 160 &&
    (e.protein == null || (e.type === 'meal' && Number.isFinite(e.protein) && e.protein >= 0 && e.protein <= 1000))) &&
    data.goals && typeof data.goals === 'object' && !Array.isArray(data.goals) &&
    Object.entries(data.goals).every(([k,v]) => Object.hasOwn(goalMetrics,k) && finite(v,goalMetrics[k].max))
}
export function dailyValues(journal, type) {
  const days = new Map()
  if (type === 'protein') {
    for (const meal of journal.logs) {
      if (meal.type === 'meal' && meal.protein != null) {
        days.set(meal.day, (days.get(meal.day) ?? 0) + meal.protein)
      }
    }
    return days
  }
  for (const e of type === 'mood' ? journal.moodEntries : journal.logs.filter(e => e.type === type)) {
    const key = type === 'mood' ? dayKey(new Date(e.timestamp)) : e.day
    const value = days.get(key) || { sum: 0, count: 0 }
    value.sum += type === 'mood' ? e.mood : e.amount
    value.count++
    days.set(key,value)
  }
  return new Map([...days].map(([key,v]) => [key,type === 'mood' ? v.sum/v.count : v.sum]))
}
export function streak(days, target, now = new Date()) {
  if (!target) return 0
  const cursor = new Date(now)
  if (!(days.get(dayKey(cursor)) >= target)) cursor.setDate(cursor.getDate()-1)
  let count = 0
  while (days.get(dayKey(cursor)) >= target) {
    count++
    cursor.setDate(cursor.getDate()-1)
  }
  return count
}
