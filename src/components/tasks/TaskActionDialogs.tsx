import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Scissors, MoonStars, ArrowBendDownRight, Plus, X } from '@phosphor-icons/react'
import { Task } from '@/lib/types'

interface BreakDownTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onBreakDown: (subtaskTitles: string[]) => void
}

export function BreakDownTaskDialog({ open, onOpenChange, task, onBreakDown }: BreakDownTaskDialogProps) {
  const [subtasks, setSubtasks] = useState<string[]>(['', '', ''])

  const handleAddSubtask = () => {
    setSubtasks([...subtasks, ''])
  }

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index))
  }

  const handleUpdateSubtask = (index: number, value: string) => {
    const newSubtasks = [...subtasks]
    newSubtasks[index] = value
    setSubtasks(newSubtasks)
  }

  const handleSubmit = () => {
    const validSubtasks = subtasks.filter(s => s.trim().length > 0)
    if (validSubtasks.length === 0) return
    
    onBreakDown(validSubtasks)
    setSubtasks(['', '', ''])
    onOpenChange(false)
  }

  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Scissors size={24} className="text-primary" />
            <DialogTitle>Break Down Task</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <p className="font-medium">{task.title}</p>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-3 body-text">
              Break this task into smaller, more manageable steps. Each subtask completed will grant partial rewards.
            </p>

            <div className="space-y-2">
              {subtasks.map((subtask, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Step ${index + 1}...`}
                    value={subtask}
                    onChange={(e) => handleUpdateSubtask(index, e.target.value)}
                  />
                  {subtasks.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveSubtask(index)}
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleAddSubtask}
              className="mt-3"
            >
              <Plus size={16} className="mr-2" />
              Add Step
            </Button>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 text-sm">
            <p className="font-medium text-accent">💡 Wisdom</p>
            <p className="text-muted-foreground mt-1">
              Completing subtasks gives small rewards. Finishing the whole chain gives a completion bonus.
              If you stop partway and write a Future Self Note, it counts as "Preserved," not failed.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={subtasks.filter(s => s.trim()).length === 0}
          >
            Break Down Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface PreserveTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onPreserve: (note: string) => void
}

export function PreserveTaskDialog({ open, onOpenChange, task, onPreserve }: PreserveTaskDialogProps) {
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    if (!note.trim()) return
    onPreserve(note.trim())
    setNote('')
    onOpenChange(false)
  }

  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-2">
            <MoonStars size={24} className="text-accent" />
            <DialogTitle>Preserve Your Energy</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <p className="font-medium">{task.title}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preservation-note">Why is rest wiser right now?</Label>
            <Textarea
              id="preservation-note"
              placeholder="'Rest now so tomorrow doesn't become impossible' or 'Already near empty, stopping was wise'..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
            />
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 text-sm">
            <p className="font-medium text-accent">🌙 Wisdom</p>
            <p className="text-muted-foreground mt-1">
              Choosing to preserve resources is not failure—it's discernment. You'll gain HeartBeams and Pride Power for protecting your future capacity.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={!note.trim()}>
            Preserve Energy
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface DeferTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onDefer: (reason: string) => void
}

export function DeferTaskDialog({ open, onOpenChange, task, onDefer }: DeferTaskDialogProps) {
  const [reason, setReason] = useState('')

  const handleSubmit = () => {
    if (!reason.trim()) return
    onDefer(reason.trim())
    setReason('')
    onOpenChange(false)
  }

  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-2">
            <ArrowBendDownRight size={24} className="text-primary" />
            <DialogTitle>Defer Task</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <p className="font-medium">{task.title}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="defer-reason">Why are you moving this intentionally?</Label>
            <Textarea
              id="defer-reason"
              placeholder="'Higher priority emerged' or 'Waiting on information' or 'Not the right energy for this today'..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          <div className="bg-muted/20 rounded-lg p-3 text-sm text-muted-foreground">
            <p>
              Deferring with a reason is wiser than letting tasks silently drift. This task will be marked as intentionally postponed.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={!reason.trim()}>
            Defer Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
