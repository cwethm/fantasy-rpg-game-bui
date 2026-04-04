import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Character } from '@/lib/types'
import { Heart, Sparkle, Star } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface CharacterStatsProps {
  character: Character
}

export function CharacterStats({ character }: CharacterStatsProps) {
  const hpPercentage = (character.hp / character.maxHp) * 100
  const manaPercentage = (character.mana / character.maxMana) * 100
  const xpPercentage = (character.xp / character.xpToNextLevel) * 100

  const getHPColor = (percentage: number) => {
    if (percentage > 60) return 'bg-secondary'
    if (percentage > 30) return 'bg-yellow-500'
    return 'bg-destructive'
  }

  return (
    <Card className="p-6 bg-card border-2 border-border">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-semibold mb-1">{character.name}</h2>
          <p className="text-sm text-muted-foreground">
            Level <span className="stat-number font-semibold text-foreground">{character.level}</span>{' '}
            {character.race} {character.class}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-md border border-primary/20">
          <Star weight="fill" className="text-primary" />
          <span className="stat-number font-semibold">{character.gold}</span>
        </div>
      </div>

      <div className="space-y-3">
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
          <div className="relative h-3 bg-muted rounded-full overflow-hidden border border-border/50">
            <motion.div
              className={`h-full ${getHPColor(hpPercentage)} rounded-full`}
              initial={{ width: 0 }}
              animate={{ width: `${hpPercentage}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkle weight="fill" className="text-accent" size={16} />
              <span>Mana</span>
            </div>
            <span className="stat-number text-sm font-semibold">
              {character.mana} / {character.maxMana}
            </span>
          </div>
          <div className="relative h-3 bg-muted rounded-full overflow-hidden border border-border/50">
            <motion.div
              className="h-full bg-accent rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${manaPercentage}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">Experience</span>
            <span className="stat-number text-sm font-semibold">
              {character.xp} / {character.xpToNextLevel}
            </span>
          </div>
          <div className="relative h-2 bg-muted rounded-full overflow-hidden border border-border/50">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${xpPercentage}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-6">
        {Object.entries(character.stats).map(([stat, value]) => (
          <div
            key={stat}
            className="bg-muted/50 border border-border rounded-lg p-3 text-center"
          >
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
              {stat.slice(0, 3)}
            </div>
            <div className="stat-number text-xl font-semibold">{value}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
