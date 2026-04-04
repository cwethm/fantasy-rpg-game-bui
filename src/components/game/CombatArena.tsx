import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Character, Enemy, CombatLog } from '@/lib/types'
import { Sword, Shield, Flask, Skull, Heart } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface CombatArenaProps {
  character: Character
  enemy: Enemy
  playerTurn: boolean
  defending: boolean
  combatLog: CombatLog[]
  onAttack: () => void
  onDefend: () => void
  onUseItem: () => void
  onFlee: () => void
}

export function CombatArena({
  character,
  enemy,
  playerTurn,
  defending,
  combatLog,
  onAttack,
  onDefend,
  onUseItem,
  onFlee
}: CombatArenaProps) {
  const [damageNumbers, setDamageNumbers] = useState<{ id: string; value: number; x: number; y: number; type: 'player' | 'enemy' }[]>([])

  const enemyHpPercentage = (enemy.hp / enemy.maxHp) * 100
  const hasHealthPotions = character.inventory.some(item => item.healing && item.healing > 0)

  const showDamageNumber = (value: number, type: 'player' | 'enemy') => {
    const id = `dmg-${Date.now()}`
    const x = type === 'enemy' ? Math.random() * 100 + 150 : Math.random() * 100 - 50
    const y = type === 'enemy' ? Math.random() * 50 - 50 : Math.random() * 50 + 50
    
    setDamageNumbers(prev => [...prev, { id, value, x, y, type }])
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(d => d.id !== id))
    }, 1000)
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 bg-card border-2 border-border relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold mb-1">{character.name}</h3>
              <p className="text-sm text-muted-foreground">
                Level {character.level} {character.class}
              </p>
            </div>
            {defending && (
              <div className="flex items-center gap-1.5 bg-secondary/20 px-2 py-1 rounded-md border border-secondary">
                <Shield weight="fill" className="text-secondary" size={16} />
                <span className="text-xs font-semibold">Defending</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <Heart weight="fill" className="text-red-500" size={16} />
                  <span>Health</span>
                </div>
                <span className="stat-number text-sm font-semibold">
                  {character.hp} / {character.maxHp}
                </span>
              </div>
              <Progress value={(character.hp / character.maxHp) * 100} className="h-3" />
            </div>
          </div>

          <AnimatePresence>
            {damageNumbers.filter(d => d.type === 'player').map(dmg => (
              <motion.div
                key={dmg.id}
                className="absolute stat-number text-2xl font-bold text-destructive pointer-events-none"
                style={{ left: '50%', top: '50%' }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 0, x: dmg.x, y: dmg.y, scale: 1.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                -{dmg.value}
              </motion.div>
            ))}
          </AnimatePresence>
        </Card>

        <Card className="p-6 bg-card border-2 border-destructive/50 relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
                <Skull weight="fill" className="text-destructive" />
                {enemy.name}
              </h3>
              <p className="text-sm text-muted-foreground">Level {enemy.level}</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Heart weight="fill" className="text-red-500" size={16} />
                <span>Health</span>
              </div>
              <span className="stat-number text-sm font-semibold">
                {enemy.hp} / {enemy.maxHp}
              </span>
            </div>
            <Progress 
              value={enemyHpPercentage}
              className="h-3"
            />
          </div>

          <AnimatePresence>
            {damageNumbers.filter(d => d.type === 'enemy').map(dmg => (
              <motion.div
                key={dmg.id}
                className="absolute stat-number text-2xl font-bold text-accent pointer-events-none"
                style={{ left: '50%', top: '50%' }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 0, x: dmg.x, y: dmg.y, scale: 1.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                -{dmg.value}
              </motion.div>
            ))}
          </AnimatePresence>
        </Card>
      </div>

      <Card className="p-6 bg-card border-2 border-border">
        <h3 className="text-lg font-semibold mb-3">Combat Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button
            onClick={onAttack}
            disabled={!playerTurn}
            className="h-20 flex-col gap-2"
            variant="default"
          >
            <Sword size={24} weight="bold" />
            <span>Attack</span>
          </Button>
          <Button
            onClick={onDefend}
            disabled={!playerTurn || defending}
            className="h-20 flex-col gap-2"
            variant="secondary"
          >
            <Shield size={24} weight="bold" />
            <span>Defend</span>
          </Button>
          <Button
            onClick={onUseItem}
            disabled={!playerTurn || !hasHealthPotions}
            className="h-20 flex-col gap-2"
            variant="outline"
          >
            <Flask size={24} weight="bold" />
            <span>Use Potion</span>
          </Button>
          <Button
            onClick={onFlee}
            disabled={!playerTurn}
            className="h-20 flex-col gap-2"
            variant="destructive"
          >
            <span className="text-xl">🏃</span>
            <span>Flee</span>
          </Button>
        </div>
        {!playerTurn && (
          <p className="text-center text-sm text-muted-foreground mt-3 body-text italic">
            Enemy is attacking...
          </p>
        )}
      </Card>

      <Card className="p-4 bg-card border-2 border-border">
        <h3 className="text-sm font-semibold mb-2">Combat Log</h3>
        <Separator className="mb-2" />
        <ScrollArea className="h-32">
          <div className="space-y-1">
            {combatLog.slice(-10).reverse().map((log) => (
              <div
                key={log.id}
                className={`text-sm body-text ${
                  log.type === 'player'
                    ? 'text-accent'
                    : log.type === 'enemy'
                    ? 'text-destructive'
                    : 'text-muted-foreground'
                }`}
              >
                {log.message}
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>
    </div>
  )
}
