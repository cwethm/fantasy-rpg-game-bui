import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster, toast } from 'sonner'
import { Character, Enemy, GameState, CombatLog, Item } from './lib/types'
import { CharacterCreation } from './components/game/CharacterCreation'
import { CharacterStats } from './components/game/CharacterStats'
import { CombatArena } from './components/game/CombatArena'
import { Button } from './components/ui/button'
import { Card } from './components/ui/card'
import { Separator } from './components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './components/ui/dialog'
import { Badge } from './components/ui/badge'
import { 
  getRandomEnemy, 
  getRandomLoot, 
  calculateDamage, 
  calculateMaxHP, 
  calculateMaxMana,
  calculateXPForLevel 
} from './lib/gameData'
import { Sword, Backpack } from '@phosphor-icons/react'

function App() {
  const [character, setCharacter] = useKV<Character | null>('rpg-character', null)
  const [currentEnemy, setCurrentEnemy] = useState<Enemy | null>(null)
  const [playerTurn, setPlayerTurn] = useState(true)
  const [defending, setDefending] = useState(false)
  const [combatLog, setCombatLog] = useState<CombatLog[]>([])
  const [victoryDialog, setVictoryDialog] = useState(false)
  const [defeatDialog, setDefeatDialog] = useState(false)
  const [lootReceived, setLootReceived] = useState<Item | null>(null)

  const inCombat = currentEnemy !== null

  const addLog = (message: string, type: 'player' | 'enemy' | 'system') => {
    setCombatLog(prev => [...prev, { id: `log-${Date.now()}-${Math.random()}`, message, type }])
  }

  const startCombat = () => {
    if (!character) return
    const enemy = getRandomEnemy(character.level)
    setCurrentEnemy(enemy)
    setPlayerTurn(true)
    setDefending(false)
    setCombatLog([])
    addLog(`A wild ${enemy.name} appears!`, 'system')
  }

  const playerAttack = () => {
    if (!character || !currentEnemy || !playerTurn) return

    const damage = calculateDamage(character.stats.strength, character.equippedWeapon?.damage || 0, character.level)
    const actualDamage = Math.max(1, damage + Math.floor(Math.random() * 5) - 2)
    
    const newEnemy = { ...currentEnemy, hp: Math.max(0, currentEnemy.hp - actualDamage) }
    setCurrentEnemy(newEnemy)
    addLog(`You deal ${actualDamage} damage to the ${currentEnemy.name}!`, 'player')

    if (newEnemy.hp <= 0) {
      handleVictory(newEnemy)
      return
    }

    setPlayerTurn(false)
    setTimeout(() => enemyAttack(newEnemy), 1500)
  }

  const playerDefend = () => {
    if (!playerTurn) return
    setDefending(true)
    addLog('You brace yourself for the next attack!', 'player')
    setPlayerTurn(false)
    setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
  }

  const playerUseItem = () => {
    if (!character || !playerTurn) return

    const potionIndex = character.inventory.findIndex(item => item.healing && item.healing > 0)
    if (potionIndex === -1) {
      toast.error('No healing potions!')
      return
    }

    const potion = character.inventory[potionIndex]
    const healAmount = potion.healing || 0
    const newHp = Math.min(character.maxHp, character.hp + healAmount)
    const actualHealing = newHp - character.hp

    setCharacter(prev => {
      if (!prev) return null
      const newInventory = [...prev.inventory]
      newInventory.splice(potionIndex, 1)
      return {
        ...prev,
        hp: newHp,
        inventory: newInventory
      }
    })

    addLog(`You drink a ${potion.name} and restore ${actualHealing} HP!`, 'player')
    setPlayerTurn(false)
    setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
  }

  const playerFlee = () => {
    if (Math.random() < 0.5) {
      addLog('You successfully fled from combat!', 'system')
      setCurrentEnemy(null)
      setDefending(false)
      setCombatLog([])
    } else {
      addLog('Failed to flee!', 'system')
      setPlayerTurn(false)
      setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
    }
  }

  const enemyAttack = (enemy: Enemy) => {
    if (!character) return

    const baseDamage = enemy.damage
    const actualDamage = defending 
      ? Math.max(1, Math.floor(baseDamage * 0.5))
      : Math.max(1, baseDamage + Math.floor(Math.random() * 4) - 2)
    
    const newHp = Math.max(0, character.hp - actualDamage)
    
    setCharacter(prev => prev ? { ...prev, hp: newHp } : null)
    addLog(`The ${enemy.name} attacks for ${actualDamage} damage!`, 'enemy')

    if (newHp <= 0) {
      handleDefeat()
      return
    }

    setDefending(false)
    setPlayerTurn(true)
  }

  const handleVictory = (enemy: Enemy) => {
    if (!character) return

    const newXp = character.xp + enemy.xpReward
    const newGold = character.gold + enemy.goldReward
    const loot = getRandomLoot(enemy)

    let updatedCharacter = {
      ...character,
      xp: newXp,
      gold: newGold,
      inventory: loot ? [...character.inventory, loot] : character.inventory
    }

    if (newXp >= character.xpToNextLevel) {
      updatedCharacter = levelUp(updatedCharacter)
      toast.success(`Level Up! You are now level ${updatedCharacter.level}!`)
    }

    setCharacter(updatedCharacter)
    setLootReceived(loot)
    setVictoryDialog(true)
    addLog(`Victory! Gained ${enemy.xpReward} XP and ${enemy.goldReward} gold!`, 'system')
  }

  const handleDefeat = () => {
    setDefeatDialog(true)
    addLog('You have been defeated!', 'system')
  }

  const levelUp = (char: Character): Character => {
    const newLevel = char.level + 1
    const newStats = {
      ...char.stats,
      strength: char.stats.strength + 1,
      dexterity: char.stats.dexterity + 1,
      constitution: char.stats.constitution + 1,
      intelligence: char.stats.intelligence + 1,
      wisdom: char.stats.wisdom + 1,
      charisma: char.stats.charisma + 1
    }
    const newMaxHp = calculateMaxHP(newStats.constitution, newLevel)
    const newMaxMana = calculateMaxMana(newStats.intelligence, newStats.wisdom, newLevel)

    return {
      ...char,
      level: newLevel,
      xp: 0,
      xpToNextLevel: calculateXPForLevel(newLevel + 1),
      stats: newStats,
      maxHp: newMaxHp,
      hp: newMaxHp,
      maxMana: newMaxMana,
      mana: newMaxMana
    }
  }

  const closeVictoryDialog = () => {
    setVictoryDialog(false)
    setCurrentEnemy(null)
    setLootReceived(null)
    setCombatLog([])
  }

  const handleRespawn = () => {
    if (!character) return
    
    const goldLost = Math.floor(character.gold * 0.2)
    setCharacter(prev => prev ? {
      ...prev,
      hp: prev.maxHp,
      gold: Math.max(0, prev.gold - goldLost)
    } : null)
    
    setDefeatDialog(false)
    setCurrentEnemy(null)
    setCombatLog([])
    toast.error(`You lost ${goldLost} gold`)
  }

  const resetGame = () => {
    setCharacter(null)
    setCurrentEnemy(null)
    setDefending(false)
    setCombatLog([])
    setVictoryDialog(false)
    setDefeatDialog(false)
  }

  if (!character) {
    return (
      <>
        <div className="min-h-screen fantasy-bg">
          <CharacterCreation onCharacterCreated={setCharacter} />
        </div>
        <Toaster position="top-center" />
      </>
    )
  }

  return (
    <div className="min-h-screen fantasy-bg p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2">Fantasy RPG</h1>
          <p className="text-muted-foreground body-text">Embark on an epic adventure</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <CharacterStats character={character} />
            
            <Card className="p-4 mt-4 bg-card border-2 border-border">
              <h3 className="font-semibold mb-3">Inventory</h3>
              <div className="space-y-2">
                {character.equippedWeapon && (
                  <div className="flex items-center justify-between p-2 bg-primary/10 rounded border border-primary/20">
                    <span className="text-sm font-medium">{character.equippedWeapon.name}</span>
                    <Badge variant="secondary">Equipped</Badge>
                  </div>
                )}
                {character.equippedArmor && (
                  <div className="flex items-center justify-between p-2 bg-secondary/10 rounded border border-secondary/20">
                    <span className="text-sm font-medium">{character.equippedArmor.name}</span>
                    <Badge variant="secondary">Equipped</Badge>
                  </div>
                )}
                <Separator />
                <div className="space-y-1">
                  {character.inventory.filter(item => item.type === 'Consumable').map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm">
                      <span>{item.name}</span>
                      {item.healing && <span className="text-secondary">+{item.healing} HP</span>}
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Button 
              onClick={resetGame} 
              variant="outline" 
              className="w-full mt-4"
            >
              New Game
            </Button>
          </div>

          <div className="lg:col-span-2">
            {inCombat ? (
              <CombatArena
                character={character}
                enemy={currentEnemy}
                playerTurn={playerTurn}
                defending={defending}
                combatLog={combatLog}
                onAttack={playerAttack}
                onDefend={playerDefend}
                onUseItem={playerUseItem}
                onFlee={playerFlee}
              />
            ) : (
              <Card className="p-12 text-center bg-card border-2 border-border">
                <Sword size={64} className="mx-auto mb-4 text-primary" weight="duotone" />
                <h2 className="text-3xl font-bold mb-4">Ready for Adventure?</h2>
                <p className="text-muted-foreground body-text mb-8 max-w-md mx-auto">
                  The realm is filled with dangerous creatures and valuable treasures. Will you rise to the challenge?
                </p>
                <Button onClick={startCombat} size="lg" className="px-8 py-6 text-lg">
                  <Sword className="mr-2" />
                  Find Enemy
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Dialog open={victoryDialog} onOpenChange={setVictoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">Victory!</DialogTitle>
            <DialogDescription className="body-text">
              You have defeated the enemy and claimed your rewards!
            </DialogDescription>
          </DialogHeader>
          {currentEnemy && (
            <div className="space-y-3">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Experience:</span>
                  <span className="stat-number text-accent">+{currentEnemy.xpReward} XP</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Gold:</span>
                  <span className="stat-number text-primary">+{currentEnemy.goldReward} Gold</span>
                </div>
              </div>
              {lootReceived && (
                <div className="bg-accent/10 border border-accent/30 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-accent">Loot Found!</div>
                      <div className="text-sm">{lootReceived.name}</div>
                    </div>
                    <Badge>{lootReceived.rarity}</Badge>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={closeVictoryDialog} className="w-full">Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={defeatDialog} onOpenChange={setDefeatDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl text-destructive">Defeated</DialogTitle>
            <DialogDescription className="body-text">
              You have fallen in battle, but you can rise again...
            </DialogDescription>
          </DialogHeader>
          <div className="bg-destructive/10 border border-destructive/30 p-4 rounded-lg text-center">
            <p className="text-sm text-muted-foreground">
              You will lose 20% of your gold and respawn at full health.
            </p>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button onClick={handleRespawn} className="w-full">Respawn</Button>
            <Button onClick={resetGame} variant="outline" className="w-full">New Game</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster position="top-center" />
    </div>
  )
}

export default App