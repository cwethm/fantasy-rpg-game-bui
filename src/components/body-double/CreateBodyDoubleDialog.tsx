import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { BodyDoubleSessionDuration, BodyDoubleMode, Task } from '@/lib/types'
import { formatSessionDuration, getSessionModeDescription } from '@/lib/bodyDoubleUtils'
import { Calendar, Clock, Users } from '@phosphor-icons/react'

interface CreateBodyDoubleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateSession: (
    taskTitle: string,
    duration: BodyDoubleSessionDuration,
    mode: BodyDoubleMode,
    taskId?: string,
    scheduledFor?: string,
    note?: string
  ) => void
  availableTasks?: Task[]
}

const DURATIONS: BodyDoubleSessionDuration[] = [10, 15, 25, 30, 45, 60]
const MODES: BodyDoubleMode[] = ['silent', 'camera-off', 'chat-only', 'collaborative']

export function CreateBodyDoubleDialog({
  open,
  onOpenChange,
  onCreateSession,
  availableTasks
}: CreateBodyDoubleDialogProps) {
  const [taskTitle, setTaskTitle] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>()
  const [duration, setDuration] = useState<BodyDoubleSessionDuration>(25)
  const [mode, setMode] = useState<BodyDoubleMode>('silent')
  const [scheduledFor, setScheduledFor] = useState('')
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    if (!taskTitle.trim()) return

    onCreateSession(
      taskTitle,
      duration,
      mode,
      selectedTaskId,
      scheduledFor || undefined,
      note || undefined
    )

    setTaskTitle('')
    setSelectedTaskId(undefined)
    setDuration(25)
    setMode('silent')
    setScheduledFor('')
    setNote('')
    onOpenChange(false)
  }

  const handleTaskSelect = (taskId: string) => {
    if (taskId === 'custom-task') {
      setSelectedTaskId(undefined)
      setTaskTitle('')
      return
    }
    
    const task = availableTasks?.find(t => t.id === taskId)
    if (task) {
      setSelectedTaskId(taskId)
      setTaskTitle(task.title)
    } else {
      setSelectedTaskId(undefined)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users size={24} weight="duotone" className="text-accent" />
            Start Focus Ritual
          </DialogTitle>
          <DialogDescription>
            Body doubling helps you stay present and accountable. Invite pod members to work alongside you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {availableTasks && availableTasks.length > 0 && (
            <div className="space-y-2">
              <Label>Select from Your Tasks</Label>
              <Select value={selectedTaskId || 'custom-task'} onValueChange={handleTaskSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Or enter a custom task below" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom-task">Custom task</SelectItem>
                  {availableTasks.map(task => (
                    <SelectItem key={task.id} value={task.id}>
                      {task.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="task-title">Task or Focus Area</Label>
            <Input
              id="task-title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What will you work on?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock size={16} />
                Duration
              </Label>
              <Select value={duration.toString()} onValueChange={(v) => setDuration(Number(v) as BodyDoubleSessionDuration)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map(d => (
                    <SelectItem key={d} value={d.toString()}>
                      {formatSessionDuration(d)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Users size={16} />
                Mode
              </Label>
              <Select value={mode} onValueChange={(v) => setMode(v as BodyDoubleMode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODES.map(m => (
                    <SelectItem key={m} value={m}>
                      {m.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getSessionModeDescription(mode)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduled" className="flex items-center gap-2">
              <Calendar size={16} />
              Schedule for Later (Optional)
            </Label>
            <Input
              id="scheduled"
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note (Optional)</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any context or intention for this session..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!taskTitle.trim()}>
            {scheduledFor ? 'Schedule Session' : 'Start Now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
