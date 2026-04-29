import { Pod, PodMember, Task, DailyTaskList } from './types'

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function createPod(name: string, userId: string, userName: string, requiresApproval: boolean): Pod {
  return {
    id: `pod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    inviteCode: generateInviteCode(),
    requiresApproval,
    members: [
      {
        userId,
        userName,
        joinedAt: new Date().toISOString(),
        role: 'owner',
        approved: true
      }
    ],
    pendingRequests: [],
    communalTasks: [],
    floatingTasks: [],
    futureSelfNotes: [],
    helpRequests: [],
    bodyDoubleSessions: [],
    energyShards: 0,
    pridePower: 0,
    createdAt: new Date().toISOString(),
    createdBy: userId
  }
}

export function canApproveMember(pod: Pod, userId: string): boolean {
  const member = pod.members.find(m => m.userId === userId)
  return member?.role === 'owner'
}

export function isMemberOfPod(pod: Pod, userId: string): boolean {
  return pod.members.some(m => m.userId === userId && m.approved)
}

export function createDailyTaskList(userId: string, date?: string): DailyTaskList {
  return {
    id: `daily-${userId}-${Date.now()}`,
    userId,
    date: date || new Date().toISOString().split('T')[0],
    tasks: [],
    createdAt: new Date().toISOString()
  }
}

export function shouldCreateNewDailyList(lastList: DailyTaskList | null): boolean {
  if (!lastList) return true
  
  const today = new Date().toISOString().split('T')[0]
  return lastList.date !== today
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0]
}
