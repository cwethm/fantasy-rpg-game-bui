import { Race, Class, Stats, Item, Enemy } from './types'

export const RACE_BONUSES: Record<Race, Partial<Stats>> = {
  Human: { strength: 1, dexterity: 1, constitution: 1, intelligence: 1, wisdom: 1, charisma: 1 },
  Elf: { dexterity: 2, intelligence: 2, wisdom: 1 },
  Dwarf: { strength: 1, constitution: 3, wisdom: 1 },
  Orc: { strength: 3, constitution: 2 }
}

export const CLASS_BONUSES: Record<Class, Partial<Stats>> = {
  Warrior: { strength: 3, constitution: 2 },
  Mage: { intelligence: 4, wisdom: 1 },
  Rogue: { dexterity: 4, charisma: 1 },
  Cleric: { wisdom: 3, charisma: 2 }
}

export const BASE_STATS: Stats = {
  strength: 8,
  dexterity: 8,
  constitution: 8,
  intelligence: 8,
  wisdom: 8,
  charisma: 8
}

export const STARTING_ITEMS: Record<Class, Item[]> = {
  Warrior: [
    {
      id: 'iron-sword',
      name: 'Iron Sword',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A sturdy iron blade.',
      damage: 8,
      value: 50
    },
    {
      id: 'leather-armor',
      name: 'Leather Armor',
      type: 'Armor',
      rarity: 'Common',
      description: 'Basic leather protection.',
      armor: 5,
      value: 40
    },
    {
      id: 'health-potion',
      name: 'Health Potion',
      type: 'Consumable',
      rarity: 'Common',
      description: 'Restores 30 HP.',
      healing: 30,
      value: 20
    }
  ],
  Mage: [
    {
      id: 'wooden-staff',
      name: 'Wooden Staff',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A simple magical focus.',
      damage: 6,
      stats: { intelligence: 2 },
      value: 45
    },
    {
      id: 'cloth-robe',
      name: 'Cloth Robe',
      type: 'Armor',
      rarity: 'Common',
      description: 'Light robes for spellcasters.',
      armor: 2,
      stats: { intelligence: 1 },
      value: 35
    },
    {
      id: 'mana-potion',
      name: 'Mana Potion',
      type: 'Consumable',
      rarity: 'Common',
      description: 'Restores 20 Mana.',
      value: 15
    }
  ],
  Rogue: [
    {
      id: 'dagger',
      name: 'Dagger',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A sharp, quick blade.',
      damage: 7,
      stats: { dexterity: 1 },
      value: 40
    },
    {
      id: 'studded-leather',
      name: 'Studded Leather',
      type: 'Armor',
      rarity: 'Common',
      description: 'Reinforced leather armor.',
      armor: 4,
      stats: { dexterity: 1 },
      value: 45
    },
    {
      id: 'health-potion',
      name: 'Health Potion',
      type: 'Consumable',
      rarity: 'Common',
      description: 'Restores 30 HP.',
      healing: 30,
      value: 20
    }
  ],
  Cleric: [
    {
      id: 'mace',
      name: 'Mace',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A holy weapon.',
      damage: 7,
      stats: { wisdom: 1 },
      value: 45
    },
    {
      id: 'chain-mail',
      name: 'Chain Mail',
      type: 'Armor',
      rarity: 'Common',
      description: 'Heavy chain protection.',
      armor: 6,
      value: 50
    },
    {
      id: 'health-potion',
      name: 'Health Potion',
      type: 'Consumable',
      rarity: 'Common',
      description: 'Restores 30 HP.',
      healing: 30,
      value: 20
    }
  ]
}

export const ENEMY_TEMPLATES: Enemy[] = [
  {
    id: 'goblin',
    name: 'Goblin',
    level: 1,
    hp: 20,
    maxHp: 20,
    damage: 4,
    xpReward: 25,
    goldReward: 10,
    lootTable: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 30 HP.',
        healing: 30,
        value: 20
      }
    ]
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    level: 2,
    hp: 30,
    maxHp: 30,
    damage: 6,
    xpReward: 40,
    goldReward: 15,
    lootTable: [
      {
        id: 'rusty-sword',
        name: 'Rusty Sword',
        type: 'Weapon',
        rarity: 'Common',
        description: 'An old, corroded blade.',
        damage: 5,
        value: 25
      }
    ]
  },
  {
    id: 'orc-warrior',
    name: 'Orc Warrior',
    level: 3,
    hp: 50,
    maxHp: 50,
    damage: 10,
    xpReward: 65,
    goldReward: 25,
    lootTable: [
      {
        id: 'battle-axe',
        name: 'Battle Axe',
        type: 'Weapon',
        rarity: 'Uncommon',
        description: 'A heavy orc weapon.',
        damage: 12,
        value: 75
      }
    ]
  },
  {
    id: 'dark-mage',
    name: 'Dark Mage',
    level: 4,
    hp: 40,
    maxHp: 40,
    damage: 14,
    xpReward: 90,
    goldReward: 40,
    lootTable: [
      {
        id: 'magic-staff',
        name: 'Magic Staff',
        type: 'Weapon',
        rarity: 'Rare',
        description: 'A staff imbued with dark magic.',
        damage: 10,
        stats: { intelligence: 3 },
        value: 120
      }
    ]
  },
  {
    id: 'dragon',
    name: 'Dragon',
    level: 10,
    hp: 150,
    maxHp: 150,
    damage: 25,
    xpReward: 500,
    goldReward: 200,
    lootTable: [
      {
        id: 'dragon-scale-armor',
        name: 'Dragon Scale Armor',
        type: 'Armor',
        rarity: 'Legendary',
        description: 'Impenetrable armor made from dragon scales.',
        armor: 20,
        stats: { constitution: 5, strength: 3 },
        value: 1000
      }
    ]
  }
]

export function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1))
}

export function calculateMaxHP(constitution: number, level: number): number {
  return 50 + (constitution * 5) + (level * 10)
}

export function calculateMaxMana(intelligence: number, wisdom: number, level: number): number {
  return 30 + (intelligence * 3) + (wisdom * 2) + (level * 5)
}

export function calculateDamage(strength: number, weaponDamage: number = 0, level: number = 1): number {
  return Math.floor((strength * 0.5) + weaponDamage + (level * 0.5))
}

export function getRandomEnemy(characterLevel: number): Enemy {
  const suitableEnemies = ENEMY_TEMPLATES.filter(
    e => e.level >= characterLevel - 1 && e.level <= characterLevel + 2
  )
  const template = suitableEnemies[Math.floor(Math.random() * suitableEnemies.length)] || ENEMY_TEMPLATES[0]
  
  return {
    ...template,
    id: `${template.id}-${Date.now()}`,
    hp: template.maxHp
  }
}

export function getRandomLoot(enemy: Enemy): Item | null {
  if (enemy.lootTable.length === 0) return null
  if (Math.random() < 0.5) return null
  
  const item = enemy.lootTable[Math.floor(Math.random() * enemy.lootTable.length)]
  return { ...item, id: `${item.id}-${Date.now()}` }
}
