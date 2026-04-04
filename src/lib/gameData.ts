import { Race, Class, Stats, Item, Enemy, Equipment } from './types'

export const RACE_BONUSES: Record<Race, Partial<Stats>> = {
  Human: { strength: 1, dexterity: 1, constitution: 1, intelligence: 1, wisdom: 1, charisma: 1, luck: 2 },
  Elf: { dexterity: 3, intelligence: 2, wisdom: 2, critChance: 5 },
  Dwarf: { strength: 2, constitution: 4, vitality: 2, endurance: 2 },
  Orc: { strength: 4, constitution: 3, vitality: 2, endurance: 1 }
}

export const CLASS_BONUSES: Record<Class, Partial<Stats>> = {
  Warrior: { strength: 4, constitution: 3, vitality: 2, armor: 5 },
  Mage: { intelligence: 5, wisdom: 2, critDamage: 25 },
  Rogue: { dexterity: 5, luck: 3, critChance: 10 },
  Cleric: { wisdom: 4, charisma: 3, magicResist: 10 }
}

export const BASE_STATS: Stats = {
  strength: 8,
  dexterity: 8,
  constitution: 8,
  intelligence: 8,
  wisdom: 8,
  charisma: 8,
  vitality: 5,
  endurance: 5,
  luck: 5,
  critChance: 5,
  critDamage: 50,
  armor: 0,
  magicResist: 0
}

export const STARTING_ITEMS: Record<Class, { weapon: Item; armor: Item; consumables: Item[] }> = {
  Warrior: {
    weapon: {
      id: 'iron-sword',
      name: 'Iron Sword',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A sturdy iron blade for brave warriors.',
      damage: 12,
      stats: { strength: 2 },
      value: 50,
      slot: 'weapon'
    },
    armor: {
      id: 'leather-armor',
      name: 'Leather Armor',
      type: 'Armor',
      rarity: 'Common',
      description: 'Basic leather protection.',
      armor: 8,
      stats: { constitution: 1 },
      value: 40,
      slot: 'armor'
    },
    consumables: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      },
      {
        id: 'health-potion-2',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      }
    ]
  },
  Mage: {
    weapon: {
      id: 'wooden-staff',
      name: 'Wooden Staff',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A simple magical focus channeling arcane energy.',
      damage: 8,
      stats: { intelligence: 3, wisdom: 1 },
      value: 45,
      slot: 'weapon'
    },
    armor: {
      id: 'cloth-robe',
      name: 'Cloth Robe',
      type: 'Armor',
      rarity: 'Common',
      description: 'Light robes woven with mystical threads.',
      armor: 3,
      stats: { intelligence: 2, magicResist: 5 },
      value: 35,
      slot: 'armor'
    },
    consumables: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      }
    ]
  },
  Rogue: {
    weapon: {
      id: 'dagger',
      name: 'Steel Dagger',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A sharp, quick blade for deadly precision.',
      damage: 10,
      stats: { dexterity: 2, critChance: 5 },
      value: 40,
      slot: 'weapon'
    },
    armor: {
      id: 'studded-leather',
      name: 'Studded Leather',
      type: 'Armor',
      rarity: 'Common',
      description: 'Reinforced leather armor for stealth.',
      armor: 6,
      stats: { dexterity: 2 },
      value: 45,
      slot: 'armor'
    },
    consumables: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      },
      {
        id: 'health-potion-2',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      }
    ]
  },
  Cleric: {
    weapon: {
      id: 'mace',
      name: 'Holy Mace',
      type: 'Weapon',
      rarity: 'Common',
      description: 'A blessed weapon of divine power.',
      damage: 10,
      stats: { wisdom: 2, strength: 1 },
      value: 45,
      slot: 'weapon'
    },
    armor: {
      id: 'chain-mail',
      name: 'Chain Mail',
      type: 'Armor',
      rarity: 'Common',
      description: 'Heavy chain protection blessed by the gods.',
      armor: 10,
      stats: { constitution: 1 },
      value: 50,
      slot: 'armor'
    },
    consumables: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      },
      {
        id: 'health-potion-2',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      },
      {
        id: 'health-potion-3',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      }
    ]
  }
}

export const ENEMY_TEMPLATES: Enemy[] = [
  {
    id: 'goblin',
    name: 'Goblin Scavenger',
    level: 1,
    hp: 25,
    maxHp: 25,
    damage: 5,
    xpReward: 30,
    goldReward: 12,
    lootTable: [
      {
        id: 'health-potion',
        name: 'Health Potion',
        type: 'Consumable',
        rarity: 'Common',
        description: 'Restores 40 HP.',
        healing: 40,
        value: 25
      }
    ]
  },
  {
    id: 'rugaru',
    name: 'Rugaru Prowler',
    level: 2,
    hp: 40,
    maxHp: 40,
    damage: 8,
    xpReward: 50,
    goldReward: 18,
    lootTable: [
      {
        id: 'cursed-fang',
        name: 'Cursed Fang',
        type: 'Misc',
        rarity: 'Uncommon',
        description: 'A tooth from a rugaru, still warm.',
        value: 35
      }
    ]
  },
  {
    id: 'failed-creation-malice',
    name: 'Malice (Failed Creation)',
    level: 3,
    hp: 55,
    maxHp: 55,
    damage: 12,
    xpReward: 70,
    goldReward: 22,
    lootTable: [
      {
        id: 'shard-of-goodness',
        name: 'Shard of Goodness',
        type: 'Accessory',
        rarity: 'Rare',
        description: 'A fragment of the grandmother\'s failed attempt at innate goodness.',
        stats: { wisdom: 2, charisma: 1 },
        value: 80,
        slot: 'amulet'
      }
    ]
  },
  {
    id: 'marauder',
    name: 'Marauder',
    level: 3,
    hp: 65,
    maxHp: 65,
    damage: 14,
    xpReward: 75,
    goldReward: 30,
    lootTable: [
      {
        id: 'plundered-ring',
        name: 'Plundered Ring',
        type: 'Accessory',
        rarity: 'Uncommon',
        description: 'A ring stolen from a fallen hero.',
        stats: { strength: 2, dexterity: 1 },
        value: 65,
        slot: 'ring1'
      }
    ]
  },
  {
    id: 'skeleton-warrior',
    name: 'Skeleton Warrior',
    level: 2,
    hp: 35,
    maxHp: 35,
    damage: 7,
    xpReward: 45,
    goldReward: 15,
    lootTable: [
      {
        id: 'bone-dagger',
        name: 'Bone Dagger',
        type: 'Weapon',
        rarity: 'Common',
        description: 'A dagger carved from ancient bone.',
        damage: 9,
        stats: { dexterity: 1 },
        value: 30,
        slot: 'weapon'
      }
    ]
  },
  {
    id: 'invader-scout',
    name: 'Invader Scout',
    level: 4,
    hp: 70,
    maxHp: 70,
    damage: 15,
    xpReward: 95,
    goldReward: 35,
    lootTable: [
      {
        id: 'scout-boots',
        name: 'Scout\'s Boots',
        type: 'Armor',
        rarity: 'Uncommon',
        description: 'Light boots that increase mobility.',
        armor: 3,
        stats: { dexterity: 3, endurance: 2 },
        value: 70,
        slot: 'boots'
      }
    ]
  },
  {
    id: 'failed-creation-spite',
    name: 'Spite (Failed Creation)',
    level: 5,
    hp: 85,
    maxHp: 85,
    damage: 18,
    xpReward: 120,
    goldReward: 40,
    lootTable: [
      {
        id: 'twisted-gloves',
        name: 'Twisted Gloves',
        type: 'Armor',
        rarity: 'Rare',
        description: 'Gloves from before mortality, warped with malice.',
        armor: 4,
        stats: { strength: 3, critChance: 5 },
        value: 95,
        slot: 'gloves'
      }
    ]
  },
  {
    id: 'orc-warrior',
    name: 'Orc Berserker',
    level: 4,
    hp: 80,
    maxHp: 80,
    damage: 16,
    xpReward: 100,
    goldReward: 38,
    lootTable: [
      {
        id: 'battle-axe',
        name: 'Battle Axe',
        type: 'Weapon',
        rarity: 'Uncommon',
        description: 'A heavy weapon of orcish make.',
        damage: 18,
        stats: { strength: 3 },
        value: 85,
        slot: 'weapon'
      }
    ]
  },
  {
    id: 'dark-mage',
    name: 'Dark Cultist',
    level: 5,
    hp: 60,
    maxHp: 60,
    damage: 22,
    xpReward: 115,
    goldReward: 50,
    lootTable: [
      {
        id: 'dark-staff',
        name: 'Staff of Shadows',
        type: 'Weapon',
        rarity: 'Rare',
        description: 'A staff imbued with dark magic.',
        damage: 15,
        stats: { intelligence: 4, wisdom: 2 },
        value: 125,
        slot: 'weapon'
      }
    ]
  },
  {
    id: 'failed-creation-wrath',
    name: 'Wrath (Failed Creation)',
    level: 7,
    hp: 120,
    maxHp: 120,
    damage: 25,
    xpReward: 180,
    goldReward: 60,
    lootTable: [
      {
        id: 'immortal-helm',
        name: 'Helm of the Deathless',
        type: 'Armor',
        rarity: 'Epic',
        description: 'A helmet from an era before death existed.',
        armor: 12,
        stats: { constitution: 4, vitality: 3, magicResist: 10 },
        value: 200,
        slot: 'helmet'
      }
    ]
  },
  {
    id: 'invader-captain',
    name: 'Invader Captain',
    level: 6,
    hp: 110,
    maxHp: 110,
    damage: 20,
    xpReward: 150,
    goldReward: 55,
    lootTable: [
      {
        id: 'captain-sword',
        name: 'Captain\'s Longsword',
        type: 'Weapon',
        rarity: 'Rare',
        description: 'A well-crafted blade of invading forces.',
        damage: 20,
        stats: { strength: 3, dexterity: 2 },
        value: 140,
        slot: 'weapon'
      }
    ]
  },
  {
    id: 'rugaru-alpha',
    name: 'Rugaru Alpha',
    level: 6,
    hp: 105,
    maxHp: 105,
    damage: 23,
    xpReward: 145,
    goldReward: 48,
    lootTable: [
      {
        id: 'alpha-claws',
        name: 'Alpha Claws',
        type: 'Armor',
        rarity: 'Rare',
        description: 'Gauntlets crafted from rugaru claws.',
        armor: 6,
        stats: { dexterity: 3, critChance: 8 },
        value: 130,
        slot: 'gloves'
      }
    ]
  },
  {
    id: 'failed-creation-pride',
    name: 'Pride (Failed Creation)',
    level: 9,
    hp: 160,
    maxHp: 160,
    damage: 30,
    xpReward: 250,
    goldReward: 80,
    lootTable: [
      {
        id: 'ring-of-eternity',
        name: 'Ring of Eternity',
        type: 'Accessory',
        rarity: 'Legendary',
        description: 'A ring from before time itself, pulsing with the grandmother\'s power.',
        stats: { strength: 4, intelligence: 4, vitality: 5, luck: 3 },
        value: 350,
        slot: 'ring1'
      }
    ]
  },
  {
    id: 'ancient-dragon',
    name: 'Ancient Dragon',
    level: 10,
    hp: 200,
    maxHp: 200,
    damage: 35,
    xpReward: 500,
    goldReward: 200,
    lootTable: [
      {
        id: 'dragon-scale-armor',
        name: 'Dragon Scale Armor',
        type: 'Armor',
        rarity: 'Legendary',
        description: 'Impenetrable armor made from dragon scales.',
        armor: 25,
        stats: { constitution: 6, strength: 4, vitality: 4, magicResist: 20 },
        value: 1000,
        slot: 'armor'
      }
    ]
  }
]

export function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1))
}

export function calculateMaxHP(constitution: number, vitality: number, level: number): number {
  return 50 + (constitution * 6) + (vitality * 4) + (level * 12)
}

export function calculateMaxMana(intelligence: number, wisdom: number, level: number): number {
  return 30 + (intelligence * 4) + (wisdom * 3) + (level * 6)
}

export function calculateMaxStamina(endurance: number, constitution: number, level: number): number {
  return 40 + (endurance * 5) + (constitution * 2) + (level * 5)
}

export function calculateTotalStats(baseStats: Stats, equipment: Equipment): Stats {
  const total = { ...baseStats }
  
  Object.values(equipment).forEach(item => {
    if (item && item.stats) {
      Object.entries(item.stats).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          const currentValue = total[key as keyof Stats]
          if (typeof currentValue === 'number' && typeof value === 'number') {
            (total[key as keyof Stats] as number) = currentValue + value
          }
        }
      })
    }
    if (item && item.armor) {
      total.armor += item.armor
    }
  })
  
  return total
}

export function calculateDamage(
  strength: number,
  weaponDamage: number = 0,
  level: number = 1,
  critChance: number = 5,
  critDamage: number = 50
): { damage: number; isCrit: boolean } {
  const baseDamage = Math.floor((strength * 0.6) + weaponDamage + (level * 0.7))
  const isCrit = Math.random() * 100 < critChance
  const finalDamage = isCrit ? Math.floor(baseDamage * (1 + critDamage / 100)) : baseDamage
  
  return { damage: finalDamage, isCrit }
}

export function getRandomEnemy(characterLevel: number): Enemy {
  const suitableEnemies = ENEMY_TEMPLATES.filter(
    e => e.level >= characterLevel - 1 && e.level <= characterLevel + 3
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
  if (Math.random() < 0.6) return null
  
  const item = enemy.lootTable[Math.floor(Math.random() * enemy.lootTable.length)]
  return { ...item, id: `${item.id}-${Date.now()}` }
}
