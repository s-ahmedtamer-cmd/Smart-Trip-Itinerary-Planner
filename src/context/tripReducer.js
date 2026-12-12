import { makeId, now } from '../utils/helpers'
const snapshot = (state) => ({ trip: state.trip, days: state.days, activities: state.activities, pending: state.pending })
const withHistory = (state, next) => ({ ...next, history: [...(state.history || []), snapshot(state)].slice(-40), future: state.future || [], hydrated: true })
const updateActivity = (activities, id, changes) => activities.map((item) => item.id === id ? { ...item, ...changes, version: (item.version || 0) + 1, lastModifiedAt: now() } : item)
export const tripReducer = (state, action) => {
  switch (action.type) {
    case 'HYDRATE': return { ...action.payload, history: [], future: [], hydrated: true }
    case 'ADD_DAY': { const day = { id: makeId(), title: action.title || `Day ${state.days.length}`, archived: false, version: 1, lastModifiedAt: now() }; return withHistory(state, { ...state, days: [...state.days, day] }) }
    case 'UPDATE_DAY': return withHistory(state, { ...state, days: state.days.map((day) => day.id === action.id ? { ...day, title: action.title, version: day.version + 1, lastModifiedAt: now() } : day) })
    case 'ARCHIVE_DAY': return withHistory(state, { ...state, days: state.days.map((day) => day.id === action.id ? { ...day, archived: true, lastModifiedAt: now() } : day) })
    case 'ADD_ACTIVITY': { const activity = { ...action.activity, id: makeId(), tags: action.activity.tags || [], version: 1, lastModifiedAt: now() }; return withHistory(state, { ...state, activities: [...state.activities, activity], pending: [...state.pending, { id: makeId(), type: 'activity', entity: activity }] }) }
    case 'UPDATE_ACTIVITY': { const activity = state.activities.find((item) => item.id === action.id); if (!activity) return state; const updated = { ...activity, ...action.changes, version: activity.version + 1, lastModifiedAt: now() }; return withHistory(state, { ...state, activities: updateActivity(state.activities, action.id, action.changes), pending: [...state.pending, { id: makeId(), type: 'activity', entity: updated }] }) }
    case 'DELETE_ACTIVITY': return withHistory(state, { ...state, activities: state.activities.filter((item) => item.id !== action.id) })
    case 'MOVE_ACTIVITY': { const activity = state.activities.find((item) => item.id === action.id); if (!activity) return state; const moving = { ...activity, dayId: action.dayId, lastModifiedAt: now(), version: activity.version + 1 }; const rest = state.activities.filter((item) => item.id !== action.id); const target = rest.filter((item) => item.dayId === action.dayId); const others = rest.filter((item) => item.dayId !== action.dayId); const index = Math.max(0, Math.min(action.index ?? target.length, target.length)); target.splice(index, 0, moving); const ordered = [...others]; state.days.forEach((day) => ordered.push(...target.filter((item) => item.dayId === day.id))); return withHistory(state, { ...state, activities: ordered, pending: [...state.pending, { id: makeId(), type: 'activity', entity: moving }] }) }
    case 'UPDATE_TRIP': return withHistory(state, { ...state, trip: { ...state.trip, ...action.changes } })
    case 'ROLLBACK': { const previous = state.history?.[state.history.length - 1]; if (!previous) return state; return { ...state, ...previous, history: state.history.slice(0, -1), syncStatus: 'Change rolled back' } }
    case 'UNDO': { if (!state.history?.length) return state; const previous = state.history[state.history.length - 1]; return { ...state, ...previous, history: state.history.slice(0, -1), future: [snapshot(state), ...(state.future || [])] } }
    case 'REDO': { if (!state.future?.length) return state; const next = state.future[0]; return { ...state, ...next, history: [...(state.history || []), snapshot(state)], future: state.future.slice(1) } }
    case 'SET_PENDING': return { ...state, pending: action.pending }
    case 'REMOVE_PENDING': return { ...state, pending: state.pending.filter((item) => item.id !== action.id) }
    case 'SET_SYNC_STATUS': return { ...state, syncStatus: action.status }
    case 'APPLY_SERVER_VERSION': return { ...state, activities: updateActivity(state.activities, action.id, action.serverVersion), pending: state.pending.filter((item) => item.entity.id !== action.id) }
    case 'KEEP_LOCAL': return { ...state, pending: state.pending.filter((item) => item.entity.id !== action.id) }
    default: return state
  }
}