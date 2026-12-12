const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const SETTINGS_KEY = 'smart-trip-mock-settings'
export const getMockSettings = () => { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { latency: 450, failure: 'none' } } catch { return { latency: 450, failure: 'none' } } }
export const setMockSettings = (settings) => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
export const syncMutation = async (mutation) => {
  const settings = getMockSettings()
  await wait(settings.latency)
  if (!navigator.onLine) throw new Error('You are offline. The change is queued.')
  if (settings.failure === '500') { const error = new Error('Mock server error (500). Your change was rolled back.'); error.status = 500; throw error }
  if (settings.failure === '409') { const error = new Error('Version conflict (409). Choose which version to keep.'); error.status = 409; error.serverVersion = { ...mutation.entity, title: `${mutation.entity.title} (server)` }; throw error }
  return { ok: true, version: (mutation.entity.version || 0) + 1 }
}