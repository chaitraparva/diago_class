import { createContext, useContext, useEffect, useState } from 'react'
import * as auth from '../services/auth.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.currentUser)

  useEffect(() => {
    const sync = () => setUser(auth.currentUser())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const value = {
    user,
    signUp: async data => setUser(await auth.signUp(data)),
    logIn: async data => setUser(await auth.logIn(data)),
    logOut: async () => { await auth.logOut(); setUser(null) }
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
