import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../firebase.js'
import {
  ACTIVE_USER_KEY,
  GUEST_STATE_KEY,
  PROGRESS_CHANGE_EVENT,
  applyLocalProgress,
  getLocalProgress,
} from '../lib/progressStorage.js'

const AuthContext = createContext(null)
const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

function progressDocument(userId) {
  return doc(db, 'users', userId, 'private', 'progress')
}

function describeFirebaseError(error, operation) {
  if (error.code === 'auth/unauthorized-domain') {
    return 'This site is not authorized for Google sign-in. Add its domain in Firebase Authentication settings.'
  }
  if (error.code === 'auth/popup-blocked') {
    return 'The Google sign-in window was blocked. Allow popups and try again.'
  }
  if (error.code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.'
  }
  return `${operation}: ${error.message || error.code || 'Unknown Firebase error'}`
}

function restoreGuestProgress() {
  const savedGuestState = localStorage.getItem(GUEST_STATE_KEY)
  applyLocalProgress(savedGuestState ? JSON.parse(savedGuestState) : {})
  localStorage.removeItem(ACTIVE_USER_KEY)
}

async function saveUserProgress(userId) {
  await setDoc(progressDocument(userId), {
    state: getLocalProgress(),
    updatedAt: serverTimestamp(),
  })
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState('idle')
  const [error, setError] = useState('')
  const [cloudReady, setCloudReady] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false)
      return undefined
    }

    let active = true
    let authChangeId = 0
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      const currentChangeId = ++authChangeId
      const isCurrentChange = () => active && currentChangeId === authChangeId
      if (!isCurrentChange()) return
      setLoading(true)
      setCloudReady(false)

      try {
        const previousUserId = localStorage.getItem(ACTIVE_USER_KEY)
        if (currentUser) {
          if (!previousUserId) {
            localStorage.setItem(GUEST_STATE_KEY, JSON.stringify(getLocalProgress()))
          } else if (previousUserId && previousUserId !== currentUser.uid) {
            restoreGuestProgress()
          }

          const progressRef = progressDocument(currentUser.uid)
          const progressSnapshot = await getDoc(progressRef)
          if (!isCurrentChange()) return
          if (progressSnapshot.exists()) {
            applyLocalProgress(progressSnapshot.data().state)
          } else {
            await saveUserProgress(currentUser.uid)
          }
          if (!isCurrentChange()) return
          localStorage.setItem(ACTIVE_USER_KEY, currentUser.uid)
          setSyncStatus('synced')
          setCloudReady(true)
        } else {
          if (previousUserId) restoreGuestProgress()
          setSyncStatus('idle')
        }

        setUser(currentUser)
      } catch (syncError) {
        if (!isCurrentChange()) return
        setError(describeFirebaseError(syncError, 'Could not load Google account progress'))
        setSyncStatus('error')
        setCloudReady(false)
        setUser(currentUser)
      } finally {
        if (isCurrentChange()) setLoading(false)
      }
    }, authError => {
      if (!active) return
      setError(describeFirebaseError(authError, 'Could not check Google sign-in status'))
      setLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !db || loading || !cloudReady) return undefined

    let timer = null
    let isSaving = false
    let dirty = false
    let lastSavedAt = Date.now()

    const scheduleSave = () => {
      dirty = true
      if (timer || isSaving) return
      const delay = Math.max(0, 10000 - (Date.now() - lastSavedAt))
      timer = window.setTimeout(save, delay)
    }

    const save = async () => {
      timer = null
      if (!dirty || isSaving) return
      dirty = false
      isSaving = true
      setSyncStatus('syncing')
      try {
        await saveUserProgress(user.uid)
        lastSavedAt = Date.now()
        setSyncStatus('synced')
      } catch (syncError) {
        setError(describeFirebaseError(syncError, 'Could not sync study progress'))
        setSyncStatus('error')
      } finally {
        isSaving = false
        if (dirty) scheduleSave()
      }
    }

    window.addEventListener(PROGRESS_CHANGE_EVENT, scheduleSave)
    return () => {
      window.removeEventListener(PROGRESS_CHANGE_EVENT, scheduleSave)
      if (timer) window.clearTimeout(timer)
    }
  }, [cloudReady, loading, user])

  async function signInWithGoogle() {
    setError('')
    if (!isFirebaseConfigured || !auth) {
      setError('Google sign-in is not configured. Add the Firebase web app settings to .env.local.')
      return
    }

    try {
      await signInWithPopup(auth, googleProvider)
    } catch (signInError) {
      setError(describeFirebaseError(signInError, 'Google sign-in failed'))
    }
  }

  async function signOutUser() {
    if (!auth || !user) return

    let syncError = null
    if (cloudReady) {
      try {
        await saveUserProgress(user.uid)
      } catch (saveError) {
        syncError = saveError
        setSyncStatus('error')
      }
    }

    try {
      await signOut(auth)
    } catch (signOutError) {
      setError(describeFirebaseError(signOutError, 'Could not sign out'))
      return
    }

    setError(syncError
      ? describeFirebaseError(syncError, 'Could not save account progress before signing out')
      : '')
  }

  const value = useMemo(() => ({
    user,
    loading,
    syncStatus,
    error,
    cloudReady,
    isConfigured: isFirebaseConfigured,
    signInWithGoogle,
    signOutUser,
    clearError: () => setError(''),
  }), [user, loading, syncStatus, error, cloudReady])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
