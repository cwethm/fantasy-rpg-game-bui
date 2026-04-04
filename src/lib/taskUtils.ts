import { useKV } from '@github/spark/hooks'
import { Task, Routine, TaskCategory, TaskPriority, ProductivityStats } from './types'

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
