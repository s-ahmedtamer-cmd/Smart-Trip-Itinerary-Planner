import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { tripReducer } from './tripReducer'
import { createInitialState } from '../utils/helpers'
import { loadTrip, saveTrip } from '../services/storage'
import { syncMutation } from '../services/api'
const TripContext = createContext(null)
export const TripProvider = ({ children }) => {
  const [state, dispatch] = useReducer(tripReducer, undefined, createInitialState)
  const [preferences, setPreferences] = useState(() => { try { return JSON.parse(localStorage.getItem('trip-preferences')) || { theme: 'light', currency: 'L.E.' } } catch { return { theme: 'light', currency: 'L.E.' } } })
  const [conflict, setConflict] = useState(null)
  const [toast, setToast] = useState(null)
  const syncLock = useRef(false)
  useEffect(() => { let active = true; loadTrip().then((saved) => { if (active) dispatch({ type: 'HYDRATE', payload: { ...createInitialState(), ...(saved || {}) } }) }); return () => { active = false } }, [])
  useEffect(() => { if (state.hydrated) saveTrip(state) }, [state])
  useEffect(() => { localStorage.setItem('trip-preferences', JSON.stringify(preferences)); document.documentElement.classList.toggle('dark', preferences.theme === 'dark') }, [preferences])
  const notify = useCallback((message, type = 'info') => { setToast({ message, type, id: Date.now() }); window.setTimeout(() => setToast(null), 3500) }, [])
  const flushQueue = useCallback(async () => {
    if (syncLock.current || !navigator.onLine || !state.pending.length) return
    syncLock.current = true
    dispatch({ type: 'SET_SYNC_STATUS', status: 'Syncing…' })
    let failed = false
    for (const mutation of state.pending) {
      try { await syncMutation(mutation); dispatch({ type: 'REMOVE_PENDING', id: mutation.id }) }
      catch (error) {
        failed = true
        if (error.status === 409) { setConflict({ local: mutation.entity, server: error.serverVersion }); dispatch({ type: 'SET_SYNC_STATUS', status: 'Conflict needs attention' }); break }
        if (error.status === 500) { dispatch({ type: 'ROLLBACK' }); notify(error.message, 'error'); break }
        dispatch({ type: 'SET_SYNC_STATUS', status: 'Saved offline · waiting to sync' }); break
      }
    }
    if (!failed) dispatch({ type: 'SET_SYNC_STATUS', status: navigator.onLine ? 'All changes synced' : 'Saved locally' })
    syncLock.current = false
  }, [state.pending, notify, conflict])
  useEffect(() => { const online = () => flushQueue(); window.addEventListener('online', online); const interval = window.setInterval(flushQueue, 45000); return () => { window.removeEventListener('online', online); window.clearInterval(interval) } }, [flushQueue])
  const value = useMemo(() => ({ state, dispatch, preferences, setPreferences, conflict, setConflict, toast, notify, flushQueue }), [state, preferences, conflict, toast, notify, flushQueue])
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}
export const useTrip = () => { const value = useContext(TripContext); if (!value) throw new Error('useTrip must be used inside TripProvider'); return value }