import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HelpType } from '@/lib/types'
import { helpTypeLabels, helpTypeDescriptions } from '@/lib/careUtils'
import { HandHeart, Sparkle } from '@phosphor-icons/react'

interface HelpRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateRequest: (requestType: HelpType, description: string, note?: string) => void
  taskId?: string
}

export function HelpRequestDialog({ open, onOpenChange, onCreateRequest, taskId }: HelpRequestDialogProps) {
  const [requestType, setRequestType] = useState<HelpType>('practical-help')
  const [description, setDescription] = useState('')
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    if (!description.trim()) return

    onCreateRequest(
      requestType,
      description.trim(),
      note.trim() || undefined
    )

    setRequestType('practical-help')
    setDescription('')
    setNote('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HandHeart size={24} weight="duotone" className="text-primary" />
            Request Support from Pod
          </DialogTitle>
          <p className="text-sm text-muted-foreground body-text mt-2">
            Asking for help is brave, not weak. Your pod is here to support you.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Type of support needed</Label>
            <Select value={requestType} onValueChange={(val) => setRequestType(val as HelpType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(helpTypeLabels) as HelpType[]).map((type) => (
                  <SelectItem key={type} value={type}>
                    <div>
                      <div className="font-medium">{helpTypeLabels[type]}</div>
                      <div className="text-xs text-muted-foreground">{helpTypeDescriptions[type]}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">What do you need? *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you need help with..."
              className="min-h-[100px] body-text"
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="note">Additional note (optional)</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything else your pod should know..."
              className="body-text"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!description.trim()}>
            <Sparkle className="mr-2" weight="duotone" />
            Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
