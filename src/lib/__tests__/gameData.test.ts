import { describe, it, expect } from 'vitest'
import {
  calculateXPForLevel,
  calculateMaxHP,
  calculateMaxMana,
  calculateMaxStamina,
  calculateTotalStats,
  calculateDamage,
  getRandomEnemy,
  getRandomLoot,
  BASE_STATS,
  RACE_BONUSES,
  CLASS_BONUSES
} from '../gameData'
import type { Equipment, Stats } from '../types'

describe('gameData - Level Progression', () => {
  describe('calculateXPForLevel', () => {
    it('should calculate XP for level 2 correctly', () => {
      expect(calculateXPForLevel(2)).toBe(100)
    })

    it('should calculate XP for level 3 correctly', () => {
      expect(calculateXPForLevel(3)).toBe(150)
    })

    it('should calculate XP for level 4 correctly', () => {
      expect(calculateXPForLevel(4)).toBe(225)
    })

    it('should calculate XP for level 10 correctly', () => {
      expect(calculateXPForLevel(10)).toBe(1934)
    })

    it('should handle level 1 edge case', () => {
      expect(calculateXPForLevel(1)).toBe(100)
    })

    it('should grow exponentially', () => {
      const level5 = calculateXPForLevel(5)
      const level6 = calculateXPForLevel(6)
      const level7 = calculateXPForLevel(7)
      
      expect(level6).toBeGreaterThan(level5)
      expect(level7).toBeGreaterThan(level6)
      expect(level7 - level6).toBeGreaterThan(level6 - level5)
    })
  })

  describe('calculateMaxHP', () => {
    it('should calculate base HP at level 1 with 8 CON and 5 VIT', () => {
      const hp = calculateMaxHP(8, 5, 1)
      expect(hp).toBe(50 + (8 * 6) + (5 * 4) + (1 * 12))
      expect(hp).toBe(130)
    })

    it('should increase HP with higher constitution', () => {
      const lowHP = calculateMaxHP(5, 5, 1)
      const highHP = calculateMaxHP(15, 5, 1)
      expect(highHP).toBeGreaterThan(lowHP)
      expect(highHP - lowHP).toBe(10 * 6)
    })

    it('should increase HP with higher vitality', () => {
      const lowHP = calculateMaxHP(8, 5, 1)
      const highHP = calculateMaxHP(8, 15, 1)
      expect(highHP).toBeGreaterThan(lowHP)
      expect(highHP - lowHP).toBe(10 * 4)
    })

    it('should increase HP with level', () => {
      const level1HP = calculateMaxHP(10, 10, 1)
      const level10HP = calculateMaxHP(10, 10, 10)
      expect(level10HP).toBeGreaterThan(level1HP)
      expect(level10HP - level1HP).toBe(9 * 12)
    })

    it('should handle edge case of 0 stats', () => {
      const hp = calculateMaxHP(0, 0, 1)
      expect(hp).toBe(50 + 12)
      expect(hp).toBe(62)
    })
  })

  describe('calculateMaxMana', () => {
    it('should calculate base mana correctly', () => {
      const mana = calculateMaxMana(8, 8, 1)
      expect(mana).toBe(30 + (8 * 4) + (8 * 3) + (1 * 6))
      expect(mana).toBe(92)
    })

    it('should scale with intelligence', () => {
      const lowMana = calculateMaxMana(5, 8, 1)
      const highMana = calculateMaxMana(15, 8, 1)
      expect(highMana - lowMana).toBe(10 * 4)
    })

    it('should scale with wisdom', () => {
      const lowMana = calculateMaxMana(8, 5, 1)
      const highMana = calculateMaxMana(8, 15, 1)
      expect(highMana - lowMana).toBe(10 * 3)
    })
  })

  describe('calculateMaxStamina', () => {
    it('should calculate base stamina correctly', () => {
      const stamina = calculateMaxStamina(5, 8, 1)
      expect(stamina).toBe(40 + (5 * 5) + (8 * 2) + (1 * 5))
      expect(stamina).toBe(86)
    })

    it('should scale with endurance primarily', () => {
      const lowStamina = calculateMaxStamina(5, 8, 1)
      const highStamina = calculateMaxStamina(15, 8, 1)
      expect(highStamina - lowStamina).toBe(10 * 5)
    })
  })
})

describe('gameData - Combat Mechanics', () => {
  describe('calculateDamage', () => {
    it('should calculate base damage without weapon', () => {
      const { damage } = calculateDamage(10, 0, 1, 0, 50)
      expect(damage).toBeGreaterThan(0)
      expect(damage).toBe(Math.floor((10 * 0.6) + 0 + (1 * 0.7)))
    })

    it('should include weapon damage', () => {
      const noWeapon = calculateDamage(10, 0, 1, 0, 50)
      const withWeapon = calculateDamage(10, 12, 1, 0, 50)
      expect(withWeapon.damage).toBe(noWeapon.damage + 12)
    })

    it('should increase damage with level', () => {
      const level1 = calculateDamage(10, 12, 1, 0, 50)
      const level10 = calculateDamage(10, 12, 10, 0, 50)
      expect(level10.damage).toBeGreaterThan(level1.damage)
    })

    it('should calculate critical hits correctly', () => {
      const critDamage = calculateDamage(10, 12, 5, 100, 50)
      expect(critDamage.isCrit).toBe(true)
      
      const baseDamage = Math.floor((10 * 0.6) + 12 + (5 * 0.7))
      const expectedCrit = Math.floor(baseDamage * 1.5)
      expect(critDamage.damage).toBe(expectedCrit)
    })

    it('should never crit with 0% crit chance', () => {
      const result = calculateDamage(10, 12, 5, 0, 50)
      expect(result.isCrit).toBe(false)
    })

    it('should apply higher crit damage multiplier', () => {
      const result50 = calculateDamage(10, 12, 5, 100, 50)
      const result100 = calculateDamage(10, 12, 5, 100, 100)
      
      expect(result100.damage).toBeGreaterThan(result50.damage)
    })
  })

  describe('getRandomEnemy', () => {
    it('should return an enemy for level 1 character', () => {
      const enemy = getRandomEnemy(1)
      expect(enemy).toBeDefined()
      expect(enemy.level).toBeGreaterThanOrEqual(0)
      expect(enemy.level).toBeLessThanOrEqual(4)
    })

    it('should return enemies scaled to character level', () => {
      const enemy = getRandomEnemy(5)
      expect(enemy.level).toBeGreaterThanOrEqual(4)
      expect(enemy.level).toBeLessThanOrEqual(8)
    })

    it('should have unique ID for each enemy instance', () => {
      const enemy1 = getRandomEnemy(1)
      const enemy2 = getRandomEnemy(1)
      expect(enemy1.id).not.toBe(enemy2.id)
    })

    it('should reset enemy HP to max', () => {
      const enemy = getRandomEnemy(1)
      expect(enemy.hp).toBe(enemy.maxHp)
    })

    it('should handle high level characters', () => {
      const enemy = getRandomEnemy(20)
      expect(enemy).toBeDefined()
      expect(enemy.level).toBeGreaterThan(0)
    })
  })

  describe('getRandomLoot', () => {
    const testEnemy = {
      id: 'test',
      name: 'Test Enemy',
      level: 1,
      hp: 10,
      maxHp: 10,
      damage: 5,
      xpReward: 10,
      goldReward: 5,
      lootTable: [
        {
          id: 'test-item',
          name: 'Test Item',
          type: 'Consumable' as const,
          rarity: 'Common' as const,
          description: 'A test item',
          value: 10
        }
      ]
    }

    it('should return null if no loot table', () => {
      const emptyEnemy = { ...testEnemy, lootTable: [] }
      const loot = getRandomLoot(emptyEnemy)
      expect(loot).toBeNull()
    })

    it('should return item or null based on random chance', () => {
      const results = new Set()
      for (let i = 0; i < 100; i++) {
        const loot = getRandomLoot(testEnemy)
        results.add(loot === null ? 'null' : 'item')
      }
      expect(results.size).toBe(2)
    })

    it('should return item with unique ID', () => {
      let loot1 = getRandomLoot(testEnemy)
      let loot2 = getRandomLoot(testEnemy)
      
      while (!loot1) loot1 = getRandomLoot(testEnemy)
      while (!loot2) loot2 = getRandomLoot(testEnemy)
      
      expect(loot1.id).not.toBe(loot2.id)
    })
  })
})

describe('gameData - Stats System', () => {
  describe('calculateTotalStats', () => {
    it('should return base stats when no equipment', () => {
      const equipment: Equipment = {}
      const total = calculateTotalStats(BASE_STATS, equipment)
      expect(total).toEqual(BASE_STATS)
    })

    it('should add weapon stats to base stats', () => {
      const equipment: Equipment = {
        weapon: {
          id: 'sword',
          name: 'Sword',
          type: 'Weapon',
          rarity: 'Common',
          description: 'A sword',
          damage: 10,
          stats: { strength: 5 },
          value: 50,
          slot: 'weapon'
        }
      }
      const total = calculateTotalStats(BASE_STATS, equipment)
      expect(total.strength).toBe(BASE_STATS.strength + 5)
    })

    it('should add armor value to armor stat', () => {
      const equipment: Equipment = {
        armor: {
          id: 'plate',
          name: 'Plate Armor',
          type: 'Armor',
          rarity: 'Common',
          description: 'Heavy armor',
          armor: 15,
          value: 100,
          slot: 'armor'
        }
      }
      const total = calculateTotalStats(BASE_STATS, equipment)
      expect(total.armor).toBe(BASE_STATS.armor + 15)
    })

    it('should combine stats from multiple equipment pieces', () => {
      const equipment: Equipment = {
        weapon: {
          id: 'sword',
          name: 'Sword',
          type: 'Weapon',
          rarity: 'Common',
          description: 'A sword',
          damage: 10,
          stats: { strength: 5 },
          value: 50,
          slot: 'weapon'
        },
        ring1: {
          id: 'ring',
          name: 'Power Ring',
          type: 'Accessory',
          rarity: 'Rare',
          description: 'A magic ring',
          stats: { strength: 3, intelligence: 2 },
          value: 200,
          slot: 'ring1'
        }
      }
      const total = calculateTotalStats(BASE_STATS, equipment)
      expect(total.strength).toBe(BASE_STATS.strength + 5 + 3)
      expect(total.intelligence).toBe(BASE_STATS.intelligence + 2)
    })

    it('should handle undefined stat values', () => {
      const equipment: Equipment = {
        weapon: {
          id: 'sword',
          name: 'Sword',
          type: 'Weapon',
          rarity: 'Common',
          description: 'A sword',
          damage: 10,
          stats: { strength: 5, dexterity: undefined },
          value: 50,
          slot: 'weapon'
        }
      }
      const total = calculateTotalStats(BASE_STATS, equipment)
      expect(total.strength).toBe(BASE_STATS.strength + 5)
      expect(total.dexterity).toBe(BASE_STATS.dexterity)
    })
  })

  describe('Race and Class Bonuses', () => {
    it('should have bonuses for all races', () => {
      expect(RACE_BONUSES.Human).toBeDefined()
      expect(RACE_BONUSES.Elf).toBeDefined()
      expect(RACE_BONUSES.Dwarf).toBeDefined()
      expect(RACE_BONUSES.Orc).toBeDefined()
    })

    it('should have bonuses for all classes', () => {
      expect(CLASS_BONUSES.Warrior).toBeDefined()
      expect(CLASS_BONUSES.Mage).toBeDefined()
      expect(CLASS_BONUSES.Rogue).toBeDefined()
      expect(CLASS_BONUSES.Cleric).toBeDefined()
    })

    it('Human should have balanced bonuses', () => {
      const human = RACE_BONUSES.Human
      expect(human.strength).toBe(1)
      expect(human.dexterity).toBe(1)
      expect(human.luck).toBe(2)
    })

    it('Warrior should have high strength and armor', () => {
      const warrior = CLASS_BONUSES.Warrior
      expect(warrior.strength).toBeGreaterThanOrEqual(3)
      expect(warrior.armor).toBeGreaterThanOrEqual(5)
    })

    it('Mage should have high intelligence', () => {
      const mage = CLASS_BONUSES.Mage
      expect(mage.intelligence).toBeGreaterThanOrEqual(5)
    })
  })
})

describe('gameData - Integration Tests', () => {
  it('should create viable character with race and class bonuses', () => {
    const stats: Stats = { ...BASE_STATS }
    
    const raceBonuses = RACE_BONUSES.Human
    Object.entries(raceBonuses).forEach(([key, value]) => {
      if (value !== undefined) {
        (stats[key as keyof Stats] as number) += value
      }
    })
    
    const classBonuses = CLASS_BONUSES.Warrior
    Object.entries(classBonuses).forEach(([key, value]) => {
      if (value !== undefined) {
        (stats[key as keyof Stats] as number) += value
      }
    })
    
    const hp = calculateMaxHP(stats.constitution, stats.vitality, 1)
    const damage = calculateDamage(stats.strength, 12, 1, stats.critChance, stats.critDamage)
    
    expect(hp).toBeGreaterThan(100)
    expect(damage.damage).toBeGreaterThan(10)
  })

  it('should allow character to survive and defeat level-appropriate enemy', () => {
    const characterStats: Stats = { ...BASE_STATS, strength: 12, constitution: 12 }
    const characterHP = calculateMaxHP(12, 5, 3)
    const characterDamage = calculateDamage(12, 12, 3, 5, 50)
    
    const enemy = getRandomEnemy(3)
    
    expect(characterHP).toBeGreaterThan(enemy.damage * 3)
    expect(characterDamage.damage).toBeGreaterThan(enemy.maxHp / 10)
  })
})
