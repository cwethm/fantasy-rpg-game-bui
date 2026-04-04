import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { HelpRequest, FutureSelfNote, Pod } from '@/lib/types'
import { helpTypeLabels, careActionLabels } from '@/lib/careUtils'
import { HandHeart, Scroll, CheckCircle, Sparkle } from '@phosphor-icons/react'
import { format } from 'date-fns'

interface CareAndRestPanelProps {
  pod: Pod
  currentUserId: string
  currentUserName: string
  onFulfillHelp: (requestId: string) => void
  onCreateNote: () => void
  onRequestHelp: () => void
}

export function CareAndRestPanel({ pod, currentUserId, currentUserName, onFulfillHelp, onCreateNote, onRequestHelp }: CareAndRestPanelProps) {
  const openHelpRequests = (pod.helpRequests || []).filter(r => r.status === 'open')
  const myNotes = (pod.futureSelfNotes || []).filter(n => n.userId === currentUserId || n.visibility === 'pod')
  
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="p-6 bg-card border-2 border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <HandHeart size={24} weight="duotone" className="text-primary" />
            <h3 className="text-xl font-semibold">Pod Support Requests</h3>
          </div>
          <Button onClick={onRequestHelp} size="sm" variant="outline">
            <HandHeart className="mr-2" size={16} />
            Ask for Help
          </Button>
        </div>

        {openHelpRequests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground body-text">
            <HandHeart size={48} className="mx-auto mb-2 opacity-50" />
            <p>No open requests</p>
            <p className="text-sm mt-1">Your pod is here when you need support</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {openHelpRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-4 rounded-lg border bg-muted/20 border-border"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{request.userName}</span>
                        <Badge variant="outline">{helpTypeLabels[request.requestType]}</Badge>
                      </div>
                      <p className="text-sm body-text">{request.description}</p>
                      {request.note && (
                        <p className="text-xs text-muted-foreground mt-1 italic">{request.note}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {format(new Date(request.createdAt), 'PPp')}
                      </p>
                    </div>
                  </div>
                  {request.userId !== currentUserId && (
                    <Button
                      onClick={() => onFulfillHelp(request.id)}
                      size="sm"
                      className="mt-2 w-full"
                    >
                      <Sparkle className="mr-2" size={16} weight="duotone" />
                      I can help
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </Card>

      <Card className="p-6 bg-card border-2 border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Scroll size={24} weight="duotone" className="text-accent" />
            <h3 className="text-xl font-semibold">Letters to Future Self</h3>
          </div>
          <Button onClick={onCreateNote} size="sm" variant="outline">
            <Scroll className="mr-2" size={16} />
            Write Note
          </Button>
        </div>

        {myNotes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground body-text">
            <Scroll size={48} className="mx-auto mb-2 opacity-50" />
            <p>No notes yet</p>
            <p className="text-sm mt-1">Leave wisdom for your future self</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {myNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-lg border bg-accent/10 border-accent/30"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <Scroll size={20} weight="duotone" className="text-accent flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-accent">
                          {careActionLabels[note.reasonType]}
                        </span>
                        {note.visibility === 'pod' && (
                          <Badge variant="secondary" className="text-xs">Shared</Badge>
                        )}
                      </div>
                      <p className="text-sm body-text">{note.noteText}</p>
                      {note.moodTag && (
                        <p className="text-xs text-muted-foreground mt-1">Feeling: {note.moodTag}</p>
                      )}
                      {note.needForTomorrow && (
                        <p className="text-xs text-muted-foreground mt-1">Tomorrow: {note.needForTomorrow}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>{format(new Date(note.createdAt), 'PPp')}</span>
                        <span className="flex items-center gap-1">
                          <Sparkle size={12} weight="fill" className="text-accent" />
                          +{note.heartBeamReward} HeartBeams
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </Card>

      <Card className="p-6 bg-card border-2 border-border md:col-span-2">
        <div className="flex items-center gap-2 mb-4">
          <Sparkle size={24} weight="duotone" className="text-secondary" />
          <h3 className="text-xl font-semibold">Pod Strength</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 rounded-lg bg-secondary/10 border border-secondary/30">
            <div className="text-3xl stat-number font-bold text-secondary mb-1">{pod.energyShards}</div>
            <div className="text-sm text-muted-foreground">Energy Shards</div>
            <p className="text-xs text-muted-foreground mt-1 body-text">Shared pod gains from mutual care</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-primary/10 border border-primary/30">
            <div className="text-3xl stat-number font-bold text-primary mb-1">{pod.pridePower}</div>
            <div className="text-sm text-muted-foreground">Pride Power</div>
            <p className="text-xs text-muted-foreground mt-1 body-text">Collective wisdom & sustainability</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
