export const makeId = () => crypto.randomUUID()
export const now = () => new Date().toISOString()
export const formatDuration = (minutes) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`
export const currencyRates = { 'L.E.': 1, USD: 0.0203, EUR: 0.0187 }
export const formatMoney = (amount, currency = 'L.E.') => {
  const converted = amount * currencyRates[currency]
  const locale = currency === 'L.E.' ? 'en-EG' : 'en-US'
  return new Intl.NumberFormat(locale, { style: 'currency', currency: currency === 'L.E.' ? 'EGP' : currency, maximumFractionDigits: 0 }).format(converted)
}
export const getDayTotals = (day, activities) => {
  const items = activities.filter((item) => item.dayId === day.id)
  return { duration: items.reduce((sum, item) => sum + Number(item.duration || 0), 0), cost: items.reduce((sum, item) => sum + Number(item.cost || 0), 0), count: items.length }
}
export const getTripTotals = (state) => ({ duration: state.activities.reduce((sum, item) => sum + Number(item.duration || 0), 0), cost: state.activities.reduce((sum, item) => sum + Number(item.cost || 0), 0), count: state.activities.length })
export const readFilters = () => { const params = new URLSearchParams(window.location.search); return { query: params.get('q') || '', tag: params.get('tag') || 'All' } }
export const filterActivities = (activities, filters) => activities.filter((item) => `${item.title} ${item.notes}`.toLowerCase().includes(filters.query.toLowerCase()) && (filters.tag === 'All' || item.tags.includes(filters.tag)))
export const isEditableTarget = (target) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || target?.isContentEditable
export const createInitialState = () => {
  const day1 = { id: makeId(), title: 'Day 1 · Arrival', archived: false, version: 1, lastModifiedAt: now() }
  const day2 = { id: makeId(), title: 'Day 2 · Explore Cairo', archived: false, version: 1, lastModifiedAt: now() }
  const unscheduled = { id: makeId(), title: 'Unscheduled Ideas', archived: false, version: 1, lastModifiedAt: now() }
  const activities = [
    { id: makeId(), dayId: day1.id, title: 'Airport transfer', notes: 'Private transfer to the hotel.', duration: 60, cost: 350, tags: ['Transit'], version: 1, lastModifiedAt: now() },
    { id: makeId(), dayId: day1.id, title: 'Hotel check-in', notes: 'Leave bags and take a short break.', duration: 45, cost: 0, tags: ['Hotel'], version: 1, lastModifiedAt: now() },
    { id: makeId(), dayId: day2.id, title: 'Visit the Egyptian Museum', notes: 'Explore the main galleries.', duration: 180, cost: 450, tags: ['Sightseeing'], version: 1, lastModifiedAt: now() },
    { id: makeId(), dayId: day2.id, title: 'Lunch in downtown', notes: 'Try traditional Egyptian food.', duration: 75, cost: 280, tags: ['Food'], version: 1, lastModifiedAt: now() },
    { id: makeId(), dayId: unscheduled.id, title: 'Nile evening cruise', notes: 'Move this activity to a day when convenient.', duration: 120, cost: 600, tags: ['Sightseeing'], version: 1, lastModifiedAt: now() }
  ]
  return { trip: { name: 'Cairo Getaway', destination: 'Cairo, Egypt', budget: 5000 }, days: [day1, day2, unscheduled], activities, pending: [], syncStatus: 'Loading trip…', hydrated: false, history: [], future: [] }
}