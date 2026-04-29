import { BodyDoubleSession, BodyDoubleSessionDuration, BodyDoubleMode, BodyDoubleSessionStatus } from './types'

export function createBodyDoubleSession(
  podId: string,
  hostUserId: string,
  hostUserName: string,
  taskTitle: string,
  duration: BodyDoubleSessionDuration,
  mode: BodyDoubleMode,
  taskId?: string,
  scheduledFor?: string
): BodyDoubleSession {
  return {
    id: `body-double-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    podId,
    hostUserId,
    hostUserName,
    taskId,
    taskTitle,
    duration,
    mode,
    status: scheduledFor ? 'scheduled' : 'active',
    participants: [
      {
        userId: hostUserId,
        userName: hostUserName,
        joinedAt: new Date().toISOString(),
        taskId,
        taskTitle
      }
    ],
    startTime: scheduledFor ? undefined : new Date().toISOString(),
    createdAt: new Date().toISOString(),
    scheduledFor
  }
}

export function calculateBodyDoubleRewards(
  session: BodyDoubleSession,
  userId: string,
  completionStatus: 'completed' | 'partial' | 'preserved' | 'need-help'
): { xp: number; heartBeams: number; energyShards: number } {
  const baseXP = 10
  const baseHeartBeams = 2
  const baseEnergyShards = 1

  const participant = session.participants.find(p => p.userId === userId)
  if (!participant) {
    return { xp: 0, heartBeams: 0, energyShards: 0 }
  }

  let xp = baseXP
  let heartBeams = baseHeartBeams
  let energyShards = baseEnergyShards

  if (completionStatus === 'completed') {
    xp += 5
    heartBeams += 1
    energyShards += 1
  } else if (completionStatus === 'partial') {
    xp += 3
    heartBeams += 1
  } else if (completionStatus === 'preserved') {
    heartBeams += 2
    energyShards += 1
  }

  const durationBonus = Math.floor(session.duration / 15)
  xp += durationBonus
  heartBeams += Math.floor(durationBonus / 2)

  if (session.participants.length > 1) {
    const collaborationBonus = session.participants.length - 1
    heartBeams += collaborationBonus
    energyShards += collaborationBonus
  }

  if (userId === session.hostUserId) {
    heartBeams += 1
    energyShards += 1
  }

  return { xp, heartBeams, energyShards }
}

export function formatSessionDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`
}

export function getSessionModeDescription(mode: BodyDoubleMode): string {
  switch (mode) {
    case 'camera-off':
      return 'Audio only, cameras off'
    case 'chat-only':
      return 'Text chat, no voice'
    case 'silent':
      return 'Silent presence, no communication'
    case 'collaborative':
      return 'Active collaboration welcome'
  }
}

export function getSessionStatusColor(status: BodyDoubleSessionStatus): string {
  switch (status) {
    case 'scheduled':
      return 'text-blue-600'
    case 'active':
      return 'text-green-600'
    case 'completed':
      return 'text-emerald-600'
    case 'partial':
      return 'text-yellow-600'
    case 'preserved':
      return 'text-purple-600'
    case 'abandoned':
      return 'text-red-600'
  }
}

export function canJoinSession(session: BodyDoubleSession): boolean {
  return session.status === 'active' || session.status === 'scheduled'
}

export function isSessionHost(session: BodyDoubleSession, userId: string): boolean {
  return session.hostUserId === userId
}

export function isSessionParticipant(session: BodyDoubleSession, userId: string): boolean {
  return session.participants.some(p => p.userId === userId)
}

export function getActiveSessionTimeRemaining(session: BodyDoubleSession): number | null {
  if (!session.startTime || session.status !== 'active') {
    return null
  }

  const startTime = new Date(session.startTime).getTime()
  const durationMs = session.duration * 60 * 1000
  const endTime = startTime + durationMs
  const now = Date.now()
  const remaining = Math.max(0, endTime - now)

  return Math.ceil(remaining / 1000 / 60)
}
