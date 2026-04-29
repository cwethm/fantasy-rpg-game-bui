import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BodyDoubleSession, BodyDoubleSessionDuration, BodyDoubleMode, Pod, Task } from '@/lib/types'
import { CreateBodyDoubleDialog } from './CreateBodyDoubleDialog'
import { ActiveSessionView } from './ActiveSessionView'
import { canJoinSession, formatSessionDuration, getSessionModeDescription } from '@/lib/bodyDoubleUtils'
import { Users, Plus, Calendar, Clock } from '@phosphor-icons/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface BodyDoubleManagementProps {
  pod: Pod
  currentUserId: string
  currentUserName: string
  currentUserAvatar?: string
  availableTasks?: Task[]
  onCreateSession: (
    taskTitle: string,
    duration: BodyDoubleSessionDuration,
    mode: BodyDoubleMode,
    taskId?: string,
    scheduledFor?: string,
    note?: string
  ) => void
  onJoinSession: (sessionId: string, taskTitle?: string, taskId?: string) => void
  onEndSession: (
    sessionId: string,
    completionStatus: 'completed' | 'partial' | 'preserved' | 'need-help',
    note?: string
  ) => void
  onLeaveSession: (sessionId: string) => void
}

export function BodyDoubleManagement({
  pod,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  availableTasks,
  onCreateSession,
  onJoinSession,
  onEndSession,
  onLeaveSession
}: BodyDoubleManagementProps) {
  const [createDialog, setCreateDialog] = useState(false)

  const activeSessions = pod.bodyDoubleSessions?.filter(s => s.status === 'active' || s.status === 'scheduled') || []
  const currentUserSession = activeSessions.find(s => s.participants.some(p => p.userId === currentUserId))
 
  const otherActiveSessions = activeSessions.filter(s => !s.participants.some(p => p.userId === currentUserId))
  
  if (currentUserSession) {
    return (
      <ActiveSessionView
        session={currentUserSession}
        currentUserId={currentUserId}
        onEndSession={(status, note) => onEndSession(currentUserSession.id, status, note)}
        onLeaveSession={() => onLeaveSession(currentUserSession.id)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users size={24} weight="duotone" className="text-accent" />
                Body Doubling
              </CardTitle>
              <CardDescription>
                Work alongside pod members for accountability and support
              </CardDescription>
            </div>
            <Button onClick={() => setCreateDialog(true)}>
              <Plus className="mr-2" />
              Start Session
            </Button>
          </div>
        </CardHeader>

        {otherActiveSessions.length > 0 && (
          <CardContent>
            <h3 className="text-sm font-semibold mb-3">Active Pod Sessions</h3>
            <div className="space-y-3">
              {otherActiveSessions.map(session => (
                <Card key={session.id} className="border-muted">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={session.participants[0]?.userAvatar} />
                            <AvatarFallback>{session.hostUserName.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <p className="font-medium text-sm">{session.hostUserName}</p>
                          {session.status === 'scheduled' && (
                            <Badge variant="outline" className="text-xs">Scheduled</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{session.taskTitle}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatSessionDuration(session.duration)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={14} />
                            {session.participants.length} {session.participants.length === 1 ? 'person' : 'people'}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {getSessionModeDescription(session.mode)}
                        </p>
                        {session.scheduledFor && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Calendar size={14} />
                            {new Date(session.scheduledFor).toLocaleString()}
                          </p>
                        )}
                      </div>
                      {canJoinSession(session) && session.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onJoinSession(session.id)}
                        >
                          Join
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        )}

        {otherActiveSessions.length === 0 && (
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Users size={48} className="mx-auto mb-3 opacity-50" weight="duotone" />
              <p className="text-sm">No active sessions right now</p>
              <p className="text-xs mt-1">Start a session to invite pod members to work with you</p>
            </div>
          </CardContent>
        )}
      </Card>

      <CreateBodyDoubleDialog
        open={createDialog}
        onOpenChange={setCreateDialog}
        onCreateSession={onCreateSession}
        availableTasks={availableTasks}
      />
    </div>
  )
}
