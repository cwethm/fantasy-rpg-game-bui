export type Race = 'Human' | 'Elf' | 'Dwarf' | 'Orc'
export type Class = 'Warrior' | 'Mage' | 'Rogue' | 'Cleric'
export type ItemType = 'Weapon' | 'Armor' | 'Consumable' | 'Misc'
export type ItemRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary'

export interface Stats {
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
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
  stats: Stats
  inventory: Item[]
  equippedWeapon?: Item
  equippedArmor?: Item
  gold: number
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
