import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { BodyDoubleSession } from '@/lib/types'
import { getActiveSessionTimeRemaining, getSessionModeDescription, formatSessionDuration } from '@/lib/bodyDoubleUtils'
import { Users, Clock, CheckCircle, WarningCircle, Moon, HandHeart, X } from '@phosphor-icons/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface ActiveSessionViewProps {
  session: BodyDoubleSession
  currentUserId: string
  onEndSession: (
    completionStatus: 'completed' | 'partial' | 'preserved' | 'need-help',
    note?: string
  ) => void
  onLeaveSession: () => void
}

export function ActiveSessionView({
  session,
  currentUserId,
  onEndSession,
  onLeaveSession
}: ActiveSessionViewProps) {
  const [timeRemaining, setTimeRemaining] = useState<number | null>(getActiveSessionTimeRemaining(session))
  const [completionStatus, setCompletionStatus] = useState<'completed' | 'partial' | 'preserved' | 'need-help'>('completed')
  const [endNote, setEndNote] = useState('')
  const [showEndDialog, setShowEndDialog] = useState(false)

  const currentParticipant = session.participants.find(p => p.userId === currentUserId)
  const isHost = session.hostUserId === currentUserId

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getActiveSessionTimeRemaining(session)
      setTimeRemaining(remaining)
      
      if (remaining === 0 && !showEndDialog) {
        setShowEndDialog(true)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [session, showEndDialog])

  const progress = timeRemaining !== null 
    ? ((session.duration - timeRemaining) / session.duration) * 100
    : 0

  const handleEndSession = () => {
    onEndSession(completionStatus, endNote || undefined)
  }

  if (showEndDialog) {
    return (
      <Card className="border-accent">
        <CardHeader>
          <CardTitle>Session Complete!</CardTitle>
          <CardDescription>
            How did your focus session go?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Status</Label>
            <RadioGroup value={completionStatus} onValueChange={(v) => setCompletionStatus(v as typeof completionStatus)}>
              <div className="flex items-center space-x-2 my-2">
                <RadioGroupItem value="completed" id="completed" />
                <Label htmlFor="completed" className="flex items-center gap-2 font-normal cursor-pointer">
                  <CheckCircle size={20} className="text-green-600" weight="duotone" />
                  Completed — I finished the task
                </Label>
              </div>
              <div className="flex items-center space-x-2 my-2">
                <RadioGroupItem value="partial" id="partial" />
                <Label htmlFor="partial" className="flex items-center gap-2 font-normal cursor-pointer">
                  <WarningCircle size={20} className="text-yellow-600" weight="duotone" />
                  Partial Progress — Made progress, not done yet
                </Label>
              </div>
              <div className="flex items-center space-x-2 my-2">
                <RadioGroupItem value="preserved" id="preserved" />
                <Label htmlFor="preserved" className="flex items-center gap-2 font-normal cursor-pointer">
                  <Moon size={20} className="text-purple-600" weight="duotone" />
                  Preserved Energy — Rest was wiser
                </Label>
              </div>
              <div className="flex items-center space-x-2 my-2">
                <RadioGroupItem value="need-help" id="need-help" />
                <Label htmlFor="need-help" className="flex items-center gap-2 font-normal cursor-pointer">
                  <HandHeart size={20} className="text-blue-600" weight="duotone" />
                  Need Help — Would like support
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="end-note">Reflection (Optional)</Label>
            <Textarea
              id="end-note"
              value={endNote}
              onChange={(e) => setEndNote(e.target.value)}
              placeholder="What worked? What did you learn?"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleEndSession} className="w-full">
            Complete Session
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="border-accent">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              <Users size={24} weight="duotone" className="text-accent" />
              {currentParticipant?.taskTitle || session.taskTitle}
            </CardTitle>
            <CardDescription className="mt-2">
              {getSessionModeDescription(session.mode)}
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Active
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2">
              <Clock size={16} />
              Time Remaining
            </span>
            <span className="font-semibold stat-number">
              {timeRemaining !== null ? formatSessionDuration(timeRemaining) : 'N/A'}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="text-xs text-muted-foreground text-center">
            {formatSessionDuration(session.duration)} session
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <Users size={16} />
            Participants ({session.participants.length})
          </h4>
          <div className="space-y-2">
            {session.participants.map(participant => (
              <div key={participant.userId} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={participant.userAvatar} />
                  <AvatarFallback>{participant.userName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {participant.userName}
                    {participant.userId === session.hostUserId && (
                      <Badge variant="secondary" className="ml-2 text-xs">Host</Badge>
                    )}
                    {participant.userId === currentUserId && (
                      <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                    )}
                  </p>
                  {participant.taskTitle && (
                    <p className="text-xs text-muted-foreground truncate">{participant.taskTitle}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        {isHost ? (
          <Button onClick={() => setShowEndDialog(true)} className="flex-1">
            <CheckCircle className="mr-2" />
            End Session
          </Button>
        ) : (
          <>
            <Button onClick={() => setShowEndDialog(true)} className="flex-1">
              <CheckCircle className="mr-2" />
              Finish My Work
            </Button>
            <Button onClick={onLeaveSession} variant="outline">
              <X className="mr-2" />
              Leave
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  )
}
