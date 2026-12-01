import { createContext, useContext, useState, useCallback, useRef } from 'react'
import * as api from '../services/api'

const Ctx = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => api.currentUser())
  const [toastMsg, setToastMsg] = useState(null)
  const [version, setVersion] = useState(0) // bump to re-read learner data
  const t = useRef()

  const toast = useCallback(msg => {
    setToastMsg(msg); clearTimeout(t.current); t.current = setTimeout(() => setToastMsg(null), 3200)
  }, [])
  const refresh = useCallback(() => { setUser(api.currentUser()); setVersion(v => v + 1) }, [])
  const logout = useCallback(() => { api.logout(); setUser(null); setVersion(v => v + 1) }, [])

  return (
    <Ctx.Provider value={{ user, setUser, toast, refresh, logout, version }}>
      {children}
      <div className={'toast' + (toastMsg ? ' show' : '')} role="status">{toastMsg}</div>
    </Ctx.Provider>
  )
}
export const useApp = () => useContext(Ctx)
