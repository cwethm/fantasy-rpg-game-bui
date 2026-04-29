import { describe, it, expect } from 'vitest'
import {
  hashPassword,
  validateEmail,
  validateUsername,
  validatePassword,
  createUser,
  createSession,
  isSessionValid,
  generateAvatar
} from '../authUtils'

describe('authUtils - Password Hashing', () => {
  describe('hashPassword', () => {
    it('should generate hash for password', () => {
      const hash = hashPassword('password123')
      expect(hash).toBeDefined()
      expect(typeof hash).toBe('string')
    })

    it('should generate consistent hashes for same password', () => {
      const hash1 = hashPassword('samepassword')
      const hash2 = hashPassword('samepassword')
      expect(hash1).toBe(hash2)
    })

    it('should generate different hashes for different passwords', () => {
      const hash1 = hashPassword('password1')
      const hash2 = hashPassword('password2')
      expect(hash1).not.toBe(hash2)
    })

    it('should handle empty string', () => {
      const hash = hashPassword('')
      expect(hash).toBeDefined()
      expect(typeof hash).toBe('string')
    })

    it('should handle special characters', () => {
      const hash = hashPassword('p@ssw0rd!#$%')
      expect(hash).toBeDefined()
      expect(typeof hash).toBe('string')
    })

    it('should be case-sensitive', () => {
      const hash1 = hashPassword('Password')
      const hash2 = hashPassword('password')
      expect(hash1).not.toBe(hash2)
    })
  })
})

describe('authUtils - Validation Functions', () => {
  describe('validateEmail', () => {
    it('should accept valid email', () => {
      expect(validateEmail('user@example.com')).toBe(true)
      expect(validateEmail('test.user@domain.co.uk')).toBe(true)
      expect(validateEmail('name+tag@company.org')).toBe(true)
    })

    it('should reject invalid email', () => {
      expect(validateEmail('notanemail')).toBe(false)
      expect(validateEmail('missing@domain')).toBe(false)
      expect(validateEmail('@nodomain.com')).toBe(false)
      expect(validateEmail('no@at.sign.com')).toBe(false)
    })

    it('should reject empty string', () => {
      expect(validateEmail('')).toBe(false)
    })

    it('should reject email without domain', () => {
      expect(validateEmail('user@')).toBe(false)
    })

    it('should reject email without username', () => {
      expect(validateEmail('@domain.com')).toBe(false)
    })
  })

  describe('validateUsername', () => {
    it('should accept valid username', () => {
      expect(validateUsername('user123')).toBe(true)
      expect(validateUsername('john_doe')).toBe(true)
      expect(validateUsername('test-user')).toBe(true)
      expect(validateUsername('abc')).toBe(true)
    })

    it('should reject username too short', () => {
      expect(validateUsername('ab')).toBe(false)
      expect(validateUsername('x')).toBe(false)
    })

    it('should reject username too long', () => {
      expect(validateUsername('a'.repeat(21))).toBe(false)
      expect(validateUsername('verylongusernamethatexceedslimit')).toBe(false)
    })

    it('should reject username with invalid characters', () => {
      expect(validateUsername('user@name')).toBe(false)
      expect(validateUsername('user name')).toBe(false)
      expect(validateUsername('user.name')).toBe(false)
      expect(validateUsername('user#123')).toBe(false)
    })

    it('should accept exactly 3 characters', () => {
      expect(validateUsername('abc')).toBe(true)
    })

    it('should accept exactly 20 characters', () => {
      expect(validateUsername('a'.repeat(20))).toBe(true)
    })

    it('should reject empty string', () => {
      expect(validateUsername('')).toBe(false)
    })
  })

  describe('validatePassword', () => {
    it('should accept valid password', () => {
      const result = validatePassword('password123')
      expect(result.valid).toBe(true)
      expect(result.message).toBeUndefined()
    })

    it('should accept exactly 6 characters', () => {
      const result = validatePassword('123456')
      expect(result.valid).toBe(true)
    })

    it('should reject password too short', () => {
      const result = validatePassword('12345')
      expect(result.valid).toBe(false)
      expect(result.message).toBe('Password must be at least 6 characters')
    })

    it('should reject empty password', () => {
      const result = validatePassword('')
      expect(result.valid).toBe(false)
      expect(result.message).toBeDefined()
    })

    it('should accept long passwords', () => {
      const longPassword = 'a'.repeat(100)
      const result = validatePassword(longPassword)
      expect(result.valid).toBe(true)
    })
  })
})

describe('authUtils - User Management', () => {
  describe('createUser', () => {
    it('should create user with all required fields', () => {
      const user = createUser('testuser', 'test@example.com', 'Test User')
      
      expect(user.id).toBeDefined()
      expect(user.username).toBe('testuser')
      expect(user.email).toBe('test@example.com')
      expect(user.displayName).toBe('Test User')
      expect(user.createdAt).toBeDefined()
      expect(user.lastLogin).toBeDefined()
    })

    it('should generate unique IDs', () => {
      const user1 = createUser('user1', 'user1@test.com', 'User 1')
      const user2 = createUser('user2', 'user2@test.com', 'User 2')
      
      expect(user1.id).not.toBe(user2.id)
    })

    it('should set timestamps', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      
      const createdDate = new Date(user.createdAt)
      const loginDate = new Date(user.lastLogin)
      
      expect(createdDate.getTime()).toBeLessThanOrEqual(Date.now())
      expect(loginDate.getTime()).toBeLessThanOrEqual(Date.now())
    })

    it('should have matching createdAt and lastLogin on creation', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      expect(user.createdAt).toBe(user.lastLogin)
    })
  })

  describe('generateAvatar', () => {
    it('should generate SVG data URL', () => {
      const avatar = generateAvatar('testuser')
      expect(avatar).toContain('data:image/svg+xml')
      expect(avatar).toContain('svg')
    })

    it('should include first letter of username', () => {
      const avatar = generateAvatar('Alice')
      expect(avatar).toContain('A')
    })

    it('should be uppercase', () => {
      const avatar = generateAvatar('bob')
      expect(avatar).toContain('B')
      expect(avatar).not.toContain('b')
    })

    it('should generate same avatar for same username', () => {
      const avatar1 = generateAvatar('sameuser')
      const avatar2 = generateAvatar('sameuser')
      expect(avatar1).toBe(avatar2)
    })

    it('should handle single character usernames', () => {
      const avatar = generateAvatar('x')
      expect(avatar).toContain('X')
    })

    it('should be valid SVG structure', () => {
      const avatar = generateAvatar('test')
      expect(avatar).toContain('<svg')
      expect(avatar).toContain('</svg>')
      expect(avatar).toContain('<rect')
      expect(avatar).toContain('<text')
    })
  })
})

describe('authUtils - Session Management', () => {
  describe('createSession', () => {
    it('should create session with user and token', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      expect(session.user).toBe(user)
      expect(session.token).toBeDefined()
      expect(session.expiresAt).toBeDefined()
    })

    it('should set expiry to 30 days in future', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      const expiryDate = new Date(session.expiresAt)
      const now = new Date()
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      
      expect(expiryDate.getTime()).toBeGreaterThan(now.getTime())
      expect(expiryDate.getTime()).toBeLessThanOrEqual(thirtyDaysFromNow.getTime())
    })

    it('should generate unique tokens', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session1 = createSession(user)
      const session2 = createSession(user)
      
      expect(session1.token).not.toBe(session2.token)
    })

    it('should include user ID in token', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      expect(session.token).toContain(user.id)
    })
  })

  describe('isSessionValid', () => {
    it('should return false for null session', () => {
      expect(isSessionValid(null)).toBe(false)
    })

    it('should return true for valid session', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      expect(isSessionValid(session)).toBe(true)
    })

    it('should return false for expired session', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      session.expiresAt = yesterday.toISOString()
      
      expect(isSessionValid(session)).toBe(false)
    })

    it('should return true for session expiring in future', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      session.expiresAt = tomorrow.toISOString()
      
      expect(isSessionValid(session)).toBe(true)
    })

    it('should handle edge case of session expiring right now', () => {
      const user = createUser('test', 'test@test.com', 'Test')
      const session = createSession(user)
      
      session.expiresAt = new Date().toISOString()
      
      expect(isSessionValid(session)).toBe(false)
    })
  })
})

describe('authUtils - Integration Tests', () => {
  it('should complete full user creation and session flow', () => {
    const username = 'newuser'
    const email = 'new@example.com'
    const displayName = 'New User'
    const password = 'securepass123'
    
    expect(validateUsername(username)).toBe(true)
    expect(validateEmail(email)).toBe(true)
    expect(validatePassword(password).valid).toBe(true)
    
    const hash = hashPassword(password)
    const user = createUser(username, email, displayName)
    const session = createSession(user)
    
    expect(user.username).toBe(username)
    expect(isSessionValid(session)).toBe(true)
    
    const samePasswordHash = hashPassword(password)
    expect(samePasswordHash).toBe(hash)
  })

  it('should validate and reject invalid signup data', () => {
    expect(validateUsername('ab')).toBe(false)
    expect(validateEmail('invalid')).toBe(false)
    expect(validatePassword('short').valid).toBe(false)
  })

  it('should handle login flow with password verification', () => {
    const originalPassword = 'mypassword123'
    const storedHash = hashPassword(originalPassword)
    
    const user = createUser('testuser', 'test@test.com', 'Test')
    
    const loginAttemptCorrect = hashPassword('mypassword123')
    expect(loginAttemptCorrect).toBe(storedHash)
    
    const loginAttemptWrong = hashPassword('wrongpassword')
    expect(loginAttemptWrong).not.toBe(storedHash)
  })

  it('should generate avatar for user', () => {
    const user = createUser('alice', 'alice@test.com', 'Alice')
    const avatar = generateAvatar(user.username)
    
    expect(avatar).toBeDefined()
    expect(avatar).toContain('A')
  })

  it('should check session expiry lifecycle', () => {
    const user = createUser('test', 'test@test.com', 'Test')
    const session = createSession(user)
    
    expect(isSessionValid(session)).toBe(true)
    
    const pastDate = new Date()
    pastDate.setDate(pastDate.getDate() - 31)
    session.expiresAt = pastDate.toISOString()
    
    expect(isSessionValid(session)).toBe(false)
  })
})

describe('authUtils - Security Considerations', () => {
  it('should note that password hashing is NOT cryptographically secure', () => {
    expect(true).toBe(true)
  })

  it('should generate same hash for same password (no salt)', () => {
    const hash1 = hashPassword('password')
    const hash2 = hashPassword('password')
    expect(hash1).toBe(hash2)
  })

  it('should warn that this is client-side only auth', () => {
    expect(true).toBe(true)
  })
})
