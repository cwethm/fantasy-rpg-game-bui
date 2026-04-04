import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Race, Class, Character, Stats } from '@/lib/types'
import {
  BASE_STATS,
  RACE_BONUSES,
  CLASS_BONUSES,
  STARTING_ITEMS,
  calculateXPForLevel,
  calculateMaxHP,
  calculateMaxMana,
  calculateMaxStamina
} from '@/lib/gameData'
import { getTodayString } from '@/lib/taskUtils'
import { toast } from 'sonner'

interface CharacterCreationProps {
  onCharacterCreated: (character: Character) => void
}

const RACES: Race[] = ['Human', 'Elf', 'Dwarf', 'Orc']
const CLASSES: Class[] = ['Warrior', 'Mage', 'Rogue', 'Cleric']

const RACE_DESCRIPTIONS: Record<Race, string> = {
  Human: 'Balanced and versatile, with bonuses to all stats and extra luck.',
  Elf: 'Graceful and intelligent, excel in dexterity and critical strikes.',
  Dwarf: 'Hardy and resilient, with exceptional vitality and endurance.',
  Orc: 'Powerful and tough, masters of brute strength.'
}

const CLASS_DESCRIPTIONS: Record<Class, string> = {
  Warrior: 'Mighty melee combatants with high strength, armor, and health.',
  Mage: 'Arcane spellcasters wielding powerful magic with devastating criticals.',
  Rogue: 'Agile and cunning, striking with speed, precision, and lucky strikes.',
  Cleric: 'Holy warriors combining faith with magic resistance and combat prowess.'
}

export function CharacterCreation({ onCharacterCreated }: CharacterCreationProps) {
  const [name, setName] = useState('')
  const [selectedRace, setSelectedRace] = useState<Race | null>(null)
  const [selectedClass, setSelectedClass] = useState<Class | null>(null)

  const calculateFinalStats = (): Stats => {
    const stats = { ...BASE_STATS }
    
    if (selectedRace) {
      const raceBonuses = RACE_BONUSES[selectedRace]
      Object.entries(raceBonuses).forEach(([key, value]) => {
        if (value !== undefined) {
          (stats[key as keyof Stats] as number) += value
        }
      })
    }
    
    if (selectedClass) {
      const classBonuses = CLASS_BONUSES[selectedClass]
      Object.entries(classBonuses).forEach(([key, value]) => {
        if (value !== undefined) {
          (stats[key as keyof Stats] as number) += value
        }
      })
    }
    
    return stats
  }

  const handleCreateCharacter = () => {
    if (!name.trim()) {
      toast.error('Please enter a character name')
      return
    }
    
    if (!selectedRace || !selectedClass) {
      toast.error('Please select a race and class')
      return
    }
    
    const stats = calculateFinalStats()
    const maxHp = calculateMaxHP(stats.constitution, stats.vitality, 1)
    const maxMana = calculateMaxMana(stats.intelligence, stats.wisdom, 1)
    const maxStamina = calculateMaxStamina(stats.endurance, stats.constitution, 1)
    
    const startingItems = STARTING_ITEMS[selectedClass]
    
    const character: Character = {
      id: `char-${Date.now()}`,
      name: name.trim(),
      race: selectedRace,
      class: selectedClass,
      level: 1,
      xp: 0,
      xpToNextLevel: calculateXPForLevel(2),
      hp: maxHp,
      maxHp,
      mana: maxMana,
      maxMana,
      stamina: maxStamina,
      maxStamina,
      stats,
      inventory: [...startingItems.consumables],
      equipment: {
        weapon: startingItems.weapon,
        armor: startingItems.armor
      },
      gold: 100,
      heartBeams: 0,
      totalTasksCompleted: 0,
      streakDays: 0,
      lastTaskDate: getTodayString()
    }
    
    onCharacterCreated(character)
    toast.success(`${character.name} has been created!`)
  }

  const finalStats = calculateFinalStats()

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl p-8 bg-card border-2 border-border">
        <h1 className="text-4xl font-bold text-center mb-2">Create Your Hero</h1>
        <p className="text-center text-muted-foreground body-text mb-8">
          Begin your journey of productivity and adventure
        </p>

        <div className="space-y-6">
          <div>
            <Label htmlFor="character-name" className="text-base font-semibold mb-2 block">
              Character Name
            </Label>
            <Input
              id="character-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your hero's name"
              className="text-lg"
              maxLength={20}
            />
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-3">Choose Your Race</h3>
            <div className="grid grid-cols-2 gap-3">
              {RACES.map((race) => (
                <button
                  key={race}
                  onClick={() => setSelectedRace(race)}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    selectedRace === race
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <div className="font-semibold mb-1">{race}</div>
                  <div className="text-sm text-muted-foreground body-text">
                    {RACE_DESCRIPTIONS[race]}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-3">Choose Your Class</h3>
            <div className="grid grid-cols-2 gap-3">
              {CLASSES.map((cls) => (
                <button
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    selectedClass === cls
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50 hover:bg-muted/50'
                  }`}
                >
                  <div className="font-semibold mb-1">{cls}</div>
                  <div className="text-sm text-muted-foreground body-text">
                    {CLASS_DESCRIPTIONS[cls]}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {(selectedRace || selectedClass) && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3">Your Stats Preview</h3>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {Object.entries(finalStats).slice(0, 9).map(([stat, value]) => (
                    <div
                      key={stat}
                      className="bg-muted/50 border border-border rounded-lg p-2 text-center"
                    >
                      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                        {stat.slice(0, 3)}
                      </div>
                      <div className="stat-number text-xl font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Button
            onClick={handleCreateCharacter}
            className="w-full py-6 text-lg font-semibold"
            size="lg"
          >
            Create Character
          </Button>
        </div>
      </Card>
    </div>
  )
}
