export const PROGRESS_CHANGE_EVENT = 'bankprep:progress-change'
export const ACTIVE_USER_KEY = 'bankprep-active-user'
export const GUEST_STATE_KEY = 'bankprep-guest-state'

function isProgressKey(key) {
  return key.startsWith('bankprep-') && key !== ACTIVE_USER_KEY && key !== GUEST_STATE_KEY
}

export function getLocalProgress() {
  return Object.fromEntries(
    Object.keys(localStorage)
      .filter(isProgressKey)
      .map(key => [key, localStorage.getItem(key)]),
  )
}

export function applyLocalProgress(progress) {
  Object.keys(localStorage).filter(isProgressKey).forEach(key => localStorage.removeItem(key))
  Object.entries(progress || {}).forEach(([key, value]) => {
    if (isProgressKey(key) && typeof value === 'string') localStorage.setItem(key, value)
  })
}

export function saveLocalProgress(key, value) {
  localStorage.setItem(key, value)
  window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
}

export function removeLocalProgress(key) {
  localStorage.removeItem(key)
  window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
}
