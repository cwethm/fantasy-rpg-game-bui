import { describe, it, expect } from 'vitest'
import {
  generateInviteCode,
  createPod,
  canApproveMember,
  isMemberOfPod,
  createDailyTaskList,
  shouldCreateNewDailyList,
  getTodayDateString
} from '../podUtils'

describe('podUtils - Invite Code Generation', () => {
  describe('generateInviteCode', () => {
    it('should generate 6-character code', () => {
      const code = generateInviteCode()
      expect(code).toHaveLength(6)
    })

    it('should generate uppercase alphanumeric code', () => {
      const code = generateInviteCode()
      expect(code).toMatch(/^[A-Z2-9]+$/)
    })

    it('should not include confusing characters (I, O, 0, 1)', () => {
      for (let i = 0; i < 100; i++) {
        const code = generateInviteCode()
        expect(code).not.toContain('I')
        expect(code).not.toContain('O')
        expect(code).not.toContain('0')
        expect(code).not.toContain('1')
      }
    })

    it('should generate unique codes', () => {
      const codes = new Set()
      for (let i = 0; i < 100; i++) {
        codes.add(generateInviteCode())
      }
      expect(codes.size).toBeGreaterThan(90)
    })

    it('should be readable and unambiguous', () => {
      const code = generateInviteCode()
      expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/)
    })
  })
})

describe('podUtils - Pod Creation', () => {
  describe('createPod', () => {
    it('should create pod with all required fields', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      
      expect(pod.id).toBeDefined()
      expect(pod.name).toBe('Test Pod')
      expect(pod.inviteCode).toBeDefined()
      expect(pod.requiresApproval).toBe(false)
      expect(pod.createdBy).toBe('user-123')
      expect(pod.createdAt).toBeDefined()
    })

    it('should initialize creator as owner', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      
      expect(pod.members).toHaveLength(1)
      expect(pod.members[0].userId).toBe('user-123')
      expect(pod.members[0].userName).toBe('TestUser')
      expect(pod.members[0].role).toBe('owner')
      expect(pod.members[0].approved).toBe(true)
    })

    it('should initialize empty arrays', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      
      expect(pod.pendingRequests).toEqual([])
      expect(pod.communalTasks).toEqual([])
      expect(pod.floatingTasks).toEqual([])
      expect(pod.futureSelfNotes).toEqual([])
      expect(pod.helpRequests).toEqual([])
    })

    it('should initialize pod resources to zero', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      
      expect(pod.energyShards).toBe(0)
      expect(pod.pridePower).toBe(0)
    })

    it('should respect requiresApproval parameter', () => {
      const openPod = createPod('Open Pod', 'user-123', 'TestUser', false)
      const approvalPod = createPod('Approval Pod', 'user-123', 'TestUser', true)
      
      expect(openPod.requiresApproval).toBe(false)
      expect(approvalPod.requiresApproval).toBe(true)
    })

    it('should generate unique pod IDs', () => {
      const pod1 = createPod('Pod 1', 'user-123', 'TestUser', false)
      const pod2 = createPod('Pod 2', 'user-123', 'TestUser', false)
      
      expect(pod1.id).not.toBe(pod2.id)
    })

    it('should generate unique invite codes', () => {
      const pod1 = createPod('Pod 1', 'user-123', 'TestUser', false)
      const pod2 = createPod('Pod 2', 'user-123', 'TestUser', false)
      
      expect(pod1.inviteCode).not.toBe(pod2.inviteCode)
      expect(pod1.inviteCode).toHaveLength(6)
      expect(pod2.inviteCode).toHaveLength(6)
    })

    it('should set joinedAt timestamp for creator', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      
      expect(pod.members[0].joinedAt).toBeDefined()
      const joinedDate = new Date(pod.members[0].joinedAt)
      expect(joinedDate.getTime()).toBeLessThanOrEqual(Date.now())
    })
  })
})

describe('podUtils - Membership Management', () => {
  describe('canApproveMember', () => {
    it('should return true for owner', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
      expect(canApproveMember(pod, 'user-owner')).toBe(true)
    })

    it('should return false for non-owner member', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
      pod.members.push({
        userId: 'user-member',
        userName: 'Member',
        joinedAt: new Date().toISOString(),
        role: 'member',
        approved: true
      })
      
      expect(canApproveMember(pod, 'user-member')).toBe(false)
    })

    it('should return false for non-member', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
      expect(canApproveMember(pod, 'user-stranger')).toBe(false)
    })

    it('should handle undefined gracefully', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
      expect(canApproveMember(pod, 'non-existent')).toBe(false)
    })
  })

  describe('isMemberOfPod', () => {
    it('should return true for approved member', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      expect(isMemberOfPod(pod, 'user-123')).toBe(true)
    })

    it('should return false for non-member', () => {
      const pod = createPod('Test Pod', 'user-123', 'TestUser', false)
      expect(isMemberOfPod(pod, 'user-456')).toBe(false)
    })

    it('should return false for unapproved member', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', true)
      pod.members.push({
        userId: 'user-pending',
        userName: 'Pending',
        joinedAt: new Date().toISOString(),
        role: 'member',
        approved: false
      })
      
      expect(isMemberOfPod(pod, 'user-pending')).toBe(false)
    })

    it('should return true for approved non-owner members', () => {
      const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
      pod.members.push({
        userId: 'user-member',
        userName: 'Member',
        joinedAt: new Date().toISOString(),
        role: 'member',
        approved: true
      })
      
      expect(isMemberOfPod(pod, 'user-member')).toBe(true)
    })
  })
})

describe('podUtils - Daily Task List Management', () => {
  describe('getTodayDateString', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const today = getTodayDateString()
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should return current date', () => {
      const today = getTodayDateString()
      const now = new Date()
      const expected = now.toISOString().split('T')[0]
      expect(today).toBe(expected)
    })

    it('should be consistent when called multiple times', () => {
      const date1 = getTodayDateString()
      const date2 = getTodayDateString()
      expect(date1).toBe(date2)
    })
  })

  describe('createDailyTaskList', () => {
    it('should create task list with required fields', () => {
      const taskList = createDailyTaskList('user-123')
      
      expect(taskList.id).toBeDefined()
      expect(taskList.userId).toBe('user-123')
      expect(taskList.date).toBeDefined()
      expect(taskList.tasks).toEqual([])
      expect(taskList.createdAt).toBeDefined()
    })

    it('should use today as default date', () => {
      const taskList = createDailyTaskList('user-123')
      const today = new Date().toISOString().split('T')[0]
      expect(taskList.date).toBe(today)
    })

    it('should accept custom date', () => {
      const customDate = '2024-01-15'
      const taskList = createDailyTaskList('user-123', customDate)
      expect(taskList.date).toBe(customDate)
    })

    it('should generate unique IDs', () => {
      const list1 = createDailyTaskList('user-123')
      const list2 = createDailyTaskList('user-123')
      expect(list1.id).not.toBe(list2.id)
    })

    it('should initialize empty task array', () => {
      const taskList = createDailyTaskList('user-123')
      expect(Array.isArray(taskList.tasks)).toBe(true)
      expect(taskList.tasks).toHaveLength(0)
    })

    it('should include user ID in list ID for easy identification', () => {
      const taskList = createDailyTaskList('user-123')
      expect(taskList.id).toContain('user-123')
    })
  })

  describe('shouldCreateNewDailyList', () => {
    it('should return true if no list exists', () => {
      expect(shouldCreateNewDailyList(null)).toBe(true)
    })

    it('should return false if list is from today', () => {
      const today = getTodayDateString()
      const todayList = createDailyTaskList('user-123', today)
      expect(shouldCreateNewDailyList(todayList)).toBe(false)
    })

    it('should return true if list is from yesterday', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayDate = yesterday.toISOString().split('T')[0]
      
      const oldList = createDailyTaskList('user-123', yesterdayDate)
      expect(shouldCreateNewDailyList(oldList)).toBe(true)
    })

    it('should return true if list is from future', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowDate = tomorrow.toISOString().split('T')[0]
      
      const futureList = createDailyTaskList('user-123', tomorrowDate)
      expect(shouldCreateNewDailyList(futureList)).toBe(true)
    })

    it('should return true if list is from last week', () => {
      const lastWeek = new Date()
      lastWeek.setDate(lastWeek.getDate() - 7)
      const lastWeekDate = lastWeek.toISOString().split('T')[0]
      
      const oldList = createDailyTaskList('user-123', lastWeekDate)
      expect(shouldCreateNewDailyList(oldList)).toBe(true)
    })
  })
})

describe('podUtils - Integration Tests', () => {
  it('should create pod and add approved member', () => {
    const pod = createPod('Test Pod', 'user-owner', 'Owner', false)
    
    pod.members.push({
      userId: 'user-member',
      userName: 'Member',
      joinedAt: new Date().toISOString(),
      role: 'member',
      approved: true
    })
    
    expect(isMemberOfPod(pod, 'user-owner')).toBe(true)
    expect(isMemberOfPod(pod, 'user-member')).toBe(true)
    expect(canApproveMember(pod, 'user-owner')).toBe(true)
    expect(canApproveMember(pod, 'user-member')).toBe(false)
  })

  it('should handle pending approval workflow', () => {
    const pod = createPod('Approval Pod', 'user-owner', 'Owner', true)
    
    pod.pendingRequests.push({
      userId: 'user-pending',
      userName: 'Pending',
      requestedAt: new Date().toISOString()
    })
    
    expect(isMemberOfPod(pod, 'user-pending')).toBe(false)
    expect(pod.pendingRequests).toHaveLength(1)
    
    pod.members.push({
      userId: 'user-pending',
      userName: 'Pending',
      joinedAt: new Date().toISOString(),
      role: 'member',
      approved: true
    })
    pod.pendingRequests = []
    
    expect(isMemberOfPod(pod, 'user-pending')).toBe(true)
    expect(pod.pendingRequests).toHaveLength(0)
  })

  it('should manage daily task list lifecycle', () => {
    const today = getTodayDateString()
    const taskList = createDailyTaskList('user-123', today)
    
    expect(shouldCreateNewDailyList(taskList)).toBe(false)
    
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    taskList.date = yesterday.toISOString().split('T')[0]
    
    expect(shouldCreateNewDailyList(taskList)).toBe(true)
    
    const newList = createDailyTaskList('user-123', today)
    expect(shouldCreateNewDailyList(newList)).toBe(false)
  })

  it('should demonstrate full pod creation and member workflow', () => {
    const pod = createPod('My Team Pod', 'alice', 'Alice', true)
    
    expect(pod.members).toHaveLength(1)
    expect(pod.members[0].role).toBe('owner')
    expect(isMemberOfPod(pod, 'alice')).toBe(true)
    expect(canApproveMember(pod, 'alice')).toBe(true)
    
    pod.pendingRequests.push({
      userId: 'bob',
      userName: 'Bob',
      requestedAt: new Date().toISOString()
    })
    
    expect(isMemberOfPod(pod, 'bob')).toBe(false)
    
    pod.members.push({
      userId: 'bob',
      userName: 'Bob',
      joinedAt: new Date().toISOString(),
      role: 'member',
      approved: true
    })
    
    expect(isMemberOfPod(pod, 'bob')).toBe(true)
    expect(canApproveMember(pod, 'bob')).toBe(false)
  })
})
