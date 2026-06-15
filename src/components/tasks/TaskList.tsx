import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Circle, Plus, Briefcase, Heart, Book, House, UsersThree, Palette, CurrencyDollar, Trash } from '@phosphor-icons/react'
import { Task, TaskCategory, TaskPriority, FloatingTaskType } from '@/lib/types'
import { cn } from '@/lib/utils'

interface TaskListProps {
  title: string | React.ReactNode
  tasks: Task[]
  onTaskComplete: (taskId: string) => void
  onDeleteTask?: (taskId: string) => void
  onAddTask?: () => void
  canAddTasks?: boolean
  showCompletedBy?: boolean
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

export function TaskList({ title, tasks, onTaskComplete, onDeleteTask, onAddTask, canAddTasks = false, showCompletedBy = false }: TaskListProps) {
  return (
    <Card className="p-6 bg-card border-2 border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">{title}</h3>
        {canAddTasks && onAddTask && (
          <Button onClick={onAddTask} size="sm">
            <Plus className="mr-2" size={16} />
            Add Task
          </Button>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground body-text">
          No tasks yet. {canAddTasks && 'Add one to get started!'}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => {
            const CategoryIcon = categoryIcons[task.category]
            return (
              <div
                key={task.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border transition-all',
                  task.completed
                    ? 'bg-secondary/10 border-secondary/30'
                    : 'bg-muted/20 border-border hover:bg-muted/40'
                )}
              >
                <button
                  onClick={() => onTaskComplete(task.id)}
                  className="flex-shrink-0"
                  disabled={task.completed}
                >
                  {task.completed ? (
                    <CheckCircle size={24} weight="fill" className="text-secondary" />
                  ) : (
                    <Circle size={24} className={priorityColors[task.priority]} />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <CategoryIcon size={16} className={priorityColors[task.priority]} />
                    <span className={cn(
                      'font-medium',
                      task.completed && 'line-through text-muted-foreground'
                    )}>
                      {task.title}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-sm text-muted-foreground body-text">
                      {task.description}
                    </p>
                  )}
                  {showCompletedBy && task.completedBy && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Completed by {task.completedBy}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="outline" className="stat-number">
                    <CurrencyDollar size={12} className="mr-1" />
                    {task.goldReward}
                  </Badge>
                  {onDeleteTask && !task.completed && (
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
                      title="Remove task"
                    >
                      <Trash size={16} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

interface CreateTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateTask: (task: Omit<Task, 'id' | 'completed' | 'createdBy'>) => void
  taskType: 'individual' | 'communal' | 'floating'
}

export function CreateTaskDialog({ open, onOpenChange, onCreateTask, taskType }: CreateTaskDialogProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<TaskCategory>('personal')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [floatingType, setFloatingType] = useState<FloatingTaskType>('general')

  const handleSubmit = () => {
    if (!title.trim()) return

    const goldReward = priority === 'critical' ? 50 : priority === 'high' ? 30 : priority === 'medium' ? 20 : 10
    const xpReward = priority === 'critical' ? 100 : priority === 'high' ? 60 : priority === 'medium' ? 40 : 20

    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      goldReward,
      xpReward,
      state: 'active',
      listType: taskType,
      floatingType: taskType === 'floating' ? floatingType : undefined,
      completedAt: undefined,
      completedBy: undefined
    })

    setTitle('')
    setDescription('')
    setCategory('personal')
    setPriority('medium')
    setFloatingType('general')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Create {taskType === 'individual' ? 'Personal' : taskType === 'communal' ? 'Pod' : 'Floating'} Task
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">Task Title</Label>
            <Input
              id="task-title"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-description">Description (Optional)</Label>
            <Textarea
              id="task-description"
              placeholder="Add more details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="task-category">Category</Label>
              <Select value={category} onValueChange={(val) => setCategory(val as TaskCategory)}>
                <SelectTrigger id="task-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="learning">Learning</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="creative">Creative</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-priority">Priority</Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as TaskPriority)}>
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {taskType === 'floating' && (
            <div className="space-y-2">
              <Label htmlFor="floating-type">Task Type</Label>
              <Select value={floatingType} onValueChange={(val) => setFloatingType(val as FloatingTaskType)}>
                <SelectTrigger id="floating-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="meal-plan">Meal Plan</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={!title.trim()}>
            Create Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
