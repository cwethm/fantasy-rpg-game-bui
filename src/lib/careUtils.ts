import { CareActionType, HelpType, FutureSelfNote, HelpRequest, Task, Pod, Character } from './types'

export interface CareRewards {
  heartBeams: number
  pridePower: number
  energyShards: number
  xp: number
}

export const careActionLabels: Record<CareActionType, string> = {
  'preserve-resources': 'Preserve Resources',
  'choose-rest': 'Choose Rest Wisely',
  'ask-for-help': 'Ask Pod for Help',
  'ask-for-tlc': 'Need TLC',
  'accept-help': 'Accept Help',
  'recovery-choice': 'Choose Recovery'
}

export const careActionDescriptions: Record<CareActionType, string> = {
  'preserve-resources': 'Protect your future capacity by choosing not to deplete yourself',
  'choose-rest': 'Recognize that rest is wiser than pushing through',
  'ask-for-help': 'Reach out to your pod for practical or emotional support',
  'ask-for-tlc': 'Express a need for tenderness, comfort, or compassion',
  'accept-help': 'Receive support from your pod gracefully',
  'recovery-choice': 'Prioritize healing and restoration over output'
}

export const helpTypeLabels: Record<HelpType, string> = {
  'practical-help': 'Practical Help',
  'emotional-comfort': 'Emotional Comfort',
  'body-doubling': 'Body Doubling',
  'reminder-check-in': 'Reminder Check-In',
  'company': 'Company',
  'reassurance': 'Reassurance'
}

export const helpTypeDescriptions: Record<HelpType, string> = {
  'practical-help': 'Help with a specific task or activity',
  'emotional-comfort': 'Someone to listen and provide compassion',
  'body-doubling': 'Parallel work session for motivation',
  'reminder-check-in': 'Gentle reminder or accountability check',
  'company': 'Social presence or companionship',
  'reassurance': 'Validation and encouragement'
}

export function calculateCareRewards(
  actionType: CareActionType,
  hasNote: boolean,
  isPodSupported: boolean = false
): CareRewards {
  let rewards: CareRewards = {
    heartBeams: 0,
    pridePower: 0,
    energyShards: 0,
    xp: 0
  }

  switch (actionType) {
    case 'preserve-resources':
    case 'choose-rest':
      rewards.heartBeams = 1
      rewards.pridePower = 2
      rewards.xp = 5
      if (hasNote) {
        rewards.heartBeams += 1
        rewards.pridePower += 1
      }
      if (isPodSupported) {
        rewards.energyShards = 1
        rewards.pridePower += 2
      }
      break

    case 'ask-for-help':
    case 'ask-for-tlc':
      rewards.heartBeams = 1
      rewards.pridePower = 2
      rewards.xp = 5
      if (hasNote) {
        rewards.heartBeams += 1
      }
      break

    case 'accept-help':
      rewards.heartBeams = 2
      rewards.pridePower = 1
      rewards.energyShards = 1
      rewards.xp = 10
      break

    case 'recovery-choice':
      rewards.heartBeams = 2
      rewards.pridePower = 3
      rewards.xp = 10
      if (hasNote) {
        rewards.heartBeams += 1
        rewards.pridePower += 1
      }
      break
  }

  return rewards
}

export function calculateHelpFulfillmentRewards(): {
  helper: CareRewards
  requester: CareRewards
  pod: { energyShards: number; pridePower: number }
} {
  return {
    helper: {
      heartBeams: 2,
      pridePower: 2,
      energyShards: 0,
      xp: 15
    },
    requester: {
      heartBeams: 1,
      pridePower: 1,
      energyShards: 0,
      xp: 5
    },
    pod: {
      energyShards: 2,
      pridePower: 3
    }
  }
}

export function createFutureSelfNote(
  userId: string,
  userName: string,
  noteText: string,
  reasonType: CareActionType,
  taskId?: string,
  moodTag?: string,
  needForTomorrow?: string,
  visibility: 'private' | 'pod' | 'specific-member' = 'private',
  sharedWithUserId?: string
): FutureSelfNote {
  const rewards = calculateCareRewards(reasonType, true, visibility !== 'private')

  return {
    id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    taskId,
    userId,
    userName,
    noteText,
    reasonType,
    moodTag,
    needForTomorrow,
    visibility,
    sharedWithUserId,
    createdAt: new Date().toISOString(),
    heartBeamReward: rewards.heartBeams,
    pridePowerReward: rewards.pridePower
  }
}

export function createHelpRequest(
  userId: string,
  userName: string,
  requestType: HelpType,
  description: string,
  userAvatar?: string,
  taskId?: string,
  note?: string
): HelpRequest {
  return {
    id: `help-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    userName,
    userAvatar,
    taskId,
    requestType,
    description,
    note,
    status: 'open',
    createdAt: new Date().toISOString()
  }
}

export function getTaskStateLabel(state: Task['state']): string {
  const labels: Record<Task['state'], string> = {
    'active': 'Active',
    'completed': 'Completed',
    'deferred': 'Deferred',
    'preserved': 'Resources Preserved',
    'help-requested': 'Help Requested',
    'archived-compassionately': 'Archived with Care'
  }
  return labels[state]
}

export function getTaskStateColor(state: Task['state']): string {
  const colors: Record<Task['state'], string> = {
    'active': 'text-foreground',
    'completed': 'text-secondary',
    'deferred': 'text-muted-foreground',
    'preserved': 'text-accent',
    'help-requested': 'text-primary',
    'archived-compassionately': 'text-muted-foreground'
  }
  return colors[state]
}

export function getFeedMessage(actionType: CareActionType, userName: string): string {
  const messages: Record<CareActionType, string> = {
    'preserve-resources': `${userName} protected tomorrow's energy`,
    'choose-rest': `${userName} chose recovery instead of depletion`,
    'ask-for-help': `${userName} asked the pod for support`,
    'ask-for-tlc': `${userName} reached out for care`,
    'accept-help': `${userName} received support from the pod`,
    'recovery-choice': `${userName} prioritized restoration`
  }
  return messages[actionType]
}

export function getHelpFulfillmentMessage(helperName: string, requesterName: string, helpType: HelpType): string {
  return `${helperName} answered ${requesterName}'s call for ${helpTypeLabels[helpType].toLowerCase()}`
}
