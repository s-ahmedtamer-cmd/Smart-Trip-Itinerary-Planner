const STORAGE_KEY = 'smart-trip-planner-v1'
export const loadTrip = async () => { try { const value = localStorage.getItem(STORAGE_KEY); return value ? JSON.parse(value) : null } catch { return null } }
export const saveTrip = async (state) => { try { const persisted = { ...state }; delete persisted.history; delete persisted.future; localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted)); return true } catch { return false } }
export const clearTrip = () => localStorage.removeItem(STORAGE_KEY)