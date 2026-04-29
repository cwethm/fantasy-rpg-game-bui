export type Race = 'Human' | 'Elf' | 'Dwarf' | 'Orc'
export type Class = 'Warrior' | 'Mage' | 'Rogue' | 'Cleric'
export type ItemType = 'Weapon' | 'Armor' | 'Consumable' | 'Accessory' | 'Misc'
export type ItemRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary'
export type EquipmentSlot = 'weapon' | 'armor' | 'helmet' | 'boots' | 'gloves' | 'ring1' | 'ring2' | 'amulet'

export interface Stats {
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  vitality: number
  endurance: number
  luck: number
  critChance: number
  critDamage: number
  armor: number
  magicResist: number
}

export interface Item {
  id: string
  name: string
  type: ItemType
  rarity: ItemRarity
  description: string
  stats?: Partial<Stats>
  damage?: number
  armor?: number
  healing?: number
  value: number
  slot?: EquipmentSlot
}

export interface Equipment {
  weapon?: Item
  armor?: Item
  helmet?: Item
  boots?: Item
  gloves?: Item
  ring1?: Item
  ring2?: Item
  amulet?: Item
}

export interface Character {
  id: string
  name: string
  race: Race
  class: Class
  level: number
  xp: number
  xpToNextLevel: number
  hp: number
  maxHp: number
  mana: number
  maxMana: number
  stamina: number
  maxStamina: number
  stats: Stats
  inventory: Item[]
  equipment: Equipment
  gold: number
  heartBeams: number
  totalTasksCompleted: number
  streakDays: number
  lastTaskDate: string
}

export interface Enemy {
  id: string
  name: string
  level: number
  hp: number
  maxHp: number
  damage: number
  xpReward: number
  goldReward: number
  lootTable: Item[]
}

export interface Quest {
  id: string
  title: string
  description: string
  objectives: string[]
  completed: boolean
  reward: {
    xp: number
    gold: number
    items?: Item[]
  }
}

export type CombatAction = 'attack' | 'defend' | 'useItem' | 'special'

export interface CombatLog {
  id: string
  message: string
  type: 'player' | 'enemy' | 'system'
}

export interface GameState {
  character: Character | null
  currentEnemy: Enemy | null
  inCombat: boolean
  playerTurn: boolean
  quests: Quest[]
  combatLog: CombatLog[]
  defending: boolean
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type TaskCategory = 'work' | 'health' | 'learning' | 'personal' | 'social' | 'creative'
export type TaskListType = 'individual' | 'communal' | 'floating'
export type FloatingTaskType = 'meal-plan' | 'event' | 'general'
export type TaskState = 'active' | 'completed' | 'deferred' | 'preserved' | 'help-requested' | 'archived-compassionately'
export type CareActionType = 'preserve-resources' | 'choose-rest' | 'ask-for-help' | 'ask-for-tlc' | 'accept-help' | 'recovery-choice'
export type HelpType = 'practical-help' | 'emotional-comfort' | 'body-doubling' | 'reminder-check-in' | 'company' | 'reassurance'

export interface FutureSelfNote {
  id: string
  taskId?: string
  userId: string
  userName: string
  noteText: string
  reasonType: CareActionType
  moodTag?: string
  needForTomorrow?: string
  visibility: 'private' | 'pod' | 'specific-member'
  sharedWithUserId?: string
  createdAt: string
  heartBeamReward: number
  pridePowerReward: number
}

export interface HelpRequest {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  taskId?: string
  requestType: HelpType
  description: string
  note?: string
  status: 'open' | 'in-progress' | 'fulfilled' | 'withdrawn'
  responderId?: string
  responderName?: string
  createdAt: string
  respondedAt?: string
}
export interface TaskSubtask {
  id: string
  title: string
  completed: boolean
  completedAt?: string
  completedBy?: string
}

export interface Task {
  id: string
  title: string
  description: string
  category: TaskCategory
  priority: TaskPriority
  goldReward: number
  xpReward: number
  state: TaskState
  completed: boolean
  completedAt?: string
  completedBy?: string
  deferredAt?: string
  deferredReason?: string
  preservedAt?: string
  preservationNote?: string
  helpRequestId?: string
  dueDate?: string
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly'
    lastCompleted?: string
  }
  listType: TaskListType
  floatingType?: FloatingTaskType
  assignedTo?: string[]
  createdBy: string
  podId?: string
  minimumViableVersion?: string
  careVersion?: string
  subtasks?: TaskSubtask[]
  parentTaskId?: string
  heartBeamBoosts?: {
    userId: string
    userName: string
    count: number
    note?: string
    timestamp: string
  }[]
  bodyDoubleOfferId?: string
}

export interface DailyTaskList {
  id: string
  userId: string
  date: string
  tasks: Task[]
  createdAt: string
}

export interface PodMember {
  userId: string
  userName: string
  userAvatar?: string
  joinedAt: string
  role: 'owner' | 'member'
  approved: boolean
}

export interface PodInviteRequest {
  userId: string
  userName: string
  userAvatar?: string
  requestedAt: string
}
export interface Pod {
  id: string
  name: string
  inviteCode: string
  requiresApproval: boolean
  members: PodMember[]
  pendingRequests: PodInviteRequest[]
  communalTasks: Task[]
  floatingTasks: Task[]
  futureSelfNotes: FutureSelfNote[]
  helpRequests: HelpRequest[]
  bodyDoubleSessions: BodyDoubleSession[]
  energyShards: number
  pridePower: number
  createdAt: string
  createdBy: string
}

export interface Routine {
  id: string
  name: string
  tasks: Task[]
  goldBonus: number
  xpBonus: number
  streakCount: number
  lastCompletedDate?: string
}

export interface ProductivityStats {
  date: string
  tasksCompleted: number
  goldEarned: number
  xpEarned: number
  categories: Record<TaskCategory, number>
}

export interface User {
  id: string
  username: string
  email: string
  displayName: string
  avatar?: string
  createdAt: string
  lastLogin: string
}

export interface AuthSession {
  user: User
  token: string
  expiresAt: string
}

export type BodyDoubleSessionDuration = 10 | 15 | 25 | 30 | 45 | 60
export type BodyDoubleMode = 'camera-off' | 'chat-only' | 'silent' | 'collaborative'
export type BodyDoubleSessionStatus = 'scheduled' | 'active' | 'completed' | 'partial' | 'preserved' | 'abandoned'

export interface BodyDoubleSession {
  id: string
  podId: string
  hostUserId: string
  hostUserName: string
  taskId?: string
  taskTitle: string
  duration: BodyDoubleSessionDuration
  mode: BodyDoubleMode
  status: BodyDoubleSessionStatus
  participants: {
    userId: string
    userName: string
    userAvatar?: string
    joinedAt: string
    leftAt?: string
    taskId?: string
    taskTitle?: string
    completionStatus?: 'completed' | 'partial' | 'preserved' | 'need-help'
    note?: string
  }[]
  startTime?: string
  endTime?: string
  actualDuration?: number
  createdAt: string
  rewards?: {
    userId: string
    xp: number
    heartBeams: number
    energyShards: number
  }[]
  notes?: string
  scheduledFor?: string
}
