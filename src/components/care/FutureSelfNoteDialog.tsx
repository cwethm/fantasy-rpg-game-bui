import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CareActionType, FutureSelfNote } from '@/lib/types'
import { careActionLabels, careActionDescriptions } from '@/lib/careUtils'
import { Scroll, Sparkle } from '@phosphor-icons/react'

interface FutureSelfNoteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateNote: (
    noteText: string,
    reasonType: CareActionType,
    moodTag?: string,
    needForTomorrow?: string,
    visibility?: 'private' | 'pod' | 'specific-member'
  ) => void
  taskId?: string
}

export function FutureSelfNoteDialog({ open, onOpenChange, onCreateNote, taskId }: FutureSelfNoteDialogProps) {
  const [noteText, setNoteText] = useState('')
  const [reasonType, setReasonType] = useState<CareActionType>('preserve-resources')
  const [moodTag, setMoodTag] = useState('')
  const [needForTomorrow, setNeedForTomorrow] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'pod' | 'specific-member'>('private')

  const handleSubmit = () => {
    if (!noteText.trim()) return

    onCreateNote(
      noteText.trim(),
      reasonType,
      moodTag.trim() || undefined,
      needForTomorrow.trim() || undefined,
      visibility
    )

    setNoteText('')
    setReasonType('preserve-resources')
    setMoodTag('')
    setNeedForTomorrow('')
    setVisibility('private')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scroll size={24} weight="duotone" className="text-accent" />
            Letter to Future Self
          </DialogTitle>
          <p className="text-sm text-muted-foreground body-text mt-2">
            Write a compassionate note to your future self. This is a strategic and emotionally intelligent choice.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Reason for this note</Label>
            <Select value={reasonType} onValueChange={(val) => setReasonType(val as CareActionType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(careActionLabels) as CareActionType[]).map((type) => (
                  <SelectItem key={type} value={type}>
                    <div>
                      <div className="font-medium">{careActionLabels[type]}</div>
                      <div className="text-xs text-muted-foreground">{careActionDescriptions[type]}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="noteText">Your note to future self *</Label>
            <Textarea
              id="noteText"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Rest now so tomorrow doesn't become impossible..."
              className="min-h-[120px] body-text"
              rows={5}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Examples: "You were already near empty. Stopping was wise." • "Asking for comfort was brave, not weak." • "You protected the pod by not burning out."
            </p>
          </div>

          <div>
            <Label htmlFor="moodTag">Mood or feeling (optional)</Label>
            <Input
              id="moodTag"
              value={moodTag}
              onChange={(e) => setMoodTag(e.target.value)}
              placeholder="e.g., overwhelmed, weary, hopeful"
            />
          </div>

          <div>
            <Label htmlFor="needForTomorrow">What you need tomorrow (optional)</Label>
            <Input
              id="needForTomorrow"
              value={needForTomorrow}
              onChange={(e) => setNeedForTomorrow(e.target.value)}
              placeholder="e.g., extra sleep, gentle start, pod check-in"
            />
          </div>

          <div>
            <Label>Visibility</Label>
            <Select value={visibility} onValueChange={(val) => setVisibility(val as typeof visibility)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="private">Private (only you)</SelectItem>
                <SelectItem value="pod">Shared with pod</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!noteText.trim()}>
            <Sparkle className="mr-2" weight="duotone" />
            Create Note
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
