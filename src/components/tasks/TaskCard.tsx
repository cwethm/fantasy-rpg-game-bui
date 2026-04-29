import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { 
  CheckCircle, Circle, Briefcase, Heart, Book, House, UsersThree, Palette, 
  CurrencyDollar, DotsThree, HandHeart, MoonStars, ArrowBendDownRight, 
  Scissors, Sparkle, Archive
} from '@phosphor-icons/react'
import { Task, TaskCategory, TaskPriority } from '@/lib/types'
import { getTaskStateLabel, getTaskStateColor } from '@/lib/careUtils'
import { getTotalHeartBeamBoosts, calculateBoostedRewards } from '@/lib/taskUtils'
import { cn } from '@/lib/utils'

interface TaskCardProps {
  task: Task
  onComplete: () => void
  onPreserve: () => void
  onDefer: () => void
  onRequestHelp: () => void
  onBreakDown: () => void
  onArchive: () => void
  onBoostWithHeartBeam?: () => void
  showCompletedBy?: boolean
  currentUserName?: string
}

const categoryIcons: Record<TaskCategory, typeof Briefcase> = {
  work: Briefcase,
  health: Heart,
  learning: Book,
  personal: House,
  social: UsersThree,
  creative: Palette
}

const priorityColors: Record<TaskPriority, string> = {
  low: 'text-muted-foreground',
  medium: 'text-secondary',
  high: 'text-primary',
  critical: 'text-destructive'
}

export function TaskCard({
  task,
  onComplete,
  onPreserve,
  onDefer,
  onRequestHelp,
  onBreakDown,
  onArchive,
  onBoostWithHeartBeam,
  showCompletedBy,
  currentUserName
}: TaskCardProps) {
  const CategoryIcon = categoryIcons[task.category]
  const heartBeamBoosts = getTotalHeartBeamBoosts(task)
  const boostedRewards = calculateBoostedRewards(task)
  const hasSubtasks = task.subtasks && task.subtasks.length > 0
  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0
  const totalSubtasks = task.subtasks?.length || 0

  return (
    <Card className={cn(
      'p-4 transition-all border-2',
      task.state === 'completed' && 'bg-secondary/10 border-secondary/30',
      task.state === 'preserved' && 'bg-accent/10 border-accent/30',
      task.state === 'deferred' && 'bg-muted/20 border-muted-foreground/30',
      task.state === 'active' && 'bg-card border-border hover:shadow-md',
      task.state === 'help-requested' && 'bg-primary/5 border-primary/30',
      task.state === 'archived-compassionately' && 'bg-muted/10 border-muted/20 opacity-60'
    )}>
      <div className="flex items-start gap-3">
        <button
          onClick={onComplete}
          className="flex-shrink-0 mt-1"
          disabled={task.state !== 'active'}
        >
          {task.completed ? (
            <CheckCircle size={28} weight="fill" className="text-secondary" />
          ) : (
            <Circle size={28} className={priorityColors[task.priority]} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <CategoryIcon size={16} className={priorityColors[task.priority]} />
                <span className={cn(
                  'font-medium',
                  task.completed && 'line-through text-muted-foreground'
                )}>
                  {task.title}
                </span>
                {heartBeamBoosts > 0 && (
                  <Tooltip>
                    <TooltipTrigger>
                      <Badge variant="outline" className="gap-1 text-xs bg-accent/20">
                        <Sparkle size={12} weight="fill" />
                        {heartBeamBoosts}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{heartBeamBoosts} HeartBeam{heartBeamBoosts > 1 ? 's' : ''} boosting this task</p>
                    </TooltipContent>
                  </Tooltip>
                )}
                {task.state !== 'active' && task.state !== 'completed' && (
                  <Badge variant="secondary" className={cn('text-xs', getTaskStateColor(task.state))}>
                    {getTaskStateLabel(task.state)}
                  </Badge>
                )}
              </div>

              {task.description && (
                <p className="text-sm text-muted-foreground body-text mb-2">
                  {task.description}
                </p>
              )}

              {task.minimumViableVersion && task.state === 'active' && (
                <div className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded mb-2">
                  <span className="font-medium">Minimum version:</span> {task.minimumViableVersion}
                </div>
              )}

              {hasSubtasks && (
                <div className="mt-2 space-y-1">
                  {task.subtasks?.map((subtask) => (
                    <div key={subtask.id} className="flex items-center gap-2 text-sm">
                      {subtask.completed ? (
                        <CheckCircle size={16} weight="fill" className="text-secondary" />
                      ) : (
                        <Circle size={16} className="text-muted-foreground" />
                      )}
                      <span className={cn(subtask.completed && 'line-through text-muted-foreground')}>
                        {subtask.title}
                      </span>
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground mt-1">
                    {completedSubtasks}/{totalSubtasks} subtasks completed
                  </p>
                </div>
              )}

              {showCompletedBy && task.completedBy && (
                <p className="text-xs text-muted-foreground mt-2">
                  Completed by {task.completedBy}
                </p>
              )}

              {task.preservationNote && (
                <div className="mt-2 text-xs text-accent bg-accent/10 px-2 py-1 rounded border border-accent/20">
                  <span className="font-medium">Preservation note:</span> {task.preservationNote}
                </div>
              )}

              {task.deferredReason && (
                <div className="mt-2 text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded">
                  <span className="font-medium">Deferred:</span> {task.deferredReason}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="flex flex-col gap-1">
                <Badge variant="outline" className="stat-number text-xs">
                  <CurrencyDollar size={12} className="mr-1" />
                  {heartBeamBoosts > 0 ? boostedRewards.gold : task.goldReward}
                </Badge>
                <Badge variant="outline" className="stat-number text-xs">
                  XP {heartBeamBoosts > 0 ? boostedRewards.xp : task.xpReward}
                </Badge>
              </div>

              {task.state === 'active' && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <DotsThree size={20} weight="bold" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={onComplete}>
                      <CheckCircle className="mr-2" size={16} />
                      Complete
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onRequestHelp}>
                      <HandHeart className="mr-2" size={16} />
                      Ask for Help
                    </DropdownMenuItem>
                    {onBoostWithHeartBeam && (
                      <DropdownMenuItem onClick={onBoostWithHeartBeam}>
                        <Sparkle className="mr-2" size={16} weight="duotone" />
                        Boost Task
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onPreserve}>
                      <MoonStars className="mr-2" size={16} />
                      Preserve Energy
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onDefer}>
                      <ArrowBendDownRight className="mr-2" size={16} />
                      Defer
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onBreakDown}>
                      <Scissors className="mr-2" size={16} />
                      Break Down
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onArchive} className="text-muted-foreground">
                      <Archive className="mr-2" size={16} />
                      Archive Compassionately
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
