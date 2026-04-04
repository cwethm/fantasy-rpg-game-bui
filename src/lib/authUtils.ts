import { User, AuthSession } from './types'

export function hashPassword(password: string): string {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString(36)
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/
  return usernameRegex.test(username)
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' }
  }
  return { valid: true }
}

export function createUser(username: string, email: string, displayName: string): User {
  return {
    id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    username,
    email,
    displayName,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  }
}

export function createSession(user: User): AuthSession {
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30)
  
  return {
    user,
    token: `token-${user.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    expiresAt: expiresAt.toISOString()
  }
}

export function isSessionValid(session: AuthSession | null): boolean {
  if (!session) return false
  return new Date(session.expiresAt) > new Date()
}

export function generateAvatar(username: string): string {
  const colors = [
    'oklch(0.55 0.20 300)',
    'oklch(0.45 0.12 145)',
    'oklch(0.75 0.15 75)',
    'oklch(0.35 0.15 25)',
    'oklch(0.65 0.18 200)',
  ]
  const index = username.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  const color = colors[index]
  const initial = username.charAt(0).toUpperCase()
  
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='${encodeURIComponent(color)}'/%3E%3Ctext x='50' y='50' dominant-baseline='central' text-anchor='middle' font-size='48' font-family='Inter, sans-serif' fill='white'%3E${initial}%3C/text%3E%3C/svg%3E`
}
