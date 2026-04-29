import { Task, TaskCategory, TaskPriority, TaskSubtask, CareActionType } from './types'

export function getGoldReward(priority: TaskPriority, category: TaskCategory): number {
  const priorityMultiplier = {
    low: 1,
    medium: 1.5,
    high: 2,
    critical: 3
  }
  
  const baseReward = 10
  return Math.floor(baseReward * priorityMultiplier[priority])
}

export function getXPReward(priority: TaskPriority): number {
  const priorityXP = {
    low: 15,
    medium: 25,
    high: 40,
    critical: 75
  }
  
  return priorityXP[priority]
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0]
}

export function getYesterdayString(): string {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}

export function calculateStreakDays(lastTaskDate: string): number {
  const today = getTodayString()
  const yesterday = getYesterdayString()
  
  if (lastTaskDate === today || lastTaskDate === yesterday) {
    return 1
  }
  
  return 0
}

export function createSubtasksFromBreakdown(
  parentTask: Task,
  subtaskTitles: string[]
): TaskSubtask[] {
  return subtaskTitles.map(title => ({
    id: `subtask-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: title.trim(),
    completed: false
  }))
}

export function calculateSubtaskRewards(parentTask: Task, completedCount: number, totalCount: number): {
  gold: number
  xp: number
} {
  const progressRatio = completedCount / totalCount
  const partialGold = Math.floor(parentTask.goldReward * 0.2)
  const partialXP = Math.floor(parentTask.xpReward * 0.2)
  
  if (completedCount === totalCount) {
    return {
      gold: Math.floor(parentTask.goldReward * 0.3),
      xp: Math.floor(parentTask.xpReward * 0.3)
    }
  }
  
  return {
    gold: partialGold,
    xp: partialXP
  }
}

export function preserveTask(
  task: Task,
  userId: string,
  userName: string,
  note: string
): Task {
  return {
    ...task,
    state: 'preserved',
    preservedAt: new Date().toISOString(),
    preservationNote: note
  }
}

export function deferTask(
  task: Task,
  reason: string
): Task {
  return {
    ...task,
    state: 'deferred',
    deferredAt: new Date().toISOString(),
    deferredReason: reason
  }
}

export function archiveTaskCompassionately(task: Task): Task {
  return {
    ...task,
    state: 'archived-compassionately'
  }
}

export function getTotalHeartBeamBoosts(task: Task): number {
  if (!task.heartBeamBoosts || task.heartBeamBoosts.length === 0) return 0
  return task.heartBeamBoosts.reduce((sum, boost) => sum + boost.count, 0)
}

export function calculateBoostedRewards(task: Task): {
  gold: number
  xp: number
} {
  const boosts = getTotalHeartBeamBoosts(task)
  const multiplier = 1 + (boosts * 0.1)
  
  return {
    gold: Math.floor(task.goldReward * multiplier),
    xp: Math.floor(task.xpReward * multiplier)
  }
}
