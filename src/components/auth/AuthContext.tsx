import { createContext, useContext, ReactNode } from 'react'
import { useKV } from '@github/spark/hooks'
import { User, AuthSession } from '@/lib/types'
import { hashPassword, createUser, createSession, isSessionValid, validateEmail, validateUsername, validatePassword } from '@/lib/authUtils'

interface AuthContextType {
  session: AuthSession | null
  user: User | null
  isAuthenticated: boolean
  login: (usernameOrEmail: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (username: string, email: string, displayName: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useKV<AuthSession | null>('auth-session', null)
  const [users, setUsers] = useKV<Record<string, { user: User; passwordHash: string }>>('all-users', {})

  const isAuthenticated = session ? isSessionValid(session) : false
  const user = isAuthenticated && session ? session.user : null

  const login = async (usernameOrEmail: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const passwordHash = hashPassword(password)

    const userEntry = Object.values(users || {}).find(
      entry => 
        (entry.user.username === usernameOrEmail || entry.user.email === usernameOrEmail) &&
        entry.passwordHash === passwordHash
    )

    if (!userEntry) {
      return { success: false, error: 'Invalid username/email or password' }
    }

    const updatedUser = {
      ...userEntry.user,
      lastLogin: new Date().toISOString()
    }

    setUsers(currentUsers => ({
      ...(currentUsers || {}),
      [updatedUser.id]: { user: updatedUser, passwordHash: userEntry.passwordHash }
    }))

    const newSession = createSession(updatedUser)
    setSession(newSession)

    return { success: true }
  }

  const signup = async (
    username: string,
    email: string,
    displayName: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!validateUsername(username)) {
      return { success: false, error: 'Username must be 3-20 characters (letters, numbers, -, _)' }
    }

    if (!validateEmail(email)) {
      return { success: false, error: 'Invalid email address' }
    }

    const passwordValidation = validatePassword(password)
    if (!passwordValidation.valid) {
      return { success: false, error: passwordValidation.message }
    }

    const usernameExists = Object.values(users || {}).some(
      entry => entry.user.username === username
    )
    if (usernameExists) {
      return { success: false, error: 'Username already taken' }
    }

    const emailExists = Object.values(users || {}).some(
      entry => entry.user.email === email
    )
    if (emailExists) {
      return { success: false, error: 'Email already registered' }
    }

    const newUser = createUser(username, email, displayName)
    const passwordHash = hashPassword(password)

    setUsers(currentUsers => ({
      ...(currentUsers || {}),
      [newUser.id]: { user: newUser, passwordHash }
    }))

    const newSession = createSession(newUser)
    setSession(newSession)

    return { success: true }
  }

  const logout = () => {
    setSession(null)
  }

  const updateUser = (updates: Partial<User>) => {
    if (!user) return

    const updatedUser = { ...user, ...updates }
    
    setUsers(currentUsers => {
      const currentEntry = (currentUsers || {})[user.id]
      if (!currentEntry) return currentUsers || {}

      return {
        ...(currentUsers || {}),
        [user.id]: {
          ...currentEntry,
          user: updatedUser
        }
      }
    })

    if (session) {
      setSession({ ...session, user: updatedUser })
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session: session || null,
        user,
        isAuthenticated,
        login,
        signup,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
